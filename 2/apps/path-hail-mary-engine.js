import {relationshipOffset} from "../host/schedule-logic.js";
// HAIL MARY runs PATH's original Sprout words over a snapshot of the browser
// project. The optimizer never writes records, edits dependencies, clears a hold
// or invents resources; it only explores bounded input hypotheses.
import {sprout,text,reader} from '../lab/lab.js';
import {dayOf,wdOf,dayOfWd,isoOf,validDate} from '../../engine/time.js';
import {parseIds,edges} from '../host/schedule-logic.js';
export const HOLDING=['rfis','submittals','permits','inventory','packages','requirements','issues','commitments','wbs','components'];
export const KINDS=['projects','activities','risks',...HOLDING];
const wd=d=>wdOf(dayOf(d)), date=n=>isoOf(dayOfWd(n)), finite=v=>v!==undefined&&v!==null&&v!==''&&Number.isFinite(Number(v)), arr=v=>Array.isArray(v)?v:[];
const pct=a=>finite(a.pct)?Number(a.pct):null;
const fixed=a=>Boolean(a.fixed)||Boolean(a.constraint)||Boolean(a["not-before"])||Boolean(a["finish-by"])||Boolean(a.calendar)||Boolean(a.mustStart)||Boolean(a.mustFinish);
const milestone=a=>a['activity-type']==='Milestone'||(!a['activity-type']&&a.start===a.finish&&!a.crew);
const commenced=a=>Boolean(a['actual-start'])||pct(a)>0;
const normalized=a=>JSON.stringify(a);
const quant=(xs,q)=>{const s=Float64Array.from(xs).sort();return s[Math.min(s.length-1,Math.floor(q*s.length))]};
const summary=(xs,target,end)=>({runs:xs.length,hits:xs.filter(n=>n<=target).length,odds:xs.filter(n=>n<=target).length/xs.length,p50:date(quant(xs,.5)),p80:date(quant(xs,.8)),p90:date(quant(xs,.9)),p80wd:quant(xs,.8),finish:date(end),end});
function stableHash(db,project,today){
 let h=2166136261;
 const add=s=>{for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}};
 add(project+'|'+today);
 for(const k of KINDS){add(k);for(const r of arr(db[k]).filter(r=>!r.project||r.project===project||k==='projects'&&r.id===project)){add(JSON.stringify(r));add('|')}}
 return (h>>>0).toString(16).padStart(8,'0')
}
export function preflight(activities){
 const by=new Map(activities.map(a=>[a.id,a])),errors=[];
 if(!activities.length)errors.push('No master activities in this project.');
 if(by.size!==activities.length)errors.push('Duplicate activity IDs.');
 for(const a of activities){
  if(!a.id||!validDate(a.start)||!validDate(a.finish)||a.finish<a.start)errors.push((a.name||a.id)+': invalid saved start/finish.');
  if(pct(a)===null||pct(a)<0||pct(a)>100)errors.push((a.name||a.id)+': missing or invalid progress.');
  const rel=edges(a);if(new Set(rel.map(e=>e.id)).size!==rel.length)errors.push((a.name||a.id)+': duplicated predecessor.');
  for(const e of rel)if(e.id===a.id||!by.has(e.id))errors.push((a.name||a.id)+': unresolved '+e.type+' predecessor '+e.id+'.');
  // The native PATH reader's relationship values are comma-delimited text.
  if([a.after,a.with,a["finish-after"],a["finish-with"]].some(Array.isArray))errors.push((a.name||a.id)+': relationship format needs review in Schedule.');
 }
 const degree=new Map(),next=new Map();
 for(const a of activities){const parents=edges(a).filter(e=>by.has(e.id));degree.set(a.id,parents.length);for(const e of parents)(next.get(e.id)||next.set(e.id,[]).get(e.id)).push(a.id)}
 const q=[...degree].filter(([,n])=>n===0).map(([id])=>id);
 for(let i=0;i<q.length;i++)for(const id of next.get(q[i])||[]){degree.set(id,degree.get(id)-1);if(degree.get(id)===0)q.push(id)}
 if(q.length!==activities.length)errors.push('The modeled logic contains a cycle.');
 return errors
}
let library;
async function planner(){
 return library??=(async()=>{
 const [{C,up},{fromRecord,FIELDS},viewText,pathText]=await Promise.all([sprout(),reader(),text('2/host/view.sp'),text('2/apps/path.sp')]);
 try{await import('../sprout/wasm.js');C.choose({numbers:'wasm'})}catch{}
 const view=C.scope(C.exec(C.load(viewText,'view'),up).cell,up);
 const quiet=C.scope(C.exec(C.load('literal-cell : literal-cell .. [later : cell, save : cell]\nliteral-text : literal-text .. [save : [r | r]]'),view).cell,view);
 const path=C.exec(C.load(pathText.split('#tests-run-the-update')[0],'path.sp'),quiet).cell;
 const scope=C.scope(path,quiet);
 const h=C.exec(C.load(`state : [acts risks ks projects project today |
   s : [today : today, view : [project : project, projects : projects, portfolios : []], acts : acts, risks : risks, open : [], projects : projects]
   s .. [open := open-items [ks, acts]]
]
shape : [net items |
  sc : schedule net
  [net : net, finish : sc finish, end : sc end, ids : (net ids), items : items, risks : (net risks),
    rows : (sc activities each [r | [id : r id, at : r at, logic-at : r logic-at, logic-days : r logic-days, days : r days, start : r start, finish : r finish, float : r float, critical : r critical]]),
    acts : (net acts)]
]
plan : [s changes |
  f : forked [s, changes], h : hedged [f, []]
  shape [h net, h items]
]
screen : [net items changed | shape [net .. [acts := changed], items]]
runs : [net k n | forecast [net, n, draws (6 + k)] finishes]`,'hail-mary-helper'),scope).cell;
 const call=(n,args)=>C.call(C.get(h,n,up),C.list(args),up);
 return {C,up,fromRecord,FIELDS,call}
 })()
}
export async function prepare(db,project,today){
 if(!validDate(today))throw Error('Choose a valid project data date.');
 const activities=arr(db.activities).filter(a=>a.project===project);
 const errors=preflight(activities);if(errors.length)throw Error(errors.slice(0,6).join(' ')+(errors.length>6?' Additional errors: '+(errors.length-6):''));
 const {C,up,fromRecord,FIELDS,call}=await planner();
 const rows=k=>C.list(arr(db[k]).filter(r=>k==='projects'?r.id===project:!r.project||r.project===project).map(r=>fromRecord(JSON.stringify(r),FIELDS[k])));
 const s=call('state',[rows('activities'),rows('risks'),C.fields(Object.fromEntries(HOLDING.map(k=>[k,rows(k)]))),rows('projects'),project,today]);
 const by=new Map(activities.map(a=>[a.id,a]));
 const unpack=(p,changes)=>{
  const take=k=>C.toJS(C.get(p,k,up));
  const out={net:C.get(p,'net',up),finish:take('finish'),end:take('end'),ids:take('ids'),rows:take('rows'),items:take('items'),risks:take('risks'),acts:take('acts'),changes};
  if(!validDate(out.finish)||out.rows.length!==activities.length||new Set(out.ids).size!==activities.length||out.ids.some(id=>!by.has(id)))throw Error('PATH returned an incomplete project network.');
  return out
 };
 const evaluate=changes=>unpack(call('plan',[s,C.fromJS(changes)]),changes);
 const base=evaluate([]),baseRows=new Map(base.rows.map(r=>[r.id,r]));
 const undated=new Set(base.items.filter(i=>!i.date).flatMap(i=>arr(i.holds)));
 const holds=new Map();for(const i of base.items)for(const id of arr(i.holds)){if(!holds.has(id))holds.set(id,[]);holds.get(id).push(i)}
 function check(p){
  if(normalized(p.ids)!==normalized(base.ids)||normalized(p.items)!==normalized(base.items)||normalized(p.risks)!==normalized(base.risks))return 'Change altered modeled IDs, holding inputs or risk inputs.';
  const rs=new Map(p.rows.map(r=>[r.id,r]));
  for(let i=0;i<p.ids.length;i++){
   const id=p.ids[i],r=rs.get(id),a=by.get(id),b=baseRows.get(id),actual=p.acts[i],before=base.acts[i];
   if(!r||!validDate(r.start)||!validDate(r.finish)||r.finish<r.start||!finite(r.at)||!finite(r.days))return 'PATH returned invalid activity dates for '+id;
   if(normalized([actual.pred,actual['pred-fs'],actual['pred-lag'],actual.done,actual.left,actual.begun])!==normalized([before.pred,before['pred-fs'],before['pred-lag'],before.done,before.left,before.begun]))return 'Modeled logic or progress changed for '+id;
   if((commenced(a)||fixed(a))&&(r.start!==b.start||r.finish!==b.finish))return 'Started, fixed or independently constrained work moved: '+id;
   if(undated.has(id)&&(r.start<b.start||r.finish<b.finish))return 'Undated holding item leaves earlier work unassessed: '+id;
   if((r['logic-at']??r.at)<actual.start)return 'Native earliest-start check failed: '+id;
   for(let j=0;j<arr(actual.pred).length;j++){
    const from=p.rows[Number(actual.pred[j])-1],kind=Number(actual['pred-fs'][j]),lag=Number(actual['pred-lag'][j]||0),actualStart=r['logic-at']??r.at;if(!from)return 'Native relationship check failed: '+id;const limit=kind>=4?lag-(kind===6?Math.max(0,(r['logic-days']??r.days)-1):0):(from['logic-at']??from.at)+relationshipOffset(from['logic-days']??from.days,r['logic-days']??r.days,['SS','FS','SF','FF'][kind],lag);if(actualStart<limit)return 'Native relationship check failed: '+id
   }
  }
  return ''
 }
 function screen(changes){
  const changed=base.acts.map(a=>({...a}));
  for(const c of changes){const a=changed[base.ids.indexOf(c.act)];if(c.what==='days'){a.likely=c.n;a.low=Math.min(a.low,c.n);a.high=Math.max(a.high,c.n)}else a.start=Math.max(wd(c.date),wd(today),...(holds.get(c.act)||[]).filter(x=>x.date).map(x=>Math.max(wd(x.date),wd(today))+1))}
  return unpack(call('screen',[base.net,C.fromJS(base.items),C.fromJS(changed)]),changes)
 }
 const baseCheck=check(base);if(baseCheck)throw Error('Base network failed check: '+baseCheck);
 const baseRuns=run(base,4);
 function run(p,slices=2){const xs=[];for(let k=1;k<=slices;k++)xs.push(...C.toJS(call('runs',[p.net,k,250])));if(xs.length!==slices*250||xs.some(x=>!Number.isFinite(x)))throw Error('FMC returned incomplete draws.');return xs}
 return {db,project,today,by,activities,base,baseRows,holds,undated,evaluate,screen,check,run,baseRuns,fingerprint:stableHash(db,project,today)}
}
export function optionsFor(ctx,{pull=30,compress=true}={}){
 const cands=[];
 for(const a of ctx.activities){
  const r=ctx.baseRows.get(a.id);
  if(!r||pct(a)!==0||commenced(a)||fixed(a)||milestone(a)||ctx.undated.has(a.id))continue;
  const d=wd(a.finish)-wd(a.start)+1;
  // No inferred productivity: a shortened duration can only approach a real
  // stored optimistic limit, not a made-up crew multiplier or a lower bound below it.
  const f=Number(a.fastest),s=Number(a.slowest);
  if(compress&&finite(a.fastest)&&finite(a.slowest)&&Number.isInteger(f)&&f>=1&&s>=d&&d>f){
   cands.push({id:a.id+'|days',type:'days',act:a.id,n:f,before:d,effort:d-f,why:'Stored fastest range limit; acceleration method and capacity require review.'})
  }
  if(pull>0&&wd(a.start)>wd(ctx.today)&&r.start<=a.start){
   const target=Math.max(wd(ctx.today),wd(a.start)-pull);
   if(target<wd(a.start))cands.push({id:a.id+'|start',type:'start',act:a.id,date:date(target),before:a.start,effort:wd(a.start)-target,why:'Earlier planned release hypothesis; actual dependency logic and dated holds must still gate the work.'})
  }
 }
 const sort=(a,b)=>{const x=ctx.baseRows.get(a.act),y=ctx.baseRows.get(b.act);return Number(y.critical)-Number(x.critical)||(x.float??0)-(y.float??0)||b.effort-a.effort||a.id.localeCompare(b.id)};
 return cands.sort(sort)
}
const change=x=>x.type==='days'?{what:'days',act:x.act,n:x.n}:{what:'start',act:x.act,date:x.date};
const ids=ops=>ops.map(x=>x.id).sort().join(';');
const byScore=(a,b)=>b.sample.hits-a.sample.hits||a.sample.p80wd-b.sample.p80wd||a.sample.end-b.sample.end||a.ops.length-b.ops.length||ids(a.ops).localeCompare(ids(b.ops));
const byPlan=(a,b)=>a.plan.end-b.plan.end||b.ops.reduce((s,x)=>s+x.effort,0)-a.ops.reduce((s,x)=>s+x.effort,0)||ids(a.ops).localeCompare(ids(b.ops));
export function bestPlay(ctx,{target,pull=30,compress=true,maxMoves=2,onProgress=()=>{}}={}){
 if(!validDate(target))throw Error('Choose a valid stretch target date.');
 if(!Number.isInteger(pull)||pull<0||pull>60||!Number.isInteger(maxMoves)||maxMoves<1||maxMoves>3)throw Error('Search bounds are invalid.');
 const targetWd=wd(target),base=summary(ctx.baseRuns,targetWd,ctx.base.end),all=optionsFor(ctx,{pull,compress}),pool=all.slice(0,20),found=[],rejected=[];
 let checked=0,simulated=0;const t=performance.now(),seen=new Set();
 const tryPlan=ops=>{
  const k=ids(ops);if(seen.has(k))return null;seen.add(k);checked++;
  try{const p=ctx.screen(ops.map(change)),why=ctx.check(p);if(why){rejected.push({ops:ops.map(o=>o.id),why});return null}return {ops,plan:p}}
  catch(e){rejected.push({ops:ops.map(o=>o.id),why:String(e.message||e)});return null}
 };
 const sim=p=>{p.sample=summary(ctx.run(p.plan,2),targetWd,p.plan.end);simulated++;found.push(p);return p};
 let frontier=pool.map(x=>tryPlan([x])).filter(Boolean);
 // Deliberately bounded beam. Screen all selected singles, then re-screen
 // each layer's deterministically earliest eight plans on common 500 draws.
 let beam=frontier.map(sim).sort(byScore).slice(0,5);
 onProgress({checked,simulated,rejected:rejected.length,layer:1});
 for(let layer=2;layer<=maxMoves&&beam.length;layer++){
  const proposals=[];
  for(const p of beam)for(const op of pool){
   // Release and duration are distinct hypotheses; each may appear at most once per activity.
   if(p.ops.some(x=>x.id===op.id))continue;
   const next=tryPlan([...p.ops,op]);if(next)proposals.push(next)
  }
  beam=proposals.sort(byPlan).slice(0,8).map(sim).sort(byScore).slice(0,5);
  onProgress({checked,simulated,rejected:rejected.length,layer})
 }
 const best=found.sort(byScore).slice(0,8).flatMap(p=>{
  // Every published candidate is recalculated using the actual existing PATH
  // forked/hedged workflow. No screening approximation may become a result.
  let native;try{native=ctx.evaluate(p.ops.map(change))}catch(e){rejected.push({ops:p.ops.map(x=>x.id),why:String(e.message||e)});return []}
  const reason=ctx.check(native);
  if(reason||native.end!==p.plan.end||normalized(native.acts)!==normalized(p.plan.acts)){
   rejected.push({ops:p.ops.map(x=>x.id),why:reason||'Fast screen did not match native PATH fork.'});return []
  }
  const final=summary(ctx.run(native,4),targetWd,native.end);
  p.plan=native;
  const moved=p.plan.rows.flatMap(r=>{const b=ctx.baseRows.get(r.id);return r.start!==b.start||r.finish!==b.finish?[{id:r.id,title:ctx.by.get(r.id)?.name||r.id,startBefore:b.start,startAfter:r.start,finishBefore:b.finish,finishAfter:r.finish,finishGain:wd(b.finish)-wd(r.finish)}]:[]}).sort((a,b)=>b.finishGain-a.finishGain||a.id.localeCompare(b.id));
  return {ops:p.ops.map(o=>({...o,title:ctx.by.get(o.act)?.name||o.act})),summary:final,moved,checks:['All master IDs returned','Modeled relationships, lags and dated holds retained','Risk inputs unchanged','Started, fixed and undated-held work not advanced'],draws:'Native PATH draws 7–10 / 250 each'}
 });
 const outcomes=new Set();
 const result=best.sort((a,b)=>b.summary.hits-a.summary.hits||a.summary.p80wd-b.summary.p80wd||a.summary.end-b.summary.end||a.ops.length-b.ops.length||ids(a.ops).localeCompare(ids(b.ops))).filter(p=>{const v=p.summary,k=[v.hits,v.p50,v.p80,v.p90,v.end].join('|');if(outcomes.has(k)||v.hits<base.hits||v.hits===base.hits&&v.p80wd>=base.p80wd&&v.end>=base.end)return false;outcomes.add(k);return true}).slice(0,3);
 return {project:ctx.project,today:ctx.today,target,base,plays:result,checked,simulated,rejected:rejected.length,rejectedExamples:rejected.slice(0,5),eligible:all.length,pool:pool.length,parameters:{pull,compress,maxMoves},fingerprint:ctx.fingerprint,undated:ctx.base.items.filter(i=>!i.date).map(i=>({id:i.id,kind:i.kind,holds:i.holds})),holds:ctx.base.items.length,risks:ctx.base.risks.length/4,elapsed:Math.round(performance.now()-t)}
}
export function initial(ctx){return {project:ctx.project,today:ctx.today,target:ctx.base.finish,base:summary(ctx.baseRuns,ctx.base.end,ctx.base.end),fingerprint:ctx.fingerprint,holds:ctx.base.items.length,risks:ctx.base.risks.length/4,undated:ctx.base.items.filter(i=>!i.date).length,activities:ctx.activities.length}}
