// Shared schedule projections. No second CPM, no invented costs, no resource assignment inference.
import {dateMS,DAY_MS as DAY,wdOf,dayOf} from '../../engine/time.js';
import {edges} from '../host/schedule-logic.js';
import {started,milestone} from './schedule-studio-model.js';
const iso=n=>new Date(n).toISOString().slice(0,10);
const work=n=>{const d=new Date(n).getUTCDay();return d!==0&&d!==6};
const num=n=>n!==''&&n!=null&&Number.isFinite(Number(n))?Number(n):null;
const weekdays=(s,f)=>{if(!Number.isFinite(s+f)||f<s)return 0;const n=Math.round((f-s)/DAY)+1,full=Math.floor(n/7),r=n%7;let days=full*5;for(let x=0;x<r;x++)if(work(s+x*DAY))days++;return days};
const monday=n=>n-((new Date(n).getUTCDay()+6)%7)*DAY;
export function resourceProfile(records,plan,today,{weeks=12,trade='',capacity=null}={}){
 const first=monday(dateMS(today)),start=dateMS(today),end=first+Math.min(104,Math.max(1,weeks))*7*DAY;
 if(!Number.isFinite(first))throw Error('Valid data date required.');
 const by=new Map((plan?.rows||[]).map(r=>[r.id,r])), daily=new Map(),trades=new Set(),missing=[],activities=[];
 for(const a of records){
  if(Number(a.pct)>=100||trade&&a.crew!==trade)continue;
  const r=by.get(a.id),s=dateMS(r?.resume||r?.start),f=dateMS(r?.finish);
  if(!Number.isFinite(s+f)||f<start||s>=end||r.milestone)continue;
  const size=num(a.size);if(size===null||size<0){missing.push(a.id);continue}
  if(!size)continue;
  const crew=a.crew||'Unassigned';trades.add(crew);activities.push({id:a.id,crew,size,start:r.resume||r.start,finish:r.finish,float:r.float,pct:a.pct,started:started(a),name:a.name});
  for(let x=Math.max(start,s,first);x<=f&&x<end;x+=DAY){if(!work(x))continue;let row=daily.get(x);if(!row)daily.set(x,row={total:0,crew:new Map(),ids:[]});row.total+=size;row.crew.set(crew,(row.crew.get(crew)||0)+size);row.ids.push(a.id)}
 }
 const out=[];for(let x=first;x<end;x+=7*DAY){const days=[];for(let d=x;d<x+7*DAY;d+=DAY)if(work(d)&&d>=start)days.push({date:iso(d),...(daily.get(d)||{total:0,crew:new Map(),ids:[]})});const peak=days.reduce((a,b)=>b.total>a.total?b:a,{total:0,date:'',ids:[]});
 const byTrade=Object.fromEntries([...trades].sort().map(t=>[t,Math.max(0,...days.map(d=>d.crew.get(t)||0))]));
 out.push({week:iso(x),peak:peak.total,peakDate:peak.date,peakIds:peak.ids,average:days.length?days.reduce((n,d)=>n+d.total,0)/days.length:0,personDays:days.reduce((n,d)=>n+d.total,0),byTrade,overDays:capacity==null?null:days.filter(d=>d.total>capacity).length,excess:capacity==null?null:days.reduce((n,d)=>n+Math.max(0,d.total-capacity),0)})}
 return {weeks:out,trades:[...new Set(records.filter(r=>r.crew).map(r=>r.crew))].sort(),missing,activities,totalPersonDays:out.reduce((n,w)=>n+w.personDays,0),peak:Math.max(0,...out.map(w=>w.peak))};
}
export function healthChecks(records,plan,today){
 const rows=plan?.rows||[],by=new Map(rows.map(r=>[r.id,r])),active=records.filter(a=>Number(a.pct)<100),allIds=new Set(records.map(a=>a.id)),succ=new Set(records.flatMap(a=>edges(a).map(e=>e.id))),rels=active.flatMap(a=>edges(a).map(e=>({...e,activity:a.id})));
 const checks=[];
 const add=(key,label,ids,note,denominator=active.length)=>checks.push({key,label,ids:[...new Set(ids)],count:ids.length,denominator,note});
 add('open-ends','Missing logic',active.filter(a=>!edges(a).length||!succ.has(a.id)).map(a=>a.id),'Review intentional start/end milestones.');
 add('missing','Broken links',rels.filter(e=>!allIds.has(e.id)).map(e=>e.activity),'Predecessor not present in project.',rels.length);
 add('leads','Negative lag',rels.filter(e=>Number(e.lag)<0).map(e=>e.activity),'Review leads for hidden work.',rels.length);
 add('lags','Positive lag',rels.filter(e=>Number(e.lag)>0).map(e=>e.activity),'Review long waiting periods.',rels.length);
 add('non-fs','Non-FS relationships',rels.filter(e=>e.type!=='FS').map(e=>e.activity),'SS, FF and SF are valid; review logic.',rels.length);
 add('long','Long activities',active.filter(a=>Number(by.get(a.id)?.days)>44).map(a=>a.id),'Over 44 forecast working days.');
 add('high-float','High float',active.filter(a=>Number(by.get(a.id)?.float)>44).map(a=>a.id),'More than 44 working days total float.');
 add('deadline','Missed finish constraint',active.filter(a=>a['finish-by']&&by.get(a.id)?.finish>a['finish-by']).map(a=>a.id),'Forecast exceeds the explicit finish deadline.');
 add('negative','Negative float',active.filter(a=>Number(by.get(a.id)?.float)<0).map(a=>a.id),'Review driving dates.');
 add('late','Late to baseline',active.filter(a=>a.bfinish&&by.get(a.id)?.finish>a.bfinish).map(a=>a.id),'Forecast finish exceeds explicit baseline.');
 add('late-start','Not started on plan',active.filter(a=>!started(a)&&a.start<today).map(a=>a.id),'Saved planned start before data date.');

 // Actual dates, not forecast dates, determine whether work occurred out of sequence.
 const master=new Map(records.map(a=>[a.id,a])),sequence=[];
 for(const a of records)for(const rel of edges(a)){
  const pred=master.get(rel.id);if(!pred)continue;
  const own=a[rel.type.endsWith('F')?'actual-finish':'actual-start'],prior=pred[rel.type.startsWith('F')?'actual-finish':'actual-start'];
  if(!Number.isFinite(dateMS(own)))continue;
  const lag=Number(rel.lag||0)+(rel.type==='FS'&&!milestone(pred)?1:0);
  if(Number.isFinite(dateMS(prior))){if(wdOf(dayOf(own))<wdOf(dayOf(prior))+lag)sequence.push(a.id)}
  else if(lag>=0&&rel.type.startsWith('F')&&Number(pred.pct)<100)sequence.push(a.id);
  else if(lag>=0&&rel.type.startsWith('S')&&!started(pred))sequence.push(a.id);
 }
 add('actuals','Incomplete actual dates',records.filter(a=>started(a)&&!a['actual-start']||Number(a.pct)>=100&&!a['actual-finish']).map(a=>a.id),'Legacy or incomplete reporting; missing dates are not invented.',records.length);
 add('remaining','Remaining duration estimated',active.filter(a=>started(a)&&!milestone(a)&&num(a['remaining-days'])===null).map(a=>a.id),'No explicit remaining estimate; CPM derives it from physical progress.');
 add('status-date','Unupdated progress at data date',active.filter(a=>started(a)&&(!a['status-date']||a['status-date']<today)).map(a=>a.id),'Started work has no status date or an older reporting date.');
 add('sequence','Out-of-sequence actual events',sequence,'Reported actual dates conflict with FS, SS, FF or SF logic. Review override behaviour; no delay invented.',records.length);
 add('invalid','Missing forecast / baseline',active.filter(a=>!Number.isFinite(dateMS(by.get(a.id)?.finish)+dateMS(a.bfinish))).map(a=>a.id),'Do not treat missing dates as zero variance.');
 add('missing-size','Missing crew size',active.filter(a=>by.get(a.id)?.days>0&&(num(a.size)===null||num(a.size)<=0)).map(a=>a.id),'Labour profile omits missing or zero crew sizes.');
 return checks;
}
export function captureBaseline(project,name,date,records,plan){
 name=String(name||'').trim().slice(0,100);if(!name)throw Error('Name the baseline.');
 const by=new Map((plan?.rows||[]).map(r=>[r.id,r]));if(!records.length||records.some(r=>!by.has(r.id)||!Number.isFinite(dateMS(by.get(r.id).start)+dateMS(by.get(r.id).finish))))throw Error('A complete calculated schedule is required.');
 return {project,name,date,finish:plan.finish,rows:records.map(a=>{const r=by.get(a.id);return {id:a.id,start:r.start,finish:r.finish,days:r.days,pct:a.pct,crew:a.crew,wbs:a.wbs}})};
}
export function baselineVariance(snapshot,records,plan){
 const by=new Map((plan?.rows||[]).map(r=>[r.id,r])),current=new Set(records.map(a=>a.id)),previous=new Set(snapshot.rows.map(r=>r.id));
 return {rows:snapshot.rows.filter(a=>current.has(a.id)&&by.has(a.id)).map(a=>{const r=by.get(a.id);return {id:a.id,name:r.name,baseline:a.finish,finish:r.finish,delta:(dateMS(r.finish)-dateMS(a.finish))/DAY}}).sort((a,b)=>b.delta-a.delta),added:records.filter(a=>!previous.has(a.id)).map(a=>a.id),removed:snapshot.rows.filter(a=>!current.has(a.id)).map(a=>a.id)};
}

