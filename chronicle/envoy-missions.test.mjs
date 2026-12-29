import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as G from './game-model.js'
import {createEngine} from './engine.js'
import {planAutomation,DEFAULT_AUTO,chooseDevelopment} from './automation.js'
import {productionChoices} from './automation-policy.js'
import {collectWatchEvents,sceneRecipe} from './watch-model.js'
import {endTurn,travelEnvoys} from './turn-flow.js'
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
test('signing a genuine treaty retains envoy and gains experience; future free exchange is exclusive per court not per unit',()=>{
 const {s,map,uid}=fixture(),before=JSON.stringify(s),a=go(s,map,{type:'trade',unit:uid,rival:0,kind:'commerce'}),u=a.units.find(q=>q.id===uid);
 assert.equal(a.gold,38);assert.equal(u.mp,0);assert.equal(u.envoyExperience,1);assert.equal(G.envoyRank(u),'Courier');assert.equal(JSON.stringify(s),before);
 const next=G.clone(a);next.units.find(q=>q.id===uid).mp=2;
 const b=go(G.freeze(next),map,{type:'envoy-visit',unit:uid,rival:0,kind:'market'});assert.equal(b.gold,46);assert.equal(b.units.find(q=>q.id===uid).envoyExperience,2);assert.equal(G.envoyRank(b.units.find(q=>q.id===uid)),'Diplomat');
 assert.equal(b.envoyVisits.length,1);const event=collectWatchEvents(a,b,map).find(q=>q.kind==='envoy');assert(event);assert.equal(sceneRecipe(event,b).art.file,'envoy-exchange-v105.webp');const dup=G.transition(E,b,map,{type:'envoy-visit',unit:9002,rival:0,kind:'scholars'});assert(dup.error);assert.equal(dup.state,b);
 const save=G.commit(G.newArchive(s.seed,true),b,true);assert.deepEqual(readSave(saveText(save)),save)
})
test('actual Sprout rewards differ by rank and mission; map exchange reveals new land without hidden court leakage',()=>{
 const {s,map,uid}=fixture(),v=G.clone(s),city=v.rivals[0].cities[0],home=v.cities[0],u=v.units.find(q=>q.id===uid);
 v.explored=[...new Set([home.tile,city.tile])].sort((a,b)=>a-b);assert.equal(G.envoyPartnerOffers(v,u).length,1);assert(!G.envoyOptions(E,v,u,1).length);
 const opt=G.envoyOptions(E,v,u,0).find(x=>x.kind==='maps');assert(opt.fresh>0);const a=go(G.freeze(v),map,{type:'envoy-visit',unit:uid,rival:0,kind:'maps'});assert.equal(a.explored.length-v.explored.length,opt.fresh);assert.equal(a.science,v.science+3);
 assert.deepEqual(E.runPolicy('envoy-mission-reward',['scholars',2]),[0,12,0]);assert.equal(G.envoyOptions(E,v,u,0).filter(x=>x.kind==='market').length,0)
})
test('explicit assignments travel ordinary legal known paths across turns, stop ready for treaty and never spend autonomously',()=>{
 const {s,map,uid}=fixture(),v=G.clone(s),u=v.units.find(q=>q.id===uid),geo=G.geometryOf(v),home=v.cities[0];
 const target=map.find(t=>t.terrain==='grass'&&geo.distance(home.tile,t.i)===5&&G.travelPlan(E,v,map,u.tile,{knownOnly:true}).dist.has(t.i));assert(target);
 v.rivals[0].cities[0].tile=target.i;const base=G.freeze(v),route=G.envoyRoute(E,base,map,u,0);assert(route?.cost>2);
 let q=go(base,map,{type:'envoy-plan',unit:uid,rival:0,kind:'treaty'});assert(!pendingOrders(q,undefined,new Set(),map).units.some(x=>x.id===uid));
 const progress=travelEnvoys(E,q,map);assert(progress.motions.length>0);assert.equal(progress.state.gold,base.gold);
 q=progress.state;for(let turn=0;turn<8&&q.units.find(x=>x.id===uid).envoyMission;turn++){const out=endTurn(E,q,map,null);assert.equal(out.error,'');q=out.state}
 const arrived=q.units.find(x=>x.id===uid);assert.equal(arrived.envoyStop?.why,'arrived');assert.equal(q.rivals[0].treaty,false);assert(!arrived.envoyMission);assert(geo.distance(arrived.tile,target.i)<=2)
})
test('standing free exchange completes and waits; rivals use same planner; manual move interrupts an assignment',()=>{
 const {s,map,uid}=fixture(),q=go(s,map,{type:'envoy-plan',unit:uid,rival:0,kind:'maps'}),a=travelEnvoys(E,q,map).state,u=a.units.find(x=>x.id===uid);assert(u.held&&!u.envoyMission);assert.equal(a.envoyVisits[0].kind,'maps');
 const automatic=planAutomation(E,s,map,{...DEFAULT_AUTO,envoys:true,allowTrade:true},new Set(),{[uid]:true},20);
 assert(automatic.steps.some(o=>o.type==='trade'||o.type==='envoy-visit'));assert(automatic.state.units.some(x=>x.id===uid));
 const m=G.geometryOf(q).adjacent(q.units.find(x=>x.id===uid).tile).find(k=>G.travelPlan(E,q,map,q.units.find(x=>x.id===uid).tile,{knownOnly:true,maxCost:2}).dist.has(k));assert(m!==undefined);
 const b=go(q,map,{type:'move',unit:uid,tile:m,knownOnly:true});assert(!b.units.find(x=>x.id===uid).envoyMission)
})

