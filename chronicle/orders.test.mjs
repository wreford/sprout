import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';import * as G from './game-model.js';import {DEFAULT_AUTO,automationEnabled} from './automation.js';
import {endTurn,automaticOrders} from './turn-flow.js';import {pendingOrders,DEFAULT_REMINDERS,newAlarms} from './turn-review.js';import {rosterStatus,rosterUnits} from './map-options.js';import {saveText,readSave} from './world-saves.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const go=(s,map,a)=>{const out=G.transition(E,s,map,a);assert.equal(out.error,'',a.type+': '+out.error);return out.state};
function begin(seed,pace,size='compact'){let s=G.newLanding(seed,{id:'random',pace,size});const map=G.campaignMap(s),u=s.units.find(q=>q.type==='settler');s=go(s,map,{type:'settle',unit:u.id});s=G.clone(s);const c=s.cities[0];s.units.push({id:s.nextId++,type:'builder',tile:c.tile,home:c.id,mp:2});return {s:G.freeze(s),map}}
const standing=(over={},skip=[])=>({settings:{...DEFAULT_AUTO,...over},overrides:{},skip});
for(const pace of ['standard','marathon'])for(const size of ['compact','large'])test('three taps are three turns, and scout and builder act by themselves · '+pace+' '+size,()=>{
 let {s,map}=begin(824201,pace,size);const first=s.turn;let acted=new Set();
 for(let i=1;i<=3;i++){
  const old=s,out=endTurn(E,s,map,standing(),{fresh:i===1});assert.equal(out.error,'');assert.equal(out.state.turn,first+i);assert.equal(out.closing.turn,first+i-1);
  for(const a of out.steps)acted.add(old.units.find(u=>u.id===a.unit)?.type);
  assert(out.steps.every(a=>['move','improve'].includes(a.type)),'only the delegated orders');s=out.state;
 }
 assert(acted.has('scout'));assert(acted.has('builder'));
});
test('a turn with Auto is exactly the same legal orders played one at a time, never repeated',()=>{
 const {s,map}=begin(23151,'standard'),auto=standing({research:true,production:true}),out=endTurn(E,s,map,auto);
 let hand=s;const first=automaticOrders(E,hand,map,auto);for(const a of first.steps)hand=go(hand,map,a);hand=go(hand,map,{type:'turn'});
 const second=automaticOrders(E,hand,map,auto);for(const a of second.steps)hand=go(hand,map,a);
 assert.deepEqual(out.state,hand);assert.deepEqual(out.steps,[...first.steps,...second.steps]);
 const again=endTurn(E,out.state,map,auto,{fresh:false}),spent=automaticOrders(E,out.state,map,auto);
 assert.equal(again.closing,out.state,'orders already given this turn are not given again');
 for(const a of spent.steps)assert(out.state.units.find(u=>u.id===a.unit)?.mp>0);
 assert.deepEqual(endTurn(E,s,map,null).state,go(s,map,{type:'turn'}));
});
test('hand-given orders, skipped units and purchases are left alone',()=>{
 const {s,map}=begin(19681,'standard'),scout=s.units.find(u=>u.type==='scout'),city=s.cities[0];let q=go(s,map,{type:'project',city:city.id,project:'scout'});
 const out=endTurn(E,q,map,standing({research:true,production:true},[scout.id]));
 assert(!automaticOrders(E,q,map,standing({},[scout.id])).steps.some(a=>a.unit===scout.id));
 assert.equal(out.closing.units.find(u=>u.id===scout.id).tile,scout.tile);assert.equal(out.closing.cities[0].project,'scout');assert(out.closing.gold>=q.gold);
 assert(!out.steps.some(a=>['buy','upgrade-unit','trade'].includes(a.type)));
 assert(!automaticOrders(E,q,map,{settings:DEFAULT_AUTO,overrides:{[scout.id]:false}}).steps.some(a=>a.unit===scout.id));
});
test('an idle automatic unit is skipped quietly and tried again when it has something to do',()=>{
 const {s,map}=begin(824201,'standard'),scout=s.units.find(u=>u.type==='scout'),all=G.clone(s);all.explored=map.map(t=>t.i);
 let out=endTurn(E,G.freeze(all),map,standing({builders:false}));assert(!out.steps.length);assert.equal(out.state.units.find(u=>u.id===scout.id).held,undefined);
 const news=G.clone(out.state);news.explored=G.around(news.units.find(u=>u.id===scout.id).tile,1);
 out=endTurn(E,G.freeze(news),map,standing({builders:false}));assert(out.steps.some(a=>a.unit===scout.id));
});
test('Wait holds through turns, a saved file and a branch, until woken or ordered',()=>{
 let {s,map}=begin(824201,'marathon');const scout=s.units.find(u=>u.type==='scout'),builder=s.units.find(u=>u.type==='builder'),auto=standing();
 s=go(s,map,{type:'hold',unit:scout.id});assert(G.transition(E,s,map,{type:'hold',unit:scout.id}).error);
 const from=s.units.find(u=>u.id===scout.id).tile;
 for(let i=0;i<3;i++){const out=endTurn(E,s,map,auto);assert(!out.steps.some(a=>a.unit===scout.id));s=out.state;assert(!pendingOrders(s,DEFAULT_REMINDERS,new Set(),map).units.some(u=>u.id===scout.id))}
 let u=s.units.find(q=>q.id===scout.id);assert.equal(u.tile,from);assert(u.held);assert(u.mp>0);assert.equal(rosterStatus(u,new Set(),()=>true),'held');assert.deepEqual(rosterUnits(s.units,new Set(),()=>false,'held').map(r=>r.unit.id),[scout.id]);
 assert(!automationEnabled(auto.settings,u,{[u.id]:true},s));
 const archive=G.commit(G.newArchive(824201),s),back=readSave(saveText(archive));assert(G.current(back).units.find(q=>q.id===scout.id).held);
 const branch=G.fork(back,0,back.branches[0].history.length-1);let there=G.current(branch);there=go(there,map,{type:'wake',unit:scout.id});assert(!there.units.find(q=>q.id===scout.id).held);assert(G.current(back).units.find(q=>q.id===scout.id).held,'the other branch still holds');
 assert.equal(there.units.find(q=>q.id===scout.id).mp,u.mp);assert(endTurn(E,there,map,auto).steps.some(a=>a.unit===scout.id),'woken, it goes back to Auto');
 const step=[...G.travelPlan(E,s,map,u.tile,{maxCost:u.mp,knownOnly:true}).dist.keys()].find(k=>k!==u.tile);
 assert(!go(s,map,{type:'move',unit:u.id,tile:step,knownOnly:true}).units.find(q=>q.id===u.id).held,'an order wakes it');
 assert(s.units.every(q=>q.id===scout.id||!q.held));assert(builder);
});
test('a wait saved the old way lasts only for its own turn and never becomes a hold',()=>{
 const {s,map}=begin(824201,'standard'),scout=s.units.find(u=>u.type==='scout');
 assert.equal(pendingOrders(s,DEFAULT_REMINDERS,new Set([scout.id]),map).units.some(u=>u.id===scout.id),false);
 const out=endTurn(E,s,map,null);assert.equal(out.state.units.find(u=>u.id===scout.id).held,undefined);assert(pendingOrders(out.state,DEFAULT_REMINDERS,new Set(),map).units.some(u=>u.id===scout.id));
});
test('waiting stays quiet, but a new enemy nearby is announced once and city warnings always show',()=>{
 let {s,map}=begin(824201,'standard');const scout=s.units.find(u=>u.type==='scout');s=G.clone(go(s,map,{type:'hold',unit:scout.id}));
 const near=G.clone(s),c=near.cities[0];near.rivals[0].war=true;near.rivals[0].units=[{id:9001,type:'warrior',tile:G.adjacent(scout.tile).find(k=>near.explored.includes(k)),mp:2,hp:100}];
 assert.deepEqual(newAlarms(s,near).map(u=>u.id),[scout.id]);assert.deepEqual(newAlarms(near,near),[]);
 const p=pendingOrders(near,DEFAULT_REMINDERS,new Set(near.units.map(u=>u.id)),map);assert(!p.units.length);assert(p.threats.some(t=>t.id===c.id));
});
test('what is left to Auto never asks for attention; everything else still does',()=>{
 const {s:now,map}=begin(824201,'standard'),s=G.clone(now),c=s.cities[0];c.project=null;const quiet=new Set([...s.units.map(u=>u.id),'city:'+c.id,'research']);
 assert.equal(pendingOrders(s,DEFAULT_REMINDERS,quiet,map).count,0);const p=pendingOrders(s,DEFAULT_REMINDERS,new Set(),map);assert(p.research);assert(p.cities.length);assert(p.units.length);
});
