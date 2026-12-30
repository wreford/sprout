import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {attackSetups} from './attack-setup.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const unit=(id,type,tile,mp=3,hp=100)=>({id,type,tile,mp,hp});
function field(size='compact'){
 const l=G.newLanding(824201,{id:'random',size,rivals:1,tacticalRules:2,pincerRules:1}),g=G.geometryOf(l),map=G.campaignMap(l).map(t=>({...t,terrain:'grass',site:false}));
 const r=G.transition(E,l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id});assert.equal(r.error,'');
 const s=G.clone(r.state),x=Math.floor(g.w/2),y=Math.floor(g.h/2),center=g.id(x,y),west=g.id(x-1,y),east=g.id(x+1,y);
 s.explored=map.map(t=>t.i);s.rivals[0].explored=map.map(t=>t.i);s.rivals[0].war=true;s.rivals[0].units=[unit(900,'warrior',center)];s.units=[unit(800,'warrior',west),unit(801,'warrior',east,0)];
 return {s,g,map,center,west,east};
}
const quote=(s,map)=>{const u=s.units[0],t=G.combatTargets(s,u).find(v=>v.id===900);assert(t);return G.attackPreview(s,map,u,t,E)};
test('both odd and even rows provide a real +8 flank, same actual attack and legacy otherwise',()=>{
 for(const size of ['compact','large']){
  const {s,map}=field(size);const p=quote(s,map),old=G.clone(s);delete old.pincerRules;
  const baseline=quote(old,map);assert.equal(p.pincer,8);assert.equal(p.damage,baseline.damage+8);assert.equal(p.support,baseline.support);
  assert.equal(G.attackPreview(s,map,s.units[0],G.combatTargets(s,s.units[0])[0]).damage,p.damage);
  const state=G.freeze(s),out=G.transition(E,state,map,{type:'attack',unit:800,rival:0,target:900,kind:'unit'});assert.equal(out.error,'');assert.equal(out.battle.damage,p.damage);assert.equal(out.battle.counter,p.counter);assert.equal(out.state.rivals[0].units[0].hp,p.targetHP);assert.equal(out.state.units[0].hp,p.remainingHP);assert.equal(out.state.units[0].mp,0);
 }
});
test('flank is not a generic bonus for ranged, stacked, dead or improperly positioned allies',()=>{
 const {s,map,g,center,west,east}=field();
 for(const change of [x=>x.units[1].type='archer',x=>x.units[1].type='traveler',x=>x.units[1].hp=0,x=>x.units[1].tile=west,x=>x.units[1].tile=g.adjacent(center).find(k=>k!==west&&k!==east),x=>x.units[0].type='archer']){
  const n=G.clone(s);change(n);assert.equal(quote(n,map).pincer,0);
 }
 const stacked=G.clone(s);stacked.units.push(unit(802,'warrior',east));assert.equal(quote(stacked,map).pincer,8);
});
test('counter-flanking is symmetric, but never consults an uncharted opposing unit',()=>{
 const {s,map,g,west,center}=field();s.units=s.units.slice(0,1);const behind=g.id(g.xy(west)[0]-1,g.xy(west)[1]);s.rivals[0].units.push(unit(901,'warrior',behind,0));
 const clear=quote(s,map);assert.equal(clear.counterPincer,8);
 const hidden=G.clone(s);hidden.explored=hidden.explored.filter(k=>k!==behind);const h=quote(hidden,map);assert.equal(h.counterPincer,0);assert.equal(clear.counter,h.counter+8);
 const r=G.rivalPerspective(s,0);assert.equal(r.pincerRules,1);
 const u=r.units.find(v=>v.id===900),t=G.combatTargets(r,u).find(v=>v.id===800);assert(t);assert.equal(G.attackPreview(r,map,u,t,E).pincer,8);
});
test('actual movement planner discovers flanking position and attack quote matches reducer',()=>{
 const {s,map,g,center,west,east}=field();const from=g.adjacent(west).find(k=>g.distance(k,center)===2&&!s.rivals[0].cities.some(c=>c.tile===k)&&!s.cities.some(c=>c.tile===k));s.units[0].tile=from;s.units[0].mp=3;
 const state=G.freeze(s),offers=attackSetups(E,state,map,state.units[0],center),pick=offers.find(o=>o.tile===west);
 assert(pick,'the movement advisor should surface the real flank');assert.equal(pick.preview.pincer,8);assert.match(pick.factors.join(' '),/Flanking/);
 const move=G.transition(E,state,map,{type:'move',unit:800,tile:west,knownOnly:true});assert.equal(move.error,'');
 assert.deepEqual(quote(move.state,map),pick.preview);
 const hit=G.transition(E,move.state,map,{type:'attack',unit:800,rival:0,target:900,kind:'unit'});assert.equal(hit.error,'');assert.equal(hit.battle.damage,pick.preview.damage);assert.equal(hit.battle.counter,pick.preview.counter);
});
