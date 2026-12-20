import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {performance} from 'node:perf_hooks';
import {freshWave1} from '../demo.js';
import {APPS} from '../apps.js';
import {expandCommercialNext} from './detail-commercial-next.js';
import {analyse} from '../../apps/pack-worker.js';
import {REGISTER_BY_KIND,recordURL} from '../../host/core-directory.js';
// Works on the saved wave-one snapshot before or after integration; a fixture may
// be passed explicitly in CI/development without embedding a second copy of the project.
const db=process.argv[2]?JSON.parse(await readFile(process.argv[2],'utf8')):freshWave1();
for(const [kind,rows] of Object.entries(db))if(Array.isArray(rows)&&['packages','rfis','submittals','issues','inventory','permits','changes','commitments'].includes(kind))db[kind]=rows.filter(r=>!r.id.includes('-hi-next-'));
const snapshot=JSON.stringify(db),start=performance.now(),detail=expandCommercialNext(db),generateMs=performance.now()-start;
assert.equal(JSON.stringify(db),snapshot);assert.deepEqual(expandCommercialNext(db),detail);
const all=new Map();for(const rows of Object.values(db))if(Array.isArray(rows))for(const r of rows)if(r?.id)all.set(r.id,r);
const ids=new Set();const required={packages:160,rfis:320,submittals:320,issues:100,inventory:100,permits:110,changes:80,commitments:150};
for(const [kind,rows] of Object.entries(detail)){
 assert.equal(rows.length,required[kind],kind);
 assert.ok(REGISTER_BY_KIND.has(kind));
 for(const r of rows){
  assert.ok(!all.has(r.id)&&!ids.has(r.id),r.id);ids.add(r.id);
  assert.equal(r.project,'harbour-island');assert.ok(r.title&&r.status&&r.detailReference&&all.has(r.parentRecord),r.id);
  assert.ok(recordURL(kind,r.id,{project:'harbour-island'}),r.id+' CORE route');
  const fields=APPS.find(a=>a.data===kind).fields;
  for(const f of fields){const v=r[f.k];if(v===undefined||v==='')continue;
   if(['num','money'].includes(f.type))assert.ok(Number.isFinite(v),r.id+': '+f.k);
   if(f.type==='date')assert.match(v,/^\d{4}-\d\d-\d\d$/,r.id+': '+f.k);
   if(f.type==='select'&&f.choices)assert.ok(f.choices.includes(v),r.id+': '+f.k);
  }
  if(kind==='commitments'){
   assert.equal(r.status,'Parent reference');assert.equal(r.budget,0);assert.equal(r.value,0);assert.equal(r.invoiced,0);assert.equal(r.awarded,'');
   assert.ok(db.commitments.some(p=>p.id===r.parentRecord),r.id);
  }
  if(kind==='inventory'){
   assert.equal(r.status,'Parent reference');assert.equal(r.ordered,0);assert.equal(r.received,0);assert.equal(r.issued,0);assert.ok(db.inventory.some(p=>p.id===r.parentRecord));
  }
  if(kind==='permits'){
   const parent=db.permits.find(p=>p.id===r.parentRecord);
   assert.ok(parent);assert.equal(r.status,parent.status);assert.equal(r.issued,parent.issued);assert.equal(r.expires,parent.expires);
  }
  if(kind==='changes'){assert.equal(r.value,0);assert.equal(r.days,0);assert.ok(db.changes.some(p=>p.id===r.parentRecord));}
 }
}
for(const [kind,rows] of Object.entries(detail))for(const r of rows){
 for(const id of (r.links||'').split(/,\s*/).filter(Boolean))assert.ok(all.has(id)||ids.has(id),r.id+' → '+id);
 for(const f of ['firm','from','vendor','authority','wbs','cwp','po','pwp'])if(r[f])assert.ok(all.has(r[f])||ids.has(r[f]),r.id+' → '+r[f]);
}
const read=name=>readFile(new URL('../../sprout/'+name,import.meta.url),'utf8');
let t=performance.now();const before=await analyse(db,'harbour-island',read),beforeMs=performance.now()-t;
const sums=(rows,fields)=>fields.map(k=>rows.reduce((n,r)=>n+(r[k]||0),0));
const commercialBefore=sums(db.commitments,['budget','value','invoiced']),changesBefore=sums(db.changes,['value','days']),inventoryBefore=sums(db.inventory,['ordered','received','issued']);
for(const [k,rows] of Object.entries(detail))db[k].push(...rows);
assert.deepEqual(sums(db.commitments,['budget','value','invoiced']),commercialBefore);assert.deepEqual(sums(db.changes,['value','days']),changesBefore);assert.deepEqual(sums(db.inventory,['ordered','received','issued']),inventoryBefore);
t=performance.now();const after=await analyse(db,'harbour-island',read),afterMs=performance.now()-t;
const signature=rows=>rows.map(r=>[r.id,r.state,r.holds.map(h=>h.id).sort()]).sort((a,b)=>a[0].localeCompare(b[0]));
assert.deepEqual(signature(after),signature(before),'Reference-only rows cannot create false holds or release existing constraints');
console.log(JSON.stringify({added:required,total:Object.values(required).reduce((s,v)=>s+v,0),generateMs:Math.round(generateMs),packBeforeMs:Math.round(beforeMs),packAfterMs:Math.round(afterMs),packageStates:Object.fromEntries([...new Set(after.map(p=>p.state))].map(s=>[s,after.filter(p=>p.state===s).length])),commitments:commercialBefore,changes:changesBefore,inventory:inventoryBefore}));
console.log('PASS: deterministic additions, CORE register links, schema/parent references, unchanged quantities/costs/holds and original permit dates');
