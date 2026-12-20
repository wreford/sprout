import assert from 'node:assert/strict';
import {fresh,PROJECT} from '../demo.js';
import {expandPlanning} from './detail-planning.js';
import {calculate} from '../../apps/site-path-engine.js';
import {scopeModel} from '../../apps/scope-path-model.js';
import {packageRows,withForecast} from '../../apps/pack-model.js';

const today='2027-04-19', source=fresh();
// Test generator by itself whether fresh() has been integrated already or not.
const base={...source,wbs:source.wbs.filter(x=>!x.planningDetail),milestones:source.milestones.filter(x=>!x.planningDetail)};
const detail=expandPlanning(base), expanded={...base,wbs:[...base.wbs,...detail.wbs],milestones:[...base.milestones,...detail.milestones]};
assert.ok(detail.wbs.length>=630);
assert.ok(detail.milestones.length>=240);
const acts=new Map(base.activities.map(a=>[a.id,a]));
const nodes=new Map(expanded.wbs.map(r=>[r.id,r]));
const all=new Set(Object.values(expanded).filter(Array.isArray).flatMap(rs=>rs.map(r=>r.id)));
assert.equal(nodes.size,expanded.wbs.length);
assert.equal(new Set(expanded.milestones.map(x=>x.id)).size,expanded.milestones.length);
assert.equal(new Set(detail.wbs.map(r=>r.control)).size,acts.size,'Every control activity has detailed planning scope');
for(const r of detail.wbs){
 const a=acts.get(r.control), parent=nodes.get(r.parent);
 assert.ok(a&&parent,r.id+' parent/control');
 assert.ok(r.start>=a.start&&r.finish<=a.finish&&r.start<=r.finish,r.id+' within master planned date range');
 assert.ok(!a.bstart||r.bstart>=a.bstart&&r.bfinish<=a.bfinish&&r.bstart<=r.bfinish,r.id+' within baseline window');
 if(parent.planningDetail){assert.equal(parent.control,r.control);assert.ok(r.start>=parent.start&&r.finish<=parent.finish,r.id+' within parent detail block')}
 assert.equal(r.budget,0);assert.equal(r.size,undefined);
 assert.ok(r.fastest<=r.detailDays&&r.slowest>=r.detailDays);
 if(r.type==='IWP')assert.ok(r.detailDays<=10,r.id+' workface within ten working days');
 assert.ok(r.links.split(', ').includes(a.id));
 for(const id of r.links.split(', '))assert.ok(all.has(id),r.id+' link '+id);
 if(r.after){const predecessor=nodes.get(r.after);assert.ok(predecessor&&predecessor.control===a.id,r.id+' sequence link')}
 let p=r.parent;const seen=new Set([r.id]);while(p){assert.ok(!seen.has(p),'No WBS cycle');seen.add(p);p=nodes.get(p)?.parent}
 assert.equal(r.status,a.pct>=100?'Complete':'Planned');
}
for(const r of detail.milestones){
 const a=acts.get(r.control), node=nodes.get(r.wbs);
 assert.ok(a&&node&&node.planningDetail);
 assert.ok(r.date>=a.start&&r.date<=a.finish);
 assert.ok(r.date>=node.start&&r.date<=node.finish);
 assert.equal(r.done,a.pct>=100);
 assert.ok(!acts.has(r.id),'Review gate is not a CPM activity');
}
assert.equal(detail.wbs.filter(r=>r.control==='activity-hi-tunnel-tube'&&/^work-detail-hi-tunnel-tube-element-\d+$/.test(r.id)).length,18);
assert.match(nodes.get('work-detail-hi-t2-structure-levels-37-42').links,/rfi-hi-02/);
assert.match(nodes.get('work-detail-hi-tunnel-tube-element-15').links,/decision-hi-02/);
assert.equal(scopeModel(expanded,PROJECT,PROJECT).budget.amount,scopeModel(base,PROJECT,PROJECT).budget.amount);
const basePack=packageRows(base,PROJECT,{}),detailPack=packageRows(expanded,PROJECT,{});
for(const r of basePack)assert.deepEqual(detailPack.find(x=>x.id===r.id).packageActs,r.packageActs,'Original activity assignment unchanged');
const added=detailPack.filter(r=>r.planningDetail);
assert.ok(added.length>=50);
for(const r of added){assert.equal(r.packageActs.length,0);assert.ok(r.controlRecord);assert.equal(r.state,'detail')}
const t=performance.now(),before=await calculate(base,PROJECT,today), oldMs=performance.now()-t;
const t2=performance.now(),after=await calculate(expanded,PROJECT,today),newMs=performance.now()-t2;
assert.deepEqual(after,before,'The work breakdown must not add CPM work or alter the master schedule');
const planned=withForecast(detailPack,after).filter(r=>r.planningDetail);
for(const r of planned){assert.ok(r.controlForecast);assert.equal(r.forecastFinish,'','Master forecast not presented as detail forecast')}
console.log(detail.wbs.length+' added WBS/detail nodes, '+detail.milestones.length+' review gates; scope budget '+scopeModel(base,PROJECT,PROJECT).budget.amount+' unchanged; '+after.rows.length+' CPM rows and finish '+after.finish+' unchanged; canonical CPM '+oldMs.toFixed(0)+' ms initial vs '+newMs.toFixed(0)+' ms expanded; PACK master linkage and no independent readiness passed.');
