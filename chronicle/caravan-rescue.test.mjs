import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {beginSaga,advanceSaga,openSagaChapter} from './saga-engine.js';
import {parallelMarks} from './parallel-histories.js';
import {ledgerOf,lifetimeMarks} from './legacy-profile.js';
import {readSave,saveText} from './world-saves.js';
import {turnSummary} from './headline.js';
import {caravanRescueReceipt,caravanRescueNews} from './caravan-rescue.js';
import {caravanRescueHtml} from './caravan-rescue-view.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const opts={id:'random',size:'compact',rivals:2,pace:'marathon',victory:'sandbox',gearTreeMode:1,equipmentMode:1,frontierEncounters:1,frontierStories:1,frontierPressure:1,frontierParley:1,caravanRescue:1,foundingCouncil:1,tacticalRules:2};
const MARK='project:caravan-rescue';
function play(a,map,action){const s=G.current(a),q=G.transition(E,s,map,action);assert.equal(q.error,'',JSON.stringify(action));return G.commit(a,q.state,action.type==='turn')}
function start(marked=true){
 const a=beginSaga(G,G.newArchive(824201,true,{...opts,caravanRescue:marked?1:0}),{parallel:true,duration:'micro',profile:4}).archive,map=G.campaignMap(G.current(a));
 return {a,map};
}
// Actual Scout travel, every destination known at time of order. No injected
// explored tiles, enemy location, damage, turn numbers, money or quest facts.
function discover(){
 let {a,map}=start(),s=G.current(a);a=play(a,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id,councilChoice:1});
 const scout=G.current(a).units.find(u=>u.type==='scout').id;
 assert(!G.frontierVisible(G.current(a)).some(q=>q.type==='frontier-raider'));
 for(const tile of [96,null,94,78,null,49,null,36,51,null,38,null,40,null,71,null,102,null,133,null,146,null,176,null,205,null,234]){
  if(tile===null)a=play(a,map,{type:'turn'});else{assert(G.knownTiles(G.current(a)).has(tile));a=play(a,map,{type:'move',unit:scout,tile,knownOnly:true})}
 }
 const q=G.frontierVisible(G.current(a)).find(t=>t.type==='frontier-raider');assert.equal(q.tile,249);assert.equal(q.hp,60);assert.equal(G.current(a).turn,13);return {a,map,q};
}
const discovered=discover();
test('genuine known raider rescue: stake, Atlas lead, allied finish, exact bank once on real departure',()=>{
 const {map,q}=discovered;let a=discovered.a,s=G.current(a);assert.match(caravanRescueHtml(s,q.id),/10 gold · by Turn 19/);assert(!caravanRescueReceipt(s));assert(!parallelMarks(s,'stranded').includes(MARK));
 const warrior=s.units.find(u=>u.type==='warrior').id,hero=s.units.find(u=>u.type==='traveler').id;
 a=play(a,map,{type:'wake',unit:warrior});const gold=G.current(a).gold;a=play(a,map,{type:'caravan-rescue',target:q.id});assert.equal(G.current(a).gold,gold-10);assert.equal(G.current(a).caravanContract.deadline,19);assert(!parallelMarks(G.current(a),'stranded').includes(MARK));
 assert(G.transition(E,G.current(a),map,{type:'caravan-rescue',target:q.id}).error);
 a=readSave(saveText(a));assert.equal(G.current(a).caravanContract.stage,'active');assert.match(caravanRescueHtml(G.current(a),q.id),/Atlas must attack/);
 const move=(unit,tile)=>({type:'move',unit,tile,knownOnly:true}),attack=unit=>({type:'attack',unit,target:q.id,rival:-1,kind:'hostile'}),turn={type:'turn'};
 for(const action of [move(hero,188),move(warrior,172),turn,move(hero,233),move(warrior,203),turn,attack(hero),move(warrior,233),turn,attack(hero),attack(warrior),turn,attack(hero),attack(warrior)]){
  const old=G.current(a);a=play(a,map,action);assert.notEqual(G.current(a),old);if(G.current(a).caravanContract.stage==='active')assert(!parallelMarks(G.current(a),'stranded').includes(MARK));else {assert.match(caravanRescueNews(old,G.current(a)),/Caravan rescued.*\+1 expedition mark/);assert.match(turnSummary(old,G.current(a),{},true).text,/Caravan rescued/);assert.equal(caravanRescueNews(G.current(a),G.current(a)),'');}
 }
 s=G.current(a);assert.equal(s.turn,17);assert.equal(s.units.find(u=>u.id===hero).hp,38);assert.equal(s.frontierSites.find(t=>t.id===q.id).cleared.by,'player');assert.deepEqual(caravanRescueReceipt(s).atlasStrike,{turn:15,unit:hero});assert.equal(parallelMarks(s,'stranded').filter(m=>m===MARK).length,1);assert.equal(lifetimeMarks(a),0);
 const crossed=advanceSaga(G,E,a,{evacuate:true,gearTreeMode:1,caravanRescue:1,jump:'steady',duration:'micro'});assert.equal(crossed.error,'');assert.equal(crossed.archive.saga.completed.stranded.parallelMarks.filter(m=>m===MARK).length,1);assert.equal(G.current(crossed.archive).caravanRescue,1);assert(!G.current(crossed.archive).caravanContract);
 const saved=readSave(saveText(crossed.archive)),reopened=openSagaChapter(G,saved,'stranded').archive,reenter=advanceSaga(G,E,reopened,{evacuate:true});assert.equal(reenter.error,'');assert.deepEqual(ledgerOf(reenter.archive),ledgerOf(saved));
});
test('a real timed-out contract costs gold, cannot be repeated, and earns no future mark',()=>{
 const {map,q}=discovered;let a=discovered.a;a=play(a,map,{type:'caravan-rescue',target:q.id});const start=G.current(a);
 while(G.current(a).caravanContract.stage==='active')a=play(a,map,{type:'turn'});
 const s=G.current(a);assert.equal(s.caravanContract.stage,'failed');assert.equal(s.turn,start.caravanContract.deadline+1);assert.match(s.caravanContract.reason,/deadline/);assert(!caravanRescueReceipt(s));assert(!parallelMarks(s,'stranded').includes(MARK));assert(!G.caravanRescueOffer(s,q.id));assert(!caravanRescueHtml(s,q.id));
});
test('old world and uncharted camps never offer a rescue; malformed completed receipt is not a mark',()=>{
 const {a,map}=start(false),s=G.current(a),n=play(a,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id,councilChoice:1});
 assert(!('caravanRescue' in G.current(n)));assert(!G.caravanRescueOffer(G.current(n),24));assert(G.transition(E,G.current(n),map,{type:'caravan-rescue',target:24}).error);
 const draft=G.clone(G.current(discovered.a));draft.caravanContract={version:1,target:discovered.q.id,started:13,deadline:19,cost:10,stage:'complete',finished:13,atlasStrike:{turn:13,unit:18}};assert(!caravanRescueReceipt(draft));assert(!parallelMarks(draft,'stranded').includes(MARK));
});

