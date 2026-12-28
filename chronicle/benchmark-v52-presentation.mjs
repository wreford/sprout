// Measure the actual model access pattern across a few real saved campaign
// checkpoints (HUD, city screen, research screen, project previews). No timers,
// graphics, or user save files are included.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {watchStart,watchStep} from './watch-model.js';
const src=readFileSync(new URL('game.sp',import.meta.url),'utf8');
const scenario={id:'industry',region:'mekong',rivals:1,victory:'sandbox',difficulty:'easy'};
const seedEngine=await createEngine(src),checkpoints=[];
for(const seed of [825190,824201]){
 let {state:s,map}=watchStart(seedEngine,seed,{scenario});
 for(let i=0;i<40;i++){s=watchStep(seedEngine,s,map,'growth').state;if([15,25,35].includes(s.turn))checkpoints.push({s,map})}
}
const out={baseline:[],cached:[]};
async function run(cached){
 const e=await createEngine(src),results=[],begin=performance.now();
 for(const {s,map} of checkpoints){
  const view=cached?G.economyView(e,s,map):null,read=c=>view?view.get(c):G.economy(e,s,map,c);
  for(let i=0;i<3;i++){
   const hud=s.cities.map(read),cities=s.cities.map(read),research=s.cities.reduce((n,c)=>n+read(c).science,G.gateScience(s));
   const projects=s.cities.slice(0,2).map(c=>Object.entries(G.PROJECTS).filter(([k,p])=>p.type!=='unit'&&p.type!=='hero'&&G.availableProject(s,c,k)).map(([k])=>[k,G.projectBenefit(e,s,map,c,k,view)]));
   results.push({hud,cities,research,projects});
  }
 }
 return {ms:performance.now()-begin,hash:createHash('sha256').update(JSON.stringify(results)).digest('hex'),calls:e.stats.calls,cacheHits:e.stats.hits};
}
for(let j=0;j<5;j++)for(const key of j%2?['cached','baseline']:['baseline','cached'])out[key].push(await run(key==='cached'));
const median=xs=>{const a=xs.slice(1).map(x=>x.ms).sort((a,b)=>a-b);return (a[1]+a[2])/2};
console.log(JSON.stringify({checkpoints:checkpoints.map(({s})=>({seed:s.seed,turn:s.turn,cities:s.cities.length})),out,baselineMedian:median(out.baseline),cachedMedian:median(out.cached),exact:out.baseline.every((x,i)=>x.hash===out.cached[i].hash)},null,2));
