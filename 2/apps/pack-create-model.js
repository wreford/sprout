// Explicit scope ownership is stored on the existing WBS and component records.
// An IWP is a planning package, not an authorization to execute.
import {hierarchy,modelLinks} from '../host/project-graph.js';
export function choices(db,project){
 const scoped=k=>(db[k]||[]).filter(r=>r.project===project), wbs=scoped('wbs'), graph=hierarchy(wbs), cs=scoped('components'), es=scoped('model-elements'), byC=new Map(cs.map(c=>[c.id,c])), byE=new Map(es.map(e=>[e.id,e]));
 const names=modelLinks(cs,es), parents=new Set(es.map(e=>e.detailOf).filter(Boolean)), activities=new Map(scoped('activities').map(a=>[a.id,a]));
 const elements=es.flatMap(e=>{
  const c=byC.get(e.component)||names.lookup(e.element).component;
  // Leaf geometry avoids assigning a parent assembly and its replacement detail twice.
  if(!c||parents.has(e.id)||c.modelElement&&c.modelElement!==e.id)return [];
  const w=graph.byId.get(c.wbs);
  if(w?.type!=='CWP'||/^complete[d]?$/i.test(w.status||''))return [];
  // Do not take scope from an older IWP if any ancestor is already assigned there.
  let x=e,seen=new Set();
  while(x?.detailOf&&!seen.has(x.detailOf)){
   seen.add(x.detailOf);x=byE.get(x.detailOf);
   const p=x&&(byC.get(x.component)||names.lookup(x.element).component);
   if(p&&graph.ancestors(p.wbs).some(id=>graph.byId.get(id)?.type==='IWP'))return [];
  }
  const a=activities.get(c.activity);if(c.activity&&(!a||Number(a.pct)>=100))return [];
  return [{element:e,component:c,cwp:w.id,activity:a||null}];
 });
 const cwp=wbs.filter(w=>w.type==='CWP'&&!/^complete[d]?$/i.test(w.status||'')).map(w=>({...w,cwa:graph.ancestors(w.id).find(id=>graph.byId.get(id)?.type==='CWA')||''}));
 return {cwa:wbs.filter(w=>w.type==='CWA'),cwp,elements,wbs,activities};
}
export function createIwp(db,project,input){
 const {cwa,cwp,elements,wbs}=choices(db,project), parent=cwp.find(w=>w.id===input.cwp);
 if(!parent||parent.cwa!==input.cwa||input.cwa&&!cwa.some(w=>w.id===input.cwa))throw Error('Choose a construction work package in the selected area.');
 const id=String(input.id||'').trim(),name=String(input.name||'').trim(),owner=String(input.owner||'').trim(),notes=String(input.notes||'').trim(),discipline=String(input.discipline||parent.discipline||'').trim();
 if(!id||wbs.some(w=>w.id===id)||!name||!owner||!notes||!discipline)throw Error('Enter a unique package, name, responsible owner, discipline and scope.');
 const ids=[...new Set(input.elements||[])], by=new Map(elements.filter(e=>e.cwp===parent.id).map(e=>[e.element.id,e]));
 const selected=ids.map(id=>by.get(id));
 if(!ids.length||selected.some(x=>!x))throw Error('Choose available model elements from this CWP.');
 if(new Set(selected.map(x=>x.component.id)).size!==ids.length)throw Error('Two elements share one component; review its exact geometry association.');
 const activities=[...new Set(selected.map(x=>x.activity?.id).filter(Boolean))];
 const constraints=[...new Set(input.constraints||[])];
 if(constraints.some(ref=>{const [kind,id]=ref.split('|');return !['rfis','submittals','permits','inventory','packages','requirements','issues','commitments','wbs'].includes(kind)||!(db[kind]||[]).some(r=>r.id===id&&r.project===project)}))throw Error('An assigned constraint is no longer available.');
 const row={id,project,type:'IWP',parent:parent.id,name,owner,discipline,notes,status:'Planned',modelElementIds:ids,componentIds:selected.map(x=>x.component.id),activityIds:activities,constraintRefs:constraints};
 // Existing CPM activities retain their WBS ownership. They are context, not additional schedule work.
 if(activities.length===1)row.control=activities[0];
 return {row,components:selected.map(({component})=>({...component,wbs:id})),activities};
}
