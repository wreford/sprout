// Coverage is the shape of the records we actually have, not a verdict on a project.
// All links below are exact identifiers or explicitly named model references. A zero is
// not a required-record deficiency except when an actual stored reference fails.
export const METRICS = [
 ['scope','Scope','WBS entries (not planning-detail records)'],
 ['master','Master','Control activities, not detail CPM tasks'],
 ['model','Model','Linked element records; depth is the stored decomposition, not certified LOD'],
 ['work','Work','Planning-detail WBS records'],
 ['gates','Gates','Stored milestones and review checkpoints, not accepted releases'],
 ['deliverables','Deliver.','Linked contract deliverables; a stored acceptance is not certification'],
 ['packs','Packs','CWP/IWP/EWP/PWP scope objects and design-package records'],
 ['req','Reqs','Linked requirement records; no compliance claim'],
 ['basis','Basis','Linked assumptions and risk records'],
 ['field','Field','Linked field reports, punch and safety entries; not verification'],
 ['owner','Owners','Named owner field / owner-bearing records inspected'],
 ['links','Links','Exact missing references and blank structural or owner fields']
];
const K=METRICS.map(([k])=>k), counts=()=>Object.fromEntries(K.map(k=>[k,new Set()]));
const arr=x=>Array.isArray(x)?x:[];
const str=x=>typeof x==='string'?x.trim():'';
const refs=x=>(Array.isArray(x)?x:typeof x==='string'?x.split(/[,;]/):[]).map(str).filter(Boolean);
const key=(k,id)=>k+'\0'+id;
const title=r=>r?.title||r?.name||r?.part||r?.element||r?.id||'Unnamed';
const PACK=new Set(['CWP','IWP','EWP','PWP']);
const OWNER=new Set(['activities','wbs','requirements','assumptions','risks','actions','issues','deliverables']);
const dim=k=>({activities:'master', 'model-elements':'model',milestones:'gates',deliverables:'deliverables',packages:'packs',requirements:'req',assumptions:'basis',risks:'basis','field-reports':'field',punch:'field',safety:'field'})[k];
const FIELD_TARGET={wbs:'wbs',parent:'wbs',activity:'activities',control:'activities',workDetail:'wbs',cwp:'wbs',pwp:'wbs',modelElement:'model-elements',component:'components'};
const symbolic=['links','after','with','predecessors'];
function mid(ns){const a=[...ns].sort((x,y)=>x-y);return a.length?(a[(a.length-1)>>1]+a[a.length>>1])/2:0}

