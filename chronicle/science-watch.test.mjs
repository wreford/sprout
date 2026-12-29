import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';import * as G from './game-model.js';import {watchStart,watchStep,watchScienceOrders} from './watch-model.js';import {simulateBatch} from './simulation.js';import {experimentSettings} from './simulation-experiment.mjs';
const source=readFileSync(new URL('./game.sp',import.meta.url),'utf8'),E=await createEngine(source);
const scenario={id:'random',size:'compact',rivals:2,pace:'standard',culture:true,openingPace:1,tacticalRules:2,turnLimit:80};
test('science advice only selects legal affordable research and never overwrites existing commitments',()=>{
 const {state,map}=watchStart(E,825190,{scenario}),s=G.clone(state);
 s.techs=['masonry','irrigation'];s.science=100;s.cities[0].project='builder';const old=G.clone(s);
 const result=watchScienceOrders(E,s,map);assert(result.orders.some(o=>o.type==='research'&&o.tech==='writing'));
 assert.equal(result.state.cities[0].project,'builder');assert.deepEqual(s,old);
 s.research='currency';assert(!watchScienceOrders(E,s,map).orders.some(o=>o.type==='research'));
 s.research=null;s.science=0;assert(!watchScienceOrders(E,s,map).orders.some(o=>o.type==='research'));
 s.science=100;s.campaign.victory='heritage';assert.deepEqual(watchScienceOrders(E,s,map).orders,[]);
 s.campaign.victory='all';s.campaign.freeplay=true;assert.deepEqual(watchScienceOrders(E,s,map).orders,[]);
});
test('science route is isolated to opt-in adaptive Science Watch',()=>{
 const {state,map}=watchStart(E,824199,{scenario});for(const [focus,adaptive] of [['balanced',true],['science',false]]){
  const a=watchStep(E,state,map,focus,{encounters:true,adaptive}).state,b=watchStep(E,state,map,focus,{encounters:true,adaptive,scienceRoute:true}).state;assert.equal(E.hash(a),E.hash(b))
 }
 assert.throws(()=>experimentSettings({driver:'watch','science-route':true}),/requires/);
 assert.equal(experimentSettings({driver:'watch',adaptive:true,'science-route':true}).scienceRoute,true);
 assert.equal(experimentSettings({driver:'watch',adaptive:true}).scienceRoute,undefined);
});
// New campaigns now include Ladyland and Lucian (24 worlds). The two endings remain identical; current hashes are measured again. Historical reports below retain their exact original hashes.
test('actual lab Watch path matches recovered development seed, preserving previous adaptive final hash',async()=>{
 const opts={games:1,turns:80,seed:825190,mode:'cached',policy:'science',driver:'watch',campaign:true,culture:true,openingPace:1,tacticalRules:2,encounters:true,adaptive:true,size:'compact',rivals:2,pace:'standard',scenario:'random',campaignTurnLimit:80};
 await assert.rejects(simulateBatch(source,{...opts,adaptive:false,scienceRoute:true}),/requires adaptive Watch/);
 const old=await simulateBatch(source,opts),candidate=await simulateBatch(source,{...opts,scienceRoute:true});
 assert.equal(old.results[0].hash,'7988b249456375b5');assert.equal(old.results[0].ending.kind,'rival');
 assert.equal(candidate.results[0].hash,'70f9179070990ab4');assert.equal(candidate.results[0].ending.kind,'won');assert.equal(candidate.results[0].stopReason,'campaign-ended');assert.equal(candidate.scienceRoute,true);
});
test('paired Science evidence has exact prior hashes, disjoint seeds and 28 real endings',async()=>{
 const {createHash}=await import('node:crypto'),json=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
 const report=json('benchmark-science-watch-120.json'),old=json('benchmark-watch-adaptive-118.json');
 const hash=p=>createHash('sha256').update(readFileSync(new URL(p,import.meta.url))).digest('hex');
 assert.equal(report.ruleSha256,hash('releases/r120/game.sp'));assert.equal(report.watchModelSha256,hash('releases/r120/watch-model.js'));
 const seeds=new Set();let before=0,after=0,total=0,regressed=0,recovered=0;
 for(const [group,previous] of [['development','training'],['heldout','heldout']]){
  const {baselineRows:b,candidateRows:c,summary}=report[group];assert.equal(b.length,c.length);assert.equal(b.length,summary.matched);
  const prior=new Map(old[previous].adaptiveRows.filter(r=>r.policy==='science').map(r=>[r.seed,r.hash]));
  for(let i=0;i<b.length;i++){
   const x=b[i],y=c[i];assert.equal(x.seed,y.seed);assert(!seeds.has(x.seed));seeds.add(x.seed);
   assert.equal(x.hash,prior.get(x.seed));assert.equal(x.variant,false);assert.equal(y.variant,true);
   for(const r of [x,y]){assert.equal(r.completed,true);assert.equal(r.stopReason,'campaign-ended');assert(r.played>0&&r.played<=80);assert.equal(r.traces.length,r.played);total++}
   const a=x.ending.kind==='won',z=y.ending.kind==='won';before+=Number(a);after+=Number(z);regressed+=Number(a&&!z);recovered+=Number(!a&&z);
  }
 }
 assert.deepEqual([before,after,total,regressed,recovered],[8,13,28,0,5]);
 assert.match(readFileSync(new URL('simulation.html',import.meta.url),'utf8'),/benchmark-science-watch-120\.json/);
});
test('actual spectator worker default Science focus plays the recovered development ending',async()=>{
 const oldSelf=globalThis.self,oldFetch=globalThis.fetch;let frame;
 try{
  globalThis.self={postMessage:m=>{frame=m}};
  globalThis.fetch=async url=>{assert.match(String(url),/game\.sp/);return {ok:true,text:async()=>source}};
  await import('./watch-worker.js?science-route-entry=120');
  await self.onmessage({data:{type:'start',seed:825190,scenario,story:false}});
  assert.equal(frame.type,'frame');let turns=0;
  while(!frame.state.victory&&turns<80){
   await self.onmessage({data:{type:'step',focus:'science',encounters:true}});
   assert.equal(frame.type,'frame');turns++;
  }
  assert.equal(G.endingFacts(frame.state).kind,'won');assert.equal(E.hash(frame.state),'70f9179070990ab4');assert(turns<80);
 }finally{if(oldSelf===undefined)delete globalThis.self;else globalThis.self=oldSelf;globalThis.fetch=oldFetch}
});
