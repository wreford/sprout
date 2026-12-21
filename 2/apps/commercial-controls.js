import {me} from '../../engine/trust.js';
import {isReference,isDate,number,linksOf} from './commercial-workspace-model.js';
import {ROLES,QUOTE_STATES,INVOICE_STATES,CHANGE_STATES,eligiblePackage,eligibleContract,validateQuote,awardQuote,inventoryReconcile,invoicesSummary,validateInvoice,reconcileInvoices,validateChange,applyApprovedChange} from './commercial-controls-model.js';
import {$,el,btn,p,heading,name,money,link,href,core,newId,section,statCards,facts,table,selectOptions,form,snapshot,preview,write,heard} from './commercial-flow.js';
const params=new URLSearchParams(location.search),modes=['procurement','invoices','changes'],labels={procurement:'Bid packages & purchase orders',invoices:'Invoices & certificates',changes:'Change control'},PAGE=30;
const state={mode:modes.includes(params.get('mode'))?params.get('mode'):'procurement',project:params.get('project')||'harbour-island',date:isDate(params.get('date'))?params.get('date'):'2027-04-19',selected:params.get('show')||'',quote:'',contract:params.get('contract')||'',page:0,snap:null,editing:false,stale:false,busy:false,initial:true};
const db=()=>state.snap?.db||{},rows=k=>(db()[k]||[]).filter(r=>r.project===state.project),orgs=()=>db().orgs||[],named=id=>name(orgs().find(x=>x.id===id)||(db().wbs||[]).find(x=>x.id===id)||rows('commitments').find(x=>x.id===id)||{id}),contracts=()=>rows('commitments').filter(eligibleContract),contractFor=id=>rows('commitments').find(x=>x.id===id),packets=()=>rows('commitments').filter(r=>eligiblePackage(r)||eligibleContract(r)),selectedQuote=()=>rows('quotes').find(r=>r.id===state.quote);
const msg=(text,err=false)=>{$('cf-message').textContent=text;$('cf-message').classList.toggle('cf-error',err)};
function context(){const u=new URL(location.href);for(const [k,v] of Object.entries({mode:state.mode,project:state.project,date:state.date,show:state.quote||state.selected,contract:state.contract})){if(v)u.searchParams.set(k,v);else u.searchParams.delete(k)}history.replaceState(null,'',u)}
function discard(){return !state.editing||confirm('Discard the unsaved reviewed draft?')}
function choose(id){if(id!==state.selected&&!discard())return;state.selected=id;state.quote='';state.editing=false;context();renderList();renderDetail();if(innerWidth<=1050)$('cf-detail').scrollIntoView({block:'start'})}
function switchMode(m){if(state.mode===m||!discard())return;state.mode=m;state.selected='';state.quote='';state.contract='';state.page=0;state.editing=false;setup();render();context()}
function setup(){
 selectOptions($('cf-project'),(db().projects||[]).map(r=>[r.id,name(r)]),{empty:null,value:state.project});$('cf-date').value=state.date;
 $('cf-tabs').replaceChildren(...modes.map(m=>{const b=btn(labels[m],()=>switchMode(m));b.setAttribute('aria-pressed',String(m===state.mode));return b}));
 selectOptions($('cf-contract'),contracts().map(r=>[r.id,name(r)]),{empty:'All commitments',value:state.contract});$('cf-contract-label').hidden=state.mode==='procurement';
 const ops=state.mode==='procurement'?[['bid','Open bid packages'],['contracts','Awarded contracts / POs'],['all','All bid packages and contracts']]:state.mode==='invoices'?INVOICE_STATES:CHANGE_STATES.concat('Parent reference');
 selectOptions($('cf-filter'),ops,{empty:state.mode==='procurement'?null:'All statuses',value:state.mode==='procurement'?'all':''});
 $('cf-new').textContent={procurement:'New bid package',invoices:'New invoice',changes:'New change'}[state.mode];$('cf-search').value=''
}
function summary(){
 let cards;
 if(state.mode==='procurement'){const rs=packets(),qs=rows('quotes');cards=[['Open bids',rs.filter(r=>r.kind==='Tender').length,'Existing tender commitments'],['Evaluated quotes',qs.filter(q=>q.status==='Evaluated').length,'Ready for a recorded decision'],['Awarded quotes',qs.filter(q=>q.status==='Awarded').length,'Converted original package'],['Controlling contracts',contracts().length,'No reference rows counted']]}
 else if(state.mode==='invoices'){const inv=rows('invoices').filter(r=>!state.contract||r.contract===state.contract),s=invoicesSummary(inv);cards=[['Claims entered',money(s.claimed),'Submitted and later'],['Certified gross',money(s.certified),'Recorded certificate totals'],['Holdback',money(s.holdback),'Recorded retained amount'],['Net certified',money(s.net),'Gross less holdback'],['Payment recorded',money(s.recordedPaid),'Not a payment service'],['Review queue',s.open,'Submitted or reviewed']]}
 else{const rs=rows('changes').filter(r=>!isReference(r)&&(!state.contract||r.contract===state.contract)),sum=xs=>xs.reduce((n,r)=>n+(number(r.value)||0),0);cards=[['Pending decisions',rs.filter(r=>r.status==='Pending').length,'Potential changes'],['Pending exposure',money(sum(rs.filter(r=>['Draft','Priced','Pending'].includes(r.status)))),'Signed recorded prices'],['Approved not applied',money(sum(rs.filter(r=>r.status==='Approved'&&!r.appliedAt))),'Review before ledger update'],['Applied to contract',money(sum(rs.filter(r=>r.appliedAt))),'Recorded financial changes']]}
 $('cf-summary').replaceChildren(statCards(cards))
}
function listRows(){
 const q=$('cf-search').value.trim().toLowerCase(),f=$('cf-filter').value,include=r=>!q||[r.id,r.title,r.quoteNo,r.invoiceNo,r.orderNo,r.bidNo,r.status,r.vendor,named(r.vendor),named(r.contract),r.cause,r.approvalRef].some(v=>String(v??'').toLowerCase().includes(q));
 if(state.mode==='procurement')return packets().filter(r=>include(r)&&(f==='bid'?r.kind==='Tender':f==='contracts'?eligibleContract(r):true)).sort((a,b)=>Number(b.kind==='Tender')-Number(a.kind==='Tender')||name(a).localeCompare(name(b)));
 if(state.mode==='invoices')return rows('invoices').filter(r=>include(r)&&(!state.contract||r.contract===state.contract)&&(!f||r.status===f)).sort((a,b)=>String(b.invoiceDate).localeCompare(String(a.invoiceDate)));
 return rows('changes').filter(r=>include(r)&&(!state.contract||r.contract===state.contract)&&(!f?!isReference(r):f==='Parent reference'?isReference(r):!isReference(r)&&r.status===f)).sort((a,b)=>String(b.raised||'').localeCompare(String(a.raised||'')))
}
function renderList(){summary();const all=listRows();state.page=Math.max(0,Math.min(state.page,Math.max(0,Math.ceil(all.length/PAGE)-1)));const part=all.slice(state.page*PAGE,(state.page+1)*PAGE),root=$('cf-list');
 let heads,rs,k;
 if(state.mode==='procurement'){heads=['Bid / contract','Type','Vendor','Value','Quotes'];k='commitments';rs=part.map(r=>({id:r.id,cells:[name(r),r.kind||'—',r.vendor?named(r.vendor):'Not awarded',money(r.value),rows('quotes').filter(q=>q.package===r.id).length]}))}
 else if(state.mode==='invoices'){heads=['Invoice','Commitment','Claim','Certified','Status'];k='invoices';rs=part.map(r=>({id:r.id,cells:[(r.invoiceNo||'')+' · '+name(r),named(r.contract),money(r.claimed),money(r.certified),r.status]}))}
 else{heads=['Change','Commitment','Price','Days','Decision'];k='changes';rs=part.map(r=>({id:r.id,cells:[name(r),r.contract?named(r.contract):'Unlinked',money(r.value),r.days??'—',r.status+(r.appliedAt?' · Applied':'')]}))}
 root.replaceChildren(el('h2',labels[state.mode]),rs.length?table(heads,rs,{kind:k,action:choose,selected:state.selected}):p('No matching records. Use the new record action or change the filter.'));
 $('cf-count').textContent=all.length?((state.page*PAGE+1)+'–'+Math.min((state.page+1)*PAGE,all.length)+' of '+all.length):'0 records';$('cf-prev').disabled=state.page===0;$('cf-next').disabled=(state.page+1)*PAGE>=all.length
}
function roleFields(nameKey='approvedBy',roleKey='authorityRole',refKey='approvalRef',dateKey='decisionDate',title='Decision'){
 return [[nameKey,'Named reviewer / recorder','text',{required:true}],[roleKey,'Recorded authority role · illustrative','select',{options:ROLES,required:true}],[refKey,title+' reference','text',{required:true}],[dateKey,title+' date','date',{required:true}],['confirmAuthority','I am recording a local reviewed disposition, not legal approval or an external instruction.','checkbox',{required:true}]]
}
function actions(root,items){const n=el('div',undefined,'cf-actions');n.append(...items);root.append(n);return n}
function sourceLinks(root,r){const s=section('Linked records');const ids=linksOf(r.links);if(!ids.length){s.append(p('No stored links.'));root.append(s);return}
 const known=['commitments','quotes','invoices','changes','inventory','orgs','wbs','deliverables'];
 for(const id of ids.slice(0,60)){let hit=null;for(const k of known){const x=(db()[k]||[]).find(r=>r.id===id);if(x){hit=[k,x];break}}if(hit)s.append(link(name(hit[1]),href(hit[0],hit[1])),el('br'));else s.append(p(id))}
 root.append(s)
}
function editor(root,title,fields,values,validate,{label='Review transaction'}={}){
 if(state.editing&&!discard())return;document.querySelector('.cf-active-form')?.remove();state.editing=true;const box=section(title),stage=el('div');box.classList.add('cf-active-form');stage.id='cf-review';
 function cancel(){state.editing=false;renderDetail()}
 const f=form(fields,values,d=>{try{if(state.stale)throw Error('Project changed; refresh before creating a review.');const result=validate(d);preview(stage,state.snap,result,d.recordedBy,save,e=>msg(e.message,true));msg('Reviewed draft; no records have changed.')}catch(e){stage.replaceChildren();msg(e.message,true)}},{cancel,label});
 f.addEventListener('input',()=>stage.replaceChildren());box.append(f,stage);root.append(box);box.scrollIntoView({block:'nearest'})
}
async function save(changes,who){if(state.stale||state.busy)throw Error('Project changed or transaction is already saving.');state.busy=true;try{await write(state.snap,changes,who);state.editing=false;
 const first=changes[0];if(first[0]==='commitments'){if(state.mode==='invoices'){state.contract=first[1].id;state.selected=''}else state.selected=first[1].id;}else if(first[0]==='quotes'){state.selected=first[1].package;state.quote=first[1].id}else if(first[0]==='invoices'||first[0]==='changes')state.selected=first[1].id;
 await load(false);msg('Reviewed transaction saved to shared SQLite records.');}finally{state.busy=false}}
