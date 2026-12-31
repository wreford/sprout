import {firstHourCombatChart,updateFirstHour} from './first-hour.js';
import {singleCityEnabled,singleCityRecruitType,singleCityFindChoice,initializeSingleCity,updateSingleCity,singleCityStatus} from './single-city.js';
export {singleCityEnabled,singleCityFindChoice,singleCityStatus};
import {closingGateEnabled,closingGateFailed,closingGateStatus,updateClosingGate} from './closing-gate.js';
export {closingGateStatus};
import {prepareCityless,citylessOrderError,citylessStep,citylessCheck,citylessContract} from './cityless-expedition.js';
import {vaultOffer,beginVaultGuardian,updateVaultGuardian} from './vault-guardian.js';
export {vaultGuardianText,vaultGuardianNews} from './vault-guardian.js';
import {caravanRescueOffer,startCaravanRescue,recordCaravanStrike,updateCaravanRescue} from './caravan-rescue.js';
export {caravanRescueOffer};
import {regionalClimate} from './regional-climate.js';
import {ruinExpeditionReceipt} from './ruin-encounters.js';
import {gearTreeMode} from './gear-tree.js';
import {advanceRiverCharter,chooseRiverCharter,riverCharterView as charterView} from './river-charter.js';
import {spacedGateLayout} from './gate-layout.js';
import {urbanSitesEnabled,sitePolicy,prepareUrbanSitePlan,urbanSiteOffer} from './urban-sites.js';
import {riverMap,riverChannel,riverBank} from './rivers.js';
export {riverChannel,riverBank};
import {frontierType,frontierLiving,frontierVisible,frontierTarget,seedFrontier,clearFrontier} from './frontier-encounters.js';
export {frontierType,frontierLiving,frontierVisible} from './frontier-encounters.js';
import {pressureRisk,applyFrontierPressure,frontierReach} from './frontier-pressure.js';
export {frontierThreatDescription} from './frontier-pressure.js';
import {CITY_PROGRAMS,programOf,programAvailable,programOutput} from './city-programs.js';
import {ordinaryBuilding as ordinaryBuildingProject} from './ordinary-building.js';
import {BROKEN_UNION,claimFreedomNetwork} from './broken-union.js';
import {chooseRebuild,applyRebuildChoice,claimRebuild,REBUILD_ROUTES} from './rebuilding.js';
import {otherTravellerOffer} from './other-traveller.js';
import {legendaryOffer} from './legendary-routes.js';
import {worldLawYield} from './world-laws.js';
import {claimCityEcho} from './city-echo.js';
import {GEAR,CHRONO_SOCKETS,gearStats,packItems,packLoot,travellingForge,packTake,packDiscard,packSpend,packEarnGem,packSocket,packMove,packRotate,packAuto,gearOffer,fieldLoot,expeditionLootPreview,sellNewDuplicate,setAutoSellDuplicates,packReplace,buildSanctuary,craftGear,restoreGear,equipmentMode,enableEquipment,initEquipment,equipGear,keepGear,equipmentBonuses} from './atlas-pack.js?v=106-pack';
import {COURT_EXCHANGES,courtPartner,courtVisited,courtReward,courtReceipts} from './court-exchanges.js?v=109-courts';
export {COURT_EXCHANGES,courtVisited,courtReceipts} from './court-exchanges.js?v=109-courts';
import {romanYield,romanActive,chooseRomanPolicy,applyRomanPolicy,ROMAN_CHOICES} from './roman-crisis.js?v=104-rome';
import {validMandate,recordPurchase} from './automation-budget.js';
import {harvestFood,harvestActive,chooseHarvest,applyHarvestChoice,HARVEST_CHOICES} from './harvest-crisis.js?v=99-harvest';
import {prepareParallelLanding,grantParallelCapital} from './parallel-histories.js?v=99-harvest';
import {initialCulture,applyCivicBonuses,advanceCulture,civicAction,culturePerTurn} from './civics.js?v=96-journeys';
import {planCityStates,cityStateOffer,cityStateYield,cityStateSettlementClear,knownCityStates,cityStates} from './city-states.js?v=92-culture';
export {CITY_STATE_TYPES,CITY_STATE_DENSITIES,cityStateStrength,cityStates,knownCityStates,cityStateOffer,cityStateYield,cityStateSettlementClear,cityStateOrder,hasCityStatePact} from './city-states.js?v=92-culture';
import {PANTHEONS,pantheonBonus,normalizePantheonStrength,pantheonRuleText,yieldText} from './pantheons.js?v=92-culture';
export {PANTHEONS,pantheonRuleText,yieldText};
import {relation,rivalsAtWar,rivalTies,moveRelations} from './relations.js?v=92-culture';
export {relation,rivalsAtWar,rivalTies} from './relations.js?v=92-culture';
import {PACES,paceKey,gamePace,pacedCost,expeditionCooldown,gateCooldown} from './pace.js?v=92-culture';
export {PACES,paceKey,gamePace,expeditionCooldown,gateCooldown};
import {COMPACT,geometryOf,sizeOf,WORLD_SIZES,worldSize} from './world-geometry.js?v=92-culture';
import {planWorld,buildWorld} from './world-maps.js?v=99-harvest';
import {factionVisual} from './faction-visuals.js?v=92-culture';
import {cityHeritage} from './map-options.js?v=96-journeys';
import {regionalCityName,renameCityName,playerFactionName} from './city-names.js';
export {regionalCityName,renameCityName,playerFactionName};
import {ARMS,ARM_PROJECTS,ARM_TECHS,EXPANDED_ARM_TECHS,EXPANDED_ARM_KEYS,tacticalReference,UPGRADES} from './military.js?v=92-culture';
export {ARMS};
import {SCENARIOS,START_ERAS,DIFFICULTIES,VICTORIES,scenarioSettings} from './scenarios.js?v=99-harvest';
export {SCENARIOS,START_ERAS,DIFFICULTIES,VICTORIES,scenarioSettings};
import {recordChapter} from './atlas-scenes.js?v=92-culture';
import {recordStarTrophy} from './sanctuary.js?v=114-sanctuary';
import {DIMENSIONS,MORE_WORLDS,gatewayWorldCount,dimensionFor,nextGatewayWorld,dimensionImage,expeditionLegacy,LEGACY_LABELS,expeditionOptions as enabledExpeditions,RELIC_FAMILIES,relicFamily,relicCollections,COMPANIONS} from './dimensions.js?v=96-journeys';
import {errandText,errandOffer,advanceErrands} from './expedition-errands.js?v=99-harvest';
import {classicErrandPick} from './classic-errands.js';
import {publishMuseum} from './porcelain-museum.js';
export {errandText};
export {DIMENSIONS,MORE_WORLDS,gatewayWorldCount,dimensionFor,dimensionImage,expeditionLegacy,LEGACY_LABELS,RELIC_FAMILIES,relicCollections,COMPANIONS};
import {FIELD_PHYSICIAN,fieldCareEnabled,physicianOffer,physicianDemand,applyFieldCare} from './field-physician.js';
import {LEADERS,leader,signature,unitVariant,leaderYields,historicalRoster,LEGACY_LEADERS,ADDED_LEADERS,rulerInRoster,scholarReceiptCount,projectTitle as historicProjectTitle} from './leaders.js?v=96-journeys';
export {LEADERS,leader,unitVariant};
import {RESEARCH_INSIGHTS,INSIGHT_EVIDENCE,hasInsights,earnedInsight,researchQuote,markInsight} from './knowledge.js?v=92-culture';
export {RESEARCH_INSIGHTS,INSIGHT_EVIDENCE,hasInsights,earnedInsight,researchQuote};
import {OPENING_FINDS,allFinds,pendingFinds,addFind,discoverFind,openingMilestones,findRewardText,foundingChoice,findOrder,ruinAdventure,beginRuinSearch,beginRuinEncounter,rememberFrontierAftermath,findChoiceUseful} from './opening.js?v=92-culture';
export {OPENING_FINDS,allFinds,pendingFinds,findRewardText,findOrder,ruinAdventure,findChoiceUseful};
export {RUIN_ENCOUNTERS,RUIN_ENCOUNTER_ART,ruinEncounterReceipt} from './ruin-encounters.js';
import {VOWS,VOW_SIZES,vowText,vowGiftText,vowsOf,activeVow,vowGift,vowTerms,vowOffers,swearVow,advanceVows,vowRenown,vowWord,vowRanks,vowGiftYield,vowGiftKey} from './vows.js?v=92-culture';
export {VOWS,VOW_SIZES,vowText,vowGiftText,vowsOf,activeVow,vowGift,vowTerms,vowRenown,vowWord};
import {GATE_STAGES,staged,stagesDone,restoredGates,gatewayPlan,restoreCost,stageGoals,advanceStage} from './gateway-stages.js?v=92-culture';
export {GATE_STAGES,staged,stagesDone,restoredGates,restoreCost};
import {victoryRule,settleClaims,claimedVictory,claimWins,claimant,pathName,PATHS} from './victory-claims.js?v=92-culture';
export {victoryRule,claimWins,claimant,pathName};
import {ERA_TECHS,ERA_WORKS,EXPANDED_WORK_TECHS,EXPANDED_WORKS,ALL_ERA_WORKS,eraWorksYield,hasEraWorks,eraWorkBlock,eraWorkPays,eraSparks,eraWorksKey} from './era-works.js?v=99-harvest';
export {ERA_TECHS,ERA_WORKS,EXPANDED_WORK_TECHS,EXPANDED_WORKS,ALL_ERA_WORKS,eraWorkBlock};
// The same question with a city's own land and links filled in.
export const workPays=(s,map,c,key,{own,network})=>eraWorkPays(s,map,c,key,{near:geometryOf(s).adjacent(c.tile),own,links:network.counts[c.id]||0,military:isMilitary});
import {planAutomation,DEFAULT_AUTO} from './automation.js?v=99-harvest';
// Chronicle world state. Pure deterministic transitions; no UI or random clock dependencies.
// Everything below asks the campaign for its geometry. These exports describe
// Compact only, for older tools and saves; never use them for another world.
export const W=COMPACT.w,H=COMPACT.h,N=COMPACT.n,xy=COMPACT.xy,id=COMPACT.id;
const {distance:compactDistance,adjacent:compactAdjacent,around:compactAround}=COMPACT;
export {compactDistance as distance,compactAdjacent as adjacent,compactAround as around,geometryOf,sizeOf,WORLD_SIZES,worldSize};
export const TERRAIN={grass:['Meadow','#527858'],forest:['Woodland','#285b4c'],hill:['Highlands','#8c8270'],desert:['Dunes','#b49a5b'],water:['Sea','#254e69'],tundra:['Tundra','#a8b7b2'],mountain:['Peak','#747f86']};
export const TECHS=[
{id:'irrigation',era:'foundations',name:'Irrigation',desc:'Farms yield +1 extra food; unlock hill terraces and desert farms',tier:1,icon:'🌾'},
{id:'masonry',era:'foundations',name:'Masonry',desc:'Unlock workshop, monument and timber camp',tier:1,icon:'◈'},
{id:'sailing',era:'foundations',name:'Seafaring',desc:'Scouts cross open water; unlock coastal harbors',tier:1,icon:'⚓'},
{id:'currency',era:'classical',name:'Currency',desc:'Unlock markets, trade deals and trading posts on dry land',tier:2,req:'masonry',icon:'◉'},
{id:'writing',era:'foundations',name:'Writing',desc:'Unlock libraries for faster research',tier:2,req:'irrigation',icon:'▤'},
{id:'architecture',era:'classical',name:'Engineering',desc:'Unlock the Great Observatory',tier:3,req:'writing',icon:'✦'},
{id:'navigation',era:'classical',name:'Navigation',desc:'Trade deals yield more gold; unlock lighthouses',tier:3,req:'sailing',icon:'⟡'},
{id:'astronomy',era:'classical',name:'Astronomy',desc:'Unlock the celestial victory project',tier:4,req:'architecture',icon:'☼'},
{id:'metallurgy',era:'classical',name:'Metallurgy',desc:'Foundries turn worked iron ore into production',tier:2,req:'masonry',icon:'⚒'},
{id:'printing',era:'renaissance',name:'Printing',desc:'Printing houses spread knowledge',tier:3,req:'writing',icon:'▤'},
{id:'sanitation',era:'industrial',name:'Public sanitation',desc:'Unlock waterworks and healthier growing cities',tier:3,req:'architecture',icon:'≈'},
{id:'steam',era:'industrial',name:'Steam power',desc:'Unlock railway and mechanised production',tier:3,req:'currency',icon:'⚙'},
{id:'electricity',era:'industrial',name:'Electricity',desc:'Unlock the national power grid',tier:4,req:'steam',icon:'ϟ'},
{id:'pottery',era:'foundations',name:'Pottery',desc:'Preserve food in clay storehouses',tier:1,icon:'▣'},
{id:'mathematics',era:'classical',name:'Mathematics',desc:'Academies deepen existing scholarly institutions',tier:2,req:'writing',icon:'△'},
{id:'medicine',era:'renaissance',name:'Medicine',desc:'Physicians support larger settlements',tier:3,req:'mathematics',icon:'✚'},
{id:'banking',era:'renaissance',name:'Banking',desc:'Establish a national mint and monetize trade',tier:3,req:'currency',icon:'◉'},
{id:'steel',era:'industrial',name:'Steelmaking',desc:'Integrate ore, foundries and steelworks',tier:4,req:'metallurgy',icon:'⚒'},
{id:'radio',era:'modern',name:'Radio',desc:'Link distant cities in a national broadcasting network',tier:5,req:'electricity',icon:'◉'},
...ARM_TECHS,
...ERA_TECHS
];
const ARMED_TECHS=Object.freeze([...TECHS,...EXPANDED_ARM_TECHS]);
const WORK_TECHS=Object.freeze([...TECHS,...EXPANDED_WORK_TECHS]);
const LEGACY_ALL_TECHS=Object.freeze([...ARMED_TECHS,...EXPANDED_WORK_TECHS]);
// Historically inspired Roman paved roads (Met Roman Art educational
// resource, Trade and Transport). A real route range, never a flat yield.
export const PAVED_ROADS=Object.freeze({id:'paved-roads',era:'classical',name:'Paved roads',desc:'Market roads reach up to 8 hexes instead of 6, on explored friendly land. Railways still reach 9.',tier:4,req:'currency',also:'architecture',icon:'△',pavedRoads:true});
export const FIELD_ENGINEERING=Object.freeze({id:'field-engineering',era:'classical',name:'Field engineering',desc:'Builders can establish frontier forts on empty owned land. Any military occupant gains +8 defensive cover instead of an economic improvement.',tier:2,req:'bronze',icon:'⌂',fieldworks:true});
export const ALL_TECHS=Object.freeze([...LEGACY_ALL_TECHS,PAVED_ROADS,FIELD_ENGINEERING]);
const PAVED_TECH_CATALOG=new Map([TECHS,ARMED_TECHS,WORK_TECHS,LEGACY_ALL_TECHS].map(tree=>[tree,Object.freeze([...tree,PAVED_ROADS])]));
const FIELD_TECH_CATALOG=new Map([TECHS,ARMED_TECHS,WORK_TECHS,LEGACY_ALL_TECHS,...PAVED_TECH_CATALOG.values()].map(tree=>[tree,Object.freeze([...tree,FIELD_ENGINEERING])]));
export const techCatalog=s=>{const tree=s?.expandedWorks===1?(s?.expandedArms===1?LEGACY_ALL_TECHS:WORK_TECHS):s?.expandedArms===1?ARMED_TECHS:TECHS,roads=s?.pavedRoads===1?PAVED_TECH_CATALOG.get(tree):tree;return s?.fieldworks===1?FIELD_TECH_CATALOG.get(roads):roads};
export const techById=id=>ALL_TECHS.find(t=>t.id===id);
export const ERAS=Object.freeze([
 {id:'foundations',name:'Foundations'},
 {id:'classical',name:'Classical'},
 {id:'renaissance',name:'Renaissance'},
 {id:'industrial',name:'Industrial'},
 {id:'modern',name:'Modern'}
]);
export function technologyEras(s){
 const known=new Set(s.techs);
 return ERAS.map(e=>{const techs=techCatalog(s).filter(t=>t.era===e.id);return {...e,total:techs.length,known:techs.filter(t=>known.has(t.id)).length}})
}
export {CITY_PROGRAMS,programOf,programAvailable,programOutput};
export const PROJECTS={
 ...ARM_PROJECTS,
 traveler:{name:'Atlas Jackson',cost:0,type:'hero',icon:'✧',desc:'Time traveler · limited battery and modest combat ability'},
 warrior:{name:'Infantry',cost:16,type:'unit',icon:'⚔',desc:'Close-range frontline troops · strong defense'},
 archer:{name:'Archer',cost:21,type:'unit',icon:'➶',req:'masonry',desc:'Ranged attack at two hexes · weak in melee'},
 cavalry:{name:'Cavalry',cost:28,type:'unit',icon:'♞',req:'currency',desc:'Fast flanking unit · three movement'},
 scout:{name:'Scout',cost:12,type:'unit',icon:'⛺',desc:'Explore and discover ancient sites'},
 settler:{name:'Settler',cost:23,type:'unit',icon:'⚑',desc:'Found a new city'},
 builder:{name:'Builder',cost:15,type:'unit',icon:'⚒',desc:'Improve land and resources'},
 'field-physician':FIELD_PHYSICIAN,
 granary:{name:'Granary',cost:16,type:'building',icon:'▣',desc:'+2 food; +1 per adjacent farm'},
 workshop:{name:'Workshop',cost:22,type:'building',icon:'⚙',req:'masonry',desc:'+3 production; +1 per adjacent mine or timber camp'},
 harbor:{name:'Harbor',cost:26,type:'building',icon:'⚓',req:'sailing',coastal:true,desc:'+1 food and gold; more food from neighboring fish. Two ports connect by sea.'},
 lighthouse:{name:'Lighthouse',cost:34,type:'building',icon:'✦',req:'navigation',coastal:true,buildingReq:'harbor',desc:'+1 science, additional gold from sea trade; extends shipping range'},
 'mountain-pass':{name:'Mountain Pass',cost:44,type:'building',icon:'⌒',req:'architecture',mountainPass:1,desc:'Open a fixed owned mountain hex to domestic trade routes. Units still cannot cross peaks.'},
 market:{name:'Market',cost:25,type:'building',icon:'◉',req:'currency',desc:'+3 gold; +1 per adjacent trading post; connects nearby cities by road'},
 library:{name:'Library',cost:28,type:'building',icon:'▤',req:'writing',desc:'+3 science; +1 per adjacent mountain'},
 foundry:{name:'Foundry',cost:30,type:'building',icon:'⚒',req:'metallurgy',desc:'+2 production; +2 per worked ore mine'},
 press:{name:'Printing House',cost:35,type:'building',icon:'▤',req:'printing',desc:'+3 science; another +2 with a library'},
 waterworks:{name:'Waterworks',cost:40,type:'building',icon:'≈',req:'sanitation',desc:'+3 food; +2 gold at population 5 or higher'},
 storehouse:{name:'Clay Storehouse',cost:18,type:'building',icon:'▣',req:'pottery',desc:'+1 food; +1 more per worked farm'},
 academy:{name:'Academy',cost:32,type:'building',icon:'△',req:'mathematics',desc:'+2 science; +2 more with a Library'},
 hospice:{name:'Hospice',cost:36,type:'building',icon:'✚',req:'medicine',desc:'+2 food; +2 more at population 4 or higher'},
 steelworks:{name:'Steelworks',cost:52,type:'building',icon:'⚒',req:'steel',desc:'+3 production; +1 per worked ore mine and +2 with a Foundry'},
 mint:{name:'National Mint',cost:76,type:'megaproject',icon:'◉',req:'banking',desc:'+2 gold per city; +1 with a Market; +1 per active treaty'},
 broadcast:{name:'National Broadcast Network',cost:112,type:'megaproject',icon:'◉',req:'radio',desc:'+3 science and +1 gold to every city; +2 science in cities with an Academy'},
 monument:{name:'Monument',cost:24,type:'building',icon:'▲',req:'masonry',desc:'Stronger territorial influence'},
 gardens:{name:'Hanging Gardens',cost:58,type:'megaproject',worldWonder:true,icon:'✿',req:'pottery',desc:'+1 food per city, plus +1 per worked farm (up to 3 more)'},
 pyramid:{name:'Great Pyramid',cost:64,type:'megaproject',worldWonder:true,icon:'▲',req:'masonry',desc:'+1 production per city, another +1 in cities with a Monument'},
 canal:{name:'Grand Canal',cost:55,type:'megaproject',icon:'≈',req:'sailing',desc:'+2 food and +2 gold to all cities'},
 greatlibrary:{name:'Great Library',cost:58,type:'megaproject',icon:'▤',req:'writing',desc:'+2 science to every city'},
 aqueduct:{name:'Aqueduct Network',cost:45,type:'megaproject',icon:'⌒',req:'masonry',desc:'+2 food per city and faster growth'},
 railway:{name:'Transcontinental Railway',cost:75,type:'megaproject',icon:'═',req:'steam',desc:'+2 production per city; easier land travel; longer domestic routes yield additional production'},
 powergrid:{name:'National Power Grid',cost:95,type:'megaproject',icon:'ϟ',req:'electricity',desc:'+4 production to every city'},
 observatory:{name:'Great Observatory',cost:60,type:'megaproject',icon:'✦',req:'architecture',desc:'+1 science per city; another +1 with an Academy; awakened gates yield twice the science'},
 archive:{name:'National Archive',cost:82,type:'megaproject',icon:'▤',req:'printing',desc:'+1 science to every city; +2 more in cities with a Printing House'},
 celestial:{name:'Celestial Atlas',cost:80,type:'megaproject',icon:'☼',req:'astronomy',desc:'Complete to win with 3 cities'},
 ...ALL_ERA_WORKS,
 ...CITY_PROGRAMS
};
export const RIVALS=[{name:'Aster',color:'#d6a66a',symbol:'A',leader:'Empress Lyra',trait:'Merchant · favours trade'}, {name:'Vale',color:'#c99ccd',symbol:'V',leader:'Sage Iona',trait:'Scholar · researches rapidly'}, {name:'Marrow',color:'#ec826b',symbol:'M',leader:'King Rowan',trait:'Expansionist · builds fast'}];
// Twelve rival colours. The first three are the ones every old campaign already uses.
export const rivalLook=j=>({leader:RIVALS[j]?.leader||'Ruler',trait:RIVALS[j]?.trait||'',color:factionVisual(j+1)?.color||'#a7aeb9'});
const CITY_NAMES=['Northstar','Meridian','Solstice','Haven','Alder','Cairn','Raven','Ember','Aurora','Lumen','Harbour','Verge'];
const deepFreeze=v=>{if(v&&typeof v==='object'&&!Object.isFrozen(v)){if(Array.isArray(v)){for(let i=0;i<v.length;i++){const x=v[i];if(x!==null&&typeof x==='object')deepFreeze(x)}}else for(const k in v){const x=v[k];if(x!==null&&typeof x==='object'&&Object.hasOwn(v,k))deepFreeze(x)}Object.freeze(v)}return v};
export const freeze=deepFreeze;
// Game state is JSON data. Avoid materializing and parsing a temporary string
// for each transition; preserve the original JSON semantics at the boundary.
function copyJSON(v){
 if(v===null||typeof v==='string'||typeof v==='boolean')return v;
 if(typeof v==='number')return Number.isFinite(v)?v||0:null;
 if(Array.isArray(v)){if(Object.hasOwn(v,'toJSON')||Object.getPrototypeOf(v)!==Array.prototype)return JSON.parse(JSON.stringify(v));const out=new Array(v.length);for(let i=0;i<v.length;i++){const x=v[i];out[i]=typeof x==='number'?Number.isFinite(x)?x||0:null:x===undefined||typeof x==='function'||typeof x==='symbol'?null:copyJSON(x)}return out}
 if(typeof v!=='object'||Object.getPrototypeOf(v)!==Object.prototype||Object.hasOwn(v,'toJSON'))return JSON.parse(JSON.stringify(v));
 const result={};
 for(const k of Object.keys(v)){const x=v[k];if(x===undefined||typeof x==='function'||typeof x==='symbol')continue;
  const copy=copyJSON(x);if(k==='__proto__')Object.defineProperty(result,k,{value:copy,enumerable:true,writable:true,configurable:true});else result[k]=copy
 }
 return result
}
export const clone=copyJSON;
// A new turn shares what no order ever edits in place: the explored list, the
// world record, and (from one ruler's view) the other rulers' affairs. Sharing
// is safe only for frozen parts, so a stray edit fails loudly instead of leaking.
const shared=v=>v!==null&&typeof v==='object'&&Object.isFrozen(v);
function cloneState(s){
 const out={};
 for(const k of Object.keys(s)){const x=s[k];if(x===undefined)continue;
  if((k==='explored'||k==='world'||k==='gateSites'||k==='log')&&shared(x))out[k]=x;
  else if(k==='rivals'&&Array.isArray(x))out[k]=x.map(cloneRival);
  else out[k]=copyJSON(x)
 }
 return out
}
function cloneRival(r){
 const out={};
 for(const k of Object.keys(r)){const x=r[k];if(x===undefined)continue;out[k]=(k==='explored'||r.unavailable&&!r.war&&(k==='cities'||k==='units'))&&shared(x)?x:copyJSON(x)}
 return out
}
// Facts read many times from one finished snapshot, forgotten along with it.
const seenSets=new WeakMap(),ownerMaps=new WeakMap();
export function knownTiles(s){
 const list=s.explored;if(!Object.isFrozen(list))return new Set(list);
 let set=seenSets.get(list);if(!set)seenSets.set(list,set=new Set(list));return set
}
export function rnd(n){n=Math.imul(n^n>>>16,0x45d9f3b);n=Math.imul(n^n>>>16,0x45d9f3b);return ((n^n>>>16)>>>0)/4294967296}
export const REGIONS=Object.freeze([
 {key:'nile',name:'Nile floodplain',w:[.42,.1,.16,.28,0,.04],coast:.2},
 {key:'indus',name:'Indus valley',w:[.45,.18,.16,.16,.01,.04],coast:.4},
 {key:'andes',name:'Andean highlands',w:[.26,.15,.34,.05,.04,.16],coast:.2},
 {key:'aegean',name:'Aegean coast',w:[.35,.22,.23,.11,.01,.08],coast:.8},
 {key:'mekong',name:'Mekong basin',w:[.39,.4,.12,.03,.01,.05],coast:.6},
 {key:'great-lakes',name:'Great Lakes basin',w:[.33,.43,.14,.01,.06,.03],coast:.75},
 {key:'rift',name:'East African Rift',w:[.53,.14,.21,.04,.01,.07],coast:.35},
 {key:'sahel',name:'Sahel grasslands',w:[.48,.1,.14,.23,.01,.04],coast:.12},
 {key:'yellow-river',name:'Yellow River valley',w:[.45,.22,.2,.07,.02,.04],coast:.25},
 {key:'anatolia',name:'Anatolian uplands',w:[.35,.2,.3,.08,.01,.06],coast:.35},
 {key:'mesopotamia',name:'Mesopotamian plains',w:[.43,.07,.15,.29,.01,.05],coast:.25},
 {key:'baltic',name:'Baltic woodlands',w:[.27,.43,.15,.01,.11,.03],coast:.6},
 {key:'italy',name:'Italian peninsula',w:[.37,.26,.25,.03,.01,.08],coast:.75,authored:true},
 {key:'thames',name:'Thames valley',w:[.46,.32,.14,.01,.04,.03],coast:.66,authored:true},
 {key:'peten',name:'Petén lowlands',w:[.30,.50,.14,.01,.02,.03],coast:.40,authored:true},
 {key:'ohio',name:'Ohio River valley',w:[.42,.39,.15,.01,.01,.02],coast:.16,authored:true},
 {key:'vistula',name:'Vistula basin',w:[.42,.36,.14,.01,.04,.03],coast:.55,authored:true}
]);
export function arrivalForSeed(seed){const randomRegions=REGIONS.filter(r=>!r.authored),region=randomRegions[Math.floor(rnd(seed+17237)*randomRegions.length)];let year=Math.floor(-6200+rnd(seed+729349)*7650);if(year===0)year=-1;return {region:region.key,name:region.name,year}}
export const ARRIVAL_STORIES=Object.freeze({
 nile:{art:0,title:'Gift of the river',text:'Water and fertile banks are the beginning of a new home.',goal:'farm',objective:'Establish a farm within your borders.'},
 indus:{art:0,title:'River of beginnings',text:'The wide valley stretches beyond the edge of the gate.',goal:'farm',objective:'Establish a farm within your borders.'},
 mesopotamia:{art:0,title:'Between the rivers',text:'Clay, water and fertile plains offer a fragile start.',goal:'farm',objective:'Establish a farm within your borders.'},
 andes:{art:1,title:'Above the clouds',text:'Cold ridges frame the valleys. Stone will shape this new settlement.',goal:'mine',objective:'Build a mine within your borders.'},
 aegean:{art:2,title:'Beyond the coast',text:'Across the glittering water, other shores wait.',goal:'coast',objective:'Find open water and establish a city.'},
 peten:{art:5,title:'Cities in the green',text:'Deep forest shelters the foundations of a new city.',goal:'explore',objective:'Reveal at least 55 hexes.'},
 vistula:{art:3,title:'The river of scholars',text:'A fertile valley and wooded roads await new settlements.',goal:'farm',objective:'Establish a farm within your borders.'},
 ohio:{art:3,title:'Chart the Ohio valley',text:'In this fictional 1874, the Confederacy won. Freedom-seekers and abolitionists organize a network of sanctuary towns.',goal:'explore',objective:'Reveal at least 55 hexes.'},
 thames:{art:3,title:'After the fire',text:'A new city rises along the Thames. What will you preserve?',goal:'trade',objective:'Establish a trading post or a trade agreement.'},
 italy:{art:2,title:'The old road',text:'Stone roads still connect the towns of the western empire.',goal:'trade',objective:'Establish a trading post or a trade agreement.'},
 anatolia:{art:2,title:'Roads of stone',text:'Ridges and open plains invite a settlement at an ancient crossroads.',goal:'mine',objective:'Build a mine within your borders.'},
 'great-lakes':{art:3,title:'Waters without end',text:'Freshwater and forests stretch away into an unknown land.',goal:'explore',objective:'Reveal at least 55 hexes.'},
 baltic:{art:3,title:'The northern woods',text:'The gate opens among silent trees and cold waters.',goal:'explore',objective:'Reveal at least 55 hexes.'},
 rift:{art:4,title:'The open horizon',text:'Grasslands and rocky escarpments mark a land made for journeys.',goal:'explore',objective:'Reveal at least 55 hexes.'},
 sahel:{art:4,title:'Caravan country',text:'Open horizons hint at routes between scattered settlements.',goal:'trade',objective:'Establish a trading post or a trade agreement.'},
 mekong:{art:5,title:'The winding river',text:'Water and forest make every journey a discovery.',goal:'farm',objective:'Establish a farm within your borders.'},
 'yellow-river':{art:5,title:'Valley of memory',text:'A fertile valley hides ancient knowledge in the earth.',goal:'writing',objective:'Discover Writing.'}
});
export function arrivalQuest(s,map){
 const story=ARRIVAL_STORIES[s.arrival?.region];if(!story)return null;
 const own=s.cities.length?owners(s):null,owned=kind=>!!own&&Object.entries(s.improvements).some(([k,v])=>v===kind&&own[Number(k)]===0);
 const complete=!!s.cities.length&&(({farm:()=>owned('farm'),mine:()=>owned('mine'),coast:()=>s.explored.some(k=>map[k].terrain==='water'),explore:()=>s.explored.length>=55,trade:()=>owned('trade')||s.rivals.some(r=>r.treaty),writing:()=>s.techs.includes('writing')})[story.goal]?.()||false);
 return {...story,complete,claimed:!!s.arrivalQuestRewarded}
}
export function formatYear(year){return Math.abs(year)+' '+(year<0?'BCE':'CE')}
export function campaignYear(s){
 if(!s.arrival)return null;const step=s.scenario?START_ERAS[s.scenario.era]?.step||25:25;
 const crisis=s.harvestCrisis;if(crisis&&s.arrival.year===1816){if(s.turn<=crisis.ends)return 1816;if(!s.paceClock||s.paceClock.turn<=crisis.ends)return 1817+Math.floor((s.turn-crisis.ends-1)*step/gamePace(s).turnScale)};
 const origin=s.paceClock||{turn:1,year:s.arrival.year};
 const year=origin.year+Math.floor((s.turn-origin.turn)*step/gamePace(s).turnScale);
 return year>=0&&origin.year<0?year+1:year||1
}
function regionalTerrain(a,region){const names=['grass','forest','hill','desert','tundra','mountain'];let total=0;for(let i=0;i<names.length;i++){total+=region.w[i];if(a<total)return names[i]}return 'grass'}
const COMPACT_STARTS=Object.freeze([id(7,9),id(3,3),id(11,5),id(11,15)]);
export function makeMap(seed=824199,regionKey=null){const {distance}=COMPACT;const region=REGIONS.find(v=>v.key===regionKey);const [start,...rivals]=COMPACT_STARTS;return Array.from({length:N},(_,i)=>{let [x,y]=xy(i);const a=rnd(seed+i*41),b=rnd(seed+i*131+300),c=rnd(seed+i*67+421);let coast=(x===0||x===W-1||y===0||y===H-1)||(x<3&&y>6&&y<14&&a>(region?1-region.coast:.35))||(x>11&&y<4&&a>(region?1-region.coast:.4));let terrain=coast?'water':region?regionalTerrain(a,region):a<.35?'grass':a<.57?'forest':a<.75?'hill':a<.86?'desert':a<.94?'tundra':'mountain';if([start,...rivals].some(k=>distance(i,k)<=1)){terrain=b<.7?'grass':'forest'}let resource=terrain==='water'&&b>.74?'fish':terrain==='grass'&&b>.66?'grain':terrain==='hill'&&b>.59?'ore':terrain==='desert'&&b>.80?'gems':'';if(i===start)resource='grain';return freeze({i,terrain,resource,site:!coast&&terrain!=='mountain'&&c>.96&&distance(i,start)>2})})}
// Persist the special scenario's sites, not a changed global map generator.
export function gatewaySiteLayout(seed,map,world=null){
 // A bigger world keeps the twelve doorways within a journey of home.
 const {distance,adjacent}=geometryOf({world}),reach=world?14:Infinity,[start,...rivals]=world?.starts||COMPACT_STARTS,seen=new Set([start]),queue=[start],excluded=new Set([start,...rivals]);
 for(let i=0;i<queue.length;i++)for(const k of adjacent(queue[i]))if(!seen.has(k)&&!['water','mountain'].includes(map[k].terrain)&&distance(k,start)<=reach){seen.add(k);queue.push(k)}
 const candidates=queue.filter(k=>!excluded.has(k)&&distance(k,start)>=2),sites=[];
 const order=(a,b)=>rnd(seed+a*331)-rnd(seed+b*331)||a-b;
 const near=candidates.filter(k=>distance(k,start)<=3).sort((a,b)=>distance(a,start)-distance(b,start)||order(a,b));
 while(sites.length<2&&near.length){const next=near.find(k=>sites.every(q=>distance(k,q)>=2));if(next===undefined)break;sites.push(next);near.splice(near.indexOf(next),1)}
 const far=new Set(candidates.filter(k=>!sites.includes(k))),nearest=new Map([...far].map(k=>[k,Math.min(...[start,...sites].map(q=>distance(k,q)))]));
 while(sites.length<12&&far.size){
  let best=null;for(const k of far)if(best===null||nearest.get(k)>nearest.get(best)||(nearest.get(k)===nearest.get(best)&&(Number(map[k].site)>Number(map[best].site)||(map[k].site===map[best].site&&order(k,best)<0))))best=k;
  sites.push(best);far.delete(best);for(const k of far)nearest.set(k,Math.min(nearest.get(k),distance(k,best)))
 }
 return sites.sort((a,b)=>a-b)
}
// New campaigns persist nearby reachable ruins; existing maps are never regenerated.
export function openingSiteLayout(s,map){
 const {distance,adjacent}=geometryOf(s),start=originTile(s),seen=new Set([start]),queue=[start],dry=k=>!['water','mountain'].includes(map[k].terrain);
 for(let i=0;i<queue.length;i++)for(const k of adjacent(queue[i]))if(!seen.has(k)&&dry(k)&&distance(start,k)<=4){seen.add(k);queue.push(k)}
 const sites=map.filter(t=>t.site).map(t=>t.i),near=queue.filter(k=>distance(start,k)>=2&&distance(start,k)<=3&&s.rivals.every(r=>r.cities.every(c=>distance(k,c.tile)>1)));
 const local=near.filter(k=>sites.includes(k));const candidates=near.filter(k=>!sites.includes(k)).sort((a,b)=>distance(start,a)-distance(start,b)||rnd(s.seed+a*37)-rnd(s.seed+b*37)||a-b);
 while(local.length<2&&candidates.length){const k=candidates.shift();if(local.some(q=>distance(k,q)<2)&&candidates.some(q=>local.every(v=>distance(q,v)>=2)))continue;local.push(k);sites.push(k)}
 return sites.sort((a,b)=>a-b)
}
export function campaignMap(s){
 const base=s.world?buildWorld(s.seed,s.world):makeMap(s.seed,s.arrival?.region),region=REGIONS.find(v=>v.key===s.arrival?.region)||REGIONS[0];
 const ground=s.regionalClimate===1?regionalClimate(base,geometryOf(s),s.seed,region,s.world?.starts||COMPACT_STARTS):base;if(!Array.isArray(s.gateSites))return ground;
 const sites=new Set(s.gateSites),map=ground.map(t=>sites.has(t.i)===t.site?t:freeze({...t,site:sites.has(t.i)}));
 // Place the drainage after the exact original ruins are chosen, so neither
 // ruins nor ore/grain/gems have to move for a river.
 const neutral=(s.cityStates||[]).map(c=>c.tile),starts=[...(Number.isInteger(s.riverCradle)?[s.riverCradle]:[]),...(s.world?.starts||COMPACT_STARTS),...neutral];
 const terrain=s.riverNetworks!==1?map:riverMap(map,geometryOf(s),s.seed,starts,JSON.stringify([s.seed,s.world||null,s.arrival?.region||null,s.gateSites,s.riverCradle??null,neutral,...(s.regionalClimate===1?[1]:[])]));
 if(!Array.isArray(s.ruinSites)||citylessContract(s))return terrain;
 const ruins=new Set(s.ruinSites);return terrain.map(t=>ruins.has(t.i)&&!t.site?freeze({...t,ruin:true}):t)
}
// A gate is a doorway, not also a random treasure dungeon. Ordinary ruins
// get their own dry, reachable, non-gate tiles; the chosen positions persist.
export function ensureDistinctSites(old){
 if(Array.isArray(old.ruinSites)||!Array.isArray(old.gateSites)||citylessContract(old))return old;
 const s=clone(old),map=campaignMap(s),geo=geometryOf(s),home=s.riverCradle??originTile(s),seen=new Set([home]),queue=[home],blocked=new Set([...s.gateSites,...(s.sites||[]),...s.cities.map(c=>c.tile),...s.rivals.flatMap(r=>r.cities.map(c=>c.tile)),...(s.cityStates||[]).map(c=>c.tile),...(s.frontierSites||[]).map(q=>q.tile),...Object.keys(s.improvements||{}).map(Number)]);
 for(let i=0;i<queue.length;i++)for(const k of geo.adjacent(queue[i]))if(!seen.has(k)&&!['water','mountain'].includes(map[k].terrain)){seen.add(k);queue.push(k)}
 const pool=queue.filter(k=>!blocked.has(k)&&geo.distance(home,k)>=2&&!riverChannel(map[k])&&!map[k].resource),count={compact:4,large:7,grand:10,huge:14}[s.world?.size]||4,chosen=[];
 const gap=k=>Math.min(...chosen.map(q=>geo.distance(k,q)),Infinity);
 const order=(a,b)=>rnd(s.seed+a*911)-rnd(s.seed+b*911)||a-b;
 while(chosen.length<count&&pool.length){pool.sort((a,b)=>chosen.length?Math.min(gap(b),5)-Math.min(gap(a),5)||geo.distance(home,a)-geo.distance(home,b)||order(a,b):geo.distance(home,a)-geo.distance(home,b)||order(a,b));chosen.push(pool.shift())}
 s.ruinSites=chosen.sort((a,b)=>a-b);
 // Old, already started investigations remain claimable; only unstarted
 // duplicate gate offers are retired. Completed rewards are never revoked.
 const duplicate=q=>q.key?.startsWith('ruin:')&&s.gateSites.includes(q.tile)&&q.resolved===undefined&&!q.encounter&&!Number.isInteger(q.searchTurn);
 if(s.fieldFinds)s.fieldFinds=s.fieldFinds.filter(q=>!duplicate(q));
 if(s.deferredRuins)s.deferredRuins=s.deferredRuins.filter(q=>!s.gateSites.includes(q.tile));
 return freeze(s)
}
export const MILITARY=Object.freeze({traveler:{attack:20,defense:22,range:1,mp:3},warrior:{attack:34,defense:30,range:1,mp:2},archer:{attack:36,defense:16,range:2,mp:2},cavalry:{attack:39,defense:25,range:1,mp:3},...ARMS})
export const isMilitary=u=>!!MILITARY[u?.type]
// Small optional narrative fragments derive only from the player's accomplishments.
export function loreNotes(s){
 const notes=[{title:'The arrival',text:'The compass points north. The gate points nowhere I know. Twelve marks circle the stone. Some of them still shine.'}];
 if((s.attunedGates||[]).length)notes.push({title:'The first awakening',text:'The ruins were not a tomb. The stone remembered my touch. There must be other gates.'});
 if(s.sites.length)notes.push({title:'Ancient ruins',text:'I recognize a pattern in the stonework. It was meant to be discovered long after I died.'});
 if(s.cities.length>1)notes.push({title:'A second city',text:'The first settlers stopped asking where I came from. Now they ask where we are going.'});
 if(s.techs.includes('writing'))notes.push({title:'Ink and memory',text:'Their scribes record this century on clay. The memory tablet remembers another age.'});
 if(s.cities.some(c=>c.buildings.includes('canal')))notes.push({title:'Water moves',text:'We built something I remember seeing only as a ruin. Perhaps history was never fixed.'});
 if(s.techs.includes('astronomy'))notes.push({title:'The stars',text:'The constellations are almost right. The markings on the gateway begin to match the stars.'});
 if(s.techs.includes('electricity'))notes.push({title:'The first spark',text:'The ancient stone answered the first spark. The gate was never dead.'});
 if((s.expeditions||[]).length)notes.push({title:'The worlds between',text:'These are not merely other centuries. I have crossed into places that should exist only in stories.'});
 if((s.expeditions||[]).length>=3)notes.push({title:'The same circle',text:'Three worlds, three impossible crossings, and the same stone doorway. Someone wanted their knowledge to travel.'});
 if((s.expeditions||[]).length>=6)notes.push({title:'A pattern in the stars',text:'The markings form a constellation rather than a map. Home may be a direction, not a date.'});
 if(s.log.some(l=>l.text.startsWith('Temporal echo:')))notes.push({title:'An echo',text:'A discovery arrived from a life I never lived. I have started to distrust the word impossible.'});
 const word=s.cityStateFavours&&gatekeepersWord(s);
 if(word&&word!=='keep')notes.push({title:'The keepers’ doorway',text:'They opened it because I asked. In all their years, no one had thought to ask.'});
 if(word&&word!=='open')notes.push({title:'What the keepers keep',text:'Not the doorway. A book beside it, with one blank page, and a hand very like mine on all the others.'});
 return notes
}
export const GADGETS=Object.freeze({survey:{name:'Wayfinder stone',cost:1,desc:'Reveal unexplored land within three hexes of your traveler.'},archive:{name:'Memory tablet',cost:2,desc:'Extract 12 science from an ancient memory tablet.'},medkit:{name:'Healing relic',cost:1,desc:'Restore up to 40 HP to a friendly damaged military unit within two hexes.'},echo:{name:'Temporal echo',cost:2,desc:'Recover a discovery from a different timeline if you have its prerequisites.'}})
export const expeditionOptions=(s,map)=>expeditionCooldown(s)?[]:enabledExpeditions(s,map,geometryOf(s).distance);
export function relicResonance(engine,s){return engine.runPolicy('relic-resonance',relicCollections(s).map(f=>f.count))}
export function relicGadgetEffects(engine,s){
 const [survey,archive,heal,gateCharge]=engine.runPolicy('relic-gadget-yield',relicResonance(engine,s).slice(0,3));
 return {survey,archive,heal,gateCharge}
}
// The few facts an errand may ask about, for the world this state lives in.
const errandFacts=s=>{const {distance,adjacent,n}=geometryOf(s);return {distance,adjacent,hexes:n,treaty:activeTreaty}};
export function expeditionChoice(engine,s,world,index,tile=null,legendary=false){
 const pick=world?.choices[index],family=relicFamily(world?.id,index),special=legendary?legendaryOffer(s,world,index):null;if(!pick||!family||(legendary&&!special))return null;
 const families=relicCollections(s),fi=families.findIndex(f=>f.id===family),counts=families.map(f=>f.count),flags=relicResonance(engine,s);
 const [science,gold,hp,production]=engine.runPolicy('relic-expedition-yield',[pick.science,pick.gold,pick.hp,...flags.slice(1)]);
 const next=counts.slice();next[fi]++;const unlocks=!flags[fi]&&!!engine.runPolicy('relic-resonance',next)[fi];
 const hero=s.units?.find(u=>u.type==='traveler'),capital=s.cities[0],charge=(pick.charge||1)+(special?.charge||0);
 const [food,craft,heal,radius]=pick.boon?engine.runPolicy('expedition-boon',[pick.boon,pick.amount,hero?health(hero):100,hp,!!capital]):[0,0,0,0];
 const revealed=radius&&tile!==null?geometryOf(s).around(tile,radius).filter(k=>!s.explored.includes(k)).length:0,recruit=capital&&pick.recruit?singleCityRecruitType(s,pick.recruit):null,companion=recruit&&COMPANIONS[world.id]?world.id:null;
 const price=pick.price||0,short=price>(s.gold||0),detail=price?pick.detail+' Costs '+price+' gold'+(short?', and you have '+Math.max(0,Math.floor(s.gold||0)):'')+'.':pick.detail,errand=errandOffer(engine,errandFacts(s),s,classicErrandPick(s,world.id,index,pick),gamePace(s).chapterScale);
 return {...pick,...(special?{name:'Legendary · '+special.name,legendary:special}:{}),detail:special?special.detail:detail,price,errand,companion,perk:companion?companionPerk({companion},engine):null,science:science+(special?.science||0),gold,hp,production:capital?production+craft+(special?.production||0):0,food:food+(special?.food||0),heal,radius,revealed,recruit,charge,affordable:(s.traveler?.charge??0)>=charge&&!short,requiresCity:!!(pick.recruit||['food','production'].includes(pick.boon)||special?.food||special?.production)&&!capital,family:families[fi],unlocks}
}

