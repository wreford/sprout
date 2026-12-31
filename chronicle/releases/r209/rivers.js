// Drainage is a deterministic overlay of broad shallow channels, not a new
// map generator. Existing land height classes, resources and ruins stay put.
// A multi-source shortest drainage tree gives each chosen channel a strictly
// decreasing route to a pre-existing sea or lake. No separate blue patches.
const hash=(seed,i)=>{let x=Math.imul(seed^Math.imul(i+1,0x9e3779b1),0x85ebca6b);x^=x>>>16;x=Math.imul(x,0xc2b2ae35);return (x^x>>>13)>>>0};
class Heap{constructor(){this.a=[]}push(pair){const a=this.a;let i=a.length;a.push(pair);while(i){const p=(i-1)>>1;if(!less(pair,a[p]))break;a[i]=a[p];i=p}a[i]=pair}pop(){const a=this.a,v=a[0],last=a.pop();if(a.length){let i=0;while(i*2+1<a.length){let c=i*2+1;if(c+1<a.length&&less(a[c+1],a[c]))c++;if(!less(a[c],last))break;a[i]=a[c];i=c}a[i]=last}return v}}
const less=(a,b)=>a[0]<b[0]||a[0]===b[0]&&a[1]<b[1];
const dry=t=>t.terrain!=='water'&&t.terrain!=='mountain';
export const riverChannel=t=>Number.isInteger(t?.riverTo);
export const riverBank=t=>!!t?.riverBank;
export function riverNetwork(map,geo,seed,starts=[]){
 const {n,adjacent,distance}=geo,protectedTiles=new Set([...starts,...map.filter(t=>dry(t)&&(t.resource||t.site)).map(t=>t.i)]),dist=new Int32Array(n).fill(0x7fffffff),down=new Int32Array(n).fill(-1),steps=new Int16Array(n),heap=new Heap(),land=[];
 // Higher ground and seed-specific roughness bias drainage around ridges.
 const weight=k=>({grass:5,forest:6,hill:9,desert:6,tundra:6}[map[k].terrain]||7)+(hash(seed,k)%3);
 for(let k=0;k<n;k++){if(map[k].terrain==='water'){dist[k]=0;heap.push([0,k])}else if(dry(map[k])&&!protectedTiles.has(k))land.push(k)}
 while(heap.a.length){const [d,k]=heap.pop();if(d!==dist[k])continue;for(const j of adjacent(k)){if(!dry(map[j])||protectedTiles.has(j))continue;const next=d+weight(j);if(next<dist[j]||next===dist[j]&&(down[j]<0||k<down[j])){dist[j]=next;down[j]=k;steps[j]=steps[k]+1;heap.push([next,j])}}}
 const route=k=>{const out=[];for(let i=k;i>=0&&dry(map[i])&&down[i]>=0;i=down[i])out.push(i);return out};
 const flow=new Uint8Array(n),chosen=[],limit=Math.max(2,Math.min(24,Math.round(Math.sqrt(land.length)/3))),spacing=Math.max(3,Math.round(Math.sqrt(land.length)/11));
 const eligible=land.filter(k=>steps[k]>=3&&down[k]>=0),score=k=>dist[k]*16+(map[k].terrain==='hill'?35:0)+(hash(seed^0xf00d,k)%120);
 eligible.sort((a,b)=>score(b)-score(a)||a-b);
 function add(k){const path=route(k),fresh=path.filter(i=>!flow[i]);if(path.length<3||fresh.length<3||chosen.some(q=>distance(k,q)<spacing))return false;
  // Do not run parallel lanes alongside existing channels: join at their
  // downstream tree instead. A tributary can touch at its actual confluence.
  const merge=path.findIndex(i=>flow[i]);const fringe=merge<0?path:path.slice(0,Math.max(0,merge-1));if(fringe.some(i=>adjacent(i).some(j=>flow[j]&&!path.includes(j))))return false;
  chosen.push(k);for(const i of path)flow[i]=Math.min(255,flow[i]+1);return true;
 }
 // Every normal opening gets a nearby valid watercourse where the drainage
 // permits it, without changing the capital or its starting resources.
 if(starts.length){const start=starts[0],near=eligible.filter(k=>distance(k,start)<=6&&route(k).some(i=>distance(i,start)<=2));near.sort((a,b)=>score(b)-score(a)||a-b);for(const k of near)if(add(k))break}
 for(const k of eligible){if(chosen.length>=limit)break;add(k)}
 const banks=new Uint8Array(n),incoming=new Uint8Array(n);for(let k=0;k<n;k++)if(flow[k]){banks[k]=1;if(down[k]>=0)incoming[down[k]]++;for(const j of adjacent(k))if(dry(map[j]))banks[j]=1}
 return Object.freeze(map.map((t,k)=>banks[k]?Object.freeze({...t,riverBank:1,...(flow[k]?{riverTo:down[k],riverFlow:flow[k],...(!incoming[k]?{riverHead:1}:{})}:{})}):t));
}
// Small bounded cache: gate overlays need not recompute drainage, and sibling
// timeline branches share the exact seed and original terrain geometry.
const cache=new Map();
export function riverMap(map,geo,seed,starts,key){let value=cache.get(key);if(value){cache.delete(key);cache.set(key,value);return value}value=riverNetwork(map,geo,seed,starts);cache.set(key,value);if(cache.size>5)cache.delete(cache.keys().next().value);return value}
