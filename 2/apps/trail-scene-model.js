import {trailContext} from './model-context.js';
import {refineTrailShapes} from '../demo/cedar-creek-trail/data.js';
// Triangulated canonical heightfield. Surface vertices use local east,
// north and elevation metres; display transform is Three.js X/up/-north.
// Water triangles are clipped against the same interpolated ground surface
// at the illustrative water level, not a separate unrelated stock plane.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const height=(s,i,j)=>s.z[j*s.nx+i]*(s.unit==='dm'?.1:1);
const vertex=(s,i,j)=>[s.origin[0]+i*s.step,s.origin[1]+j*s.step,height(s,i,j)];
const xyz=p=>[p[0],p[2],-p[1]];
const colour=(x,y,h,water)=>{const c=clamp((h-water)/1.65,0,1),v=.025*Math.sin(x*.51+y*.37)+.018*Math.cos(y*.83-x*.21);return [.53-.12*c+v,.53+.045*c+v,.42+.065*c+v]};
function clippedWater(tri,level){
 const out=[];for(let i=0;i<3;i++){const a=tri[i],b=tri[(i+1)%3],inA=a[2]<=level,inB=b[2]<=level;
  if(inA)out.push([a[0],a[1],level+.008]);
  if(inA!==inB){const f=(level-a[2])/(b[2]-a[2]);out.push([a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1]),level+.008]);}
 }return out;
}
export function terrainMesh(s){
 if(!s||s.nx<2||s.ny<2||s.z.length!==s.nx*s.ny)throw Error('Invalid trail terrain grid');
 const positions=[],colors=[],indices=[],water=[],waterIndices=[];let min=Infinity,max=-Infinity;
 for(let j=0;j<s.ny;j++)for(let i=0;i<s.nx;i++){const p=vertex(s,i,j);positions.push(...xyz(p));colors.push(...colour(...p,s.waterLevel));min=Math.min(min,p[2]);max=Math.max(max,p[2]);}
 for(let j=0;j<s.ny-1;j++)for(let i=0;i<s.nx-1;i++){
  const a=j*s.nx+i,b=a+1,c=a+s.nx,d=c+1;
  for(const tri of [[a,b,d],[a,d,c]]){indices.push(...tri);const wet=clippedWater(tri.map(k=>vertex(s,k%s.nx,Math.floor(k/s.nx))),s.waterLevel);for(let q=1;q+1<wet.length;q++){const n=water.length/3;water.push(...xyz(wet[0]),...xyz(wet[q]),...xyz(wet[q+1]));waterIndices.push(n,n+1,n+2)}}
 }
 return {terrain:{positions,indices,colors},water:{positions:water,indices:waterIndices},context:trailContext(s),bounds:[s.origin[0],s.origin[0]+s.step*(s.nx-1),s.origin[1],s.origin[1]+s.step*(s.ny-1),min,max]};
}
export function trailScene(db,{stage='design',selected='',showPhotos=true}={}){
 const acts=new Map((db.activities||[]).map(a=>[a.id,a])),cs=new Map((db.components||[]).map(c=>[c.id,c])),els=new Map((db['model-elements']||[]).map(e=>[e.id,e]));
 const rects=[],reinstated=acts.get('cedar-trail-act-reinstatement')?.pct===100;for(const e of els.values()){if(e.temporary&&(stage==='design'||reinstated))continue;
  const act=acts.get(cs.get(e.component)?.activity),pct=Number(act?.pct)||0,state=stage==='design'||pct===100?'solid':pct>0?'scheduled':'ghost';
  for(const box of refineTrailShapes(e.id,e.shapes||[e.box]))rects.push({id:e.id,source:e.id,box,colour:e.colour,state,area:cs.get(e.component)?.wbs||''});
 }
 const reportPins=showPhotos?(db['field-reports']||[]).map(r=>{const e=els.get(r.about?.[0]?.element);return e?{id:r.id,title:r.title||r.summary||r.id,point:[(e.box[0]+e.box[1])/2,(e.box[2]+e.box[3])/2],elevation:e.box[5]+.5}:null}).filter(Boolean):[];
 const target=rects.filter(r=>r.id===selected).map(r=>r.box),selectedBox=target.length?[0,1,2,3,4,5].map(i=>(i%2?Math.max:Math.min)(...target.map(b=>b[i]))):null;
 return {rects,selectedBox,rootCount:new Set(rects.map(x=>x.id)).size,reportPins};
}

// A crossing is read in its creek context, not a narrow work-area strip.
// Use the existing CWA with bounded terrain padding; no model data changes.
export function trailOverview(db,terrain){const b=db?.wbs?.find(x=>x.type==='CWA')?.box;if(!b)return terrain;if(!terrain)return b;return [Math.max(terrain[0],b[0]-5),Math.min(terrain[1],b[1]+5),Math.max(terrain[2],b[2]-9),Math.min(terrain[3],b[3]+9),Math.min(b[4],terrain[4]),Math.max(b[5],terrain[5])]}
// First glance concentrates on the actual crossing, rather than shrinking
// the 18 m bridge among the full terrain grid. Fit remains the wider overview.
export function trailOpeningView(db,terrain){
 const bridge=(db?.['model-elements']||[]).find(e=>e.id==='cedar-trail-el-bridge-beams')?.box;
 const whole=trailOverview(db,terrain);
 if(!bridge||!whole)return whole;
 const length=bridge[1]-bridge[0],pad=length*.38,side=length*.42;
 return [Math.max(whole[0],bridge[0]-pad),Math.min(whole[1],bridge[1]+pad),Math.max(whole[2],bridge[2]-side),Math.min(whole[3],bridge[3]+side),whole[4],whole[5]];
}
// In reported progress, future parts are faint context only. A selected
// unbuilt part should not dominate the camera with an empty yellow envelope.
export function trailSelectionBox(scene,id,stage){if(!id)return null;if(stage==='reported'&&!scene.rects.some(x=>x.id===id&&x.state!=='ghost'))return null;return scene.selectedBox||null}
export function selectionSummary(db,e,stage){const c=db?.components?.find(x=>x.id===e?.component),a=db?.activities?.find(x=>x.id===c?.activity);if(!e)return '';let status='';if(stage==='reported'&&Number(a?.pct||0)===0)status=' · not started';else if(stage==='design'&&e.temporary)status=' · temporary work (Progress view)';return e.element+status}
