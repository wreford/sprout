import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
const dir=new URL('../',import.meta.url),read=u=>readFileSync(new URL(u),'utf8');
const {seedRows,past}=await import(dir+'2/demo/demo.js');
const warnings=console.warn,errors=console.error;console.warn=console.error=()=>{};
const sq=await (await import(dir+'engine/vendor/sqlite/sqlite3.js')).default({print(){},printErr(){},wasmBinary:readFileSync(new URL('engine/vendor/sqlite/sqlite3.wasm',dir))});console.warn=warnings;console.error=errors;
globalThis.onmessage??=null;let messages=[];globalThis.postMessage=m=>messages.push(m);
const W=await import(dir+'2/host/worker.js'),E=await import(dir+'2/host/store-worker.js');
await W.prepare(async u=>read(u),new sq.oo1.DB(':memory:'));
const seed=seedRows(null);E.write(W.store(),{put:seed.map(([k,id,r,pos])=>[k,id,JSON.stringify(r),pos]),seed:true,past:past(seed)});
const path=read(new URL('2/apps/path.sp',dir));
const near=path.split('\n').find(x=>x.startsWith('near-records :'));
const bench=ks=>`title : "Hold source parity"
kind : "app"
start : [open : [], counts : [], sources : []]
${near}
opened : [s | acts : "activities" records, ks : ${ks}, items : open-items [ks, acts], s .. [open := items, counts := ((holding-kinds .. ["components"]) each [k | [k, (ks get k count)]]), sources := (items each [i | (ks get (i kind) keep [r | r id = (i id)]) 1])]]
update : [s e | e on match ["begin", opened s, "refresh", opened s, any, s]]
draw : [s | column [label "{s open count} holds"]]
`;
const changedBefore=W.store().selectValue("select max(n) from changes");
async function run(name,source){
 messages=[];const t0=performance.now();await W.opened('path',source,'2027-04-19');const cold=performance.now()-t0;
 const warm=[];let state;for(let i=0;i<3;i++){const t=performance.now();state=await W.sent({on:'refresh'});warm.push(Math.round(performance.now()-t))}
 const notes=messages.flatMap(m=>m.notes||[]);assert.deepEqual(notes,[],name+' notes');assert.ok(messages.some(m=>m.view),name+' drawn');return {state,cold:Math.round(cold),warm};
}
const old=await run('Full source read',bench('((holding-kinds .. ["components"]) each [k | [k, k records]]) from-pairs'));
const next=await run('Candidate source read',bench('hold-candidate-sources [acts, near-records]'));
assert.deepEqual(next.state.open,old.state.open);assert.deepEqual(next.state.sources,old.state.sources);
console.log('Old source',old.cold,old.warm,old.state.counts);console.log('New source',next.cold,next.warm,next.state.counts);console.log('Exact',next.state.open.length,'holds');
assert.equal(W.store().selectValue("select max(n) from changes"),changedBefore,'read-only');
// A synthetic requirement that points to a relevant requirement, not directly
// to its component, must still be selected as a hold source. Also cover a
// same-prefix unrelated record so candidate reads don't invent a reference.
const comp=seed.find(([k,id,r])=>k==='components'&&r.activity==='activity-hi-t2-structure')?.[2];
assert.ok(comp,'actual linked component');
const data=[
 ['requirements','requirement-test-layer',{id:'requirement-test-layer',project:'harbour-island',status:'Met',links:comp.id},1],
 ['requirements','requirement-test-source',{id:'requirement-test-source',project:'harbour-island',status:'Not met',links:'requirement-test-layer',expected:'2027-06-07'},2],
 ['rfis','rfi-test-layer',{id:'rfi-test-layer',project:'harbour-island',status:'Open',links:'requirement-test-layer',due:'2027-06-08'},3],
 ['wbs','iwp-test-layer',{id:'iwp-test-layer',project:'harbour-island',type:'IWP',status:'Constrained',links:'requirement-test-layer',expected:'2027-06-10'},5],
 ['wbs','iwp-test-ready',{id:'iwp-test-ready',project:'harbour-island',type:'IWP',status:'Ready',links:comp.id},6],
 ['rfis','rfi-test-prefix',{id:'rfi-test-prefix',project:'harbour-island',status:'Open',links:comp.id+'-other',due:'2027-06-09'},4]
];
E.write(W.store(),{put:data.map(([k,id,r,pos])=>[k,id,JSON.stringify(r),pos])});
const old2=await run('Full source read with extra edges',bench('((holding-kinds .. ["components"]) each [k | [k, k records]]) from-pairs'));
const next2=await run('Candidate read with extra edges',bench('hold-candidate-sources [acts, near-records]'));
assert.deepEqual(next2.state.open,old2.state.open);assert.deepEqual(next2.state.sources,old2.state.sources);assert.ok(next2.state.open.some(x=>x.id==='requirement-test-source'));assert.ok(next2.state.open.some(x=>x.id==='rfi-test-layer'));assert.ok(!next2.state.open.some(x=>x.id==='rfi-test-prefix'));assert.ok(next2.state.open.some(x=>x.id==='iwp-test-layer'));assert.ok(!next2.state.open.some(x=>x.id==='iwp-test-ready'));
console.log('Layered requirement, source order and exact prefix parity passed');

