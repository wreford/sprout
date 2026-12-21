import {isDate,linksOf} from './commercial-workspace-model.js';
export const PURPOSES=['For review','For information','For construction','As-built / handover'];
export const DOC_KINDS=['documents','packages','submittals'];
export const REVIEWS=['Approved','Approved as noted','Revise and resubmit','Rejected','Information acknowledged'];
const str=v=>String(v??'').trim(),need=(v,msg)=>{if(!str(v))throw Error(msg);return str(v)};
const date=(v,msg)=>{if(!isDate(v))throw Error(msg);return v};
export function lineSnapshot(kind,r,project){
 if(!DOC_KINDS.includes(kind)||!r||r.project!==project)throw Error('Choose a controlled document from this project.');
 if(r.detailReference||['Superseded','Withdrawn'].includes(r.status))throw Error('An administrative reference, superseded or withdrawn record cannot be an issue line.');
 const rev=str(r.rev);if(!rev)throw Error('Document revision is missing. Record the revision in the owning register first.');
 return {kind,id:r.id,number:str(r.documentNo||r.code||r.id),title:str(r.title||r.name||r.id),revision:rev,disposition:str(r.status)};
}
export function addLine(draft,kind,r){if(draft.status!=='Draft')throw Error('Issued line snapshots cannot be edited.');const l=lineSnapshot(kind,r,draft.project);if((draft.lines||[]).some(x=>x.kind===kind&&x.id===r.id))throw Error('This controlled document is already on the transmittal.');return {...draft,lines:[...(draft.lines||[]),l]}}
export function removeLine(draft,kind,id){if(draft.status!=='Draft')throw Error('Issued lines cannot be removed.');return {...draft,lines:(draft.lines||[]).filter(x=>x.kind!==kind||x.id!==id),links:linksOf(draft.links).filter(x=>x!==id)}}
export function addRecipient(draft,org,contact,id){
 if(draft.status!=='Draft')throw Error('Issue distribution is frozen. Use a new transmittal for redistribution.');
 if(!org||!org.id||org.project&&org.project!==draft.project)throw Error('Choose an organization in this project or shared register.');
 const name=need(contact,'Enter the intended recipient name.');if((draft.recipients||[]).some(x=>x.org===org.id&&x.contact.toLowerCase()===name.toLowerCase()))throw Error('Recipient already exists on this distribution.');
 return {...draft,recipients:[...(draft.recipients||[]),{id,org:org.id,organization:str(org.name||org.title||org.id),contact:name}]}
}
export function removeRecipient(draft,id){if(draft.status!=='Draft')throw Error('Issued distribution cannot be removed.');const gone=(draft.recipients||[]).find(x=>x.id===id),recipients=(draft.recipients||[]).filter(x=>x.id!==id);return {...draft,recipients,links:linksOf(draft.links).filter(x=>x!==gone?.org||recipients.some(r=>r.org===x))}}
export function validateDraft(before,d,existing){
 if(before.status!=='Draft')throw Error('Issued transmittals retain their frozen issue identity.');
 const r={...before,title:need(d.title,'Enter transmittal title.'),number:need(d.number,'Enter transmittal number.'),purpose:d.purpose,sender:need(d.sender,'Enter document controller / sender.'),due:d.due||'',notes:str(d.notes),status:'Draft'};
 if(!PURPOSES.includes(r.purpose))throw Error('Choose an issue purpose.');
 if(r.due)date(r.due,'Expected response date is invalid.');
 if(existing.some(x=>x.id!==r.id&&x.project===r.project&&str(x.number).toLowerCase()===r.number.toLowerCase()))throw Error('This transmittal number already exists in the project.');
 const links=[...new Set([...linksOf(r.links),...(r.lines||[]).map(x=>x.id),...(r.recipients||[]).map(x=>x.org)])];r.links=links;return r
}
const approvedForConstruction=(kind,status)=>kind==='documents'?status==='Issued':kind==='packages'?status==='Issued for construction':kind==='submittals'?['Approved','Approved as noted'].includes(status):false;
export function issueTransmittal(draft,db,d){
 if(draft.status!=='Draft'||!draft.number||!draft.title||!(draft.lines||[]).length||!(draft.recipients||[]).length)throw Error('Save complete draft metadata with at least one revision and recipient.');
 if(!d.confirmAuthority)throw Error('Acknowledge this records distribution in this browser only; no transmission or release is made.');
 if(new Set(draft.lines.map(x=>x.kind+'|'+x.id)).size!==draft.lines.length||new Set(draft.recipients.map(x=>x.org+'|'+String(x.contact).toLowerCase())).size!==draft.recipients.length)throw Error('Duplicate revisions or distribution recipients.');
 const issued=date(d.issued,'Issue date is required.');if(draft.due&&draft.due<issued)throw Error('Response due date cannot precede issue.');
 const issuedBy=need(d.issuedBy,'Enter who recorded issue.'),issueReference=need(d.issueReference,'Enter the recorded distribution reference.');
 // Capture only actual current revision identifiers, never attach an invented file.
 if(draft.recipients.some(x=>!(db.orgs||[]).some(o=>o.id===x.org&&(!o.project||o.project===draft.project))))throw Error('A distribution organization is no longer available. Refresh the draft recipients.');
 const lines=draft.lines.map(l=>{const row=(db[l.kind]||[]).find(x=>x.id===l.id),fresh=lineSnapshot(l.kind,row,draft.project);if(fresh.revision!==l.revision)throw Error(l.number+' changed revision; refresh the draft line before issuing.');if(draft.purpose==='For construction'&&!approvedForConstruction(l.kind,fresh.disposition))throw Error(l.number+' has not reached the recorded construction disposition.');return fresh});
 return {...draft,lines,status:'Issued',issued,issuedBy,issueReference,links:[...new Set([...linksOf(draft.links),...lines.map(x=>x.id),...draft.recipients.map(x=>x.org)])]}
}
function live(r){return ['Issued','Receipts complete','Review complete'].includes(r.status)}
export function stateOf(r){
 if(r.status==='Draft'||r.status==='Closed')return r.status;
 const rs=r.recipients||[],allReceipt=rs.length>0&&rs.every(x=>x.received),allReview=rs.length>0&&rs.every(x=>x.reviewed);
 return allReceipt?r.purpose==='For review'&&allReview?'Review complete':'Receipts complete':'Issued'
}
export function receipt(r,id,d){
 if(!live(r))throw Error('Receipt can only be recorded on an issued transmittal.');
 const old=r.recipients.find(x=>x.id===id);if(!old||old.received)throw Error('Receipt is already recorded or recipient is missing.');
 const received=date(d.received,'Receipt date is required.');if(received<r.issued)throw Error('Receipt cannot precede issue.');
 const recipients=r.recipients.map(x=>x.id===id?{...x,received,receivedBy:need(d.receivedBy,'Enter recipient/receipt recorder.'),receiptReference:need(d.receiptReference,'Enter receipt reference.')}:x),next={...r,recipients};return {...next,status:stateOf(next)}
}
export function review(r,id,d){
 if(!live(r)||r.purpose!=='For review')throw Error('Formal review belongs to an issued For review transmittal.');
 const old=r.recipients.find(x=>x.id===id);if(!old?.received||old.reviewed)throw Error('Record receipt first. A recorded review is retained.');
 const reviewed=date(d.reviewed,'Review date is required.');if(reviewed<old.received)throw Error('Review cannot precede receipt.');
 if(!REVIEWS.includes(d.disposition))throw Error('Choose review result.');
 const recipients=r.recipients.map(x=>x.id===id?{...x,reviewed,reviewedBy:need(d.reviewedBy,'Enter reviewer.'),disposition:d.disposition,reviewReference:need(d.reviewReference,'Enter review reference.'),reviewNote:need(d.reviewNote,'Record the disposition or conditions.')}:x),next={...r,recipients};return {...next,status:stateOf(next)}
}
export function closeTransmittal(r,d){
 if(!live(r)||stateOf(r)!==(r.purpose==='For review'?'Review complete':'Receipts complete'))throw Error('Complete all required receipts and reviews before closing.');
 const closed=date(d.closed,'Close date is required.');if(closed<r.issued||r.recipients.some(x=>closed<x.received||(x.reviewed&&closed<x.reviewed)))throw Error('Close date cannot precede issue, receipt or review.');
 return {...r,status:'Closed',closed,closedBy:need(d.closedBy,'Enter who closed the distribution record.'),closeReference:need(d.closeReference,'Enter close-out reference.')}
}
export function transmittalSummary(rows,asOf){
 const issued=rows.filter(r=>r.status!=='Draft'),open=issued.filter(r=>r.status!=='Closed'),receipts=open.flatMap(r=>(r.recipients||[]).filter(x=>!x.received)),reviews=open.flatMap(r=>r.purpose==='For review'?(r.recipients||[]).filter(x=>!x.reviewed):[]);
 return {drafts:rows.length-issued.length,open:open.length,closed:issued.length-open.length,receipts:receipts.length,reviews:reviews.length,late:open.filter(r=>r.due&&r.due<asOf&&((r.recipients||[]).some(x=>!x.received)||r.purpose==='For review'&&(r.recipients||[]).some(x=>!x.reviewed))).length}
}
