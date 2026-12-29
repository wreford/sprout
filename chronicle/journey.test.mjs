import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';import * as G from './game-model.js';import {endTurn} from './turn-flow.js';import {DEFAULT_AUTO} from './automation.js';import {atlasJourneyStatus,atlasJourneyCard,atlasGatesMenu,atlasCompactJourney,atlasJourneyAction} from "./atlas-journey.js";import {pendingOrders,newAlarms} from './turn-review.js';import {turnHeadline} from './headline.js';import {saveText,readSave} from './world-saves.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8')),hero=s=>s.units.find(u=>u.type==='traveler');
function begin(size='compact',pace='marathon'){
 let s=G.newLanding(824201,{id:'random',size,pace,victory:'sandbox'});const map=G.campaignMap(s);s=G.clone(G.transition(E,s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id}).state);s.explored=map.map(t=>t.i);s.rivals.forEach(r=>{r.units=[]});
 const geo=G.geometryOf(s),far=atlasJourneyStatus(E,G.freeze(G.clone(s)),map).gates.filter(g=>Number.isFinite(g.cost)&&g.cost>6).sort((a,b)=>a.cost-b.cost)[0];return {s:G.freeze(s),map,geo,far}
}
const go=(s,map,a)=>{const r=G.transition(E,s,map,a);assert.equal(r.error||'','');return r.state},turn=(s,map,auto=null)=>{const r=endTurn(E,s,map,auto);assert.equal(r.error,'');return r};
const set=(s,f)=>{const q=G.clone(s);f(q);return G.freeze(q)};
for(const size of ['compact','large'])test('Atlas reaches a chosen gate over ordinary turns, one tap each, then stops for the player · '+size,()=>{
 let {s,map,geo,far}=begin(size);s=go(s,map,{type:'journey',unit:hero(s).id,tile:far.tile});const charge=G.travelerStatus(s).charge,from=s.turn;let taps=0,moved=0;
 while(hero(s).journey.on&&taps<40){assert(!pendingOrders(s).units.some(u=>u.type==='traveler'),'no order wanted on the way');const q=turn(s,map);assert.equal(q.state.turn,s.turn+1);if(q.motions.some(m=>m.unit===hero(s).id))moved++;assert.equal(hero(q.state).journey.gate,far.tile);s=q.state;taps++}
 assert(moved>=2);assert(geo.distance(hero(s).tile,far.tile)<=1);assert.deepEqual(hero(s).journey,{gate:far.tile,on:false,why:'awaken'});assert.equal(s.turn,from+taps);
 assert(!(s.attunedGates||[]).includes(far.tile));assert.equal((s.expeditions||[]).length,0);assert.equal(G.travelerStatus(s).charge,charge);assert(pendingOrders(s).units.some(u=>u.type==='traveler'));
 assert.equal(atlasJourneyStatus(E,s,map).action.type,'attune-gate');assert.match(s.log[0].text+s.log[1].text,/Atlas reaches the ancient ruins and can awaken the gate/);
});
test('a gate that has to settle is waited for quietly, and an awakened one is never entered for you',()=>{
 let {s,map,far}=begin();s=set(s,q=>{q.lastGateTurn=q.turn;hero(q).tile=far.tile});s=go(s,map,{type:'journey',unit:hero(s).id,tile:far.tile});
 const wait=G.gateCooldown(s);assert(wait>1);for(let i=1;i<wait;i++){s=turn(s,map).state;assert(hero(s).journey.on);assert.equal(pendingOrders(s).units.filter(u=>u.type==='traveler').length,0);assert.match(atlasJourneyStatus(E,s,map).detail,/ready in .* · Atlas waits here/)}
 s=turn(s,map).state;assert.equal(hero(s).journey.why,'awaken');s=go(s,map,{type:'attune-gate',unit:hero(s).id,tile:far.tile});s=go(s,map,{type:'journey',unit:hero(s).id,tile:far.tile});
 while(hero(s).journey.on)s=turn(s,map).state;assert.equal(hero(s).journey.why,'enter');assert.equal((s.expeditions||[]).length,0);
 const poor=turn(set(s,q=>{q.traveler.charge=0;hero(q).journey={gate:far.tile,on:true}}),map).state;assert.equal(hero(poor).journey.why,'charge');
});
test('an enemy nearby holds her still and asks; Wait pauses; Wake, a move by hand and Stop each do what they say',()=>{
 let {s,map,geo,far}=begin();s=go(s,map,{type:'journey',unit:hero(s).id,tile:far.tile});const id=hero(s).id,at=hero(s).tile;
 const foe=set(s,q=>{q.rivals[0].war=true;q.rivals[0].units=[{id:9001,type:'warrior',tile:geo.around(at,2).find(k=>geo.distance(k,at)===2&&!['water','mountain'].includes(map[k].terrain)),mp:0,hp:100}]});
 assert(!G.quietJourney(foe,hero(foe)));assert(pendingOrders(foe).units.some(u=>u.id===id));assert.deepEqual(newAlarms(s,foe).map(u=>u.id),[id]);assert.match(turnHeadline(set(s,q=>{q.cities=[];q.rivals[0].war=true}),set(foe,q=>{q.cities=[];q.turn++})).text,/Enemy near Atlas/);assert.match(atlasJourneyStatus(E,foe,map).detail,/held · enemy near/);
 const held=go(s,map,{type:'hold',unit:id}),later=turn(held,map).state;assert.equal(hero(later).tile,at);assert(hero(later).journey.on);const woken=turn(go(later,map,{type:'wake',unit:id}),map).state;assert.notEqual(hero(woken).tile,at);
 const step=geo.adjacent(at).find(k=>!['water','mountain'].includes(map[k].terrain)),hand=go(s,map,{type:'move',unit:id,tile:step});assert.deepEqual(hero(hand).journey,{gate:far.tile,on:false});assert.equal(hero(turn(hand,map).state).tile,step);
 const stop=go(s,map,{type:'journey-stop',unit:id});assert.equal(hero(turn(stop,map).state).tile,at);assert.match(atlasCompactJourney(E,stop,map),/>Travel</);assert.match(atlasCompactJourney(E,s,map),/>Stop</);assert.equal((atlasGatesMenu(E,s,map).match(/>Stop</g)||[]).length,1);
 assert(G.transition(E,stop,map,{type:'journey-stop',unit:id,why:'awaken'}).error);
});
test('no known way ends the journey with a reason; only a known gate can be picked; the way never uses hidden land',()=>{
 let {s,map,far}=begin();s=go(s,map,{type:'journey',unit:hero(s).id,tile:far.tile});
 const lost=set(s,q=>{const keep=new Set([hero(q).tile,far.tile]);q.explored=q.explored.filter(k=>keep.has(k))}),end=turn(lost,map).state;assert.equal(hero(end).journey.why,'blocked');assert.equal(hero(end).tile,hero(s).tile);assert.equal(turnHeadline(lost,end).kind,'journey');
 assert(G.transition(E,set(s,q=>{q.explored=q.explored.filter(k=>k!==far.tile)}),map,{type:'journey',unit:hero(s).id,tile:far.tile}).error);assert(G.transition(E,s,map,{type:'journey',unit:s.units.find(u=>u.type==='scout')?.id,tile:far.tile}).error);
});
test('the journey is part of the save and the branch, and an old save simply has none',()=>{
 let {s,map,far}=begin();assert.equal(hero(s).journey,undefined);const before=turn(s,map).state;assert.equal(hero(before).journey,undefined);
 s=go(s,map,{type:'journey',unit:hero(s).id,tile:far.tile});const next=turn(s,map).state,back=G.current(readSave(saveText({version:1,active:0,branches:[{name:'Origin',history:[next]}]})));assert.deepEqual(hero(back).journey,hero(next).journey);assert.equal(E.hash(turn(back,map).state),E.hash(turn(next,map).state));
 const auto={settings:{...DEFAULT_AUTO,runOnNext:true},overrides:{},skip:[]};assert.equal(hero(turn(s,map,auto).state).journey.gate,far.tile);
});

