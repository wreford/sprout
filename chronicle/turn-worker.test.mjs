import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';import * as G from './game-model.js';import {DEFAULT_AUTO} from './automation.js';import {endTurn} from './turn-flow.js';import {turnRunner} from './turn-runner.js';
const source=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(source);
// The worker file itself, with the browser's copying between page and worker.
const waiting=new Map();globalThis.self={postMessage(m){const data=structuredClone(m);waiting.get(data.id)?.(data)}};await import('./turn-worker.js');
const ask=(id,job)=>new Promise(done=>{waiting.set(id,done);self.onmessage({data:structuredClone({...job,id})})});
const auto=state=>({settings:{...DEFAULT_AUTO,research:true,production:true,cityGovernors:{}},overrides:{},skip:[]});
function start(size,seed){let s=G.newLanding(seed,{id:'random',size,pace:'marathon'});const map=G.campaignMap(s);s=G.transition(E,s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id}).state;return {s,map}}
test('turns played in the worker are exactly the page’s own, on every size and with other rules between them',async()=>{
 let id=0;for(const [size,seed,turns] of [['huge',824201,3],['grand',824201,4],['large',23151,5],['compact',19681,6]]){
  let {s,map}=start(size,seed),fresh=true;
  for(let i=0;i<turns;i++){
   const mine=endTurn(E,s,map,auto(s),{fresh}),{out}=await ask(++id,{source,state:s,auto:auto(s),fresh});
   assert.equal(mine.error,'');assert.deepEqual(out.state,JSON.parse(JSON.stringify(mine.state)));assert.deepEqual(out.closing||s,mine.closing);assert.deepEqual([out.steps,out.motions,out.battles,out.rivalMotions,out.ended],[mine.steps,mine.motions,mine.battles,mine.rivalMotions,mine.ended]);
   assert.equal(E.intern(out.state),E.intern(mine.state),'the page keeps the very same snapshot either way');s=mine.state;fresh=false;
  }
 }
 const {s,map}=start('large',824201),other=source+'\n-- note\n',F=await createEngine(other),{out}=await ask(++id,{source:other,state:s,auto:null,fresh:true});
 assert.deepEqual(out.state,JSON.parse(JSON.stringify(endTurn(F,s,map,null).state)));
});
test('a turn the rules refuse, or a broken message, comes back as an answer and not as silence',async()=>{
 const {s}=start('compact',824201),ended={...s,victory:'Civic victory'};
 const a=await ask(901,{source,state:ended,auto:null,fresh:true});assert(a.out.error);
 const b=await ask(902,{source,state:{seed:1},auto:null,fresh:true});assert(b.fault);
 const c=await ask(903,{source,state:s,auto:null,fresh:true});assert.equal(c.out.state.turn,s.turn+1);
});
test('the page falls back to its own turn when a worker is missing, fails or never answers',async()=>{
 assert.equal(await turnRunner(()=>{throw Error('no workers here')}).run({}),null);
 let w;const make=(reply)=>()=>w={postMessage(m){reply?.(this,m)},terminate(){this.gone=true}};
 const bad=turnRunner(make(q=>q.onerror({preventDefault(){}})));assert.equal(await bad.run({}),null);assert(bad.broken);assert(w.gone);assert.equal(await bad.run({}),null);
 const mute=turnRunner(make(),20);assert.equal(await mute.run({}),null);assert(mute.broken);
 const fault=turnRunner(make((q,m)=>q.onmessage({data:{id:m.id,fault:'x'}})));assert.equal(await fault.run({}),null);assert(!fault.broken);
 const good=turnRunner(make((q,m)=>{q.onmessage({data:{id:m.id-1,out:'late'}});q.onmessage({data:{id:m.id,out:'mine'}})}));assert.equal(await good.run({}),'mine');
});
test('a dropped turn is cancelled at once, and its late answer never reaches the next one',async()=>{
 const made=[],r=turnRunner(()=>{const w={sent:[],postMessage(m){this.sent.push(m)},terminate(){this.gone=true}};made.push(w);return w});
 r.warm('rules');const first=r.run({state:1});assert(r.busy);r.cancel();assert.equal(await first,null);assert(made[0].gone);assert(!r.broken);
 const second=r.run({state:2});assert.equal(made.length,2);made[0].onmessage({data:{id:made[1].sent.at(-1).id,out:'stale'}});assert(r.busy);made[0].onerror({});assert(!r.broken);
 made[1].onmessage({data:{id:made[1].sent.at(-1).id,out:'fresh'}});assert.equal(await second,'fresh');
});
test('culture enabled uses identical worker and main rules on a saved pre-civics source',async()=>{
 const {s,map}=start('compact',824201),legacy=source.split('-- A separate culture economy')[0],F=await createEngine(source)
 F.replaceSource(legacy)
 const now=G.transition(F,s,map,{type:'culture-start'}).state
 const expected=endTurn(F,now,map,null,{fresh:true})
 const {out,fault}=await ask(1111,{source:legacy,baseSource:source,state:now,auto:null,fresh:true})
 assert(!fault);assert.deepEqual(out.state,JSON.parse(JSON.stringify(expected.state)))
 assert(out.state.culture.points>0);assert(out.state.rivals.every(r=>r.defeated||r.culture))
});
test('the real worker returns the same first warning and subsequent strike receipts as the page',async()=>{
 const options={id:'random',region:'nile',size:'compact',pace:'marathon',rivals:1,frontierEncounters:1,frontierStories:1,frontierPressure:1,foundingCouncil:1};
 const l=G.newLanding(824199,options),map=G.campaignMap(l),f=G.transition(E,l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id}).state,u=f.units.find(v=>v.type==='traveler');
 const [tile]=[...G.travelPlan(E,f,map,u.tile,{knownOnly:true,maxCost:u.mp}).dist].find(([k])=>G.frontierPressureRisk(E,f,map,u,k)?.name==='Wolf pack');
 let state=G.transition(E,f,map,{type:'move',unit:u.id,tile,knownOnly:true}).state;
 for(const [id,kind] of [[1401,'warning'],[1402,'strike']]){
  const expected=endTurn(E,state,map,null),{out,fault}=await ask(id,{source,state,auto:null,fresh:true});assert(!fault);assert.equal(out.error,'');
  assert.deepEqual(out.frontierPressureEvents,expected.frontierPressureEvents);assert.equal(out.frontierPressureEvents[0].kind,kind);
  assert.equal(out.state.frontierPressureEvents,undefined);state=out.state;
 }
});
