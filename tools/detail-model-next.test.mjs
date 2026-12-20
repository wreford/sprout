import assert from 'node:assert/strict';
import * as D from '../2/demo/data.js';
import {MODEL} from '../2/demo/harbour-island.js';
import {expandModel} from '../2/demo/harbour-island/detail-model.js';
import {expandModelNext} from '../2/demo/harbour-island/detail-model-next.js';
import {siteData} from '../2/apps/site-path-engine.js';
import {scopeModel} from '../2/apps/scope-path-model.js';
import {modelData,detailRows} from '../2/apps/site-inspect-model.js';
const macro={...MODEL,components:D.components,activities:D.activities,projects:D.projects,wbs:D.wbs,commitments:D.commitments};
const add=(db,delta)=>({...db,...Object.fromEntries(Object.entries(delta).map(([k,v])=>[k,[...db[k],...v]]))});
const wave1=add(macro,expandModel(macro)),str=JSON.stringify(wave1),delta=expandModelNext(wave1),db=add(wave1,delta);
assert.equal(JSON.stringify(wave1),str,'input unmodified');
assert.deepEqual(expandModelNext(wave1),delta,'deterministic');
assert(delta.components.length>=1900);assert.equal(delta.components.length,delta['model-elements'].length);
const c=new Map(db.components.map(c=>[c.id,c])),e=new Map(db['model-elements'].map(e=>[e.id,e])),a=new Map(db.activities.map(a=>[a.id,a]));
for(const [k,rows] of Object.entries(delta)){assert.equal(new Set(db[k].map(r=>r.id)).size,db[k].length);assert.equal(expandModelNext(db)[k].length,0);}
for(const x of delta['model-elements']){assert.equal(e.get(x.detailOf).detailOf,x.macroOf);assert.equal(c.get(x.component).modelElement,x.id);assert(x.box.every(Number.isFinite));assert(x.box.every((v,i)=>i%2===0?v<x.box[i+1]:true));}
for(const x of delta.components){assert.equal(c.get(x.detailOf).detailOf,x.macroOf);assert.equal(a.get(x.activity).wbs,x.wbs);assert(!('cost'in x)&&!('carbon'in x));}
for(const [t,n] of [['t1',72],['t2',60],['t3',48],['t4',80],['t5',36]]){const rows=delta['model-elements'].filter(r=>r.macroOf==='hi-tower-'+t&&r.zone==='Deck');assert.equal(rows.length,n);assert.equal(new Set(rows.map(r=>r.level)).size,n);}
const site=MODEL['model-sites'][0],data=modelData(db,site);
assert.equal(detailRows(data.rows,'').length,23);assert.equal(detailRows(data.rows,'hi-tower-t1').length,38);assert.equal(detailRows(data.rows,'hi-tower-t1--d-slab-l01').length,24);
assert.deepEqual(scopeModel(db,'harbour-island','harbour-island').modelCost,scopeModel(macro,'harbour-island','harbour-island').modelCost);
assert.equal(siteData(db,'harbour-island').elements.length,siteData(macro,'harbour-island').elements.length);
console.log(delta.components.length+' nested model pairs; all 296 actual floor levels; no duplicate costs, no duplicate macro geometry, idempotent deterministic addition.');
