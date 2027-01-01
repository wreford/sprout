// Source images are 887×1774. Anatomical rows are manually registered
// from the two original studio photographs, not guessed independently per frame.
// Each row: [Vesper y, Lumi y, Vesper landmarks, Lumi landmarks].
const W=887,H=1774;
const rows=[
 [0,0,[0,443,887],[0,443,887]],
 [40,43,[0,345,443,545,887],[0,345,443,545,887]],
 [115,111,[0,343,391,443,490,542,887],[0,339,393,443,493,548,887]],
 [182,183,[0,315,369,409,443,475,520,565,887],[0,318,372,410,443,476,517,564,887]],
 [220,221,[0,312,376,419,443,467,510,570,887],[0,320,378,421,443,465,509,565,887]],
 [245,242,[0,302,377,419,443,467,510,581,887],[0,314,383,420,443,469,505,565,887]],
 [274,280,[0,302,394,443,494,579,887],[0,322,397,443,493,562,887]],
 [320,325,[0,291,398,443,491,586,887],[0,328,397,443,492,555,887]],
 [375,368,[0,260,305,364,443,522,581,627,887],[0,258,304,363,443,525,581,625,887]],
 [478,470,[0,251,311,324,443,562,578,628,887],[0,251,312,323,443,561,576,630,887]],
 [610,608,[0,231,284,302,347,443,535,580,603,651,887],[0,226,280,300,347,443,536,581,607,662,887]],
 [720,720,[0,204,255,279,309,443,576,607,632,680,887],[0,196,248,272,303,443,582,615,638,693,887]],
 [824,838,[0,187,231,257,283,443,605,631,653,696,887],[0,175,219,249,272,443,611,638,659,710,887]],
 [956,963,[0,183,232,268,293,420,443,465,599,630,652,704,887],[0,160,220,259,273,412,443,475,611,640,661,718,887]],
 [1139,1134,[0,327,376,422,443,468,514,558,887],[0,298,347,395,443,492,540,585,887]],
 [1230,1225,[0,315,357,404,443,483,526,571,887],[0,291,337,390,443,499,548,599,887]],
 [1500,1500,[0,334,361,391,443,500,529,555,887],[0,301,328,356,443,528,557,588,887]],
 [1680,1664,[0,316,360,403,443,484,529,573,887],[0,278,323,368,443,519,562,605,887]],
 [1774,1774,[0,443,887],[0,443,887]]
];
const lerp=(a,b,t)=>a+(b-a)*t;
function rowX(r,x,id){const a=r[2],b=r[3],avg=a.map((v,i)=>(v+b[i])/2);
 const q=id?b:a; let i=0;while(i<avg.length-2&&x>avg[i+1])i++;
 return lerp(q[i],q[i+1],(x-avg[i])/(avg[i+1]-avg[i]))
}
export function register(x,y,id){
 if(id===2)return registerVale(x,y);
 let i=0;const py=r=>(r[0]+r[1])/2;
 while(i<rows.length-2&&y>py(rows[i+1]))i++;
 const a=rows[i],b=rows[i+1],t=(y-py(a))/(py(b)-py(a));
 return [lerp(rowX(a,x,id),rowX(b,x,id),t),lerp(a[id],b[id],t)]
}
// Vale's independently observed anchors on the full-body Flight master.
const valeRows=[
 [0,[0,443,887]],[38,[0,337,441,548,887]],[114,[0,336,391,443,492,548,887]],
 [185,[0,325,368,408,443,476,518,557,887]],[222,[0,330,377,421,443,466,508,554,887]],
 [250,[0,334,379,418,443,469,507,551,887]],[277,[0,355,394,443,493,537,887]],
 [324,[0,301,388,443,498,582,887]],[378,[0,250,303,367,443,521,585,633,887]],
 [483,[0,243,309,321,443,564,578,637,887]],
 [624,[0,226,283,303,342,443,543,582,609,654,887]],
 [733,[0,203,250,274,317,443,568,611,635,681,887]],
 [842,[0,179,231,260,289,443,596,627,655,706,887]],
 [977,[0,180,232,268,296,420,443,465,597,628,654,715,887]],
 [1152,[0,320,371,416,443,469,515,561,887]],
 [1234,[0,311,369,408,443,480,522,577,887]],
 [1502,[0,331,361,393,443,499,529,557,887]],
 [1684,[0,314,360,399,443,486,529,574,887]],[1774,[0,443,887]]
];
function registerVale(x,y){
 const py=r=>(r[0]+r[1])/2;let i=0;while(i<rows.length-2&&y>py(rows[i+1]))i++;
 const t=(y-py(rows[i]))/(py(rows[i+1])-py(rows[i]));
 const mapX=(r,v)=>{const avg=r[2].map((a,j)=>(a+r[3][j])/2),q=v[1];let j=0;while(j<avg.length-2&&x>avg[j+1])j++;return lerp(q[j],q[j+1],(x-avg[j])/(avg[j+1]-avg[j]))};
 return [lerp(mapX(rows[i],valeRows[i]),mapX(rows[i+1],valeRows[i+1]),t),lerp(valeRows[i][0],valeRows[i+1][0],t)]
}
export function makeMesh(nx=64,ny=128,pair=[0,1]){
 const v=[],indices=[];
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
  const x=i*W/nx,y=j*H/ny,a=register(x,y,pair[0]),b=register(x,y,pair[1]);
  v.push(a[0],a[1],b[0],b[1],x,y)
 }
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=j*(nx+1)+i;indices.push(k,k+1,k+nx+1,k+1,k+nx+2,k+nx+1)}
 return {vertices:new Float32Array(v),indices:new Uint16Array(indices)}
}
export const VERT=`#version 300 es
precision highp float;
precision highp int;
layout(location=0) in vec2 aV;
layout(location=1) in vec2 aL;
layout(location=2) in vec2 aRig;
uniform float identity,bend,reach,sway;
uniform int topOutfit,alignedGala;
out vec2 uvV;out vec2 uvL;out vec2 rig;
vec2 rotateAt(vec2 p,vec2 c,float t){float s=sin(t),k=cos(t);vec2 q=p-c;return c+mat2(k,s,-s,k)*q;}
void main(){
 vec2 registeredL=topOutfit==3&&alignedGala==1?mix(aL,aV,.84*smoothstep(300.,450.,aRig.y)):aL;
 uvV=aV/vec2(887.,1774.);uvL=registeredL/vec2(887.,1774.);rig=aRig;
 vec2 p=mix(aV,registeredL,identity);
 float side=rig.x<443.5?-1.:1.;
 float ax=abs(rig.x-443.5);
 float armEdge=mix(116.,182.,clamp((rig.y-410.)/430.,0.,1.));
 float arm=smoothstep(armEdge-8.,armEdge+12.,ax)*smoothstep(335.,460.,rig.y)*(1.-smoothstep(985.,1080.,rig.y));
 vec2 shoulder=vec2(443.5+side*150.,390.);
 vec2 elbow=vec2(443.5+side*192.,610.);
 float fore=smoothstep(539.,690.,rig.y);
 float angle=-side*(.085*bend+.10*reach*(side<0.?1.:.35));
 vec2 q=rotateAt(p,elbow,-side*(.12*bend+.155*reach)*fore);
 q=rotateAt(q,shoulder,angle);
 p=mix(p,q,arm);
 float knee=smoothstep(1090.,1230.,rig.y)*(1.-smoothstep(1530.,1680.,rig.y))*smoothstep(12.,75.,ax);
 p.x+=side*12.*bend*knee;
 float waist=(1.-smoothstep(750.,1480.,rig.y))*sin(clamp(rig.y/900.,0.,1.)*1.57);
 p.x+=sway*26.*waist;p.y+=bend*6.*smoothstep(350.,900.,rig.y)*(1.-smoothstep(1150.,1580.,rig.y));
 gl_Position=vec4(p.x/887.*2.-1.,1.-p.y/1774.*2.,0.,1.);
}`;
export const FRAG=`#version 300 es
precision highp float;
precision highp int;
in vec2 uvV;in vec2 uvL;in vec2 rig;
uniform sampler2D vFlight,vStreet,vCopper,vNocturne,vBase,lFlight,lStreet,lCopper,lNocturne,lBase;
uniform int topOutfit,bottomOutfit;
uniform float identity;
out vec4 color;
vec4 vSample(int n){if(n==1)return texture(vStreet,uvV);if(n==2)return texture(vCopper,uvV);if(n==3)return texture(vNocturne,uvV);if(n==4)return texture(vBase,uvV);return texture(vFlight,uvV);}
vec4 lSample(int n){if(n==1)return texture(lStreet,uvL);if(n==2)return texture(lCopper,uvL);if(n==3)return texture(lNocturne,uvL);if(n==4)return texture(lBase,uvL);return texture(lFlight,uvL);}
void main(){
 // The top includes sleeves; lateral hands stay original, irrespective of garment.
 float arm=smoothstep(133.,190.,abs(rig.x-443.5))*(1.-smoothstep(965.,1030.,rig.y));
 float waist=smoothstep(635.,657.,rig.y)*(1.-arm);
 float cloth=smoothstep(305.,344.,rig.y)*(1.-smoothstep(824.,851.,rig.y)*arm);
 vec4 v=mix(vSample(topOutfit),vSample(bottomOutfit),waist);
 vec4 l=mix(lSample(topOutfit),lSample(bottomOutfit),waist);
 if(topOutfit!=bottomOutfit){v=mix(texture(vFlight,uvV),v,cloth);l=mix(texture(lFlight,uvL),l,cloth);}
 color=mix(v,l,identity);
}`;

