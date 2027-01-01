// The 128 tile state is shared by both identities. A transition is permitted
// only if both independently measured texture maps permit it.
export function mergeCompatibility(a,b){
 if(a.cols!==b.cols||a.rows!==b.rows||a.poses.join('|')!==b.poses.join('|')||a.edges.length!==b.edges.length)throw Error('Different expression grids');
 const edges=a.edges.map((e,i)=>{const f=b.edges[i];if(e.a!==f.a||e.b!==f.b)throw Error('Different grid boundaries');return {...e,flags:e.flags.map((x,j)=>x|f.flags[j]),scores:e.scores.map((x,j)=>[Math.max(x[0],f.scores[j][0]),Math.max(x[1],f.scores[j][1])])}});
 return {...a,edges};
}
// Vertical anatomical correspondences measured on the source portraits.
// The larger mismatches are at eyes, nose, lips and chin; outer frame stays fixed.
export const LANDMARKS=Object.freeze([[0,0],[130,130],[420,380],[621,598],[680,655],[730,705],[836,807],[911,877],[947,914],[978,942],[1080,1049],[1160,1150],[1280,1260],[1490,1490],[1774,1774]]);
const VALE=[0,130,390,585,646,700,789,866,903,936,1046,1138,1250,1490,1774];
export function registerStrips(mix,height,pair=[0,1]){
 const y=(a,b)=>Math.round((a+(b-a)*mix)*height/1774),source=v=>Math.round(v*height/1774);
 const points=LANDMARKS.map((p,i)=>pair.map(id=>id===2?VALE[i]:p[id]));
 return points.slice(0,-1).map((p,i)=>{const q=points[i+1],dy=y(...p),dh=y(...q)-dy;return {dy,dh,src:[{y:source(p[0]),h:source(q[0])-source(p[0])},{y:source(p[1]),h:source(q[1])-source(p[1])}]}})
}
