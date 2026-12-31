import {parallelChoice,parallelHistory} from './parallel-histories.js?v=99-harvest';
import {normalizeCityStateDensity,normalizeCityStateStrength} from './city-states.js?v=92-culture';
import {normalizePantheonStrength} from './pantheons.js?v=92-culture';
import {WORLD_SIZES,worldSize} from './world-geometry.js?v=92-culture';
import {PACES} from './pace.js?v=92-culture';
import {EXPEDITION_WORLDS} from './expedition-worlds.js?v=99-harvest';
// Scenario presets are data, not alternative engines. All use the same game rules.
export const START_ERAS=Object.freeze({
 random:{name:'Random age',year:null,step:25},
 foundations:{name:'Foundations',year:-4000,step:25},
 classical:{name:'Classical',year:-500,step:15},
 renaissance:{name:'Renaissance',year:1450,step:8},
 industrial:{name:'Industrial',year:1800,step:3},
 modern:{name:'Modern',year:1900,step:1}
})
export const DIFFICULTIES=Object.freeze({
 easy:{name:'Explorer',gold:50,rivalGold:10,grace:30},
 normal:{name:'Standard',gold:20,rivalGold:10,grace:0},
 hard:{name:'Challenger',gold:15,rivalGold:45,grace:0}
})
export const VICTORIES=Object.freeze({all:'All victory paths',conquest:'Conquest',celestial:'Celestial',federation:'Federation',gateway:'Gateway',heritage:'Heritage',sandbox:'Sandbox — no victory limit'})
export const SCENARIOS=Object.freeze([
 {id:'random',name:'Uncharted history',description:'A random year and region. Discover where the doorway leads.',art:'chrono-home.webp',region:'random',era:'random',difficulty:'normal',rivals:3,victory:'all',turnLimit:120},
 {id:'river',name:'Kingdoms of the Nile',description:'From a settlement on fertile banks, become a civilization of lasting monuments.',art:'home-nile-v26.webp',region:'nile',era:'foundations',difficulty:'normal',rivals:3,victory:'heritage',turnLimit:150},
 {id:'navigation',name:'Across the Aegean',description:'Meet rival kingdoms and prosper through trade and diplomacy.',art:'home-aegean-v26.webp',region:'aegean',era:'classical',difficulty:'normal',rivals:3,victory:'federation',turnLimit:120},
 {id:'maritime',name:'The Sea Roads',description:'Begin on a real coast, connect settlements by land or sea, and build a trading civilization.',art:'home-aegean-v26.webp',region:'aegean',era:'classical',difficulty:'easy',rivals:2,victory:'sandbox',turnLimit:150},
 {id:'industry',name:'The Age of Invention',description:'Begin with earlier discoveries and forge an industrial civilization.',art:'atlas-forge-v41.webp',region:'baltic',era:'industrial',difficulty:'hard',rivals:3,victory:'heritage',turnLimit:100},
 {id:'frontier',name:'The Fractured Frontier',description:'Found a city with an infantry unit and archer. A nearby rival is already hostile; hold the frontier and lead your people to victory.',art:'atlas-rally-v65.webp',region:'aegean',era:'classical',difficulty:'normal',rivals:2,victory:'conquest',turnLimit:120},
 {id:'gateway',name:'The Twelve Doorways',description:'Twelve reachable gateways; the first two are nearby. Explore six worlds and build two cities to win, or continue toward all twelve.',art:'home-atlantis-v26.webp',region:'random',era:'foundations',difficulty:'easy',rivals:2,victory:'gateway',turnLimit:150},
 {id:'sandbox',name:'History Without End',description:'An open-ended timeline with no victory deadline. Build, explore or fight as you wish.',art:'home-underworld-v47.webp',region:'random',era:'random',difficulty:'easy',rivals:1,victory:'sandbox',turnLimit:150}
])
// A new journey notes how many of the worlds in expedition-worlds.js it knows. One that began
// before they were added has no such number, and keeps the worlds it knew.
function moreWorlds({moreWorlds:known,expandedWorlds,wellsWorlds,culture}){
 const n=Number.isInteger(known)?known:expandedWorlds===undefined&&wellsWorlds===undefined&&culture===true?EXPEDITION_WORLDS.length:0;return n>0?{moreWorlds:n}:{}
}
export function scenarioSettings(input={},regions=[]){
 const preset=SCENARIOS.find(s=>s.id===input.id)||SCENARIOS[0];
 const x={...preset,...input},size=Object.hasOwn(WORLD_SIZES,x.size)?x.size:'compact',room=worldSize(size),asked=Number(x.rivals);
 // A bigger world that names no rivals is filled to its own usual number.
 const rivals=size!=='compact'&&input.rivals===undefined?room.rivals:Number.isInteger(asked)&&asked>=1&&asked<=room.maxRivals?asked:size==='compact'?preset.rivals:room.rivals;
 return {id:preset.id,pace:Object.hasOwn(PACES,x.pace)?x.pace:'standard',region:parallelHistory(x.parallel)?.region||(regions.includes(x.region)?x.region:'random'),
  era:parallelHistory(x.parallel)?.era||(Object.hasOwn(START_ERAS,x.era)?x.era:preset.era),
  difficulty:Object.hasOwn(DIFFICULTIES,x.difficulty)?x.difficulty:preset.difficulty,
  // Current journeys opt into expanded real content; legacy fixtures preserve the original roster and gate order.
  rivals,...(Number(input.expandedArms)===1?{expandedArms:1}:{}),...(Number(input.expandedWorks)===1?{expandedWorks:1}:{}),...(Number(input.openingAdventure)===1?{openingAdventure:1}:{}),...(Number(input.openingPace)===1?{openingPace:1}:{}),...(parallelChoice(x.parallel)?{parallel:parallelChoice(x.parallel)}:{}),...(size==='compact'?{}:{size}),...(input.expandedRoster===true||input.expandedRoster===undefined&&input.culture===true||input.rosterVersion===2?{expandedRoster:true}:{}),...(input.rosterVersion===2?{rosterVersion:2}:{}),...(input.expandedWorlds===true||input.expandedWorlds===undefined&&input.culture===true?{expandedWorlds:true}:{}),...(input.wellsWorlds===true||input.wellsWorlds===undefined&&input.culture===true&&input.expandedWorlds!==false?{wellsWorlds:true}:{}),...moreWorlds(input),...(input.pantheonStrength!==undefined?{pantheonStrength:normalizePantheonStrength(input.pantheonStrength)}:{}),
  ...(input.cityStateDensity!==undefined?{cityStateDensity:normalizeCityStateDensity(input.cityStateDensity),cityStateStrength:normalizeCityStateStrength(input.cityStateStrength)}:{}),
  victory:Object.hasOwn(VICTORIES,x.victory)?x.victory:preset.victory,
  turnLimit:[80,100,120,150,200].includes(Number(x.turnLimit))?Number(x.turnLimit):preset.turnLimit}
}
