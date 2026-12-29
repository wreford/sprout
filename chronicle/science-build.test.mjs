import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';import * as G from './game-model.js';import {watchStart,watchStyle} from './watch-model.js';
const read=f=>readFileSync(new URL(f,import.meta.url)),E=await createEngine(read('game.sp').toString());
const start=(seed=825190)=>watchStart(E,seed,{scenario:{id:'random',size:'compact',rivals:2,pace:'standard',turnLimit:80,culture:true,openingPace:1,tacticalRules:2}});
test('a store that already pays for the next discovery frees the science route to build',()=>{
 const {state,map}=start(),s=G.clone(state),cost=Math.min(...G.TECHS.filter(t=>G.availableTech(s,t)).map(t=>G.researchQuote(E,s,t).cost));
 s.science=cost;assert.equal(watchStyle(E,s,map,'science'),'balanced');
 s.science=0;assert.equal(watchStyle(E,s,map,'science'),'science');
 s.research=G.TECHS.find(t=>G.availableTech(s,t)).id;assert.equal(watchStyle(E,s,map,'science'),'science');
 s.techs=G.TECHS.map(t=>t.id);s.research=null;assert.equal(watchStyle(E,s,map,'science'),'balanced');
 for(const focus of ['balanced','growth','industry','expansion','commerce','wonders','military'])assert.equal(watchStyle(E,{...s,science:9999},map,focus),focus);
});
test('at most one discovery finishes each turn, which is why a bigger store cannot help',()=>{
 const {state,map}=start(),s=G.clone(state);s.science=9999;s.research='irrigation';s.researchQueue=['masonry','pottery'];
 assert.equal(G.transition(E,s,map,{type:'turn'}).state.techs.length,s.techs.length+1);
});
test('the recorded pairs share their seeds, stay clear of the tuning seeds, and count as stated',()=>{
 const q=JSON.parse(read('benchmark-science-build.json')),won=rows=>rows.filter(r=>!r.by).length;
 const tuned=new Set([[824199,8],[19681,6],[500009,42]].flatMap(([seed,n])=>Array.from({length:n},(_,i)=>seed+991*i)));
 for(const [set,n] of [[q.compact,80],[q.large,36]]){
  assert.equal(set.before.length,n);assert.deepEqual(set.before.map(r=>r.seed),set.after.map(r=>r.seed));assert.equal(new Set(set.after.map(r=>r.seed)).size,n);
  assert.deepEqual([won(set.before),won(set.after)],set.wins);for(const r of [...set.before,...set.after])assert(r.hash&&r.victory&&!tuned.has(r.seed))
 }
});
