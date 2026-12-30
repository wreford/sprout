import {initialCulture} from './civics.js?v=96-journeys';
// Deterministic autoplay of the actual game model, not a surrogate formula.
// Optional SIMD/GPU accelerates only the map's pure settlement site ranking.
import {createEngine} from './engine.js?v=99-harvest'
import * as G from './game-model.js?v=99-harvest'
import {scoreSIMD,scoreGPU,scoreJS} from './kernels.js'
import {planAutomation,DEFAULT_AUTO} from './automation.js?v=99-harvest'
import {watchStart,watchStep} from './watch-model.js?v=99-harvest'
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
export function simulationWorldSettings({size,rivals,pace,scenario,openingPace,tacticalRules,expandedArms,expandedWorks,campaignTurnLimit,rosterVersion,otherTraveller,legendaryRoutes}={}){
 const room=G.worldSize(size??'compact'),count=rivals===undefined?room.rivals:Number(rivals);
 if(!Number.isInteger(count)||count<1||count>room.maxRivals)throw Error('Choose 1–'+room.maxRivals+' rivals for '+room.name);
 if(size!==undefined&&!Object.hasOwn(G.WORLD_SIZES,size))throw Error('Unknown world size');
 if(pace!==undefined&&!Object.hasOwn(G.PACES,pace))throw Error('Unknown campaign pace');
 if(scenario!==undefined&&!G.SCENARIOS.some(q=>q.id===scenario))throw Error('Unknown campaign');
 if(rosterVersion!==undefined&&![1,2].includes(rosterVersion))throw Error('Unknown historical roster version');
 if(openingPace!==undefined&&![0,1].includes(openingPace))throw Error('Unknown opening pace version');
 if(tacticalRules!==undefined&&![1,2].includes(tacticalRules))throw Error('Unknown tactical rules version');
 if([expandedArms,expandedWorks,otherTraveller,legendaryRoutes].some(v=>v!==undefined&&![0,1].includes(v)))throw Error('Unknown discovery catalogue version');
 if(campaignTurnLimit!==undefined&&![80,100,120,150,200].includes(campaignTurnLimit))throw Error('Unknown campaign turn limit');
 return {size:room.id,rivals:count,pace:pace??'standard',scenario:scenario??'random',openingPace,tacticalRules,...(expandedArms===undefined?{}:{expandedArms}),...(expandedWorks===undefined?{}:{expandedWorks}),campaignTurnLimit,...(rosterVersion===undefined?{}:{rosterVersion}),...(otherTraveller===undefined?{}:{otherTraveller}),...(legendaryRoutes===undefined?{}:{legendaryRoutes}),legacyArgs:size===undefined&&rivals===undefined&&pace===undefined&&scenario===undefined&&openingPace===undefined&&tacticalRules===undefined&&expandedArms===undefined&&expandedWorks===undefined&&campaignTurnLimit===undefined&&rosterVersion===undefined&&otherTraveller===undefined&&legendaryRoutes===undefined}
}
function campaignOptions(settings,culture){
 const {size,rivals,pace,scenario,openingPace,tacticalRules,expandedArms,expandedWorks,campaignTurnLimit,rosterVersion,otherTraveller,legendaryRoutes}=settings;
 return {id:scenario,size,rivals,pace,culture,...(openingPace===undefined?{}:{openingPace}),...(tacticalRules===undefined?{}:{tacticalRules}),...(expandedArms===undefined?{}:{expandedArms}),...(expandedWorks===undefined?{}:{expandedWorks}),...(campaignTurnLimit===undefined?{}:{turnLimit:campaignTurnLimit}),...(rosterVersion===undefined?{}:{rosterVersion}),...(otherTraveller===undefined?{}:{otherTraveller}),...(legendaryRoutes===undefined?{}:{legendaryRoutes})}
}
function initialWorld(seed,settings,campaign,culture){
 const {size,rivals,pace,scenario,openingPace,tacticalRules,expandedArms,expandedWorks,campaignTurnLimit,legacyArgs}=settings;
 // Keep the original API's no-option Compact baseline reproducible. In the
 // lab all world options are explicit, so full journeys use the actual saved
 // campaign map, including the canonical persisted opening gate layout.
 if(legacyArgs){
  const state=campaign?G.newLanding(seed):G.newWorld(seed);
  return {state,map:G.makeMap(seed,campaign?state.arrival.region:null)}
 }
 if(campaign){
  const state=G.newLanding(seed,campaignOptions(settings,culture));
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
export async function simulateBatch(source,{games=8,turns=35,seed=824199,mode='simd',policy='mixed',driver='economy',adaptive=false,scienceRoute=false,includeState=false,flat=true,campaign=false,culture=false,encounters=false,size,rivals,pace,scenario,openingPace,tacticalRules,expandedArms,expandedWorks,campaignTurnLimit,rosterVersion,otherTraveller,legendaryRoutes,seedOffset=0,longCampaign=false,onProgress=()=>{},onTurnProgress=()=>{},signal}={}){
 if(longCampaign&&!campaign)throw Error('Long turn limit requires a full campaign');
 const long=longCampaign===true&&campaign;
 games=Math.max(1,Math.min(128,Math.trunc(games)));turns=Math.max(1,Math.min(long?800:campaign?120:100,Math.trunc(turns)));
 const checkCancelled=()=>{if(signal?.aborted){const e=new Error('Simulation stopped');e.name='AbortError';throw e}};
 checkCancelled()
 if(!Number.isInteger(seedOffset)||seedOffset<0||seedOffset+games>128)throw Error('Invalid seed slice');
 if(!Number.isFinite(seed)||!Number.isFinite(games)||!Number.isFinite(turns))throw Error('Seed, games and turns must be finite')
 if(!campaign&&campaignTurnLimit!==undefined)throw Error('Campaign turn limit requires a full campaign');
 if(!campaign&&tacticalRules!==undefined)throw Error('Explicit tactical rules require a full campaign')
 if(!campaign&&(expandedArms!==undefined||expandedWorks!==undefined||rosterVersion!==undefined||otherTraveller!==undefined||legendaryRoutes!==undefined))throw Error('Discovery catalogue versions require a full campaign')
 if(!['economy','watch'].includes(driver))throw Error('Unknown simulation driver');
 if(driver==='watch'&&!campaign)throw Error('Watch driver requires the campaign landing');
 if(adaptive&&driver!=='watch')throw Error('Adaptive spending requires the Watch driver');
 if(scienceRoute&&(!adaptive||driver!=='watch'))throw Error('Science route requires adaptive Watch');
 const worldSettings=simulationWorldSettings({size,rivals,pace,scenario,openingPace,tacticalRules,expandedArms,expandedWorks,campaignTurnLimit,rosterVersion,otherTraveller,legendaryRoutes});
 const accelerated=driver==='economy'&&['simd','gpu','js'].includes(mode),start=now();
 if(accelerated&&!source.split('\n').some(line=>line.trim()===defaultRule))throw Error('Accelerator requires the original settlement ranking rule; select Sprout for edited rules.')
 const engine=await createEngine(source,{cache:mode!=='uncached',aot:mode!=='uncached',flat});
 const initMs=now()-start,perSeed=policy==='paired'?POLICIES.length:1,seedCount=games;games*=perSeed;
 let setupMs=0,kernelMs=0,validationMs=0,simulationMs=0,rankings=0,totalTurns=0;
 const results=[],backends=new Set(),devices=new Set(),fallbacks=new Set();
 // Bound memory to one world's geometry, candidates and rank vector, even in
 // a 128-seed Huge batch. Paired policies reuse precisely the same map.
 for(let mi=0;mi<seedCount;mi++){
  checkCancelled();let t=now(),initial,map,rank=null;
  const worldSeed=seed+(seedOffset+mi)*991;
  if(driver==='watch'){
   // Exact spectator policy: its own canonical settled start, actual
   // watchStep, and no precomputed ranking injected into its decisions.
   const w=watchStart(engine,worldSeed,{scenario:campaignOptions(worldSettings,culture),story:false});
   initial=w.state;map=w.map;setupMs+=now()-t;backends.add('Sprout Watch (no rank accelerator)')
  }else{
   const w=initialWorld(worldSeed,worldSettings,campaign,culture);initial=w.state;map=w.map;
   const sites=settlementRows(engine,initial,map);setupMs+=now()-t;rankings+=sites.rows.length;
   const kernel=await ranking(engine,sites.rows,mode);kernelMs+=kernel.ms;backends.add(kernel.backend);if(kernel.device)devices.add(kernel.device);for(const f of kernel.fallback)fallbacks.add(f);
   t=now();rank=new Float64Array(sites.n);
   for(let i=0;i<sites.rows.length;i++){
    const expected=engine.run('settlement-value',sites.rows[i]);if(kernel.values[i]!==expected)throw Error('Settlement result diverged at seed '+worldSeed+', tile '+sites.tiles[i]);
    rank[sites.tiles[i]]=expected
   }
   validationMs+=now()-t;
  }
  for(let pi=0;pi<perSeed;pi++){
   const i=mi*perSeed+pi,chosen=policy==='mixed'||policy==='paired'?POLICIES[(seedOffset*perSeed+i)%POLICIES.length]:policy;
   let s=G.directDiplomacyState(initial);t=now();
   if(driver==='economy'&&culture)s=G.freeze({...s,culture:{...(s.culture??initialCulture(true)),focus:chosen}});
   if(driver==='economy'&&campaign){const settled=G.transition(engine,s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id});if(settled.error)throw Error('Landing failed for seed '+s.seed+': '+settled.error);s=settled.state}
   let played=0,stalled=false;
   for(;played<turns&&!s.victory;played++){
    checkCancelled();
    const next=driver==='watch'?watchStep(engine,s,map,chosen,{encounters,adaptive,scienceRoute}).state:policyTurn(engine,s,map,rank,chosen,{encounters});
    if(next===s){stalled=true;break}s=next;totalTurns++;
    // One actual turn is the longest cooperative cancellation interval.
    // Report only scalar progress: never clone a world or partial save.
    if(long){
     onTurnProgress({done:i,games,turns:totalTurns,active:{seed:s.seed,policy:chosen,played:played+1,limit:turns}});
     checkCancelled();await new Promise(resolve=>setTimeout(resolve,0));checkCancelled()
    }
   }
   simulationMs+=now()-t;
   results.push({seed:s.seed,policy:chosen,turn:s.turn,score:s.score,cities:s.cities.length,population:s.cities.reduce((n,c)=>n+c.pop,0),techs:s.techs.length,...(culture?{civics:s.culture.completed.length}:{}),megaprojects:s.cities.flatMap(c=>c.buildings).filter(p=>G.PROJECTS[p]?.type==='megaproject').length,victory:s.victory||'In progress',completed:!!s.victory,stopReason:s.victory?'campaign-ended':stalled?'stalled':'turn-limit',played,ending:G.endingFacts(s),campaignLimit:s.campaign?.turnLimit??100,hash:engine.hash(s),...(includeState?{state:s}:{})});
   onProgress({done:i+1,games,turns:totalTurns,results:results.slice()});
   if(typeof setTimeout==='function'&&i%4===3)await new Promise(resolve=>setTimeout(resolve,0))
  }
 }
 return {games,seedCount,campaign,driver,...(adaptive?{adaptive:true}:{}),...(scienceRoute?{scienceRoute:true}:{}),size:worldSettings.size,rivals:worldSettings.rivals,pace:worldSettings.pace,scenario:worldSettings.scenario,...(rosterVersion===undefined?{}:{rosterVersion}),...(openingPace===undefined?{}:{openingPace}),...(tacticalRules===undefined?{}:{tacticalRules}),...(expandedArms===undefined?{}:{expandedArms}),...(expandedWorks===undefined?{}:{expandedWorks}),...(campaignTurnLimit===undefined?{}:{campaignTurnLimit}),tilesPerMap:G.worldSize(worldSettings.size).w*G.worldSize(worldSettings.size).h,directDiplomacy:true,...(encounters?{encounters:true}:{}),...(culture?{culture:true}:{}),paired:policy==='paired',requestedTurns:turns,...(long?{longCampaign:true}:{}),totalTurns,initMs,setupMs,kernelMs,validationMs,simulationMs,totalMs:now()-start,turnsPerSecond:totalTurns*1000/Math.max(simulationMs,.001),rankings,backend:[...backends].join(' / '),device:[...devices].join(' / '),fallback:[...fallbacks],stats:engine.stats,results}
}