// Bounded, explicit resource-levelling proposal. Every candidate is recalculated
// by the canonical scheduler; never silently move started/critical work or the
// project finish. This is a heuristic, not a claim of optimality.
export async function levelPreview(records,base,today,{trade='',capacity,weeks=12,calculate,maxTrials=16}){
 if(!Number.isInteger(capacity)||capacity<1)throw Error('Set positive whole-person capacity.');
 if(typeof calculate!=='function')throw Error('Canonical scheduler required.');
 const score=p=>p.weeks.reduce((n,w)=>n+w.excess,0);
 const profile=(r,p)=>resourceProfile(r,p,today,{trade,capacity,weeks});
 const initial=profile(records,base);let current=records,plan=base,load=initial,trials=0;
 const edits=new Map();
 const shift=(date,n)=>{let x=dateMS(date);while(n>0){x+=DAY;if(work(x))n--}return iso(x)};
 while(trials<maxTrials&&score(load)>0){
  const worst=[...load.weeks].sort((a,b)=>b.excess-a.excess)[0],prior=score(load);
  const candidates=load.activities.filter(a=>worst.peakIds.includes(a.id)&&!a.started&&Number(a.pct)===0&&a.float>0&&a.size<=capacity&&!edits.has(a.id)).sort((a,b)=>b.size-a.size||b.float-a.float);
  let improved=false;
  for(const a of candidates){
   const raw=current.find(r=>r.id===a.id);
   for(const move of [...new Set([Math.min(5,a.float),Math.min(10,a.float),Math.min(20,a.float)])]){
    if(trials++>=maxTrials)break;
    const start=shift(a.start,move),duration=Math.max(0,Math.round((dateMS(raw.finish)-dateMS(raw.start))/DAY));
    // Preserve the original working duration, not the count of calendar days.
    if(duration>36600)continue;let days=0;for(let x=dateMS(raw.start);x<=dateMS(raw.finish);x+=DAY)if(work(x))days++;
    if(days<1)continue;
    const end=shift(start,days-1),changed={...raw,start,finish:end},draft=current.map(r=>r.id===a.id?changed:r);
    const next=await calculate(draft);if(!next?.finish||next.finish>base.finish||next.rows.length!==base.rows.length)continue;
    const priorRows=new Map(plan.rows.map(r=>[r.id,r]));if(next.rows.some(r=>r.float<Math.min(0,priorRows.get(r.id)?.float??0)))continue;
    const nextLoad=profile(draft,next),nextScore=score(nextLoad);
    if(nextScore>=prior)continue;
    edits.set(a.id,{id:a.id,before:raw,after:changed});current=draft;plan=next;load=nextLoad;improved=true;break
   }
   if(improved||trials>=maxTrials)break
  }
  if(!improved)break
 }
 return {edits:[...edits.values()],plan,initial,load,trials,before:score(initial),after:score(load)};
}

