import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {endTurn} from './turn-flow.js';
import {DEFAULT_AUTO} from './automation.js';
import {atlasDecision,atlasExploring,atlasExpeditionOrder} from './atlas-journey.js';
import {foundingChoiceText} from './opening.js';
import {pendingOrders} from './turn-review.js';
import {readSave,saveText} from './world-saves.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const hero=s=>s.units.find(u=>u.type==='traveler');
const go=(s,map,a)=>{const r=G.transition(E,s,map,a);assert.equal(r.error,'');return r.state};
const setup=(seed=824201,config={})=>{
 const landing=G.newLanding(seed,{id:'random',openingPace:1,openingAdventure:1,pace:'marathon',victory:'sandbox',...config}),map=G.campaignMap(landing);
 const s=go(landing,map,{type:'settle',unit:landing.units.find(u=>u.type==='settler').id});
 return {landing,s,map};
};
const council=(s,map,i)=>go(s,map,{type:'opening-find',key:'council',choice:i});
const automatic={settings:DEFAULT_AUTO,overrides:{},skip:[]};
test('the founding choice is a real, immediate strategic decision, with no duplicate builder or idle guard',()=>{
 const {landing,s,map}=setup();
 assert(!atlasExploring(hero(landing)));assert(atlasExploring(hero(s)));assert.equal(hero(s).tile,hero(landing).tile);
 assert(!pendingOrders(s).units.some(u=>u.id===hero(s).id));
 const gift=G.pendingFinds(s).find(q=>q.key==='council');assert(gift);
 const artisans=council(s,map,0);assert.equal(artisans.units.filter(u=>u.type==='builder').length,1);assert.equal(artisans.cities[0].project,'warrior');assert.equal(artisans.cities[0].production,s.cities[0].production+8);
 assert.match(foundingChoiceText(s,gift,G.OPENING_FINDS.council.choices[0]),/capital trains infantry/);
 const guard=council(s,map,1),u=guard.units.find(u=>u.type==='warrior');assert(u);assert(G.standingFortified(u));assert.equal(u.mp,0);assert.equal(guard.cities[0].project,'builder');
 assert(!pendingOrders(guard).units.some(q=>q.id===u.id));assert(!G.standingFortified(go(guard,map,{type:'wake',unit:u.id}).units.find(q=>q.id===u.id)));
 const scholars=council(s,map,2);assert.equal(scholars.science,s.science+14);assert.equal(scholars.gold,s.gold+16);assert.equal(scholars.cities[0].project,'builder');
 assert(G.transition(E,scholars,map,{type:'opening-find',key:'council',choice:0}).error);
 const older=G.clone(s);older.turn=3;older.cities[0].production=5;
 const late=council(G.freeze(older),map,0);assert.equal(late.cities[0].project,'builder');assert.equal(late.cities[0].production,13);
});
test('older saves are unchanged and the new campaign can pause exploration before the first turn',()=>{
 const legacy=setup(824201,{openingAdventure:0}),modern=setup();assert(!hero(legacy.s).journey);assert.equal(council(legacy.s,legacy.map,0).cities[0].project,'builder');assert(!G.standingFortified(council(legacy.s,legacy.map,1).units.find(u=>u.type==='warrior')));
 const stopped=go(modern.s,modern.map,{type:'journey-stop',unit:hero(modern.s).id});
 const ret=G.current(readSave(saveText(G.commit(G.newArchive(stopped.seed,true),stopped))));
 assert.equal(ret.openingAdventure,1);assert(!atlasExploring(hero(ret)));assert(!atlasExpeditionOrder(E,ret,modern.map,hero(ret)));
 const end=endTurn(E,ret,modern.map,automatic);assert.equal(end.error,'');assert.equal(hero(end.state).tile,hero(ret).tile);
});
test('four real new-game openings across map sizes reach a first expedition with no manual travel, preserve choices, and unlock a real technology',()=>{
 const receipts=[];
 for(const [seed,size,pace] of [[824201,'compact','marathon'],[824202,'compact','marathon'],[824203,'large','marathon'],[824204,'compact','standard']]){
  let {s,map}=setup(seed,{size,pace});const id=hero(s).id,initialCharge=G.travelerStatus(s).charge;
  s=council(s,map,2);
  const tech=G.TECHS.find(t=>G.availableTech(s,t));assert(tech);
  s=go(s,map,{type:'research',tech:tech.id});let first=0,discovery=0,technology=0;
  for(let i=0;i<25;i++){
   const g=atlasDecision(E,s,map);
   if(g&&!first){assert.equal((s.expeditions||[]).length,0);assert.equal(G.travelerStatus(s).charge,initialCharge);first=s.turn;
    const choices=G.expeditionOptions(s,map).find(q=>q.tile===g.tile);
    const j=choices.world.choices.findIndex((_,j)=>{const p=G.expeditionChoice(E,s,choices.world,j,g.tile);return p.affordable&&G.health(hero(s))>p.hp});assert(j>=0);
    s=go(s,map,{type:'expedition',tile:g.tile,choice:j});assert(atlasExploring(hero(s)));assert.equal((s.expeditions||[]).length,1);
   }
   if(!discovery&&s.sites.length)discovery=s.turn;
   if(!technology&&s.techs.includes(tech.id))technology=s.turn;
   if(first&&discovery&&technology)break;
   const result=endTurn(E,s,map,automatic);assert.equal(result.error,'');s=result.state;assert(hero(s));assert.equal(hero(s).id,id);
  }
  receipts.push({seed,size,pace,first,discovery,technology});
  assert(first>0&&first<=7,'first gate should not drag: '+JSON.stringify(receipts));
  assert(discovery>0&&discovery<=7,'early physical discovery: '+JSON.stringify(receipts));assert(technology>0&&technology<=20,'early technology: '+JSON.stringify(receipts));
 }
 console.log('Opening playthroughs:',JSON.stringify(receipts));
});
