import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {frontierReach} from './frontier-pressure.js';
import {endTurn} from './turn-flow.js';
import {watchHeroOrder} from './watch-model.js';
import {unitOrder,DEFAULT_AUTO} from './automation.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const opts={id:'random',region:'nile',size:'compact',pace:'marathon',rivals:1,frontierEncounters:1,frontierStories:1,frontierPressure:1,frontierTactics:1,tacticalRules:2,expandedArms:1};
const unit=s=>s.units.find(q=>q.type==='traveler');
const step=(s,map,a)=>{const out=G.transition(E,s,map,a);assert.equal(out.error,'');return out};
function fixture(){
 for(const seed of [42,824199,824201,824239,824211,100,111,123]){
  const l=G.newLanding(seed,opts),map=G.campaignMap(l),s=G.clone(step(l,map,{type:'settle',unit:l.units.find(q=>q.type==='settler').id}).state);
  const g=G.geometryOf(s),raider=s.frontierSites.find(q=>q.type==='frontier-raider'),own=G.owners(s);if(!raider)continue;
  s.explored=map.map(q=>q.i);
  // Isolate an actual seeded raider; other sites remain in their original positions.
  const exposed=g.around(raider.tile,2).filter(k=>g.distance(k,raider.tile)===2&&own[k]!==0&&frontierReach(s,map,g,raider,k,G.knownTiles(s))===2&&!map[k].site&&!s.frontierSites.some(q=>q.tile===k||q.id!==raider.id&&g.distance(q.tile,k)===1));
  for(const k of exposed){
   const woods=g.adjacent(k).find(t=>g.distance(t,raider.tile)===2&&map[t].terrain==='forest'&&own[t]!==0&&!map[t].site&&!s.frontierSites.some(q=>q.tile===t||q.id!==raider.id&&g.distance(q.tile,t)===1));if(woods===undefined)continue;
   unit(s).tile=k;unit(s).mp=3;s.rivals[0].units=[];s.rivals[0].explored=[];
   return {s:G.freeze(s),map,g,raider,k,woods,seed};
  }
 }
 throw Error('No seeded open/woodland raider approach');
}
test('a seeded raider fires from two hexes only after a full explicit turn warning; retreat to real woodland works',()=>{
 const {s,map,g,raider,k,woods}=fixture(),h=unit(s),risk=G.frontierPressureRisk(E,s,map,h);
 assert.equal(g.distance(k,raider.tile),2);assert.equal(risk.id,raider.id);assert.equal(risk.damage,17);assert.equal(risk.volley,true);assert.equal(risk.armed,false);
 const out=step(s,map,{type:'turn'}),w=out.state,warn=out.frontierPressureEvents.find(e=>e.unitId===h.id);
 assert.equal(unit(w).hp,100);assert.equal(warn.kind,'warning');assert.equal(warn.volley,true);assert(G.frontierPressureRisk(E,w,map,unit(w)).armed);
 const hit=step(w,map,{type:'turn'});assert.equal(unit(hit.state).hp,83);assert.equal(hit.frontierPressureEvents.find(e=>e.unitId===h.id).kind,'strike');
 const moved=step(w,map,{type:'move',unit:h.id,tile:woods,knownOnly:true}).state;
 assert.equal(G.frontierPressureRisk(E,moved,map,unit(moved)),null);
 assert.equal(unit(step(moved,map,{type:'turn'}).state).hp,100);
 const retreat=G.frontierWithdrawal(E,w,map,unit(w));assert(retreat);assert.equal(G.frontierPressureRisk(E,w,map,unit(w),retreat.tile),null);
 const auto=unitOrder(E,w,map,unit(w),'military',null,{...DEFAULT_AUTO,attack:true});assert.deepEqual(auto,retreat);
 assert.deepEqual(watchHeroOrder(E,w,map,'balanced'),retreat);
 const old=G.clone(s);delete old.frontierTactics;assert.equal(G.frontierPressureRisk(E,G.freeze(old),map,unit(old)),null);
});
test('raider counterfire reaches a surviving ranged enemy across open land, not woods or an uncharted lane',()=>{
 const {s,map,g,raider,k,woods}=fixture(),p=G.clone(s);
 const h=unit(p);h.type='peltast';h.mp=2;
 const target=G.combatTargets(p,h).find(t=>t.id===raider.id);assert(target);
 const quote=G.attackPreview(p,map,h,target,E);assert(quote.targetHP>0);assert(quote.counter>0);assert.equal(quote.frontierVolley,true);
 const out=step(G.freeze(p),map,{type:'attack',unit:h.id,target:target.id,rival:-1,kind:'hostile'});
 assert.equal(out.state.units.find(u=>u.id===h.id).hp,quote.remainingHP);
 assert.equal(out.state.frontierSites.find(q=>q.id===target.id).hp,quote.targetHP);
 const old=G.clone(s);delete old.frontierTactics;const oldUnit=unit(old);oldUnit.type='peltast';
 assert.equal(G.attackPreview(old,map,oldUnit,target,E).counter,0);
 const shelter=G.clone(s);const shelteredUnit=unit(shelter);shelteredUnit.type='peltast';shelteredUnit.tile=woods;
 const safe=G.attackPreview(shelter,map,shelteredUnit,target,E);assert(safe.targetHP>0);assert.equal(safe.counter,0);assert.equal(safe.frontierVolley,false);
 const hidden=G.clone(s);const hiddenUnit=unit(hidden);hiddenUnit.type='peltast';hidden.explored=hidden.explored.filter(t=>!(g.distance(t,k)===1&&g.distance(t,raider.tile)===1));
 assert.equal(G.attackPreview(hidden,map,hiddenUnit,target,E).counter,0);
 assert.equal(G.frontierPressureRisk(E,hidden,map,hiddenUnit),null);
 for(const type of ['frontier-wolves','frontier-boar'])assert.equal(frontierReach(s,map,g,{...raider,type},k,G.knownTiles(s)),0);
});
test('new marker is carried to rival perspective and an actual rival unit receives the same warning and strike',()=>{
 const {s,map,raider,k}=fixture(),p=G.clone(s);
 const r=p.rivals[0];r.explored=[...p.explored];r.units=[{id:999,type:'scout',tile:k,mp:0,hp:100,held:true}];
 const view=G.rivalPerspective(p,0);assert.equal(view.frontierTactics,1);
 assert.equal(G.frontierPressureRisk(E,view,map,view.units[0]).damage,17);
 const first=step(G.freeze(p),map,{type:'turn'}).state;
 assert.equal(first.rivals[0].units.find(u=>u.id===999)?.hp,100);
 const second=step(first,map,{type:'turn'}).state;
 assert.equal(second.rivals[0].units.find(u=>u.id===999)?.hp,83);
});
