import {modelLinks} from '../2/host/project-graph.js';

export const project='harbour-island';
export const kinds=['model-elements','components'];
export const scope=`((kind='components' and data->>'project'=?1)
  or (kind='model-elements' and (data->>'project'=?1 or (
    coalesce(data->>'project','')='' and data->>'model' in
    (select coalesce(data->>'model',id) from records where kind='model-sites' and data->>'project'=?1)
  ))))`;
export const title=r=>r.part||r.element||r.name||r.id;
const validSource=r=>typeof r?.cadSource==='string'&&r.cadSource.trim()&&r.cadSource.length<=1000000?r.cadSource:'';
export const editableSource=(row,paired)=>validSource(row)||validSource(paired);
export function inventory(rows){
  const elements=rows.filter(r=>r.kind===kinds[0]),components=rows.filter(r=>r.kind===kinds[1]);
  const buckets=new Map(kinds.map(k=>[k,new Map(rows.filter(r=>r.kind===k).map(r=>[r.id,r]))]));
  const roots=new Map(), children=new Map(), pairs=new Map();
  for(const k of kinds){roots.set(k,[]);children.set(k,new Map());for(const r of buckets.get(k).values()){
    const p=(r.detailOf!==r.id&&buckets.get(k).get(r.detailOf))||null;
    if(!p)roots.get(k).push(r);
    else {const map=children.get(k);if(!map.has(p.id))map.set(p.id,[]);map.get(p.id).push(r)}
  }}
  const many=new Map();
  const add=(e,c)=>{if(!many.has(e.id))many.set(e.id,new Set());many.get(e.id).add(c)};
  const links=modelLinks(components,elements);
  for(const r of elements){if(r.component){const c=buckets.get(kinds[1]).get(r.component);if(c)add(r,c)}
    else {const {component}=links.lookup(r.element);if(component&&!component.modelElement)add(r,component)}}
  for(const c of components){const e=buckets.get(kinds[0]).get(c.modelElement);if(e&&(!e.component||e.component===c.id))add(e,c)}
  const claim=new Map();
  for(const e of elements){const list=[...many.get(e.id)||[]];if(list.length===1){const c=list[0];if(!claim.has(c.id))claim.set(c.id,[]);claim.get(c.id).push(e)}}
  for(const [id,list] of claim)if(list.length===1){const e=list[0],c=buckets.get(kinds[1]).get(id);pairs.set(e,c);pairs.set(c,e)}
  const get=(kind,id)=>buckets.get(kind)?.get(id), match=(r,q)=>q.every(w=>[title(r),r.id,r.ifc,r.detailGroup,pairs.get(r)?.id].join(' ').toLowerCase().includes(w));
  function list(kind,parent,q,flat=false){const words=q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return words.length||flat?[...buckets.get(kind).values()].filter(r=>match(r,words)):(parent?children.get(kind).get(parent)||[]:roots.get(kind));
  }
  return {get,list,pairs,roots,children,elements,components,stats:kinds.map(k=>buckets.get(k).size)};
}

const finite=a=>Array.isArray(a)&&a.every(Number.isFinite);
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const m=Math.sqrt(dot(a,a));return m>0?a.map(v=>v/m):null};
const cad=([x,n,z])=>[x*1000,z*1000,-n*1000];
const CORNERS=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
const FACES=[0,2,1,0,3,2,4,5,6,4,6,7,0,1,5,0,5,4,1,2,6,1,6,5,2,3,7,2,7,6,3,0,4,3,4,7];
// Stored SITE prisms as CAD reference mesh, not recovered design intent. E/N/up in metres → X/up/−Z in millimetres.
export function referenceMesh(row){
  const positions=[],triangles=[];
  for(const s of Array.isArray(row?.shapes)?row.shapes:[]){
    let origin,axes,size;
    if(finite(s)&&s.length===6&&s.every((v,i)=>i%2?v>s[i-1]:true)){
      const [a,b,c,d,e,f]=s;
      origin=cad([(a+b)/2,(c+d)/2,(e+f)/2]);axes=[[1,0,0],[0,1,0],[0,0,1]];size=[b-a,f-e,d-c].map(x=>x*500);
    }else if(finite(s?.from)&&finite(s?.to)&&s.from.length===3&&s.to.length===3&&Number.isFinite(s.size)&&s.size>0){
      const a=cad(s.from),b=cad(s.to),d=b.map((v,i)=>v-a[i]),z=norm(d);if(!z)continue;
      const x=norm(cross(Math.abs(z[1])>.999999?[0,0,1]:[0,1,0],z)), y=cross(z,x);
      origin=a.map((v,i)=>(v+b[i])/2);axes=[x,y,z];size=[s.size*500,s.size*500,Math.hypot(...d)/2];
    }else continue;
    const offset=positions.length/3;
    for(const corner of CORNERS)positions.push(...origin.map((v,i)=>v+axes.reduce((sum,a,j)=>sum+a[i]*corner[j]*size[j],0)));
    triangles.push(...FACES.map(i=>i+offset));
  }
  return {positions,triangles};
}

// Link only to records explicitly present on the paired component/element.
// The destination owns edits; Xtrůd never manufactures a parallel WBS/CPM link.
export function projectLinks(row,pair){
 const c=row.kind==='components'?row:pair?.kind==='components'?pair:null;
 const e=row.kind==='model-elements'?row:pair?.kind==='model-elements'?pair:null;
 const query=(path,params)=>'../2/apps/'+path+'?'+new URLSearchParams(params);
 const links=[];
 if(e){links.push({label:'Inspect in SITE',href:query('site-inspect.html',{project,model:e.model||project,object:e.id,...(e.detailOf?{detail:e.detailOf}:{})})});links.push({label:'2D drawing',href:query('drawing-viewer.html',{object:e.id})});}
 if(c)links.push({label:'CORE component',href:query('atlas.html',{project})+'#rec=components/'+encodeURIComponent(c.id)});
 if(c?.wbs){links.push({label:'SCOPE · WBS',href:query('wbs.html',{show:c.wbs})});if(['IWP','CWP'].includes(c.wbsType))links.push({label:'PACK · work package',href:query('pack.html',{project,type:c.wbsType,show:c.wbs})});}
 if(c?.activity)links.push({label:'PATH · activity',href:query('schedule.html',{show:c.activity})});
 return links;
}
