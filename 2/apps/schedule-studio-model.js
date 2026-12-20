// Edits the existing activity records. Forecasts always come from the common
// Schedule/PATH engine, never an independent CPM implementation.
import {dateMS as day,DAY_MS as MS} from '../../engine/time.js';
import {parseIds,edges} from '../host/schedule-logic.js';
export {parseIds,edges};
export const editable=a=>({start:a.start||'',finish:a.finish||'',after:parseIds(a.after),with:parseIds(a.with)});
const workingDay=d=>Number.isFinite(day(d))&&![0,6].includes(new Date(day(d)).getUTCDay());
const equalIds=(a,b)=>a.length===b.length&&a.every(x=>b.includes(x))&&b.every(x=>a.includes(x));
export function changed(a,d){const b=editable(a);return b.start!==d.start||b.finish!==d.finish||!equalIds(b.after,d.after)||!equalIds(b.with,d.with)}
export function patched(base,draft){return {...base,start:draft.start,finish:draft.finish,after:draft.after.join(', '),with:draft.with.join(', ')}}
export function validate(records,drafts){
 const by=new Map(records.map(a=>[a.id,a])), proposed=new Map(by), errors=[];
 for(const [key,d] of drafts){
  const a=by.get(key);if(!a){errors.push('Activity no longer exists: '+key);continue}
  if(!changed(a,d))continue;
  if(Number(a.pct)>=100){errors.push(a.name+': completed activities cannot be changed.');continue}
  if(Number(a.pct)>0&&(d.start!==a.start||!equalIds(d.after,parseIds(a.after))||!equalIds(d.with,parseIds(a.with))))errors.push(a.name+': started work retains its start and predecessors.');
  if(!Number.isFinite(day(d.start)+day(d.finish))||day(d.finish)<day(d.start))errors.push(a.name+': enter valid dates with finish on or after start.');
  else if(d.start!==a.start&&!workingDay(d.start)||d.finish!==a.finish&&!workingDay(d.finish))errors.push(a.name+': changed planned dates must be Monday–Friday on the current working calendar.');
  if(!a.crew&&a.start===a.finish&&d.start!==d.finish)errors.push(a.name+': a milestone must keep one date.');
  const all=[...d.after,...d.with];if(new Set(all).size!==all.length)errors.push(a.name+': a predecessor can have only one relationship.');
  for(const id of all)if(id===key)errors.push(a.name+': an activity cannot depend on itself.');else if(!by.has(id))errors.push(a.name+': predecessor '+id+' is not in this project.');
  proposed.set(key,patched(a,d));
 }
 // Kahn's algorithm avoids recursion limits; unresolved pre-existing links
 // are left visible in Controls and do not manufacture cross-project edges.
 const degree=new Map(), successors=new Map();
 for(const [id,a] of proposed){const parents=[...new Set(edges(a).map(x=>x.id).filter(x=>proposed.has(x)))];degree.set(id,parents.length);for(const p of parents)(successors.get(p)||successors.set(p,[]).get(p)).push(id)}
 const q=[...degree].filter(([,n])=>n===0).map(([id])=>id);
 for(let i=0;i<q.length;i++)for(const next of successors.get(q[i])||[]){degree.set(next,degree.get(next)-1);if(degree.get(next)===0)q.push(next)}
 if(q.length!==proposed.size){const names=[...degree].filter(([,n])=>n>0).slice(0,5).map(([id])=>by.get(id)?.name||id);errors.push('Circular logic blocks scheduling. Review: '+names.join(', ')+(proposed.size-q.length>5?'…':''))}
 return {errors,records:[...proposed.values()]};
}
export const deltaDays=(a,b)=>Number.isFinite(day(a)+day(b))?Math.round((day(a)-day(b))/MS):null;
export function compare(before,after){
 const b=new Map((before?.rows||[]).map(r=>[r.id,r])), a=new Map((after?.rows||[]).map(r=>[r.id,r]));
 if(!b.size||b.size!==a.size||[...b.keys()].some(id=>!a.has(id)))throw Error('Forecast did not return the same complete activity network.');
 for(const r of [...b.values(),...a.values()])if(!Number.isFinite(day(r.start)+day(r.finish)))throw Error('Forecast contains invalid dates for '+r.id);
 const impact=[...a.values()].map(r=>{const was=b.get(r.id);return {id:r.id,name:r.name,crew:r.crew,before:was,after:r,start:deltaDays(r.start,was.start),finish:deltaDays(r.finish,was.finish),float:Number.isFinite(Number(r.float))&&Number.isFinite(Number(was.float))?Number(r.float)-Number(was.float):null,critical:Boolean(r.critical)!==Boolean(was.critical)}})
 .filter(r=>r.start!==0||r.finish!==0||r.float!==0||r.critical)
 .sort((x,y)=>Math.abs(y.finish)-Math.abs(x.finish)||Math.abs(y.start)-Math.abs(x.start)||String(x.name).localeCompare(String(y.name)));
 const finish0=before.finish||[...b.values()].reduce((m,r)=>r.finish>m?r.finish:m,''),finish1=after.finish||[...a.values()].reduce((m,r)=>r.finish>m?r.finish:m,'');
 return {impact,finish0,finish1,delta:deltaDays(finish1,finish0),critical0:[...b.values()].filter(r=>r.critical).length,critical1:[...a.values()].filter(r=>r.critical).length,moved:impact.filter(r=>r.start||r.finish).length,criticalChanges:impact.filter(r=>r.critical).length};
}
export function following(records,id){
 const out=[];for(const a of records)for(const e of edges(a))if(e.id===id)out.push({id:a.id,type:e.type});return out;
}
export const labelDelta=n=>n===null?'—':n===0?'0 d':(n>0?'+':'')+n+' d';
