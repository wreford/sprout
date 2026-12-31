// New location-first menus use deterministic offers. Old duration/route APIs
// remain available for replaying saved worlds and older callers unchanged.
import {closingGateRoute,extendedClosingGateRoute} from './closing-gate.js';
import {SINGLE_CITY_RULE,singleCityRoute} from './single-city.js';
import {BROKEN_UNION} from './broken-union.js';
import {chapterSettings} from './atlas-saga.js?v=97-mastery';
import {chronoDuration,chooseChronoJump,firstChronoRoute,CHRONO_JUMPS} from './chrono-jumps.js?v=99-harvest';
import {parallelForChapter,parallelHistory} from './parallel-histories.js?v=99-harvest';
const profiles=['micro','session','marathon','epic'];
function mix(seed,key){
 let n=(seed>>>0)^0x5f892d17;for(const c of key)n=Math.imul(n^c.charCodeAt(0),0x45d9f3b)>>>0;
 n=Math.imul(n^n>>>16,0x45d9f3b)>>>0;return (n^n>>>16)>>>0
}
const seedFor=(seed,key)=>mix(seed,key)%2147483647;
function actualArrival(G,seed,settings,history){
 const config=G.scenarioSettings(settings,G.REGIONS.map(r=>r.key)),base=G.arrivalForSeed(seed),
  region=G.REGIONS.find(r=>r.key===config.region)||G.REGIONS.find(r=>r.key===base.region);
 return {region:region.key,name:region.name,year:history?.year??G.START_ERAS[config.era].year??base.year};
}
function profileFor(seed,history,region,route){
 const slot=mix(seed,history.id+':'+region+':'+route)%4;
 if(route==='shelter')return history.focus==='growth'||slot<2?'micro':'session';
 if(route==='steady')return slot===0?'session':'marathon';
 if(route==='peril')return slot===0?'marathon':'epic';
 return profiles[slot];
}
const deepenMicro=j=>{if(j.duration.id!=='micro')return j;const goals={...j.goals,...(j.goals.cities?{cities:Math.max(2,j.goals.cities)}:{}),...(j.goals.worlds?{worlds:Math.max(2,j.goals.worlds)}:{})},fresh=Math.max(5,j.fresh);return {...j,goals,fresh,...(j.summary?{summary:j.summary.replace(/\d+ or more fresh discoveries/,fresh+' or more fresh discoveries')}:{}),route:{...j.route,goals,freshFloor:fresh}}};
const withMicroChallenge=(j,modern)=>{if(j.duration.id!=='micro')return j;if(j.history.era)return modern?deepenMicro(j):j;const route=(modern?extendedClosingGateRoute:closingGateRoute)(j.route);return {...j,route,goals:route.goals,settings:{...j.settings,frontierEncounters:1,frontierPressure:1,frontierTactics:1}}};
const quote=j=>JSON.stringify([j.id,j.seed,j.history.id,j.duration.id,j.arrival.region,j.arrival.year,j.settings.size,j.settings.rivals,j.settings.difficulty,j.settings.pace,j.settings.turnLimit,j.goals,...(j.route?.trial?[j.route.trial]:[]),...(j.route?.specialRule?[j.route.specialRule]:[]),...(j.history.id===BROKEN_UNION?[j.settings.cityStateDensity,j.settings.cityStateStrength]:[])]);
export function destinationJumpOptions(G,rootSeed,chapterId,baseSeed,profile=4){
 // A new explicitly chosen destination can have distinct historical divergence
 // even in an old archive. Already stored chapters and the old API never change.
 const routeProfile=[3,4,5].includes(profile)?profile:4;
 const special=profile===5?{roads:'one-city-v1',home:'cityless-v1'}[chapterId]:null;
 return CHRONO_JUMPS.map(mode=>{
  const rough=chooseChronoJump(rootSeed,chapterId,mode.id,baseSeed,'marathon',routeProfile),
   arrival=actualArrival(G,rough.seed,chapterSettings(chapterId,rough.settings),rough.history),
   duration=special==='cityless-v1'?'micro':special==='one-city-v1'?'session':profileFor(rough.seed,rough.history,arrival.region,mode.id),
   chosen=chooseChronoJump(rootSeed,chapterId,mode.id,baseSeed,duration,routeProfile),
   base={...chosen,arrival,route:{...chosen.route,destinationVersion:1}},
   specialRoute=special===SINGLE_CITY_RULE?{...singleCityRoute(base.route,base.settings.rivals),specialRule:special}:special==='cityless-v1'?{...base.route,specialRule:special,goals:{caches:2,refuge:1}}:null,
   dest=specialRoute?{...base,route:specialRoute,goals:specialRoute.goals,settings:{...base.settings,...(special===SINGLE_CITY_RULE?{singleCity:1}:{citylessContract:1})},tone:special===SINGLE_CITY_RULE?'One-City Republic':'Cityless expedition'}:base;
  const result=profile===5&&!special?deepenMicro(dest):dest;return {...result,quote:quote(result)}
 });
}
export function firstDestinationOptions(G,rootSeed,profile=4){
 const offered=new Map(),places=new Set();
 // Sample distinct named places deterministically. Each candidate's own seed,
 // geographic region and history determine its profile; no runtime rerolls.
 for(let i=0;i<96&&offered.size<profiles.length;i++){
  const seed=seedFor(rootSeed,'landing-'+i),history=parallelHistory(parallelForChapter(seed,'stranded',4)),
   region=history.region??G.arrivalForSeed(seed).region,location=profileFor(seed,history,region,'landing');
  if(offered.has(location))continue;
  const duration=chronoDuration(location),size=duration.size??'grand',rivals=duration.rivals??8,settings={id:'random',region,parallel:history.id,size,rivals,difficulty:'normal',pace:'marathon',turnLimit:duration.turnLimit};
  const arrival=actualArrival(G,seed,settings,history),place=history.name+'|'+arrival.region;
  if(places.has(place))continue;places.add(place);
  const route={...firstChronoRoute(size,rivals,location),destinationVersion:1},dest=withMicroChallenge({id:String(seed),seed,rootSeed,history,arrival,duration,settings,route,goals:route.goals,fresh:duration.fresh[1]},profile===5);
  offered.set(location,{...dest,quote:quote(dest)})
 }
 // New first arrivals append a dedicated optional location card for this
 // authored world. Older random/history pools and saved route IDs stay intact.
 const seed=seedFor(rootSeed,'landing-broken-union'),history=parallelHistory(BROKEN_UNION),duration=chronoDuration('session'),size=duration.size,rivals=duration.rivals,
 settings={id:'random',region:history.region,parallel:history.id,size,rivals,difficulty:'normal',pace:'marathon',turnLimit:duration.turnLimit,cityStateDensity:'normal',cityStateStrength:1},
 arrival=actualArrival(G,seed,settings,history),route={...firstChronoRoute(size,rivals,duration.id),destinationVersion:1},
 dest={id:'broken-union-'+seed,seed,rootSeed,history,arrival,duration,settings,route,goals:route.goals,fresh:duration.fresh[1]};
 offered.set(BROKEN_UNION,{...dest,quote:quote(dest)});
 return [...offered.values()].sort((a,b)=>Number(b.history.id===BROKEN_UNION)-Number(a.history.id===BROKEN_UNION)||a.arrival.name.localeCompare(b.arrival.name)||a.history.name.localeCompare(b.history.name)||a.seed-b.seed);
}
export const existingLocationDuration=(G,s)=>({compact:'micro',large:'session',grand:'marathon',huge:'epic'})[G.sizeOf(s).id]||'marathon';
