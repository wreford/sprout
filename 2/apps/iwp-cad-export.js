// Export scoped project geometry through Xtrůd's existing mesh writers. SITE geometry
// is a conceptual representation, not a fabrication model or an approved work envelope.
import {hierarchy} from '../host/project-graph.js';
import {toOBJ,toSTL,mat} from '../../parametricIDE/cad.js';
import {zip} from '../../parametricIDE/zip.js';
const rows=(db,k,p)=>(db[k]||[]).filter(r=>r.project===p), validBox=b=>Array.isArray(b)&&b.length===6&&b.every(Number.isFinite)&&b[0]<b[1]&&b[2]<b[3]&&b[4]<b[5];
const group=(rs,key)=>{const map=new Map();for(const r of rs){const k=r[key];if(k)map.set(k,[...(map.get(k)||[]),r])}return map};
const idSet=x=>new Set(Array.isArray(x)?x:[]);
const nameOf=r=>r.name||r.element||r.id;
export function iwpSelection(db,project,packageId){
 const wbs=rows(db,'wbs',project),p=wbs.find(r=>r.id===packageId);
 if(!p||p.type!=='IWP')throw Error('Select an installation work package in this project.');
 const tree=hierarchy(wbs),branch=new Set(tree.branch(packageId).map(r=>r.id));
 const activities=rows(db,'activities',project),owned=new Set(activities.filter(a=>branch.has(a.wbs)).map(a=>a.id)),comps=rows(db,'components',project),elements=rows(db,'model-elements',project),byId=group(elements,'id'),byComp=group(elements,'component'),compByElement=group(comps,'modelElement'),byName=group(elements,'element'),compNames=group(comps,'name'),compById=group(comps,'id');
 const selected=new Map(),missing=[],excluded=[],explicit=Array.isArray(p.modelElementIds)||Array.isArray(p.componentIds);
 const wantedElements=idSet(p.modelElementIds),wantedComponents=idSet(p.componentIds);
 const add=(e,c,via)=>{if(selected.has(e.id)){const s=selected.get(e.id);if(c&&!s.components.includes(c.id))s.components.push(c.id);if(c?.activity&&!s.activities.includes(c.activity))s.activities.push(c.activity);return}selected.set(e.id,{element:e,components:c?[c.id]:[],activities:c?.activity?[c.activity]:[],via})};
 const resolve=c=>{
   const exact=c.modelElement?byId.get(c.modelElement)||[]:byComp.get(c.id)||[];
   if(exact.length===1)return exact[0];
   if(c.modelElement||exact.length>1)return null;
   const matches=byName.get(c.name)||[];return matches.length===1&&compNames.get(c.name)?.length===1?matches[0]:null;
 };
 if(explicit){
   // Explicit model-element selection is authoritative, including an intentionally empty array.
   for(const id of wantedElements){const hit=byId.get(id)||[];if(hit.length!==1){missing.push({id,reason:'Missing or ambiguous selected model element'});continue}const e=hit[0];const links=compByElement.get(id)||compById.get(e.component)||[],c=links.length===1?links[0]:null;add(e,c,'Explicit IWP model-element selection');}
   for(const id of wantedComponents){const hit=compById.get(id)||[];if(hit.length!==1){missing.push({id,reason:'Missing or ambiguous selected component'});continue}const c=hit[0],e=resolve(c);if(!e){missing.push({id,reason:'Selected component has no unique linked model element'});continue}if(!Array.isArray(p.modelElementIds)||wantedElements.has(e.id))add(e,c,'Explicit IWP component selection');else excluded.push({id,reason:'Component geometry not in explicit IWP element selection'});}
 }else{
   // No inheritance from planningDetail.control: that activity may cover an entire tower/tunnel.
   for(const c of comps){const direct=branch.has(c.wbs),activity=owned.has(c.activity)&&!tree.ancestors(c.wbs).some(w=>tree.byId.get(w)?.type==='IWP'&&!branch.has(w));if(!direct&&!activity)continue;const e=resolve(c);if(!e){missing.push({id:c.id,reason:'No unique model-element link'});continue}add(e,c,direct?'Component WBS in IWP branch':'Activity WBS in IWP branch');}
   // Macro and child decomposition are alternative geometry representations, not additive.
   for(const [id,s] of selected){let parent=s.element.detailOf;const seen=new Set([id]);while(parent&&!seen.has(parent)){if(selected.has(parent)){selected.delete(id);excluded.push({id,reason:'Parent geometry already in scope; detail is an alternate representation',parent});break}seen.add(parent);parent=byId.get(parent)?.[0]?.detailOf;}}
 }
 if(selected.size===0)throw Error('No uniquely linked model geometry in this IWP. Assign components or model elements before exporting; master activity context is not sufficient.');
 const modelIds=new Set([...selected.values()].map(s=>s.element.model));if(modelIds.size!==1||!modelIds.values().next().value)throw Error('Selected geometry is not in one model coordinate system. Choose a single model before exporting.');
 const model=modelIds.values().next().value;
 return {package:p,project,model,explicit,selected:[...selected.values()].sort((a,b)=>a.element.id.localeCompare(b.element.id)),missing,excluded,anchor:rows(db,'model-sites',project).find(r=>r.model===model)||null};
}
const sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>a.map(v=>v/Math.hypot(...a));
const TRI=[0,2,1,0,3,2,4,5,6,4,6,7,0,1,5,0,5,4,1,2,6,1,6,5,2,3,7,2,7,6,3,0,4,3,4,7];
// Xtrůd 1.0's writer uses millimetres and Y up. Preserve site anchor by
// rotating (east,north,up) to (east,up,south), no arbitrary recentering.
const cad=p=>[p[0]*1000,p[2]*1000,-p[1]*1000];
const corners=(a,b,c,o)=>[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(s=>o.map((v,i)=>v+s[0]*a[i]+s[1]*b[i]+s[2]*c[i]));
function cornersOf(s){
 if(validBox(s)){const [x,X,y,Y,z,Z]=s;return corners([(X-x)/2,0,0],[0,(Y-y)/2,0],[0,0,(Z-z)/2],[(x+X)/2,(y+Y)/2,(z+Z)/2]);}
 if(!s||!Array.isArray(s.from)||!Array.isArray(s.to)||s.from.length!==3||s.to.length!==3||![...s.from,...s.to,s.size].every(Number.isFinite)||s.size<=0)return null;
 // SITE depicts beams as square-section oriented prisms, including sloped members.
 const d=sub(s.to,s.from),len=Math.hypot(...d);if(!len)return null;
 // Match SITE's shortest-arc quaternion from viewport +Z to beam axis.
 const z=unit([d[0],d[2],-d[1]]),w=1+z[2],q=w<1e-8?[0,-1,0,0]:[-z[1],z[0],0,w].map(v=>v/Math.hypot(z[1],z[0],w));
 const rotate=v=>{const a=q.slice(0,3),b=cross(a,v),c=cross(a,b);return v.map((k,i)=>k+2*(q[3]*b[i]+c[i]));};
 const site=p=>[p[0],-p[2],p[1]],x=site(rotate([1,0,0])),y=site(rotate([0,1,0])),axis=site(z),h=s.size/2;
 return corners(x.map(v=>v*h),y.map(v=>v*h),axis.map(v=>v*len/2),s.from.map((v,i)=>(v+s.to[i])/2));
}
const colour=e=>/^#[0-9a-f]{6}$/i.test(e.colour||'')?[1,3,5].map(k=>parseInt(e.colour.slice(k,k+2),16)/255):[.63,.68,.72];
export function iwpCadFiles(db,project,packageId){
 const scope=iwpSelection(db,project,packageId),items=[],records=[],missing=[...scope.missing];
 for(const s of scope.selected){const e=s.element,shapes=Array.isArray(e.shapes)&&e.shapes.length?e.shapes:validBox(e.box)?[e.box]:[],basis=shapes===e.shapes?'Stored concept solids and oriented beams':'Bounding box only';const pos=[],tri=[];let invalid=0;
   for(const shape of shapes){const v=cornersOf(shape);if(!v){invalid++;continue}const offset=pos.length/3;for(const p of v)pos.push(...cad(p));tri.push(...TRI.map(i=>i+offset));}
   if(!tri.length){missing.push({id:e.id,reason:'No valid stored solid or box geometry'});continue;}
   if(invalid)missing.push({id:e.id,reason:`${invalid} invalid stored shapes omitted`});
   items.push({name:e.id,mesh:{pos,tri},place:mat.ident(),colour:colour(e)});
   records.push({id:e.id,title:nameOf(e),components:s.components,activities:s.activities,model:e.model,via:s.via,representation:basis,shapeCount:tri.length/36,detailOf:e.detailOf||null,boxSiteMetres:e.box||null});
 }
 if(!items.length)throw Error('The selected IWP has no valid geometry to export.');
 const base=String(packageId).replace(/[^\w.-]+/g,'_').slice(0,120)||'iwp',o=toOBJ(items,base),a=scope.anchor;
 const manifest={project,package:{id:scope.package.id,name:nameOf(scope.package),type:'IWP'},model:scope.model,selection:scope.explicit?'Explicit IWP scope':'Exact package WBS and activity links',coordinateSystem:{units:'millimetres',axes:['east','up','south'],transformFromSiteMetres:'[1000*x, 1000*z, -1000*y]',anchor:a?{id:a.id,latitude:a.latitude,longitude:a.longitude,turn:a.turn??0}:null},warning:'Concept / coordination mesh only, not surveyed or fabrication CAD, not an approved IWP or clash clearance. Stored shapes are not Boolean-unioned; overlapping geometry and gaps may remain. Coverage may be partial; check missing and excluded entries.',elements:records,missing,excluded:scope.excluded};
 const files=[{name:base+'.obj',data:o.obj},{name:base+'.mtl',data:o.mtl},{name:base+'.stl',data:toSTL(items)},{name:'scope.json',data:JSON.stringify(manifest,null,2)},{name:'README.txt',data:`IWP: ${manifest.package.name}\n${manifest.warning}\nOBJ includes named element IDs and colours; STL contains triangle meshes only. Both use millimetres with Y up, retaining the SITE origin. scope.json maps geometry to source records and reports omissions.\n`}];
 return {filename:base+'-coordination-cad.zip',files,manifest};
}
export async function downloadIwpCad(db,project,packageId){const out=iwpCadFiles(db,project,packageId),blob=await zip(out.files),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=out.filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);return out.manifest;}
