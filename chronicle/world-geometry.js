// One immutable hex geometry per world size. A world's own saved width and height
// choose it, so two open campaigns of different sizes never share a map width.
// Tile ids stay simple numbers within their own world: y * width + x.
export const WORLD_SIZES=Object.freeze({
 compact:Object.freeze({id:'compact',name:'Compact',w:15,h:19,maxRivals:3,rivals:3,cityGoal:5,description:'A short journey. The original map.'}),
 large:Object.freeze({id:'large',name:'Large',w:32,h:40,maxRivals:8,rivals:6,cityGoal:6,art:'world-large-v69.webp',description:'A continent with room for several cities each.'}),
 grand:Object.freeze({id:'grand',name:'Grand',w:48,h:60,maxRivals:12,rivals:12,cityGoal:8,art:'world-grand-v69.webp',description:'A whole world. Long journeys and many neighbours.'}),
 huge:Object.freeze({id:'huge',name:'Huge',w:106,h:66,maxRivals:12,rivals:12,cityGoal:10,art:'world-grand-v69.webp',description:'A vast world of 6,996 hexes. Room for great empires and long expeditions.'})
});
export const worldSize=key=>Object.hasOwn(WORLD_SIZES,key)?WORLD_SIZES[key]:WORLD_SIZES.compact;
export const LIMITS=Object.freeze({min:8,max:128});
const NEAR=3; // Rings this small are kept; wider ones are worked out when asked for.
function createGeometry(w,h){
 const n=w*h,q=new Int16Array(n),r=new Int16Array(n);
 for(let i=0;i<n;i++){const x=i%w,y=(i-x)/w;q[i]=x-(y-(y&1))/2;r[i]=y}
 const xy=i=>[i%w,Math.floor(i/w)];
 const id=(x,y)=>x<0||x>=w||y<0||y>=h?-1:y*w+x;
 const distance=(a,b)=>{const dq=q[a]-q[b],dr=r[a]-r[b];return (Math.abs(dq)+Math.abs(dr)+Math.abs(dq+dr))/2};
 const neighbors=Array.from({length:n},(_,i)=>{const [x,y]=xy(i),d=y&1;return Object.freeze([[x-1,y],[x+1,y],[x+d-1,y-1],[x+d,y-1],[x+d-1,y+1],[x+d,y+1]].map(([a,b])=>id(a,b)).filter(k=>k>=0))});
 // Walk only the rows a ring can reach, in ascending tile order.
 function ring(i,radius){
  const out=[],cq=q[i],cr=r[i];
  for(let y=Math.max(0,cr-radius);y<=Math.min(h-1,cr+radius);y++){
   const dr=y-cr,shift=(y-(y&1))/2,from=Math.max(0,cq+Math.max(-radius,-dr-radius)+shift),to=Math.min(w-1,cq+Math.min(radius,-dr+radius)+shift);
   for(let x=from;x<=to;x++)out.push(y*w+x)
  }
  return Object.freeze(out)
 }
 const rings=Array.from({length:NEAR+1},()=>new Array(n));
 const around=(i,radius)=>radius<=NEAR&&Number.isInteger(radius)&&radius>=0?rings[radius][i]??=ring(i,radius):ring(i,radius);
 return Object.freeze({w,h,n,compact:w===15&&h===19,xy,id,distance,adjacent:i=>neighbors[i],around})
}
const known=new Map();
export function geometryFor(w,h){
 const key=w*1000+h;let g=known.get(key);if(g)return g;
 if(![w,h].every(v=>Number.isInteger(v)&&v>=LIMITS.min&&v<=LIMITS.max))throw Error('Unsupported world size '+w+' × '+h);
 g=createGeometry(w,h);known.set(key,g);
 if(known.size>8)for(const [k,v] of known)if(!v.compact&&k!==key){known.delete(k);break}
 return g
}
export const COMPACT=geometryFor(15,19);
// Campaigns saved before world sizes have no world record: they are Compact.
export const geometryOf=s=>s?.world?geometryFor(s.world.w,s.world.h):COMPACT;
export const sizeOf=s=>worldSize(s?.world?.size);
