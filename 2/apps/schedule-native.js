// Shared native Schedule/PACK snapshot. Every request prepares its own scoped
// records and holds; only compiled library/code is cached, never project state.
import * as C from '../sprout/compile.js';
import {library,files} from '../sprout/rings.js';
import {fromRecord} from '../host/loop.js';
import {APPS} from '../demo/apps.js';
import {text} from '../lab/lab.js';
const FIELDS=Object.fromEntries(APPS.filter(a=>a.data&&a.fields).map(a=>[a.data,['id',...a.fields.map(f=>f.k)]]));
// Public list for callers selecting record kinds from SQLite. The native
// holding-kinds list is checked against it when compiling the snapshot.
export const HOLDING=['rfis','submittals','permits','inventory','packages','requirements','issues','commitments','wbs','components'];
const readRule=f=>text('2/sprout/'+f);
let rulesPromise,schedulePromise;
async function rules(read=readRule){
 return rulesPromise??=(async()=>{
  const texts=Object.fromEntries(await Promise.all(files().map(async f=>[f,await read(f)])));
  const up=library(C,f=>texts[f]).up;
  const helper=C.exec(C.load(`kinds : holding-kinds
review-items : [ks |
  holding-kinds each [k | (ks get k else []) keep [r | holds-work [k, r]] each [r | [id : r id, kind : k, date : needed-by [k, r], refs : (link-ids r) .. ((["wbs", "cwp", "pwp"] each [f | r get f else ""]) keep [i | i != ""])]]] fold [[], [joined more | joined .. more]]]
snapshot : [ks acts review | [open : open-items [ks, acts], review : (if review [review-items ks, []])]]
`,'schedule-snapshot'),up).cell;
  const kinds=[...C.toJS(C.get(helper,'kinds',up)),'components'];
  if(JSON.stringify(kinds)!==JSON.stringify(HOLDING))throw Error('Schedule record kinds differ from native holding-kinds.');
  return {up,kinds,join:C.get(helper,'snapshot',up)};
 })().catch(e=>{rulesPromise=null;throw e});
}
async function planner(){
 return schedulePromise??=(async()=>{
  const [{up},viewText,scheduleText]=await Promise.all([rules(),text('2/host/view.sp'),text('2/apps/schedule.sp')]);
  const view=C.scope(C.exec(C.load(viewText,'view'),up).cell,up);
  const schedule=C.exec(C.load(scheduleText.split('#tests-run-the-update')[0],'schedule'),view).cell,scope=C.scope(schedule,view);
  const helper=C.exec(C.load('run : [acts on-day items | plan-of [acts each [a | a .. [length : (days-of a)]], on-day, items]]'),scope).cell;
  return {up,run:C.get(helper,'run',up)};
 })().catch(e=>{schedulePromise=null;throw e});
}
export async function scheduleSnapshot(db,project,{review=false,read}={}){
 const {up,kinds,join}=await rules(read);
 const rows=k=>C.list((db[k]||[]).filter(r=>!r.project||r.project===project).map(r=>fromRecord(JSON.stringify(r),FIELDS[k])));
 const acts=rows('activities'),fields=C.fields(Object.fromEntries(kinds.map(k=>[k,rows(k)])));
 // Native open-items is evaluated once, carried directly to plan-of without
 // serializing/reassembling a cell or running the same constraints again.
 const joined=C.call(join,C.list([fields,acts,review]),up),open=C.get(joined,'open',up);
 // Capture explicit baseline markers now, even if the caller later mutates its
 // own source object; the snapshot and its forecast refer to the same records.
 const original=new Map((db.activities||[]).map(a=>[a.id,{bstart:a.bstart,bfinish:a.bfinish}]));
 return {
  projection:()=>({open:C.toJS(open),review:C.toJS(C.get(joined,'review',up)).filter(v=>v&&typeof v.id==='string')}),
  async plan(today){
   const {run,up}=await planner(),plan=C.toJS(C.call(run,C.list([acts,today,open]),up));
   return {...plan,rows:(plan.rows||[]).map(r=>({...r,bstart:original.get(r.id)?.bstart||null,bfinish:original.get(r.id)?.bfinish||null}))};
  }
 };
}
export async function calculate(db,project,today){
 // Start loading Schedule source alongside snapshot preparation on cold boot.
 const [snapshot]=await Promise.all([scheduleSnapshot(db,project),planner()]);
 return snapshot.plan(today);
}