export function expeditionBoonText(p,past=false,engine=null){
 if(!p)return '';
 return [p.food?('+'+p.food+' capital food'):'',p.production?('+'+p.production+' capital production'):'',p.heal?('+'+p.heal+' Atlas HP'):'',p.revealed?((past?'Revealed ':'Reveal ')+p.revealed+' new hexes'):'',p.recruit?((past?'Recruited ':'Recruit ')+(COMPANIONS[p.companion]?.name||PROJECTS[p.recruit].name)+' at capital'+(p.companion?' · '+(p.perk||companionPerk({companion:p.companion},engine)):'')):'',errandText(p.errand,past)].filter(Boolean).join(' · ')
}
export function nearbyGates(s,map){const {distance}=geometryOf(s);const hero=s.units.find(u=>u.type==='traveler');if(!hero||gateCooldown(s))return [];return map.filter(t=>t.site&&s.explored.includes(t.i)&&distance(hero.tile,t.i)<=1&&!(s.attunedGates||[]).includes(t.i)).map(t=>t.i)}
export function gateScience(s,engine=null){
 const total=(s.attunedGates||[]).length,count=paceKey(s)==='marathon'?Math.min(gamePace(s).gateScienceCap,total):total;if(!s.cities.length||!count)return 0;
 const observatory=Number(s.cities.some(c=>c.buildings?.includes('observatory')));
 return engine?engine.runPolicy('gate-science',[count,observatory]):Math.min(4,count)*(1+observatory)
}
// Gear science is a small national passive, not per-city and not a gate.
export function equipmentScience(s,engine=null){
 if(!equipmentMode(s)||!s.cities.length||!s.units.some(u=>u.type==='traveler'&&health(u)>0))return 0;
 const bonus=equipmentBonuses(s).science;
 return engine?engine.runPolicy('equipment-science',bonus):Math.max(0,Math.min(4,bonus))
}
// A mantle only restores health at the ordinary turn refresh, on actually
// owned terrain. Equip, movement, and merely opening the inventory do nothing.
export function equipmentHealing(engine,s,hero,own=owners(s)){
 if(!equipmentMode(s)||hero?.type!=='traveler'||health(hero)<=0||own[hero.tile]!==0)return 0;
 const bonus=hero.equipment?.healing||0;if(!bonus)return 0;
 return engine?engine.runPolicy('equipment-healing',[bonus,health(hero)]):Math.max(0,Math.min(9,bonus,100-health(hero)))
}
export const extraScience=(s,engine=null)=>gateScience(s,engine)+equipmentScience(s,engine);
// A reachable doorway is a commitment, not an invitation to spend the last
// movement point in the opposite direction. If its next edge needs a fresh
// turn, report the wait separately from "no destination" (the scout fallback).
export const worldMilestonePending=s=>Number.isInteger(s.chronoJump?.goals?.worlds)&&s.chronoJump.goals.worlds>new Set((s.expeditions||[]).map(e=>e.world)).size;
export function heroJourneyPlan(engine,s,map,{commitRoute=true}={}){
 const {distance,around}=geometryOf(s);
 const hero=s.units.find(u=>u.type==='traveler');if(!hero||!hero.mp||s.victory)return null;
 const step=order=>({order,waiting:false,gate:order.gate??order.tile});
 // The spectator restores gates once nothing is left to learn with the science.
 const restore=(!commitRoute||!worldMilestonePending(s))&&restoreOpen(s)&&s.techs.includes('radio')?(s.attunedGates||[]).filter(k=>canRestoreGate(s,k)):[],able=restore.length&&s.science>=restoreCost(engine,s);
 if(able&&(commitRoute||!gateCooldown(s))){const here=restore.find(k=>distance(hero.tile,k)<=1);if(here!==undefined)return gateCooldown(s)?{order:null,waiting:true,gate:here}:step({type:'restore-gate',tile:here,unit:hero.id})}
 const nearby=nearbyGates(s,map);if(nearby.length)return step({type:'attune-gate',tile:nearby[0],unit:hero.id});
 const claimed=new Set((s.expeditions||[]).map(e=>e.world)),hasCharge=travelerStatus(s).charge>0,known=knownGates(s,map);
 // Current guides wait at their doorway through cooldown instead of changing
 // destination several times. Historical replay policy remains available.
 if(commitRoute){
  const cooling=hasCharge&&expeditionCooldown(s)?(s.attunedGates||[]).find(k=>distance(hero.tile,k)<=1&&!claimed.has(dimensionFor(s,k)?.id)):undefined;
  if(cooling!==undefined)return {order:null,waiting:true,gate:cooling};
  const waitingAwaken=gateCooldown(s)&&known.find(g=>!g.attuned&&distance(hero.tile,g.tile)<=1);
  if(waitingAwaken)return {order:null,waiting:true,gate:waitingAwaken.tile};
 }
 const targets=known.filter(g=>!g.attuned?!gateCooldown(s):(hasCharge&&!expeditionCooldown(s)&&distance(hero.tile,g.tile)>1&&!claimed.has(dimensionFor(s,g.tile)?.id)));if(able)targets.push(...restore.filter(k=>distance(hero.tile,k)>1).map(tile=>({tile,attuned:true})));if(!targets.length)return null;
 const plan=travelPlan(engine,s,map,hero.tile,{knownOnly:true,maxEdge:commitRoute?movement(hero):Infinity});
 const candidates=targets.flatMap(g=>around(g.tile,1).filter(k=>plan.dist.has(k)&&k!==hero.tile).map(k=>({gate:g.tile,attuned:g.attuned,tile:k,cost:plan.dist.get(k)}))).sort((a,b)=>Number(b.attuned)-Number(a.attuned)||a.cost-b.cost||a.gate-b.gate||a.tile-b.tile);
 // Unversioned nonadaptive replay fixtures retain the original historical
 // policy. Current Watch uses the committed, corrected route below.
 if(!commitRoute){for(const c of candidates){const reachable=plan.route(c.tile)?.filter(k=>plan.dist.get(k)<=hero.mp);if(reachable?.length)return step({type:'move',unit:hero.id,tile:reachable.at(-1),knownOnly:true,gate:c.gate,attuned:c.attuned})}return null}
 const c=candidates[0];if(!c)return null;
 const reachable=plan.route(c.tile)?.filter(k=>plan.dist.get(k)<=hero.mp);
 return reachable?.length?step({type:'move',unit:hero.id,tile:reachable.at(-1),knownOnly:true,gate:c.gate,attuned:c.attuned}):{order:null,waiting:true,gate:c.gate};
}
export const heroJourneyOrder=(engine,s,map)=>heroJourneyPlan(engine,s,map)?.order??null;
export function knownGates(s,map){return map.filter(t=>t.site&&s.explored.includes(t.i)).map(t=>({tile:t.i,attuned:(s.attunedGates||[]).includes(t.i)}))}
export function travelerStatus(s){
 const present=s.traveler||{anchor:(s.units.find(u=>u.type==='traveler')||s.units.find(u=>u.type==='scout'))?.id??null,charge:6,used:0,max:6};
 const anchor=s.units.find(u=>u.id===present.anchor)||null;
 return {...present,anchor,tile:anchor?.tile??s.cities[0]?.tile};
}
// Paid Electricity recovery is deliberately separate from charges earned by
// gates, expeditions and gear. A new paid order opts an old save into this
// rule; unversioned historical orders still replay at their original price.
export function relicRechargeQuote(s){
 const t=travelerStatus(s),cost=30,gain=Math.max(0,Math.min(2,t.max-t.charge)),nextTurn=Number.isSafeInteger(s.lastPaidRechargeTurn)?s.lastPaidRechargeTurn+5:null,waiting=nextTurn!==null&&s.turn<nextTurn;
 const reason=!s.techs.includes('electricity')?'Requires Electricity':waiting?'Available turn '+nextTurn:gain===0?'Relics are full':s.gold<cost?'Requires '+cost+' gold':s.landing||s.victory||s.factionName?'Unavailable in this world':'';
 return {cost,gain,charge:t.charge,max:t.max,nextTurn,waiting,ready:!reason,reason}
}
export function echoOptions(archive){
 const s=current(archive),seen=new Set(),out=[];
 for(let j=0;j<archive.branches.length;j++)if(j!==archive.active){const branch=archive.branches[j],other=branch.history.at(-1);for(const t of techCatalog(s))if(!seen.has(t.id)&&other.techs.includes(t.id)&&availableTech(s,t)){seen.add(t.id);out.push({tech:t.id,name:t.name,branch:j,branchName:branch.name,turn:other.turn})}}
 return out;
}
export function recoverEcho(engine,archive,tech,branch){
 const old=current(archive),option=echoOptions(archive).find(t=>t.tech===tech&&t.branch===branch);
 if(!option)return {state:old,error:'No eligible discovery in that alternate timeline.'};
 if(old.victory)return {state:old,error:'Fork history to recover discoveries after the era ends.'};
 const t=travelerStatus(old);if(t.charge<2)return {state:old,error:'Not enough relic charge.'};
 const s=clone(old);s.traveler={anchor:t.anchor?.id??null,charge:t.charge-2,max:t.max,used:(t.used||0)+1};s.techs.push(tech);if(s.research===tech)s.research=null;if(queuedResearch(s).length)startQueuedResearch(s);log(s,'Temporal echo: '+option.name+' recovered from '+option.branchName+' (turn '+option.turn+').');awardGoldenAge(engine,s,goldenFacts(old));s.score=score(engine,s);
 return {state:freeze(s),error:''};
}
// An explicitly versioned expedition guide earns one extra move at mastery.
// Legacy companions never gain it retroactively and the same movement reader
// drives map range, automation, turn refill and carried companions.
export const trailblazer=u=>u?.companion==='plateau'&&u.type==='scout'&&u.trailblazer===1&&!!u.mastered;
export const movement=u=>(MILITARY[u.type]?.mp||(u.type==='scout'?3:2))+(unitVariant(u)?.mp||0)+Number(trailblazer(u))+(u.type==='traveler'?Math.max(0,Math.min(1,u.equipment?.movement||0)):0)
export const companionOf=u=>COMPANIONS[u?.companion]||null;
const NO_COMPANION=Object.freeze([0,0,0,0]);
// Rule books written before a companion existed don't know their name. Those read the
// numbers beside the companion's own world instead.
let namedIn={source:null,ids:new Map()};
function knownTo(engine,u){
 if(!companionOf(u).world)return true;if(namedIn.source!==engine.source)namedIn={source:engine.source,ids:new Map()};
 let known=namedIn.ids.get(u.companion);if(known===undefined)namedIn.ids.set(u.companion,known=engine.source.includes('"'+u.companion+'"'));return known
}
const companionBonus=(u,engine)=>engine&&knownTo(engine,u)?engine.runPolicy('companion-mastery',u.companion):companionOf(u).bonus;
const companionGoal=(u,engine)=>Math.max(1,Math.floor(engine&&knownTo(engine,u)?engine.runPolicy('companion-goal',u.companion):companionOf(u).goal));
export function companionStats(u,engine=null){
 const p=companionOf(u);if(!p)return NO_COMPANION;
 const base=engine&&knownTo(engine,u)?engine.runPolicy('companion-stats',u.companion):p.stats;
 if(!u.mastered)return base;const bonus=companionBonus(u,engine);return base.map((n,i)=>n+bonus[i])
}
export function companionJourney(u,engine=null){
 const p=companionOf(u);if(!p)return null;
 const goal=companionGoal(u,engine),progress=Math.min(goal,Math.max(0,Number(u.journeyProgress)||0));
 return {goal,progress,complete:!!u.mastered,objective:p.objective,title:p.mastery,
  reward:companionPerk({...u,mastered:true},engine)}
}
export function companionJourneyText(u,engine=null){
 const j=companionJourney(u,engine);return !j?'':j.complete?'Mastered · '+j.title+(trailblazer(u)?' · Trailblazer +1 move':''):j.objective+' '+j.progress+'/'+j.goal+' · Mastery: '+j.reward
}
// Some companions send something home for every so much of their own work.
const GIFT_NAMES={gold:'gold',science:'science',cohesion:'cohesion'};
const GIFT_PER={improve:n=>'per improvement',reveal:n=>'per '+n+' new hexes',attack:n=>'per attack survived',trade:n=>'per first treaty with a court',guard:n=>'per '+n+' turns in a city'};
export function companionGift(u,engine=null){
 const p=companionOf(u);if(!p?.gift)return null;
 return Object.fromEntries(Object.entries(p.gift).map(([k,n])=>{const more=p.more?.[k]||0;return [k,engine?engine.runPolicy('companion-gift',[n,more,!!u.mastered]):n+(u.mastered?more:0)]}))
}
function giftText(u,engine){
 const gift=Object.entries(companionGift(u,engine)||{}).map(([k,n])=>'+'+n+' '+GIFT_NAMES[k]).join(' and '),p=companionOf(u);return gift?gift+' '+GIFT_PER[p.journey](p.each):''
}
function sendGift(engine,s,u,p,amount){
 const work=(u.work||0)+amount,times=Math.floor(work/p.each),gift=companionGift(u,engine);if(p.each>1)u.work=work%p.each;if(!times)return;
 s.gold+=(gift.gold||0)*times;s.science+=(gift.science||0)*times;
 if(gift.cohesion){const b=society(s);s.society={...b,cohesion:Math.min(100,b.cohesion+gift.cohesion*times)}}
}
// All progression comes from a successful action. No advancement by waiting,
// selecting, failed orders, another unit’s work, or old saved history.
function companionAdvance(engine,s,u,action,amount){
 const p=companionOf(u);if(!p||p.journey!==action||amount<=0)return;
 if(p.gift)sendGift(engine,s,u,p,amount);if(u.mastered)return;
 const goal=companionGoal(u,engine);u.journeyProgress=Math.min(goal,(u.journeyProgress||0)+amount);
 if(u.journeyProgress<goal)return;
 u.mastered=true;const title=p.mastery,detail=p.name+' earned mastery · '+companionPerk(u,engine)+(trailblazer(u)?' from next turn':'');
 s.companionMoments=[...(s.companionMoments||[]),{unit:u.id,companion:u.companion,turn:s.turn,tile:u.tile,title,detail}];
 log(s,title+': '+detail+'.')
}
export function companionPerk(u,engine=null){
 const [sight,food,craft,defense]=companionStats(u,engine);
 return [trailblazer(u)?'+1 movement (Trailblazer)':'',sight?'+'+sight+' sight radius':'',food?'+'+food+' home food per improvement':'',craft?'+'+craft+' home production per improvement':'',defense?'+'+defense+' defence':'',giftText(u,engine)].filter(Boolean).join(' · ')
}
export const sightRadius=(u,engine=null)=>(u.type==='scout'?2:1)+Math.max(0,Math.min(3,companionStats(u,engine)[0]))+(u.type==='traveler'?Math.max(0,Math.min(1,u.equipment?.sight||0)):0);
export const unitTitle=u=>u?.type==='scout'&&u.localGuide===1?'Trail guide':frontierType(u)?.name||companionOf(u)?.name||unitVariant(u)?.name||PROJECTS[u?.type]?.name||'Unit'
export const projectTitle=(s,type)=>historicProjectTitle(s,type,PROJECTS[type]?.name||type)
export const veteranXP=u=>Math.max(0,Math.min(12,Number(u?.xp)||0))
export const veteranRank=(u,engine=null)=>{const xp=veteranXP(u);return engine?.source?.includes('veteran-rank :')?engine.run('veteran-rank',xp):xp>=10?3:xp>=6?2:xp>=3?1:0}
export const veteranName=u=>['Recruit','Seasoned','Veteran','Elite'][veteranRank(u)]
export const veteranAward=(u,attacking,defeated,engine=null)=>{const xp=veteranXP(u);return engine?.source?.includes('veteran-award :')?engine.run('veteran-award',[xp,attacking,defeated]):Math.min(12,xp+(attacking?2:1)+(defeated?2:0))}
export const SPECIALTIES=Object.freeze({
 vanguard:{name:'Vanguard',description:'+6 attack',stats:[6,0,0]},
 guardian:{name:'Guardian',description:'+16 defence',stats:[0,16,0]},
 survivor:{name:'Survivor',description:'+15 HP when fortified on friendly land',stats:[0,0,15]}
});
export const canSpecialize=u=>isMilitary(u)&&veteranXP(u)>=6&&!u.specialty;
const NO_SPECIALTY=Object.freeze([0,0,0]);
export const specialtyStats=(u,engine=null)=>u.specialty?(engine?engine.runPolicy('specialty-stats',u.specialty):SPECIALTIES[u.specialty]?.stats||NO_SPECIALTY):NO_SPECIALTY;
export const combatStats=(u,engine=null)=>{const v=MILITARY[u?.type];if(!v)return frontierType(u);const q=unitVariant(u),rank=veteranRank(u,engine),[attack,defense]=specialtyStats(u,engine);return {...v,attack:v.attack+(q?.attack||0)+rank*3+attack,defense:v.defense+(q?.defense||0)+rank*2+defense+companionStats(u,engine)[3]+(u.type==='traveler'?Math.max(0,Math.min(20,u.equipment?.defense||0)):0)}}
export const health=u=>u.hp??100
export function upgradeOffer(engine,s,u){
 const target=UPGRADES[u?.type];if(!target)return null;const p=PROJECTS[target];
 if(!s.techs.includes(p.req))return null;
 const price=engine.runPolicy('upgrade-price',[projectCost(engine,s,u.type),projectCost(engine,s,target)]);
 return {type:target,name:p.name,cost:price,ready:!!u.mp&&s.cities.some(c=>c.tile===u.tile)&&s.gold>=price,atCity:s.cities.some(c=>c.tile===u.tile)};
}
// Ordinary local construction only. Unique national works, strategic callings,
// assigned mountain passages and wonders deserve deliberate choices.
export const ordinaryBuilding=key=>ordinaryBuildingProject(PROJECTS[key]);
const compareBuildings=(a,b)=>a.cost-b.cost||a.id-b.id||(a.target<b.target?-1:a.target>b.target?1:0);
function buildingPurchaseOffer(engine,s,map,c,key){
 if(!ordinaryBuilding(key)||!baseAvailableProject(s,c,key,map))return null;const placement=urbanSitesEnabled(s)?urbanConstructionOffer(s,map,c,key,'bulk'):null;if(placement&&!placement.ready)return null;
 const active=c.project===key,stored=active?c.production:0,target=projectCost(engine,s,key);
 if(active&&stored>=target)return null;
 const cost=rushPrice(engine,s,{project:key,production:stored});
 if(!Number.isSafeInteger(cost)||cost<=0)return null;
 return {id:c.id,target:key,cost,from:c.project??null,stock:c.production,queue:[...queuedProjects(c)],repeat:repeatingProject(c),...(placement?.site?{site:siteRecord(placement.site)}:{}),
  title:c.name+' · '+projectTitle(s,key),detail:active?'Completes now · uses existing construction':queuedProjects(c).includes(key)?'Completes now · removes this queued building':'Completes now · keeps other construction'}
}
function buyBuildingLocal(engine,s,map,c,key,preview=false,site=null){
 const active=c.project===key;
 if(active){c.production=Math.max(0,c.production-projectCost(engine,s,key));c.project=null}
 if(queuedProjects(c).includes(key))c.queue=queuedProjects(c).filter(k=>k!==key);
 completeBuilding(s,c,key,map,!preview,site);
 if(urbanSitesEnabled(s))persistUrbanSites(s,map,true);
 // Promote the next valid order without dropping any unrelated queue entries.
 // A blocked first order is left for the usual end-turn queue reconciliation.
 if(active){const queue=queuedProjects(c),next=queue[0]??repeatingProject(c);
  if(next&&availableProject(s,c,next,map)){if(urbanSitesEnabled(s))selectProject(s,c,next,map);else {c.project=next;if(queue.length)c.queue=queue.slice(1)}}
 }
}
function buildingBulkPlan(engine,s,map,reserve){
 // The price is local and ordinary buildings have no national/group exclusivity.
 // Keep only each city's cheapest currently legal offer, updating that city
 // after a purchase unlocks a prerequisite or promotes a queued project.
 const draft={...s,cities:s.cities.map(c=>({...c,buildings:[...c.buildings],...(c.queue?{queue:[...c.queue]}:{}),...(urbanSitesEnabled(s)?{buildingSites:clone(c.buildingSites||[]),siteReservations:clone(c.siteReservations||[]),everBuilt:[...(c.everBuilt||c.buildings)]}:{})})),log:[],...(urbanSitesEnabled(s)?{rivals:clone(s.rivals)}:{})},keys=Object.keys(PROJECTS).filter(ordinaryBuilding),
  offers=c=>keys.map(k=>buildingPurchaseOffer(engine,draft,map,c,k)).filter(Boolean).sort(compareBuildings),
  byCity=draft.cities.map(c=>({city:c,offers:offers(c)})),orders=[],budget=Math.max(0,s.gold-reserve);
 let total=0;
 for(;;){let best=null;for(const q of byCity)if(q.offers.length&&(!best||compareBuildings(q.offers[0],best.offers[0])<0))best=q;
  if(!best||total+best.offers[0].cost>budget)break;
  const q=best.offers[0];orders.push(q);total+=q.cost;buyBuildingLocal(engine,draft,map,best.city,q.target,true,q.site||null);if(urbanSitesEnabled(s)){for(const city of byCity)city.offers=offers(city.city)}else best.offers=offers(best.city);
 }
 return {kind:'buildings',reserve,eligible:[...orders,...byCity.flatMap(q=>q.offers).sort(compareBuildings)],orders,total,remaining:s.gold-total};
}
// One quote for preview, confirmation, automation and treasury. Only real
// orders are included; rushes due next turn are deliberately left alone.
export function bulkOrderPlan(engine,s,map,kind,reserve=0){
 const empty={kind,reserve:0,eligible:[],orders:[],total:0,remaining:s?.gold??0};
 if(!s||s.landing||s.victory||!['upgrade','rush','buildings'].includes(kind)||!Number.isSafeInteger(reserve)||reserve<0)return empty;
 if(kind==='buildings')return s.factionName?empty:buildingBulkPlan(engine,s,map,reserve);
 const eligible=[];
 if(kind==='upgrade')for(const u of s.units){
  const q=upgradeOffer(engine,s,u);if(!q?.atCity||!u.mp||!Number.isSafeInteger(q.cost)||q.cost<=0)continue;
  eligible.push({id:u.id,from:u.type,target:q.type,cost:q.cost,title:unitTitle(u)+' → '+q.name,detail:'Keeps experience and health'})
 }else for(const c of s.cities){
  if(!c.project||!availableProject(s,c,c.project,map))continue;
  const cost=rushPrice(engine,s,c);
  if(!Number.isSafeInteger(cost)||cost<=0)continue;
  const eta=projectEstimate(engine,c.production,economy(engine,s,map,c).prod,projectCost(engine,s,c.project));
  if(eta.turns===1)continue;
  eligible.push({id:c.id,target:c.project,cost,title:c.name+' · '+projectTitle(s,c.project),detail:eta.turns?'Save '+(eta.turns-1)+' turns':'Finish next turn'})
 }
 // Cheapest first maximizes the number of useful orders without exceeding the
 // requested reserve; equal prices use stable IDs. No hidden priority choice.
 eligible.sort((a,b)=>a.cost-b.cost||a.id-b.id);
 let total=0;const budget=Math.max(0,s.gold-reserve),orders=[];
 for(const q of eligible)if(total+q.cost<=budget){orders.push(q);total+=q.cost}
 return {kind,reserve,eligible,orders,total,remaining:s.gold-total}
}
export const bulkOrderQuote=p=>JSON.stringify([p.kind,p.reserve,p.orders.map(q=>p.kind==='buildings'?[q.id,q.target,q.cost,q.from,q.stock,q.queue,q.repeat,...(q.site?[q.site]:[])]:[q.id,q.from??null,q.target,q.cost]),p.total,p.remaining])
export const atWar=(s,j)=>!!s.rivals[j]?.war;
export const standingFortified=u=>!!(u?.standingFortify&&u.fortified&&isMilitary(u));
// Wait holds a unit until it is woken or given an order. The hold is part of
// the unit, so it follows the campaign through turns, saves and branches.
export const resting=u=>!!u?.held||standingFortified(u);
// Atlas can be sent to one known gate and travels there over ordinary turns. The
// gate is part of her unit, so it follows saves and branches. She only travels:
// awakening a gate, spending a charge or choosing a path is never done for you.
export const JOURNEY_NEWS=Object.freeze({awaken:g=>'Atlas reaches '+g+' and can awaken the gate.',enter:g=>'Atlas reaches '+g+' and can enter.',restore:g=>'Atlas reaches '+g+', a gate she can restore.',science:g=>'Atlas reaches '+g+', but needs more science to restore the gate.',charge:g=>'Atlas reaches '+g+', but needs a relic charge to enter.',blocked:g=>'Atlas stops: no known way to '+g+'.',gone:()=>'Atlas has nothing left to seek at that gate.',danger:()=>'Atlas holds back from a hostile approach.'});
export const gateName=(s,tile)=>dimensionFor(s,tile)?.name||'the ancient ruins';
export const journeying=u=>u?.type==='traveler'&&!!u.journey?.on;
// On her way and in no danger: she needs no order this turn.
export const quietJourney=(s,u)=>journeying(u)&&!resting(u)&&!enemyNear(s,u);
export const fortifiedThreat=(s,u)=>standingFortified(u)&&enemyNear(s,u);
// Exact founding law shared with the CPU and the selected settler's preview.
export function settlementReason(s,map,tile,own=null){
 if(singleCityEnabled(s)&&(!s.landing||s.cities.length))return 'One-City Republic permits only the first settlement';
 if(!Number.isInteger(tile)||!map[tile]||['water','mountain'].includes(map[tile].terrain))return 'Choose dry land';
 if(riverChannel(map[tile]))return 'Found on a dry riverbank, not in the channel';
 if(Array.isArray(s.ruinSites)&&(map[tile].site||map[tile].ruin))return 'Leave ancient sites accessible';
 const geo=geometryOf(s);
 if([...s.cities,...s.rivals.flatMap(r=>r.cities)].some(q=>geo.distance(q.tile,tile)<3))return 'Settle at least 3 hexes from other cities';
 if(!cityStateSettlementClear(s,tile,geo))return 'Settle at least 3 hexes from an independent city';
 if(frontierVisible(s).some(q=>q.tile===tile))return 'Clear the hostile site first';
 if((own||owners(s))[tile]>0)return 'This land belongs to a rival';
 return '';
}
export function settlementDanger(s,tiles){
 const seen=knownTiles(s),geo=geometryOf(s),hostile=s.rivals.flatMap(r=>r.war&&!r.defeated?(r.units||[]).filter(u=>isMilitary(u)&&seen.has(u.tile)).map(u=>u.tile):[]);
 return hostile.some(t=>tiles.some(k=>geo.distance(k,t)<=2))||frontierVisible(s,seen).some(t=>tiles.includes(t.tile));
}
export function quietSettlementRoute(s,u){return u?.type==='settler'&&Number.isInteger(u.settlementTarget)&&u.settlementTarget!==u.tile&&!resting(u)&&!enemyNear(s,u)}
export function enemyNear(s,u){
 const {distance}=geometryOf(s),seen=new Set(s.explored);
 return s.rivals.some(r=>r.war&&!r.defeated&&(r.units||[]).some(v=>isMilitary(v)&&seen.has(v.tile)&&distance(u.tile,v.tile)<=2))
}
function unit(s,type,tile,home=s.cities?.[0]?.id){if(singleCityEnabled(s)&&type==='settler'&&(!s.landing||s.units.some(u=>u.type==='settler')))type=singleCityRecruitType(s,type);let variant=signature(s,type),u={id:s.nextId++,type,tile,...(home!=null?{home}:{}),...(variant?{variant}:{}),mp:movement({type,variant})};if(isMilitary(u))u.hp=100;return u}
// A local guide is an ordinary scout, not rogue equipment or a companion.
// The actual first defeated site owns the one-time receipt even if the guide
// later dies. It joins on the cleared tile, ready next turn, on standing Auto.
export function frontierGuideAvailable(s,target,map){
 if(s.frontierGuide!==1||s.factionName||target?.vaultGuardian===1||!s.cities.length||!target||!frontierType(target)||!map?.[target.tile]||['water','mountain'].includes(map[target.tile].terrain))return false;
 const actual=(s.frontierSites||[]).find(q=>q.id===target.id);if(!actual||actual.tile!==target.tile||actual.type!==target.type||actual.cleared?.guide!==undefined||actual.cleared?.method==='parley'||(actual.hp<=0&&actual.cleared?.by!=='player'))return false;
 return !(s.frontierSites||[]).some(q=>q.id!==target.id&&q.vaultGuardian!==1&&q.cleared?.by==='player'&&q.cleared.method!=='parley')
}
function recruitFrontierGuide(s,target,attacker,map){
 if(!frontierGuideAvailable(s,target,map)||!target.cleared||target.hp!==0||target.cleared.by!=='player')return null;
 const home=s.cities.find(c=>c.id===attacker.home)||s.cities[0],guide=unit(s,'scout',target.tile,home.id);
 delete guide.variant;guide.localGuide=1;guide.autoOrder=true;guide.mp=0;s.units.push(guide);target.cleared.guide=guide.id;return guide
}

