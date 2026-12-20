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
export function projectTimeline(data,project){
  const own=k=>(data[k]||[]).filter(r=>r.project===project);
  const activities=own('activities'), wbs=own('wbs');
  return {project,activities,wbs,reports:fieldEntries(data,project).observations.map(({r,photo,messageId,hasPhoto})=>{
    const rr=refset(r);
    const direct=activities.filter(a=>rr.has(a.id)||refset(a).has(r.id));
    const work=wbs.filter(w=>rr.has(w.id)||refset(w).has(r.id));
    const ids=new Set(work.map(w=>w.id));
    const context=activities.filter(a=>ids.has(a.wbs)&&!direct.some(d=>d.id===a.id));
    return {r,direct,work,context,photo,messageId,hasPhoto,day:day(r.at)};
  }).sort((a,b)=>timestamp(b.r)-timestamp(a.r)||String(a.r.id).localeCompare(String(b.r.id)))};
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
