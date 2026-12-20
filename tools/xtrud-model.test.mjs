// Run: node tools/xtrud-model.test.mjs
import assert from 'node:assert/strict';
import {MODEL} from '../2/demo/harbour-island.js';
import {analyze,parameters,fit,lotOf,unionArea} from '../2/apps/xtrud-model.js';
const site=MODEL['model-sites'][0], elements=MODEL['model-elements'], pads=MODEL.laydown, base=pads[0], p=parameters(base);
let a=analyze(site,pads,elements,base,p);
assert.equal(a.area,3500);assert.equal(a.perimeter,240);assert.equal(a.fit.within,true);
assert.equal(a.overlaps.length,0);assert.ok(a.context.some(o=>o.record.id==='hi-island-fill'));
assert.equal(analyze(site,pads,elements,base,{...p,length:110}).area,5500);
a=analyze(site,pads,elements,base,{...p,north:90});
assert.ok(a.overlaps.some(o=>o.record.id==='hi-tower-t3'&&o.area>0));
a=analyze(site,pads,elements,base,{...p,east:890});
assert.equal(a.fit.within,false);assert.equal(a.fit.outside,3500);
assert.equal(analyze(site,pads,elements,pads[1],parameters(pads[1])).area,4200);
assert.equal(lotOf({...site,lot:[]}).length,0);assert.equal(fit([],a.box),null);
assert.equal(unionArea([[0,10,0,10],[5,15,0,10]]),150);
assert.equal(fit([[0,0],[10,0],[10,10],[0,10]],[5,15,5,15]).outside,75);
console.log('Xtrůd shared geometry + footprint, area union and boundary tests pass');
