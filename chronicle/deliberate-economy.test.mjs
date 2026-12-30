import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as G from './game-model.js'
import {createEngine} from './engine.js'
import {watchStart} from './watch-model.js'
import {beginSaga,advanceSaga,openSagaChapter} from './saga-engine.js'
const source=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(source)
const cfg={id:'sandbox',region:'nile',size:'compact',pace:'marathon',rivals:2,culture:true,openingPace:1,expandedWorks:1,expandedArms:1}
const go=(s,map,action,e=E)=>{const r=G.transition(e,s,map,action);assert.equal(r.error,'');return r.state}
function fixture(){const l=G.newLanding(824201,cfg),map=G.campaignMap(l),s=G.clone(go(l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id}));s.campaign={version:2,freeplay:true};s.arrivalQuestRewarded=true;s.gold=10000;s.science=0;s.techs=['irrigation','masonry','writing','metallurgy'];s.research=null;s.researchInsights={};s.cities[0].project='foundry';s.cities[0].production=7;return {s:G.freeze(s),map}}
test('Sprout pricing preserves first two city foundations, caps coordination and adds bounded complexity',()=>{
 for(const cities of [0,1,2,3,6,12,20])for(const tier of [1,2,3,5,38])assert.equal(E.runPolicy('deliberate-research-cost',[56,cities,tier]),Math.ceil(56*(4+Math.min(10,Math.max(0,cities-2))+Math.min(3,Math.max(0,tier-2)))/4))
 const {s}=fixture(),t=G.techById('architecture'),base=G.researchQuote(E,s,t).base,earned={saving:12,tile:1,turn:1},marked={...s,deliberateEconomy:1,cities:Array(12).fill(s.cities[0]),researchInsights:{[t.id]:earned}},q=G.researchQuote(E,marked,t)
 assert.equal(q.base,Math.ceil(base*3.75));assert.equal(q.saving,Math.round(earned.saving*q.base/E.run('research-cost',t.tier)));assert.equal(q.cost,q.base-q.saving)
 assert.deepEqual(G.researchQuote(E,s,G.techById('irrigation')),G.researchQuote(E,{...s,deliberateEconomy:1},G.techById('irrigation')))
})
test('ordinary building cost curve applies to quote, actual bulk purchase and deterministic forecast, not units or wonders',()=>{
 const {s,map}=fixture(),marked=G.freeze({...s,deliberateEconomy:1});for(const [key,p] of Object.entries(G.PROJECTS)){const prior=G.projectCost(E,s,key);assert.equal(G.projectCost(E,marked,key),G.ordinaryBuilding(key)?prior+2*Math.max(0,prior-66):prior)}
 assert.equal(G.projectCost(E,marked,'granary'),48);assert.equal(G.projectCost(E,marked,'workshop'),66);assert.equal(G.projectCost(E,marked,'foundry'),138)
 const c=marked.cities[0];assert.equal(G.rushPrice(E,marked,c),2*(138-7));const plan=G.bulkOrderPlan(E,marked,map,'buildings',0),q=plan.orders.find(x=>x.id===c.id&&x.target==='foundry');assert(q);assert.equal(q.cost,G.rushPrice(E,marked,c));const r=G.transition(E,marked,map,{type:'bulk-order',kind:'buildings',reserve:0,quote:G.bulkOrderQuote(plan)});assert.equal(r.error,'');assert(r.state.cities[0].buildings.includes('foundry'));assert.equal(r.state.gold,marked.gold-plan.total)
 const d=G.clone(marked);for(const rival of d.rivals){rival.defeated=true;rival.cities=[];rival.units=[]}d.cities[0].production=G.projectCost(E,d,'foundry')-1;const p=G.forecastDevelopment(E,G.freeze(d),map,[],1),actual=go(G.freeze(d),map,{type:'turn'});assert(p.state.cities[0].buildings.includes('foundry'));assert(actual.cities[0].buildings.includes('foundry'));assert.equal(p.state.cities[0].production,actual.cities[0].production)
})
test('marked CPU perspective quotes same rule, actual marked economy and research forecast agree',()=>{
 const {s,map}=fixture(),marked=G.freeze({...s,deliberateEconomy:1}),p=G.rivalPerspective(marked,0),legacy=G.rivalPerspective(s,0),t=G.techById('architecture');assert.equal(p.deliberateEconomy,1);assert.equal(legacy.deliberateEconomy,undefined);assert(G.researchQuote(E,p,t).cost>G.researchQuote(E,legacy,t).cost);assert(G.projectCost(E,p,'foundry')>G.projectCost(E,legacy,'foundry'))
 const d=G.clone(marked);for(const rival of d.rivals){rival.defeated=true;rival.cities=[];rival.units=[]}d.techs=['irrigation','masonry','currency','writing'];d.research='architecture';d.science=G.researchQuote(E,d,t).cost-1;const actual=go(G.freeze(d),map,{type:'turn'}),forecast=G.forecastDevelopment(E,G.freeze(d),map,[],1).state;assert(actual.techs.includes(t.id));assert.deepEqual(actual.techs,forecast.techs);assert.equal(actual.science,forecast.science)
})
test('unmarked replay retains exact legacy rules, fresh Watch and next chapter alone opt in',async()=>{
 const {s,map}=fixture(),oldSource=source.replace(/-- Deliberate economy v1:[\s\S]*?deliberate-building-cost : \[base \| base \+ \(2 \* \(\(base - 66\) max 0\)\)\]\n/,''),oldEngine=await createEngine(oldSource);assert.equal(oldEngine.words?.includes?.('deliberate-research-cost')||false,false);assert.equal(JSON.stringify(go(s,map,{type:'turn'})),JSON.stringify(go(s,map,{type:'turn'},oldEngine)))
 assert.equal(watchStart(E,824201,{scenario:{...cfg,deliberateEconomy:1}}).state.deliberateEconomy,1);assert.equal(watchStart(E,824201,{scenario:cfg}).state.deliberateEconomy,undefined)
 const a=beginSaga(G,G.newArchive(824201,true,cfg),{parallel:true,duration:'micro',profile:4}).archive,q=G.clone(G.current(a));q.units=q.units.filter(u=>u.type!=='traveler');q.victory='Defeat · lost';const next=advanceSaga(G,E,G.commit(a,G.freeze(q)),{evacuate:true,deliberateEconomy:1});assert.equal(next.error,'');assert.equal(G.current(next.archive).deliberateEconomy,1);assert.equal(G.current(openSagaChapter(G,next.archive,'stranded').archive).deliberateEconomy,undefined)
})
