import {test} from 'node:test';import assert from 'node:assert/strict';
import {addLine,addRecipient,validateDraft,issueTransmittal,receipt,review,closeTransmittal,removeLine,transmittalSummary} from './transmittal-model.js';
test('actual revision snapshot, distribution, receipt, review and close retain one record',()=>{
 const doc={id:'d',project:'p',title:'Plan',documentNo:'P1',rev:'A',status:'In review'},org={id:'o',name:'Designer'},db={documents:[doc],orgs:[org]};
 let t={id:'tr',project:'p',status:'Draft',links:[],lines:[],recipients:[]};
 t=addLine(t,'documents',doc);t=addRecipient(t,org,'Reviewer','recipient1');t=validateDraft(t,{number:'T1',title:'Review',purpose:'For review',sender:'Controller',due:'2027-04-30'},[]);
 assert.throws(()=>issueTransmittal(t,{...db,documents:[{...doc,rev:'B'}]},{issued:'2027-04-01',issuedBy:'A',issueReference:'REF',confirmAuthority:true}));
 const issued=issueTransmittal(t,db,{issued:'2027-04-01',issuedBy:'A',issueReference:'REF',confirmAuthority:true});assert.equal(issued.lines[0].revision,'A');assert.throws(()=>removeLine(issued,'documents','d'));
 assert.throws(()=>review(issued,'recipient1',{reviewed:'2027-04-03',reviewedBy:'R',disposition:'Approved',reviewReference:'REV',reviewNote:'Reviewed'}));
 const received=receipt(issued,'recipient1',{received:'2027-04-02',receivedBy:'R',receiptReference:'RX'});assert.equal(received.status,'Receipts complete');
 assert.throws(()=>closeTransmittal(received,{closed:'2027-04-03',closedBy:'A',closeReference:'C'}));
 const reviewed=review(received,'recipient1',{reviewed:'2027-04-03',reviewedBy:'R',disposition:'Revise and resubmit',reviewReference:'REV',reviewNote:'Correction required'});assert.equal(reviewed.status,'Review complete');assert.equal(doc.status,'In review');
 const closed=closeTransmittal(reviewed,{closed:'2027-04-04',closedBy:'A',closeReference:'C'});assert.equal(closed.status,'Closed');assert.equal(closed.lines[0].revision,'A');assert.equal(transmittalSummary([closed],'2027-05-01').closed,1);
 assert.throws(()=>issueTransmittal({...t,purpose:'For construction'},db,{issued:'2027-04-01',issuedBy:'A',issueReference:'REF',confirmAuthority:true}));
});
