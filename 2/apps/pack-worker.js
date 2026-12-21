// PACK's hold analysis uses the same canonical Sprout rules as PATH.
// The worker gets only scoped record data from the live 2.0 SQLite store.
import {calculate,scheduleSnapshot} from './schedule-native.js';
import {packageRows,withForecast} from './pack-model.js';
import {scenarioDB} from './pack-unlocks.js';
import {dayOf,wdOf,validDate} from '../../engine/time.js';
async function analysedSnapshot(db,project,read){
 const native=await scheduleSnapshot(db,project,{review:true,read});
 return {native,rows:packageRows(db,project,native.projection())};
}
export async function analyse(db,project,read){return (await analysedSnapshot(db,project,read)).rows;}
export async function analysePlan(db,project,today,read){
 const result=await analysedSnapshot(db,project,read);let {rows}=result,plan=null;
 if(today&&rows.some(r=>r.packageActs.length)){try{plan=await result.native.plan(today);rows=withForecast(rows,plan)}catch(e){rows=withForecast(rows,null,e.message||'Schedule unavailable')}}
 return {rows,plan};
}
let latest;
const handle=async({data})=>{
 try{
  if(data.scenario){
   const base=latest;if(!base||base.id!==data.baseId||!base.plan)throw Error('Refresh project constraints before testing a scenario.');
   const plan=await calculate(scenarioDB(base.db,base.project,data.blockers),base.project,base.today);
   const delta=(from,to)=>validDate(from)&&validDate(to)?wdOf(dayOf(from))-wdOf(dayOf(to)):null;
   const before=new Map(base.plan.rows.map(r=>[r.id,r]));
   const changed=plan.rows.map(a=>({id:a.id,title:a.name,before:before.get(a.id)?.start,after:a.start,days:delta(before.get(a.id)?.start,a.start)})).filter(a=>a.days!==null&&a.days!==0).sort((a,b)=>b.days-a.days);
   self.postMessage({id:data.id,scenario:true,baseId:base.id,finishBefore:base.plan.finish,finishAfter:plan.finish,finishDays:delta(base.plan.finish,plan.finish),changed});
   return;
  }
  const {rows,plan}=await analysePlan(data.db,data.project,data.today);
  latest={id:data.id,db:data.db,project:data.project,today:data.today,plan};
  self.postMessage({id:data.id,rows});
 }catch(e){self.postMessage({id:data.id,error:e.message,scenario:!!data.scenario})}
};

if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope)self.onmessage=handle;
