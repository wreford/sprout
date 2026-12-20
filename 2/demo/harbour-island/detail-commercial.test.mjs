import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { freshCompact } from '../demo.js';
import { APPS } from '../apps.js';
import { expandCommercial } from './detail-commercial.js';
import { analyse } from '../../apps/pack-worker.js';
import { calculate } from '../../apps/site-path-engine.js';
import { REGISTER_BY_KIND,recordURL } from '../../host/core-directory.js';
const project='harbour-island',today='2027-04-19';
const db=freshCompact();
// This test also works after fresh() begins including these rows: remove exactly this module's
// IDs to test its additive behavior against the original commercial registers.
for(const [kind,rows] of Object.entries(expandCommercial(db))){
 const own=new Set(rows.map(r=>r.id));db[kind]=db[kind].filter(r=>!own.has(r.id));
}
const snapshot=JSON.stringify(db),detail=expandCommercial(db);
assert.equal(JSON.stringify(db),snapshot,'expansion must not mutate input');
assert.deepEqual(expandCommercial(db),detail,'seed deterministic');
const all=new Set(Object.values(db).filter(Array.isArray).flatMap(r=>r.map(x=>x.id)));
const added=new Set();
for(const [kind,rows] of Object.entries(detail)){
 assert.ok(rows.length+db[kind].length>=db[kind].length*10,kind+' at least tenfold');
 assert.ok(REGISTER_BY_KIND.has(kind),kind+' exposed by CORE');
 const schema=APPS.find(a=>a.data===kind)?.fields||[];
 for(const r of rows){
  assert.equal(r.project,project);assert.ok(r.title&&r.status,r.id);
  assert.ok(!all.has(r.id)&&!added.has(r.id),r.id);added.add(r.id);
  for(const f of schema){
   const v=r[f.k];if(v===undefined||v==='')continue;
   if(['num','money'].includes(f.type))assert.ok(Number.isFinite(v),r.id+': '+f.k);
   if(f.type==='date')assert.match(v,/^\d{4}-\d\d-\d\d$/,r.id+': '+f.k);
   if(f.type==='select'&&f.choices)assert.ok(f.choices.includes(v),r.id+': '+f.k);
  }
  assert.ok(recordURL(kind,r.id,{project}),r.id+' open in owning register');
 }
}
for(const [kind,rows] of Object.entries(detail)){
 for(const r of rows) {
  for(const id of (r.links||'').split(/,\s*/).filter(Boolean))assert.ok(all.has(id)||added.has(id),r.id+' → '+id);
  for(const f of ['firm','from','vendor','authority','wbs','cwp','po','pwp'])if(r[f])assert.ok(all.has(r[f])||added.has(r[f]),r.id+' → '+r[f]);
 }
}
for(const r of detail.rfis){
 assert.ok(r.on<=today&&r.on<=r.due);
 if(r.status==='Closed')assert.ok(r.answer&&r.due<today,r.id);
 if(r.status==='Open')assert.ok(r.expected>=today&&!r.answer,r.id);
}
for(const r of detail.inventory)assert.ok(r.issued<=r.received&&r.received<=r.ordered,r.id);
for(const r of detail.permits)if(r.issued)assert.ok(r.applied<=r.issued&&r.issued<=today&&r.issued<r.expires,r.id);
for(const r of detail.commitments)assert.ok(0<=r.invoiced&&r.invoiced<=r.value&&r.value<=r.budget,r.id);
const sum=(rows,field)=>rows.reduce((v,r)=>v+(r[field]||0),0);
assert.ok(sum([...db.commitments,...detail.commitments],'budget')<db.projects.find(r=>r.id===project).budget);
assert.equal(sum(detail.changes.filter(r=>r.status==='Approved'),'value'),0,'no new approved value hidden in the project baseline');
for(const [k,rows] of Object.entries(detail))db[k].push(...rows);
const read=name=>readFile(new URL('../../sprout/'+name,import.meta.url),'utf8');
const packs=await analyse(db,project,read);
const newMapped=packs.flatMap(p=>p.holds).filter(h=>added.has(h.id));
assert.ok(newMapped.length>0,'PACK detects real expanded constraints');
assert.ok(packs.some(p=>p.type==='IWP'&&p.state==='review'),'some IWP still in review (not blanket holds)');
const plan=await calculate(db,project,today);
assert.equal(plan.rows.length,db.activities.filter(a=>a.project===project).length,'PATH still schedules entire network');
console.log('Expanded commercial registers:',Object.fromEntries(Object.entries(detail).map(([k,v])=>[k,v.length])));
console.log('PACK states:',Object.fromEntries([...new Set(packs.map(p=>p.state))].map(s=>[s,packs.filter(p=>p.state===s).length])),'new mapped hold IDs',new Set(newMapped.map(h=>h.id)).size);
console.log('CORE routes, dates, links, quantities, budget, deterministic PATH schedule: PASS');
