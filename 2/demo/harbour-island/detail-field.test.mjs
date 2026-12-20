import assert from 'node:assert/strict';
import {expandField} from './detail-field.js';
import {fresh} from '../demo.js';
import {localOf} from '../../../engine/geo.js';
import {projectModel} from '../../lab/rounds-model.js';
import {reports as mapReports} from '../../apps/site-pulse-engine.js';
import {projectTimeline} from '../../apps/pulse-path-model.js';
import {recurringPlan,recurringTargets} from '../../lab/rounds-recurring.js';
// This test works before and after integration into fresh().
const db=fresh();
for(const k of ['field-reports','actions','meetings','punch','safety','lessons','time','round-plans'])db[k]=(db[k]||[]).filter(r=>!r.id.includes('-hi-field-'));
const inserted=expandField(db);
assert.deepEqual(inserted,expandField(db));
for(const [k,rows] of Object.entries(inserted))db[k].push(...rows);
assert.deepEqual(Object.fromEntries(Object.entries(inserted).map(([k,v])=>[k,v.length])),{
 'field-reports':144, actions:108, meetings:36, punch:126, safety:48, lessons:144, time:1240, 'round-plans':8
});
const ids=new Set(Object.values(db).filter(Array.isArray).flatMap(a=>a.map(r=>r.id).filter(Boolean)));
const users=new Set(db.contacts.map(c=>c.name)), site=db['model-sites'].find(s=>s.project==='harbour-island');
const elements=new Map(db['model-elements'].map(e=>[e.element,e]));
for(const [k,rows] of Object.entries(inserted)) {
 assert.equal(new Set(db[k].map(r=>r.id)).size,db[k].length,k);
 for(const r of rows){
  for(const link of (r.links||'').split(', ').filter(Boolean))assert.ok(ids.has(link),k+' missing link '+link);
  for(const f of ['owner','chair','by','person'])if(r[f])assert.ok(users.has(r[f]),k+' unknown person '+r[f]);
 }
}
for(const r of inserted['field-reports']){
 const e=elements.get(r.about[0].element);assert.ok(e,r.id);
 const [xx,zz]=localOf(site,r.fix.latitude,r.fix.longitude), x=xx/1000,y=-zz/1000;
 assert.ok(x>=e.box[0]-.02&&x<=e.box[1]+.02&&y>=e.box[2]-.02&&y<=e.box[3]+.02,r.id+' outside model '+[x,y]);
 assert.ok(!r.photo&&r.fix.source==='synthetic-model-coordinate'&&r.notes.includes('not a measured GPS fix'),r.id);
 assert.ok(Number.isFinite(Date.parse(r.at))&&r.at<='2027-04-19T23:59:59Z',r.id+' time '+r.at);
}
for(const r of inserted.meetings)for(const [,_,link] of r.items)for(const ref of link.split(', '))assert.ok(ids.has(ref),r.id+' missing meeting item link '+ref);
const days={};for(const t of db.time){assert.ok(users.has(t.person));assert.ok(ids.has(t.scope)||t.scope.startsWith('general-'));let k=t.person+'|'+t.date;days[k]=(days[k]||0)+t.hours;}
assert.ok(Math.max(...Object.values(days))<=12);
const pm=projectModel(db,'harbour-island'),newReports=new Set(inserted['field-reports'].map(r=>r.id));
assert.equal(pm.reports.filter(r=>newReports.has(r.r.id)&&r.geometry.length>0).length,144);
const mapped=mapReports(db,'harbour-island',site).filter(r=>newReports.has(r.id));assert.equal(mapped.length,144);assert.ok(mapped.every(r=>r.gps&&!r.hasPhoto));
assert.equal(projectTimeline(db,'harbour-island').reports.filter(r=>newReports.has(r.r?.id||r.id)).length,144);
for(const r of inserted['round-plans'])assert.doesNotThrow(()=>recurringPlan(r));
assert.equal(recurringTargets(inserted['round-plans'],db.actions,'harbour-island','2027-04-19','2027-04-19').length,8);
console.log('Harbour Island field detail: deterministic IDs, all links/people, model coordinates, no fabricated photos, time totals, field timeline/map and recurring checks passed.');
