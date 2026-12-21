import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh} from '../demo/demo.js';
import {TODAY} from '../demo/data.js';
import {calculate} from './site-path-engine.js';
import {model,transfer,updated,assessment,reviewedDraft} from './crew-capacity-model.js';
const db=fresh(),project='harbour-island',plan=await calculate(db,project,TODAY),m=model(db,project,plan,TODAY);
const from='activity-hi-t2-structure',to='activity-hi-t3-structure',proposal={source:from,target:to,people:20,mode:'linear',capacity:400,hours:8,horizon:12};
test('actual project workface links, canonical package and crew',()=>{
 assert.deepEqual(m.activityBy.get(from).mapped,['hi-tower-t2']);
 assert.equal(m.activityBy.get(from).package,'installation-work-package-hi-towers-2.1.02');
 assert.equal(m.activityBy.get(from).crew,'concrete crew');
 assert.equal(m.activityBy.get(from).size,110);
 assert.equal(m.activityBy.get(to).size,95);
 assert.equal(m.site.model,project);
});
test('transfer conserves staffing, rejects mismatched trades and preserves original facts',()=>{
 const p=transfer(m,proposal);
 assert.deepEqual(p.changes.map(x=>[x.fromSize,x.toSize]),[[110,90],[95,115]]);
 assert.deepEqual(p.changes.map(x=>x.toRemaining),[203,205]);assert.equal(p.overlap,true);
 assert.equal(p.changes[0].after.pct,55);assert.equal(p.changes[0].after.start,p.changes[0].before.start);
 assert.throws(()=>transfer(m,{...proposal,people:110}),/at least one/);
 assert.throws(()=>transfer(m,{...proposal,target:'activity-hi-t2-finish'}));
 const wrong=m.activities.find(a=>a.eligible&&a.crew!=='concrete crew');assert.throws(()=>transfer(m,{...proposal,target:wrong.id}),/crew categories/);
 assert.throws(()=>transfer(m,{...proposal,people:1.1}));
 assert.throws(()=>transfer(m,{...proposal,capacity:-1}));
 const draft=updated(db,p);assert.equal(db.activities.find(a=>a.id===from).size,110);assert.equal(draft.activities.find(a=>a.id===from).size,90);
 assert.equal(draft.activities.filter((a,i)=>a!==db.activities[i]).length,2);
});
test('native schedule and direct cost; guarded-review draft is explicit about applying',async()=>{
 const p=transfer(m,proposal),after=await calculate(updated(db,p),project,TODAY),r=assessment(m,p,after);
 assert.equal(r.finish0,r.finish1);assert.equal(r.activities[0].toRemaining,203);
 assert.equal(r.activities[1].toRemaining,205);assert.equal(r.cost.personDaysBefore,41725);assert.equal(r.cost.personDaysAfter,41845);
 assert.equal(r.cost.labourAfter,40171200);assert.equal(r.baseline.peak,465);assert.ok(r.baseline.over>0);
 const d=reviewedDraft(m,p,r,{id:'change-fictional',reviewer:'Planner',reason:'Study',apply:false,when:TODAY});
 assert.equal(d.status,'Draft');assert.equal(d.crewCapacity.staffingApplied,false);assert.ok(d.links.includes(from));assert.ok(d.links.includes(to));
 const p2=transfer(m,{...proposal,mode:'staff',hours:null,capacity:null}),r2=assessment(m,p2,await calculate(updated(db,p2),project,TODAY));assert.equal(r2.activities[0].toRemaining,r2.activities[0].fromRemaining);assert.equal(r2.baseline.utilization,null);assert.equal(r2.cost.labourAfter,null);assert.equal(p2.changes[0].after.finish,p2.changes[0].before.finish);
});
