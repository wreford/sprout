// TRACE reads/writes the existing requirements register. No second requirement or
// evidence record type: explicit evidence references point to existing project records.
export const METHODS=['Analysis','Inspection','Test','Demonstration','Review'];
export const STATES=['Open','Revising','Not met','Met'];
export const APPLICABILITY=['Unassessed','Applicable','Not applicable'];
export const ALLOCATION=new Set(['wbs','activities','components','model-elements','packages','deliverables']);
const str=v=>String(v??'').trim();
const textOf=r=>str(r.title||r.name||r.summary||r.id);
export const isLegal=r=>Boolean(r.legalReference||r.legalLaw);
export const isLibrary=r=>String(r.id).startsWith('standard-requirement-')||r.status==='In the standard';
export const isNeed=r=>String(r.id).startsWith('need-');
export const isoDate=x=>/^\d{4}-\d{2}-\d{2}$/.test(str(x))&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
export const urlsOnly=s=>{try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null}catch{return null}};
export function idsOf(value){
 if(typeof value==='string'){
  const s=value.trim();
  if(s.startsWith('[')){try{return idsOf(JSON.parse(s))}catch{}}
  return s.split(/[,\n]/).map(str).filter(Boolean)
 }
 if(Array.isArray(value))return [...new Set(value.flatMap(x=>typeof x==='object'&&x!==null?idsOf(x.id):idsOf(x)))];
 return [];
}
const uniq=a=>[...new Set(a)];
export const linkedIds=r=>uniq(idsOf(r.links));
const explicitIds=r=>uniq([...linkedIds(r),...idsOf(r.from),...idsOf(r.obligation),...idsOf(r.sources),...idsOf(r.parentRequirement),...idsOf(r.requirements)]);
export const evidenceIds=r=>uniq(idsOf(r.verificationEvidence));
export const legalApplicability=r=>isLegal(r)?(APPLICABILITY.includes(r.legalApplicability)?r.legalApplicability:'Unassessed'):'';
export function scope(records,project){return records.filter(r=>r.project===project&&!isLibrary(r)&&!isNeed(r))}
export function index(records,project){
 const byId=new Map(),inbound=new Map();
 for(const r of records){
  if(r.project&&r.project!==project)continue;
  if(!byId.has(r.id))byId.set(r.id,[]);
  byId.get(r.id).push(r);
  for(const id of explicitIds(r)){
   if(!inbound.has(id))inbound.set(id,[]);
   inbound.get(id).push(r);
  }
 }
 const resolve=id=>{const a=byId.get(id)||[];return a.length===1?a[0]:null};
 return {byId,inbound,resolve};
}
export function relation(r,graph){
 const direct=uniq([...explicitIds(r),...evidenceIds(r)]).map(id=>({id,target:graph.resolve(id),direction:'Out',external:urlsOnly(id),ambiguous:(graph.byId.get(id)||[]).length>1}));
 const seen=new Set(direct.map(x=>x.id));
 const reverse=(graph.inbound.get(r.id)||[]).filter(x=>x.id!==r.id&&!seen.has(x.id)).map(target=>({id:target.id,target,direction:'In'}));
 return [...direct,...reverse];
}
export function assess(r,graph,date){
 const links=relation(r,graph),allocation=links.filter(x=>x.target&&ALLOCATION.has(x.target.kind)),parents=links.filter(x=>x.direction==='Out'&&x.target?.kind==='requirements');
 const evidence=evidenceIds(r).map(id=>graph.resolve(id)).filter(Boolean);const evidenceMissing=evidenceIds(r).filter(id=>!graph.resolve(id));
 const app=legalApplicability(r),excluded=app==='Not applicable'&&!!str(r.legalBasis),pending=r.status!=='Met'&&!excluded;
 const review=!!(evidenceIds(r).every(id=>linkedIds(r).includes(id))&&str(r.verificationReviewer)&&isoDate(r.verificationDate)&&str(r.have)&&METHODS.includes(r.verify)&&(str(r.verificationReference)||evidence.length)&&!evidenceMissing.length);
 // A legacy Met claim is shown as-is, not elevated into reviewed verification.
 const verified=r.status==='Met'&&review&&!!str(r.owner)&&(!isLegal(r)||(app==='Applicable'&&!!str(r.legalBasis)));
 const issues=[];
 if(!excluded&&!str(r.owner))issues.push('unassigned');
 if(!excluded&&!allocation.length)issues.push('unallocated');
 if(!excluded&&!METHODS.includes(r.verify))issues.push('method');
 if(pending&&isoDate(r.expected)&&r.expected<date)issues.push('overdue');
 if(isLegal(r)&&(app==='Unassessed'||!str(r.legalBasis)))issues.push('applicability');
 if(r.status==='Met'&&!verified)issues.push('review');
 if(links.some(x=>!x.target&&!x.external)||evidenceMissing.length)issues.push('unresolved');
 if(r.status==='Not met')issues.push('not-met');
 return {r,links,allocation,parents,evidence,review,verified,app,excluded,pending,issues,issueCount:issues.length,unresolved:links.filter(x=>!x.target&&!x.external)};
}
export const ISSUE_LABELS={unassigned:'No accountable owner',unallocated:'No design/work allocation',method:'No verification method',overdue:'Verification overdue',applicability:'Applicability not established',review:'Stored Met without complete review',unresolved:'Unresolved link', 'not-met':'Not met'};
export function summary(rows){
 return {all:rows.length,verified:rows.filter(x=>x.verified).length,met:rows.filter(x=>x.r.status==='Met').length,pending:rows.filter(x=>x.pending).length,excluded:rows.filter(x=>x.excluded).length,unallocated:rows.filter(x=>x.issues.includes('unallocated')).length,overdue:rows.filter(x=>x.issues.includes('overdue')).length,unassigned:rows.filter(x=>x.issues.includes('unassigned')).length,unassessed:rows.filter(x=>x.issues.includes('applicability')).length,review:rows.filter(x=>x.issues.includes('review')).length}
}
const lowered=s=>str(s).toLocaleLowerCase('en-CA');
export function filterRows(rows,f={}){
 const q=lowered(f.search).split(/\s+/).filter(Boolean);
 return rows.filter(x=>{
  const r=x.r;
  if(f.status&&(f.status==='@other'?STATES.includes(r.status):r.status!==f.status))return false;
  if(f.method&&(f.method==='@unset'?METHODS.includes(r.verify):r.verify!==f.method))return false;
  if(f.owner&&(f.owner==='@unset'?!!str(r.owner):r.owner!==f.owner))return false;
  if(f.issue&&!x.issues.includes(f.issue))return false;
  if(f.source==='legal'&&!isLegal(r)||f.source==='project'&&isLegal(r))return false;
  if(f.app&&x.app!==f.app)return false;
  if(f.allocation&&(f.allocation==='@none'?x.allocation.length>0:!x.allocation.some(a=>a.target.kind===f.allocation)))return false;
  if(f.scope==='verified'&&!x.verified||f.scope==='pending'&&!x.pending||f.scope==='excluded'&&!x.excluded)return false;
  if(q.length&&!q.every(w=>lowered([r.id,r.title,r.need,r.have,r.source,r.owner,...x.links.map(y=>y.target?y.id+' '+textOf(y.target):y.id)].join(' ')).includes(w)))return false;
  return true;
 })
}
export function matrix(rows){
 const methods=[...METHODS,'@unset'],states=[...STATES,'Other'],m=new Map();
 for(const k of methods)m.set(k,Object.fromEntries(states.map(s=>[s,0])));
 for(const x of rows){const r=x.r;const method=METHODS.includes(r.verify)?r.verify:'@unset';const s=STATES.includes(r.status)?r.status:'Other';m.get(method)[s]++}
 return {methods,states,counts:m};
}
export function searchTargets(graph,needle,omit=[],limit=12) {
 const q=lowered(needle).split(/\s+/).filter(Boolean),excluded=new Set(omit);if(!q.length)return [];
 const out=[];
 for(const [id,rr] of graph.byId){if(excluded.has(id)||rr.length!==1)continue;const r=rr[0];if(q.every(w=>lowered(id+' '+textOf(r)+' '+r.kind).includes(w)))out.push(r)}
 out.sort((a,b)=>Number(b.id===needle)-Number(a.id===needle)||textOf(a).localeCompare(textOf(b)));
 return out.slice(0,limit);
}
export function updated(original,form,{review=false,reviewer='',graph,newRecord=false}={}){
 const next={...original};const errors=[];
 for(const field of ['title','source','need','have','owner','verify','status','expected','from','legalBasis','legalApplicability'])if(field in form){const v=str(form[field]);if(v!==str(original[field]))next[field]=v}
 if(form.linkEdited){const ids=uniq(form.links.map(str).filter(Boolean)),before=new Set(linkedIds(original));for(const id of ids){if(id===original.id)errors.push('A requirement cannot link to itself.');if(!before.has(id)&&!graph.resolve(id)&&!urlsOnly(id))errors.push('New link is not a unique scoped record or an HTTPS bookmark: '+id)}next.links=ids.join(', ')}
 if(next.from!==original.from&&next.from&&!graph.resolve(next.from)&&!urlsOnly(next.from))errors.push('Parent need must resolve uniquely in this project or shared records.');
 if(!str(next.title)||!str(next.source)||!str(next.need))errors.push('Requirement, source and acceptance criterion are required.');
 for(const k of ['answerHours','answerCost'])if(k in form&&str(form[k])!==str(original[k])){const raw=str(form[k]),n=Number(raw);if(!raw)delete next[k];else if(!Number.isFinite(n)||n<0)errors.push('Estimated hours and cost must be non-negative numbers.');else next[k]=n}
 if(next.expected&&!isoDate(next.expected))errors.push('Verification due date must be a valid date.');
 if(next.verify&&!METHODS.includes(next.verify))errors.push('Choose a recognized verification method.');
 if(!STATES.includes(next.status)&&next.status!==original.status)errors.push('Choose a project requirement status.');
 if(isLegal(next)){
  const app=legalApplicability(next);
  if(app!=='Unassessed'&&!str(next.legalBasis))errors.push('Applicability decision needs a recorded basis.');
  if(next.status==='Met'&&(app!=='Applicable'||!str(next.legalBasis)))errors.push('Legal requirements can be Met only where assessed Applicable with a basis.');
 }
 // Existing unreviewed Met records are never silently promoted. Any change to
 // the claim, criterion, method, source, or approval inputs invalidates a prior
 // review; prompt for review, not a fabricated finding.
 const changedClaim=newRecord||['title','source','need','have','verify','status','legalApplicability','legalBasis','from'].some(k=>str(next[k])!==str(original[k]));
 if(review){
  const ev=uniq((form.evidence||[]).map(str).filter(Boolean)),ref=str(form.verificationReference),date=str(form.verificationDate);
  if(!str(reviewer)||!isoDate(date)||!str(next.owner)||!METHODS.includes(next.verify)||!str(next.have)||str(next.have).includes('Applicability and verification not assessed'))errors.push('Review requires reviewer, valid date, accountable owner, method and a recorded finding.');
  if(!ref&&!ev.length)errors.push('Review requires an evidence reference or selected evidence record.');
  if(ev.some(id=>id===next.id||!graph.resolve(id)))errors.push('Review evidence must resolve to an existing, unique project/shared record.');
  if(ev.some(id=>!linkedIds(next).includes(id)))errors.push('Select evidence from linked records; add the link first.');
  if(isLegal(next)&&(legalApplicability(next)!=='Applicable'||!str(next.legalBasis)))errors.push('Assess applicability before recording legal verification.');
  next.verificationReviewer=str(reviewer);next.verificationDate=date;next.verificationReference=ref;next.verificationEvidence=ev;
 }else{
  if(next.status==='Met'&&changedClaim)errors.push('Record a review and supporting evidence before changing a Met claim.');
  if((changedClaim||next.status!=='Met'&&evidenceIds(original).some(id=>!linkedIds(next).includes(id)))&&(next.verificationReviewer||next.verificationDate)){delete next.verificationReviewer;delete next.verificationDate;delete next.verificationReference;delete next.verificationEvidence}
  if(next.status==='Met'&&evidenceIds(original).some(id=>!linkedIds(next).includes(id)))errors.push('Removing reviewed evidence requires a new review, or reopening the requirement.');
 }
 return {next,errors};
}
export function diff(before,after){return uniq([...Object.keys(before),...Object.keys(after)]).filter(k=>JSON.stringify(before[k])!==JSON.stringify(after[k])).map(key=>({key,before:before[key],after:after[key]}))}
