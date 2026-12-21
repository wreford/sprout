// X-ray follows stored record references. A shared title, nearby geometry, or
// membership in the same project is never treated as a link.
import { modelLinks, hierarchy } from './project-graph.js';
import { elementReferences } from './model-references.js';
export const define = {
  activities:['Schedule','Activity'], wbs:['Scope','Work package'], requirements:['Requirements','Requirement'],
  risks:['Risks','Risk'], commitments:['Commercial','Commitment'], changes:['Commercial','Change'],
  deliverables:['Commercial','Deliverable'], 'field-reports':['Field evidence','Field report'],
  rfis:['Decisions & blockers','RFI'], issues:['Decisions & blockers','Issue'], decisions:['Decisions & blockers','Decision'],
  submittals:['Requirements','Submittal'], permits:['Requirements','Permit'], packages:['Scope','Design package'],
  actions:['Decisions & blockers','Action'], laydown:['Scope','Laydown area'], components:['Scope','Component'],
  'model-elements':['Scope','Model element'], standards:['Requirements','Standard'], inventory:['Commercial','Inventory'],
  fleet:['Scope','Fleet item'], punch:['Field evidence','Punch item'], safety:['Field evidence','Observation'],
  lessons:['Decisions & blockers','Lesson'], meetings:['Decisions & blockers','Meeting'], assumptions:['Risks','Assumption'],
  orgs:['Accountability','Organization'], contacts:['Accountability','Contact'], milestones:['Schedule','Milestone'],
};
export const groupOrder=['Schedule','Scope','Requirements','Risks','Commercial','Field evidence','Accountability','Decisions & blockers'];
export const ids=v=>typeof v==='string'?v.split(',').map(s=>s.trim().replace(/\s+/g,' ')).filter(Boolean):
  Array.isArray(v)?v.flatMap(x=>typeof x==='string'?[x.trim()].filter(Boolean):[]):[];
const fields={ links:'links',from:'from',activity:'activity',component:'component',modelElement:'model element',
  wbs:'work package',contract:'contract',obligation:'obligation',milestone:'milestone',cwp:'CWP',pwp:'PWP',po:'commitment',
  standard:'standard',control:'control activity',owner:'owner',lead:'lead',contact:'contact',vendor:'vendor',firm:'firm',
  detailOf:'parent detail',macroOf:'macro element',parent:'parent work package' };
const wide = new Set(['wbs','cwp','pwp','detailOf','macroOf','parent']);
const kindByField={activity:'activities',component:'components',modelElement:'model-elements',wbs:'wbs',contract:'commitments',
  obligation:'requirements',milestone:'milestones',cwp:'wbs',pwp:'wbs',po:'commitments',standard:'standards',control:'activities',
  contact:'contacts',vendor:'orgs',firm:'orgs',macroOf:'model-elements',parent:'wbs' };
const edgeFits=(from,field,to)=>field==='detailOf'?from.kind===to.kind:
  field==='owner'||field==='lead'?['contacts','orgs'].includes(to.kind):
  !kindByField[field]||kindByField[field]===to.kind;
const label=(r)=>r.title||r.part||r.name||r.element||r.summary||r.id;

export function indexXray(rows, model, confirmed=[]) {
  const all=new Map(), duplicate=new Set();
  for (const r of rows) { if(!r.id)continue; if(all.has(r.id))duplicate.add(r.id); else all.set(r.id,r) }
  for(const d of duplicate)all.delete(d);
  const components=rows.filter(r=>r.kind==='components'&&!r.detailOf);
  const models=rows.filter(r=>r.kind==='model-elements'&&r.model===model);
  const legacy=modelLinks(components,models), modelRows=new Map(models.map(r=>[r.id,r]));
  const out=new Map(), incoming=new Map(), references=elementReferences(models,model);
  const put=(m,k,v)=>{if(!m.has(k))m.set(k,[]);m.get(k).push(v)};
  for(const [id,r] of all) for(const [field,desc] of Object.entries(fields)) for(const to of ids(r[field])){
    const record=all.get(to); if(id===to||!record||!edgeFits(r,field,record))continue;
    put(out,id,{id:to,how:desc,field});put(incoming,to,{id,how:desc,field});
  }
  for(const link of confirmed){
    const report=all.get(link.report);
    if(report?.kind!=='field-reports')continue;
    const recorded=(Array.isArray(report.about)?report.about:[]).find(a=>a?.model===model&&a.element===link.element);
    const element=references.resolve(recorded||link.element);
    if(!element||!all.has(element.id))continue;
    put(incoming,element.id,{id:link.report,how:'confirmed field attachment',field:'confirmed'});
  }
  const wbs = hierarchy(rows.filter(r=>r.kind==='wbs'&&all.has(r.id)));
  return {all,duplicate,modelRows,legacy,out,incoming,wbs,references};
}

export function reveal(index,target) {
  const {all,modelRows,legacy,out,incoming,wbs}=index;
  const root=all.get(target.id);
  if(!root || (target.type==='element'&&!modelRows.has(root.id)) || (target.type==='area'&&root.kind!=='laydown'))
    return {title:target.label||'No mapped record',missing:true,rows:[],owners:[]};
  let component=null, ambiguity=false;
  if(root.kind==='model-elements'){
    if(root.component){const direct=all.get(root.component);if(direct?.kind==='components')component=direct}
    else {const linked=legacy.lookup(root.element); ambiguity=linked.ambiguous; component=linked.component&&all.get(linked.component.id)||null}
  }
  const bases=[root,component].filter(Boolean), baseIds=new Set(bases.map(x=>x.id)), found=new Map();
  const set=(id,reason)=>{
    if(baseIds.has(id)||!all.has(id))return;
    if(!found.has(id))found.set(id,{record:all.get(id),reasons:new Set()});
    found.get(id).reasons.add(reason);
  };
  function edges(r,prefix,{back=true,skipWide=false}={}){
    for(const e of out.get(r.id)||[])set(e.id,`${prefix} → ${e.how}`);
    if(back)for(const e of incoming.get(r.id)||[])if(!['detailOf','macroOf','parent'].includes(e.field)&&(!skipWide||!wide.has(e.field)))set(e.id,`${prefix} ← ${e.how}`);
  }
  for(const b of bases)edges(b,b===component?'Component':'Selection');
  // The activity is a meaningful, explicit second hop. A work package is shown
  // as context, not as a reason to sweep all objects in that package.
  const acts=bases.flatMap(b=>(out.get(b.id)||[]).filter(e=>all.get(e.id)?.kind==='activities'&&['activity','links'].includes(e.field)).map(e=>all.get(e.id)));
  for(const a of new Set(acts)){
    edges(a,`Via activity ${a.id}`,{skipWide:true});
    for(const w of wbs.ancestors(a.wbs)) if(w!==a.wbs&&all.has(w))set(w,`Ancestor package via activity ${a.id}`);
  }
  // Named accountability fields are quoted as stored, never joined by a name.
  const owners=[];
  for(const r of new Set([...bases,...acts,...[...found.values()].map(x=>x.record)]))for(const f of ['owner','lead','accountable','responsible','vendor']){
    if(typeof r[f]!=='string'||!r[f].trim())continue;
    const v=all.get(r[f]); owners.push({name:v?label(v):r[f].trim(),field:f,source:r.id,sourceTitle:label(r)});
  }
  return {title:label(component||root),root,component,ambiguity,owners,rows:[...found.values()].map(({record,reasons})=>({record,reasons:[...reasons]}))};
}
export { label };
