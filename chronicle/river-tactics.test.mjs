import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {attackSetups} from './attack-setup.js';
import {watchStart,watchStep} from './watch-model.js';
import {beginSaga,advanceSaga} from './saga-engine.js';
import {saveText,readSave} from './world-saves.js';
const source=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(source);
const opts={id:'random',size:'compact',region:'aegean',rivals:1,riverNetworks:1,riverTactics:1,tacticalRules:2,battlefieldRules:1,expandedArms:1};
const unit=(id,type,tile,mp=3,hp=100)=>({id,type,tile,mp,hp});
function field(seed=824207,options=opts){
 const a=G.newArchive(seed,true,options),l=G.current(a),map=G.campaignMap(l),out=G.transition(E,l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id});assert.equal(out.error,'');
 const s=G.clone(out.state),g=G.geometryOf(s);s.units=[];s.rivals[0].units=[];s.rivals[0].war=true;s.explored=map.map(t=>t.i);s.rivals[0].explored=[...s.explored];s.campaign={version:2,freeplay:true};s.improvements={};s.research='irrigation';s.arrivalQuestRewarded=true;
 const occupied=new Set([...s.cities,...s.rivals[0].cities].map(q=>q.tile));
 const dry=k=>!occupied.has(k)&&!['water','mountain'].includes(map[k].terrain)&&!map[k].site&&!map[k].resource;
 return {a,s,g,map,dry};
}
const quote=(s,map,u,id)=>G.attackPreview(s,map,u,G.combatTargets(s,u).find(t=>t.id===id),E);
function attack(s,map,u,id,kind='unit'){const out=G.transition(E,G.freeze(s),map,{type:'attack',unit:u.id,target:id,rival:0,kind});assert.equal(out.error,'');return out}
function approach(){
 const f=field(),{s,g,map,dry}=f;
 for(const t of map){const from=t.i;if(!G.riverChannel(t)||!dry(from))continue;
  for(const bank of g.adjacent(from).filter(k=>dry(k)&&!G.riverChannel(map[k])&&map[k].terrain===t.terrain)){
   for(const to of g.around(from,2).filter(k=>dry(k)&&k!==bank&&k!==from&&!G.riverChannel(map[k])&&g.distance(from,k)===2&&g.distance(bank,k)===2)){
    s.units=[unit(800,'peltast',from)];s.rivals[0].units=[unit(900,'archer',to,0)];const before=quote(s,map,s.units[0],900),offers=attackSetups(E,s,map,s.units[0],to),q=offers[0];
    if(q?.tile!==bank||before.counter-q.preview.counter!==8||before.damage!==q.preview.damage)continue;
    return {...f,from,bank,to,before,setup:q};
   }
  }
 }
 throw Error('No real same-terrain ford-to-bank approach');
}
test('actual shallow channel opens the defending unit to the same eight-point pure Sprout modifier; attack and legacy outcomes are exact',()=>{
 const {s,map,g,dry}=field(),target=map.find(t=>G.riverChannel(t)&&t.terrain==='grass'&&dry(t.i)&&g.adjacent(t.i).some(k=>dry(k)&&!G.riverChannel(map[k])&&map[k].terrain==='grass'));
 assert(target);const bank=g.adjacent(target.i).find(k=>dry(k)&&!G.riverChannel(map[k])&&map[k].terrain==='grass');
 s.units=[unit(800,'warrior',bank)];s.rivals[0].units=[unit(900,'warrior',target.i,0)];
 assert.equal(E.runPolicy('river-exposure',false),8);assert.equal(E.runPolicy('river-exposure',true),0);assert.equal(G.riverExposure(s,map,bank,0,E),0);
 const v=quote(s,map,s.units[0],900),old=G.clone(s);delete old.riverTactics;const base=quote(old,map,old.units[0],900);
 assert.equal(v.riverExposure,8);assert.equal(v.counterRiverExposure,0);assert.equal(v.damage,base.damage+8);assert(!Object.hasOwn(base,'riverExposure'));
 const hit=attack(s,map,s.units[0],900);assert.equal(hit.battle.damage,v.damage);assert.equal(hit.battle.counter,v.counter);assert.equal(hit.state.rivals[0].units[0].hp,v.targetHP);
 const bridge=G.clone(old);bridge.riverTactics=1;bridge.improvements[target.i]='trade';assert.equal(G.travelCostReader(E,bridge,map)(bank,target.i),1);assert.equal(quote(bridge,map,bridge.units[0],900).riverExposure,0);assert.equal(quote(bridge,map,bridge.units[0],900).damage,base.damage);
 const rail=G.clone(old);rail.riverTactics=1;rail.rivals[0].cities[0].buildings.push('railway');assert.equal(G.riverExposure(rail,map,target.i,1,E),0);assert.equal(G.riverExposure(rail,map,target.i,0,E),8);assert.equal(quote(rail,map,rail.units[0],900).damage,base.damage);
 const mirror=G.rivalPerspective(rail,0);assert.equal(mirror.riverTactics,1);assert.equal(G.travelCostReader(E,mirror,map)(bank,target.i),1);assert.equal(G.riverExposure(mirror,map,target.i,0,E),0);
});
test('leave the ford: actual movement to the real dry bank preserves eight HP on a legal return shot with equal damage',()=>{
 const {s,map,from,bank,to,before,setup}=approach();assert(G.riverChannel(map[from]));assert(!G.riverChannel(map[bank]));assert.equal(before.counterRiverExposure,8);assert.equal(setup.preview.counterRiverExposure,0);assert(setup.factors.includes('Leave the ford'));assert.equal(G.tileCover(s,map,s.units[0],E),G.terrainCover(map[from].terrain,s.units[0],E)-8);
 const direct=attack(G.clone(s),map,s.units[0],900);assert.equal(direct.state.units[0].hp,before.remainingHP);
 const moved=G.transition(E,G.freeze(s),map,{type:'move',unit:800,tile:bank,knownOnly:true});assert.equal(moved.error,'');assert.equal(moved.state.units[0].tile,bank);assert.equal(moved.state.units[0].mp,3-setup.cost);
 const hit=attack(moved.state,map,moved.state.units[0],900);assert.equal(hit.battle.damage,before.damage);assert.equal(hit.state.units[0].hp,direct.state.units[0].hp+8);assert.equal(hit.state.rivals[0].units[0].hp,direct.state.rivals[0].units[0].hp);
 const legacy=G.clone(s);delete legacy.riverTactics;assert.equal(quote(legacy,map,legacy.units[0],900).counter,setup.preview.counter);
 // Identical from the rival and Watch/governor view, not a player advantage.
 const rival=G.clone(G.rivalPerspective(s,0)),foe=rival.units[0];foe.mp=2;const q=quote(rival,map,foe,800);assert.equal(q.riverExposure,8);const done=attack(rival,map,foe,800);assert.equal(done.battle.damage,q.damage);
 const bridge=G.clone(s);bridge.improvements[from]='trade';assert.equal(quote(bridge,map,bridge.units[0],900).counterRiverExposure,0);assert.equal(quote(bridge,map,bridge.units[0],900).counter,setup.preview.counter);
 const kill=G.clone(s);kill.rivals[0].units[0].hp=1;assert.equal(quote(kill,map,kill.units[0],900).counterRiverExposure,0);assert.equal(quote(kill,map,kill.units[0],900).counter,0);
});
test('city return fire does not expose a city, but a wading attacker gets the same incoming modifier; saved and cross-world marker is explicit',()=>{
 const {a,s,map,from,to}=approach(),base=G.clone(s);s.rivals[0].units=[];s.rivals[0].cities[0].tile=to;const target=s.rivals[0].cities[0].id;
 const q=quote(s,map,s.units[0],target),old=G.clone(s);delete old.riverTactics;const v=quote(old,map,old.units[0],target);
 assert.equal(q.riverExposure,0);assert.equal(q.counterRiverExposure,8);assert.equal(q.counter,v.counter+8);
 const out=attack(s,map,s.units[0],target,'city');assert.equal(out.battle.counter,q.counter);
 assert.equal(G.current(readSave(saveText(G.commit(a,G.freeze(base))))).riverTactics,1);
 const w=watchStart(E,824207,{scenario:opts});assert.equal(w.state.riverTactics,1);assert.equal(watchStep(E,w.state,w.map,'military').state.riverTactics,1);
 const legacy=G.newArchive(48221,true,{id:'random'}),book=beginSaga(G,legacy,{parallel:true}).archive,failed=G.clone(G.current(book));failed.units=failed.units.filter(q=>q.type!=='traveler');failed.victory='Defeat · Atlas fell';failed.turn=6;const saved=G.commit(book,G.freeze(failed),true);
 const crossed=advanceSaga(G,E,saved,{evacuate:true,tacticalRules:2,riverNetworks:1,riverTactics:1});assert.equal(crossed.error,'');assert.equal(G.current(crossed.archive).riverTactics,1);assert(!G.current(saved).riverTactics);
});
