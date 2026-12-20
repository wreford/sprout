// Run: node tools/pack-model.test.mjs
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {freshCompact as fresh,PROJECT} from '../2/demo/demo.js';
import {analyse} from '../2/apps/pack-worker.js';
import {filterRows,sourceURL} from '../2/apps/pack-model.js';
const read=f=>readFile(new URL('../2/sprout/'+f,import.meta.url),'utf8');
const db=fresh(), rows=await analyse(db,PROJECT,read);
assert.equal(filterRows(rows,{type:'IWP'}).length,14);
assert.equal(filterRows(rows,{type:'CWP'}).length,15);
const id='installation-work-package-hi-towers-2.1.02';
const t2=rows.find(r=>r.id===id);
assert.ok(t2);assert.equal(t2.state,'hold');
assert.equal(t2.stored,'In progress');
assert.equal(t2.holds.find(h=>h.id==='rfi-hi-02').href,sourceURL('rfis','rfi-hi-02'));
assert.ok(t2.packageActs.some(a=>a.wbs===id));
const island=rows.find(r=>r.id==='installation-work-package-hi-tunnel-1.2.02');
assert.equal(island.state,'unmapped');
assert.equal(island.packageActs.length,0);
assert.ok(rows.find(r=>r.id===island.parent).holds.length>0);
assert.equal(filterRows(rows,{type:'IWP',filter:'hold'}).length,5);
// The same project record changed, not a simulated checkbox or static sample.
db.rfis.find(r=>r.id==='rfi-hi-02').status='Answered';
const revised=(await analyse(db,PROJECT,read)).find(r=>r.id===id);
assert.equal(revised.state,'review');
assert.equal(revised.holds.length,0);
assert.equal(revised.stored,'In progress');
assert.equal((await analyse(db,'unknown-project',read)).length,0);
console.log('PACK: live record rule, package grouping, filters, source links and no inferred release passed.');
