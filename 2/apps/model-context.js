// Illustrative scenery only: no project record IDs, quantities, progress or picks.
// Cedar uses the published local heightfield; Boreal uses the existing model
// bounding rectangle. A single indexed colour mesh per scene keeps draw calls low.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const noise=(x,y,n=0)=>{const v=Math.sin(x*127.1+y*311.7+n*74.7)*43758.5453;return v-Math.floor(v)};
const rgb=(hex)=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
function builder(){
 const positions=[],colors=[],indices=[];
 const vertex=(x,y,z,c)=>{positions.push(x,z,-y);colors.push(...c);return positions.length/3-1};
 function ring(x,y,z,r,c,n=6,turn=0){return Array.from({length:n},(_,i)=>{const a=turn+i*Math.PI*2/n,shade=.9+.1*Math.cos(a-.8);return vertex(x+r*Math.cos(a),y+r*Math.sin(a),z,c.map(v=>clamp(v*shade,0,1)))})}
 function cylinder(x,y,z,h,r0,r1,c,n=6,turn=0){
  const a=ring(x,y,z,r0,c,n,turn),b=ring(x,y,z+h,r1,c,n,turn);
  for(let i=0;i<n;i++){const j=(i+1)%n;indices.push(a[i],a[j],b[j],a[i],b[j],b[i])}
  for(let i=1;i<n-1;i++)indices.push(a[0],a[i+1],a[i],b[0],b[i],b[i+1]);
 }
 function conifer(x,y,z,h,r,i){
  const turn=noise(x,y,8)*Math.PI*.5;
  cylinder(x,y,z,h*.24,r*.09,r*.07,rgb('#766957'),5,turn);
  const colors=['#53735c','#5c7961','#69856b'],k=i%colors.length;
  cylinder(x,y,z+h*.18,h*.48,r,r*.05,rgb(colors[k]),6,turn);
  cylinder(x,y,z+h*.42,h*.48,r*.74,r*.035,rgb(colors[(k+1)%3]),6,turn);
  cylinder(x,y,z+h*.64,h*.36,r*.47,.015,rgb(colors[(k+2)%3]),6,turn);
 }
 return {positions,colors,indices,conifer};
}
export function terrainElevation(s,x,y){
 const u=clamp((x-s.origin[0])/s.step,0,s.nx-1),v=clamp((y-s.origin[1])/s.step,0,s.ny-1),i=Math.min(s.nx-2,Math.floor(u)),j=Math.min(s.ny-2,Math.floor(v)),fx=u-i,fy=v-j;
 const z=(a,b)=>s.z[b*s.nx+a]*(s.unit==='dm'?.1:1),a=z(i,j),b=z(i+1,j),c=z(i,j+1),d=z(i+1,j+1);
 // Same diagonal as terrainMesh: a-b-d and a-d-c, not a bilinear approximation.
 return fy<=fx?a+(b-a)*fx+(d-b)*fy:a+(d-c)*fx+(c-a)*fy;
}
export function trailContext(s){
 const out=builder(),trees=[],[x0,y0]=s.origin,x1=x0+(s.nx-1)*s.step,y1=y0+(s.ny-1)*s.step;
 // Frame the outer banks, clear of the crossing/approach and water. These
 // stylised conifers provide a scale and landscape cue, not a survey.
 for(let j=0;j<6;j++)for(let i=0;i<10;i++){
  const x=x0+4+(x1-x0-8)*(i+.25+noise(i,j,2)*.52)/10,y=y0+4+(y1-y0-8)*(j+.25+noise(i,j,3)*.52)/6,z=terrainElevation(s,x,y);
  if(Math.abs(y)<13||z<s.waterLevel+1.05)continue;
  const h=4.2+noise(i,j,4)*3.5,r=.8+h*.13;
  trees.push([x,y,z,h,r]);out.conifer(x,y,z,h,r,i+j);
 }
 return {positions:out.positions,colors:out.colors,indices:out.indices,trees};
}
export function campContext(box){
 if(!Array.isArray(box)||box.length!==6||box.some(x=>!Number.isFinite(x)))return null;
 const [x0,x1,y0,y1]=box,w=x1-x0,d=y1-y0;if(w<60||d<60)return null;
 const out=builder(),trees=[],margin=Math.min(80,Math.max(24,Math.min(w,d)*.13));
 const add=(x,y,i)=>{const h=6+noise(x,y,3)*7,r=1.8+h*.14;trees.push([x,y,-.12,h,r]);out.conifer(x,y,-.12,h,r,i)};
 // The untouched-looking perimeter frames the flat construction model; no
 // tree is placed inside model bounds or used to imply actual conditions.
 for(let i=0;i<21;i++){const t=(i+.2+noise(i,1,4)*.6)/21,x=x0-margin*.3+(w+margin*.6)*t,k=margin*(.35+.35*noise(i,2,4));add(x,y0-k,i);add(x,y1+k,i+1)}
 for(let i=0;i<12;i++){const t=(i+.2+noise(i,3,4)*.6)/12,y=y0+d*t,k=margin*(.35+.35*noise(i,4,4));add(x0-k,y,i);add(x1+k,y,i+1)}
 return {positions:out.positions,colors:out.colors,indices:out.indices,trees};
}
