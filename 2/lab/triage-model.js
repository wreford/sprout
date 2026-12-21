// Triage is a review inbox, not an alternative register or approval system.
// Every card is an actual current source record and source revision.
import {APPS} from '../demo/apps.js';
import {validDate,datePart,shiftDate,DAY_MS,dateMS} from '../../engine/time.js';
import {parseIds} from '../host/schedule-logic.js';
import {recordURL} from '../host/core-directory.js';
const labels={rfis:'RFI',submittals:'Submittal',actions:'Action',issues:'Issue',risks:'Risk',requirements:'Requirement',assumptions:'Assumption',permits:'Permit',inventory:'Materials',packages:'Design package',wbs:'Work package',commitments:'Commitment',deliverables:'Contract deliverable',changes:'Change',punch:'Deficiency',safety:'Safety', 'field-reports':'Field observation'};
export const KINDS=Object.keys(labels);
const apps=new Map(APPS.filter(a=>a.data).map(a=>[a.data,a]));
const key=(kind,id)=>kind+'\u0000'+id;
export const cardKey=card=>key(card.kind,card.id);
export const reviewId=(kind,id)=>'triage-'+kind+':'+encodeURIComponent(id);
export const dateLabel=(d,today)=>!d?'No due date':d<today?Math.round((dateMS(today)-dateMS(d))/DAY_MS)+' d overdue':d===today?'Due today':'Due '+d;
const str=x=>typeof x==='string'?x.trim():'';
const status=(r,kind)=>str(r.status)||(kind==='field-reports'?str(r.type)||'Observation':'Status not set');
const active=(kind,r,today)=>{
 if(kind==='field-reports')return true;
 if(kind==='deliverables')return ['Submitted','Blocked'].includes(r.status)||(r.status!=='Accepted'&&validDate(r.due)&&r.due<=today);
 if(kind==='wbs')return ['Constrained','On hold'].includes(r.status);
 if(kind==='punch')return ['Open','Done'].includes(r.status);
 if(kind==='permits'&&r.status==='Issued')return validDate(r.expires)&&r.expires<=shiftDate(today,30);
 if(kind==='changes')return ['Draft','Pending','Priced'].includes(r.status);
 if(kind==='assumptions')return ['Open','Invalidated'].includes(r.status);
 const tone=apps.get(kind)?.statuses?.[r.status];return ['open','warn','bad'].includes(tone)||['rfis','permits','inventory'].includes(kind)&&tone==='muted';
};
const dueOf=(kind,r)=>{const field={requirements:'expected',assumptions:'verify',inventory:'need',packages:'planned',permits:'expires'}[kind]||'due';const x=r[field];return validDate(x)?x:''};
const detailOf=(kind,r)=>{
 if(kind==='rfis')return str(r.question);
 if(kind==='risks')return [str(r.cause),str(r.effect),str(r.response)].filter(Boolean).join(' · ');
 if(kind==='requirements')return [str(r.need)&&'Needs: '+r.need,str(r.have)&&'Design: '+r.have].filter(Boolean).join(' · ');
 if(kind==='assumptions')return [str(r.basis),str(r.ifwrong)].filter(Boolean).join(' · ');
 if(kind==='deliverables')return [str(r.acceptance),str(r.reviewNote)].filter(Boolean).join(' · ');
 return [r.notes,r.description,r.reason,r.scope,r.location,r.level].map(str).filter(Boolean).join(' · ');
};
const ownerOf=r=>str(r.owner)||str(r.to)||str(r.reviewer)||(!validDate(r.raised)?str(r.raised):'')||str(r.by)||str(r.trade)||str(r.firm)||str(r.vendor);
export function projectQueue(records,reviews,{project,today,holds=new Map(),photos=new Map()}={}){
 const openBySource=new Map(),byReview=new Map(reviews.filter(r=>r.project===project).map(r=>[key(r.sourceKind,r.sourceId),r]));
 for(const x of records)if(x.kind==='actions'&&x.r.project===project&&x.r.status==='Open'){
  for(const ref of new Set([x.r.from,...parseIds(x.r.links)].filter(Boolean))){if(!openBySource.has(ref))openBySource.set(ref,[]);openBySource.get(ref).push(x.r)}
 }
 const cards=[];
 for(const x of records){
  const {kind,r,n}=x;if(!KINDS.includes(kind)||r.project!==project||r.removed||!active(kind,r,today))continue;
  const id=r.id, k=key(kind,id),rev=byReview.get(k),match=rev&&rev.sourceRevision===n,hold=holds.get(k),due=dueOf(kind,r);
  let disposition='queue';
  if(match&&rev.state==='reviewed')disposition='reviewed';
  else if(match&&rev.state==='later'&&validDate(rev.until)&&rev.until>today)disposition='later';
  const safety=kind==='safety'||kind==='field-reports'&&['hazard','near-miss'].includes(r.type);
  const past=due&&due<today,urgent=r.priority==='High'||r.status==='Not met'||r.status==='Constrained'||r.status==='On hold'||r.status==='Late';
  let rank=safety?0:past?1:hold||urgent?2:due&&due<=shiftDate(today,7)?3:4;
  const why=safety?'Stored safety flag':past?'Past stored due date':hold?'PACK mapped hold':urgent?'Stored priority/status':rank===3?'Due within 7 days':'Needs review';
  const assigned=openBySource.get(id)||[];
  const label=kind==='field-reports'?(str(r.type)||labels[kind]).replaceAll('-',' '):labels[kind];
  cards.push({kind,id,k,n,r,label,title:str(r.title)||str(r.name)||id,detail:detailOf(kind,r),status:status(r,kind),rank,why,due,owner:ownerOf(r),date:datePart(r.at||r.on||r.raised||r.applied||r.made),disposition,review:match?rev:null,changed:!!rev&&!match,hold:hold||null,photo:photos.get(id)||null,followups:assigned.filter(a=>a.id!==id),href:'../apps/'+recordURL(kind,id,{capture:true,project})});
 }
 return cards.sort((a,b)=>a.rank-b.rank||(a.due||'9999').localeCompare(b.due||'9999')||b.date.localeCompare(a.date)||a.title.localeCompare(b.title)||a.k.localeCompare(b.k));
}
export function filterQueue(cards,{mode='queue',kind='',query='',order='attention'}={}){
 const words=query.toLocaleLowerCase().split(/\s+/).filter(Boolean);
 const result=cards.filter(c=>c.disposition===mode&&(!kind||c.kind===kind)&&words.every(w=>[c.title,c.id,c.label,c.owner,c.status,c.detail,c.why].join(' ').toLocaleLowerCase().includes(w)));
 return order==='newest'?result.sort((a,b)=>b.date.localeCompare(a.date)||a.rank-b.rank||a.title.localeCompare(b.title)):result;
}
export function mappedHolds(packages){
 const map=new Map();for(const p of packages||[])for(const h of p.holds||[]){const k=key(h.kind,h.id);if(!map.has(k))map.set(k,new Set());for(const a of h.activity||[])map.get(k).add(a.id)}
 return new Map([...map].filter(([,ids])=>ids.size).map(([k,ids])=>[k,ids.size]));
}
export function reviewWrites(card,{state,actor,today,until='',instruction='',owner='',due='',actionId='',at=new Date().toISOString()}={}){
 if(!card?.id||!Number.isSafeInteger(card.n)||!validDate(today)||!str(actor)||!['reviewed','later','queue','followup'].includes(state))throw Error('Choose a current source and provide your name.');
 if(state==='later'&&(!validDate(until)||until<=today))throw Error('Choose a review date after today.');
 const review={id:reviewId(card.kind,card.id),project:card.r.project,sourceKind:card.kind,sourceId:card.id,sourceRevision:card.n,state:state==='followup'?'reviewed':state,until:state==='later'?until:'',reviewedBy:str(actor),at,links:card.id};
 const rows=[['triage-reviews',review.id,review]];
 if(state==='followup'){
  if(card.kind==='actions'||card.followups.length)throw Error('An action is already available for this source.');
  if(!actionId||!str(instruction)||!str(owner)||!validDate(due))throw Error('Enter an instruction, owner, and due date.');
  const action={id:actionId,project:card.r.project,title:str(instruction),owner:str(owner),due,status:'Open',from:card.id,links:card.id};review.action=action.id;rows.push(['actions',action.id,action]);
 }
 return rows;
}
// Fixed-sized card window. Scroll geometry stays stable for arbitrarily large
// queues; a small number of cards, not the whole history, are in the DOM.
export function windowRange(count,scrollTop,stride,viewport,overscan=2){
 const first=Math.min(Math.max(0,count-1),Math.max(0,Math.floor(scrollTop/stride)));
 const start=Math.max(0,first-overscan),end=Math.min(count,first+Math.max(1,Math.ceil(viewport/stride))+overscan);
 return {first:start===end?0:first,start,end,top:start*stride,bottom:(count-end)*stride};
}
