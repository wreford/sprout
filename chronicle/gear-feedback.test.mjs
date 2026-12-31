import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import * as G from './game-model.js';import * as P from './atlas-pack.js';import {createEngine} from './engine.js';
import {rareGearCue,actionCue,turnCue,watchFrameCue} from './sound-policy.js';
import {saveText,readSave} from './world-saves.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const step=(s,map,a)=>{const out=G.transition(E,s,map,a);assert.equal(out.error,'',JSON.stringify(a));return out};
function fixture(){
 const l=G.newLanding(824201,{id:'random',size:'compact',region:'nile',equipmentMode:1,victory:'sandbox',rivals:2}),map=G.campaignMap(l),s=G.clone(step(l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id}).state);
 for(const tile of map.filter(t=>t.site)){
  const q={key:'ruin:'+tile.i,kind:'workshop',turn:s.turn,tile:tile.i},item=P.fieldLoot(s,q);if(!['Rare','Legendary'].includes(P.gearStats(item).rarity))continue;
  s.fieldFinds=[q];s.sites=[tile.i];return {s:G.freeze(s),map,q,item};
 }throw Error('rare discovery fixture unavailable')
}
test('paid seeded rare field discovery plays exactly once; re-equip, store and reload are not another rare award',()=>{
 const {s,map,q,item}=fixture(),claim={type:'opening-find',key:q.key,choice:0,loot:'keep'},found=step(s,map,claim),stored=found.state;
 assert(P.stashItems(stored).some(x=>x.id===item.id));
 assert.equal(rareGearCue(s,stored),'rare-loot');assert.equal(actionCue(claim.type,'grass',false,s,stored,found),'rare-loot');
 assert.equal(turnCue(s,stored,found),'rare-loot');assert.equal(watchFrameCue(s,stored,found),'rare-loot');
 assert.equal(actionCue(claim.type,'grass',true,s,stored,found),null);
 const equip={type:'gear-equip',key:item.id},put=step(stored,map,equip),equipped=put.state;
 assert(P.packItems(equipped).some(x=>x.id===item.id));assert.equal(rareGearCue(stored,equipped),null);
 assert.equal(actionCue(equip.type,'grass',false,stored,equipped,put),'gear-equip');assert.equal(actionCue(equip.type,'grass',true,stored,equipped,put),null);
 const leave={type:'gear-discard',key:item.id},returnToShelf=step(equipped,map,leave),again=returnToShelf.state;
 assert(P.stashItems(again).some(x=>x.id===item.id));assert.equal(actionCue(leave.type,'grass',false,equipped,again,returnToShelf),'gear-store');
 for(const type of ['gear-equip','gear-keep','gear-discard','gear-take','gear-replace'])assert.equal(actionCue(type,'grass',false,again,again),null);
 const restored=G.current(readSave(saveText({version:1,active:0,branches:[{name:'Origin',history:[again]}]})));
 assert.equal(rareGearCue(restored,restored),null);assert.equal(watchFrameCue(restored,restored),null);
 assert(G.transition(E,restored,map,claim).error);
});
test('rare award does not replace priority gate, battle, research or victory; sale-only claim is not loot',()=>{
 const {s,map,q,item}=fixture(),found=step(s,map,{type:'opening-find',key:q.key,choice:0,loot:'keep'}).state;
 const sold=G.clone(found);sold.backpack.stash=sold.backpack.stash.filter(x=>x.id!==item.id);assert.equal(rareGearCue(s,sold),null);
 assert.equal(turnCue(s,{...found,victory:'Celestial victory'}),'victory');assert.equal(actionCue('opening-find','grass',false,s,{...found,victory:'Celestial victory'}),'victory');
 assert.equal(turnCue(s,found,{battles:[{}]}),'attack');assert.equal(turnCue(s,{...found,techs:[...s.techs,'writing']}),'research');assert.equal(actionCue('opening-find','grass',false,s,{...found,techs:[...s.techs,'writing']}),'research');
 const gate={...found,attunedGates:[...(s.attunedGates||[]),999]};assert.equal(actionCue('opening-find','grass',false,s,gate),'gate-awaken');
});