function bidEditor(root){root.replaceChildren(el('h2','New controlling bid package'),p('Creates one tender commitment. Award converts this same record; no duplicate budget is added.'));
 const fields=[['title','Package title','text',{required:true,wide:true}],['bidNo','Bid / procurement reference','text',{required:true}],['wbs','Work package ID','text',{required:true,placeholder:'Existing WBS ID'}],['budget','Budget allowance (CAD)','number',{required:true,min:0}],['expected','Bid decision target','date'],['scope','Bid scope / package boundaries','textarea',{required:true,wide:true}]];
 editor(root,'Package details',fields,{},d=>{const title=d.title.trim(),wbs=(db().wbs||[]).find(r=>r.id===d.wbs&&r.project===state.project),amount=number(d.budget);if(!title||!wbs||amount===null||amount<0||amount>1e15||!d.scope.trim()||!d.bidNo.trim())throw Error('Enter a unique bid reference, valid project WBS, scope and non-negative allowance.');if(rows('commitments').some(x=>x.bidNo===d.bidNo.trim()))throw Error('Bid reference already exists.');
 return [['commitments',{id:newId('commitments'),project:state.project,title,bidNo:d.bidNo.trim(),scope:d.scope.trim(),wbs:wbs.id,budget:amount,value:0,invoiced:0,status:'In tender',kind:'Tender',bidPackage:true,expected:d.expected||'',links:[wbs.id]}]]})
}
function quoteEditor(root,packet,base=null,to='Draft'){
 const old=base||{id:newId('quotes'),project:state.project,package:packet.id,status:'Draft',links:[]},fields=[['title','Quote description','text',{required:true,wide:true}],['quoteNo','Vendor quote number','text',{required:true}],['vendor','Vendor','select',{options:orgs().map(r=>[r.id,name(r)]),required:true}],['amount','CAD price','number',{min:0,required:to!=='Draft'}],['received','Received date','date'],['validUntil','Valid until','date'],['scope','Included scope','textarea',{wide:true}],['deviations','Exclusions / deviations','textarea',{wide:true}]];
 if(to==='Evaluated'||to==='Declined')fields.push(['evaluation','Evaluation / disposition basis','textarea',{wide:true,required:true}],['evaluatedBy','Evaluator','text',{required:to==='Evaluated'}],['evaluated','Evaluation date','date',{required:to==='Evaluated'}]);
 editor(root,to==='Draft'?'Quote draft':'Record '+to.toLowerCase()+' quote',fields,old,d=>[['quotes',validateQuote(old,{...old,...d,status:to,project:state.project},packet,rows('quotes'),orgs())]])
}
function awardEditor(root,packet,q){const fields=[['awardKind','Convert package to','select',{options:['Purchase order','Subcontract'],required:true}],['orderNo','Order / subcontract reference','text',{required:true}],...roleFields()];
 editor(root,'Review award from '+money(q.amount),fields,{awardKind:'Purchase order'},d=>{if(rows('commitments').some(x=>x.id!==packet.id&&x.orderNo&&x.orderNo.toLowerCase()===d.orderNo.trim().toLowerCase()))throw Error('This order/subcontract reference is already recorded.');const r=awardQuote(packet,q,d);return [['commitments',r.commitment],['quotes',r.quote]]},{label:'Preview award transaction'})
}
function procurementDetail(root,r){
 if(!r){root.append(el('h2','Choose a bid package or contract'),p('Compare vendor quotations for a bid package, or inspect existing contract deliveries.'));return}
 root.dataset.recordKind='commitments';root.dataset.recordId=r.id;root.append(el('h2',name(r)),p(r.id+' · '+r.status+' · '+r.kind),facts([['Vendor',r.vendor?named(r.vendor):'Not awarded'],['WBS',named(r.wbs)],['Budget allowance',money(r.budget)],['Committed value',money(r.value)],['Bid reference',r.bidNo],['Order / subcontract',r.orderNo],['Award date',r.awarded],['Recorded award reference',r.awardReference]]));
 if(r.scope)root.append(p(r.scope));
 actions(root,[link('Full commitment register',href('commitments',r)),core('commitments',r.id),link('Invoices against this contract','commercial-controls.html?'+new URLSearchParams({mode:'invoices',project:r.project,contract:r.id})),link('Changes against this contract','commercial-controls.html?'+new URLSearchParams({mode:'changes',project:r.project,contract:r.id}))]);
 const qrows=rows('quotes').filter(q=>q.package===r.id).sort((a,b)=>(number(a.amount)??Infinity)-(number(b.amount)??Infinity)),quotes=section('Bid / quotation comparison');quotes.append(p('Comparison uses entered quote amounts; scope exclusions and evaluation remain explicit. Lowest price is not an automatic award.'));
 if(qrows.length)quotes.append(table(['Vendor / quote','Price','Validity','State'],qrows.map(q=>({id:q.id,cells:[named(q.vendor)+' · '+q.quoteNo,money(q.amount),q.validUntil||'—',q.status]})),{kind:'quotes',selected:state.quote,action:id=>{if(!discard())return;state.quote=id;state.editing=false;context();renderDetail()}}));else quotes.append(p('No quotations entered for this package.'));
 if(r.kind==='Tender'&&!r.awardQuote)actions(quotes,[btn('New quote',()=>quoteEditor(quotes,r),'comm-primary')]);root.append(quotes);
 const q=selectedQuote();if(q&&q.package===r.id){const s=section(name(q));s.dataset.recordKind='quotes';s.dataset.recordId=q.id;s.append(facts([['Quote',q.quoteNo],['Vendor',named(q.vendor)],['Quoted amount',money(q.amount)],['Received',q.received],['Valid until',q.validUntil],['Evaluation date',q.evaluated]]),p('Included scope: '+(q.scope||'Not entered')),p('Exclusions / deviations: '+(q.deviations||'Not entered')),p('Evaluation: '+(q.evaluation||'Not entered')));
 const bs=[core('quotes',q.id)];if(r.kind==='Tender'&&!r.awardQuote&&q.status!=='Awarded'&&q.status!=='Declined'){
  if(q.status==='Draft')bs.push(btn('Edit draft',()=>quoteEditor(s,r,q)),btn('Record receipt',()=>quoteEditor(s,r,q,'Received'),'comm-primary'));
  if(q.status==='Received')bs.push(btn('Edit received quote',()=>quoteEditor(s,r,q,'Received')),btn('Evaluate',()=>quoteEditor(s,r,q,'Evaluated'),'comm-primary'));
  if(q.status==='Evaluated')bs.push(btn('Return for evaluation',()=>quoteEditor(s,r,q,'Received')),btn('Review award',()=>awardEditor(s,r,q),'comm-primary'));
  bs.push(btn('Decline quote',()=>quoteEditor(s,r,q,'Declined')))
 }actions(s,bs);root.append(s)}
 const reconc=inventoryReconcile(r,rows('inventory')),inv=section('Purchase order / delivery reconciliation');
 if(reconc.length){inv.append(table(['Material / unit','Ordered','Received','Issued','Outstanding','Check'],reconc.map(x=>({id:x.id,cells:[x.title+' · '+x.unit,x.ordered??'—',x.received??'—',x.issued??'—',x.outstanding??'—',x.discrepancy?'Quantity mismatch':'—']})),{kind:'inventory',action:id=>location.href=href('inventory',rows('inventory').find(x=>x.id===id))}));inv.append(p('Physical quantities are not added across unlike units or administrative references.'))}
 else inv.append(p('No material lots explicitly linked to this order. No receipt inferred.'));
 root.append(inv);
 if(eligibleContract(r)){
  const ds=rows('deliverables').filter(x=>x.contract===r.id&&!isReference(x)),is=invoicesSummary(rows('invoices').filter(x=>x.contract===r.id)),cs=rows('changes').filter(x=>x.contract===r.id&&!isReference(x)),s=section('Contract performance / obligations');
  s.append(facts([['Contractual deliverables',ds.length?ds.filter(x=>x.status==='Accepted').length+' of '+ds.length+' accepted':'No linked deliverables'],['Recorded invoiced aggregate',money(r.invoiced)],['Itemized claims',money(is.claimed)],['Certified net',money(is.net)],['Payment recorded',money(is.recordedPaid)],['Approved changes not applied',money(cs.filter(x=>x.status==='Approved'&&!x.appliedAt).reduce((n,x)=>n+(number(x.value)||0),0))]]),p('Recorded acceptance and payment history are not authorization. Contract obligations are traceable to their source records.'));
  if(ds.length){s.append(link('Open linked contract deliverables','document-workspace.html?'+new URLSearchParams({kind:'deliverables',project:r.project,contract:r.id})))}
  root.append(s)
 }
 sourceLinks(root,r)
}
function invoiceBase(contractId){return {id:newId('invoices'),project:state.project,contract:contractId,status:'Draft',links:[]}}
function invoiceEditor(root,r=null,to='Draft'){
 const old=r||invoiceBase(state.contract||contracts()[0]?.id||''),fields=[];
 if(to==='Draft'||to==='Submitted'){fields.push(['contract','Commitment','select',{options:contracts().map(r=>[r.id,name(r)]),required:true}],['invoiceNo','Vendor invoice number','text',{required:true}],['title','Invoice description','text',{required:true,wide:true}],['claimed','Claimed gross (CAD)','number',{min:0,required:true}],['invoiceDate','Invoice date','date',{required:true}]);if(to==='Submitted')fields.push(['received','Received date','date',{required:true}])}
 else if(to==='Reviewed'||to==='Rejected')fields.push(['reviewedBy','Reviewer','text',{required:to==='Reviewed'}],['reviewed','Review date','date',{required:to==='Reviewed'}],['reviewNote','Review findings / reason','textarea',{required:true,wide:true}]);
 else if(to==='Certified')fields.push(['certified','Certified gross (CAD)','number',{min:0,required:true}],['holdback','Holdback / retained amount (CAD)','number',{min:0,required:true}],...roleFields('certifiedBy','certificateRole','certificateNo','certifiedDate','Payment certificate'));
 else fields.push(['paid','Cumulative payment already made (CAD)','number',{min:0,required:true}],['paidDate','Payment record date','date',{required:true}],['paymentReference','Remittance or ledger reference','text',{required:true}],['paymentRecordedBy','Who recorded payment history','text',{required:true}],['confirmAuthority','This records an existing payment only; it will not execute payment.','checkbox',{required:true}]);
 if(!r)root.replaceChildren(el('h2','New invoice'),p('Create a draft linked to a controlling commitment.'));
 editor(root,'Record '+to.toLowerCase(),fields,old,d=>{const draft={...old,...d,status:to,project:state.project},contract=contractFor(draft.contract);return [['invoices',validateInvoice(old,draft,contract,rows('invoices'))]]})
}
function reconcileEditor(root,c){
 const ledger=invoicesSummary(rows('invoices').filter(r=>r.contract===c.id)),fields=[['historicalBase','Historical invoice subtotal excluding these itemized claims (CAD)','number',{min:0,required:true,wide:true}],['reference','Historical subtotal basis / reconciliation reference','textarea',{required:true,wide:true}],['asOf','Reconciliation date','date',{required:true}],['confirmAuthority','The entered historical subtotal excludes every itemized claim shown here; this only updates the recorded invoice aggregate.','checkbox',{required:true}]];
 root.append(el('p','Existing commitment invoiced aggregate '+money(c.invoiced)+'; itemized claims '+money(ledger.claimed)+'. Never presume the old aggregate excludes these invoices.','cf-warning'));
 editor(root,'Reconcile commitment invoice aggregate',fields,{historicalBase:c.invoiceLedgerBase??'',asOf:state.date,reference:c.invoiceLedgerBaseReference||''},d=>[['commitments',reconcileInvoices(c,rows('invoices'),d)]])
}
function invoiceDetail(root,r){
 const c=contractFor(r?.contract||state.contract);
 if(!r){root.append(el('h2',c?name(c):'Invoice certification'),p('Create a draft, record receipt, review, certify a gross and holdback amount, then record an existing payment. No payment is executed.'))}
 else{
  root.dataset.recordKind='invoices';root.dataset.recordId=r.id;root.append(el('h2',r.invoiceNo+' · '+name(r)),p(r.id+' · '+r.status),facts([['Commitment',named(r.contract)],['Vendor',named(r.vendor)],['Claimed gross',money(r.claimed)],['Certified gross',money(r.certified)],['Holdback',money(r.holdback)],['Net certified',number(r.certified)===null?'—':money(Number(r.certified)-(number(r.holdback)||0))],['Payment entered',money(r.paid)],['Invoice date',r.invoiceDate],['Received',r.received],['Reviewed by',r.reviewedBy],['Certificate reference',r.certificateNo],['Certificate recorder',r.certifiedBy],['Recorded role',r.certificateRole],['Payment reference',r.paymentReference]]));
  if(r.reviewNote)root.append(p(r.reviewNote));const bs=[core('invoices',r.id)];if(c)bs.push(link('Commitment',href('commitments',c)));
  for(const [from,to,label] of [['Draft','Draft','Edit draft'],['Draft','Submitted','Record receipt'],['Submitted','Reviewed','Review invoice'],['Submitted','Rejected','Reject'],['Reviewed','Certified','Review certificate'],['Reviewed','Rejected','Reject'],['Certified','Part payment recorded','Record part payment'],['Certified','Payment recorded','Record full payment'],['Part payment recorded','Part payment recorded','Update cumulative part payment'],['Part payment recorded','Payment recorded','Record final payment']])if(r.status===from)bs.push(btn(label,()=>invoiceEditor(root,r,to),to===from?'':'comm-primary'));actions(root,bs);sourceLinks(root,r)
 }
 if(c){const s=section('Contract ledger reconciliation'),v=invoicesSummary(rows('invoices').filter(x=>x.contract===c.id));s.append(facts([['Contract value',money(c.value)],['Existing invoiced aggregate',money(c.invoiced)],['Itemized claims',money(v.claimed)],['Certified net',money(v.net)],['Recorded paid',money(v.recordedPaid)],['Last reconciled historical base',money(c.invoiceLedgerBase)]]),p('The existing aggregate may already include prior invoices. The historical base is entered deliberately; no duplication is assumed or silently corrected.'),btn('Review invoice reconciliation',()=>reconcileEditor(s,c)));root.append(s)}
}
function changeBase(){return {id:newId('changes'),project:state.project,kind:'Potential change',status:'Draft',raised:state.date,contract:state.contract,links:[]}}
function changeEditor(root,r=null,to='Draft'){
 const old=r||changeBase(),fields=[['title','Change title','text',{required:true,wide:true}],['reason','Scope / cause / entitlement basis','textarea',{required:true,wide:true}],['cause','Cause','text'],['raised','Raised date','date',{required:true}],['contract','Controlling commitment','select',{options:contracts().map(r=>[r.id,name(r)]),required:!['Draft','Rejected'].includes(to)}],['value','Signed price impact (CAD)','number'],['days','Signed schedule impact (working days)','number',{step:'1'}],['basis','Pricing source / basis','textarea',{wide:true,required:['Priced','Pending','Approved'].includes(to)}]];
 if(['Pending','Approved'].includes(to))fields.push(['submitted','Submission date','date',{required:true}]);
 if(['Approved','Rejected'].includes(to))fields.push(...roleFields('approvedBy','authorityRole','approvalRef','decided'),['dispositionNote','Review disposition / conditions','textarea',{required:true,wide:true}]);
 if(!r)root.replaceChildren(el('h2','New potential change'));
 editor(root,'Record '+to.toLowerCase(),fields,old,d=>{const draft={...old,...d,project:state.project,status:to},c=contractFor(draft.contract);return [['changes',validateChange(old,draft,c,rows('changes'))]]})
}
function changeDetail(root,r){
 if(!r){root.append(el('h2','Select a change'),p('Capture scope, price and schedule impact, submit, record a reviewed decision and separately apply the approved financial value.'));return}
 root.dataset.recordKind='changes';root.dataset.recordId=r.id;root.append(el('h2',name(r)),p(r.id+' · '+r.status));if(isReference(r)){root.append(el('p','Non-additive reference. Financial and schedule impact remain on the controlling change.','cf-warning'));if(r.parentRecord)root.append(link('Open controlling change',href('changes',{id:r.parentRecord,project:r.project})));return}
 const c=contractFor(r.contract);root.append(facts([['Controlling commitment',c?name(c):'Not linked'],['Signed price impact',money(r.value)],['Working days impact',r.days??'—'],['Raised',r.raised],['Submitted',r.submitted],['Decided',r.decided],['Named reviewer / recorder',r.approvedBy],['Recorded authority role',r.authorityRole],['Decision reference',r.approvalRef],['Applied date',r.appliedAt],['Prior committed',money(r.priorCommitted)],['Revised committed',money(r.revisedCommitted)]]),p('Scope / reason: '+(r.reason||'Not entered')),p('Price basis: '+(r.basis||'Not entered')),p('Review disposition: '+(r.dispositionNote||'Not entered')));
 const bs=[core('changes',r.id)];if(c)bs.push(link('Commitment',href('commitments',c)));if(!r.appliedAt){
  for(const [from,to,label] of [['Draft','Draft','Edit draft'],['Draft','Priced','Record pricing'],['Priced','Priced','Revise pricing'],['Priced','Pending','Submit for decision'],['Pending','Priced','Return for pricing'],['Pending','Approved','Review approval'],['Pending','Rejected','Record rejection'],['Priced','Rejected','Record rejection'],['Draft','Rejected','Record rejection']])if(r.status===from)bs.push(btn(label,()=>changeEditor(root,r,to),to===from?'':'comm-primary'));
  if(r.status==='Approved'&&!r.approvalRef)bs.push(btn('Record missing disposition evidence',()=>changeEditor(root,r,'Approved')));
  if(r.status==='Approved'&&r.approvalRef&&c)bs.push(btn('Review application to contract',()=>{editor(root,'Apply the signed approved price only',[['appliedAt','Ledger application date','date',{required:true}],['appliedBy','Recorded by','text',{required:true}],['confirmAuthority','This updates the local recorded contract value. It does not issue an instruction or change the schedule.','checkbox',{required:true}]],{appliedAt:state.date},d=>{const result=applyApprovedChange(r,c,d);return [['changes',result.change],['commitments',result.commitment]]})},'comm-primary'))
 }actions(root,bs);root.append(el('p','Schedule impact is a recorded estimate only. The priced change does not automatically modify PATH dates or issue a contract instruction.','cf-warning'));sourceLinks(root,r)
}
function renderDetail(){const root=$('cf-detail');root.replaceChildren();delete root.dataset.recordKind;delete root.dataset.recordId;
 if(state.mode==='procurement')procurementDetail(root,contractFor(state.selected));else if(state.mode==='invoices')invoiceDetail(root,rows('invoices').find(r=>r.id===state.selected));else changeDetail(root,rows('changes').find(r=>r.id===state.selected))
}
function render(){renderList();renderDetail()}
async function load(reset=true){if(reset&&!discard())return;state.editing=false;msg('Reading shared project records…');try{state.snap=await snapshot(['commitments','quotes','invoices','changes','inventory','deliverables']);state.stale=false;
 const projects=db().projects||[];if(!projects.some(r=>r.id===state.project)){if(params.has('project'))throw Error('Requested project is unavailable.');state.project=projects[0]?.id||''}if(!state.project)throw Error('No project found.');
 if(state.initial&&state.selected){const q=rows('quotes').find(r=>r.id===state.selected);if(q){state.mode='procurement';state.quote=q.id;state.selected=q.package}else if(rows('invoices').some(r=>r.id===state.selected))state.mode='invoices';else if(rows('changes').some(r=>r.id===state.selected))state.mode='changes';else if(contractFor(state.selected))state.mode='procurement'}
 state.initial=false;const priorStatus=$('cf-filter').value,priorQuery=$('cf-search').value;setup();if(!reset){if([...$('cf-filter').options].some(o=>o.value===priorStatus))$('cf-filter').value=priorStatus;$('cf-search').value=priorQuery}
 $('cf-main').hidden=false;render();context();msg('Shared project records ready.')
 }catch(e){msg(e.message,true);throw e}}
