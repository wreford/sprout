import test from 'node:test'
import assert from 'node:assert/strict'
import {parseScenario,screen,schema} from './thermal-screen-model.js'
const seed={schema,name:'Fixture',common:{generationMW:80,gridMW:30,computeLimitMW:48,itMW:40,pue:1.1,electricityCADMWh:60,fuelCADGJ:10,boilerEfficiency:.9,discountRate:0,years:20},
 seasons:[{name:'Year',hours:8760,load:1,lakeC:5,returnScreenC:30,heatDemandMW:20}],
 options:Array.from({length:2},(_,i)=>({name:'Option '+i,flowM3s:1,heatTransferMW:28,directFraction:.2,liftSourceMW:15,heatingCOP:4,lossFraction:.1,pumpMW:1,fixedCADm:20,variableCADmPerITMW:.2,annualCADm:.4}))}
const run=x=>screen(parseScenario(JSON.stringify(x)))
test('closes heat and electrical balances and counts supplemental heat once',()=>{
 const s=run(seed),o=s.results[0],r=o.rows[0];
 assert.equal(s.power,48);
 assert.ok(Math.abs(r.heat+r.hp+r.pump-r.delivered-r.lake-r.loss)<1e-9)
 assert.ok(Math.abs(r.delivered-20)<1e-9)
 assert.ok(Math.abs(r.returnC-(5+r.lake/4.18))<1e-9)
 assert.ok(Math.abs(o.pv-(28+20*o.annual))<1e-9)
 assert.equal(o.gate,'Screen exceeded');
})
test('loss of greenhouse leaves lake cooling independent and flags return condition',()=>{
 const x=structuredClone(seed);x.seasons[0].heatDemandMW=0;x.seasons[0].returnScreenC=10
 const o=run(x).results[0],r=o.rows[0];assert.equal(r.hp,0);assert.equal(r.delivered,0);assert.equal(r.lake,45);assert.equal(o.gate,'Screen exceeded')
})
test('unknown values are not zeros and unsafe or incompatible input is rejected',()=>{
 const x=structuredClone(seed);x.options[0].flowM3s=null;
 assert.equal(run(x).results[0].gate,'Not enough data')
 assert.equal(run(x).results[0].pv,null)
 x.options[0].flowM3s=0;assert.equal(run(x).results[0].gate,'Screen exceeded')
 x.common.pue=.9;assert.throws(()=>run(x),/pue/)
 assert.throws(()=>parseScenario('{"schema":"'+schema+'","__proto__":{}}'),/not a supported/)
})
