import assert from 'node:assert/strict';
import {asGeo,asLocal,validAnchor,modelData,validBox,measure,section,featureCollection,csv,matches,envelope} from '../2/apps/site-inspect-model.js';
const s={model:'a',project:'p',latitude:43.608,longitude:-79.356,turn:35,lot:[[43.608,-79.356],[43.609,-79.356],[43.609,-79.355]]};
const db={'model-elements':[{id:'e1',element:'A<1>',model:'a',box:[0,10,0,8,0,20]},{id:'e2',element:'B<1>',model:'a',box:[14,20,0,3,5,10]},{id:'bad',model:'a',box:[0,-10,0,0,0,0]},{id:'outside',model:'b',box:[0,1,0,1,0,1]}],components:[{id:'c1',name:'A<1>',project:'p',ifc:'IfcBuilding',activity:'a1',part:'=formula'},{id:'other',name:'A<1>',project:'different'}],activities:[{id:'a1',project:'p',wbs:'wp'}],'field-reports':[{id:'1',project:'p',fix:{latitude:43.608,longitude:-79.356,accuracy:4}},{id:'2',project:'p',location:'No coordinate'},{id:'3',project:'else',fix:{latitude:43,longitude:-79}}]};
const d=modelData(db,s);
assert.equal(d.rows.length,2);assert.equal(d.invalid,1);assert.equal(d.rows[0].activity.wbs,'wp');assert.equal(d.reports.length,2);assert.deepEqual(d.reports[0].point,[0,0]);assert.equal(d.reports[1].point,null);
for(const [x,y] of [[0,0],[100,-200],[-123.4,567.8]]){const p=asGeo(s,x,y),back=asLocal(s,p[1],p[0]);assert.ok(Math.hypot(back[0]-x,back[1]-y)<1e-6)}
assert.equal(validAnchor({...s,latitude:NaN}),false);assert.equal(asGeo(s,NaN,0),null);
assert.equal(validBox([0,1,0,1,2,1]),false);assert.equal(matches(d.rows[0],'wp','IfcBuilding'),true);assert.equal(matches(d.rows[0],'wp','IfcSlab'),false);
assert.deepEqual(envelope(d.rows),[0,20,0,8,0,20]);assert.deepEqual(section(d.rows[0],'x',5),[0,8,0,20]);assert.equal(section(d.rows[0],'y',9),null);
const m=measure(d.rows[0].box,d.rows[1].box);assert.equal(m.clearance,4);assert.equal(m.planClearance,4);
const ex=featureCollection(s,d.rows);assert.equal(ex.collection.features.length,2);assert.equal(ex.collection.features[0].geometry.coordinates[0].length,5);assert.deepEqual(ex.collection.features[0].geometry.coordinates[0][0],ex.collection.features[0].geometry.coordinates[0][4]);assert.equal(ex.collection.features[0].properties.activity,'a1');assert.ok(csv(d.rows).includes("'=formula"));assert.throws(()=>featureCollection({...s,longitude:999},d.rows));
assert.equal(modelData({...db,components:[db.components[0],{...db.components[0],id:'double'}]},s).rows[0].comp,null);
console.log('SITE inspector tests passed: scoped entities, invalid bounds, ambiguity, GPS, rotation round trip, section, distance, GIS export and spreadsheet formula escaping.');
