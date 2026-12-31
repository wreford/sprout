// Render-only courtyard and walking-lane plan. A path is not a route, an
// improvement, an ownership claim or a movement bonus. The simulation never
// reads this file. Only adjacent real inhabited parcels can be connected.
import {riverChannel} from './rivers.js';
export function settledGroundPlan(urban,map,geo,owner,seen,improvements={}){
 const plots=new Map(),links=new Map(),safe=k=>seen.has(k)&&map[k]&&!map[k].site&&!map[k].resource&&!improvements[k]&&!riverChannel(map[k])&&!['water','mountain'].includes(map[k].terrain);
 for(const [tile,row] of urban.byTile){
  if(!safe(tile))continue;
  const pieces=urban.physical?row:[row],center=pieces[0]?.center;
  if(!Number.isInteger(center)||!seen.has(center)||owner[tile]!==owner[center])continue;
  plots.set(tile,{center,house:pieces.some(q=>q.kind==='housing')});
  if(safe(center))plots.set(center,{center,house:false});
 }
 const cities=new Map();
 for(const [tile,p] of plots){let a=cities.get(p.center);if(!a)cities.set(p.center,a=[]);a.push(tile);}
 for(const [center,tiles] of cities){
  const unvisited=new Set(tiles),roots=tiles.sort((a,b)=>geo.distance(center,a)-geo.distance(center,b)||a-b);
  // A short walking lane tree per contiguous inhabited component, never
  // extrapolated into uninhabited fields. Forests and channels stay intact.
  for(const root of roots){if(!unvisited.delete(root))continue;const queue=[root];
   for(let i=0;i<queue.length;i++){const a=queue[i];for(const b of [...geo.adjacent(a)].sort((x,y)=>x-y)){
    if(!unvisited.has(b)||plots.get(b)?.center!==center)continue;unvisited.delete(b);queue.push(b);
    if(!links.has(a))links.set(a,[]);links.get(a).push(b);
   }}
  }
 }
 return {plots,links};
}