test('plan a distant gate once even after using all movement, then ordinary turns carry Atlas there',()=>{
 let {s,map,geo,far}=begin();s=set(s,q=>hero(q).mp=0);const before=hero(s).tile,charge=G.travelerStatus(s).charge,shown=atlasJourneyStatus(E,s,map,far.tile);
 assert.equal(shown.action,null);assert.equal(shown.planOrder.type,'journey');assert.match(atlasGatesMenu(E,s,map,far.tile),/Travel next turn/);
 const order=atlasJourneyAction(E,s,map,far.tile);s=go(s,map,order);assert.equal(hero(s).tile,before);assert.equal(G.travelerStatus(s).charge,charge);
 let taps=0;while(hero(s).journey.on&&taps<40){s=turn(s,map).state;taps++}
 assert(geo.distance(hero(s).tile,far.tile)<=1);assert.equal(hero(s).journey.why,'awaken');assert.equal(G.travelerStatus(s).charge,charge);assert(!(s.attunedGates||[]).includes(far.tile));
});
test('a cooling gate offers a one-tap wait until ready; no gate or relic is activated',()=>{
 let {s,map,far}=begin();s=set(s,q=>{hero(q).tile=far.tile;hero(q).mp=0;q.lastGateTurn=q.turn});const charge=G.travelerStatus(s).charge;
 const order=atlasJourneyAction(E,s,map,far.tile);assert.equal(order.type,'journey');assert.equal(order.wait,true);assert.match(atlasCompactJourney(E,s,map,far.tile),/Wait here/);
 s=go(s,map,order);let taps=0;while(hero(s).journey.on&&taps<25){s=turn(s,map).state;taps++}
 assert(taps>0);assert.equal(hero(s).journey.why,'awaken');assert.equal(G.travelerStatus(s).charge,charge);assert(!(s.attunedGates||[]).includes(far.tile));
});

