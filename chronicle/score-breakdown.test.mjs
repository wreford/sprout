import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
test('score breakdown reconciles to the real Sprout civilization score',()=>{
 const s={cities:[{pop:3,buildings:['celestial']},{pop:2,buildings:['granary']}],techs:['irrigation','writing'],rivals:[{treaty:true},{treaty:false}],vows:{renown:7}};
 s.score=G.score(E,s);
 const rows=G.scoreBreakdown(s);
 assert.deepEqual(rows.map(r=>r.points),[24,10,12,20,5,7]);
 assert.equal(rows.reduce((n,r)=>n+r.points,0),s.score);
});
test('old snapshots and changed scoring rules reconcile without altering their saved totals',()=>{
 const s={cities:[],techs:[],rivals:[],score:13};
 const rows=G.scoreBreakdown(s);
 assert.deepEqual(rows.at(-1),{label:'Saved or custom rule adjustment',points:13});
 assert.equal(s.score,13);
});
