import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';
import {playJourney,newExpedition,legalOrders,missing,portSites,PLAYERS,G} from './campaign-journeys.mjs';
import {createEngine} from './engine.js';import {sagaProgress} from './saga-engine.js';
const results=JSON.parse(readFileSync(new URL('campaign-journeys-results.json',import.meta.url),'utf8'));
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8'),rules=read('game.sp'),same=Object.entries({rulesSHA256:'game.sp',modelSHA256:'game-model.js',sagaSHA256:'saga-engine.js',watchSHA256:'watch-model.js'}).every(([k,f])=>createHash('sha256').update(read(f)).digest('hex')===results[k]);
test('a whole six-world journey is played by the real rules and every goal is met on a turn of its own',async()=>{
 const run=await playJourney({seed:824201,length:'micro',player:'goals',passage:'steady'});
 assert.equal(run.chapters.length,6);assert(run.earned);
 for(const q of run.chapters){assert.equal(q.result,'finished');assert(q.goals.every(g=>g.value>=g.target&&g.turn<=q.turns));assert.equal(Math.max(...q.goals.map(g=>g.turn)),q.turns)}
 const kept=results.journeys.find(r=>r.seed===824201&&r.length==='micro'&&r.player==='goals'&&r.passage==='steady');
 // Only unchanged rules promise the same world to the last bit.
 if(same)assert.equal(run.turns,kept.turns);
});
test('a world left unfinished is reported with its missing goal and never counted as finished',async()=>{
 const run=await playJourney({seed:824201,length:'micro',player:'watch',passage:'steady',cap:6});
 assert(!run.earned);const stalled=run.chapters.filter(q=>q.result==='stalled');assert(stalled.length);
 for(const q of stalled){assert.equal(q.turns,6);assert(q.missing.length&&q.missing.every(m=>m.have<m.need));assert.deepEqual(q.missing.map(m=>m.goal),q.goals.filter(g=>g.turn===null||g.value<g.target).map(g=>g.key))}
 assert.equal(run.finished+run.stalled+run.lost,run.chapters.length);
});
test('the orders it lists are ones the game accepts, and a second port is only offered where a sea lane can reach',async()=>{
 const E=await createEngine(rules),a=newExpedition(7,'micro');let s=G.current(a);const map=G.campaignMap(s);
 s=G.transition(E,s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id}).state;
 const orders=legalOrders(E,s,map,['cities','discoveries','worlds']);assert(orders.length);for(const o of orders)assert.equal(G.transition(E,s,map,o).error||'','');
 const goal=sagaProgress(G,a,map).goals.find(q=>q.key==='cities'),why=missing(E,s,map,goal);assert.equal(why.goal,'cities');assert.equal(why.need,goal.target);
 for(const [tile,length] of portSites(s,map)){assert(length<=10);assert(G.geometryOf(s).adjacent(tile).some(k=>map[k].terrain==='water'))}
});
test('the recorded journeys add up, and no stalled or lost world hides among the finished ones',()=>{
 assert(results.journeys.length>=60);const names=new Set();
 for(const r of results.journeys){const key=[r.seed,r.length,r.player,r.passage].join();assert(!names.has(key));names.add(key);assert(Object.hasOwn(PLAYERS,r.player));
  assert.equal(r.turns,r.chapters.reduce((n,q)=>n+q.turns,0));assert.equal(r.earned,r.reachedEnd&&r.chapters.every(q=>q.result==='finished'));
  for(const q of r.chapters)if(q.result==='finished')assert(q.goals.every(g=>g.value>=g.target));else assert(q.how||q.missing.length)}
});
