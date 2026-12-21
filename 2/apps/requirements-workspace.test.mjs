import assert from 'node:assert/strict';
import test from 'node:test';
import {seedRows,PROJECT} from '../demo/demo.js';
import {scope,index,assess,summary,filterRows,matrix,searchTargets,updated,diff,idsOf,urlsOnly} from './requirements-workspace-model.js';
const today='2027-04-19',r={id:'r',project:'p',title:'Pressure test',source:'Contract clause 9',need:'Test at 3 bar',have:'Test not yet performed',owner:'Maya',verify:'Test',status:'Open',expected:'2027-04-18',links:'a, lost, ambiguous, https://example.test/dossier'};
const a={id:'a',kind:'activities',project:'p',title:'Pressure test run'},b={id:'b',kind:'field-reports',project:'p',title:'Report'},re={...r,kind:'requirements'};
const graph=index([re,a,b,{id:'other',kind:'deliverables',project:'p',obligation:'r'},{id:'cross-project',kind:'actions',project:'q',links:'r'},{id:'ambiguous',kind:'actions',project:'p'},{id:'ambiguous',kind:'activities',project:'p'}],'p');
test('exact forward and reverse allocation; ambiguous and missing links remain unresolved',()=>{
 const x=assess(r,graph,today);assert.deepEqual(x.allocation.map(l=>l.id),['a','other']);assert.deepEqual(x.unresolved.map(l=>l.id),['lost','ambiguous']);assert(x.issues.includes('overdue'));assert(!x.links.some(l=>l.id==='cross-project'));
 assert.equal(graph.resolve('ambiguous'),null);assert.deepEqual(idsOf('[{"id":"a"},{"id":"b"}]'),['a','b']);assert(!urlsOnly('javascript:alert(1)'));assert(!urlsOnly('http://example.test'));
});
test('existing Met claims not automatically counted as independently reviewed or verified',()=>{
 const x=assess({...r,status:'Met'},graph,today);assert.equal(x.verified,false);assert(x.issues.includes('review'));assert.equal(summary([x]).met,1);
 const y=assess({...r,status:'Met',verificationReviewer:'Dave',verificationDate:today,verificationEvidence:['lost'],have:'Passed'},graph,today);assert(!y.verified);
 const legal=assess({...r,status:'Met',legalReference:'trace-legal.html',legalApplicability:'Unassessed',verificationReviewer:'Dave',verificationDate:today,verificationReference:'Signed report',have:'Passed'},graph,today);assert(!legal.verified);assert(legal.issues.includes('applicability'));
});
test('reviewed edit requires explicit reviewer, method, date, owner and evidence; preserves original unrelated fields',()=>{
 const original={...r,arbitraryData:{x:1},project:'p'};
 let result=updated(original,{status:'Met',have:'Passed'},{graph});assert(result.errors.some(x=>x.includes('Record a review')));
 result=updated(original,{status:'Met',have:'Passed',links:['a','b'],linkEdited:true,evidence:['b'],verificationDate:today,verificationReference:'Signed pressure test 42'},{graph,review:true,reviewer:'Dave'});
 assert.deepEqual(result.errors,[]);assert(updated(original,{answerHours:'-1'},{graph}).errors.length);assert.equal(updated(original,{answerHours:'12.5'},{graph}).next.answerHours,12.5);assert.deepEqual(result.next.arbitraryData,{x:1});assert.equal(original.status,'Open');assert.equal(result.next.status,'Met');assert.deepEqual(result.next.verificationEvidence,['b']);
 const resultA=assess(result.next,graph,today);assert(resultA.verified);assert(diff(original,result.next).some(x=>x.key==='verificationReviewer'));
 const changed=updated(result.next,{need:'New 4 bar test'},{graph});assert(changed.errors.some(x=>x.includes('Met claim')));
 const reopened=updated(result.next,{status:'Open'},{graph});assert.deepEqual(reopened.errors,[]);assert(!reopened.next.verificationReviewer);
});
test('applicability is a scope decision, not acceptance, and cross-project links fail',()=>{
 const r2={...r,legalReference:'trace-legal.html',legalApplicability:'Unassessed'};
 assert(updated(r2,{legalApplicability:'Not applicable'},{graph}).errors.length);
 const patch=updated(r2,{legalApplicability:'Not applicable',legalBasis:'Scope excludes scenario'},{graph});
 assert.deepEqual(patch.errors,[]);assert.equal(patch.next.status,'Open');assert(assess(patch.next,graph,today).excluded);
 assert(updated(r2,{status:'Met',legalApplicability:'Unassessed',have:'Passed',verificationDate:today,verificationReference:'Report'},{graph,review:true,reviewer:'Dave'}).errors.length);
 assert(updated(r2,{links:['cross-project'],linkEdited:true},{graph}).errors.length);assert(updated(r2,{links:['https://example.test/cert'],linkEdited:true},{graph}).errors.length===0);
});
test('actual Harbour Island records: scope, filters, unresolved/linked geometry, matrix and query totals',()=>{
 const all=seedRows({}).map(([kind,id,r])=>({...r,kind,id})),reqs=all.filter(r=>r.kind==='requirements'),g=index(all,PROJECT),rows=scope(reqs,PROJECT).map(r=>assess(r,g,today));
 assert.equal(rows.length,448);assert.equal(summary(rows).met,54);assert.equal(summary(rows).verified,0);assert(summary(rows).unallocated<rows.length);
 const picked=rows.find(x=>x.r.id==='requirement-hi-105');assert(picked.allocation.some(l=>l.id==='activity-hi-reclaim-settlement'));assert(picked.allocation.some(l=>l.id==='component-hi-island-fill'));assert(filterRows(rows,{allocation:'activities',search:'activity-hi-reclaim-settlement'}).some(x=>x.r.id===picked.r.id));assert(filterRows(rows,{method:'Inspection',search:'Settlement monitoring coverage'}).some(x=>x.r.id===picked.r.id));
 const m=matrix(rows),n=[...m.counts.values()].reduce((s,x)=>s+Object.values(x).reduce((v,w)=>v+w,0),0);assert.equal(n,rows.length);
 assert(searchTargets(g,'activity-hi-reclaim-settlement').some(r=>r.id==='activity-hi-reclaim-settlement'));
});
