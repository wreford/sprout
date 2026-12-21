import {test} from 'node:test';import assert from 'node:assert/strict';
import {seedRows,PROJECT} from '../demo/demo.js';
import {project,demand,weeks,weeklyPeak} from './workforce-model.js';
const rows=seedRows({}),source=rows.filter(([kind,id,r])=>['activities','fleet','inventory','positions','contacts','orgs','sops','wbs'].includes(kind)&&(r.project===PROJECT||['contacts','orgs','sops'].includes(kind))).map(([kind,id,data])=>({kind,id,data}));
const m=project(source);
test('one normalized crew category per distinct literal, no double count',()=>{assert.equal(m.activities.length,70);assert.equal(m.trades.length,19);assert.equal(m.trades.reduce((s,t)=>s+t.activities.length,0),m.activities.filter(x=>x.crewKey).length);assert.ok(Object.isFrozen(m.trades[0].activities));assert.ok(m.activities.some(a=>a.area!==a.wbs));});
test('planned demand and weekly peaks reproduce source schedule intervals',()=>{const day='2027-04-19';const expected=m.activities.filter(a=>a.start<=day&&a.finish>=day).reduce((s,a)=>s+(a.size??0),0);assert.equal(demand(m.activities,day).people,expected);assert.equal(weeks(day).length,8);assert.ok(weeklyPeak(m.activities,weeks(day)[0])>=expected);});
test('source joins resolve organizations/position contacts without fabricated credentials',()=>{assert.equal(m.fleet.length,65);assert.equal(m.inventory.length,126);assert.equal(m.roles.length,25);assert.ok(m.fleet.some(r=>r.organization!==r.owner));assert.ok(m.roles.some(r=>r.person));assert.equal(m.topics.length,8);assert.ok(m.topics.every(t=>!('expiry' in t)));assert.ok(m.topics.every(t=>t.tradeKeys.every(k=>m.trades.some(r=>r.key===k))));});
import {fixtureRows,initialSource,hasLocalResources} from './workforce-model.js';
test('fallback is separate, unscoped legacy resources never attributed to project',()=>{
 const seed=[...rows,['activities','legacy',{id:'legacy',crew:'wrong'},0],['activities','foreign',{id:'foreign',project:'other'},0]];
 const f=project(fixtureRows(seed,PROJECT));assert.equal(f.activities.length,70);assert.equal(f.fleet.length,65);
 assert.equal(initialSource(project([])),'fixture');assert.equal(initialSource(project([{kind:'orgs',id:'shared',data:{name:'Other'}}])),'fixture');
 assert.equal(initialSource(project([{kind:'fleet',id:'one',data:{id:'one',project:PROJECT}}])),'local');
 assert.ok(hasLocalResources(m));assert.equal(initialSource(m),'local');
});
import {DatabaseSync} from 'node:sqlite';
import {SNAPSHOT_SQL} from './workforce-model.js';
test('SQLite scope: empty, unrelated, legacy, partial and normal stores; no writes',()=>{
 const cases=[['empty',[],'fixture'],['unrelated',[['activities','outside',{project:'other',size:999}]],'fixture'],['legacy',[['activities','unscoped',{size:999}]],'fixture'],['partial',[['fleet','local-only',{project:PROJECT,title:'Local plant'}]],'local'],['normal',rows,'local']];
 for(const [name,data,wanted] of cases){
  const db=new DatabaseSync(':memory:');db.exec("create table records(kind text,id text,data text,pos integer,primary key(kind,id));create index records_by_project on records(kind,json_extract(data,'$.project'),pos)");
  const insert=db.prepare('insert or replace into records values(?,?,?,?)');db.exec('begin');for(const [k,id,r,pos=0] of data)insert.run(k,id,JSON.stringify(r),pos);db.exec('commit');
  const count=db.prepare('select count(*) as n from records').get().n,got=project(db.prepare(SNAPSHOT_SQL).all(PROJECT,PROJECT));
  assert.equal(initialSource(got),wanted,name);
  if(name==='normal'){assert.equal(got.activities.length,70);assert.equal(demand(got.activities,'2027-04-19').people,1244)}else assert.equal(got.activities.length,0,name);
  assert.equal(db.prepare('select count(*) as n from records').get().n,count,name);db.close();
 }
});
