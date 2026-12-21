// An append-only local awareness journal. No operational status, authorization,
// project-store mutations, or external effects are represented in this model.
export const targets=Object.freeze([
 ['zone-a','Area A · Welfare compound',315,78],['zone-b','Area B · Laydown',700,78],
 ['link-01','L01 · Service connection',330,180],['link-02','L02 · Service connection',595,273],
 ['node-01','S01 · Supply symbol',160,126],['node-02','S02 · Services symbol',628,126],['node-03','S03 · Washdown symbol',484,236]
].map(Object.freeze));
export const kinds=Object.freeze(['Drawing observation','Planned change review','Impairment awareness','Work protection review request']);
const clean=(v,max)=>String(v??'').trim().slice(0,max);
export function appendDraft(events,input,at,id){
 const target=clean(input.target,30),kind=clean(input.kind,70),source=clean(input.source,100),owner=clean(input.owner,80),due=clean(input.due,10),note=clean(input.note,500);
 if(!targets.some(x=>x[0]===target)||!kinds.includes(kind)||!source||!owner||!/^\d{4}-\d{2}-\d{2}$/.test(due)||!note||!id||events.some(e=>e.id===id))throw Error('Complete the drawing item, trigger, reference, owner, due date and review question.');
 return [...events,Object.freeze({type:'draft',id,target,kind,source,owner,due,note,at})];
}
export function appendReview(events,id,input,at){
 const action=input.action,actor=clean(input.actor,80),note=clean(input.note,500);
 if(!events.some(e=>e.type==='draft'&&e.id===id)||!['request','note'].includes(action)||!actor||!note)throw Error('Choose a local review action and enter a name and note.');
 return [...events,Object.freeze({type:'review',id,action,actor,note,at})];
}
export function project(events){
 const records=new Map();
 for(const e of events){
  if(e.type==='draft')records.set(e.id,{...e,status:'Draft',events:[e]});
  else if(e.type==='review'&&records.has(e.id)){
   const p=records.get(e.id);p.status=e.action==='request'?'Review requested locally':'Review note added';p.events.push(e);
  }
 }
 return [...records.values()].reverse();
}
