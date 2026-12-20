import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {freshCompact as fresh,PROJECT} from '../2/demo/demo.js';
import {analyse} from '../2/apps/pack-worker.js';
import {bounds,intersection,timeOverlap,buildLens} from '../2/apps/site-pack-model.js';
const db=fresh(), read=f=>readFile(new URL('../2/sprout/'+f,import.meta.url),'utf8'), packages=await analyse(db,PROJECT,read);
const p=packages.find(r=>r.id==='installation-work-package-hi-towers-2.1.02'), t=['2027-04-01','2027-09-30'];
let lens=buildLens(db,packages,PROJECT,PROJECT,p,t);
assert.ok(lens.focus.some(r=>r.e.element==='Tower T2<1>'));assert.ok(p.holds.some(h=>h.id==='rfi-hi-02'));assert.equal(lens.overlaps.length,0);
assert.ok(lens.otherMissing.length);assert.equal(lens.laydown.length,0);
assert.equal(intersection([0,1,0,1,0,1],[0,1,0,1,1,2]),null);
assert.deepEqual(timeOverlap(['2027-01-01','2027-01-03'],['2027-01-03','2027-01-05']),['2027-01-03','2027-01-03']);
assert.equal(bounds([0,1,0,1,1,0]),false);
const other=db['model-elements'].find(r=>r.element==='Tower T3<1>'), own=lens.focus[0].e;
// Synthetic isolated fixture: model element moved, overlap detected. Original model is never modified.
other.box=[...own.box];lens=buildLens(db,packages,PROJECT,PROJECT,p,t);
assert.ok(lens.overlaps.some(r=>r.b.e.element==='Tower T3<1>'));
const act=db.activities.find(r=>r.id==='activity-hi-t3-structure');act.start='2030-01-01';act.finish='2030-02-01';lens=buildLens(db,packages,PROJECT,PROJECT,p,t);assert.equal(lens.overlaps.length,0);
db.laydown[0].box=own.box.slice(0,4);lens=buildLens(db,packages,PROJECT,PROJECT,p,t);assert.equal(lens.laydown.length,1);
own.box=[];lens=buildLens(db,packages,PROJECT,PROJECT,p,t);assert.equal(lens.focus.length,0);assert.ok(lens.missing.some(r=>r.reasons.some(v=>v.includes('No valid 3D bounds'))));
console.log('SITE + PACK: actual project geometry and hold, temporal/space screening, isolated synthetic positive and missing-data cases passed');