$('cf-project').onchange=()=>{if(!discard()){$('cf-project').value=state.project;return}state.project=$('cf-project').value;state.selected='';state.quote='';state.contract='';state.page=0;state.editing=false;setup();render();context()};
$('cf-date').onchange=()=>{if(isDate($('cf-date').value)){state.date=$('cf-date').value;context()}};
$('cf-search').oninput=()=>{state.page=0;renderList()};$('cf-filter').onchange=()=>{state.page=0;renderList()};$('cf-contract').onchange=()=>{if(!discard()){$('cf-contract').value=state.contract;return}state.contract=$('cf-contract').value;state.selected='';state.editing=false;state.page=0;context();render()};
$('cf-prev').onclick=()=>{state.page--;renderList()};$('cf-next').onclick=()=>{state.page++;renderList()};$('cf-reload').onclick=()=>load().catch(()=>{});
$('cf-new').onclick=()=>{if(!discard())return;state.editing=false;const root=$('cf-detail');if(state.mode==='procurement')bidEditor(root);else if(state.mode==='invoices')invoiceEditor(root);else changeEditor(root);if(innerWidth<=1050)root.scrollIntoView({block:'start'})};
heard(()=>{state.stale=true;msg('Project records changed in another tab. Refresh before saving.',true)});load(false).catch(()=>{})
