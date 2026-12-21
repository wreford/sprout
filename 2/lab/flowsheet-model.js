// An append-only local awareness journal. No operational status, authorization,
// project-store mutations, or external effects are represented in this model.
import {validDate} from '../../engine/time.js';
export const targets=Object.freeze([
 ['zone-a','Area A · Welfare compound',315,78],['zone-b','Area B · Laydown',700,78],
 ['link-01','L01 · Service connection',330,180],['link-02','L02 · Service connection',595,273],
 ['node-01','S01 · Supply symbol',160,126],['node-02','S02 · Services symbol',628,126],['node-03','S03 · Washdown symbol',484,236]
].map(Object.freeze));
export const kinds=Object.freeze(['Drawing observation','Planned change review','Impairment awareness','Work protection review request']);
export const journalKey='taskiap.lab.flowsheet.v1';
const clean=(v,max)=>String(v??'').trim().slice(0,max);
const validTime=v=>typeof v==='string'&&Number.isFinite(Date.parse(v));
export function appendDraft(events,input,at,id){
 const target=clean(input.target,30),kind=clean(input.kind,70),source=clean(input.source,100),owner=clean(input.owner,80),due=typeof input.due==='string'?input.due.trim():'',note=clean(input.note,500);
 if(!targets.some(x=>x[0]===target)||!kinds.includes(kind)||!source||!owner||!validDate(due)||!note||typeof id!=='string'||!id||events.some(e=>e.id===id)||!validTime(at))throw Error('Complete the drawing item, trigger, reference, owner, valid due date and review question.');
 return [...events,Object.freeze({type:'draft',id,target,kind,source,owner,due,note,at})];
}
export function appendReview(events,id,input,at){
 const action=input.action,actor=clean(input.actor,80),note=clean(input.note,500);
 if(!events.some(e=>e.type==='draft'&&e.id===id)||!['request','note'].includes(action)||!actor||!note||!validTime(at))throw Error('Choose a local review action and enter a name and note.');
 return [...events,Object.freeze({type:'review',id,action,actor,note,at})];
}
export function project(events){
 const records=new Map();
 for(const e of events){
  if(e.type==='draft')records.set(e.id,{...e,status:'Draft',events:[e]});
  else if(e.type==='review'&&records.has(e.id)){
   const p=records.get(e.id);
   // A subsequent awareness note is not a cancellation of the review request,
   // and neither action represents acceptance or official approval.
   if(e.action==='request')p.status='Review requested locally';else if(p.status==='Draft')p.status='Review note added';
   p.events.push(e);
  }
 }
 return [...records.values()].reverse();
}
function restore(events){
 if(!Array.isArray(events))throw Error('Stored markup history is not an array.');
 const checked=[],drafts=new Map();
 for(const e of events){
  if(!e||typeof e!=='object'||!['draft','review'].includes(e.type))throw Error('Unknown stored markup event.');
  // Validate without changing the original stored record; only valid events
  // enter the projection. Duplicate/unknown IDs leave storage untouched.
  if(e.type==='draft'){if(drafts.has(e.id))throw Error('Duplicate stored markup ID.');const v=appendDraft([],e,e.at,e.id).at(-1);drafts.set(v.id,v);checked.push(v)}else{const d=drafts.get(e.id);if(!d)throw Error('Stored review has no draft.');checked.push(appendReview([d],e.id,e,e.at).at(-1))}
 }
 return checked;
}
const entryKeys=(storage,key)=>Array.from({length:storage.length},(_,i)=>storage.key(i)).filter(k=>typeof k==='string'&&k.startsWith(key+'.event.'));
export function readJournal(storage,key=journalKey){
 const raw=storage.getItem(key),base=raw==null?[]:JSON.parse(raw);
 if(!Array.isArray(base))throw Error('Stored markup history is not an array.');
 const extra=[];
 for(const k of entryKeys(storage,key)){
  const json=storage.getItem(k);if(json==null)continue;const entry=JSON.parse(json);
  if(!entry||!Number.isSafeInteger(entry.seq)||entry.seq<1||!entry.event)throw Error('Stored markup event is malformed.');
  extra.push({...entry,key:k});
 }
 extra.sort((a,b)=>a.seq-b.seq||a.key.localeCompare(b.key));
 return {events:restore([...base,...extra.map(x=>x.event)]),seq:Math.max(base.length,...extra.map(x=>x.seq),0)};
}
// Add one event under its own unique storage key so tabs that append at the
// same time cannot overwrite each other's history. The untouched v1 array is
// read first for compatibility; never copy it into the new event keys.
export function commitJournal(storage,transition,uid,key=journalKey){
 const {events,seq}=readJournal(storage,key),next=transition(events);
 if(next.length!==events.length+1||next.slice(0,-1).some((e,i)=>e!==events[i]))throw Error('Expected exactly one appended event.');
 const slot=key+'.event.'+uid;if(!uid||storage.getItem(slot)!==null)throw Error('Duplicate local event key.');
 // Validate next before saving, then write only the new event.
 restore(next);storage.setItem(slot,JSON.stringify({seq:seq+1,event:next.at(-1)}));return readJournal(storage,key).events;
}
// Explicit user clear only; remove exactly the keys present at this instant.
export function clearJournal(storage,key=journalKey){for(const k of entryKeys(storage,key))storage.removeItem(k);storage.removeItem(key)}
export function filterJournal(rows,query='',target=''){
 const q=query.trim().toLowerCase();return rows.filter(r=>(!target||r.target===target)&&(!q||[r.kind,targets.find(x=>x[0]===r.target)?.[1],r.source,r.owner,r.note,r.status,r.due,...r.events.flatMap(e=>[e.actor,e.note])].join(' ').toLowerCase().includes(q)));
}
