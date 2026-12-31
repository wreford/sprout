import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';import * as G from './game-model.js';
import {battleCue,actionCue,turnCue,watchFrameCue} from './sound-policy.js';
import {renderTacticalCue} from './tactical-sfx.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
function lossFixture(){
 const landing=G.newLanding(824201,{id:'random',region:'aegean',size:'compact',rivals:1,tacticalRules:2,battlefieldRules:1}),map=G.campaignMap(landing),land=G.transition(E,landing,map,{type:'settle',unit:landing.units.find(u=>u.type==='settler').id});assert.equal(land.error,'');
 const s=G.clone(land.state),g=G.geometryOf(s),dry=k=>!['water','mountain'].includes(map[k].terrain),from=g.adjacent(s.cities[0].tile).find(dry),to=g.adjacent(from).find(k=>dry(k)&&k!==s.cities[0].tile);
 s.explored=map.map(t=>t.i);s.rivals[0].war=true;s.rivals[0].warSince=s.turn;
 s.units.push({id:800,type:'warrior',tile:from,hp:1,mp:2,home:s.cities[0].id});s.rivals[0].units=[{id:900,type:'warrior',tile:to,hp:100,mp:2}];
 const old=G.freeze(s),a={type:'attack',unit:800,rival:0,kind:'unit',target:900},out=G.transition(E,old,map,a);
 assert.equal(out.error,'');assert(out.battle.presentation.attackerLost);assert(!out.state.units.some(u=>u.id===800));return {old,out,map}
}
test('actual own combat loss sounds distinct from enemy loss or an ordinary research completion',()=>{
 const {old,out}=lossFixture(),{state,battle}=out;
 assert.equal(battleCue(state,out,old),'battle-unit-lost');assert.equal(actionCue('attack','grass',false,old,state,out),'battle-unit-lost');
 const studied={...state,techs:[...state.techs,'writing']};
 assert.equal(turnCue(old,studied,{battles:[battle]}),'battle-unit-lost');
 assert.equal(watchFrameCue(old,studied,{battles:[battle]}),'battle-unit-lost');
 assert.equal(turnCue(old,{...studied,victory:'Defeat · Capital lost'},{battles:[battle]}),'defeat');
 assert.equal(battleCue({...state,explored:state.explored.filter(k=>k!==battle.to)},out,old),null);
 assert.equal(battleCue(state,out),'battle-decisive');
 assert.equal(battleCue(old,out,old),'battle-decisive','uncommitted receipt does not announce loss');
 assert.equal(battleCue(state,{battle:{...battle,attackerFaction:'Other'}},old),'battle-decisive');
 // The same actual vanished player ID can be a defender in an incoming receipt.
 const incoming={...battle,from:battle.to,to:battle.from,attackerFaction:battle.defenderFaction,defenderFaction:battle.attackerFaction,presentation:{...battle.presentation,attackerId:900,defenderId:800,attackerLost:false,defenderLost:true}};
 assert.equal(battleCue(state,{battles:[incoming]},old),'battle-unit-lost');
 assert.equal(battleCue(state,{battles:[incoming,{...battle,presentation:{...battle.presentation,attackerLost:false,defenderLost:true}}]},old),'battle-unit-lost');
});
test('three original casualty PCM variants are distinct and finite, not repeated victory cues',()=>{
 let variants=new Set();
 for(let i=0;i<3;i++){
  const {samples,rate}=renderTacticalCue('battle-unit-lost',i),other=renderTacticalCue('battle-decisive',i);
  assert.equal(samples.length,Math.round(.67*rate));assert(samples.every(Number.isFinite));assert(Math.max(...samples.map(Math.abs))>.10&&Math.max(...samples.map(Math.abs))<.72);
  const rms=Math.sqrt(samples.reduce((s,x)=>s+x*x,0)/samples.length);assert(rms>.012&&rms<.20);assert(Math.abs(samples.at(-1))<.005);
  assert.notDeepEqual(samples,other.samples);variants.add(Buffer.from(samples.buffer).toString('base64'));
 }assert.equal(variants.size,3);
})
