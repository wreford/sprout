// Exact, model-scoped identity for recorded observations. Older Harbour
// demonstrations saved either an element's display name or its short key;
// current captures may store its canonical ID. Never guess from position,
// substring, similar titles, or another model. Renamed/dangling explicit IDs
// stay unresolved, rather than silently attaching to a new object.
export function elementReferences(rows,model){
 const byId=new Map(),byName=new Map(),duplicate=new Set();
 for(const row of rows||[]){
  if(!row?.id||row.model!==model)continue;
  if(byId.has(row.id))duplicate.add(row.id);else byId.set(row.id,row);
  if(typeof row.element==='string'&&row.element){const a=byName.get(row.element)||[];a.push(row);byName.set(row.element,a)}
 }
 const exact=id=>byId.has(id)&&!duplicate.has(id)?byId.get(id):null;
 function resolve(ref){
  if(ref&&typeof ref==='object'){
   if(ref.model!==model)return null;
   if(typeof ref.elementId==='string'&&ref.elementId)return exact(ref.elementId);
   ref=ref.element;
  }
  if(typeof ref!=='string'||!ref)return null;
  if(byId.has(ref))return exact(ref);
  const name=byName.get(ref)||[];
  const legacy=model==='harbour-island'&&!ref.startsWith('hi-')?exact('hi-'+ref):null;
  if(name.length>1||name.length===1&&legacy&&name[0].id!==legacy.id)return null;
  if(name.length===1)return exact(name[0].id);
  return legacy;
 }
 return {resolve,exact};
}
