// PACK's complementary cost-of-doing lens. Pure, read-only; never mark a hold
// resolved, promote package status, or claim actual work has been authorized.
import {validDate,dayOf,wdOf} from '../../engine/time.js';
import {edges} from '../host/schedule-logic.js';
const n=v=>v!==null&&v!==undefined&&v!==''&&Number.isFinite(Number(v))&&Number(v)>=0?Number(v):null;
const key=h=>h.kind+'|'+h.id;
const sum=xs=>xs.length&&xs.every(v=>v!==null)?xs.reduce((a,b)=>a+b,0):null;
const unique=xs=>[...new Set(xs)];
const groupKey=ids=>ids.slice().sort().join(' • ');
const readyPerc=a=>n(a?.pct);
const allMapped=p=>p?.holds||[];
const ownStored=p=>/^(constrained|on hold|held)$/i.test(String(p?.stored||''));
export function unlockModel(packages,db,project,{shiftHours=8,today=''}={}){
 const work=(db.activities||[]).filter(a=>a.project===project);
 const activityBy=new Map(work.map(a=>[a.id,a]));
 const scope=new Map((db.wbs||[]).filter(r=>r.project===project).map(r=>[r.id,r]));
 const account=(db.projects||[]).find(p=>p.id===project)||{}, rate=n(account.hourRate);
 const holds=new Map(), byActivity=new Map(), packageBy=new Map(packages.map(p=>[p.id,p])), forecast=new Map();
 const add=(k,id,h)=>{if(!byActivity.has(id))byActivity.set(id,new Set());byActivity.get(id).add(k);if(!holds.has(k))holds.set(k,h)};
 const sourceBy=new Map();
 for(const p of packages)for(const a of p.packageActs||[])if(!forecast.has(a.id))forecast.set(a.id,a);
 // Explicit canonical PATH activity links, plus an exact package reference
 // only where the activity itself belongs to that scope. Parent context is
 // not silently copied into unrelated descendant workfaces.
 for(const p of packages){
  if(p.complete)continue;
  for(const h of allMapped(p)){
   const k=key(h);for(const link of h.activity||[])if(activityBy.has(link.id))add(k,link.id,h);
   if(h.direct&&(h.refs?.includes(p.id)||h.kind==='wbs'&&h.id===p.id))for(const a of p.unfinishedActs||[])if(a.wbs===p.id)add(k,a.id,h);
  }
 }
 for(const h of holds.values())if(!sourceBy.has(h.kind))sourceBy.set(h.kind,new Map((db[h.kind]||[]).filter(r=>!r.project||r.project===project).map(r=>[r.id,r])));
 const sources=[...holds].map(([k,h])=>{const r=sourceBy.get(h.kind)?.get(h.id)||{};return {...h,key:k,answerHours:n(r.answerHours),answerCost:n(r.answerCost)}});
 const units=[];
 for(const [id,blockers] of byActivity){
  const a=activityBy.get(id),pct=readyPerc(a);
  if(pct!==null&&pct>=100)continue;
  const exact=packageBy.get(a.wbs),owner=exact||packages.find(p=>!p.complete&&(p.packageActs||[]).some(v=>v.id===id));
  if(!owner||owner.complete)continue;
  const other=[];
  for(const link of edges(a)){
   const pred=activityBy.get(link.id),p=readyPerc(pred);
   if(!pred||p===null||p<(link.type==='FS'?100:Number.MIN_VALUE))other.push({id:link.id,title:pred?.name||link.id,type:link.type,reason:!pred?'Missing predecessor':p===null?'Progress not entered':link.type==='FS'?'Not complete':'Not started'});
  }
  // A manually held package with no specific mapped blocker is an unresolved
  // status, not an implicit constraint we can mark cleared.
  let ancestor=scope.get(a.wbs),seen=new Set();
  while(ancestor&&!seen.has(ancestor.id)){
   seen.add(ancestor.id);const p=packageBy.get(ancestor.id);
   if(p&&ownStored(p)&&!p.holds?.length)other.push({id:p.id,title:p.name||p.id,type:'WBS',reason:'Stored hold without mapped blocker'});
   ancestor=scope.get(ancestor.parent);
  }
  const plan=forecast.get(id)||{}, start=validDate(a.start)&&validDate(a.finish)&&a.finish>=a.start;
  const days=start?(a.start===a.finish&&!String(a.crew||'').trim()?0:Math.max(1,wdOf(dayOf(a.finish))-wdOf(dayOf(a.start))+1)):null;
  const remaining=days!==null&&pct!==null?days*(1-pct/100):null;
  const crew=n(a.size),hours=remaining!==null&&crew!==null&&shiftHours>0?remaining*crew*shiftHours:null;
  units.push({id,title:a.name||id,packageId:owner.id,packageTitle:owner.name||owner.id,pct,blockers:[...blockers].sort(),other,
   ready:other.length===0,scheduledLater:pct===0&&validDate(plan.forecastStart||a.start)&&today&&(plan.forecastStart||a.start)>today,
   remainingDays:remaining,hours,labourValue:hours!==null&&rate!==null?hours*rate:null,
   float:n(plan.forecastFloat),critical:plan.forecastCritical===true,forecastStart:plan.forecastStart||'',forecastFinish:plan.forecastFinish||''});
 }
 return {sources,units,shiftHours,rate,today};
}
// Candidate sets are unions of the exact minimal blocker set of one or more
// work units. Therefore no selected blocker is irrelevant. Every unit is
// counted once and receives credit only if ALL its mapped blockers are in
// the candidate. Bound exponential search for exceptionally large projects.
export function rankUnlocks(model,{limit=3,order='effort',estimates={},cap=4096}={}){
 limit=Math.max(1,Math.min(8,Number(limit)||3));const sets=new Map(),uniqueSets=new Map();
 for(const u of model.units)if(u.blockers.length<=limit)uniqueSets.set(groupKey(u.blockers),u.blockers);
 let truncated=false;const input=[...uniqueSets.values()].sort((a,b)=>a.length-b.length||groupKey(a).localeCompare(groupKey(b)));
 // Include every individual exact bundle before trying combinations.
 for(const ids of input){if(sets.size>=cap){truncated=true;break}sets.set(groupKey(ids),ids)}
 for(const ids of input){
  if(truncated)break;
  for(const existing of [...sets.values()]){
   const union=unique([...existing,...ids]).sort();if(union.length>limit)continue;
   const k=groupKey(union);if(sets.has(k))continue;
   if(sets.size>=cap){truncated=true;break}sets.set(k,union);
  }
 }
 const sourceMap=new Map(model.sources.map(h=>[h.key,h]));
 const resolutions=ids=>ids.map(k=>{
  const h=sourceMap.get(k),e=estimates[k]||{};
  return {...h,effort:e.hours!==undefined?n(e.hours):h.answerHours,cost:e.cost!==undefined?n(e.cost):h.answerCost,
   hoursLocal:e.hours!==undefined,costLocal:e.cost!==undefined};
 });
 const groups=[];
 for(const [id,ids] of sets){
  const set=new Set(ids), units=model.units.filter(u=>u.blockers.every(k=>set.has(k)));
  if(!units.length)continue;
  const ready=units.filter(u=>u.ready),res=resolutions(ids);
  const hours=sum(units.map(u=>u.hours)), readyHours=ready.length?sum(ready.map(u=>u.hours)):0;
  // Known subtotal is explicit, never converted to a total if any item unknown.
  const effort=sum(res.map(h=>h.effort)),cost=sum(res.map(h=>h.cost));
  const labourValue=sum(units.map(u=>u.labourValue)),clearLabourCost=effort!==null&&model.rate!==null?effort*model.rate:null;
  const floats=units.map(u=>u.float).filter(v=>v!==null),minFloat=floats.length?Math.min(...floats):null;
  groups.push({id,blockers:ids,res,units,ready,readyHours,hours,labourValue,effort,cost,clearLabourCost,minFloat,
   critical:units.filter(u=>u.critical).length,
   effortKnown:res.filter(h=>h.effort!==null).length,costKnown:res.filter(h=>h.cost!==null).length,
   ratio:effort!==null&&effort>0&&hours!==null?hours/effort:null,
   readyRatio:effort!==null&&effort>0&&readyHours!==null?readyHours/effort:null});
 }
 const desc=(a,b)=> (b??-1)-(a??-1);
 const asc=(a,b)=>(a??Infinity)-(b??Infinity);
 groups.sort((a,b)=>{
  if(order==='hours')return desc(a.readyHours,b.readyHours)||desc(a.hours,b.hours)||a.blockers.length-b.blockers.length||a.id.localeCompare(b.id);
  if(order==='value')return desc(a.labourValue,b.labourValue)||desc(a.readyHours,b.readyHours)||a.blockers.length-b.blockers.length||a.id.localeCompare(b.id);
  if(order==='schedule')return b.critical-a.critical||asc(a.minFloat,b.minFloat)||desc(a.hours,b.hours)||a.blockers.length-b.blockers.length||a.id.localeCompare(b.id);
  // Actual answerCost may be entirely absent; when it exists prefer known
  // payoff per dollar. Otherwise use recorded resolution effort, not a guess.
  if(order==='cost')return desc(a.cost>0&&a.labourValue!==null?a.labourValue/a.cost:null,b.cost>0&&b.labourValue!==null?b.labourValue/b.cost:null)||desc(a.readyRatio,b.readyRatio)||a.blockers.length-b.blockers.length||desc(a.hours,b.hours)||a.id.localeCompare(b.id);
  // Measured effort first. Unknown resolution effort remains explicit and is
  // ranked by mapped-hours per blocker, never as zero-cost work.
  const priority=g=>g.readyHours>0?(g.readyRatio!==null?0:1):(g.ratio!==null?2:3);
  return priority(a)-priority(b)||desc(a.readyRatio,b.readyRatio)||desc(a.ratio,b.ratio)||
    desc(a.readyHours===null?null:a.readyHours/a.blockers.length,b.readyHours===null?null:b.readyHours/b.blockers.length)||
    desc(a.hours===null?null:a.hours/a.blockers.length,b.hours===null?null:b.hours/b.blockers.length)||
    a.blockers.length-b.blockers.length||a.id.localeCompare(b.id);
 });
 return {groups,truncated,limit,unmodellable:model.units.filter(u=>u.hours===null).length};
}

// A scenario is a transient copy of the selected sources with only the
// canonical hold predicates neutralized. All links and schedule logic remain.
const clearStatus={rfis:'Closed',submittals:'Approved',permits:'Issued',inventory:'Received',packages:'Issued for construction',requirements:'Met',issues:'Resolved',commitments:'Committed',wbs:'Ready'};
export function scenarioDB(db,project,ids){
 const selected=new Set(ids);const result={...db};
 for(const [kind,status] of Object.entries(clearStatus)){
  if(!Array.isArray(db[kind]))continue;
  result[kind]=db[kind].map(r=>(!r.project||r.project===project)&&selected.has(kind+'|'+r.id)?{...r,status,...(kind==='inventory'&&n(r.ordered)!==null?{received:Number(r.ordered)}:{})}:r);
 }
 return result;
}
