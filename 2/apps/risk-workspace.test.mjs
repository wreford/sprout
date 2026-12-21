import assert from 'node:assert/strict';
import {test} from 'node:test';
import {assess,chance,matches,matrix,summary,firstTarget,stage,createRisk,targetInputs,exportCsv} from './risk-workspace-model.js';
const a={id:'r',project:'p',title:'Crane delay',status:'Open',trend:'up',owner:'Sana',p:4,i:5,cost:1000,days:3,response:'Confirm',reviewDue:'2027-04-18',links:'a,b',extra:{keep:true}}, b={...a,id:'s',p:2,i:1,cost:100,days:0,status:'Closed'};
test('uses native midpoint probabilities; leaves unseen target/inherent unknown',()=>{
 assert.deepEqual([1,2,3,4,5].map(chance),[.1,.3,.5,.7,.9]);assert.equal(chance(''),null);assert.equal(chance(6),null);
 assert.equal(assess(a).score,20);assert.equal(assess(a).ev,700);assert.equal(assess(a,'inherent').score,null);assert.equal(assess(a,'target').ev,null);
 const r={...a,inherentP:5,inherentI:5,inherentCost:2000,targetP:2,targetI:3,targetCost:300};assert.equal(assess(r,'inherent').ev,1800);assert.equal(assess(r,'target').score,6);assert.equal(assess(r,'target').ev,90);assert.equal(targetInputs(a),null);assert.deepEqual(targetInputs({targetP:2,targetI:3,targetCost:0}),{p:2,i:3,cost:0});assert.deepEqual(targetInputs(r),{p:2,i:3,cost:300});
});
test('matrix counts and filtered review gaps use active records and unknowns accurately',()=>{
 const c={id:'x',project:'p',title:'Unknown',status:'Watch'};const rs=[a,b,c];const s=summary(rs,'current','2027-04-19');assert.equal(s.active,2);assert.equal(s.high,1);assert.equal(s.late,1);assert.equal(s.gaps,1);assert.equal(s.unrated,1);assert.equal(s.ev,700);
 assert.deepEqual(matrix(rs).grid[3],[0,0,0,0,1]);assert.equal(matrix(rs).unrated,1);assert.equal(matrix(rs,'target').unrated,3);
 assert.equal(matches(a,{status:'active',review:'late',cell:{p:4,i:5}},'2027-04-19'),true);assert.equal(matches(b,{status:'active'}),false);assert.equal(matches(c,{band:'unrated'}),true);assert.equal(matches(c,{review:'missing'}),true);
});
test('review creates immutable field patch; target metadata does not change forecast',()=>{
 const x=stage(a,{targetP:'2',targetI:'3',targetCost:'300',targetDays:'0',treatment:'Reduce',reviewDue:'2027-05-01',links:'a,b,c'},{knownIds:new Set(['c'])});assert.deepEqual(x.errors,[]);assert.equal(x.record.p,4);assert.equal(x.record.cost,1000);assert.equal(x.record.targetP,2);assert.equal(x.record.targetCost,300);assert.equal(x.record.targetDays,0);assert.deepEqual(x.record.extra,{keep:true});assert.equal(x.record.links,'a, b, c');assert.equal(a.targetP,undefined);
 assert.ok(stage(a,{p:'6'}).errors.length);assert.ok(stage(a,{days:'2.5'}).errors.length);assert.ok(stage(a,{reviewDue:'2027-02-30'}).errors.length);assert.ok(stage(a,{links:'a,missing'},{knownIds:new Set()}).errors.length);assert.ok(stage(a,{links:'r'},{knownIds:new Set(['r'])}).errors.length);
 assert.ok(stage(a,{p:'',i:''}).errors.length);assert.equal(stage(a,{p:'',i:'',cost:'',days:''}).errors.length,0);const created=stage(createRisk('p','risk-x'),{title:'New'});assert.equal(created.errors.length,0);assert.equal(created.record.status,'Open');assert.ok(stage(a,{project:'q'}).errors.length);
});
test('native direct / WBS link attachment chooses earliest unfinished activity',()=>{
 const rows=[{id:'a',project:'p',pct:100,start:'2027-01-01'},{id:'b',project:'p',pct:0,start:'2027-02-01'},{id:'c',project:'p',wbs:'w',pct:10,start:'2027-01-10'},{id:'d',project:'p',pct:0,wbs:'w',start:'2027-01-12'},{id:'e',project:'other',pct:0,wbs:'w',start:'2027-01-01'}];
 assert.equal(firstTarget(a,rows).id,'b');assert.equal(firstTarget({...a,links:'a,b,w'},rows).id,'c');assert.equal(firstTarget({...a,links:'unknown'},rows),null);
});
test('CSV escapes text and formula-like text',()=>{const csv=exportCsv([{...a,title:'=unsafe "text"'}]);assert.ok(csv.includes('"\'=unsafe ""text"""'));assert.ok(csv.includes('"inherentP"'));});
test('HTTPS bookmarks stay links and preserve existing array shape',()=>{
 const original={id:'r',project:'p',title:'Risk',status:'Open',links:['r1','https://example.com/a,b']};
 const result=stage(original,{links:['r1','https://example.com/a,b','https://example.com/reference']},{knownIds:new Set(['r1'])});
 assert.deepEqual(result.record.links,['r1','https://example.com/a,b','https://example.com/reference']);assert.deepEqual(result.errors,[]);
});
