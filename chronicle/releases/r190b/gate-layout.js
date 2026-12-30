// The world stores the chosen tile IDs; neither a reload nor exploration can
// reroll them. Only dry, reachable land qualifies, and one nearby doorway is
// enough to teach the mechanic. All of these remain genuine world gates.
const TARGETS=Object.freeze({
 compact:{count:6,spacing:3,reach:5,far:1},
 large:{count:10,spacing:5,reach:9,far:2},
 grand:{count:14,spacing:6,reach:14,far:3},
 huge:{count:20,spacing:8,reach:20,far:4}
});
export function spacedGateLayout(s,map,geo,home,order,authored=false){
 const spec=TARGETS[s.world?.size]||TARGETS.compact,{distance,adjacent}=geo;
 const count=authored?12:spec.count,spacing=authored?3:spec.spacing;
 const rivals=s.rivals.flatMap(r=>r.cities).map(c=>c.tile);
 const land=k=>!['water','mountain'].includes(map[k].terrain),seen=new Set([home]),queue=[home];
 for(let i=0;i<queue.length;i++)for(const k of adjacent(queue[i]))if(!seen.has(k)&&land(k)&&(!authored||!s.world||distance(home,k)<=14)){seen.add(k);queue.push(k)}
 const candidates=queue.filter(k=>distance(k,home)>=2&&rivals.every(q=>distance(k,q)>1));
 const chosen=[],remaining=new Set(candidates),nearest=new Map(candidates.map(k=>[k,Infinity])),fromHome=new Map(candidates.map(k=>[k,distance(k,home)]));
 const take=k=>{if(k===undefined)return;chosen.push(k);remaining.delete(k);for(const q of remaining)nearest.set(q,Math.min(nearest.get(q),distance(q,k)))};
 const tie=(a,b)=>Number(!!map[a].resource)-Number(!!map[b].resource)||Number(map[b].site)-Number(map[a].site)||order(a,b)||a-b;
 // Prefer the closest legal ring, leaving one clear home discovery.
 take(candidates.filter(k=>fromHome.get(k)<=3).sort((a,b)=>fromHome.get(a)-fromHome.get(b)||tie(a,b))[0]??candidates.sort((a,b)=>fromHome.get(a)-fromHome.get(b)||tie(a,b))[0]);
 // Only one entrance in the home ring when there is room for the rest.
 if([...remaining].filter(k=>fromHome.get(k)>3).length>=count-chosen.length)for(const k of remaining)if(fromHome.get(k)<=3)remaining.delete(k);
 // Choose a second gate after a real journey, not another in the home view.
 const bands=authored||spacing<=5?[[5,8+spacing]]:[[spacing,spacing+4],[spacing*2,spacing*2+4]];
 for(const [low,high] of bands){
  const pool=[...remaining].filter(k=>fromHome.get(k)>=low&&fromHome.get(k)<=high&&nearest.get(k)>=spacing);
  take(pool.sort((a,b)=>fromHome.get(a)-fromHome.get(b)||nearest.get(b)-nearest.get(a)||tie(a,b))[0]);
 }
 // Use farthest-point placement, respecting the real staged far-gate quota.
 // If constrained terrain cannot meet nominal spacing, use the best actual
 // gap instead of destroying the victory goal or inventing a water gate.
 while(chosen.length<count&&remaining.size){
  const farNeeded=!authored&&chosen.filter(k=>fromHome.get(k)>=spec.reach).length<spec.far;
  let pool=[...remaining].filter(k=>!farNeeded||fromHome.get(k)>=spec.reach);
  if(!pool.length)pool=[...remaining];
  const separated=pool.filter(k=>nearest.get(k)>=spacing);
  if(separated.length)pool=separated;
  pool.sort((a,b)=>nearest.get(b)-nearest.get(a)||tie(a,b));take(pool[0]);
 }
 return chosen.sort((a,b)=>a-b)
}
