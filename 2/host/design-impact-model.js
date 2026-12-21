// Review-only propagation across the existing project records. No inferred
// engineering changes, copied project register or independent schedule.
import {indexXray,ids,label} from './site-xray-model.js';
import {towerID,centre,preview,relocate} from './site-placement-model.js';
import {edges} from './schedule-logic.js';
import {validDate} from '../../engine/time.js';
import {envelopes} from '../apps/xtrud-model.js';
export const MODEL='harbour-island';
export const GEOMETRY='model-elements';
export const GROUP={
 'model-elements':'Model',components:'Model',activities:'Schedule',milestones:'Schedule',
 wbs:'Work packaging',packages:'Documents',submittals:'Documents',documents:'Documents',deliverables:'Documents',
 requirements:'Requirements',standards:'Requirements',permits:'Requirements',
 risks:'Risk & assumptions',assumptions:'Risk & assumptions',
 commitments:'Commercial',changes:'Commercial',inventory:'Commercial',
 actions:'Coordination',decisions:'Coordination',rfis:'Coordination',issues:'Coordination',lessons:'Coordination',meetings:'Coordination',
 'field-reports':'Field & operations',punch:'Field & operations',safety:'Field & operations','round-plans':'Field & operations',sops:'Field & operations',laydown:'Field & operations',
};
export const kinds=Object.keys(GROUP);
const name=r=>label(r);
const uniq=a=>[...new Set(a)];
const pair=(kind,r)=>({kind,id:r.id});
const finite=v=>typeof v==='number'&&Number.isFinite(v);
const costNumber=v=>finite(v)&&v>=0?v:null;
const boxOK=b=>Array.isArray(b)&&b.length===6&&b.every(Number.isFinite);
const centreDistance=(a,b)=>Math.hypot(centre(a)[0]-centre(b)[0],centre(a)[1]-centre(b)[1]);
const overlap=(a,b,dim=4)=>Array.from({length:dim/2},(_,i)=>Math.min(a[i*2+1],b[i*2+1])-Math.max(a[i*2],b[i*2])-1e-7>0).every(Boolean);
export const positionDelta=(a,b)=>b.map((v,i)=>v-a[i]);
export const macroRows=rows=>rows.filter(r=>r.kind===GEOMETRY&&!r.detailOf&&r.model===MODEL&&boxOK(r.box));
export function assembly(rows,id){
 const geometry=rows.filter(r=>r.kind===GEOMETRY&&r.model===MODEL),root=geometry.find(r=>r.id===id);
 if(!root)throw Error('Choose a published assembly.');
 const byId=new Map(geometry.map(r=>[r.id,r])),children=new Map(),seen=new Set(),out=[],todo=[root];
 if(byId.size!==geometry.length)throw Error('Ambiguous geometry identity.');
 for(const r of geometry)if(r.detailOf){if(!children.has(r.detailOf))children.set(r.detailOf,[]);children.get(r.detailOf).push(r)}
 while(todo.length){const r=todo.pop();if(seen.has(r.id))throw Error('Cyclic geometry hierarchy.');seen.add(r.id);out.push(r);todo.push(...children.get(r.id)||[])}
 if(root.detailOf===undefined||!root.detailOf){if(geometry.some(r=>r.macroOf===root.id&&!seen.has(r.id)))throw Error('Assembly has orphaned model elements.')}
 return out;
}
export function buildImpact(rows,project=MODEL,model=MODEL){
 const source=rows.filter(r=>r.kind&&r.id&&(r.project===project||!r.project)&&(r.kind!==GEOMETRY||r.model===model));
 const x=indexXray(source,model);
 // Existing typed source references supplement the same exact X-ray index.
 // Ambiguous IDs are intentionally excluded; text / spatial proximity is not a link.
 for(const r of source){
  if(!x.all.has(r.id))continue;
  const extra=[];
  for(const v of Array.isArray(r.sources)?r.sources:[])if(v&&typeof v.id==='string'&&v.kind===x.all.get(v.id)?.kind)extra.push({id:v.id,field:'sources',how:'typed source'});
  for(const v of Array.isArray(r.about)?r.about:[]){const linked=x.references.resolve(v);if(linked&&x.all.has(linked.id))extra.push({id:linked.id,field:'about',how:'reported model reference'})}
  for(const e of extra){if(e.id===r.id)continue;if(!x.out.has(r.id))x.out.set(r.id,[]);if(!x.incoming.has(e.id))x.incoming.set(e.id,[]);x.out.get(r.id).push(e);x.incoming.get(e.id).push({...e,id:r.id})}
 }
 const activities=source.filter(r=>r.kind==='activities'&&r.project===project&&x.all.has(r.id)),successors=new Map(),predecessors=new Map();
 for(const a of activities)for(const e of edges(a)){if(x.all.get(e.id)?.kind!=='activities'||x.all.get(e.id)?.project!==project)continue;(successors.get(e.id)||successors.set(e.id,[]).get(e.id)).push({id:a.id,type:e.type});(predecessors.get(a.id)||predecessors.set(a.id,[]).get(a.id)).push(e)}
 return {source,x,project,model,activities,successors,predecessors};
}
const hierarchyFields=new Set(['detailOf','macroOf','parent']);
export function assessImpact(ctx,id,target=null){
 const {source,x,project,activities,successors,predecessors}=ctx,parts=assembly(source,id),root=parts[0],geo=new Set(parts.map(r=>r.id)),components=new Set(),actIds=new Set(),packageIds=new Set(),found=new Map(),ambiguity=[];
 if(x.all.get(root.id)?.kind!==GEOMETRY)throw Error('Ambiguous assembly selection.');
 for(const r of parts){
  if(r.component&&x.all.get(r.component)?.kind==='components')components.add(r.component);
  for(const e of x.incoming.get(r.id)||[])if(e.field==='modelElement'&&x.all.get(e.id)?.kind==='components')components.add(e.id);
  if(!r.component){const legacy=x.legacy.lookup(r.element);if(legacy.ambiguous)ambiguity.push(r.id);if(legacy.component&&x.all.has(legacy.component.id))components.add(legacy.component.id)}
 }
 const core=new Set([...geo,...components]);
 for(const id of core)for(const e of x.out.get(id)||[]){
  const r=x.all.get(e.id);if(!r)continue;
  if(r.kind==='activities'&&r.project===project)actIds.add(r.id);
  if(r.kind==='wbs'&&!hierarchyFields.has(e.field))packageIds.add(r.id);
 }
 for(const a of activities)if(actIds.has(a.id)&&x.all.get(a.wbs)?.kind==='wbs')packageIds.add(a.wbs);
 // Shared CWP/WBS is context, not authority to sweep every sibling tower.
 const linkedPackages=[...packageIds].filter(id=>x.all.get(id)?.type==='IWP');
 const primary=new Set([...core,...actIds,...linkedPackages]);
 const add=(id,reason,relation='linked')=>{
  const r=x.all.get(id);if(!r||!GROUP[r.kind])return;
  // Related geometry is shown only as an explicitly linked or spatial interface.
  if(!found.has(id))found.set(id,{record:r,reasons:new Set(),roles:new Set()});
  const entry=found.get(id);entry.reasons.add(reason);entry.roles.add(relation);
 };
 for(const id of geo)add(id,'Member of selected model assembly','assembly');
 for(const id of components)add(id,'Exact component ↔ geometry identity','assembly');
 for(const id of actIds)add(id,'Assigned to assembly component or exact work package','direct');
 for(const id of packageIds)add(id,'Exact activity/component assignment','direct');
 // Workface planning detail controlled by an affected master activity is
 // downstream review context; it does not recursively select every sibling.
 for(const r of source)if(r.kind==='wbs'&&actIds.has(r.control))add(r.id,'Controlled by '+r.control,'workface');
 for(const id of packageIds)for(const p of x.wbs.ancestors(id).slice(1))add(p,'Ancestor of '+id,'context');
 for(const id of primary){
  const source=x.all.get(id);if(!source)continue;
  for(const [dir,ee] of [['references',x.out.get(id)],['referenced by',x.incoming.get(id)]])for(const e of ee||[]){
   if(hierarchyFields.has(e.field)||primary.has(e.id))continue;
   const r=x.all.get(e.id);if(!r||!GROUP[r.kind])continue;
   if(['model-elements','components'].includes(r.kind)&&(!core.has(id)||e.field!=='links'))continue; // shared master does not move every other object
   if(r.kind==='wbs'&&dir==='referenced by'&&['wbs','cwp','pwp'].includes(e.field))continue;
   add(e.id,source.id+' · '+dir+' '+e.how,linkedPackages.includes(id)?'package context':'linked');
  }
 }
 const walk=(edges,relation)=>{const visited=new Set(actIds),queue=[...actIds];for(let i=0;i<queue.length;i++)for(const e of edges.get(queue[i])||[]){if(visited.has(e.id))continue;visited.add(e.id);queue.push(e.id);add(e.id,e.type+' dependency via '+queue[i],relation)}return [...visited].filter(x=>!actIds.has(x))};
 const downstream=walk(successors,'downstream'),upstream=walk(predecessors,'upstream');
 let placement=null,spatial=[],interfaces=[];
 if(target!==null){
  if(!towerID(id))throw Error('Placement moves are supported for the five tower assemblies.');
  const allGeo=source.filter(r=>r.kind===GEOMETRY),laydown=source.filter(r=>r.kind==='laydown');
  placement=preview(allGeo,id,target,laydown);
  for(const r of macroRows(source)){
   if(geo.has(r.id)||['hi-island-fill','hi-harbour'].includes(r.id))continue;
   const shapes=(r.shapes||[]).filter(boxOK),before=shapes.some(b=>overlap(root.box,b)),after=shapes.some(b=>overlap(placement.box,b)),solid=shapes.some(b=>overlap(placement.box,b,6));
   if(!before&&!after)continue;
   const relation=solid?'Envelope collision':after&&!before?'New plan overlap':before&&!after?'Prior plan overlap removed':'Plan overlap retained';
   spatial.push({record:r,relation,before,after,solid,centreDistanceBefore:centreDistance(root.box,r.box),centreDistanceAfter:centreDistance(placement.box,r.box)});
   add(r.id,relation+' · coordination screen, not a redesigned connection','spatial');
  }
  // Exact closest separation between plan envelopes, not an inferred route
  // or a connection. Surface fixed infrastructure even when no clash occurs.
  const gap=(a,b)=>Math.hypot(Math.max(0,a[0]-b[1],b[0]-a[1]),Math.max(0,a[2]-b[3],b[2]-a[3]));
  for(const r of macroRows(source)){
   if(geo.has(r.id)||towerID(r.id)||['hi-island-fill','hi-airfield-fill','hi-harbour','hi-shoreline'].includes(r.id))continue;
   const bs=envelopes(r);if(!bs.length)continue;
   const before=Math.min(...bs.map(b=>gap(root.box,b))),after=Math.min(...bs.map(b=>gap(placement.box,b)));
   interfaces.push({id:r.id,title:name(r),before,after,delta:after-before});
  }
  interfaces.sort((a,b)=>Math.min(a.before,a.after)-Math.min(b.before,b.after));
  for(const r of laydown)if(boxOK(r.box)||Array.isArray(r.box)&&r.box.length>=4){if(overlap(placement.box,r.box))add(r.id,'Proposed envelope overlaps fixed laydown','spatial')}
 }
 const componentRows=[...components].map(i=>x.all.get(i)).filter(Boolean),macroCosts=componentRows.filter(r=>!r.detailOf).map(r=>costNumber(r.cost)).filter(n=>n!==null);
 const linkedActivities=activities.filter(a=>actIds.has(a.id)),started=linkedActivities.filter(a=>Number(a.pct)>0||!!a['actual-start']),completed=linkedActivities.filter(a=>Number(a.pct)>=100);
 const results=[...found.values()].map(v=>({...v,reasons:[...v.reasons],roles:[...v.roles],group:GROUP[v.record.kind]}));
 const counts={};for(const e of results)counts[e.group]=(counts[e.group]||0)+1;
 return {root,parts,geometryIds:[...geo],componentIds:[...components],actIds:[...actIds],packageIds:[...packageIds],activities:linkedActivities,started,completed,downstream,upstream,spatial,interfaces,placement,ambiguity,results,counts,
  directCost:macroCosts.length?macroCosts.reduce((a,b)=>a+b,0):null,pricedMacroCount:macroCosts.length,macroCount:componentRows.filter(r=>!r.detailOf).length,
  suggested:uniq([root.id,...componentRows.filter(r=>!r.detailOf).map(r=>r.id),...actIds,...packageIds])};
}
export function visibleImpact(impact,{group='',role='',search=''}={}){
 const q=search.trim().toLowerCase();
 return impact.results.filter(e=>(!group||e.group===group)&&(!role||e.roles.includes(role))&&(!q||[name(e.record),e.record.id,e.record.owner,e.record.status,e.reasons.join(' ')].join(' ').toLowerCase().includes(q)))
  .sort((a,b)=>String(a.record.kind).localeCompare(b.record.kind)||name(a.record).localeCompare(name(b.record))||a.record.id.localeCompare(b.record.id));
}
export function scheduleChange(impact,baseline,activity,additionalDays){
 const a=impact.activities.find(x=>x.id===activity),r=baseline.rows.find(x=>x.id===activity);
 if(!a||!r||Number(a.pct)>=100||a['activity-type']==='Milestone'||(!a['activity-type']&&a.start===a.finish&&!a.crew)||!Number.isInteger(r.days)||r.days<=0)throw Error('Choose unfinished non-milestone work directly linked to this assembly.');
 const n=Number(additionalDays);if(!Number.isInteger(n)||n<1||r.days+n>3650)throw Error('Enter positive working days within the native schedule limit.');
 return {what:'days',act:a.id,n:r.days+n};
}
export function scheduleDelta(base,branch){
 if(!base||!branch||!validDate(base.finish)||!validDate(branch.finish)||!validDate(base.p80)||!validDate(branch.p80))throw Error('Native forecast did not return valid dates.');
 const dates=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/86400000);
 const by=new Map(base.rows.map(r=>[r.id,r]));
 const moved=branch.rows.filter(r=>{const b=by.get(r.id);return b&&(r.start!==b.start||r.finish!==b.finish||r.float!==b.float||r.critical!==b.critical)}).map(r=>({id:r.id,name:r.name,before:by.get(r.id).finish,after:r.finish,delta:dates(by.get(r.id).finish,r.finish),criticalBefore:by.get(r.id).critical,criticalAfter:r.critical}));
 return {finishBefore:base.finish,finishAfter:branch.finish,finishDelta:dates(base.finish,branch.finish),p80Before:base.p80,p80After:branch.p80,p80Delta:dates(base.p80,branch.p80),cost80Before:base.cost80,cost80After:branch.cost80,moved,runs:branch.runs};
}
export function draftChange({id,project,title,reason,date,reviewer,impact,selected=[],estimate=null,schedule=null,mode='assessment',action=null,actionId=''}){
 if(!id||!title.trim()||!reason.trim()||!reviewer.trim()||!validDate(date))throw Error('Title, reason, reviewer and date are required.');
 const ids=new Set(impact.results.map(x=>x.record.id));
 const links=uniq([...impact.suggested,...selected.filter(i=>ids.has(i))]);
 if(links.length>500)throw Error('Link at most 500 records; the complete impact assessment is saved as counts and source scope.');
 if(mode==='placement'&&(!impact.placement?.changed||impact.placement.errors.length))throw Error('Only a valid changed tower placement may be applied.');
 const evidence={version:1,model:MODEL,object:impact.root.id,mode,geometryCount:impact.parts.length,componentCount:impact.componentIds.length,linkedActivityIds:impact.actIds,downstreamActivityIds:impact.downstream,upstreamActivityIds:impact.upstream,counts:impact.counts,
  position:impact.placement?{before:impact.placement.old,after:impact.placement.target,errors:impact.placement.errors,warnings:impact.placement.warnings}:null,spatial:impact.spatial.map(({record,relation})=>({id:record.id,relation})),interfaces:impact.interfaces,estimate,schedule,reviewer:reviewer.trim(),date,approved:false};
 const change={id,project,title:title.trim(),kind:'Potential change',cause:'design change',reason:reason.trim(),basis:estimate?'Illustrative estimate: explicit quantity × rate with allowance. No automatic scope repricing.':'Direct incremental cost not assessed.',value:estimate?.total??'',days:schedule?.result?.finishDelta??'',status:'Draft',raised:date,submitted:'',decided:'',links:links.join(', '),designImpact:evidence};
 let follow=null;if(action){if(!actionId||!action.owner.trim()||!validDate(action.due))throw Error('Enter a follow-up owner and due date.');follow={id:actionId,project,title:'Review design change: '+change.title,owner:action.owner.trim(),due:action.due,status:'Open',from:id,links:[impact.root.id,...impact.actIds].join(', ')}}
 return {change,action:follow};
}
export function placementRows(impact,geometry,laydown=[]){return relocate(geometry,impact.root.id,impact.placement.target,{laydown}).rows}
