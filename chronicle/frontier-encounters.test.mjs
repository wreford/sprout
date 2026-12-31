import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {watchHeroOrder} from './watch-model.js';
import {unitOrder,DEFAULT_AUTO} from './automation.js';
import {attackSetups} from './attack-setup.js';
import {actionCue,battleCue} from './sound-policy.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const settings={id:'random',size:'compact',pace:'marathon',victory:'sandbox',rivals:2,tacticalRules:2,frontierEncounters:1};
function founded(seed=824201,opts=settings){const l=G.newLanding(seed,opts),map=G.campaignMap(l);const out=G.transition(E,l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id});assert.equal(out.error,'');return {s:out.state,map}}
const edit=(s,fn)=>{let o=G.clone(s);fn(o);return G.freeze(o)};
function adjacent(s,map,t){return G.geometryOf(s).adjacent(t).find(k=>!['water','mountain'].includes(map[k].terrain)&&!G.frontierLiving(s).some(q=>q.tile===k))}
test('actual founding creates finite separated known or discoverable territorial sites; old starts stay unchanged',()=>{
 for(const seed of [824201,23151,12345]){
  const {s,map}=founded(seed),g=G.geometryOf(s);
  assert.equal(s.rivals.length,2);assert(s.frontierSites.length>=2&&s.frontierSites.length<=4);assert.deepEqual(s.frontierSites,founded(seed).s.frontierSites);
  assert(G.frontierVisible(s).length>0);
  for(const q of s.frontierSites){assert.equal(q.hp,G.frontierType(q).maxHP);assert(!G.PROJECTS[q.type]);assert(!map[q.tile].resource&&!map[q.tile].site);assert(g.distance(q.tile,s.cities[0].tile)>=3);assert(s.frontierSites.every(v=>v.id===q.id||g.distance(v.tile,q.tile)>=2));}
 }
 const {s}=founded(824201,{...settings,frontierEncounters:0});assert(!('frontierSites' in s));assert(!('frontierEncounters' in s));
});
test('actual known target, combat quote, one-time reward, save and route release',()=>{
 const {s,map}=founded(),q=G.frontierVisible(s)[0],tile=adjacent(s,map,q.tile),hero=s.units.find(u=>u.type==='traveler');
 let state=edit(s,v=>{const u=v.units.find(u=>u.id===hero.id);u.tile=tile;v.arrivalQuestRewarded=true;G.reveal(v,tile,2)});
 assert.equal(G.travelPlan(E,state,map,tile,{knownOnly:true}).route(q.tile),null);
 assert.equal(G.settlementReason(state,map,q.tile),'Clear the hostile site first');
 let rounds=0;
 while(G.frontierLiving(state).some(v=>v.id===q.id)){
  const u=state.units.find(v=>v.id===hero.id),target=G.combatTargets(state,u).find(v=>v.id===q.id);
  assert.equal(target.rival,-1);const quote=G.attackPreview(state,map,u,target,E);
  const result=G.transition(E,state,map,{type:'attack',unit:u.id,rival:-1,target:q.id,kind:'hostile'});assert.equal(result.error,'');assert.equal(result.battle.damage,quote.damage);assert.equal(result.battle.counter,quote.counter);assert.equal(result.battle.presentation.frontierType,q.type);
  const cue=quote.targetHP===0&&quote.remainingHP>0?'battle-frontier-clear':quote.targetHP===0?'battle-decisive':q.type==='frontier-wolves'?'battle-wolves':q.type==='frontier-boar'?'battle-boar':quote.counter>0?'battle-clash':'battle-melee';assert.equal(battleCue(result.state,result),cue);assert.equal(actionCue('attack',map[tile].terrain,true,state,result.state,result),null);assert.equal(battleCue({...result.state,explored:result.state.explored.filter(k=>k!==q.tile)},result),null);
  assert.equal(result.state.frontierSites.find(v=>v.id===q.id).hp,quote.targetHP);
  assert.equal(result.state.units.find(v=>v.id===hero.id).hp,quote.remainingHP);
  state=edit(result.state,v=>{v.units.find(u=>u.id===hero.id).mp=3});assert(++rounds<5);
 }
 const d=G.frontierType(q),receipt=state.frontierSites.find(v=>v.id===q.id).cleared;
 assert.equal(state.gold,s.gold+d.gold);assert.equal(state.cities[0].food,s.cities[0].food+d.food);assert.equal(receipt.gold,d.gold);
 assert(G.travelPlan(E,state,map,tile,{knownOnly:true}).route(q.tile));
 const persisted=G.freeze(JSON.parse(JSON.stringify(state))),repeat=G.transition(E,persisted,map,{type:'attack',unit:hero.id,rival:-1,target:q.id,kind:'hostile'});
 assert(repeat.error);assert.equal(repeat.state.gold,state.gold);assert.equal(G.frontierLiving(persisted).some(v=>v.id===q.id),false);
 assert(state.units.find(u=>u.id===hero.id).xp>0);
});
test('hidden site is not offered or blocked in blind planning, known target is available to Watch and rival governor',()=>{
 const {s,map}=founded(),q=G.frontierVisible(s)[0],tile=adjacent(s,map,q.tile),hero=s.units.find(u=>u.type==='traveler');
 const known=edit(s,v=>{const u=v.units.find(u=>u.id===hero.id);u.tile=tile;u.mp=3;G.reveal(v,tile,2)});
 const hidden=edit(known,v=>{v.explored=v.explored.filter(k=>k!==q.tile)});
 const u=hidden.units.find(u=>u.id===hero.id);assert(!G.combatTargets(hidden,u).some(v=>v.id===q.id));assert(!attackSetups(E,hidden,map,u,q.tile).length);
 assert(G.travelPlan(E,hidden,map,tile,{to:q.tile}).route(q.tile));
 const h=known.units.find(v=>v.id===hero.id);assert.equal(watchHeroOrder(E,known,map,'balanced').kind,'hostile');
 const cpu=G.rivalPerspective(known,0),p=edit(cpu,v=>{v.units=[{id:9999,type:'warrior',tile,mp:2,hp:100}];G.reveal(v,tile,2)});
 const action=unitOrder(E,p,map,p.units[0],'military',null,{...DEFAULT_AUTO,attack:true});assert.equal(action.kind,'hostile');
 const outcome=G.transition(E,p,map,action);assert.equal(outcome.error,'');assert(outcome.state.frontierSites.find(v=>v.id===q.id).hp<q.hp);assert.equal(s.frontierSites.find(v=>v.id===q.id).hp,q.hp);
});
test('authoritative rival turn clears same shared camp once, not a phantom civilization',()=>{
 const {s,map}=founded(),q=G.frontierVisible(s)[0],tile=adjacent(s,map,q.tile),r=s.rivals[0];
 const before=edit(s,v=>{v.frontierSites.find(u=>u.id===q.id).hp=1;v.rivals[0].units=[{id:8999,type:'warrior',mp:2,hp:100,tile,home:r.cities[0].id}];G.reveal(v.rivals[0],tile,2,G.geometryOf(v));});
 const result=G.transition(E,before,map,{type:'turn'});assert.equal(result.error,'');
 const defeated=result.state.frontierSites.find(v=>v.id===q.id);assert.equal(defeated.hp,0);assert.equal(defeated.cleared.by,r.name);assert.equal(defeated.cleared.gold,G.frontierType(q).gold);assert(result.battles.some(b=>b.presentation?.defenderId===q.id&&b.presentation.defenderLost));assert.equal(result.state.rivals.length,2);
 assert(!G.frontierVisible(result.state).some(v=>v.id===q.id));assert.equal(before.frontierSites.find(v=>v.id===q.id).hp,1);
});