// Actual host word dispatch, legacy exact-ID/backlink filter, unary records,
// and as-of cut. Only the explicit holding flag narrows the IWP candidates.
const relatedSource=`title : "Related dispatch parity"
kind : "app"
start : [direct : [], back : [], all : [], holding : [], count : 0]
opened : [s | s .. [direct := ("wbs" related [ids : ["iwp-test-layer"]] each [r | r id]), back := ("rfis" related [id : "requirement-test-layer", ids : ["rfi-test-prefix"]] each [r | r id]), all := ("wbs" related [references : ["requirement-test-layer", "${comp.id}"]] each [r | r id]), holding := ("wbs" related [references : ["requirement-test-layer", "${comp.id}"], holding : true] each [r | r id]), count := ("wbs" records count)]]
update : [s e | e on match ["begin", opened s, "refresh", opened s, any, s]]
draw : [s | column [label "{s count} WBS rows"]]
`;
messages=[];await W.opened('path',relatedSource,'2027-04-19');const now=await W.sent({on:'refresh'});
assert.deepEqual(now.direct,['iwp-test-layer']);assert.ok(now.back.includes('rfi-test-layer'));assert.ok(now.back.includes('rfi-test-prefix'));assert.ok(now.all.includes('iwp-test-ready'));assert.ok(now.holding.includes('iwp-test-layer'));assert.ok(!now.holding.includes('iwp-test-ready'));assert.ok(now.count>4000);
W.looper().cut=changedBefore;
const pastState=await W.sent({on:'refresh'});assert.deepEqual(pastState.direct,[]);assert.ok(!pastState.back.includes('rfi-test-layer'));assert.ok(!pastState.holding.includes('iwp-test-layer'));assert.ok(pastState.count<now.count);
W.looper().cut=null;
assert.deepEqual(messages.flatMap(m=>m.notes||[]),[]);
console.log('Binary related dispatch, legacy IDs/backlinks, opt-in WBS filter, unary records and historical cut passed');
// Exercise actual PATH app begin with identical small seeded runs; movement,
// forecast, holds and waiting lines must all match the former broad reader.
const actual=path.replace('first : 500, slice : 500, target : 10000','first : 10, slice : 10, target : 20');
const oldActual=actual.replace('ks : hold-candidate-sources [found, near-records]','ks : ((holding-kinds .. ["components"]) each [k | [k, k records]]) from-pairs');
async function actualPath(source){messages=[];const t=performance.now();await W.opened('path',source,'2027-04-19');const state=await W.sent({on:'noop'});assert.deepEqual(messages.flatMap(m=>m.notes||[]),[]);return {state,ms:Math.round(performance.now()-t)}}
const pa=await actualPath(oldActual),pb=await actualPath(actual);assert.deepEqual(pb.state.open,pa.state.open);assert.deepEqual(pb.state.plan,pa.state.plan);assert.equal(pb.state.plan.finish,pa.state.plan.finish);
console.log('Actual PATH app parity (short deterministic run budget): old/new',pa.ms,pb.ms,pb.state.plan.finish);

