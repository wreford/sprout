// Exact orthogonal concept solid, local metres. A fixed-centre rectangle sketch
// drives a boss; an equal-inset rectangle drives a blind/through pocket.
// Grid decomposition produces only exposed faces, not intersecting box meshes.
export const defaults=()=>({height:1,cut:'none',wall:0.5,depth:0.5,square:false,rollback:'cut'});
const finite=n=>typeof n==='number'&&Number.isFinite(n);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
export function deriveSolid(box,features){
  const [x0,x1,y0,y1]=box,W=x1-x0,D=y1-y0,H=features.height;
  if(!box.every(finite)||W<=0||D<=0||!finite(H)||H<0.01||H>1000)throw Error('Enter positive finite sketch dimensions and boss thickness.');
  if(!['none','blind','through'].includes(features.cut)||!['sketch','boss','cut'].includes(features.rollback))throw Error('Invalid feature mode.');
  if(features.rollback==='sketch')return {box,volume:0,surface:0,removed:0,faces:[],triangles:[],cut:null,sketch:true};
  const cutting=features.rollback==='cut'&&features.cut!=='none';
  let cut=null;
  if(cutting){
    let w=features.wall,depth=features.cut==='through'?H:features.depth;
    if(!finite(w)||w<=0||w>500||2*w>=Math.min(W,D))throw Error('Pocket wall inset must be positive and less than half the smaller sketch dimension.');
    if(!finite(depth)||depth<=0||depth>1000||depth>H||(features.cut==='blind'&&depth===H))throw Error('Blind cut depth must be greater than zero and less than boss thickness. Use Through all for full depth.');
    cut={x0:x0+w,x1:x1-w,y0:y0+w,y1:y1-w,z0:H-depth,z1:H,depth};
  }
  const unique=a=>[...new Set(a)].sort((a,b)=>a-b), xs=unique([x0,x1,...(cut?[cut.x0,cut.x1]:[])]),
    ys=unique([y0,y1,...(cut?[cut.y0,cut.y1]:[])]),zs=unique([0,H,...(cut?[cut.z0]:[])]);
  const solid=(i,j,k)=>{if(i<0||j<0||k<0||i>=xs.length-1||j>=ys.length-1||k>=zs.length-1)return false;
    const x=(xs[i]+xs[i+1])/2,y=(ys[j]+ys[j+1])/2,z=(zs[k]+zs[k+1])/2;
    return !cut||!(x>cut.x0&&x<cut.x1&&y>cut.y0&&y<cut.y1&&z>cut.z0&&z<cut.z1)};
  const faces=[];let volume=0,surface=0;
  function face(points,normal,kind='outer'){
    const c=cross(sub(points[1],points[0]),sub(points[2],points[0]));
    surface+=Math.hypot(...c);faces.push({points,normal,kind});
  }
  for(let i=0;i<xs.length-1;i++)for(let j=0;j<ys.length-1;j++)for(let k=0;k<zs.length-1;k++){
    if(!solid(i,j,k))continue;
    const a=xs[i],b=xs[i+1],c=ys[j],d=ys[j+1],e=zs[k],f=zs[k+1];
    volume+=(b-a)*(d-c)*(f-e);
    const kind=(axis,v)=>axis===0?(v>x0&&v<x1?'pocket':'outer'):axis===1?(v>y0&&v<y1?'pocket':'outer'):(v>0&&v<H?'pocket':'outer');
    if(!solid(i-1,j,k))face([[a,c,e],[a,c,f],[a,d,f],[a,d,e]],[-1,0,0],kind(0,a));
    if(!solid(i+1,j,k))face([[b,c,e],[b,d,e],[b,d,f],[b,c,f]],[1,0,0],kind(0,b));
    if(!solid(i,j-1,k))face([[a,c,e],[b,c,e],[b,c,f],[a,c,f]],[0,-1,0],kind(1,c));
    if(!solid(i,j+1,k))face([[a,d,e],[a,d,f],[b,d,f],[b,d,e]],[0,1,0],kind(1,d));
    if(!solid(i,j,k-1))face([[a,c,e],[a,d,e],[b,d,e],[b,c,e]],[0,0,-1],kind(2,e));
    if(!solid(i,j,k+1))face([[a,c,f],[b,c,f],[b,d,f],[a,d,f]],[0,0,1],kind(2,f));
  }
  const triangles=faces.flatMap(({points:p,normal})=>[{normal,points:[p[0],p[1],p[2]]},{normal,points:[p[0],p[2],p[3]]}]);
  return {box,height:H,volume,surface,removed:Math.max(0,W*D*H-volume),faces,triangles,cut,sketch:false};
}
// STL uses millimetres and part-local coordinates to avoid georeferenced floating precision.
export function toSTL(solid){
  if(!solid.triangles.length)throw Error('Rebuild an unsuppressed boss before exporting a solid.');
  const [x0,,y0]=solid.box;
  const rows=['solid xtrud_concept_mm'];
  for(const {normal,points} of solid.triangles){
    rows.push('  facet normal '+normal.join(' '),'    outer loop');
    for(const p of points)rows.push('      vertex '+[(p[0]-x0)*1000,(p[1]-y0)*1000,p[2]*1000].join(' '));
    rows.push('    endloop','  endfacet');
  }
  return rows.concat('endsolid xtrud_concept_mm','').join('\n');
}
export function validRevision(rev){
  if(rev?.version!==1||!rev?.parameters||!rev?.features||!['length','width','east','north'].every(k=>finite(rev.parameters[k])))return false;
  const p=rev.parameters,f=rev.features;
  if(p.length<1||p.length>1000||p.width<1||p.width>1000||Math.abs(p.east)>1000||Math.abs(p.north)>1000||!finite(f.height)||f.height<0.01||f.height>1000||!finite(f.wall)||f.wall<=0||f.wall>500||!finite(f.depth)||f.depth<=0||f.depth>1000||typeof f.square!=='boolean'||(f.square&&p.length!==p.width))return false;
  try{deriveSolid([0,p.length,0,p.width],f);return true}catch{return false}
}
