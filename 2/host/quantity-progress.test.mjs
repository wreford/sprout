import test from 'node:test';import assert from 'node:assert/strict';
import {fresh} from '../demo/demo.js';
import {context,MEASURES,CLAIMS,belongs,componentFromObject,makeMeasure,makeClaim,summary,reviewClaim} from './quantity-progress-model.js';
const project='harbour-island',date='2027-04-19',who='Reviewer',db=fresh(),ctx=context(db,project),activity=ctx.byAct.get('activity-hi-t2-structure'),component=ctx.components.find(r=>r.activity===activity.id);
const input={title:'Fictional frame pieces',package:activity.wbs,activity:activity.id,component:component.id,unit:'each',planned:20,basis:'Illustrative reviewed quantity takeoff',budget:200000,labourRate:120,equipmentRate:80,steps:[{title:'Install',weight:80},{title:'Inspect',weight:20}]};
let m=makeMeasure(ctx,input,'measure-test',who,date);
const base={date,step:'step-1',quantity:12,hours:48,crew:'Structural crew',equipmentHours:6,equipment:'Crane',report:ctx.reports[0].id,note:'Work package diary and crew count'};
test('actual scope associations and explicit basis',()=>{
 assert(belongs(ctx,m.package,m.activity,m.component));assert.equal(componentFromObject(ctx,'hi-tower-t2'),ctx.components.find(x=>x.name==='Tower T2<1>')?.id||'');
 assert.throws(()=>makeMeasure(ctx,{...input,activity:'made-up'},'bad',who,date));
 assert.throws(()=>makeMeasure(ctx,{...input,steps:[{title:'Install',weight:80}]},'bad',who,date));
 assert.throws(()=>makeMeasure(ctx,{...input,planned:''},'bad',who,date));
 assert.throws(()=>makeMeasure(ctx,{...input,component:'made-up'},'bad',who,date));
});
test('independent decisions and weighted credit, only paired productivity',()=>{
 let c=makeClaim(ctx,m,base,'claim1',who),cx={...ctx,claims:[c]},s=summary(m,cx.claims);assert.equal(s.percent,0);assert.equal(s.pending,3);
 c=reviewClaim(cx,m,c,'quantity','Accepted',who,date,'Checked accepted quantity');cx.claims=[c];s=summary(m,cx.claims);assert.equal(s.percent,48);assert.equal(s.productivity,null);assert.equal(s.earnedValue,96000);assert.equal(s.acceptedHours,0);
 c=reviewClaim(cx,m,c,'hours','Accepted',who,date,'Checked independently');cx.claims=[c];s=summary(m,cx.claims);assert(Math.abs(s.productivity-.2)<1e-10);assert.equal(s.estimatedRemainingHours,52);assert.equal(s.remainingLabourEstimate,6240);assert.equal(s.directCost,5760);
 c=reviewClaim(cx,m,c,'equipment','Rejected',who,date,'No equipment ticket');cx.claims=[c];assert.equal(summary(m,cx.claims).directCost,5760);
 assert.throws(()=>reviewClaim(cx,m,c,'hours','Accepted',who,date,'Repeat approval'));
});
test('overclaim guarded at review across simultaneous pending submissions',()=>{
 let c1=makeClaim(ctx,m,base,'c1',who),c2=makeClaim(ctx,m,base,'c2',who);const cx={...ctx,claims:[c1,c2]};
 c1=reviewClaim(cx,m,c1,'quantity','Accepted',who,date,'Checked first');cx.claims=[c1,c2];
 assert.throws(()=>reviewClaim(cx,m,c2,'quantity','Accepted',who,date,'Checked second'),/exceed/);
 assert.throws(()=>makeClaim(cx,m,base,'c3',who),/exceeds/);
 assert.throws(()=>makeClaim(ctx,m,{...base,report:'bad'},'c3',who),/PULSE/);
 const q=makeClaim(cx,m,{...base,step:'step-2',quantity:12},'c4',who);
 assert.throws(()=>reviewClaim({...ctx,claims:[q]},m,q,'quantity','Accepted',who,date,'Skipped install'),/previous/);
 const q2=reviewClaim({...cx,claims:[...cx.claims,q]},m,q,'quantity','Accepted',who,date,'Independent inspection');
 assert.equal(summary(m,[c1,c2,q2]).percent,60);
});
test('no mixed project credit or invented rate',()=>{
 const q=makeClaim(ctx,m,{...base,quantity:'',equipmentHours:''},'q',who),approved=reviewClaim({...ctx,claims:[q]},m,q,'hours','Accepted',who,date,'Reviewed labour hours');
 const s=summary({...m,labourRate:null},[approved,{...approved,project:'other'}]);assert.equal(s.acceptedHours,48);assert.equal(s.directCost,null);assert.equal(s.productivity,null);
 assert.equal(activity.pct,db.activities.find(a=>a.id===activity.id).pct);
});