// Home's known tile receives this PATH state from the same native turn.
// Compare its actual function to the former register reread implementation.
const C=await import(dir+'2/sprout/compile.js'),up=W.scopeUp(),home=read(new URL('2/apps/home.sp',dir)).split('#tests-run-the-pieces')[0],oldHome=home.replace('r : hold-record [t, x]','r : (x kind records keep [z | z id = (x id)])');
const pathState=C.fromJS(pb.state),planState=C.fromJS(pb.state.plan);
function homeKnown(source){const p=C.exec(C.load(source,'home'),up,{effect:()=>true}).cell;return C.toJS(C.call(C.get(p,'known',up),C.list([pathState,planState]),up))}
const former=homeKnown(oldHome),nowKnown=homeKnown(home);
assert.deepEqual(nowKnown,former);assert.ok(nowKnown.rows.length>0);console.log('Home wait sources and whole known dashboard summary parity passed');

// Actual related callers: Schedule still resolves completed activity detail and
// area, Rentals retains scoped WBS ancestors, register opens an exact source.
messages=[];await W.opened('schedule',read(new URL('2/apps/schedule.sp',dir)),'2027-04-19');
let schedule=await W.sent({on:'show',id:'activity-hi-reclaim-fill'});
assert.equal(schedule.sel,'activity-hi-reclaim-fill');assert.ok(schedule['selected-context'].mapped>0);
schedule=await W.sent({on:'show',id:'harbour-island-towers'});assert.equal(schedule.area,'harbour-island-towers');
assert.deepEqual(messages.flatMap(m=>m.notes||[]),[],'Schedule notes');
messages=[];await W.opened('rentals',read(new URL('2/apps/rentals.sp',dir)),'2027-04-19');const rental=await W.sent({on:'noop'});assert.equal(rental.wbs.length,66);assert.ok(messages.some(m=>JSON.stringify(m.view||{}).includes('Floating crane')),'Floating crane still visible');assert.deepEqual(messages.flatMap(m=>m.notes||[]),[],'Rentals notes');
messages=[];await W.opened('register',read(new URL('2/apps/register.sp',dir)),'2027-04-19');const reg=await W.sent({on:'show',id:'issue-hi-01'});assert.equal(reg.record,'issue-hi-01');assert.deepEqual(messages.flatMap(m=>m.notes||[]),[],'Register notes');
console.log('Actual Schedule completed detail / area, Rentals and Register binary related callers passed');
// Home's actual worker opening invokes PATH's native plan in its background
// turn (seed the page source just as the shipped catalogue does). Do not
// introduce a new project write to read these summary cards.
W.store().exec({sql:"insert into versions(name,n,at,origin,source) values('path',1,'2027-04-19','shipped',?)",bind:[actual]});
const lastChange=W.store().selectValue("select max(n) from changes");
messages=[];await W.opened('home',read(new URL('2/apps/home.sp',dir)),'2027-04-19');const homeState=await W.sent({on:'noop'});
assert.equal(homeState.path.ready,true);assert.equal(homeState.path.has,true);assert.deepEqual(homeState.path.rows,nowKnown.rows);assert.equal(W.store().selectValue("select max(n) from changes"),lastChange);
assert.deepEqual(messages.flatMap(m=>m.notes||[]),[],'Home worker notes');console.log('Actual Home worker startup, PATH wait rows, no source writes passed');
