import {test} from 'node:test';import assert from 'node:assert/strict';
import {fresh} from '../demo/demo.js';
import {buildTurnover,KINDS,filterTurnover,createTurnoverAction} from './turnover-model.js';
const db=fresh(),rows=KINDS.flatMap(k=>(db[k]||[]).map(r=>({...r,kind:k})));
const m=buildTurnover(rows,'harbour-island');
test('real project: all nine existing system boundaries and 70 controlling activities are indexed, not duplicated',()=>{
 assert.equal(m.top.length,9);assert.equal(m.top.reduce((n,r)=>n+m.report(r.id).laneCounts.construction.total,0),70);
 const tunnel=m.report('harbour-island-tunnel');assert.equal(tunnel.laneCounts.dossier.total,55);assert.equal(tunnel.laneCounts.dossier.recorded,27);
 assert.equal(tunnel.laneCounts.testing.total,10);assert.equal(tunnel.laneCounts.construction.total,12);
 assert(tunnel.items.some(x=>x.record.id==='requirement-hi-01'&&x.lane==='verification'));
 const airfield=m.report('harbour-island-airfield');assert.equal(airfield.laneCounts.dossier.total,0);assert(airfield.gaps.some(g=>g.includes('handover deliverables')));
 assert(m.unassigned.some(x=>x.record.id==='punch-hi-01'));assert.equal(m.unassigned.length,7);
 assert(m.ownerFor('hi-tower-t2').includes('towers'));
});
test('unrelated projects and duplicate identities excluded; no transitive shared-contract contamination',()=>{
 const p='p',r=(kind,id,rest={})=>({kind,id,project:p,...rest});
 const input=[r('wbs',p,{type:'Project'}),r('wbs','a',{parent:p,type:'WBS'}),r('wbs','b',{parent:p,type:'WBS'}),r('activities','actA',{wbs:'a',pct:100}),r('activities','actB',{wbs:'b',pct:''}),r('requirements','req',{verify:'Test',status:'Met',have:'',links:'actA'}),r('commitments','contract',{wbs:'a',status:'Committed'}),r('deliverables','bdoc',{status:'Accepted',reviewReference:'ref',reviewedBy:'reviewer',activity:'actB',links:'contract'}),r('punch','punch1',{title:'A scope, looks similar',status:'Open'}),r('actions','A1',{status:'Open',links:'req'}),r('actions','A2',{status:'Open',links:'A1'}),r('requirements','wrong',{project:'other',links:'actA'}),r('requirements','dup',{links:'actA'}),r('requirements','dup',{links:'actB'})];
 const i=buildTurnover(input,p),a=i.report('a'),b=i.report('b');assert.equal(a.laneCounts.dossier.total,0);assert.equal(b.laneCounts.dossier.recorded,1);assert.equal(a.laneCounts.testing.unknown,1);assert.equal(b.laneCounts.construction.unknown,1);assert(a.items.some(x=>x.record.id==='A1'));assert(!a.items.some(x=>x.record.id==='A2'));assert(!a.items.some(x=>x.record.id==='wrong'));assert(i.unassigned.some(x=>x.record.id==='punch1'));assert.deepEqual(i.ambiguous,['dup']);
});
test('planning detail is context; issued/approved document/contract not a release; followup only action',()=>{
 const r=m.report('harbour-island-tunnel');assert(r.items.some(x=>x.record.kind==='milestones'&&x.record.planningDetail&&x.state==='context'));
 assert(r.items.some(x=>x.record.kind==='commitments'&&x.record.status==='Committed'&&x.state==='context'));
 const filtered=filterTurnover(r.items,{lane:'dossier',state:'recorded'});assert.equal(filtered.length,27);
 const a=createTurnoverAction({scope:r.scope,project:'harbour-island',owner:'Casey',due:'2027-04-23',note:'Review dossier',id:'action-turnover-test'});assert.equal(a.status,'Open');assert.equal(a.links,'harbour-island-tunnel');
 assert.throws(()=>createTurnoverAction({scope:r.scope,project:'harbour-island',owner:'Casey',due:'2027-02-30',note:'Review dossier',id:'action-turnover-test'}));
});
import {context as quantityContext,makeMeasure,makeClaim,reviewClaim,MEASURES,CLAIMS} from './quantity-progress-model.js';
test('quantity context uses canonical accepted weighted credit scoped by exact WBS; handover gates unchanged',()=>{
 const project='harbour-island',date='2027-04-19',who='Reviewer',ctx=quantityContext(db,project),act=ctx.byAct.get('activity-hi-t2-structure');
 const measure=makeMeasure(ctx,{title:'Review frames',package:act.wbs,activity:act.id,unit:'each',planned:20,basis:'Illustrative takeoff',steps:[{title:'Installed',weight:80},{title:'Inspected',weight:20}]},'turnover-measure-test',who,date);
 let claim=makeClaim(ctx,measure,{date,step:'step-1',quantity:12,hours:48,crew:'Structure',note:'Illustrative daily work'},'turnover-claim-test',who);
 claim=reviewClaim({...ctx,claims:[claim]},measure,claim,'quantity','Accepted',who,date,'Independent quantity review');
 const withQty=buildTurnover([...rows,{...measure,kind:MEASURES},{...claim,kind:CLAIMS},{...claim,id:'outside-project',project:'other',kind:CLAIMS}],project);
 const tower=withQty.report('harbour-island-towers'),section=withQty.report(act.wbs),tunnel=withQty.report('harbour-island-tunnel');
 assert.equal(tower.quantities.length,1);assert.equal(section.quantities.length,1);assert.equal(tunnel.quantities.length,0);
 assert.equal(tower.quantities[0].progress.percent,48);assert.equal(tower.quantities[0].progress.earnedQuantity,9.6);assert.equal(tower.quantities[0].acceptedClaims,1);assert.equal(tower.quantities[0].progress.pending,1);
 assert.deepEqual(tower.laneCounts,m.report('harbour-island-towers').laneCounts);
 assert.deepEqual(tower.gaps,m.report('harbour-island-towers').gaps);
});