// Earned value from explicit activity budgets and actual costs only. Straight
// line planned value along the baseline calendar; physical percent drives EV.
export function earnedValue(records,today){
 const date=dateMS(today),groups=new Map(),total={count:0,budgeted:0,validBaseline:0,actualKnown:0,complete:0,paired:0,actual:0,pv:0,ev:0,ac:0,pairedEv:0,bac:0};
 const add=(g,a)=>{
  g.count++;if(Number(a.pct)>=100)g.complete++;const budget=num(a['budget-cost']),ac=num(a['actual-cost']),pct=num(a.pct),s=dateMS(a.bstart),f=dateMS(a.bfinish);
  if(ac!==null&&ac>=0){g.actualKnown++;g.actual+=ac}
  if(budget===null||budget<0)return;
  g.budgeted++;g.bac+=budget;
  if(pct!==null&&pct>=0&&pct<=100){g.ev+=budget*pct/100;if(ac!==null&&ac>=0){g.paired++;g.ac+=ac;g.pairedEv+=budget*pct/100}}
  if(!Number.isFinite(s+f+date)||f<s)return;
  g.validBaseline++;
  const totalDays=weekdays(s,f),elapsed=weekdays(s,Math.min(f,date))
  g.pv+=budget*(totalDays?elapsed/totalDays:date>=f?1:0)
 };
 for(const a of records){add(total,a);const k=a.wbs||'Unassigned';if(!groups.has(k))groups.set(k,{count:0,budgeted:0,validBaseline:0,actualKnown:0,complete:0,paired:0,actual:0,pv:0,ev:0,ac:0,pairedEv:0,bac:0});add(groups.get(k),a)}
 const finish=g=>({...g,spi:g.validBaseline===g.budgeted&&g.pv>0?g.ev/g.pv:null,cpi:g.paired&&g.ac>0?g.pairedEv/g.ac:null,sv:g.validBaseline===g.budgeted?g.ev-g.pv:null,cv:g.paired?g.pairedEv-g.ac:null});
 return {total:finish(total),groups:[...groups].map(([wbs,v])=>({wbs,...finish(v)}))};
}
// An activity-duration weighted physical-progress curve. No invented historical
// actuals: reported completion appears only at the selected data date.
export function progressCurve(records,plan,today){
 const by=new Map((plan?.rows||[]).map(r=>[r.id,r])),items=[];
 const fraction=(s,f,d)=>d<s?0:d>=f?1:weekdays(s,d)/Math.max(1,weekdays(s,f));
 for(const a of records){const s=dateMS(a.bstart),f=dateMS(a.bfinish),r=by.get(a.id),fs=dateMS(r?.start),resume=dateMS(r?.resume),ff=dateMS(r?.finish),pct=num(a.pct);
  if(!Number.isFinite(s+f+fs+ff)||f<s||ff<fs||pct===null||pct<0||pct>100)continue;
  items.push({s,f,fs,ff,resume,pct,w:Math.max(1,weekdays(s,f))});
 }
 if(!items.length)return {points:[],actual:null,coverage:0,total:records.length};
 const lo=Math.min(dateMS(today),...items.flatMap(a=>[a.s,a.fs])),hi=Math.max(dateMS(today),...items.flatMap(a=>[a.f,a.ff])),weight=items.reduce((n,a)=>n+a.w,0),step=Math.max(7,Math.ceil((hi-lo)/DAY/100/7)*7);
 const points=[];for(let t=lo;t<hi;t+=step*DAY)points.push(t);points.push(hi,dateMS(today));const times=[...new Set(points)].sort((a,b)=>a-b);
 return {points:times.map(t=>({date:iso(t),planned:items.reduce((n,a)=>n+a.w*fraction(a.s,a.f,t),0)/weight*100,forecast:items.reduce((n,a)=>{const cutoff=dateMS(today);const f=Number.isFinite(a.resume)&&t>=cutoff?(a.pct/100)+(1-a.pct/100)*fraction(a.resume,a.ff,t):fraction(a.fs,a.ff,t);return n+a.w*f},0)/weight*100})),actual:items.reduce((n,a)=>n+a.w*a.pct,0)/weight,coverage:items.length,total:records.length};
}