export function combatTargets(s,u){if(!isMilitary(u)||!u.mp||!s.rivals.some(r=>r.war)&&!(s.frontierEncounters===1&&frontierLiving(s).length))return [];const {distance}=geometryOf(s);const seen=knownTiles(s),range=MILITARY[u.type].range;return [...s.rivals.flatMap((r,j)=>!r.war?[]:[...(r.units||[]).map(t=>({...t,kind:'unit'})),...r.cities.map(t=>({...t,kind:'city'}))].filter(t=>seen.has(t.tile)&&distance(u.tile,t.tile)<=range).filter(t=>t.kind!=='city'||(!singleCityEnabled(s)&&!(r.units||[]).some(v=>v.tile===t.tile&&isMilitary(v))&&(range===1||(t.hp??100)>1))).map(t=>({...t,rival:j}))),...frontierVisible(s,seen).filter(t=>distance(u.tile,t.tile)<=range).map(frontierTarget)]}

// One enduring comrade per unit: proximity helps now, fighting together
// deepens a bond. No support menus, chores or unbounded relationship tables.
const mounted=u=>u?.type==='cavalry'||ARMS[u?.type]?.role==='mounted'
export function terrainCover(terrain,u,engine=null){
 const base={forest:11,hill:8,mountain:16,tundra:3}[terrain]||0;
 return engine?engine.runPolicy('terrain-cover',[terrain,mounted(u),!!u.fortified]):(mounted(u)?Math.floor(base/2):base)+(u.fortified?9:0)
}
// A fort is physical cover, not a unit's standing-fortify order or owner buff.
export function fortCoverValue(engine=null){
 if(!engine?.source?.includes('fieldwork-cover :'))return 8;
 return Math.max(0,Math.min(8,Math.floor(engine.runPolicy('fieldwork-cover',true))||0))
}
export const fieldworkCover=(s,u,engine=null)=>s.fieldworks===1&&u?.kind!=='city'&&isMilitary(u)&&s.improvements[u.tile]==='fort'?fortCoverValue(engine):0;
// The existing route cost and the new battlefield modifier use the same
// road/rail bridge fact; the railway belongs to the unit's own faction.
const terrainRoad=(s,map,tile,rail,terrain=map[tile].terrain)=>s.improvements[tile]==='trade'||rail&&terrain!=='water'&&terrain!=='mountain';
export function riverExposure(s,map,tile,faction=0,engine=null){
 if(s.riverTactics!==1||!riverChannel(map[tile]))return 0;
 const cities=faction===0?s.cities:s.rivals[faction-1]?.cities||[],rail=cities.some(c=>c.buildings.includes('railway')),bridged=terrainRoad(s,map,tile,rail);
 return engine?.source?.includes('river-exposure :')?engine.runPolicy('river-exposure',!!bridged):bridged?0:8
}
export const tileCover=(s,map,u,engine=null)=>terrainCover(map[u.tile].terrain,u,engine)+fieldworkCover(s,u,engine)-riverExposure(s,map,u.tile,0,engine);
const nearbyComrades=(units,u,geo)=>units.filter(v=>v.id!==u.id&&isMilitary(v)&&health(v)>0&&geo.distance(v.tile,u.tile)<=1)
export function formation(units,u,engine=null,geo=COMPACT){
 const nearby=nearbyComrades(units,u,geo),bond=nearby.find(v=>v.id===u.bond?.id&&v.bond?.id===u.id);
 const level=bond?Math.min(3,Math.max(0,Math.min(u.bond.level||0,bond.bond.level||0))):0;
 const strength=engine?engine.runPolicy('formation-strength',[nearby.length,level]):Math.min(nearby.length,2)*3+level*2;
 return {strength,level,partner:bond?.id??null,nearby:nearby.length}
}
// The relationship is earned by surviving real battles together. Ready partners
// must have their own legal range, stand on a distinct tile and share a single
// assist per turn. Forecasts and both factions use the same pure calculation.
function bondedAssist(s,geo,u,target,ally,engine){
 if(s.bondTactics!==1||ally.level<2||u.bondAssistTurn===s.turn||target.kind==='city')return null;
 const partner=s.units.find(v=>v.id===ally.partner);
 if(!partner||!partner.mp||partner.tile===u.tile||partner.bondAssistTurn===s.turn||geo.distance(partner.tile,target.tile)>(combatStats(partner,engine)?.range||0))return null;
 const bonus=engine?.source?.includes('bond-assist :')?engine.runPolicy('bond-assist',ally.level):(ally.level-1)*4;
 return {bonus,id:partner.id,name:unitTitle(partner)}
}
function strengthenBond(s,units,u){
 // A surviving pair can grow only once per turn; keep established partners
 // until lost rather than resetting whenever another troop passes nearby.
 if(!isMilitary(u)||health(u)<=0)return;
 const available=v=>!v.bond||!units.some(q=>q.id===v.bond.id&&health(q)>0);
 const nearby=nearbyComrades(units,u,geometryOf(s));
 const partner=nearby.find(v=>v.id===u.bond?.id&&v.bond?.id===u.id)||
  (available(u)?nearby.filter(available).sort((a,b)=>a.id-b.id)[0]:null);
 if(!partner||u.bond?.turn===s.turn||partner.bond?.turn===s.turn)return;
 const before=u.bond?.id===partner.id?u.bond.level||0:0,level=Math.min(3,before+1);
 u.bond={id:partner.id,level,turn:s.turn};partner.bond={id:u.id,level,turn:s.turn};
 if(level===3&&before<3)log(s,unitTitle(u)+' and '+unitTitle(partner)+' become sworn companions.');
}
// Optional Atlas commands share a single use per turn. Ward stays through the
// following rival response; it is removed before the next player order.
export function heroCommandOffers(engine,s,u=s.units.find(q=>q.type==='traveler')){
 const {distance}=geometryOf(s);
 if(!u||u.type!=='traveler'||s.victory)return [];
 const guardian=!!relicResonance(engine,s)[2],near=s.units.filter(q=>q.id!==u.id&&isMilitary(q)&&health(q)>0&&distance(q.tile,u.tile)<=2);
 return ['rally',...(guardian?['ward']:[])].map(mode=>{
  const strength=Math.max(0,engine.runPolicy('hero-command-strength',[mode,guardian])),targets=near.filter(q=>mode==='rally'?!q.rallied:!q.warded);
  return {mode,strength,targets,ready:!s.landing&&!!u.mp&&!u.rallied&&!standingFortified(u)&&strength>0&&targets.length>0}
 })
}
export function heroCommandOrder(engine,s,map,focus='balanced'){
 const {distance}=geometryOf(s);
 const hero=s.units.find(u=>u.type==='traveler');if(!hero?.mp||hero.rallied||!s.rivals.some(r=>r.war&&!r.defeated))return null;
 const seen=new Set(s.explored),enemy=s.rivals.filter(r=>r.war&&!r.defeated).flatMap(r=>(r.units||[]).filter(v=>isMilitary(v)&&health(v)>0&&seen.has(v.tile)));
 const choices=heroCommandOffers(engine,s,hero).filter(q=>q.ready).map(q=>{
  const attackers=q.mode==='rally'?q.targets.filter(u=>u.mp&&!standingFortified(u)&&combatTargets(s,u).some(t=>{const boosted=attackPreview(s,map,{...u,rallied:true,rallyStrength:q.strength},t,engine);if(boosted.remainingHP<=0||boosted.damage<boosted.counter*.8)return false;const prior=attackPreview(s,map,u,t,engine);return boosted.damage>prior.damage||boosted.counter<prior.counter})).length:0;
  const threatened=q.mode==='ward'?q.targets.filter(u=>enemy.some(v=>distance(u.tile,v.tile)<=MILITARY[v.type].range+1)):[];
  const wounded=threatened.filter(u=>health(u)<75).length;
  const value=engine.runPolicy('hero-command-value',[q.mode,attackers,threatened.length,wounded,focus]);
  return {...q,value}
 }).filter(q=>q.value>0).sort((a,b)=>b.value-a.value||a.mode.localeCompare(b.mode));
 return choices.length?{type:choices[0].mode,unit:hero.id}:null
}
const rallyStrength=u=>u.type!=='traveler'&&u.rallied?(u.rallyStrength??5):0;
const wardStrength=u=>Math.max(0,Number(u?.warded)||0);
// New journeys use the same old Sprout damage words with the actual
// terrain and matchup on both sides. Legacy snapshots keep their old laws.
export const tacticalRules=s=>s?.tacticalRules===2?2:1
const extendedArms=new Set(EXPANDED_ARM_KEYS);
const matchupBonus=(engine,attacker,target,city)=>engine?engine.runPolicy(extendedArms.has(attacker)||extendedArms.has(target)?'expanded-tactical-bonus':'tactical-bonus',[attacker,target,city]):tacticalReference(attacker,target,city)
// A deliberate opposite-side attack: two living field melee troops on
// opposite adjacent hexes. No bonus for stacks, ranged fire or cities.
function pincerStrength(s,geo,attacker,target,army,engine){
 if(s.pincerRules!==1||target.kind==='city'||!isMilitary(target)||attacker.type==='traveler'||MILITARY[attacker.type]?.range!==1||geo.distance(attacker.tile,target.tile)!==1)return 0;
 const [ax,ay]=geo.xy(attacker.tile),[tx,ty]=geo.xy(target.tile),x2=2*(2*tx+(ty&1))-(2*ax+(ay&1)),y=2*ty-ay,x=(x2-(y&1))/2,opposite=geo.id(x,y);
 if(opposite<0||!army.some(v=>v.id!==attacker.id&&v.tile===opposite&&v.type!=='traveler'&&MILITARY[v.type]?.range===1&&health(v)>0))return 0;
 return engine?.source?.includes('pincer-bonus :')?engine.runPolicy('pincer-bonus',true):8
}
// Elevation is an abstract tile characteristic, not a new map layer. The
// same signed advantage is used for shots and a legal ranged return fire.
const elevation=t=>t==='mountain'?2:t==='hill'?1:0;
export function highGround(s,map,from,to,range,engine=null){
 if(s.battlefieldRules!==1||range<=1||!map[from]||!map[to]||[map[from].terrain,map[to].terrain].includes('water'))return 0;
 const a=elevation(map[from].terrain),b=elevation(map[to].terrain);
 return engine?.source?.includes('high-ground :')?engine.runPolicy('high-ground',[a,b,range]):a>b?7:a<b?-5:0
}
function siegeBreach(s,u,t,damage,remaining,engine){
 if(s.battlefieldRules!==1||t.kind!=='unit'||!isMilitary(t)||ARMS[u.type]?.role!=='siege'||!t.fortified||damage<=0||remaining<=0)return false;
 return engine?.source?.includes('siege-breach :')?engine.runPolicy('siege-breach',[true,true,damage,remaining])===1:true
}
export function attackPreview(s,map,u,target,engine=null){
 const a=combatStats(u,engine);if(!a||!target||singleCityEnabled(s)&&target.kind==='city')return null;
 const d=combatStats(target,engine),geo=geometryOf(s),dist=geo.distance(u.tile,target.tile),terrain=map[target.tile].terrain;
 const modern=tacticalRules(s)===2,fortDefense=fieldworkCover(s,target,engine),terrainDefense=terrainCover(terrain,target,engine)+fortDefense,allyFormation=formation(s.units,u,engine,geo);
 const enemyUnits=s.rivals[target.rival]?.units||[],seen=modern?knownTiles(s):null,visibleEnemyUnits=modern?enemyUnits.filter(q=>seen.has(q.tile)):enemyUnits,enemyFormation=formation(visibleEnemyUnits,target,engine,geo);
 const ward=wardStrength(u),enemyWard=wardStrength(target),rally=rallyStrength(u),cover=terrainDefense+enemyFormation.strength+enemyWard;
 const cityTarget=target.kind==='city',hp=cityTarget?(target.hp??100):health(target);
 const defense=cityTarget?18:d?d.defense*.35:0;
 const special=matchupBonus(engine,u.type,target.type||'',cityTarget);
 const pincer=modern?pincerStrength(s,geo,u,target,s.units,engine):0,high=modern?highGround(s,map,u.tile,target.tile,a.range,engine):0;
 const river=modern&&target.kind==='unit'?riverExposure(s,map,target.tile,target.rival+1,engine):0;
 const assist=modern?bondedAssist(s,geo,u,target,allyFormation,engine):null;
 const leaderBonus=s.leaderId==='boudica'&&owners(s)[u.tile]===0?4:0,bonus=special+allyFormation.strength+rally+leaderBonus+pincer+high+river+(assist?.bonus||0);
 const raw=engine?.source?.includes('combat-damage :')?engine.run('combat-damage',[a.attack,health(u),defense,cover,bonus]):Math.max(8,Math.round(a.attack*health(u)/100-defense-cover+bonus));
 const damage=Math.min(cityTarget&&a.range!==1?Math.max(0,hp-1):hp,raw);
 // A melee attack leaves fortification, but the attacker's terrain still
 // matters. A surviving defender gets the same matchup/support/rally rules
 // when returning fire at a legal range; cities retain their existing rule.
 // Raider archers return fire at two hexes only with the same clear
 // known lane used by their turn warning. Adjacent melee is unchanged.
 const frontierArcher=s.frontierTactics===1&&target.type==='frontier-raider'&&dist===2;
 const frontierVolley=frontierArcher&&frontierReach(s,map,geo,target,u.tile,seen||knownTiles(s))===2;
 const counterRange=frontierVolley?2:d?.range||0;
 const replies=modern&&!cityTarget&&!!d&&damage<hp&&dist<=counterRange;
 const counterFortDefense=replies?fieldworkCover(s,u,engine):0,counterTerrain=replies?terrainCover(map[u.tile].terrain,{...u,fortified:false},engine)+counterFortDefense:0;
 const counterMatchup=replies?matchupBonus(engine,target.type,u.type||'',false):0;
 const counterSupport=replies?enemyFormation.strength:0,counterRally=replies?rallyStrength(target):0;
 const counterPincer=replies?pincerStrength(s,geo,target,u,visibleEnemyUnits,engine):0;
 const counterHigh=replies?highGround(s,map,target.tile,u.tile,counterRange,engine):0;
 const counterRiver=modern&&(replies||cityTarget&&damage<hp&&dist<=2)?riverExposure(s,map,u.tile,0,engine):0;
 const counterDefense=a.defense*.35+allyFormation.strength+ward+counterTerrain-counterMatchup-counterSupport-counterRally-counterPincer-counterHigh-counterRiver;
 const returnHP=frontierType(target)?Math.round((hp-damage)*100/frontierType(target).maxHP):hp-damage;
 const counter=damage>=hp?0:cityTarget?(dist>2?0:Math.min(health(u),Math.max(0,18-Math.round(a.defense*.25)-ward+counterRiver))):d&&dist<=counterRange?Math.min(health(u),(engine?.source?.includes('combat-counter :')?engine.run('combat-counter',[d.attack,returnHP,counterDefense]):Math.max(5,Math.round(modern?d.attack*returnHP/100-counterDefense:d.attack*returnHP/100-a.defense*.35-allyFormation.strength-ward)))):0;
 return {damage,counter,hp,rally,ward,enemyWard,...(assist?{bondAssist:assist}:{}),...(s.riverTactics===1?{riverExposure:river,counterRiverExposure:counterRiver}:{}),...(frontierArcher&&hp>damage?{frontierVolley}:{}),...(modern?{matchup:special,leaderBonus,counterTerrain,counterMatchup,counterSupport,counterRally}:{}),...(s.pincerRules===1?{pincer,counterPincer}:{}),...(s.battlefieldRules===1?{highGround:high,counterHighGround:counterHigh,breach:modern&&siegeBreach(s,u,target,damage,hp-damage,engine)}:{}),...(fortDefense||counterFortDefense?{fortDefense,counterFortDefense}:{}),attackerHP:health(u),targetHP:hp-damage,remainingHP:health(u)-counter,cover,bonus,terrainDefense,support:allyFormation.strength,enemySupport:enemyFormation.strength,bondLevel:allyFormation.level,attack:a.attack,defense,rank:veteranRank(u,engine),targetRank:d?veteranRank(target,engine):0,xpGain:health(u)-counter>0?veteranAward(u,true,damage>=hp,engine)-veteranXP(u):0}
}
// A damaged human encampment can stand down before another costly fight.
// Only an explicit quoted order clears it: no spontaneous surrender, reward,
// discovery or XP. A lethal attack remains the better material reward.
// The visible quote and actual turn use the same Sprout pressure reader.
export function frontierPressureRisk(engine,s,map,u,tile=u?.tile){
 if(s.frontierPressure!==1||!u)return null;
 return pressureRisk(engine,s,map,tile===u.tile?u:{...u,tile},{geo:geometryOf(s),own:owners(s),known:knownTiles(s)})
}
export function frontierWithdrawal(engine,s,map,u,reachable=null){
 if(!u?.mp||resting(u)||!frontierPressureRisk(engine,s,map,u)?.armed)return null;
 const geo=geometryOf(s),own=owners(s),known=knownTiles(s),sites=frontierLiving(s),dist=reachable||travelPlan(engine,s,map,u.tile,{knownOnly:true,maxCost:u.mp}).dist;
 const safe=[...dist].filter(([k,cost])=>k!==u.tile&&cost<=u.mp&&known.has(k)&&!pressureRisk(engine,s,map,{...u,tile:k},{geo,own,known,sites})).sort((a,b)=>Number(own[b[0]]===0)-Number(own[a[0]]===0)||a[1]-b[1]||a[0]-b[0])[0];
 return safe?{type:'move',unit:u.id,tile:safe[0],knownOnly:true}:null
}
export function vaultGuardianOffer(s,map,key){
 const q=pendingFinds(s).find(v=>v.key===key),r=q&&ruinAdventure(s,q);
 if(!r?.rogue||r.markEarned||r.otherRoute||r.searched||r.encounter?.started)return null;
 return vaultOffer(s,map,q,{geo:geometryOf(s),known:knownTiles(s),own:owners(s),urban:urbanOccupiedTiles(s)});
}
export function frontierParleyOffer(engine,s,map,u,targetId){
 if(s.frontierParley!==1||s.victory||!u?.mp||!isMilitary(u)||resting(u)||health(u)<35)return null;
 const t=frontierVisible(s).find(t=>t.id===targetId&&t.type==='frontier-raider');
 if(!t||geometryOf(s).distance(u.tile,t.tile)!==1||t.cleared)return null;
 const p=attackPreview(s,map,u,frontierTarget(t),engine),d=frontierType(t);
 // Only offer a genuine tactical alternative to a nonlethal, costly strike.
 if(!p?.counter||p.targetHP<=0)return null;
 const gold=engine.runPolicy('frontier-parley',[t.hp,d.maxHP,d.gold]);
 if(!Number.isInteger(gold)||gold<=0||gold>=d.gold)return null;
 return {target:t.id,gold,cost:u.mp,avoided:p.counter,quote:[s.turn,u.id,u.tile,u.mp,health(u),t.id,t.tile,t.hp,gold,p.counter].join(':')};
}
function city(s,tile,name){return {id:s.nextId++,tile,name:name||(s.factionName?s.factionName+' '+(s.cities.length+1):s.regionalNames===1?regionalCityName(s,tile):CITY_NAMES[s.cities.length%CITY_NAMES.length]),pop:1,food:0,production:0,project:'scout',buildings:[],founded:s.turn,...(s.leaderId||s.arrival?.region?{heritage:cityHeritage(s.leaderId,s.arrival?.region)}:{})}}
// A long-lived, immutable explored list often survives many moves through
// known land. Verify its actual ordered data once, never a mutable draft,
// sparse/accessor array or a legacy list needing canonicalization.
const sortedExplored=new WeakSet();
function exploredContains(list,tile){
 let lo=0,hi=list.length-1;
 while(lo<=hi){const mid=(lo+hi)>>>1,v=list[mid];if(v===tile)return true;if(v<tile)lo=mid+1;else hi=mid-1}
 return false
}
export function reveal(s,tile,r,geo=geometryOf(s)){
 // The list stays in tile order, so new land is merged in rather than sorted again.
 const list=s.explored,ring=geo.around(tile,r),large=list.length>=2048&&Array.isArray(list)&&Object.isFrozen(list)&&Object.getPrototypeOf(list)===Array.prototype;
 let verified=large&&sortedExplored.has(list);
 if(!verified){
  let stable=large,last=-1;
  for(let k=0;k<list.length;k++){
   if(list[k]<=last){s.explored=[...new Set([...list,...ring])].sort((a,b)=>a-b);return}
   last=list[k];
   if(stable){const d=Object.getOwnPropertyDescriptor(list,k);stable=!!d&&Object.hasOwn(d,'value')&&Number.isSafeInteger(d.value)&&d.value>=0}
  }
  if(stable){sortedExplored.add(list);verified=true}
 }
 // Geometry supplies a sorted sight ring. A wholly explored ring changes
 // neither the list nor its identity, and needs no merge allocation.
 if(verified&&ring.every(k=>exploredContains(list,k)))return;
 const out=[];let i=0,j=0,fresh=false;
 while(i<list.length||j<ring.length){
  if(j>=ring.length||i<list.length&&list[i]<ring[j])out.push(list[i++]);
  else{if(i<list.length&&list[i]===ring[j])i++;else fresh=true;out.push(ring[j++])}
 }
 if(fresh)s.explored=out
}
function log(s,text){s.log=[{turn:s.turn,text},...s.log].slice(0,40)}
// A larger world arrives with its own size and starting places already worked out.
export function newWorld(seed=824199,world=null){const [start,...homes]=world?.starts||COMPACT_STARTS,names=world?homes.map((_,i)=>({name:'Rival '+(i+1)})):RIVALS;let s={seed,turn:1,directDiplomacy:true,nextId:1,cities:[],units:[],improvements:{},explored:[],sites:[],techs:[],research:'irrigation',science:0,gold:20,...(world?{world}:{}),rivals:names.map((r,i)=>({name:r.name,cities:[{tile:homes[i],pop:2}],tier:0,gold:10,treaty:false})),log:[],victory:'',score:14};s.cities.push(city(s,start,'Northstar'));s.units.push(unit(s,'scout',start),unit(s,'builder',start),unit(s,'settler',world?start:id(8,9)));s.traveler={anchor:s.units[0].id,charge:6,max:6,used:0};reveal(s,start,3);log(s,'The traveler is stranded in the ancient world. Northstar becomes home.');for(let j=0;j<s.rivals.length;j++)migrateRival(s,j);return sealDiplomacy(s)}
// New games begin before the first settlement; old timelines retain their original history.
export const originTile=s=>s.cities[0]?.tile??s.units.find(u=>u.type==='settler')?.tile??s.units[0]?.tile??s.world?.starts[0]??id(7,9)
// A legacy full roster had no spare patrons. Keep its original exception;
// a sixteen-ruler roster always has at least four independent patrons.
export const patronAvailable=(s,key)=>Object.hasOwn(LEADERS,key)&&rulerInRoster(s,key)&&(!ADDED_LEADERS.includes(key)||!s.scenario||[2,3,4,5].includes(s.scenario.rosterVersion))&&(!s.rivals.some(r=>r.leaderId===key)||!s.scenario?.expandedRoster&&s.rivals.filter(r=>r.leaderId).length>=LEGACY_LEADERS.length);
export function newLanding(seed=824199,options=null){
 // Historical rulers pulled into the same age by the fictional gateway.
 const config=options?scenarioSettings(options,REGIONS.map(r=>r.key)):null,arrival=arrivalForSeed(seed);
 if(config?.parallel===BROKEN_UNION&&!['normal','dense'].includes(config.cityStateDensity)){config.cityStateDensity='normal';config.cityStateStrength=1;}
 // Scenario normalization intentionally stays untouched; fresh v3–v5 worlds persist the roster marker here.
 if([3,4,5].includes(options?.rosterVersion))Object.assign(config,{rosterVersion:options.rosterVersion,expandedRoster:true});
 const roster=historicalRoster(seed,!!config?.expandedRoster,rnd,config?.rosterVersion);
 const world=config?.size?freeze(planWorld(config.size,seed,config.region==='random'?arrival.region:config.region,roster.slice(0,config.rivals))):null;
 const {distance,adjacent,around}=geometryOf({world}),s=clone(newWorld(seed,world)),start=s.world?.starts[0]??id(7,9);s.cities=[];s.units=[];s.research=null;s.score=0;s.landing=true;if(options?.singleCity===1)s.singleCity=1;if(options?.firstHour===1)s.firstHour=1;s.log=[];s.arrival=arrival;s.campaign={version:2,turnLimit:120};if(options?.tacticalRules===2)s.tacticalRules=2;if(options?.pincerRules===1)s.pincerRules=1;if(options?.frontierEncounters===1)s.frontierEncounters=1;if(options?.frontierEncounters===1&&options?.frontierStories===1)s.frontierStories=1;if(options?.frontierEncounters===1&&options?.frontierGuide===1)s.frontierGuide=1;if(options?.frontierEncounters===1&&options?.frontierParley===1)s.frontierParley=1;if(options?.riverNetworks===1&&options?.riverStories===1)s.riverStories=1;if(options?.regionalNames===1)s.regionalNames=1;if(options?.openingArtisans===2)s.openingArtisans=2;if(options?.foundingCouncil===1)s.foundingCouncil=1;if(options?.firstRuin===1&&options?.foundingCouncil===1)s.firstRuin=1;if(options?.unityRules===1)s.unityRules=1;if(options?.deliberateEconomy===1)s.deliberateEconomy=1;if(options?.urbanSites===1)s.urbanSites=1;if(options?.gearTreeMode===1)s.gearTreeMode=1;if(options?.equipmentMode===1||options?.gearTreeMode===1){s.equipmentMode=1;s.wearableLoot=1;if(options?.wearableBuilds===1)s.wearableBuilds=1;}if(options?.riverNetworks===1)s.riverNetworks=1;if(options?.regionalClimate===1)s.regionalClimate=1;if(options?.spacedGates===1)s.spacedGates=1;if(options?.relicRecharge===1)s.relicRecharge=1;if(options?.classicErrands===1)s.classicErrands=1;if(options?.fieldCare===1)s.fieldCare=1;if(options?.companionTravel===1)s.companionTravel=1;if(options?.pavedRoads===1)s.pavedRoads=1;if(options?.mountainPass===1)s.mountainPass=1;if(options?.fieldworks===1)s.fieldworks=1;if(options?.sanctuaryStar===1)s.sanctuaryStar=1;if(options?.guardianAid===1)s.guardianAid=1;if(options?.rareGear===1)s.rareGear=1;if(options?.peacefulRefit===1)s.peacefulRefit=1;if(options?.patternGear===1)s.patternGear=1;if(options?.worldsmith===1)s.worldsmith=1;s.researchInsights={};for(const r of s.rivals)r.researchInsights={};
 if(options?.frontierPressure===1&&s.frontierEncounters===1)s.frontierPressure=1;
 if(options?.frontierTactics===1&&s.frontierPressure===1)s.frontierTactics=1;
 if(options?.vaultGuardians===1&&s.frontierEncounters===1&&s.gearTreeMode===1)s.vaultGuardians=1;
 if(options?.caravanRescue===1&&s.gearTreeMode===1&&s.frontierEncounters===1)s.caravanRescue=1;
 if(options?.battlefieldRules===1&&tacticalRules(s)===2)s.battlefieldRules=1;
 if(options?.bondTactics===1&&tacticalRules(s)===2)s.bondTactics=1;
 if(options?.riverTactics===1&&s.riverNetworks===1&&tacticalRules(s)===2)s.riverTactics=1;
 const settler=unit(s,'settler',start),hero=unit(s,'traveler',start);
 s.units.push(settler,hero);
 for(let i=0;i<s.rivals.length;i++){const r=s.rivals[i],key=roster[i],l=LEADERS[key];r.leaderId=key;r.name=l.civilization;r.focus=l.focus;r.cities[0].name=l.capital;r.cities[0].heritage=cityHeritage(key);for(const u of r.units){if(signature(r,u.type)){u.variant=key;u.mp=movement(u)}}}
 if(options){
  const era=START_ERAS[config.era],level=DIFFICULTIES[config.difficulty];
  s.scenario=config;s.pace=config.pace;if(config.expandedArms===1)s.expandedArms=1;if(config.expandedWorks===1)s.expandedWorks=1;if(config.openingAdventure===1)s.openingAdventure=1;if(config.openingPace===1)s.openingPace=1;s.rivals=s.rivals.slice(0,config.rivals);
  if(config.region!=='random'){const region=REGIONS.find(r=>r.key===config.region);s.arrival={...s.arrival,region:region.key,name:region.name}}
  if(era.year!==null)s.arrival.year=era.year;
  const cutoff=ERAS.findIndex(e=>e.id===config.era);
  s.techs=cutoff>0?techCatalog(s).filter(t=>ERAS.findIndex(e=>e.id===t.era)<cutoff).map(t=>t.id):[];
  s.gold=level.gold;s.campaign={version:2,turnLimit:config.turnLimit*gamePace(s).turnScale,rivalGrace:level.grace*gamePace(s).turnScale,victory:config.victory};
  if(config.victory==='sandbox')s.campaign.freeplay=true;
  if(config.id==='frontier'){
   const world=campaignMap(s),r=s.rivals[0],dry=k=>!['water','mountain'].includes(world[k].terrain),
    near=adjacent(start).filter(k=>dry(k)&&s.rivals.every(q=>q.cities.every(c=>distance(c.tile,k)>1)));
   s.units.push(unit(s,'warrior',near[0]??start),unit(s,'archer',near[1]??start));
   r.war=true;r.warSince=s.turn;r.focus='military';
   const enemy=around(start,3).filter(k=>distance(start,k)>=2&&dry(k)&&s.rivals.every(q=>q.cities.every(c=>distance(c.tile,k)>1))).sort((a,b)=>distance(a,r.cities[0].tile)-distance(b,r.cities[0].tile)||distance(a,start)-distance(b,start)||a-b)[0];
   if(enemy!==undefined){r.units.push(unit(s,'warrior',enemy,r.cities[0].id));reveal(r,enemy,2,geometryOf(s))}
   else r.units.push(unit(s,'warrior',r.cities[0].tile,r.cities[0].id));
  }
  if(config.id==='gateway'&&s.spacedGates!==1)s.gateSites=gatewaySiteLayout(seed,campaignMap(s),s.world);
  if(config.id==='maritime'){
   const world=campaignMap(s),ports=world.filter(t=>!['water','mountain'].includes(t.terrain)&&s.rivals.every(r=>r.cities.every(c=>distance(c.tile,t.i)>=4))&&adjacent(t.i).some(k=>world[k].terrain==='water'));
   const value=t=>(t.terrain==='grass'?5:0)+adjacent(t.i).filter(k=>world[k].resource==='fish').length*4+adjacent(t.i).filter(k=>world[k].terrain==='grass').length-distance(start,t.i)*.3;
   const landing=ports.sort((a,b)=>value(b)-value(a)||a.i-b.i)[0];if(landing){settler.tile=hero.tile=landing.i;s.explored=[];reveal(s,landing.i,3)}
  }

  for(const r of s.rivals){r.techs=[...s.techs];r.tier=r.techs.length;r.research=null;r.gold=level.rivalGold}
 }
 if(s.riverNetworks===1)s.riverCradle=settler.tile;
 if(!s.gateSites){const base=campaignMap(s.riverNetworks===1?{...s,riverNetworks:undefined}:s);s.gateSites=s.spacedGates===1?spacedGateLayout(s,base,geometryOf(s),originTile(s),(a,b)=>rnd(seed+a*331)-rnd(seed+b*331),config?.id==='gateway'):openingSiteLayout(s,base);}
 if(config?.cityStateDensity&&config.cityStateDensity!=='off'){s.cityStates=planCityStates(s,campaignMap(s.riverNetworks===1?{...s,riverNetworks:undefined}:s),geometryOf(s),rnd);s.cityStatePacts=[];}
 if(options?.distinctSites===1&&![1,2].includes(options?.citylessContract))s.ruinSites=ensureDistinctSites(s).ruinSites;
 if(config&&config.id!=='gateway')s.campaign.gate=1;
 if(options?.culture===true)s.culture=initialCulture(true);if(options?.legendaryRoutes===1)s.legendaryRoutesVersion=1;if(options?.otherTraveller===1)s.otherTraveller={version:1,trust:0};const divergence=prepareParallelLanding(s,techCatalog(s),unit,settler.tile,{laws:options?.worldLaws===1});s.traveler={anchor:hero.id,charge:6,max:6,used:0};if([1,2].includes(options?.citylessContract)){prepareCityless(s,campaignMap(s),geometryOf(s),hero,unit,options.citylessContract);log(s,'Field expedition · Recover '+(options.citylessContract===2?'three':'two')+' guarded artifacts and return to the refuge before the field window closes.');initEquipment(s);return sealDiplomacy(s)}log(s,'The gate opens in '+s.arrival.name+', '+formatYear(s.arrival.year)+'. Find a home.');if(divergence)log(s,divergence.name+' · '+divergence.cause);if(urbanSitesEnabled(s))persistUrbanSites(s,campaignMap(s));initEquipment(s);return sealDiplomacy(s)
}
export function ensureHero(old){
 if(old.units.some(u=>u.type==='traveler')||old.heroIntroduced||old.landing)return old;
 const s=clone(old),t=travelerStatus(s),hero=unit(s,'traveler',t.tile??originTile(s));s.units.push(hero);
 s.traveler={anchor:hero.id,charge:t.charge,max:t.max,used:t.used};s.heroIntroduced=true;return freeze(s)
}
// Some discoveries need two others. `missingTechs` names what is still ahead.
export const techNeeds=t=>[t?.req,t?.also].filter(Boolean);
export const missingTechs=(s,t)=>techNeeds(t).filter(id=>!s.techs.includes(id));
const techInWorld=(s,t)=>!!t&&(!t.expandedArms||s.expandedArms===1)&&(!t.expandedWorks||s.expandedWorks===1)&&(!t.pavedRoads||s.pavedRoads===1)&&(!t.fieldworks||s.fieldworks===1);
export const availableTech=(s,t)=>techInWorld(s,t)&&!s.techs.includes(t.id)&&!missingTechs(s,t).length;
// A research plan is a prerequisite-ordered list, stored in immutable snapshots.
export const queuedResearch=s=>Array.isArray(s?.researchQueue)?s.researchQueue:[];
const byTech=techById;
export function researchPath(s,target,includePlan=true){
 if(!techInWorld(s,byTech(target)))return null;
 const known=new Set([...s.techs,...(includePlan?[s.research,...queuedResearch(s)]:[])].filter(Boolean)),visiting=new Set(),path=[];
 function add(id){if(known.has(id))return true;const t=byTech(id);if(!techInWorld(s,t)||visiting.has(id))return false;visiting.add(id);if(!techNeeds(t).every(add))return false;visiting.delete(id);known.add(id);path.push(id);return true}
 return add(target)?path:null
}
function startQueuedResearch(s){if(s.research&&!s.techs.includes(s.research))return;if(s.research)s.research=null;while(queuedResearch(s).length){const [next,...rest]=queuedResearch(s);s.researchQueue=rest;const q=byTech(next);if(q&&!s.techs.includes(next)&&availableTech(s,q)){s.research=next;return}}}
function selectResearch(s,target){const t=byTech(target);if(!t||!availableTech(s,t))return false;const old=queuedResearch(s).filter(id=>id!==target);s.research=target;if(old.length){s.researchQueue=[];for(const q of old){const path=researchPath(s,q);if(path)s.researchQueue=[...queuedResearch(s),...path]}}return true}
export function planResearch(s,target){const path=researchPath(s,target);if(!path?.length)return false;s.researchQueue=[...queuedResearch(s),...path];startQueuedResearch(s);return true}
export function researchPlanForecast(engine,s,rate,extra=[],max=240){
 let stock=s.science,turns=0;const out=[];
 for(const id of [s.research,...queuedResearch(s),...extra].filter(Boolean)){const t=byTech(id);if(!t||s.techs.includes(id))continue;const cost=researchQuote(engine,s,t).cost,estimate=researchEstimate(stock,rate,cost);
 if(estimate.turns===null||turns+estimate.turns>max){turns=max+1;out.push({tech:id,turns:null,cost});continue}
 turns+=estimate.turns;stock=stock+rate*estimate.turns-cost;out.push({tech:id,turns,cost})}
 return out
}
// World wonders are scarce worldwide. National infrastructure remains
// buildable once per civilization. Existing saves keep every legacy wonder.
export const WORLD_WONDERS=Object.freeze(Object.keys(PROJECTS).filter(k=>PROJECTS[k].worldWonder));
export function worldWonderHolder(s,key){
 if(!PROJECTS[key]?.worldWonder)return null;
 const local=s.cities.find(c=>c.buildings?.includes(key));if(local)return {city:local,rival:null};
 for(const [j,r] of s.rivals.entries()){const city=r.cities.find(c=>c.buildings?.includes(key));if(city)return {city,rival:j}}
 return null
}
export function observedWonderContenders(s,key){
 if(!PROJECTS[key]?.worldWonder)return [];
 const seen=new Set(s.explored);
 return s.rivals.flatMap(r=>r.cities.filter(c=>c.project===key&&seen.has(c.tile)).map(c=>({name:r.name,city:c.name,production:c.production||0})));
}
export const observedWonderRivals=(s,key)=>[...new Set(observedWonderContenders(s,key).map(q=>q.name))];
export function coastalCity(s,c,map=null){
 const world=map||campaignMap(s);return !!c&&geometryOf(s).adjacent(c.tile).some(k=>world[k].terrain==='water');
}
// The new site rules are opt-in; old snapshots never call the planner or
// acquire fields. All consumers, including CPU and forecasts, share this quote.
const urbanPlans=new WeakMap(),urbanLandCache=new WeakMap(),urbanPlanOrder=[],urbanLandOrder=[];
// Forecast copies never change charting, terrain, outlying rivals or neutral
// cities. A site's eligibility only changes when the local city structure
// changes. Network-aware mountain pass orders are deliberately excluded.
const forecastUrbanPlans=new WeakMap();
const hasPassOrder=c=>c.project==='mountain-pass'||queuedProjects(c).includes('mountain-pass');
function forecastUrbanKey(s){
 const entry=forecastUrbanPlans.get(s);
 if(!entry||entry.rivalPass||s.cities.some(hasPassOrder))return null;
 return JSON.stringify(s.cities.map(c=>[c.id,c.tile,c.pop,c.buildings,c.project,c.queue,c.passTile,c.buildingSites,c.siteReservations]));
}
function cacheUrban(map,order,key,value,limit=8){if(!map.has(key))order.push(key);map.set(key,value);while(order.length>limit)map.delete(order.shift());}
function preparedUrban(s,map,repairProtected=false,recordsOnly=false){
 if(!urbanSitesEnabled(s))return null;
 map??=campaignMap(s);const cached=Object.isFrozen(s)&&!repairProtected&&!recordsOnly?urbanPlans.get(s):null;if(cached?.map===map)return cached.plan;
 const forecastKey=!repairProtected?forecastUrbanKey(s):null,forecast=forecastKey===null?null:forecastUrbanPlans.get(s);
 if(forecast?.key===forecastKey&&forecast.map===map){if(forecast.full)return forecast.full;if(recordsOnly&&forecast.records)return forecast.records;}
 const own=owners(s),plan=prepareUrbanSitePlan(s,map,geometryOf(s),own,PROJECTS,{neutralCities:cityStates(s),repairProtected,recordsOnly,knownFor:g=>Array.isArray(g.explored)?knownTiles(g):new Set(),passOffer:(c,faction)=>{if(!faction)return mountainPassPlan(s,map,c,own);if(!s.rivals[faction-1]?.explored)return null;const p=rivalPerspective(s,faction-1);return mountainPassPlan(p,map,c,owners(p))}});
 if(Object.isFrozen(s)&&!repairProtected&&!recordsOnly){for(const view of plan.byId.values())freeze(view);cacheUrban(urbanPlans,urbanPlanOrder,s,{map,plan});}
 if(forecast){if(forecast.key!==forecastKey||forecast.map!==map){forecast.key=forecastKey;forecast.map=map;forecast.full=null;forecast.records=null;}forecast[recordsOnly?'records':'full']=plan;}
 return plan;
}
export function urbanCityPlan(s,map,c){return preparedUrban(s,map)?.byId.get('0:'+c.id)||null}
export function urbanConstructionOffer(s,map,c,key,mode='now'){
 if(!urbanSitesEnabled(s)||!sitePolicy(PROJECTS[key]))return {required:false,ready:true,site:null,reason:null};
 if(!c)return {required:true,ready:false,site:null,reason:'Choose an owned city'};
 map??=campaignMap(s);return urbanSiteOffer(s,map,geometryOf(s),owners(s),PROJECTS,c.id,key,{mode,prepared:preparedUrban(s,map)});
}
const siteRecord=r=>({key:r.key,tile:r.tile,slot:r.slot,span:r.span,kind:r.kind,...(r.protected?{protected:true}:{})});
function persistUrbanSites(s,map,repair=false,localOnly=!!s.factionName){
 if(!urbanSitesEnabled(s))return;
 const plan=preparedUrban(s,map,repair,true);for(const [faction,group] of [s,...s.rivals].entries()){if(localOnly&&faction)break;for(const c of group.cities){const v=plan.byId.get(faction+':'+c.id);if(!v)continue;c.buildingSites=v.built.map(siteRecord);c.siteReservations=v.reserved.map(siteRecord);c.everBuilt=[...new Set([...(c.everBuilt||[]),...c.buildings])]}}
}
function urbanNeedsRepair(s){return [s,...(s.factionName?[]:s.rivals)].some(q=>q.cities.some(c=>!Array.isArray(c.buildingSites)||!Array.isArray(c.siteReservations)||!Array.isArray(c.everBuilt)||c.buildingSites.length!==new Set(c.buildings).size||c.buildings.some(k=>!c.buildingSites.some(r=>r.key===k)||!c.everBuilt.includes(k))));}
const URBAN_ORDER_RECONCILE=new Set(['project','stop-program','repeat-project','queue-project','queue-remove','queue-up','settle','turn','attack','buy-buildings','demolish-building','opening-find']);
function urbanStructureChanged(a,b){const rows=s=>[s,...s.rivals].map(q=>q.cities.map(c=>[c.id,c.tile,c.pop,c.buildings]));return JSON.stringify(rows(a))!==JSON.stringify(rows(b));}
function keepUrbanReservation(s,c,key,offer){if(!urbanSitesEnabled(s))return;const pending=new Set([c.project,...queuedProjects(c)]);c.siteReservations=(c.siteReservations||[]).filter(r=>pending.has(r.key)&&r.key!==key);if(offer?.site)c.siteReservations.push(siteRecord(offer.site));}
export function urbanOccupiedTiles(s){
 if(!urbanSitesEnabled(s))return EMPTY_URBAN_LAND;let known=Object.isFrozen(s)?urbanLandCache.get(s):null;if(known)return known;known=new Set();for(const q of [s,...s.rivals])for(const c of q.cities)for(const r of [...(c.buildingSites||[]),...(c.siteReservations||[])])if(r.tile!==c.tile)known.add(r.tile);if(Object.isFrozen(s))cacheUrban(urbanLandCache,urbanLandOrder,s,known);return known;
}
const EMPTY_URBAN_LAND=new Set();
// Deliberate teardown of an ordinary local work. No refund or free construction,
// no cascade, no strategic landmark removal, no change to unmarked worlds.
function removeUrbanBuilding(s,map,c,key){
 c.everBuilt=[...new Set([...(c.everBuilt||[]),...c.buildings])];c.buildings=c.buildings.filter(k=>k!==key);c.buildingSites=(c.buildingSites||[]).filter(r=>r.key!==key);persistUrbanSites(s,map,true);
}
const DEMOLITION_YIELDS=['food','prod','gold','science','culture'];
function demolitionEconomy(engine,s,map){
 const snapshot=Object.isFrozen(s)?s:freeze(cloneState(s)),view=economyView(engine,snapshot,map),rows=snapshot.cities.map(c=>({id:c.id,...view.get(c)})),totals={food:0,prod:0,gold:0,science:extraScience(s,engine),culture:0};for(const r of rows)for(const k of DEMOLITION_YIELDS.slice(0,4))totals[k]+=r[k];
 if(s.culture)totals.culture=culturePerTurn(engine,s,rows.reduce((n,r)=>n+(r.program?.resource==='culture'?r.program.amount:0),0));return {view,rows,totals};
}
export function demolitionOffer(engine,s,map,cityId,key){
 const reject=reason=>({ready:false,reason,city:cityId,key});if(!urbanSitesEnabled(s)||s.factionName||s.landing||s.victory)return reject('Demolition is available only in a new district campaign');
 const c=s.cities.find(q=>q.id===cityId),p=PROJECTS[key];if(!c?.buildings.includes(key))return reject('Choose a completed city building');if(!ordinaryBuilding(key)||p.once)return reject('This permanent or strategic work cannot be demolished');
 const dependents=[...new Set([...c.buildings,c.project,...queuedProjects(c)].filter(k=>k!==key&&PROJECTS[k]?.buildingReq===key))];if(dependents.length)return reject('Required by '+dependents.map(k=>projectTitle(s,k)).join(', '));
 map??=campaignMap(s);const before=demolitionEconomy(engine,s,map),bplan=urbanCityPlan(s,map,c),site=bplan.built.find(r=>r.key===key),next=cloneState(s);persistUrbanSites(next,map);const target=next.cities.find(q=>q.id===cityId);removeUrbanBuilding(next,map,target,key);const after=demolitionEconomy(engine,next,map),aplan=urbanCityPlan(next,map,target),delta=Object.fromEntries(DEMOLITION_YIELDS.map(k=>[k,after.totals[k]-before.totals[k]]));
 let lostLand=0,gainedLand=0;for(let k=0;k<before.view.owner.length;k++){if(before.view.owner[k]===0&&after.view.owner[k]!==0)lostLand++;if(before.view.owner[k]!==0&&after.view.owner[k]===0)gainedLand++;}
 const routeDelta=after.view.network.routes.length-before.view.network.routes.length,affected=after.rows.filter(r=>{const a=before.rows.find(q=>q.id===r.id);return ['food','prod','gold','science'].some(k=>a[k]!==r[k])||a.program?.amount!==r.program?.amount}).map(r=>r.id),capacity={before:bplan.capacity,after:aplan.capacity,freeBefore:bplan.free,freeAfter:aplan.free,protectedBefore:bplan.overCapacity,protectedAfter:aplan.overCapacity};
 return {ready:true,reason:null,city:cityId,key,site:siteRecord(site),gold:0,refund:0,delta,routeDelta,lostLand,gainedLand,affected,capacity,turn:s.turn,project:c.project,queue:[...queuedProjects(c)],stored:c.production};
}
export const demolitionQuote=offer=>offer?.ready?JSON.stringify(offer):'';
function baseAvailableProject(s,c,p,map=null){
 const project=PROJECTS[p];
 if(singleCityEnabled(s)&&p==='settler')return false;
 // Programs are offered only by the explicit player chooser. Generic
 // historical AI/availability scans see them only when already selected.
 if(programOf(p))return c?.project===p&&programAvailable(s,c,p);
 return !!project&&project.type!=='hero'&&(!project.fieldCare||fieldCareEnabled(s))&&(!project.expandedWorks||s.expandedWorks===1)&&(!project.req||s.techs.includes(project.req))&&
  (project.type==='unit'||!c.buildings.includes(p))&&(!project.mountainPass||s.mountainPass===1&&mountainPassTargets(s,map||campaignMap(s),c).length>0)&&(!project.buildingReq||c.buildings.includes(project.buildingReq))&&(!project.coastal||coastalCity(s,c,map))&&!eraWorkBlock(s,c,p)&&
  (!project.worldWonder||!worldWonderHolder(s,p))&&
  (project.type!=='megaproject'||!s.cities.some(q=>q.buildings.includes(p)||q.id!==c.id&&(q.project===p||queuedProjects(q).includes(p))))
}
export function availableProject(s,c,p,map=null,mode=null){
 if(!baseAvailableProject(s,c,p,map))return false;
 if(!urbanSitesEnabled(s)||!sitePolicy(PROJECTS[p]))return true;
 return urbanConstructionOffer(s,map,c,p,mode||(c.project===p||queuedProjects(c).includes(p)?'current':'now')).ready;
}
// A blocked physical site is still a player's committed job. A governor or
// Watch idle scan may not erase it merely because it cannot finish today.
export function urbanBlockedProject(s,c,key,map=null){return !!(urbanSitesEnabled(s)&&sitePolicy(PROJECTS[key])&&(c.project===key||queuedProjects(c).includes(key))&&baseAvailableProject(s,c,key,map)&&!urbanConstructionOffer(s,map,c,key,'current').ready)}
export function urbanProjectBlock(s,c,key,map=null,planning=false){if(!urbanSitesEnabled(s)||!sitePolicy(PROJECTS[key])||!baseAvailableProject(s,c,key,map))return '';const q=urbanConstructionOffer(s,map,c,key,planning?'queue':'now');return q.ready?'':q.reason}
// Queues are optional in old immutable snapshots. Each order reserves a unique
// building/wonder, while units may be repeated. The shared turn reducer starts
// the next legal order without spending another turn or discarding overflow.
export const QUEUE_LIMIT=5;
export const queuedProjects=c=>Array.isArray(c?.queue)?c.queue:[];
export function canQueueProject(s,c,p,map=null){return !!c&&!programOf(p)&&queuedProjects(c).length<QUEUE_LIMIT&&baseAvailableProject(s,c,p,map)&&(!urbanSitesEnabled(s)||urbanConstructionOffer(s,map,c,p,'queue').ready)&&!eraWorkBlock(s,c,p,true)&&(PROJECTS[p].type==='unit'||c.project!==p&&!queuedProjects(c).includes(p))}
// A permanent calling is one commitment, not two mutually exclusive jobs.
// The same predicate is used by the card's replacement label and the reducer.
// It also repairs incompatible queued orders when promoting a saved old queue.
export function projectDisplacements(c,p){
 const group=PROJECTS[p]?.group;if(!group)return [];
 const same=k=>k!==p&&PROJECTS[k]?.group===group;
 return [...(same(c.project)?[{key:c.project,status:'under construction'}]:[]),...queuedProjects(c).filter(same).map(key=>({key,status:'queued'}))];
}
function selectProject(s,c,p,map=null,manual=false,siteOffer=null){
 if(!(manual&&programOf(p)?programAvailable(s,c,p):baseAvailableProject(s,c,p,map)))return false;
 const offer=urbanSitesEnabled(s)?siteOffer||urbanConstructionOffer(s,map,c,p,'now'):null;if(offer&&!offer.ready)return false;
 const queue=queuedProjects(c),displaced=new Set(projectDisplacements(c,p).filter(q=>q.status==='queued').map(q=>q.key));
 if(PROJECTS[p].type!=='unit'&&(queue.includes(p)||displaced.size))c.queue=queue.filter(k=>k!==p&&!displaced.has(k));
 c.project=p;keepUrbanReservation(s,c,p,offer);return true
}
export const repeatingProject=c=>PROJECTS[c?.repeatProject]?.type==='unit'?c.repeatProject:null;
function startQueued(s,c,map=null){
 if(c.project&&availableProject(s,c,c.project,map))return;
 // Invalid site capacity is a pause, not a reason to discard an existing
 // investment or queued job. Other genuinely obsolete rules keep old behavior.
 if(c.project&&urbanSitesEnabled(s)&&sitePolicy(PROJECTS[c.project])&&baseAvailableProject(s,c,c.project,map))return;
 c.project=null;keepUrbanReservation(s,c,null,null);
 while(queuedProjects(c).length){const [next,...rest]=queuedProjects(c);if(urbanSitesEnabled(s)&&sitePolicy(PROJECTS[next])&&baseAvailableProject(s,c,next,map)){const offer=urbanConstructionOffer(s,map,c,next,'current');if(!offer.ready)return;c.queue=rest;if(selectProject(s,c,next,map,false,offer))return;}else{c.queue=rest;if(selectProject(s,c,next,map))return;}log(s,c.name+' skipped unavailable '+(PROJECTS[next]?.name||'project')+'.')}
 const repeat=repeatingProject(c);if(repeat&&!selectProject(s,c,repeat,map)){delete c.repeatProject;log(s,c.name+' stopped repeat production: '+PROJECTS[repeat].name+' unavailable.')}
}
// In-progress effort is retained if another empire wins the race. Clean
// invalid active and queued orders before the next interaction; no popup.
function reconcileWorldWonders(s,map=null){
 for(const c of s.cities){
  const lost=k=>PROJECTS[k]?.worldWonder&&!c.buildings.includes(k)&&!!worldWonderHolder(s,k);
  const activeLost=c.project&&lost(c.project);
  if(activeLost){log(s,c.name+': '+PROJECTS[c.project].name+' finished elsewhere. Production retained.');c.project=null;}
  const lostQueued=queuedProjects(c).filter(lost);
  if(lostQueued.length){c.queue=queuedProjects(c).filter(k=>!lost(k));log(s,c.name+': '+lostQueued.map(k=>PROJECTS[k].name).join(', ')+' removed from the queue; finished elsewhere.');}
  if(activeLost&&(queuedProjects(c).length||repeatingProject(c)))startQueued(s,c,map);
 }
}
export function projectCost(engine,s,key){const base=pacedCost(engine,s,PROJECTS[key].cost,'production');return s?.deliberateEconomy===1&&ordinaryBuilding(key)?engine.runPolicy('deliberate-building-cost',base):base}
// Pure Sprout contract shared by individual purchases and every quote. Old
// installed rule sources predate this word, so retain their historical price.
export function rushPrice(engine,s,c){
 if(!PROJECTS[c?.project]||programOf(c.project))return 0;
 const target=projectCost(engine,s,c.project),fallback=Math.max(0,(target-c.production)*2);
 try{const value=engine.runPolicy('rush-price',[target,c.production]);return Number.isFinite(value)&&value>=0?Math.ceil(value):fallback}catch{return fallback}
}

