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
// Read each terrain's contribution once, from the real rule, only where a
// candidate needs it. Water contributes to adjacent dry land but can't itself
// be settled; don't rank open sea or impassable mountains on large worlds.
// Compact keeps every old ranking (and the legacy benchmark's exact order).
export function settlementRows(engine,s,map){
 const geo=G.geometryOf(s);if(map.length!==geo.n)throw Error('Simulation map and state geometry disagree');
 const tiles=[],rows=[],values=new Array(geo.n);
 for(let k=0;k<geo.n;k++){
  if(!geo.compact&&['water','mountain'].includes(map[k].terrain))continue;
  const a=[0,0,0,0];
  for(const n of geo.around(k,1)){
   const t=map[n],v=values[n]??=engine.run('tile-yield',[t.terrain,t.resource,'',0]);
   for(let j=0;j<3;j++)a[j]+=v[j]
  }
  tiles.push(k);rows.push(a)
 }
 return {tiles,rows,n:geo.n}
}
function action(engine,state,map,order){const r=G.transition(engine,state,map,order);return r.error?state:r.state}
export function policyTurn(engine,s,map,rank,policy,{encounters=false}={}){
 if(s.victory)return s
 const find=G.findOrder(engine,s,policy,G.PROJECTS,{onlyRuins:true,encounters});if(find)s=action(engine,s,map,find);
 s=planAutomation(engine,s,map,{...DEFAULT_AUTO,research:true,production:true,scouts:true,builders:true,settlers:true,allowTrade:true,train:true,military:true,attack:true,patrol:true,heal:true,trainMilitary:true,focus:policy},new Set(),{},96,rank).state
 if(!find){const next=G.findOrder(engine,s,policy,G.PROJECTS,{onlyRuins:true,encounters});if(next)s=action(engine,s,map,next)}
 return action(engine,s,map,{type:'turn'})
}
export function simulationWorldSettings({size,rivals,pace,scenario,openingPace,tacticalRules}={}){
 const room=G.worldSize(size??'compact'),count=rivals===undefined?room.rivals:Number(rivals);
 if(!Number.isInteger(count)||count<1||count>room.maxRivals)throw Error('Choose 1–'+room.maxRivals+' rivals for '+room.name);
 if(size!==undefined&&!Object.hasOwn(G.WORLD_SIZES,size))throw Error('Unknown world size');
 if(pace!==undefined&&!Object.hasOwn(G.PACES,pace))throw Error('Unknown campaign pace');
 if(scenario!==undefined&&!G.SCENARIOS.some(q=>q.id===scenario))throw Error('Unknown campaign');
 if(openingPace!==undefined&&![0,1].includes(openingPace))throw Error('Unknown opening pace version');
 if(tacticalRules!==undefined&&![1,2].includes(tacticalRules))throw Error('Unknown tactical rules version');
 return {size:room.id,rivals:count,pace:pace??'standard',scenario:scenario??'random',openingPace,tacticalRules,legacyArgs:size===undefined&&rivals===undefined&&pace===undefined&&scenario===undefined&&openingPace===undefined&&tacticalRules===undefined}
}
function initialWorld(seed,settings,campaign,culture){
 const {size,rivals,pace,scenario,openingPace,tacticalRules,legacyArgs}=settings;
 // Keep the original API's no-option Compact baseline reproducible. In the
 // lab all world options are explicit, so full journeys use the actual saved
 // campaign map, including the canonical persisted opening gate layout.
 if(legacyArgs){
  const state=campaign?G.newLanding(seed):G.newWorld(seed);
  return {state,map:G.makeMap(seed,campaign?state.arrival.region:null)}
 }
 if(campaign){
  const state=G.newLanding(seed,{id:scenario,size,rivals,pace,culture,...(openingPace===undefined?{}:{openingPace}),...(tacticalRules===undefined?{}:{tacticalRules})});
  return {state,map:G.campaignMap(state)}
 }
 let state;
 if(size==='compact'){
  state=G.newWorld(seed);
  if(rivals!==state.rivals.length||pace!=='standard')state=G.freeze({...state,rivals:state.rivals.slice(0,rivals),...(pace!=='standard'?{pace}:{})});
 }else{
  // The same actual generated world record is used for the legacy starting
  // city benchmark, without the full journey's campaign goals and landing.
  const landing=G.newLanding(seed,{id:'random',size,rivals,pace});
  state=G.newWorld(seed,landing.world);
  if(pace!=='standard')state=G.freeze({...state,pace})
 }
 return {state,map:G.campaignMap(state)}
}
function sproutScores(engine,rows){const t=now();return {values:Float64Array.from(rows,r=>engine.run('settlement-value',r)),ms:now()-t,backend:'Sprout compiler'}}
async function ranking(engine,rows,mode){
 let result,fallback=[];
 // No silent change in rules: a device/kernel failure can fall back, but an
 // output mismatch is checked later and always fails the run.
 if(mode==='gpu'){try{result=await scoreGPU(rows)}catch(e){fallback.push('WebGPU: '+e.message);mode='simd'}}
 if(!result&&mode==='simd'){try{result=await scoreSIMD(rows)}catch(e){fallback.push('SIMD: '+e.message);mode='cached'}}
 if(!result&&mode==='js'){try{result=scoreJS(rows)}catch(e){fallback.push('JS ranking: '+e.message);mode='cached'}}
 return {...(result??sproutScores(engine,rows)),fallback}
}
export async function simulateBatch(source,{games=8,turns=35,seed=824199,mode='simd',policy='mixed',includeState=false,flat=true,campaign=false,culture=false,encounters=false,size,rivals,pace,scenario,openingPace,tacticalRules,seedOffset=0,onProgress=()=>{}}={}){
 games=Math.max(1,Math.min(128,Math.trunc(games)));turns=Math.max(1,Math.min(campaign?120:100,Math.trunc(turns)))
 if(!Number.isInteger(seedOffset)||seedOffset<0||seedOffset+games>128)throw Error('Invalid seed slice');
 if(!Number.isFinite(seed)||!Number.isFinite(games)||!Number.isFinite(turns))throw Error('Seed, games and turns must be finite')
 if(!campaign&&tacticalRules!==undefined)throw Error('Explicit tactical rules require a full campaign')
 const worldSettings=simulationWorldSettings({size,rivals,pace,scenario,openingPace,tacticalRules});
 const accelerated=mode==='simd'||mode==='gpu'||mode==='js',start=now();
 if(accelerated&&!source.split('\n').some(line=>line.trim()===defaultRule))throw Error('Accelerator requires the original settlement ranking rule; select Sprout for edited rules.')
 const engine=await createEngine(source,{cache:mode!=='uncached',aot:mode!=='uncached',flat});
 const initMs=now()-start,perSeed=policy==='paired'?POLICIES.length:1,seedCount=games;games*=perSeed;
 let setupMs=0,kernelMs=0,validationMs=0,simulationMs=0,rankings=0,totalTurns=0;
 const results=[],backends=new Set(),devices=new Set(),fallbacks=new Set();
 // Bound memory to one world's geometry, candidates and rank vector, even in
 // a 128-seed Huge batch. Paired policies reuse precisely the same map.
 for(let mi=0;mi<seedCount;mi++){
  let t=now();const {state:initial,map}=initialWorld(seed+(seedOffset+mi)*991,worldSettings,campaign,culture),sites=settlementRows(engine,initial,map);
  setupMs+=now()-t;rankings+=sites.rows.length;
  const kernel=await ranking(engine,sites.rows,mode);kernelMs+=kernel.ms;backends.add(kernel.backend);if(kernel.device)devices.add(kernel.device);for(const f of kernel.fallback)fallbacks.add(f);
  t=now();const rank=new Float64Array(sites.n);
  for(let i=0;i<sites.rows.length;i++){
   const expected=engine.run('settlement-value',sites.rows[i]);if(kernel.values[i]!==expected)throw Error('Settlement result diverged at seed '+(seed+(seedOffset+mi)*991)+', tile '+sites.tiles[i]);
   rank[sites.tiles[i]]=expected
  }
  validationMs+=now()-t;
  for(let pi=0;pi<perSeed;pi++){
   const i=mi*perSeed+pi,chosen=policy==='mixed'||policy==='paired'?POLICIES[(seedOffset*perSeed+i)%POLICIES.length]:policy;
   let s=G.directDiplomacyState(initial);t=now();
   if(culture)s=G.freeze({...s,culture:{...(s.culture??initialCulture(true)),focus:chosen}});
   if(campaign){const settled=G.transition(engine,s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id});if(settled.error)throw Error('Landing failed for seed '+s.seed+': '+settled.error);s=settled.state}
   for(let n=0;n<turns&&!s.victory;n++){const next=policyTurn(engine,s,map,rank,chosen,{encounters});if(next===s)break;s=next;totalTurns++}
   simulationMs+=now()-t;
   results.push({seed:s.seed,policy:chosen,turn:s.turn,score:s.score,cities:s.cities.length,population:s.cities.reduce((n,c)=>n+c.pop,0),techs:s.techs.length,...(culture?{civics:s.culture.completed.length}:{}),megaprojects:s.cities.flatMap(c=>c.buildings).filter(p=>G.PROJECTS[p]?.type==='megaproject').length,victory:s.victory||'In progress',hash:engine.hash(s),...(includeState?{state:s}:{})});
   onProgress({done:i+1,games,turns:totalTurns,results:results.slice()});
   if(typeof setTimeout==='function'&&i%4===3)await new Promise(resolve=>setTimeout(resolve,0))
  }
 }
 return {games,seedCount,campaign,size:worldSettings.size,rivals:worldSettings.rivals,pace:worldSettings.pace,scenario:worldSettings.scenario,...(openingPace===undefined?{}:{openingPace}),...(tacticalRules===undefined?{}:{tacticalRules}),tilesPerMap:G.worldSize(worldSettings.size).w*G.worldSize(worldSettings.size).h,directDiplomacy:true,...(encounters?{encounters:true}:{}),...(culture?{culture:true}:{}),paired:policy==='paired',requestedTurns:turns,totalTurns,initMs,setupMs,kernelMs,validationMs,simulationMs,totalMs:now()-start,turnsPerSecond:totalTurns*1000/Math.max(simulationMs,.001),rankings,backend:[...backends].join(' / '),device:[...devices].join(' / '),fallback:[...fallbacks],stats:engine.stats,results}
}
