// Real campaign checkpoints; compare one bounded BFS per origin against
// independently scanning every eligible pair. Same deterministic forest.
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {createEngine} from './engine.js'
import {watchStart,watchStep} from './watch-model.js'
import * as G from './game-model.js'
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8')),cases=[],campaigns=[];
for(const [seed,region,focus] of [[824201,'aegean','commerce'],[23151,'aegean','commerce'],[825190,'aegean','commerce']]){
 const {state,map}=watchStart(E,seed,{scenario:{id:'maritime',region,rivals:1,difficulty:'easy',victory:'sandbox'},story:true});let s=state,first=null,firstRail=null;
 while(s.turn<60&&!s.victory){s=watchStep(E,s,map,focus).state;const n=G.domesticNetwork(s,map);
  if(!first&&n.routes.length)first={turn:s.turn,route:n.routes[0]};
  if(!firstRail&&n.routes.some(r=>r.kind==='rail'))firstRail={turn:s.turn,route:n.routes[0]};
  if([18,24,30,40,50,60].includes(s.turn))cases.push({s,map,own:G.owners(s)});
 }
 const network=G.domesticNetwork(s,map);campaigns.push({seed,region,focus,turn:s.turn,cities:s.cities.length,techs:s.techs.length,score:s.score,gold:s.gold,science:s.science,first,firstRail,domesticTrade:s.domesticTrade,maritimeTrade:s.maritimeTrade,ports:s.cities.filter(c=>c.buildings.includes('harbor')).length,lighthouses:s.cities.filter(c=>c.buildings.includes('lighthouse')).length,routes:network.routes});
}
function pairwise(s,map,own){
 const cities=[...s.cities].sort((a,b)=>a.id-b.id),railway=cities.some(c=>c.buildings.includes('railway')),candidates=[],routes=[],counts={},seaCounts={};
 for(let i=0;i<cities.length-1;i++)for(let j=i+1;j<cities.length;j++){
  const a=cities[i],b=cities[j];const pair=[a,b];
  if(railway&&!a.buildings.includes('railway')&&!b.buildings.includes('railway'))pair[0]={...a,buildings:[...a.buildings,'railway']};
  const q=G.domesticNetwork({...s,cities:pair},map,own);candidates.push(...q.routes);
 }
 const parent=new Map(cities.map(c=>[c.id,c.id]));const root=k=>{while(parent.get(k)!==k)k=parent.get(k);return k};
 const impedance=r=>r.length*(r.kind==='sea'?.8:r.kind==='rail'?.65:1);
 for(const r of candidates.sort((a,b)=>impedance(a)-impedance(b)||a.length-b.length||a.from-b.from||a.to-b.to||a.kind.localeCompare(b.kind))){
  const a=root(r.from),b=root(r.to);if(a===b)continue;parent.set(b,a);routes.push(r);for(const k of [r.from,r.to]){counts[k]=(counts[k]||0)+1;if(r.kind==='sea')seaCounts[k]=(seaCounts[k]||0)+1}
 }
 return {routes,counts,railway,...(Object.keys(seaCounts).length?{seaCounts}:{})};
}
function run(shared){
 const out=[],start=performance.now();
 for(const {s,map,own} of cases)for(let i=0;i<50;i++)out.push(shared?G.domesticNetwork(s,map,own):pairwise(s,map,own));
 return {ms:performance.now()-start,hash:createHash('sha256').update(JSON.stringify(out)).digest('hex'),queries:out.length};
}
run(false);run(true);const samples=[];
for(let i=0;i<12;i++){let a,b;if(i%2){b=run(true);a=run(false)}else{a=run(false);b=run(true)}if(a.hash!==b.hash)throw Error('Different network outputs');samples.push({pairwise:a.ms,shared:b.ms,hash:a.hash,queries:a.queries})}
const median=xs=>xs.sort((a,b)=>a-b).slice(5,7).reduce((a,b)=>a+b)/2;
console.log(JSON.stringify({snapshots:cases.length,campaigns,samples,median:{pairwise:median(samples.map(q=>q.pairwise)),shared:median(samples.map(q=>q.shared))}},null,2));
