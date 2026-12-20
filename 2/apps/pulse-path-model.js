// PULSE + PATH: observations and stored schedule dates, never a status calculation.
import {datePart as day} from '../../engine/time.js';
import {fieldEntries,imageSource} from '../host/field-events.js';
import {recordURL} from '../host/core-directory.js';
export {day};
const refs=v=>(Array.isArray(v)?v:String(v??'').split(',')).filter(v=>typeof v==='string').map(v=>v.trim()).filter(Boolean);
const refset=r=>new Set([r.activity,r.wbs,r.from,...refs(r.links)].filter(x=>typeof x==='string'&&x));
const dateRange=(v,from,to)=>(!from||v>=from)&&(!to||v<=to);
const timestamp=r=>{const n=Date.parse(String(r.at??''));return Number.isFinite(n)?n:0};
export const title=r=>r?.title||r?.name||r?.id||'Untitled';
export const source=(kind,id)=>recordURL({report:'field-reports',activity:'activities',wbs:'wbs'}[kind]||kind,id,{capture:true});
export const photoBytes=v=>imageSource(v)||'';
// Invert exact references once per loaded project instead of re-parsing every
// activity and WBS link for every observation. Preserve source order.
function recordIndex(rows){
 const byId=new Map(), reverse=new Map(), order=new Map();
 rows.forEach((r,i)=>{byId.set(r.id,r);order.set(r.id,i);for(const id of refset(r)){if(!reverse.has(id))reverse.set(id,[]);reverse.get(id).push(r)}});
 return {order,match:(refs,id)=>{const found=new Map();for(const k of refs){const r=byId.get(k);if(r)found.set(r.id,r)}for(const r of reverse.get(id)||[])found.set(r.id,r);return [...found.values()].sort((a,b)=>order.get(a.id)-order.get(b.id))}};
}
export function projectTimeline(data,project){
 const own=k=>(data[k]||[]).filter(r=>r.project===project);
 const activities=own('activities'),wbs=own('wbs'),a=recordIndex(activities),w=recordIndex(wbs),byWBS=new Map();
 for(const act of activities){if(!byWBS.has(act.wbs))byWBS.set(act.wbs,[]);byWBS.get(act.wbs).push(act)}
 return {project,activities,wbs,reports:fieldEntries(data,project).observations.map(({r,photo,messageId,hasPhoto})=>{
  const rr=refset(r),direct=a.match(rr,r.id),work=w.match(rr,r.id),directIds=new Set(direct.map(x=>x.id));
  const context=work.flatMap(x=>byWBS.get(x.id)||[]).filter(x=>!directIds.has(x.id)).sort((x,y)=>a.order.get(x.id)-a.order.get(y.id));
  return {r,direct,work,context,photo,messageId,hasPhoto,day:day(r.at),stamp:timestamp(r)};
 }).sort((a,b)=>b.stamp-a.stamp||String(a.r.id).localeCompare(String(b.r.id)))};
}
export function lens(model,{activity='',from='',to='',type='',photos=false}={}){
  const chosen=model.activities.find(a=>a.id===activity);
  const reports=model.reports.filter(x=>(!type||x.r.type===type)&&(!photos||x.hasPhoto||x.r.photo?.name)&&(!x.day?!from&&!to:dateRange(x.day,from,to)));
  const linked=[],context=[],unlinked=[];
  for(const x of reports){
    if(chosen){if(x.direct.some(a=>a.id===chosen.id))linked.push(x);else if(x.context.some(a=>a.id===chosen.id))context.push(x);}
    else if(x.direct.length)linked.push(x);else if(x.work.length)context.push(x);else unlinked.push(x);
  }
  const activities=(chosen?[chosen]:model.activities).filter(a=>{
    const start=day(a.start),finish=day(a.finish);
    return chosen||((start||finish)&&(!from||(finish||start)>=from)&&(!to||(start||finish)<=to));
  });
  const schedule=activities.flatMap(a=>[day(a.start)&&{day:day(a.start),kind:'start',a},day(a.finish)&&{day:day(a.finish),kind:'finish',a}].filter(v=>v&&dateRange(v.day,from,to)));
  return {chosen,activities,schedule,linked,context,unlinked,reports:[...linked,...context,...unlinked]};
}
export function buckets(view){
  let m=new Map();
  const add=(d,k,x)=>{const date=d||'undated';if(!m.has(date))m.set(date,{day:date,schedule:[],linked:[],context:[],unlinked:[]});m.get(date)[k].push(x)};
  for(const x of view.schedule)add(x.day,'schedule',x);
  for(const k of ['linked','context','unlinked'])for(const x of view[k])add(x.day,k,x);
  return [...m.values()].sort((a,b)=>a.day==='undated'?1:b.day==='undated'?-1:b.day.localeCompare(a.day));
}
