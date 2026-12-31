import {closingGateFailed} from './closing-gate.js';
import {applyGearTreeLanding} from './gear-tree.js';
import {expeditionDebrief} from './last-expedition.js';
import {rebuildLegacy} from './rebuilding.js';
import {carryOtherTraveller} from './other-traveller.js';
import {cityEchoFrom} from './city-echo.js';
import {applySanctuaryLanding} from './sanctuary.js?v=114-sanctuary';
import {packTravelPlan,installTravelPack,awardWorldsmith,sanctuaryOf} from './atlas-pack.js?v=106-pack';
import {journeyPack,lateFinds,withLateFinds,packReceipt} from './pack-carry.js?v=120-carry';
import {romanLegacy} from './roman-crisis.js?v=104-rome';
import {bankUnfinished} from './legacy-profile.js?v=99-harvest'
import {chooseChronoJump,chronoDuration,jumpDiscoveryGoal,jumpBonusMarks,firstChronoRoute} from './chrono-jumps.js?v=99-harvest';
import {destinationJumpOptions,firstDestinationOptions} from './chrono-destinations.js';
import {masteryStatus,applyMasteryLanding} from './atlas-mastery.js?v=99-harvest';
import {parallelForChapter,parallelMarks,parallelLegacy} from './parallel-histories.js?v=99-harvest';
import {relicFamily} from './dimensions.js?v=96-journeys'
// A saga contains several independent playable timelines. The active chapter
// uses the original archive shape; inactive chapters retain their own forks.
// Never copy the entire archive into itself, or reuse a previous world's IDs.
import {SAGA_CHAPTERS,chapterProgress,chapterSettings,selectCarryover,journeyMemories,chapterOf,discoveryGoal} from './atlas-saga.js?v=97-mastery'
const activeBook=a=>({active:a.active,branches:a.branches})
export const activeChapter=a=>a.saga?.active??null
export const enteredChapter=(a,id)=>a.saga?.active===id||!!a.saga?.worlds?.[id]
export const sagaFinished=a=>!!a.saga?.completed?.home
export const worldsmithProgress=completed=>Math.min(2,SAGA_CHAPTERS.filter(c=>completed?.[c.id]?.worldsmithCompletion===1&&!completed[c.id].lost).length);
export function sagaProgress(G,a,map=G.campaignMap(G.current(a))){
 const s=G.current(a),id=activeChapter(a)||'stranded',chapter=chapterOf(id)
 const target=s.sagaDiscoveryGoal??(id==='stranded'?chapter.goals.find(([k])=>k==='discoveries')[1]:discoveryGoal(chapter,s.scenario?.era??chapter.era,G.techCatalog(s),G.ERAS))
 return chapterProgress(s,id,{siteCount:map.filter(t=>t.site).length,discoveryTarget:target})
}
const reject=(archive,error)=>({archive,error})
export function keepSagaOpen(G,archive){
 if(!archive.saga)return archive;const s=G.current(archive);
 if(s.campaign?.freeplay&&s.sagaChapter===archive.saga.active)return archive;
 if(s.victory&&!G.canContinueCampaign(s))return archive;
 return G.commit(archive,G.freeze({...s,campaign:{...(s.campaign||{}),version:2,freeplay:true,victory:"sandbox",...(s.victory?{achieved:s.victory,resultTurn:s.turn}:{})},victory:"",sagaChapter:archive.saga.active}));
}
export function beginSaga(G,archive,{parallel=false,duration=null,profile=0}={}){
 if(archive.saga)return reject(archive,'A saga already exists.')
 const s=G.current(archive)
 if(!s.units.some(u=>u.type==='traveler'))return reject(archive,'Atlas must be alive. Rewind to a surviving timeline first.')
 if(s.victory&&!G.canContinueCampaign(s))return reject(archive,'Rewind to a surviving civilization first.')
 // Leave all earlier snapshots and alternate forks intact.
 const parallelMode=!!(parallel||s.scenario?.parallel),length=parallelMode&&duration?chronoDuration(duration):null;
 // A new length selection never regenerates the player's current world.
 // Count research since the original landing, including work already earned.
 const opening=length?{...s,techs:s.techs.slice(0,s.openingTechBase??(s.landing?s.techs.length:0))}:null,firstGoal=length?jumpDiscoveryGoal(G,chapterOf('stranded'),opening,{id:'steady',duration:length.id}):null;
 const route=s.landing&&s.openingAdventure===1&&!s.chronoJump&&length?firstChronoRoute(G.sizeOf(s).id,s.rivals.length,length.id):null;
 const next=G.freeze({...s,...(route?{chronoJump:route}:{}),...(firstGoal!==null?{sagaDiscoveryGoal:firstGoal}:{}),campaign:{...(s.campaign||{}),version:2,freeplay:true,victory:'sandbox',...(s.victory?{achieved:s.victory,resultTurn:s.turn}:{})},victory:'',sagaChapter:'stranded'})
 let book={...G.commit(archive,next),saga:{version:1,active:'stranded',rootSeed:s.seed,worlds:{},completed:{},...(parallelMode?{parallel:true,...(length?{duration:length.id}:{}),...([3,4,5].includes(profile)?{jumpProfileVersion:profile}:{})}:{})}};
 if(parallelMode&&archive.legacyProfile){const mastery=masteryStatus(book).mastery,n=G.clone(G.current(book));applyMasteryLanding(G,n,mastery);book=G.commit({...book,saga:{...book.saga,mastery}},G.freeze(n))}
 return {archive:book,error:''}
}
// The main game is now a single roguelike expedition. Migration never
// regenerates the world or wipes an earlier branch. Existing classic chapters
// retain their receipts; only actual stored chapter heads can earn old marks.
export function unifyRogueCampaign(G,archive,duration='marathon'){
 if(!archive)return archive;if(archive.saga?.parallel)return [1,2,3,4,5].includes(archive.saga.jumpProfileVersion)?archive:{...archive,saga:{...archive.saga,jumpProfileVersion:1}};
 const s=G.current(archive);if(!s)return archive;
 if(!archive.saga){
  const begun=beginSaga(G,archive,{parallel:true,duration});
  if(!begun.error)return {...begun.archive,saga:{...begun.archive.saga,jumpProfileVersion:1}};
  // A defeated older campaign can still bank real memories and escape. Do not
  // revive Atlas or clear defeat by migrating the save.
  return {...G.commit(archive,G.freeze({...s,sagaChapter:'stranded'})),saga:{version:1,active:'stranded',rootSeed:s.seed,worlds:{},completed:{},parallel:true,duration:chronoDuration(duration).id,jumpProfileVersion:1}}
 }
 const saga=archive.saga,completed={...saga.completed};
 for(const [key,record] of Object.entries(completed)){
  if(Array.isArray(record.parallelMarks))continue;
  const book=key===saga.active?archive:saga.worlds?.[key],head=book?.branches?.[book.active]?.history?.findLast(q=>q.turn===record.turn);
  if(head)completed[key]={...record,parallelMarks:parallelMarks(head,key)}
 }
 return keepSagaOpen(G,{...archive,saga:{...saga,completed,parallel:true,duration:chronoDuration(duration).id,jumpProfileVersion:1}})
}
export function sagaSeed(root,chapter){
 let n=(root>>>0)^0x65b9a911
 for(const c of chapter)n=Math.imul(n^c.charCodeAt(0),0x45d9f3b)>>>0
 return n%2147483647
}
// Each artifact gives an immediate modest benefit, not an old world's yield or
// an invented expedition. The portable identities can travel again if selected.
export function artifactBenefit(G,a){
 const family=relicFamily(a.id,a.choice)
 return family==='scholar'?{science:10,gold:0,description:'+10 science'}:
 family==='artificer'?{science:0,gold:12,description:'+12 gold'}:
 family==='guardian'?{science:3,gold:8,description:'+3 science, +8 gold'}:
 {science:5,gold:5,description:'+5 science, +5 gold'}
}
export function carryoverPreview(G,s,choice={}){
 const c=selectCarryover(s,choice)
 return { ...c,artifacts:c.artifacts.map(a=>({...a,...artifactBenefit(G,a)})) }
}
export function openSagaChapter(G,archive,id){
 if(!archive.saga||!SAGA_CHAPTERS.some(c=>c.id===id))return reject(archive,'Unknown chapter.')
 if(id===archive.saga.active)return {archive,error:''}
 const target=archive.saga.worlds[id]
 if(!target)return reject(archive,'Complete the earlier chapter to unlock this world.')
 const worlds={...archive.saga.worlds,[archive.saga.active]:activeBook(archive)}
 delete worlds[id]
 return {archive:keepSagaOpen(G,{...archive,...target,saga:{...archive.saga,active:id,worlds}}),error:''}
}
// A world can be abandoned only after it is actually played, or after
// defeat. Returning to the same archived chapter is not another crossing.
// The toll is fixed at one recovered gem if any are available; all physical
// gear, stored equipment and earned trophies survive. The final world only
// banks memories, so there is no passage toll when there is no crossing.
export function sagaRetreatStatus(G,archive,p=sagaProgress(G,archive)){
 const s=G.current(archive),eligible=!!archive.saga?.parallel&&!archive.saga.completed?.[p.chapter.id];
 const emergency=eligible&&(!p.atlasAlive||s.victory?.startsWith('Defeat')||closingGateFailed(s));
 const voluntary=eligible&&!emergency&&!p.complete&&!s.landing&&s.cities.length>0&&s.turn>=6;
 const allowed=!!(emergency||voluntary);
 // Preserve the old rule promising that a failed crossing retained every gem.
 const tolled=voluntary||emergency&&[3,4,5].includes(archive.saga?.jumpProfileVersion);
 return {allowed,voluntary:!!voluntary,emergency:!!emergency,gemCost:tolled&&p.next?Number((packTravelPlan(s).gems||0)>0):0};
}
// Map-first rescue preview. This never banks or creates a new world; the
// ordinary crossing reducer remains the sole source of durable receipts.
export function emergencyRecovery(G,archive,p=sagaProgress(G,archive)){
 const retreat=sagaRetreatStatus(G,archive,p);if(!retreat.emergency)return null;
 const s=G.current(archive),status=masteryStatus(archive),plan=packTravelPlan(s);
 const route=p.next?destinationJumpOptions(G,archive.saga.rootSeed,p.next.id,sagaSeed(archive.saga.rootSeed,p.next.id),archive.saga.jumpProfileVersion).find(q=>q.id==='steady'):null;
 return {fallen:!p.atlasAlive,closedGate:closingGateFailed(s)&&p.atlasAlive&&!s.victory?.startsWith('Defeat'),marks:status.pendingMarks,points:status.pendingPoints,gemCost:retreat.gemCost,final:!p.next,ready:!plan.error&&(!p.next||!!route),error:plan.error||'',destination:route?{name:route.history.name,arrival:route.arrival.name,jump:route.id,duration:route.duration.id,destinationQuote:route.quote}:null};
}
export function advanceSaga(G,engine,archive,choice={}){
 if(!archive.saga)return reject(archive,'Begin the saga first.')
 const s=G.current(archive),p=sagaProgress(G,archive)
 const key=p.chapter.id
 if(archive.saga.completed[key]){
  return p.next?openSagaChapter(G,archive,p.next.id):{archive,error:''}
 }
 const retreat=sagaRetreatStatus(G,archive,p),escaped=!!choice.evacuate&&retreat.allowed;
 if(choice.evacuate&&!escaped)return reject(archive,'Retreat is available on defeat or after five played turns in a settled world.');
 if(!escaped&&(!p.complete||s.victory?.startsWith('Defeat')))return reject(archive,'Finish this chapter’s goals with Atlas alive.')
 // A failed parallel world becomes a remembered timeline. The gate carries
 // fragments, not the defeated empire; a fallen Atlas cannot bring a bodyguard.
 const carried=carryoverPreview(G,s,escaped&&!p.atlasAlive?{...choice,companions:[]}:choice)
 // Both success and emergency crossings retain the chosen physical gear.
 // A failed world is not a free refill; spent items stay spent.
 const nextGearTree=choice.gearTreeMode===1||s.gearTreeMode===1;const pack=packTravelPlan(s,nextGearTree?[]:choice.gear);if(pack.error)return reject(archive,pack.error);carried.gear=pack.items;
 if(escaped)pack.gems=Math.max(0,pack.gems-retreat.gemCost);
 const late=lateFinds(G,archive),travels=withLateFinds(pack,late);
 const legacyMark=archive.saga.parallel?(romanLegacy(s)||rebuildLegacy(s)):null;
 const entry={memory:journeyMemories(s),...(s.worldsmith===1&&!escaped&&p.complete&&p.atlasAlive?{worldsmithCompletion:1}:{}),carried,turn:s.turn,...(p.next?{packReceipt:packReceipt(s)}:{}),...(legacyMark?{historicalLegacy:legacyMark}:{}),...(s.chronoJump?.history?{route:s.chronoJump,history:s.scenario?.parallel}:{}),...(escaped?{lost:true,retreat:{kind:retreat.voluntary?'voluntary':'emergency',gemCost:retreat.gemCost}}:{}),...(archive.saga.parallel?{parallelMarks:[...parallelMarks(s,key).filter(m=>!escaped||!m.startsWith('crossing:')),...(!escaped?jumpBonusMarks(s,key):[])]}:{})}
 const completed={...archive.saga.completed,[key]:entry}
 const earned=entry.worldsmithCompletion===1&&worldsmithProgress(completed)>=2&&!sanctuaryOf(s).trophies.includes('worldsmith');
 const kind=escaped?(retreat.voluntary?'retreated':p.atlasAlive?'failed':'fallen'):p.next?'crossed':'completed';
 if(!p.next){const next=earned?G.clone(s):null;if(next)awardWorldsmith(next);const result={...(next?G.commit(archive,G.freeze(next)):archive),saga:{...archive.saga,completed}};return {archive:{...result,lastExpedition:expeditionDebrief(archive,result,{kind,chapter:key,final:true})},error:''}}
 if(earned)travels.sanctuary={facilities:[...(travels.sanctuary?.facilities||[])],trophies:[...new Set([...(travels.sanctuary?.trophies||[]),'worldsmith'])]};
 for(const [id,receipt] of Object.entries(late.receipts))completed[id]={...completed[id],packReceipt:receipt};
 const next=p.next.id,baseSeed=sagaSeed(archive.saga.rootSeed,next);
 const destination=choice.destinationQuote!==undefined&&archive.saga.parallel?destinationJumpOptions(G,archive.saga.rootSeed,next,baseSeed,archive.saga.jumpProfileVersion).find(j=>j.id===choice.jump):null;
 if(choice.destinationQuote!==undefined&&(!destination||destination.quote!==choice.destinationQuote||destination.duration.id!==choice.duration))return reject(archive,'The destination changed. Open the gate again to review it.');
 const scheduled=archive.saga.parallel&&archive.saga.jumpProfileVersion===5?destinationJumpOptions(G,archive.saga.rootSeed,next,baseSeed,5).find(j=>j.id===(choice.jump||'steady')):null;
 const jump=destination||scheduled|| (archive.saga.parallel&&(choice.jump||choice.duration||archive.saga.duration)?chooseChronoJump(archive.saga.rootSeed,next,choice.jump,baseSeed,choice.duration||archive.saga.duration,archive.saga.jumpProfileVersion):null),seed=jump?.seed??baseSeed
 // Use the chapter's own specific region, era, world size and rivals. Preserve
 // the player's bonus choices, difficulty, and editable Sprout rule version.
 const settings=chapterSettings(next,{culture:true,...(choice.rosterVersion===2||s.scenario?.rosterVersion===2?{rosterVersion:2}:{}),...(s.expandedArms===1||choice.expandedArms===1?{expandedArms:1}:{}),...(s.expandedWorks===1||choice.expandedWorks===1?{expandedWorks:1}:{}),...(s.openingAdventure===1||choice.openingAdventure===1?{openingAdventure:1}:{}),...(s.openingPace===1||choice.openingPace===1?{openingPace:1}:{}),difficulty:s.scenario?.difficulty||'normal',pantheonStrength:s.scenario?.pantheonStrength??1,cityStateDensity:[1,2].includes(s.cityless?.version)?'normal':s.scenario?.cityStateDensity??'normal',cityStateStrength:s.scenario?.cityStateStrength??1,...(archive.saga.parallel?{parallel:parallelForChapter(archive.saga.rootSeed,next,archive.saga.jumpProfileVersion)}:{}),...(jump?.settings??{})})
 const newBook=G.newArchive(seed,true,{...settings,...(choice.pincerRules===1||s.pincerRules===1?{pincerRules:1}:{}),...(choice.urbanSites===1||s.urbanSites===1?{urbanSites:1}:{}),...(choice.equipmentMode===1||s.equipmentMode===1||nextGearTree?{equipmentMode:1}:{}),...(nextGearTree?{gearTreeMode:1}:{}),...(choice.wearableBuilds===1||s.wearableBuilds===1?{wearableBuilds:1}:{}),...(choice.spacedGates===1||s.spacedGates===1?{spacedGates:1}:{}),...(choice.worldsmith===1||s.worldsmith===1?{worldsmith:1}:{}),...(choice.patternGear===1||s.patternGear===1?{patternGear:1}:{}),...(choice.peacefulRefit===1||s.peacefulRefit===1?{peacefulRefit:1}:{}),...(choice.moreWorlds===G.MORE_WORLDS||s.scenario?.moreWorlds===G.MORE_WORLDS?{moreWorlds:G.MORE_WORLDS}:{}),...(choice.rareGear===1||s.rareGear===1?{rareGear:1}:{}),...(choice.guardianAid===1||s.guardianAid===1?{guardianAid:1}:{}),...(choice.pavedRoads===1||s.pavedRoads===1?{pavedRoads:1}:{}),...(choice.mountainPass===1||s.mountainPass===1?{mountainPass:1}:{}),...(choice.fieldworks===1||s.fieldworks===1?{fieldworks:1}:{}),...(choice.sanctuaryStar===1||s.sanctuaryStar===1?{sanctuaryStar:1}:{}),...(choice.companionTravel===1||s.companionTravel===1?{companionTravel:1}:{}),...(choice.fieldCare===1||s.fieldCare===1?{fieldCare:1}:{}),...(choice.rosterVersion===5||s.scenario?.rosterVersion===5?{rosterVersion:5}:choice.rosterVersion===4||s.scenario?.rosterVersion===4?{rosterVersion:4}:choice.rosterVersion===3||s.scenario?.rosterVersion===3?{rosterVersion:3}:{}),...(choice.worldLaws===1||s.worldLaw?{worldLaws:1}:{}),...(choice.legendaryRoutes===1||s.legendaryRoutesVersion===1?{legendaryRoutes:1}:{}),...(choice.otherTraveller===1||s.otherTraveller?.version===1?{otherTraveller:1}:{}),...(s.tacticalRules===2||choice.tacticalRules===2?{tacticalRules:2}:{}),...(s.regionalNames===1||choice.regionalNames===1?{regionalNames:1}:{}),...(s.openingArtisans===2||choice.openingArtisans===2?{openingArtisans:2}:{}),...(s.foundingCouncil===1||choice.foundingCouncil===1?{foundingCouncil:1}:{}),...(s.firstRuin===1||choice.firstRuin===1?{firstRuin:1}:{}),...(s.unityRules===1||choice.unityRules===1?{unityRules:1}:{}),...(s.deliberateEconomy===1||choice.deliberateEconomy===1?{deliberateEconomy:1}:{}),...(s.riverNetworks===1||choice.riverNetworks===1?{riverNetworks:1}:{}),...(s.regionalClimate===1||choice.regionalClimate===1?{regionalClimate:1}:{}),...(s.riverStories===1||choice.riverStories===1?{riverStories:1}:{}),...(s.relicRecharge===1||choice.relicRecharge===1?{relicRecharge:1}:{}),...(s.classicErrands===1||choice.classicErrands===1?{classicErrands:1}:{}),...(s.frontierEncounters===1||choice.frontierEncounters===1?{frontierEncounters:1}:{}),...(s.frontierStories===1||choice.frontierStories===1?{frontierStories:1}:{}),...(s.frontierGuide===1||choice.frontierGuide===1?{frontierGuide:1}:{}),...(s.frontierParley===1||choice.frontierParley===1?{frontierParley:1}:{}),...(s.frontierPressure===1||choice.frontierPressure===1?{frontierPressure:1}:{}),...(s.frontierTactics===1||choice.frontierTactics===1?{frontierTactics:1}:{}),...(s.vaultGuardians===1||choice.vaultGuardians===1?{vaultGuardians:1}:{}),...(s.caravanRescue===1||choice.caravanRescue===1?{caravanRescue:1}:{}),...(s.battlefieldRules===1||choice.battlefieldRules===1?{battlefieldRules:1}:{}),...(s.riverTactics===1||choice.riverTactics===1?{riverTactics:1}:{}),...(s.bondTactics===1||choice.bondTactics===1?{bondTactics:1}:{}),...(s.firstHour===1||choice.firstHour===1?{firstHour:1}:{}),...(Array.isArray(s.ruinSites)||choice.distinctSites===1?{distinctSites:1}:{})}),n=G.clone(G.current(newBook))
 carryOtherTraveller(s,n);
 installTravelPack(n,travels.items,travels.stash,travels.gems,travels.layout,travels.autoSellDuplicates,travels.sanctuary,travels.craftSerials);if(nextGearTree)applyGearTreeLanding(n,{...archive,saga:{...archive.saga,completed}});
 // The new-world rule is opt-in at a crossing, leaving existing saved worlds untouched.
 if(archive.saga.parallel&&(choice.cityEcho===1||s.cityEcho)){const echo=cityEchoFrom(s,key);if(echo)n.cityEcho=echo;}
 n.sagaChapter=next;if(jump)n.chronoJump=jump.route;n.sagaDiscoveryGoal=jump?jumpDiscoveryGoal(G,p.next,n,jump.route):Math.max(discoveryGoal(p.next,settings.era,G.techCatalog(n),G.ERAS),archive.saga.parallel?Math.min(G.techCatalog(n).length,n.techs.length+4):0);n.sagaCarryover={artifacts:carried.artifacts.map(({science,gold,description,...a})=>a),knowledge:carried.knowledge}
 if(s.ruleKey!==undefined)n.ruleKey=s.ruleKey
 if(archive.saga.parallel){const legacy=parallelLegacy(completed);n.gold+=legacy.gold;n.science+=legacy.science;}
 for(const a of carried.artifacts){n.science+=a.science;n.gold+=a.gold}
 if(legacyMark){n.gold+=legacyMark.gold;n.science+=legacyMark.science;n.historicalArrival={world:s.rebuilding?'london-rebuilding':'roman-crossroads',...legacyMark}}
 const at=G.originTile(n),comp=carried.companions[0],meta=G.COMPANIONS[comp?.id]
 if(meta){
  const fieldType=[1,2].includes(n.cityless?.version)&&['builder','settler'].includes(meta.unit)?'scout':meta.unit;
  const u={id:n.nextId++,type:fieldType,tile:at,companion:comp.id,...(comp.id==='plateau'&&meta.unit==='scout'&&comp.trailblazer===1?{trailblazer:1}:{}),xp:Math.min(12,Math.max(0,comp.xp||0)),mp:G.movement({type:fieldType})}
  if(G.isMilitary(u))u.hp=100
  if(comp.mastered){u.mastered=true;u.journeyProgress=G.companionJourney(u,engine).goal}else u.journeyProgress=Math.max(0,Math.min(G.companionJourney(u,engine).goal-1,comp.progress||0))
  if(u.trailblazer===1)u.mp=G.movement(u);
  n.units.push(u)
 }
 const tech=G.techById(carried.knowledge[0])
 if(tech){
  if(n.techs.includes(tech.id))n.science+=8
  else{
   const base=engine.run('research-cost',tech.tier),saving=Math.max(1,Math.min(base-1,Math.floor(engine.runPolicy('research-insight-saving',base))))
   n.researchInsights={...n.researchInsights,[tech.id]:{turn:n.turn,tile:at,saving,source:'saga'}}
  }
 }
 if(archive.saga.parallel)applyMasteryLanding(G,n,masteryStatus({...archive,saga:{...archive.saga,completed}}).mastery)
 applySanctuaryLanding(G,n)
 n.log=[{turn:n.turn,text:(escaped?(retreat.voluntary?'Atlas retreats into ':'An echo of Atlas escapes into '):'Atlas crosses into ')+p.next.name.split(' · ').at(-1)+'. '+(escaped&&retreat.gemCost?'One Chrono gem powers the emergency crossing. ':'')+(earned?'Worldsmith earned: gear sockets can now be replaced. ':'')+(meta?meta.name+' has travelled with her. ':'')+(carried.artifacts.length?'Portable relics recovered. ':'')+(late.items.length?late.items.length+(late.items.length===1?' later find':' later finds')+' from an earlier world reached the sanctuary.':'')},...n.log].slice(0,80)
 const book=G.commit(newBook,G.freeze(n))
 const worlds={...archive.saga.worlds,[key]:activeBook(archive)}
 const result={...archive,...activeBook(book),saga:{...archive.saga,active:next,worlds,completed,...(jump?{duration:jump.duration.id}:{})}};
 return {archive:{...result,lastExpedition:expeditionDebrief(archive,result,{kind,chapter:key,gemToll:escaped?retreat.gemCost:0,carried})},error:''}
}

