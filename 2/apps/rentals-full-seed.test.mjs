import assert from 'node:assert/strict';
import {sprout,reader,text} from '../lab/lab.js';
import {seedRows} from '../demo/demo.js';
const [{C,up},{fromRecord,FIELDS},vt]=await Promise.all([sprout(),reader(),text('2/host/view.sp')]);
const view=C.scope(C.exec(C.load(vt,'view'),up).cell,up);
const src=await text('2/apps/rentals.sp'),p=C.exec(C.load(src,'rentals'),view).cell,sc=C.scope(p,view);
const db={};for(const [k,,r] of seedRows(null))(db[k]??=[]).push(r);
const rows=k=>C.list(db[k].map(r=>fromRecord(JSON.stringify(r),FIELDS[k])));
const helper=C.exec(C.load('state-of : [fs as ps ns | start .. [fleet := fs, activities := as, projects := ps, wbs := ns, view := [project : "harbour-island", projects : ps, portfolios : []]]]','fixture'),sc).cell;
const state=C.call(C.get(helper,'state-of',sc),C.list([rows('fleet'),rows('activities'),rows('projects'),rows('wbs')]),sc);
const start=performance.now(),actual=C.toJS(C.call(C.get(p,'lines-of',sc),state,sc)),ms=performance.now()-start;
const areas=new Map(db.wbs.map(r=>[r.id,r])),projects=new Map(db.projects.map(r=>[r.id,r]));
const isDescendant=(id,at)=>{const seen=new Set();while(id&&!seen.has(id)){if(id===at)return true;seen.add(id);id=areas.get(id)?.parent}return false};
for(const r of actual){const original=db.fleet.find(t=>t.id===r.id);assert.ok(original);const here=projects.get(original.at),area=areas.get(original.at),project=here||projects.get(area.project);const acts=here?db.activities.filter(a=>a.project===original.at):db.activities.filter(a=>isDescendant(a.wbs,original.at));const finish=acts.length?acts.map(a=>a.finish).sort().at(-1):project.finish;assert.equal(r.ends,finish);const gap=Math.round((Date.parse(finish)-Date.parse(original.until))/864e5);assert.equal(r.gap,gap);assert.ok(Math.abs(r.rent-Math.abs(gap)*Number(original.rate||0)/30)<1e-7)}
assert.equal(actual.length,8);console.log('Rentals full seed',db.wbs.length,'WBS nodes',actual.length,'retrieved rental gaps',Math.round(ms)+'ms; exact path/date/rent checks passed');

const crane=actual.find(r=>r.id==='fleet-hi-01');assert.equal(crane.linkedEnds??crane['linked-ends'],'2027-08-27');assert.deepEqual(crane.linked.map(a=>a.id),['activity-hi-tunnel-tube']);assert.equal(crane['scope-project'],'harbour-island');assert.ok(crane.ends>crane['linked-ends'],'location finish remains a separate and explicitly not-demand horizon');
