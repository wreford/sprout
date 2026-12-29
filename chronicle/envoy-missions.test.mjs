import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as G from './game-model.js'
import {LEADERS} from './leaders.js'
import {PARALLEL_HISTORIES} from './parallel-histories.js'
import {createEngine} from './engine.js'
import {planAutomation,DEFAULT_AUTO,chooseDevelopment} from './automation.js'
import {productionChoices} from './automation-policy.js'
import {collectWatchEvents,sceneRecipe} from './watch-model.js'
import {pendingOrders} from './turn-review.js'
import {saveText,readSave} from './world-saves.js'
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'))
const go=(s,m,a)=>{const r=G.transition(E,s,m,a);assert.equal(r.error,'');return r.state};
function fixture(){
 const s=G.clone(G.newLanding(10501,{id:'sandbox',region:'italy',era:'classical',rivals:2,difficulty:'easy',culture:true})),map=G.campaignMap(s).map(t=>({...t,terrain:t.terrain==='water'?'water':'grass'})),u=s.units.find(q=>q.type==='settler');
 let v=G.clone(go(G.freeze(s),map,{type:'settle',unit:u.id})),city=v.cities[0];
 v.explored=map.map(t=>t.i).sort((a,b)=>a-b);v.gold=50;v.arrivalQuestRewarded=true;v.rivals[0].cities[0].tile=G.adjacent(city.tile)[0];v.rivals[0].units=[];v.rivals[0].war=false;v.rivals[0].treaty=false;v.rivals[1].units=[];v.units.push({id:9001,type:'envoy',tile:city.tile,home:city.id,mp:2});v.units.push({id:9002,type:'envoy',tile:city.tile,home:city.id,mp:2});
 return {s:G.freeze(v),map,uid:9001}
}
test('normal play retires envoys as existing scouts; archives and production investment remain intact',()=>{
 const {s,map,uid}=fixture(),v=G.clone(s);v.cities[0].project='envoy';v.cities[0].production=7;v.cities[0].queue=['envoy','builder'];v.rivals[0].units.push({id:9501,type:'envoy',tile:v.rivals[0].cities[0].tile,mp:2});v.envoyVisits=[{partner:'old court',kind:'market'}];
 const old=G.freeze(v),a=G.directDiplomacyState(old);
 assert.equal(old.units.find(u=>u.id===uid).type,'envoy');assert.equal(a.units.find(u=>u.id===uid).type,'scout');
 assert.equal(a.cities[0].project,'scout');assert.equal(a.cities[0].production,7);assert.deepEqual(a.cities[0].queue,['scout','builder']);
 assert(!a.units.some(u=>u.type==='envoy'));assert(!G.availableProject(a,a.cities[0],'envoy',map));assert.equal(G.directDiplomacyState(a),a);
 assert.equal(a.rivals[0].units[0].type,'scout');assert.equal(a.rivals[0].units[0].id,9501);assert.equal(a.courtVisits[0].partner,'old court');assert(!a.envoyVisits);assert.equal(a.turn,old.turn);assert.equal(a.nextId,old.nextId);assert.equal(a.gold,old.gold);
});
test('direct court diplomacy requires contact, keeps the same treaty price and grants an exclusive real exchange',()=>{
 const {s,map}=fixture(),v=G.clone(s);v.explored=[v.cities[0].tile,v.rivals[0].cities[0].tile].sort((a,b)=>a-b);
 const a=G.directDiplomacyState(G.freeze(v));assert(G.directTreatyReady(a,0));assert(!G.directTreatyReady(a,1));assert.equal(G.courtOptions(E,a,1).length,0);
 assert(G.transition(E,a,map,{type:'trade',rival:1,kind:'commerce'}).error);
 const treaty=go(a,map,{type:'trade',rival:0,kind:'commerce'});assert.equal(treaty.gold,a.gold-12);
 assert.deepEqual(treaty.units,a.units);assert(G.activeTreaty(treaty.rivals[0]));
 const market=go(treaty,map,{type:'court-exchange',rival:0,kind:'market'});assert.equal(market.gold,treaty.gold+8);assert.equal(market.courtVisits.length,1);
 assert(G.transition(E,market,map,{type:'court-exchange',rival:0,kind:'maps'}).error);
 const save=G.commit(G.newArchive(s.seed,true),market,true);assert.deepEqual(readSave(saveText(save)),save);
});
test('shared player and rival planner uses direct court orders only when diplomacy is enabled',()=>{
 const {s,map}=fixture(),a=G.directDiplomacyState(s);
 const restricted=planAutomation(E,a,map,{...DEFAULT_AUTO,scouts:false,builders:false,allowTrade:false},new Set(),{},8);
 assert(!restricted.steps.some(o=>o.type==='trade'||o.type==='court-exchange'));
 const auto=planAutomation(E,a,map,{...DEFAULT_AUTO,scouts:false,builders:false,allowTrade:true},new Set(),{},8);
 assert(auto.steps.some(o=>o.type==='trade'));assert(auto.steps.some(o=>o.type==='court-exchange'));assert(!auto.state.units.some(u=>u.type==='envoy'));
 assert(G.rivalPerspective(a,0).directDiplomacy);
});

test('no major leader or authored or procedural parallel world grants physical diplomats',()=>{
 assert(Object.values(LEADERS).every(l=>l.unit.base!=='envoy'));
 for(const [seed,parallel] of [...PARALLEL_HISTORIES.map((h,i)=>[i+1,h.id]),[41,'random'],[99,'random']]){
  const s=G.newLanding(seed,{id:'sandbox',size:'grand',rivals:12,parallel});
  assert(![s,...s.rivals].some(f=>f.units.some(u=>u.type==='envoy')));
 }
 assert(!G.PROJECTS.envoy);
})
