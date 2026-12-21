import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import {spatialModel,scenePoint} from './site-xr-model.js';

test('keeps site metres, elevations and north axis before explicit presentation scaling',()=>{
  const m=spatialModel([{id:'pile',colour:'#00ffaa',shapes:[[10,12,20,24,-4,0]]}]);
  assert.deepEqual(m.size,[2,4,4]);
  assert.deepEqual(m.origin,[11,-4,-22]);
  assert.deepEqual(scenePoint(m,[10000,-4000,-24000]),[-1,0,-2]);
  assert.equal(m.tableScale,.3);
  assert.equal(m.items[0].mesh.tri.length,36);
});
test('does not fabricate unrecorded geometry; shallow context does not distort actual scale',()=>{
  assert.equal(spatialModel([{id:'metadata only',box:[0,1,0,1,0,1]}]),null);
  const m=spatialModel([{id:'r',shapes:[[0,.1,0,.1,0,.2]]}]);
  assert.equal(m.tableScale,1);
  assert.deepEqual(scenePoint(m,[100,200,0]),[.05,.2,.05]);
});
