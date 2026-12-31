import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {beginSaga} from './saga-engine.js';
import {parallelMarks} from './parallel-histories.js';
import {bankUnfinished} from './legacy-profile.js';
import {riverCharterComplete,RIVER_CHARTER_KEY} from './river-charter.js';
import {watchHeroOrder} from './watch-model.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const settings={id:'random',size:'compact',region:'nile',pace:'marathon',victory:'sandbox',rivals:2,tacticalRules:2,openingPace:1,foundingCouncil:1,riverNetworks:1,riverStories:1,frontierEncounters:1,frontierStories:1};
function step(s,map,action){const out=G.transition(E,s,map,action);assert.equal(out.error,'',JSON.stringify(action));return out.state}
const edit=(s,f)=>{const d=G.clone(s);f(d);return G.freeze(d)};
function start(seed=824201,opts=settings){
 const book=G.newArchive(seed,true,opts),l=G.current(book),map=G.campaignMap(l),found=step(l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id,councilChoice:0});
 const s=edit(found,v=>{v.turn=11;v.arrivalQuestRewarded=true;const h=v.units.find(u=>u.type==='traveler');h.mp=3;delete h.journey});
 return {book,map,s}
}
function discover(s,map){
 const hero=s.units.find(u=>u.type==='traveler'),plan=G.travelPlan(E,s,map,hero.tile,{knownOnly:true,maxCost:hero.mp});
 for(const [tile] of plan.dist){if(tile===hero.tile||!G.riverBank(map[tile])||G.riverChannel(map[tile]))continue;const next=step(s,map,{type:'move',unit:hero.id,tile,knownOnly:true});if(next.riverCharter)return next}
 assert.fail('No reachable known river refuge for this seed')
}
function travelToStage(s,map,stage){
 for(let n=0;n<8&&s.riverCharter.stage!==stage;n++){
  const order=G.riverCharterOrder(E,s,map);if(order){assert.equal(order.type,'move');s=step(s,map,order)}else{s=step(s,map,{type:'turn'})}
 }
 assert.equal(s.riverCharter.stage,stage);return s
}
const hasMark=s=>parallelMarks(s,'stranded').includes('project:river-charter');
test('real seeded downstream dry bank and route from actual Atlas move, only fresh marker and gap',()=>{
 for(const seed of [824201,23151,12345]){
  const {s,map}=start(seed),d=discover(s,map),q=d.riverCharter,geo=G.geometryOf(d),v=G.riverCharterView(E,d,map);
  assert.equal(q.stage,'survey');assert(G.riverBank(map[q.source])&&!G.riverChannel(map[q.source]));assert(G.riverBank(map[q.refuge])&&!G.riverChannel(map[q.refuge]));assert(geo.distance(q.source,q.refuge)>=2);assert(d.explored.includes(q.refuge));assert(v.route?.length&&v.route.every(k=>d.explored.includes(k)));assert.equal(v.route.at(-1),q.refuge);assert.equal(G.pendingFinds(d).find(f=>f.key===RIVER_CHARTER_KEY).tile,q.refuge);assert(!hasMark(d));
  const hero=d.units.find(u=>u.type==='traveler'),o=G.riverCharterOrder(E,d,map);if(o){assert.equal(o.unit,hero.id);if(seed===824201)assert.deepEqual(watchHeroOrder(E,d,map,'balanced'),o);}
 }
 const fresh=start(),early=discover(edit(fresh.s,v=>{v.turn=8}),fresh.map);assert(early.riverCharter);assert(!G.pendingFinds(early).some(q=>q.key===RIVER_CHARTER_KEY));
 const due=step(edit(early,v=>{v.turn=10}),fresh.map,{type:'turn'});assert(G.pendingFinds(due).some(q=>q.key===RIVER_CHARTER_KEY));
 const {s,map}=start(824201,{...settings,riverStories:0}),h=s.units.find(u=>u.type==='traveler'),old=step(s,map,{type:'move',unit:h.id,tile:143,knownOnly:true});assert(!old.riverCharter);
});
test('short relief: real physical refuge visit, exact gold/food, single completion and persistent project mark',()=>{
 const {book,s,map}=start(),found=discover(s,map),notReady=G.transition(E,found,map,{type:'river-charter-choice',choice:0});assert(notReady.error);assert.equal(notReady.state,found);
 const surveyed=travelToStage(found,map,'decision'),q=surveyed.riverCharter,hero=surveyed.units.find(u=>u.type==='traveler');assert.equal(hero.tile,q.refuge);assert(!hasMark(surveyed));assert(G.riverCharterView(E,surveyed,map).canAid);
 const bypass=G.transition(E,surveyed,map,{type:'opening-find',key:RIVER_CHARTER_KEY,choice:0});assert(bypass.error);
 const broke=edit(surveyed,v=>{v.gold=7}),denied=G.transition(E,broke,map,{type:'river-charter-choice',choice:0});assert(denied.error);assert.equal(denied.state.gold,7);
 const done=step(surveyed,map,{type:'river-charter-choice',choice:0});assert.equal(done.gold,surveyed.gold-8);assert.equal(done.cities[0].food,surveyed.cities[0].food+8);assert(riverCharterComplete(done));assert(hasMark(done));assert(!G.pendingFinds(done).some(q=>q.key===RIVER_CHARTER_KEY));assert.equal(done.riverCharter.completed.choice,0);
 const saved=G.freeze(JSON.parse(JSON.stringify(done))),duplicate=G.transition(E,saved,map,{type:'river-charter-choice',choice:0});assert(duplicate.error);assert.equal(duplicate.state.gold,done.gold);
 const begun=beginSaga(G,book,{parallel:true,duration:'micro'}).archive,archived=G.commit(begun,done,true),profile=bankUnfinished(archived,done),marks=Object.values(profile.receipts).flat();
 assert.equal(marks.filter(x=>x==='project:river-charter').length,1);assert(!marks.some(x=>x.startsWith('crossing:')));
 assert.deepEqual(bankUnfinished({...archived,legacyProfile:profile},done).receipts,profile.receipts);
});
test('long escort requires actual return to home, spends no gold, rewards food and same single mark',()=>{
 const {s,map}=start(),surveyed=travelToStage(discover(s,map),map,'decision'),v=G.riverCharterView(E,surveyed,map);assert(v.canEscort&&v.escortDistance>0);
 const escort=step(surveyed,map,{type:'river-charter-choice',choice:1});assert.equal(escort.riverCharter.stage,'escort');assert.equal(escort.gold,surveyed.gold);assert(!hasMark(escort));assert.equal(escort.cities[0].food,surveyed.cities[0].food);
 let state=escort,before;
 for(let n=0;n<8&&state.riverCharter.stage!=='complete';n++){const action=G.riverCharterOrder(E,state,map);if(action){assert.equal(action.type,'move');before=state;state=step(state,map,action)}else state=step(state,map,{type:'turn'})}
 assert(riverCharterComplete(state));assert.equal(state.units.find(u=>u.type==='traveler').tile,state.cities[0].tile);assert.equal(state.gold,before.gold);assert.equal(state.cities[0].food,before.cities[0].food+12);assert.equal(state.riverCharter.completed.choice,1);assert.equal(parallelMarks(state,'stranded').filter(x=>x==='project:river-charter').length,1);
 assert(!G.riverCharterView(E,state,map));assert(!G.findOrder(E,state,'balanced',G.PROJECTS)?.key?.includes('river-charter'));
});
