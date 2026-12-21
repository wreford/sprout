// Crew labels/sizes are activity planning inputs, not names, actual headcount or work authorisation.
// All date logic is delegated to the existing Schedule/PATH engine.
import {hierarchy,modelLinks} from '../host/project-graph.js';
import {dateMS,dayOf,isoOf,addWork,nextWork,workdays,wdOf,validDate} from '../../engine/time.js';
import {milestone,started,compare} from './schedule-studio-model.js';
import {resourceProfile} from './path-analysis-model.js';
import {KINDS as SITE_KINDS} from './site-path-engine.js';
export const KINDS=[...new Set([...SITE_KINDS,'changes'])];
const integer=n=>n!==null&&n!==''&&n!==undefined&&Number.isSafeInteger(Number(n))?Number(n):null;
const numeric=n=>n!==null&&n!==''&&n!==undefined&&Number.isFinite(Number(n))?Number(n):null;
const wholePos=n=>integer(n)>0?integer(n):null;
const text=x=>String(x??'').trim();
const byId=rows=>new Map(rows.map(r=>[r.id,r]));
const boxOK=b=>Array.isArray(b)&&b.length===6&&b.every(Number.isFinite)&&b[0]<b[1]&&b[2]<b[3];
const name=r=>r?.name||r?.title||r?.element||r?.id||'Unmapped';
export const active=a=>a&&numeric(a.pct)!==null&&Number(a.pct)>=0&&Number(a.pct)<100&&!milestone(a);
export const fmtSize=a=>a.size===null?'Unknown':String(a.size);
const forecastRange=(a,today)=>a?.start&&a?.finish&&validDate(a.start)&&validDate(a.finish)&&validDate(today)?{start:[a.resume||a.start,today].sort().at(-1),finish:a.finish}:null;
export function overlap(a,b,today){const x=forecastRange(a,today),y=forecastRange(b,today);return !!(x&&y&&x.finish>=x.start&&y.finish>=y.start&&[x.start,y.start].sort().at(-1)<=[x.finish,y.finish].sort()[0]&&workdays([x.start,y.start].sort().at(-1),[x.finish,y.finish].sort()[0])>0)}
export function model(db,project,plan,today){
 const exact=k=>(db[k]||[]).filter(r=>r.project===project),records=exact('activities'),nodes=(db.wbs||[]).filter(r=>r.project===project||r.id===project),graph=hierarchy(nodes),rows=byId(plan?.rows||[]);
 const ownSite=exact('model-sites'),site=ownSite.length===1?ownSite[0]:null;
 const elements=site?(db['model-elements']||[]).filter(e=>e.model===site.model&&e.project===project):[],elementBy=byId(elements),macros=elements.filter(e=>!e.detailOf&&!e.macroOf&&boxOK(e.box)),macroBy=byId(macros);
 const components=exact('components'),links=modelLinks(components,elements),map=new Map(),uncertain=new Set();
 for(const c of components){
  if(!c.activity||!rows.has(c.activity))continue;
  let e=c.modelElement?elementBy.get(c.modelElement):links.lookup(c.name).element;
  if(!e){uncertain.add(c.activity);continue}
  const seen=new Set();while(e&&(e.macroOf||e.detailOf)&&!seen.has(e.id)){seen.add(e.id);e=elementBy.get(e.macroOf||e.detailOf)}
  if(!e||!macroBy.has(e.id)){uncertain.add(c.activity);continue}
  if(!map.has(c.activity))map.set(c.activity,new Set());map.get(c.activity).add(e.id)
 }
 const activities=records.filter(active).map(a=>{
  const r=rows.get(a.id),chain=graph.ancestors(a.wbs),anc=chain.map(id=>graph.byId.get(id)).filter(Boolean),pkg=anc.find(x=>['IWP','CWP'].includes(x.type))||graph.byId.get(a.wbs),zone=anc.find(x=>x.type==='CWA')||anc.filter(x=>x.id!==project).at(-1);
  const remaining=wholePos(r?.remaining),size=wholePos(a.size),eligible=Boolean(a.crew&&size!==null&&remaining!==null&&forecastRange(r,today)?.finish>=today);
  return {id:a.id,name:name(a),crew:a.crew||'',size,pct:Number(a.pct),raw:a,row:r,remaining,eligible,ancestors:chain,package:pkg?.id||'',packageName:name(pkg),zone:zone?.id||'',zoneName:name(zone),mapped:[...(map.get(a.id)||[])],partialMap:uncertain.has(a.id)};
 }).sort((a,b)=>a.zoneName.localeCompare(b.zoneName)||String(a.row?.start||'').localeCompare(String(b.row?.start||''))||a.name.localeCompare(b.name));
 const crews=[...new Set(activities.map(a=>a.crew).filter(Boolean))].sort(),p=(db.projects||[]).find(p=>p.id===project);
 return {project,today,title:name(p),projectRecord:p,activities,activityBy:byId(activities),crews,plan,records,site,macros};
}
export function choose(model,crew,packageId='',search=''){
 const q=text(search).toLocaleLowerCase();
 return model.activities.filter(a=>(!crew||a.crew===crew)&&(!packageId||a.ancestors.includes(packageId))&&(!q||[a.name,a.id,a.packageName,a.zoneName,a.crew].join(' ').toLocaleLowerCase().includes(q)));
}
function editSize(a,size,remaining,mode){
 const edit={...a.raw,size};
 if(mode==='linear'&&remaining!==a.remaining){
  if(a.raw.fixed)throw Error('Fixed-duration work cannot use the proportional duration assumption.');
  if(started(a.raw))edit['remaining-days']=remaining;
  else {
   if(!validDate(a.raw.start))throw Error('Unstarted activity requires a valid stored start date.');
   edit.finish=isoOf(addWork(nextWork(dayOf(a.raw.start)),remaining-1));
  }
 }
 return edit;
}
export function transfer(m,{source,target,people,mode='staff',capacity=null,hours=null,horizon=12}){
 const a=m.activityBy.get(source),b=m.activityBy.get(target),n=wholePos(people);
 if(source===target||!a?.eligible||!b?.eligible)throw Error('Choose two different unfinished activities with known crew, staffing and forecast duration.');
 if(a.crew!==b.crew)throw Error('Only exactly matching crew categories may be transferred; trade qualifications are not inferred.');
 if(!n||n>=a.size)throw Error('Transfer whole people while retaining at least one planned person on the source.');
 if(!['staff','linear'].includes(mode))throw Error('Choose an explicit duration assumption.');
 if(mode==='linear'&&(a.raw.fixed||b.raw.fixed))throw Error('Fixed-duration work cannot use proportional staffing.');
 if(capacity!==null&&(integer(capacity)===null||Number(capacity)<0))throw Error('Available capacity must be blank or a nonnegative whole-person input.');
 const cap=capacity===null?null:Number(capacity);
 if(hours!==null&&(numeric(hours)===null||Number(hours)<=0||Number(hours)>24))throw Error('Enter paid hours per working day between 0 and 24, or leave blank.');
 if(![6,12,26,52,104].includes(Number(horizon)))throw Error('Choose a valid forecast horizon.');
 const sizes=[a.size-n,b.size+n],next=[a,b].map((r,i)=>mode==='linear'?Math.max(1,Math.ceil(r.size*r.remaining/sizes[i])):r.remaining);
 if(next.some(d=>d>36500||!Number.isSafeInteger(d)))throw Error('Revised remaining duration is outside the supported schedule range.');
 const changes=[a,b].map((r,i)=>({id:r.id,fromSize:r.size,toSize:sizes[i],fromRemaining:r.remaining,toRemaining:next[i],before:r.raw,after:editSize(r,sizes[i],next[i],mode)}));
 return {project:m.project,date:m.today,crew:a.crew,source:a.id,target:b.id,people:n,mode,capacity:cap,hours:hours===null?null:Number(hours),horizon:Number(horizon),changes,overlap:overlap(a.row,b.row,m.today)};
}
export function updated(db,p){const edits=byId(p.changes.map(c=>c.after));return {...db,activities:(db.activities||[]).map(a=>edits.get(a.id)||a)}}
function loading(records,plan,date,crew,capacity,horizon){
 const p=resourceProfile(records,plan,date,{trade:crew,capacity,weeks:horizon});
 const over=capacity===null?null:p.weeks.reduce((a,b)=>a+b.overDays,0),excess=capacity===null?null:p.weeks.reduce((a,b)=>a+b.excess,0);
 return {peak:p.peak,personDays:p.totalPersonDays,over,excess,utilization:capacity>0?p.peak/capacity*100:null,missing:p.missing.length,weeks:p.weeks.map(w=>({week:w.week,peak:w.peak,personDays:w.personDays,overDays:w.overDays,excess:w.excess}))};
}
export function assessment(m,p,nextPlan){
 const delta=compare(m.plan,nextPlan),by=byId(nextPlan.rows),afterRecords=m.records.map(a=>p.changes.find(c=>c.id===a.id)?.after||a);
 const baseline=loading(m.records,m.plan,p.date,p.crew,p.capacity,p.horizon),branch=loading(afterRecords,nextPlan,p.date,p.crew,p.capacity,p.horizon);
 const a=p.changes.map(c=>{const r=by.get(c.id),old=m.activityBy.get(c.id).row;return {id:c.id,name:m.activityBy.get(c.id).name,from:c.fromSize,to:c.toSize,fromFinish:old.finish,toFinish:r.finish,fromFloat:old.float,toFloat:r.float,fromRemaining:old.remaining,toRemaining:r.remaining}});
 if(a.some(x=>!wholePos(x.toRemaining)))throw Error('Native schedule did not return valid remaining durations for both activities.');
 const pd0=a.reduce((s,x)=>s+x.from*x.fromRemaining,0),pd1=a.reduce((s,x)=>s+x.to*x.toRemaining,0);
 const rate=numeric(m.projectRecord?.hourRate),indirect=numeric(m.projectRecord?.indirect),costOK=rate!==null&&rate>=0&&p.hours!==null;
 const workingShift=validDate(delta.finish0)&&validDate(delta.finish1)?wdOf(dayOf(delta.finish1))-wdOf(dayOf(delta.finish0)):null;
 return {date:p.date,baseline,branch,activities:a,finish0:delta.finish0,finish1:delta.finish1,finishDelta:delta.delta,workingShift,critical0:delta.critical0,critical1:delta.critical1,affected:delta.impact.map(r=>({id:r.id,name:r.name,start:r.start,finish:r.finish,float:r.float,critical:r.critical})),cost:{personDaysBefore:pd0,personDaysAfter:pd1,rate:rate!==null&&rate>=0?rate:null,hours:p.hours,labourBefore:costOK?pd0*rate*p.hours:null,labourAfter:costOK?pd1*rate*p.hours:null,indirectRate:indirect!==null&&indirect>=0?indirect:null,delayDelta:workingShift!==null&&indirect!==null&&indirect>=0?workingShift*indirect:null}};
}
export function reviewedDraft(m,p,a,{id,reviewer,reason,apply=false,when}){
 if(!text(reviewer)||!text(reason)||!id||!validDate(when))throw Error('Enter a reviewer, reason and review date.');
 const x=m.activityBy.get(p.source),y=m.activityBy.get(p.target);
 return {id,project:m.project,title:'Crew planning: '+x.name+' → '+y.name,kind:'Potential change',cause:'Crew allocation',status:'Draft',raised:when,owner:text(reviewer),reason:text(reason),links:[p.source,p.target,x.package,y.package].filter(Boolean).filter((v,i,l)=>l.indexOf(v)===i).join(', '),basis:'Planning comparison only; not an authorisation to execute.',crewCapacity:{version:1,reviewer:text(reviewer),mode:p.mode,people:p.people,crew:p.crew,activityIds:[p.source,p.target],staffingApplied:Boolean(apply),scheduleDataDate:p.date,capacity:p.capacity,horizon:p.horizon,overlappingForecast:p.overlap,activities:a.activities,baseline:a.baseline,branch:a.branch,finish0:a.finish0,finish1:a.finish1,affected:a.affected,cost:a.cost}};
}
export function capacityFor(m,crew,capacity,horizon){return loading(m.records,m.plan,m.today,crew,capacity,horizon)}
