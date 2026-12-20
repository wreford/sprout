import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {expandFieldNext} from './detail-field-next.js';
import * as demo from '../demo.js';
import {localOf} from '../../../engine/geo.js';
import {projectTimeline} from '../../apps/pulse-path-model.js';
import {reports as mapReports} from '../../apps/site-pulse-engine.js';
import {projectModel} from '../../lab/rounds-model.js';
// During standalone development, pass a frozen first-wave JSON fixture;
// in the integrated project the public test uses the same frozen generator.
const db=process.argv[2]?JSON.parse(readFileSync(process.argv[2],'utf8')):demo.freshWave1();
const added=expandFieldNext(db);
assert.deepEqual(added,expandFieldNext(db));
assert.deepEqual(Object.fromEntries(Object.entries(added).map(([k,v])=>[k,v.length])),{contacts:160,time:9248,'field-reports':530,actions:381,punch:265,safety:381,meetings:116});
for(const [k,v] of Object.entries(added))db[k].push(...v);
const all=new Set(Object.values(db).filter(Array.isArray).flatMap(v=>v.map(r=>r.id).filter(Boolean)));
const people=new Set(db.contacts.map(c=>c.name));assert.equal(people.size,db.contacts.length);
const elements=new Map(db['model-elements'].map(e=>[e.element,e])),site=db['model-sites'][0], wbs=new Map(db.wbs.map(w=>[w.id,w])),acts=new Map(db.activities.map(a=>[a.id,a]));
for(const [k,v] of Object.entries(added)){
 assert.equal(new Set(db[k].map(r=>r.id)).size,db[k].length,k);
 for(const r of v){
  for(const link of (r.links||'').split(', ').filter(Boolean))assert.ok(all.has(link),k+' missing '+link);
  for(const f of ['by','owner','chair','person'])if(r[f])assert.ok(people.has(r[f]),k+' unknown '+r[f]);
 }
}
for(const r of added.meetings){for(const attendee of r.attendees.split(', '))assert.ok(people.has(attendee));for(const [,_,refs]of r.items)for(const ref of refs.split(', ').filter(Boolean))assert.ok(all.has(ref),r.id+' missing '+ref);}
for(const r of added['field-reports']){
 const e=elements.get(r.about[0].element);assert.ok(e,r.id);
 const [xx,zz]=localOf(site,r.fix.latitude,r.fix.longitude),x=xx/1000,y=-zz/1000;
 assert.ok(x>=e.box[0]-.02&&x<=e.box[1]+.02&&y>=e.box[2]-.02&&y<=e.box[3]+.02,r.id+' outside model');
 assert.ok(r.at<='2027-04-19T23:59:59Z'&&Number.isFinite(Date.parse(r.at)),r.id);
 assert.equal(r.photo,null);assert.equal(r.fix.source,'synthetic-model-coordinate');
 assert.ok(!r.fields.result&&!r.fields.madeSafe,r.id+' false verification');
}
const dayTotals={},scopeDays=new Set();
for(const r of db.time){
 assert.ok(people.has(r.person));assert.ok(wbs.has(r.scope)||r.scope.startsWith('general-'));
 const key=r.person+'|'+r.date,scoped=key+'|'+r.scope;assert.ok(!scopeDays.has(scoped),scoped);scopeDays.add(scoped);dayTotals[key]=(dayTotals[key]||0)+r.hours;
 if(r.activity){const a=acts.get(r.activity);assert.ok(a.start<=r.date&&r.date<=a.finish,r.id+' outside activity dates');
  const w=wbs.get(r.workDetail);assert.ok(w&&w.control===r.activity&&w.start<=r.date&&w.finish>=r.date,r.id+' outside detailed task dates');}
}
assert.ok(Math.max(...Object.values(dayTotals))<=12);
const createdIds=new Set(added['field-reports'].map(r=>r.id));
assert.equal(mapReports(db,'harbour-island',site).filter(r=>createdIds.has(r.id)&&r.gps&&!r.hasPhoto).length,530);
assert.equal(projectTimeline(db,'harbour-island').reports.filter(r=>createdIds.has(r.r?.id||r.id)).length,530);
assert.equal(projectModel(db,'harbour-island').reports.filter(r=>createdIds.has(r.r.id)&&r.geometry.length).length,530);
console.log('Harbour Island second-wave field: 11,081 records; deterministic IDs and all links, 530 model-located field observations, no false evidence, 9,248 dated task bookings, no duplicate time, valid recurring route consumers.');