export function analyse(db,project) {
 const t0=performance.now(), records=new Map(), ids=new Map(), scoped=new Map();
 for(const [kind,rows] of Object.entries(db||{}))for(const r of arr(rows)){
  if(!r||!str(r.id))continue;
  const rk=key(kind,r.id);records.set(rk,{kind,id:r.id,r});
  if(!ids.has(r.id))ids.set(r.id,[]);ids.get(r.id).push(rk);
  if(r.project===project || kind==='projects'&&r.id===project){if(!scoped.has(kind))scoped.set(kind,[]);scoped.get(kind).push(r)}
 }
 const rows=k=>scoped.get(k)||[], exists=(k,id)=>records.has(key(k,id)), mapBy=k=>new Map(rows(k).map(r=>[r.id,r]));
 const wbs=mapBy('wbs'),acts=mapBy('activities'),comps=mapBy('components'),els=mapBy('model-elements');
 const nodes=new Map(), anchors=new Map(), issues=new Map(), modelDepth=new Map();
 const root='project:'+project, unmapped='unmapped:'+project, pr=rows('projects')[0];
 const addNode=(id,kind,name,source,discipline='',type='')=>{const n={id,kind,name,source,discipline,type,parent:null,children:[],sets:counts(),ownerNamed:new Set(),direct:counts(),directOwners:new Set(),peer:{},signals:0};nodes.set(id,n);return n};
 addNode(root,'project',title(pr)||project,pr?{kind:'projects',id:project}:null,'','Project');
 addNode(unmapped,'unmapped','Unmapped / project-level records',null,'','Unmapped');
 const addAnchor=(rk,n)=>{if(!nodes.has(n))return;if(!anchors.has(rk))anchors.set(rk,new Set());anchors.get(rk).add(n)};
 const wnode=r=>r.type==='Project'&&r.id===project?root:'wbs:'+r.id;
 for(const r of wbs.values()){
  if(wnode(r)!==root)addNode(wnode(r),r.planningDetail?'work':'scope',title(r),{kind:'wbs',id:r.id},str(r.discipline),str(r.type));
  addAnchor(key('wbs',r.id),wnode(r))
 }
 for(const a of acts.values()){
  const sw=wbs.get(a.wbs);
  addNode('activity:'+a.id,'control',title(a),{kind:'activities',id:a.id},str(sw?.discipline),str(sw?.type));
  addAnchor(key('activities',a.id),'activity:'+a.id)
 }
 // Actual WBS hierarchy; detailed rows hang beneath the exact master activity.
 // Their own stored WBS parent remains available in the source record.
 for(const r of wbs.values()){
  const n=nodes.get(wnode(r));if(n.id===root)continue;
  const p=wbs.get(r.parent);
  if(r.planningDetail&&acts.has(r.control)){
   n.parent=p?.planningDetail&&p.control===r.control?wnode(p):'activity:'+r.control
  }else n.parent=p?wnode(p):unmapped;
  if(n.parent===n.id)n.parent=unmapped;
 }
 for(const a of acts.values()){
  const p=wbs.get(a.wbs);nodes.get('activity:'+a.id).parent=p&&!p.planningDetail?wnode(p):unmapped;
 }
 nodes.get(unmapped).parent=root;
 // Break structural cycles rather than letting the renderer hang. Keep original links in source.
 for(const n of nodes.values()){
  if(n.id===root)continue;
  let cur=n.id,visited=new Set();
  while(cur&&cur!==root&&!visited.has(cur)){visited.add(cur);cur=nodes.get(cur)?.parent}
  if(cur!==root)n.parent=unmapped;
 }
 for(const n of nodes.values())if(n.parent)nodes.get(n.parent)?.children.push(n.id);
 const ancestors=new Map();
 for(const n of nodes.values()){const a=new Set();let p=n.parent;while(p&&!a.has(p)){a.add(p);p=nodes.get(p)?.parent}ancestors.set(n.id,a)}
 const specific=xs=>{const a=[...new Set(xs)].filter(x=>nodes.has(x));return a.filter(x=>!a.some(y=>y!==x&&ancestors.get(y)?.has(x)))};
 const anchorFor=(kind,id)=>id?Array.from(anchors.get(key(kind,id))||[]):[];
 const any=id=>{const candidate=(ids.get(id)||[]).filter(k=>anchors.has(k));return candidate.length===1?Array.from(anchors.get(candidate[0])):[]};
 const localAnchors=r=>specific([...anchorFor('wbs',r.wbs),...anchorFor('activities',r.activity),...anchorFor('activities',r.control),...anchorFor('wbs',r.workDetail),...anchorFor('wbs',r.cwp),...anchorFor('wbs',r.pwp)]);
 // Anchors for the physical model are explicit component links; a macro name can
 // match one and only one component in the same project (existing compact model).
 const names=new Map(), eNames=new Map();
 for(const c of comps.values()){const a=names.get(c.name)||[];a.push(c.id);names.set(c.name,a);for(const v of localAnchors(c))addAnchor(key('components',c.id),v)}
 const exactElement=e=>{const a=names.get(e.element)||[];return str(e.component)|| (a.length===1?a[0]:'')};
 const depth=e=>{if(modelDepth.has(e.id))return modelDepth.get(e.id);let d=0,x=e,seen=new Set([e.id]);while(x?.detailOf&&els.has(x.detailOf)&&!seen.has(x.detailOf)){seen.add(x.detailOf);x=els.get(x.detailOf);d++}modelDepth.set(e.id,d);return d};
 for(const e of els.values()){
  const a=eNames.get(e.element)||[];a.push(e.id);eNames.set(e.element,a);
  for(const n of anchorFor('components',exactElement(e)))addAnchor(key('model-elements',e.id),n);
  depth(e)
 }
 for(const r of rows('milestones'))for(const n of localAnchors(r))addAnchor(key('milestones',r.id),n);
 const byAnchor=(kind,r)=>{
  const own=anchorFor(kind,r.id);if(own.length)return specific(own);
  const out=[...localAnchors(r)];
  for(const f of ['component','modelElement'])out.push(...anchorFor(FIELD_TARGET[f],r[f]));
  // Referring to a real anchor, never free-text/title attribution.
  for(const f of ['links','after','with','predecessors','scope','detailReference','from','at'])for(const id of refs(r[f]))out.push(...any(id));
  if(kind==='field-reports')for(const b of arr(r.about))if(b&&(!b.model||b.model===project)){
   if(els.has(b.element))out.push(...anchorFor('model-elements',b.element));
   else{const found=eNames.get(b.element)||[];if(found.length===1)out.push(...anchorFor('model-elements',found[0]))}
  }
  return specific(out)
 };
 const mapped=new Map();
 const attach=(n,k,rk)=>{nodes.get(n).sets[k].add(rk);nodes.get(n).direct[k].add(rk)};
 const issue=(kind,r,field,why,target='')=>{const rk=key(kind,r.id),ik=rk+'\0'+field+'\0'+target+'\0'+why;if(issues.has(ik))return;issues.set(ik,{kind,id:r.id,title:title(r),field,why,target});for(const n of mapped.get(rk)||[unmapped])attach(n,'links',ik)};
 const checkedKinds=new Set(['wbs','activities','components','model-elements','milestones','requirements','assumptions','risks','actions','issues','packages','rfis','submittals','field-reports','safety','punch','permits','commitments','meetings','decisions','inventory','changes','time','laydown','round-plans','deliverables']);
 for(const [kind,rs] of scoped)for(const r of rs){
  const rk=key(kind,r.id), locs=byAnchor(kind,r);if(!locs.length)locs.push(unmapped);mapped.set(rk,locs);
  let d=kind==='wbs'?(r.planningDetail?'work':'scope'):dim(kind);
  if(d)for(const n of locs)attach(n,d,rk);
  if(kind==='wbs'&&PACK.has(r.type))for(const n of locs)attach(n,'packs',rk);
  const accountable=OWNER.has(kind)||kind==='milestones'&&r.planningDetail;
  if(accountable)for(const n of locs){attach(n,'owner',rk);if(str(r.owner)){nodes.get(n).ownerNamed.add(rk);nodes.get(n).directOwners.add(rk)}}
  if(accountable&&!str(r.owner))issue(kind,r,'owner','Owner field is not entered');
  if(!checkedKinds.has(kind))continue;
  const typed=(f,k,required=false)=>{
   const id=str(r[f]);if(!id){if(required)issue(kind,r,f,'Required structural reference is not entered');return}
   if(!exists(k,id))issue(kind,r,f,'Stored reference not found in '+k,id);
   else if(records.get(key(k,id)).r.project&&records.get(key(k,id)).r.project!==project)issue(kind,r,f,'Reference belongs to another project',id)
  };
  if(kind==='wbs'){
   if(r.type!=='Project'||r.id!==project)typed('parent','wbs',true);
   if(r.planningDetail)typed('control','activities',true);
   if(r.parent===r.id)issue(kind,r,'parent','Scope parent is itself',r.parent);
   if(nodes.get(wnode(r))?.parent===unmapped&&str(r.parent)&&wbs.has(r.parent)&&!r.planningDetail)issue(kind,r,'parent','Scope ancestry could not be rooted',r.parent)
  }
  if(kind==='activities')typed('wbs','wbs',true);
  if(kind==='components'){typed('wbs','wbs',true);typed('activity','activities',true);typed('modelElement','model-elements',!!r.detailOf);typed('detailOf','components');}
  if(kind==='model-elements'){typed('detailOf','model-elements');typed('component','components',!!r.detailOf);}
  if(kind==='milestones'){typed('wbs','wbs',true);if(r.planningDetail)typed('control','activities',true);}
  if(kind==='deliverables'){typed('contract','commitments',true);typed('wbs','wbs',true);typed('activity','activities',true);typed('milestone','milestones',true);if(str(r.obligation))typed('obligation','requirements');}
  if(kind!=='wbs'&&kind!=='activities'&&kind!=='components'&&kind!=='milestones')for(const f of ['wbs','activity','control','workDetail','cwp','pwp'])if(str(r[f]))typed(f,FIELD_TARGET[f]);
  for(const f of symbolic)for(const id of refs(r[f]))if(!ids.has(id))issue(kind,r,f,'Stored reference not found',id);
  if(kind==='requirements'&&!refs(r.links).length)issue(kind,r,'links','No explicit trace reference is entered');
 }
 // Aggregate exact sets, not sums of overlapping references.
 const order=[...nodes.values()].sort((a,b)=>ancestors.get(b.id).size-ancestors.get(a.id).size);
 for(const n of order)if(n.parent){const p=nodes.get(n.parent);for(const k of K)for(const v of n.sets[k])p.sets[k].add(v);for(const v of n.ownerNamed)p.ownerNamed.add(v)}
 const metric=(n,k)=>n.sets[k].size;
 for(const p of nodes.values()){
  // Compare only like sibling controls or like detailed workfaces. Neither a
  // different discipline nor an unrelated tower/terminal is a peer here.
  const bins=new Map();
  for(const id of p.children){const n=nodes.get(id);if(!['control','work'].includes(n.kind))continue;
   const g=[n.kind,n.discipline,n.type].join('|');if(!bins.has(g))bins.set(g,[]);bins.get(g).push(n)}
  for(const ns of bins.values())if(ns.length>=3)for(const n of ns)for(const k of ['model','work','gates','packs','deliverables','req','basis','field']){
   const peers=ns.filter(x=>x!==n).map(x=>metric(x,k)), median=mid(peers);
   if(median>0&&metric(n,k)*2<median)n.peer[k]={median,peers:peers.length,compare:'same parent · '+n.kind+(n.discipline?' · '+n.discipline:'')+(n.type?' · '+n.type:'')};
  }
 }
 const modelMax=n=>{let max=-1;for(const rk of n.sets.model){const x=records.get(rk);max=Math.max(max,modelDepth.get(x.id)??0)}return max};
 for(const n of order){n.signals+=Object.keys(n.peer).length;if(n.parent)nodes.get(n.parent).signals+=n.signals}
 const rank={scope:0,control:1,work:2,unmapped:9};
 const serial=[...nodes.values()].map(n=>{
  const measures={};for(const k of K){
   const count=metric(n,k);
   const notApplicable=(k==='master'&&n.kind==='work')||(k==='scope'&&['work','control'].includes(n.kind));
   let state=notApplicable?'na':count?'present':'unassessed';
   if(n.peer[k])state='thin';
   if(k==='links')state=count?'broken':'none';
   if(k==='owner')state=count?(n.ownerNamed.size<count?'broken':'present'):'unassessed';
   measures[k]={count,state,direct:n.direct[k].size,...(k==='owner'?{named:n.ownerNamed.size}:{}),...(k==='model'?{depth:modelMax(n)}:{}),...(n.peer[k]?{peer:n.peer[k]}:{})}
  }
  return {id:n.id,kind:n.kind,title:n.name,source:n.source,discipline:n.discipline,type:n.type,parent:n.parent,children:n.children.sort((a,b)=>rank[nodes.get(a).kind]-rank[nodes.get(b).kind]||nodes.get(a).name.localeCompare(nodes.get(b).name,'en-CA',{numeric:true})),measures,signals:n.signals}
 });
 const map=rows('model-elements').filter(e=>!e.detailOf&&Array.isArray(e.box)&&e.box.length>=4&&e.box.slice(0,4).every(Number.isFinite)).map(e=>({id:e.id,title:title(e),box:e.box.slice(0,4),shape:arr(e.shapes).filter(s=>Array.isArray(s)&&s.length>=4&&s.slice(0,4).every(Number.isFinite)).map(s=>s.slice(0,4)),anchor:anchorFor('model-elements',e.id)[0]||unmapped}));
 const totals={stored:[...scoped.values()].reduce((m,v)=>m+v.length,0),linked:records.size,issues:issues.size,signals:nodes.get(root).signals,nodes:nodes.size,analysisMs:Math.round(performance.now()-t0)};
 return {project,root,unmapped,serial,map,totals,nodes,records,issues,modelDepth,mapped}
}
export function sources(a,id,k,{offset=0,limit=60}={}){
 const n=a.nodes.get(id);if(!n||!K.includes(k))return {total:0,rows:[]};
 const keys=[...n.sets[k]];if(k==='owner')keys.sort((a,b)=>Number(n.ownerNamed.has(a))-Number(n.ownerNamed.has(b)));
 const rows=keys.slice(offset,offset+limit).map(rk=>{
  if(k==='links'){const i=a.issues.get(rk);return {...i,direct:n.direct[k].has(rk)}}
  const {kind,id,r}=a.records.get(rk);
  return {kind,id,title:title(r),status:str(r.status)||str(r.stage),owner:str(r.owner),direct:n.direct[k].has(rk),
    ...(k==='model'?{detailDepth:a.modelDepth.get(id)??0}:{}), ...(k==='owner'?{missing:!str(r.owner)}:{})}
 });
 return {total:keys.length,rows}
}
