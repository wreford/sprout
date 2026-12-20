import {dateMS,validDate,shiftDate,DAY_MS} from '../../engine/time.js';
export const categories=['Preventative maintenance','JHSC walkdown','Operations check','General walkdown'];
export const cadences={daily:'Daily',weekly:'Weekly',monthly:'Monthly',quarterly:'Quarterly',yearly:'Yearly'};
export function recurringPlan(input,old={}){
  const title=String(input.title||'').trim(),owner=String(input.owner||'').trim(),location=String(input.location||'').trim(),instructions=String(input.instructions||'').trim();
  if(!input.id||!input.project||!title||!owner||!location||!instructions||!validDate(input.first)||!categories.includes(input.category)||!Object.hasOwn(cadences,input.cadence))throw Error('Enter the check, category, area or asset, owner, instructions, and first due date.');
  if(input.until&&(!validDate(input.until)||input.until<input.first))throw Error('End date must be on or after first due date.');
  return {...old,id:input.id,project:input.project,title,owner,location,instructions,category:input.category,cadence:input.cadence,first:input.first,until:input.until||'',active:input.active!==false};
}
// Monthly cadences stay anchored to the original day (Jan 31 → Feb 28 → Mar 31).
// Compute the first occurrence within the requested window without iterating from
// the project's start. A bounded window is a projection, not generated actions.
export function occurrences(plan,from,to){
  if(plan.active===false||!validDate(plan.first)||!validDate(from)||!validDate(to)||to<from||!Object.hasOwn(cadences,plan.cadence))return [];
  if(plan.until&&validDate(plan.until)&&plan.until<to)to=plan.until;
  if(to<plan.first||to<from)return [];
  const start=plan.first, startMS=dateMS(start), fromMS=dateMS(from), days=plan.cadence==='daily'?1:plan.cadence==='weekly'?7:0, out=[];
  if(days){
    const step=days*DAY_MS, first=Math.max(0,Math.ceil((fromMS-startMS)/step));
    for(let n=first;n<first+3700;n++){const due=shiftDate(start,n*days);if(due>to)break;out.push(due)}
  }else{
    const step={monthly:1,quarterly:3,yearly:12}[plan.cadence], origin=new Date(startMS), begin=new Date(fromMS), monthIndex=d=>d.getUTCFullYear()*12+d.getUTCMonth();
    const first=Math.max(0,Math.floor((monthIndex(begin)-monthIndex(origin))/step));
    for(let n=first;n<first+3700;n++){
      const d=new Date(startMS);d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+n*step);
      const end=new Date(d);end.setUTCMonth(end.getUTCMonth()+1,0);d.setUTCDate(Math.min(origin.getUTCDate(),end.getUTCDate()));
      const due=d.toISOString().slice(0,10);if(due>to)break;if(due>=from)out.push(due);
    }
  }
  return out;
}
export const occurrenceId=(plan,due)=>'action-rounds-'+plan.id+'-'+due;
export function recurringTargets(plans,actions,project,from,to,{carryMissed=false}={}){
  const byId=new Map(actions.filter(a=>a.project===project).map(a=>[a.id,a]));
  return plans.filter(p=>p.project===project).flatMap(r=>{
    const dates=occurrences(r,from,to), prior=shiftDate(from,-1), end=r.until&&r.until<prior?r.until:prior;
    const span={daily:1,weekly:7,monthly:31,quarterly:92,yearly:366}[r.cadence];
    const missed=carryMissed&&span&&validDate(end)?occurrences(r,shiftDate(end,-span),end).at(-1):null;
    if(missed&&!byId.has(occurrenceId(r,missed)))dates.unshift(missed);
    return dates.map(due=>({kind:'round-plans',r,due,offset:cadences[r.cadence],action:byId.get(occurrenceId(r,due))||null,carryover:due<from,sources:[],geometry:[]}))});
}
export function occurrenceAction(target,owner,instructions){
  if(target.kind!=='round-plans'||target.action||!occurrences(target.r,target.due,target.due).length)throw Error('Choose an unplanned recurring occurrence.');
  const {r,due}=target;
  if(!String(owner||'').trim()||!String(instructions||'').trim())throw Error('Enter an owner and instruction.');
  return {id:occurrenceId(r,due),project:r.project,title:'ROUNDS · '+String(instructions).trim(),owner:String(owner).trim(),due,status:'Open',from:r.id,links:r.id};
}
