import {initialCulture} from './civics.js?v=96-journeys';
// Deterministic autoplay of the actual game model, not a surrogate formula.
// Optional SIMD/GPU accelerates only the map's pure settlement site ranking.
import {createEngine} from './engine.js?v=99-harvest'
import * as G from './game-model.js?v=99-harvest'
import {scoreSIMD,scoreGPU,scoreJS} from './kernels.js'
import {planAutomation,DEFAULT_AUTO} from './automation.js?v=99-harvest'
const now=()=>performance.now()
const defaultRule='settlement-value : [food prod gold dist | food * 4 + (prod * 3) + (gold * 2) - dist]'
export const POLICIES=['balanced','expansion','science','industry']
function rowFor(engine,map,k){
 let a=[0,0,0];for(const p of G.around(k,1)){const t=map[p];const v=engine.run('tile-yield',[t.terrain,t.resource,'',0]);for(let j=0;j<3;j++)a[j]+=v[j]}
 return [...a,0]
}
function action(engine,state,map,order){const r=G.transition(engine,state,map,order);return r.error?state:r.state}
export function policyTurn(engine,s,map,rank,policy,{encounters=false}={}){
 if(s.victory)return s
 const find=G.findOrder(engine,s,policy,G.PROJECTS,{onlyRuins:true,encounters});if(find)s=action(engine,s,map,find);
 s=planAutomation(engine,s,map,{...DEFAULT_AUTO,research:true,production:true,scouts:true,builders:true,settlers:true,allowTrade:true,train:true,military:true,attack:true,patrol:true,heal:true,trainMilitary:true,focus:policy},new Set(),{},96,rank).state
 if(!find){const next=G.findOrder(engine,s,policy,G.PROJECTS,{onlyRuins:true,encounters});if(next)s=action(engine,s,map,next)}
 return action(engine,s,map,{type:'turn'})
}
export async function simulateBatch(source,{games=8,turns=35,seed=824199,mode='simd',policy='mixed',includeState=false,flat=true,campaign=false,culture=false,encounters=false,onProgress=()=>{}}={}){
  games=Math.max(1,Math.min(128,Math.trunc(games)));turns=Math.max(1,Math.min(campaign?120:100,Math.trunc(turns)))
  if(!Number.isFinite(seed))throw Error('Seed must be finite')
  const accelerated=mode==='simd'||mode==='gpu'||mode==='js',start=now()
  if(accelerated&&!source.includes(defaultRule))throw Error('Accelerator requires the original settlement ranking rule; select Sprout for edited rules.')
  const engine=await createEngine(source,{cache:mode!=='uncached',aot:mode!=='uncached',flat})
  const initMs=now()-start
  const perSeed=policy==='paired'?POLICIES.length:1,seedCount=games;games*=perSeed;const maps=Array.from({length:seedCount},(_,i)=>G.makeMap(seed+i*991,campaign?G.arrivalForSeed(seed+i*991).region:null)),rows=maps.flatMap(map=>map.map((_,i)=>rowFor(engine,map,i)))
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
    const mi=Math.floor(i/perSeed);let s=campaign?G.newLanding(seed+mi*991):G.newWorld(seed+mi*991),chosen=policy==='mixed'||policy==='paired'?POLICIES[i%POLICIES.length]:policy
    s=G.directDiplomacyState(s);
    if(culture)s=G.freeze({...s,culture:{...initialCulture(true),focus:chosen}});
    if(campaign)s=action(engine,s,maps[mi],{type:'settle',unit:s.units.find(u=>u.type==='settler').id});
    let rank=kernel.values.subarray(mi*G.N,(mi+1)*G.N)
    let t=0
    for(;t<turns&&!s.victory;t++){const next=policyTurn(engine,s,maps[mi],rank,chosen,{encounters});if(next===s)break;s=next;totalTurns++}
    results.push({seed:s.seed,policy:chosen,turn:s.turn,score:s.score,cities:s.cities.length,population:s.cities.reduce((n,c)=>n+c.pop,0),techs:s.techs.length,...(culture?{civics:s.culture.completed.length}:{}),megaprojects:s.cities.flatMap(c=>c.buildings).filter(p=>G.PROJECTS[p]?.type==='megaproject').length,victory:s.victory||'In progress',hash:engine.hash(s),...(includeState?{state:s}:{})})
    onProgress({done:i+1,games,turns:totalTurns,results:results.slice()})
    if(typeof setTimeout==='function'&&i%4===3)await new Promise(resolve=>setTimeout(resolve,0))
  }
  const simulationMs=now()-loopStart
  return {games,seedCount,campaign,directDiplomacy:true,...(encounters?{encounters:true}:{}),...(culture?{culture:true}:{}),paired:policy==='paired',requestedTurns:turns,totalTurns,initMs,setupMs,kernelMs:kernel.ms,validationMs,simulationMs,totalMs:now()-start,turnsPerSecond:totalTurns*1000/simulationMs,rankings:rows.length,backend:kernel.backend,device:kernel.device||'',stats:engine.stats,results}
}