import {atlasExploring,atlasDecision,atlasExpeditionOrder} from './atlas-journey.js';
import {travelToGate} from './turn-flow.js';
test('standing Explore takes Atlas to a gate, awakens it free, waits for a genuine expedition choice, then resumes',()=>{
 let {s,map,geo,far}=begin();const id=hero(s).id;
 s=go(s,map,{type:'journey',unit:id,tile:far.tile,mode:'expedition'});const initialCharge=G.travelerStatus(s).charge;
 let turns=0,awakened=false;
 while(atlasExploring(hero(s))&&turns<40){
  assert(!pendingOrders(s).units.some(u=>u.id===id),'ordinary travel and cooldown do not nag');
  const result=turn(s,map);s=result.state;turns++;if((s.attunedGates||[]).includes(far.tile))awakened=true;
 }
 assert(awakened);assert(turns<40);assert(geo.distance(hero(s).tile,far.tile)<=1);assert.equal(hero(s).journey.why,'enter');assert.equal(hero(s).journey.mode,'expedition');
 assert.equal((s.expeditions||[]).length,0);assert(G.travelerStatus(s).charge>=initialCharge);
 assert.equal(atlasDecision(E,s,map).tile,far.tile);assert(pendingOrders(s).units.some(u=>u.id===id));
 const g=G.expeditionOptions(s,map).find(x=>x.tile===far.tile),choice=g.world.choices.findIndex((_,i)=>{const q=G.expeditionChoice(E,s,g.world,i,g.tile);return q.affordable&&!q.requiresCity&&G.health(hero(s))>q.hp});assert(choice>=0);
 const done=go(s,map,{type:'expedition',tile:far.tile,choice});assert.equal(done.expeditions.length,1);assert(atlasExploring(hero(done)));assert.equal(hero(done).journey.gate,null);
 assert(!pendingOrders(done).units.some(u=>u.id===id));assert.equal(atlasDecision(E,done,map),null);
 const restored=G.current(readSave(saveText({version:1,active:0,branches:[{name:'Origin',history:[done]}]})));
 assert.deepEqual(hero(restored).journey,hero(done).journey);
 const next=turn(restored,map).state;assert.notEqual(hero(next).journey?.gate,far.tile);
});
test('when nothing is known, autonomous frontier search reveals real land without inspecting unknown terrain; Stop and danger interrupt',()=>{
 let {s,map,geo}=begin(),at=hero(s).tile,id=hero(s).id;
 s=set(s,q=>{q.explored=geo.around(at,1).filter(k=>!map[k].site||k===at);q.rivals.forEach(r=>r.units=[]);q.attunedGates=[];q.expeditions=[]});
 s=go(s,map,{type:'journey',unit:id,tile:null,mode:'expedition'});
 assert(atlasExploring(hero(s)));assert.equal(hero(s).journey.gate,null);
 const a=atlasExpeditionOrder(E,s,map,hero(s));assert.equal(a.type,'move');assert(s.explored.includes(a.tile));
 const hidden=new Set(s.explored),variant=map.map(t=>hidden.has(t.i)?t:{...t,terrain:'mountain',site:!t.site});
 assert.deepEqual(atlasExpeditionOrder(E,s,variant,hero(s)),a,'no knowledge of hidden terrain or sites');
 const x=travelToGate(E,s,map).state;assert(x.explored.length>s.explored.length);assert.notEqual(hero(x).tile,at);
 const foe=set(s,q=>{q.rivals[0].war=true;q.rivals[0].units=[{id:9001,type:'warrior',tile:geo.adjacent(at)[0],hp:100,mp:0}]});
 assert.equal(atlasExpeditionOrder(E,foe,map,hero(foe)),null);assert.equal(travelToGate(E,foe,map).state,foe);assert(pendingOrders(foe).units.some(u=>u.id===id));
 const paused=go(s,map,{type:'journey-stop',unit:id});assert(!atlasExploring(hero(paused)));assert.equal(travelToGate(E,paused,map).state,paused);
});
test('all explored and no eligible gates means quiet standby, not a repeated empty order',()=>{
 let {s,map}=begin();s=set(s,q=>{q.attunedGates=G.knownGates(q,map).map(x=>x.tile);q.expeditions=q.attunedGates.map(k=>({world:G.dimensionFor(q,k).id,turn:1,choice:0}));});
 s=go(s,map,{type:'journey',unit:hero(s).id,tile:null,mode:'expedition'});
 assert.equal(atlasExpeditionOrder(E,s,map,hero(s)),null);assert.equal(travelToGate(E,s,map).state,s);
 assert(!pendingOrders(s).units.some(u=>u.type==='traveler'));
 assert.equal(atlasDecision(E,s,map),null);
});
