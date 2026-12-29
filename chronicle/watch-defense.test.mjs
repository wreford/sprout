import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {watchStart,watchDefense,watchReadiness} from './watch-model.js';
const source=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(source);
function field(){
 const {state,map}=watchStart(E,824199,{scenario:{id:'random',size:'compact',pace:'marathon',openingPace:1,rivals:2,victory:'sandbox'}});
 const s=G.clone(state),c=s.cities[0],tile=G.geometryOf(s).adjacent(c.tile).find(k=>map[k].terrain!=='water'&&map[k].terrain!=='mountain');
 s.gold=180;s.units=s.units.filter(u=>!G.isMilitary(u));s.turn=30;s.techs=['pottery','masonry'];s.explored=[...new Set([...s.explored,tile])];
 for(const r of s.rivals){r.war=false;r.units=[];r.treaty=0;r.peaceUntil=0}
 s.rivals[0].units=[{id:900,type:'warrior',tile,hp:100,mp:2},{id:901,type:'warrior',tile,hp:100,mp:2}];
 c.pop=3;c.project=null;c.production=0;c.queue=[];c.buildings=[];
 return {s,c,map,tile};
}
test('Watch readiness uses observed unallied neighboring forces, not hidden army data or distant war',()=>{
 const {s,c,map,tile}=field();const order=watchReadiness(E,s,map);
 assert.equal(order.city,c.id);assert(G.MILITARY[order.project]);assert.equal(order.type,'project');
 const out=G.transition(E,s,map,order);assert.equal(out.error,'');assert.equal(out.state.gold,s.gold);
 assert.equal(watchReadiness(E,out.state,map),null,'Do not interrupt a current order');
 s.explored=s.explored.filter(k=>k!==tile);assert.equal(watchReadiness(E,s,map),null);
 s.explored.push(tile);s.rivals[0].treaty=10;assert.equal(watchReadiness(E,s,map),null);
 s.rivals[0].treaty=0;s.rivals[0].peaceUntil=s.turn+3;assert.equal(watchReadiness(E,s,map),null);
 s.rivals[0].peaceUntil=0;s.cities[0].queue=['builder'];assert.equal(watchReadiness(E,s,map),null);
});
test('Emergency Watch legally suspends its own work, resumes it after reinforcement, and preserves other queue entries',()=>{
 const {s,c,map}=field();s.rivals[0].war=true;c.project='granary';c.queue=['builder','workshop'];c.production=5;
 const old=G.freeze(s),q=watchDefense(E,old,map),city=q.state.cities[0];assert(G.MILITARY[city.project]);assert.equal(q.actions[0].type,'project');
 assert.deepEqual(city.queue,['granary','builder','workshop']);assert(q.actions.some(o=>o.type==='buy'));
 const price=G.rushPrice(E,old,{...c,project:city.project});assert.equal(q.state.gold,old.gold-price);assert(q.state.gold>=25);
 assert.equal(old.cities[0].project,'granary');assert.deepEqual(old.cities[0].queue,['builder','workshop']);
 // Real completion follows the legal production and turn path.
 const quiet=G.clone(q.state);quiet.rivals.forEach(r=>{r.war=false;r.units=[]});
 const next=G.transition(E,G.freeze(quiet),map,{type:'turn'});assert.equal(next.error,'');assert(next.state.units.some(u=>u.type===city.project));
 assert.equal(next.state.cities[0].project,'granary');assert.deepEqual(next.state.cities[0].queue,['builder','workshop']);
});
test('Emergency policy never spends on one-turn completion, never exceeds the reserve or displaces committed troops',()=>{
 const {s,c,map}=field();s.rivals[0].war=true;c.project='warrior';c.production=G.projectCost(E,s,'warrior')-1;
 let q=watchDefense(E,s,map);assert.deepEqual(q.actions,[]);assert.equal(q.state.gold,s.gold);
 c.production=0;s.gold=26;q=watchDefense(E,s,map);assert.deepEqual(q.actions,[]);assert.equal(q.state.cities[0].project,'warrior');
 c.project='granary';c.queue=['builder','workshop','scout','builder','scout'];q=watchDefense(E,s,map);assert.equal(q.state,s);
});
test('No mobilization with sufficient nearby healthy troops, no known hostile units, or no war',()=>{
 const {s,c,map,tile}=field();assert.equal(watchDefense(E,s,map).state,s);s.rivals[0].war=true;
 s.units.push({id:801,type:'warrior',tile:c.tile,hp:100,mp:2},{id:802,type:'warrior',tile:c.tile,hp:100,mp:2});assert.equal(watchDefense(E,s,map).state,s);
 s.units=[];s.explored=s.explored.filter(k=>k!==tile);assert.equal(watchDefense(E,s,map).state,s);
});
test('Sprout readiness and defense priorities agree with interpreter and compiled engine',async()=>{
 const ref=await createEngine(source,{reference:true,aot:false});for(const [word,argv] of [['watch-readiness-need',[5,2,2]],['watch-defense-need',[3,1,60,2]],['watch-defense-value',[34,30,1,1,30]]])assert.equal(E.runPolicy(word,argv),ref.runPolicy(word,argv));
});
