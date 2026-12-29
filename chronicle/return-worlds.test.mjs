import test from 'node:test';import assert from 'node:assert/strict';
import * as G from './game-model.js';
import {CAMPAIGNS,OLD,begin,changes,damage,hash,newEngine,oldSave,playOn,returnTo} from './return-worlds.mjs';
const small={...CAMPAIGNS[0],before:7,away:4};
test('the hash sees every fact, and not the order they were written in',()=>{
 const s=G.newLanding(3),r=Object.fromEntries(Object.entries(s).reverse());assert.equal(hash(s),hash(r));assert.notEqual(hash(s),hash({...s,gold:s.gold+1}));assert.notEqual(hash([1,2]),hash([2,1]));
});
for(const by of ['steward','nobody'])test('a world that was left plays on the same way by every road back: '+by,async()=>{
 const r=await returnTo(small,{by});assert.equal(Object.keys(r.roads).length,8);for(const [road,same] of Object.entries(r.roads))assert(same,road);
 assert(r.untouched,'the world as it was left does not change');assert.equal(r.back.turn,r.left.turn+4);assert.equal(r.hashes.length,4);assert.equal(new Set(r.hashes).size,4)
});
test('two futures of one world are two worlds, and both can be told apart',async()=>{
 const e=await newEngine(),a=playOn(e,begin(e,small.seed,small.options),5).archive,f=G.fork(a,0,3);assert.equal(f.active,1);
 const one=playOn(e,{...f,active:0},4),two=playOn(e,f,6,{by:'nobody'}),both=playOn(e,{...two.archive,active:0},4);
 assert.deepEqual(both.hashes,one.hashes,'the other future changes nothing here');assert.notEqual(hash(two.state),hash(one.state));
 assert.equal(hash(two.archive.branches[0]),hash(f.branches[0]));const c=changes(G.current(a),one.state);assert.deepEqual(c.turns,[one.state.turn-4,one.state.turn]);assert(Array.isArray(c.relations))
});
test('saves of v0.50, v0.67 and v0.90 open, keep everything and play on alike twice',async()=>{
 assert.deepEqual(Object.keys(OLD),['0.50','0.67','0.90']);
 for(const v of Object.keys(OLD)){const r=await oldSave(v,2);assert(r.same,v+' reads the same twice');assert.equal(r.books.length,v==='0.90'?4:2);for(const b of r.books){assert(b.same,v+' '+b.name);assert(b.to>b.from,v+' '+b.name+' plays')}}
});
test('a backup that was cut off is always refused',async t=>{
 const e=await newEngine(),a=playOn(e,begin(e,small.seed,small.options),3).archive,r=await damage(a,{tries:40});
 assert.equal(r.cutsRefused,10);assert.equal(r.refused+r.same+r.changed+r.broken.length,r.tries);
 // Known and written up in RETURN-WORLDS.md: a file with other damage can still be taken.
 t.diagnostic(r.changed+r.broken.length+' of '+r.tries+' damaged files were taken as good')
});
