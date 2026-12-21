// Turnover review is a read-only projection of the canonical scope and evidence registers.
// WBS boundaries are useful coordination proxies until a real system hierarchy is recorded.
import {modelLinks} from './project-graph.js';
import {MEASURES,CLAIMS,context as progressContext,belongs,scopedMeasures,summary as progressSummary} from './quantity-progress-model.js';
export const KINDS=['projects','wbs','activities','milestones','components','model-elements','requirements','punch','documents','submittals','packages','deliverables','commitments','actions','rfis','issues',MEASURES,CLAIMS];
export const LANES=[
 ['construction','Construction'],['testing','Tests & demonstrations'],['verification','Other verification'],
 ['deficiencies','Deficiencies'],['dossier','Contract deliverables'],['documents','Documents & submittals'],
 ['commercial','Commitments'],['followup','Open items'],['milestones','Milestones / reviews']
];
const title=r=>r.title||r.name||r.element||r.id;
const s=v=>String(v??'').trim().toLowerCase();
const links=r=>typeof r.links==='string'?r.links.split(',').map(x=>x.trim()).filter(Boolean):Array.isArray(r.links)?r.links.filter(x=>typeof x==='string'):[];
const label=(r,state,reason)=>({record:r,state,reason});
const blank=v=>v==null||String(v).trim()==='';
const status=(r,...values)=>values.includes(s(r.status));
function classification(r){
 switch(r.kind){
  case 'activities':{
   const n=Number(r.pct);
   if(blank(r.pct)||!Number.isFinite(n)||n<0||n>100)return label(r,'unknown','Progress not reported');
   return label(r,n===100?'recorded':'pending',n+'% reported progress; not acceptance');
  }
  case 'milestones':
   if(r.planningDetail)return label(r,'context','Planning review checkpoint; not independent acceptance');
   return label(r,r.done===true?'recorded':r.done===false?'pending':'unknown',r.done===true?'Milestone marked done; not release':r.done===false?'Milestone not marked done':'Milestone disposition missing');
  case 'requirements':
   return label(r,status(r,'met')&&!blank(r.have)?'recorded':status(r,'met')?'unknown':status(r,'not met')?'attention':status(r,'open','revising')?'pending':'unknown',
     status(r,'met')&&!blank(r.have)?'Reported met; evidence statement supplied':status(r,'met')?'Marked met without evidence statement':'Requirement disposition: '+(r.status||'missing'));
  case 'punch':
   return label(r,status(r,'closed','done')?'recorded':status(r,'open')?'attention':'unknown',status(r,'closed','done')?'Marked '+r.status:'Deficiency disposition: '+(r.status||'missing'));
  case 'deliverables':
   return label(r,status(r,'accepted')&&!blank(r.reviewedBy)&&!blank(r.reviewReference)?'recorded':status(r,'accepted')?'unknown':status(r,'blocked')?'attention':status(r,'submitted','in progress','not started')?'pending':'unknown',
     status(r,'accepted')&&!blank(r.reviewedBy)&&!blank(r.reviewReference)?'Acceptance recorded with review reference':status(r,'accepted')?'Acceptance lacks reviewer/reference':'Deliverable disposition: '+(r.status||'missing'));
  case 'documents':
   return label(r,'context','Document registered; system handover acceptance not established');
  case 'submittals':
   return label(r,r.detailReference?'context':status(r,'approved','approved as noted')?'context':status(r,'revise and resubmit')?'attention':status(r,'under review','waiting on design','not yet due')?'pending':'unknown',r.detailReference?'Administrative reference only':'Submittal disposition: '+(r.status||'missing')+'; not system acceptance');
  case 'packages':
   return label(r,'context',r.detailReference?'Administrative reference only':'Design issue status: '+(r.status||'missing')+'; not handover');
  case 'commitments':
   return label(r,r.detailReference||status(r,'parent reference','committed')?'context':status(r,'pending','in tender')?'pending':'unknown',r.detailReference?'Parent contract reference only':'Commercial status: '+(r.status||'missing')+'; not final account or release');
  case 'actions':case 'rfis':case 'issues':
   return label(r,r.detailReference?'context':status(r,'closed','done','answered','resolved','complete','completed')?'recorded':blank(r.status)?'unknown':'attention',r.detailReference?'Administrative reference only':'Linked follow-up: '+(r.status||'missing'));
  default:return null;
 }
}
const laneOf=r=>r.kind==='activities'?'construction':r.kind==='requirements'?['test','demonstration'].includes(s(r.verify))?'testing':'verification':({milestones:'milestones',punch:'deficiencies',deliverables:'dossier',documents:'documents',submittals:'documents',packages:'documents',commitments:'commercial',actions:'followup',rfis:'followup',issues:'followup'})[r.kind];
const uniq=a=>[...new Set(a)];
export function buildTurnover(rows,project){
 const scoped=rows.filter(r=>r.project===project||(r.kind==='projects'&&r.id===project));
 const index=new Map(),ambiguous=new Set();
 for(const r of scoped){if(r.kind==='projects')continue;if(index.has(r.id)){ambiguous.add(r.id);continue}index.set(r.id,r)}
 for(const id of ambiguous)index.delete(id);
 const wbs=new Map([...index.values()].filter(r=>r.kind==='wbs').map(r=>[r.id,r]));
 const parents=new Map(),children=new Map();
 for(const r of wbs.values()){if(wbs.has(r.parent)&&r.parent!==r.id){parents.set(r.id,r.parent);if(!children.has(r.parent))children.set(r.parent,[]);children.get(r.parent).push(r)}}
 const ancestor=(id)=>{const seen=new Set();while(wbs.has(id)&&!seen.has(id)){seen.add(id);id=parents.get(id)}return seen};
 const family=id=>{const seen=new Set(),todo=[id];for(let n=0;n<todo.length;n++){const k=todo[n];if(seen.has(k))continue;seen.add(k);for(const r of children.get(k)||[])todo.push(r.id)}return seen};
 const root=wbs.has(project)?project:[...wbs.values()].find(r=>r.type==='Project'&&!parents.has(r.id))?.id;
 const top=(children.get(root)||[]).filter(r=>r.type==='WBS'&&!r.planningDetail).sort((a,b)=>(a.seq??99)-(b.seq??99)||title(a).localeCompare(title(b)));
 // A model element belongs to an explicit component by modelElement, not a guessed name.
 const modelComponents=new Map();
 for(const r of index.values())if(r.kind==='components'&&r.modelElement){if(!modelComponents.has(r.modelElement))modelComponents.set(r.modelElement,[]);modelComponents.get(r.modelElement).push(r)}
 const legacy=modelLinks([...index.values()].filter(r=>r.kind==='components'&&!r.detailOf),[...index.values()].filter(r=>r.kind==='model-elements'));
 // Unique legacy component name ↔ model element identity is the canonical mapping.
 const anchor=(r)=>{
  if(!r)return [];
  if(r.kind==='wbs')return [r.id];
  if(r.kind==='model-elements'){const own=index.get(r.component);if(own?.kind==='components')return anchor(own);const matches=modelComponents.get(r.id)||[];if(matches.length===1)return anchor(matches[0]);if(matches.length>1)return [];const c=legacy.lookup(r.element).component;return c?anchor(c):[]}
  if(['activities','components','milestones'].includes(r.kind)){
    const result=[r.wbs].filter(id=>wbs.has(id));
    if(r.kind==='components'&&index.get(r.activity)?.kind==='activities')result.push(...anchor(index.get(r.activity)));
    if(r.kind==='milestones'&&index.get(r.control)?.kind==='activities'&&!result.length)result.push(...anchor(index.get(r.control)));
    return uniq(result);
  }
  return [];
 };
 const assigned=new Map(), evidence=new Map();
 const direct=(r)=>{
   const a=anchor(r), refs=[];if(['activities','milestones'].includes(r.kind)&&a.length)return a;
   for(const f of ['wbs','activity','control','cwp','pwp','milestone','scope','component','modelElement'])if(typeof r[f]==='string')refs.push(r[f]);
   for(const id of links(r))refs.push(id);
   for(const o of (Array.isArray(r.sources)?r.sources:[]))if(o&&typeof o.id==='string'&&index.get(o.id)?.kind===o.kind)refs.push(o.id);
   const ids=uniq([...a,...refs.flatMap(id=>anchor(index.get(id)))]);
   // Keep the most specific explicit boundaries. A linked ancestor isn't extra scope.
   return ids.filter(id=>!ids.some(other=>other!==id&&ancestor(other).has(id)));
 };
 for(const r of index.values()){
   if(!laneOf(r))continue;
   const ids=direct(r);assigned.set(r.id,ids);evidence.set(r.id,ids.length?'Direct work / explicit source link':'No exact work link');
 }
 // One bounded hop for work-linked requirements, RFIs, actions etc.; never walk shared contracts
 // or other record relationships recursively into neighbouring systems.
 const directAssignment=new Map(assigned);
 for(const r of index.values()){
  if(!laneOf(r)||assigned.get(r.id)?.length)continue;
  const refs=uniq([...links(r),r.from,r.obligation].filter(Boolean).concat((Array.isArray(r.sources)?r.sources:[]).filter(o=>o&&index.get(o.id)?.kind===o.kind).map(o=>o.id)));
  const ids=uniq(refs.flatMap(id=>['requirements','rfis','issues','punch'].includes(index.get(id)?.kind)?directAssignment.get(id)||[]:[]));
  if(ids.length){assigned.set(r.id,ids);evidence.set(r.id,'One linked work-record hop')}
 }
 // Quantities have their own canonical review/credit calculation. They stay separate
 // from this screen's handover-gate counts and never overwrite reported CPM progress.
 const quantityDB={};for(const r of index.values())(quantityDB[r.kind]??=[]).push(r);
 const quantityCtx=progressContext(quantityDB,project);
 const quantityInfo=new Map();
 for(const m of quantityCtx.measures){
  try{
   if(!belongs(quantityCtx,m.package,m.activity,m.component))throw Error('Work source link missing or changed');
   if(!Number.isFinite(m.planned)||m.planned<=0||!Array.isArray(m.steps)||!m.steps.length)throw Error('Quantity or credit basis missing');
   const progress=progressSummary(m,quantityCtx.claims);
   if(!Number.isFinite(progress.percent)||!Number.isFinite(progress.earnedQuantity))throw Error('Quantity credit could not be assessed');
   quantityInfo.set(m.id,{measure:m,progress,acceptedClaims:progress.rows.filter(c=>c.quantityStatus==='Accepted').length,error:''});
  }catch(e){quantityInfo.set(m.id,{measure:m,progress:null,acceptedClaims:0,error:e.message})}
 }
 const quantityFor=id=>scopedMeasures(quantityCtx,{package:id}).map(m=>quantityInfo.get(m.id)).filter(Boolean);
 const all=[...index.values()].filter(r=>laneOf(r)).map(r=>({...classification(r),lane:laneOf(r),wbs:assigned.get(r.id)||[],basis:evidence.get(r.id)}));
 const count=(items)=>{const out={recorded:0,pending:0,attention:0,unknown:0,context:0,total:items.length};for(const x of items)out[x.state]++;return out};
 const report=(id)=>{
  const scope=family(id),items=all.filter(row=>row.wbs.some(w=>scope.has(w))).map(row=>({...row,shared:row.wbs.some(w=>!scope.has(w))}));
  const laneCounts=Object.fromEntries(LANES.map(([l])=>[l,count(items.filter(r=>r.lane===l))]));
  const c=laneCounts.construction,t=laneCounts.testing,v=laneCounts.verification,p=laneCounts.deficiencies,d=laneCounts.dossier,f=laneCounts.followup,doc=laneCounts.documents;
  const gaps=[];
  if(!c.total)gaps.push('No linked controlling activities');
  if(!t.total)gaps.push('No linked tests / demonstrations');
  if(!v.total)gaps.push('No linked other verification requirements');
  if(!p.total)gaps.push('No linked deficiency register entries; zero deficiencies not confirmed');
  if(!d.total)gaps.push('No linked contractual handover deliverables');
  if(!doc.total)gaps.push('No linked documents / submittals');
  let open=c.pending+t.pending+t.attention+v.pending+v.attention+p.attention+d.pending+d.attention+f.attention+doc.attention+doc.pending;
  const unknown=c.unknown+t.unknown+v.unknown+p.unknown+d.unknown+f.unknown+doc.unknown;
  const state=open?'Outstanding work / review':unknown||gaps.length?'Evidence gaps':'Review recorded gates';
  const scopeRow=wbs.get(id),quantities=quantityFor(id);
  return {scope:scopeRow,quantities,items,laneCounts,gaps,open,unknown,state,children:(children.get(id)||[]).filter(r=>r.type==='WBS'&&!r.planningDetail).sort((a,b)=>(a.seq??99)-(b.seq??99)),parent:parents.get(id)};
 };
 const ownerFor=id=>{
   if(wbs.has(id))return id;
   const r=index.get(id);
   const a=anchor(r);
   if(a.length===1)return a[0];
   const x=assigned.get(id);return x?.length===1?x[0]:'';
 };
 const unassigned=all.filter(r=>!r.wbs.length),unassignedCounts=Object.fromEntries(LANES.map(([l])=>[l,count(unassigned.filter(r=>r.lane===l))]));
 return {root,top,wbs,index,report,ownerFor,unassigned,unassignedCounts,ambiguous:[...ambiguous]};
}
export function filterTurnover(items,{lane='',state='',query='',references=false}={}){
 const needle=s(query);
 return items.filter(r=>(!lane||r.lane===lane)&&(!state||r.state===state)&& (references||r.state!=='context')&&(!needle||s([title(r.record),r.record.id,r.record.owner,r.record.status,r.record.verify,r.reason].join(' ')).includes(needle)))
  .sort((a,b)=>['attention','pending','unknown','recorded','context'].indexOf(a.state)-['attention','pending','unknown','recorded','context'].indexOf(b.state)||title(a.record).localeCompare(title(b.record)));
}
export function createTurnoverAction({scope,project,owner,due,note,id,links:ids=[]}){
 if(!scope?.id||scope.project!==project||!String(owner||'').trim()||!/^\d{4}-\d{2}-\d{2}$/.test(due)||Number.isNaN(Date.parse(due))||new Date(due).toISOString().slice(0,10)!==due||!String(note||'').trim()||!id)throw Error('Scope, owner, valid due date and a review request are required.');
 return {id,project,title:'Turnover review · '+title(scope)+': '+note.trim(),owner:owner.trim(),due,status:'Open',from:'Turnover review',links:uniq([scope.id,...ids]).join(', ')};
}
