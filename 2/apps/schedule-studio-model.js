// Edits the existing activity records. Forecasts always come from the common
// Schedule/PATH engine, never an independent CPM implementation.
import {dateMS as day,DAY_MS as MS} from '../../engine/time.js';
import {parseIds,edges,relationFields} from '../host/schedule-logic.js';
export {parseIds,edges,relationFields};
export const started=a=>Boolean(a?.['actual-start'])||Number(a?.pct)>0;
export const milestone=a=>a?.['activity-type']==='Milestone'||(!a?.['activity-type']&&a?.start===a?.finish&&!a?.crew);
export const statusOf=a=>Number(a?.pct)>=100?'complete':started(a)?'underway':'not-started';
export function newActivity({id,project,name,date,milestone:ms=false}){
 if(!id||!project||!String(name||'').trim()||!Number.isFinite(day(date)))throw Error('Project, name and a valid data date are required.');
 let d=day(date);while([0,6].includes(new Date(d).getUTCDay()))d+=MS;const start=new Date(d).toISOString().slice(0,10);let n=ms?0:4;while(n){d+=MS;if(![0,6].includes(new Date(d).getUTCDay()))n--}
 return {id,project,name:String(name).trim(),start,finish:new Date(d).toISOString().slice(0,10),pct:0,'activity-type':ms?'Milestone':'Task',crew:'',wbs:'',after:'',with:'',links:''};
}
export const editable=a=>({name:a.name||a.id,start:a.start||'',finish:a.finish||'',...Object.fromEntries(Object.values(relationFields).map(k=>[k,parseIds(a[k])])),lag:{...(a.lag||{})},pct:Number(a.pct||0),crew:a.crew||'',size:a.size??'',owner:a.owner||'',wbs:a.wbs||'',actualStart:a['actual-start']||'',actualFinish:a['actual-finish']||'',remainingDays:a['remaining-days']??'',progressMode:a['progress-mode']||'',p6TaskCode:a['p6-task-code']||'',p6ProjectCode:a['p6-project-code']||'',budgetCost:a['budget-cost']??'',actualCost:a['actual-cost']??'',notBefore:a['not-before']||'',finishBy:a['finish-by']||''});
const workingDay=d=>Number.isFinite(day(d))&&![0,6].includes(new Date(day(d)).getUTCDay());
const equalIds=(a,b)=>a.length===b.length&&a.every(x=>b.includes(x))&&b.every(x=>a.includes(x));
export function changed(a,d){const b=editable(a);return b.name!==d.name||b.start!==d.start||b.finish!==d.finish||['pct','crew','size','owner','wbs','actualStart','actualFinish','remainingDays','progressMode','p6TaskCode','p6ProjectCode','budgetCost','actualCost','notBefore','finishBy'].some(k=>b[k]!==d[k])||Object.values(relationFields).some(k=>!equalIds(b[k],d[k]||[]))||edges(b).some(e=>Number(b.lag[e.id]||0)!==Number(d.lag?.[e.id]||0))||edges(d).some(e=>Number(b.lag[e.id]||0)!==Number(d.lag?.[e.id]||0))}
export function patched(base,draft){return {...base,name:draft.name,start:draft.start,finish:draft.finish,pct:draft.pct,crew:draft.crew,size:draft.size,owner:draft.owner,wbs:draft.wbs,'actual-start':draft.actualStart,'actual-finish':draft.actualFinish,'remaining-days':draft.remainingDays,'progress-mode':draft.progressMode,'p6-task-code':draft.p6TaskCode,'p6-project-code':draft.p6ProjectCode,'budget-cost':draft.budgetCost,'actual-cost':draft.actualCost,'not-before':draft.notBefore,'finish-by':draft.finishBy,...Object.fromEntries(Object.values(relationFields).map(k=>[k,(draft[k]||[]).join(', ')])),lag:Object.fromEntries(edges(draft).filter(e=>e.lag).map(e=>[e.id,e.lag]))}}
export function validate(records,drafts,dataDate='',created=new Set()){
 const isLatestStamp=(a,d)=>Number(d.pct)!==Number(a.pct||0)||d.actualStart!==(a['actual-start']||'')||d.actualFinish!==(a['actual-finish']||'')||d.remainingDays!==(a['remaining-days']??'');
 const by=new Map(records.map(a=>[a.id,a])), proposed=new Map(by), errors=[];
 for(const [key,d] of drafts){
  const a=by.get(key);if(!a){errors.push('Activity no longer exists: '+key);continue}
  if(!created.has(key)&&!changed(a,d))continue;
  if(Number(a.pct)>=100&&changed(a,{...d,owner:a.owner||'',wbs:a.wbs||'',budgetCost:a['budget-cost']??'',actualCost:a['actual-cost']??'',p6TaskCode:a['p6-task-code']||'',p6ProjectCode:a['p6-project-code']||''})){errors.push(a.name+': completed activities cannot be rescheduled.');continue}
  if(!created.has(key)&&started(a)&&(d.start!==a.start||Object.values(relationFields).some(k=>!equalIds(d[k]||[],parseIds(a[k])))||edges(d).some(e=>Number(a.lag?.[e.id]||0)!==Number(e.lag||0))))errors.push(a.name+': started work retains its start and predecessors.');
  if(!Number.isFinite(day(d.start)+day(d.finish))||day(d.finish)<day(d.start))errors.push(a.name+': enter valid dates with finish on or after start.');
  else if(d.start!==a.start&&!workingDay(d.start)||d.finish!==a.finish&&!workingDay(d.finish))errors.push(a.name+': changed planned dates must be Monday–Friday on the current working calendar.');
  if(milestone(a)&&d.start!==d.finish)errors.push(a.name+': a milestone must keep one date.');
  if(!String(d.name||'').trim())errors.push(a.id+': activity name is required.');
  if(!Number.isFinite(Number(d.pct))||Number(d.pct)<0||Number(d.pct)>100)errors.push(a.name+': progress must be 0–100%.');
  if(d.size!==''&&(!Number.isInteger(Number(d.size))||Number(d.size)<0))errors.push(a.name+': crew size must be a nonnegative whole number.');
  for(const key of ['budgetCost','actualCost'])if(d[key]!==''&&(!Number.isFinite(Number(d[key]))||Number(d[key])<0))errors.push(a.name+': costs must be nonnegative finite numbers.');
  for(const key of ['notBefore','finishBy'])if(d[key]&&!workingDay(d[key]))errors.push(a.name+': constraints require a valid working date.');
  const actualChanged=Number(d.pct)!==Number(a.pct||0)||d.actualStart!==(a['actual-start']||'')||d.actualFinish!==(a['actual-finish']||'');
  const commenced=Boolean(d.actualStart)||Number(d.pct)>0;
  if(d.remainingDays!==''&&d.remainingDays!==undefined){const r=Number(d.remainingDays);if(!Number.isInteger(r)||r<0||r>36500)errors.push(a.name+': remaining duration must be a whole number from 0 to 36500.');else if(Number(d.pct)>=100||milestone(a)){if(r!==0)errors.push(a.name+': complete work and milestones have zero remaining duration.')}else if(!commenced||r===0)errors.push(a.name+': enter positive remaining working days for in-progress work, or clear the field for an automatic estimate.');}
  if(d.progressMode&&!['Retained logic','Progress override'].includes(d.progressMode))errors.push(a.name+': invalid progress logic mode.');
  if(d.progressMode==='Retained logic'&&Number(d.pct)<100&&(!d.actualStart||milestone(a)||!(Number(d.remainingDays)>0)))errors.push(a.name+': retained logic requires a reported actual start and positive explicit remaining duration.');
  const prevStamp=a['status-date']||'';if(isLatestStamp(a,d)&&dataDate&&(d.actualStart>dataDate||d.actualFinish>dataDate))errors.push(a.name+': reported actual dates cannot be after the data date.');if(isLatestStamp(a,d)&&dataDate&&prevStamp&&dataDate<prevStamp)errors.push(a.name+': status cannot overwrite a later reported data date ('+prevStamp+').');
  if(actualChanged){
   if(!commenced&&d.actualFinish)errors.push(a.name+': not-started work cannot have an actual finish.');
   if(commenced&&!workingDay(d.actualStart))errors.push(a.name+': started work needs a valid weekday actual start.');
   if(Number(d.pct)>=100&&(!workingDay(d.actualFinish)||d.actualFinish<d.actualStart))errors.push(a.name+': completed work needs a valid actual finish on or after actual start.');
   if(milestone(a)&&commenced&&Number(d.pct)<100)errors.push(a.name+': a milestone is either not started or achieved.');
   if(milestone(a)&&d.actualFinish&&d.actualStart!==d.actualFinish)errors.push(a.name+': a milestone has one actual date.');
   if(Number(d.pct)<100&&d.actualFinish)errors.push(a.name+': actual finish requires 100% progress.');
   if(dataDate&&(d.actualStart>dataDate||d.actualFinish>dataDate))errors.push(a.name+': actual dates cannot be after the data date.');
  }
  const all=edges(d).map(e=>e.id);
  for(const e of edges(d))if(!Number.isInteger(Number(d.lag?.[e.id]||0))||Math.abs(Number(d.lag?.[e.id]||0))>3650)errors.push(a.name+': relationship lag must be a whole working day between -3650 and 3650.');if(new Set(all).size!==all.length)errors.push(a.name+': a predecessor can have only one relationship.');
  for(const id of all)if(id===key)errors.push(a.name+': an activity cannot depend on itself.');else if(!by.has(id))errors.push(a.name+': predecessor '+id+' is not in this project.');
  proposed.set(key,{...patched(a,d),...(dataDate&&isLatestStamp(a,d)?{'status-date':dataDate}:{})});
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
export function compare(before,after,added=new Set()){
 const b=new Map((before?.rows||[]).map(r=>[r.id,r])), a=new Map((after?.rows||[]).map(r=>[r.id,r]));
 if((!b.size&&!added.size)||b.size+added.size!==a.size||[...b.keys()].some(id=>!a.has(id))||[...added].some(id=>b.has(id)||!a.has(id)))throw Error('Forecast did not return the same complete activity network (including proposed additions).');
 for(const r of [...b.values(),...a.values()])if(!Number.isFinite(day(r.start)+day(r.finish)))throw Error('Forecast contains invalid dates for '+r.id);
 const impact=[...a.values()].map(r=>{const was=b.get(r.id);if(!was)return {id:r.id,name:r.name,crew:r.crew,before:null,after:r,start:null,finish:null,float:null,critical:!!r.critical,added:true};return {id:r.id,name:r.name,crew:r.crew,before:was,after:r,start:deltaDays(r.start,was.start),finish:deltaDays(r.finish,was.finish),resume:r.resume!==was.resume, float:Number.isFinite(Number(r.float))&&Number.isFinite(Number(was.float))?Number(r.float)-Number(was.float):null,critical:Boolean(r.critical)!==Boolean(was.critical)}})
 .filter(r=>r.added||r.start!==0||r.finish!==0||r.float!==0||r.critical||r.resume)
 .sort((x,y)=>Math.abs(y.finish)-Math.abs(x.finish)||Math.abs(y.start)-Math.abs(x.start)||String(x.name).localeCompare(String(y.name)));
 const finish0=before.finish||[...b.values()].reduce((m,r)=>r.finish>m?r.finish:m,''),finish1=after.finish||[...a.values()].reduce((m,r)=>r.finish>m?r.finish:m,'');
 return {impact,finish0,finish1,delta:deltaDays(finish1,finish0),critical0:[...b.values()].filter(r=>r.critical).length,critical1:[...a.values()].filter(r=>r.critical).length,moved:impact.filter(r=>r.start||r.finish).length,added:added.size,criticalChanges:impact.filter(r=>r.critical).length};
}
export function following(records,id){
 const out=[];for(const a of records)for(const e of edges(a))if(e.id===id)out.push({id:a.id,type:e.type,...(e.lag?{lag:e.lag}:{})});return out;
}
export const labelDelta=n=>n===null?'—':n===0?'0 d':(n>0?'+':'')+n+' d';
