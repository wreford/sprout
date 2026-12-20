import assert from 'node:assert/strict';
import * as D from '../2/demo/data.js';
import {MODEL} from '../2/demo/harbour-island.js';
import {expandModel} from '../2/demo/harbour-island/detail-model.js';
import {siteData} from '../2/apps/site-path-engine.js';
import {scopeModel} from '../2/apps/scope-path-model.js';
import {modelData,detailRows} from '../2/apps/site-inspect-model.js';
const original={...MODEL,components:D.components,activities:D.activities,projects:D.projects,wbs:D.wbs,commitments:D.commitments};
const before=JSON.stringify(original),delta=expandModel(original);
assert.equal(JSON.stringify(original),before);
assert.deepEqual(expandModel(original),delta,'deterministic');
assert(delta.components.length>=300);assert.equal(delta.components.length,delta['model-elements'].length);
const db={...original,...Object.fromEntries(Object.entries(delta).map(([k,v])=>[k,[...original[k],...v]]))};
for(const [k,rows] of Object.entries(delta)){assert.equal(new Set(db[k].map(x=>x.id)).size,db[k].length);assert.equal(expandModel(db)[k].length,0);}
const components=new Map(db.components.map(c=>[c.id,c])),elements=new Map(db['model-elements'].map(e=>[e.id,e])),activities=new Map(db.activities.map(a=>[a.id,a]));
for(const e of delta['model-elements']){assert(elements.has(e.detailOf));assert(components.has(e.component));assert.equal(components.get(e.component).modelElement,e.id);assert(e.box.every(Number.isFinite));assert(e.box.every((n,i)=>i%2===0?n<e.box[i+1]:true));assert(e.shapes.length)}
for(const c of delta.components){assert(components.has(c.detailOf));assert.equal(activities.get(c.activity).wbs,c.wbs);assert(!('cost' in c)&&!('carbon' in c));}
const site=MODEL['model-sites'][0],d=modelData(db,site);
assert.equal(detailRows(d.rows,'').length,MODEL['model-elements'].length);
assert.equal(detailRows(d.rows,'hi-tunnel-tube').length,41);
assert.equal(siteData(db,'harbour-island').elements.length,siteData(original,'harbour-island').elements.length,'4D excludes decomposed duplicate geometry');
assert.deepEqual(scopeModel(db,'harbour-island','harbour-island').modelCost,scopeModel(original,'harbour-island','harbour-island').modelCost,'model cost coverage and sums unchanged');
console.log(delta.components.length+' linked geometry details; deterministic add-only IDs; proper WBS/activity backlinks; unchanged macro cost and 4D geometry.');
