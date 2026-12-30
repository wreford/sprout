import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {findChartCount,openingMilestones} from './opening.js';
import {riverChannel} from './rivers.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const settings={id:'random',size:'compact',region:'nile',pace:'marathon',victory:'sandbox',rivals:2,tacticalRules:2,frontierEncounters:1,frontierStories:1};
function founded(seed=824201,opts=settings){const l=G.newLanding(seed,opts),map=G.campaignMap(l),r=G.transition(E,l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id});assert.equal(r.error,'');return {s:r.state,map}}
const edit=(s,fn)=>{const d=G.clone(s);fn(d);return G.freeze(d)};
const aftermath=s=>G.allFinds(s).filter(q=>q.key.startsWith('aftermath:'));
const ready=(s,map,q,turn=s.turn)=>edit(s,v=>{const hero=v.units.find(u=>u.type==='traveler'),geo=G.geometryOf(v),tile=geo.adjacent(q.tile).find(k=>!['water','mountain'].includes(map[k].terrain)&&!riverChannel(map[k])&&!G.frontierLiving(v).some(t=>t.tile===k));assert.notEqual(tile,undefined);hero.tile=tile;hero.mp=3;hero.hp=100;delete hero.journey;v.turn=turn;v.arrivalQuestRewarded=true;v.frontierSites.find(u=>u.id===q.id).hp=1;G.reveal(v,tile,1)});
function win(s,map,q){const hero=s.units.find(u=>u.type==='traveler'),r=G.transition(E,s,map,{type:'attack',unit:hero.id,target:q.id,rival:-1,kind:'hostile'});assert.equal(r.error,'');assert.equal(r.state.frontierSites.find(u=>u.id===q.id).hp,0);return r.state}
test('all four map sizes seed deterministic finite sparse frontier sites, with all three near the capital',()=>{
 for(const [size,rivals,count] of [['compact',2,6],['large',6,12],['grand',12,18],['huge',12,24]]){
  const {s,map}=founded(824201,{...settings,size,rivals}),geo=G.geometryOf(s),home=s.cities[0].tile,sites=s.frontierSites;
  assert.equal(sites.length,count);assert.equal(s.rivals.length,rivals);
  const near=sites.filter(q=>geo.distance(q.tile,home)<=6);
  assert(near.length>=3&&near.length<=4);assert.equal(new Set(near.map(q=>q.type)).size,3);assert(G.frontierVisible(s).length>0);
  for(const q of sites){assert(!map[q.tile].site&&!map[q.tile].resource&&!riverChannel(map[q.tile]));assert(!['water','mountain'].includes(map[q.tile].terrain));assert(!s.rivals.some(r=>r.cities.some(c=>geo.distance(q.tile,c.tile)<3)));assert(sites.every(t=>t.id===q.id||geo.distance(q.tile,t.tile)>=2));}
  assert.deepEqual(sites,founded(824201,{...settings,size,rivals}).s.frontierSites);
 }
 const old=founded(824201,{...settings,frontierStories:0}).s;assert(old.frontierSites.length<=4);assert(!('frontierStories' in old));
});
test('actual first kill earns one deferred aftermath at the real site; one choice pays, duplicate is rejected',()=>{
 const {s,map}=founded(),q=G.frontierVisible(s)[0],first=ready(s,map,q),won=win(first,map,q);
 assert.equal(won.gold,first.gold+G.frontierType(q).gold);assert.equal(aftermath(won).length,0);assert.equal(won.deferredFrontier[0].encounterId,q.id);assert.equal(won.deferredFrontier[0].tile,q.tile);
 // A saved turn-10 fixture advances through the real turn boundary; existing
 // marathon discovery gap expires on turn 11, never on defeat turn 1.
 const before=edit(won,v=>{v.turn=10}),next=G.transition(E,before,map,{type:'turn'});assert.equal(next.error,'');
 const event=aftermath(next.state)[0];assert.equal(event.turn,11);assert.equal(event.seenTurn,1);assert.equal(event.encounterId,q.id);assert.equal(event.tile,q.tile);assert(!next.state.deferredFrontier);
 const r=G.transition(E,next.state,map,{type:'opening-find',key:event.key,choice:1});assert.equal(r.error,'');assert.equal(r.state.cities[0].food,next.state.cities[0].food+9);assert.equal(aftermath(r.state)[0].resolved,11);
 const replay=G.transition(E,G.freeze(JSON.parse(JSON.stringify(r.state))),map,{type:'opening-find',key:event.key,choice:1});assert(replay.error);assert.equal(replay.state.cities[0].food,r.state.cities[0].food);
 const second=r.state.frontierSites.find(t=>t.type===q.type&&t.hp>0);
 if(second){const a=win(ready(r.state,map,second),map,second);assert.equal(aftermath(a).length,1);assert(!a.deferredFrontier);}
});
test('different defeated types wait behind the same one optional notice, chart choices use exact real fog',()=>{
 const {s,map}=founded(),wolf=s.frontierSites.find(q=>q.type==='frontier-wolves'),camp=s.frontierSites.find(q=>q.type==='frontier-raider');
 let won=win(ready(s,map,wolf,11),map,wolf);assert.equal(aftermath(won).length,1);
 won=win(ready(won,map,camp,21),map,camp);assert.equal(aftermath(won).length,1);assert.equal(won.deferredFrontier[0].encounterId,camp.id);
 const wolfEvent=aftermath(won)[0],r=G.transition(E,won,map,{type:'opening-find',key:wolfEvent.key,choice:1});assert.equal(r.error,'');
 const event=aftermath(r.state).find(q=>q.encounterId===camp.id);assert(event);assert.equal(G.pendingFinds(r.state).filter(q=>q.key.startsWith('aftermath:')).length,1);
 const choice=G.OPENING_FINDS[event.kind].choices[0],count=findChartCount(r.state,event,choice);assert(count>0);
 const accepted=G.transition(E,r.state,map,{type:'opening-find',key:event.key,choice:0});assert.equal(accepted.error,'');assert.equal(accepted.state.explored.length-r.state.explored.length,count);assert.match(aftermath(accepted.state).find(q=>q.key===event.key).detail,new RegExp('Chart '+count+' new hexes'));
 const allKnown=edit(r.state,v=>G.reveal(v,event.tile,3));const campChoice=G.OPENING_FINDS[event.kind].choices[0];assert.equal(findChartCount(allKnown,event,campChoice),0);assert(G.findChoiceUseful(allKnown,event,campChoice),'camp still offers four science');
 const wolfKnown=edit(won,v=>G.reveal(v,wolf.tile,2)),empty=G.transition(E,wolfKnown,map,{type:'opening-find',key:wolfEvent.key,choice:0});assert(empty.error);assert.equal(empty.state,wolfKnown);
});
