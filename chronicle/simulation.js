// Deterministic autoplay of the actual game model, not a surrogate formula.
// Optional SIMD/GPU accelerates only the map's pure settlement site ranking.
import {createEngine} from './engine.js'
import * as G from './game-model.js'
import {scoreSIMD,scoreGPU,scoreJS} from './kernels.js'
const now=()=>performance.now()
const defaultRule='settlement-value : [food prod gold dist | food * 4 + (prod * 3) + (gold * 2) - dist]'
export const POLICIES=['balanced','expansion','science','industry']
function rowFor(engine,map,k){
 let a=[0,0,0];for(const p of G.around(k,1)){const t=map[p];const v=engine.run('tile-yield',[t.terrain,t.resource,'',0]);for(let j=0;j<3;j++)a[j]+=v[j]}
 return [...a,0]
}
function action(engine,state,map,order){const r=G.transition(engine,state,map,order);return r.error?state:r.state}
function existingCities(s){return [...s.cities,...s.rivals.flatMap(r=>r.cities)]}
export function policyTurn(engine,s,map,rank,policy){
 const act=o=>{s=action(engine,s,map,o)}
 if(s.victory)return s
 if(!s.research){
   const preference=policy==='science'?['irrigation','writing','architecture','astronomy','masonry','currency','steam','electricity','sailing','navigation']:policy==='industry'?['masonry','currency','steam','electricity','irrigation','writing','sailing','navigation','architecture','astronomy']:['irrigation','masonry','writing','currency','sailing','steam','electricity','architecture','astronomy','navigation']
   const id=preference.find(id=>G.availableTech(s,G.TECHS.find(t=>t.id===id)))
   if(id)act({type:'research',tech:id})
 }
 // Build enough cities, focus queues on the chosen strategic policy.
 for(const c of [...s.cities]){
   if(c.project)continue
   let queue=policy==='industry'?['workshop','railway','powergrid','market','aqueduct','granary','greatlibrary','celestial']:policy==='science'?['granary','library','greatlibrary','observatory','celestial','workshop','aqueduct','market']:['granary','workshop','aqueduct','market','library','canal','greatlibrary','railway','powergrid','celestial','observatory']
   const target=policy==='expansion'?5:3
   if(s.cities.length+s.units.filter(u=>u.type==='settler').length+s.cities.filter(q=>q.project==='settler').length<target)queue=['settler',...queue]
   if(s.units.filter(u=>u.type==='builder').length<Math.min(2,s.cities.length))queue=['builder',...queue]
   let project=queue.find(p=>G.availableProject(s,c,p))
   if(project){act({type:'project',city:c.id,project});const q=s.cities.find(x=>x.id===c.id);if(q&&q.project&&s.gold>2*(G.PROJECTS[q.project].cost-q.production)+40&&['settler','workshop','library','powergrid','railway','celestial'].includes(q.project))act({type:'buy',city:q.id})}
 }
 for(const u0 of [...s.units]){
   let u=s.units.find(x=>x.id===u0.id);if(!u||u.mp<1)continue
   if(u.type==='settler'){
     const old=s;act({type:'settle',unit:u.id});if(s!==old)continue
     // Score terrain and near-neighbour resources with the actual Sprout ranking kernel.
     const cities=existingCities(s),owner=G.owners(s);
     const options=G.around(u.tile,5).filter(k=>['grass','hill','forest','desert','tundra'].includes(map[k].terrain)&&owner[k]<=0&&cities.every(c=>G.distance(c.tile,k)>=3));
     options.sort((a,b)=>(rank[b]-G.distance(u.tile,b)*3)-(rank[a]-G.distance(u.tile,a)*3)||a-b)
     for(const t of options.slice(0,4)){const before=s;act({type:'move',unit:u.id,tile:t});if(s!==before){act({type:'settle',unit:u.id});break}}
   }else if(u.type==='builder'){
     const before=s;act({type:'improve',unit:u.id});if(s!==before)continue
     const own=G.owners(s),choices=G.around(u.tile,3).filter(k=>own[k]===0&&!s.improvements[k]&&!['water','mountain'].includes(map[k].terrain));
     choices.sort((a,b)=>G.distance(u.tile,a)-G.distance(u.tile,b)||rank[b]-rank[a]||a-b)
     if(choices.length){act({type:'move',unit:u.id,tile:choices[0]});act({type:'improve',unit:u.id})}
   }else if(u.type==='scout'){
     const seen=new Set(s.explored),choices=G.around(u.tile,4).filter(k=>!seen.has(k)&&!['water','mountain'].includes(map[k].terrain))
     choices.sort((a,b)=>G.distance(u.tile,a)-G.distance(u.tile,b)||rank[b]-rank[a]||a-b)
     if(choices.length)act({type:'move',unit:u.id,tile:choices[0]})
   }else if(u.type==='envoy'){
     const candidates=s.rivals.map((r,i)=>({r,i,city:r.cities.slice().sort((a,b)=>G.distance(a.tile,u.tile)-G.distance(b.tile,u.tile))[0]})).filter(x=>!x.r.treaty)
     candidates.sort((a,b)=>G.distance(a.city.tile,u.tile)-G.distance(b.city.tile,u.tile))
     if(candidates.length){const {city,i}=candidates[0],choice=G.around(city.tile,2).filter(k=>!['water','mountain'].includes(map[k].terrain)).sort((a,b)=>G.distance(a,u.tile)-G.distance(b,u.tile))[0];if(G.distance(u.tile,city.tile)>2&&choice!==undefined)act({type:'move',unit:u.id,tile:choice});act({type:'trade',unit:u.id,rival:i})}
   }
 }
 return action(engine,s,map,{type:'turn'})
}
export async function simulateBatch(source,{games=8,turns=35,seed=824199,mode='simd',policy='mixed',includeState=false,flat=true,onProgress=()=>{}}={}){
  games=Math.max(1,Math.min(128,Math.trunc(games)));turns=Math.max(1,Math.min(100,Math.trunc(turns)))
  if(!Number.isFinite(seed))throw Error('Seed must be finite')
  const accelerated=mode==='simd'||mode==='gpu'||mode==='js',start=now()
  if(accelerated&&!source.includes(defaultRule))throw Error('Accelerator requires the original settlement ranking rule; select Sprout for edited rules.')
  const engine=await createEngine(source,{cache:mode!=='uncached',aot:mode!=='uncached',flat})
  const initMs=now()-start
  const maps=Array.from({length:games},(_,i)=>G.makeMap(seed+i*991)),rows=maps.flatMap(map=>map.map((_,i)=>rowFor(engine,map,i)))
  const setupMs=now()-start-initMs
  let kernel
  if(mode==='simd')kernel=await scoreSIMD(rows)
  else if(mode==='gpu')kernel=await scoreGPU(rows)
  else if(mode==='js')kernel=scoreJS(rows)
  else {let t=now();kernel={values:Int32Array.from(rows,r=>engine.run('settlement-value',r)),ms:now()-t,backend:'Sprout compiler'}}
  // Check full output in original Sprout for ordinary maps up to 36k placements.
  const validationStart=now()
  for(let i=0;i<rows.length;i++)if(kernel.values[i]!==engine.run('settlement-value',rows[i]))throw Error('Settlement result diverged at row '+i)
  const validationMs=now()-validationStart
  let results=[],totalTurns=0,loopStart=now()
  for(let i=0;i<games;i++){
    let s=G.newWorld(seed+i*991),chosen=policy==='mixed'?POLICIES[i%POLICIES.length]:policy
    let rank=kernel.values.subarray(i*G.N,(i+1)*G.N)
    let t=0
    for(;t<turns&&!s.victory;t++){const next=policyTurn(engine,s,maps[i],rank,chosen);if(next===s)break;s=next;totalTurns++}
    results.push({seed:s.seed,policy:chosen,turn:s.turn,score:s.score,cities:s.cities.length,population:s.cities.reduce((n,c)=>n+c.pop,0),techs:s.techs.length,megaprojects:s.cities.flatMap(c=>c.buildings).filter(p=>G.PROJECTS[p]?.type==='megaproject').length,victory:s.victory||'In progress',hash:engine.hash(s),...(includeState?{state:s}:{})})
    onProgress({done:i+1,games,turns:totalTurns,results:results.slice()})
    if(typeof setTimeout==='function'&&i%4===3)await new Promise(resolve=>setTimeout(resolve,0))
  }
  const simulationMs=now()-loopStart
  return {games,requestedTurns:turns,totalTurns,initMs,setupMs,kernelMs:kernel.ms,validationMs,simulationMs,totalMs:now()-start,turnsPerSecond:totalTurns*1000/simulationMs,rankings:rows.length,backend:kernel.backend,device:kernel.device||'',stats:engine.stats,results}
}
