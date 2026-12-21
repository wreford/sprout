import {compareLocalNumberBase} from '../host/collation.js';
// PATH controls: read-only view of Schedule's canonical planned rows and actual activity records.
// No local schedule model, no inferred baseline, no synthetic links.
import {dateMS as day,shiftDate as plusDays,wdOf,dayOf} from '../../engine/time.js';
import {edges,relationshipOffset} from '../host/schedule-logic.js';
import {hierarchy} from '../host/project-graph.js';
import {csvRows} from '../host/csv.js';
export {day,plusDays};
const number=v=>v===null||v===undefined||v===''||!Number.isFinite(Number(v))?null:Number(v);
export function createModel(records,plan,nodes=[]){
 const byId=new Map(), planBy=new Map((plan?.rows||[]).map(r=>[r.id,r])), graph=hierarchy(nodes), nodeBy=graph.byId;

 for(const a of records){const r=planBy.get(a.id)||null, pct=number(a.pct), baseline=Number.isFinite(day(a.bstart))&&Number.isFinite(day(a.bfinish))&&day(a.bfinish)>=day(a.bstart);
  byId.set(a.id,{id:a.id,name:a.name||a.id,project:a.project,crew:a.crew||'',owner:a.owner||'',wbs:a.wbs||'',wbsAncestors:graph.ancestors(a.wbs),wbsName:nodeBy.get(a.wbs)?.name||a.wbs||'',plannedStart:a.start||'',plannedFinish:a.finish||'',start:r?.start||'',finish:r?.finish||'',lateStart:r?.['late-start']||'',lateFinish:r?.['late-finish']||'',freeFloat:null,duration:number(r?.days),remaining:number(r?.remaining),retained:!!r?.retained,resume:r?.resume||'',logicDuration:number(r?.['logic-days']),remainingEntered:number(a['remaining-days']),statusDate:a['status-date']||'',started:Boolean(r?.started||a['actual-start']||pct>0),float:number(r?.float),pct,critical:Boolean(r?.critical)&&!(pct>=100),baselineStart:baseline?a.bstart:'',baselineFinish:baseline?a.bfinish:'',variance:baseline?number(r?.variance):null,pushed:number(r?.pushed),constraint:a.constraint||'',notBefore:a['not-before']||'',finishBy:a['finish-by']||'',actualStart:a['actual-start']||'',actualFinish:a['actual-finish']||'',milestone:Boolean(r?.milestone),predecessors:edges(a),successors:[],flags:[]})
 }
 for(const a of byId.values())for(const p of a.predecessors){const b=byId.get(p.id);if(b)b.successors.push({id:a.id,type:p.type,...(p.lag?{lag:p.lag}:{})});else a.flags.push({key:'broken',label:'Missing '+p.type+' predecessor '+p.id})}
 // Projection of native early dates: relationship slack, not a second schedule.
 const wd=s=>Number.isFinite(day(s))?wdOf(dayOf(s)):NaN;
 for(const a of byId.values()){
  if(a.pct!==null&&a.pct>=100)continue;
  const gaps=[];for(const e of a.successors){const b=byId.get(e.id);if(!b||b.started&&!b.retained||a.duration===null||b.duration===null||a.retained&&e.type.startsWith("S"))continue;
   const gap=wd(b.resume||b.start)-wd(a.resume||a.start)-relationshipOffset(a.logicDuration??a.duration,b.logicDuration??b.duration,e.type,e.lag||0);
   if(Number.isFinite(gap)){(a.linkSlack??={})[e.id+":"+e.type]=gap;gaps.push(gap)}
  }
  const finishGap=wd(plan?.finish)-wd(a.finish);if(Number.isFinite(finishGap))gaps.push(finishGap);a.freeFloat=gaps.length?Math.max(0,Math.min(...gaps)):null;
 }
 const rows=[...byId.values()];
 for(const a of rows){
  if(new Set(a.predecessors.map(p=>p.id)).size!==a.predecessors.length)a.flags.push({key:'broken',label:'Duplicate predecessor relationship'});
  if(!a.predecessors.length)a.flags.push({key:'no-pred',label:'No predecessor (review starting activity)'})
  if(!a.successors.length)a.flags.push({key:'no-succ',label:'No successor (review ending activity)'})
  if(!a.baselineFinish)a.flags.push({key:'baseline',label:'No explicit valid baseline'})
  if(!a.wbs||!nodeBy.has(a.wbs))a.flags.push({key:'wbs',label:'No resolved WBS'})
  if(!Number.isFinite(day(a.plannedStart)+day(a.plannedFinish))||day(a.plannedFinish)<day(a.plannedStart))a.flags.push({key:'dates',label:'Invalid saved dates'})
  if(a.pct===null||a.pct<0||a.pct>100)a.flags.push({key:'pct',label:'Invalid or missing progress'})
  if(a.started&&a.pct<100&&!a.actualStart)a.flags.push({key:'actuals',label:'Missing reported actual start'});
  if(a.started&&a.pct<100&&!a.milestone&&a.remainingEntered===null)a.flags.push({key:'remaining',label:'Remaining duration not explicitly entered'});
  if(a.float!==null&&a.float<0)a.flags.push({key:'negative',label:'Negative float'})
  if(!planBy.has(a.id))a.flags.push({key:'unplanned',label:'Not in calculated schedule'})
 }
 return {rows,byId,nodeBy,finish:plan?.finish||'',planError:plan?.error||''}
}
const fields=['name','id','crew','owner','wbs','wbsName'];
export const status=a=>a.pct===null?'unknown':a.pct>=100?'done':(a.started||a.pct>0)?'started':'not-started';
export function matches(a,f={}){
 const words=String(f.search||'').toLowerCase().trim().split(/\s+/).filter(Boolean);
 if(words.some(w=>!fields.some(k=>String(a[k]||'').toLowerCase().includes(w))))return false;
 if(f.crew&&f.crew!==a.crew)return false;
 if(f.wbs&&!a.wbsAncestors.includes(f.wbs))return false;
 if(f.status&&f.status!==status(a))return false;
 if(f.focus==='critical'&&!a.critical)return false;
 if(f.focus==='low-float'&&!(a.float!==null&&a.float<=5&&status(a)!=='done'))return false;
 if(f.focus==='late'&&!(a.variance!==null&&a.variance>0&&status(a)!=='done'))return false;
 if(f.focus==='look-ahead'){const t=day(f.today),e=day(plusDays(f.today,42));if(!(status(a)!=='done'&&Number.isFinite(day(a.start)+day(a.finish)+t)&&day(a.finish)>=t&&day(a.start)<=e))return false}
 if(f.issue&&!a.flags.some(q=>q.key===f.issue))return false;
 return true;
}
export function sortRows(rows,key='start',dir=1){
 const compare=(x,y)=>typeof x==='number'&&typeof y==='number'?x-y:compareLocalNumberBase(String(x),String(y));
 return [...rows].sort((a,b)=>{const x=a[key],y=b[key],empty=v=>v===null||v===undefined||v==='';return empty(x)!==empty(y)?(empty(x)?1:-1):(!empty(x)?dir*compare(x,y):0)||a.id.localeCompare(b.id)})
}
export function trace(model,id,direction,max=10000){
 const start=model.byId.get(id);if(!start)return [];
 const relationKey=direction==='up'?'predecessors':'successors',found=[],seen=new Set([id]),q=[{activity:start,depth:0}];
 for(let i=0;i<q.length&&found.length<max;i++){const {activity,depth}=q[i];for(const edge of activity[relationKey]){
  if(seen.has(edge.id))continue;seen.add(edge.id);const a=model.byId.get(edge.id);
  found.push({id:edge.id,type:edge.type,...(edge.lag?{lag:edge.lag}:{}),depth:depth+1,via:activity.id,missing:!a});if(a)q.push({activity:a,depth:depth+1});
  if(found.length>=max)break;
 }}
 return found;
}
export function kpis(rows){return {total:rows.length,critical:rows.filter(a=>a.critical).length,lowFloat:rows.filter(a=>a.float!==null&&a.float<=5&&status(a)!=='done').length,late:rows.filter(a=>a.variance!==null&&a.variance>0&&status(a)!=='done').length,uncertain:rows.filter(a=>a.flags.some(q=>q.key==='broken'||q.key==='unplanned'||q.key==='dates')).length}}
export function csv(rows){const heads=['Activity ID','Name','WBS','Crew','Owner','Progress %','Forecast start','Forecast finish','Late finish','Duration working days','Forecast remaining working days','Entered remaining working days','Status date','Resume date','Retained logic','Total float working days','Free float working days','Baseline start','Baseline finish','Finish variance working days','Critical','Predecessors','Successors','Quality checks'];
 return csvRows([heads,...rows.map(a=>[a.id,a.name,a.wbs,a.crew,a.owner,a.pct,a.start,a.finish,a.lateFinish,a.duration,a.remaining,a.remainingEntered,a.statusDate,a.resume,a.retained?'Yes':'No',a.float,a.freeFloat,a.baselineStart,a.baselineFinish,a.variance,a.critical?'Yes':'No',a.predecessors.map(p=>p.id+' '+p.type+(p.lag?' '+(p.lag>0?'+':'')+p.lag+'d':'')).join('; '),a.successors.map(p=>p.id+' '+p.type+(p.lag?' '+(p.lag>0?'+':'')+p.lag+'d':'')).join('; '),a.flags.map(q=>q.label).join('; ')])],true)+'\r\n'}
