// The commercial lifecycle works over existing commitments and changes; quotes
// and invoices are linked records, not a second cost baseline or payment system.
import {isReference,isFramework,isDate,number,linksOf} from './commercial-workspace-model.js';
export const ROLES=['Contract administrator','Commercial manager','Project manager','Owner representative'];
export const QUOTE_STATES=['Draft','Received','Evaluated','Declined','Awarded'];
export const INVOICE_STATES=['Draft','Submitted','Reviewed','Certified','Part payment recorded','Payment recorded','Rejected'];
export const CHANGE_STATES=['Draft','Priced','Pending','Approved','Rejected'];
export const str=v=>String(v??'').trim();
const required=(v,msg)=>{if(!str(v))throw Error(msg);return str(v)};
const date=(v,label)=>{if(!isDate(v))throw Error(label+' must be a valid date.');return v};
const amount=(v,label,signed=false)=>{
 const n=number(v);if(n===null||!Number.isFinite(n)||(!signed&&n<0)||Math.abs(n)>1e15)throw Error(label+' must be a finite '+(signed?'signed':'non-negative')+' amount.');
 return Math.round(n*100)/100
};
const inProject=(r,p)=>r&&r.project===p;
export const eligiblePackage=r=>!!r&&!isReference(r)&&(r.kind==='Tender'||r.bidPackage===true);
export const eligibleContract=r=>!!r&&!isReference(r)&&!isFramework(r)&&r.kind!=='Tender'&&['Committed','On hold','Late','Closed'].includes(r.status);
function appendLinks(r,...ids){const out=[...new Set([...linksOf(r.links),...ids.filter(Boolean)])];return Array.isArray(r.links)?out:out.join(', ')}
export function authority(d,{dateField='decisionDate',refField='approvalRef',roleField='authorityRole',nameField='approvedBy'}={}){
 const name=required(d[nameField],'Enter the named reviewer / recorder.');if(!ROLES.includes(d[roleField]))throw Error('Select the recorded authority role.');
 const ref=required(d[refField],'Enter the governing reference or disposition.');const when=date(d[dateField],'Recorded decision date');
 if(!d.confirmAuthority)throw Error('Acknowledge that this records a local illustrative decision only, not legal authorization.');
 return {name,role:d[roleField],ref,when}
}
function transition(from,to,allowed,label){
 if(from===to)return;
 if(!(allowed[from]||[]).includes(to))throw Error('Invalid '+label+' transition: '+from+' → '+to+'.')
}
export function validateQuote(before,d,packet,quotes,vendors){
 if(!inProject(packet,d.project)||!eligiblePackage(packet))throw Error('Choose a controlling bid package.');
 if(before.status==='Awarded')throw Error('Awarded quote history is retained; do not edit an awarded quote.');
 const s=d.status||'Draft';
 if(!QUOTE_STATES.includes(s)||s==='Awarded')throw Error('Award is a separate reviewed action.');
 const old=before.status||'Draft';transition(old,s,{Draft:['Received','Declined'],Received:['Evaluated','Declined'],Evaluated:['Received','Declined'],Declined:[]},'quote');
 const r={...before,...d,id:before.id,project:packet.project,package:packet.id,status:s};
 r.title=required(r.title,'Enter a quote reference or title.');r.vendor=required(r.vendor,'Choose a vendor.');
 if(!vendors.some(x=>x.id===r.vendor&&(!x.project||x.project===packet.project)))throw Error('Choose a vendor in this project or shared organizations.');
 r.quoteNo=required(r.quoteNo,'Enter the vendor quote number.');
 if(quotes.some(x=>x.id!==r.id&&x.project===r.project&&x.package===r.package&&x.vendor===r.vendor&&str(x.quoteNo).toLowerCase()===r.quoteNo.toLowerCase()))throw Error('This vendor quote number is already recorded for the package.');
 if(['Received','Evaluated'].includes(s)||str(r.amount))r.amount=amount(r.amount,'Quoted price');else delete r.amount;
 if(['Received','Evaluated'].includes(s))r.received=date(r.received,'Received date');
 if(r.validUntil){date(r.validUntil,'Quote validity date');if(r.received&&r.validUntil<r.received)throw Error('Validity cannot end before receipt.')}
 if(s==='Received'){delete r.evaluatedBy;delete r.evaluated;delete r.evaluation}
 if(s==='Evaluated'){r.evaluatedBy=required(r.evaluatedBy,'Enter evaluator.');r.evaluated=date(r.evaluated,'Evaluation date');if(r.evaluated<r.received)throw Error('Evaluation cannot precede receipt.');r.evaluation=required(r.evaluation,'Record the scope/commercial evaluation.')}
 for(const k of ['scope','deviations','evaluation'])r[k]=str(r[k]);
 if(s==='Declined')r.evaluation=required(r.evaluation,'Record why the quote was declined.');r.links=appendLinks(r,packet.id,r.vendor);return r
}
// Award converts the existing tender/allowance to a purchase order/subcontract
// instead of creating a duplicate commitment budget. Both rows are written once.
export function awardQuote(packet,quote,d){
 if(!eligiblePackage(packet)||packet.kind!=='Tender'||packet.awardQuote||packet.status==='Closed'||packet.status==='Committed')throw Error('Only an unawarded tender package can be converted.');
 if(!inProject(quote,packet.project)||quote.package!==packet.id||quote.status!=='Evaluated')throw Error('Select an evaluated quote for this bid package.');
 const a=authority(d);if(a.when<quote.evaluated||quote.validUntil&&a.when>quote.validUntil)throw Error('Award date must follow evaluation and fall within quote validity.');
 if(!['Purchase order','Subcontract'].includes(d.awardKind))throw Error('Choose purchase order or subcontract.');
 const v=amount(quote.amount,'Quoted value');if(number(packet.value)!==null&&Number(packet.value)!==0)throw Error('The tender already has a non-zero committed value; reconcile before converting.');
 if(number(packet.invoiced)>0)throw Error('An invoice value is recorded on the tender; reconcile before award.');
 const orderNo=required(d.orderNo,'Enter the purchase order or subcontract reference.');
 return {commitment:{...packet,kind:d.awardKind,status:'Committed',bidPackage:true,awardQuote:quote.id,orderNo,vendor:quote.vendor,value:v,awarded:a.when,awardBy:a.name,awardRole:a.role,awardReference:a.ref,links:appendLinks(packet,quote.id,quote.vendor)},quote:{...quote,status:'Awarded',awarded:a.when,awardedBy:a.name,awardRole:a.role,awardReference:a.ref,links:appendLinks(quote,packet.id)}}
}
export function inventoryReconcile(packet,items){
 return items.filter(r=>r.project===packet.project&&r.po===packet.id&&!isReference(r)).map(r=>{
  const ordered=number(r.ordered),received=number(r.received),issued=number(r.issued);
  return {id:r.id,title:r.title,unit:r.unit||'',ordered,received,issued,outstanding:ordered===null||received===null?null:ordered-received,discrepancy:ordered!==null&&received!==null&&received>ordered||received!==null&&issued!==null&&issued>received}
 })
}
export const invoiceLive=r=>['Submitted','Reviewed','Certified','Part payment recorded','Payment recorded'].includes(r.status);
export const invoiceCertified=r=>['Certified','Part payment recorded','Payment recorded'].includes(r.status);
export function invoicesSummary(rows){
 const add=(r,key)=>r.reduce((n,x)=>n+(number(x[key])??0),0),live=rows.filter(invoiceLive),cert=rows.filter(invoiceCertified);
 return {count:rows.length,claimed:add(live,'claimed'),certified:add(cert,'certified'),holdback:add(cert,'holdback'),net:add(cert,'certified')-add(cert,'holdback'),recordedPaid:add(cert,'paid'),open:rows.filter(r=>['Submitted','Reviewed'].includes(r.status)).length}
}
export function validateInvoice(before,d,contract,invoices){
 if(!inProject(contract,d.project)||!eligibleContract(contract)||contract.status==='Closed'&&before.status==='Draft')throw Error('Choose an active controlling commitment.');
 if(before.status==='Payment recorded')throw Error('Retain completed payment history; corrections require a new documented record.');
 const s=d.status||'Draft',old=before.status||'Draft';if(!INVOICE_STATES.includes(s))throw Error('Unknown invoice state.');
 transition(old,s,{Draft:['Submitted','Rejected'],Submitted:['Reviewed','Rejected'],Reviewed:['Certified','Rejected'],Certified:['Part payment recorded','Payment recorded'],'Part payment recorded':['Part payment recorded','Payment recorded'],Rejected:[]},'invoice');
 if(old!=='Draft'&&before.contract!==contract.id)throw Error('Submitted invoice commitment identity is frozen.');
 const r={...before,...d,id:before.id,project:contract.project,contract:contract.id,vendor:old==='Draft'?(contract.vendor||''):(before.vendor||''),status:s};
 r.invoiceNo=required(r.invoiceNo,'Enter invoice number.');r.title=required(r.title,'Enter invoice description.');
 if(invoices.some(x=>x.id!==r.id&&x.project===r.project&&x.contract===r.contract&&str(x.invoiceNo).toLowerCase()===r.invoiceNo.toLowerCase()))throw Error('Invoice number already exists for this commitment.');
 r.claimed=amount(r.claimed,'Claimed gross amount');r.invoiceDate=date(r.invoiceDate,'Invoice date');
 if(s!=='Draft'){r.received=date(r.received,'Received date');if(r.received<r.invoiceDate)throw Error('Receipt cannot precede invoice date.')}
 if(['Reviewed','Certified','Part payment recorded','Payment recorded'].includes(s)){
  r.reviewedBy=required(r.reviewedBy,'Enter review recorder.');r.reviewed=date(r.reviewed,'Review date');if(r.reviewed<r.received)throw Error('Review cannot precede receipt.');r.reviewNote=required(r.reviewNote,'Enter the review or reconciliation disposition.');
 }
 if(invoiceCertified(r)){
  r.certified=amount(r.certified,'Certified gross amount');r.holdback=amount(r.holdback,'Holdback amount');
  if(r.certified>r.claimed||r.holdback>r.certified)throw Error('Certified gross must not exceed claim; holdback must not exceed certified gross.');
  r.certificateNo=required(r.certificateNo,'Enter payment certificate reference.');
  if(old==='Reviewed'){
   const a=authority(d,{dateField:'certifiedDate',refField:'certificateNo',roleField:'certificateRole',nameField:'certifiedBy'});
   if(a.when<r.reviewed)throw Error('Certification cannot precede review.');
   Object.assign(r,{certifiedBy:a.name,certificateRole:a.role,certifiedDate:a.when});
  }else{
   for(const k of ['claimed','invoiceNo','invoiceDate','received','contract','vendor','reviewedBy','reviewed','reviewNote','certified','holdback','certificateNo','certifiedBy','certificateRole','certifiedDate'])if(str(r[k])!==str(before[k]))throw Error('Certified claim and certificate details are frozen.');
  }
  if(['Part payment recorded','Payment recorded'].includes(s)){
   r.paid=amount(r.paid,'Cumulative payment entered');const net=r.certified-r.holdback,prior=number(before.paid)||0;
   if(r.paid<prior||r.paid>net)throw Error('Cumulative payment must not decrease or exceed certified net.');
   if(s==='Payment recorded'&&Math.abs(r.paid-net)>.005)throw Error('Full payment record must equal certified net.');
   if(s==='Part payment recorded'&&!(r.paid>0&&r.paid<net))throw Error('Partial payment must be positive and less than net.');
   r.paidDate=date(r.paidDate,'Payment record date');if(r.paidDate<r.certifiedDate||before.paidDate&&r.paidDate<before.paidDate)throw Error('Payment record date must follow certification and prior payment.');
   r.paymentReference=required(r.paymentReference,'Enter the recorded remittance/reference.');
   r.paymentRecordedBy=required(r.paymentRecordedBy,'Enter who recorded payment history.');
   if(!d.confirmAuthority)throw Error('Acknowledge that no payment will be made.');
  }else delete r.paid;
 }
 if(s==='Rejected')r.reviewNote=required(r.reviewNote,'Record why invoice was rejected.');
 delete r.confirmAuthority;r.links=appendLinks(r,contract.id,r.vendor);return r
}
// Seeded invoiced values have no itemized ledger. Reconciliation requires the
// user to explicitly enter the historical subtotal excluding these new rows.
export function reconcileInvoices(contract,rows,d){
 if(!eligibleContract(contract))throw Error('Choose a controlling commitment.');
 if(!d.confirmAuthority)throw Error('Acknowledge the historical base excludes the listed claims.');
 const base=amount(d.historicalBase,'Historical/inaccessible invoice subtotal');const reference=required(d.reference,'Record the basis for that historical subtotal.');const by=required(d.recordedBy,'Enter who recorded the reconciliation.');
 const current=rows.filter(r=>r.contract===contract.id&&r.project===contract.project&&invoiceLive(r)),claimed=invoicesSummary(current).claimed;
 return {...contract,invoiced:Math.round((base+claimed)*100)/100,invoiceLedgerBase:base,invoiceLedgerBaseReference:reference,invoiceLedgerAsOf:date(d.asOf,'As-of date'),invoiceLedgerClaimed:claimed,invoiceLedgerCount:current.length,invoiceLedgerBy:by}
}
export function validateChange(before,d,contract,changes){
 if(isReference(before))throw Error('The controlling change holds the financial and schedule impact; open it.');
 if(before.appliedAt)throw Error('Applied change history cannot be repriced or reapproved.');
 const old=before.status||'Draft',s=d.status||old;if(!CHANGE_STATES.includes(s))throw Error('Choose a recognized change state.');
 transition(old,s,{Draft:['Priced','Rejected'],Priced:['Pending','Draft','Rejected'],Pending:['Approved','Rejected','Priced'],Approved:[],Rejected:[]},'change');
 const r={...before,...d,id:before.id,status:s};r.title=required(r.title,'Enter change title.');r.reason=required(r.reason,'Record the reason/scope.');r.raised=date(r.raised,'Raised date');
 if(s!=='Draft'||str(r.value))r.value=amount(r.value,'Signed pricing impact',true);
 if(str(r.days)){const n=Number(r.days);if(!Number.isSafeInteger(n)||Math.abs(n)>100000)throw Error('Schedule impact must be whole signed working days.');r.days=n}else delete r.days;
 if(['Priced','Pending','Approved'].includes(s)){r.basis=required(r.basis,'Record the price basis.');if(!inProject(contract,r.project)||!eligibleContract(contract))throw Error('Link the controlling commitment.');r.contract=contract.id}
 if(['Pending','Approved'].includes(s)){r.submitted=date(r.submitted,'Submitted date');if(r.submitted<r.raised)throw Error('Submission cannot precede raising the change.')}
 if(['Approved','Rejected'].includes(s)&&s!==old){
  const a=authority(d,{dateField:'decided',refField:'approvalRef'});if(a.when<(r.submitted||r.raised))throw Error('Decision cannot precede submission.');
  r.dispositionNote=required(r.dispositionNote,'Record the reviewed decision and conditions.');r.approvedBy=a.name;r.authorityRole=a.role;r.approvalRef=a.ref;r.decided=a.when;
 }
 if(old==='Pending'&&s==='Approved'&&(['value','days'].some(k=>str(r[k])!==str(before[k]))))throw Error('Return the submitted change to pricing before changing price or schedule impact.');
 if(old==='Approved'){
  if(before.approvalRef)throw Error('Reviewed approval evidence is frozen; use a new change for a revision.');
  for(const field of ['value','days','reason','status','raised'])if(str(r[field])!==str(before[field]))throw Error('Previously approved scope and impact are frozen; use a new change.');
  for(const field of ['contract','basis','submitted'])if(str(before[field])&&str(r[field])!==str(before[field]))throw Error('Existing approval basis and contract identity are frozen.');
  // Legacy approved record may receive missing, explicitly attributed disposition metadata.
  const a=authority(d,{dateField:'decided',refField:'approvalRef'});r.approvedBy=a.name;r.authorityRole=a.role;r.approvalRef=a.ref;r.decided=a.when;r.dispositionNote=required(r.dispositionNote,'Record the reviewed disposition evidence.');
 }
 if(s==='Approved')r.kind='Change order';else if(!r.kind)r.kind='Potential change';
 delete r.confirmAuthority;r.links=appendLinks(r,r.contract);return r
}
export function applyApprovedChange(change,contract,d){
 if(!inProject(contract,change.project)||!eligibleContract(contract)||contract.status==='Closed'||change.contract!==contract.id||change.status!=='Approved'||change.appliedAt)throw Error('Select a not-yet-applied approved change linked to an active commitment.');
 if(!change.approvalRef||!change.approvedBy||!ROLES.includes(change.authorityRole)||!isDate(change.decided))throw Error('Recorded review evidence is incomplete.');
 if(!d.confirmAuthority)throw Error('Acknowledge the recorded financial ledger update only; no contract instruction will be sent.');
 const dateApplied=date(d.appliedAt,'Application date');if(dateApplied<change.decided)throw Error('Application cannot precede decision.');
 const by=required(d.appliedBy,'Enter who applied the change.'),prior=amount(contract.value,'Existing committed value'),delta=amount(change.value,'Approved change value',true),after=Math.round((prior+delta)*100)/100;if(after<0)throw Error('Change would make the commitment negative.');
 return {commitment:{...contract,value:after,links:appendLinks(contract,change.id)},change:{...change,appliedAt:dateApplied,appliedBy:by,priorCommitted:prior,revisedCommitted:after,links:appendLinks(change,contract.id)}}
}
