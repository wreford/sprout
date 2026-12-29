// Compare ownership lookups in actual rival perspectives after 35 Watch turns.
// node benchmark-border-cache.mjs /old/checkout /new/checkout [size] [seed] [turns]
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {performance} from 'node:perf_hooks'
const [base,after,size='huge',seed='23151',turns='35']=process.argv.slice(2)
const load=(root,file)=>{const stamp=/turn-flow\.js(\?v=[^']+)/.exec(readFileSync(root+'/chronicle/turn-worker.js','utf8'))?.[1]||'';return import(pathToFileURL(root+'/chronicle/'+file).href+stamp)}
const {createEngine}=await load(base,'engine.js'),{watchStart,watchStep}=await load(base,'watch-model.js'),A=await load(base,'game-model.js'),B=await load(after,'game-model.js')
const E=await createEngine(readFileSync(base+'/chronicle/game.sp','utf8')),start=watchStart(E,+seed,{scenario:{id:'random',size,pace:'marathon',rivals:size==='compact'?3:12,victory:'sandbox',pantheonStrength:1,cityStateDensity:'dense',cityStateStrength:1}})
let s=start.state;for(let i=0;i<+turns;i++)s=watchStep(E,s,start.map,'balanced').state
const drafts=Array.from({length: s.rivals.length},(_,i)=>{const p=A.rivalPerspective(s,i);return {...p,cities:structuredClone(p.cities)}})
for(let v=0;v<12;v++)for(const p of drafts){if(p.cities.length)p.cities[0].pop=v+1;const a=A.owners(p),b=B.owners(p);if(a.some((x,i)=>x!==b[i]))throw Error('Border mismatch')}
function run(G){let check=0,lookups=0,cpu0=process.cpuUsage(),t=performance.now()
 for(let r=0;r<1000;r++)for(const p of drafts){
  // As in development forecasts: same rival city lists, one or two different owned city pulls.
  if(p.cities.length)p.cities[0].pop=4+(r%5===0?1:0)
  const map=G.owners(p);check+=map[(r+31)%map.length];lookups++
 }
 const cpu=process.cpuUsage(cpu0)
 return {ms:performance.now()-t,cpu:(cpu.user+cpu.system)/1e3,check,lookups}
}
for(let r=0;r<6;r++)for(const i of r%2?[1,0]:[0,1])console.log(i,JSON.stringify(run(i?B:A)))
