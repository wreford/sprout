// MULTIVERSE runs the shipped PATH Sprout words. Never writes records.
import {sprout,text,reader} from '../lab/lab.js';
export const KINDS=['projects','activities','risks','rfis','submittals','permits','inventory','packages','requirements','issues','commitments','wbs','components'];
let prepared;
async function native(){return prepared??=(async()=>{
  const [{C,up},{fromRecord,FIELDS},vt,pt]=await Promise.all([sprout(),reader(),text('2/host/view.sp'),text('2/apps/path.sp')]);
  const view=C.scope(C.exec(C.load(vt,'view'),up).cell,up);
  const path=C.exec(C.load(pt.split('#what-if-tests')[0],'path'),view).cell,scope=C.scope(path,view);
  const helper=C.exec(C.load(`state-of : [as rs ps ks p d n |
    start .. [today := d, acts := as, risks := rs, projects := ps, view := [project : p, projects : ps, portfolios : []], open := (open-items [ks, as]), fork-runs := n]]
run-baseline : [s | h : hedged [s, []], sc : schedule (h net), f : runs-of [s, h net], [h : h, sch : sc, forecast : f]]
run-branch : [s base changes | f : forked [s, changes], h : hedged [f, []], sc : schedule (h net), fc : runs-of [f, h net .. [cost := (base h net cost)]], [h : h, sch : sc, forecast : fc]]
summarize : [b | sc : b sch, h : b h, f : b forecast, [finish : sc finish, p10 : f p10, p50 : f p50, p80 : f p80, p90 : f p90, cost50 : (f cost p50), cost80 : (f cost p80), runs : f runs, band : f band, holds : (h items count), holding : (h items each [i | [id : i id, kind : i kind, date : i date, holds : i holds]]), activities : (h acts count), critical : ((rows-of [h acts, sc, [], span-of sc]) keep [r | r critical and (r pct < 100)] each [r | r id]), rows : ((rows-of [h acts, sc, [], span-of sc]) each [r | [id : r id, name : r name, start : r start, finish : r finish, days : r length, float : r float, critical : r critical, pct : r pct]])]]
  `,'multiverse'),scope).cell;
  return {C,up,fromRecord,FIELDS,fn:n=>C.get(helper,n,scope)};
})()}
// Only the pure numeric forecast/schedule turn opts into the existing Sprout
// compiler's WASM strategy. Input preparation and unrelated UI words stay in
// JS; the compiler declines unsupported numeric shapes itself. The strategy
// is restored synchronously, including when the run raises a Sprout error.
let wasmModule;
async function numbersModule(){if(typeof WebAssembly==='undefined')return null;return wasmModule??=(import('../sprout/wasm.js').catch(()=>null))}
function withNumbers(C,mode,fn){const was=C.use.numbers;try{C.choose({numbers:mode});return fn()}finally{C.choose({numbers:was})}}
function wasmFailure(e){const W=globalThis.WebAssembly;return !!W&&(e instanceof W.CompileError||e instanceof W.LinkError||e instanceof W.RuntimeError||e instanceof RangeError)||e instanceof EvalError}
export async function prepareContext(db,project,date,runs=500,{numbers='auto'}={}){
  if(!['auto','wasm','js'].includes(numbers))throw Error('Unknown numbers strategy: '+numbers);
  const {C,up,fromRecord,FIELDS,fn}=await native();
  const W=numbers==='js'?null:await numbersModule();let mode=W?'wasm':'js',fallbacks=numbers!=='js'&&!W?1:0;
  const measured={ran:0,compiled:0,compileMs:0,declined:0,trapped:0};
  const numeric=work=>{
    const was=W?{...W.stats}:null;
    try{try{return withNumbers(C,mode,work)}catch(e){if(mode!=='wasm'||!wasmFailure(e))throw e;mode='js';fallbacks++;return withNumbers(C,'js',work)}}
    finally{if(was)for(const k of Object.keys(measured))measured[k]+=W.stats[k]-was[k]}
  };
  const rows=k=>C.list((db[k]||[]).filter(r=>!r.project||r.project===project).map(r=>fromRecord(JSON.stringify(r),FIELDS[k])));
  const kinds=C.fields(Object.fromEntries(KINDS.filter(k=>!['projects','activities','risks'].includes(k)).map(k=>[k,rows(k)])));
  const acts=rows('activities');
  if(!(db.activities||[]).some(a=>a.project===project))throw Error('No activities for this project.');
  const s=withNumbers(C,'js',()=>C.call(fn('state-of'),C.list([acts,rows('risks'),rows('projects'),kinds,project,date,runs]),up));
  const summary=x=>C.toJS(C.call(fn('summarize'),x,up));
  const built=numeric(()=>{const base=C.call(fn('run-baseline'),s,up);return {base,result:summary(base)}});
  return {baseline:built.result,compare:changes=>numeric(()=>summary(C.call(fn('run-branch'),C.list([s,built.base,C.fromJS(changes)]),up))),diagnostics:()=>({strategy:mode,fallbacks,...measured})};
}
let cache;
async function job({db,project,date,runs=500,branches=[]}){
  if(db)cache=await prepareContext(db,project,date,runs);
  if(!cache)throw Error('Load the project snapshot first.');
  const results=[];
  for(const b of branches){try{results.push({id:b.id,result:cache.compare(b.changes)})}catch(e){results.push({id:b.id,error:e.message})}}
  return {baseline:cache.baseline,results};
}
if(typeof WorkerGlobalScope==='function'&&self instanceof WorkerGlobalScope)self.onmessage=async({data})=>{try{self.postMessage({id:data.id,...await job(data)})}catch(e){self.postMessage({id:data.id,error:e.message})}};