test('combined frontier, rivers and districts use the same real geography',()=>{
 const opts={...settings,pincerRules:1,urbanSites:1,riverNetworks:1,spacedGates:1,region:'nile'};
 const {s,map}=founded(824201,opts);assert(s.urbanSites===1&&s.riverNetworks===1&&s.pincerRules===1&&s.spacedGates===1);assert.equal(s.gateSites.length,6);assert(s.gateSites.every(k=>map[k].site&&!G.riverChannel(map[k])));
 assert.deepEqual(G.campaignMap(s),map,'founding must not redraw the same region');
 assert(s.frontierSites.length>=2);assert(s.frontierSites.every(q=>!G.riverChannel(map[q.tile])&&!map[q.tile].site&&!map[q.tile].resource));
 for(const q of [s,...s.rivals])for(const c of q.cities)for(const site of c.buildingSites||[])assert(!G.riverChannel(map[site.tile])&&!s.frontierSites.some(f=>f.tile===site.tile));
 const p=G.rivalPerspective(s,0);assert.equal(p.frontierEncounters,1);assert.equal(p.riverNetworks,1);assert.equal(p.urbanSites,1);assert.equal(p.pincerRules,1);assert.equal(p.spacedGates,1);assert.deepEqual(p.frontierSites,s.frontierSites);assert.deepEqual(G.campaignMap(p),map);
});


test('boar and wolves have distinct actual visible melee cues; ranged and decisive retain priority',()=>{
 const {s,map}=founded(),hero=s.units.find(u=>u.type==='traveler');
 for(const kind of ['frontier-wolves','frontier-boar']){
  const q=s.frontierSites.find(u=>u.type===kind);if(!q)continue;
  const tile=adjacent(s,map,q.tile),ready=edit(s,v=>{const u=v.units.find(x=>x.id===hero.id);u.tile=tile;u.mp=3;G.reveal(v,tile,2)});
  const result=G.transition(E,ready,map,{type:'attack',unit:hero.id,target:q.id,rival:-1,kind:'hostile'});assert.equal(result.error,'');assert.equal(result.battle.presentation.frontierType,kind);
  assert.equal(battleCue(result.state,result),kind==='frontier-wolves'?'battle-wolves':'battle-boar');
  assert(!JSON.stringify(result.state).includes('"presentation"'));
  assert.equal(battleCue(result.state,{battle:{...result.battle,presentation:{...result.battle.presentation,style:'ranged'}}}),result.battle.counter>0?'battle-ranged-counter':'battle-ranged');
  const clear={...result.battle,presentation:{...result.battle.presentation,defenderLost:true}};assert.equal(battleCue(result.state,{battle:clear}),'battle-frontier-clear');
  const loss={...result.battle,presentation:{...result.battle.presentation,attackerLost:true}};assert.equal(battleCue(result.state,{battles:[clear,loss]}),'battle-decisive');
 }
});