// Explicitly start a different parallel Earth. Keep the durable compact ledger
// and mastery acquisition order; the new world has its own playable archive.
// The UI must offer a full backup before replacing the old book.
export function restartParallelSaga(G,archive,newBook,{duration='marathon',profileVersion=3}={}){
 if(!archive.saga?.parallel&&!archive.legacyProfile)return reject(archive,'No parallel travel history.');
 const profile=bankUnfinished(archive,G.current(archive)),fresh=G.current(newBook);
 if(!fresh?.landing||fresh.turn!==1)return reject(archive,'A new journey must begin at its landing.');
 const result=beginSaga(G,{...newBook,legacyProfile:profile},{parallel:true,duration});
 if(result.error)return result;
 let next={...result.archive,saga:{...result.archive.saga,jumpProfileVersion:[3,4,5].includes(profileVersion)?profileVersion:3}};const n=G.clone(G.current(next));
 const mastery=masteryStatus(next).mastery;applyMasteryLanding(G,n,mastery);
 const pack=journeyPack(G,archive);installTravelPack(n,pack.items,pack.stash,pack.gems,pack.layout,pack.autoSellDuplicates,pack.sanctuary,pack.craftSerials);if(n.gearTreeMode===1)applyGearTreeLanding(n,next);
 applySanctuaryLanding(G,n);
 next=G.commit({...next,saga:{...next.saga,mastery}},G.freeze(n));
 const old=G.current(archive),kind=!old.units.some(u=>u.type==='traveler')?'fallen':old.victory?.startsWith('Defeat')?'failed':'withdrawn';
 const debrief=expeditionDebrief(archive,next,{kind,whole:true});if(debrief)next={...next,lastExpedition:debrief};
 return {archive:next,error:''};
}

