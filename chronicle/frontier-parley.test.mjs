import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {watchStart} from './watch-model.js';
const source=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(source);
const opts={id:'random',size:'compact',region:'nile',pace:'marathon',victory:'sandbox',rivals:2,tacticalRules:2,frontierEncounters:1,frontierStories:1,frontierParley:1};
const edit=(s,fn)=>{const d=G.clone(s);fn(d);return G.freeze(d)};
function founded(options=opts){
 const l=G.newLanding(824201,options),map=G.campaignMap(l),v=G.transition(E,l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id});
 assert.equal(v.error,'');return {s:v.state,map};
}
function fixture(){
 const {s,map}=founded(),target=s.frontierSites.find(v=>v.type==='frontier-raider'),geo=G.geometryOf(s),tile=geo.adjacent(target.tile).find(k=>!['water','mountain'].includes(map[k].terrain)&&!map[k].site&&!G.frontierLiving(s).some(v=>v.tile===k));
 const ready=edit(s,d=>{d.arrivalQuestRewarded=true;d.frontierSites.find(v=>v.id===target.id).hp=30;d.units=[{id:800,type:'warrior',tile,mp:2,hp:45,home:d.cities[0].id,xp:3}];G.reveal(d,tile,2)});
 return {s:ready,map,target:ready.frontierSites.find(v=>v.id===target.id),u:ready.units[0]};
}
test('explicit exact stand-down trades half bounty for avoiding a real costly strike',()=>{
 const {s,map,target,u}=fixture(),quote=G.frontierParleyOffer(E,s,map,u,target.id);
 assert(quote,'actual damaged unit and camp must allow a choice');
 const t=G.combatTargets(s,u).find(v=>v.id===target.id),p=G.attackPreview(s,map,u,t,E);assert(p.targetHP>0&&p.counter>0);
 assert.equal(quote.gold,8);assert.equal(quote.cost,2);assert.equal(quote.avoided,p.counter);
 const hit=G.transition(E,s,map,{type:'attack',unit:u.id,target:t.id,rival:-1,kind:'hostile'});assert.equal(hit.error,'');assert.equal(hit.state.units[0].hp,p.remainingHP);assert.equal(hit.state.frontierSites.find(v=>v.id===t.id).hp,p.targetHP);
 const action={type:'frontier-parley',unit:u.id,target:t.id,quote:quote.quote},out=G.transition(E,s,map,action);
 assert.equal(out.error,'');assert.equal(out.state.gold,s.gold+8);assert.equal(out.state.units[0].hp,u.hp);assert.equal(out.state.units[0].mp,0);assert.equal(out.state.units[0].xp,u.xp);assert.deepEqual(out.state.units[0].bond,u.bond);
 const receipt=out.state.frontierSites.find(v=>v.id===t.id);assert.equal(receipt.hp,0);assert.deepEqual(receipt.cleared,{turn:s.turn,by:'player',unit:u.id,gold:8,food:0,method:'parley'});
 assert.equal(out.state.cities[0].food,s.cities[0].food);assert.deepEqual(out.state.deferredFrontier,s.deferredFrontier);assert(!out.battle);assert(G.travelPlan(E,out.state,map,u.tile,{knownOnly:true}).route(t.tile));
 assert.equal(G.transition(E,out.state,map,action).state,out.state);
 assert.deepEqual(G.transition(E,s,map,action).state,out.state);
 const persisted=G.freeze(JSON.parse(JSON.stringify(out.state)));assert(G.transition(E,persisted,map,action).error);assert.equal(persisted.gold,out.state.gold);
});
test('no hidden, healthy, lethal, resting, stale, distant, or markerless stand-down',()=>{
 const {s,map,target,u}=fixture(),q=G.frontierParleyOffer(E,s,map,u,target.id),tryState=(f)=>{
  const n=edit(s,f);assert.equal(G.frontierParleyOffer(E,n,map,n.units[0],target.id),null);const out=G.transition(E,n,map,{type:'frontier-parley',unit:u.id,target:target.id,quote:q.quote});assert(out.error);assert.equal(out.state,n);
 };
 tryState(d=>delete d.frontierParley);
 tryState(d=>{d.explored=d.explored.filter(k=>k!==target.tile)});
 tryState(d=>{d.frontierSites.find(q=>q.id===target.id).hp=31});
 tryState(d=>{d.frontierSites.find(q=>q.id===target.id).hp=1});
 tryState(d=>{d.units[0].held=true});
 tryState(d=>{d.units[0].mp=0});
 tryState(d=>{d.units[0].tile=d.cities[0].tile});
 const tampered=G.transition(E,s,map,{type:'frontier-parley',unit:u.id,target:target.id,quote:'wrong'});assert(tampered.error);assert.equal(tampered.state,s);
 const wolf=s.frontierSites.find(t=>t.type==='frontier-wolves');assert.equal(G.frontierParleyOffer(E,s,map,u,wolf.id),null);
});
test('fresh opt-in is explicit, world geography and original attack untouched, CPU view sees same rule',()=>{
 const {s,map}=founded(),{s:old,map:oldMap}=founded({...opts,frontierParley:0});
 assert.equal(s.frontierParley,1);assert(!('frontierParley' in old));assert.deepEqual(s.frontierSites,old.frontierSites);assert.deepEqual(map,oldMap);
 assert.equal(watchStart(E,824201,{scenario:opts}).state.frontierParley,1);assert.equal(G.rivalPerspective(s,0).frontierParley,1);
 const {s:ready,map:ground,target,u}=fixture(),legacy=edit(ready,d=>delete d.frontierParley),action={type:'attack',unit:u.id,target:target.id,rival:-1,kind:'hostile'},marked=G.transition(E,ready,ground,action),unmarked=G.transition(E,legacy,ground,action);
 assert.deepEqual(marked.battle,unmarked.battle);const cleaned=G.clone(marked.state);delete cleaned.frontierParley;assert.deepEqual(cleaned,G.clone(unmarked.state));
});
