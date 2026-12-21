// One observation, one ID. The field register wins over a captured message.
// Captures lacking a register row appear once, in their own project only.
// The map may include standalone conversation photos; observations never do.
// Only allow the six same-origin, model-grounded Boreal demo photos in
// addition to local user-supplied image bytes. No external or arbitrary URLs.
const trailPhoto=/^\/2\/demo\/cedar-creek-trail\/images\/trail-(?:before|access|west|east|delivery)\.webp$/;
const borealPhoto=/^\/2\/demo\/longlac-camp\/photos\/boreal-(?:access-thaw|power-skids|water-receiving|dining-slab|utility-crossing|a01-modules)\.webp$/;
export const imageSource=value=>typeof value==='string'&&(/^data:image\/(?:jpeg|png|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/i.test(value)||borealPhoto.test(value)||trailPhoto.test(value))?value:null;
export const numeric=v=>v!==null&&v!==undefined&&String(v).trim()!==''&&Number.isFinite(+v)?+v:null;
export const validFix=f=>!!f&&numeric(f.latitude)!==null&&numeric(f.longitude)!==null&&Math.abs(+f.latitude)<=90&&Math.abs(+f.longitude)<=180;
export function reportFix(entry){const {r,message,attachment}=entry;return [r.fix,r.photo,attachment?.capture?.fix,message?.capture?.fix].find(validFix)||null}
const photoOf=m=>imageSource(m?.photo);
const hasPhoto=m=>Boolean(photoOf(m)||m?.hasPhoto);
export function fieldEntries(db,project) {
  const own=r=>r?.project===project&&r.id&&!r.removed;
  const entries=new Map((db['field-reports']||[]).filter(own).map(r=>[r.id,{r,message:null,attachment:null}]));
  const messages=(db.messages||[]).filter(m=>own(m)&&m.kind!=='reaction');
  for(const m of messages){
    const r=m.capture;
    if(!own(r)||(m.kind&&m.kind!=='field-report'))continue;
    if(!entries.has(r.id))entries.set(r.id,{r,message:null,attachment:null});
    const e=entries.get(r.id);
    e.message??=m;
    if(!e.attachment&&hasPhoto(m))e.attachment=m;
  }
  return {observations:[...entries.values()].map(e=>({...e,messageId:e.attachment?.id,hasPhoto:!!e.attachment,photo:photoOf(e.attachment)||''})),
    conversationPhotos:messages.filter(m=>!m.capture?.id&&hasPhoto(m))};
}
// Metadata does not carry full photo bytes. Both lenses use the same ordered
// query and bounded cache; only visible/selected images load from SQLite.
export const fieldObservations=(db,project)=>project==='ALL'?[...new Set([...(db['field-reports']||[]),...(db.messages||[])].map(r=>r.project).filter(Boolean))].flatMap(p=>fieldEntries(db,p).observations):fieldEntries(db,project).observations;
export async function fieldMessages(store,project) {
  if(!project)return [];
  const rows=await store.query("select json_remove(data,'$.photo') data, (json_type(data,'$.photo')='text' and length(json_extract(data,'$.photo'))>0) hasPhoto from records where kind='messages' and (?='ALL' or json_extract(data,'$.project')=?) and (json_type(data,'$.capture')='object' or (json_type(data,'$.photo')='text' and length(json_extract(data,'$.photo'))>0)) and coalesce(json_extract(data,'$.kind'),'')!='reaction' order by pos,id",[project,project]);
  return rows.map(r=>({...JSON.parse(r.data),hasPhoto:!!r.hasPhoto}));
}
export function photoReader(store,max=24) {
  const cache=new Map();
  async function read(id,project){
    const key=JSON.stringify([project,id]);
    if(cache.has(key))return cache.get(key);
    const pending=store.query("select json_extract(data,'$.photo') photo from records where kind='messages' and id=? and json_extract(data,'$.project')=?",[id,project]).then(r=>imageSource(r[0]?.photo));
    if(cache.size>=max)cache.delete(cache.keys().next().value);
    cache.set(key,pending);try{return await pending}catch(e){if(cache.get(key)===pending)cache.delete(key);throw e}
  }
  return {read,clear:()=>cache.clear()};
}
