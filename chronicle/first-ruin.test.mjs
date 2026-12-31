import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {parallelForChapter} from './parallel-histories.js';
import {nearbyRuinAction} from './atlas-journey.js';
import {discoverFind} from './opening.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const settings={id:'random',pace:'marathon',pantheonStrength:1,cityStateDensity:'normal',cityStateStrength:1,culture:true,openingPace:1,openingAdventure:1,expandedArms:1,expandedWorks:1,peacefulRefit:1,patternGear:1,worldsmith:1,worldLaws:1,legendaryRoutes:1,otherTraveller:1,rosterVersion:5,fieldCare:1,companionTravel:1,pavedRoads:1,mountainPass:1,fieldworks:1,sanctuaryStar:1,moreWorlds:G.MORE_WORLDS,guardianAid:1,rareGear:1,tacticalRules:2,pincerRules:1,regionalNames:1,openingArtisans:2,foundingCouncil:1,unityRules:1,deliberateEconomy:1,urbanSites:1,equipmentMode:1,wearableBuilds:1,riverNetworks:1,riverStories:1,spacedGates:1,relicRecharge:1,classicErrands:1,frontierEncounters:1,frontierStories:1,frontierParley:1};
function act(s,map,a){const r=G.transition(E,s,map,a);assert.equal(r.error,'');return r.state}
function visit(seed,marked){
 let s=G.newLanding(seed,{...settings,parallel:parallelForChapter(seed,'stranded',4),...(marked?{firstRuin:1}:{})}),map=G.campaignMap(s);
 s=act(s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id});
 const home=s.cities[0].tile,geo=G.geometryOf(s),goal=G.knownGates(s,map).map(g=>g.tile).sort((a,b)=>geo.distance(home,a)-geo.distance(home,b))[0];
 while(!s.sites.includes(goal)&&s.turn<=3){
  const u=s.units.find(v=>v.type==='traveler'),p=G.travelPlan(E,s,map,u.tile,{to:goal,knownOnly:true}),path=p.route(goal)||[],step=path.filter(k=>k!==u.tile&&p.dist.get(k)<=u.mp).at(-1);
  s=step===undefined?act(s,map,{type:'turn'}):act(s,map,{type:'move',unit:u.id,tile:step,knownOnly:true});
 }
 assert(s.sites.includes(goal));return {s,map,goal};
}
test('two actual normal seeded worlds reach the same first gate in turns 1–2, early marked choices only',()=>{
 for(const [seed,turn,kind] of [[824201,2,'workshop'],[824239,1,'archive']]){
  const base=visit(seed,false),newer=visit(seed,true),key='ruin:'+newer.goal;
  assert.deepEqual(base.map,newer.map);assert.equal(base.goal,newer.goal);assert.equal(base.s.turn,turn);assert.equal(newer.s.turn,turn);
  assert.equal(base.s.gold,newer.s.gold);assert.equal(base.s.science,newer.s.science);assert.deepEqual(base.s.units,newer.s.units);assert.deepEqual(base.s.explored,newer.s.explored);
  assert.equal(base.s.deferredRuins.find(q=>q.key===key).kind,kind);assert(!G.pendingFinds(base.s).some(q=>q.key===key));
  const q=G.pendingFinds(newer.s).find(q=>q.key===key);assert.equal(q.kind,kind);assert.equal(q.turn,turn);assert.equal(nearbyRuinAction(newer.s).key,key);assert.equal(G.ruinAdventure(newer.s,q).located,true);
  // No immediate award beyond ordinary tile visit. Player now chooses.
  const p=G.OPENING_FINDS[kind].choices[0],claimed=act(newer.s,newer.map,{type:'opening-find',key,choice:0,loot:'keep'});
  assert.equal(claimed.gold,newer.s.gold+(p.gold||0));assert.equal(claimed.science,newer.s.science+(p.science||0));assert.equal(claimed.cities[0].production,newer.s.cities[0].production+(p.production||0));
  assert.equal(G.allFinds(claimed).find(v=>v.key===key).resolved,turn);assert(!G.pendingFinds(claimed).some(v=>v.key===key));
  const repeated=G.transition(E,claimed,newer.map,{type:'opening-find',key,choice:0,loot:'keep'});assert(repeated.error);assert.equal(repeated.state,claimed);
  const second=newer.s.gateSites.find(k=>k!==newer.goal),draft=G.clone(claimed);draft.sites.push(second);draft.explored.push(second);
  assert.equal(discoverFind(draft,second,.2),false);assert(draft.deferredRuins.some(q=>q.tile===second),'normal later gap remains');
 }
});
test('first discovery supports actual paid encounter with unchanged costs and delayed reward',()=>{
 const {s,map,goal}=visit(824201,true),key='ruin:'+goal,q=G.pendingFinds(s).find(q=>q.key===key),info=G.ruinAdventure(s,q),route=info.encounter,hero=s.units.find(u=>u.type==='traveler');assert(route.canStart);
 const started=act(s,map,{type:'ruin-encounter',key});const h=started.units.find(u=>u.id===hero.id);
 assert.equal(started.gold,s.gold-(route.cost.gold||0));assert.equal(h.hp??100,(hero.hp??100)-(route.cost.hp||0));assert.equal(started.traveler.charge,s.traveler.charge-(route.cost.charge||0));assert.equal(h.mp,0);
 assert(G.ruinAdventure(started,G.pendingFinds(started).find(v=>v.key===key)).waiting);
 assert(G.transition(E,started,map,{type:'opening-find',key,choice:0,loot:'keep'}).error);
 let ready=started;while(ready.turn<s.turn+route.turns)ready=act(ready,map,{type:'turn'});
 const before=G.ruinAdventure(ready,G.pendingFinds(ready).find(v=>v.key===key));assert.equal(before.waiting,false);
 const reward=act(ready,map,{type:'opening-find',key,choice:0,loot:'keep'});assert.equal(G.allFinds(reward).find(v=>v.key===key).resolved,ready.turn);
});
test('late or unvisited keys cannot manufacture the early exception',()=>{
 let {s,map}=visit(824239,false),old=G.clone(s);old.firstRuin=1;old.turn=4;old.deferredRuins=[];const tile=old.sites[0];assert.equal(discoverFind(old,tile,.2),false);assert(old.deferredRuins.length===1);
 const fresh=G.newLanding(824201,{...settings,firstRuin:1}),found=act(fresh,G.campaignMap(fresh),{type:'settle',unit:fresh.units.find(u=>u.type==='settler').id}),draft=G.clone(found);assert(!discoverFind(draft,draft.gateSites[0],.3));assert.equal(G.pendingFinds(draft).length,0);
});
