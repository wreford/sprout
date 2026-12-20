// ROUNDS planning model. Dates are stored activity starts, not a forecast or permit to enter.
export const day = v => /^\d{4}-\d{2}-\d{2}$/.test(String(v)) && Number.isFinite(Date.parse(v+'T00:00Z')) && new Date(v+'T00:00Z').toISOString().slice(0,10)===v;
export const shift = (d,n) => day(d) ? new Date(Date.parse(d+'T00:00Z')+864e5*n).toISOString().slice(0,10) : '';
export const links = v => (Array.isArray(v) ? v : String(v??'').split(',')).map(String).map(x=>x.trim()).filter(Boolean);
export const title = r => r?.name || r?.title || r?.id || 'Unknown';
export const sourceLink = (kind,id) => ({wbs:'../apps/wbs.html',activities:'../apps/schedule.html','field-reports':'../apps/pulse.html',requirements:'../apps/requirements.html',actions:'../apps/actions.html',rfis:'../apps/rfi.html',submittals:'../apps/submittals.html',packages:'../apps/packages.html',issues:'../apps/issues.html',safety:'../apps/safety.html',permits:'../apps/permits.html',inventory:'../apps/inventory.html',commitments:'../apps/commitments.html'}[kind] || '../apps/atlas.html') + '?show='+encodeURIComponent(id);
export function projectModel(data, project) {
  const own = k => (data[k]||[]).filter(r=>r.project===project);
  const ws=own('wbs'), byId=new Map(ws.map(w=>[w.id,w])), acts=own('activities'), cs=own('components'), es=own('model-elements'), site=own('model-sites')[0];
  const under=(id,parent)=>{const seen=new Set();while(id&&!seen.has(id)){if(id===parent)return true;seen.add(id);id=byId.get(id)?.parent}return false};
  const geometry=e=>Array.isArray(e?.shapes)?e.shapes.filter(s=>Array.isArray(s)?s.length>=4&&s.slice(0,4).every(Number.isFinite):s&&Array.isArray(s.from)&&Array.isArray(s.to)&&[...s.from.slice(0,2),...s.to.slice(0,2),s.size].every(Number.isFinite)):[];
  const elementsFor=pieces=>es.filter(e=>pieces.some(c=>c.name===e.element));
  const sources=['requirements','rfis','submittals','packages','issues','safety','permits','inventory','commitments'].flatMap(kind=>own(kind).map(r=>({kind,r})));
  const idsLinked=(r,ids)=>[r.from,r.wbs,r.activity,...links(r.links)].some(x=>ids.has(x));
  const iwps=ws.filter(w=>w.type==='IWP');
  const packages=ws.filter(w=>w.type==='IWP'||w.type==='CWP');
  const pack=packages.map(w=>{
    const owns=id=>under(id,w.id)&&(w.type==='IWP'||!iwps.some(i=>under(i.id,w.id)&&under(id,i.id)));
    const planned=acts.filter(a=>owns(a.wbs)), unfinished=planned.filter(a=>Number(a.pct??0)<100), next=unfinished.filter(a=>day(a.start)).sort((a,b)=>a.start.localeCompare(b.start))[0];
    const pieces=cs.filter(c=>owns(c.wbs)||planned.some(a=>a.id===c.activity)), elements=elementsFor(pieces), ids=new Set([w.id,...ws.filter(v=>under(v.id,w.id)).map(v=>v.id),...planned.map(a=>a.id),...pieces.map(c=>c.id)]);
    return {kind:'wbs',r:w,next,planned,geometry:elements.flatMap(geometry),elements,sources:sources.filter(x=>idsLinked(x.r,ids))};
  });
  const reports=own('field-reports').map(r=>{
    const linked=es.filter(e=>Array.isArray(r.about)&&r.about.some(a=>a.model===e.model&&(e.id===a.element||e.id.endsWith('-'+a.element)||e.element===a.element)));
    const ids=new Set([r.id,...links(r.links),...cs.filter(c=>linked.some(e=>e.element===c.name)).flatMap(c=>[c.id,c.activity,c.wbs])]);
    return {kind:'field-reports',r,geometry:linked.flatMap(geometry),elements:linked,sources:sources.filter(x=>ids.has(x.r.id)||idsLinked(x.r,ids))};
  }).sort((a,b)=>String(b.r.at||'').localeCompare(String(a.r.at||'')));
  return {project,site,elements:es.flatMap(e=>geometry(e)),mapElements:es.flatMap(e=>geometry(e).map(shape=>({shape,name:e.element||e.id}))),packages:pack,reports,actions:own('actions').filter(a=>String(a.title).startsWith('ROUNDS · '))};
}
export function checks(model,{date,unit='days',horizon=60,all=false}={}){
  const scale=unit==='weeks'?7:1;
  const rows=model.packages.filter(p=>!/^(complete|done|closed)$/i.test(p.r.status||'')).flatMap(p=>p.planned.filter(a=>day(a.start)&&Number(a.pct??0)<100).flatMap(next=>[3,1].map(n=>({...p,next,offset:'T−'+n+(scale===7?'w':'d'),due:shift(next.start,-scale*n)}))));
  return rows.filter(x=>all||(x.due>=shift(date,-7)&&x.due<=shift(date,horizon))).sort((a,b)=>a.due.localeCompare(b.due)||a.r.id.localeCompare(b.r.id));
}
export function walkAction({source,project,owner,due,description,id}){
  if(!source||source.r.project!==project||!String(owner).trim()||!day(due)||!String(description).trim())throw Error('Choose a project source, owner, due date and walkdown instruction.');
  return {id,project,title:'ROUNDS · '+String(description).trim(),owner:String(owner).trim(),due,status:'Open',from:source.r.id,links:[source.r.id,source.next?.id,...links(source.r.links).filter(x=>source.sources.some(y=>y.r.id===x))].filter(Boolean).filter((v,i,a)=>a.indexOf(v)===i).join(', ')};
}
