import assert from 'node:assert/strict';
import {fresh,PROJECT} from '../demo.js';
import {expandPlanning} from './detail-planning.js';
import {expandPlanningNext} from './detail-planning-next.js';
import {scopeModel} from '../../apps/scope-path-model.js';
import {calculate} from '../../apps/site-path-engine.js';
import {packageRows} from '../../apps/pack-model.js';
const source=fresh(),base={...source,wbs:source.wbs.filter(x=>!x.planningDetail),milestones:source.milestones.filter(x=>!x.planningDetail)};
const first=expandPlanning(base),wave1={...base,wbs:[...base.wbs,...first.wbs],milestones:[...base.milestones,...first.milestones]};
const second=expandPlanningNext(wave1),db={...wave1,wbs:[...wave1.wbs,...second.wbs],milestones:[...wave1.milestones,...second.milestones]};
const map=new Map(db.wbs.map(r=>[r.id,r])),prior=new Map(wave1.wbs.map(r=>[r.id,r])),acts=new Map(db.activities.map(r=>[r.id,r])),ids=new Set(Object.values(db).filter(Array.isArray).flatMap(rows=>rows.map(r=>r.id)));
assert.equal(map.size,db.wbs.length);assert.ok(second.wbs.length>=3600);assert.ok(second.milestones.length>=600);
assert.equal(new Set(db.milestones.map(r=>r.id)).size,db.milestones.length);
for(const r of second.wbs){const p=prior.get(r.parent),a=acts.get(r.control);assert.ok(p?.planningDetail&&a);assert.equal(p.control,r.control);assert.ok(r.start>=p.start&&r.finish<=p.finish&&r.start<=r.finish,r.id);assert.ok(r.bstart>=p.bstart&&r.bfinish<=p.bfinish&&r.bstart<=r.bfinish,r.id);assert.equal(r.budget,0);assert.equal(r.type,'Task');assert.ok(r.fastest<=r.detailDays&&r.slowest>=r.detailDays);assert.equal(r.status,a.pct>=100?'Complete':'Planned');for(const link of r.links.split(', '))assert.ok(ids.has(link),r.id+' missing '+link);}
for(const r of second.milestones){const p=map.get(r.wbs),a=acts.get(r.control);assert.ok(p?.planningDetail&&a);assert.ok(r.date>=p.start&&r.date<=p.finish,r.id);assert.ok(!acts.has(r.id));assert.equal(r.done,a.pct>=100)}
assert.equal(scopeModel(db,PROJECT,PROJECT).budget.amount,scopeModel(base,PROJECT,PROJECT).budget.amount);
const t=performance.now(),p=await calculate(base,PROJECT,'2027-04-19'),t2=performance.now(),q=await calculate(db,PROJECT,'2027-04-19'),t3=performance.now();assert.deepEqual(q,p);const t4=performance.now();const pack=packageRows(db,PROJECT,{});const t5=performance.now();assert.ok(pack.filter(r=>r.planningDetail).every(r=>r.controlRecord&&r.packageActs.length===0));console.log(second.wbs.length,second.milestones.length,'total WBS',map.size,'budget and CPM unchanged,',q.finish,'CPM initial/expanded ms',Math.round(t2-t),Math.round(t3-t2),'PACK rows',pack.length,'model ms',Math.round(t5-t4));
