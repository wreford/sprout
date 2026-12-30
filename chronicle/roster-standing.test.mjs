import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createEngine} from './engine.js';import * as G from './game-model.js';import {unitOrder,DEFAULT_AUTO,automationEnabled} from './automation.js';import {unitNeedsOrder,pendingOrders} from './turn-review.js';import {rosterUnits} from './map-options.js';import {atlasExpeditionOrder} from './atlas-journey.js';import {endTurn} from './turn-flow.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8')),src=readFileSync(new URL('game.js',import.meta.url),'utf8');
const helper=src.slice(src.indexOf('function currentUnitRoster(){'),src.indexOf('function unitDialog(',src.indexOf('function currentUnitRoster(){')));
const make=new Function('state','G','waits','reviewWaits','isAutoUnit','unitNeedsOrder','rosterUnits',helper+'\nreturn currentUnitRoster()');
const prefs={units:true,cities:false,research:false,threats:false,gold:false};
const go=(s,map,a)=>{const q=G.transition(E,G.freeze(s),map,a);assert.equal(q.error,'',JSON.stringify(a));return q.state};
function fixture(){
 const s=G.newLanding(824201,{id:'sandbox',region:'nile',size:'compact',rivals:1,pace:'marathon',victory:'sandbox'}),map=G.campaignMap(s);let q=G.clone(go(s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id}));
 q.cities[0].production=G.projectCost(E,q,'builder');q=G.clone(go(q,map,{type:'turn'}));
 assert(q.units.some(u=>u.type==='builder'));
 q.explored=map.map(t=>t.i);q.attunedGates=map.filter(t=>t.site).map(t=>t.i);q.gatewayLinks=Object.fromEntries(q.attunedGates.map((k,i)=>[k,G.DIMENSIONS[i%G.DIMENSIONS.length].id]));q.traveler.charge=0;q.arrivalQuestRewarded=true;
 const own=G.owners(q);for(const t of map)if(own[t.i]===0&&G.improvementKinds(E,q,t).length)q.improvements[t.i]=G.improvementKinds(E,q,t)[0];
 const hero=q.units.find(u=>u.type==='traveler').id;
 return {s:go(q,map,{type:'journey',unit:hero,tile:null,mode:'expedition'}),map,hero}
}
const assigned=(s,u)=>automationEnabled(DEFAULT_AUTO,u,Object.fromEntries(s.units.filter(v=>typeof v.autoOrder==='boolean').map(v=>[v.id,v.autoOrder])),s);
function view(s){const waiting=new Set(),quiet=new Set(s.units.filter(u=>assigned(s,u)).map(u=>u.id));return {quiet,roster:make(s,G,()=>waiting,()=>quiet,u=>assigned(s,u),unitNeedsOrder,rosterUnits)}}
test('fully exhausted Atlas, scout and builder remain quiet in both roster and turn queue; explicit pause or wake remains manual',()=>{
 let {s,map,hero}=fixture();const scout=s.units.find(u=>u.type==='scout'),builder=s.units.find(u=>u.type==='builder');assert(scout&&builder);
 assert.equal(atlasExpeditionOrder(E,s,map,s.units.find(u=>u.id===hero)),null);
 for(const u of [scout,builder])assert.equal(unitOrder(E,s,map,u,'balanced',null,DEFAULT_AUTO),null);
 for(let i=0;i<3;i++){const {quiet,roster}=view(s);assert.equal(pendingOrders(s,prefs,quiet,map).count,0);assert.equal(roster('ready').length,0);assert.equal(roster('all').find(r=>r.unit.id===hero).status,'auto');const next=endTurn(E,s,map,{settings:DEFAULT_AUTO,overrides:{},skip:[]});assert(!next.steps.some(a=>[hero,scout.id,builder.id].includes(a.unit)));s=next.state}
 s=go(s,map,{type:'journey-stop',unit:hero});assert(view(s).roster('ready').some(r=>r.unit.id===hero));
 s=go(s,map,{type:'journey',unit:hero,tile:null,mode:'expedition'});assert(!view(s).roster('ready').some(r=>r.unit.id===hero));
 s=go(s,map,{type:'unit-auto',unit:scout.id,enabled:false});assert(view(s).roster('ready').some(r=>r.unit.id===scout.id));
 s=go(s,map,{type:'hold',unit:scout.id});assert(view(s).roster('held').some(r=>r.unit.id===scout.id));s=go(s,map,{type:'wake',unit:scout.id});assert(view(s).roster('ready').some(r=>r.unit.id===scout.id));
 assert.match(src,/case 'next-idle-unit':\{const ready=currentUnitRoster\(\)\('ready'\)/)
});
test('real settling journey reaches a legal tile at zero movement; only that unit is Ready while an ordinary spent soldier is not',()=>{
 let {s,map,hero}=fixture(),q=G.clone(s);for(const project of ['warrior','settler']){q=G.clone(go(q,map,{type:'project',city:q.cities[0].id,project}));q.cities[0].production=G.projectCost(E,q,project);q=G.clone(go(q,map,{type:'turn'}))}
 const u=q.units.find(u=>u.type==='settler'),warrior=q.units.find(u=>u.type==='warrior'),geo=G.geometryOf(q);assert(u&&warrior);
 let arrived=null;
 outer:for(const t of map){if(t.site||G.settlementReason(q,map,t.i))continue;for(const from of geo.adjacent(t.i)){if(['water','mountain'].includes(map[from].terrain))continue;const cost=G.travelCostReader(E,q,map)(from,t.i);if(cost<1||cost>G.movement(u))continue;const draft=G.clone(q);Object.assign(draft.units.find(v=>v.id===u.id),{tile:from,mp:cost});const out=G.transition(E,G.freeze(draft),map,{type:'move',unit:u.id,tile:t.i,settlementRoute:true,knownOnly:true});if(!out.error&&out.state.units.find(v=>v.id===u.id)?.settlementArrived){arrived=out.state;break outer}}}
 assert(arrived);s=go(arrived,map,{type:'fortify',unit:warrior.id,standing:false});const {quiet,roster}=view(s),v=s.units.find(v=>v.id===u.id),w=s.units.find(v=>v.id===warrior.id);assert.equal(v.mp,0);assert.equal(w.mp,0);
 assert.deepEqual(roster('ready').map(r=>r.unit.id),pendingOrders(s,prefs,quiet,map).units.map(r=>r.id));
 assert.deepEqual(roster('ready').map(r=>r.unit.id),[u.id]);assert.equal(roster('all').find(r=>r.unit.id===warrior.id).status,'spent');assert.equal(roster('all').find(r=>r.unit.id===hero).status,'auto');
 const found=go(s,map,{type:'settle',unit:u.id});assert.equal(found.cities.length,s.cities.length+1);assert.equal(view(found).roster('ready').length,0)
});
