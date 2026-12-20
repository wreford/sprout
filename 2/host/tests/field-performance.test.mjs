import assert from 'node:assert/strict';
import {fieldWorkload,measureField} from '../../lab/performance.js';
import {projectTimeline} from '../../apps/pulse-path-model.js';
import {mapGroups,pageSlice} from '../field-viewport.js';
import {fieldEntries} from '../field-events.js';
const {db,project,points}=fieldWorkload(1500,300);
const refset=r=>new Set([r.activity,r.wbs,r.from,...String(r.links??'').split(',').map(x=>x.trim())].filter(Boolean));
const model=projectTimeline(db,project);
for(const x of model.reports){
 const rr=refset(x.r),direct=db.activities.filter(a=>rr.has(a.id)||refset(a).has(x.r.id)),work=db.wbs.filter(w=>rr.has(w.id)||refset(w).has(x.r.id)),context=db.activities.filter(a=>work.some(w=>w.id===a.wbs)&&!direct.includes(a));
 assert.deepEqual(x.direct,direct);assert.deepEqual(x.work,work);assert.deepEqual(x.context,context);
}
const view={x:-800,y:-600,w:1600,h:1200}, groups=mapGroups(points,view,390,700,'r3');
assert.equal(groups.flatMap(g=>g.rows).length,points.length);assert.equal(new Set(groups.flatMap(g=>g.rows.map(r=>r.key))).size,points.length);
assert.equal(groups.at(-1).rows[0].key,'r3');assert(groups.length<200);assert(pageSlice(points,100000,40).rows.length<=40);
assert.equal(pageSlice(points,41,40).offset,40);assert(pageSlice(points,0,40).next);assert.equal(pageSlice([],0,40).rows.length,0);
console.log('1500 exact timeline joins match reference; cluster membership, exact selected point and page bounds pass.');
