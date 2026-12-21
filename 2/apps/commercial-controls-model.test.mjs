import {test} from 'node:test';import assert from 'node:assert/strict';
import {validateQuote,awardQuote,inventoryReconcile,validateInvoice,invoicesSummary,reconcileInvoices,validateChange,applyApprovedChange} from './commercial-controls-model.js';
const project='p',vendor={id:'v',name:'Vendor'},tender={id:'t',project,title:'Bid',kind:'Tender',status:'In tender',budget:120,value:0,invoiced:0,links:['w']};
const role={approvedBy:'Reviewer',authorityRole:'Commercial manager',approvalRef:'REF-1',decisionDate:'2027-04-20',confirmAuthority:true};
test('bid award converts original tender and retains quote history, no duplicate commitment',()=>{
 const draft={id:'q',project,status:'Draft',package:'t'};
 const received=validateQuote(draft,{...draft,title:'Quote',quoteNo:'Q1',vendor:'v',status:'Received',amount:'100',received:'2027-04-10',validUntil:'2027-04-30'},tender,[],[vendor]);
 const evaluated=validateQuote(received,{...received,status:'Evaluated',evaluatedBy:'A',evaluated:'2027-04-11',evaluation:'Scope and commercial review'},tender,[received],[vendor]);
 assert.throws(()=>awardQuote(tender,evaluated,{...role,confirmAuthority:false,awardKind:'Purchase order',orderNo:'PO1'}));
 const a=awardQuote(tender,evaluated,{...role,awardKind:'Purchase order',orderNo:'PO1'});
 assert.equal(a.commitment.id,'t');assert.equal(a.commitment.value,100);assert.equal(a.commitment.budget,120);assert.equal(a.commitment.awardQuote,'q');assert.equal(a.quote.status,'Awarded');
 assert.throws(()=>awardQuote(a.commitment,evaluated,{...role,awardKind:'Purchase order',orderNo:'PO1'}));
 assert.throws(()=>validateQuote(a.quote,{...a.quote,amount:1},tender,[],[vendor]));
 assert.deepEqual(inventoryReconcile(a.commitment,[{id:'lot',project,po:'t',ordered:2,received:3,issued:1},{id:'ref',project,po:'t',detailReference:true,ordered:999}]).map(x=>[x.outstanding,x.discrepancy]),[[-1,true]])
});
const contract={id:'c',project,title:'Contract',vendor:'v',kind:'Subcontract',status:'Committed',value:500,invoiced:70};
test('invoice review, certificate and cumulative payment cannot bypass stages or overpay',()=>{
 const draft={id:'i',project,contract:'c',status:'Draft',links:[]},v={...draft,status:'Submitted',invoiceNo:'I1',title:'Invoice',claimed:100,invoiceDate:'2027-04-01',received:'2027-04-03'};
 const submitted=validateInvoice(draft,v,contract,[]);assert.throws(()=>validateInvoice(submitted,{...submitted,status:'Certified'},contract,[]));
 const reviewed=validateInvoice(submitted,{...submitted,status:'Reviewed',reviewedBy:'A',reviewed:'2027-04-04',reviewNote:'Matched source'},contract,[]);
 const certified=validateInvoice(reviewed,{...reviewed,status:'Certified',certified:90,holdback:10,certifiedBy:'B',certificateRole:'Contract administrator',certificateNo:'PC1',certifiedDate:'2027-04-05',confirmAuthority:true},contract,[]);
 assert.throws(()=>validateInvoice(certified,{...certified,status:'Payment recorded',paid:81,paidDate:'2027-04-06',paymentReference:'P1',paymentRecordedBy:'C',confirmAuthority:true},contract,[]));
 const part=validateInvoice(certified,{...certified,status:'Part payment recorded',paid:40,paidDate:'2027-04-06',paymentReference:'P1',paymentRecordedBy:'C',confirmAuthority:true},contract,[]);
 const full=validateInvoice(part,{...part,status:'Payment recorded',paid:80,paidDate:'2027-04-07',paymentReference:'P2',paymentRecordedBy:'C',confirmAuthority:true},contract,[]);
 assert.equal(invoicesSummary([full]).recordedPaid,80);assert.equal(invoicesSummary([full]).net,80);
 assert.throws(()=>reconcileInvoices(contract,[full],{historicalBase:70,recordedBy:'C',asOf:'2027-04-07',reference:'Legacy basis'}));
 const reconc=reconcileInvoices(contract,[full],{historicalBase:70,recordedBy:'C',asOf:'2027-04-07',reference:'Legacy base excludes current claim',confirmAuthority:true});
 assert.equal(reconc.invoiced,170);assert.equal(reconcileInvoices(reconc,[full],{historicalBase:70,recordedBy:'C',asOf:'2027-04-07',reference:'Same base',confirmAuthority:true}).invoiced,170)
});
test('signed change requires reviewed approval and atomic one-time application',()=>{
 const base={id:'x',project,status:'Draft',kind:'Potential change',title:'Scope change',reason:'Changed scope',raised:'2027-04-01',contract:'c',links:[]};
 const price=validateChange(base,{...base,status:'Priced',value:-20,days:2,basis:'Reviewed estimate'},contract,[]);
 const pending=validateChange(price,{...price,status:'Pending',submitted:'2027-04-02'},contract,[]);
 assert.throws(()=>validateChange(pending,{...pending,status:'Approved',approvedBy:'A',authorityRole:'Project manager',approvalRef:'A1',decided:'2027-04-03',dispositionNote:'Approved record'},contract,[]));
 const approval=validateChange(pending,{...pending,status:'Approved',approvedBy:'A',authorityRole:'Project manager',approvalRef:'A1',decided:'2027-04-03',dispositionNote:'Approved record',confirmAuthority:true},contract,[]);
 const applied=applyApprovedChange(approval,contract,{appliedAt:'2027-04-04',appliedBy:'B',confirmAuthority:true});assert.equal(applied.commitment.value,480);assert.equal(applied.change.priorCommitted,500);assert.equal(applied.change.revisedCommitted,480);
 assert.throws(()=>applyApprovedChange(applied.change,applied.commitment,{appliedAt:'2027-04-05',appliedBy:'B',confirmAuthority:true}));
});
