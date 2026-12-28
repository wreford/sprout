import {performance} from 'node:perf_hooks'
import {createHash} from 'node:crypto'
import * as G from './game-model.js'
const maps=G.REGIONS.flatMap(region=>[824201,23151,825190,9542,19592].map(seed=>({seed,map:G.makeMap(seed,region.key)})))
// Exact original farthest-first sorting reference, retained only as a benchmark.
function reference(seed,map){
 const start=G.id(7,9),seen=new Set([start]),queue=[start],excluded=new Set([start,G.id(3,3),G.id(11,5),G.id(11,15)]);
 for(let i=0;i<queue.length;i++)for(const k of G.adjacent(queue[i]))if(!seen.has(k)&&!['water','mountain'].includes(map[k].terrain)){seen.add(k);queue.push(k)}
 const candidates=queue.filter(k=>!excluded.has(k)&&G.distance(k,start)>=2),sites=[];
 const order=(a,b)=>G.rnd(seed+a*331)-G.rnd(seed+b*331)||a-b;
 const near=candidates.filter(k=>G.distance(k,start)<=3).sort((a,b)=>G.distance(a,start)-G.distance(b,start)||order(a,b));
 while(sites.length<2&&near.length){const next=near.find(k=>sites.every(q=>G.distance(k,q)>=2));if(next===undefined)break;sites.push(next);near.splice(near.indexOf(next),1)}
 const far=candidates.filter(k=>!sites.includes(k));
 while(sites.length<12&&far.length){
  const spread=k=>Math.min(...[start,...sites].map(q=>G.distance(k,q)));
  far.sort((a,b)=>spread(b)-spread(a)||Number(map[b].site)-Number(map[a].site)||order(a,b));sites.push(far.shift())
 }
 return sites.sort((a,b)=>a-b)
}
const run=fn=>{const t=performance.now(),value=maps.map(({seed,map})=>fn(seed,map));return {ms:performance.now()-t,value}}
const a=run(reference),b=run(G.gatewaySiteLayout)
if(JSON.stringify(a.value)!==JSON.stringify(b.value))throw Error('Layout changed')
const ref=[],opt=[];
for(let i=0;i<12;i++){if(i%2){opt.push(run(G.gatewaySiteLayout).ms);ref.push(run(reference).ms)}else{ref.push(run(reference).ms);opt.push(run(G.gatewaySiteLayout).ms)}}
const median=xs=>xs.sort((a,b)=>a-b).slice(5,7).reduce((a,b)=>a+b)/2
const referenceMs=median(ref),optimizedMs=median(opt)
console.log(JSON.stringify({layouts:maps.length,pairs:12,hash:createHash('sha256').update(JSON.stringify(a.value)).digest('hex'),referenceMs,optimizedMs,speedup:referenceMs/optimizedMs},null,2))
