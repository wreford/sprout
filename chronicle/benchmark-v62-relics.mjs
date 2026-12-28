import {performance} from 'node:perf_hooks'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {createEngine} from './engine.js'
import * as G from './game-model.js'
import {watchStart,watchStep} from './watch-model.js'
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'))
const states=[],campaigns=[]
for(const seed of [824201,23151,825190]){
 const start=watchStart(E,seed,{story:true,scenario:{id:'maritime',region:'aegean',rivals:1,victory:'sandbox',difficulty:'easy'}})
 let s=start.state
 while(s.turn<35&&!s.victory){
  s=watchStep(E,s,start.map,'science').state
  if([5,10,15,20,25,30].includes(s.turn))states.push(s)
 }
 campaigns.push({seed,turn:s.turn,worlds:s.expeditions?.length||0,moments:s.relicMoments||[],families:G.relicCollections(s).map(f=>f.count)})
}
const mutable=states.map(s=>({...s})),iterations=200,measure=xs=>{
 let last
 const t=performance.now()
 for(let i=0;i<iterations;i++) for(const s of xs)last=G.relicCollections(s)
 return {ms:performance.now()-t,last}
}
const original=states.map(s=>G.relicCollections(s)),uncached=mutable.map(s=>G.relicCollections(s))
if(JSON.stringify(original)!==JSON.stringify(uncached))throw Error('Unequal collection output')
const cached=[],raw=[]
for(let i=0;i<12;i++){if(i%2){cached.push(measure(states).ms);raw.push(measure(mutable).ms)}else{raw.push(measure(mutable).ms);cached.push(measure(states).ms)}}
const median=xs=>xs.sort((a,b)=>a-b).slice(5,7).reduce((a,b)=>a+b)/2
const cachedMs=median(cached),uncachedMs=median(raw)
console.log(JSON.stringify({campaigns,checkpoints:states.length,queries:states.length*iterations,pairs:12,hash:createHash('sha256').update(JSON.stringify(original)).digest('hex'),uncachedMs,cachedMs,speedup:uncachedMs/cachedMs},null,2))
