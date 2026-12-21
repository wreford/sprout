// The previous implementation is retained here only as an independent parity
// oracle: independent per-row conversion/review, separate hold calculation for
// plan-of. The production path now prepares one native cell.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as C from '../2/sprout/compile.js';
import {library,files} from '../2/sprout/rings.js';
import {fromRecord} from '../2/host/loop.js';
import {APPS} from '../2/demo/apps.js';
import {fresh,freshCompact,PROJECT} from '../2/demo/demo.js';
import {packageRows,withForecast} from '../2/apps/pack-model.js';
import {analysePlan,analyse} from '../2/apps/pack-worker.js';
import {calculate,scheduleSnapshot,HOLDING} from '../2/apps/schedule-native.js';
const read=f=>readFile(new URL('../2/sprout/'+f,import.meta.url),'utf8');
const text=f=>readFile(new URL('../2/'+f,import.meta.url),'utf8');
const FIELDS=Object.fromEntries(APPS.filter(a=>a.data&&a.fields).map(a=>[a.data,['id',...a.fields.map(f=>f.k)]]));
const texts=Object.fromEntries(await Promise.all(files().map(async f=>[f,await read(f)]))),up=library(C,f=>texts[f]).up;
const ref=C.exec(C.load(`items : [ks acts | open-items [ks, acts]]
review : [k r | if (holds-work [k, r]) [[id : r id, kind : k, date : needed-by [k, r], refs : (link-ids r) .. ((["wbs", "cwp", "pwp"] each [f | r get f else ""]) keep [i | i != ""])], none]]
`,'reference'),up).cell;
const view=C.scope(C.exec(C.load(await text('host/view.sp'),'view'),up).cell,up);
const schedule=C.exec(C.load((await text('apps/schedule.sp')).split('#tests-run-the-update')[0],'schedule'),view).cell,scope=C.scope(schedule,view);
const runner=C.exec(C.load('run : [acts on-day kinds | plan-of [acts each [a | a .. [length : (days-of a)]], on-day, open-items [kinds, acts]]]'),scope).cell;
const run=C.get(runner,'run',up),date='2027-04-19';
function reference(db,project){
 const rows=k=>(db[k]||[]).filter(r=>!r.project||r.project===project),convert=(k,r)=>fromRecord(JSON.stringify(r),FIELDS[k]||[]), fields=C.fields(Object.fromEntries(HOLDING.map(k=>[k,C.list(rows(k).map(r=>convert(k,r)))]))),acts=C.list(rows('activities').map(r=>convert('activities',r)));
 const open=C.toJS(C.call(C.get(ref,'items',up),C.list([fields,acts]),up)),check=C.get(ref,'review',up),review=[];
 for(const k of HOLDING.slice(0,-1))for(const r of rows(k)){const result=C.toJS(C.call(check,C.list([k,convert(k,r)]),up));if(result&&typeof result.id==='string')review.push(result)}
 const p=C.toJS(C.call(run,C.list([acts,date,fields]),up)),original=new Map(db.activities.map(a=>[a.id,a])),plan={...p,rows:p.rows.map(r=>({...r,bstart:original.get(r.id)?.bstart||null,bfinish:original.get(r.id)?.bfinish||null}))};
 return {projection:{open,review},plan,rows:withForecast(packageRows(db,project,{open,review}),plan)};
}
for(const [name,db] of [['compact',freshCompact()],['expanded',fresh()]]){
 const saved=JSON.stringify(db),expect=reference(db,PROJECT),snapshot=await scheduleSnapshot(db,PROJECT,{review:true,read});
 assert.deepEqual(snapshot.projection(),expect.projection,name+' review and open holds');
 assert.deepEqual(await snapshot.plan(date),expect.plan,name+' native schedule');
 assert.deepEqual(await analysePlan(db,PROJECT,date,read),{rows:expect.rows,plan:expect.plan},name+' package and forecast');
 assert.deepEqual(await calculate(db,PROJECT,date),expect.plan,name+' SITE/PATH entry');
 assert.equal(JSON.stringify(db),saved,name+' inputs unchanged');
 if(name==='expanded'){
  // The captured snapshot remains stable after a caller edits the original
  // object. A second snapshot observes the new open-item state.
  db.rfis.find(r=>r.id==='rfi-hi-02').status='Answered';
  assert.deepEqual(snapshot.projection(),expect.projection);
  assert.deepEqual(await snapshot.plan(date),expect.plan);
  const changed=await analysePlan(db,PROJECT,date,read),changedRef=reference(db,PROJECT);
  assert.deepEqual(changed,{rows:changedRef.rows,plan:changedRef.plan});
  assert.notDeepEqual(changed.rows,expect.rows);
 }
}
// Worker entry receives the same real package result and no implicit writes.
globalThis.WorkerGlobalScope=class{};
globalThis.self=new WorkerGlobalScope();
let result;self.postMessage=m=>{result=m};
await import('../2/apps/pack-worker.js?native-reuse-worker-test');
const db=freshCompact(),saved=JSON.stringify(db);
await self.onmessage({data:{id:1,db,project:PROJECT,today:date}});
const expected=await analysePlan(db,PROJECT,date);
assert.deepEqual(result,{id:1,rows:expected.rows});
await self.onmessage({data:{id:2,scenario:true,baseId:1,blockers:['rfi-hi-02']}});
assert.equal(result.id,2);assert.equal(result.scenario,true);assert.ok(!result.error,result.error);
assert.equal(JSON.stringify(db),saved);
assert.equal((await analyse(db,'unknown-project',read)).length,0);
console.log('Native Schedule/PACK reuse: compact and expanded independent parity, immutable snapshot, revised RFI, actual worker and scenario, project filtering passed');
