import {strict as a} from 'node:assert';
import {test} from 'node:test';
import {commitmentSummary,documentSummary,matches,addLink,removeLink,linksOf,webURL,validateEdit,late,relatedIDs} from './commercial-workspace-model.js';
test('commercial rollup excludes reference scope and framework ceilings; explicit missing amounts stay missing',()=>{
 const rows=[{budget:100,value:90,invoiced:70},{budget:20,value:30},{kind:'Master agreement',budget:1000,value:800,invoiced:400},{status:'Parent reference',budget:9,value:99,invoiced:1}];
 const s=commitmentSummary(rows);a.equal(s.count,2);a.equal(s.references,1);a.equal(s.ceiling.amount,800);a.equal(s.budget.amount,120);a.equal(s.value.amount,120);a.equal(s.invoiced.amount,70);a.equal(s.balance.amount,20);a.equal(s.balance.entered,1);a.equal(s.overBudget,1);a.equal(commitmentSummary([{title:'x'}]).value.amount,null);
});
test('doc queue separates administrative annexes from controlling release',()=>{
 const records=[{status:'Approved',detailReference:true},{status:'Under review',due:'2027-04-01'},{status:'Approved',due:'2027-04-01'},{status:'Submitted'}];
 const s=documentSummary('submittals',records,'2027-04-19');a.deepEqual([s.primary,s.references,s.released,s.late,s.undated],[3,1,1,1,1]);a.ok(!matches('submittals',records[0],{references:'primary'}));a.ok(!late('submittals',records[2],'2027-04-19'));
});
test('links preserve native arrays and URL commas; unsafe protocols never link',()=>{
 const r={id:'x',links:'a, https://example.test/a,b'}; const n=addLink(r,'c');
 a.deepEqual(linksOf(n.links),['a','https://example.test/a,b','c']);a.equal(n.links,'a, https://example.test/a,b, c');a.equal(removeLink(n,'c').links,r.links);
 a.deepEqual(addLink({id:'x',links:['a']},'https://example.test').links,['a','https://example.test']);a.equal(webURL('javascript:alert(1)'),null);a.equal(webURL('https://a:b@example.test'),null);a.throws(()=>addLink(r,'javascript:alert(1)'));a.throws(()=>addLink(r,'x'));
 a.deepEqual(relatedIDs('deliverables',{links:'a',wbs:'b',sources:[{kind:'requirements',id:'c'}]}),['a','b','c']);
});
test('review/financial edits validate and preserve unknown fields and parent reference facts',()=>{
 const before={title:'order',kind:'Purchase order',status:'Pending',value:2,detailBasis:'same',links:'i'};
 a.throws(()=>validateEdit('commitments',before,{value:'-1'}));a.equal(validateEdit('commitments',before,{value:'500'}).value,500);a.equal(validateEdit('commitments',before,{value:'500'}).detailBasis,'same');
 a.equal(validateEdit('commitments',{...before,detailReference:true},{value:99}).value,2);
 a.throws(()=>validateEdit('submittals',{title:'shop drawing',status:'Submitted'},{status:'Approved'}));
 a.throws(()=>validateEdit('packages',{title:'design',status:'In design'},{planned:'2027-02-31'}));
 const d={title:'x',status:'Submitted',contract:'c',links:'a',illustrative:true};
 a.throws(()=>validateEdit('deliverables',d,{status:'Accepted',reviewReference:'r',reviewNote:'n'},{reviewer:'A',sourceStatus:'Not met',confirm:true}));
 const saved=validateEdit('deliverables',d,{status:'Accepted',reviewReference:'r',reviewNote:'n'},{reviewer:'A',sourceStatus:'Met',confirm:true});a.equal(saved.illustrative,false);a.equal(saved.links,'a');
});
test('document catalogue requires metadata; a new revision never inherits an old approval',()=>{
 const before={title:'Plan',documentNo:'H-12',documentType:'Drawing',rev:'A',status:'Issued',reviewer:'Reviewer',reviewed:'2027-01-01',issued:'2027-01-02'};
 a.throws(()=>validateEdit('documents',before,{rev:'B'}));
 const draft=validateEdit('documents',before,{rev:'B',status:'Draft'});
 a.equal(draft.rev,'B');a.equal(draft.reviewer,'');a.equal(draft.reviewed,'');a.equal(draft.issued,'');
 a.throws(()=>validateEdit('documents',draft,{status:'Issued'}));
 a.equal(documentSummary('documents',[before,{...draft,status:'Superseded'}],'2027-04-19').pending,0);
});
