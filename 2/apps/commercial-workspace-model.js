// Specialized commercial and document views over the existing CORE record kinds.
import {reviewChange} from '../lab/contract-blackout-model.js';
export const KINDS=['commitments','packages','submittals','deliverables','documents'];
export const LABELS={commitments:'Commitments',packages:'Design packages',submittals:'Submittals',deliverables:'Contract deliverables',documents:'Documents'};
export const STATUS={
 commitments:['Pending','In tender','Committed','On hold','Late','Closed'],
 packages:['In design','Issued for review','In revision','Issued for tender','Issued for construction'],
 submittals:['Not yet due','Submitted','Under review','Waiting on design','Revise and resubmit','Rejected','Approved','Approved as noted'],
 deliverables:['Not started','In progress','Blocked','Submitted','Accepted'],
 documents:['Draft','In review','Approved','Issued','Superseded','Withdrawn']
};
export const DOCUMENT_TYPES=['Drawing','Specification','Procedure','Report','Plan','Calculation','Correspondence','As-built','Other'];
export const CONTRACT_TYPES=['Subcontract','Purchase order','Rental','Master agreement','Standing offer','Call-up','Lease','Letter of intent','Tender'];
export const isReference=r=>r.detailReference===true||r.status==='Parent reference';
export const isFramework=r=>['Master agreement','Standing offer'].includes(r.kind);
export const isDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
export const number=v=>v===null||v===undefined||(typeof v==='string'&&!v.trim())||!Number.isFinite(Number(v))?null:Number(v);
export const days=(a,b)=>isDate(a)&&isDate(b)?Math.round((Date.parse(a)-Date.parse(b))/86400000):null;
export const balance=r=>number(r.value)===null||number(r.invoiced)===null?null:Number(r.value)-Number(r.invoiced);
export const headroom=r=>number(r.budget)===null||number(r.value)===null?null:Number(r.budget)-Number(r.value);
export const released=(kind,r)=>kind==='packages'?r.status==='Issued for construction':kind==='submittals'?['Approved','Approved as noted'].includes(r.status):kind==='deliverables'?r.status==='Accepted':kind==='documents'?r.status==='Issued':r.status==='Committed'||r.status==='Closed';
export const inactive=(kind,r)=>kind==='documents'&&['Superseded','Withdrawn'].includes(r.status);
export const dueOf=(kind,r)=>kind==='packages'?r.planned:kind==='commitments'?r.expected:r.due;
export function late(kind,r,asOf){
 if(isReference(r)||released(kind,r)||inactive(kind,r))return false;
 if(kind==='packages')return days(r.forecast,r.planned)>0||(days(asOf,r.planned)>0);
 return days(asOf,dueOf(kind,r))>0;
}
const sum=(rs,f)=>{const xs=rs.map(r=>number(r[f])).filter(x=>x!==null);return {amount:xs.length?xs.reduce((a,b)=>a+b,0):null,entered:xs.length,total:rs.length}};
export function commitmentSummary(rows){
 const primary=rows.filter(r=>!isReference(r)), own=primary.filter(r=>!isFramework(r)), frameworks=primary.filter(isFramework), pair=(key,f)=>{const a=own.map(f).filter(x=>x!==null);return {amount:a.length?a.reduce((s,v)=>s+v,0):null,entered:a.length,total:own.length}};
 return {count:own.length,references:rows.length-primary.length,frameworks:frameworks.length,ceiling:sum(frameworks,'value'),budget:sum(own,'budget'),value:sum(own,'value'),invoiced:sum(own,'invoiced'),balance:pair('balance',balance),headroom:pair('headroom',headroom),overBudget:own.filter(r=>headroom(r)!==null&&headroom(r)<0).length,overInvoiced:own.filter(r=>balance(r)!==null&&balance(r)<0).length,pending:own.filter(r=>['Pending','In tender','On hold','Late'].includes(r.status)).length};
}
export function documentSummary(kind,rows,asOf){
 const primary=rows.filter(r=>!isReference(r)), status={};
 for(const r of primary)status[r.status||'Unassigned']=(status[r.status||'Unassigned']||0)+1;
 return {primary:primary.length,references:rows.length-primary.length,released:primary.filter(r=>released(kind,r)).length,pending:primary.filter(r=>!released(kind,r)&&!inactive(kind,r)).length,archived:primary.filter(r=>inactive(kind,r)).length,late:primary.filter(r=>late(kind,r,asOf)).length,undated:primary.filter(r=>!isDate(dueOf(kind,r))).length,status};
}
export function linksOf(links){
 if(Array.isArray(links))return links.filter(x=>typeof x==='string'&&x.trim()).map(x=>x.trim());
 const s=String(links??'').trim();
 // Existing comma-space format; compact ID-only strings also occurred in early records.
 return s?(s.includes('://')?s.split(/,\s+/):s.split(/[,;]/)).map(x=>x.trim()).filter(Boolean):[];
}
export function webURL(v){try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null}catch{return null}}
export function addLink(record,value){
 const s=String(value??'').trim(); if(!s)throw Error('Enter a record ID or an HTTPS URL.');
 if(s===record.id)throw Error('A record cannot link to itself.');
 if(!webURL(s)&&!/^[\w.:-]+$/u.test(s))throw Error('Enter a known record ID or an HTTPS URL.');
 if(!Array.isArray(record.links)&&/[,;]\s/.test(s))throw Error('Encode separator characters in a URL before adding it.');
 if(/\s/.test(s))throw Error('Encode spaces in a URL before adding it.');
 const prior=linksOf(record.links);
 if(prior.includes(s))throw Error('This link is already attached.');
 // Do not rewrite old links unnecessarily. Preserve original storage form.
 return {...record,links:Array.isArray(record.links)?[...record.links,s]:[record.links,s].filter(Boolean).join(', ')};
}
export function removeLink(record,value){return {...record,links:Array.isArray(record.links)?record.links.filter(x=>x!==value):linksOf(record.links).filter(x=>x!==value).join(', ')}}
export function relatedIDs(kind,r){
 const common=['parentRecord','wbs','activity','cwp','contract','obligation','milestone','vendor','firm','from','component','modelElement'];
 return [...new Set([...linksOf(r.links),...common.map(k=>r[k]).filter(x=>typeof x==='string'&&x),...(Array.isArray(r.sources)?r.sources.map(x=>x.id).filter(Boolean):[])])];
}
export function matches(kind,r,f,label=(x)=>x){
 if(f.project&&r.project!==f.project)return false;
 if(f.references==='primary'&&isReference(r)||f.references==='reference'&&!isReference(r))return false;
 if(f.status&&(r.status||'Not entered')!==f.status)return false;
 if(f.party&&(r.vendor||r.firm||r.from||r.contract||r.owner||'')!==f.party)return false;
 if(f.group&&(kind==='commitments'?r.kind:kind==='packages'?r.discipline:kind==='deliverables'?r.section:kind==='documents'?r.documentType:r.spec)!==f.group)return false;
 if(f.focus==='late'&&!late(kind,r,f.asOf))return false;
 if(f.focus==='open'&&(isReference(r)||released(kind,r)||inactive(kind,r)))return false;
 if(f.focus==='released'&&(isReference(r)||!released(kind,r)))return false;
 if(f.focus==='over-budget'&&(isFramework(r)||isReference(r)||headroom(r)===null||headroom(r)>=0))return false;
 if(f.focus==='over-invoiced'&&(isFramework(r)||isReference(r)||balance(r)===null||balance(r)>=0))return false;
 if(f.focus==='framework'&&!isFramework(r))return false;
 if(f.focus==='pending'&&(isReference(r)||!['Pending','In tender','On hold','Late'].includes(r.status)))return false;
 if(f.focus==='undated'&&(isReference(r)||isDate(dueOf(kind,r))))return false;
 if(f.query){const q=f.query.trim().toLocaleLowerCase();if(![r.id,r.title,r.status,r.rev,r.spec,r.code,r.documentNo,r.documentType,r.owner,r.discipline,r.section,r.kind,r.wbs,r.cwp,r.vendor,r.firm,r.from,r.contract,...[r.wbs,r.cwp,r.vendor,r.firm,r.from,r.contract].filter(Boolean).map(label),...linksOf(r.links)].some(v=>String(v??'').toLocaleLowerCase().includes(q)))return false}
 return true;
}
export const editedFields=(kind,r)=>isReference(r)?[]:({
 commitments:['title','vendor','kind','wbs','budget','value','invoiced','status','awarded','expected'],
 packages:['title','discipline','firm','rev','status','planned','forecast','cwp'],
 submittals:['title','from','spec','rev','reviewer','submitted','due','reviewed','status'],
 deliverables:['title','section','code','owner','due','acceptance','status','reviewReference','reviewNote'],
 documents:['title','documentNo','documentType','rev','status','owner','reviewer','reviewed','due','issued']
})[kind]||[];
export function validateEdit(kind,before,draft,opts={}){
 if(kind==='deliverables'&&(!before||!before.contract))throw Error('Contract deliverables need an existing parent contract.');
 const r={...before};
 const fields=editedFields(kind,before);
 for(const k of fields){
  if(!(k in draft))continue;
  const v=draft[k];
  if(['budget','value','invoiced'].includes(k)){
   if(v===''||v==null){delete r[k];continue}
   const n=Number(v);if(!Number.isFinite(n)||n<0||n>1e15)throw Error(k+' must be a finite, non-negative amount.');r[k]=n;
  }else if(k==='rev'&&kind==='submittals'){
   if(v===''||v==null){delete r[k];continue}
   const n=Number(v);if(!Number.isSafeInteger(n)||n<0)throw Error('Submittal revision must be a non-negative whole number.');r[k]=n;
  }else if(['awarded','expected','planned','forecast','submitted','due','reviewed','issued'].includes(k)){
   if(v&&!isDate(v))throw Error(k+' must be a valid date.');r[k]=v||'';
  }else {r[k]=String(v??'').trim();if(r[k].length>5000)throw Error(k+' is too long.')}
 }
 if(!String(r.title??'').trim())throw Error('Title cannot be empty.');
 if('status' in draft&&draft.status!==before.status&&!STATUS[kind]?.includes(r.status))throw Error('Choose a recognized status.');
 if(kind==='commitments'&&'kind' in draft&&draft.kind!==before.kind&&!CONTRACT_TYPES.includes(r.kind))throw Error('Choose a recognized commitment type.');
 if(kind==='submittals'&&isDate(r.reviewed)&&isDate(r.submitted)&&r.reviewed<r.submitted)throw Error('Review date cannot precede submission.');
 if(kind==='submittals'&&r.status!==before.status&&['Approved','Approved as noted','Rejected'].includes(r.status)&&(!isDate(r.reviewed)||!r.reviewer))throw Error('A disposition requires its reviewer and review date.');
 if(kind==='documents'){
  if(!r.documentNo||!r.documentType)throw Error('Enter a document number and type.');
  if(!DOCUMENT_TYPES.includes(r.documentType))throw Error('Choose a document type.');
  if(before.rev&&r.rev!==before.rev&&['Approved','Issued','Superseded'].includes(before.status)){
   if(!['Draft','In review'].includes(r.status))throw Error('Start a changed revision as Draft or In review, not with the previous disposition.');
   r.reviewer='';r.reviewed='';r.issued='';
  }
  if(['Approved','Issued'].includes(r.status)&&(!r.rev||!r.reviewer||!isDate(r.reviewed)))throw Error('Approval or issue needs a revision, reviewer and review date.');
  if(r.status==='Issued'&&(!isDate(r.issued)||r.issued<r.reviewed))throw Error('Enter an issue date on or after the review date.');
 }
 if(kind==='deliverables'&&r.status!==before.status){
  return reviewChange(r,{status:r.status,reviewedBy:opts.reviewer,reviewReference:r.reviewReference,reviewNote:r.reviewNote,confirm:opts.confirm,sourceStatus:opts.sourceStatus});
 }
 return r;
}
export function refsFor(kind){
 return ({commitments:{vendor:'orgs',wbs:'wbs'},packages:{firm:'orgs',cwp:'wbs'},submittals:{from:'orgs'},deliverables:{contract:'commitments',wbs:'wbs',activity:'activities',obligation:'requirements'}})[kind]||{};
}
export const csvCell=v=>'"'+String(v??'').replace(/"/g,'""').replace(/^[=+\-@]/,"'$&")+'"';
