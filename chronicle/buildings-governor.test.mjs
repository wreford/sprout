import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {ordinaryBuilding} from './ordinary-building.js';
import {DEFAULT_AUTO,citySettings,cityAdvisor,planAutomation,automationReadiness,automationAssigned,developmentAgenda} from './automation.js';
import {endTurn} from './turn-flow.js';
import {pendingOrders} from './turn-review.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
function fixture(){
 const landing=G.newLanding(824201,{id:'gateway',size:'compact',region:'nile',rivals:2,victory:'sandbox',expandedWorks:1,mountainPass:1}),map=G.campaignMap(landing),founded=G.transition(E,landing,map,{type:'settle',unit:landing.units.find(u=>u.type==='settler').id});assert.equal(founded.error,'');const s=G.clone(founded.state),c=s.cities[0];s.techs=G.ALL_TECHS.map(t=>t.id);s.gold=300;c.pop=5;c.project=null;c.buildings=[];c.queue=[];s.rivals.forEach(r=>{r.war=false;r.treaty=false;r.explored=map.map(t=>t.i)});return {s,map,c};
}
const config=(c,extra={})=>({...DEFAULT_AUTO,horizon:0,focus:'wonders',cityGovernors:{[c.id]:{mode:'buildings',focus:'wonders',spendCap:200}},...extra});
const freeze=s=>G.freeze(G.clone(s));
test('ordinary catalogue excludes deliberate strategic commitments, keeps local coastal buildings',()=>{
 for(const k of ['granary','workshop','harbor','lighthouse','watermill','library','schoolhouse'])assert(ordinaryBuilding(G.PROJECTS[k]),k);
 for(const k of ['warrior','settler','builder','pyramid','celestial','fairtown','collegetown','watchtown','mountain-pass','lanterns','partsexchange','researchinstitute'])assert(!ordinaryBuilding(G.PROJECTS[k]),k);
});
test('real governor and advisor rank only ordinary buildings, no gold/district/unit spending, explicit unit auto independent',()=>{
 const {s,map,c}=fixture(),settings=config(c,{allowTrade:true,train:true,trainMilitary:true,military:true,attack:true,patrol:true,treasuryReserve:0}),local=citySettings(settings,c),before=JSON.stringify(s);
 assert.equal(local.production,true);assert.equal(local.governorSpendCap,0);assert.equal(local.buildingsOnly,true);assert.equal(local.train,false);assert.equal(local.military,false);
 const advice=cityAdvisor(E,freeze(s),map,c,settings),plan=planAutomation(E,freeze(s),map,settings);
 assert(advice.development.alternatives.length);assert(advice.development.alternatives.every(x=>ordinaryBuilding(G.PROJECTS[x.key])));
 assert.equal(plan.steps.filter(x=>x.type==='project').length,1);assert.equal(plan.steps.find(x=>x.type==='project').project,advice.development.choice.key);assert(ordinaryBuilding(G.PROJECTS[plan.state.cities[0].project]));
 assert(!plan.steps.some(x=>x.type==='work-policy'||x.unit||x.type==='trade'||x.autoBudget?.cost>0));assert(plan.state.gold>=s.gold);assert.equal(JSON.stringify(s),before);
 const scout=s.units.find(u=>u.type==='scout');assert(scout);assert(!automationAssigned(settings,scout,{},s));assert(automationAssigned(settings,scout,{[scout.id]:true},s));
 assert(developmentAgenda(E,freeze(s),map,settings).cities[0].plan.alternatives.every(x=>ordinaryBuilding(G.PROJECTS[x.key])));
});
test('manual wonder, unit queue and repeat standing orders override Buildings only exactly',()=>{
 const {s,map,c}=fixture(),settings=config(c);
 for(const p of ['pyramid','settler']){const n=G.clone(s);n.cities[0].project=p;assert(G.availableProject(n,n.cities[0],p,map));const plan=planAutomation(E,freeze(n),map,settings);assert.equal(plan.state.cities[0].project,p);assert(!plan.steps.some(o=>o.type==='project'));assert.equal(cityAdvisor(E,freeze(n),map,n.cities[0],settings).committed,p)}
 const queued=G.clone(s);queued.cities[0].queue=['settler','pyramid'];const q=planAutomation(E,freeze(queued),map,settings);assert.deepEqual(q.state.cities[0].queue,['settler','pyramid']);assert(!q.steps.some(o=>o.type==='project'));assert.equal(cityAdvisor(E,freeze(queued),map,queued.cities[0],settings).committed,'settler');
 const repeat=G.clone(s);repeat.cities[0].repeatProject='warrior';assert(!planAutomation(E,freeze(repeat),map,settings).steps.some(o=>o.type==='project'));
 const turned=endTurn(E,freeze(queued),map,{settings,overrides:{},skip:[]});assert.equal(turned.error,'');assert.equal(turned.state.cities[0].project,'settler');assert.deepEqual(turned.state.cities[0].queue,['pyramid']);
});
test('actual finishing turn selects another ordinary building, full catalog waits quietly and never chooses a wonder',()=>{
 const {s,map,c}=fixture(),settings=config(c);s.units=[];s.cities[0].production=1000;
 const n=endTurn(E,freeze(s),map,{settings,overrides:{},skip:[]});assert.equal(n.error,'');assert(n.state.cities[0].buildings.length>0);assert(n.state.cities[0].buildings.every(k=>ordinaryBuilding(G.PROJECTS[k])));assert(ordinaryBuilding(G.PROJECTS[n.state.cities[0].project]));
 const done=G.clone(s);done.cities[0].buildings=Object.entries(G.PROJECTS).filter(([,p])=>ordinaryBuilding(p)).map(([k])=>k);
 assert(G.availableProject(done,done.cities[0],'pyramid',map));const empty=planAutomation(E,freeze(done),map,settings);assert(!empty.steps.length);assert.equal(empty.state.cities[0].project,null);
 assert.equal(automationReadiness(E,freeze(done),map,settings).canRun,false);assert.match(cityAdvisor(E,freeze(done),map,done.cities[0],settings).rationale,/Waiting/);
 const quiet=new Set(['city:'+c.id]);assert.equal(pendingOrders(done,undefined,quiet,map).cities.length,0);
});