test('an actual stand-down ends an accepted rescue without a mark, despite ordinary peaceful bounty',()=>{
 const {map,q}=discovered;let a=discovered.a;const hero=G.current(a).units.find(u=>u.type==='traveler').id,warrior=G.current(a).units.find(u=>u.type==='warrior').id;
 const move=(unit,tile)=>({type:'move',unit,tile,knownOnly:true}),attack=unit=>({type:'attack',unit,target:q.id,rival:-1,kind:'hostile'}),turn={type:'turn'};
 for(const action of [{type:'wake',unit:warrior},{type:'caravan-rescue',target:q.id},move(hero,188),move(warrior,172),turn,move(hero,233),move(warrior,203),turn,attack(hero),move(warrior,233),turn,attack(hero),attack(warrior),turn])a=play(a,map,action);
 const s=G.current(a),u=s.units.find(v=>v.id===hero),terms=G.frontierParleyOffer(E,s,map,u,q.id);assert(terms);a=play(a,map,{type:'frontier-parley',unit:hero,target:q.id,quote:terms.quote});
 assert.equal(G.current(a).gold,s.gold+terms.gold);assert.equal(G.current(a).caravanContract.stage,'failed');assert.match(G.current(a).caravanContract.reason,/stood down/);assert(!parallelMarks(G.current(a),'stranded').includes(MARK));
});