export function queueForecast(engine,c,rate,max=120,s=null){const result=[];let stock=c.production,turn=0;for(const p of [c.project,...queuedProjects(c)].filter(Boolean)){if(!PROJECTS[p])continue;if(programOf(c.project))return [c.project,...queuedProjects(c)].filter(Boolean).map(project=>({project,turns:null,standing:project===c.project}));let complete=false;for(;turn<max;){turn++;const [done,next]=engine.run('production',[stock,rate,projectCost(engine,s,p)]);if(done){stock=next;complete=true;break}if(next<=stock||!Number.isFinite(next)){turn=max;break}stock=next}result.push({project:p,turns:complete?turn:null})}return result}
export function owners(s){
 // One finished snapshot has one set of borders. A changing draft is always read afresh.
 if(!Object.isFrozen(s))return readOwners(s);
 let own=ownerMaps.get(s);if(!own)ownerMaps.set(s,own=readOwners(s));return own
}
// Most orders move a unit and leave every border alone. A signature also
// remembers the exact grid dimensions: equal tile counts do not imply equal
// geography. Frozen city lists (especially other rulers during planning)
// reuse their part of the signature instead of walking every rival again.
const recentOwners=new Map(),frozenBorderGroups=new WeakMap(),ownerFingerprints=new WeakMap();
// An order-independent candidate fingerprint. It only avoids comparisons;
// every possible match still needs exact tile-for-tile equality.
const ownerTerm=(tile,faction)=>Math.imul(tile+1,0x9e3779b1)^Math.imul(faction+1,0x85ebca6b);
function borderGroup(cities){
 let key=frozenBorderGroups.get(cities);if(key!==undefined)return key;
 let stable=Object.isFrozen(cities);key='';
 for(let i=0;i<cities.length;i++){
  const c=cities[i],buildings=c.buildings;
  const pull=c.pop*3+(buildings?.includes('monument')?4:0);
  if(!Number.isInteger(c.tile)||!Number.isFinite(c.pop)||!Number.isFinite(pull))return null;
  key+=c.tile+','+pull+';';
  // Do not identity-cache shallow-frozen drafts or dynamic getters; only
  // immutable own data used by border pull is relevant.
  if(stable){
   const fixed=(o,k)=>{const d=Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')};
   stable=!!(fixed(cities,i)&&Object.isFrozen(c)&&fixed(c,'tile')&&fixed(c,'pop')&&fixed(c,'buildings')&&Array.isArray(buildings)&&Object.isFrozen(buildings));
   if(stable)for(let j=0;j<buildings.length;j++)if(!fixed(buildings,j)){stable=false;break}
  }
 }
 if(stable)frozenBorderGroups.set(cities,key);return key
}
function readOwners(s){
 const {w,h,n,around,distance}=geometryOf(s),groups=[s.cities,...s.rivals.map(r=>r.cities)],order=s.factionOrder;
 const facts=groups.map(borderGroup),valid=facts.every(x=>x!==null)&&(!order||(Array.isArray(order)&&order.length===groups.length&&order.every(Number.isFinite)));
 const key=valid?w+'x'+h+'|'+JSON.stringify(order??null)+'|'+facts.join('|'):null,cached=recentOwners.get(key);
 if(cached!==undefined)return cached;
 const own=new Array(n).fill(-1),best=new Float64Array(n).fill(-Infinity),rank=g=>order?order[g]:g;let fingerprint=0;
 for(let g=0;g<groups.length;g++)for(const c of groups[g]){
  const pull=c.pop*3+(c.buildings?.includes('monument')?4:0);
  for(const k of around(c.tile,2)){const val=pull-distance(c.tile,k)*3;if(val>best[k]||val===best[k]&&rank(g)<rank(own[k])){best[k]=val;if(own[k]!==g){if(own[k]>=0)fingerprint^=ownerTerm(k,own[k]);fingerprint^=ownerTerm(k,g);own[k]=g}}}
 }
 // Growth often changes the pull but not one border. Hand back the same map then,
 // so whatever was worked out from it still counts.
 let kept=null;for(const q of recentOwners.values())if(q.length===n&&ownerFingerprints.get(q)===fingerprint){let k=0;while(k<n&&q[k]===own[k])k++;if(k===n){kept=q;break}}
 kept??=Object.freeze(own);ownerFingerprints.set(kept,fingerprint);if(key!==null){recentOwners.set(key,kept);if(recentOwners.size>24)recentOwners.delete(recentOwners.keys().next().value)}return kept
}
// Does this known tile still look out on unknown land? Answered one tile at a time,
// and remembered for as long as the explored land stays the same.
const frontiers=new WeakMap();
export function frontier(s,sight){
 const list=s.explored,kept=Object.isFrozen(list)?frontiers.get(list):null;if(kept?.[sight])return kept[sight];
 const {n,around}=geometryOf(s),seen=knownTiles(s),edge=new Uint8Array(n),looksOut=k=>(edge[k]||(edge[k]=around(k,sight).some(q=>!seen.has(q))?1:2))===1;
 if(Object.isFrozen(list)){if(kept)kept[sight]=looksOut;else frontiers.set(list,{[sight]:looksOut})}return looksOut
}
// Land yields are pure, so one small table per rule source answers them at once.
const landTables=new WeakMap();
function tileOutput(engine,s,t,kind){
 let table=landTables.get(engine);const source=engine.source;if(!table||table.source!==source)landTables.set(engine,table={source,values:new Map()});
 const irrigation=s.techs.includes('irrigation')?1:0,bank=kind==='farm'&&riverBank(t),key=t.terrain+'|'+t.resource+'|'+(kind||'')+'|'+irrigation+(bank?'|river':'');let v=table.values.get(key);
 if(!v){v=engine.run('tile-yield',[t.terrain,t.resource,kind||'',irrigation]);if(kind==='timber')v=engine.runPolicy('timber-yield',v);if(bank)v=engine.runPolicy('river-farm-yield',v);table.values.set(key,v)}
 return v
}
export function yields(engine,s,map,tile){return tileOutput(engine,s,map[tile],s.improvements[tile])}
export const WORLDVIEWS={plural:'Pluralism',spiritual:'Spiritual tradition',secular:'Secular humanism',atheist:'Atheism',agnostic:'Agnosticism'}
export const VALUES={inquiry:['Inquiry','+1 science per city',3],stewardship:['Stewardship','+1 food per city',0],craft:['Craft','+1 production per city',1],exchange:['Exchange','+1 gold per city',2],solidarity:['Solidarity','+2 cohesion per turn',-1]}
export const CLAIMS={rain:['Lucky stones guarantee rain',false,'The rainfall log shows no relationship.',0],stars:['Stars guarantee military victory',false,'Battle outcomes contradict the prediction.',1],soil:['Soil moisture affects crop growth',true,'Crop observations support the claim.',0],shade:['Shade slows food spoilage',true,'Storage observations support the claim.',0]}
export const RELICS={astrolabe:['Ancient astrolabe','+1 science per city',3],vessel:['Seed vessel','+1 food per city',0],gear:['Bronze mechanism','+1 production per city',1],seal:['Merchant seal','+1 gold per city',2]}
export const society=s=>s.society??{worldview:null,values:[],cohesion:60,claim:null,throne:0}
export const pantheonStrength=s=>normalizePantheonStrength(s.scenario?.pantheonStrength);
export const pantheonOf=s=>Object.hasOwn(PANTHEONS,s.society?.pantheon)?s.society.pantheon:null;
export function pantheonCityBonus(s,map,c,key=pantheonOf(s),own=owners(s),engine=null){return pantheonBonus(key,pantheonStrength(s),map,geometryOf(s).around(c.tile,1),own,engine)}
export function pantheonPreview(s,map,key,own=owners(s),engine=null){
 return s.cities.reduce((total,c)=>pantheonCityBonus(s,map,c,key,own,engine).map((v,i)=>total[i]+v),[0,0,0,0])
}
export function bestPantheon(s,map,focus='balanced',engine=null){
 const weights=({growth:[4,1,1,1],industry:[1,4,1,1],commerce:[1,1,4,1],science:[1,1,1,4],wonders:[1,4,1,2],military:[1,4,2,1],expansion:[3,2,2,1]})[focus]||[2,2,2,2],own=owners(s);
 return Object.keys(PANTHEONS).map(key=>({key,value:pantheonPreview(s,map,key,own,engine).reduce((a,v,i)=>a+v*weights[i],0)})).sort((a,b)=>b.value-a.value||a.key.localeCompare(b.key))[0]?.key;
}

export function throneLevel(s){const pop=s.cities.reduce((n,c)=>n+c.pop,0),megas=s.cities.flatMap(c=>c.buildings).filter(k=>PROJECTS[k]?.type==='megaproject').length;return s.techs.includes('electricity')&&megas>=2?3:megas>=1?2:pop>=3||s.cities.length>=2?1:0}
export const THRONES=[['Founders’ shelter','Found a city'],['Timber hall','Reach three population or two cities'],['Stone palace','Complete a megaproject'],['Council of ages','Discover electricity and complete two megaprojects']]
function societyYields(engine,s,base){const b=society(s),v=s.unityRules===1?[...engine.runPolicy('unity-city-yield',[...base,b.cohesion])]:[...base];if(s.unityRules!==1){if(b.cohesion>=85)v[1]++;else if(b.cohesion<=35)v[0]=Math.max(0,v[0]-1)}for(const key of b.values){const idx=VALUES[key]?.[2];if(idx>=0)v[idx]++}for(const key of s.relics||[]){const idx=RELICS[key]?.[2];if(idx>=0)v[idx]++}if(b.claim?.tested){const q=CLAIMS[b.claim.key];if(q?.[1])v[q[3]]++;else{v[1]=Math.max(0,v[1]-1);v[3]=Math.max(0,v[3]-2)}}return v}
function examine(b){if(!b.claim||b.claim.tested)return false;b.claim={...b.claim,tested:true};return true}
function advanceSociety(s){const b=society(s);if(!s.society)return;s.society={...b,values:[...b.values],claim:b.claim?{...b.claim}:null};const next=s.society;if(next.claim&&!next.claim.tested&&s.turn-next.claim.adopted>=3){examine(next);log(s,'Evidence: '+CLAIMS[next.claim.key][2])}next.cohesion=Math.max(0,Math.min(100,next.cohesion+(next.values.includes('solidarity')?2:0)+(s.leaderId==='ashoka'?1:0)-(next.claim?.tested&&!CLAIMS[next.claim.key][1]?3:0)))}
export const WORK_POLICIES=Object.freeze({balanced:{name:'Balanced',w:[2,1.3,1]},growth:{name:'Food',w:[4,.8,.5],district:'Agricultural quarter',building:'granary',art:0},industry:{name:'Industry',w:[.8,4,.5],district:'Craft quarter',building:'workshop',art:1},commerce:{name:'Trade',w:[1,.9,4],district:'Market quarter',building:'market',art:2},science:{name:'Science',w:[2,1.3,1],district:'Scholars’ quarter',building:'library',art:3}});
export function cityDistrict(c){const role=WORK_POLICIES[c.workPolicy];return c.pop>=3&&role?.district&&c.buildings.includes(role.building)?role:null}
export function districtBonus(engine,s,c,worked){
 const role=cityDistrict(c);if(!role)return [0,0,0,0];
 const count=(...kinds)=>worked.filter(k=>kinds.includes(s.improvements[k])).length;
 return engine.runPolicy('district-yield',[role.art,count('farm'),count('mine','timber'),count('trade'),+c.buildings.includes('academy'),+c.buildings.includes('press')]);
}
export function cityPolicyPreview(engine,s,map,c,key,view=null){
 if(!Object.hasOwn(WORK_POLICIES,key))return null;
 const read=view?.state===s&&view.engine===engine&&view.map===map?view:null,own=read?.owner||owners(s),
  next={...c,workPolicy:key},network=read?.network||domesticNetwork(s,map,own),supply=supplyNetwork(engine,s,map,own),before=read?read.get(c):economy(engine,s,map,c,own,s.turn+1,supply,network),after=(c.workPolicy||'balanced')===key?before:economy(engine,s,map,next,own,s.turn+1,supply,network);
 return {delta:['food','prod','gold','science'].map(k=>after[k]-before[k]),district:cityDistrict(next),bonus:districtBonus(engine,s,next,after.worked)};
}
export function nextGrowth(engine,c,food,s=null){
 if(c.pop>=12)return [12,engine.runPolicy('mature-food',[food,c.food])];
 const factor=gamePace(s).growth,[pop,stock]=factor===1?engine.run('growth',[food,c.food,c.pop]):engine.runPolicy('campaign-paced-growth',[food,c.food,c.pop,factor]);return [Math.min(12,pop),stock];
}
export const TREATY_TYPES=Object.freeze({
 standard:{name:'Open trade',description:'Basic trade agreement. Navigation adds gold.'},
 commerce:{name:'Merchant accord',description:'Markets increase trade income.'},
 knowledge:{name:'Scholarly exchange',description:'Libraries increase shared scientific knowledge.'},
 provision:{name:'Grain compact',description:'Granaries increase imported food.'},
 resources:{name:'Resource accord',description:'Exchange actual grain, fish, ore and gems. Imports fill shortages; exports earn gold.'}
});
export const activeTreaty=r=>!!(r?.treaty&&!r.war&&!r.defeated&&!r.unavailable);
export const treatyKind=r=>Object.hasOwn(TREATY_TYPES,r?.tradeType)?r.tradeType:'standard';
export function treatyYield(engine,s,c,kind){
 if(kind==='resources')return [0,0,0,0]; // calculated once for the entire supply network
 const args=[Object.hasOwn(TREATY_TYPES,kind)?kind:'standard',+s.techs.includes('navigation'),+c.buildings.includes('market'),+c.buildings.includes('library'),+c.buildings.includes('granary')];
 if(engine?.source?.includes('treaty-yield :'))return engine.run('treaty-yield',args);
 const [k,nav,market,library,granary]=args;
 return k==='commerce'?[0,0,2+nav+market,0]:k==='knowledge'?[0,0,1+nav,1+library]:k==='provision'?[2+granary,0,1+nav,0]:[0,0,2+nav,0]
}
// Resource access follows the actual territory, not an artificial inventory.
// A builder connects a deposit; a coastal city can land fish from adjacent water.
// Treaties exchange access, not physical goods that need per-turn management.
export const SUPPLY_TYPES=Object.freeze(['grain','fish','ore','gems']);
const resourceImprovement={grain:'farm',ore:'mine',gems:'trade'};
export const connectsResource=(resource,kind)=>!!resourceImprovement[resource]&&resourceImprovement[resource]===kind;
export function resourceConnected(s,map,tile,own=owners(s)){
 const t=map[tile],faction=own[tile];if(!t?.resource||faction<0)return false;
 const cities=faction===0?s.cities:s.rivals[faction-1]?.cities||[];
 return t.resource==='fish'?cities.some(c=>geometryOf(s).distance(c.tile,tile)<=1):s.improvements[tile]===resourceImprovement[t.resource]
}
export function resourceStocks(s,map,own=owners(s)){
 const groups=[s.cities,...s.rivals.map(r=>r.cities)],stocks=groups.map(()=>[0,0,0,0]);
 for(const t of map){const faction=own[t.i],i=SUPPLY_TYPES.indexOf(t.resource);
  if(faction<0||i<0||!groups[faction]?.length)continue;
  if(resourceConnected(s,map,t.i,own))stocks[faction][i]++;
 }
 return stocks
}
const supplyPartners=s=>s.rivals.flatMap((r,j)=>activeTreaty(r)&&treatyKind(r)==='resources'?[j]:[]);
function supplyAccess(stocks,partners){
 const local=stocks[0],imports=local.map((n,i)=>+(!n&&partners.some(j=>stocks[j+1][i]>0)));
 const exports=partners.reduce((n,j)=>n+local.filter((v,i)=>v>0&&!stocks[j+1][i]).length,0);
 return {imports,exports}
}
const supplyRule=(engine,s,imports,exports,pacts)=>engine.runPolicy('resource-treaty-yield',[...imports,exports,pacts,+s.techs.includes('navigation')]);
export function supplyNetwork(engine,s,map,own=owners(s)){
 const partners=supplyPartners(s);if(!partners.length)return null;
 const stocks=resourceStocks(s,map,own),{imports,exports}=supplyAccess(stocks,partners);
 return supplyRule(engine,s,imports,exports,partners.length)
}
export const marketRoadLimit=s=>s?.pavedRoads===1&&s.techs.includes(PAVED_ROADS.id)?8:6;
// Domestic routes are derived from the current immutable geography and actual
// infrastructure. A minimum spanning forest avoids earning gold on redundant
// triangular routes. Pathfinding uses only known, owned, passable land.
export function domesticNetwork(s,map,own=owners(s)){
 const cities=[...s.cities].sort((a,b)=>a.id-b.id),railway=cities.some(c=>c.buildings.includes('railway')),market=c=>c.buildings.includes('market'),port=c=>c.buildings.includes('harbor'),counts={},seaCounts={};
 const routes=[];
 const {n:N,distance,adjacent}=geometryOf(s);
 if(cities.length<2||(!railway&&!cities.some(market)&&cities.filter(port).length<2))return {routes,counts,railway};
 const known=knownTiles(s),passes=s.mountainPass===1?new Set(cities.filter(c=>c.buildings.includes('mountain-pass')&&adjacent(c.tile).includes(c.passTile)&&map[c.passTile]?.terrain==='mountain'&&own[c.passTile]===0&&known.has(c.passTile)).map(c=>c.passTile)):null,legal=passes?.size?k=>own[k]===0&&known.has(k)&&map[k]?.terrain!=='water'&&(map[k]?.terrain!=='mountain'||passes.has(k)):k=>own[k]===0&&known.has(k)&&!['water','mountain'].includes(map[k]?.terrain);
 const limit=railway?9:marketRoadLimit(s),candidates=[];
 for(let i=0;i<cities.length-1;i++){
  const a=cities[i];if(!legal(a.tile)||!cities.slice(i+1).some(b=>(railway||market(a)||market(b))&&distance(a.tile,b.tile)<=limit&&legal(b.tile)))continue;
  const d=new Int16Array(N).fill(-1),prev=new Int16Array(N).fill(-1),queue=[a.tile];d[a.tile]=0;
  for(let n=0;n<queue.length;n++){const k=queue[n];if(d[k]>=limit)continue;for(const q of adjacent(k)){if(d[q]>=0||!legal(q))continue;d[q]=d[k]+1;prev[q]=k;queue.push(q)}}
  for(let j=i+1;j<cities.length;j++){const b=cities[j],length=d[b.tile];if(length<1||!(railway||market(a)||market(b)))continue;
   const tiles=[b.tile];for(let k=b.tile;k!==a.tile;){k=prev[k];tiles.push(k)}tiles.reverse();
   candidates.push({from:a.id,to:b.id,tiles,length,kind:railway?'rail':'road'})
  }
 }
 // A sea lane starts and ends at actual harbors; intermediate hexes must
 // be explored navigable water. Neutral waters are legal, foreign waters not.
 const ports=cities.filter(c=>port(c)&&legal(c.tile)),sea=k=>known.has(k)&&own[k]<=0&&map[k]?.terrain==='water';
 const light=c=>c.buildings.includes('lighthouse'),portLimit=(a,b)=>light(a)||light(b)?16:10;
 for(let i=0;i<ports.length-1;i++){
  const a=ports[i],others=ports.slice(i+1).filter(b=>distance(a.tile,b.tile)<=portLimit(a,b));if(!others.length)continue;
  const limit=others.some(b=>light(a)||light(b))?16:10,d=new Int16Array(N).fill(-1),prev=new Int16Array(N).fill(-1),queue=[];
  for(const k of adjacent(a.tile))if(sea(k)){d[k]=1;prev[k]=a.tile;queue.push(k)}
  for(let j=0;j<queue.length;j++){const k=queue[j];if(d[k]>=limit-1)continue;for(const q of adjacent(k)){if(d[q]>=0||!sea(q))continue;d[q]=d[k]+1;prev[q]=k;queue.push(q)}}
  for(const b of others){
   const end=adjacent(b.tile).filter(k=>d[k]>0&&d[k]+1<=portLimit(a,b)).sort((x,y)=>d[x]-d[y]||x-y)[0];if(end===undefined)continue;
   const tiles=[b.tile,end];for(let k=end;k!==a.tile;){k=prev[k];tiles.push(k)}tiles.reverse();
   candidates.push({from:a.id,to:b.id,tiles,length:tiles.length-1,kind:'sea'})
  }
 }
 const parents=new Map(cities.map(c=>[c.id,c.id]));
 function root(k){while(parents.get(k)!==k)k=parents.get(k);return k}
 const impedance=r=>r.length*(r.kind==='sea'?.8:r.kind==='rail'?.65:1);
 candidates.sort((a,b)=>impedance(a)-impedance(b)||a.length-b.length||a.from-b.from||a.to-b.to||a.kind.localeCompare(b.kind));
 for(const route of candidates){const a=root(route.from),b=root(route.to);if(a===b)continue;parents.set(b,a);routes.push(route);for(const k of [route.from,route.to]){counts[k]=(counts[k]||0)+1;if(route.kind==='sea')seaCounts[k]=(seaCounts[k]||0)+1}}
 // The shortest working sea lane, even where a road already joins the same cities.
 const lane=candidates.find(r=>r.kind==='sea');
 return {routes,counts,railway,...(lane?{lane}:{}),...(Object.keys(seaCounts).length?{seaCounts}:{})};
}
// Only owned, charted peaks with a legal possible road exit can host a pass.
export function mountainPassTargets(s,map,c,own=null){
 if(s.mountainPass!==1||!c)return [];
 const {adjacent}=geometryOf(s),peaks=adjacent(c.tile).filter(k=>map[k]?.terrain==='mountain');if(!peaks.length)return [];
 own??=owners(s);const known=knownTiles(s),road=k=>own[k]===0&&known.has(k)&&!['water','mountain'].includes(map[k]?.terrain),occupied=new Set(s.cities.filter(q=>q.id!==c.id&&q.buildings.includes('mountain-pass')).map(q=>q.passTile));
 return peaks.filter(k=>own[k]===0&&known.has(k)&&!occupied.has(k)&&adjacent(k).some(q=>q!==c.tile&&road(q))).sort((a,b)=>a-b)
}
// At most six hypothetical peaks. Prefer new actual links, then shorter real
// paths, then a stable tile ID. Completion writes the chosen location once.
export function mountainPassPlan(s,map,c,own=null,baseline=null){
 if(s.mountainPass!==1||!c)return null;
 own??=owners(s);const choices=mountainPassTargets(s,map,c,own);if(!choices.length)return null;
 const before=baseline||domesticNetwork(s,map,own),length=n=>n.routes.reduce((v,r)=>v+r.length,0),oldLength=length(before);
 if(s.cities.length<2||!s.cities.some(q=>q.buildings.includes('market')||q.buildings.includes('railway')))return {tile:choices[0],links:0,shorter:0};
 const options=choices.map(tile=>{const next={...s,cities:s.cities.map(q=>q.id===c.id?{...q,passTile:tile,buildings:[...q.buildings,'mountain-pass']}:q)},network=domesticNetwork(next,map,own);return {tile,links:Math.max(0,network.routes.length-before.routes.length),shorter:network.routes.length===before.routes.length?Math.max(0,oldLength-length(network)):0}});
 return options.sort((a,b)=>b.links-a.links||b.shorter-a.shorter||a.tile-b.tile)[0]
}
// Quote the extra actual connected links for the research adviser; no
// candidate is simulated unless the current world can actually use the tech.
export function pavedRoadOpportunity(s,map){
 if(!availableTech(s,PAVED_ROADS)||s.cities.length<2||s.cities.some(c=>c.buildings.includes('railway'))||!s.cities.some(c=>c.buildings.includes('market')))return 0;
 const own=owners(s),before=domesticNetwork(s,map,own),after=domesticNetwork({...s,techs:[...s.techs,PAVED_ROADS.id]},map,own);
 return Math.max(0,after.routes.length-before.routes.length);
}
export function domesticBonus(engine,network,c){
 const n=network.counts[c.id]||0,sea=network.seaCounts?.[c.id]||0,land=n-sea;
 const a=land?[...engine.runPolicy('domestic-yield',[land,+network.railway])]:[0,0,0,0];
 if(sea)a[2]+=engine.runPolicy('maritime-link-yield',[sea,+c.buildings.includes('lighthouse')]);return a;
}
function rememberDomesticTrade(old,s,map){
 if(s.factionName||s.cities.length<2||s.domesticTrade&&(s.maritimeTrade||s.cities.filter(c=>c.buildings.includes('harbor')).length<2))return;
 const now=domesticNetwork(s,map),routes=now.routes;if(!routes.length)return;
 const before=domesticNetwork(old,map),previous=before.routes;
 const remember=(field,first,oldRoutes)=>{
  if(s[field]||!first)return;
  const a=s.cities.find(c=>c.id===first.from),b=s.cities.find(c=>c.id===first.to);
  s[field]={turn:oldRoutes.length?null:s.turn,from:a.name,to:b.name,tile:a.tile,kind:first.kind};
  if(!oldRoutes.length)log(s,a.name+' and '+b.name+' are connected by a domestic '+first.kind+' route.');
 };
 remember('domesticTrade',routes.find(r=>r.kind!=='sea'),previous.filter(r=>r.kind!=='sea'));
 // Trade takes the cheapest network, so a sea lane beside a road earns nothing extra.
 // It is still a sea lane that two harbors opened, and the milestone counts it.
 remember('maritimeTrade',now.lane,before.lane?[before.lane]:[]);
}
export function supplyFacts(s,map,j,own=owners(s),stocks=resourceStocks(s,map,own)){
 if(!s.rivals[j]||s.rivals[j].defeated||s.rivals[j].war||s.rivals[j].unavailable)return null;
 const local=stocks[0],foreign=stocks[j+1],others=supplyPartners(s).filter(x=>x!==j);
 const previous=supplyAccess(stocks,others),next=supplyAccess(stocks,[...others,j]),marginal=next.imports.map((v,i)=>v-previous.imports[i]);
 return {marginal,imports:SUPPLY_TYPES.filter((k,i)=>marginal[i]),shared:SUPPLY_TYPES.filter((k,i)=>!local[i]&&foreign[i]>0&&previous.imports[i]),exports:SUPPLY_TYPES.filter((k,i)=>local[i]>0&&!foreign[i])}
}
export function supplyOffer(engine,s,map,j,own=owners(s),stocks=resourceStocks(s,map,own)){
 const facts=supplyFacts(s,map,j,own,stocks);if(!facts)return null;
 const perCity=supplyRule(engine,s,facts.marginal,facts.exports.length,1);
 return {...facts,perCity,total:perCity.map(v=>v*s.cities.length)}
}
export function treatyIncome(engine,s,c,supply=null){
 const total=supply?[...supply]:[0,0,0,0];for(const r of s.rivals)if(activeTreaty(r)&&treatyKind(r)!=='resources'){const v=treatyYield(engine,s,c,treatyKind(r));for(let i=0;i<4;i++)total[i]+=v[i]}return total
}
export function treatyReport(engine,s,kind,map=null,j=null,own=null,stocks=null){
 if(kind==='resources')return map&&Number.isInteger(j)?(supplyOffer(engine,s,map,j,own||owners(s),stocks||undefined)?.total||[0,0,0,0]):[0,0,0,0];
 const total=[0,0,0,0];for(const c of s.cities){const v=treatyYield(engine,s,c,kind);for(let i=0;i<4;i++)total[i]+=v[i]}return total
}
export const treatyChoice=focus=>focus==='commerce'?'commerce':focus==='science'?'knowledge':focus==='growth'||focus==='expansion'?'provision':'standard';
// Negotiating partners disclose aggregate connected supplies, not unexplored map
// locations. All actual choices, the governor and the CPU use the same values.
export function bestTreaty(engine,s,map,j,focus='balanced',own=owners(s)){
 const r=s.rivals[j];if(!r||r.war||r.defeated||r.unavailable||!activeTreaty(r)&&!r.cities.some(c=>s.explored.includes(c.tile)))return null;
 const stocks=resourceStocks(s,map,own),preferred=treatyChoice(focus);
 return Object.keys(TREATY_TYPES).filter(kind=>!activeTreaty(r)||kind!==treatyKind(r)).map(kind=>{
  const total=treatyReport(engine,s,kind,map,j,own,stocks);
  return {kind,total,score:engine.runPolicy('treaty-value',[focus,...total])}
 }).sort((a,b)=>b.score-a.score||Number(b.kind===preferred)-Number(a.kind===preferred)||a.kind.localeCompare(b.kind))[0]
}
export const renegotiateReady=(s,r)=>activeTreaty(r)&&s.turn>=(r.tradeSince??0)+5;
function rememberResourceAccord(s,r,kind){
 if(kind!=='resources')return;
 s.resourceAccord??={turn:s.turn,partner:r.name};
 r.resourceAccord??={turn:s.turn,partner:playerFactionName(s)};
}
// Armistice terms are a single visible quote. A losing side can buy time;
 // either side is bound by the same treaty window. No hidden random rolls.
export const truceRemaining=(s,r)=>Math.max(0,(r?.peaceUntil||0)-s.turn);
export const warReady=(s,r)=>!!(r&&!r.unavailable&&!r.defeated&&!r.war&&!truceRemaining(s,r)&&r.cities.some(c=>s.explored.includes(c.tile)));
const diplomaticStrength=f=>(f.units||[]).filter(isMilitary).reduce((n,u)=>n+health(u)/100,0)+f.cities.length;
export function armisticeOffer(engine,s,r){
 if(!r?.war||r.defeated||r.unavailable)return null;
 const duration=Math.max(0,s.turn-(r.warSince??s.turn-8));
 const edge=Math.max(0,Math.ceil(diplomaticStrength(r)-diplomaticStrength(s)));
 const cost=Math.max(0,Math.min(60,Math.round(engine.runPolicy('armistice-cost',[edge,duration])-4*vowWord(engine,s))));
 return {cost,duration,ready:s.gold>=cost,expires:s.turn+15};
}
// Earn golden ages through actual achievements, not the calendar or routine
// button clicks. Old saves grandfather their current achievements without a
// windfall; the same state transition works for rivals, forecasts and forks.
export const GOLDEN_MILESTONES=Object.freeze({
 expansion:'Establish two cities',network:'Establish four cities',
 builders:'Complete a megaproject',monuments:'Complete three megaprojects',
 exchange:'Sign a treaty',gateway:'Return from another world',
 classical:'Discover Writing and Masonry',industry:'Discover Steam power and Metallurgy',
 connection:'Discover Electricity and Radio'
});
export function goldenFacts(s){
 const wonders=s.cities.reduce((n,c)=>n+(c.buildings||[]).filter(k=>PROJECTS[k]?.type==='megaproject').length,0),
  techs=s.techs||[],has=(...keys)=>keys.every(k=>techs.includes(k));
 return Object.entries({expansion:s.cities.length>=2,network:s.cities.length>=4,builders:wonders>=1,monuments:wonders>=3,
  exchange:s.rivals.some(activeTreaty),gateway:!!s.expeditions?.length,classical:has('writing','masonry'),
  industry:has('steam','metallurgy'),connection:has('electricity','radio')}).filter(([,v])=>v).map(([k])=>k)
}
export function goldenAgeStatus(s){
 const earned=s.goldenAge?.earned||[];
 return {remaining:Math.max(0,(s.goldenAge?.until||0)-s.turn),earned,known:earned.length?earned.map(x=>x.id):goldenFacts(s)};
}
export const goldenAgeActive=(s,turn=s.turn+1)=>(s.goldenAge?.until||0)>=turn;
function awardGoldenAge(engine,s,before){
 const existing=s.goldenAge,earned=existing?.earned||before.map(id=>({id,turn:null})),known=new Set(earned.map(x=>x.id)),fresh=goldenFacts(s).filter(id=>!known.has(id));
 if(!fresh.length){if(!existing&&earned.length)s.goldenAge={until:0,earned};return}
 const until=Math.min(s.turn+10,Math.max(s.turn,Math.round(engine.runPolicy('golden-age-end',[s.turn,existing?.until||0,fresh.length]))));
 s.goldenAge={until,earned:[...earned,...fresh.map(id=>({id,turn:s.turn}))]};
 log(s,'Golden age · '+fresh.map(id=>GOLDEN_MILESTONES[id]).join(' · ')+' · '+(until-s.turn)+' turns.');
}
// A settlement always works its centre. Player pins reserve citizen slots;
 // remaining workers follow the existing city priority, including under governors.
export const workerSlots=c=>Math.min(c.pop,5);
export function workableTiles(s,map,c,own=owners(s)){return geometryOf(s).adjacent(c.tile).filter(k=>own[k]===0&&map[k]?.terrain!=='mountain')}
export function pinnedTiles(s,map,c,own=owners(s)){const legal=new Set(workableTiles(s,map,c,own));return [...new Set(Array.isArray(c.pinnedTiles)?c.pinnedTiles:[])].filter(k=>legal.has(k)).slice(0,workerSlots(c))}
export function workTilePreview(engine,s,map,c,tile){const own=owners(s),pins=pinnedTiles(s,map,c,own);if(!workableTiles(s,map,c,own).includes(tile))return null;const removing=pins.includes(tile);if(!removing&&pins.length>=workerSlots(c))return null;const next={...c,pinnedTiles:removing?pins.filter(k=>k!==tile):[...pins,tile]},before=economy(engine,s,map,c,own),after=economy(engine,s,map,next,own);return {pinned:!removing,tiles:after.worked,delta:['food','prod','gold','science'].map(k=>after[k]-before[k])}}
export function projectBenefit(engine,s,map,c,key,view=null){
 const p=PROJECTS[key];if(!p||!['building','megaproject'].includes(p.type)||!availableProject(s,c,key,map,'now'))return null;
 const read=view?.engine===engine&&view.state===s&&view.map===map?view:null,own=read?.owner||owners(s),affected=p.type==='megaproject'||p.nation||['market','harbor','lighthouse','mountain-pass'].includes(key)?s.cities:[c],beforeNetwork=read?.network||domesticNetwork(s,map,own),pass=p.mountainPass?mountainPassPlan(s,map,c,own,beforeNetwork):null,
  next={...s,cities:s.cities.map(q=>q.id===c.id?{...q,buildings:[...q.buildings,key],...(pass?{passTile:pass.tile}:{})}:q)},sum=[0,0,0,0],afterNetwork=domesticNetwork(next,map,own),supply=supplyNetwork(engine,s,map,own);let changed=0;
 for(const q of affected){const a=read?read.get(q):economy(engine,s,map,q,own,s.turn+1,supply,beforeNetwork),b=economy(engine,next,map,next.cities.find(x=>x.id===q.id),own,s.turn+1,supply,afterNetwork);if(['food','prod','gold','science'].some(k=>b[k]!==a[k]))changed++;['food','prod','gold','science'].forEach((k,i)=>sum[i]+=b[k]-a[k])}
 if(key==='observatory')sum[3]+=gateScience(next,engine)-gateScience(s,engine);
 return {delta:sum,scope:['market','harbor','lighthouse','mountain-pass'].includes(key)?Math.max(1,changed):affected.length,...(pass?{pass}:{})}
}
function developmentYield(engine,s,map,c,worked,base,has,mega){
 const storehouse=has('storehouse'),academy=has('academy'),hospice=has('hospice'),
       steelworks=has('steelworks'),mint=mega('mint'),broadcast=mega('broadcast');
 if(!(storehouse||academy||hospice||steelworks||mint||broadcast))return base;
 return engine.runPolicy('development-yield',[
  ...base,storehouse,storehouse?worked.filter(k=>s.improvements[k]==='farm').length:0,
  academy,has('library'),hospice,c.pop,steelworks,
  steelworks?worked.filter(k=>map[k].resource==='ore'&&s.improvements[k]==='mine').length:0,
  has('foundry'),mint,has('market'),mint?s.rivals.filter(r=>r.treaty&&!r.war&&!r.defeated).length:0,broadcast
 ]);
}
const cityVowGift=(engine,s,map,c,worked,kind)=>vowGiftYield(engine,s,map,c,worked,geometryOf(s).adjacent(c.tile),s.rivals.filter(activeTreaty).length,isMilitary,kind);
export function economy(engine,s,map,c,own=owners(s),atTurn=s.turn+1,supply=supplyNetwork(engine,s,map,own),network=domesticNetwork(s,map,own)){const {adjacent,around}=geometryOf(s);const weights=(WORK_POLICIES[c.workPolicy]||WORK_POLICIES.balanced).w,value=v=>v.reduce((n,x,i)=>n+x*weights[i],0);let tiles=around(c.tile,1).filter(k=>own[k]===0&&map[k].terrain!=='mountain');let pins=pinnedTiles(s,map,c,own);let ranked=tiles.filter(k=>k!==c.tile&&!pins.includes(k)).map(k=>[k,yields(engine,s,map,k)]).sort((a,b)=>value(b[1])-value(a[1])||a[0]-b[0]);let worked=[c.tile,...pins,...ranked.slice(0,workerSlots(c)-pins.length).map(x=>x[0])];let total=[1,2,1];for(let k of worked){let v=yields(engine,s,map,k);for(let j=0;j<3;j++)total[j]+=v[j]}let has=x=>c.buildings.includes(x)?1:0;let trade=treatyIncome(engine,s,c,supply);let nums=engine.run('city-yield',[...total,c.pop,has('granary'),has('workshop'),has('market'),has('library'),trade[2]]);nums=[nums[0]+trade[0],nums[1]+trade[1],nums[2],nums[3]+trade[3]];let mega=x=>s.cities.some(q=>q.buildings.includes(x))?1:0;let vicinity=adjacent(c.tile);let boosted=engine.run('adjacency-yield',[...nums,has('granary')?vicinity.filter(k=>s.improvements[k]==='farm').length:0,has('workshop')?vicinity.filter(k=>['mine','timber'].includes(s.improvements[k])).length:0,has('market')?vicinity.filter(k=>s.improvements[k]==='trade').length:0,has('library')?vicinity.filter(k=>map[k].terrain==='mountain').length:0]);let adjusted=engine.run('mega-yield',[...boosted,mega('canal'),mega('greatlibrary'),mega('aqueduct'),mega('railway'),mega('powergrid')]);if(has('foundry')||has('press')||has('waterworks')||mega('archive'))adjusted=engine.runPolicy('era-yield',[...adjusted,has('foundry'),worked.filter(k=>map[k].resource==='ore'&&s.improvements[k]==='mine').length,has('press'),has('library'),has('waterworks'),c.pop,mega('archive')]);adjusted=developmentYield(engine,s,map,c,worked,adjusted,has,mega);if(mega('observatory'))adjusted=[...adjusted.slice(0,3),engine.runPolicy('observatory-yield',[adjusted[3],has('academy')])];const gardens=mega('gardens'),pyramid=mega('pyramid');if(gardens||pyramid)adjusted=engine.runPolicy('world-wonder-yield',[...adjusted,gardens,pyramid,gardens?worked.filter(k=>s.improvements[k]==='farm').length:0,has('monument')]);if(cityDistrict(c)){const bonus=districtBonus(engine,s,c,worked);adjusted=adjusted.map((n,i)=>n+bonus[i])}if(has('harbor')){const fish=vicinity.filter(k=>own[k]===0&&map[k].terrain==='water'&&map[k].resource==='fish').length,port=engine.runPolicy('harbor-yield',[fish,has('lighthouse')]);adjusted=adjusted.map((n,i)=>n+port[i])}if(network.counts[c.id]){const bonus=domesticBonus(engine,network,c);adjusted=adjusted.map((n,i)=>n+bonus[i])}if(hasEraWorks(s,c)){const works=eraWorksYield(engine,s,map,c,{near:vicinity,own,links:network.counts[c.id]||0,military:isMilitary});adjusted=adjusted.map((n,i)=>n+works[i])}adjusted=societyYields(engine,s,adjusted);if(goldenAgeActive(s,atTurn))adjusted=engine.runPolicy('golden-age-yield',adjusted);const promised=vowGift(s,atTurn);if(promised){const bonus=cityVowGift(engine,s,map,c,worked,promised.kind);adjusted=adjusted.map((n,i)=>n+bonus[i])}if(c.id===s.cities[0]?.id&&(s.expeditions||[]).length)adjusted=engine.runPolicy('artifact-yield',[...adjusted,...expeditionLegacy(s)]);const bonuses=leaderYields(engine,s,map,c,adjacent,network);adjusted=adjusted.map((n,i)=>n+bonuses[i]);if(pantheonOf(s)){const local=pantheonCityBonus(s,map,c,pantheonOf(s),own,engine);adjusted=adjusted.map((n,i)=>n+local[i])}if(s.cityStatePacts?.length){const gift=cityStateYield(s,c,engine);adjusted=adjusted.map((n,i)=>n+gift[i])}adjusted=applyCivicBonuses(engine,s,c,adjusted);if(s.harvestCrisis)adjusted=[harvestFood(engine,s,c,adjusted[0],atTurn),...adjusted.slice(1)];if(s.romanCrisis)adjusted=romanYield(engine,s,c,adjusted,atTurn);if(s.worldLaw)adjusted=worldLawYield(engine,s,c,map,worked,vicinity,adjusted);const program=programOf(c.project)&&programOutput(engine,s,c,c.project,adjusted[1]);const result={food:adjusted[0],prod:adjusted[1],gold:adjusted[2],science:adjusted[3],worked};if(program){if(program.resource==='gold')result.gold+=program.amount;else if(program.resource==='science')result.science+=program.amount;result.program=program}return result}
// The UI reads the same immutable snapshot from HUD, city list, research
// and construction previews. Retain only that snapshot's derived rows;
// speculative mutable forecasts continue to use the exact uncached reducer.
export function economyView(engine,state,map){
 if(!Object.isFrozen(state))throw Error('Economy view requires an immutable snapshot');
 const owner=Object.freeze(owners(state)),network=freeze(domesticNetwork(state,map,owner)),rows=new Map(),priorities=new Map();let source=engine.source,supply=supplyNetwork(engine,state,map,owner);
 function refresh(){if(engine.source!==source){source=engine.source;rows.clear();priorities.clear();supply=supplyNetwork(engine,state,map,owner)}}
 const view=Object.freeze({engine,state,map,owner,network,get(city){
  refresh();
  if(!state.cities.includes(city))return economy(engine,state,map,city,owner,state.turn+1,supply,network);
  if(!rows.has(city))rows.set(city,freeze(economy(engine,state,map,city,owner,state.turn+1,supply,network)));
  return rows.get(city)
 },priority(city,key){
  refresh();if(!state.cities.includes(city))return cityPolicyPreview(engine,state,map,city,key,view);
  if(!priorities.has(city))priorities.set(city,new Map());
  const byPriority=priorities.get(city);if(!byPriority.has(key))byPriority.set(key,freeze(cityPolicyPreview(engine,state,map,city,key,view)));return byPriority.get(key)
 }});return view
}
const victoryKeys=['conquest','celestial','federation','gateway','heritage'];
const victoryNames=['Conquest victory','Celestial victory','Federation victory','Gateway victory','Heritage victory'];
// The Gateway stages of a campaign that has them, counted from the state.
export function gatewayStages(engine,s,map){
 if(!staged(s))return null;const {distance}=geometryOf(s),home=originTile(s),sites=map.filter(t=>t.site).map(t=>t.i),plan=gatewayPlan(engine,s,sites,distance,home),counts=s.cities.length>1?domesticNetwork(s,map).counts:{};
 const goals=stageGoals(engine,s,{plan,distance,home,linked:s.cities.filter(c=>counts[c.id]).length}),done=stagesDone(s);
 return {plan,goals,done,available:sites.length>0,stages:GATE_STAGES.map((q,i)=>({...q,goals:goals[i],done:i<done,turn:s.campaign.stages?.[i]??null,open:i===done}))}
}
// A visited gate Atlas can bring back, once the network stands.
export const restoreOpen=s=>staged(s)&&stagesDone(s)===2;
export const canRestoreGate=(s,tile)=>restoreOpen(s)&&!restoredGates(s).includes(tile)&&(s.attunedGates||[]).includes(tile)&&(s.expeditions||[]).some(e=>e.world===dimensionFor(s,tile)?.id);
const campaignFacts=(s,map)=>({
 cities:s.cities.length,totalRivals:s.rivals.length,rivalsLeft:s.rivals.filter(r=>!r.defeated).length,
 celestial:s.cities.some(c=>c.buildings.includes('celestial')),wonders:new Set(s.cities.flatMap(c=>c.buildings).filter(k=>PROJECTS[k]?.type==='megaproject')).size,
 techs:s.techs.length,prestige:s.score||0,treaties:s.rivals.filter(r=>r.treaty&&!r.defeated&&!r.war).length,gold:s.gold,navigation:s.techs.includes('navigation'),
 worlds:new Set((s.expeditions||[]).map(e=>e.world)).size,gateTarget:Math.min((s.scenario?.id==='gateway'&&Array.isArray(s.gateSites))?6:3,map.filter(t=>t.site).length),gatewayScenario:s.scenario?.id==='gateway'&&Array.isArray(s.gateSites),stages:staged(s)?stagesDone(s):null
});
function campaignFlags(engine,f){
 const flags=engine.runPolicy('campaign-goals',[f.cities,f.rivalsLeft,f.celestial,f.wonders,f.techs,f.prestige,f.treaties+Math.max(0,3-f.totalRivals),f.gold,f.navigation,f.worlds,f.gateTarget]);
 if(f.stages!=null)return flags.map((v,i)=>i===3?f.stages>=GATE_STAGES.length:v);
 return f.gatewayScenario?flags.map((v,i)=>i===3?!!engine.runPolicy('gateway-campaign-goal',[f.cities,f.techs,f.worlds,f.gateTarget]):v):flags;
}
// Full Marathon is not a short victory sprint. Focused scenarios and Standard
// retain their original targets; military conquest remains possible at any turn.
export function campaignVictoryEarliest(s){
 return s.campaign?.version===2&&paceKey(s)==='marathon'&&(!s.campaign.victory||s.campaign.victory==='all')?Math.ceil((s.campaign.turnLimit||480)/4):0
}
export function canContinueCampaign(s){
 return !!s?.cities?.length&&!!s.victory&&!s.victory.startsWith('Defeat')&&(s.victory.includes('victory')||s.victory==='A rival claims the era')
}
// A rival's own cities and discoveries, measured by the player's goals.
const rivalFlags=(engine,s,r)=>campaignFlags(engine,{cities:r.cities.length,totalRivals:3,rivalsLeft:3,celestial:r.cities.some(c=>c.buildings.includes('celestial')),wonders:new Set(r.cities.flatMap(c=>c.buildings).filter(k=>PROJECTS[k]?.type==='megaproject')).size,techs:r.techs?.length||0,prestige:r.score||0,treaties:0,gold:0,navigation:false,worlds:0,gateTarget:0});
const standings=(engine,s,map)=>[{by:0,flags:campaignFlags(engine,campaignFacts(s,map)),prestige:s.score||0,ready:s.techs.includes('electricity')},...s.rivals.flatMap((r,j)=>r.defeated||!r.cities.length?[]:[{by:j+1,flags:rivalFlags(engine,s,r),prestige:r.score||0,ready:!!r.techs?.includes('electricity')}])];
export function campaignProgress(engine,s,map){
 const f=campaignFacts(s,map),goal=(label,value,target)=>({label,value,target,done:value>=target});
 if(s.campaign?.version!==2)return [
  {name:'Conquest',goals:[goal('Rival civilizations defeated',3-f.rivalsLeft,3)]},
  {name:'Celestial',goals:[goal('Cities',f.cities,3),goal('Celestial Atlas',Number(f.celestial),1)]},
  {name:'Prestige',goals:[goal('Cities',f.cities,3),goal('Technologies',f.techs,4),goal('Prestige',f.prestige,140)]}
 ].map(p=>({...p,complete:p.goals.every(g=>g.done)}));
 const paths=[
  {name:'Conquest',description:'Unite the map under one civilization.',goals:[goal('Rivals defeated',f.totalRivals-f.rivalsLeft,f.totalRivals)]},
  {name:'Celestial',description:'Finish the Celestial Atlas and chart the heavens.',goals:[goal('Cities',f.cities,3),goal('Celestial Atlas',Number(f.celestial),1)]},
  {name:'Federation',description:'Prosper through peaceful commerce and diplomacy.',goals:[goal('Cities',f.cities,3),goal('Active treaties',f.treaties,Math.min(3,f.totalRivals)),goal('Gold reserves',f.gold,180),goal('Navigation',Number(f.navigation),1)]},
  {name:'Gateway',description:'Atlas returns with discoveries from the worlds beyond.',goals:[goal('Cities',f.cities,f.gatewayScenario?2:3),goal('Technologies',f.techs,5),goal('Other worlds explored',f.worlds,Math.max(1,f.gateTarget))],unavailable:!f.gateTarget},
  {name:'Heritage',description:'Build a civilization of lasting wonders.',goals:[goal('Cities',f.cities,3),goal('Unique megaprojects',f.wonders,4),goal('Technologies',f.techs,5),goal('Prestige',f.prestige,180)]}
 ];
 const gate=gatewayStages(engine,s,map);if(gate)paths[3]={name:'Gateway',description:'Restore the ancient circle in three stages.',stages:gate.stages,goals:gate.stages.flatMap(q=>q.goals.map(g=>q.done?{...g,value:g.target,done:true}:q.open?g:{...g,value:0,done:false})),unavailable:!gate.available};
 const rule=victoryRule(engine,s);if(rule)return claimProgress(s,paths,rule,standings(engine,s,map));
 const flags=campaignFlags(engine,f);return paths.map((p,i)=>({...p,unavailable:p.unavailable||(s.campaign.victory&&s.campaign.victory!=='all'&&s.campaign.victory!==victoryKeys[i]),complete:flags[i]&&(!s.campaign.victory||s.campaign.victory==='all'||s.campaign.victory===victoryKeys[i])}))
}
// The same cards, with who claims each goal and when that would end the game.
function claimProgress(s,paths,rule,all){
 return paths.map((p,i)=>{
  const key=PATHS[i],unavailable=p.unavailable||!!s.campaign.victory&&s.campaign.victory!=='all'&&s.campaign.victory!==key,met=all[0].flags[i]&&!unavailable;if(!i)return {...p,unavailable,complete:met};
  const claim=s.campaign.claims?.[key],rival=all.slice(1).filter(q=>q.flags[i]).sort((a,b)=>b.prestige-a.prestige)[0];
  return {...p,unavailable,met,complete:!!claim&&claim.by===0&&s.turn>=claimWins(rule,claim),goals:[...p.goals,...(p.goals.some(g=>g.label===rule.tech.name)?[]:[{label:rule.tech.name,value:Number(all[0].ready),target:1,done:all[0].ready}]),{label:'Campaign turn',value:s.turn,target:rule.opens,done:s.turn>=rule.opens}],
   ...(claim&&!unavailable?{claim:{by:claim.by,name:claimant(s,claim.by),wins:claimWins(rule,claim)}}:{}),...(rival&&!unavailable?{rival:{name:claimant(s,rival.by),prestige:rival.prestige}}:{})}
 })
}
export function campaignOutcome(engine,s,map){
 if(s.campaign?.freeplay)return '';
 const f=campaignFacts(s,map);
 if(s.campaign?.version===2&&victoryRule(engine,s)){
  if(campaignFlags(engine,f)[0]&&(!s.campaign.victory||s.campaign.victory==='all'))return victoryNames[0];
  const won=claimedVictory(engine,s);if(won)return won.by===0?victoryNames[won.index]:'A rival claims the era';
  if(s.turn>=s.campaign.turnLimit)return s.score>Math.max(...s.rivals.filter(r=>!r.defeated).map(r=>r.score||0),0)?'Prestige victory · Era completed':'A rival claims the era';
 }else if(s.campaign?.version===2){
  const flags=campaignFlags(engine,f),winner=flags.findIndex((v,i)=>v&&(!s.campaign.victory||s.campaign.victory==='all'||s.campaign.victory===victoryKeys[i]));
  if(winner>=0)return victoryNames[winner];
  if(s.turn>=(s.campaign.rivalGrace||0)&&s.rivals.some(r=>r.victory))return 'A rival claims the era';
  if(s.turn>=s.campaign.turnLimit)return s.score>Math.max(...s.rivals.filter(r=>!r.defeated).map(r=>r.score||0),0)?'Prestige victory · Era completed':'A rival claims the era';
 }else{
  if(f.rivalsLeft===0)return 'Conquest victory';
  if(f.cities>=3&&f.celestial)return 'Celestial victory';
  if(f.prestige>=140&&f.cities>=3&&f.techs>=4)return 'Prestige victory';
  if(s.rivals.some(r=>r.victory)||s.turn>=100)return 'A rival claims the era';
 }
 return '';
}
// What ended a game, told only from what its save records. A rival that met a goal
// carries the mark; the goal is named only if that rival's own cities show it.
export function endingFacts(s){
 const text=s.victory||s.campaign?.achieved||'';if(!text)return null;
 if(!s.victory&&s.campaign.result)return s.campaign.result;
 const base={text,turn:s.turn,kind:text.startsWith('Defeat')?'defeat':text.includes('victory')?'won':'rival'};if(base.kind!=='rival')return base;
 const r=s.rivals.find(r=>r.victory);
 if(r){
  const has=k=>r.cities.some(c=>c.buildings.includes(k)),wonders=new Set(r.cities.flatMap(c=>c.buildings).filter(k=>PROJECTS[k]?.type==='megaproject')).size;
  const path=typeof r.victory==='string'?pathName(r.victory):r.cities.length<3?null:has('celestial')?'Celestial':s.campaign?.version===2?wonders>=4?'Heritage':null:(r.score||0)>=140?'Prestige':null;
  return {...base,rival:r.name,path}
 }
 if(s.turn>=(s.campaign?.turnLimit||100)){const top=s.rivals.filter(r=>!r.defeated).sort((a,b)=>(b.score||0)-(a.score||0))[0];return {...base,limit:true,...(top?{rival:top.name,prestige:top.score||0}:{})}}
 return base
}
export function endingText(q){
 if(!q||q.kind!=='rival')return '';
 if(q.limit)return 'Time ran out on turn '+q.turn+(q.rival?'. '+q.rival+' had the highest prestige, '+q.prestige:'')+'.';
 return q.rival?q.path?q.rival+' reached the '+q.path+' goal on turn '+q.turn+'.':q.rival+' reached a victory goal on turn '+q.turn+'. This save does not record which one.':'The era ended on turn '+q.turn+'. This save does not record which rival, or how.'
}
// The displayed total remains the authoritative stored score; with custom
// Sprout rules or an older saved snapshot, show the difference explicitly.
export function scoreBreakdown(s){
 const rows=[
  {label:'Cities',count:s.cities.length,rate:12},
  {label:'Population',count:s.cities.reduce((a,c)=>a+c.pop,0),rate:2},
  {label:'Technologies',count:s.techs.length,rate:6},
  {label:'Wonders',count:s.cities.flatMap(c=>c.buildings).filter(p=>PROJECTS[p]?.type==='megaproject').length,rate:20},
  {label:'Treaties',count:s.rivals.filter(r=>r.treaty).length,rate:5}
 ].map(({label,count,rate})=>({label,detail:count+' × '+rate,points:count*rate}));
 rows.push({label:'Fulfilled vows',points:vowRenown(s)});
 const difference=(s.score||0)-rows.reduce((n,r)=>n+r.points,0);
 if(difference)rows.push({label:'Saved or custom rule adjustment',points:difference});
 return rows;
}
export function score(engine,s){return engine.run('civic-score',[s.cities.length,s.cities.reduce((a,c)=>a+c.pop,0),s.techs.length,s.cities.flatMap(c=>c.buildings).filter(p=>PROJECTS[p]?.type==='megaproject').length,s.rivals.filter(r=>r.treaty).length])+vowRenown(s)}
// Crossing around one known hostile melee unit costs one extra move.
// Entry into the guard ring and retreat out of it are still ordinary moves.
// Build only bounded local edges, never scan the map by hostile/hex pairs.
const guardRead=new WeakMap(),dryGuardTile=t=>t&&t.terrain!=='water'&&t.terrain!=='mountain';
function guardCrossings(s,map){
 if(tacticalRules(s)!==2||!s.rivals.some(r=>r.war&&!r.defeated))return null;
 const frozen=Object.isFrozen(s),old=frozen&&guardRead.get(s);if(old&&old.map===map)return old.edges;
 const geo=geometryOf(s),seen=knownTiles(s),edges=new Map();
 for(const r of s.rivals)if(r.war&&!r.defeated)for(const u of r.units||[]){
  if(u.type==='traveler'||MILITARY[u.type]?.range!==1||health(u)<=0||!seen.has(u.tile)||!dryGuardTile(map[u.tile]))continue;
  const ring=geo.adjacent(u.tile).filter(k=>dryGuardTile(map[k]));
  for(let i=0;i<ring.length;i++)for(let j=i+1;j<ring.length;j++){
   const a=ring[i],b=ring[j];if(geo.distance(a,b)!==1)continue;
   if(!edges.has(a))edges.set(a,new Set());if(!edges.has(b))edges.set(b,new Set());edges.get(a).add(b);edges.get(b).add(a);
  }
 }
 if(frozen)guardRead.set(s,{map,edges});return edges;
}
export const guardedCrossing=(s,map,from,to)=>guardCrossings(s,map)?.get(from)?.has(to)??false;
export function guardedRouteCount(s,map,from,route){
 const edges=guardCrossings(s,map);if(!edges||!route)return 0;
 let n=0,previous=from;for(const tile of route){if(edges.get(previous)?.has(tile))n++;previous=tile}return n;
}
// The route search, reducer and projected enemy moves all quote the same
// edge. Cache terrain-only travel inputs; guard surcharge belongs to the edge.
export function travelCostReader(engine,s,map){
 const edges=guardCrossings(s,map),costs=[{},{}],sailing=s.techs.includes('sailing'),rail=s.cities.some(c=>c.buildings.includes('railway'));
 const terrainCost=(_from,to)=>{
  const terrain=map[to].terrain,road=terrainRoad(s,map,to,rail,terrain),known=costs[road?1:0];
  const ford=!road&&riverChannel(map[to]),key=ford?terrain+'|ford':terrain;return known[key]??=(ford?engine.runPolicy('river-ford-cost',engine.run('travel',[terrain,road,sailing])):engine.run('travel',[terrain,road,sailing]));
 };
 // Peacetime and historical snapshots don't pay a per-edge guard lookup.
 if(!edges?.size)return terrainCost;
 return (from,to)=>{const base=terrainCost(from,to);return base>=99?base:base+(edges.get(from)?.has(to)?1:0)};
}
// One path-search implementation serves manual travel, previews and automation.
// Use a stable heap instead of sorting the complete frontier on every visit.
// It searches only as far as it is asked to: a nearby answer on a wide world
// never has to walk the whole continent.
export function travelPlan(engine,s,map,from,{to=null,maxCost=Infinity,knownOnly=false,maxEdge=Infinity}={}){
 const {n:N,adjacent}=geometryOf(s),seen=knownOnly?knownTiles(s):null,cost=travelCostReader(engine,s,map);
 // A normal move explores a handful of hexes, even on a Huge world. Use
 // sparse state for bounded searches and tiny known regions, while retaining
 // dense indexed storage for full routes. The heap and its tie-break stay exact.
 const sparse=N>2000&&(Number.isFinite(maxCost)&&maxCost<=12||seen&&seen.size<=64);
 const best=sparse?new Map():new Float64Array(N).fill(Infinity),prev=sparse?new Map():new Int32Array(N).fill(-1),done=sparse?new Set():new Uint8Array(N),blocked=sparse?new Set():new Uint8Array(N),found=[from],heap=[0,from];
 const bestAt=sparse?k=>best.get(k)??Infinity:k=>best[k],previous=sparse?k=>prev.get(k)??-1:k=>prev[k],isDone=sparse?k=>done.has(k):k=>done[k],isBlocked=sparse?k=>blocked.has(k):k=>blocked[k];
 const markDone=sparse?k=>done.add(k):k=>{done[k]=1},block=sparse?k=>blocked.add(k):k=>{blocked[k]=1},mark=sparse?(k,d,p)=>{best.set(k,d);prev.set(k,p)}:(k,d,p)=>{best[k]=d;prev[k]=p};
 for(const r of s.rivals){for(const c of r.cities)block(c.tile);if(r.war&&r.units)for(const u of r.units)block(u.tile)}
 if(s.frontierEncounters===1)for(const q of frontierVisible(s,seen||knownTiles(s)))block(q.tile);
 mark(from,0,-1);
 const less=(d,k,i)=>d<heap[i]||d===heap[i]&&k<heap[i+1];
 function push(d,k){let i=heap.length;heap.push(d,k);while(i>0){const p=((i>>1)-1>>1)*2;if(!less(d,k,p))break;heap[i]=heap[p];heap[i+1]=heap[p+1];i=p}heap[i]=d;heap[i+1]=k}
 function pop(){const k=heap.pop(),d=heap.pop(),n=heap.length;if(!n)return;let i=0;while(2*i+2<n){let j=2*i+2;if(j+2<n&&less(heap[j+2],heap[j+3],j))j+=2;if(!(heap[j]<d||heap[j]===d&&heap[j+1]<k))break;heap[i]=heap[j];heap[i+1]=heap[j+1];i=j}heap[i]=d;heap[i+1]=k}
 function search(target){
  while(heap.length){
   const d=heap[0],k=heap[1];if(isDone(k)){pop();continue}
   if(k===target)return;
   pop();markDone(k);
   for(const n of adjacent(k)){if(isDone(n)||isBlocked(n)||seen&&!seen.has(n))continue;const c=cost(k,n),nd=d+c;if(c>=99||c>maxEdge||nd>maxCost)continue;const old=bestAt(n);if(nd<old){if(old===Infinity)found.push(n);mark(n,nd,k);push(nd,n)}}
  }
 }
 let all=null;
 return {
  get dist(){if(!all){search(to??-1);all=new Map(found.map(k=>[k,bestAt(k)]))}return all},
  route(tile){
   if(tile===from)return [];if(!isDone(tile))search(tile);if(bestAt(tile)===Infinity)return null;
   const p=[];for(let k=tile;k!==from;k=previous(k)){if(k<0||p.length>N)return null;p.push(k)}return p.reverse()
  }
 }
}
export function riverCharterView(engine,s,map){return charterView(s,map,(from,to)=>travelPlan(engine,s,map,from,{to,knownOnly:true}))}
export function riverCharterOrder(engine,s,map){
 const hero=s.units.find(u=>u.type==='traveler');if(s.riverStories!==1||!hero?.mp||health(hero)<50||enemyNear(s,hero))return null;
 const q=riverCharterView(engine,s,map);if(!q)return null;
 if(q.stage==='decision'){if(q.canAid||q.canEscort)return {type:'river-charter-choice',choice:q.canAid?0:1};return null}
 if(!q.route?.length)return null;
 const plan=travelPlan(engine,s,map,hero.tile,{to:q.target,knownOnly:true}),step=q.route.filter(k=>plan.dist.get(k)<=hero.mp).at(-1);
 return step===undefined?null:{type:'move',unit:hero.id,tile:step,knownOnly:true}
}
// Older saved units/production are migrated in place when their current
// branch is opened. Historical snapshots remain immutable. There is no
// physical diplomatic unit in the current production roster or reducer.
const cleanDiplomacySnapshots=new WeakSet();
const oldCourtData=f=>Array.isArray(f.envoyVisits)||f.units?.some(u=>u.type==='envoy'||u.envoyMission||u.envoyStop||u.envoyExperience!==undefined)||f.cities?.some(c=>c.project==='envoy'||c.repeatProject==='envoy'||c.queue?.includes('envoy'));
function sealDiplomacy(s){const result=freeze(s);cleanDiplomacySnapshots.add(result);return result}
export function directDiplomacyState(old){
 if(!old)return old;if(cleanDiplomacySnapshots.has(old))return old;
 if(old.directDiplomacy&&![old,...old.rivals].some(oldCourtData)){if(Object.isFrozen(old))cleanDiplomacySnapshots.add(old);return old}
 const s=clone(old);s.directDiplomacy=true;
 for(const f of [s,...s.rivals]){
  if(f.units?.some(u=>u.type==='envoy'))f.diplomaticLicense=true;
  if(Array.isArray(f.envoyVisits)){const merged=new Map();for(const q of [...(f.courtVisits||[]),...f.envoyVisits])if(q?.partner&&!merged.has(q.partner))merged.set(q.partner,q);f.courtVisits=[...merged.values()];delete f.envoyVisits}
  for(const u of f.units||[]){
   if(u.type==='envoy'){u.type='scout';if(u.variant&&LEADERS[u.variant]?.unit.base!=='scout')delete u.variant;u.mp=Math.min(u.mp??0,movement(u))}
   if(u.envoyMission||u.envoyStop)delete u.held;
   delete u.envoyMission;delete u.envoyStop;delete u.envoyExperience;
  }
  for(const c of f.cities||[]){if(c.project==='envoy')c.project='scout';if(c.repeatProject==='envoy')c.repeatProject='scout';if(c.queue?.includes('envoy'))c.queue=c.queue.map(k=>k==='envoy'?'scout':k)}
 }
 return sealDiplomacy(s)
}
export function directTreatyReady(s,j){
 const r=s.rivals[j];return !!(!s.landing&&s.cities.length&&r&&!r.unavailable&&!r.war&&!r.treaty&&!r.defeated&&(s.techs.includes('currency')||s.diplomaticLicense)&&r.cities.some(c=>knownTiles(s).has(c.tile)))
}
export function courtOptions(engine,s,j){
 const r=s.rivals[j];if(s.landing||!s.cities.length||!r||r.war||r.defeated||r.unavailable||courtVisited(s,r))return [];
 const seen=knownTiles(s),city=r.cities.find(c=>seen.has(c.tile));if(!city)return [];
 return Object.entries(COURT_EXCHANGES).flatMap(([kind,q])=>{
  if(q.pact&&!activeTreaty(r))return [];
  const [gold,baseScience,radius]=courtReward(engine,courtReceipts(s).length,kind),abbasid=s.leaderId==='mamun'&&kind==='scholars',science=abbasid?engine.runPolicy('abbasid-scholar-reward',baseScience):baseScience;
  return [{kind,name:q.name,detail:q.detail,...(abbasid?{bonusDetail:'House of Wisdom: +'+(science-baseScience)+' science; '+(scholarReceiptCount(s)<2?'Library cities gain +1 science per turn.':'Library bonus already at its +2 cap.')}:{}),gold,science,radius,tile:city.tile,fresh:radius?geometryOf(s).around(city.tile,radius).filter(k=>!seen.has(k)).length:0}]
 })
}
export function path(engine,s,map,from,to){return travelPlan(engine,s,map,from,{to}).route(to)}
// Record actual completed actions only. Projection runs the same economic
// triggers; moving/discovering fictional future tiles is never forecast.
function insight(engine,s,tech,tile){if(s.techs.includes(tech)||earnedInsight(s,tech))return false;return markInsight(engine,s,tech,tile,byTech(tech),log)}
const BUILDING_INSIGHTS=Object.freeze({workshop:['metallurgy'],library:['mathematics'],harbor:['navigation'],academy:['astronomy','printing'],foundry:['steel','machinery'],press:['radio']});
function economicInsights(engine,s){
 if(!hasInsights(s)||!s.cities.length)return;
 let buildings=0,workshops=0;
 for(const c of s.cities){
  if(c.pop>=2)insight(engine,s,'pottery',c.tile);
  if(c.pop>=4)insight(engine,s,'medicine',c.tile);
  if(c.pop>=5)insight(engine,s,'sanitation',c.tile);
  for(const k of c.buildings){
   if(PROJECTS[k]?.type==='building')buildings++;
   if(k==='workshop')workshops++;
   if(BUILDING_INSIGHTS[k])for(const tech of BUILDING_INSIGHTS[k])insight(engine,s,tech,c.tile)
  }
 }
 if(buildings>=3)insight(engine,s,'architecture',s.cities[0].tile);
 if(workshops>=2)insight(engine,s,'steam',s.cities[0].tile);
 if(!s.techs.includes('iron')&&!earnedInsight(s,'iron')){const spearman=s.units.find(u=>u.type==='spearman');if(spearman)insight(engine,s,'iron',spearman.tile)}
 if(!s.techs.includes('chivalry')&&!earnedInsight(s,'chivalry')){const cavalry=s.units.find(u=>u.type==='cavalry');if(cavalry)insight(engine,s,'chivalry',cavalry.tile)}
}
function payErrand(s,q){
 if(q.pays==='gold')s.gold+=q.amount;else if(q.pays==='science')s.science+=q.amount;
 else if(q.pays==='charge'){const t=travelerStatus(s);s.traveler={anchor:t.anchor?.id??null,charge:Math.min(t.max,t.charge+q.amount),max:t.max,used:t.used||0}}
 else if(q.pays==='cohesion'){const b=society(s);s.society={...b,cohesion:Math.min(100,b.cohesion+q.amount)}}
 else if(s.cities[0])s.cities[0][q.pays]+=q.amount
}
function actionInsights(engine,old,s,map,action){
 if(!hasInsights(s)||!s.cities.length)return;
 const u=s.units.find(q=>q.id===action.unit)||old.units.find(q=>q.id===action.unit),tile=u?.tile??s.cities[0].tile;
 const atlasTile=s.units.find(q=>q.type==='traveler')?.tile,improved=action.type==='gear-use'&&s.improvements[atlasTile]&&!old.improvements[atlasTile]?atlasTile:action.type==='improve'?tile:null;
 if(improved!==null){
  if(s.improvements[improved]==='farm')insight(engine,s,'irrigation',improved);
  if(s.improvements[improved]==='mine'){insight(engine,s,'masonry',improved);if(map[improved].resource==='ore')insight(engine,s,'bronze',improved)}
 }
 if(action.type==='move'){
  const ruin=s.sites.find(k=>!old.sites.includes(k));if(ruin!==undefined)insight(engine,s,'writing',ruin);
 }
 if(['move','gadget','attune-gate','expedition','settle'].includes(action.type)&&!s.techs.includes('sailing')&&!earnedInsight(s,'sailing')&&s.explored.length>old.explored.length){const known=new Set(old.explored),sea=s.explored.find(k=>map[k].terrain==='water'&&!known.has(k));if(sea!==undefined)insight(engine,s,'sailing',sea)}
 if(action.type==='settle'){
  const c=s.cities.at(-1);if(geometryOf(s).adjacent(c.tile).some(k=>map[k].terrain==='water'))insight(engine,s,'sailing',c.tile);
  if(old.cities.length===1&&s.cities.length===2)insight(engine,s,'currency',c.tile)
 }
 if(action.type==='trade'||action.type==='turn'&&s.rivals.some((r,j)=>r.treaty&&!old.rivals[j]?.treaty))insight(engine,s,'banking',tile);
 if(action.type==='attune-gate'&&(s.attunedGates||[]).length>=2)insight(engine,s,'astronomy',action.tile);
 if(['opening-find','expedition','upgrade-unit','buy-buildings'].includes(action.type))economicInsights(engine,s);
}
// All factions use the same city economy, technology prerequisites, production and
// unit transition. Only the perspective and strategy are different.
function finishEraWork(s,item){const b=society(s);if(item.once.cohesion)s.society={...b,cohesion:Math.min(100,b.cohesion+item.once.cohesion)}}
function completeBuilding(s,c,key,map,record=true,site=null){
 const item=PROJECTS[key];if(urbanSitesEnabled(s)){const placement=site||urbanConstructionOffer(s,map,c,key,'current').site;if(!placement)return false;c.buildingSites=[...(c.buildingSites||[]).filter(r=>r.key!==key),siteRecord(placement)];c.siteReservations=(c.siteReservations||[]).filter(r=>r.key!==key);c.everBuilt=[...new Set([...(c.everBuilt||c.buildings),key])];if(item.mountainPass)c.passTile=placement.tile;}
 else if(item.mountainPass)c.passTile=mountainPassPlan(s,map,c,owners(s))?.tile;
 c.buildings.push(key);if(item.once)finishEraWork(s,item);
 if(record){recordChapter(s,c,key);if(key==='celestial')recordStarTrophy(s,c,key)}return true;
}
const physicianGame={geometryOf,isMilitary,health,movement,enemyNear,owners};
export const fieldPhysicianOffer=(s,map,u,own,engine)=>physicianOffer(physicianGame,s,map,u,own,engine);
export const fieldPhysicianDemand=(s,map,c,own)=>physicianDemand(physicianGame,s,map,c,own);
function advanceEconomy(engine,s,map,forecastCache=null,onComplete=null){
 const beforeGolden=goldenFacts(s);reconcileWorldWonders(s,map);if(!s.society&&s.leaderId==='ashoka')s.society={...society(s)};advanceSociety(s);const {own,supply,network}=forecastCache?forecastLinks(engine,s,map,forecastCache):currentLinks(engine,s,map);let science=0,programCulture=0,urbanGrowth=false,common=forecastCache?forecastFacts(s,forecastCache,supply,network):null;
 if(!forecastCache&&fieldCareEnabled(s)){const care=applyFieldCare(physicianGame,engine,s,map,own);if(care.length)log(s,'Field care · +'+care.reduce((n,r)=>n+r.gain,0)+' HP across '+care.length+' '+(care.length===1?'soldier':'soldiers')+'.')}
 for(let q of s.cities){if((queuedProjects(q).length||repeatingProject(q))&&(!q.project||!availableProject(s,q,q.project,map)))startQueued(s,q,map);let e=forecastCache?forecastYield(engine,s,map,q,own,forecastCache,supply,network,common):economy(engine,s,map,q,own,s.turn,supply,network);s.gold+=e.gold;science+=e.science;let [pop,food]=nextGrowth(engine,q,e.food,s);if(pop>q.pop){log(s,q.name+' grew to '+pop+' population.');urbanGrowth=true;}q.pop=pop;q.food=food;
 if(e.program){if(e.program.resource==='culture')programCulture+=e.program.amount;/* all new production is spent; stored effort stays untouched */}
 else if(q.project&&baseAvailableProject(s,q,q.project,map)){let item=PROJECTS[q.project],offer=urbanSitesEnabled(s)&&sitePolicy(item)?urbanConstructionOffer(s,map,q,q.project,'current'):null;if(offer&&!offer.ready){q.production+=e.prod;continue;}let site=offer?.site??null,done=engine.run('production',[q.production,e.prod,projectCost(engine,s,q.project)]);q.production=done[1];if(done[0]){if(item.type==='unit')s.units.push(unit(s,q.project,q.tile,q.id));else {completeBuilding(s,q,q.project,map,!forecastCache,site);if(forecastCache)common=forecastFacts(s,forecastCache,supply,network)}log(s,q.name+' finished '+projectTitle(s,q.project)+'.');if(onComplete)onComplete(q.id,q.project);q.project=null;if(urbanSitesEnabled(s))persistUrbanSites(s,map,true,!!forecastCache||!!s.factionName);if(queuedProjects(q).length||repeatingProject(q))startQueued(s,q,map);}}
 else q.production+=e.prod;
 }
 economicInsights(engine,s);if(s.pavedRoads===1&&hasInsights(s)&&!s.techs.includes(PAVED_ROADS.id)&&!earnedInsight(s,PAVED_ROADS.id)){const road=network.routes.find(r=>r.kind==='road');if(road)insight(engine,s,PAVED_ROADS.id,road.tiles[0])}if(hasInsights(s)&&s.cities.length){const {adjacent}=geometryOf(s);for(const [tech,tile] of eraSparks(s,map,id=>s.techs.includes(id)||!!earnedInsight(s,id),c=>({near:adjacent(c.tile),own,links:network.counts[c.id]||0,military:isMilitary})))insight(engine,s,tech,tile)}s.science+=science+extraScience(s,engine);if(queuedResearch(s).length)startQueuedResearch(s);if(s.research){let t=techById(s.research),cost=researchQuote(engine,s,t).cost;if(s.science>=cost){s.science-=cost;s.techs.push(t.id);s.research=null;log(s,t.name+' discovered.');if(queuedResearch(s).length)startQueuedResearch(s);}}
 advanceCulture(engine,s,log,programCulture);if(urbanSitesEnabled(s))persistUrbanSites(s,map,urbanGrowth,true);
 if(!forecastCache&&s.rebuilding){const receipt=claimRebuild(engine,s);if(receipt)log(s,'Capital rebuilt · '+REBUILD_ROUTES[receipt.key].name+' · '+(receipt.gold?'+'+receipt.gold+' gold':'+'+receipt.science+' science')+'.')}
 for(let u of s.units){if(isMilitary(u)){if(u.fortified&&own[u.tile]===0)u.hp=Math.min(100,health(u)+20+specialtyStats(u,engine)[2]);if(u.type==='traveler'&&u.equipment?.healing){u.hp=health(u)+equipmentHealing(engine,s,u,own)}u.fortified=!!u.standingFortify;u.rallied=false;delete u.rallyStrength;}u.mp=movement(u)}
 for(let c of s.cities)if(c.hp!==undefined)c.hp=Math.min(100,c.hp+8);
 awardGoldenAge(engine,s,beforeGolden);
}
// Isolated development projection. Reuses exact economy and growth rules, but
// holds territory and units fixed; no rival recursion or speculative movement.
// Local cache is shared only across projections of the same initial world.
export function growthEstimate(engine,c,food,max=32,s=null){if(c.pop>=12)return {turns:null,capped:true,nextPop:c.pop};let stock=c.food;for(let t=1;t<=max;t++){const [nextPop,nextStock]=nextGrowth(engine,{...c,food:stock},food,s);if(nextPop>c.pop)return {turns:t,capped:false,nextPop};if(nextStock===stock)return {turns:null,capped:false,nextPop,stalled:true};stock=nextStock}return {turns:null,capped:false,nextPop:c.pop,beyond:max}}
export function projectEstimate(engine,stock,rate,cost,max=120){const left=Math.max(0,cost-stock);for(let turns=1;turns<=max;turns++){const [done,next]=engine.run('production',[stock,rate,cost]);if(done)return {turns,left,stalled:false};if(next<=stock||!Number.isFinite(next))return {turns:null,left,stalled:true};stock=next}return {turns:null,left,beyond:max,stalled:false}}
export function researchEstimate(stock,rate,cost){const left=Math.max(0,cost-stock);return {left,turns:left===0?1:rate>0?Math.max(1,Math.ceil(left/rate)):null,stalled:left>0&&rate<=0}}
function forecastYield(engine,s,map,c,own,cache,supply,network,common,atTurn=s.turn){
 const key=common+JSON.stringify([c.id,c.buildings,vowGiftKey(s,c,isMilitary,atTurn),eraWorksKey(s,c,isMilitary),c.pop,c.workPolicy,c.pinnedTiles,geometryOf(s).around(c.tile,1).map(k=>own[k]),...(s.worldLaw?[geometryOf(s).around(c.tile,1).map(k=>s.improvements[k]||null)]:[]),network.counts[c.id]||0,network.seaCounts?.[c.id]||0,...(programOf(c.project)?[c.project,!!s.culture]:[])]);
 let e=cache.get(key);if(!e){e=economy(engine,s,map,c,own,atTurn,supply,network);cache.set(key,e)}return e
}
// What every city's yield shares, named once per forecast turn. One city feels
// another only through its megaprojects, and cohesion only through its two thresholds.
// Of all discoveries these two alone change a city's yield directly; the rest work through
// buildings. A yield rule that reads another one must add it here (forecast-techs.test.mjs).
export const YIELD_TECHS=Object.freeze(['irrigation','navigation']);
function forecastFacts(s,cache,supply,network,atTurn=s.turn){
 const great=[...new Set(s.cities.flatMap(q=>q.buildings.filter(k=>PROJECTS[k]?.type==='megaproject'||PROJECTS[k]?.nation)))].sort(),mood=s.society&&{...s.society,cohesion:s.society.cohesion>=85?1:s.society.cohesion<=35?-1:0};
 const key='facts'+JSON.stringify([YIELD_TECHS.map(t=>+s.techs.includes(t)),s.cities[0]?.id,great,mood,s.culture?.policies,pantheonStrength(s),s.cityStatePacts,s.scenario?.cityStateStrength,s.relics,s.expeditions,s.leaderId,s.worldLaw,goldenAgeActive(s,atTurn),s.rivals.map(r=>[activeTreaty(r),treatyKind(r)]),supply,network.railway,s.harvestCrisis?.choice,harvestActive(s,atTurn),s.romanCrisis?.choice,romanActive(s,atTurn),...(s.leaderId==='mamun'?[scholarReceiptCount(s)]:[]),...(s.unityRules===1?['unity1']:[]),...(s.riverNetworks===1?['rivers1']:[])]);
 let name=cache.get(key);if(!name)cache.set(key,name='y'+cache.size+':');return name
}
// The final score asks the same yield question as the next economic turn,
// including expiry-sensitive gifts, crises, and golden ages. Reuse the local
// forecast cache rather than repeating full city economies for each candidate.
// All uses are read-only and scoped to one immutable planning opportunity.
export function forecastEconomies(engine,s,map,cache,atTurn=s.turn+1){
 const {own,supply,network}=forecastLinks(engine,s,map,cache),common=forecastFacts(s,cache,supply,network,atTurn);
 return s.cities.map(c=>forecastYield(engine,s,map,c,own,cache,supply,network,common,atTurn))
}
const currentLinks=(engine,s,map)=>{const own=owners(s);return {own,supply:supplyNetwork(engine,s,map,own),network:domesticNetwork(s,map,own)}};
// In a forecast only our own cities change, so borders, imports and roads are
// worked out again only when a city's pull or its buildings do.
export function forecastLinks(engine,s,map,cache){
 const number=x=>{let n=cache.get(x);if(n===undefined)cache.set(x,n=cache.size);return n},group=borderGroup(s.cities),border=group===null?null:'b'+number(s.rivals)+':'+number(s.factionOrder)+':'+group;
 let own=border===null?undefined:cache.get(border);if(!own){own=owners(s);if(border!==null)cache.set(border,own)}
 const at=number(own)+':'+number(s.improvements)+':';
 const trade=at+'t'+s.techs.includes('navigation');let supply=cache.get(trade);if(supply===undefined)cache.set(trade,supply=supplyNetwork(engine,s,map,own));
 const links=at+'n'+JSON.stringify(s.cities.map(c=>[c.id,LINK_BUILDINGS.map(k=>+c.buildings.includes(k))]))+(s.pavedRoads===1?':roads:'+marketRoadLimit(s):'')+(s.mountainPass===1?':passes:'+JSON.stringify(s.cities.map(c=>c.buildings.includes('mountain-pass')?c.passTile:null)):'');let network=cache.get(links);if(!network)cache.set(links,network=domesticNetwork(s,map,own));
 return {own,supply,network}
}
const LINK_BUILDINGS=['market','harbor','lighthouse','railway'];
export function forecastDevelopment(engine,initial,map,orders=[],horizon=8,forecastCache=new Map()){
 // Projection never mutates rival states, improvements, fog, sites or global
 // geometry. Clone only the owned mutable economy rather than the full snapshot.
 const s={...initial,cities:initial.cities.map(c=>({...c,buildings:[...c.buildings],...(urbanSitesEnabled(initial)?{buildingSites:clone(c.buildingSites||[]),siteReservations:clone(c.siteReservations||[]),everBuilt:[...(c.everBuilt||c.buildings)]}:{})})),units:initial.units.map(u=>({...u})),techs:[...initial.techs],society:initial.society?clone(initial.society):undefined,log:[],victory:''};const deadlines={};if(urbanSitesEnabled(s)){forecastUrbanPlans.set(s,{rivalPass:s.rivals.some(r=>r.cities.some(hasPassOrder))});persistUrbanSites(s,map,false,true);}let researchOrders=[];
 for(const order of orders){
   if(order.type==='research')researchOrders.push(order.tech);
   else if(order.type==='project'){const c=s.cities.find(c=>c.id===order.city);if(c)selectProject(s,c,order.project,map)}
 }
 if(researchOrders.length){if(!s.research&&availableTech(s,byTech(researchOrders[0])))selectResearch(s,researchOrders[0]);for(const id of researchOrders)planResearch(s,id);}
 const before=new Set(s.techs),started=s.cities.filter(c=>c.project).map(c=>({id:c.id,project:c.project}));
 for(let i=1;i<=horizon;i++){
   s.turn++;advanceEconomy(engine,s,map,forecastCache,(id,project)=>{const key=id+':'+project;if(deadlines[key]===undefined)deadlines[key]=i});
   for(const t of s.techs)if(!before.has(t)&&deadlines[t]===undefined)deadlines[t]=i;
   for(const q of started){const c=s.cities.find(c=>c.id===q.id),key=q.id+':'+q.project;if(c?.project!==q.project&&deadlines[key]===undefined)deadlines[key]=i}
 }
 return {state:s,deadlines};
}
// How much of each promised deed is still possible, so no impossible vow is offered.
export function vowRoom(s,map){
 const own=owners(s),urban=urbanOccupiedTiles(s),{around}=geometryOf(s),dry=t=>!['water','mountain'].includes(t.terrain),near=new Set([...s.cities,...s.rivals.flatMap(r=>r.cities)].flatMap(c=>around(c.tile,2)));let doors=0;
 for(const t of map)if(dry(t)&&!riverChannel(t)&&own[t.i]<=0&&!near.has(t.i)){doors++;for(const k of around(t.i,2))near.add(k)}
 return {soil:map.filter(t=>own[t.i]===0&&dry(t)&&!s.improvements[t.i]&&!urban.has(t.i)).length,beams:s.cities.reduce((n,c)=>n+Object.keys(PROJECTS).filter(k=>PROJECTS[k].type!=='unit'&&!programOf(k)&&(!urbanSitesEnabled(s)||!(c.everBuilt||c.buildings).includes(k))&&availableProject(s,c,k,map)).length,0),
  kin:s.cities.reduce((n,c)=>n+12-c.pop,0),doors,edge:map.length-s.explored.length,stones:Math.min(gatewayWorldCount(s),map.filter(t=>t.site).length)-(s.expeditions||[]).length,
  learn:techCatalog(s).length-s.techs.length,roads:s.techs.includes('currency')||s.diplomaticLicense?vowPartners(s).filter(j=>!s.rivals[j].treaty).length:0,
  lamp:s.cities.length,drill:Infinity,watch:Infinity,hand:vowPartners(s).length?s.gold:0}
}
export const vowPartners=s=>{if(s.factionName)return [];const seen=knownTiles(s);return s.rivals.flatMap((r,j)=>!r.war&&!r.defeated&&!r.unavailable&&r.cities.some(c=>seen.has(c.tile))?[j]:[])};
export const vowChoices=(engine,s,map)=>vowOffers(engine,s,vowRoom(s,map));
// The same chooser serves Watch and every rival. The player's own governor never swears.
export const chooseVow=(engine,s,map,focus,{exclude=[]}={})=>{const best=rankVows(engine,s,map,focus).find(q=>!exclude.includes(q.kind));return best?{type:'vow',kind:best.kind,size:best.size}:null};
// Advice only: what the player's recent work could keep. Nothing here swears.
export const vowAdvice=(engine,s,map)=>{let arms=0;return rankVows(engine,s,map,'balanced').filter(q=>!['drill','watch'].includes(q.kind)||!arms++).slice(0,3)};
function rankVows(engine,s,map,focus){
 if(!s.cities.length||s.victory||activeVow(s))return [];
 const own=owners(s),supply=supplyNetwork(engine,s,map,own),network=domesticNetwork(s,map,own),rows=s.cities.map(c=>{const e=economy(engine,s,map,c,own,s.turn+1,supply,network);return [c,e.worked,e.prod]});
 const troops=s.units.filter(u=>isMilitary(u)&&u.type!=='traveler'),soldiers=troops.length,posted=s.cities.every(c=>troops.some(u=>u.home===c.id)),costs=Object.keys(PROJECTS).filter(k=>MILITARY[k]&&k!=='traveler'&&(!PROJECTS[k].req||s.techs.includes(PROJECTS[k].req))).map(k=>PROJECTS[k].cost);
 // Cities with nothing left to build can answer a call to arms, within reason.
 const training=soldiers>=s.cities.length*4?0:rows.reduce((n,[c,,prod])=>n+(c.project?0:Math.min(1,prod/Math.max(...costs))),0);
 return vowRanks(engine,s,vowRoom(s,map),focus,kind=>rows.reduce((n,[c,worked])=>n+cityVowGift(engine,s,map,c,worked,kind).reduce((a,b)=>a+b,0),0),training,posted)
}
// Atlas's next call while a lamp vow runs: the nearest city she has not visited.
export function vowVisitPlan(engine,s,map,{commitRoute=true}={}){
 const now=activeVow(s),hero=s.units.find(u=>u.type==='traveler');if(now?.kind!=='lamp'||!hero?.mp)return null;
 const plan=travelPlan(engine,s,map,hero.tile,{knownOnly:true,maxEdge:commitRoute?movement(hero):Infinity}),next=s.cities.filter(c=>!now.seen.includes(c.id)&&c.tile!==hero.tile&&plan.dist.has(c.tile)).sort((a,b)=>plan.dist.get(a.tile)-plan.dist.get(b.tile)||a.id-b.id)[0];
 if(!next)return null;
 const step=plan.route(next.tile)?.filter(k=>plan.dist.get(k)<=hero.mp).at(-1);
 return {city:next.id,waiting:step===undefined,order:step===undefined?null:{type:'move',unit:hero.id,tile:step,knownOnly:true}}
}
export const vowVisitOrder=(engine,s,map)=>vowVisitPlan(engine,s,map)?.order??null;
const keepVows=(engine,old,s,action)=>advanceVows(engine,old,s,action,{military:isMilitary,society,tell:text=>log(s,text)});
const RIVAL_FOCUS=['commerce','science','expansion'];
function migrateRival(s,j){
 const r=s.rivals[j];if(Array.isArray(r.units))return;
 r.cities=r.cities.map((c,i)=>({...city(s,c.tile,r.name+(i?' '+(i+1):'')),...c}));
 r.units=[];r.explored=[];r.techs=[];r.science=0;r.research='irrigation';
 const tree=['irrigation','masonry','sailing','writing','currency','architecture','navigation','steam','astronomy','electricity'];
 r.techs=tree.slice(0,Math.min(r.tier||0,tree.length));if(r.techs.includes(r.research))r.research=null;
 for(const c of r.cities)reveal(r,c.tile,3,geometryOf(s));
 const capital=r.cities[0];if(!capital)return;r.units.push(unit(s,'scout',capital.tile,capital.id),unit(s,'builder',capital.tile,capital.id),unit(s,'settler',capital.tile,capital.id));
 r.focus=RIVAL_FOCUS[j]||'balanced';
}
export function rivalPerspective(s,j){
 const r=s.rivals[j],other=s.rivals.map((x,k)=>({x,k})).filter(x=>x.k!==j);
 return {...r,...(s.frontierEncounters===1?{frontierEncounters:1,frontierSites:s.frontierSites}:{}),...(s.frontierParley===1?{frontierParley:1}:{}),...(s.pincerRules===1?{pincerRules:1}:{}),...(s.unityRules===1?{unityRules:1}:{}),...(s.deliberateEconomy===1?{deliberateEconomy:1}:{}),...(urbanSitesEnabled(s)?{urbanSites:1}:{}),...(s.riverNetworks===1?{riverNetworks:1,riverCradle:s.riverCradle,gateSites:s.gateSites}:{}),...(s.regionalClimate===1?{regionalClimate:1}:{}),...(s.spacedGates===1?{spacedGates:1,gateSites:s.gateSites}:{}),...(s.peacefulRefit===1?{peacefulRefit:1}:{}),...(s.fieldworks===1?{fieldworks:1}:{}),...(s.mountainPass===1?{mountainPass:1}:{}),...(s.pavedRoads===1?{pavedRoads:1}:{}),...(s.fieldCare===1?{fieldCare:1}:{}),...(s.worldLaw?{worldLaw:s.worldLaw}:{}),directDiplomacy:true,...(tacticalRules(s)===2?{tacticalRules:2}:{}),...(s.culture&&!r.culture?{culture:initialCulture(true)}:{}),seed:s.seed,...(s.world?{world:s.world}:{}),arrival:s.arrival,turn:s.turn,pace:paceKey(s),...(s.expandedArms===1?{expandedArms:1}:{}),...(s.expandedWorks===1?{expandedWorks:1}:{}),...(s.openingPace===1?{openingPace:1}:{}),...(s.scenario?.pantheonStrength!==undefined||s.scenario?.cityStateStrength!==undefined?{scenario:{...(s.scenario.pantheonStrength!==undefined?{pantheonStrength:s.scenario.pantheonStrength}:{}),...(s.scenario.cityStateStrength!==undefined?{cityStateStrength:s.scenario.cityStateStrength}:{})}}:{}),...(s.cityStates?{cityStates:s.cityStates}:{}),nextId:s.nextId,improvements:s.improvements,sites:s.sites,log:[],victory:'',factionName:r.name,
 ...(s.frontierPressure===1?{frontierPressure:1}:{}),...(s.frontierTactics===1?{frontierTactics:1}:{}),...(s.battlefieldRules===1?{battlefieldRules:1}:{}),...(s.riverTactics===1?{riverTactics:1}:{}),...(s.bondTactics===1?{bondTactics:1}:{}),factionOrder:[j+1,0,...other.map(x=>x.k+1)],rivals:[{name:playerFactionName(s),leaderId:s.leaderId,arrival:s.arrival,cities:s.cities,units:s.units,treaty:r.treaty,tradeType:treatyKind(r),tradeSince:r.tradeSince??0,war:r.war,...(s.resourceAccord?{resourceAccord:s.resourceAccord}:{})},...other.map(({x,k})=>({name:x.name,cities:x.cities,units:x.units,treaty:false,unavailable:true,...(rivalsAtWar(s,j,k)?{war:true}:{})}))]};
}
// Rivals at war with each other: what one turn's fighting did to the others.
function settleRivalBattles(s,j,p,battles){
 const others=s.rivals.map((_,k)=>k).filter(k=>k!==j);
 others.forEach((k,i)=>{
  if(!rivalsAtWar(s,j,k))return;const view=p.rivals[i+1],q=s.rivals[k];q.cities=view.cities;q.units=view.units;
  const taken=battles.filter(b=>b.capture?.from===q.name),tie=relation(s,j,k);if(taken.length&&tie)tie.lost=(tie.lost||0)+taken.length;
  for(const b of taken)if(known(s,j)||known(s,k))log(s,s.rivals[j].name+' captures '+b.capture.city+' from '+q.name+'.');
  // Rivals never finish each other off. A last city that is overrun asks for peace.
  if(tie&&q.cities.length===1&&(q.cities[0].hp??100)<=1)tie.lost=Math.max(tie.lost||0,2);
 })
}
const known=(s,j)=>{const seen=knownTiles(s);return s.rivals[j].cities.some(c=>seen.has(c.tile))||!!s.rivals[j].treaty||!!s.rivals[j].war};
function rivalAffairs(engine,s){
 const {distance}=geometryOf(s);
 moveRelations(engine,s,{distance,season:gamePace(s).chapterScale,seen:knownTiles,armed:r=>r.units.filter(isMilitary).length,
  might:r=>20+r.cities.length*10+r.units.filter(isMilitary).reduce((n,u)=>n+(MILITARY[u.type].attack+MILITARY[u.type].defense)*health(u)/100,0),
  // How two courts take to each other shifts with the generations, so an old map never settles for good.
  nature:(a,b)=>Math.round(rnd(s.seed+a*977+b*3571+41+Math.floor(s.turn/(24*gamePace(s).chapterScale))*6661)*56-28),news:(a,b,text)=>{if(known(s,a)||known(s,b))log(s,text)}})
}
function advanceRival(engine,s,map,j,motions,battles){
 migrateRival(s,j);const r=s.rivals[j];if(!r.cities.length||r.defeated)return;
 const existingCityIds=new Set([s.cities,...s.rivals.map(q=>q.cities)].flatMap(cs=>cs.map(c=>c.id)));
 if(r.war&&r.warSince===undefined)r.warSince=s.turn-8; // migrate ongoing wars once
 if(((r.leaderId||r.civilCourt)?['military','expansion'].includes(r.focus):j===2)&&s.turn>=18*gamePace(s).chapterScale&&!r.war&&!r.treaty&&s.turn>=(r.peaceUntil||0)&&rivalTies(s,j).wars.length<2&&r.units.some(isMilitary)&&s.cities.some(c=>r.explored.includes(c.tile))&&r.units.filter(isMilitary).length>=s.units.filter(isMilitary).length+1){r.war=true;r.warSince=s.turn;log(s,r.name+' declares war.')}
 const was=rivalPerspective(s,j);let p=cloneState(was);if(p.leaderId)for(const c of p.cities)if(!c.workPolicy){c.workPolicy=({growth:'growth',industry:'industry',commerce:'commerce',science:'science',military:'industry',wonders:'industry',expansion:'growth'})[p.focus]||'balanced';c.workPolicyAuto=true}if(!p.society?.worldview&&p.cities.some(c=>c.pop>=3)){p.society={...society(p),worldview:['plural','secular','spiritual'][j%3],values:[['exchange','stewardship'],['inquiry','craft'],['craft','solidarity']][j%3],claim:{key:['shade','soil','stars'][j%3],adopted:p.turn,tested:false}}}if(p.scenario?.pantheonStrength!==undefined&&!pantheonOf(p)){p.society={...society(p),pantheon:bestPantheon(p,map,r.focus,engine)}}{const order=chooseHarvest(engine,p);if(order)applyHarvestChoice(engine,p,order.key)}{const order=chooseRomanPolicy(engine,p,p.focus);if(order)applyRomanPolicy(engine,p,order.key)}{const order=chooseRebuild(engine,p,p.focus);if(order)applyRebuildChoice(engine,p,order.key)}advanceEconomy(engine,p,map);keepVows(engine,was,p,{type:'turn'});if(p.society?.claim?.tested&&!CLAIMS[p.society.claim.key][1])p.society.claim=null;
 const settings={...DEFAULT_AUTO,research:true,production:true,scouts:true,builders:true,settlers:true,allowTrade:true,train:true,military:true,attack:true,patrol:true,heal:true,trainMilitary:true,focus:r.war||rivalTies(s,j).wars.length?'military':r.focus};
 const plan=planAutomation(engine,freeze(p),map,settings,new Set(),{},64);
 p=cloneState(plan.state);if(s.turn%4===j%4){const vow=chooseVow(engine,p,map,settings.focus);if(vow)p=cloneState(transition(engine,p,map,vow).state)}motions.push(...plan.motions);battles.push(...plan.battles);
 const treaty=p.rivals[0].treaty;
 if(s.relations)settleRivalBattles(s,j,p,plan.battles);
 if(p.cityStatePacts?.length){QUESTS.advanceCityStateQuests(engine,p,map,'turn');if(p.cityStateQuests)r.cityStateQuests=p.cityStateQuests}
 s.units=p.rivals[0].units;s.cities=p.rivals[0].cities;if(p.rivals[0].resourceAccord&&!s.resourceAccord)s.resourceAccord=p.rivals[0].resourceAccord;
 if(p.rivals[0].defeated){s.victory='Defeat · '+r.name+' captures the capital';log(s,s.victory)}
 for(const event of p.log.filter(x=>x.text.includes(' attacks ')||x.text.includes(' captures ')))log(s,event.text);
 for(const key of ['cities','units','explored','techs','research','researchQueue','science','gold','society','relics','chapters','goldenAge','resourceAccord','researchInsights','cityStatePacts','vows','culture','harvestCrisis','romanCrisis','rebuilding','courtVisits','diplomaticLicense'])if(p[key]!==undefined)r[key]=p[key];
 r.tier=r.techs.length;r.score=score(engine,{...p,rivals:[p.rivals[0]]});const met=s.campaign?.version===2&&!s.campaign?.freeplay?campaignFlags(engine,campaignFacts({...p,score:r.score},map)):null;r.victory=s.campaign?.freeplay||met&&victoryRule(engine,s)?false:met?((!s.campaign.victory||['all','celestial'].includes(s.campaign.victory))&&met[1]||(!s.campaign.victory||['all','heritage'].includes(s.campaign.victory))&&met[4]):(r.cities.length>=3&&(r.cities.some(c=>c.buildings.includes('celestial'))||r.score>=140&&r.techs.length>=4));
 s.nextId=p.nextId;s.improvements=p.improvements;s.sites=p.sites;if(s.frontierEncounters===1)s.frontierSites=p.frontierSites;
 for(const c of r.cities)if(!existingCityIds.has(c.id))log(s,r.name+' founds '+c.name+'.');
 if(treaty&&!r.treaty)log(s,r.name+' opens a '+TREATY_TYPES[treatyKind(p.rivals[0])].name.toLowerCase()+'.');r.treaty=treaty;if(treaty){r.tradeType=treatyKind(p.rivals[0]);r.tradeSince=p.rivals[0].tradeSince??0}else{delete r.tradeType;delete r.tradeSince}
 const names=plan.steps.map(a=>a.type==='project'?PROJECTS[a.project].name:a.type==='research'?techById(a.tech)?.name:a.type==='settle'?'Founding city':a.type==='improve'?'Improving land':null).filter(Boolean);
 r.lastDecision=names[0]||(plan.steps.length?'Exploring and moving units':'Developing cities');
}
export const improvementFor=terrain=>terrain==='hill'?'mine':terrain==='desert'?'trade':['water','mountain'].includes(terrain)?null:'farm';
export const IMPROVEMENT_NAMES=Object.freeze({farm:'Farm',mine:'Mine',trade:'Trading post',timber:'Timber camp',fort:'Frontier fort'});
const LAND_USES=Object.keys(IMPROVEMENT_NAMES).filter(k=>k!=='fort');
function fortSite(s,tile){
 return s.fieldworks===1&&s.techs.includes(FIELD_ENGINEERING.id)&&Number.isInteger(tile?.i)&&!!improvementFor(tile.terrain)&&!tile.resource&&!tile.site&&!tile.ruin&&!s.improvements[tile.i]&&![...s.cities,...s.rivals.flatMap(r=>r.cities),...(s.cityStates||[])].some(c=>c.tile===tile.i);
}
export function improvementKinds(engine,s,tile,includeFort=true){
 if(!tile||!improvementFor(tile.terrain)||urbanOccupiedTiles(s).has(tile.i))return [];
 const flags=engine.runPolicy('land-use-options',[tile.terrain,Number(s.techs.includes('irrigation')),Number(s.techs.includes('masonry')),Number(s.techs.includes('currency'))]),primary=improvementFor(tile.terrain);
 // Keep the historical one-tap option first. Optional choices expand after research.
 const ordinary=LAND_USES.filter((k,i)=>flags[i]>0).sort((a,b)=>Number(b===primary)-Number(a===primary));return includeFort&&fortSite(s,tile)?[...ordinary,'fort']:ordinary
}
export function improvementPreviews(engine,s,map,tile,includeFort=true){
 const t=map[tile],kinds=improvementKinds(engine,s,t,includeFort);if(!kinds.length)return [];
 const before=yields(engine,s,map,tile);
 return kinds.map(kind=>{const after=tileOutput(engine,s,t,kind);return {kind,name:IMPROVEMENT_NAMES[kind],delta:after.map((v,i)=>v-before[i]),connects:connectsResource(t.resource,kind),...(kind==='fort'?{cover:fortCoverValue(engine)}:{})}})
}
// One immutable planning snapshot; equal terrain/resource/improvement inputs
// share the same exact pure Sprout previews. Never cache across rule sources.
export function improvementProspectReader(engine,s,map){
 const cache=new Map();let source=engine.source;return tile=>{
  if(source!==engine.source){source=engine.source;cache.clear()}
  const t=map[tile];if(urbanOccupiedTiles(s).has(tile))return [];const key=t.terrain+':'+(t.resource||'')+':'+(s.improvements[tile]||'');
  if(!cache.has(key))cache.set(key,freeze(improvementPreviews(engine,s,map,tile,false)));
  return cache.get(key)
 }
}
export function improvementPreview(engine,s,map,tile,kind=null){const choices=improvementPreviews(engine,s,map,tile);return kind===null?choices[0]||null:choices.find(v=>v.kind===kind)||null}
const WAKING=new Set(['move','improve','attack','fortify','upgrade-unit','rally','ward','attune-gate','expedition','restore-gate']);
// Founding and the ordinary discovery action apply the same real receipt.
function claimOpeningFind(s,before,map,q,p,ruin,action,automatic=false){
 p=singleCityFindChoice(s,p);const founding=foundingChoice(before,q,p);
 const capital=s.cities[0];s.gold+=p.gold||0;s.science+=p.science||0;capital.food+=p.food||0;capital.production+=p.production||0;
 if(founding.project&&availableProject(s,capital,founding.project,map)){if(urbanSitesEnabled(s))selectProject(s,capital,founding.project,map);else capital.project=founding.project;}
 if(p.recruit){const recruit=unit(s,p.recruit,capital.tile,capital.id);if(founding.guard){recruit.fortified=true;recruit.standingFortify=true;recruit.mp=0}s.units.push(recruit)}
 let detail=findRewardText(p,PROJECTS,s,q);if(p.radius&&s.frontierStories===1)reveal(s,q.tile,p.radius);
 if(founding.project&&capital.project===founding.project)detail+=' · capital '+(PROJECTS[founding.project].type==='unit'?'trains ':'builds ')+PROJECTS[founding.project].name;
 if(founding.guard)detail+=' · guard fortified';
 const encounter=ruin?.encounter?.started?ruin.encounter:null;
 if(encounter){
  const bonus=encounter.bonus,extra=[];
  if(bonus.food){capital.food+=bonus.food;extra.push('+'+bonus.food+' food')}
  if(bonus.science){s.science+=bonus.science;extra.push('+'+bonus.science+' science')}
  if(bonus.radius){const old=s.explored.length;reveal(s,q.tile,bonus.radius);extra.push((s.explored.length-old)+' new hexes charted')}
  detail+=' · '+encounter.title+(gearTreeMode(s)?(!ruinExpeditionReceipt(s)?' · +1 expedition mark (bank on departure)':''):' · '+GEAR[encounter.item.type].name)+(extra.length?' · '+extra.join(' · '):'');
 }
 s.fieldFinds=s.fieldFinds.map(v=>v===q?{...v,resolved:s.turn,choice:action.choice,detail,...(automatic?{automatic:true}:{})}:v);
 log(s,OPENING_FINDS[q.kind].title+': '+p.name+' · '+detail+'.');
 const loot=fieldLoot(s,s.fieldFinds.find(v=>v.key===q.key));
 if(loot&&s.units.some(u=>u.type==='traveler')){
  if(gearTreeMode(s)){const why=keepGear(s,loot.id);if(!why)log(s,'Recovered artifact stored in Sanctuary.');return;}
  if(equipmentMode(s)){const why=action.loot==='pack'?equipGear(s,loot.id):keepGear(s,loot.id);if(!why)log(s,gearStats(loot).name+(action.loot==='pack'?' equipped.':' stored in Sanctuary.'));}
  else if(action.loot==='pack'){const why=packTake(s,loot.id);if(!why)log(s,GEAR[loot.type].name+' packed for the journey.');else log(s,GEAR[loot.type].name+' recovered · stored for later.');}
  else if(action.loot!=='keep'){const gold=sellNewDuplicate(s,loot.id);if(gold)log(s,GEAR[loot.type].name+' duplicate sold for '+gold+' gold.');}
 }
}
export function transition(engine,old,map,action){
 const input=old;old=directDiplomacyState(old);
 if(closingGateFailed(old)&&!['noop','sanctuary-build','sanctuary-craft','sanctuary-restore'].includes(action.type))return {state:input,error:'The Closing Gate has closed. Preserve earned memories and cross.'};
 const fieldError=citylessOrderError(old,action);if(fieldError)return {state:input,error:fieldError};
 let buildingBatch=null;
 if(action.type==='bulk-order'){
  const plan=bulkOrderPlan(engine,old,map,action.kind,action.reserve),bad=error=>({state:input,error});
  if(!plan.orders.length)return bad('No affordable orders with this reserve');
  if(action.quote!==bulkOrderQuote(plan))return bad('The treasury or orders changed. Review the new quote.');
  if(plan.kind==='buildings'){buildingBatch=plan;action={type:'buy-buildings'}}else{
  let next=old;
  for(const q of plan.orders){
   const r=transition(engine,next,map,plan.kind==='upgrade'?{type:'upgrade-unit',unit:q.id}:{type:'buy',city:q.id});
   if(r.error)return bad(r.error);next=r.state
  }
  // A state changed by another rule may grant new income, but may never
  // increase expenditure beyond the reviewed quote or cross its reserve.
  if(next.gold<plan.remaining||next.gold<plan.reserve)return bad('The treasury changed. Review the new quote.');
  return {state:next,error:'',bulk:{count:plan.orders.length,total:plan.total}}
  }
 }
 const {distance,around}=geometryOf(old);let s=cloneState(old),motion=null,rivalMotions=[],battle=null,battles=[],frontierPressureEvents=[];const bad=msg=>({state:input,error:msg});if(s.victory&&!['noop','continue-campaign','sanctuary-build','sanctuary-craft','sanctuary-restore'].includes(action.type))return bad('The era has ended. Rewind to change history.');const u=s.units.find(x=>x.id===action.unit),c=s.cities.find(x=>x.id===action.city);if(gearTreeMode(s)&&(String(action.type).startsWith('gear-')||['equipment-start','sanctuary-craft','sanctuary-restore'].includes(action.type)))return bad('Physical gear is preserved in Sanctuary. Choose passive blueprints for the next journey.');
 if(urbanSitesEnabled(s)&&urbanNeedsRepair(s))persistUrbanSites(s,map);
 let paid=null;
 if(action.autoBudget){
  if(s.factionName||(!u&&action.type==='upgrade-unit')||!['upgrade-unit','trade','city-state-pact'].includes(action.type))return bad('Invalid automatic purchase');
  const home=action.type!=='upgrade-unit'?s.cities[0]:u&&(s.cities.find(q=>q.id===u.home)||s.cities.slice().sort((a,b)=>distance(a.tile,u.tile)-distance(b.tile,u.tile)||a.id-b.id)[0]);
  const cost=action.type==='trade'?12:action.type==='city-state-pact'?cityStateOffer(s,action.id)?.cost:upgradeOffer(engine,s,u)?.cost;
  if(!home||!validMandate(s,home.id,cost,action.autoBudget))return bad('Automatic purchase exceeds its treasury mandate');
  paid={city:home.id,cost};
 }
switch(action.type){
case 'set-pace':{
 if(s.factionName||!Object.hasOwn(PACES,action.pace)||paceKey(s)===action.pace)return bad('Choose a different campaign pace');
 const prev=gamePace(s),year=campaignYear(s);if(year!==null)s.paceClock={turn:s.turn,year};
 s.pace=action.pace;if(s.scenario)s.scenario={...s.scenario,pace:action.pace};
 const ratio=gamePace(s).turnScale/prev.turnScale;
 if(s.campaign){const remaining=Math.max(1,(s.campaign.turnLimit||120)-s.turn),grace=Math.max(0,(s.campaign.rivalGrace||0)-s.turn);s.campaign={...s.campaign,turnLimit:s.turn+Math.ceil(remaining*ratio),rivalGrace:grace?s.turn+Math.ceil(grace*ratio):0}}
 log(s,'Campaign pace: '+gamePace(s).name+'. Stored resources and completed research are unchanged.');break;
}
case 'extend-campaign':{
 if(s.campaign?.version===2||s.victory)return bad('Extended campaign is already active or the era has ended');
 // A game played on after its result stays in free play, with the result on record.
 s.campaign={...s.campaign,version:2,turnLimit:Math.max(120,s.turn+30)};log(s,'Extended campaign: all five victory paths are open.');break;
}
case 'continue-campaign':{
 if(!canContinueCampaign(s))return bad('A surviving civilization can continue; rewind after military defeat');
 const result=s.victory,facts=endingFacts(s);
 s.campaign={...(s.campaign||{version:1,turnLimit:100}),freeplay:true,achieved:result,resultTurn:s.turn,...(facts.kind==='rival'?{result:facts}:{})};delete s.campaign.claims;s.victory='';
 log(s,result+' · Atlas continues her journey.');
 // Do not run the normal action postlude: continuing may not change resources,
 // science, unit orders, progress or score. Only the recorded result changes.
 return {state:sealDiplomacy(s),error:''};
}
case 'pin-work-tile':{if(!c)return bad('Select a city');const q=workTilePreview(engine,s,map,c,action.tile);if(!q)return bad('Choose an owned adjacent tile or release a pinned worker');const pins=pinnedTiles(s,map,c);c.pinnedTiles=q.pinned?[...pins,action.tile]:pins.filter(k=>k!==action.tile);break;}
case 'clear-work-pins':{if(!c)return bad('Select a city');delete c.pinnedTiles;break;}
case 'work-policy':{if(!c||(!Object.hasOwn(WORK_POLICIES,action.key)&&action.key!=='auto'))return bad('Select a city and valid land-work priority');if(action.key==='auto'){if(action.automatic)return bad('Only you can delegate a manual priority');c.workPolicyAuto=true;break}if(action.automatic&&c.workPolicy&&!c.workPolicyAuto)return bad('Manual city priority takes precedence');c.workPolicy=action.key;c.workPolicyAuto=!!action.automatic;break;}
case 'choose-patron':{if(!s.cities.length||s.leaderId||!Object.hasOwn(LEADERS,action.key)||!patronAvailable(s,action.key))return bad('Choose one available historical patron after founding a city');s.leaderId=action.key;s.society={...society(s)};for(const q of s.units)if(signature(s,q.type)){q.variant=s.leaderId;q.mp=Math.min(q.mp,movement(q))}log(s,LEADERS[action.key].name+' joins the council. '+LEADERS[action.key].ability+'.');break;}
case 'city-state-favour':{const why=s.factionName?'Not yet':FAVOURS.askCityStateFavour(engine,s,map,action,text=>log(s,text));if(why)return bad(why);break;}
case 'publish-museum':{const why=publishMuseum(s,text=>log(s,text));if(why)return bad(why);break;}
case 'culture-start':case 'civic-study':case 'civic-auto':case 'civic-policy':case 'civic-focus':{const error=civicAction(s,action);if(error)return bad(error);break;}
case 'city-state-pact':{const offer=cityStateOffer(s,action.id);if(!offer?.available)return bad('Discover an independent city, found a home, and meet its terms');s.gold-=offer.cost;s.cityStatePacts=[...(s.cityStatePacts||[]),action.id];log(s,offer.city.name+' signs a friendship compact.'+(offer.quest?' Their request is fulfilled.':''));break;}
case 'pantheon':{if(!s.cities.length||!Object.hasOwn(PANTHEONS,action.key))return bad('Found a city and choose a founding tradition');if(pantheonOf(s))return bad('This timeline has already chosen a founding tradition');s.society={...society(s),pantheon:action.key};log(s,'The people establish '+PANTHEONS[action.key].name+'.');break;}
case 'worldview':{if(!s.cities.length||!Object.hasOwn(WORLDVIEWS,action.key))return bad('Found a city and select a worldview');s.society={...society(s),worldview:action.key};break;}
case 'value':{if(!s.cities.length||!Object.hasOwn(VALUES,action.key))return bad('Unknown value');const b=society(s);s.society={...b,values:b.values.includes(action.key)?b.values.filter(k=>k!==action.key):[...b.values.slice(-1),action.key]};break;}
case 'claim':{if(!s.cities.length||!Object.hasOwn(CLAIMS,action.key))return bad('Unknown claim');const b=society(s);if(b.claim?.key===action.key)return bad('Already adopted');s.society={...b,claim:{key:action.key,adopted:s.turn,tested:false}};break;}
case 'examine':{const b=society(s);if(!b.claim||b.claim.tested||s.science<3)return bad('Examination costs 3 science');s.science-=3;s.society={...b,claim:{...b.claim,tested:true}};log(s,'Evidence: '+CLAIMS[b.claim.key][2]);break;}
case 'discard-claim':{s.society={...society(s),claim:null};break;}
case 'upgrade-throne':{const b=society(s);if(!s.cities.length||b.throne>=throneLevel(s))return bad('Reach the next milestone first');s.society={...b,throne:b.throne+1,cohesion:Math.min(100,b.cohesion+3)};log(s,'The throne room becomes '+THRONES[b.throne+1][0]+'.');break;}
case 'vow':{const sworn=Number.isInteger(action.size)?swearVow(engine,s,vowRoom(s,map),action.kind,action.size):null;if(!sworn)return bad('Choose one vow you can still keep. One at a time, and not one of your last two so soon');log(s,playerFactionName(s)+' vows: '+vowText(sworn.kind,sworn.need)+' by turn '+sworn.by+'.');break;}
case 'vow-give':{const now=activeVow(s),r=s.rivals[action.rival];if(now?.kind!=='hand'||!vowPartners(s).includes(action.rival)||!Number.isInteger(action.gold)||action.gold<1||action.gold>now.need-now.done||action.gold>s.gold)return bad('Give up to what you promised, to a civilization you have met and are not fighting');s.gold-=action.gold;r.gold=(r.gold||0)+action.gold;log(s,action.gold+' gold given to '+r.name+'.');break;}
case 'assign-home':{if(!u||!c)return bad('Select a unit and home city');u.home=c.id;break;}
case 'settlement-stop':{
 if(u?.type!=='settler'||!Number.isInteger(u.settlementTarget))return bad('No settlement journey to stop');
 delete u.settlementTarget;
 if(action.reason==='danger')log(s,'Settler stopped · danger on the route.');
 else if(action.reason==='blocked')log(s,'Settler stopped · choose another site.');
 return {state:sealDiplomacy(s),error:''};
}
case 'move':{if(!u)return bad('Select a unit first');const standing=action.settlementRoute===true;
 if(standing){
  if(u.type!=='settler'||s.factionName||s.landing||resting(u)||!knownTiles(s).has(action.tile))return bad('Choose a visible settlement site');
  const why=settlementReason(s,map,action.tile);if(why)return bad(why);
 }else if(u.type==='settler'){delete u.settlementTarget;delete u.settlementArrived}
 u.fortified=false;delete u.standingFortify;
 let p=standing?travelPlan(engine,old,map,u.tile,{to:action.tile,knownOnly:true,maxEdge:movement(u)}).route(action.tile):action.knownOnly?travelPlan(engine,old,map,u.tile,{to:action.tile,knownOnly:true}).route(action.tile):path(engine,old,map,u.tile,action.tile);
 if(!p||!p.length)return bad('No passable route');
 if(standing){if(settlementDanger(s,[u.tile,...p]))return bad('Danger on the settlement route');u.settlementTarget=action.tile;delete u.settlementArrived;u.autoOrder=false;}
 let n=0,route=[u.tile],sight=sightRadius(u,engine),beforeSight=s.explored.length,travel=travelCostReader(engine,old,map);for(const k of p){let cost=travel(u.tile,k);if(cost>u.mp)break;if(s.frontierEncounters===1&&frontierLiving(s).some(q=>q.tile===k)){reveal(s,k,0);break}u.mp-=cost;u.tile=k;route.push(k);n++;reveal(s,k,sight);if(citylessContract(s)){if(citylessStep(s,u,k,text=>log(s,text)))break}else if((Array.isArray(s.ruinSites)?map[k].ruin:map[k].site)&&!s.sites.includes(k)){s.sites.push(k);s.gold+=15;s.science+=6;if(discoverFind(s,k,rnd(s.seed+k*71)))log(s,'A discovery awaits your decision.');const relic=Object.keys(RELICS)[Math.floor(rnd(s.seed+k*53)*4)];if(!(s.relics||[]).includes(relic)){s.relics=[...(s.relics||[]),relic];log(s,'Relic discovered: '+RELICS[relic][0]+'. '+RELICS[relic][1]+'.')}else log(s,'An ancient site reveals lost knowledge and 15 gold.')}if(standing&&(enemyNear(s,u)||frontierVisible(s).some(q=>p.includes(q.tile)))){delete u.settlementTarget;log(s,'Settler stopped · danger on the route.');break}}if(!n)return bad('Not enough movement this turn');if(standing&&u.tile===action.tile){delete u.settlementTarget;u.settlementArrived=true}companionAdvance(engine,s,u,'reveal',s.explored.length-beforeSight);motion={unit:u.id,tiles:route};break;}
case 'ruin-search':{const why=beginRuinSearch(s,action.key);if(why)return bad(why);log(s,'Atlas searches the deeper chamber. The cache will be ready next turn.');break;}
case 'vault-guardian':{
 const q=vaultGuardianOffer(s,map,action.key);if(!q?.ready||q.quote!==action.quote)return bad('The challenge changed. Inspect the workshop again.');
 const why=beginVaultGuardian(s,q,text=>log(s,text));if(why)return bad(why);break;
}
case 'ruin-encounter':{
 const why=beginRuinEncounter(s,action.key);if(why)return bad(why);
 const q=allFinds(s).find(v=>v.key===action.key),d=ruinAdventure(s,q).encounter;
 log(s,d.title+' · expedition arranged. Cache ready in '+d.turns+' '+(d.turns===1?'turn':'turns')+'.');break;
}
case 'river-charter-choice':{if(action.choice===1&&!riverCharterView(engine,s,map)?.canEscort)return bad('The escort needs Atlas at the refuge and a known path home.');const why=chooseRiverCharter(s,action.choice,text=>log(s,text));if(why)return bad(why);break;}
case 'opening-find':{
 const q=pendingFinds(s).find(v=>v.key===action.key),p=q&&Number.isInteger(action.choice)&&OPENING_FINDS[q.kind].choices[action.choice];
 if(!p||q.kind==='river-charter')return bad('Choose one available discovery reward');if(!findChoiceUseful(s,q,p))return bad('These trails are already charted. Choose the supplies instead.');
 const ruin=ruinAdventure(s,q);if(ruin?.waiting)return bad(ruin.encounter?.waiting?'The expedition cache will be ready in '+ruin.encounter.remaining+' '+(ruin.encounter.remaining===1?'turn':'turns')+'.':'The deeper cache will be ready next turn.');
 claimOpeningFind(s,old,map,q,p,ruin,action);
 break;
}
case 'rally':case 'ward':{
 if(!u||u.type!=='traveler')return bad('Select Atlas');
 const offer=heroCommandOffers(engine,s,u).find(q=>q.mode===action.type&&q.ready);
 if(!offer)return bad('Atlas needs a ready command and nearby allies; only one command per turn');
 for(const q of offer.targets){if(offer.mode==='rally'){q.rallied=true;q.rallyStrength=offer.strength}else q.warded=offer.strength}
 u.mp--;u.rallied=true;
 const title=offer.mode==='rally'?'Rally allies':'Guardian ward',detail=offer.targets.length+' nearby '+(offer.targets.length===1?'ally':'allies')+' · +'+offer.strength+(offer.mode==='rally'?' attack this turn':' protection through rival response');
 log(s,'Atlas: '+title+' · '+detail+'.');
 if(!(s.commandMoments||[]).some(q=>q.mode===offer.mode))s.commandMoments=[...(s.commandMoments||[]),{mode:offer.mode,title,detail,tile:u.tile,turn:s.turn}];
 break;
}
case 'attune-gate':{
 const hero=s.units.find(q=>q.type==='traveler');if(!hero||!hero.mp||!nearbyGates(s,map).includes(action.tile))return bad('Atlas must be next to an unawakened known ruin with movement remaining');
 const t=travelerStatus(s),world=nextGatewayWorld(s),effects=relicGadgetEffects(engine,s);if(world)s.gatewayLinks={...(s.gatewayLinks||{}),[action.tile]:world.id};s.attunedGates=[...(s.attunedGates||[]),action.tile];s.lastGateTurn=s.turn;hero.mp--;s.traveler={anchor:hero.id,charge:Math.min(t.max,t.charge+effects.gateCharge),max:t.max,used:t.used};s.science+=4;reveal(s,action.tile,3);log(s,'Ancient gate awakened: +4 science and up to '+effects.gateCharge+' relic charges.');const echo=claimCityEcho(s,action.tile);if(echo)log(s,echo);break;}
case 'restore-gate':{
 const hero=s.units.find(q=>q.type==='traveler'),cost=restoreOpen(s)?restoreCost(engine,s):0;
 if(!restoreOpen(s))return bad('Gates can be restored once the Network stage is complete');
 if(!hero?.mp||distance(hero.tile,action.tile)>1||!canRestoreGate(s,action.tile))return bad('Atlas must stand by an awakened gate whose world she has explored');
 if(gateCooldown(s))return bad('The gates settle for '+gateCooldown(s)+' more turns');if(s.science<cost)return bad('Restoring this gate takes '+cost+' science');
 s.science-=cost;hero.mp=0;s.lastGateTurn=s.turn;s.restoredGates=[...restoredGates(s),action.tile];log(s,dimensionFor(s,action.tile).name+' gate restored · '+restoredGates(s).length+' of the circle.');break;
}
case 'other-traveller-trade':{
 const q=otherTravellerOffer(s,map);if(!q||q.used||!q.useful||!q.affordable)return bad('No affordable new chart exchange is available.');
 s.science-=q.cost;if(q.target!==null)reveal(s,q.target,1);if(q.charge)s.traveler={...s.traveler,charge:Math.min(s.traveler.max,s.traveler.charge+1)};
 s.otherTraveller={version:1,trust:Math.min(3,q.trust+1),exchange:{turn:s.turn,gate:q.target,charge:q.charge,cost:q.cost,trustBefore:q.trust}};
 log(s,'Elias Vale exchanged charts: '+(q.target!==null?'a hidden gate revealed. ':'')+(q.charge?'+1 relic charge. ':'')+'−'+q.cost+' science.');break;}
case 'expedition':{
 const hero=s.units.find(q=>q.type==='traveler'),g=expeditionOptions(s,map).find(g=>g.tile===action.tile),pick=expeditionChoice(engine,s,g?.world,action.choice,g?.tile??null,action.legendary===true);
 if(!hero||!g||!pick||!Number.isInteger(action.choice))return bad('Atlas needs a charged awakened gateway, movement and an unvisited world');
 if(health(hero)<=pick.hp)return bad('Atlas is too injured for this expedition');
 if(!pick.affordable)return bad((s.traveler?.charge??0)<pick.charge?'This expedition requires '+pick.charge+' relic charges':'This costs '+pick.price+' gold');if(pick.requiresCity)return bad('Settle a city before bringing this reward home');
 const gear=action.loot==='pack'?expeditionLootPreview(s,g.world.id,action.choice,pick.artifact):null;
 if(pick.legendary?.item&&!packSpend(s,pick.legendary.item))return bad('The legendary route needs its charged packed gear');
 const t=travelerStatus(s);hero.mp=0;hero.hp=Math.min(100,health(hero)-pick.hp+pick.heal);s.traveler={anchor:hero.id,charge:t.charge-pick.charge,max:t.max,used:t.used+pick.charge};s.science+=pick.science;s.gold+=pick.gold-pick.price;if(pick.production&&s.cities[0])s.cities[0].production+=pick.production;
 if(pick.food&&s.cities[0])s.cities[0].food+=pick.food;if(pick.radius)reveal(s,g.tile,pick.radius);
 if(pick.recruit){const companion=unit(s,pick.recruit,s.cities[0].tile);companion.mp=0;if(pick.companion){companion.companion=pick.companion;if(s.companionTravel===1&&pick.companion==='plateau')companion.trailblazer=1} s.units.push(companion)}
 s.expeditions=[...(s.expeditions||[]),{world:g.world.id,tile:g.tile,choice:action.choice,artifact:pick.artifact,turn:s.turn,...(pick.legendary?{legendary:{...pick.legendary}}:{}),...(pick.charge>1||pick.errand||g.world.companion?{boon:{food:pick.food,production:pick.production,heal:pick.heal,revealed:pick.revealed,recruit:pick.recruit,...(pick.companion?{companion:pick.companion,perk:pick.perk}:{}),...(pick.errand?{errand:pick.errand}:{}),charge:pick.charge}}:{})}];
 log(s,'Beyond the gate: '+g.world.name+' · '+pick.artifact+' recovered.');if(s.otherTraveller?.version===1&&s.expeditions.length===1)log(s,'A letter from Elias Vale waits in Atlas’s journal.');if(pick.legendary){if(pick.legendary.gem)packEarnGem(s);log(s,'Legendary expedition: '+pick.legendary.name+(pick.legendary.item?' · one '+pick.legendary.gear+' charge spent.':' · Elian assisted.')+(pick.legendary.gem?' +1 Chrono gem.':''));}if(pick.companion)log(s,COMPANIONS[pick.companion].name+' joins the journey. '+companionPerk({companion:pick.companion},engine)+'.');
 if(pick.unlocks&&!(s.relicMoments||[]).some(m=>m.family===pick.family.id)){
  s.traveler.charge=Math.min(t.max,s.traveler.charge+1);
  s.relicMoments=[...(s.relicMoments||[]),{family:pick.family.id,world:g.world.id,turn:s.turn}];
  log(s,pick.family.name+' resonance awakened. '+pick.family.effect+'; one charge restored.')
 }
 if(equipmentMode(s)){const recovered=packLoot(s).find(x=>x.id==='loot:'+s.seed+':world:'+g.world.id);if(recovered){const equip=action.loot==='pack'&&!gearTreeMode(s),why=equip?equipGear(s,recovered.id):keepGear(s,recovered.id);if(!why)log(s,gearStats(recovered).name+(equip?' equipped.':' stored in Sanctuary.'))}}else if(gear){const why=packTake(s,gear.id);log(s,gearStats(gear).name+(why?' recovered · available in Pack for later.':' packed for the journey.'))}
 break;
}
case 'sanctuary-restore':{const result=restoreGear(s,action.key);if(result.error)return bad(result.error);log(s,GEAR[result.item.type].name+' restored by one charge · one Chrono gem spent.');return {state:sealDiplomacy(s),error:''};}
case 'sanctuary-craft':{const result=craftGear(s,action.key);if(result.error)return bad(result.error);log(s,GEAR[result.item.type].name+' crafted · '+(result.stored?'stored in the sanctuary.':'packed.'));return {state:sealDiplomacy(s),error:''};}
case 'sanctuary-build':{if(!s.units.some(u=>u.type==='traveler')||s.factionName)return bad('Atlas must be present.');const why=buildSanctuary(s,action.key);if(why)return bad(why);log(s,'Sanctuary facility built. It will support the next jump.');return {state:sealDiplomacy(s),error:''};}
case 'equipment-start':{
 if(s.factionName||!s.units.some(u=>u.type==='traveler'))return bad('Atlas must be present.');
 if(equipmentMode(s))return bad('Atlas already wears equipment.');
 enableEquipment(s);log(s,'Atlas now wears equipment. Unworn gear stays safe in Sanctuary.');break;
}
case 'gear-equip':case 'gear-keep':{
 if(s.factionName||!s.units.some(u=>u.type==='traveler')||!equipmentMode(s))return bad('Atlas must be present.');
 const why=action.type==='gear-equip'?equipGear(s,action.key):keepGear(s,action.key);
 if(why)return bad(why);log(s,action.type==='gear-equip'?'Equipment changed.':'Gear stored in Sanctuary.');break;
}
case 'gear-auto-sell':{if(!s.units.some(u=>u.type==='traveler')||s.factionName)return bad('Atlas must be present.');const why=setAutoSellDuplicates(s,action.on);if(why)return bad(why);break;}
case 'gear-replace':{if(!s.units.some(u=>u.type==='traveler')||s.factionName)return bad('Atlas must be present.');const why=packReplace(s,action.key,action.old);if(why)return bad(why);log(s,'Gear swapped. Previous item stored in the sanctuary.');break;}
case 'gear-take':case 'gear-discard':{
 if(s.factionName||!s.units.some(q=>q.type==='traveler'))return bad('Atlas must be present.');
 const item=(action.type==='gear-take'?packLoot(s):packItems(s)).find(x=>x.id===action.key);
 const error=action.type==='gear-take'?packTake(s,action.key):packDiscard(s,action.key);
 if(error)return bad(error);log(s,gearStats(item).name+(action.type==='gear-take'?' packed for the journey.'+(item.gemAward?' Chrono gem recovered!':''):' sent to the sanctuary stash.'));break;
}
case 'gear-move':case 'gear-rotate':case 'gear-autopack':{
 if(s.factionName||!s.units.some(q=>q.type==='traveler'))return bad('Atlas must be present.');
 const error=action.type==='gear-move'?packMove(s,action.key,action.x,action.y):action.type==='gear-rotate'?packRotate(s,action.key):packAuto(s);
 if(error)return bad(error);break;
}
case 'gear-socket':{
 if(s.factionName||!s.units.some(q=>q.type==='traveler'))return bad('Atlas must be present.');
 const item=packItems(s).find(x=>x.id===action.key),error=packSocket(s,action.key,action.socket);
 if(error)return bad(error);log(s,gearStats(item).name+(gearStats(item).socket?' reforged with ':' enhanced with ')+CHRONO_SOCKETS[action.socket].name+'.');break;
}
case 'gear-use':{
 const hero=s.units.find(q=>q.type==='traveler'),item=packItems(s).find(x=>x.id===action.key);
 if(!item)return bad('That item is not in the pack.');
 const offer=gearOffer({geometryOf,knownTiles,isMilitary,health,unitTitle,movement,travelerStatus,owners,improvementPreviews},s,item,{engine,map});
 if(!offer.ready)return bad(offer.reason);
 const portable=travellingForge(item),recipient=item.type==='hourglass'||portable?(action.target===undefined&&portable&&offer.targets.length===1?offer.targets[0]:offer.targets.find(q=>q.id===action.target)):null;
 if(item.type==='hourglass'&&!recipient)return bad('Choose an exhausted adjacent friendly civilian.');
 if(portable&&!recipient)return bad('Choose an owned city for the travelling forge.');
 const pattern=item.type==='patternwheel'?(action.kind===undefined&&offer.targets.length===1?offer.targets[0]:offer.targets.find(q=>q.kind===action.kind)):null;
 if(item.type==='patternwheel'&&!pattern)return bad('Choose a legal improvement for this tile.');
 const stats=gearStats(item);let detail='';
 if(item.type==='pulse'){
  const t=offer.targets.find(q=>q.id===action.target&&q.rival===action.rival);
  if(!t)return bad('Choose a hostile unit in range.');
  const r=s.rivals[t.rival],target=r.units.find(q=>q.id===t.id),damage=Math.min(stats.power,health(target));
  target.hp=health(target)-damage;if(!target.hp)r.units=r.units.filter(q=>q.id!==target.id);
  hero.mp=0;battle={from:hero.tile,to:target.tile,damage,counter:0,attacker:unitTitle(hero),defender:unitTitle(target),attackerFaction:playerFactionName(s),defenderFaction:r.name,presentation:{style:'relic',attackerId:hero.id,defenderId:target.id,defenderKind:'unit',attackerLost:false,defenderLost:!target.hp}};
  detail=damage+' damage to '+unitTitle(target)+(target.hp?'':' · defeated');
 }else if(item.type==='compass'){hero.mp=movement(hero);detail='movement restored'}
 else{
  hero.mp--;
  if(pattern){s.improvements[hero.tile]=pattern.kind;detail=pattern.name+' built'}
  if(item.type==='salve'){const gain=Math.min(stats.power,100-health(hero));hero.hp=health(hero)+gain;detail='+'+gain+' HP'}
  if(item.type==='lens'){const before=s.explored.length;reveal(s,hero.tile,stats.power);detail=(s.explored.length-before)+' hexes revealed'}
  if(item.type==='folio'){s.science+=stats.power;detail='+'+stats.power+' science'}
  if(item.type==='forge'){const city=portable?s.cities.find(c=>c.id===recipient.id):s.cities[0];city.production=(city.production||0)+stats.power;detail='+'+stats.power+(portable?' production in '+city.name:' capital production')}
  if(item.type==='seedvault'){s.cities[0].food+=stats.power;detail='+'+stats.power+' capital food'}
  if(item.type==='condenser'){const t=travelerStatus(s);s.traveler={anchor:t.anchor?.id??null,charge:t.charge+offer.gain,max:t.max,used:t.used};detail='+'+offer.gain+' relic charges'}
  if(item.type==='hourglass'){const target=s.units.find(q=>q.id===recipient.id);target.mp=Math.min(movement(target),target.mp+recipient.gain);detail=unitTitle(target)+' +'+recipient.gain+' movement'}
  if(item.type==='surgeon'){for(const target of offer.targets){const u=s.units.find(q=>q.id===target.id);u.hp=health(u)+target.gain}detail='+'+offer.targets.reduce((n,u)=>n+u.gain,0)+' HP across '+offer.targets.length+' friendly units'}
  if(item.type==='ward'){hero.warded=stats.ward;const gain=Math.min(stats.power,100-health(hero));hero.hp=health(hero)+gain;detail='warded · +'+gain+' HP'}
 }
 // Bonuses are derived from the same pre-use pack adjacency and quoted
 // effect as the inspector. The support tool is not consumed or refilled.
 const combo=offer.combo;
 if(combo){
  const extra=[];
  if(combo.hp){hero.hp=health(hero)+combo.hp;extra.push('+'+combo.hp+' Atlas HP')}
  if(combo.production){s.cities[0].production+=combo.production;extra.push('+'+combo.production+' capital production')}
  if(combo.charge){const t=travelerStatus(s);s.traveler={anchor:t.anchor?.id??null,charge:Math.min(t.max,t.charge+combo.charge),max:t.max,used:t.used};extra.push('+'+combo.charge+' relic charge')}
  if(combo.refund){hero.mp=Math.min(movement(hero),hero.mp+combo.refund);extra.push('move retained')}
  if(combo.ward>Math.max(0,Number(hero.warded)||0)){hero.warded=combo.ward;extra.push(combo.ward+' ward through the enemy turn')}
  if(extra.length)detail+=' · '+combo.name+': '+extra.join(' · ');
 }
 delete hero.held;delete hero.standingFortify;hero.fortified=false;
 packSpend(s,item.id);log(s,stats.name+': '+detail+'. '+(item.charges-1)+' charges left.');break;
}
case 'gadget':{
 const t=travelerStatus(s),g=GADGETS[action.gadget],effects=relicGadgetEffects(engine,s);if(!g||action.gadget==='echo')return bad('Unknown traveler device');
 if(s.factionName)return bad('Only the traveler has these gadgets');
 if(t.charge<g.cost)return bad('Not enough relic charge');
 if(action.gadget==='survey'){if(t.tile==null||around(t.tile,effects.survey).every(k=>s.explored.includes(k)))return bad('No unexplored land in scanner range. Move the traveler.');reveal(s,t.tile,effects.survey);log(s,'Wayfinder stone maps the surrounding land.')}
 if(action.gadget==='archive'){s.science+=effects.archive;log(s,'Memory tablet restores '+effects.archive+' science.')}
 if(action.gadget==='medkit'){const q=s.units.find(q=>q.id===action.unit);if(!q||!isMilitary(q)||health(q)>=100||distance(q.tile,t.tile)>2)return bad('Choose a wounded friendly military unit near the traveler');q.hp=Math.min(100,health(q)+effects.heal);log(s,'Healing relic restores '+PROJECTS[q.type].name+' health.')}
 s.traveler={anchor:t.anchor?.id??null,charge:t.charge-g.cost,max:t.max,used:(t.used||0)+1};break;
}
case 'recharge':{
 const t=travelerStatus(s);
 if(s.relicRecharge!==1&&action.policy!==1){
  // Preserve exact pre-rule history and legacy reducer wording.
  if(!s.techs.includes('electricity')||s.gold<20||t.charge>=t.max)return bad('Recharge requires electricity, 20 gold and an empty relic slot.');
  s.gold-=20;s.traveler={anchor:t.anchor?.id??null,charge:Math.min(t.max,t.charge+2),max:t.max,used:t.used};log(s,'Electricity recharges the traveler relics.');break;
 }
 const q=relicRechargeQuote(s);if(!q.ready)return bad(q.reason+'.');
 s.gold-=q.cost;s.traveler={anchor:t.anchor?.id??null,charge:t.charge+q.gain,max:t.max,used:t.used};s.relicRecharge=1;s.lastPaidRechargeTurn=s.turn;log(s,'Relics recharged for '+q.cost+' gold. Next paid recharge: turn '+(s.turn+5)+'.');break;
}
case 'war':{const r=s.rivals[action.rival];if(truceRemaining(s,r))return bad('Armistice has '+truceRemaining(s,r)+' turns remaining');if(!warReady(s,r))return bad('Contact a rival before declaring war');r.war=true;r.warSince=s.turn;r.treaty=false;delete r.tradeType;delete r.tradeSince;log(s,'War declared on '+r.name+'.');break;}
case 'peace':{const r=s.rivals[action.rival],offer=armisticeOffer(engine,s,r);if(!offer)return bad('No active war');if(!offer.ready)return bad('Armistice requires '+offer.cost+' gold');s.gold-=offer.cost;r.gold=(r.gold||0)+offer.cost;r.war=false;r.peaceUntil=offer.expires;delete r.warSince;log(s,'Armistice with '+r.name+' · '+(offer.cost?offer.cost+' gold · ':'')+'15 turns of peace.');break;}
case 'specialize':{if(!canSpecialize(u)||!Object.hasOwn(SPECIALTIES,action.key))return bad('Choose an unassigned veteran specialty');u.specialty=action.key;log(s,unitTitle(u)+' becomes a '+SPECIALTIES[action.key].name+'.');break;}
case 'upgrade-unit':{
 const offer=upgradeOffer(engine,s,u);if(!offer?.ready)return bad('Upgrading requires known technology, enough gold and a ready unit in a friendly city');
 const name=unitTitle(u);s.gold-=offer.cost;u.type=offer.type;delete u.variant;u.mp=0;u.fortified=false;delete u.standingFortify;u.rallied=false;delete u.rallyStrength;log(s,name+' upgraded to '+offer.name+'.');break;
}
// Per-unit orders belong to the saved expedition, not to browser preferences.
// Toggling a preference itself must not advance milestones or spend resources.
case 'unit-auto':{
 if(s.factionName||!u||u.type==='traveler'||!['scout','builder','settler'].includes(u.type)&&!isMilitary(u)||typeof action.enabled!=='boolean')return bad('Choose a unit and an automation preference');
 u.autoOrder=action.enabled;
 if(action.enabled){if(u.type==='settler'){delete u.settlementTarget;delete u.settlementArrived}delete u.held;if(standingFortified(u)){delete u.standingFortify;u.fortified=false}}
 return {state:sealDiplomacy(s),error:''};
}
case 'unit-auto-clear':{
 if(s.factionName)return bad('Only the player can reset standing orders');
 for(const q of s.units)delete q.autoOrder;
 return {state:sealDiplomacy(s),error:''};
}
case 'fortify':{if(!isMilitary(u)||!u.mp)return bad('Select a ready military unit');u.fortified=true;if(action.standing===false)delete u.standingFortify;else u.standingFortify=true;u.mp=0;break;}
case 'hold':{if(!u)return bad('Select a unit first');if(resting(u))return bad('This unit is already resting');u.held=true;break;}
case 'journey':{
 if(u?.type!=='traveler')return bad('Only Atlas travels to gates');
 const expedition=action.mode==='expedition';
 if(expedition&&action.tile==null){if(s.landing)return bad('Settle your first city before exploring');if(standingFortified(u)){delete u.standingFortify;u.fortified=false}u.journey={gate:null,on:true,mode:'expedition'};break}
 const g=knownGates(s,map).find(g=>g.tile===action.tile);if(!g)return bad('Choose a known gate');
 if(g.attuned&&!canRestoreGate(s,g.tile)&&(s.expeditions||[]).some(e=>e.world===dimensionFor(s,g.tile)?.id))return bad('That world has already been explored');
 if(standingFortified(u)){delete u.standingFortify;u.fortified=false}u.journey={gate:g.tile,on:true,...(expedition?{mode:'expedition'}:{})};break;
}
case 'journey-stop':{
 if(!u?.journey)return bad('Atlas is not on a journey');const news=JOURNEY_NEWS[action.why];if(news&&!u.journey.on)return bad('Atlas has already stopped');
 u.journey={gate:u.journey.gate,on:false,...(news?{why:action.why}:{}),...(action.why==='enter'&&u.journey.mode==='expedition'?{mode:'expedition'}:{})};if(news)log(s,news(gateName(s,u.journey.gate)));break;
}
case 'wake':{if(!resting(u))return bad('Select a waiting or fortified unit');delete u.held;if(standingFortified(u)){delete u.standingFortify;u.fortified=false}break;}
case 'wake-all':{const rest=s.units.filter(resting);if(!rest.length)return bad('No waiting or fortified units');
 for(const v of rest){delete v.held;if(standingFortified(v)){delete v.standingFortify;v.fortified=false}}
 log(s,rest.length+' resting units woken.');break;}

case 'caravan-rescue':{const why=startCaravanRescue(s,action.target,text=>log(s,text));if(why)return bad(why);break;}
case 'frontier-parley':{
 const q=frontierParleyOffer(engine,s,map,u,action.target);
 if(!q||action.quote!==q.quote)return bad('The terms changed. Inspect the raider camp again.');
 const target=s.frontierSites.find(t=>t.id===q.target);
 // Same site identity and one permanent clear receipt; no XP, combat bond,
 // aftermath or other discovery. The camp's occupants leave peacefully.
 u.mp=0;u.fortified=false;delete u.standingFortify;target.hp=0;s.gold+=q.gold;
 target.cleared={turn:s.turn,by:s.factionName||'player',unit:u.id,gold:q.gold,food:0,method:'parley'};
 log(s,'Raider camp stood down · +'+q.gold+' gold · no injuries.');
 break;}
case 'attack':{
 if(!u||!isMilitary(u)||!u.mp)return bad('Select a ready military unit');
 const t=combatTargets(s,u).find(t=>t.id===action.target&&t.rival===action.rival&&t.kind===action.kind);
 if(!t)return bad('Target out of range, not visible or not at war');
 const wild=t.kind==='hostile',r=wild?null:s.rivals[t.rival],target=(wild?s.frontierSites:t.kind==='city'?r.cities:r.units).find(v=>v.id===t.id),v=attackPreview(s,map,u,t,engine);
 battle={from:u.tile,to:t.tile,damage:v.damage,counter:v.counter,attacker:unitTitle(u),defender:t.kind==='city'?t.name:unitTitle(target),attackerFaction:playerFactionName(s),defenderFaction:wild?'Frontier':r.name,presentation:{style:MILITARY[u.type].range>1?'ranged':'melee',attackerId:u.id,defenderId:target.id,defenderKind:t.kind,...(v.breach?{breach:true}:{}),...(v.bondAssist?{bondAssist:v.bondAssist}:{}),...(wild?{frontierType:target.type}:{}),attackerLost:v.remainingHP<=0,defenderLost:t.kind!=='city'&&v.targetHP<=0},...(v.rally||v.ward||v.enemyWard?{command:{rally:v.rally,ward:v.ward,enemyWard:v.enemyWard}}:{})};u.hp=v.remainingHP;u.mp=0;u.fortified=false;delete u.standingFortify;target.hp=v.targetHP;
 if(v.bondAssist&&v.damage>0){
   u.bondAssistTurn=s.turn;
   const partner=s.units.find(q=>q.id===v.bondAssist.id);partner.bondAssistTurn=s.turn;
   if(!s.factionName){s.bondTandemReceipt=1;log(s,unitTitle(u)+' and '+unitTitle(partner)+' strike together · +'+v.bondAssist.bonus+' attack.')}
 }
 if(wild)recordCaravanStrike(s,u,target,v.damage);
 if(u.hp){companionAdvance(engine,s,u,'attack',1);strengthenBond(s,s.units,u);const before=veteranRank(u,engine);u.xp=veteranAward(u,true,!target.hp,engine);if(veteranRank(u,engine)>before)log(s,unitTitle(u)+' earned '+veteranName(u)+' rank.')}
 if(t.kind==='unit'&&isMilitary(target)&&target.hp){strengthenBond(s,r.units,target);const before=veteranRank(target,engine);target.xp=veteranAward(target,false,!u.hp,engine);if(veteranRank(target,engine)>before)log(s,unitTitle(target)+' earned '+veteranName(target)+' rank.')}
 if(!s.factionName||t.rival===0)log(s,battle.attackerFaction+' '+battle.attacker+' attacks '+(t.kind==='city'?t.name:battle.defenderFaction+' '+battle.defender)+' · '+v.damage+' damage, '+v.counter+' counter.');
 if(v.breach){target.fortified=false;delete target.standingFortify;if(!s.factionName||t.rival===0)log(s,unitTitle(target)+' defenses breached · no longer fortified.')}
 if(!u.hp)s.units=s.units.filter(x=>x.id!==u.id);
 if(!target.hp){if(wild){const receipt=clearFrontier(s,u,target);if(receipt&&!firstHourCombatChart(s,target,reveal,text=>log(s,text)))rememberFrontierAftermath(s,target);const guide=receipt&&recruitFrontierGuide(s,target,u,map);if(receipt&&(!s.factionName))log(s,unitTitle(target)+' cleared · +'+receipt.gold+' gold'+(receipt.food?', +'+receipt.food+' food':'')+(guide?' · Trail guide joins (Auto explore next turn)':'')+'.')}else if(t.kind==='unit')r.units=r.units.filter(x=>x.id!==t.id);
 else if(MILITARY[u.type].range===1&&u.hp&&!(s.factionName&&t.rival!==0&&r.cities.length===1)){
   // Capture a city without changing object IDs; its saved ownership and infrastructure survive.
   r.units=r.units.filter(x=>x.tile!==t.tile);
   if(r.cities.length===1&&s.factionName&&t.rival===0){r.defeated=true;target.hp=1}
   else {r.cities=r.cities.filter(x=>x.id!==t.id);target.hp=50;target.project=null;delete target.queue;delete target.pinnedTiles;target.production=0;target.heritage??=cityHeritage(r.leaderId,r.arrival?.region);s.cities.push(target);const from=u.tile;u.tile=target.tile;if(from!==u.tile)motion={unit:u.id,tiles:[from,u.tile]};reveal(s,target.tile,3);if(!r.cities.length){r.defeated=true;r.war=false;r.units=[];r.treaty=false}}
   battle.capture={id:target.id,city:target.name,from:r.name,to:playerFactionName(s),tile:t.tile};
   if(!s.factionName||t.rival===0)log(s,playerFactionName(s)+' captures '+t.name+'.');
 }else target.hp=1;
 }
 break;}
case 'settle':{if(!u||u.type!=='settler')return bad('Select a settler');const why=settlementReason(s,map,u.tile);if(why)return bad(why);const first=s.landing&&s.foundingCouncil===1;if(action.councilChoice!==undefined&&(!first||!Number.isInteger(action.councilChoice)||!OPENING_FINDS.council.choices[action.councilChoice]))return bad('Choose a valid first council');let founded=city(s,u.tile);initializeSingleCity(s,founded);if(s.fieldworks===1&&s.improvements[u.tile]==='fort')delete s.improvements[u.tile];s.cities.push(founded);s.units=s.units.filter(x=>x!==u);if(s.landing){grantParallelCapital(s,founded);s.openingTechBase=s.techs.length;if(first)addFind(s,'council','council',founded.tile,{deferred:true});else addFind(s,'council','council',founded.tile);s.landing=false;s.heroIntroduced=true;founded.project='builder';s.units.push(unit(s,'scout',founded.tile,founded.id));for(const q of s.units){q.home=founded.id;if(s.openingAdventure===1&&q.type==='traveler')q.journey={gate:null,on:true,mode:'expedition'};}seedFrontier(s,map,geometryOf(s),founded.tile,rnd);const trial=closingGateStatus(s);if(trial){const h=s.units.find(q=>q.type==='traveler');if(h?.journey)h.journey={gate:trial.gate??null,on:false,mode:'expedition'};if(!Number.isSafeInteger(trial.gate))log(s,'No reachable guarded gate from this settlement. You may retreat after five turns and bank earned memories.');else log(s,'Closing Gate · clear Gate raiders, recover their gate relic, return here by Turn '+trial.deadline+'.');}}reveal(s,founded.tile,3);log(s,founded.name+' founded.');
 if(first){const q=pendingFinds(s).find(v=>v.key==='council');if(q){const choice=action.councilChoice??0;claimOpeningFind(s,s,map,q,OPENING_FINDS.council.choices[choice],null,{choice,loot:'keep'},action.councilChoice===undefined)}}
 break;}
case 'improve':{if(!u||u.type!=='builder')return bad('Select a builder');if(urbanOccupiedTiles(s).has(u.tile))return bad('This hex is reserved for city buildings');if(u.mp<1)return bad('Builder has worked this turn');if(s.improvements[u.tile])return bad('This tile already has an improvement');if(owners(s)[u.tile]!==0)return bad('Improve land inside your border');if(['water','mountain'].includes(map[u.tile].terrain))return bad('Choose dry land');const choices=improvementKinds(engine,s,map[u.tile]),kind=action.kind??choices[0];if(!choices.includes(kind))return bad('That improvement requires different land or discoveries');s.improvements[u.tile]=kind;u.mp=0;log(s,'A '+kind+' opens near your settlement.');
 const [,food,craft]=companionStats(u,engine),home=s.cities.find(c=>c.id===u.home)||s.cities[0];
 if(home&&(food||craft)){home.food+=food;home.production+=craft;log(s,unitTitle(u)+' shares knowledge with '+home.name+' · '+companionPerk(u,engine)+'.')}companionAdvance(engine,s,u,'improve',1);break;}
case 'rename-city':{
 const result=renameCityName(s,action.city,action.name);if(result.error)return bad(result.error);
 if(c.name===result.name)return {state:input,error:''};
 const before=c.name;c.name=result.name;c.renamed=true;log(s,before+' renamed to '+c.name+'.');
 // Renaming is cosmetic. No economic progress, objective rewards or other turn
 // consequences, and old journals and branches retain their original names.
 return {state:sealDiplomacy(s),error:''};
}
case 'project':{if(!c||!selectProject(s,c,action.project,map,true))return bad('Project not available');if(s.openingArtisans===2&&s.turn===1&&c===s.cities[0]&&pendingFinds(s).some(q=>q.kind==='council'))s.openingManualBuild=true;break;}
case 'demolish-building':{const offer=demolitionOffer(engine,s,map,action.city,action.key);if(!offer.ready)return bad(offer.reason);if(action.quote!==demolitionQuote(offer))return bad('Review the current demolition consequences first');removeUrbanBuilding(s,map,c,action.key);log(s,c.name+' demolished '+projectTitle(s,action.key)+'.');break;}
case 'stop-program':{if(!c||!programOf(c.project))return bad('No standing program to stop.');c.project=null;if(queuedProjects(c).length||repeatingProject(c))startQueued(s,c,map);break;}
case 'repeat-project':{
 if(!c)return bad('Choose a city');
 if(action.project===null){if(!repeatingProject(c))return bad('No repeating project');delete c.repeatProject;break}
 if(PROJECTS[action.project]?.type!=='unit'||!availableProject(s,c,action.project,map))return bad('Only available unit projects can repeat');
 c.repeatProject=action.project;if(!c.project)startQueued(s,c,map);break;
}

case 'queue-project':{if(!c||!canQueueProject(s,c,action.project,map))return bad('Project cannot be queued');if(!c.project){selectProject(s,c,action.project,map);break}const offer=urbanSitesEnabled(s)?urbanConstructionOffer(s,map,c,action.project,'queue'):null;c.queue=[...queuedProjects(c),action.project];keepUrbanReservation(s,c,action.project,offer);break;}
case 'queue-remove':{const q=queuedProjects(c),i=action.index;if(!c||!Number.isInteger(i)||i<0||i>=q.length)return bad('Unknown queued project');c.queue=q.filter((_,j)=>j!==i);break;}
case 'queue-up':{const q=[...queuedProjects(c)],i=action.index;if(!c||!Number.isInteger(i)||i<1||i>=q.length)return bad('Cannot move this order earlier');[q[i-1],q[i]]=[q[i],q[i-1]];c.queue=q;break;}

case 'research':{if(!selectResearch(s,action.tech))return bad('Technology prerequisites not met');break;}
case 'plan-research':{if(!planResearch(s,action.tech))return bad('Discovery already known or planned');break;}
case 'clear-research-plan':{s.researchQueue=[];break;}
case 'remove-research-plan':{const q=queuedResearch(s),id=action.tech;if(!q.includes(id))return bad('Discovery is not planned');const removed=new Set([id]);let changed=true;while(changed){changed=false;for(const k of q){const t=byTech(k);if(techNeeds(t).some(q=>removed.has(q))&&!removed.has(k)){removed.add(k);changed=true}}}s.researchQueue=q.filter(k=>!removed.has(k));break;}

case 'buy-buildings':{
 if(!buildingBatch)return bad('Review a building purchase quote first.');
 // Recheck each exact legal offer on the transaction draft. No speculative
 // rewards are included in the spending budget; all or nothing on mismatch.
 for(const q of buildingBatch.orders){const city=s.cities.find(v=>v.id===q.id),offer=city&&buildingPurchaseOffer(engine,s,map,city,q.target);
  if(!offer||JSON.stringify(offer)!==JSON.stringify(q)||s.gold-q.cost<buildingBatch.reserve)return bad('The treasury or orders changed. Review the new quote.');
  s.gold-=q.cost;buyBuildingLocal(engine,s,map,city,q.target,false,q.site||null)
 }
 log(s,'Bought '+buildingBatch.orders.length+' buildings · '+buildingBatch.total+' gold.');break;
}
case 'buy':{if(!c||!c.project||programOf(c.project)||!availableProject(s,c,c.project,map))return bad('Choose an available project');let cost=projectCost(engine,s,c.project),price=rushPrice(engine,s,c);if(s.gold<price)return bad('Not enough gold');s.gold-=price;c.production=cost;break;}
case 'court-exchange':{
 const q=courtOptions(engine,s,action.rival).find(o=>o.kind===action.kind),r=s.rivals[action.rival];if(!q)return bad('This diplomatic exchange is unavailable');
 s.gold+=q.gold;s.science+=q.science;if(q.radius)reveal(s,q.tile,q.radius);
 s.courtVisits=[...courtReceipts(s),{partner:courtPartner(r),name:r.name,kind:q.kind,turn:s.turn}];log(s,q.name+' completed with '+r.name+'.');break;
}
case 'trade':{const r=s.rivals[action.rival];if(!directTreatyReady(s,action.rival))return bad('Contact a peaceful court and research Currency first');if(s.gold<12)return bad('Treaty costs 12 gold');const kind=action.kind??treatyChoice(s.focus);if(!Object.hasOwn(TREATY_TYPES,kind))return bad('Unknown treaty type');s.gold-=12;r.treaty=true;r.tradeType=kind;r.tradeSince=s.turn;rememberResourceAccord(s,r,kind);log(s,TREATY_TYPES[kind].name+' signed with '+r.name+'.');
 // A merchant companion answers the first treaty with each court, never a renewed one.
 for(const q of s.units)if(companionOf(q)?.journey==='trade'&&!q.courts?.includes(courtPartner(r))){q.courts=[...(q.courts||[]),courtPartner(r)];companionAdvance(engine,s,q,'trade',1)}
 break;}
case 'renegotiate':{const r=s.rivals[action.rival];if(!renegotiateReady(s,r))return bad('Wait five turns before renegotiating an active treaty');if(!Object.hasOwn(TREATY_TYPES,action.kind)||action.kind===treatyKind(r))return bad('Choose a different treaty');if(s.gold<6)return bad('Renegotiation costs 6 gold');s.gold-=6;r.tradeType=action.kind;r.tradeSince=s.turn;rememberResourceAccord(s,r,action.kind);log(s,TREATY_TYPES[action.kind].name+' replaces the treaty with '+r.name+'.');break;}
case 'rebuild-choice':{const err=applyRebuildChoice(engine,s,action.key);if(err)return bad(err);log(s,REBUILD_ROUTES[action.key].name+' chosen.');const receipt=claimRebuild(engine,s);if(receipt)log(s,'Capital rebuilt · '+(receipt.gold?'+'+receipt.gold+' gold':'+'+receipt.science+' science')+'.');break;}
case 'roman-choice':{const err=applyRomanPolicy(engine,s,action.key);if(err)return bad(err);log(s,ROMAN_CHOICES[action.key].name+' adopted after the empire.');break;}
case 'harvest-choice':{const err=applyHarvestChoice(engine,s,action.key);if(err)return bad(err);log(s,HARVEST_CHOICES[action.key].name+' adopted for the harvest crisis.');break;}
case 'turn':{
 if(s.landing)return bad('Found your first city before ending the turn');
 s.turn++;delete s.autoSpending;
 if(citylessContract(s)){
  frontierPressureEvents=applyFrontierPressure(engine,s,map,{geo:geometryOf(s),own:owners(s),unitTitle,log:text=>log(s,text)});
  for(const v of s.units){if(v.fortified&&v.tile===s.cityless.refuge)v.hp=Math.min(100,health(v)+20);v.fortified=!!v.standingFortify;delete v.rallied;delete v.rallyStrength;delete v.warded;v.mp=movement(v)}
  citylessCheck(s,text=>log(s,text));break;
 }
 if(s.frontierPressure===1)frontierPressureEvents=applyFrontierPressure(engine,s,map,{geo:geometryOf(s),own:owners(s),unitTitle,log:text=>log(s,text)});
 if(s.romanCrisis&&s.turn===s.romanCrisis.ends+1)log(s,'Trade stabilizes. The council’s legacy endures.');
 if(s.harvestCrisis&&s.turn===s.harvestCrisis.ends+1)log(s,'The failed summer is over. Harvests recover.');
 for(const u of s.units)if(!s.cities.some(c=>c.id===u.home))u.home=s.cities.slice().sort((a,b)=>distance(a.tile,u.tile)-distance(b.tile,u.tile)||a.id-b.id)[0]?.id;
 advanceEconomy(engine,s,map);
 const alreadyBuilt=new Set(WORLD_WONDERS.filter(k=>worldWonderHolder(s,k)));
 for(let j=0;j<s.rivals.length&&!s.victory;j++)advanceRival(engine,s,map,j,rivalMotions,battles);
 if(s.world&&!s.victory)rivalAffairs(engine,s);
 // Companions who keep watch: a turn counts when it ends in one of your cities.
 for(const u of s.units)if(companionOf(u)?.journey==='guard'&&s.cities.some(c=>c.tile===u.tile))companionAdvance(engine,s,u,'guard',1);
 for(const u of s.units)if(u.warded)delete u.warded;
 let newWonder=false;
 for(const key of WORLD_WONDERS){const holder=worldWonderHolder(s,key);if(holder&&!alreadyBuilt.has(key)){
  newWonder=true;if(holder.rival!==null)log(s,s.rivals[holder.rival].name+' completed '+PROJECTS[key].name+'.');
 }}
 if(newWonder||alreadyBuilt.size){
  reconcileWorldWonders(s,map);
  // Release reservations left by rivals earlier in the deterministic turn.
  for(let j=0;j<s.rivals.length;j++)if(!s.rivals[j].defeated&&s.rivals[j].cities.some(c=>PROJECTS[c.project]?.worldWonder||queuedProjects(c).some(k=>PROJECTS[k]?.worldWonder)))reconcileWorldWonders(rivalPerspective(s,j),map)
 }
 s.score=score(engine,s);if(s.victory)break;
 if(staged(s)&&stagesDone(s)<GATE_STAGES.length){const text=advanceStage(s,gatewayStages(engine,s,map).goals);if(text)log(s,text)}
 if(s.campaign?.claims||victoryRule(engine,s)){for(const text of settleClaims(engine,s,standings(engine,s,map)))log(s,text);const won=claimedVictory(engine,s);if(won?.by)s.rivals[won.by-1].victory=won.path}
 s.victory=campaignOutcome(engine,s,map);if(s.victory){const legacy={'Conquest victory':'All rival empires surrendered.','Celestial victory':'Your civilization has charted the skies.','Prestige victory':'Your civilization enters the annals of history.','A rival claims the era':'The chronicle ends. Fork history and try a new strategy.'};log(s,s.campaign?.version===2?s.victory+' · The chronicle ends.':legacy[s.victory]||s.victory)}break;}
default:return bad('Unknown order');
}
if(citylessContract(s)){
 if(s.cityless.version===2&&gearTreeMode(s)&&action.type!=='noop')s.gearTreeLocked=true;
 if(WAKING.has(action.type)&&u?.held)delete u.held;
 citylessCheck(s,text=>log(s,text));s.score=score(engine,s);
 return {state:sealDiplomacy(s),error:'',...(motion?{motion}:{}),...(battle?{battle}:{}),...(frontierPressureEvents.length?{frontierPressureEvents}:{})};
}
if(urbanSitesEnabled(s)&&(URBAN_ORDER_RECONCILE.has(action.type)||urbanNeedsRepair(s)))persistUrbanSites(s,map,urbanStructureChanged(old,s));
if(paid)s.autoSpending=recordPurchase(s,paid.city,paid.cost);
// Any real order wakes the unit that carries it out.
if(WAKING.has(action.type)||action.type==='journey'){const v=u||s.units.find(q=>q.type==='traveler');if(v?.held)delete v.held}
// Any other move by hand ends a journey. The gate stays the one she is asked about.
{const v=s.units.find(q=>q.type==='traveler');if(v?.journey){
 if(action.type==='expedition'){if(v.journey.mode==='expedition'&&v.journey.gate===action.tile)v.journey={gate:null,on:true,mode:'expedition'};else delete v.journey}
 else if(v.journey.on&&(['attune-gate','restore-gate'].includes(action.type)||action.type==='move'&&action.unit===v.id&&action.gate!==v.journey.gate)){
  if(!(action.type==='attune-gate'&&action.expeditionMode===true&&v.journey.mode==='expedition'&&v.journey.gate===action.tile))v.journey={gate:v.journey.gate,on:false}
 }
}}
if(['turn','settle','attack','buy-buildings'].includes(action.type))rememberDomesticTrade(old,s,map);
if(['turn','settle','trade','attack','expedition'].includes(action.type))awardGoldenAge(engine,s,goldenFacts(old));
if(!s.factionName&&s.expeditions?.length)advanceErrands(errandFacts(s),old,s,map,action,{pay:q=>payErrand(s,q),tell:text=>log(s,text),name:id=>DIMENSIONS.find(w=>w.id===id)?.name||'Another world'});
// The turn that ends a game still counts for a vow: the player may play on.
if(!s.victory||!old.victory&&canContinueCampaign(s))keepVows(engine,old,s,action);
if(action.type==='trade'&&!s.factionName){
 const j=action.rival,p=rivalPerspective(s,j);awardGoldenAge(engine,p,goldenFacts(rivalPerspective(old,j)));if(p.goldenAge)s.rivals[j].goldenAge=p.goldenAge;
}
if(!s.factionName&&s.cityStates?.length&&old.explored!==s.explored){const prev=knownTiles(old);for(const q of knownCityStates(s,knownTiles(s)))if(!prev.has(q.tile))log(s,'Contact: '+q.name+', an independent city.');}
if(!s.factionName&&s.cityStatePacts?.length)QUESTS.advanceCityStateQuests(engine,s,map,action.type,text=>log(s,text));
if(action.type==='turn')FRIENDS.settleCityStateFriends(engine,s,text=>log(s,text));
if(s.freedomNetwork)claimFreedomNetwork(s,text=>log(s,text));
updateCaravanRescue(s,text=>log(s,text));
updateVaultGuardian(s,text=>log(s,text));
updateClosingGate(s,text=>log(s,text));
updateSingleCity(s,text=>log(s,text));updateFirstHour(s,text=>log(s,text));
if(gearTreeMode(s)&&old.landing&&['move','settle'].includes(action.type))s.gearTreeLocked=true;actionInsights(engine,old,s,map,action);openingMilestones(s,PROJECTS);if(s.riverStories===1)advanceRiverCharter(s,map,action,{plan:from=>travelPlan(engine,s,map,from,{knownOnly:true,maxCost:12}),hostiles:()=>frontierVisible(s,knownTiles(s)),addFind,log:text=>log(s,text)});const quest=arrivalQuest(s,map);if(quest?.complete&&!quest.claimed){s.arrivalQuestRewarded=true;s.gold+=6;s.science+=3;log(s,'Arrival milestone: '+quest.title+' · +6 gold, +3 science.');}s.score=score(engine,s);return {state:sealDiplomacy(s),error:'',...(buildingBatch?{bulk:{count:buildingBatch.orders.length,total:buildingBatch.total}}:{}),...(motion?{motion}:{}),...(rivalMotions.length?{rivalMotions}:{}),...(battle?{battle}:{}),...(battles.length?{battles}:{}),...(frontierPressureEvents.length?{frontierPressureEvents}:{})};
}
export function newArchive(seed,landing=false,options=null){let state=landing?newLanding(seed,options):newWorld(seed);return {version:1,active:0,branches:[{name:'Origin',history:[state]}]}}
export function current(a){return a.branches[a.active].history.at(-1)}
export function commit(archive,state,turnBoundary=false){let a={...archive,branches:archive.branches.slice()},old=a.branches[a.active],history=old.history.slice();if(turnBoundary||history.length===1&&history[0].turn!==state.turn)history.push(state);else history[history.length-1]=state;a.branches[a.active]={...old,history:history.slice(-100)};return a}
export function fork(archive,branch,index){let source=archive.branches[branch];if(!source||!source.history[index])throw Error('Unknown timeline');let branches=archive.branches.slice();if(branches.length>=8)throw Error('Eight timelines maximum');branches.push({name:'Fork '+branches.length,history:source.history.slice(0,index+1)});return {...archive,active:branches.length-1,branches}}
// Quests of the independent cities. Everything for them stands here, at the end, where the facts they need exist.
import {cityStateQuestRules} from './city-state-quests.js?v=92-culture';
export {CITY_STATE_SPECIALTIES} from './city-state-quests.js?v=92-culture';
const QUESTS=cityStateQuestRules({PROJECTS,TECHS:ALL_TECHS,rnd,owners,geometryOf,gamePace,activeTreaty,isMilitary,coastalCity,worldWonderHolder,cityStateOffer});
export const cityStateQuests=QUESTS.cityStateQuests,cityStateSpecialty=QUESTS.cityStateSpecialty;
// And their favours, with the few things they may do to a draft.
import {cityStateFavourRules} from './city-state-favours.js?v=92-culture';
const FAVOURS=cityStateFavourRules({PROJECTS,TECHS:ALL_TECHS,availableTech,MILITARY,TREATY_TYPES,geometryOf,treatyChoice,projectCost,availableProject,society,veteranName,cityStateSpecialty,helpQuests:QUESTS.helpQuests,
 teach:(engine,s,tech,c)=>{if(!markInsight(engine,s,tech,c.tile,byTech(tech),null))return false;s.researchInsights={...s.researchInsights,[tech]:{...s.researchInsights[tech],from:c.name}};return true},
 chart:(s,tiles)=>{s.explored=[...new Set([...s.explored,...tiles])].sort((a,b)=>a-b)},
 sign:(s,i,kind)=>{const r=s.rivals[i];r.treaty=true;r.tradeType=kind;r.tradeSince=s.turn;rememberResourceAccord(s,r,kind)},
 recruit:(s,type)=>{const u=unit(s,type,s.cities[0].tile,s.cities[0].id);s.units.push(u);return u},
 awaken:(s,tile)=>{const world=nextGatewayWorld(s);if(world)s.gatewayLinks={...(s.gatewayLinks||{}),[tile]:world.id};s.attunedGates=[...(s.attunedGates||[]),tile];reveal(s,tile,3)},
 refillRelics:s=>{const t=travelerStatus(s);s.traveler={anchor:t.anchor?.id??null,charge:t.max,max:t.max,used:t.used||0}}});
export const cityStateFavour=FAVOURS.cityStateFavour,cityStateFavourOrder=FAVOURS.cityStateFavourOrder,gatekeepersWord=FAVOURS.gatekeepersWord;
// And which civilization each of them is closest to.
import {cityStateInfluenceRules} from './city-state-influence.js?v=92-culture';
const FRIENDS=cityStateInfluenceRules({known,gift:(engine,s,c,closest)=>cityStateYield({...s,cityStates:[c],cityStatePacts:[c.id],cityStateClosest:closest?[c.id]:[]},s.cities[0],engine)});
export const cityStateFriendship=FRIENDS.cityStateFriendship;