const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const rot=(p,c,t)=>{const s=Math.sin(t),k=Math.cos(t),x=p[0]-c[0],y=p[1]-c[1];return [c[0]+k*x-s*y,c[1]+s*x+k*y]};
// CPU counterpart of the vertex shader, used by the Canvas2D renderer.
export function deform(a,b,rig,identity,bend,reach,sway){
 let p=[lerp(a[0],b[0],identity),lerp(a[1],b[1],identity)];
 const side=rig[0]<443.5?-1:1,ax=Math.abs(rig[0]-443.5),y=rig[1],armEdge=lerp(116,182,clamp((y-410)/430)),arm=smooth(armEdge-8,armEdge+12,ax)*smooth(335,460,y)*(1-smooth(985,1080,y));
 const shoulder=[443.5+side*150,390],elbow=[443.5+side*192,610],fore=smooth(539,690,y),angle=-side*(.085*bend+.10*reach*(side<0?1:.35));
 let q=rot(p,elbow,-side*(.12*bend+.155*reach)*fore);q=rot(q,shoulder,angle);
 p=[lerp(p[0],q[0],arm),lerp(p[1],q[1],arm)];
 const knee=smooth(1090,1230,y)*(1-smooth(1530,1680,y))*smooth(12,75,ax);
 p[0]+=side*12*bend*knee+sway*26*(1-smooth(750,1480,y))*Math.sin(clamp(y/900)*1.57);
 p[1]+=bend*6*smooth(350,900,y)*(1-smooth(1150,1580,y));return p
}
