// SITE + PATH's read-only join. Schedule's own plan-of (same network, holds and
// calendar as PATH) is used, never the lab's published forecast or a second scheduler.
import { sprout, text, reader } from '../lab/lab.js';
import {dateMS as day,DAY_MS as MS} from '../../engine/time.js';
import {modelLinks} from '../host/project-graph.js';
export {day,MS};
export const iso = n => new Date(n).toISOString().slice(0,10);
export const clamp = n => Math.max(0, Math.min(1,n));
export const HOLDING = ['rfis','submittals','permits','inventory','packages','requirements','issues','commitments','wbs','components'];
export const KINDS = [...new Set(['projects','portfolios','model-sites','model-elements','surfaces','activities','components',...HOLDING])];
const dateRange = (s,f,d) => {const a=day(s),b=day(f),n=day(d); return !Number.isFinite(a+b+n) || b<a ? null : n<a ? 0 : n>=b ? 1 : clamp((n-a)/Math.max(MS,b-a))};
export function baseline(a,d) { return dateRange(a?.bstart,a?.bfinish,d) }
export function forecast(a,d,today) {
  if (!a) return null;
  const p=clamp((Number(a.pct)||0)/100), n=day(d), t=day(today), s=day(a.start), f=day(a.finish);
  if (!Number.isFinite(n+t+s+f)||f<s) return null;
  // Interpolation only. A reported percentage is not an observed geometry state.
  if(n<t) { if(p===1 && f<=t) return dateRange(a.start,a.finish,d); return n<s ? 0 : p*clamp((n-s)/Math.max(MS,t-s)) }
  if(n===t) return p;
  const resume=day(a.resume),from=Math.max(s,t,Number.isFinite(resume)?resume:t); return n<from ? p : f<=from ? 1 : p+(1-p)*clamp((n-from)/(f-from));
}
export function siteData(db,requested) {
  const sites=db['model-sites']||[], projects=db.projects||[];
  const project=requested && requested!=='ALL' ? requested : sites[0]?.project;
  const portfolio=projects.find(p=>p.id===project)?.portfolio;
  const own=sites.find(s=>s.project===project),site=own||sites.find(s=>portfolio && s.project===portfolio);
  if(!site) return {project,site:null};
  // A portfolio's shared geometry may be shown in SITE, but activities in this lens
  // are only the project's own (never silently substitute another project's plan).
  const activities=(db.activities||[]).filter(a=>a.project===project);
  const comps=(db.components||[]).filter(c=>c.project===project);
  const elements=(db['model-elements']||[]).filter(e=>e.model===site.model && !e.detailOf && Array.isArray(e.box) && e.box.length===6 && Array.isArray(e.shapes)&&e.shapes.length);
  const links=modelLinks(comps,(db['model-elements']||[]).filter(e=>e.model===site.model));
  return {project,site,activities,elements:elements.map(e=>({...e,comp:links.lookup(e.element).component,ambiguous:links.lookup(e.element).ambiguous})),surfaces:(db.surfaces||[]).filter(s=>s.model===site.model),projectTitle:projects.find(p=>p.id===project)?.name||projects.find(p=>p.id===project)?.title||site.title||project};
}
let prepared;
async function planner(){
  return prepared??=(async()=>{
    const [{C,up},{fromRecord,FIELDS},viewText,scheduleText]=await Promise.all([sprout(),reader(),text('2/host/view.sp'),text('2/apps/schedule.sp')]);
    const view=C.scope(C.exec(C.load(viewText,'view'),up).cell,up);
    // Exclude the examples' executable test state from the schedule page.
    const d=C.load(scheduleText.split('#tests-run-the-update')[0],'schedule');
    const schedule=C.exec(d,view).cell;
    const scope=C.scope(schedule,view);
    const helper=C.exec(C.load('run : [acts on-day kinds | plan-of [acts each [a | a .. [length : (days-of a)]], on-day, open-items [kinds, acts]]]'),scope).cell;
    return {C,up,fromRecord,FIELDS,run:C.get(helper,'run',up)};
  })();
}
export async function calculate(db,project,today){
  const {C,up,fromRecord,FIELDS,run}=await planner();
  const rows=k=>C.list((db[k]||[]).filter(r=>!r.project||r.project===project).map(r=>fromRecord(JSON.stringify(r),FIELDS[k])));
  const acts=rows('activities'), kinds=C.fields(Object.fromEntries(HOLDING.map(k=>[k,rows(k)])));
  const plan=C.toJS(C.call(run,C.list([acts,today,kinds]),up));
  // Keep whether the explicit baseline was ever captured; Schedule's own display
  // falls back to current dates for rows that have none.
  const original=new Map((db.activities||[]).map(a=>[a.id,a]));
  return {...plan,rows:(plan.rows||[]).map(r=>({...r,bstart:original.get(r.id)?.bstart||null,bfinish:original.get(r.id)?.bfinish||null}))};
}
if(typeof WorkerGlobalScope==='function' && self instanceof WorkerGlobalScope)
  self.onmessage=async ({data})=>{try{self.postMessage({plan:await calculate(data.db,data.project,data.today)})}catch(e){self.postMessage({error:e.message})}};
export function finishDelta(a,b){return Number.isFinite(day(a)+day(b))?Math.round((day(a)-day(b))/MS):null}
