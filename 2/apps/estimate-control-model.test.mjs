import test from 'node:test';import assert from 'node:assert/strict';
import {fresh} from '../demo/demo.js';
import {priceAssembly,estimateTotals,compareQuote,controlModel,forecastReview,draftReview} from './estimate-control-model.js';
const line={mode:'assembly',description:'Concrete placement',unit:'m3',quantity:100,basis:'Illustrative takeoff & local assumed rates',production:10,workers:4,labourRate:80,machines:1,equipmentRate:120,materialPerUnit:1.05,materialRate:150,otherRate:2,factor:1.1};
test('assembly production is traceable, labour factor only applies to labour hours',()=>{
 const p=priceAssembly(line);assert.equal(p.hours,44);assert.equal(p.equipmentHours,10);assert.equal(p.labour,3520);assert.equal(p.equipment,1200);assert.equal(p.materials,15750);assert.equal(p.other,200);assert.equal(p.direct,20670);
 assert.ok(priceAssembly({...line,production:0}).error);assert.ok(priceAssembly({...line,workers:1.5}).error);assert.ok(priceAssembly({...line,labourRate:''}).error);assert.ok(priceAssembly({...line,basis:''}).error);
 assert.equal(priceAssembly({mode:'unit',description:'Bolt',unit:'ea',quantity:20,rate:10,basis:'Quote'}).direct,200);
});
test('totals and quotes compare explicit common basis',()=>{
 const t=estimateTotals([line],{indirect:10,markup:5,contingency:8});assert.equal(t.indirect,2067);assert.equal(t.markup,1136.85);assert.equal(t.contingency,1909.91);assert.equal(t.total,25783.76);
 const q={vendor:'Supplier A',basis:'Quote 12, missing freight',quantity:100,unit:'m3',amount:19000,add:1000,deduct:500};
 assert.equal(compareQuote(q,t.priced[0]).equivalent,19500);assert.equal(compareQuote(q,t.priced[0]).delta,-1170);assert.ok(compareQuote({...q,unit:'t'},t.priced[0]).error);assert.ok(compareQuote({...q,quantity:50},t.priced[0]).error);assert.equal(compareQuote({...q,quantity:50,linear:true},t.priced[0]).equivalent,39000);
 assert.ok(estimateTotals([line,{...line,production:''}],{}).error)
});
test('cost review excludes references, does not use invoices as actual cost or approve budget',()=>{
 const db=fresh();const c=controlModel(db,'harbour-island','harbour-island-tunnel.1','2027-04-19');assert.ok(c.budget>0);assert.ok(c.primary.length);assert.ok(c.ledger.references>0);assert.equal(c.projectForecast,null);
 const t=estimateTotals([line],{}),input={actual:10000,actualBasis:'Illustrative actual cost report',etcMode:'assembly',assemblyRemaining:true,etcBasis:'Remaining placement only',budgetDelta:100,revisionBasis:'For review',reserve:500,draw:200};
 const f=forecastReview(input,t,c);assert.equal(f.eac,30670);assert.equal(f.revised,c.budget+100);assert.equal(f.reserveAfter,300);assert.ok(forecastReview({...input,actual:''},t,c).error);assert.ok(forecastReview({...input,assemblyRemaining:false},t,c).error);assert.ok(forecastReview({...input,draw:600},t,c).error);
 const d=draftReview({id:'review-test',project:'harbour-island',control:c,lines:[line],percentages:{},quotes:[],input,reviewer:'Reviewer',owner:'Owner',due:'2027-04-20',date:'2027-04-19',title:'Review concrete',notes:'No approval'});assert.equal(d.kind,'estimate-control');assert.equal(d.status,'Open');assert.equal(d.estimateControl.forecast.eac,30670);assert.equal(d.wbs,c.scope.node.id);assert.ok(d.links.includes(c.scope.node.id));
 const next=draftReview({id:'review-next',prior:d,project:'harbour-island',control:c,lines:[line],percentages:{},quotes:[],input:null,reviewer:'Reviewer',owner:'Owner',due:'2027-04-20',date:'2027-04-19',title:'Revise concrete',notes:'No approval'});assert.equal(next.estimateControl.prior,d.id);assert.equal(next.from,d.id);
});
import {context,makeMeasure,makeClaim,reviewClaim,MEASURES,CLAIMS} from '../host/quantity-progress-model.js';
import {remainingLabourLine} from './estimate-control-model.js';
test('shared progress claims are exact-scope, as-of accepted and never posted as actuals',()=>{
 const db=fresh(),project='harbour-island',ctx=context(db,project),pkg='harbour-island-tunnel.1',act='activity-hi-tunnel-tube';
 const m=makeMeasure(ctx,{title:'Installed tube units',package:pkg,activity:act,planned:20,unit:'ea',basis:'Illustrative measurement',steps:[{title:'Installed',weight:100}],budget:20000,labourRate:100,equipmentRate:200},'measure-scope','Reviewer','2027-04-10');
 const base=makeClaim(ctx,m,{date:'2027-04-12',step:'step-1',quantity:4,hours:8,crew:'Crew',equipmentHours:3,equipment:'Plant',note:'Measured work'},'claim-scope','Reporter');
 let claim=reviewClaim(ctx,m,base,'quantity','Accepted','Reviewer','2027-04-13','Verified units');
 claim=reviewClaim(ctx,m,claim,'hours','Accepted','Reviewer','2027-04-13','Verified hours');
 claim=reviewClaim(ctx,m,claim,'equipment','Accepted','Reviewer','2027-04-13','Verified plant');
 const later={...claim,id:'claim-later',quantity:2,hours:4,equipmentHours:1,quantityReview:{date:'2027-04-20'},hoursReview:{date:'2027-04-20'},equipmentReview:{date:'2027-04-20'}};
 const stray={...claim,id:'claim-wrong-wbs',package:'harbour-island-towers.2'};
 db[MEASURES]=[m,{...m,id:'different-measure',package:'harbour-island-towers.2'}];db[CLAIMS]=[claim,later,stray];
 const c=controlModel(db,project,pkg,'2027-04-19');assert.equal(c.progress.length,1);const p=c.progress[0];assert.equal(p.info.acceptedHours,8);assert.equal(p.info.acceptedEquipment,3);assert.equal(p.info.earnedQuantity,4);assert.equal(p.info.earnedValue,4000);assert.equal(p.info.labourCost,800);assert.equal(p.info.directCost,1400);assert.deepEqual(p.evidence.map(r=>r.id),['claim-scope']);
 const item=remainingLabourLine(p);assert.equal(item.quantity,32);assert.equal(item.rate,100);assert.equal(priceAssembly(item).direct,3200);
 const input={actual:'',actualBasis:'No posted ledger',etcMode:'assembly',assemblyRemaining:true,etcBasis:'Remaining'};assert.ok(forecastReview(input,estimateTotals([item],{}),c).error);
 const opts={id:'test-progress-review',project,control:c,lines:[item],percentages:{},quotes:[],input:null,reviewer:'Reviewer',owner:'Owner',due:'2027-04-20',date:'2027-04-19',title:'Review',notes:'No approval'};
 const r=draftReview(opts);assert.ok(r.links.includes(m.id));assert.deepEqual(r.estimateControl.progressSources,[m.id]);assert.throws(()=>draftReview({...opts,lines:[item,item]}),/already included/);
 const shifted=controlModel(db,project,pkg,'2027-04-21');assert.throws(()=>draftReview({...opts,control:shifted}),/sample changed/);
});