// A restart chooses a specific offered Earth, not a generic length or a rerolled seed.
export function restartAtDestination(G,archive,newBook,selection,{profileVersion=4}={}){
 const q=firstDestinationOptions(G,selection?.rootSeed,profileVersion).find(o=>o.id===selection?.id),s=G.current(newBook);
 if(!q||q.quote!==selection.quote||!s?.landing||s.seed!==q.seed||s.scenario?.parallel!==q.history.id||s.arrival?.region!==q.arrival.region||s.arrival?.year!==q.arrival.year||G.sizeOf(s).id!==q.settings.size||s.rivals.length!==q.settings.rivals||G.paceKey(s)!=='marathon'||s.scenario?.turnLimit!==q.settings.turnLimit||s.scenario?.difficulty!==q.settings.difficulty||q.settings.cityStateDensity!==undefined&&(s.scenario.cityStateDensity!==q.settings.cityStateDensity||s.scenario.cityStateStrength!==q.settings.cityStateStrength))return reject(archive,'The landing destination changed. Choose it again.');
 const result=restartParallelSaga(G,archive,newBook,{duration:q.duration.id,profileVersion});
 if(result.error)return result;
 const next=G.clone(G.current(result.archive));if(q.route?.trial){next.frontierEncounters=1;next.frontierPressure=1;next.frontierTactics=1}if(!next.chronoJump)return reject(archive,'The new expedition profile is unavailable.');
 next.chronoJump={...next.chronoJump,...q.route,destinationVersion:1};if(q.route.freshFloor)next.sagaDiscoveryGoal=jumpDiscoveryGoal(G,chapterOf('stranded'),next,q.route);
 return {archive:G.commit(result.archive,G.freeze(next)),error:''};
}