test('a reusable diplomat prevents the governor training another just to duplicate their route',()=>{
 const {s,map}=fixture(),city=s.cities[0],choices=productionChoices(E,s,city,[['envoy',G.PROJECTS.envoy]],{train:true}),settings={...DEFAULT_AUTO,production:true,train:true,envoys:true,allowTrade:true,horizon:0};
 assert.equal(chooseDevelopment(E,s,map,choices,settings).choice,null);
});

test('normal play retires envoys as existing scouts; archives and production investment remain intact',()=>{
 const {s,map,uid}=fixture(),v=G.clone(s);v.cities[0].project='envoy';v.cities[0].production=7;v.cities[0].queue=['envoy','builder'];
 const old=G.freeze(v),a=G.directDiplomacyState(old);
 assert.equal(old.units.find(u=>u.id===uid).type,'envoy');assert.equal(a.units.find(u=>u.id===uid).type,'scout');
 assert.equal(a.cities[0].project,'scout');assert.equal(a.cities[0].production,7);assert.deepEqual(a.cities[0].queue,['scout','builder']);
 assert(!a.units.some(u=>u.type==='envoy'));assert(!G.availableProject(a,a.cities[0],'envoy',map));assert.equal(G.directDiplomacyState(a),a);
 assert.equal(a.turn,old.turn);assert.equal(a.nextId,old.nextId);assert.equal(a.gold,old.gold);
});
test('direct court diplomacy requires contact, keeps the same treaty price and grants an exclusive real exchange',()=>{
 const {s,map}=fixture(),v=G.clone(s);v.explored=[v.cities[0].tile,v.rivals[0].cities[0].tile].sort((a,b)=>a-b);
 const a=G.directDiplomacyState(G.freeze(v));assert(G.directTreatyReady(a,0));assert(!G.directTreatyReady(a,1));assert.equal(G.courtOptions(E,a,1).length,0);
 assert(G.transition(E,a,map,{type:'trade',rival:1,kind:'commerce'}).error);
 const treaty=go(a,map,{type:'trade',rival:0,kind:'commerce'});assert.equal(treaty.gold,a.gold-12);
 assert.deepEqual(treaty.units,a.units);assert(G.activeTreaty(treaty.rivals[0]));
 const market=go(treaty,map,{type:'court-exchange',rival:0,kind:'market'});assert.equal(market.gold,treaty.gold+8);assert.equal(market.envoyVisits.length,1);
 assert(G.transition(E,market,map,{type:'court-exchange',rival:0,kind:'maps'}).error);
 const save=G.commit(G.newArchive(s.seed,true),market,true);assert.deepEqual(readSave(saveText(save)),save);
});
test('shared player and rival planner uses direct court orders only when diplomacy is enabled',()=>{
 const {s,map}=fixture(),a=G.directDiplomacyState(s);
 const restricted=planAutomation(E,a,map,{...DEFAULT_AUTO,scouts:false,builders:false,envoys:false,allowTrade:false},new Set(),{},8);
 assert(!restricted.steps.some(o=>o.type==='trade'||o.type==='court-exchange'));
 const auto=planAutomation(E,a,map,{...DEFAULT_AUTO,scouts:false,builders:false,envoys:false,allowTrade:true},new Set(),{},8);
 assert(auto.steps.some(o=>o.type==='trade'));assert(auto.steps.some(o=>o.type==='court-exchange'));assert(!auto.state.units.some(u=>u.type==='envoy'));
 assert(G.rivalPerspective(a,0).directDiplomacy);
});
