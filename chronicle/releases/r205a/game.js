import {caravanRescueNews} from './caravan-rescue.js';
import {caravanRescueHtml} from './caravan-rescue-view.js';
import {gearTreeMode,learnGearTree,selectGearTree} from './gear-tree.js';
import {gearTreeHtml} from './gear-tree-view.js';
import {atlasOutfitPortrait} from './atlas-equipment-art.js';
import {attackSetups} from './attack-setup.js';
import {frontierInspectionTarget,nearestFrontierUnit} from './frontier-inspection.js';
import {expeditionDebriefHtml,expeditionDebriefToast} from './last-expedition.js';
import {programRateText} from './city-programs.js';
import {contextCue,markContextCue,dismissContextCue} from './contextual-cues.js';
import {replaceModalContent,recoverModalFocus} from './modal-focus.js';
import {REBUILD_ART,rebuildCard} from './rebuilding.js';
import {otherTravellerHtml} from './other-traveller.js';
import {worldLawFor} from './world-laws.js';
import {companionPortraitStyle} from './companion-portraits.js';
import {productionGroups,productionOptions,productionDefaults,productionCategorySelection,cityProductionAdvice,idleProjectShortcut,projectCategory,callingSummary,projectYieldLabel,expansionMilestoneOffer,expansionMilestoneHtml} from './production-view.js';
import {openingNotice} from './opening.js?v=92-culture';
import {foundingBonusHtml,foundingBonusPrompt} from './council-start-view.js';
import {journalTabs,adventureJournal,questJournalHtml,advancedJournalActions,timelineWorkshop,visibleJournalPane} from './journal-view.js?v=106-journal';
import {packItems,chronoGems,gearStats,travellingForge,gearOffer,packLoot,stashItems,expeditionLootPreview,expeditionGearReceipts,equipmentMode,equipmentSlot,wearable,equippedGear} from './atlas-pack.js?v=106-pack';
import {expeditionRoute,expeditionScreenHtml,expeditionReceiptText,museumRecordHtml} from './expedition-view.js';
import {museumOffer,museumTerms} from './porcelain-museum.js';
import {packEntry,expeditionGearReceiptHtml,ruinLootHtml,encounterArtHtml,findLootControls,gearComparisonHtml,backpackHtml,bindPackDrag,pulseTargetHtml,courierTargetHtml,travellingForgeHtml,socketMenuHtml,sanctuaryHtml,sanctuaryCollection,sanctuaryCollectionHtml,throneGearDetailHtml,sanctuaryFacilityHtml,packTravelGridHtml,crossingGearSelection} from './atlas-pack-view.js?v=106-pack';
import {romanStatus,ROME_ART} from './roman-crisis.js?v=104-rome';
import {romanCard,romanDialog} from './roman-view.js?v=104-rome';
import {spendingLedger,validGold} from './automation-budget.js';
import {makeUndoRecord,canUndoOrder,undoLabel} from './order-undo.js';
import {harvestStatus} from './harvest-crisis.js?v=99-harvest';
import {harvestCard,harvestDialog} from './harvest-view.js?v=99-harvest';
import {mysteryHtml} from './gate-mystery.js?v=99-harvest';
import {bankUnfinished,mergeTravelProfiles} from './legacy-profile.js?v=99-harvest';
import {buyMastery,masteryStatus} from './atlas-mastery.js?v=99-harvest';
import {masteryHtml} from './atlas-mastery-view.js?v=99-harvest';
import {firstDestinationOptions,existingLocationDuration} from './chrono-destinations.js';
import {createSagaShelf,shelfArchiveOK} from './saga-shelf.js?v=96-journeys';
import {mountCampaignBackup} from './campaign-backup.js?v=98-legacy';
import {parallelSummary,parallelLegacy,parallelForChapter} from './parallel-histories.js?v=99-harvest';
import {journalVoices} from './journal-voices.js';
import {snapshotThoughts,journalThoughts,latestThought} from './atlas-dialogue.js?v=99-harvest';
import {cityPlanner,cityPlannerHtml,applyCityPlan} from './city-planner.js?v=99-harvest';
import {cityDiplomacyHtml,cityDiplomacyList} from './city-state-view.js?v=94-research';
import {culturePerTurn} from './civics.js?v=96-journeys';
import {studyProgress,studyProgressHtml} from './study-progress.js';
import {citySelectionFacts,citySelectionHtml} from './city-selection.js';
import {civicsHtml} from './civics-view.js?v=96-journeys';
import {beginSaga,advanceSaga,openSagaChapter,sagaProgress,keepSagaOpen,restartAtDestination,unifyRogueCampaign,worldsmithProgress,sagaRetreatStatus,emergencyRecovery} from './saga-engine.js?v=99-harvest';
import {sagaHtml,travelHtml,beginLocationHtml,locationRestartHtml} from './saga-view.js?v=99-harvest';
import {catalogEntries,catalogGrid,catalogHtml,detailHtml} from './unit-browser.js?v=96-journeys';
import {scenarioSetupHtml,scenarioSummaryLine,scenarioReviewHtml,SCENARIO_FIELDS} from './scenario-view.js?v=99-harvest';
import {terrainAmbience,actionCue,turnCue} from './sound-policy.js?v=92-culture';
import {pantheonMenuHtml,pantheonReviewHtml,pantheonSummaryHtml} from './pantheon-view.js?v=92-culture';
import {renderReleaseFolio} from './release-notes.js?v=99-harvest';
import {mapEventEffects,researchUnlocks} from './map-events.js?v=92-culture';
import {setReportSnapshot} from './support-ui.js?v=96-journeys';
import {atlasJourneyStatus,atlasJourneyCard,atlasCompactJourney,atlasGatesMenu,atlasJourneyAction,mapNotice,atlasMapGate,nearbyRuinAction,atlasRuinRow,atlasExploring,atlasAdventureText,atlasNextAction,atlasPriorityLabel,atlasStackShortcut} from './atlas-journey.js?v=99-harvest';
import {bigArchive} from './world-saves.js?v=92-culture';
import {practiceMode,gameStorageKey,practiceInitial,practiceLink} from './game-storage.js?v=96-journeys';
import {ARM_KEYS,EXPANDED_ARM_KEYS,ALL_ARM_KEYS,ARM_MARKERS} from './military.js?v=92-culture';
import {EXTRA_LEADERS,NEW_LEADERS,ADDED_LEADERS,V3_LEADERS,V4_LEADERS,V5_LEADERS,rulerInRoster} from './leaders.js?v=96-journeys';
import {councilGridHtml} from './council-view.js';
import {cohesionSummary,throneCohesionPreview,unityText} from './cohesion-view.js';
import {victoryHeading,victoryCardView,chapterMilestones} from './victory-view.js';
import {mapStyle,quietMapStyle,rosterUnits,landUseArt} from './map-options.js?v=96-journeys';
import {openProgramming} from './programming.js?v=99-harvest';
import {forkMod} from './mods.js?v=96-journeys';
import {vowPane,vowAsk,rivalVow} from './vow-view.js?v=92-culture';
import {questLogText} from './expedition-errands.js';
import {turnSummary} from './headline.js?v=99-harvest';
import {WORK_LOOKS,ERA_GLYPHS,EXPANDED_WORK_ART,expandedWorkPicture} from './era-looks.js?v=99-harvest';
import {knownRelations,relationLine,relationsPanel} from './relations-view.js?v=92-culture';
import {turnRunner} from './turn-runner.js?v=92-culture';
import {endTurn} from './turn-flow.js?v=99-harvest';
import {techPicture,atCurrentRate,techRequirements,unmetRequirements,discoveryUnlocks,compactTechRow,activeResearchLine,researchScreenHtml,researchChartHtml} from './research-view.js?v=94-research';
import {ATLAS_SCENES,atlasMoments,projectChapters} from './atlas-scenes.js?v=92-culture';
import {RESOURCES,UNIT_MARKERS} from './map-symbols.js?v=92-culture';
import {HOME_SCENES,HOME_TAGLINES,nextHomeScene,homeSceneForWorld} from './home-art.js?v=99-harvest';
import {createEngine} from './engine.js?v=99-harvest';
import * as G from './game-model.js?v=99-harvest';
import {mountMap} from './map-view.js?v=99-harvest';
import {compactPrimaryLabel,pendingOrders,unitNeedsOrder,nextOrder,canDirectMove,DEFAULT_REMINDERS,cityThreats,goldOptions,goldReminder,goldMilestone,cityGrowthLabel,guardRecommendation,treasuryQuote,treasuryAction,treasuryPurchaseMode} from './turn-review.js?v=99-harvest';
import {playSound,playContextAmbience,stopContextAmbience,setupAudio,audioSettings,changeAudio} from './audio.js?v=96-journeys';
import {DEFAULT_AUTO,AUTO_TOGGLE_KEYS,knownReachable,exactVisibleRoute,automationAssigned,automationEnabled,standingUnitOverrides,planAutomation,homeCity,citySettings,cityAdvisor,developmentAgenda,chooseDevelopment,HORIZONS,settlementRecommendation} from './automation.js?v=99-harvest';
import {FOCUS_LABELS,researchChoices} from './automation-policy.js?v=92-culture';
const $=id=>document.getElementById(id), escape=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x])), safe=escape;
const PRACTICE=practiceMode();const REMIND_STORE=gameStorageKey('chronicle-reminders-v1'),WAIT_STORE=gameStorageKey('chronicle-waits-v1');let reminders={...DEFAULT_REMINDERS},waitKey='',waiting=new Set();try{const saved=JSON.parse(localStorage.getItem(REMIND_STORE));for(const k of Object.keys(reminders))if(typeof saved?.[k]==='boolean')reminders[k]=saved[k]}catch{}
const CONTEXT_STORE=gameStorageKey('chrono-context-cues-v1');let seenContext={},visibleContext=null;try{const saved=JSON.parse(localStorage.getItem(CONTEXT_STORE));if(saved&&typeof saved==='object'&&!Array.isArray(saved))seenContext=saved}catch{}
const GOLD_STORE=gameStorageKey('chrono-gold-reminders-v1');let seenGold={};try{const saved=JSON.parse(localStorage.getItem(GOLD_STORE));if(saved&&typeof saved==='object'&&!Array.isArray(saved))seenGold=saved}catch{}
const AUTO_STORE=gameStorageKey('chronicle-automation-v1');let auto={...DEFAULT_AUTO,treasuryReserve:20},autoUnits={},autoCities={},autoRunning=false,autoStop=false,autoDone=null;
try{const a=JSON.parse(localStorage.getItem(AUTO_STORE));for(const k of AUTO_TOGGLE_KEYS)if(typeof a?.settings?.[k]==='boolean')auto[k]=a.settings[k];if(Object.hasOwn(FOCUS_LABELS,a?.settings?.focus))auto.focus=a.settings.focus;if(HORIZONS.includes(a?.settings?.horizon))auto.horizon=a.settings.horizon;if(validGold(a?.settings?.treasuryReserve))auto.treasuryReserve=a.settings.treasuryReserve;if(a?.cities&&typeof a.cities==='object')autoCities=a.cities;if(a?.units&&typeof a.units==='object')autoUnits=a.units;if(!a?.builderDefaultV18)auto.builders=true}catch{}
const STORE=gameStorageKey('chronicle-v1-save'),shelf=createSagaShelf({key:STORE,validate:a=>shelfArchiveOK(a)&&!!(G.current(a)?.cities?.length||G.current(a)?.landing||G.current(a)?.victory)});let switching=false,storageWarning='',lostTurns='',saveRevision=0;let engine,source,originalSource,archive,map,state,tab='orders',selected=-1,unitId=null,cityId=null,moving=false,timeline=0,toastTimer,metricsOpen=false,guidedResearch=false,researchPlanning=false,researchFocus=null,snapshotPreview=null,historyPane='journal';
const dlg=$('dialog'),sheet=$('sheet'),panel=document.querySelector('.inspector');let mapView;let mapMode='landscape';try{mapMode=quietMapStyle(localStorage.getItem(gameStorageKey('chrono-map-style')))}catch{}
function setPanel(mode){panel.classList.toggle('expanded',mode==='expanded');panel.classList.toggle('collapsed',mode==='collapsed');$('sheet-toggle').setAttribute('aria-expanded',String(mode!=='collapsed'));$('sheet-toggle').setAttribute('aria-label',mode==='collapsed'?'Expand panel':'Collapse panel')}
$('sheet-toggle').onclick=()=>{if(tab!=='orders')chooseTab('orders');else setPanel(panel.classList.contains('collapsed')?'compact':'collapsed')};
const artIndex={scout:4,settler:5,builder:6,monument:8,greatlibrary:9,aqueduct:10,canal:11,observatory:8,celestial:8,railway:3,powergrid:3,granary:0,library:9,workshop:3,market:1};
const cardGroups={arms:ARM_KEYS,development:['storehouse','academy','hospice','mint','steelworks','broadcast'],historicNew:NEW_LEADERS,signatureNew:NEW_LEADERS.map(k=>'signature-'+k),historicAdded:ADDED_LEADERS,signatureAdded:ADDED_LEADERS.map(k=>'signature-'+k),historicExtra:EXTRA_LEADERS,signatureExtra:EXTRA_LEADERS.map(k=>'signature-'+k),infrastructure:['foundry','press','waterworks','archive'],signature:['signature-hatshepsut','signature-ashoka','signature-mansa','signature-sejong','signature-pachacuti','signature-qin','signature-boudica','signature-cyrus'],historic:['hatshepsut','ashoka','mansa','sejong','pachacuti','qin','boudica','cyrus'],units:['warrior','archer','cavalry','scout','builder','settler','traveler'],wonders:['canal','greatlibrary','aqueduct','railway','powergrid','observatory','celestial','capsule'],leaders:['lyra','iona','rowan','steward','engineer','scholar','marshal','traveler-portrait'],relics:['astrolabe','vessel','gear','seal'],throne:['throne-0','throne-1','throne-2','throne-3']};
const cardSources={arms:'military-minis-v46',development:'development-v43',historicNew:'historical-leaders-v96',signatureNew:'signature-units-v96',historicAdded:'historical-leaders-v148',signatureAdded:'signature-units-v148',historicExtra:'historic-leaders-v42',signatureExtra:'signature-units-v42',infrastructure:'era-buildings-v40',signature:'signature-units-v22',historic:'historical-leaders-v21',units:'unit-minis-v25',wonders:'wonder-cards',leaders:'leader-cards',relics:'relic-cards',throne:'throne-rooms'};
function cardArt(key,large=false){if(key==='mountain-pass')return '<span aria-hidden="true" class="picture-card '+(large?'large-card':'')+'" style="background-image:url(art/mountain-pass-card-v170.webp);background-size:cover;background-position:center"></span>';if(key==='mamun'||key==='signature-mamun')return '<span aria-hidden="true" class="picture-card '+(large?'large-card':'')+'" style="background-image:url(art/'+(key==='mamun'?'mamun-v182.webp':'baghdad-courier-card-v182.webp')+');background-size:cover;background-position:center"></span>';if(key==='harald'||key==='signature-harald')return '<span aria-hidden="true" class="picture-card '+(large?'large-card':'')+'" style="background-image:url(art/'+(key==='harald'?'harald-v170.webp':'norse-surveyor-card-v170.webp')+');background-size:contain;background-repeat:no-repeat;background-position:center"></span>';if(key==='field-physician')return '<span aria-hidden="true" class="picture-card '+(large?'large-card':'')+'" style="background-image:url(art/field-physician-card-v167.webp);background-size:contain;background-repeat:no-repeat;background-position:center"></span>';if(key==='amanirenas'||key==='signature-amanirenas')return '<span aria-hidden="true" class="picture-card '+(large?'large-card':'')+'" style="background-image:url(art/'+(key==='amanirenas'?'amanirenas-v164.webp':'kushite-archer-v164.webp')+');background-size:contain;background-repeat:no-repeat;background-position:center"></span>';const work=EXPANDED_WORK_ART.indexOf(key);if(work>=0)return '<span aria-hidden="true" class="picture-card '+(large?'large-card':'')+'" style="'+expandedWorkPicture(work)+'"></span>';const extra=EXPANDED_ARM_KEYS.indexOf(key);if(extra>=0)return '<span aria-hidden="true" class="picture-card '+(large?'large-card':'')+'" style="background-image:url(art/arms-expansion-v133.webp);background-size:400% 300%;background-position:'+100*(extra%4)/3+'% '+50*Math.floor(extra/4)+'%"></span>';if(['harbor','lighthouse'].includes(key))return '<span aria-hidden="true" class="picture-card '+(large?'large-card':'')+'" style="background-image:url(art/map-maritime-v61.webp);background-size:200% 200%;background-position:'+(key==='harbor'?'0':'100')+'% 0%"></span>';if(['railway','observatory'].includes(key))return '<span aria-hidden="true" class="picture-card '+(large?'large-card':'')+'" style="background-image:url(art/card-'+key+'-v56.webp);background-size:cover;background-position:center"></span>';if(['gardens','pyramid'].includes(key))return '<span aria-hidden="true" class="picture-card '+(large?'large-card':'')+'" style="background-image:url(art/card-'+key+'-v51.webp);background-size:cover;background-position:center"></span>';if(key==='traveler'||key==='traveler-portrait')return '<span aria-hidden="true" class="picture-card atlas-art '+(large?'large-card':'')+'"></span>';for(const [group,keys] of Object.entries(cardGroups)){const i=keys.indexOf(key);if(i<0)continue;const rows=Math.ceil(keys.length/2);return '<span aria-hidden="true" class="picture-card '+group+' '+(large?'large-card':'')+'" style="--art:none;background-image:url(art/'+cardSources[group]+'.webp);--ax:'+(i%2)*100+'%;--ay:'+Math.floor(i/2)*100/(rows-1)+'%;--rows:'+(rows*100)+'%"></span>'}return ''}
const newProjectSymbol={foundry:'metallurgy',press:'printing',waterworks:'sanitation',archive:'writing'};
const pictured=key=>cardArt(key)||(newProjectSymbol[key]?'<span class="tech-icon project-emblem">'+techIcon(newProjectSymbol[key])+'</span>':'')||'<span aria-hidden="true" class="art-thumb" style="--ax:'+((artIndex[key]??0)%4)*100/3+'%;--ay:'+Math.floor((artIndex[key]??0)/4)*50+'%"></span>',thumb=key=>pictured(WORK_LOOKS[key]||key);
const companionThumb=(key,css='picture-card')=>{const p=G.COMPANIONS[key];return p?'<span class="'+css+' companion-art" style="'+companionPortraitStyle(key,p.art)+'" aria-hidden="true"></span>':''};
const unitThumb=u=>u.type==='traveler'&&equipmentMode(state)?'<span aria-hidden="true" class="picture-card atlas-art atlas-worn-thumb" style="background-image:url(art/'+atlasOutfitPortrait(u,state)+');background-size:contain;background-repeat:no-repeat;background-position:center"></span>':companionThumb(u.companion)||(u.variant?cardArt('signature-'+u.variant):thumb(u.type));
const projectThumb=k=>G.leader(state)?.unit.base===k?cardArt('signature-'+state.leaderId):thumb(k);
const priorProjectCatalog=Object.fromEntries(Object.entries(G.PROJECTS).filter(([,p])=>!p.fieldCare&&!p.mountainPass));
let societyPane='beliefs',councilFilter='all',councilSelection=null,civicPane='study';
const unitName={...Object.fromEntries(ALL_ARM_KEYS.map(k=>[k,ARM_MARKERS[k][1]])),traveler:'Atlas Jackson',warrior:'Infantry',archer:'Archer',cavalry:'Cavalry',scout:'Scout',settler:'Settler',builder:'Builder'},unitGlyph={...Object.fromEntries(ALL_ARM_KEYS.map(k=>[k,ARM_MARKERS[k][0]])),traveler:'✧',warrior:'⚔',archer:'➶',cavalry:'♞',scout:'⌖',settler:'⚑',builder:'⚒'};
const current=()=>{const old=G.current(archive),next=G.directDiplomacyState(old);if(next!==old)archive=G.commit(archive,next);return next};
setReportSnapshot(()=>archive);
// A large campaign is packed, and written just after a run of quick orders or
// when the page is left. If the device has little room, older turns give way first.
let saveTimer=0;
function storageNotice(warning=''){const changed=storageWarning!==warning;storageWarning=warning;const b=$('save-warning');if(b){b.hidden=!warning;b.textContent=warning?'Save problem · Backup':'';b.title=warning}if(changed&&state&&!$('home-screen').hidden)updateHome()}
function save(){if(switching)return;clearTimeout(saveTimer);saveTimer=setTimeout(writeSave,bigArchive(archive)?400:180)}
async function writeSave(){
 clearTimeout(saveTimer);saveTimer=0;if(switching||!archive)return;
 const ticket=++saveRevision,captured=archive;
 let result;try{result=await shelf.save(captured)}catch(err){result={ok:false,warning:err.message}}
 if(ticket!==saveRevision)return;
 storageNotice(result.ok?lostTurns:result.warning||'Unable to save. Download a full backup.');
}
function backupMenu(){dialog('<h2>Campaign backup</h2>'+(storageWarning?'<p class="warning">'+safe(storageWarning)+'</p>':'')+'<div id="campaign-backup"></div>');mountCampaignBackup($('campaign-backup'),{getArchive:()=>archive,practice:PRACTICE,restore:async(candidate,meta)=>{if(meta?.preview?.sourceMode===(PRACTICE?'practice':'main')&&(archive.saga?.parallel||archive.legacyProfile||candidate.saga?.parallel||candidate.legacyProfile)){const profile=mergeTravelProfiles(archive,candidate);candidate={...candidate,legacyProfile:profile,...(candidate.saga?.parallel?{saga:{...candidate.saga,mastery:profile.mastery,...(profile.gearTree?{gearTree:profile.gearTree}:{})}}:{})}}return installCampaign(candidate,{replace:true,screen:'orders',restore:true})}})}
async function installCampaign(candidate,{replace=false,screen='history',restore=false}={}){
 if(switching||thinking||autoRunning){toast('Finish the current turn first.');return false}
 switching=true;clearTimeout(saveTimer);saveTimer=0;saveRevision++;let nextMap,prepared;
 try{
  if(!PRACTICE)candidate=unifyRogueCampaign(G,candidate);
  const text=candidate.rules?.[G.current(candidate).ruleKey]||originalSource;
  // Compile rule source before replacing any saved campaign. Do not execute
  // backup rules during preview; replacement already requires an explicit click.
  if(text!==source){try{engine.replaceSource(text)}finally{engine.replaceSource(source)}}
  candidate=G.commit(candidate,G.directDiplomacyState(G.current(candidate)));nextMap=G.campaignMap(G.current(candidate));prepared=engine.intern(candidate);
  const out=await shelf.save(prepared,{replace});
  if(!out.ok){storageNotice(out.warning);if(!restore)dialog('<h2>Campaign not saved</h2><p>'+safe(out.warning)+'</p><button class="choice" data-do="campaign-backup">Download backup</button>');return false}
  lostTurns='';storageNotice('');
  turns.cancel();thinking=null;warmed=false;autoDone=null;waitKey='';waiting=new Set();mapView.clearMotion();
  archive=prepared;state=current();activateRules(state);map=nextMap;timeline=archive.branches[archive.active].history.length-1;snapshotPreview=null;resourceSelection=null;
  selected=G.originTile(state);unitId=state.units.find(u=>u.type==='settler'&&state.landing)?.id??state.units.find(u=>u.type==='traveler')?.id??null;cityId=state.cities[0]?.id??null;moving=false;
  dlg.close();closeHome();chooseTab(screen,screen==='history'?'saga':'journal');mapView.center(selected);updateHome();return true;
 }catch(err){storageNotice('Could not restore this campaign. '+err.message);if(!restore)toast('Campaign unchanged: '+err.message);return false}
 finally{switching=false}
}
// Structural branch creation must be saved, not merely queued with ordinary
// orders. A bounded fork receipt protects the common already-durable snapshot.
async function forkTimeline(){
 if(switching||thinking||autoRunning)return;
 const before=archive,from=before.active,index=timeline;
 let candidate;
 try{candidate=keepSagaOpen(G,G.fork(before,from,index))}catch(err){toast(err.message);return}
 switching=true;clearTimeout(saveTimer);saveTimer=0;saveRevision++;
 try{
  const protectedFork=shelf.checkpointFork(before,candidate,from,index);
  toast('Saving the new timeline…');
  const out=await shelf.save(candidate);
  if(!out.ok&&!protectedFork){storageNotice(out.warning);toast('Timeline unchanged. '+out.warning);return}
  archive=candidate;state=current();branchAuto(from,archive.active);activateRules(state);unitId=null;cityId=null;selected=G.originTile(state);moving=false;snapshotPreview=null;mapView.clearMotion();mapView.center(selected);
  storageNotice(out.ok?lostTurns:out.warning);render();toast(out.ok?'New history branch created.':'New branch recovered locally · backup recommended.');
 }catch(err){storageNotice(err.message);toast('Timeline could not be saved. Reload to recover it.')}
 finally{switching=false}
}
async function sagaSwitch(result){
 if(result.error){toast(result.error);return false}
 if(result.archive===archive)return true;
 return installCampaign(result.archive);
}
function masteryMenu(keep=false){const scroll=keep?$('dialog-content').scrollTop:0;dialog(masteryHtml(archive));dlg.classList.add('codex-workspace');$('dialog-content').scrollTop=scroll}
async function learnMastery(key){
 if(switching||thinking||autoRunning)return;
 const result=buyMastery(archive,key);if(result.error){toast(result.error);return}
 switching=true;clearTimeout(saveTimer);saveTimer=0;saveRevision++;
 try{const out=await shelf.save(result.archive);if(!out.ok){storageNotice(out.warning);toast(out.warning);return}archive=result.archive;storageNotice(lostTurns);render();masteryMenu(true);toast('Mastery learned · future jumps');}
 catch(err){storageNotice(err.message);toast('Mastery not saved.')}finally{switching=false}
}
// A fallen Atlas stops taking ordinary expedition orders. The civilization and
// history are preserved; the real guarded saga crossing remains the only bank.
let recoveryMemo=null;
function activeRecovery(){
 if(!state||snapshotPreview||!archive?.saga?.parallel||archive.saga.completed?.[archive.saga.active]||(!state.victory?.startsWith('Defeat')&&state.units.some(u=>u.type==='traveler')))return null;
 if(recoveryMemo?.archive!==archive)recoveryMemo={archive,value:emergencyRecovery(G,archive,sagaProgress(G,archive,map))};
 return recoveryMemo.value;
}
function recoveryHtml(q){
 const marks=q.marks+' travel '+(q.marks===1?'mark':'marks'),points=q.points+' mastery '+(q.points===1?'point':'points'),toll=q.gemCost?'1 gem toll':'No gem toll';
 return '<section class="expedition-recovery" aria-live="polite" aria-label="Failed expedition"><h2>'+(q.fallen?'Atlas fell':'Expedition defeated')+'</h2><strong>+'+marks+' · +'+points+'</strong><small>No victory reward · '+toll+(q.final?'':' · gear retained')+'</small><small>'+(q.destination?'Next: '+safe(q.destination.name)+' · '+safe(q.destination.arrival):'Bank the last memories')+'</small>'+(q.error?'<small class="danger-text">'+safe(q.error)+'</small>':'')+(!q.final?'<button class="quick-action" data-do="saga-escape">Choose another route ›</button>':'')+'</section>';
}
async function recoverExpedition(q){
 if(!q||q!==activeRecovery()||switching||thinking||autoRunning)return;
 if(!q.ready){sagaTravelMenu(true);return}
 const result=advanceSaga(G,engine,archive,{...crossingRules(),evacuate:true,...(q.destination?{jump:q.destination.jump,duration:q.destination.duration,destinationQuote:q.destination.destinationQuote}:{})});
 if(await sagaSwitch(result)){
  if(!q.final)dialog('<div class="recovery-banked" role="status"><strong>Memories banked</strong><small>+'+Number(archive.lastExpedition?.newMarks||0)+' travel marks · +'+Number(archive.lastExpedition?.masteryPoints||0)+' mastery points</small></div>'+sanctuaryMenuHtml());
  else showSaga();
 }
}
const crossingRules=()=>({peacefulRefit:1,patternGear:1,worldsmith:1,openingPace:1,openingAdventure:1,expandedArms:1,expandedWorks:1,tacticalRules:2,pincerRules:1,regionalNames:1,openingArtisans:2,foundingCouncil:1,firstRuin:1,unityRules:1,deliberateEconomy:1,urbanSites:1,equipmentMode:1,gearTreeMode:1,wearableBuilds:1,riverNetworks:1,regionalClimate:1,riverStories:1,spacedGates:1,relicRecharge:1,classicErrands:1,frontierEncounters:1,frontierStories:1,frontierGuide:1,frontierParley:1,frontierPressure:1,frontierTactics:1,caravanRescue:1,battlefieldRules:1,cityEcho:1,worldLaws:1,legendaryRoutes:1,otherTraveller:1,rosterVersion:5,fieldCare:1,companionTravel:1,pavedRoads:1,mountainPass:1,fieldworks:1,sanctuaryStar:1,moreWorlds:G.MORE_WORLDS,guardianAid:1,rareGear:1});
async function changeGearTree(key,learn){
 if(switching||thinking||autoRunning)return;
 const result=(learn?learnGearTree:selectGearTree)(G,archive,key||null);if(result.error){toast(result.error);return}
 if(result.archive===archive)return;
 switching=true;clearTimeout(saveTimer);saveTimer=0;saveRevision++;const scroll=$('dialog-content').scrollTop;
 try{const out=await shelf.save(result.archive);if(!out.ok){storageNotice(out.warning);toast(out.warning);return}archive=result.archive;state=current();storageNotice(lostTurns);render();dialog(sanctuaryMenuHtml());$('dialog-content').scrollTop=scroll;toast(learn?'Blueprint learned.':'Blueprint selected.')}
 catch(err){storageNotice(err.message);toast('Gear choice not saved.')}finally{switching=false}
}
function showSaga(){dlg.close();closeHome();chooseTab('history','saga')}
function sagaTravelMenu(escape=false){
 const p=sagaProgress(G,archive,map);if(!p.complete&&!escape)return;
 dialog(travelHtml(G,archive,p,{escape,gearTree:true}));
 const routes=$('chrono-route-list');
 const refreshRouteArt=()=>{const selected=routes?.querySelector('input[name="jump"]:checked'),picture=$('chrono-route-art')?.querySelector('img');if(selected?.dataset.jumpArt&&picture){const path='art/'+selected.dataset.jumpArt;if(picture.getAttribute('src')!==path)picture.src=path;picture.alt=selected.dataset.jumpName||''}};
 if(routes)routes.onchange=refreshRouteArt;
 refreshRouteArt();
 const boxes=[...dlg.querySelectorAll('input[name="artifact"]')];
 for(const b of boxes)b.addEventListener('change',()=>{const max=boxes.filter(x=>x.checked).length>=2;for(const x of boxes)x.disabled=max&&!x.checked});
 const gear=[...dlg.querySelectorAll('input[name="gear"]')],space=$('pack-travel-spaces');
 const packPreview=$('pack-travel-layout');
 if(packPreview)mountCrossingFooter();
 const refreshPack=()=>{const picked=gear.filter(x=>x.checked).map(x=>x.value),p=crossingGearSelection(state,picked),count=$('pack-travel-count');if(space)space.textContent=p.used;if(count)count.textContent=p.carrying+' travel · '+p.stored+' stay';if(packPreview)packPreview.innerHTML=packTravelGridHtml(state,picked);for(const x of gear){x.disabled=!x.checked&&!p.fits.has(x.value);const status=x.closest('label')?.querySelector('[data-gear-status]');if(status)status.textContent=x.checked?'Travels':x.disabled?'Stays · no room':'Stays'}const confirm=dlg.querySelector('[data-do="saga-confirm-travel"]'),quote=$('crossing-footer-quote');if(confirm)confirm.disabled=!p.valid;if(quote){quote.textContent=p.valid?'Ready · '+p.used+(equipmentMode(state)?'/6 equipped':'/6 spaces packed'):p.error;quote.dataset.ready=String(p.valid)}};
 for(const b of gear)b.addEventListener('change',refreshPack);refreshPack();
}
window.addEventListener('pagehide',()=>{if(saveTimer)writeSave()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&saveTimer)writeSave()});
function clearToast(){clearTimeout(toastTimer);const el=$('map-toast');el.classList.remove('show','actionable');el.textContent=''}
function toast(msg,focusUnit=null){
 const el=$('map-toast'),text=questLogText(msg),actionable=Number.isInteger(focusUnit)&&state?.units.some(u=>u.id===focusUnit);
 el.textContent=text;el.classList.toggle('actionable',actionable);el.classList.add('show');clearTimeout(toastTimer);
 if(actionable){
  const turn=state.turn,seed=state.seed,branch=archive.active,b=document.createElement('button');b.type='button';b.textContent=text+' ›';b.setAttribute('aria-label',text+' Focus threatened unit.');
  b.onclick=()=>{const u=state?.units.find(q=>q.id===focusUnit);if(state.turn===turn&&state.seed===seed&&archive.active===branch&&G.frontierPressureRisk(engine,state,map,u)?.armed&&!thinking){mapView.clearMotion();chooseUnit(focusUnit)}else clearToast()};
  el.replaceChildren(b);
 }
 toastTimer=setTimeout(()=>{if(actionable)clearToast();else el.classList.remove('show')},actionable?7000:3200)
}
let arrivalTimer=null;const arrivalShown=new Set();
const arrivalArt=story=>'<div class="arrival-art" style="--x:'+(story.art%2)*100+'%;--y:'+Math.floor(story.art/2)*50+'%"></div>';
function showArrival(){if(!state?.landing||!state.arrival)return;const story=G.ARRIVAL_STORIES[state.arrival.region];if(!story)return;const key='chrono-arrived-'+state.seed;if(arrivalShown.has(key))return;try{if(sessionStorage.getItem(key))return;sessionStorage.setItem(key,'1')}catch{}arrivalShown.add(key);const el=$('arrival-reveal');el.querySelector('.arrival-reveal-art').style.setProperty('--x',(story.art%2)*100+'%');el.querySelector('.arrival-reveal-art').style.setProperty('--y',Math.floor(story.art/2)*50+'%');const arrivalImage=el.querySelector('.arrival-reveal-art'),law=state.worldLaw?.version===1?worldLawFor(state.worldLaw.id):null,history=parallelSummary(state),customArt=state.rebuilding?REBUILD_ART:state.romanCrisis?ROME_ART:state.harvestCrisis?'summer-failed-v99.webp':law?history?.art:null;arrivalImage.style.backgroundImage=customArt?'url(art/'+customArt+')':'';arrivalImage.style.backgroundSize=customArt?'cover':'';arrivalImage.style.backgroundPosition=customArt?'center':'';$('arrival-reveal-year').textContent=G.formatYear(state.arrival.year);$('arrival-reveal-location').textContent=state.arrival.name;$('arrival-reveal-desc').textContent=state.rebuilding?'London has burned. A new city must choose what to preserve and what to redesign.':law?'World law: '+law.text:history?.cause||story.text;el.hidden=false;clearTimeout(arrivalTimer);arrivalTimer=setTimeout(()=>{el.hidden=true},1300)}
$('arrival-reveal').onclick=()=>{$('arrival-reveal').hidden=true;clearTimeout(arrivalTimer)};
let homeSceneIndex=-1,homeSceneLoad=0,lastHistoricalHomeSeed=null;
function chooseHomeArt(index){
 const scene=HOME_SCENES[index];if(!scene)return;
 const ticket=++homeSceneLoad,image=new Image(),screen=$('home-screen'),button=$('home-scene');
 button.disabled=true;image.onload=()=>{
  if(ticket!==homeSceneLoad)return;
  const landscape=screen.querySelector('.home-landscape');
  landscape.style.backgroundImage='url("art/'+scene.file+'")';screen.dataset.homeScene=scene.id;screen.dataset.homeEffects=String(scene.effects!==false);screen.style.setProperty('--face-x',(scene.faceX??(['underworld','barsoom','aegean'].includes(scene.id)?79:21))+'%');screen.style.setProperty('--portal-x',scene.portal[0]+'%');screen.style.setProperty('--portal-y',scene.portal[1]+'%');
  const tagline=HOME_TAGLINES[Math.floor(Math.random()*HOME_TAGLINES.length)];
  $('home-tagline').textContent=tagline;screen.querySelector('.home-story').replaceChildren(document.createTextNode(scene.story[0]),document.createElement('br'),document.createTextNode(scene.story[1]));
  homeSceneIndex=index;button.disabled=false;button.setAttribute('aria-label','Change background artwork · '+scene.name+' ('+(index+1)+'/'+HOME_SCENES.length+')');button.title=scene.name+' · next background';
  try{sessionStorage.setItem('chrono-home-art',String(index))}catch{}
 };
 image.onerror=()=>{if(ticket===homeSceneLoad)button.disabled=false};image.src='art/'+scene.file;
}
function rotateHomeArt(){
 let previous=homeSceneIndex;
 if(previous<0){try{const saved=sessionStorage.getItem('chrono-home-art');if(saved!==null)previous=Number(saved)}catch{}}
 const historical=state?.romanCrisis?'roman-crossroads':state?.harvestCrisis?'failed-summer':null,scene=HOME_SCENES.findIndex(x=>x.id===historical);chooseHomeArt(scene>=0&&previous!==scene?scene:nextHomeScene(previous));
}
renderReleaseFolio($('home-folio'));
$('home-scene').onclick=()=>chooseHomeArt((homeSceneIndex+1)%HOME_SCENES.length);
rotateHomeArt();
function closeHome(){const h=$('home-screen');h.hidden=true;$('app').inert=false;mapView?.draw();$('next').focus({preventScroll:true})}
function openHome(){stopContextAmbience();const h=$('home-screen');h.hidden=false;$('app').inert=true;rotateHomeArt();updateHome();$('home-play').focus({preventScroll:true})}
function updateHome(hadSave=true){if(!state)return;const status=G.travelerStatus(state);$('home-play').disabled=false;$('home-new').disabled=false;$('home-audio').disabled=false;$('home-main').hidden=!PRACTICE;$('home-new').hidden=PRACTICE;$('home-play').textContent=PRACTICE?(hadSave?'Resume practice':'Begin practice'):(hadSave?'Resume expedition':'Begin expedition');$('home-new').textContent=PRACTICE?'New practice':hadSave?'New expedition':'Other destinations';$('home-status').textContent=(PRACTICE?'Practice only · main expedition untouched · ':'4X roguelike · ')+(storageWarning?'⚠ '+storageWarning+' · ':'')+(hadSave?(storageWarning?'Recovery · Turn ':'Saved locally · Turn ')+state.turn:'A new timeline awaits')+' · '+(archive.saga?'World '+archive.saga.active.replace(/-/g,' ')+' · ':'')+status.charge+' relic charge';if((state.harvestCrisis||state.romanCrisis)&&lastHistoricalHomeSeed!==state.seed){lastHistoricalHomeSeed=state.seed;chooseHomeArt(HOME_SCENES.findIndex(x=>x.id===(state.romanCrisis?'roman-crossroads':'failed-summer')));}$('home-arrival').textContent=state.arrival?(state.landing?'Landing · ':'World · ')+G.formatYear(G.campaignYear(state))+' · '+state.arrival.name+(parallelSummary(state)?' · '+parallelSummary(state).name:''):'Your existing timeline';if(state.landing&&state.arrival){const pre=new Image();pre.src='art/arrival-landscapes-v24.webp'}showLinkedWorld(hadSave)}
// A practice link for another world never resumes the saved one unasked, and
// never replaces it unasked either.
let linkedWorld=null;
const worldLine=(size,rivals,seed)=>G.worldSize(size).name+' · '+rivals+(rivals===1?' rival':' rivals')+' · seed '+seed;
function showLinkedWorld(hadSave=true){
 linkedWorld=hadSave?practiceLink(state,x=>G.scenarioSettings(x,G.REGIONS.map(r=>r.key))):null;const b=$('home-linked');b.hidden=!linkedWorld;if(!linkedWorld)return;
 $('home-play').innerHTML='Resume saved practice<small>'+safe(worldLine(state.scenario?.size,state.rivals.length,state.seed))+' · turn '+state.turn+'</small>';
 b.innerHTML='Start linked practice<small>'+safe(worldLine(linkedWorld.settings.size,linkedWorld.settings.rivals,linkedWorld.seed??'random'))+'</small>';
}
function startLinkedWorld(){if(!linkedWorld)return;scenarioDraft={...linkedWorld.settings,pace:'marathon'};scenarioSeed=linkedWorld.seed??Math.floor(Math.random()*2147483647);scenarioReview(false)}
$('home-play').onclick=()=>{closeHome();chooseTab('orders');showArrival()};
let landingOffers=[];
function locationMenu(){
 landingOffers=firstDestinationOptions(G,Math.floor(Math.random()*2147483647));
 dialog(locationRestartHtml(G,landingOffers))
}
$('home-new').onclick=()=>PRACTICE?scenarioMenu():locationMenu();
$('home-main').onclick=()=>location.href='./?v=102-expedition';
$('home-linked').onclick=startLinkedWorld;
$('home-audio').onclick=()=>soundMenu();
const geo=()=>G.geometryOf(state);
// Brief visual feedback only. It is never persisted and does not change an
// order, attention count, or research availability.
let unlockPulse=null;
function rememberUnlocks(before,after){
 const q=researchUnlocks(before,after,map,G);
 if(q)unlockPulse={...q,world:after.seed,turn:after.turn,until:performance.now()+8000,shown:new Set()};
}
function showUnlockGlow(){
 const q=unlockPulse;
 if(!q||!state||snapshotPreview||q.world!==state.seed||q.turn!==state.turn||!q.learned.every(k=>state.techs.includes(k))||performance.now()>=q.until)return;
 const glow=(node,key)=>{if(node&&!q.shown.has(key)&&!node.disabled){q.shown.add(key);node.classList.remove('new-unlock-glow');void node.offsetWidth;node.classList.add('new-unlock-glow')}};
 glow($('tab-research'),'research-tab');
 if(q.projects.length)glow($('tab-cities'),'cities-tab');
 for(const b of document.querySelectorAll('.tech-card[data-tech]'))if(q.technologies.includes(b.dataset.tech))glow(b,'tech:'+b.dataset.tech);
 for(const b of dlg.querySelectorAll('button[data-project][data-city]')){const key=b.dataset.city+':'+b.dataset.project;if(q.projects.includes(key))glow(b,'project:'+key)}
}
// Move the one existing crossing confirmation out of its scroll surface.
 // Restore the ordinary Close button before showing any other dialog.
function resetCrossingFooter(){
 const footer=$('crossing-footer');if(!footer)return;
 dlg.append($('close-dialog'));footer.remove();dlg.classList.remove('crossing-modal')
}
dlg.addEventListener('close',()=>{if(!dlg.open){resetCrossingFooter();recoverModalFocus(dlg)}});
function mountCrossingFooter(){
 const primary=$('dialog-content').querySelector('[data-do="saga-confirm-travel"]');if(!primary)return;
 const footer=document.createElement('div');footer.id='crossing-footer';footer.innerHTML='<small id="crossing-footer-quote" role="status"></small><div class="crossing-footer-actions"></div>';
 footer.querySelector('.crossing-footer-actions').append($('close-dialog'),primary);dlg.append(footer);dlg.classList.add('crossing-modal')
}
function dialog(html){stopContextAmbience();resetCrossingFooter();dlg.classList.remove('context-popup','programming-workspace','scenario-workspace','codex-workspace');dlg.style.removeProperty('left');dlg.style.removeProperty('top');replaceModalContent(dlg,$('dialog-content'),html);showUnlockGlow()}
let scenarioDraft=null,scenarioSeed=null,scenarioExpanded=false,scenarioScroll=0;
function scenarioMenu(preset=null,keep=false){
 const oldBody=dlg.querySelector('.scenario-body'),oldScroll=oldBody?.querySelector('.scenario-settings')?oldBody.scrollTop:scenarioScroll;
 if(preset&&oldBody&&!scenarioRead())return;
 if(preset||!keep||!scenarioDraft){
  const prior=keep?scenarioDraft:null;
  scenarioDraft=G.scenarioSettings({id:preset||'random',pace:'marathon',pantheonStrength:prior?.pantheonStrength??1,cityStateDensity:prior?.cityStateDensity??'normal',cityStateStrength:prior?.cityStateStrength??1,...(prior?.size?{size:prior.size}:{}),...(prior?.parallel?{parallel:prior.parallel}:{})},G.REGIONS.map(r=>r.key));
  if(!keep){scenarioSeed=Math.floor(Math.random()*2147483647);scenarioExpanded=false;scenarioScroll=0}
 }
 dialog(scenarioSetupHtml(scenarioDraft,scenarioSeed,G.REGIONS,scenarioExpanded));
 dlg.classList.add('scenario-workspace');
 const details=dlg.querySelector('.scenario-settings');
 details.addEventListener('toggle',()=>{if(details.isConnected)scenarioExpanded=details.open});
 if(keep&&oldBody)dlg.querySelector('.scenario-body').scrollTop=oldScroll;
}
function scenarioRead(){
 const seed=$('scenario-seed'),details=dlg.querySelector('.scenario-settings');
 if(!seed)return false;
 if(!seed.validity.valid){if(details)details.open=true;seed.reportValidity();return false}
 const difficulty=$('scenario-difficulty'),parallel=$('scenario-parallel');if(difficulty&&parallel){const isParallel=parallel.value!=='off';difficulty.closest('label').hidden=isParallel;if(isParallel)difficulty.value='normal'}
 scenarioExpanded=!!details?.open;
 scenarioSeed=Number(seed.value);scenarioDraft=G.scenarioSettings({id:scenarioDraft.id,size:scenarioDraft.size,pace:'marathon',...Object.fromEntries(SCENARIO_FIELDS.map(k=>[k,$('scenario-'+k).value]))},G.REGIONS.map(r=>r.key));
 const summary=$('scenario-summary');if(summary)summary.textContent=scenarioSummaryLine(scenarioDraft);
 return true;
}
// Settings and scroll location survive a size change. The selected size's
// normal opponent count is applied, then can be adjusted in Customize world.
function scenarioResize(size){if(!scenarioRead())return;const at=dlg.querySelector('.scenario-body').scrollTop;scenarioDraft=G.scenarioSettings({...scenarioDraft,size,rivals:G.worldSize(size)===G.WORLD_SIZES.compact?undefined:G.worldSize(size).rivals},G.REGIONS.map(r=>r.key));scenarioMenu(null,true);dlg.querySelector('.scenario-body').scrollTop=at}
function scenarioReview(read=true){
 if(read&&!scenarioRead())return;
 scenarioScroll=dlg.querySelector('.scenario-body')?.scrollTop||0;
 dialog(scenarioReviewHtml(scenarioDraft,scenarioSeed,PRACTICE,G.REGIONS));dlg.classList.add('scenario-workspace');
}
function scenarioWatch(){if(!scenarioRead())return;const q=new URLSearchParams({...scenarioDraft,scenario:scenarioDraft.id,seed:scenarioSeed});location.href='./watch.html?v=91-scouts-20261228&'+q}
function stats(){let s=engine.stats;let calls=s.calls??0,hits=s.hits??0;return {...s,calls,hits,pct:calls?Math.round(100*hits/calls):0}}
function progress(a,b,kind=''){return '<div class="progress '+kind+'" role="progressbar" aria-valuemin="0" aria-valuemax="'+b+'" aria-valuenow="'+Math.min(a,b)+'"><i style="width:'+Math.min(100,Math.max(0,100*a/b))+'%"></i></div>'}
const resourcePaths={food:'<path d="M12 22V3M12 7C7 7 5 4 5 2c4 0 7 2 7 5Zm0 5C7 12 5 9 5 7c4 0 7 2 7 5Zm0 5c-5 0-7-3-7-5 4 0 7 2 7 5Zm0-10c5 0 7-3 7-5-4 0-7 2-7 5Zm0 5c5 0 7-3 7-5-4 0-7 2-7 5Zm0 5c5 0 7-3 7-5-4 0-7 2-7 5Z"/>',production:'<path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3"/>',gold:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="6"/><path d="m10 8 4 0-4 8h4"/>',science:'<path d="M9 3h6m-5 0v7l-5 8a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-8V3M8 16h8"/>',culture:'<path d="M3 9h18L12 3 3 9Zm2 12h14M6 18h12M7 9v9m5-9v9m5-9v9"/>'};
const resourceIcon=kind=>'<svg aria-hidden="true" class="resource-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+resourcePaths[kind]+'</svg>';
// Numeric yields belong in the selected tile/city instrument strip, not over the landscape.
function yieldStrip(values,city=false){const kinds=['food','production','gold','science'];return '<div class="yield-strip" aria-label="'+(city?'City income per turn':'Tile yields')+'">'+values.map((v,i)=>'<span class="yield-stat '+kinds[i]+'"><span>'+resourceIcon(kinds[i])+' <b>'+safe(String(city&&v>0?'+'+v:v))+'</b></span><small>'+kinds[i]+'</small></span>').join('')+'</div>'}
function econLine(e){return '<div class="statline">'+[['food',e.food],['production',e.prod],['gold',e.gold],['science',e.science]].map(([kind,value])=>'<span class="'+kind+'" title="'+kind+'" aria-label="'+value+' '+kind+'">'+resourceIcon(kind)+' '+value+'</span>').join('')+'</div>'}
function getUnit(){return state.units.find(x=>x.id===unitId)}
function getCity(){return state.cities.find(x=>x.id===cityId)}
function closeYieldLens(){if(mapMode==='yields'){mapMode=quietMapStyle(mapMode);mapView?.setMode(mapMode)}}
function chooseTab(t,pane='journal'){
 if(t==='research'&&tab!=='research')researchPlanning=false;
 if(t==='history')historyPane=pane==='timeline'?'timeline':visibleJournalPane(pane);
 if(state?.landing&& !['orders','history'].includes(t))t='orders';if(t!=='research'){guidedResearch=false;}clearToast();snapshotPreview=null;if(t!=='orders'){stopContextAmbience();moving=false;clearBattleFocus();closeYieldLens()}
 if(t!==tab)mapView?.clearMotion();tab=t;setPanel(t==='orders'?'compact':'expanded');render();sheet.scrollTop=0
}
function update(next,turn=false,critical=false){archive=G.commit(archive,engine.intern({...next,ruleKey:engine.hash(source)}),turn);state=current();if(turn)timeline=archive.branches[archive.active].history.length-1;if(critical&&!shelf.checkpointHead(archive)){storageNotice('Saving this action. Keep the page open until saved.');writeSave()}else save();render()}
function activateRules(snap){let text=archive.rules?.[snap.ruleKey]||originalSource;if(text!==source){engine.replaceSource(text);source=text;}}
function changeRules(text){let previous=source;try{engine.replaceSource(text);let q=[['tile-yield',['grass','grain','farm',1],3],['city-yield',[3,2,1,1,1,1,1,1,2],4],['growth',[8,5,1],2],['production',[3,8,9],2],['travel',['water',false,true],0],['research-cost',2,0],['civic-score',[1,2,3,0,1],0],['rival-income',[2,3],0],['mega-yield',[1,2,3,4,1,1,1,1,1],4],['adjacency-yield',[1,2,3,4,0,0,0,0],4],['settlement-value',[2,3,1,4],0]];if(text.includes('culture-yield :'))q.push(['culture-yield',[6,1,1,1],0]);if(text.includes('civic-cost :'))q.push(['civic-cost',[8,3,1],0]);if(text.includes('civic-bonus :'))q.push(['civic-bonus',[1,2,3,4,1,2,3,4],4]);if(text.includes('civic-priority :'))q.push(['civic-priority',[1,2,3,20],0]);if(text.includes('city-state-yield :'))q.push(['city-state-yield',[3,2,2,2,10],4]);if(text.includes('combat-damage :'))q.push(['combat-damage',[34,100,10,7,0],0]);if(text.includes('combat-counter :'))q.push(['combat-counter',[34,50,10],0]);for(const entry of [['strategy-weights','science',7],['strategy-priority',['science','growth',10],0],['research-priority',[2,true],0],['production-priority',['building','granary',false,2,1,0,0],0],['builder-priority',[true,2,1],0],['scout-priority',[4,2,true],0],['attack-priority',[10,3,true],0],['unit-strategic-value',['science','builder'],0],['development-value',[2,3,4,5,6,7,8,9,10,1,3,12,3,1,1,2],0],['research-prospect',['astronomy',1,2,1,1,4,2,2,2,1,7],0],['forecast-estimate',[34,8,8,3,true],0],['era-yield',[8,5,3,2,1,2,1,1,1,5,1],4],['leader-yield',['nzinga',2,false,4,1,2,true,false],4],['development-yield',[8,5,3,2,1,2,1,1,1,5,1,2,1,1,1,2,1],4],['artifact-yield',[8,5,3,2,1,2,0,1],4],['expedition-value',[14,4,0,'science','science'],0],['tactical-bonus',['spearman','knight',false],0],['military-plan',['knight',true,50,36,1,46,0],0],['military-stock-value',['military',50,36,1],0],['upgrade-price',[16,22],0],['terrain-cover',['forest',false,true],0],['formation-strength',[2,3],0],['expansion-opportunity',[1,50,5,false],0],['specialty-stats','guardian',3],['specialty-choice',['military',true,false],0],['armistice-cost',[3,2],0],['world-wonder-yield',[3,2,1,4,1,1,2,1],4],['wonder-race-value',[10,40,58],0],['golden-age-end',[10,13,2],0],['golden-age-yield',[3,2,1,4],4],['resource-treaty-yield',[1,0,1,0,2,1,1],4],['treaty-value',['industry',2,3,2,0],0],['builder-supply-value',[0,true],0],['settlement-supply-value',[1,0,1,0],0],['diplomatic-opportunity',[24,6,30,3],0],['gold-reminder-level',234,0],['observatory-yield',[7,1],0],['gate-science',[6,1],0],['land-use-options',['forest',1,1,1],4],['timber-yield',[1,2,3],3],['builder-land-value',[2,0,0,3,1,true],0],['district-yield',[1,2,3,1,1,1],4],['mature-food',[35,50],0],['district-choice-value',[12,8,3,2,5,true],0],['domestic-yield',[3,1],4],['harbor-yield',[2,1],4],['maritime-link-yield',[2,1],0],['coastal-site-value',[2,1,'commerce'],0],['relic-resonance',[2,1,3,0],4],['relic-expedition-yield',[10,5,8,1,1,1],4],['relic-gadget-yield',[1,1,1],4],['relic-family-value',[1,'scholar','science'],0],['expedition-boon',['heal',45,50,5,true],4],['expedition-boon-value',[15,0,0,0,0,0,'',2,'growth'],0],['gateway-campaign-goal',[2,5,6,6],0],['companion-stats','roc',4],['companion-value',[1,0,0,0,'expansion'],0],['hero-command-strength',['ward',true],0],['hero-command-value',['ward',1,2,1,'military'],0],['companion-goal','plateau',0],['companion-mastery','barsoom',4],['campaign-paced-cost',[16,3],0],['campaign-paced-growth',[9,20,1,2],2],['research-insight-saving',24,0],['research-insight-priority',7,0],['vow-need',[3,1,true,4],0],['vow-gold',[400,1],0],['vow-terms',1,5],['vow-fame',[9,2],0],['vow-wound',[12,1,3],0],['vow-gift',['soil',5,3,false,6,4,true,2,false,1,2,true],4],['vow-worth',[5,10,4,.8,12,6,3],0],['vow-word',[2,0],0],['opening-find-value',[12,8,20,6,'builder',15,0,'industry'],0],['rival-temper','military',0],['rival-mood',['military','commerce',6,1,1,5],0],['rival-stance',['peace',-40,1.4,3,0],0],['rival-pact-yield',2,2],['victory-season',480,2],['gateway-plan',1,7],['gateway-restore-cost',2,0]])if(text.includes(entry[0]+' :'))q.push(entry);if(text.includes('campaign-goals :')){const flags=engine.run('campaign-goals',[3,3,false,4,5,180,3,180,true,3,3]);if(!Array.isArray(flags)||flags.length!==5||flags.some(x=>typeof x!=='boolean'))throw Error('Unexpected return type: campaign-goals')}for(let [word,a,n] of q){let v=engine.run(word,a);if(n?(!Array.isArray(v)||v.length!==n||v.some((x,i)=>typeof x!=='number'&&!(word==='production'&&i===0&&typeof x==='boolean'))):typeof v!=='number')throw Error('Unexpected return type: '+word)}source=text;archive={...archive,rules:{...(archive.rules||{}),[engine.hash(text)]:text}};update(state);return true}catch(err){engine.replaceSource(previous);source=previous;throw err}}
let lastUndo=null;
const undoReady=()=>!snapshotPreview&&!switching&&!thinking&&!autoRunning&&canUndoOrder(lastUndo,state,archive,source);
function undoOrder(){
 if(!undoReady()){toast('No order to undo this turn.');return false}
 const q=lastUndo;lastUndo=null;mapView.clearMotion();dlg.close();
 ({selected,unitId,cityId,moving}=q.selection);waiting=new Set(q.waiting);saveWaits();autoDone=q.autoDone;
 update(q.before);if(selected>=0)mapView.center(selected);toast('Undid '+q.label+'.');return true;
}
function undoButton(){return undoReady()?'<button class="choice" data-do="undo-order"><span>Undo last order<small>'+safe(lastUndo.label)+' · this turn only</small></span><span>↶</span></button>':''}
function act(a,automated=false){if(switching)return false;if(snapshotPreview){snapshotPreview=null;render();return false}if(thinking){toast('The rivals are taking their turn.');return false}if(autoRunning&&!automated)return false;if(activeRecovery()){if(automated)autoStop=true;else toast('Recover this failed expedition before giving more orders.');return false}if((a.type==='move'||a.type==='turn'||a.type==='attack')&&mapView.isAnimating())return false;if(a.type==='turn')return playTurn();
 const feedback=automated?()=>{}:toast,old=state,undoContext=!automated&&undoLabel(a)?{selection:{selected,unitId,cityId,moving},waiting:[...waits()],autoDone}:null,out=decide(()=>G.transition(engine,state,map,a));if(out.error){if(!automated){toast(out.error);playSound('error')}return false}if(a.type==='move'){if(waits().delete(a.unit))saveWaits();let u=out.state.units.find(q=>q.id===a.unit);selected=u.tile;if(out.motion)mapView.animateUnit(u.id,out.motion.tiles);else mapView.center(u.tile);moving=u.mp>0;if(!u.mp)feedback('Movement used. Next turn refreshes it.');if(old.riverCharter?.stage!==out.state.riverCharter?.stage){if(out.state.riverCharter?.stage==='survey'&&G.pendingFinds(out.state).some(q=>q.key==='river-charter'))feedback('River refugees downstream · optional quest in Journal.');else if(out.state.riverCharter?.stage==='decision')feedback('River refuge reached · choose relief or escort.');else if(out.state.riverCharter?.stage==='complete')feedback('River Charter earned · +12 food.')}}
 if(a.type==='settle'){unitId=null;moving=false;cityId=out.state.cities.at(-1).id;selected=out.state.cities.at(-1).tile;mapView.animateWork(selected);feedback(out.state.cities.at(-1).name+' founded!'+(old.landing&&G.allFinds(out.state).find(q=>q.key==='council'&&q.automatic)?' Builder joins.':'') )}
 if(a.type==='improve'){moving=false;const u=out.state.units.find(q=>q.id===a.unit),kind=out.state.improvements[u.tile];mapView.animateWork(u.tile);feedback(G.IMPROVEMENT_NAMES[kind]+' built!')}
 if(a.type==='gear-use'){const hero=out.state.units.find(q=>q.type==='traveler'),kind=hero&&out.state.improvements[hero.tile];if(kind&&!old.improvements[hero.tile])mapView.animateWork(hero.tile)}
 if(a.type==='attack'){moving=false;const u=out.state.units.find(q=>q.id===a.unit);if(!u)unitId=null;else selected=u.tile;const t=old.rivals[a.rival]?.[a.kind==='city'?'cities':'units']?.find(q=>q.id===a.target);if(out.motion&&u)mapView.animateUnit(u.id,out.motion.tiles);feedback(out.state.log[0]?.text||'Attack resolved.')}
 if(a.type==='expedition'){moving=false;}
 if(a.type==='rally'||a.type==='ward'){moving=false;feedback(out.state.log[0]?.text||'Atlas supports her allies.');}
 if(a.type==='fortify'){moving=false;if(!automated)feedback('Fortified until woken. Recovers health each turn on friendly land.')}
 if(a.type==='wake'){moving=!!out.state.units.find(u=>u.id===a.unit)?.mp;feedback('Unit ready for orders.')}
 if(a.type==='hold'){moving=false;feedback(G.unitTitle(out.state.units.find(u=>u.id===a.unit))+' waits until you wake it.')}
 if(a.unit&&!automated&&!['hold','assign-home','unit-auto'].includes(a.type)&&isAutoAssigned(old.units.find(q=>q.id===a.unit)||{})){waits().add('manual:'+a.unit);saveWaits()}
 if(a.type==='war'||a.type==='peace')feedback(out.state.log[0]?.text||'Diplomacy updated.');
 if(a.type==='gadget'||a.type==='recharge'){moving=false;feedback(out.state.log[0]?.text||'Relic satchel updated.')}
 if(a.type==='trade'){moving=false;feedback('Trade agreement signed.')}
 if(!automated){const inspired=Object.entries(out.state.researchInsights||{}).filter(([id])=>!old.researchInsights?.[id]);if(inspired.length){const [id,q]=inspired[0],t=G.techCatalog(state).find(v=>v.id===id);if(t)feedback(t.name+' inspired · '+G.researchQuote(engine,out.state,t).saving+' science saved'+(inspired.length>1?' · +'+(inspired.length-1)+' more':''));}}
 const rescueNews=caravanRescueNews(old,out.state);if(rescueNews&&!automated)toast(rescueNews);
 rememberUnlocks(old,out.state);update(out.state,false,a.type.startsWith('gear-')||a.type==='expedition');lastUndo=undoContext?makeUndoRecord(old,state,a,{...undoContext,book:archive,source}):null;if(out.battle)mapView.animateBattles([out.battle]);const effects=mapEventEffects(old,state,a.type);if(effects.length&&tab==='orders')mapView.animateEvents(effects);else if(effects.some(e=>['awaken','return','restore'].includes(e.kind))){chooseTab('orders');mapView.animateEvents(effects);}const soundTile=a.type==='move'?(out.motion?.tiles?.at(-1)??out.state.units.find(u=>u.id===a.unit)?.tile):a.tile??getUnit()?.tile;let event=actionCue(a.type,map[soundTile]?.terrain,automated,old,state,out);if(event)playSound(event);if(!automated&&a.type==='settle'&&old.landing&&state.openingAdventure===1&&G.pendingFinds(state).some(q=>q.key==='council'))openingMenu('council');return true}
function decide(work){try{return work()}catch(e){return {error:'Rule error: '+e.message}}}
// On a wide world the turn is played in a worker, so the map and panels stay
// live meanwhile. Orders wait for it. If the campaign is changed some other way
// first (a new game, a branch, other rules), that turn is dropped. When the
// worker cannot answer, the page plays the very same turn itself.
let thinking=null,warmed=false;const turns=turnRunner(()=>new Worker(new URL('./turn-worker.js?v=99-harvest',import.meta.url),{type:'module'}));
const autoChoices=()=>JSON.stringify([auto,autoUnits,autoCities]);
function playTurn(){
 const old=state,plan=standingAuto(),fresh=autoDone!==state,here=()=>decide(()=>endTurn(engine,old,map,plan,{fresh}));
 if(!old.world||turns.broken)return finishTurn(old,here());
 const job=thinking={old,book:archive,rules:source,chosen:autoChoices()};moving=false;
 const notice=setTimeout(()=>{if(thinking===job)render()},150);
 turns.run({source,baseSource:originalSource,state:old,auto:plan,fresh}).then(out=>{
  clearTimeout(notice);if(thinking!==job)return;thinking=null;
  if(state!==old||archive!==job.book||source!==job.rules){render();return}
  if(!finishTurn(old,out?{...out,closing:out.closing||old}:here())){render();return}
  if(autoChoices()!==job.chosen)autoDone=null
 });
 return true
}
function dropStaleTurn(){if(thinking&&(state!==thinking.old||archive!==thinking.book||source!==thinking.rules)){thinking=null;turns.cancel()}}
// Shows a finished turn. Automatic units move in view, while the selection,
// the open panel and camera are preserved; only a selected Atlas about to
// leave the visible area can get a small camera nudge.
function finishTurn(old,out){
 if(out.error){toast(out.error);playSound('error');return false}
 closeYieldLens();lastUndo=null;moving=false;snapshotPreview=null;const seal=s=>engine.intern({...s,ruleKey:engine.hash(source)});
 if(out.closing!==old)archive=G.commit(archive,seal(out.closing));
 archive=G.commit(archive,seal(out.state),!out.ended);state=current();timeline=archive.branches[archive.active].history.length-1;autoDone=state;
 const u=getUnit();if(!u)unitId=null;else if(old.units.find(q=>q.id===u.id)?.tile===selected)selected=u.tile;
 rememberUnlocks(old,state);
 const summary=turnSummary(old,state,out);if(summary.text)toast(summary.text,summary.focusUnit);else clearToast();
 save();render();
 if(out.battles.length)mapView.animateBattles(out.battles);if(out.rivalMotions.length)mapView.animateRivals(out.rivalMotions,old);if(out.motions.length&&tab==='orders')mapView.animateFriendlies(out.motions,old,false);
 if(tab==='orders')mapView.animateEvents(mapEventEffects(old,state,'turn'),{afterTravel:true});
 playSound(turnCue(old,state,out,audioSettings().turnChime));return true
}
let resourceSelection=null,battleFocus=null,battleFocusCache=null,frontierInspection=null;
function clearBattleFocus(){battleFocus=null;battleFocusCache=null;frontierInspection=null}
function selectTile(k){resourceSelection=null;if(snapshotPreview){snapshotPreview=null;render();toast('Returned to current turn.');return}if(!state||mapView.isAnimating())return;frontierInspection=null;const active=getUnit(),focus=focusedBattle();
 if(focus?.offer?.tile===k){moveFocusedSetup(focus.offer);return}
 if(active&&(moving||focus||visibleBattleSite(active,k))&&enterBattleFocus(active,k))return;
 if(focus){const resume=!!battleFocus?.resumeMoving;clearBattleFocus();if(k===active?.tile){moving=resume&&manualMoveReady(active);render();return}}
 const hostile=G.frontierVisible(state).find(q=>q.tile===k);if(hostile){inspectForeign({kind:'foreign-hostile',id:hostile.id,tile:k});return}
 if(moving&&active&&k===active.tile)return;if(canDirectMove(moving,active,k,reachable())){act({type:'move',unit:unitId,tile:k,knownOnly:true});return}playSound('select');const c=state.cities.find(z=>z.tile===k);if(k!==selected)playContextAmbience(terrainAmbience(map[k],state.explored.includes(k),!!c));selected=k;cityId=c?.id??null;let units=state.units.filter(z=>z.tile===k);unitId=c?null:units.find(u=>u.mp>0)?.id??units[0]?.id??null;moving=manualMoveReady(getUnit())&&!waits().has(unitId);chooseTab('orders')}
function manualMoveReady(u){return !!u?.mp&&!G.resting(u)&&!isAutoUnit(u)&&!G.quietJourney(state,u)&&u.journey?.why!=='enter'}
// The opening is an inspection affordance, not a movement or expedition
// order. Reuse the existing map card, including its real tile yields.
function selectGate(tile){if(snapshotPreview){snapshotPreview=null;render();return}if(!state||mapView.isAnimating()||!map[tile]?.site||!state.explored.includes(tile))return;clearBattleFocus();playSound('select');resourceSelection=tile;selected=tile;cityId=null;unitId=null;moving=false;chooseTab('orders')}
function chooseUnit(id){clearBattleFocus();resourceSelection=null;if(snapshotPreview){snapshotPreview=null;render();return}let u=state.units.find(u=>u.id===id);if(!u)return;if(waits().delete(id))saveWaits();playSound('select');if(u.tile!==selected)playContextAmbience(terrainAmbience(map[u.tile],state.explored.includes(u.tile),state.cities.some(c=>c.tile===u.tile)));unitId=u.id;selected=u.tile;cityId=state.cities.find(c=>c.tile===u.tile)?.id??null;moving=manualMoveReady(u);mapView.center(u.tile);chooseTab('orders')}
function chooseCity(id){clearBattleFocus();resourceSelection=null;if(snapshotPreview){snapshotPreview=null;render();return}let c=state.cities.find(c=>c.id===id);if(!c)return;playSound('select');if(c.tile!==selected||cityId!==id)playContextAmbience(terrainAmbience(map[c.tile],state.explored.includes(c.tile),true));cityId=c.id;selected=c.tile;unitId=null;moving=false;mapView.center(c.tile);chooseTab('orders')}
function selectResource(tile){
 if(snapshotPreview||!state||mapView.isAnimating()||!state.explored.includes(tile)||!RESOURCES[map[tile].resource])return;
 inspectYieldTile(tile)
}
function inspectYieldTile(tile){
 if(snapshotPreview||!state||mapView.isAnimating()||!state.explored.includes(tile))return;
 // Inspect the land itself, even on occupied tiles. Reuse the ordinary
 // inspector rather than adding another banner or permanent map label.
 if(canDirectMove(moving,getUnit(),tile,reachable())){selectTile(tile);return}
 clearBattleFocus();if(tile!==selected)playContextAmbience(terrainAmbience(map[tile],true,state.cities.some(c=>c.tile===tile)));resourceSelection=tile;selected=tile;unitId=null;cityId=null;moving=false;chooseTab('orders')
}
function mapResourceIcon(kind){const r=RESOURCES[kind];return r?'<span class="map-resource-icon" style="--resource-color:'+r.color+'"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+r.symbol+'</svg></span>':''}
function mapKey(){
 dialog('<h2>Map key &amp; view</h2><div class="map-style-choice"><button data-do="map-style" data-mode="landscape" aria-pressed="'+(mapMode==='landscape')+'">Landscape<small>Illustrated terrain</small></button><button data-do="map-style" data-mode="yields" aria-pressed="'+(mapMode==='yields')+'">Yields<small>Temporary survey</small></button><button data-do="map-style" data-mode="tactical" aria-pressed="'+(mapMode==='tactical')+'">Tactical<small>Clear symbols &amp; costs</small></button></div><p>Tap a resource, figure or settlement to see its name and details. Numbered blue circles are the movement cost to reach a tile. Unnumbered highlighted destinations cost one movement.</p><p class="map-yield-key"><span style="color:#c5ed91">'+resourceIcon('food')+'</span> Food · <span style="color:#ebb18a">'+resourceIcon('production')+'</span> Production · <span style="color:#f6d67b">'+resourceIcon('gold')+'</span> Gold. Each number is the exact yield. Tap a revealed tile for exact values, or zoom in to compare land. The yield survey closes when you leave the map or end the turn.</p><h3>Resources</h3><div class="map-key-grid">'+Object.entries(RESOURCES).map(([k,r])=>'<div class="key-row">'+mapResourceIcon(k)+'<span><b>'+r.name+'</b><small>'+r.benefit+'</small></span></div>').join('')+'</div><h3>Units</h3><div class="map-key-grid">'+Object.entries(UNIT_MARKERS).filter(([k])=>state.fieldCare===1||k!=='field-physician').map(([, [symbol,name,desc]])=>'<div class="key-row"><span class="unit-key-token">'+symbol+'</span><span><b>'+safe(name)+'</b><small>'+safe(desc)+'</small></span></div>').join('')+'</div><h3>Land improvements</h3><p>F: Farm · M: Mine · T: Trading post · L: Timber camp'+(state.fieldworks===1?' · ▣ Frontier fort: +'+G.fortCoverValue(engine)+' military cover':'')+'</p><h3>Other markings</h3><div class="key-row"><span class="unit-key-token gold">▲</span><span><b>Veteran rank</b><small>Gold chevrons above troop health; each rank improves attack and defence.</small></span></div><div class="key-row"><span class="unit-key-token gold">✧</span><span><b>Ancient ruin</b><small>Visit with Atlas to awaken its gate</small></span></div><div class="key-row"><span class="unit-key-token teal">✦</span><span><b>Awakened gateway</b><small>Relic power and other-world expeditions</small></span></div><div class="key-row"><span class="unit-key-token">2</span><span><b>City population</b><small>Number on the city’s banner</small></span></div><div class="key-row"><span class="unit-key-token gold">◇</span><span><b>Independent city</b><small>Pale banner and temple emblem. Tap to negotiate a friendship compact.</small></span></div><div class="key-row"><span class="unit-key-token gold">!</span><span><b>Requires attention</b><small>Production, research or threats</small></span></div><div class="key-row"><span class="border-key"></span><span><b>Territory</b><small>Green is yours; other colors identify rivals. Gold marks selection; dark hexes are unexplored.</small></span></div><h3>Empire totals</h3><div class="map-key-grid"><div class="key-row">'+resourceIcon('gold')+'<span><b>Gold</b><small>Trade and purchases</small></span></div><div class="key-row">'+resourceIcon('science')+'<span><b>Science</b><small>Research</small></span></div><div class="key-row">'+resourceIcon('production')+'<span><b>Production</b><small>Build projects</small></span></div><div class="key-row">'+resourceIcon('food')+'<span><b>Food</b><small>City growth</small></span></div></div><p>Prestige (star) measures the accomplishments of your civilization. Small + numbers are income per turn.</p>')
}
function inspectForeign(t){
 if(!state||snapshotPreview||mapView.isAnimating())return;
 if(t.kind==='foreign-city-state'){cityStateMenu(t.id);return}
 if(t.kind==='foreign-hostile'){
  const q=G.frontierVisible(state).find(v=>v.id===t.id);if(!q)return;
  const u=getUnit(),hint={id:q.id,rival:-1,kind:'hostile'};
  if(u&&enterBattleFocus(u,q.tile,hint))return;
  clearBattleFocus();frontierInspection={id:q.id,tile:q.tile,turn:state.turn,seed:state.seed,branch:archive.active};resourceSelection=null;unitId=null;cityId=null;moving=false;selected=q.tile;playSound('select');if(dlg.open)dlg.close();chooseTab('orders');return
 }
 const r=state.rivals[t.faction-1],u=t.kind==='foreign-unit'?r?.units?.find(q=>q.id===t.id):null,c=t.kind==='foreign-city'?r?.cities?.find(q=>q.id===t.id):null;if(!r||!state.explored.includes(t.tile)||(!u&&!c))return;
 const active=getUnit(),hint={id:t.id,rival:t.faction-1,kind:t.kind==='foreign-city'?'city':'unit'};
 // A deliberate enemy tap is inspection, not movement. Ready selected
 // units can preview the exact enemy even when Auto or Inspect is active.
 if(active&&enterBattleFocus(active,t.tile,hint))return;
 if(battleFocus||frontierInspection){clearBattleFocus();render()}
 const name=u?G.unitTitle(u):c.name||r.name;
 dialog('<div class="key-foreign">'+(u?unitThumb(u):thumb('monument'))+'<div><h2>'+safe(name)+'</h2><p>'+safe(r.name)+' · '+(r.war?'At war':r.treaty?'Trade partner':'Peace')+'</p></div></div>'+(u?'<p>'+safe(UNIT_MARKERS[u.type]?.[2]||'Military unit')+(G.isMilitary(u)?' · '+G.health(u)+' HP · '+veteranInfo(u):'')+'</p>':'<p>'+c.pop+' population · City of '+safe(r.name)+'</p>')+'<button class="choice" data-do="view-rivals"><span>Rival civilizations</span><span>›</span></button>')
}
const timeText=q=>q?.stalled?'Stalled':q?.turns===1?'Next turn':q?.turns?'~'+q.turns+' turns':q?.beyond?q.beyond+'+ turns':'—';
const techPaths={'field-engineering':'<path d="M3 21V7h4v4h4V7h4v4h4V7h2v14H3zM10 21v-5h4v5"/>','paved-roads':'<path d="M3 22 8 2M21 22 16 2M6 14h12M5 18h14M8 9h8M11 2v20"/>',bronze:'<path d="M12 3v18M8 7l4-5 4 5M7 21h10"/>',iron:'<path d="M3 6h18v3l-6 4v4l4 3H5l4-3v-4L3 9z"/>',machinery:'<circle cx="12" cy="12" r="5"/><path d="M12 2v5m0 10v5M2 12h5m10 0h5M5 5l4 4m6 6 4 4m0-14-4 4m-6 6-4 4"/>',chivalry:'<path d="M12 3 4 6v7c0 5 8 8 8 8s8-3 8-8V6zM12 7v9M8 12h8"/>',siegecraft:'<path d="M2 21h20M6 21l6-13 6 13M12 8 3 3m9 5 9-4M3 3v9"/><circle cx="3" cy="13" r="2"/>',gunpowder:'<path d="M12 3v4M4 5l3 3m10 0 3-3M5 17l4-6h6l4 6-3 4H8z"/>',ballistics:'<path d="M3 18Q10 2 20 9m-5-4 5 4-5 2M3 21h18"/>',rifling:'<path d="M4 17 18 3l3 3-14 14H4zM8 13l3 3m3-9 3 3"/>',pottery:'<path d="M8 3h8M8 3v3c-8 6-6 15 4 15s12-9 4-15V3M5 13h14"/>',mathematics:'<path d="M3 20 12 4l9 16zM8 16h8M12 4v16"/>',medicine:'<path d="M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z"/>',banking:'<path d="M3 8 12 3l9 5zM5 10v8m5-8v8m4-8v8m5-8v8M3 21h18"/>',steel:'<path d="M3 5h18v4h-7v6h7v4H3v-4h7V9H3z"/>',radio:'<circle cx="12" cy="9" r="2"/><path d="M12 11v10M7 21h10M7 5a6 6 0 0 0 0 8m10-8a6 6 0 0 1 0 8M4 2a10 10 0 0 0 0 14m16-14a10 10 0 0 1 0 14"/>',metallurgy:'<path d="M3 21h18M7 18h10l3-4H4zM8 8l5-5 4 4-5 5zM12 10l8 8"/>',printing:'<path d="M5 4h14v16H5zM3 6h18M3 17h18M8 10h8M8 13h6M12 2v3"/>',sanitation:'<path d="M12 2c-2 4-7 8-7 13a7 7 0 0 0 14 0c0-5-5-9-7-13zM8 15a4 4 0 0 0 4 4"/>',irrigation:'<path d="M4 15c4-6 12-6 16 0M12 2v20M7 6c4 0 5 4 5 6M17 6c-4 0-5 4-5 6"/>',masonry:'<path d="M3 5h18v14H3zM3 12h18M12 5v7M8 12v7M16 12v7"/>',sailing:'<path d="M12 3v15M12 4 4 15h8M13 6l7 9h-7M2 18h20l-3 3H5z"/>',currency:'<circle cx="12" cy="12" r="9"/><path d="M15 8h-5c-3 0-3 4 0 4h4c3 0 3 4 0 4H9M12 5v14"/>',writing:'<path d="M5 3h15v17H5zM8 7h8M8 11h8M8 15h6M3 4v17"/>',architecture:'<path d="M3 21h18M5 18V8h14v10M3 8l9-5 9 5zM9 8v10M15 8v10"/>',navigation:'<circle cx="12" cy="12" r="9"/><path d="m9 9 8-4-4 8-8 4zM3 12h2m14 0h2M12 3v2m0 14v2"/>',astronomy:'<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="10" ry="5" transform="rotate(-30 12 12)"/><path d="M18 3v4m-2-2h4"/>',steam:'<path d="M5 20h14M7 16h10v4H7zM8 12h8l2 4H6zM10 12c-4-4 4-5 0-9m5 9c-4-4 4-5 0-9"/>',electricity:'<path d="m13 2-8 12h7l-1 8 8-12h-7z"/>'};
const techIcon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+(techPaths[id]||ERA_GLYPHS[id]||techPaths.writing)+'</svg>';
const deltaLine=values=>values.map((v,i)=>v?'<span class="'+(v>0?'gain':'loss')+'">'+resourceIcon(['food','production','gold','science'][i])+' '+(v>0?'+':'')+v+'</span>':'').join('')||'<span>No yield change</span>';
function cityWorkers(id){
 const c=state.cities.find(q=>q.id===id);if(!c)return;
 const own=economyView().owner,pins=G.pinnedTiles(state,map,c,own),e=cityEconomy(c),slots=G.workerSlots(c);
 const tiles=G.workableTiles(state,map,c,own).sort((a,b)=>Number(pins.includes(b))-Number(pins.includes(a))||Number(e.worked.includes(b))-Number(e.worked.includes(a))||a-b);
 dialog('<h2>'+safe(c.name)+' · Work land</h2><p>Pin up to '+slots+' citizen '+(slots===1?'slot':'slots')+'. Other citizens follow the city priority. The city center is always worked.</p><div class="worker-total">'+econLine(e)+'<b>'+pins.length+'/'+slots+' pinned</b></div>'+tiles.map(k=>{const tile=map[k],pin=pins.includes(k),worked=e.worked.includes(k),preview=G.workTilePreview(engine,state,map,c,k),y=G.yields(engine,state,map,k),[x,ypos]=geo().xy(k);
 return '<button class="choice worker-tile '+(pin?'selected':'')+'" data-do="pin-work-tile" data-id="'+id+'" data-tile="'+k+'" aria-pressed="'+pin+'" '+(!preview?'disabled':'')+'><span>'+ (tile.resource?mapResourceIcon(tile.resource):'<span class="worker-terrain" style="--terrain:'+G.TERRAIN[tile.terrain][1]+'"></span>')+'<span><strong>'+safe(G.TERRAIN[tile.terrain][0])+(tile.resource?' · '+safe(RESOURCES[tile.resource].name):'')+'</strong><small>Hex '+(x+1)+', '+(ypos+1)+(state.improvements[k]?' · '+safe(G.IMPROVEMENT_NAMES[state.improvements[k]]):'')+' · '+(pin?'Pinned':worked?'Worked':'Unworked')+'</small><small class="worker-yields">'+resourceIcon('food')+' '+y[0]+' '+resourceIcon('production')+' '+y[1]+' '+resourceIcon('gold')+' '+y[2]+'</small></span></span><span class="worker-change"><b>'+(pin?'Release':'Pin')+'</b><small>'+(preview?deltaLine(preview.delta):'All slots pinned')+'</small></span></button>'}).join('')+(pins.length?'<button class="choice" data-do="clear-work-pins" data-id="'+id+'">Return all citizens to automatic priority</button>':'')+'<p class="small-note">Changes show actual per-turn yield effects at today’s population and improvements.</p>')
}
let demolitionReview=null;
function buildingSiteLabel(site){if(!site)return 'Completed building';if(site.protected)return 'Protected existing site';if(site.kind==='pass')return 'Mountain passage';if(site.kind==='wonder')return 'Whole district';return site.tile===site.center?'City core · spot '+(site.slot+1)+' of 4':'District · spot '+(site.slot+1)+' of 3'}
function inspectBuilding(target){
 if(!state||state.urbanSites!==1||snapshotPreview||mapView.isAnimating())return;
 clearBattleFocus();const faction=target.faction||0,group=faction?state.rivals[faction-1]:state,c=group?.cities.find(q=>q.id===target.id),key=target.key,p=G.PROJECTS[key],site=c?.buildingSites?.find(r=>r.key===key);if(!c||!p||!site||!c.buildings.includes(key)||!state.explored.includes(site.tile))return;
 const siteLabel=buildingSiteLabel({...site,center:c.tile}),offer=faction?null:G.demolitionOffer(engine,state,map,c.id,key);demolitionReview=offer?.ready?{city:c.id,key,quote:G.demolitionQuote(offer)}:null;
 const impacts=offer?.ready?Object.entries(offer.delta).filter(([,n])=>n).map(([k,n])=>'<span class="'+(n<0?'loss':'gain')+'"><b>'+(n>0?'+':'')+n+'</b> '+safe(k==='prod'?'production':k)+'</span>').join(''):'';
 dialog('<div class="urban-inspection-head">'+projectThumb(key)+'<div><small>'+safe(c.name)+' · '+safe(siteLabel)+'</small><h2>'+safe(G.projectTitle(state,key))+'</h2></div></div><p>'+safe(unityText(p.desc))+'</p>'+(offer?.ready?'<section class="urban-demolition"><h3>If demolished</h3>'+(impacts?'<div class="urban-losses" aria-label="Empire yields per turn">'+impacts+'</div><small>Per turn across your cities</small>':'<p class="small-note">No current yield change.</p>')+'<p class="small-note">Free sites '+offer.capacity.freeBefore+' → '+offer.capacity.freeAfter+(offer.routeDelta?' · Routes '+(offer.routeDelta>0?'+':'')+offer.routeDelta:'')+(offer.lostLand?' · Lose '+offer.lostLand+' owned hexes':'')+(offer.gainedLand?' · Gain '+offer.gainedLand+' owned hexes':'')+'. No refund.</p><button type="button" class="choice urban-demolish" data-do="demolish-building" data-id="'+c.id+'" data-key="'+safe(key)+'"><span>Demolish '+safe(G.projectTitle(state,key))+'<small>Undo this turn if needed</small></span><span>›</span></button></section>':offer?'<p class="small-note">'+safe(offer.reason)+'</p>':'<p class="small-note">Foreign building</p>'));
}
function completedCitySites(c){const v=G.urbanCityPlan(state,map,c);if(!v?.built.length)return '';return '<details class="build-extra urban-completed"><summary>Completed buildings · '+v.built.length+'</summary>'+v.built.map(site=>'<button class="choice" data-do="inspect-building" data-id="'+c.id+'" data-key="'+safe(site.key)+'"><span><strong>'+safe(G.projectTitle(state,site.key))+'</strong><small>'+safe(buildingSiteLabel({...site,center:c.tile}))+'</small></span><span>›</span></button>').join('')+'</details>'}
function projectDialog(id,category=null,mode=null,manage=false){
 const c=state.cities.find(c=>c.id===id);if(!c)return;
 const view=economyView(),rate=view.get(c).prod,queued=G.queuedProjects(c),standing=G.programOf(c.project),urban=G.urbanCityPlan(state,map,c),blocked=G.urbanBlockedProject(state,c,c.project,map),planning=category!=='program'&&!standing&&(mode==='queue'||mode===null)&&!!c.project&&G.availableProject(state,c,c.project,map),forecast=G.queueForecast(engine,c,rate,120,state),groups=productionGroups(state,c);
 mode=planning?'queue':'now';
 const focus=citySettings(activeAuto(),c).focus,advice=planning?null:cityProductionAdvice(engine,state,map,c,{focus,view});
 const active=productionCategorySelection(state,c,map,category,advice),options=productionOptions(engine,state,map,c,active,planning,view),{available,earlier,situational,locked}=productionDefaults(state,options,active,advice?.key),project=c.project&&G.PROJECTS[c.project],estimate=project&&!standing&&!blocked?G.projectEstimate(engine,c.production,rate,G.projectCost(engine,state,c.project)):null;
 const data=' data-id="'+id+'" data-category="'+active+'" data-mode="'+mode+'"';
 function choice({k,p,benefit,enabled,eta,cost,reason,current,replaces,errand,programText}){
  if(p.type==='program')return '<button class="choice production-choice build-option" data-do="project" data-city="'+id+'" data-category="program" data-project="'+k+'" '+(!enabled?'disabled':'')+'><span class="project-copy"><span class="program-resource">'+resourceIcon(p.resource)+'</span><span><strong>'+safe(p.name)+'</strong>'+(current?'<span class="build-current">Running</span>':'')+'<small class="project-benefit">'+safe(programText)+' · Ongoing</small>'+(reason&&!current?'<small class="build-reason">'+safe(reason)+'</small>':'')+'</span></span><span class="production-cost" aria-hidden="true">›</span></button>';
  const variant=G.leader(state)?.unit.base===k?G.leader(state).unit:null,contest=G.observedWonderContenders(state,k);
  const effect=benefit?'<small class="project-benefit">'+safe(projectYieldLabel(benefit))+'</small>':'',recommended=enabled&&advice?.key===k;
  return '<button class="choice production-choice build-option'+(recommended?' build-recommended':'')+'" data-do="'+(planning?'queue-project':'project')+'" data-city="'+id+'" data-category="'+active+'" data-project="'+k+'" '+(!enabled?'disabled':'')+'><span class="project-copy">'+projectThumb(k)+'<span><strong>'+safe(G.projectTitle(state,k))+'</strong>'+(current?'<span class="build-current">Current</span>':'')+(recommended?'<small class="build-advice">Recommended · '+safe(advice.reason)+'</small>':'')+(p.group==='specialty'?'<small class="build-replacement">Permanent specialization · one per city</small>':'')+effect+(errand?'<small class="project-errand">'+safe(errand)+'</small>':'')+'<small>'+safe(unityText(p.group==='specialty'?p.desc.replace(/^One calling per city, from population 4\. /,''):p.desc))+(contest.length?' · Rival construction: '+safe(contest.map(q=>q.name+' '+Math.min(100,Math.round(q.production/cost*100))+'%').join(', ')):'')+(variant?' · '+safe(variant.desc):'')+'</small>'+(replaces?'<small class="build-replacement">'+safe(replaces)+'</small>':'')+(reason?'<small class="build-reason">'+safe(reason)+'</small>':'')+'</span></span><span class="production-cost" aria-label="'+cost+' production'+(eta?', '+(eta.turns?'~'+eta.turns+' turns':'No date'):'')+'">'+resourceIcon('production')+' '+cost+(eta?'<small>'+(planning?(eta.turns?'~'+eta.turns+' turns':'No date'):timeText(eta))+'</small>':'')+'</span></button>';
 }
 const repeat=G.repeatingProject(c),repeatControl=repeat?'<button class="choice repeat-toggle" data-do="repeat-project"'+data+'><span>Repeat '+safe(G.projectTitle(state,repeat))+'</span><span>↻ On</span></button>':project?.type==='unit'?'<button class="choice repeat-toggle" data-do="repeat-project" data-key="'+c.project+'"'+data+'><span>Repeat '+safe(G.projectTitle(state,c.project))+'</span><span>↻ Off</span></button>':'';
 const queueHTML=queued.length?'<div class="planned-orders">'+queued.map((k,i)=>'<div class="planned-row"><span class="plan-number">'+(i+1)+'</span><span><strong>'+safe(G.projectTitle(state,k))+'</strong><small>'+(standing?'Paused by program':forecast[i+1]?.turns?'~'+forecast[i+1].turns+' turns from now':'No date')+'</small></span><button data-do="queue-up"'+data+' data-index="'+i+'" aria-label="Move '+safe(G.projectTitle(state,k))+' earlier" '+(!i?'disabled':'')+'>↑</button><button data-do="queue-remove"'+data+' data-index="'+i+'" aria-label="Remove '+safe(G.projectTitle(state,k))+' from queue">×</button></div>').join('')+'</div>':'';
 const milestone=expansionMilestoneOffer(state,c,advice,{planning,option:available.find(q=>q.k==='settler')});
 dialog('<div class="build-header"><div><small>City production</small><h2>'+safe(c.name)+'</h2>'+(urban?'<small class="urban-capacity">'+urban.occupied+'/'+urban.capacity+' sites · '+urban.free+' free'+(urban.overCapacity?' · '+urban.overCapacity+' protected':'')+'</small>':'')+'</div><div class="build-bank">'+resourceIcon('production')+' <b>'+c.production+'</b><small>+'+rate+' / turn</small></div></div>'+(standing?'<div class="build-active"><div><small>Standing program</small><strong>'+safe(G.projectTitle(state,c.project))+'</strong></div><b>'+safe(programRateText(view.get(c).program))+'</b></div><button class="choice" data-do="stop-program" data-id="'+id+'"><span>Stop program'+(queued.length||repeat?'<small>Resume queued or repeating work</small>':'')+'</span><span>›</span></button>':project?'<div class="build-active"><div><small>Building now</small><strong>'+safe(G.projectTitle(state,c.project))+'</strong></div><b>'+(blocked?'Needs space':timeText(estimate))+'</b>'+progress(c.production,G.projectCost(engine,state,c.project),'gold')+'</div>':'')+(project&&!standing&&active!=='program'?'<div class="subtabs queue-mode" aria-label="Construction order"><button data-do="queue-mode"'+' data-id="'+id+'" data-category="'+active+'" data-mode="queue"'+' aria-pressed="'+planning+'">Queue next · '+queued.length+'/'+G.QUEUE_LIMIT+'</button><button data-do="queue-mode"'+' data-id="'+id+'" data-category="'+active+'" data-mode="now"'+' aria-pressed="'+(!planning)+'">Change now</button></div>':'')+'<div class="subtabs production-categories" aria-label="Production categories">'+groups.map(([label,type])=>'<button data-do="project-tab" data-id="'+id+'" data-mode="'+type+'" data-queue="'+mode+'" aria-pressed="'+(active===type)+'">'+label+'</button>').join('')+'</div>'+(active==='program'?'<p class="small-note">Spends all new production; half becomes the chosen resource. Stored production and queued work stay safe.</p>':'')+available.map(q=>choice(q)+(q.k==='settler'?expansionMilestoneHtml(milestone):'')).join('')+(earlier.length?'<details class="build-extra"><summary>Earlier units · '+earlier.length+'</summary>'+earlier.map(choice).join('')+'</details>':'')+(situational.length?'<details class="build-extra"><summary>Situational works · '+situational.length+'</summary><p class="small-note">These works add nothing today but may pay after the city develops.</p>'+situational.map(choice).join('')+'</details>':'')+(!available.length&&!earlier.length&&!situational.length?'<p class="small-note">No available '+'projects'+' here'+(planning?' to queue':'')+'.</p>':'')+((urban&&active==='building'?locked.filter(q=>!c.buildings.includes(q.k)):locked).length?'<details class="build-extra"><summary>Unavailable or completed · '+(urban&&active==='building'?locked.filter(q=>!c.buildings.includes(q.k)):locked).length+'</summary>'+(urban&&active==='building'?locked.filter(q=>!c.buildings.includes(q.k)):locked).map(choice).join('')+'</details>':'')+(urban&&active==='building'?completedCitySites(c):'')+(repeatControl||queueHTML?'<details class="build-extra" '+(manage?'open':'')+'><summary>Manage production orders'+(queued.length?' · '+queued.length+' queued':'')+(repeat?(standing?' · repeat paused':' · repeat on'):'')+'</summary>'+repeatControl+queueHTML+'</details>':'')+(active==='unit'?'<button class="quiet-action" data-do="unit-codex" data-city="'+id+'">Unit encyclopedia ›</button>':'')+'<p class="small-note">'+(planning?'Queued orders begin automatically. Estimates use current output.':'Changing projects keeps stored production.')+'</p>');
}

const actionIcon={
attack:'<path d="m4 4 13 13m-4 0 4-4m-2 6 4-4M4 4l1 5 4-4ZM20 4 7 17m4 0-4-4"/>',
 fortify:'<path d="M12 3 21 7v6c0 4-5 7-9 9-4-2-9-5-9-9V7Z M12 7v11"/>',
 move:'<path d="M4 6h6l-3 3M10 6 7 3M14 18h6l-3 3M20 18l-3-3M7 9l10 6"/>',
auto:'<path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.2 2.2m8.4 8.4 2.2 2.2m0-12.8-2.2 2.2m-8.4 8.4-2.2 2.2"/><circle cx="12" cy="12" r="4"/>',
 gate:'<path d="M5 21V11a7 7 0 0 1 14 0v10M9 21V11a3 3 0 0 1 6 0v10M3 21h18"/>',
 kit:'<path d="M5 8h14l2 12H3L5 8Zm3 0V5q0-2 4-2t4 2v3M4 13h16m-10-1h4v4h-4z"/>',
 settle:'<path d="M4 21V9l4-4 4 4v12M12 21V4h5v17M17 21v-8h4v8M2 21h20"/>',
improve:'<path d="m5 21 10-10M13 5c3-3 5-3 8-2l-3 4 3 3-4 4-3-3-5 5-3-3 5-5-2-2Z"/>',
production:'<path d="M2 21h20M4 21V10h4v11M8 13l6-4v12M14 13l6-4v12M4 10V4h4v6"/>',
next:'<path d="M5 5v14l10-7ZM19 5v14"/>',
wait:'<path d="M8 5v14M16 5v14"/>',
units:'<path d="M3 21v-4q0-4 5-4t5 4v4M14 21v-4q0-3 4-3t4 3v4"/><circle cx="8" cy="8" r="4"/><circle cx="18" cy="9" r="3"/>',
more:'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
city:'<path d="M3 21V9l4-4 4 4v12M11 21V3h5v18M16 21V11h5v10M1 21h22"/>'
};
const glyph=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+actionIcon[k]+'</svg>';
const quick=(kind,label,action,extra='',cls='',disabled=false)=>'<button class="quick-action '+cls+'" data-do="'+action+'" '+extra+(disabled?' disabled':'')+'>'+glyph(kind)+'<span>'+label+'</span></button>';
function waits(){const key=state.seed+':'+archive.active+':'+state.turn;if(key!==waitKey){waitKey=key;waiting=new Set();try{let saved=JSON.parse(localStorage.getItem(WAIT_STORE));if(saved?.key===key&&Array.isArray(saved.ids))waiting=new Set(saved.ids)}catch{}}return waiting}
function saveWaits(){try{localStorage.setItem(WAIT_STORE,JSON.stringify({key:waitKey,ids:[...waiting]}))}catch{}}
function readyUnits(){const w=reviewWaits();return state.units.filter(u=>unitNeedsOrder(state,u,w))}
function reminderSettings(){dialog('<h2>Turn reminders</h2><p>Before ending the turn, remind me about:</p>'+[['units','Units with movement left'],['cities','Cities without production'],['research','No research selected'],['threats','Visible enemy troops near your cities'],['gold','Gold spending advice at doubling milestones']].map(([k,label])=>'<div class="audio-control"><label for="remind-'+k+'">'+label+'</label><input type="checkbox" id="remind-'+k+'" data-reminder="'+k+'" '+(reminders[k]?'checked':'')+'></div>').join('')+'<p>Reminders never prevent ending a turn. Wait and Fortify both last until you wake the unit. Gold advice is optional and never spends gold.</p>')}
function reviewTurn(always=false){if(!state||state.victory)return;const p=pendingOrders(state,reminders,reviewWaits(),map);if(!p.count&&!always){act({type:'turn'});return}let html='<h2>'+(p.count?'Before ending turn '+state.turn:'Ready to end turn')+'</h2><p>'+(p.count?'Review these orders, or advance without them.':'All enabled reminders are clear.')+'</p>';
 if(p.threats.length)html+='<h3 class="danger-text">Threatened cities</h3>'+p.threats.map(c=>'<button class="choice" data-do="show-threat" data-id="'+c.id+'"><span>'+safe(c.name)+'<small>'+c.enemies.length+' enemy units nearby</small></span><span>Review</span></button>').join('');
 if(p.units.length)html+='<h3>Units · '+p.units.length+'</h3><div class="list">'+p.units.map(u=>'<div class="review-row">'+unitThumb(u)+'<div class="copy"><strong>'+G.unitTitle(u)+'</strong><small>'+u.mp+' movement left</small></div><button data-do="review-unit" data-id="'+u.id+'">Select</button><button data-do="wait-unit" data-id="'+u.id+'">Wait</button></div>').join('')+'</div>';
 if(p.cities.length)html+='<h3>Idle cities</h3>'+p.cities.map(c=>'<button class="choice" data-do="project-dialog" data-id="'+c.id+'"><span>'+safe(c.name)+'<small>No valid production selected</small></span><span>Choose</span></button>').join('');
 if(p.research)html+='<h3>Research</h3><button class="choice" data-do="review-research"><span>Choose a new technology</span><span>Research</span></button>';
 html+='<div class="actions"><button data-do="automation">Automation</button><button data-do="end-anyway" class="primary">'+(p.count?'End turn anyway':'End turn')+'</button><button data-do="reminders">Settings</button></div>';dialog(html)}
document.addEventListener('input',e=>{const k=e.target.dataset.reminder;if(!Object.hasOwn(reminders,k))return;reminders[k]=e.target.checked;try{localStorage.setItem(REMIND_STORE,JSON.stringify(reminders))}catch{}render()});

function activeOrder(){return tab==='research'?{kind:'research'}:tab==='orders'&&getUnit()?{kind:'unit',id:unitId}:tab==='orders'&&getCity()&&selected===getCity().tile?{kind:'city',id:cityId}:null}
function queuedAction(p=pendingOrders(state,reminders,reviewWaits(),map)){
 const current=activeOrder(),next=nextOrder(p,current),u=getUnit();
 if(current?.kind!=='unit'||next.kind!=='unit'||current.id!==next.id||u?.type!=='warrior')return next;
 const guard=!isAutoAssigned(u)&&guardRecommendation(state,map,p,current,next);
 if(guard)return guard;
 // An already selected infantry shouldn't be selected again indefinitely.
 // Outside the safe recommendation, offer the existing attack preview or
 // order review, never choose its movement/defence for the player.
 return {...next,kind:G.combatTargets(state,u).length?'attack-preview':'review-orders'}
}
function automationOverrides(){let a={};const prefix=state.seed+':'+archive.active+':';for(const u of state.units){const v=autoUnits[prefix+u.id];if(typeof v==='boolean')a[u.id]=v}return standingUnitOverrides(state,a)}
function saveAuto(){try{localStorage.setItem(AUTO_STORE,JSON.stringify({settings:auto,units:autoUnits,cities:autoCities,builderDefaultV18:true}))}catch{}}
function cityKey(id){return state.seed+':'+archive.active+':'+id}
function cityConfig(id){const v=autoCities[cityKey(id)];return {mode:['manual','advisor','governor','inherit','buildings'].includes(v?.mode)?v.mode:'inherit',focus:Object.hasOwn(FOCUS_LABELS,v?.focus)?v.focus:auto.focus,spendCap:validGold(v?.spendCap)?v.spendCap:null}}
function buildingsModeQuiet(c){return !!(c&&auto.runOnNext&&cityConfig(c.id).mode==='buildings')}
function idleCityNotice(c){return !buildingsModeQuiet(c)&&!G.urbanBlockedProject(state,c,c.project||G.queuedProjects(c)[0],map)&&(!c.project||!G.availableProject(state,c,c.project,map))}
function activeAuto(){return {...auto,cityGovernors:Object.fromEntries(state.cities.map(c=>[c.id,cityConfig(c.id)]))}}
function isAutoAssigned(u){return automationAssigned(activeAuto(),u,automationOverrides(),state)}
function isAutoUnit(u){return auto.runOnNext&&automationEnabled(activeAuto(),u,automationOverrides(),state)}
// Auto is a standing order. Units, cities and research left to it never ask for
// attention, and they act as part of Next turn (turn-flow.js). An order given by
// hand to an automatic unit stands for the rest of that turn.
function setAside(){return [...waits()].flatMap(k=>typeof k==='number'?[k]:k.startsWith('manual:')?[Number(k.slice(7))]:[])}
function standingAuto(){return auto.runOnNext?{settings:activeAuto(),overrides:automationOverrides(),skip:setAside()}:null}
// A branch keeps the choices made in the one it grew from. A new campaign starts clean.
function branchAuto(from,to){
 for(const book of [autoUnits,autoCities]){
  const mine=n=>Object.keys(book).filter(k=>k.startsWith(state.seed+':'+n+':'));
  for(const k of mine(to))delete book[k];for(const k of mine(from))book[state.seed+':'+to+':'+k.split(':')[2]]=book[k]
 }
 saveAuto();autoDone=null
}
function freshAuto(){for(const book of [autoUnits,autoCities])for(const k of Object.keys(book))if(k.startsWith(state.seed+':'))delete book[k];saveAuto();autoDone=null;waitKey='';try{localStorage.removeItem(WAIT_STORE)}catch{}}
// What needs no order from the player this turn: units set aside, and all that is left to Auto.
function reviewWaits(){
 const quiet=new Set(waits());if(!auto.runOnNext||!state||state.landing)return quiet;
 const settings=activeAuto(),overrides=automationOverrides();
 for(const u of state.units)if(automationEnabled(settings,u,overrides,state))quiet.add(u.id);
 for(const c of state.cities)if(citySettings(settings,c).production)quiet.add('city:'+c.id);
 if(settings.research)quiet.add('research');return quiet
}
function automationMenu(section='economy'){
 const labels=[['scouts','Scouts · explore'],['builders','Builders · improve owned land'],['settlers','Settlers · found cities'],['allowTrade','Allow diplomatic agreements (12 gold)'],['research','Choose new research'],['production','Choose idle city production'],['train','Allow training new units'],['military','Military units · delegate'],['attack','Attack visible enemies during war'],['patrol','Garrison and fortify city defenses'],['heal','Retreat wounded units and recover'],['trainMilitary',state.peacefulRefit===1?'Train military units and refit nearby patrols in peace':'Train military units'],['runOnNext','Give automatic orders every turn']]
 const sections={economy:['research','production','train','allowTrade'],units:['scouts','builders','settlers','runOnNext'],military:['military','attack','patrol','heal','trainMilitary']};if(!sections[section])section='economy';
 dialog('<h2>Automation</h2><p>Anything on Auto acts by itself each turn when enabled. Individual choices are saved with this expedition; Wait/Fortify pause them, never erase them. Manual orders win.</p><div class="auto-selects"><div><label class="volume-label" for="auto-focus">Strategy</label><select id="auto-focus" data-auto-focus aria-label="Strategy focus">'+Object.entries(FOCUS_LABELS).map(([k,label])=>'<option value="'+k+'" '+(auto.focus===k?'selected':'')+'>'+label+'</option>').join('')+'</select></div><div><label class="volume-label" for="auto-horizon">Forecast</label><select id="auto-horizon" data-auto-horizon>'+HORIZONS.map(n=>'<option value="'+n+'" '+(auto.horizon===n?'selected':'')+'>'+(n?n+' turns ahead':'Fast · no forecast')+'</option>').join('')+'</select></div></div><div class="actions auto-presets"><button data-do="auto-preset" data-mode="manual">Manual</button><button data-do="auto-preset" data-mode="assist">Assist</button><button data-do="auto-preset" data-mode="governor">Governor</button></div><div class="actions auto-run"><button data-do="national-advisor">National advisor</button><button class="primary" data-do="run-automation">Run automation now</button></div>'+'<div class="subtabs" aria-label="Automation categories">'+Object.keys(sections).map(k=>'<button data-do="auto-tab" data-mode="'+k+'" aria-pressed="'+(k===section)+'">'+k[0].toUpperCase()+k.slice(1)+'</button>').join('')+'</div>'+(section==='economy'?'<div class="mandate-card"><label for="auto-reserve">Automatic spending reserve</label><select id="auto-reserve" data-auto-reserve>'+[0,20,50,100,200,500].map(n=>'<option value="'+n+'" '+(auto.treasuryReserve===n?'selected':'')+'>'+n+' gold</option>').join('')+'</select><small>'+spendingLedger(state).total+' gold spent automatically this turn. Manual purchases are separate.</small></div>':'')+labels.filter(([k])=>sections[section].includes(k)).map(([k,label])=>'<div class="audio-control"><label for="auto-'+k+'">'+label+'</label><input type="checkbox" id="auto-'+k+'" data-auto="'+k+'" '+(auto[k]?'checked':'')+'></div>').join('')+'<p class="small-note">Trade costs gold only if enabled. Hold a unit to override. Waiting units stay put until you wake them.</p>')
}
const CITY_MODES={inherit:'Follow empire',manual:'Manual',advisor:'Advisor',governor:'Governor',buildings:'Buildings only'};
function cityGovernorMenu(id){
 const c=state.cities.find(c=>c.id===id);if(!c)return;
 const cfg=cityConfig(id),buildings=cfg.mode==='buildings',advice=cityAdvisor(engine,state,map,c,activeAuto(),waits(),automationOverrides());
 const current=advice.committed&&G.PROJECTS[advice.committed],recommended=advice.development?.choice;
 const lines=advice.steps.map(a=>{const u=state.units.find(u=>u.id===a.unit),name=u?G.unitTitle(u):'City';if(a.type==='work-policy')return 'Specialize: '+G.WORK_POLICIES[a.key].district;if(a.type==='project')return 'Produce '+G.projectTitle(state,a.project);if(a.type==='settle')return name+': found a city';if(a.type==='improve')return name+': improve its tile';if(a.type==='attack')return name+': attack '+state.rivals[a.rival]?.name+' (forecast battle)';if(a.type==='fortify')return name+': fortify and recover';if(a.type==='upgrade-unit')return name+': upgrade equipment'+(a.autoBudget?' ('+a.autoBudget.cost+' gold)':'');if(a.type==='specialize')return name+': choose '+G.SPECIALTIES[a.key].name;if(a.type==='court-exchange')return 'Exchange with '+state.rivals[a.rival].name+' · free';if(a.type==='city-state-favour')return 'Claim an earned city-state favour · free';if(a.type==='city-state-pact')return 'Sign an independent city compact'+(a.autoBudget?' ('+a.autoBudget.cost+' gold)':' · free');if(a.type==='trade')return name+': sign '+G.TREATY_TYPES[a.kind].name+' with '+state.rivals[a.rival].name+' (12 gold)';if(a.type==='move'){let [x,y]=geo().xy(a.tile);return name+': move to '+G.TERRAIN[map[a.tile].terrain][0]+' ('+(x+1)+', '+(y+1)+')'}return a.type});
 let html='<div class="row">'+cardArt(({industry:'engineer',science:'scholar',military:'marshal'})[cfg.focus]||'steward')+'<div class="copy"><h2>'+safe(c.name)+' · Governor</h2></div></div><p>Choose who controls this city and its assigned units. Advisors never execute orders.</p><div class="actions auto-presets">'+Object.entries(CITY_MODES).filter(([k])=>k!=='buildings').map(([k,v])=>'<button data-do="city-mode" data-id="'+id+'" data-mode="'+k+'" '+(cfg.mode===k?'class="primary"':'')+'>'+v+'</button>').join('')+'</div><button class="choice '+(buildings?'primary':'')+'" data-do="city-mode" data-id="'+id+'" data-mode="buildings" aria-pressed="'+buildings+'"><span>Buildings only<small>Ordinary buildings · no automatic gold spend</small></span><span>'+(buildings?'On':'›')+'</span></button>'+(buildings?'<p class="small-note">'+(auto.runOnNext?'Runs each turn.':'Auto is paused.')+' Keeps manual production and queues. Assigned units remain manual unless individually on Auto.</p>':'')+'<label class="volume-label" for="city-focus">City focus</label><select id="city-focus" data-city-focus="'+id+'">'+Object.entries(FOCUS_LABELS).map(([k,v])=>'<option value="'+k+'" '+(cfg.focus===k?'selected':'')+'>'+v+'</option>').join('')+'</select>'+(buildings?'':'<div class="mandate-card"><div class="title-row"><label for="city-spend-cap">Governor spending cap / turn</label><span class="badge">'+(spendingLedger(state).byCity[id]||0)+' spent</span></div><select id="city-spend-cap" data-city-cap="'+id+'"><option value="none" '+(cfg.spendCap===null?'selected':'')+'>Empire reserve only</option>'+[0,12,25,50,100,200].map(n=>'<option value="'+n+'" '+(cfg.spendCap===n?'selected':'')+'>'+n+' gold'+(n===0?' · no automatic purchases':'')+'</option>').join('')+'</select><small>Global reserve: '+auto.treasuryReserve+' gold. '+(advice.budget?advice.budget.available+' available to this city now. ':'')+'Applies to delegated treaties, city compacts and equipment upgrades.</small></div>')+'<h3>Advisor · '+(auto.horizon?auto.horizon+'-turn forecast':'Fast ranking')+'</h3>';
 html+=current?'<p>Continue '+safe(current.name)+'. '+safe(advice.rationale)+'</p>':recommended?'<div class="row"><div class="copy"><strong>'+safe(G.projectTitle(state,recommended.order.project))+'</strong><small>'+(Number.isInteger(recommended.turns)?'Projected completion in '+recommended.turns+(recommended.turns===1?' turn':' turns'):'Completion beyond forecast or not estimated')+(recommended.site?' · known settlement site '+(Math.ceil(recommended.site.cost/2))+'+ travel turns'+(recommended.site.resources?.length?' · promising '+safe(supplyNames(recommended.site.resources)):''):'')+(recommended.trade?' · '+safe(G.TREATY_TYPES[recommended.trade.kind].name)+' with '+safe(state.rivals[recommended.trade.rival].name):'')+'</small><small>'+safe(advice.rationale)+'</small></div><button data-do="project" data-city="'+id+'" data-project="'+recommended.order.project+'">Choose</button></div>':buildings?'<p>Waiting for another ordinary building. No new orders needed.</p>':'<p>No available production recommendation.</p>';
 if(advice.defenseFirst&&auto.allowTrade)html+='<p class="small-note">Enemies near a city: defense gets the budget before treaties.</p>';
 if(advice.budget&&advice.remaining!==advice.budget.available)html+='<p class="small-note">After these orders: '+advice.remaining+' gold of spending authority remains.</p>';
 if(lines.length)html+='<h3>Recommended orders</h3>'+lines.map(line=>'<p class="small-note">'+safe(line)+'</p>').join('');else if(!buildings||current||recommended)html+='<p>No new orders needed.</p>';
 html+='<h3>Assigned units · '+advice.units.length+'</h3>'+advice.units.map(u=>'<div class="row"><div class="copy"><strong>'+safe(G.unitTitle(u))+' #'+u.id+'</strong><small>'+u.mp+' movement · '+(isAutoUnit(u)?'Automated':'Manual control')+'</small></div><button data-do="unit-home" data-id="'+u.id+'">Assign</button></div>').join('');
 html+='<button class="choice" data-do="city-planner" data-id="'+id+'"><span>City strategy planner</span><span>12 / 24 turns ›</span></button><p class="small-note">Forecast uses the same Sprout economy as CPU rulers. It assumes unchanged territory; settlement prospects use known reachable land. Advice never changes your game. '+(buildings?'Buildings only does not spend gold automatically. Your manual orders stay available.':'Governors may spend gold only within the enabled diplomacy/equipment budget. Your manual orders are not capped.')+'</p>';dialog(html)
}
function unitHomeMenu(id){
 const u=state.units.find(u=>u.id===id);if(!u)return;dialog('<h2>Assign '+safe(G.unitTitle(u))+'</h2><p>Its home city determines which governor commands it.</p>'+state.cities.map(c=>'<button class="choice" data-do="assign-home" data-id="'+u.id+'" data-city="'+c.id+'"><span>'+safe(c.name)+'</span><span>'+(homeCity(state,u)?.id===c.id?'Current':'Assign')+'</span></button>').join(''))
}
function nationalAdvisor(){
 const agenda=developmentAgenda(engine,state,map,{...activeAuto(),train:true});
 let t=G.techCatalog(state).find(t=>t.id===state.research),r=agenda.research?.choice;
 let html='<h2>National advisor</h2><p>Recommendations only. All orders remain yours.</p><h3>Research</h3>'+(t?'<p>Continue '+safe(t.name)+'.</p>':r?'<button class="choice" data-do="research" data-tech="'+r.order.tech+'"><span>'+safe(G.techCatalog(state).find(t=>t.id===r.order.tech).name)+'</span><span>Choose</span></button>':'<p>No discoveries remain.</p>')+'<h3>City governors</h3>'+state.cities.map(c=>'<button class="choice" data-do="city-governor" data-id="'+c.id+'"><span>'+safe(c.name)+'</span><span>'+CITY_MODES[cityConfig(c.id).mode]+'</span></button>').join('');dialog(html)
}
document.addEventListener('input',e=>{const id=Number(e.target.dataset.cityFocus);if(id&&state?.cities.some(c=>c.id===id)&&Object.hasOwn(FOCUS_LABELS,e.target.value)){autoCities[cityKey(id)]={...cityConfig(id),focus:e.target.value};saveAuto();autoDone=null;render();cityGovernorMenu(id)}})
document.addEventListener('change',e=>{
 const target=e.target;
 if(target.hasAttribute('data-research-focus')&&tab==='research'&&researchPlanning&&G.techCatalog(state).some(t=>t.id===target.value)){researchFocus=target.value;render();sheet.scrollTop=0;return}
 if(target.hasAttribute('data-auto-reserve')&&validGold(Number(target.value))){
  auto.treasuryReserve=Number(target.value);saveAuto();autoDone=null;render();automationMenu('economy')
 }
 if(target.hasAttribute('data-city-cap')){
  const id=Number(target.dataset.cityCap),value=target.value==='none'?null:Number(target.value);
  if(state?.cities.some(c=>c.id===id)&&(value===null||validGold(value))){autoCities[cityKey(id)]={...cityConfig(id),spendCap:value};saveAuto();autoDone=null;render();cityGovernorMenu(id)}
 }
})
// On a phone the switches start below the edge of the sheet; a tap on a category shows them.
function showAutomationTabs(){const tabs=dlg.querySelector('[data-do=auto-tab]')?.parentElement,box=$('dialog-content');if(tabs)box.scrollTop+=tabs.getBoundingClientRect().top-box.getBoundingClientRect().top}
function autoPreset(mode){
 if(switching||thinking||autoRunning||state.victory)return;
 // A deliberate whole-empire preset replaces explicit unit overrides too.
 if(state.units.some(u=>typeof u.autoOrder==='boolean')&&!act({type:'unit-auto-clear'}))return;
 const focus=auto.focus,horizon=auto.horizon,treasuryReserve=auto.treasuryReserve;auto={...DEFAULT_AUTO,focus,horizon,treasuryReserve};
 if(mode==='manual'){auto.scouts=false;auto.builders=false;}
 if(mode==='assist'||mode==='governor')Object.assign(auto,{scouts:true,builders:true,research:true,production:true,idleWait:true});
 if(mode==='governor')Object.assign(auto,{settlers:true,train:true,military:true,patrol:true,heal:true,trainMilitary:true});
 const prefix=state.seed+':'+archive.active+':';for(const k of Object.keys(autoUnits))if(k.startsWith(prefix))delete autoUnits[k];
 saveAuto();autoDone=null;render();automationMenu()
}
function toggleAutoUnit(id){
 if(thinking){toast('The rivals are taking their turn.');return}
 const u=state.units.find(v=>v.id===id);if(!u||u.type==='traveler'||!Object.hasOwn(unitName,u.type))return;
 const on=!isAutoAssigned(u);
 if(!act({type:'unit-auto',unit:id,enabled:on}))return;
 autoDone=null;const live=state.units.find(v=>v.id===id);
 if(on){for(const k of [id,'manual:'+id])waits().delete(k);saveWaits()}
 moving=!on&&!!live.mp&&!G.resting(live)&&id===unitId;render();toast(G.unitTitle(live)+' · '+(on?(auto.runOnNext?'Auto, every turn':'Auto assigned · turn automation paused'):G.resting(live)?'Manual · resting until woken':'Manual control'))
}
async function animateAutoStep(){while(mapView.isAnimating()&&!document.hidden){await new Promise(r=>setTimeout(r,42))}if(mapView.isAnimating()){mapView.clearMotion();mapView.center(selected)}}
async function runAutomation(){
 if(thinking||autoRunning||!state||state.victory||mapView.isAnimating())return 0;
 const plan=planAutomation(engine,state,map,activeAuto(),new Set(setAside()),automationOverrides());
 if(!plan.steps.length){render();toast('Nothing on Auto has a useful order right now.');return 0}
 autoRunning=true;autoStop=false;const before=state,completed=[];let done=0,failed='';
 try{
  moving=false;render();
  for(const a of plan.steps){
   if(autoStop)break;
   if(a.unit){const u=state.units.find(q=>q.id===a.unit);if(u){unitId=u.id;selected=u.tile;cityId=state.cities.find(c=>c.tile===u.tile)?.id??null;tab='orders'}}
   if(act(a,true)){done++;completed.push(a);moving=false;render();if(a.type==='move')await animateAutoStep();else if(a.type==='attack'){await animateAutoStep();await new Promise(r=>setTimeout(r,240))}}
   else {failed=$('map-toast').textContent||'Order no longer available.';break}
  }
 }finally{autoRunning=false;moving=false;chooseTab('orders');if(failed)toast('Automation stopped · '+failed);else if(done){const summary=turnSummary(before,state,{steps:completed,paused:autoStop},true);toast(summary.text)}else if(autoStop)toast('Automation paused')}
 return done
}
async function nextAction(advance=true){if(switching)return;if(snapshotPreview){snapshotPreview=null;render();return}
 if(autoRunning){autoStop=true;return}
 if(thinking||!state)return;const recovery=activeRecovery();if(recovery){if(advance)await recoverExpedition(recovery);return}const fight=focusedBattle();if(fight){if(!advance||mapView.isAnimating())return;if(fight.direct)attackFocused();else if(fight.offer)await moveFocusedSetup(fight.offer);return}if(state.victory){if(G.canContinueCampaign(state)&&act({type:'continue-campaign'})){chooseTab('orders');toast('Atlas continues her journey.')}return}if(mapView.isAnimating())mapView.clearMotion();
 if(state.landing){const u=state.units.find(q=>q.type==='settler');if(u){const valid=!['water','mountain'].includes(map[u.tile].terrain)&&!G.riverChannel(map[u.tile])&&state.rivals.flatMap(r=>r.cities).every(c=>geo().distance(c.tile,u.tile)>=3)&&G.cityStateSettlementClear(state,u.tile,geo());if(valid)act({type:'settle',unit:u.id});else chooseUnit(u.id);}return}
 if(pendingOrders(state,reminders,reviewWaits(),map).threats.length){const t=pendingOrders(state,reminders,reviewWaits(),map).threats[0];showThreat(t.id);return}
 const action=queuedAction();
 if(action.kind==='guard'){if(advance)act({type:'fortify',unit:action.id});return}
 if(action.kind==='attack-preview'){openBattleOrDialog(getUnit());return}
 if(action.kind==='review-orders'){reviewTurn(true);return}
 if(action.kind==='turn'){if(advance)act({type:'turn'});else render();return}
 if(action.kind==='unit'){chooseUnit(action.id);const u=getUnit();if(u?.type==='traveler'){const next=atlasNextAction(engine,state,map,u);if(next.kind==='enter'){moving=false;render();expeditionMenu(next.tile);return}if(next.kind==='awaken'){moving=false;render();gateStep(next.tile);return}if(next.kind==='explore'){toggleAtlasAdventure();return}}if(u?.type==='warrior'&&$('next').dataset.kind==='guard'){clearToast();return}toast('Choose an action or tap a highlighted hex · '+u.mp+' moves')}
 else if(action.kind==='city'){chooseCity(action.id);projectDialog(action.id)}
 else if(action.kind==='research'){guidedResearch=true;researchPlanning=false;chooseTab('research')}
}
document.addEventListener('input',e=>{const k=e.target.dataset.auto;if(AUTO_TOGGLE_KEYS.includes(k)){auto[k]=e.target.checked;saveAuto();autoDone=null;render()}if(e.target.hasAttribute('data-auto-horizon')&&HORIZONS.includes(Number(e.target.value))){auto.horizon=Number(e.target.value);saveAuto();autoDone=null;render()}if(e.target.hasAttribute('data-auto-focus')&&Object.hasOwn(FOCUS_LABELS,e.target.value)){auto.focus=e.target.value;saveAuto();autoDone=null;render()}})
function waitSelected(){const u=getUnit();if(u)act({type:'hold',unit:u.id})}
function skipUnit(id){waits().add(id);saveWaits();moving=false;render();toast(G.unitTitle(state.units.find(u=>u.id===id))+' skips this turn.')}
function cycleUnit(){let ready=readyUnits(),units=ready.length?ready:state.units;if(!units.length)return;let i=units.findIndex(u=>u.id===unitId);chooseUnit(units[(i+1)%units.length].id)}
function showThreat(id){
 const t=cityThreats(state).find(c=>c.id===id);if(!t)return;chooseCity(id);const defenders=state.units.filter(u=>G.isMilitary(u)&&(u.mp||G.resting(u))&&geo().distance(u.tile,t.tile)<=3);
 dialog('<h2 class="danger-text">Defend '+safe(t.name)+'</h2><p>'+t.enemies.length+' visible hostile unit'+(t.enemies.length===1?'':'s')+' within two hexes. Fortified defenders stay on guard. Select a defender to give orders, or acknowledge the warning.</p>'+(!defenders.length?'<p class="small-note">No nearby ready or resting defender. Switch production or wait for reinforcements.</p>':'')+defenders.map(u=>'<button class="choice" data-do="unit-dialog" data-id="'+u.id+'"><span>'+safe(G.unitTitle(u))+' · '+G.health(u)+' HP'+(G.resting(u)?' · Wake to order':' · '+u.mp+' moves')+'</span><span>Select</span></button>').join('')+'<button class="choice" data-do="project-dialog" data-category="unit" data-mode="now" data-id="'+id+'"><span>Switch city to defensive production</span></button><button class="choice" data-do="ack-threat" data-id="'+id+'"><span>Acknowledge this turn</span><span>OK</span></button>')
}
function veteranInfo(u){return G.isMilitary(u)?G.veteranName(u)+' · '+G.veteranXP(u)+' XP'+(G.SPECIALTIES[u.specialty]?' · '+G.SPECIALTIES[u.specialty].name:''):''}
function supportInfo(u){const f=G.formation(state.units,u,engine,geo());return (f.strength?' · Support +'+f.strength+(f.level?' (bond '+f.level+'/3)':''):'')+(u.rallied&&u.type!=='traveler'?' · Rally +'+(u.rallyStrength??5):'')+(u.warded?' · Ward +'+u.warded:'')}
function battleHP(label,before,after,side,max=100){const pct=Math.max(0,Math.min(100,after*100/max));return '<span class="battle-hp"><span>'+safe(label)+'</span><b>'+before+' → '+after+' HP</b><span class="battle-track '+side+'" aria-hidden="true"><i style="width:'+Math.min(100,before*100/max)+'%"></i><em style="width:'+pct+'%"></em></span></span>'}
function battleResult(v,t,a){
 const adv=v.damage-v.counter;
 if(v.remainingHP===0)return {text:'Your unit will fall',risk:'danger'};
 const warning=v.remainingHP<=25?' · Low health after attack':'';
 if(v.targetHP===0)return {text:(t.kind==='city'?'City defence broken':'Enemy defeated')+warning,risk:warning?'caution':'good'};
 if(t.kind==='city'&&v.targetHP===1&&a.range!==1)return {text:'City holds at 1 HP'+warning,risk:'caution'};
 return {text:(adv>0?'Favourable':adv<0?'Costly exchange':'Even exchange')+warning,risk:warning||adv<0?'caution':adv>0?'good':'neutral'};
}
function battleModifiers(v){
 const parts=[];
 const add=(n,label,sign)=>{if(n)parts.push(label+' '+sign+n)};
 add(v.terrainDefense-(v.fortDefense||0),'Terrain / fortify','−');add(v.fortDefense,'Frontier fort cover','−');add(v.enemySupport,'Enemy support','−');add(v.support,'Allies','+');add(v.rally,'Rally','+');add(v.ward,'Ward','+');add(v.enemyWard,'Enemy ward','−');
 if(G.tacticalRules(state)===2){add(v.matchup,'Matchup','+');add(v.pincer,'Flanking','+');add(Math.abs(v.highGround||0),'Elevation',v.highGround>0?'+':'−');add(Math.abs(v.counterHighGround||0),'Enemy elevation, counter',v.counterHighGround>0?'+':'−');add(v.counterPincer,'Enemy flanking, counter','+');add(v.leaderBonus,'Leader','+');add(v.counterTerrain-(v.counterFortDefense||0),'Your cover, counter','−');add(v.counterFortDefense,'Your fort cover, counter','−');add(v.counterMatchup,'Enemy matchup, counter','+');add(v.counterSupport,'Enemy support, counter','+');add(v.counterRally,'Enemy rally, counter','+')}
 else if(v.bonus>v.support+v.rally)add(v.bonus-v.support-v.rally,'Other attack','+');
 if(v.breach)parts.push('Breaks fortification after this hit');parts.push(v.counter?'Counter '+v.counter:'No counter','+'+v.xpGain+' XP');return parts;
}
// One immutable board/unit quote cache: no repeated tactical search while
// the map paints or a user inspects the same selected piece.
let setupCache=null;
function setupOptions(u,tile=null){
 if(!u)return [];
 if(setupCache?.state!==state||setupCache.map!==map||setupCache.unit!==u.id||setupCache.tile!==tile)setupCache={state,map,unit:u.id,tile,offers:attackSetups(engine,state,map,u,tile)};
 return setupCache.offers
}
function setupHtml(offers){
 if(!offers.length)return '';
 return '<section class="battle-setups"><h3>'+(offers.some(q=>q.before)?'Better position':'Attack position')+(offers.length>1?'s':'')+'</h3><p class="small-note">Move, then review. Known board only.</p>'+offers.map(q=>{
  const t=q.target,v=q.preview,name=t.kind==='city'?t.name:G.unitTitle(t),detail=q.factors.join(' · '),caution=v.remainingHP<=25||v.damage<v.counter||q.before&&(v.remainingHP<q.before.remainingHP||v.damage<q.before.damage);
  return '<button class="choice battle-setup-card" data-do="battle-setup" data-id="'+q.tile+'" data-target="'+t.id+'" data-rival="'+t.rival+'" data-kind="'+t.kind+'" data-target-tile="'+t.tile+'" data-quote="'+safe(q.quote)+'"><span class="battle-copy"><strong>'+safe(q.direction+' '+q.terrain)+' · '+q.cost+' '+(q.cost===1?'move':'moves')+'</strong><small>'+safe(name)+' · '+q.left+' movement left</small><span class="battle-result '+(caution?'caution':'good')+'">'+safe(detail)+'</span><small>Enemy '+v.hp+' → '+v.targetHP+' HP · Yours '+v.attackerHP+' → '+v.remainingHP+' HP</small></span><span class="battle-cta">Move ›</span></button>'
 }).join('')+'</section>'
}
const sameBattleTarget=(a,b)=>!!a&&!!b&&a.id===b.id&&a.rival===b.rival&&a.kind===b.kind;
function visibleBattleSite(u,tile){
 if(!u?.mp||!G.isMilitary(u)||!G.knownTiles(state).has(tile))return false;
 return state.rivals.some(r=>r.war&&!r.defeated&&[...(r.units||[]),...r.cities].some(q=>q.tile===tile))||G.frontierVisible(state).some(q=>q.tile===tile)
}
function battleTargetChoice(targets,offers,tile=null,hint=null){
 const matches=t=>(tile===null||t.tile===tile)&&(!hint||sameBattleTarget(t,hint));
 return targets.find(matches)||offers.find(q=>matches(q.target))?.target||null
}
function battleCycle(targets,target){return targets.some(t=>sameBattleTarget(t,target))?targets:[target,...targets]}
function focusedBattle(){
 const f=battleFocus,u=getUnit();if(!f||!u||u.id!==f.unit||!u.mp||state.turn!==f.turn||state.seed!==f.seed||archive.active!==f.branch||tab!=='orders'||snapshotPreview||state.victory||thinking||autoRunning)return null;
 if(battleFocusCache?.state===state&&battleFocusCache.focus===f)return battleFocusCache.value;
 const targets=G.combatTargets(state,u),direct=targets.find(t=>sameBattleTarget(t,f)),offer=setupOptions(u,f.tile).find(q=>sameBattleTarget(q.target,f));
 const target=direct||offer?.target,value=target?{u,target,direct:!!direct,offer,choices:direct?battleCycle(targets,target):[target],preview:direct?G.attackPreview(state,map,u,direct,engine):offer.preview}:null;
 battleFocusCache={state,focus:f,value};return value
}
function enterBattleFocus(u,tile=null,hint=null){
 if(!u?.mp||!G.isMilitary(u)||state.victory||thinking||autoRunning||snapshotPreview)return false;
 const targets=G.combatTargets(state,u),target=battleTargetChoice(targets,[],tile,hint)||battleTargetChoice([],setupOptions(u,tile),tile,hint);
 if(!target)return false;
 const resumeMoving=battleFocus?.unit===u.id?battleFocus.resumeMoving:!!moving;clearBattleFocus();battleFocus={unit:u.id,turn:state.turn,seed:state.seed,branch:archive.active,id:target.id,rival:target.rival,kind:target.kind,tile:target.tile,resumeMoving};moving=false;resourceSelection=null;selected=u.tile;unitId=u.id;
 if(dlg.open)dlg.close();chooseTab('orders');return true
}
function openBattleOrDialog(u,tile=null){if(!enterBattleFocus(u,tile))combatMenu(u,tile)}
function cycleBattleTarget(){const f=focusedBattle();if(!f||f.choices.length<2)return;const i=f.choices.findIndex(t=>sameBattleTarget(t,f.target)),target=f.choices[(i+1)%f.choices.length];enterBattleFocus(f.u,target.tile,target)}
async function moveFocusedSetup(offer){
 const f=focusedBattle();if(!f?.offer||f.offer.quote!==offer.quote||mapView.isAnimating())return;
 const quote=attackSetups(engine,state,map,f.u,f.target.tile).find(q=>q.quote===offer.quote&&sameBattleTarget(q.target,f.target));
 if(!quote){toast('Position changed. Select the target again.');clearBattleFocus();render();return}
 if(act({type:'move',unit:f.u.id,tile:quote.tile,knownOnly:true})){
  const committed=state;await animateAutoStep();
  if(state===committed&&battleFocus?.unit===f.u.id){moving=false;render()}
 }
}
function attackFocused(){
 const f=focusedBattle();if(!f?.direct||mapView.isAnimating())return false;
 if(!act({type:'attack',unit:f.u.id,rival:f.target.rival,target:f.target.id,kind:f.target.kind}))return false;
 clearBattleFocus();return true
}
// Use exact preview fields rather than decorative bonuses. Keep the two
// most decisive reasons visible and the full calculation optional.
function inlineBattleFactors(v){
 const facts=[[v.pincer,'Flank','+'],[v.highGround,v.highGround>0?'High ground':'Uphill shot',v.highGround>0?'+':'−'],[v.counterHighGround,'Enemy elevation',v.counterHighGround>0?'+':'−'],[v.matchup,'Matchup',v.matchup<0?'−':'+'],[v.terrainDefense,'Enemy cover','−'],[v.counterPincer,'Enemy flank','+'],[v.counterMatchup,'Enemy matchup',v.counterMatchup<0?'−':'+'],[v.counterTerrain,'Your cover','+'],[v.support,'Allies','+'],[v.enemySupport,'Enemy support','−']].filter(([n])=>Number.isFinite(n)&&n!==0).sort((a,b)=>Math.abs(b[0])-Math.abs(a[0])).slice(0,2).map(([n,txt,sign])=>txt+' '+sign+Math.abs(n));
 if(v.frontierVolley===true)facts.unshift('Raider arrow counter');
 else if(v.frontierVolley===false)facts.unshift('No clear arrow lane');
 if(!facts.length&&!v.counter)facts.push('No counterattack');
 return facts.join(' · ')
}
function inlineBattleHtml(f){
 const {u,target,preview:v,offer,direct}=f,name=target.kind==='city'?target.name:G.unitTitle(target),result=battleResult(v,target,G.combatStats(u,engine));
 const choices=f.choices||[target],index=choices.findIndex(q=>sameBattleTarget(q,target)),cycle=choices.length>1?'<button class="inline-battle-cycle" data-do="cycle-battle-target" aria-label="Next enemy, target '+(index+1)+' of '+choices.length+'">'+(index+1)+'/'+choices.length+' ›</button>':'';
 const heading='<div class="inline-battle-heading"><strong class="inline-battle-title">'+safe(G.unitTitle(u)+' → '+name)+'</strong>'+cycle+'<button class="inline-battle-close" data-do="close-battle-focus" aria-label="Cancel attack preview">×</button></div>';
 const terms=direct&&target.kind==='hostile'?G.frontierParleyOffer(engine,state,map,u,target.id):null;
 const bounty=G.frontierType(target),guide=G.frontierGuideAvailable(state,target,map)?' · Trail guide joins':'',reward=bounty&&!terms?'<small class="inline-battle-after">Clear for '+bounty.gold+' gold'+(bounty.food?' · '+bounty.food+' food':'')+guide+'</small>':'';
 const terrain=G.TERRAIN[map[target.tile]?.terrain]?.[0]||'',facts=inlineBattleFactors(v),warning='<small class="inline-battle-warning '+result.risk+'">'+safe(terms?(terrain?terrain+' · ':'')+bounty.gold+' gold if defeated'+guide:result.text+(terrain?' · '+terrain:'')+(facts?' · '+facts:''))+'</small>';
 const breach=v.breach?'<small class="inline-battle-after">Breaks fortification · follow up with another unit</small>':'';
 const hp='<div class="inline-battle-hp">'+battleHP(target.kind==='city'?'City HP':'Enemy HP',v.hp,v.targetHP,'enemy',G.frontierType(target)?.maxHP??100)+battleHP('Your HP',v.attackerHP,v.remainingHP,'friendly')+'</div>';
 let setup='';
 if(offer){
  const q=offer,delta=direct?q.preview.damage-v.damage:0,benefit=direct?[q.factors.includes('Better elevation')?'High ground':null,(q.preview.counter===0&&v.counter>0?'No counter':q.preview.remainingHP>v.remainingHP?(q.preview.remainingHP-v.remainingHP)+' HP saved':null),delta>0?'+'+delta+' damage':delta<0?delta+' damage':null].filter(Boolean).join(' · '):q.factors[0]||'Ready to attack',terrainName=G.TERRAIN[q.terrain]?.[0]||q.terrain,body='<span><strong>'+safe(q.direction+' '+terrainName+' · '+q.cost+' move'+(q.cost===1?'':'s'))+'</strong><small>'+safe(benefit)+'</small>'+(direct?'<small>After: enemy '+q.preview.targetHP+' · you '+q.preview.remainingHP+' HP</small>':'<small>'+q.left+' move'+(q.left===1?'':'s')+' left to attack</small>')+'</span>';
  setup=direct?'<button class="inline-battle-move" data-do="inline-battle-move" data-quote="'+safe(q.quote)+'" aria-label="Move to '+safe(q.direction+' '+terrainName+'; enemy '+q.preview.targetHP+' HP, you '+q.preview.remainingHP+' HP after attack')+'">'+body+'<span class="inline-move-cta">Move ›</span></button>':'<div class="inline-battle-move">'+body+'</div>'
 }
 return '<section class="inline-battle" aria-label="Attack preview">'+heading+(!direct?'<small class="inline-battle-after">After moving to the highlighted hex</small>':'')+hp+warning+breach+reward+(target.kind==='hostile'?caravanRescueHtml(state,target.id):'')+(terms?'<button class="inline-battle-move" data-do="frontier-parley" data-quote="'+safe(terms.quote)+'"><span><strong>Accept stand-down · '+terms.gold+' gold</strong><small>No injuries · '+terms.cost+' moves · no XP/loot'+(state.caravanContract?.stage==='active'&&state.caravanContract.target===target.id?' · rescue fails':'')+'</small></span></button>':'')+setup+'<details class="inline-battle-details"><summary>Combat details</summary><p>'+battleModifiers(v).map(safe).join(' · ')+'</p><small>Attack uses remaining movement.</small></details></section>'
}
function combatMenu(u,tile=null){
 if(!G.isMilitary(u))return;const targets=G.combatTargets(state,u).filter(t=>tile===null||t.tile===tile),a=G.combatStats(u,engine),offers=setupOptions(u,tile);
 dialog('<div class="combat-identity">'+unitThumb(u)+'<div><h2>Combat preview</h2><p>'+safe(G.unitTitle(u))+' · '+G.health(u)+' HP<br>'+safe(veteranInfo(u))+' · '+a.attack+' attack · '+a.range+' range</p></div></div><p class="small-note combat-movement">Attacks spend remaining movement.</p>'+(targets.length?targets.map(t=>{
  const v=G.attackPreview(state,map,u,t,engine),name=t.kind==='city'?t.name:G.unitTitle(t),result=battleResult(v,t,a);
  return '<section class="battle-entry"><button class="choice battle-choice battle-card" data-do="confirm-attack" data-id="'+t.id+'" data-rival="'+t.rival+'" data-kind="'+t.kind+'"><span class="battle-copy"><strong>'+safe((t.kind==='hostile'?'Frontier':state.rivals[t.rival].name)+' · '+name)+'</strong><span class="battle-result '+result.risk+'">'+safe(result.text)+'</span>'+battleHP(t.kind==='city'?'City defence':'Enemy',v.hp,v.targetHP,'enemy',G.frontierType(t)?.maxHP??100)+battleHP('Your unit',v.attackerHP,v.remainingHP,'friendly')+'</span><span class="battle-cta">Attack ›</span></button><details class="battle-details"><summary>Combat details<span class="sr-only"> for '+safe(name)+'</span></summary><small>'+safe(t.kind==='city'?'City defence':veteranInfo(t))+'</small><ul class="combat-modifiers">'+battleModifiers(v).map(m=>'<li>'+safe(m)+'</li>').join('')+'</ul></details></section>'
 }).join(''):offers.length?'<p class="small-note">No immediate attack from this tile.</p>':'<p>No visible enemy within attack range. Declare war through Rivals, then move into range.</p>')+setupHtml(offers)+'<details class="tactics-explainer"><summary>Tactics and experience</summary><img src="art/atlas-frontline-v116.webp" alt="" loading="lazy" width="1200" height="800" style="width:100%;height:auto;max-height:180px;object-fit:cover;border-radius:5px;margin:8px 0 0"><p>Surviving troops earn experience: 3 / 6 / 10 XP ranks. Each rank adds 3 attack and 2 defence. Forests and hills give cover; adjacent troops help each other. Fight together to earn a lasting bond. Only melee troops can capture cities.'+(G.tacticalRules(state)===2?' Moving around a hostile melee guard costs one extra movement. Matchups and terrain count when the enemy returns fire.':'')+'</p></details>')
}
function supplyNames(keys){return keys.map(k=>RESOURCES[k].name).join(', ')}
function treatyBenefits(kind,j){
 const offer=kind==='resources'?G.supplyOffer(engine,state,map,j):null,v=offer?.total||G.treatyReport(engine,state,kind);
 const yields='<div class="treaty-benefits">'+[['food','food'],['production','production'],['gold','gold'],['science','science']].map(([key,label],i)=>v[i]?'<span class="'+key+'">'+resourceIcon(key)+' +'+v[i]+' '+label+'</span>':'').join('')+'</div>';
 if(!offer)return yields;
 return '<small class="supply-quote">New imports: '+safe(supplyNames(offer.imports)||'None')+' · Exports: '+safe(supplyNames(offer.exports)||'None')+(offer.shared.length?' · Other partners already provide '+safe(supplyNames(offer.shared)):'')+'</small>'+yields
}
function agreementOptions(j,renegotiate=false){
 const r=state.rivals[j];if(!r||r.war||r.defeated)return;
 const ready=renegotiate?G.renegotiateReady(state,r):G.directTreatyReady(state,j),cost=renegotiate?6:12,recommended=G.bestTreaty(engine,state,map,j,auto.focus)?.kind;
 dialog('<h2>'+safe(renegotiate?'Revise agreement':'Negotiate a treaty')+'</h2><p>'+safe(r.name)+' · '+cost+' gold · both civilizations benefit. Current additional base gains per turn.</p>'+Object.entries(G.TREATY_TYPES).filter(([kind])=>!renegotiate||kind!==G.treatyKind(r)).map(([kind,t])=>'<button class="choice treaty-option" data-do="'+(renegotiate?'renegotiate':'sign-agreement')+'" data-id="'+j+'" data-kind="'+kind+'" '+(ready&&state.gold>=cost?'':'disabled')+'><div><strong>'+safe(t.name)+'</strong>'+(kind===recommended?'<small class="supply-recommendation">Advisor recommends</small>':'')+'<small>'+safe(t.description)+'</small>'+treatyBenefits(kind,j)+'</div><span>Choose ›</span></button>').join('')+'<p class="small-note">'+(renegotiate?'Changes only this existing pact. Five-turn cooldown.':'Your agreement continues until war or renegotiation.')+' Resource imports from multiple partners count once.</p>')
}
function diplomacyMenu(j){const r=state.rivals[j];if(!r)return;const direct=!r.war&&!r.defeated?(!G.activeTreaty(r)?'<button class="choice" data-do="choose-agreement" data-id="'+j+'" '+(!G.directTreatyReady(state,j)||state.gold<12?'disabled':'')+'><span>Negotiate treaty<small>'+(G.directTreatyReady(state,j)?'12 gold':state.techs.includes('currency')||state.diplomaticLicense?'Requires contact':'Requires Currency and contact')+'</small></span><span>›</span></button>':'')+G.courtOptions(engine,state,j).map(o=>'<button class="choice" data-do="court-exchange" data-id="'+j+'" data-kind="'+safe(o.kind)+'"><span>'+safe(o.name)+'<small>'+[o.gold?'+'+o.gold+' gold':'',o.science?'+'+o.science+' science':'',o.fresh?o.fresh+' new hexes':''].filter(Boolean).join(' · ')+'</small>'+(o.bonusDetail?'<small>'+safe(o.bonusDetail)+'</small>':'')+'</span><span>Exchange ›</span></button>').join(''):'';const kind=G.treatyKind(r),active=G.activeTreaty(r),wait=Math.max(0,(r.tradeSince??0)+5-state.turn),offer=G.armisticeOffer(engine,state,r),truce=G.truceRemaining(state,r);
 dialog('<div class="diplomacy-heading">'+cardArt(r.leaderId||['lyra','iona','rowan'][j])+'<div><h2>'+safe(r.name)+'</h2><p>'+safe(G.leader(r)?.name||G.rivalLook(j).leader)+' · '+(r.war?'At war':active?'Trading partner':'At peace')+'</p></div></div>'+(active?'<section class="treaty-summary"><small>Active agreement</small><h3>'+safe(G.TREATY_TYPES[kind].name)+'</h3>'+treatyBenefits(kind,j)+'<small>Additional base gains across '+state.cities.length+' cities per turn.</small><button class="choice" data-do="revise-agreement" data-id="'+j+'" '+(!G.renegotiateReady(state,r)||state.gold<6?'disabled':'')+'><span>Revise treaty</span><span>'+(wait?wait+' turns':state.gold<6?'Need 6 gold':'6 gold ›')+'</span></button></section>':'<p>'+ (r.war?'End hostilities for 15 turns. '+(offer?.cost?'They demand '+offer.cost+' gold in tribute.':'They will accept peace without tribute.'):G.directTreatyReady(state,j)?'This court is open to a trade treaty.':state.techs.includes('currency')||state.diplomaticLicense?'Find one of their cities to negotiate a trade treaty.':'Research Currency to negotiate a trade treaty with a contacted court.')+'</p>')+direct+'<button class="choice '+(r.war?'':'danger-treaty')+'" data-do="'+(r.war?'make-peace':'declare-war')+'" data-id="'+j+'" '+(r.war?(offer?.ready?'':'disabled'):(G.warReady(state,r)?'':'disabled'))+'><span>'+(r.war?'Agree armistice':'Declare war')+'<small>'+(r.war?(offer?.cost?offer.cost+' gold · ':'')+'Both sides bound for 15 turns.':truce?'Armistice · '+truce+' turns remaining.':'Cancels active trade agreements.')+'</small></span><span>'+(r.war&&offer?.cost?offer.cost+' gold':r.war?'Confirm':'›')+'</span></button>')
}
let unitCodexFilter='all',unitCodexSearch='',codexScroll=0,codexRows=[],codexCityId=null;
try{const q=localStorage.getItem(gameStorageKey('chrono-unit-filter'));if(['all','army','civilian','signature','companion','owned'].includes(q))unitCodexFilter=q}catch{}

function unitCodex(filter=unitCodexFilter,restore=false,city=undefined){
 if(city!==undefined)codexCityId=city;
 unitCodexFilter=filter;try{localStorage.setItem(gameStorageKey('chrono-unit-filter'),filter)}catch{}codexRows=catalogEntries(G,engine,state);
 dialog(catalogHtml(codexRows,unitCodexFilter,unitCodexSearch));dlg.classList.add('codex-workspace');
 const input=$('codex-search'),results=$('codex-results');
 if(restore)results.scrollTop=codexScroll;else codexScroll=0;
 input.addEventListener('input',()=>{unitCodexSearch=input.value;results.innerHTML=catalogGrid(codexRows,unitCodexFilter,unitCodexSearch);results.scrollTop=0});
}
function codexDetail(key){
 const row=codexRows.find(r=>r.id===key);if(!row)return;
 if($('codex-results'))codexScroll=$('codex-results').scrollTop;
 const city=state.cities.find(c=>c.id===(codexCityId??cityId))||state.cities[0];
 dialog(detailHtml(row,city));dlg.classList.add('codex-workspace');
}
// The roster and Next ready agree with the actual turn-review queue. Standing
// gate/settlement travel is also automatic, not a new manual order every turn.
function currentUnitRoster(){
 const waiting=waits(),quiet=reviewWaits(),automatic=u=>isAutoUnit(u)||G.quietJourney(state,u)||G.quietSettlementRoute(state,u),needsOrder=u=>unitNeedsOrder(state,u,quiet);
 return filter=>rosterUnits(state.units,waiting,automatic,filter,needsOrder)
}
function unitDialog(filter=null){
 const roster=currentUnitRoster(),held=roster('held'),all=roster('all'),ready=roster('ready'),autoList=roster('auto'),active=['ready','all','auto','held'].includes(filter)?filter:ready.length?'ready':'all',rows=active==='all'?all:active==='auto'?autoList:active==='held'?held:ready;
 const labels={ready:'Ready',auto:'Auto',waiting:'Skipping',held:'Waiting',fortified:'Fortified',support:'Care',spent:'Spent'};
 dialog('<div class="title-row"><h2>Units</h2><span class="badge teal">'+ready.length+' ready</span></div>'+(ready.length||held.length?'<div class="actions roster-shortcuts">'+(ready.length?'<button data-do="next-idle-unit">Next ready · '+ready.length+'</button>':'')+(held.length?'<button data-do="wake-all">Wake all · '+held.length+'</button>':'')+'</div>':'')+bulkButton('upgrade')+'<button class="choice" data-do="unit-codex"><span>Illustrated unit encyclopedia</span><span>Browse ›</span></button><div class="subtabs unit-roster-tabs" aria-label="Unit filter">'+[['ready','Ready',ready.length],['all','All',all.length],['auto','Auto',autoList.length],['held','Resting',held.length]].map(([k,label,n])=>'<button data-do="unit-filter" data-mode="'+k+'" aria-pressed="'+(active===k)+'">'+label+' <small>'+n+'</small></button>').join('')+'</div>'+rows.map(({unit:u,status})=>{const home=state.cities.find(c=>c.id===u.home),mil=G.isMilitary(u),mp=G.movement(u),row='<button class="choice unit-roster-row" data-do="unit-dialog" data-id="'+u.id+'" aria-label="Select '+safe(G.unitTitle(u))+' · '+labels[status]+'"><span class="project-copy">'+unitThumb(u)+'<span><strong>'+safe(G.unitTitle(u))+'</strong><small>'+safe(G.TERRAIN[map[u.tile].terrain][0])+(G.companionOf(u)?' · '+safe(G.companionOf(u).role)+' · '+safe(unityText(G.companionPerk(u,engine))):'')+(home?' · '+safe(home.name):'')+'</small><small>'+u.mp+'/'+mp+' movement'+(mil?' · '+G.health(u)+' HP · '+safe(veteranInfo(u)):'')+'</small>'+(G.companionOf(u)?'<small>'+safe(unityText(G.companionJourneyText(u,engine)))+'</small>':'')+'<span class="roster-meter" aria-hidden="true"><i style="width:'+Math.max(0,Math.min(100,100*u.mp/mp))+'%"></i></span></span></span><span class="roster-status '+status+'">'+labels[status]+' ›</span></button>';return G.resting(u)?'<div class="roster-resting">'+row+'<button data-do="wake-unit" data-id="'+u.id+'" aria-label="Wake '+safe(G.unitTitle(u))+'">Wake</button></div>':row}).join('')+(!rows.length?'<p>No units match this filter.</p>':'')+'<p class="small-note">Ready units need an order. Units on Auto act by themselves each turn. Waiting and fortified units rest until you wake them.</p>')
}

function reachable(){const f=focusedBattle();if(f)return f.offer?new Map([[f.offer.tile,f.offer.cost]]):new Map();const u=getUnit();return moving&&u?.mp?knownReachable(engine,state,map,u):new Map()}
function previewRoute(tile){const u=getUnit();if(!u||!moving||!reachable().has(tile))return [];const route=exactVisibleRoute(engine,state,map,u,tile);return route?[u.tile,...route]:[]}
function contextMenu(t,x,y){if(snapshotPreview)return;if(t?.kind==='building'){inspectBuilding(t);return}if(t?.kind?.startsWith('foreign-')){inspectForeign(t);return}
 if(!state||!t)return;
 const tile=t.tile,known=state.explored.includes(tile),u=t.kind==='unit'?state.units.find(q=>q.id===t.id):null,c=t.kind==='city'?state.cities.find(q=>q.id===t.id):null,chosen=getUnit();
 const entry=(label,action,id)=>'<button class="choice context-choice" data-do="'+action+'" data-id="'+id+'"><span>'+label+'</span></button>';
 let html='<h2>'+(u?G.unitTitle(u):c?safe(c.name):known?safe(G.TERRAIN[map[tile].terrain][0]):'Unexplored land')+'</h2>';
 if(u){html+='<p>'+u.mp+' movement remaining'+(G.standingFortified(u)?' · Fortified':u.held?' · Waiting':'')+'</p>'+entry('Select unit','context-unit',u.id)+entry('Assign home city','unit-home',u.id)+(u.type!=='traveler'&&Object.hasOwn(unitName,u.type)?entry(isAutoAssigned(u)?'Manual control':'Automate this unit','context-auto',u.id):'')+(G.resting(u)?entry('Wake unit','context-wake',u.id):entry('Wait until woken','context-wait',u.id))+(u.mp?entry('Move unit','context-unit-move',u.id)+(!G.resting(u)&&!waits().has(u.id)?entry('Skip this turn','context-skip',u.id):''):'');if(u.type==='builder'||u.type==='settler'){const own=G.owners(state)[u.tile],dry=!['water','mountain'].includes(map[u.tile].terrain);if(u.type==='builder'&&u.mp&&dry&&own===0&&!state.improvements[u.tile]){const options=G.improvementPreviews(engine,state,map,u.tile),v=options[0]&&improvementDisplay(options[0]);if(v)html+=entry('Build '+v.name.toLowerCase()+' · '+v.benefit,'context-improve',u.id);if(options.length>1)html+=entry('Other improvements','build-options',u.id)};if(u.type==='settler'&&dry&&!G.riverChannel(map[u.tile])&&own<=0&&[...state.cities,...state.rivals.flatMap(r=>r.cities)].every(q=>geo().distance(q.tile,u.tile)>=3)&&G.cityStateSettlementClear(state,u.tile,geo()))html+=entry('Found city','context-settle',u.id)}}
 else if(c){const p=c.project&&G.PROJECTS[c.project],e=cityEconomy(c),eta=p&&p.type!=='program'&&!G.urbanBlockedProject(state,c,c.project,map)?G.projectEstimate(engine,c.production,e.prod,G.projectCost(engine,state,c.project)):null;html+='<p>'+c.pop+' population · '+cityGrowthLabel(engine,state,c,e.food)+' · '+(p?safe(G.projectTitle(state,c.project))+' · '+safe(p.type==='program'?programRateText(e.program):timeText(eta)):'Idle production')+'</p>'+entry('Choose production','project-dialog',c.id)+entry('City details','context-city',c.id);if(p){const price=G.rushPrice(engine,state,c);if(price>0&&state.gold>=price)html+=entry('Rush for '+price+' gold','context-rush',c.id)}}
 else {if(known){const y=G.yields(engine,state,map,tile);html+='<p>'+(t.kind==='yield'?'Tile yields: ':'')+y[0]+' food · '+y[1]+' production · '+y[2]+' gold</p>'+(riverTileNote(map[tile])?'<p>'+safe(riverTileNote(map[tile]))+'</p>':'')}html+=entry('Inspect tile','context-inspect',tile);const city=state.cities.find(q=>q.tile===tile);if(city)html+=entry('Choose production','project-dialog',city.id);for(const unit of state.units.filter(q=>q.tile===tile))html+=entry('Select '+G.unitTitle(unit),'context-unit',unit.id)}
 if(chosen&&G.combatTargets(state,chosen).some(t=>t.tile===tile))html+=entry('Preview attack','combat',tile);if(chosen?.mp&&chosen.tile!==tile){const cost=knownReachable(engine,state,map,chosen).get(tile);if(cost!==undefined){const route=G.tacticalRules(state)===2?exactVisibleRoute(engine,state,map,chosen,tile):null,guard=G.guardedRouteCount(state,map,chosen.tile,route);html+=entry('Move '+G.unitTitle(chosen)+' here · '+cost+' movement'+(guard?' (+'+guard+' guarded)':''),'context-move-here',tile);}else if(known)html+='<p class="small-note">Not reachable with this turn’s movement.</p>'}html+=entry('Center map here','context-center',tile);
 dialog(html);dlg.classList.add('context-popup');if(innerWidth>=760){let r=dlg.getBoundingClientRect();dlg.style.left=Math.max(8,Math.min(x,innerWidth-r.width-8))+'px';dlg.style.top=Math.max(8,Math.min(y,innerHeight-r.height-8))+'px'}
}
function improvementDisplay(v){if(v.kind==='fort')return {...v,benefit:'+'+v.cover+' military cover · occupies land without extra yields'};return {...v,benefit:v.delta.map((d,i)=>d>0?'+'+d+' '+['food','production','gold'][i]:d<0?d+' '+['food','production','gold'][i]:'').filter(Boolean).join(' · ')||'No direct yield change'}}
function landThumb(kind,tile){
 if(kind==='fort')return '<span class="land-preview" aria-hidden="true" style="background-image:url(art/frontier-fort-map-v178.webp);background-size:contain;background-repeat:no-repeat;background-position:center"></span>';
 if(kind==='mine')return '<span class="land-preview" aria-hidden="true" style="background-image:url(art/scenery.webp);background-size:400% 300%;background-position:33.333% 50%"></span>';
 const n=kind==='trade'?5:Math.max(0,landUseArt(kind,tile,state.arrival?.region));
 return '<span class="land-preview" aria-hidden="true" style="background-image:url(art/map-land-use-v57.webp);background-size:300% 200%;background-position:'+(n%3)*50+'% '+Math.floor(n/3)*100+'%"></span>';
}
function buildOptions(id=unitId){
 const u=state.units.find(q=>q.id===id&&q.type==='builder');if(!u||!u.mp||state.improvements[u.tile]||G.owners(state)[u.tile]!==0)return;
 const choices=G.improvementPreviews(engine,state,map,u.tile).map(improvementDisplay);if(!choices.length)return;
 dialog('<h2>Improve '+safe(G.TERRAIN[map[u.tile].terrain][0])+'</h2><p>Choose an improvement. Uses the builder’s remaining movement. The existing quick order remains available.</p>'+choices.map((v,i)=>'<button class="choice '+(i===0?'primary':'')+'" data-do="build-kind" data-kind="'+v.kind+'" data-id="'+u.id+'"><span class="land-row">'+landThumb(v.kind,map[u.tile])+'<span><strong>'+safe(v.name)+'</strong><small>'+safe(v.benefit)+(v.connects?' · Connects resource':'')+(v.kind==='trade'?' · Easier land travel':'')+(v.kind==='timber'?' · Workshop adjacency':'')+'</small></span></span><span>Build ›</span></button>').join(''))
}
function foundingOptions(id){
 const u=state.units.find(q=>q.id===id);if(!u||!state.landing||state.foundingCouncil!==1||G.settlementReason(state,map,u.tile))return;
 dialog(foundingBonusHtml(G,state,map,{unitId:id}));
}
function riverCharterMenu(){
 const q=G.riverCharterView(engine,state,map);if(!q)return;
 const hero=state.units.find(u=>u.type==='traveler'),terrain=q.terrain?G.TERRAIN[q.terrain][0]:'Uncharted land',destination=q.stage==='escort'?(q.home||'Your settlement'):'River refuge',distance=q.route?.length;
 const detail=q.stage==='decision'?'Atlas has found the displaced families. Send provisions now or guide them home.':q.stage==='escort'?'Keep Atlas with the survivors until they reach '+(q.home||'your settlement')+'.':'The river has risen. Atlas can reach the families sheltering downstream.';
 const header='<div class="key-foreign"><img src="art/'+safe(G.OPENING_FINDS['river-charter'].art)+'" width="76" height="76" alt="" style="object-fit:cover;object-position:center 32%;border-radius:5px"><div><small>OPTIONAL · RIVER QUEST</small><h2>The River Charter</h2></div></div>';
 const facts='<p class="small-note">'+safe(q.title)+' · '+(q.stage==='survey'?'1 of 2':q.stage==='decision'?'2 of 2':'3 of 3')+'</p>';
 const locate=Number.isInteger(q.target)&&hero?.tile!==q.target?'<button class="choice" data-do="river-charter-locate"><span><strong>'+safe('Show '+destination+' on map')+'</strong><small>'+safe(terrain)+(distance!==undefined&&distance!==null?' · '+distance+' known '+(distance===1?'hex':'hexes'):'')+'</small></span><span>›</span></button>':'';
 const next=G.riverCharterOrder(engine,state,map),step=next?.type==='move'?next:null,cost=step?G.travelPlan(engine,state,map,hero.tile,{to:step.tile,knownOnly:true}).dist.get(step.tile):null;
 const travel=step?'<button class="choice primary" data-do="river-charter-step"><span><strong>Travel towards '+safe(destination)+'</strong><small>'+cost+' movement · '+safe(G.TERRAIN[map[step.tile].terrain][0])+'</small></span><span>›</span></button>':'';
 const choices=q.stage==='decision'?'<button class="choice opening-choice" data-do="river-charter-choice" data-choice="0" '+(!q.canAid?'disabled':'')+'><span><strong>Send provisions</strong><small>8 gold now · +8 food at home</small><small class="opening-reward">Earn the River Charter legacy</small></span><span>›</span></button><button class="choice opening-choice" data-do="river-charter-choice" data-choice="1" '+(!q.canEscort?'disabled':'')+'><span><strong>Escort the survivors</strong><small>'+safe(q.escortDistance===null?'No known route home':q.escortDistance+' hexes to '+(q.home||'home'))+' · no gold cost · +12 food</small><small class="opening-reward">Earn the same legacy</small></span><span>›</span></button>':'';
 dialog('<div class="opening-copy founding-copy">'+header+facts+'<p>'+safe(detail)+'</p>'+(q.blocked?'<p class="small-note">'+safe(q.blocked)+'</p>':'')+choices+travel+locate+'</div>');
}
function openingMenu(key=null){
 const pending=G.pendingFinds(state),all=G.allFinds(state);
 const single=key?pending.find(q=>q.key===key):pending.length===1?pending[0]:null;
 if(single){
  const f=G.OPENING_FINDS[single.kind],ruin=G.ruinAdventure(state,single);
  if(single.kind==='river-charter'){riverCharterMenu();return}
  if(single.kind==='council'){dialog(foundingBonusHtml(G,state,map,{pending:single}));return}
  const aftermath=single.key.startsWith('aftermath:'),art=ruin?.encounter?.started?encounterArtHtml(ruin.encounter):'<img class="opening-art'+(ruin?' ruin-art':'')+'" src="art/'+safe(ruin?.searched?'atlas-ruin-cache-v111.webp':f.art)+'" alt="">';
  const header=aftermath?'<div class="key-foreign"><img src="art/'+safe(f.art)+'" width="80" height="80" alt=""><div><small>FRONTIER · TURN '+single.turn+' · '+safe(G.TERRAIN[map[single.tile].terrain][0])+'</small><h2>'+safe(f.title)+'</h2></div></div>':'<small>DISCOVERY · TURN '+single.turn+'</small><h2>'+safe(f.title)+'</h2>';
  dialog((aftermath?'':art)+'<div class="opening-copy'+(ruin?' ruin-adventure':'')+(aftermath?' founding-copy':'')+'">'+header+'<p>'+safe(f.text)+'</p>'+(ruin?(ruin.rogue?(ruin.waiting||ruin.encounter?.started?ruinLootHtml(ruin,single.key):'') :ruinLootHtml(ruin,single.key)):aftermath?'':'<p class="small-note">Choose one reward for your civilization, or leave this for later.</p>')+
  (ruin?.waiting?'':findLootControls(state,single,{ruin:!!ruin})+f.choices.map((p,i)=>'<button class="choice opening-choice" data-do="opening-choose" data-key="'+safe(single.key)+'" data-choice="'+i+'" '+(!G.findChoiceUseful(state,single,p)?'disabled':'')+'><span><strong>'+safe(p.name)+'</strong>'+'<small>'+safe(p.text)+'</small>'+'<small class="opening-reward">'+safe(G.findRewardText(p,G.PROJECTS,state,single))+'</small>'+'</span><span aria-hidden="true">›</span></button>').join(''))+(ruin?.rogue&&!ruin.waiting&&!ruin.encounter?.started?ruinLootHtml(ruin,single.key):'')+'</div>');
  return
 }
 dialog('<h2>Discoveries</h2><p>Choices earned by exploring and building your new world. Nothing here is required to end a turn.</p>'+pending.map(q=>{const f=G.OPENING_FINDS[q.kind],r=G.ruinAdventure(state,q);return '<button class="choice" data-do="opening-detail" data-key="'+safe(q.key)+'"><span><strong>'+safe(f.title)+'</strong><small>'+(r?.waiting?safe(r.waitLabel):'Discovered on turn '+q.turn)+'</small></span><span>Choose ›</span></button>'}).join('')+
 all.filter(q=>q.resolved!==undefined).map(q=>{const f=G.OPENING_FINDS[q.kind];return '<div class="row"><span class="copy"><strong>'+safe(f.title)+'</strong><small>Turn '+q.resolved+' · '+safe(f.choices[q.choice].name)+' · '+safe(unityText(q.detail))+'</small></span></div>'}).join('')+(!all.length?'<p>Explore ancient sites to uncover new opportunities.</p>':''))
}
function openingHistory(){
 const fs=G.allFinds(state);if(!fs.length)return '';
 return '<details class="arrival-compact"><summary>Discoveries · '+G.pendingFinds(state).length+' available · '+fs.filter(q=>q.resolved!==undefined).length+' resolved</summary><button class="choice" data-do="opening-menu">Open discoveries ›</button></details>'
}
function dimensionArt(world,fieldPortrait=false){const portrait=fieldPortrait&&homeSceneForWorld(world?.id);if(portrait)return '<div class="dimension-art single field-portrait" style="background-image:url(art/'+portrait.file+');background-position:50% 38%" aria-hidden="true"></div>';const a=G.dimensionImage(world);return '<div class="dimension-art'+(a.cols===1&&a.rows===1?' single':'')+'" style="--world:none;background-image:url(art/'+a.file+');--cols:'+(a.cols*100)+'%;--rows:'+(a.rows*100)+'%;--x:'+(a.cols>1?(a.index%a.cols)*100/(a.cols-1):50)+'%;--y:'+(a.rows>1?Math.floor(a.index/a.cols)*100/(a.rows-1):50)+'%" aria-hidden="true"></div>'}
function expeditionGear(world,choice,artifact){
 if(gearTreeMode(state))return null;
 const item=expeditionLootPreview(state,world,choice,artifact);if(!item)return null;
 const g=gearStats(item),old=equipmentMode(state)?equippedGear(state)[equipmentSlot(item)]:null;return {id:item.id,name:g.name,rarity:g.rarity,size:g.size,gemAward:!!item.gemAward,...(equipmentMode(state)?{equipment:true,slot:equipmentSlot(item),detail:g.detail,replaces:old?gearStats(old).name+' ('+gearStats(old).detail+')':null}:{}),...(item.type==='patternwheel'?{buildsLand:true}:{}),...(g.trait?{trait:g.trait,power:g.power}:{})}
}
function expeditionMenu(tile=null){
 const open=G.expeditionOptions(state,map);
 if(tile===null){
  if(!open.length){const q=atlasJourneyStatus(engine,state,map);toast(q.title+' · '+q.detail);return}
  if(open.length===1)return expeditionMenu(open[0].tile);
  dialog('<h2>Other worlds</h2><p>Choose an awakened gate near Atlas.</p>'+open.map(g=>'<button class="choice" data-do="expedition-open" data-id="'+g.tile+'"><span>'+safe(g.world.name)+'</span><span>›</span></button>').join(''));return
 }
 const g=open.find(g=>g.tile===tile),w=g?.world;
 if(!w){const q=atlasJourneyStatus(engine,state,map,tile);toast(q.title+' · '+q.detail);return}
 const hero=state.units.find(u=>u.type==='traveler'),t=G.travelerStatus(state),hp=G.health(hero);
 const routes=w.choices.flatMap((_,i)=>(state.legendaryRoutesVersion===1?[false,true]:[false]).flatMap(legendary=>{
  const p=G.expeditionChoice(engine,state,w,i,tile,legendary);if(!p)return [];const gear=expeditionGear(w.id,i,p.artifact);
  return [{...expeditionRoute(p,{hp,charges:t.charge,max:t.max,legacy:p.legacy?G.LEGACY_LABELS[p.legacy]:'',boon:[unityText(G.expeditionBoonText(p,false,engine)),w.id==='porcelain'&&i===0&&state.culture?'Optional museum: '+museumTerms(state).cost+' gold for '+museumTerms(state).reward+' culture at a Library':'' ].filter(Boolean).join(' · '),gear,alreadyAwakened:(state.relicMoments||[]).some(m=>m.family===p.family.id)}),choice:i,legendary}]
 }));
 dialog(expeditionScreenHtml({art:dimensionArt(w),world:w,hp,charges:t.charge,max:t.max,routes,tile,packAvailable:routes.some(r=>r.gear),equipment:equipmentMode(state)}))
}
function expeditionReturn(tile,choice,legendary=false){
 const open=G.expeditionOptions(state,map).find(g=>g.tile===tile),preview=open&&G.expeditionChoice(engine,state,open.world,choice,tile,legendary),gear=preview&&expeditionGear(open.world.id,choice,preview.artifact),packNow=$('expedition-pack-now')?.checked===true;
 const before=(state.relicMoments||[]).length,gemsBefore=chronoGems(state);
 if(act({type:'expedition',tile,choice,...(legendary?{legendary:true}:{}),...(packNow?{loot:'pack'}:{})})){
  dlg.close();const record=state.expeditions.at(-1),moment=(state.relicMoments||[])[before],family=G.RELIC_FAMILIES.find(f=>f.id===moment?.family),hero=state.units.find(u=>u.type==='traveler'),t=G.travelerStatus(state);
  const packed=gear&&packItems(state).some(i=>i.id===gear.id),available=gear&&packLoot(state).some(i=>i.id===gear.id),stashed=gear&&stashItems(state).some(i=>i.id===gear.id);
  toast(expeditionReceiptText({record,gear,packed,available,stashed,family:family?.name,gemsGained:Math.max(0,chronoGems(state)-gemsBefore),hp:G.health(hero),charges:t.charge}))
 }
}
function relicCollectionCard(){const families=G.relicCollections(state),flags=G.relicResonance(engine,state);return '<details class="relic-collections" '+(families.some(f=>f.count===1)?'open':'')+'><summary>Relic collections · '+flags.filter(Boolean).length+'/4 awakened</summary><p>Choose two different worlds’ relics of a family to awaken a permanent ability.</p><div class="relic-families">'+families.map((f,i)=>'<div class="relic-family '+(flags[i]?'awakened':'')+'"><i class="relic-family-art" style="--fx:'+(i%2)*100+'%;--fy:'+Math.floor(i/2)*100+'%" aria-hidden="true"></i><div><b>'+safe(f.name)+' · '+Math.min(f.count,2)+'/2</b><small>'+safe(f.effect)+'</small>'+(f.artifacts.length?'<small>'+safe(f.artifacts.join(' · '))+'</small>':'')+'</div></div>').join('')+'</div></details>'}
function expeditionJournal(){const records=state.expeditions||[],receipts=expeditionGearReceipts(state),open=G.expeditionOptions(state,map),legacy=G.expeditionLegacy(state);return '<h3>Other worlds <span class="badge">'+records.length+'/'+Math.min(G.gatewayWorldCount(state),map.filter(t=>t.site).length)+'</span></h3><p>Awaken a gate, then return with Atlas to explore a world beyond history.</p>'+relicCollectionCard()+(legacy.some(Boolean)?'<div class="city-yields">'+deltaLine(legacy)+' <small>Capital / turn from artifacts</small></div>':'')+open.map(g=>'<button class="choice" data-do="expedition-open" data-id="'+g.tile+'"><span>Enter '+safe(g.world.name)+'</span><span>1–2 charges</span></button>').join('')+records.map(e=>{const w=G.DIMENSIONS.find(x=>x.id===e.world);return w?'<section class="dimension-record">'+dimensionArt(w,true)+'<div><b>'+safe(w.name)+'</b><p>'+safe(e.artifact)+' · Turn '+e.turn+(e.legendary?' · Legendary: '+safe(e.legendary.name):'')+(e.boon&&G.expeditionBoonText(e.boon,true,engine)?' · '+safe(G.expeditionBoonText(e.boon,true,engine)):'')+(w.choices[e.choice]?.legacy?' · '+G.LEGACY_LABELS[w.choices[e.choice].legacy]+'/turn in capital':'')+'</p>'+expeditionGearReceiptHtml(receipts.get(e))+'</div></section>':''}).join('')}
function gatesMenu(){dialog(atlasGatesMenu(engine,state,map))}
function gateStep(tile){
 const step=atlasJourneyAction(engine,state,map,tile),gate=atlasJourneyStatus(engine,state,map,tile).gates.find(g=>g.tile===tile);
 if(!step){toast(gate?gate.name+': '+gate.status+'.':'That gate is no longer known.');return}
 if(step.type==='expedition-open')return expeditionMenu(tile);
 if(step.type==='restore-gate'){if(act(step)){dlg.close();toast(state.log[0]?.text||'Gate restored.')}return}
 if(step.type==='attune-gate'){if(act(step)){dlg.close();toast(state.cityEcho?.claimedTurn===state.turn?state.log[0].text:'Ancient gate awakened · +4 science · relics renewed')}return}
 // Travel is a standing journey: the first leg now, the rest on ordinary turns.
 if(!act({type:'journey',unit:step.unit,tile}))return;
 dlg.close();const leg=atlasJourneyAction(engine,state,map,tile),hero=state.units.find(u=>u.type==='traveler');
 if(leg?.type==='move'&&!G.enemyNear(state,hero))act(leg);
 const q=atlasJourneyStatus(engine,state,map);
 toast(q.danger?'Atlas will wait until the nearby enemy is gone.':q.gate?.adjacent?q.title+' · '+q.detail:step.type==='journey'?'Journey planned. Atlas travels on the next turn.':'Atlas sets out for '+q.title+'. She travels on by herself each turn.')
}
function toggleAtlasAdventure(){const h=state.units.find(u=>u.type==='traveler');if(!h)return;if(atlasExploring(h)){if(act({type:'journey-stop',unit:h.id})){moving=false;render();toast('Auto exploration paused.')}}else if(act({type:'journey',unit:h.id,tile:null,mode:'expedition'})){moving=false;render();toast('Atlas explores each turn and stops for meaningful choices.')}}
function heroOrders(){const u=getUnit();if(!u||u.type!=='traveler')return;const commands=G.heroCommandOffers(engine,state,u),recommend=G.heroCommandOrder(engine,state,map,auto.focus);
 dialog('<h2>Atlas · Orders</h2><p>'+u.mp+' movement · '+G.health(u)+' HP · '+G.travelerStatus(state).charge+' relic charges · '+veteranInfo(u)+supportInfo(u)+'</p>'+ atlasJourneyCard(engine,state,map)+atlasVoiceButton()+'<button class="choice" data-do="combat" '+(!G.combatTargets(state,u).length?'disabled':'')+'><span>Attack<small>Preview the encounter</small></span><span>›</span></button>'+commands.map(c=>'<button class="choice '+(recommend?.type===c.mode?'primary':'')+'" data-do="hero-'+c.mode+'" '+(!c.ready?'disabled':'')+'><span>'+(c.mode==='rally'?'Rally allies':'Guardian ward')+'<small>'+c.targets.length+' nearby '+(c.targets.length===1?'ally':'allies')+' · +'+c.strength+(c.mode==='rally'?' attack this turn':' protection through enemy turn')+'</small></span><span>1 move</span></button>').join('')+(G.resting(u)?'<button class="choice" data-do="hero-wake"><span>Wake Atlas<small>Return to active orders</small></span><span>›</span></button>':'<button class="choice" data-do="hero-fortify" '+(!u.mp?'disabled':'')+'><span>Fortify<small>Recover health on friendly land until woken</small></span><span>Guard</span></button>')+(G.resting(u)?'':'<button class="choice" data-do="hero-wait"><span>Wait<small>Stays put until woken</small></span><span>›</span></button>')+promotionButton(u)+'<button class="choice" data-do="traveler-kit"><span>Relic satchel</span><span>'+G.travelerStatus(state).charge+' charge</span></button>')
}
function promotionMenu(u=getUnit()){
 if(!G.canSpecialize(u))return;
 dialog('<div class="combat-identity">'+unitThumb(u)+'<div><h2>Veteran specialty</h2><p>'+safe(G.unitTitle(u))+' · '+G.veteranXP(u)+' XP</p></div></div><p>Choose one permanent specialty. No cost or lost movement. It survives equipment upgrades.</p>'+Object.entries(G.SPECIALTIES).map(([k,v])=>'<button class="choice" data-do="specialize" data-key="'+k+'"><span><strong>'+safe(v.name)+'</strong><small>'+safe(v.description)+'</small></span><span>›</span></button>').join(''))
}
function promotionButton(u){return G.canSpecialize(u)?'<button class="quiet-action veteran-promotion" data-do="promotion-menu">Choose veteran specialty ›</button>':''}
function upgradeMenu(u=getUnit()){
 const q=G.upgradeOffer(engine,state,u);if(!q)return;const old=G.combatStats(u,engine),next=G.combatStats({...u,type:q.type,variant:undefined},engine);
 dialog('<div class="combat-identity">'+unitThumb(u)+'<div><h2>Upgrade unit</h2><p>'+safe(G.unitTitle(u))+' → '+safe(q.name)+'</p></div></div><p>Attack '+old.attack+' → '+next.attack+' · Defence '+old.defense+' → '+next.defense+' · Range '+old.range+' → '+next.range+'</p><p>Keep experience and health. '+(u.variant?'This replaces the historic signature unit with a standard unit. ':'')+'Costs '+q.cost+' gold and all remaining movement.'+(!q.atCity?' Return to a friendly city first.':'')+'</p><button class="choice" data-do="upgrade-unit" '+(!q.ready?'disabled':'')+'><span>Upgrade to '+safe(q.name)+'</span><span>'+resourceIcon('gold')+' '+q.cost+'</span></button>');
}
function riverTileNote(tile){if(G.riverChannel(tile)){const cost=G.travelCostReader(engine,state,map)(tile.i,tile.i);return (cost===1?'Bridge crossing · 1 move':'Shallow ford · '+cost+' moves')+' · riverbank farms +1 food'}return G.riverBank(tile)?'Riverbank farms +1 food':''}
// Hostile inspection is ephemeral, charted-only and deliberately separate
// from an attack order. It never changes the save, wakes a unit or moves it.
function inspectedFrontier(){
 return frontierInspectionTarget(state,frontierInspection,{branch:archive.active,screen:tab,selected,unit:unitId,snapshot:snapshotPreview});
}
function frontierCandidate(q){
 if(!q||thinking||autoRunning||state.victory)return null;
 // Keep persistent automatic, waiting and fortified units out of this
 // shortcut; their current standing orders remain the player's choice.
 const w=waits(),g=geo();return nearestFrontierUnit(state.units,q,{distance:g.distance,range:u=>G.MILITARY[u.type].range,ready:u=>G.isMilitary(u)&&manualMoveReady(u)&&!w.has(u.id)});
}
function frontierRiskText(u){
 const q=G.frontierPressureRisk(engine,state,map,u);
 return q?(q.armed?q.name+(q.volley?' · arrow volley':'')+' · '+q.damage+' HP lost next turn'+(q.damage>=q.hp?' · fatal':'')+'. Move away.':q.name+(q.volley?' · archers in range':' nearby')+' · warning first, then '+q.damage+' HP/turn if you stay.'):''
}
function frontierInspectionHtml(q){
 const d=G.frontierType(q),candidate=frontierCandidate(q),food=state.cities.length?d.food:0,dist=candidate?geo().distance(candidate.tile,q.tile):0;
 return '<section class="frontier-inspection"><div class="selection-line"><img class="picture-card" src="art/'+d.file+'" width="44" height="44" alt=""><div class="identity"><strong>'+safe(d.name)+'</strong><small>'+q.hp+'/'+d.maxHP+' HP · '+(state.frontierPressure===1?'Danger nearby':'Territorial')+' · '+safe(G.TERRAIN[map[q.tile].terrain][0])+'</small></div></div><div class="action-note">Clear with a military unit · '+d.gold+' gold'+(food?' · '+food+' food':'')+' reward'+(G.frontierGuideAvailable(state,q,map)?' · Trail guide joins':'')+'</div>'+caravanRescueHtml(state,q.id)+(state.frontierPressure===1?'<small class="frontier-pressure-note">'+safe(G.frontierThreatDescription(state,q))+'</small>':'')+(candidate?'<div class="quick-actions">'+quick('units','Select '+safe(G.unitTitle(candidate)),'frontier-select-unit','data-id="'+candidate.id+'"','recommended')+'</div><small class="action-note">'+dist+' '+(dist===1?'hex':'hexes')+' away · no order until you choose</small>':'<small class="action-note">No ready manual military unit. Select or wake one when ready.</small>')+'</section>';
}
function selectFrontierAttacker(id){
 const q=inspectedFrontier(),u=frontierCandidate(q);if(!q||!u||u.id!==id||mapView.isAnimating())return;
 chooseUnit(u.id);enterBattleFocus(getUnit(),q.tile,{id:q.id,rival:-1,kind:'hostile'});
}
function renderOrders(nextOrder=null){
 const focus=focusedBattle();if(focus)return inlineBattleHtml(focus);const frontier=inspectedFrontier();if(frontier)return frontierInspectionHtml(frontier);
 const k=selected>=0?selected:G.originTile(state),u=getUnit(),c=resourceSelection===k?null:state.cities.find(x=>x.tile===k),known=state.explored.includes(k),tile=map[k];
 const pressure=u?frontierRiskText(u):'',retreat=u&&state.frontierTactics===1&&!snapshotPreview&&G.frontierWithdrawal(engine,state,map,u),withdraw=retreat?quick('move','Withdraw','frontier-retreat','data-tile="'+retreat.tile+'" aria-label="Withdraw to a hex outside known frontier danger"','recommended'):'';
 const atlasShortcut=atlasStackShortcut(state,k,u?.id),cycleShortcut=atlasShortcut||'<button class="next-unit" data-do="cycle-unit" aria-label="Next unit" title="Next unit">'+glyph('next')+'</button>';
 const pass=known&&state.mountainPass===1&&tile.terrain==='mountain'&&[...state.cities,...state.rivals.flatMap(r=>r.cities)].some(c=>c.passTile===k&&c.buildings.includes('mountain-pass')),terrain=known?(pass?'Mountain Pass':safe(G.TERRAIN[tile.terrain][0])+(G.riverChannel(tile)?' · River':G.riverBank(tile)?' · Riverbank':'')):'Uncharted land',ready=readyUnits();
 if(u&&u.type==='traveler'){
  const {showRow:gateAction,status:idleGate}=atlasMapGate(engine,state,map),ruin=nearbyRuinAction(state),hasGateAction=gateAction&&!ruin,adventuring=atlasExploring(u),adventureText=atlasAdventureText(engine,state,map,u),gateDecision=atlasNextAction(engine,state,map,u),mainGate=nextOrder?.kind==='unit'&&nextOrder.id===u.id&&['enter','awaken'].includes(gateDecision.kind);
  return '<div class="selection-line hero-selection">'+unitThumb(u)+'<div class="identity"><strong>Atlas Jackson</strong><small>'+u.mp+'/'+G.movement(u)+' moves · '+G.health(u)+' HP'+(G.standingFortified(u)?' · Fortified':u.held?' · Resting':'')+'</small>'+(pressure?'<small class="frontier-pressure-note">'+safe(pressure)+'</small>':'')+'</div>'+(state.units.some(v=>v.id!==u.id&&v.tile===u.tile)?cycleShortcut:'')+'</div><div class="quick-actions hero-actions">'+(withdraw||(G.resting(u)?quick('move','Wake','wake','','recommended'):u.mp?quick('move',moving?'Cancel':'Move','move',moving?'aria-label="Cancel movement"':'',moving?'active':''):''))+(gearTreeMode(state)?'':quick('kit','Gear','atlas-pack'))+quick('more','More','hero-orders','',G.heroCommandOrder(engine,state,map,auto.focus)?'recommended':'')+(mainGate&&gateDecision.kind==='enter'?'':quick('auto',atlasExploring(u)?'Pause auto':'Auto explore','atlas-adventure','aria-pressed="'+String(adventuring)+'"',adventuring?'active':'recommended',state.landing))+'</div>'+(ruin?atlasRuinRow(ruin):hasGateAction?atlasCompactJourney(engine,state,map,null,{suppressStep:mainGate}):'<small class="atlas-gate-note">'+safe(adventureText||idleGate)+'</small>')
 }
 if(u?.type==='field-physician'){const care=G.fieldPhysicianOffer(state,map,u,undefined,engine),note=care.target?'Standing care · '+G.unitTitle(care.target)+' +'+care.gain+' HP next turn.':care.reason;return '<div class="selection-line">'+unitThumb(u)+'<div class="identity"><strong>Field physician</strong><small>'+u.mp+'/'+G.movement(u)+' moves · '+terrain+' · Noncombat</small></div>'+cycleShortcut+'</div><div class="quick-actions">'+(withdraw||(u.held?quick('wait','Wake','wake'):quick('move',moving?'Inspect':'Move','move','','',!u.mp)))+quick('units','Units','unit-list')+'</div><div class="action-note">'+safe(pressure||note)+'</div>'}
 if(u){
  const disabled=!u.mp,hasAttack=G.isMilitary(u)&&G.combatTargets(state,u).length>0,setupAttack=!hasAttack&&G.isMilitary(u)&&!disabled&&setupOptions(u).length>0,own=G.owners(state)[u.tile],dry=!['water','mountain'].includes(map[u.tile].terrain),canSettle=!G.settlementReason(state,map,u.tile),settleHint=u.type==='settler'?settlementRecommendation(engine,state,map,u,auto.focus):null,canImprove=!!u.mp&&dry&&own===0&&!state.improvements[u.tile];const buildChoices=u.type==='builder'&&canImprove?G.improvementPreviews(engine,state,map,u.tile):[],improvement=buildChoices[0]?improvementDisplay(buildChoices[0]):null;let note=improvement?improvement.name+' · '+improvement.benefit+(improvement.connects?' · Connects resource':'')+(buildChoices.length>1?' · <button class="quiet-action land-choice" data-do="build-options" data-id="'+u.id+'">Other choices</button>':' · uses remaining movement.'):u.type==='settler'&&settleHint?(settleHint.blocked?'Route blocked · choose another site.':(settleHint.traveling?'Travelling to ':'Recommended site · ')+safe(G.TERRAIN[map[settleHint.tile].terrain][0])+' · '+settleHint.cost+' moves · nearby '+settleHint.food+' food / '+settleHint.production+' production'+(settleHint.coastal?' · Coast':'')+(settleHint.traveling?' · stops at the site.':'')):u.type==='settler'&&u.settlementArrived&&canSettle?'Site reached · found your city.':nextOrder?.kind==='guard'&&nextOrder.id===u.id?'Guard here · stays on defence until woken.':moving?'':u.type==='settler'&&!canSettle?'Explore farther for a known settlement site.':u.type==='builder'&&!canImprove&&u.mp?'Choose unimproved land within your border.':G.standingFortified(u)?'Guards until woken.':G.isMilitary(u)&&!u.held&&u.mp&&!hasAttack?'Fortify to guard and skip future orders.':'';
  if(u.type==='settler'&&G.riverChannel(map[u.tile]))note='Found on a dry riverbank, not in the channel.';
  if(u.type==='settler'&&state.landing&&state.foundingCouncil===1&&canSettle)note=foundingBonusPrompt(G,u.id);
  if(pressure)note='<span class="frontier-pressure-note">'+safe(pressure)+'</span>';
  return '<div class="selection-line">'+unitThumb(u)+'<div class="identity"><strong>'+(G.travelerStatus(state).anchor?.id===u.id?(u.type==='traveler'?'Atlas Jackson':'Traveler'):G.unitTitle(u))+'</strong><small>'+u.mp+'/'+G.movement(u)+' moves · '+terrain+(G.companionOf(u)?' · '+safe(G.companionOf(u).role)+' · '+safe(unityText(G.companionPerk(u,engine))):'')+(G.isMilitary(u)?' · '+G.health(u)+' HP · '+veteranInfo(u)+supportInfo(u)+(G.fieldworkCover(state,u,engine)?' · Fort +'+G.fieldworkCover(state,u,engine)+' cover':''):G.health(u)<100?' · '+G.health(u)+' HP':'')+(G.standingFortified(u)?' · Fortified':u.held?' · Waiting':isAutoAssigned(u)?(auto.runOnNext?' · Auto':' · Auto paused'):waits().has(u.id)?' · Skip this turn':'')+'</small></div>'+cycleShortcut+'</div><div class="quick-actions">'+(withdraw||quick('move',moving?'Inspect':'Move','move','',moving?'active':(!disabled&&!u.held?'recommended':''),disabled))+(u.type==='settler'?(settleHint?.traveling?quick('settle','Cancel route','settlement-stop'):canSettle?quick('settle','Found city','settle','','recommended'):settleHint?quick('settle','Go to site','settlement-go','data-tile="'+settleHint.tile+'"','recommended',!settleHint.canGo):quick('settle','Found city','settle','','',true)):u.type==='builder'?quick('improve',improvement?'Build '+improvement.name.toLowerCase():'Build','improve','',improvement?'recommended':'',!improvement):G.isMilitary(u)?quick('attack',hasAttack?'Attack':setupAttack?'Set up':'Attack','combat',setupAttack?'aria-label="Set up attack"':'',(hasAttack||setupAttack)&&!G.resting(u)?'recommended':'',!hasAttack&&!setupAttack)+(G.standingFortified(u)?quick('fortify','Wake','wake'):quick('fortify','Fortify','fortify','',!hasAttack&&!u.held&&u.mp?'recommended':'',!u.mp||u.held)):'')+ (G.isMilitary(u)&&G.upgradeOffer(engine,state,u)?quick('production','Upgrade','upgrade-menu','','',false):'')+(['scout','builder'].includes(u.type)?quick('auto',isAutoUnit(u)?'Auto ON':u.held&&isAutoUnit({...u,held:false})?'Auto paused':'Auto OFF','unit-auto-toggle','aria-pressed="'+isAutoUnit(u)+'"',isAutoUnit(u)?'active':''):'')+(u.type==='traveler'&&G.nearbyGates(state,map).length?quick('kit','Awaken','attune-gate','','recommended',!u.mp):'')+(u.type==='traveler'?quick('auto','Rally','rally','','',!u.mp||u.rallied):'')+(G.travelerStatus(state).anchor?.id===u.id?quick('kit','Kit '+G.travelerStatus(state).charge,'traveler-kit'):'')+(u.held?quick('wait','Wake','wake','','recommended'):(u.mp||isAutoUnit(u))&&!G.resting(u)?quick('wait','Wait','wait-selected'):quick('units','Units','unit-list'))+'</div>'+promotionButton(u)+(G.companionOf(u)?'<div class="action-note">'+safe(unityText(G.companionJourneyText(u,engine)))+'</div>':'')+(note?'<div class="action-note">'+note+'</div>':'')
 }
 if(c){const e=cityEconomy(c),facts=citySelectionFacts(engine,state,map,c,e);if(!facts.hasProject&&!facts.blocked&&buildingsModeQuiet(c))Object.assign(facts,{title:'Buildings only',detail:'Governor waits for a building'});return citySelectionHtml(facts,{yieldHtml:yieldStrip([e.food,e.prod,e.gold,e.science],true),governorHtml:quick('city','Governor','city-governor','data-id="'+c.id+'"'),atlasShortcut})}
 let y=known?G.yields(engine,state,map,k):null,resource=known?RESOURCES[tile.resource]:null,improvement=known?G.IMPROVEMENT_NAMES[state.improvements[k]]:null;
 if(known&&tile.site)return '<div class="selection-line gate-selection"><div class="identity"><strong>Ancient gate · '+terrain+'</strong><small>'+(resource?safe(resource.name)+(improvement?' · '+safe(improvement):''):'No resource deposit')+'</small></div>'+cycleShortcut+'</div>'+yieldStrip(y)+atlasCompactJourney(engine,state,map,k);
 const supplyStatus=resource?(G.owners(state)[k]===0?(G.resourceConnected(state,map,k)?'Connected to supply network':tile.resource==='fish'?'Settle a city one hex away to connect':'Improve this deposit to connect it'):'Outside your territory'):'';
 return '<div class="selection-line">'+(resource?mapResourceIcon(tile.resource):'')+'<div class="identity"><strong>'+ (resource?safe(resource.name)+' · '+terrain:terrain)+'</strong><small>'+(resource?safe(resource.benefit)+(improvement?' · '+safe(improvement):'')+' · '+safe(supplyStatus):known?(pass?'Domestic trade only · units cannot cross':improvement?safe(improvement)+(state.fieldworks===1&&state.improvements[k]==='fort'?' · +'+G.fortCoverValue(engine)+' military cover · no extra yields':''):'Tap a unit, city or resource'):'Explore to reveal this area')+'</small></div>'+cycleShortcut+'</div>'+(known&&riverTileNote(tile)?'<small class="action-note">'+safe(riverTileNote(tile))+'</small>':'')+(y?yieldStrip(y):'')+'<div class="quick-actions">'+quick('units','Units','unit-list')+'</div>'
}
let presentationEconomy=null;
function economyView(){
 if(presentationEconomy?.state!==state||presentationEconomy?.map!==map)presentationEconomy=G.economyView(engine,state,map);
 return presentationEconomy
}
function cityEconomy(c){return economyView().get(c)}
function goldenAgeCard(){
 const a=G.goldenAgeStatus(state),known=new Set(a.known);
 const summary=a.remaining?'Golden age · '+a.remaining+' turns':'Golden ages · '+known.size+'/'+Object.keys(G.GOLDEN_MILESTONES).length;
 return '<details class="arrival-compact golden-age-card'+(a.remaining?' active-age':'')+'"><summary>'+safe(summary)+'</summary><p>Complete milestones to earn five turns of +1 production and +1 science in each city. Further milestones extend the age, up to ten turns ahead.</p><div class="worked-tiles">'+Object.entries(G.GOLDEN_MILESTONES).map(([k,v])=>'<div class="worked-tile"><span>'+safe(v)+'</span><small>'+ (known.has(k)?'Achieved':'Open')+'</small></div>').join('')+'</div></details>'
}
function resourceNetworkCard(own){
 const stocks=G.resourceStocks(state,map,own),local=stocks[0],partnerOffers=state.rivals.flatMap((r,j)=>G.activeTreaty(r)&&G.treatyKind(r)==='resources'?[G.supplyFacts(state,map,j,own,stocks)]:[]).filter(Boolean),
 imported=new Set(partnerOffers.flatMap(q=>[...q.imports,...q.shared]));
 return '<details class="arrival-compact supply-card"><summary>Supply network · '+local.filter(n=>n>0).length+'/4 connected'+(imported.size?' · '+imported.size+' imported':'')+'</summary><p>Connect grain with farms, ore with mines, gems with trading posts. Fish are connected by adjacent coastal cities. Resource accords exchange missing supplies automatically, without inventory orders.</p><div class="worked-tiles">'+G.SUPPLY_TYPES.map((k,i)=>'<div class="worked-tile supply-row"><span>'+mapResourceIcon(k)+' '+safe(RESOURCES[k].name)+'</span><small>'+(local[i]?local[i]+' connected':imported.has(k)?'Imported':'Not connected')+'</small></div>').join('')+'</div></details>'
}
function domesticNetworkCard(network){
 const routes=network.routes,bonus=state.cities.reduce((sum,c)=>{const q=G.domesticBonus(engine,network,c);return sum.map((v,i)=>v+q[i])},[0,0,0,0]);
 return '<details class="arrival-compact domestic-card"><summary>Domestic trade · '+routes.length+' '+(routes.length===1?'route':'routes')+(routes.length?' · '+deltaLine(bonus):'')+'</summary><p>Markets connect cities by road ('+G.marketRoadLimit(state)+' hexes); a completed railway extends land links to 9 and adds production. Two harbors connect across known neutral or owned water (10 hexes), or 16 with a lighthouse. Sea trade earns more gold. No separate merchant orders. Select a city on the map to see its routes.</p>'+(!routes.length?'<p class="small-note">No connected city routes yet.</p>':'<div class="worked-tiles">'+routes.map(r=>{const a=state.cities.find(c=>c.id===r.from),b=state.cities.find(c=>c.id===r.to);return '<div class="worked-tile domestic-row"><span><strong>'+safe(a.name)+' ↔ '+safe(b.name)+'</strong><small>'+r.length+' hexes · '+(r.kind==='sea'?'Sea lane':r.kind==='rail'?'Railway':'Road')+(state.mountainPass===1&&r.tiles.some(t=>state.cities.some(c=>c.passTile===t&&c.buildings.includes('mountain-pass')))?' · Mountain Pass':'')+'</small></span><button class="quiet-action" data-do="choose-city" data-id="'+a.id+'">Locate</button></div>'}).join('')+'</div>')+'</details>';
}
function cityPriorityControls(c,e,active){
 const current=c.workPolicy||'balanced',role=G.cityDistrict(c),bonus=role?G.districtBonus(engine,state,c,e.worked):null;
 const deltaText=values=>values.map((v,i)=>v?'<span>'+resourceIcon(['food','production','gold','science'][i])+' '+(v>0?'+':'')+v+'</span>':'').filter(Boolean).join(' ');
 let options=Object.entries(G.WORK_POLICIES).map(([key,q])=>{
  const preview=active?economyView().priority(c,key):null;
  const detail=preview?deltaText(preview.delta):'';
  return '<button data-do="work-policy" data-id="'+c.id+'" data-key="'+key+'" aria-pressed="'+(current===key)+'">'+safe(q.name)+(detail?'<small class="policy-delta">'+detail+'</small>':'')+'</button>';
 }).join('');
 return (role?'<div class="district-summary"><span class="district-art" style="background-position:'+((role.art%2)*100)+'% '+(Math.floor(role.art/2)*100)+'%"></span><div><strong>'+safe(role.district)+'</strong><small>'+deltaText(bonus)+' per turn from specialization · '+(c.workPolicyAuto?(citySettings(activeAuto(),c).focus==='balanced'?'Governor · local economy':'Governor'):'Manual')+'</small></div></div>':'<p class="small-note">At 3 population, Food, Industry, Trade or Science plus its matching building creates a specialist quarter.</p>')+'<div class="city-policy">'+options+'</div>'+(c.workPolicy&&!c.workPolicyAuto&&citySettings(activeAuto(),c).production&&!citySettings(activeAuto(),c).buildingsOnly?'<button class="quiet-action" data-do="work-policy" data-id="'+c.id+'" data-key="auto">Let governor choose</button>':'');
}
let idleCityCursor=null;
function cityQuickAdvice(c){
 return snapshotPreview?null:idleProjectShortcut(engine,state,map,c,{focus:citySettings(activeAuto(),c).focus,view:economyView(),waiting:buildingsModeQuiet(c)})
}
function renderCities(){
 const openEconomies=new Set([...sheet.querySelectorAll('.city-details[open][data-city]')].map(e=>e.dataset.city));
 const ageActive=G.goldenAgeStatus(state).remaining>0,total=state.cities.length,own=economyView().owner,idle=state.cities.filter(idleCityNotice).length,delegated=state.cities.filter(c=>buildingsModeQuiet(c)&&(!c.project||!G.availableProject(state,c,c.project,map))).length,allCities=state.cities.map(c=>({c,e:cityEconomy(c)}));
 const firstIdle=state.cities.filter(c=>!c.project&&!G.queuedProjects(c).length&&!G.repeatingProject(c)&&idleCityNotice(c)).sort((a,b)=>a.id-b.id)[0],quickAdvice=firstIdle?cityQuickAdvice(firstIdle):null;
 const yields=allCities.reduce((a,{e})=>({food:a.food+e.food,prod:a.prod+e.prod,gold:a.gold+e.gold,science:a.science+e.science}),{food:0,prod:0,gold:0,science:0});
 let html='<div class="title-row"><h2>Cities</h2><span class="badge '+(idle?'gold':'teal')+'">'+(idle?idle+' idle':delegated?(total-delegated)+' producing · '+delegated+' Auto':total+' producing')+'</span></div><div class="city-overview">'+econLine(yields)+'<small>Combined city yields / turn</small></div>'+(quickAdvice?'<button class="choice city-idle-recommend" data-do="idle-recommend" data-id="'+firstIdle.id+'" data-project="'+safe(quickAdvice.key)+'"><span><strong>'+safe(quickAdvice.title)+' · '+safe(firstIdle.name)+'</strong><small>'+safe(quickAdvice.reason)+' · '+safe(timeText(quickAdvice.eta))+'</small></span><span>Start ›</span></button>':idle?'<button class="choice" data-do="next-idle-city"><span>Next idle city</span><span>'+idle+' ›</span></button>':'')+bulkButton('rush')+(ageActive?goldenAgeCard():'')+harvestCard(engine,state)+romanCard(engine,state)+rebuildCard(G,engine,state,map);
 const quest=G.arrivalQuest(state,map);if(quest&&!quest.claimed)html+='<details class="arrival-compact"><summary>'+safe(quest.title)+' · optional objective</summary><p>'+safe(quest.objective)+'</p><small>+6 gold · +3 science</small></details>';
 for(const {c,e} of allCities.sort((a,b)=>Number(!!a.c.project)-Number(!!b.c.project)||a.c.id-b.c.id)){
  const p=c.project&&(!buildingsModeQuiet(c)||G.availableProject(state,c,c.project,map)||G.urbanBlockedProject(state,c,c.project,map))&&G.PROJECTS[c.project],active=c.id===cityId||total===1,calling=callingSummary(c),growth=cityGrowthLabel(engine,state,c,e.food),eta=p&&p.type!=='program'&&!G.urbanBlockedProject(state,c,c.project,map)?G.projectEstimate(engine,c.production,e.prod,G.projectCost(engine,state,c.project)):null,work=G.WORK_POLICIES[c.workPolicy||'balanced'],next=G.nextGrowth(engine,c,e.food,state);
  html+='<article class="city-card '+(active?'selected':'')+'"><div class="city-head"><span class="icon">'+glyph('city')+'</span><button class="city-name-editor" type="button" '+(state.victory||snapshotPreview?'disabled ':'')+'data-do="rename-city" data-id="'+c.id+'" aria-label="Rename '+safe(c.name)+'"><span class="city-name-text">'+safe(c.name)+(state.victory||snapshotPreview?'':' <span class="city-name-pencil" aria-hidden="true">✎</span>')+'</span><small title="Estimated at the current food yield">'+c.pop+' population · '+growth+(calling?' · '+safe(G.PROJECTS[calling.key].name)+' ('+calling.status.toLowerCase()+')':'')+'</small></button><button class="quiet-action" data-do="choose-city" data-id="'+c.id+'">Locate</button></div>'+econLine(e);
  html+='<div class="city-progress"><div><small>Production · +'+e.prod+'/turn</small><strong>'+(p?safe(G.projectTitle(state,c.project)):buildingsModeQuiet(c)?'Buildings only · waiting':'Choose production')+'</strong><div class="city-metric">'+resourceIcon('production')+' '+c.production+(p?.type==='program'?' stored · '+safe(programRateText(e.program)):p?'/'+G.projectCost(engine,state,c.project)+' · '+(G.urbanBlockedProject(state,c,c.project,map)?'Needs space':timeText(eta)):' stored')+'</div>'+(p&&p.type!=='program'?progress(c.production,G.projectCost(engine,state,c.project),'gold'):'')+(G.repeatingProject(c)?'<div class="city-metric">↻ Repeat '+safe(G.projectTitle(state,G.repeatingProject(c)))+(p?.type==='program'?' · paused':'')+'</div>':'')+(G.queuedProjects(c).length?'<div class="city-metric">'+(p?.type==='program'?'Paused: ':'Next: ')+safe(G.projectTitle(state,G.queuedProjects(c)[0]))+' · '+G.queuedProjects(c).length+' queued</div>':'')+'</div><div><small>Population &amp; food</small><strong>'+resourceIcon('food')+' '+c.food+' stored</strong><p class="city-metric">'+(c.pop>=12?'Mature city · reserve '+next[1]+'/68':next[0]>c.pop?'New population '+next[0]:'Reserve next turn '+next[1])+' · '+e.worked.length+' hexes</p></div></div>';
  html+='<div class="actions city-actions"><button data-do="project-dialog" data-id="'+c.id+'" class="primary">'+(p?'Production':'Choose project')+'</button>'+'<button data-do="city-governor" data-id="'+c.id+'">Governor / Advisor</button>'+(p&&G.rushPrice(engine,state,c)>0?'<button data-do="rush" data-id="'+c.id+'" '+(state.gold<G.rushPrice(engine,state,c)?'disabled':'')+'>Rush '+G.rushPrice(engine,state,c)+' '+resourceIcon('gold')+'</button>':'')+'</div>';
  html+='<details class="city-details" data-city="'+c.id+'" '+(openEconomies.has(String(c.id))?'open':'')+'><summary>Economy · '+safe(work?.name||'Balanced')+' priority</summary>'+cityPriorityControls(c,e,active)+'<div class="worked-tiles">'+e.worked.map(k=>{const v=G.yields(engine,state,map,k);return '<div class="worked-tile"><span>'+safe(k===c.tile?'City centre':G.TERRAIN[map[k].terrain][0])+(state.improvements[k]?' · '+safe(G.IMPROVEMENT_NAMES[state.improvements[k]]):'')+'</span><small>'+resourceIcon('food')+' '+v[0]+' '+resourceIcon('production')+' '+v[1]+' '+resourceIcon('gold')+' '+v[2]+'</small></div>'}).join('')+'</div><button class="choice worker-open" data-do="city-workers" data-id="'+c.id+'"><span>Manage worked land</span><small>'+G.pinnedTiles(state,map,c,own).length+' pinned</small></button>'+(c.buildings.length?'<p class="city-building-list">'+c.buildings.map(k=>safe(G.PROJECTS[k].name)).join(' · ')+'</p>':'')+'</details></article>'
 }
 const megas=state.cities.flatMap(c=>c.buildings.filter(p=>G.PROJECTS[p].type==='megaproject'));
 return html+'<button class="choice city-megas" data-do="megas"><span>Megaprojects<small>'+megas.length+' completed</small></span><span>›</span></button>'+domesticNetworkCard(economyView().network)+resourceNetworkCard(own)+(!ageActive?goldenAgeCard():'')
}
function renderResearch(){
 const gateRate=G.gateScience(state,engine),rate=state.cities.reduce((n,c)=>n+cityEconomy(c).science,gateRate+G.equipmentScience(state,engine)),t=G.techCatalog(state).find(q=>q.id===state.research),known=G.techCatalog(state).filter(q=>state.techs.includes(q.id)),queue=G.queuedResearch(state).filter(id=>!state.techs.includes(id)),available=G.techCatalog(state).filter(q=>q.id!==state.research&&G.availableTech(state,q));
 // Fast, shared Sprout strategy ranking (including earned inspirations).
 // Forecasting city development would make the everyday selector expensive.
 const recommended=!t&&!researchPlanning?chooseDevelopment(engine,state,map,researchChoices(engine,available),{focus:auto.focus,horizon:0}).choice?.key:null;
 available.sort((a,b)=>Number(b.id===recommended)-Number(a.id===recommended)||G.researchQuote(engine,state,b).saving-G.researchQuote(engine,state,a).saving);
 function row(q,done=false){
  const avail=G.availableTech(state,q),quote=G.researchQuote(engine,state,q),estimate=G.researchEstimate(state.science,rate,quote.cost),path=researchPlanning?G.researchPath(state,q.id):[],planned=queue.includes(q.id),enabled=!done&&(researchPlanning?!!path?.length:avail),planETA=researchPlanning&&path?.length?G.researchPlanForecast(engine,state,rate,path).at(-1):null;
  return compactTechRow({tech:q,picture:techPicture(q.id,techIcon(q.id)),costIcon:resourceIcon('science'),done,enabled,planning:researchPlanning,planned,recommended:q.id===recommended,requirements:!avail&&!done?unmetRequirements(q,state.techs,G.techCatalog(state)):[],route:researchPlanning&&path?.length>1?path.slice(0,-1).map(id=>G.techCatalog(state).find(t=>t.id===id).name):[],cost:quote.cost,time:researchPlanning?(planETA?.turns?'~'+planETA.turns+' turns':'No date'):timeText(estimate),accessibleTime:atCurrentRate(estimate,timeText(estimate)),saving:quote.saving,objective:quote.objective,leads:G.techCatalog(state).filter(t=>!state.techs.includes(t.id)&&techRequirements(t).includes(q.id)).map(t=>t.name),unlocks:discoveryUnlocks(q,G.techCatalog(state),state.fieldCare===1?G.PROJECTS:priorProjectCatalog,k=>G.projectTitle(state,k))});
 }
 let active='';
 if(t){const quote=G.researchQuote(engine,state,t),estimate=G.researchEstimate(state.science,rate,quote.cost);active=activeResearchLine({tech:t,picture:techPicture(t.id,techIcon(t.id)),progress:progress(state.science,quote.cost,'blue'),time:timeText(estimate),remaining:Math.max(0,quote.cost-state.science),saving:quote.saving});}
 const choices=available.map(q=>row(q));
 const base={planning:researchPlanning,active,queueCount:queue.length,available:choices,knownAll:known.length===G.techCatalog(state).length,rateHint:rate>0?'Estimated at +'+rate+' science/turn':'No science income yet'};
 if(!researchPlanning)return researchScreenHtml(base);
 const eras=G.technologyEras(state),forecast=G.researchPlanForecast(engine,state,rate),locked=G.techCatalog(state).filter(q=>q.id!==state.research&&!state.techs.includes(q.id)&&!G.availableTech(state,q));
 const queueHtml=queue.length?'<section class="planned-orders research-plan"><div class="planned-head"><b>Research plan</b><button class="quiet-action" data-do="clear-research-plan">Clear plan</button></div>'+queue.map((id,i)=>{const q=G.techCatalog(state).find(t=>t.id===id),eta=forecast.find(t=>t.tech===id);return '<div class="planned-row"><span class="plan-number">'+(i+1)+'</span><span><strong>'+safe(q.name)+'</strong><small>'+(eta?.turns?'~'+eta.turns+' turns from now':'No date')+'</small></span><button data-do="remove-research-plan" data-tech="'+id+'" aria-label="Remove '+safe(q.name)+' and dependent plans">×</button></div>'}).join('')+'<p class="small-note">Discoveries start automatically. Removing prerequisites also removes dependent plans.</p></section>':'';
 const future=locked.length?'<details class="tech-group" open><summary>Future discoveries · '+locked.length+'</summary>'+eras.map(e=>{const list=locked.filter(q=>q.era===e.id);return list.length?'<h4 class="era-heading">'+safe(e.name)+'</h4>'+list.map(q=>row(q)).join(''):''}).join('')+'</details>':'';
 const knownHtml=known.length?'<details class="tech-group"><summary>Known discoveries · '+known.length+'</summary>'+known.map(q=>row(q,true)).join('')+'</details>':'';
 const eraProgress='<div class="research-era-lines" aria-label="Technology progress by era">'+eras.map(e=>'<div><small>'+safe(e.name)+'</small><span class="era-track"><i style="width:'+(e.total?100*e.known/e.total:0)+'%"></i></span><b>'+e.known+'/'+e.total+'</b></div>').join('')+'</div>';
 const currentDetails=t?(()=>{const quote=G.researchQuote(engine,state,t),opens=discoveryUnlocks(t,G.techCatalog(state),state.fieldCare===1?G.PROJECTS:priorProjectCatalog,k=>G.projectTitle(state,k));return '<p><strong>'+safe(t.name)+'</strong> · '+safe(t.desc)+'</p>'+(opens.length?'<p>Opens '+safe(opens.join(' · '))+'</p>':'')+(quote.objective?'<p>Inspiration: '+safe(quote.objective)+'</p>':'')})():'';
 const context=currentDetails+'<p>Earned inspirations reduce the cost of discoveries.</p>'+(gateRate?'<p>+'+gateRate+' science per turn from awakened gates'+(state.cities.some(c=>c.buildings.includes('observatory'))?' · Great Observatory doubles the yield':'')+'.</p>':'')+(G.equipmentScience(state,engine)?'<p>+'+G.equipmentScience(state,engine)+' science per turn from Atlas’s equipment.</p>':'')+'<p>Turn estimates use current science income.</p>';
 const focus=G.techCatalog(state).find(q=>q.id===researchFocus)||t||available[0]||known.at(-1)||G.techCatalog(state)[0],route=G.researchPath(state,focus.id)||[],quote=G.researchQuote(engine,state,focus),estimate=G.researchEstimate(state.science,rate,quote.cost),nextETA=G.researchPlanForecast(engine,state,rate,route).find(q=>q.tech===focus.id);
 const pathHtml=researchChartHtml({techs:G.techCatalog(state),focus:focus.id,known:state.techs,active:state.research,queue,available:new Set(available.map(q=>q.id)),picture:q=>techPicture(q.id,techIcon(q.id)),quote,costIcon:resourceIcon('science'),time:atCurrentRate(estimate,timeText(estimate)),route,forecast:nextETA?.turns!=null?'~'+nextETA.turns+' turns':'ETA unknown'});
 return researchScreenHtml({...base,queueHtml,future,known:knownHtml,eraProgress,context,pathHtml});
}

function arrivalDossier(){
 const story=G.arrivalQuest(state,map);if(!story)return '';
 return '<section class="arrival-dossier">'+arrivalArt(story)+'<div class="arrival-dossier-copy"><small>'+safe(G.formatYear(state.arrival.year))+' · '+safe(state.arrival.name)+'</small><h3>'+safe(story.title)+'</h3><p>'+safe(story.text)+'</p>'+(state.worldLaw?.version===1&&worldLawFor(state.worldLaw.id)?'<p><strong>World law:</strong> '+safe(worldLawFor(state.worldLaw.id).text)+'</p>':'')+'<div class="arrival-goal"><strong>'+(story.claimed?'Milestone complete':'Optional first objective')+'</strong><p>'+safe(story.objective)+'</p><small>'+(story.claimed?'Rewards received':'Reward: 6 gold · 3 science')+'</small></div></div></section>'
}
const VOICE_STORE=gameStorageKey('chrono-atlas-thoughts-v1');let atlasVoice=true;try{atlasVoice=localStorage.getItem(VOICE_STORE)!=='off'}catch{}
function atlasVoiceButton(){const note=atlasVoice&&latestThought(state,G);return '<button class="choice atlas-thought-link" data-do="atlas-journal"><span>Atlas’s journal'+(note?'<small>“'+safe(note.text)+'”</small>':'')+'</span><span>›</span></button>'}
function sanctuaryWorkshopAllowed(){return !archive.saga?.completed?.[archive.saga.active]?.packReceipt}
function sanctuaryHistory(){return Object.values(archive.saga?.worlds||{}).map(book=>G.current(book))}
function sanctuaryMenuHtml(){return sanctuaryHtml(state,{craftAllowed:sanctuaryWorkshopAllowed(),worldsmithProgress:worldsmithProgress(archive.saga?.completed),history:sanctuaryHistory(),gearTreeHtml:gearTreeHtml(archive)})}
function throneCollection(){return sanctuaryCollection(state,sanctuaryHistory())}
function throneGearMenu(key){const current=sanctuaryWorkshopAllowed()&&!gearTreeMode(state),collection=throneCollection();if(current&&equipmentMode(state)&&state.units.some(u=>u.type==='traveler')){const item=[...packItems(state),...stashItems(state)].find(x=>x.id===key);if(item){packSelected='slot:'+equipmentSlot(item);backpackMenu();return}}if(current&&state.units.some(u=>u.type==='traveler')&&collection.packed.some(q=>q.item.id===key)){packSelected=key;packMoving=false;backpackMenu();return}const progress=current&&archive.saga?sagaProgress(G,archive,map):null,html=throneGearDetailHtml(collection,key,{current,crossing:!!(progress?.complete&&progress.next)});if(html)dialog(html)}
function riverCharterJournalHtml(){
 const q=G.riverCharterView(engine,state,map);if(!q)return '';
 const steps=q.route?.length,detail=q.title+(Number.isInteger(steps)&&steps?' · '+steps+' known '+(steps===1?'hex':'hexes'):'');
 return '<button class="choice" data-do="opening-detail" data-key="river-charter"><span><strong>The River Charter</strong><small>'+safe(detail)+'</small></span><span>›</span></button>';
}
function atlasJournalHtml(){return adventureJournal({debrief:expeditionDebriefHtml(archive),entries:journalThoughts(archive,G),voices:journalVoices(archive,G),turn:state.turn,voice:atlasVoice,quests:questJournalHtml(state.expeditions,state.turn,id=>G.DIMENSIONS.find(w=>w.id===id)?.name)+riverCharterJournalHtml(),arrival:arrivalDossier(),opening:openingHistory(),gallery:atlasGallery(),field:fieldJournal(),log:state.log,traveller:otherTravellerHtml(state,map)+museumRecordHtml(museumOffer(state))});}
function atlasGallery(){
 const moments=atlasMoments(state),chapters=projectChapters(state);if(!moments.length)return '';
 return '<details class="atlas-gallery"><summary>Atlas’s illustrated chronicle · '+moments.length+'/'+Object.keys(ATLAS_SCENES).length+'</summary>'+moments.map(k=>{const a=ATLAS_SCENES[k],chapter=chapters.find(q=>q.key===k)||(['domestic-commerce','domestic-rail'].includes(k)&&state.domesticTrade?{city:state.domesticTrade.from+' ↔ '+state.domesticTrade.to,turn:state.domesticTrade.turn}:k==='maritime-commerce'&&state.maritimeTrade?{city:state.maritimeTrade.from+' ↔ '+state.maritimeTrade.to,turn:state.maritimeTrade.turn}:k==='research-insight'&&Object.keys(state.researchInsights||{}).length?{city:G.techCatalog(state).find(t=>t.id===Object.keys(state.researchInsights)[0])?.name||'Research',turn:Object.values(state.researchInsights)[0].turn}:k==='companion-mastery'&&state.companionMoments?.length?{city:state.companionMoments[0].detail,turn:state.companionMoments[0].turn}:k==='hero-command'&&state.commandMoments?.length?{city:state.commandMoments[0].title,turn:state.commandMoments[0].turn}:null);return '<figure><img loading="lazy" src="art/'+a.file+'" alt="'+safe(a.title)+'"><figcaption>'+(chapter?'<small class="story-date">'+safe(chapter.city)+(chapter.turn?' · Turn '+chapter.turn:'')+'</small>':'')+'<strong>'+safe(a.title)+'</strong><p>'+safe(a.caption)+'</p></figcaption></figure>'}).join('')+'</details>'
}
function fieldJournal(){
 const notes=G.loreNotes(state);return '<details class="field-journal"><summary>Field journal · '+notes.length+' entries</summary>'+notes.map(n=>'<div class="journal-entry"><b>'+safe(n.title)+'</b><p>'+safe(n.text)+'</p></div>').join('')+'</details>'
}
let packSelected='',packMoving=false;
function backpackMenu(){
 if(gearTreeMode(state)){dialog(sanctuaryMenuHtml());return}
 const items=packItems(state);
 if(!items.some(x=>x.id===packSelected)&&!(equipmentMode(state)&&packSelected.startsWith('slot:'))){packSelected=equipmentMode(state)?'slot:head':items[0]?.id||'';packMoving=false}
 dialog(backpackHtml(G,state,{selected:packSelected,moving:packMoving,engine,map,craftAllowed:sanctuaryWorkshopAllowed()}));
 bindPackDrag(dlg.querySelector('.pack-grid'),state,(key,x,y)=>{
  if(act({type:'gear-move',key,x,y})){packSelected=key;packMoving=false;const scroll=$('dialog-content').scrollTop;backpackMenu();$('dialog-content').scrollTop=scroll;}
 });
}
function usePackedGear(key){
 const item=packItems(state).find(x=>x.id===key);if(!item)return;
 if(item.type==='patternwheel'){
  const offer=gearOffer(G,state,item,{engine,map});if(!offer.ready)return;
  if(offer.targets.length>1){const hero=state.units.find(q=>q.type==='traveler');dialog('<h2>Apprentice’s pattern wheel</h2><p>Build here · one charge and one Atlas move.</p>'+offer.targets.map(improvementDisplay).map(v=>'<button class="choice" data-do="pattern-target" data-key="'+safe(key)+'" data-kind="'+safe(v.kind)+'"><span class="land-row">'+landThumb(v.kind,map[hero.tile])+'<span><strong>'+safe(v.name)+'</strong><small>'+safe(v.benefit)+(v.connects?' · Connects resource':'')+'</small></span></span><span>Build ›</span></button>').join('')+'<button class="choice" data-do="atlas-pack">Back to backpack</button>');return}
  if(act({type:'gear-use',key,kind:offer.targets[0].kind})){backpackMenu();toast(state.log[0]?.text||'Improvement built.')}return;
 }
 if(item.type==='pulse'){const h=pulseTargetHtml(G,state,key);if(h)dialog(h);return}
 if(travellingForge(item)){const offer=gearOffer(G,state,item);if(!offer.ready)return;if(offer.targets.length>1){const h=travellingForgeHtml(G,state,key);if(h)dialog(h);return}if(act({type:'gear-use',key,target:offer.targets[0].id})){backpackMenu();toast(state.log[0]?.text||'Gear used.')}return}
 if(item.type==='hourglass'){const offer=gearOffer(G,state,item);if(!offer.ready)return;if(offer.targets.length>1){const h=courierTargetHtml(G,state,key);if(h)dialog(h);return}if(act({type:'gear-use',key,target:offer.targets[0].id})){backpackMenu();toast(state.log[0]?.text||'Gear used.')}return}
 if(act({type:'gear-use',key})){backpackMenu();toast(state.log[0]?.text||'Gear used.')}
}
function travelerKit(){
 const t=G.travelerStatus(state),recharge=G.relicRechargeQuote(state),wounded=state.units.filter(u=>G.isMilitary(u)&&G.health(u)<100&&geo().distance(u.tile,t.tile)<=2),effects=G.relicGadgetEffects(engine,state),availableSurvey=geo().around(t.tile,effects.survey).some(k=>!state.explored.includes(k));
 return '<section class="traveler-kit"><div class="kit-intro"><div class="gear-icon portrait" aria-hidden="true"></div><div><div class="title-row"><h3>Relic satchel</h3><span class="badge gold">'+t.charge+'/'+t.max+' charge</span></div><p>The gate left Atlas with three mysterious relics. Their power is limited. '+(t.anchor?'Atlas Jackson carries it.':'The kit is back at your capital.')+'</p></div></div>'+packEntry(state)+'<div class="battery" aria-label="'+t.charge+' of '+t.max+' relic charges">'+Array.from({length:t.max},(_,i)=>'<i class="'+(i<t.charge?'charged':'')+'"></i>').join('')+'</div><div class="kit-actions">'+['survey','archive','medkit'].map(k=>{const g=G.GADGETS[k],desc=k==='survey'?'Reveal unexplored land within '+effects.survey+' hexes.':k==='archive'?'Extract '+effects.archive+' science.':'Restore up to '+effects.heal+' HP to a friendly unit within two hexes.',disabled=t.charge<g.cost||state.victory||(k==='survey'&&!availableSurvey)||(k==='medkit'&&!wounded.length);return '<button class="choice" data-do="gadget" data-mode="'+k+'" '+(disabled?'disabled':'')+'><span class="gear-copy"><i class="gear-icon '+k+'" aria-hidden="true"></i><span>'+g.name+'<small>'+desc+'</small></span></span><span>'+g.cost+' charge</span></button>'}).join('')+'</div>'+(state.techs.includes('electricity')?'<button class="choice" data-do="recharge" '+(!recharge.ready?'disabled':'')+'><span>Recharge relics<small>'+safe(recharge.ready?'Restore '+recharge.gain+' '+(recharge.gain===1?'charge':'charges')+' · Next paid recharge turn '+(state.turn+5):recharge.reason)+'</small></span><span>'+recharge.cost+' gold</span></button>':'<p class="small-note">Later discoveries can renew relic power.</p>')+ '<h3>Ancient gateways · '+(state.attunedGates||[]).length+'/'+G.knownGates(state,map).length+'</h3><p>Bring Atlas next to a discovered ruin and awaken it for 4 science and up to '+effects.gateCharge+' relic charges. Each gate awakens once. Awakened gates also contribute +1 science per turn (maximum +4).</p><div class="gate-resonance">'+resourceIcon('science')+' Gate resonance: +'+G.gateScience(state,engine)+' per turn</div>'+G.knownGates(state,map).map(g=>{const [x,y]=geo().xy(g.tile);return '<button class="choice" data-do="locate-gate" data-id="'+g.tile+'"><span>Ruins '+(x+1)+', '+(y+1)+'</span><span>'+(g.attuned?'Awakened':'Dormant')+'</span></button>'}).join('')+expeditionJournal()+'</section>'
}
function gadgetMenu(kind){
 const effects=G.relicGadgetEffects(engine,state);if(kind==='medkit'){const t=G.travelerStatus(state);dialog('<h2>Healing relic</h2><p>Restore '+effects.heal+' HP for one charge.</p>'+state.units.filter(u=>G.isMilitary(u)&&G.health(u)<100&&geo().distance(u.tile,t.tile)<=2).map(u=>'<button class="choice" data-do="use-medkit" data-id="'+u.id+'"><span>'+safe(G.unitTitle(u))+'</span><span>'+G.health(u)+' → '+Math.min(100,G.health(u)+effects.heal)+' HP</span></button>').join(''));return}
 if(act({type:'gadget',gadget:kind})){if(kind==='survey'){const t=G.travelerStatus(state);chooseTab('orders');mapView.center(t.tile)}toast(kind==='survey'?'Survey complete.':'Memory tablet: +'+effects.archive+' science.')}
}
function renderHistory(){
 if(historyPane==='timeline'){
  const branch=archive.branches[archive.active],hist=branch.history,t=G.travelerStatus(state),options=G.echoOptions(archive);
  timeline=Math.min(hist.length-1,Math.max(0,timeline));
  const echoes='<h3>Temporal echoes</h3><p>Recover discoveries from another future.</p>'+(options.length?options.map(x=>'<button class="choice" data-do="echo" data-id="'+x.branch+'" data-tech="'+x.tech+'" '+(t.charge<2||state.victory?'disabled':'')+'><span>'+safe(x.name)+'<small>'+safe(x.branchName)+' · Turn '+x.turn+'</small></span><span>2 charge</span></button>').join(''):'<p class="small-note">Other timelines may hold discoveries the gate remembers.</p>');
  return timelineWorkshop({branch,hist,timeline,current:state,branches:archive.branches,active:archive.active,echoes});
 }
 const tabs=journalTabs(historyPane,G.travelerStatus(state).charge),chapter=historyPane==='journal'?currentChapterMenu():null;
 return tabs+(chapter?.action?chapterDepartureHtml(chapter.action):'')+(historyPane==='saga'?sagaHtml(G,archive,sagaProgress(G,archive,map)):historyPane==='kit'?travelerKit():atlasJournalHtml());
}
function pantheonMenu(){
 const active=G.pantheonOf(state),strength=G.pantheonStrength(state),owned=G.owners(state);
 dialog(pantheonMenuHtml(strength,key=>G.pantheonPreview(state,map,key,owned,engine),active))
}
function renderSociety(){
 if(!state.cities.length)return '<h2>Society</h2><p>Found your first city to develop a shared society.</p>';
 const b=G.society(state),cohesion=cohesionSummary(b.cohesion,state.unityRules===1,!!state.culture),tabs='<div class="subtabs">'+[['beliefs','Beliefs'],['civics','Culture'],['vows','Vows'],['relics','Relics'],['throne','Throne room'],['leaders','Council'],['codex','Codex']].map(([k,label])=>'<button data-do="society-pane" data-mode="'+k+'" aria-pressed="'+(societyPane===k)+'">'+label+'</button>').join('')+'</div>';
 if(societyPane==='civics')return '<h2>Culture &amp; civics</h2>'+tabs+civicsHtml(engine,state,civicPane,programCultureRate());
 const choice=(label,detail,action,key,active=false)=>'<button aria-pressed="'+active+'" class="choice society-choice '+(active?'selected':'')+'" data-do="society-act" data-mode="'+action+'" data-key="'+key+'"><span>'+safe(label)+(detail?'<small>'+safe(unityText(detail))+'</small>':'')+'</span><span>'+(active?'✓':'＋')+'</span></button>';
 if(societyPane==='leaders'){
 const patron=G.leader(state);
 let html='<h2>Council of ages</h2>'+tabs;
 if(patron)html+='<div class="leader-active">'+cardArt(state.leaderId,true)+'<div><h3>'+safe(patron.name)+'</h3><p>'+safe(patron.trait)+' · '+safe(unityText(patron.ability))+'</p><strong>'+safe(patron.unit.name)+'</strong><small>'+safe(patron.unit.desc)+'</small></div></div>';
 const roster=Object.entries(G.LEADERS).filter(([k])=>rulerInRoster(state,k)&&(!ADDED_LEADERS.includes(k)||[2,3,4,5].includes(state.scenario?.rosterVersion)||state.leaderId===k||state.rivals.some(r=>r.leaderId===k)));
 return html+councilGridHtml({G,state,roster,filter:councilFilter,selection:councilSelection,safe,cardArt})
 }
 if(societyPane==='vows')return '<h2>Vows</h2>'+tabs+vowPane({G,engine,state,map,safe,progress});
 if(societyPane==='relics')return '<h2>Relics</h2>'+tabs+'<p>Explore ruins to collect permanent bonuses.</p>'+relicCollectionCard()+'<div class="card-grid">'+Object.entries(G.RELICS).map(([k,q])=>'<div class="illustrated '+((state.relics||[]).includes(k)?'':'locked-art')+'">'+cardArt(k,true)+'<strong>'+q[0]+'</strong><small>'+((state.relics||[]).includes(k)?q[1]:'Undiscovered')+'</small></div>').join('')+'</div>';
 if(societyPane==='throne')return '<h2>Throne room</h2>'+tabs+'<div class="throne-main">'+cardArt('throne-'+b.throne,true)+'<div><h3>'+G.THRONES[b.throne][0]+'</h3><p class="small-note cohesion-status">Social stability · '+b.cohesion+'/100 · '+safe(cohesion.effect)+'</p></div></div>'+ (b.throne<G.throneLevel(state)?'<button class="choice primary" data-do="society-act" data-mode="upgrade-throne"><span>Upgrade<small>'+safe(throneCohesionPreview(b.cohesion,state.unityRules===1,!!state.culture))+'</small></span><span>›</span></button>':'')+sanctuaryCollectionHtml(throneCollection(),{current:sanctuaryWorkshopAllowed(),interactive:true})+'<button class="choice" data-do="sanctuary"><span>Sanctuary · facilities &amp; workshop</span><span>›</span></button><details class="throne-levels"><summary>Throne room levels</summary><div class="card-grid">'+G.THRONES.map((q,i)=>'<div class="illustrated '+(i>b.throne?'locked-art':'')+'">'+cardArt('throne-'+i,true)+'<strong>'+q[0]+'</strong><small>'+q[1]+'</small></div>').join('')+'</div></details>';
 if(societyPane==='codex')return '<h2>Illustrated codex</h2>'+tabs+'<button class="choice" data-do="unit-codex"><span>Unit encyclopedia</span><span>Browse ›</span></button>'+['units','arms','wonders','infrastructure','development','leaders','historic','historicExtra','historicNew','historicAdded'].map(group=>'<h3>'+(['historicExtra','historicNew','historicAdded'].includes(group)?'More historical rulers':group==='arms'?'Military units':group[0].toUpperCase()+group.slice(1))+'</h3><div class="card-grid">'+cardGroups[group].concat(group==='historicAdded'?[...V3_LEADERS,...V4_LEADERS,...V5_LEADERS].filter(k=>rulerInRoster(state,k)):[]).map(k=>'<div class="illustrated">'+cardArt(k,true)+'<strong>'+safe(G.PROJECTS[k]?.name||G.LEADERS[k]?.name||({lyra:'Empress Lyra',iona:'Sage Iona',rowan:'King Rowan','traveler-portrait':'Atlas Jackson',capsule:'Ancient gateway'})[k]||k[0].toUpperCase()+k.slice(1))+'</strong><small>'+safe(unityText(G.PROJECTS[k]?.desc||''))+'</small></div>').join('')+'</div>').join('');
 const pantheon=G.pantheonOf(state),strength=G.pantheonStrength(state);
 const founding=pantheonSummaryHtml(pantheon,strength,pantheon?G.pantheonPreview(state,map,pantheon,G.owners(state),engine):null);
 let html='<h2>Beliefs &amp; values</h2>'+tabs+founding+'<div class="title-row"><h3>Unity</h3><span class="badge">'+b.cohesion+'/100</span></div>'+progress(b.cohesion,100)+'<p class="small-note cohesion-status">Social stability · '+safe(cohesion.effect)+'. '+safe(cohesion.guidance)+'</p><h3>Worldview</h3><p>Worldviews are free choices. Evidence, values and Unity determine material outcomes.</p><div class="worldview-grid">'+Object.entries(G.WORLDVIEWS).map(([k,v])=>choice(v,'','worldview',k,b.worldview===k)).join('')+'</div><h3>Values · '+b.values.length+'/2</h3>'+Object.entries(G.VALUES).map(([k,v])=>choice(v[0],v[1],'value',k,b.values.includes(k))).join('')+'<h3>Public claims</h3><p>Observations accumulate over three turns. Spend 3 science to examine sooner. Keeping a disproven practical claim costs 1 production and 2 science per city, plus 3 Unity per turn.</p>';
 if(b.claim){const q=G.CLAIMS[b.claim.key];html+='<div class="row selected"><div class="copy"><strong>'+safe(q[0])+'</strong><small>'+ (b.claim.tested?(q[1]?'Supported · '+q[2]:'Contradicted · '+q[2]):'Gathering evidence · '+Math.min(3,state.turn-b.claim.adopted)+'/3 turns')+'</small></div></div><div class="actions">'+(!b.claim.tested?'<button data-do="society-act" data-mode="examine" '+(state.science<3?'disabled':'')+'>Examine · 3 science</button>':'')+'<button data-do="society-act" data-mode="discard-claim">Discard claim</button></div>'}
 return html+Object.entries(G.CLAIMS).map(([k,q])=>choice(q[0],'Empirical claim','claim',k,b.claim?.key===k)).join('')
}
const victoryGoal=g=>'<div class="victory-goal"><span>'+safe(g.label)+'</span><b>'+Math.min(g.target,g.value)+' / '+g.target+'</b>'+progress(g.target>0?g.value:Number(g.done),Math.max(1,g.target),g.done?'green':'gold')+'</div>';
function scoreMenu(){
 const rows=G.scoreBreakdown(state);
 dialog('<div class="title-row"><h2>Civilization score</h2><span class="badge gold">'+safe(state.score)+'</span></div><p>Your achievements, not spendable currency. Score (prestige) helps settle contested victory claims.</p><div class="score-breakdown">'+rows.map(r=>'<div><span>'+safe(r.label)+(r.detail?' <small>'+safe(r.detail)+'</small>':'')+'</span><b>'+safe(r.points)+'</b></div>').join('')+'</div><button class="choice" data-do="victory-paths">'+safe(victoryHeading(state).title)+' ›</button>')
}
function currentChapterMenu(){
 if(!archive.saga)return null;
 const p=sagaProgress(G,archive,map);
 return chapterMilestones(archive,p,sagaRetreatStatus(G,archive,p),!!state.victory?.startsWith('Defeat'))
}
function chapterDepartureHtml(action){
 return '<button class="choice" data-do="'+safe(action.do)+'"'+(action.key?' data-key="'+safe(action.key)+'"':'')+'><span>'+safe(action.label)+'<small>'+safe(action.detail)+'</small></span><span>›</span></button>'
}
function victoryMenu(){
 const paths=G.campaignProgress(engine,state,map),legacy=state.campaign?.version!==2,rule=G.victoryRule(engine,state),heading=victoryHeading(state),chapter=heading.open?currentChapterMenu():null,gateAvailable=!heading.open||map.some(t=>t.site);
 dialog('<div class="title-row"><h2>'+safe(heading.title)+'</h2><span class="badge gold">'+safe(heading.turn)+'</span></div><p>'+(heading.open?'Open-ended world. There is no automatic victory or turn limit. '+(chapter?'Your expedition’s chapter goals determine when you can travel onward.':PRACTICE?'This practice world has no next chapter.':'Track optional milestones and continue playing.'):rule?'Conquest can win at any time. Peaceful wins open on turn '+rule.opens+' and need '+rule.tech.name+'. The most prestigious civilization that meets a goal claims it, and wins after '+rule.hold+' turns. Rivals follow the same rule.':'Choose your own path. The first civilization to meet its goal wins; if time runs out, the highest prestige wins in a new campaign.')+'</p>'+(chapter?.action?chapterDepartureHtml(chapter.action):'')+(chapter?'<button class="choice" data-do="saga-show">'+safe(chapter.label)+' ›</button>':heading.open&&PRACTICE?'<button class="choice" data-do="main-campaign">Return to main expedition ›</button>':'')+(state.campaign?.achieved?'<p class="small-note">Recorded result · Turn '+safe(state.campaign.resultTurn??state.turn)+' · '+safe(state.campaign.achieved)+(state.campaign.result?'. '+safe(G.endingText(state.campaign.result)):'')+'</p>':'')+(legacy&&!state.victory&&!heading.open?'<button class="choice" data-do="extend-campaign"><span>Extended campaign<small>Unlock five victory paths; keep this save.</small></span><span>›</span></button>':'')+paths.map(p=>{
 const view=victoryCardView(p,{open:heading.open,gateAvailable,rule});return '<section class="victory-card '+(view.complete?'completed':'')+'"><div class="title-row"><h3>'+safe(p.name)+'</h3><span class="badge '+(view.complete?'teal':'')+'">'+safe(view.badge)+'</span></div>'+(p.description?'<p>'+safe(p.description)+'</p>':'')+(view.note?'<p>'+safe(view.note)+'</p>':'')+(view.claim?'<p class="victory-claim'+(view.danger?' danger-text':'')+'">'+safe(view.claim)+'</p>':'')+(p.stages?p.stages.map((q,i)=>{const art=q.done?ATLAS_SCENES[q.key]:null;return '<div class="gate-stage'+(q.done?' done':q.open?' open':'')+'">'+(art?'<img loading="lazy" src="art/'+art.file+'" alt="">':'')+'<div><b>'+(i+1)+' · '+safe(q.name)+'</b><small>'+(q.done?safe(art.title)+' · turn '+q.turn:q.open?safe(q.text):'Opens after '+safe(p.stages[i-1].name)+'.')+'</small></div></div>'+(q.open?q.goals.map(victoryGoal).join(''):'')}).join('')+p.goals.slice(p.stages.reduce((n,q)=>n+q.goals.length,0)).map(victoryGoal).join(''):p.goals.map(victoryGoal).join(''))+'</section>'
 }).join(''))
}
let cityStateFilter='all';
function cityStateMenu(id){const html=cityDiplomacyHtml(G,engine,state,map,id);if(html)dialog(html)}
function cityStatePanel(){return cityDiplomacyList(G,engine,state,map,cityStateFilter)}
function renderIntel(){const seen=new Set(state.explored),met=j=>state.rivals[j].cities.some(c=>seen.has(c.tile))||G.activeTreaty(state.rivals[j])||!!state.rivals[j].war,world=knownRelations(state,met),pacts=state.rivals.filter(G.activeTreaty);let html='<div class="title-row"><h2>Rivals</h2><span class="badge">World standings</span></div><div class="intel-overview"><div><small>Major treaties</small><b>'+pacts.length+'</b></div><div><small>At war</small><b>'+state.rivals.filter(r=>r.war).length+'</b></div><button data-do="victory-paths">'+safe(victoryHeading(state).title)+' ›</button></div><div class="row selected"><span class="icon">✦</span><div class="copy"><strong>Your civilization</strong><small>'+state.cities.length+(state.cities.length===1?' city':' cities')+' · '+state.techs.length+' technologies</small>'+progress(state.score,140,'gold')+'</div><b>'+state.score+'</b></div>'+cityStatePanel()+relationsPanel(state,world,safe);
 for(const [j,r] of state.rivals.entries()){const info=G.rivalLook(j),historical=G.leader(r),score=r.score??(r.cities.length*12+r.cities.reduce((v,c)=>v+c.pop*2,0)+r.tier*6),contact=r.cities.some(c=>seen.has(c.tile)),active=G.activeTreaty(r),kind=G.treatyKind(r),offer=G.armisticeOffer(engine,state,r),status=r.defeated?'Defeated':r.war?'At war':active?'Trade partner':contact?(G.truceRemaining(state,r)?'Truce · '+G.truceRemaining(state,r)+' turns':'At peace'):'Uncontacted';html+='<article class="rival-card"><div class="rival-heading">'+cardArt(r.leaderId||['lyra','iona','rowan'][j])+'<div class="rival-name"><strong>'+safe(r.name)+'</strong><small>'+safe(historical?.name||info.leader)+'</small><span class="rival-status '+(r.war?'war':active?'pact':'')+'">'+status+'</span></div><div class="rival-score" style="color:'+info.color+'"><small>Prestige</small><b>'+score+'</b></div></div>'+(contact&&!r.defeated?'<div class="rival-stats"><span>'+r.cities.length+' cities</span><span>'+(r.techs?.length??r.tier??0)+' discoveries</span><span>'+(r.units||[]).filter(u=>seen.has(u.tile)).length+' observed units</span></div>'+(relationLine(state,j,world)?'<small class="rival-ties">'+safe(relationLine(state,j,world))+'</small>':''):'')+(contact&&!r.defeated?rivalVow(G,r,safe):'')+(active?'<div class="rival-treaty"><strong>'+safe(G.TREATY_TYPES[kind].name)+'</strong>'+treatyBenefits(kind,j)+'</div>':'')+(contact?'<details class="rival-detail"><summary>Traits &amp; strategy</summary><p>'+safe(historical?.trait||info.trait)+(historical?' · '+safe(historical.ability)+' · '+safe(historical.unit.name):'')+(r.lastDecision?' · Last action: '+safe(r.lastDecision):'')+'</p>'+(!r.war&&!r.defeated?'<p>Negotiated resource access: '+safe(supplyNames(G.supplyFacts(state,map,j)?.imports||[])||'No new imported types')+'.</p>':'')+'</details>':'')+((contact||r.war)&&!r.defeated?'<button class="choice" data-do="diplomacy" data-id="'+j+'"><span>'+(r.war?'Negotiate peace':'Diplomacy')+'</span><span>'+(offer?(offer.cost?offer.cost+' gold':'No tribute'):'›')+'</span></button>':'')+'</article>'}
 return html+'<p class="small-note">One active pact per major civilization; merchants boost gold, scholars share science, grain compacts supply food, and resource accords trade connected supplies.</p>'}

function goldNoticeKey(){return state.seed+':'+archive.active}
let treasuryPreview=null;
function currentGoldAdvice(){
 if(!state||!engine||!map||!reminders.gold)return null;
 const key=goldNoticeKey(),seen=Number(seenGold[key])||0;
 if(treasuryPreview?.state!==state||treasuryPreview?.source!==engine.source||treasuryPreview?.seen!==seen||treasuryPreview?.reserve!==bulkReserve)
  treasuryPreview={state,source:engine.source,seen,reserve:bulkReserve,result:goldReminder(engine,state,map,seen,true,bulkReserve)};
 return treasuryPreview.result
}
const EMPTY_CONTEXT=Object.freeze({});let contextPreview=null;
function contextualNotice(notice){
 visibleContext=null;
 if(notice.kind!=='none'||tab!=='orders'||!$('home-screen').hidden||snapshotPreview||thinking||autoRunning||switching||state.landing||state.victory)return notice;
 const key=goldNoticeKey(),memory=seenContext[key]||EMPTY_CONTEXT,latest=sanctuaryWorkshopAllowed();
 if(contextPreview?.state!==state||contextPreview?.source!==engine.source||contextPreview?.memory!==memory||contextPreview?.latest!==latest)contextPreview={state,source:engine.source,memory,latest,cue:contextCue(G,engine,state,map,{memory,latest})};
 const cue=contextPreview.cue;if(!cue)return notice;
 visibleContext=cue;const updated=markContextCue(memory,cue,state.turn);
 if(updated!==memory){seenContext[key]=updated;try{localStorage.setItem(CONTEXT_STORE,JSON.stringify(seenContext))}catch{}}
 return {kind:'attention',label:cue.label,danger:false};
}
// A contextual reminder should land on the actionable control, not on the
// top of a long illustrated page. Keep native heading focus; only scroll.
function revealCueTarget(container,target){
 if(!target||target.disabled)return;
 const within=container.getBoundingClientRect(),rect=target.getBoundingClientRect(),bottom=container===sheet?Math.min(within.bottom,$('next').getBoundingClientRect().top):within.bottom;
 if(rect.top<within.top||rect.bottom>bottom-8)target.scrollIntoView({block:'center',inline:'nearest'});
}
function openContextCue(){
 const cue=visibleContext;if(!cue)return false;
 const key=goldNoticeKey();seenContext[key]=dismissContextCue(seenContext[key]);visibleContext=null;try{localStorage.setItem(CONTEXT_STORE,JSON.stringify(seenContext))}catch{}
 if(cue.kind==='gear'){packSelected=cue.item;packMoving=false;render();backpackMenu();revealCueTarget($('dialog-content'),dlg.querySelector('[data-do=gear-choose]'))}
 else if(cue.kind==='sanctuary'){render();dialog(sanctuaryMenuHtml());revealCueTarget($('dialog-content'),[...dlg.querySelectorAll('[data-do=sanctuary-build]')].find(b=>b.dataset.key===cue.facility))}
 else if(cue.kind==='pantheon'){render();pantheonMenu()}
 else {societyPane=cue.kind==='throne'?'throne':'vows';chooseTab('society');if(cue.kind==='throne')revealCueTarget(sheet,sheet.querySelector('[data-mode=upgrade-throne]'))}
 return true;
}
function updateGoldNotice(){
 const btn=$('gold-budget');if(!btn)return;const advice=currentGoldAdvice();
 btn.classList.toggle('has-advice',!!advice);btn.title=advice?'Spending advice available':'Treasury';btn.setAttribute('aria-label','Gold '+state.gold+(advice?' · spending advice available':' · treasury'));
 $('gold-caption').textContent=advice?'Spend gold':'Gold';
}
function acknowledgeGold(){const advice=currentGoldAdvice();if(advice){seenGold[goldNoticeKey()]=advice.level;try{localStorage.setItem(GOLD_STORE,JSON.stringify(seenGold))}catch{}updateGoldNotice()}}
let bulkPending=null,bulkReserve=25;
try{const raw=localStorage.getItem(gameStorageKey('chrono-bulk-reserve'));if(raw!==null&&Number.isSafeInteger(Number(raw))&&Number(raw)>=0)bulkReserve=Number(raw)}catch{}
function bulkButton(kind,multiOnly=false){
 if(snapshotPreview)return '';
 const buildings=kind==='buildings',reserve=buildings?0:bulkReserve,p=G.bulkOrderPlan(engine,state,map,kind,reserve);
 if(buildings)return '<button class="choice bulk-start" data-do="bulk-open" data-kind="buildings" '+(!p.orders.length?'disabled':'')+'><span>Buy buildings<small>'+(p.orders.length?p.orders.length+' affordable · cheapest first · no reserve':'No affordable ordinary buildings')+'</small></span><span>'+resourceIcon('gold')+' '+p.total+' ›</span></button>';
 if(p.eligible.filter(q=>q.cost<=state.gold).length<(multiOnly?2:1))return '';const all=p.orders.length?p:G.bulkOrderPlan(engine,state,map,kind,0);
 const label=kind==='upgrade'?'Upgrade all':'Rush all';
 return '<button class="choice bulk-start" data-do="bulk-open" data-kind="'+kind+'"><span>'+label+'<small>'+(p.orders.length?p.orders.length+' affordable · keeps '+bulkReserve+' gold':'Adjust reserve to afford '+all.orders.length)+'</small></span><span>'+resourceIcon('gold')+' '+(p.orders.length?p.total:all.total)+' ›</span></button>'
}
function bulkMenu(kind,reserve=kind==='buildings'?0:bulkReserve){
 if(!['upgrade','rush','buildings'].includes(kind)||snapshotPreview)return;
 const buildings=kind==='buildings',p=G.bulkOrderPlan(engine,state,map,kind,reserve),name=buildings?'Buy buildings':kind==='upgrade'?'Upgrade all':'Rush all',noun=buildings?'buildings':kind==='upgrade'?'units':'projects';
 bulkPending={kind,quote:G.bulkOrderQuote(p),reserve:p.reserve,count:p.orders.length,total:p.total};
 const key=q=>buildings?q.id+':'+q.target:q.id,chosen=new Set(p.orders.map(key));
 if(buildings){
  dialog('<div class="title-row"><h2>Buy buildings</h2><span class="badge gold">'+state.gold+' gold</span></div><p class="small-note">Build now, cheapest first. Keeps other work. No units, wonders or special projects.</p><details class="treasury-reserve" '+(p.reserve?'open':'')+'><summary>Reserve · '+p.reserve+' gold (optional)</summary><label class="bulk-reserve-label">Keep <input id="bulk-reserve" type="number" inputmode="numeric" min="0" step="1" value="'+p.reserve+'" aria-label="Gold reserve"> gold</label><div class="subtabs bulk-reserves">'+[0,25,50,100].map(v=>'<button data-do="bulk-reserve" data-id="'+v+'" aria-pressed="'+(p.reserve===v)+'">'+v+'</button>').join('')+'</div></details><div class="compare bulk-summary"><div><small>Buildings</small><b>'+p.orders.length+' / '+p.eligible.length+'</b></div><div><small>Spend</small><b>'+p.total+' gold</b></div><div><small>Left</small><b>'+p.remaining+' gold</b></div></div><button class="choice primary bulk-confirm" data-do="bulk-confirm" '+(!p.orders.length?'disabled':'')+'><span>Buy '+p.orders.length+' building'+(p.orders.length===1?'':'s')+'</span><span>'+resourceIcon('gold')+' '+p.total+'</span></button><p class="small-note">Left before earned rewards. Nothing spent until you buy.</p><div class="bulk-list">'+p.eligible.map(q=>'<div class="bulk-row '+(chosen.has(key(q))?'':'skipped')+'"><span><b>'+safe(q.title)+'</b><small>'+safe(q.detail)+(chosen.has(key(q))?'':' · not in this batch')+'</small></span><b>'+q.cost+'</b></div>').join('')+'</div>');
  const input=$('bulk-reserve');input.addEventListener('change',()=>{const v=Number(input.value);if(input.value!==''&&Number.isSafeInteger(v)&&v>=0)bulkMenu(kind,v);else input.value=p.reserve});return
 }
 dialog('<div class="title-row"><h2>'+name+'</h2><span class="badge gold">'+state.gold+' gold</span></div><p>'+(kind==='upgrade'?'Only ready units in friendly cities with unlocked upgrades. Their experience and health stay intact.':'Finish active city projects next turn. Projects already finishing next turn are left alone.')+'</p><label class="bulk-reserve-label">Keep at least <input id="bulk-reserve" type="number" inputmode="numeric" min="0" step="1" value="'+p.reserve+'" aria-label="Gold reserve"> gold</label><div class="subtabs bulk-reserves">'+[0,25,50,100].map(v=>'<button data-do="bulk-reserve" data-id="'+v+'" aria-pressed="'+(p.reserve===v)+'">'+v+'</button>').join('')+'</div><div class="compare bulk-summary"><div><small>Selected</small><b>'+p.orders.length+' / '+p.eligible.length+' '+(p.eligible.length===1?noun.slice(0,-1):noun)+'</b></div><div><small>Spend</small><b>'+p.total+' gold</b></div><div><small>Remaining</small><b>'+p.remaining+' gold</b></div></div><button class="choice primary bulk-confirm" data-do="bulk-confirm" '+(!p.orders.length?'disabled':'')+'><span>'+ (kind==='upgrade'?'Upgrade ':'Fund ')+p.orders.length+' '+(p.orders.length===1?noun.slice(0,-1):noun)+'</span><span>'+resourceIcon('gold')+' '+p.total+'</span></button><p class="small-note">Cheapest first when the reserve prevents buying everything. No spending until you choose the quoted order.</p><div class="bulk-list">'+p.eligible.map(q=>'<div class="bulk-row '+(chosen.has(key(q))?'':'skipped')+'"><span><b>'+safe(q.title)+'</b><small>'+safe(unityText(q.detail))+(chosen.has(key(q))?'':' · not in this batch')+'</small></span><b>'+q.cost+'</b></div>').join('')+'</div>');
 const input=$('bulk-reserve');input.addEventListener('change',()=>{const v=Number(input.value);if(input.value!==''&&Number.isSafeInteger(v)&&v>=0)bulkMenu(kind,v);else input.value=p.reserve});
}
function confirmBulk(){
 if(!bulkPending)return;const q=bulkPending;
 // The actionable quote is bound to the exact preview, not a newly computed
 // order list that could silently change under the user's finger.
 if(act({type:'bulk-order',kind:q.kind,reserve:q.reserve,quote:q.quote})){
  if(q.kind!=='buildings'){bulkReserve=q.reserve;try{localStorage.setItem(gameStorageKey('chrono-bulk-reserve'),String(q.reserve))}catch{}}
  bulkPending=null;updateGoldNotice();dlg.close();toast((q.kind==='buildings'?'Built ':q.kind==='upgrade'?'Upgraded ':'Funded ')+q.count+(q.kind==='buildings'?' building':q.kind==='upgrade'?' unit':' project')+(q.count===1?'':'s')+' · '+q.total+' gold · Undo this turn in menu.')
 }else bulkMenu(q.kind,q.reserve)
}
function studyMenu(kind){
 if(!state)return;
 const rate=kind==='culture'?culturePerTurn(engine,state,programCultureRate()):state.cities.reduce((n,c)=>n+cityEconomy(c).science,G.extraScience(state,engine));
 dialog(studyProgressHtml(studyProgress(engine,state,kind,rate),{historical:!!snapshotPreview}));
}
let treasuryPending=null;
function treasuryMenu(){
 if(!state||state.landing)return;treasuryPending=null;
 if(snapshotPreview){dialog('<h2>Treasury</h2><p>Return to the current turn before spending gold.</p>');return}
 acknowledgeGold();const options=goldOptions(engine,state,map,bulkReserve),safeOptions=options.filter(q=>q.keepsReserve),reserveOptions=options.filter(q=>!q.keepsReserve);
 const list=items=>items.map(q=>'<button class="choice treasury-option" data-do="treasury-purchase" data-kind="'+q.kind+'" data-id="'+q.id+'" data-quote="'+safe(treasuryQuote(q))+'"><span><strong>'+safe(q.title)+'</strong><small>'+safe(unityText(q.detail))+'</small><small>'+q.remaining+' gold left'+(!q.keepsReserve?' · use reserve · review':!q.recommendable?' · review upgrade':' · buy now')+'</small></span><span>'+resourceIcon('gold')+' '+q.cost+'</span></button>').join('');
 dialog('<div class="title-row"><h2>Treasury</h2><span class="badge gold">'+state.gold+' gold</span></div><p>Keep '+bulkReserve+' gold in reserve · '+Math.max(0,state.gold-bulkReserve)+' available above it.</p>'+bulkButton('buildings')+(safeOptions.length?list(safeOptions):'<p class="small-note">No affordable purchase above your reserve.</p>')+
 (reserveOptions.length?'<details class="treasury-reserve"><summary>Uses reserve · '+reserveOptions.length+' affordable</summary>'+list(reserveOptions)+'</details>':'')+
 bulkButton('upgrade',true)+bulkButton('rush',true)+(!options.length?'<p>No individual purchases available right now.</p>':'')+'<p class="small-note">Tap a quoted purchase to buy now. Undo is available this turn. Purchases using your reserve or risky upgrades get a review.</p>')
}
function treasuryReview(q){
 treasuryPending={kind:q.kind,id:q.id,quote:treasuryQuote(q)};
 dialog('<h2>'+safe(q.title)+'</h2><p>'+safe(unityText(q.detail))+'. '+(q.kind==='rush'?'Completes next turn.':q.kind==='upgrade'?'Keeps health and experience.':'')+'</p><div class="compare"><div><small>Cost</small><b>'+q.cost+' gold</b></div><div><small>After purchase</small><b>'+q.remaining+' gold</b></div></div><p class="'+(q.keepsReserve?'small-note':'warning')+'">'+(q.keepsReserve?'Keeps your '+q.reserve+' gold reserve.':'Leaves '+(q.reserve-q.remaining)+' gold below your '+q.reserve+' gold reserve.')+'</p><button class="choice primary" data-do="treasury-confirm"><span>'+(q.kind==='rush'?'Fund production':q.kind==='upgrade'?'Upgrade unit':'Recharge relics')+'</span><span>'+q.cost+' gold</span></button><button class="choice" data-do="treasury-back">Back to treasury</button>')
}
function finishTreasuryPurchase(q){
 const action=treasuryAction(q);if(!action||!act(action))return false;
 treasuryPending=null;dlg.close();toast((q.kind==='rush'?'Production funded · completes next turn':q.kind==='upgrade'?'Unit upgraded':'Relics recharged')+' · '+q.cost+' gold · Undo this turn in menu.');return true
}
function treasuryPurchase(kind,id,visibleQuote){
 if(snapshotPreview||!state)return treasuryMenu();const q=goldOptions(engine,state,map,bulkReserve).find(x=>x.kind===kind&&x.id===id),mode=treasuryPurchaseMode(q,visibleQuote);
 if(mode==='unavailable'){treasuryMenu();toast('That purchase is no longer available.');return}
 if(mode==='changed'){treasuryReview(q);toast('Purchase quote changed. Review the current price.');return}
 if(mode==='direct'){if(!finishTreasuryPurchase(q))treasuryMenu();return}
 treasuryReview(q)
}
function treasuryConfirm(){
 const pending=treasuryPending;if(!pending||snapshotPreview)return;
 const q=goldOptions(engine,state,map,bulkReserve).find(x=>x.kind===pending.kind&&x.id===pending.id);
 if(!q){treasuryMenu();toast('That purchase is no longer available.');return}
 if(treasuryQuote(q)!==pending.quote){treasuryReview(q);toast('Purchase quote changed. Review the current price.');return}
 finishTreasuryPurchase(q)
}
function programCultureRate(){return state?.culture?state.cities.reduce((n,c)=>n+(c.project==='program-culture'?(cityEconomy(c).program?.amount||0):0),0):0}
function render(){if(!state)return;const recovery=activeRecovery();if(recovery&&$('app').dataset.recovering!=='true')clearToast();$('app').dataset.recovering=String(!!recovery);$('yield-legend').hidden=mapMode!=='yields';$('yield-toggle').setAttribute('aria-pressed',String(mapMode==='yields'));$('yield-toggle').setAttribute('aria-label',mapMode==='yields'?'Hide tile yields':'Show tile yields');const activeCulture=!!state.culture;$('culture-cell').hidden=!activeCulture;document.querySelector('.hud').classList.toggle('has-culture',activeCulture);if(activeCulture){$('culture').textContent=Math.floor(state.culture.points);$('culture-rate').textContent='+'+culturePerTurn(engine,state,programCultureRate());$('culture-budget').setAttribute('aria-label','Culture: '+state.culture.points+' stored, '+$('culture-rate').textContent+' per turn. Civic progress')}dropStaleTurn();if(state.world&&!warmed&&!state.landing){warmed=true;setTimeout(()=>turns.warm(source,originalSource),800)}if(state.victory)moving=false;$('app').dataset.screen=tab;$('app').dataset.moving=String(moving);$('app').dataset.cameraBusy=String(!!thinking||autoRunning||!!snapshotPreview||!!state.victory);$('app').dataset.practice=String(PRACTICE);$('practice-badge').hidden=!PRACTICE;$('workspace').setAttribute('aria-labelledby','tab-'+tab);for(const b of document.querySelectorAll('.nav button[data-tab]')){const selectedTab=b.dataset.tab===tab;b.classList.toggle('on',selectedTab);b.setAttribute('aria-current',selectedTab?'page':'false');b.setAttribute('aria-selected',String(selectedTab));b.tabIndex=selectedTab?0:-1;b.disabled=!!state.landing&&!['orders','history'].includes(b.dataset.tab)}$('turn').textContent=String(state.turn).padStart(2,'0');$('gold').textContent=state.gold;$('science').textContent=state.science;$('prestige').textContent=state.score;const income=state.cities.reduce((sum,c)=>{const v=cityEconomy(c);return {gold:sum.gold+v.gold,science:sum.science+v.science}},{gold:0,science:G.extraScience(state,engine)});$('gold-rate').textContent='+'+income.gold;updateGoldNotice();$('science-rate').textContent='+'+income.science;$('science-budget').setAttribute('aria-label','Science: '+state.science+' stored, '+$('science-rate').textContent+' per turn. Research progress');$('era').textContent=state.arrival?G.formatYear(G.campaignYear(state)):state.techs.length>=8?'Modern era':state.techs.length>=5?'Industrial era':state.techs.length>=2?'Classical era':'Dawn age';$('explored').textContent=Math.round(state.explored.length/geo().n*100)+'% explored';$('next').disabled=!!state.victory&&!G.canContinueCampaign(state);const finds=G.pendingFinds(state),discoveryNotice=openingNotice(finds);$('finds').hidden=!!snapshotPreview||!finds.length;$('finds').textContent=discoveryNotice.text;$('finds').setAttribute('aria-label',discoveryNotice.label);
 $('research-notice').hidden=!!state.landing||!!state.research||state.techs.length===G.techCatalog(state).length;const harvest=harvestStatus(engine,state),roman=romanStatus(engine,state),council=!!harvest?.canChoose||!!roman?.options.some(o=>o.ready);$('cities-notice').hidden=!state.cities.some(c=>!c.project&&!buildingsModeQuiet(c))&&!council;$('cities-notice').textContent=council?'!':state.cities.filter(c=>!c.project&&!buildingsModeQuiet(c)).length;const pending=pendingOrders(state,reminders,reviewWaits(),map);$('turn-notice').hidden=!pending.count;$('turn-notice').textContent=pending.count;const fight=focusedBattle();$('app').dataset.battleFocus=String(!!fight);const qa=fight?{kind:fight.direct?'battle-attack':'battle-move',id:fight.u.id}:pending.threats.length?{kind:'threat',id:pending.threats[0].id}:queuedAction(pending),next=$('next'),nextLabel=fight?(mapView.isAnimating()?'Moving':fight.direct?'Attack':'Move'):state.landing?'Found city':qa.kind==='threat'?'Defend city':qa.kind==='guard'?'Guard here':qa.kind==='attack-preview'?'Preview attack':qa.kind==='review-orders'?'Review orders':qa.kind==='unit'?(state.units.find(u=>u.id===qa.id)?.type==='traveler'?atlasPriorityLabel(atlasNextAction(engine,state,map,state.units.find(u=>u.id===qa.id))):'Order '+G.unitTitle(state.units.find(u=>u.id===qa.id))):qa.kind==='city'?'Choose production':qa.kind==='research'?'Choose research':'Next turn';
 next.dataset.kind=qa.kind;next.dataset.redundant=String(tab==='research'&&qa.kind==='research'&&!researchPlanning&&!autoRunning&&!thinking&&!state.landing&&!state.victory&&!snapshotPreview);next.title=nextLabel;next.setAttribute('aria-label',fight?(fight.direct?'Attack '+(fight.target.kind==='city'?fight.target.name:G.unitTitle(fight.target)):'Move to attack position'):pending.count?'Next action: '+nextLabel:'Next turn');if(fight){next.disabled=mapView.isAnimating();$('turn-notice').hidden=true}$('next-text').textContent=tab==='orders'?compactPrimaryLabel(qa.kind,nextLabel):nextLabel;const notice=contextualNotice(mapNotice({threats:pending.threats.length,council:council?(roman?.canChoose?'Roman council':'Harvest council'):'',finds:snapshotPreview?0:finds.length,moving,tactical:mapMode==='tactical'}));$('attention').setAttribute('aria-label',visibleContext?'Optional: '+visibleContext.title:'Review pending orders');$('attention-text').textContent=notice.kind==='attention'?notice.label:'';$('attention').hidden=notice.kind!=='attention';$('attention').classList.toggle('danger',!!notice.danger);$('finds').hidden=notice.kind!=='finds';const exposed=!recovery&&!snapshotPreview&&state.frontierPressure===1?state.units.filter(u=>u.frontierWarned?.turn===state.turn&&G.frontierPressureRisk(engine,state,map,u)?.armed).length:0;const pressureNotice=exposed&&!moving?'Frontier danger · '+exposed+' '+(exposed===1?'unit':'units'):'';$('map-label').textContent=pressureNotice||(notice.kind==='label'?notice.label:'');$('map-label').classList.toggle('frontier-pressure-note',!!pressureNotice);if(exposed&&qa.kind==='turn'&&!thinking){$('next-text').textContent=tab==='orders'?'Risk turn':'Next turn · risk';next.setAttribute('aria-label','Next turn · '+exposed+' frontier danger');}$('rivals-notice').hidden=!state.rivals.some(r=>r.war);$('kit-charge').textContent=G.travelerStatus(state).charge;$('next-icon').innerHTML=['threat','attack-preview','battle-attack'].includes(qa.kind)?actionIcon.attack:qa.kind==='guard'?actionIcon.fortify:['unit','review-orders'].includes(qa.kind)?'<path d="M5 12h14m-7-7 7 7-7 7M4 6v12"/>':qa.kind==='city'?actionIcon.production:qa.kind==='research'?'<path d="M9 3h6m-5 0v7l-5 8a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-8V3M8 16h8"/>':'<path d="M9 5l7 7-7 7M4 5l7 7-7 7"/>';if(autoRunning){next.dataset.kind='auto';next.title='Stop automatic orders';next.setAttribute('aria-label','Stop automation');$('next-text').textContent='Stop';$('next-icon').innerHTML='<rect x="6" y="6" width="12" height="12" rx="2"/>'}if(tab==='orders')mapView.update(snapshotPreview||state,map,snapshotPreview?G.originTile(snapshotPreview):selected,snapshotPreview?null:unitId,snapshotPreview?new Set():reachable(),reviewWaits(),null,snapshotPreview?null:(getUnit()?.type==='settler'?settlementRecommendation(engine,state,map,getUnit(),auto.focus)?.tile??null:null),snapshotPreview?null:fight?.target??null);let focus=sheet.scrollTop;let h=snapshotPreview?'<div class="selection-line"><div class="identity"><strong>History · Turn '+snapshotPreview.turn+'</strong><small>Read-only snapshot</small></div></div><div class="quick-actions"><button class="quick-action recommended" data-do="return-current">Return to current</button></div>':tab==='orders'?(recovery?recoveryHtml(recovery):renderOrders(qa)):tab==='cities'?renderCities():tab==='research'?renderResearch():tab==='history'?renderHistory():tab==='society'?renderSociety():renderIntel();sheet.innerHTML=(state.victory&&!recovery?'<div class="banner victory-banner"><strong>'+safe(state.victory)+'</strong><p>'+(q=>q?safe(q)+' ':'')(G.endingText(G.endingFacts(state)))+(G.canContinueCampaign(state)?'Your civilization survives. Keep your cities, units and relics and play beyond this result.':'Your journey remains in the journal. More worlds await.')+'</p><div class="actions">'+(G.canContinueCampaign(state)?'<button class="primary continue-after" data-do="continue-campaign">Keep playing</button>':'')+'<button data-do="history">Journal</button><button data-do="victory-paths">Victory paths</button></div></div>':'')+(state.victory&&!recovery&&tab==='orders'?'':h);sheet.scrollTop=focus;next.setAttribute('aria-busy',String(!!thinking));if(thinking){$('finds').hidden=true;next.title='The rivals are taking their turn';next.setAttribute('aria-label',next.title);$('next-text').textContent='Rivals’ turn';$('attention').hidden=true}if(state.victory){$('finds').hidden=true;const label=G.canContinueCampaign(state)?'Keep playing':'Era ended';$('next-text').textContent=label;next.setAttribute('aria-label',label);$('attention').hidden=true;$('map-label').textContent='';}if(state.landing&&!snapshotPreview){$('finds').hidden=true;$('map-label').textContent=(state.arrival?G.formatYear(state.arrival.year)+' · '+state.arrival.name+' · ':'')+'Find a home';$('next-text').textContent='Found city';$('next').setAttribute('aria-label','Found first city');$('attention').hidden=true;}if(snapshotPreview){$('next-text').textContent='Return';$('next').setAttribute('aria-label','Return to current turn');$('attention').hidden=true;$('map-label').textContent='Historical map · read-only';}if(recovery&&!thinking&&!autoRunning){const label=recovery.ready?(recovery.final?'Bank memories':'Recover'):'Review';next.dataset.kind='recovery';next.dataset.redundant='false';next.disabled=false;next.title=recovery.destination?'Recover memories and jump to '+recovery.destination.name:label;next.setAttribute('aria-label',next.title);$('next-text').textContent=label;$('next-icon').innerHTML='<path d="M12 3l7 9-7 9-7-9zM12 7v10M8 12h8"/>';$('turn-notice').hidden=true;$('research-notice').hidden=true;$('cities-notice').hidden=true;$('finds').hidden=true;$('attention').hidden=true;$('map-label').textContent='';}showUnlockGlow()}
function metrics(){let s=stats();dialog('<h2>Sprout engine</h2><p>Live Sprout counters. Economy, combat, unit priorities and AI/governor candidate scoring use the same compiled rules.</p><div class="compare"><div><small>Rule calls</small><b>'+s.calls+'</b></div><div><small>Strategy calls</small><b>'+(s.policyCalls??0)+'</b></div><div><small>Cache hits</small><b>'+s.hits+' · '+s.pct+'%</b></div><div><small>Unique cache entries</small><b>'+(s.cacheSize??'—')+'</b></div><div><small>Interned nodes</small><b>'+(s.nodes??'—')+'</b></div><div><small>Structural shapes</small><b>'+(s.shapeCount??'—')+'</b></div><div><small>Fast tuple hits</small><b>'+(s.flatHits??0)+'</b></div><div><small>AOT functions reused</small><b>'+(s.aotReused??0)+'</b></div><div><small>Runtime ms</small><b>'+Number(s.runtimeMs??0).toFixed(1)+'</b></div></div><h3>Programming</h3><p>Write Sprout rules, browse premade mods and explore a different future without touching your current timeline.</p><button class="choice primary" data-do="programming"><span>Open Sprout Studio</span><span>.sp</span></button><div class="actions"><button data-do="clear-cache">Clear rule cache</button><button data-do="sim">Simulation lab</button></div>')}
function programming(){openProgramming({dialog,base:originalSource,active:source,branchCount:archive.branches.length,apply(text,name){
 const oldArchive=archive,oldSource=source,oldState=state;
 try{const next=forkMod(G,archive,text,engine.hash(text),name);engine.replaceSource(text);source=text;const from=archive.active;archive=engine.intern(next);state=current();branchAuto(from,archive.active);timeline=archive.branches[archive.active].history.length-1;snapshotPreview=null;save();render();toast('Mod timeline created. Original preserved.')}
 catch(err){archive=oldArchive;state=oldState;source=oldSource;engine.replaceSource(oldSource);throw err}
}})}

function soundMenu(){const a=audioSettings();dialog('<h2>Audio</h2><p>Mute everything without losing your sound mix.</p><div class="audio-control"><label for="mute-switch">Mute all sound</label><input id="mute-switch" data-audio="muted" type="checkbox" '+(a.muted?'checked':'')+'></div><div class="audio-control"><label for="music-switch">Music</label><input id="music-switch" data-audio="music" type="checkbox" '+(a.music?'checked':'')+'></div><label class="volume-label audio-volume-label" for="music-vol">Music volume <output id="music-percent" for="music-vol">'+Math.round(a.musicVolume*100)+'%</output></label><input id="music-vol" data-audio="musicVolume" type="range" min="0" max="1" step=".05" value="'+a.musicVolume+'"><label class="volume-label" for="music-track">Soundtrack</label><select id="music-track" data-audio="musicTrack">'+[['cycle','All scores, rotate'],['journey','The Returnless Road'],['quiet','The Still Hours'],['unwritten','The Unwritten Maps'],['doorway','Doorway Beneath the Stars'],['river','The River Keeps Time']].map(([k,label])=>'<option value="'+k+'" '+(a.musicTrack===k?'selected':'')+'>'+label+'</option>').join('')+'</select><div class="audio-control"><label for="sfx-switch">Sound effects</label><input id="sfx-switch" data-audio="sfx" type="checkbox" '+(a.sfx?'checked':'')+'></div><label class="volume-label audio-volume-label" for="sfx-vol">Effects volume <output id="sfx-percent" for="sfx-vol">'+Math.round(a.sfxVolume*100)+'%</output></label><input id="sfx-vol" data-audio="sfxVolume" type="range" min="0" max="1" step=".05" value="'+a.sfxVolume+'"><details class="audio-more"><summary>Extra sounds &amp; previews</summary><div class="audio-control"><label for="turn-chime">Routine turn sounds</label><input id="turn-chime" data-audio="turnChime" type="checkbox" '+(a.turnChime?'checked':'')+'></div><div class="audio-control"><label for="context-ambience">Quiet location ambience</label><input id="context-ambience" data-audio="ambience" type="checkbox" '+(a.ambience?'checked':'')+'></div><div class="audio-previews" aria-label="Preview effects"><button data-do="sound-preview" data-mode="gate">Gate</button><button data-do="sound-preview" data-mode="discovery">Discovery</button><button data-do="sound-preview" data-mode="move">Footsteps</button></div></details>')}
document.addEventListener('input',e=>{const k=e.target.dataset.audio;if(!k)return;changeAudio(k,e.target.type==='checkbox'?e.target.checked:e.target.value);const id=k==='musicVolume'?'music-percent':k==='sfxVolume'?'sfx-percent':null;if(id&&$(id))$(id).value=Math.round(audioSettings()[k]*100)+'%'});
const menuSections={game:'Game',tools:'Settings'};
function gameMenu(section='game'){
 if(!Object.hasOwn(menuSections,section))section='game';
 const row=(action,label,detail='')=>'<button class="choice menu-row" data-do="'+action+'"><span>'+safe(label)+'</span>'+(detail?'<span>'+safe(detail)+'</span>':'<span>›</span>')+'</button>';
 const support=(action,label)=>'<button class="choice menu-row" data-support="'+action+'"><span>'+safe(label)+'</span><span>›</span></button>';
 // Main tabs own their content. This menu is only for actions that don't
 // already have a natural home, and for persistent preferences.
 const rows={
  game:undoButton()+(PRACTICE?row('main-campaign','Return to main expedition'):'')+row('home','Home screen')+row('unit-list','My units')+row('automation','Automation and budgets')+(!state.landing&&!state.victory?row('review-turn','Review turn orders'):'')+row('help','How to play'),
  tools:row('sound','Audio')+row('reminders','Turn reminders')+row('campaign-backup','Campaign backup & restore')+support('report','Game report')+'<details class="advanced-menu"><summary>Advanced modes and tools</summary>'+advancedJournalActions(PRACTICE,G.gamePace(state).name).map(([action,label])=>row(action,action==='history-tools'?'Timeline & branches':label)).join('')+row('watch','Watch an expedition')+row('programming','Programming & mods')+row('metrics','Sprout metrics')+row('sim','Simulation lab')+(PRACTICE?row('new','New isolated practice'):row('practice-game','Open isolated practice'))+'</details>'
 };
 dialog('<section class="game-menu"><h2>Game menu</h2><p class="menu-context">'+(PRACTICE?'Practice save · main expedition untouched':'Your expedition · Turn '+state.turn)+' · '+safe($('era').textContent)+'</p><div class="subtabs menu-tabs" aria-label="Game menu sections">'+Object.entries(menuSections).map(([key,label])=>'<button data-do="game-menu-tab" data-key="'+key+'" aria-pressed="'+(key===section)+'">'+label+'</button>').join('')+'</div><div class="menu-rows">'+rows[section]+'</div></section>');
}
function help(){dialog('<h2>Build a civilization</h2><p>Explore with your scout, improve land with a builder and found cities with settlers. Tap Next action to cycle unresolved orders. Wait rests a unit until you wake it, and a unit on Auto acts by itself each turn. When all enabled orders are clear, the same button ends the turn. Tap a city banner to choose production.</p><div class="list"><div class="row"><span class="icon">⌖</span><div class="copy"><strong>Explore</strong><small>Tap a unit, then tap a highlighted hex to move. Tap another unit to give it orders. Use Inspect to pause move mode. Drag to pan; pinch to zoom. Right-click or hold a tile for more actions.</small></div></div><div class="row"><span class="icon">⚑</span><div class="copy"><strong>Expand</strong><small>Move a Settler at least 3 hexes away, then Found city.</small></div></div><div class="row"><span class="icon">⚒</span><div class="copy"><strong>Develop</strong><small>Builder improves own territory. Cities produce projects; research unlocks upgrades.</small></div></div><div class="row"><span class="icon">✦</span><div class="copy"><strong>Build wonders</strong><small>Great Library, canals, railways, power grid. Complete an Atlas or reach 140 prestige with 3 cities + 4 technologies.</small></div></div><div class="row"><span class="icon">◷</span><div class="copy"><strong>Rewrite history</strong><small>Fork any saved turn. Switch between alternate branches. Game is saved in this browser.</small></div></div></div><p class="small-note">A fictional historical strategy game. Technical and historical rules are deliberately simplified for play.</p><button class="choice" data-do="map-key">Map key &amp; view <span>›</span></button>')}
document.addEventListener('change',e=>{if(dlg.classList.contains('scenario-workspace')&&e.target.matches('.scenario-fields select,.scenario-fields input'))scenarioRead()});
document.addEventListener('click',async e=>{const b=e.target.closest('button[data-do]');if(!b||b.disabled||switching)return;if(autoRunning){toast('Stop automation first.');return}let d=b.dataset,id=Number(d.id);switch(d.do){
case 'practice-game':location.href='./?v=91-scouts-20261228&practice=1';break;case 'main-campaign':location.href='./?v=91-scouts-20261228';break;case 'vow-ask':{const h=vowAsk({G,engine,state,map,safe},d.kind,Number(d.size));if(h)dialog(h);break;}case 'vow-swear':if(act({type:'vow',kind:d.kind,size:Number(d.size)})){dlg.close();toast(state.log[0].text)}break;case 'vow-give':if(act({type:'vow-give',rival:id,gold:Number(d.gold)}))toast(state.log[0].text);break;case 'vow-visit':{const order=G.vowVisitOrder(engine,state,map);if(order){chooseTab('orders');act(order)}break;}case 'river-charter-locate':{const q=G.riverCharterView(engine,state,map);if(!Number.isInteger(q?.target))break;dlg.close();clearBattleFocus();resourceSelection=null;selected=q.target;unitId=null;cityId=null;moving=false;chooseTab('orders');mapView.center(q.target);toast(q.title);break;}
 case 'river-charter-step':{const q=G.riverCharterOrder(engine,state,map);if(q?.type!=='move')break;dlg.close();chooseUnit(q.unit);act(q);break;}
 case 'river-charter-choice':if(act({type:'river-charter-choice',choice:Number(d.choice)})){if(state.riverCharter?.stage==='complete'){dlg.close();toast('River Charter earned · +8 food.')}else riverCharterMenu()}break;
 case 'opening-menu':openingMenu();break;case 'opening-detail':openingMenu(d.key);break;case 'ruin-locate':{const q=G.pendingFinds(state).find(q=>q.key===d.key);if(q&&state.sites.includes(q.tile)){dlg.close();chooseTab('orders');selected=q.tile;unitId=null;cityId=null;moving=false;mapView.center(selected);render()}break;}case 'ruin-search':if(act({type:'ruin-search',key:d.key})){dlg.close();toast('Searching · cache ready next turn.')}break;case 'ruin-encounter':if(act({type:'ruin-encounter',key:d.key})){dlg.close();toast(state.log[0]?.text||'Expedition arranged.')}break;case 'opening-choose':{const before=G.pendingFinds(state).find(q=>q.key===d.key);if(before&&act({type:'opening-find',key:d.key,choice:Number(d.choice),loot:dlg.querySelector('input[name="find-loot-mode"]:checked')?.value||'keep'})){dlg.close();const q=G.allFinds(state).find(v=>v.key===d.key);toast(state.log[0]?.text||q.detail+'.')}break;}case 'show-threat':showThreat(id);break;case 'ack-threat':waits().add('threat:'+id);saveWaits();dlg.close();render();break;case 'combat':openBattleOrDialog(getUnit(),d.id!==undefined&&Number.isInteger(id)?id:null);break;
case 'close-battle-focus':{const resume=!!battleFocus?.resumeMoving;clearBattleFocus();moving=resume&&manualMoveReady(getUnit());render();break}
case 'inline-battle-move':{const f=focusedBattle();if(f?.offer&&f.offer.quote===d.quote)await moveFocusedSetup(f.offer);break}
case 'cycle-battle-target':cycleBattleTarget();break;
case 'frontier-select-unit':selectFrontierAttacker(id);break;
case 'frontier-retreat':{const u=getUnit(),q=u&&G.frontierWithdrawal(engine,state,map,u);if(q?.tile===Number(d.tile)&&act(q)){moving=false;render();toast('Withdrawn from known frontier danger.')}break;}
case 'caravan-rescue':if(act({type:'caravan-rescue',target:id}))toast('Caravan rescue pledged.');break;
case 'frontier-parley':{const f=focusedBattle();if(!f?.direct||f.target.kind!=='hostile'||mapView.isAnimating())break;const q=G.frontierParleyOffer(engine,state,map,f.u,f.target.id);if(!q||q.quote!==d.quote){toast('Terms changed. Select the camp again.');clearBattleFocus();render();break}if(act({type:'frontier-parley',unit:f.u.id,target:q.target,quote:q.quote})){clearBattleFocus();moving=false;render();toast('Raider camp stood down · +'+q.gold+' gold'+(state.caravanContract?.stage==='failed'&&state.caravanContract.target===q.target?' · caravan rescue failed.':' · no injuries.'))}break;}
case 'battle-setup':{
 const u=getUnit(),targetTile=Number(d.targetTile);if(!u)break;
 // Re-quote the displayed position against the current board. The move
 // uses the ordinary reducer and never queues an attack.
 const matches=q=>q.tile===id&&q.target.id===Number(d.target)&&q.target.rival===Number(d.rival)&&q.target.kind===d.kind&&q.quote===d.quote;
 const q=attackSetups(engine,state,map,u,null).find(matches)||attackSetups(engine,state,map,u,targetTile).find(matches);
 if(!q){toast('Position changed. Review the attack again.');combatMenu(u,targetTile);break}
 if(act({type:'move',unit:u.id,tile:q.tile,knownOnly:true})){
  dlg.close();const committed=state;await animateAutoStep();
  const live=getUnit();if(state===committed&&live?.id===u.id&&live.tile===q.tile&&live.mp>0&&!document.hidden&&tab==='orders'&&!dlg.open)enterBattleFocus(live,targetTile,q.target);
 }break
}
case 'confirm-attack':{const a={type:'attack',unit:unitId,rival:Number(d.rival),target:id,kind:d.kind};if(act(a)){clearBattleFocus();dlg.close()}break;}
case 'game-menu-tab':gameMenu(d.key);break;case 'undo-order':undoOrder();break;case 'next-idle-unit':{const ready=currentUnitRoster()('ready').map(r=>r.unit),i=ready.findIndex(u=>u.id===unitId),u=ready[(i+1)%ready.length];if(u){dlg.close();chooseUnit(u.id)}break;}
case 'next-idle-city':{const idle=state.cities.filter(idleCityNotice).sort((a,b)=>a.id-b.id),key=state.seed+':'+archive.active+':'+state.turn,i=idle.findIndex(c=>c.id===(idleCityCursor?.key===key?idleCityCursor.id:cityId)),c=idle[(i+1)%idle.length];if(c){idleCityCursor={key,id:c.id};projectDialog(c.id)}break;}
case 'wake-all':{const count=state.units.filter(G.resting).length;if(count&&act({type:'wake-all'})){unitDialog('all');toast(count+' units woken · movement unchanged')}break;}
case 'repeat-project':if(act({type:'repeat-project',city:id,project:d.key||null})){projectDialog(id,d.category,d.mode,true);toast(d.key?'Repeat production enabled':'Repeat production stopped')}break;
case 'bulk-open':bulkMenu(d.kind);break;case 'bulk-reserve':if(bulkPending)bulkMenu(bulkPending.kind,id);break;case 'bulk-confirm':confirmBulk();break;case 'promotion-menu':promotionMenu();break;case 'specialize':if(act({type:'specialize',unit:unitId,key:d.key})){dlg.close();toast('Veteran specialty chosen.')}break;case 'upgrade-menu':upgradeMenu();break;case 'upgrade-unit':if(act({type:'upgrade-unit',unit:unitId})){dlg.close();toast('Unit upgraded.')}break;case 'fortify':act({type:'fortify',unit:unitId});break;case 'wake':if(act({type:'wake',unit:unitId}))render();break;
case 'diplomacy':diplomacyMenu(id);break;case 'court-exchange':if(act({type:'court-exchange',rival:id,kind:d.kind})){diplomacyMenu(id);toast(state.log[0]?.text||'Exchange complete.')}break;
case 'city-state-menu':cityStateMenu(id);break;
case 'city-state-filter':cityStateFilter=d.mode;render();break;
case 'city-state-favour':if(act({type:'city-state-favour',id,...(d.choice?{choice:d.choice}:{})})){cityStateMenu(id);toast('Favour received.')}break;
case 'city-state-sign':if(act({type:'city-state-pact',id})){cityStateMenu(id);toast('Friendship compact established.')}break;
case 'city-state-locate':{const q=G.cityStateOffer(state,id,engine);if(q){dlg.close();chooseTab('orders');mapView.center(q.city.tile)}break;}

case 'declare-war':if(d.mode!=='sure'){const r=state.rivals[id];if(r)dialog('<h2>Declare war on '+safe(r.name)+'?</h2><p>'+(G.activeTreaty(r)?safe(G.TREATY_TYPES[G.treatyKind(r)].name)+' ends at once. ':'')+'Units of both sides may attack from this turn.</p><button class="choice danger-treaty" data-do="declare-war" data-mode="sure" data-id="'+id+'"><span>Declare war</span><span>›</span></button><button class="choice" data-do="diplomacy" data-id="'+id+'"><span>Back</span><span>›</span></button>');break}if(act({type:'war',rival:id})){dlg.close();chooseTab('intel')}break;
case 'make-peace':if(act({type:'peace',rival:id})){dlg.close();chooseTab('intel')}break;
case 'society-pane':societyPane=d.mode;render();sheet.scrollTop=0;break;case 'council-filter':councilFilter=['all','available','rivals'].includes(d.mode)?d.mode:'all';councilSelection=null;render();break;case 'council-profile':councilSelection=d.key;render();sheet.querySelector('#council-profile')?.scrollIntoView({block:'nearest'});break;case 'city-workers':cityWorkers(id);break;case 'pin-work-tile':if(act({type:'pin-work-tile',city:id,tile:Number(d.tile)}))cityWorkers(id);break;case 'clear-work-pins':if(act({type:'clear-work-pins',city:id}))cityWorkers(id);break;case 'work-policy':cityId=id;act({type:'work-policy',city:id,key:d.key});break;case 'pantheon-menu':pantheonMenu();break;
case 'gear-tree-learn':await changeGearTree(d.key,true);break;
case 'gear-tree-select':await changeGearTree(d.key,false);break;
case 'atlas-pack':if(!equipmentMode(state)&&!state.victory&&state.units.some(u=>u.type==='traveler'))act({type:'equipment-start'});packMoving=false;backpackMenu();break;
case 'equipment-slot':packSelected='slot:'+d.key;packMoving=false;backpackMenu();break;
case 'gear-equip':{const item=[...stashItems(state),...packLoot(state)].find(x=>x.id===d.key);if(item&&act({type:'gear-equip',key:d.key})){packSelected='slot:'+equipmentSlot(item);packMoving=false;backpackMenu();toast('Equipment changed.')}break;}case 'throne-gear':throneGearMenu(d.key);break;
case 'pack-select':packSelected=d.key;packMoving=false;backpackMenu();break;
case 'pack-move-mode':packSelected=d.key;packMoving=!packMoving;backpackMenu();break;
case 'pack-place':if(act({type:'gear-move',key:packSelected,x:Number(d.x),y:Number(d.y)})){packMoving=false;backpackMenu()}break;
case 'pack-rotate':if(act({type:'gear-rotate',key:d.key})){packMoving=false;backpackMenu()}break;
case 'pack-auto':if(act({type:'gear-autopack'})){packMoving=false;backpackMenu()}break;case 'sanctuary':dialog(sanctuaryMenuHtml());break;case 'sanctuary-restore':if(!sanctuaryWorkshopAllowed()){toast('The workshop is in your latest jump.');break}if(act({type:'sanctuary-restore',key:d.key})){dialog(sanctuaryMenuHtml());const work=dlg.querySelector('.sanctuary-workshop');if(work)work.open=true;toast(state.log[0]?.text||'One charge restored.')}break;case 'sanctuary-craft':if(!sanctuaryWorkshopAllowed()){toast('The workshop is in your latest jump.');break}if(act({type:'sanctuary-craft',key:d.key})){dialog(sanctuaryMenuHtml());const work=dlg.querySelector('.sanctuary-workshop');if(work)work.open=true;toast(state.log[0]?.text||'Gear crafted.')}break;case 'sanctuary-build':if(act({type:'sanctuary-build',key:d.key})){const room=d.mode==='travel'&&dlg.querySelector('.sanctuary-travel-facilities');if(room){room.innerHTML=sanctuaryFacilityHtml(state,{travel:true});const summary=room.closest('details')?.querySelector('summary');if(summary)summary.textContent='Sanctuary · '+chronoGems(state)+' Chrono gems'}else dialog(sanctuaryMenuHtml());toast('Facility built · ready for your next jump.')}break;
case 'gear-auto-sell':if(act({type:'gear-auto-sell',on:d.on==='true'})){backpackMenu();const settings=dlg.querySelector('.pack-loot-settings');if(settings)settings.open=true}break;
case 'gear-compare':{const html=gearComparisonHtml(state,d.key);if(html)dialog(html);break;}
case 'gear-replace':if(act({type:'gear-replace',key:d.key,old:d.old})){packSelected=d.key;packMoving=false;backpackMenu();toast('Gear swapped · previous item stored.')}break;
case 'gear-take':if(act({type:'gear-take',key:d.key})){packSelected=d.key;packMoving=false;backpackMenu();toast(state.log[0]?.text||'Gear packed.')}break;
case 'gear-leave':if(act({type:'gear-discard',key:d.key})){packMoving=false;backpackMenu();toast(state.log[0]?.text||'Gear stored at the sanctuary.')}break;
case 'gear-choose':usePackedGear(d.key);break;
case 'gear-enhance':{const h=socketMenuHtml(state,d.key,{craftAllowed:sanctuaryWorkshopAllowed()});if(h)dialog(h);break;}
case 'gear-socket':if(packItems(state).some(x=>x.id===d.key&&gearStats(x).socket)&&!sanctuaryWorkshopAllowed()){toast('Reforge in your latest jump.');break}if(act({type:'gear-socket',key:d.key,socket:d.socket})){backpackMenu();toast(state.log[0]?.text||'Gear enhanced.')}break;
case 'pattern-target':if(act({type:'gear-use',key:d.key,kind:d.kind})){backpackMenu();toast(state.log[0]?.text||'Improvement built.')}break;
case 'forge-target':case 'courier-target':if(act({type:'gear-use',key:d.key,target:id})){backpackMenu();toast(state.log[0]?.text||'Gear used.')}break;
case 'gear-target':if(act({type:'gear-use',key:d.key,rival:Number(d.rival),target:id})){dlg.close();chooseTab('orders');toast(state.log[0]?.text||'Emergency pulse used.')}break;
case 'pantheon-review':{if(!Object.hasOwn(G.PANTHEONS,d.key))break;const html=pantheonReviewHtml(d.key,G.pantheonStrength(state),G.pantheonPreview(state,map,d.key,G.owners(state),engine),G.pantheonOf(state));if(html)dialog(html);break;}
case 'pantheon-confirm':if(act({type:'pantheon',key:d.key})){dlg.close();toast('Founding tradition established.')}break;
case 'civic-pane':civicPane=d.mode;render();sheet.scrollTop=0;break;case 'culture-start':if(act({type:'culture-start'}))toast('Civic development begins.');break;case 'civic-study':case 'civic-policy':case 'civic-auto':case 'civic-focus':act({type:d.do,key:d.key});break;case 'society-act':if(d.mode==='choose-patron'){const l=G.LEADERS[d.key];if(l)dialog('<h2>Invite '+safe(l.name)+'?</h2><p>'+safe(unityText(l.ability))+' · '+safe(l.unit.name)+'</p><p>One patron per timeline. This choice applies to every city.</p><button class="choice primary" data-do="confirm-patron" data-key="'+d.key+'">Invite</button>');break;}act({type:d.mode,key:d.key});break;case 'confirm-patron':if(act({type:'choose-patron',key:d.key})){dlg.close();toast('Your council has a new patron.')}break;case 'expedition-open':expeditionMenu(d.id===undefined?null:id);break;case 'publish-museum':if(act({type:'publish-museum'}))toast('The public museum opens.');break;case 'expedition-choose':expeditionReturn(id,Number(d.choice),d.legendary==='1');break;case 'atlas-adventure':toggleAtlasAdventure();break;case 'atlas-gates':gatesMenu();break;case 'atlas-gate-step':gateStep(id);break;case 'atlas-journey-stop':{const h=state.units.find(u=>u.type==='traveler');if(h&&act({type:'journey-stop',unit:h.id})){dlg.close();toast('Atlas stops here. Her gate stays marked.')}break;}case 'hero-orders':heroOrders();break;case 'hero-wait':dlg.close();waitSelected();break;case 'hero-fortify':if(act({type:'fortify',unit:unitId}))dlg.close();break;case 'hero-wake':if(act({type:'wake',unit:unitId}))dlg.close();break;case 'hero-rally':case 'hero-ward':if(act({type:d.do==='hero-rally'?'rally':'ward',unit:unitId}))dlg.close();break;case 'locate-gate':dlg.close();chooseTab('orders');mapView.center(id);break;case 'attune-gate':{const t=G.nearbyGates(state,map)[0];if(t!==undefined&&act({type:'attune-gate',tile:t,unit:unitId}))toast('Ancient gate awakened · +4 science · relics renewed');break;}case 'rally':act({type:'rally',unit:unitId});break;case 'home':dlg.close();openHome();break;case 'saga-show':showSaga();break;case 'saga-length-menu':dialog(beginLocationHtml(G,archive));break;case 'saga-start-parallel':if(await sagaSwitch(beginSaga(G,archive,{parallel:true,duration:existingLocationDuration(G,state)})))toast('Parallel journey begins.');break;case 'rebuild-choice':if(act({type:'rebuild-choice',key:d.key})){render();const card=sheet.querySelector('.rebuilding');if(card)card.open=true;}break;case 'roman-menu':dialog(romanDialog(engine,state));break;case 'roman-choose':if(act({type:'roman-choice',key:d.key})){dialog(romanDialog(engine,state));toast('Council policy adopted.')}break;case 'harvest-menu':dialog(harvestDialog(engine,state));break;case 'harvest-choose':if(act({type:'harvest-choice',key:d.key})){dialog(harvestDialog(engine,state));toast('Harvest response adopted.')}break;case 'saga-mystery':dialog(mysteryHtml(archive));dlg.classList.add('codex-workspace');break;case 'saga-new-run':locationMenu();break;case 'saga-confirm-restart':{const offer=landingOffers.find(q=>q.id===d.key&&q.quote===d.destinationQuote);if(!offer){toast('Choose the destination again.');break}const seed=offer.seed,next=G.newArchive(seed,true,{peacefulRefit:1,patternGear:1,worldsmith:1,worldLaws:1,legendaryRoutes:1,otherTraveller:1,rosterVersion:5,fieldCare:1,companionTravel:1,pavedRoads:1,mountainPass:1,fieldworks:1,sanctuaryStar:1,moreWorlds:G.MORE_WORLDS,guardianAid:1,rareGear:1,...offer.settings,culture:true,openingPace:1,openingAdventure:1,expandedArms:1,expandedWorks:1,tacticalRules:2,pincerRules:1,regionalNames:1,openingArtisans:2,foundingCouncil:1,firstRuin:1,unityRules:1,deliberateEconomy:1,urbanSites:1,equipmentMode:1,gearTreeMode:1,wearableBuilds:1,riverNetworks:1,regionalClimate:1,riverStories:1,spacedGates:1,relicRecharge:1,classicErrands:1,frontierEncounters:1,frontierStories:1,frontierGuide:1,frontierParley:1,frontierPressure:1,frontierTactics:1,caravanRescue:1,battlefieldRules:1}),hash=engine.hash(originalSource),candidate=G.commit({...next,rules:{[hash]:originalSource}},engine.intern({...G.current(next),ruleKey:hash}));const result=restartAtDestination(G,unifyRogueCampaign(G,archive),candidate,offer);if(result.error)toast(result.error);else if(await installCampaign(result.archive,{replace:true,screen:'orders'})){landingOffers=[];freshAuto();showArrival();toast(expeditionDebriefToast(archive))}break;}case 'saga-mastery':masteryMenu();break;case 'saga-mastery-buy':await learnMastery(d.key);break;case 'saga-begin':if(await sagaSwitch(beginSaga(G,archive,{parallel:d.mode==='parallel'})))toast('The first chapter begins.');break;case 'saga-open':if(await sagaSwitch(openSagaChapter(G,archive,d.key)))toast('Returned to this world.');break;case 'saga-travel':sagaTravelMenu();break;case 'saga-escape':sagaTravelMenu(true);break;case 'saga-confirm-travel':{const picked=name=>[...dlg.querySelectorAll('input[name='+name+']:checked')].map(x=>x.value).filter(Boolean);const destination=dlg.querySelector('input[name=jump]:checked');if(await sagaSwitch(advanceSaga(G,engine,archive,{artifacts:picked('artifact'),companions:picked('companion'),knowledge:picked('knowledge'),gear:picked('gear'),...crossingRules(),evacuate:d.mode==='escape',jump:destination?.value,duration:destination?.dataset.destinationDuration,destinationQuote:destination?.dataset.destinationQuote})))toast('The chronicle continues.');break;}case 'atlas-journal':dlg.close();chooseTab('history');break;case 'history-tools':dlg.close();chooseTab('history','timeline');break;case 'atlas-voice-toggle':atlasVoice=!atlasVoice;try{localStorage.setItem(VOICE_STORE,atlasVoice?'on':'off')}catch{}render();break;case 'other-traveller-trade':if(act({type:'other-traveller-trade'})){render();const letter=sheet.querySelector('.other-traveller');if(letter)letter.open=true;toast('Vale’s maps are yours.')}break;case 'history-pane':historyPane=visibleJournalPane(d.mode);render();sheet.scrollTop=0;break;case 'traveler-kit':dlg.close();chooseTab('history','kit');break;case 'gadget':gadgetMenu(d.mode);break;case 'use-medkit':if(act({type:'gadget',gadget:'medkit',unit:id})){dlg.close();toast('Medical kit used.')}break;case 'recharge':if(act({type:'recharge',policy:1}))toast('Battery recharged.');break;case 'echo':{const out=G.recoverEcho(engine,archive,d.tech,id);if(out.error){toast(out.error);break}update(out.state);toast('Knowledge recovered from alternate history.');break;}case 'auto-tab':automationMenu(d.mode);showAutomationTabs();break;case 'project-tab':projectDialog(id,d.mode,d.queue);break;case 'queue-mode':projectDialog(id,d.category,d.mode);break;case 'queue-project':if(act({type:'queue-project',city:Number(d.city),project:d.project})){projectDialog(Number(d.city),d.category,'queue');}break;case 'queue-up':case 'queue-remove':if(act({type:d.do,city:id,index:Number(d.index)}))projectDialog(id,d.category,d.mode,true);break;case 'city-governor':cityGovernorMenu(id);break;case 'city-planner':dialog(cityPlannerHtml(G,engine,state,map,id,{focus:d.focus,horizon:Number(d.horizon)}));break;case 'city-planner-apply':{const p=cityPlanner(engine,state,map,id,{focus:d.focus,horizon:Number(d.horizon)}),o=p?.options.find(q=>q.id===d.key);if(o){const r=applyCityPlan(engine,state,map,o.orders);if(r.error)toast(r.error);else{update(r.state);dialog(cityPlannerHtml(G,engine,state,map,id,{focus:p.focus,horizon:p.horizon}))}}break;}case 'city-mode':if(state.cities.some(c=>c.id===id)&&Object.hasOwn(CITY_MODES,d.mode)){autoCities[cityKey(id)]={...cityConfig(id),mode:d.mode};saveAuto();autoDone=null;render();cityGovernorMenu(id)}break;case 'unit-home':unitHomeMenu(id);break;case 'assign-home':if(act({type:'assign-home',unit:id,city:Number(d.city)})){dlg.close();toast('Home city assigned.')}break;case 'national-advisor':nationalAdvisor();break;case 'automation':automationMenu();break;case 'auto-preset':autoPreset(d.mode);break;case 'run-automation':dlg.close();runAutomation();break;case 'unit-auto-toggle':toggleAutoUnit(unitId);break;case 'context-auto':dlg.close();toggleAutoUnit(id);break;case 'context-unit':dlg.close();chooseUnit(id);break;case 'context-wake':dlg.close();chooseUnit(id);act({type:'wake',unit:id});break;case 'context-unit-move':dlg.close();chooseUnit(id);moving=true;render();break;case 'context-wait':dlg.close();act({type:'hold',unit:id});break;case 'context-skip':dlg.close();skipUnit(id);break;case 'wake-unit':dlg.close();chooseUnit(id);act({type:'wake',unit:id});break;case 'context-improve':dlg.close();chooseUnit(id);act({type:'improve',unit:id});break;case 'context-settle':dlg.close();chooseUnit(id);act({type:'settle',unit:id});break;case 'context-city':dlg.close();chooseCity(id);chooseTab('cities');break;case 'context-rush':dlg.close();act({type:'buy',city:id});break;case 'context-inspect':dlg.close();moving=false;selectTile(id);break;case 'context-center':dlg.close();mapView.center(id);break;case 'context-move-here':dlg.close();if(getUnit()?.mp)act({type:'move',unit:unitId,tile:id,knownOnly:true});break;case 'review-turn':dlg.close();reviewTurn(true);break;case 'wait-selected':waitSelected();break;case 'reminders':reminderSettings();break;case 'end-anyway':dlg.close();act({type:'turn'});break;case 'wait-unit':act({type:'hold',unit:id});reviewTurn(true);break;case 'review-unit':dlg.close();chooseUnit(id);break;case 'review-research':dlg.close();chooseTab('research');break;case 'study-progress-open':dlg.close();if(d.mode==='culture'){societyPane='civics';civicPane='study';chooseTab('society')}else{researchPlanning=false;chooseTab('research')}break;case 'unit':chooseUnit(id);break;case 'unit-dialog':dlg.close();chooseUnit(id);break;case 'unit-list':unitDialog();break;case 'unit-codex':unitCodex('all',false,d.city===undefined?null:Number(d.city));break;case 'codex-filter':unitCodex(d.mode);break;case 'codex-detail':codexDetail(d.key);break;case 'codex-back':unitCodex(unitCodexFilter,true);break;case 'codex-close':dlg.close();break;case 'codex-city':projectDialog(id,'unit');break;case 'unit-filter':unitDialog(d.mode);break;case 'cycle-unit':cycleUnit();break;case 'city-details':chooseTab('cities');break;case 'history':dlg.close();chooseTab('history');break;case 'choose-city':chooseCity(id);break;case 'rename-city':renameCityMenu(id);break;case 'move':moving=!moving;clearToast();render();break;case 'settlement-go':{const u=getUnit(),hint=settlementRecommendation(engine,state,map,u,auto.focus);if(hint?.canGo&&!hint.traveling&&hint.tile===Number(d.tile)&&act({type:'move',unit:u.id,tile:hint.tile,knownOnly:true,settlementRoute:true})){moving=false;render();toast(getUnit()?.settlementTarget!==undefined?'Heading to the settlement site.':'Site reached · found city when ready.')}break;}
case 'settlement-stop':{const u=getUnit();if(u&&act({type:'settlement-stop',unit:u.id})){moving=false;render();toast('Settlement route cancelled.')}break;}
case 'founding-options':foundingOptions(id);break;case 'settle-council':if(act({type:'settle',unit:id,councilChoice:Number(d.choice)}))dlg.close();break;case 'settle':act({type:'settle',unit:unitId});break;case 'improve':act({type:'improve',unit:unitId});break;case 'build-options':buildOptions(d.id===undefined?unitId:id);break;case 'build-kind':if(act({type:'improve',unit:id,kind:d.kind})){dlg.close();chooseUnit(id)}break;
case 'inspect-building':inspectBuilding({id,key:d.key,faction:0});break;case 'demolish-building':{const q=demolitionReview;if(!q||q.city!==id||q.key!==d.key){toast('Review this building first.');break}if(act({type:'demolish-building',city:id,key:d.key,quote:q.quote})){demolitionReview=null;dlg.close();toast('Building demolished · Undo this turn.')}break;}case 'project-dialog':projectDialog(id,d.category,d.mode||null);break;case 'idle-recommend':{const c=state.cities.find(c=>c.id===id),q=c&&cityQuickAdvice(c);if(q?.key===d.project){if(act({type:'project',city:id,project:q.key}))toast(q.title+' · '+c.name)}else{toast('Production advice has changed.');if(c)projectDialog(id)}break;}case 'project':if(act({type:'project',city:Number(d.city),project:d.project}))dlg.close();break;case 'stop-program':if(act({type:'stop-program',city:id})){dlg.close();toast('Standing program stopped.')}break;case 'research':if(act({type:'research',tech:d.tech})){if(guidedResearch)chooseTab('orders');else if(dlg.open)nationalAdvisor()}break;case 'research-mode':researchPlanning=d.mode==='plan';render();sheet.scrollTop=0;break;case 'research-focus':if(tab==='research'&&researchPlanning&&G.techCatalog(state).some(t=>t.id===d.tech)){researchFocus=d.tech;render();sheet.scrollTop=0;}break;case 'plan-research':if(act({type:'plan-research',tech:d.tech})){sheet.scrollTop=0;toast('Research plan updated.');}break;case 'clear-research-plan':act({type:'clear-research-plan'});break;case 'remove-research-plan':act({type:'remove-research-plan',tech:d.tech});break;case 'rush':if(act({type:'buy',city:id}))toast('Production funded. Completes next turn.');break;case 'treasury-purchase':treasuryPurchase(d.kind,id,d.quote);break;case 'treasury-confirm':treasuryConfirm();break;case 'treasury-back':treasuryMenu();break;
case 'choose-agreement':agreementOptions(id);break;case 'revise-agreement':agreementOptions(id,true);break;case 'sign-agreement':if(act({type:'trade',rival:id,kind:d.kind})){dlg.close();moving=false;render()}break;case 'renegotiate':if(act({type:'renegotiate',rival:id,kind:d.kind})){diplomacyMenu(id);toast('Revised treaty signed.')}break;case 'trade':if(act({type:'trade',rival:id}))dlg.close();break;
case 'map-key':mapKey();break;case 'toggle-yields':case 'map-style':mapMode=mapStyle(d.do==='toggle-yields'?(mapMode==='yields'?'landscape':'yields'):d.mode);try{localStorage.setItem(gameStorageKey('chrono-map-style'),quietMapStyle(mapMode))}catch{}mapView.setMode(mapMode);if(dlg.open)dlg.close();render();toast(mapMode==='tactical'?'Tactical map · costs shown on reachable hexes':mapMode==='yields'?'Land survey · hides next turn':'Landscape map');break;case 'view-rivals':dlg.close();chooseTab('intel');break;case 'victory-paths':victoryMenu();break;case 'extend-campaign':if(act({type:'extend-campaign'})){victoryMenu();toast('Five victory paths now unlocked.')}break;case 'continue-campaign':if(act({type:'continue-campaign'})){dlg.close();chooseTab('orders');toast('Atlas continues her journey.')}break;case 'megas':dialog('<h2>Megaprojects</h2><p>Choose these in a city’s production menu once the technology is available.</p><div class="list">'+Object.entries(G.PROJECTS).filter(([k,p])=>p.type==='megaproject').map(([k,p])=>{let completed=state.cities.find(c=>c.buildings.includes(k)),building=state.cities.find(c=>c.project===k),holder=G.worldWonderHolder(state,k);return '<div class="row">'+thumb(k)+'<div class="copy"><strong>'+safe(p.name)+'</strong><small>'+(p.worldWonder?'World wonder · ':'')+safe(unityText(p.desc))+' · '+resourceIcon('production')+' '+G.projectCost(engine,state,k)+'</small>'+(building?progress(building.production,G.projectCost(engine,state,k),'gold'):'')+'</div><span class="badge">'+(completed?'Built':holder?'Completed elsewhere':building?'Building':state.techs.includes(p.req)?'Ready':'Locked')+'</span></div>'}).join('')+'</div>');break;
case 'return-current':snapshotPreview=null;render();mapView.center(selected);break;case 'preview-history':{let snap=archive.branches[archive.active].history[timeline];chooseTab('orders');snapshotPreview=G.directDiplomacyState(snap);moving=false;render();mapView.center(G.originTile(snap));break}
case 'fork':await forkTimeline();break;
case 'branch':mapView.clearMotion();archive=keepSagaOpen(G,{...archive,active:id});state=current();activateRules(state);timeline=archive.branches[id].history.length-1;selected=G.originTile(state);unitId=null;cityId=null;moving=false;mapView.center(selected);save();render();break;
case 'apply-rules':try{let text=$('rule-edit').value;changeRules(text);dlg.close();toast('Rule version switched.')}catch(err){toast('Rules rejected: '+err.message);dialog('<h2>Rules rejected</h2><p>'+safe(err.message)+'</p>')}break;
case 'restore-rules':fetch(new URL('./game.sp?v=99-harvest',import.meta.url)).then(r=>r.text()).then(t=>{changeRules(t);dlg.close();toast('Original rules restored.');render()});break;
case 'watch':location.href='./watch.html?v=91-scouts-20261228&pantheonStrength=1&cityStateDensity=normal&cityStateStrength=1';break;case 'sound':soundMenu();break;case 'sound-preview':playSound(d.mode==='gate'?'gate-awaken':['discovery','move'].includes(d.mode)?d.mode:'complete');break;case 'help':help();break;case 'metrics':metrics();break;case 'programming':programming();break;case 'sim':location.href='./simulation.html?v=91-scouts-20261228';break;case 'clear-cache':engine.clear();dlg.close();render();toast('Rule cache cleared.');break;
case 'campaign-backup':backupMenu();break;case 'new':scenarioMenu();break;case 'scenario-preset':scenarioMenu(d.key,true);break;case 'scenario-size':scenarioResize(d.key);break;case 'scenario-roll':$('scenario-seed').value=Math.floor(Math.random()*2147483647);scenarioRead();break;case 'scenario-review':scenarioReview();break;case 'scenario-back':scenarioMenu(null,true);break;case 'scenario-watch':scenarioWatch();break;
case 'confirm-new':{
 const next=G.newArchive(scenarioSeed??((Math.random()*2147483647)|0),true,{...scenarioDraft,peacefulRefit:1,patternGear:1,worldsmith:1,worldLaws:1,legendaryRoutes:1,otherTraveller:1,rosterVersion:5,fieldCare:1,companionTravel:1,pavedRoads:1,mountainPass:1,fieldworks:1,sanctuaryStar:1,moreWorlds:G.MORE_WORLDS,guardianAid:1,rareGear:1,culture:true,openingPace:1,openingAdventure:1,expandedArms:1,expandedWorks:1,tacticalRules:2,pincerRules:1,regionalNames:1,openingArtisans:2,foundingCouncil:1,firstRuin:1,unityRules:1,deliberateEconomy:1,urbanSites:1,equipmentMode:1,gearTreeMode:1,wearableBuilds:1,riverNetworks:1,regionalClimate:1,riverStories:1,spacedGates:1,relicRecharge:1,classicErrands:1,frontierEncounters:1,frontierStories:1,frontierGuide:1,frontierParley:1,frontierPressure:1,frontierTactics:1,caravanRescue:1,battlefieldRules:1}),hash=engine.hash(originalSource),candidate=G.commit({...next,...(archive.saga?.parallel||archive.legacyProfile?{legacyProfile:bankUnfinished(archive,G.current(archive))}:{}),rules:{[hash]:originalSource}},engine.intern({...G.current(next),ruleKey:hash}));
 if(await installCampaign(candidate,{replace:true,screen:'orders'})){scenarioDraft=null;scenarioSeed=null;auto.scouts=true;auto.builders=true;freshAuto();for(const k of Object.keys(seenGold))if(k.startsWith(state.seed+':'))delete seenGold[k];for(const k of Object.keys(seenContext))if(k.startsWith(state.seed+':'))delete seenContext[k];try{localStorage.setItem(CONTEXT_STORE,JSON.stringify(seenContext))}catch{}try{localStorage.setItem(GOLD_STORE,JSON.stringify(seenGold))}catch{}showArrival()}
 break;}
}});
sheet.addEventListener('input',e=>{if(e.target.id==='timeline-slider'){timeline=Number(e.target.value);let focus=e.target;let x=focus.getBoundingClientRect(); // redraw only after change; keep touch interaction stable
 let checkpoint=archive.branches[archive.active].history[timeline];const comp=sheet.querySelector('.compare>div');if(comp)comp.innerHTML='<small>Turn '+checkpoint.turn+' · snapshot</small><b>'+checkpoint.score+'</b><small>Prestige · '+checkpoint.cities.length+' cities</small>';let b=sheet.querySelector('[data-do=fork]');if(b)b.textContent='Fork from turn '+checkpoint.turn;}});
const navTabs=[...document.querySelectorAll('.nav button[data-tab]')];
 for(const b of navTabs){b.addEventListener('click',()=>{if(b.dataset.tab!==tab||snapshotPreview||(b.dataset.tab==='history'&&historyPane!=='journal'))chooseTab(b.dataset.tab)});b.addEventListener('keydown',e=>{const keys={ArrowRight:1,ArrowLeft:-1};let n=e.key==='Home'?0:e.key==='End'?navTabs.length-1:Object.hasOwn(keys,e.key)?(navTabs.indexOf(b)+keys[e.key]+navTabs.length)%navTabs.length:-1;if(n>=0){e.preventDefault();chooseTab(navTabs[n].dataset.tab);navTabs[n].focus()}})}
$('score-budget').onclick=scoreMenu;$('culture-budget').onclick=()=>studyMenu('culture');$('science-budget').onclick=()=>studyMenu('science');$('gold-budget').onclick=()=>treasuryMenu();$('attention').onclick=()=>{if(openContextCue())return;if(romanStatus(engine,state)?.canChoose&&!pendingOrders(state,reminders,reviewWaits(),map).threats.length)dialog(romanDialog(engine,state));else if(harvestStatus(engine,state)?.canChoose&&!pendingOrders(state,reminders,reviewWaits(),map).threats.length)dialog(harvestDialog(engine,state));else reviewTurn(true)};$('next').addEventListener('click',()=>nextAction());$('sound').addEventListener('click',soundMenu);setupAudio();$('more').addEventListener('click',()=>gameMenu('game'));$('close-dialog').onclick=()=>dlg.close();$('map-tools-toggle').onclick=()=>{const b=$('map-tools-toggle');b.setAttribute('aria-expanded',String(b.getAttribute('aria-expanded')!=='true'))};$('zoom-in').onclick=()=>mapView.zoom(1.25);$('zoom-out').onclick=()=>mapView.zoom(.8);$('center').onclick=()=>mapView.center(snapshotPreview?G.originTile(snapshotPreview):selected>=0?selected:G.originTile(state));$('map-key').onclick=()=>mapKey();$('mini-toggle').onclick=()=>{let o=$('overview');o.hidden=!o.hidden;$('mini-toggle').setAttribute('aria-pressed',String(!o.hidden));if(!o.hidden)mapView.drawMini()};
window.addEventListener('keydown',e=>{if(dlg.open)return;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&!['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)&&!e.target.isContentEditable&&undoReady()){e.preventDefault();undoOrder();return}if(e.key==='Enter'&&!['BUTTON','SUMMARY'].includes(e.target.tagName)){e.preventDefault();nextAction()}});
function renameCityMenu(id){
 const c=state.cities.find(c=>c.id===id);if(!c||state.victory||state.landing||snapshotPreview)return;
 dialog('<h2>Name your city</h2><p class="small-note">The city keeps all its buildings, people and history.</p><form class="city-rename-form" id="city-rename-form" data-id="'+id+'"><label for="city-name-input">City name</label><input id="city-name-input" name="cityName" type="text" value="'+safe(c.name)+'" maxlength="64" autocomplete="off" autocapitalize="words" required><p class="city-name-error" id="city-name-error" role="alert" hidden></p><button type="submit" class="primary">Save name</button></form>');
}
document.addEventListener('input',e=>{if(e.target.id==='city-name-input'&&$('city-name-error'))$('city-name-error').hidden=true});
document.addEventListener('submit',e=>{
 const form=e.target;if(form.id!=='city-rename-form')return;e.preventDefault();
 const name=$('city-name-input').value,id=Number(form.dataset.id),result=G.renameCityName(state,id,name),error=$('city-name-error');
 if(result.error){error.hidden=false;error.textContent=result.error;return}
 if(act({type:'rename-city',city:id,name:result.name})){dlg.close();toast('City named '+result.name+'.');return}
 error.hidden=false;error.textContent='Could not change the name right now.';
});
async function init(){try{source=await fetch(new URL('./game.sp?v=99-harvest',import.meta.url)).then(r=>{if(!r.ok)throw Error('Missing Sprout rules');return r.text()});originalSource=source;engine=await createEngine(source);const loaded=await shelf.load();archive=loaded.archive;if(loaded.blocked&&!archive)throw Error(loaded.warning||'Existing campaign unavailable');if(loaded.trimmed&&!loaded.blocked||loaded.checkpointConflict)lostTurns=loaded.warning;if(loaded.blocked||lostTurns||loaded.checkpointConflict)storageNotice(loaded.warning);const hadSave=!!archive;if(!archive){const p=practiceInitial(),seed=p?.seed??((Math.random()*2147483647)|0);archive=G.newArchive(seed,true,{peacefulRefit:1,patternGear:1,worldsmith:1,worldLaws:1,legendaryRoutes:1,otherTraveller:1,rosterVersion:5,fieldCare:1,companionTravel:1,pavedRoads:1,mountainPass:1,fieldworks:1,sanctuaryStar:1,moreWorlds:G.MORE_WORLDS,guardianAid:1,rareGear:1,id:'random',pace:'marathon',pantheonStrength:1,cityStateDensity:'normal',cityStateStrength:1,culture:true,openingPace:1,openingAdventure:1,expandedArms:1,expandedWorks:1,...(!PRACTICE?{parallel:parallelForChapter(seed,'stranded',4)}:{}),...(p?.settings||{}),tacticalRules:2,pincerRules:1,regionalNames:1,openingArtisans:2,foundingCouncil:1,firstRuin:1,unityRules:1,deliberateEconomy:1,urbanSites:1,equipmentMode:1,gearTreeMode:1,wearableBuilds:1,riverNetworks:1,regionalClimate:1,riverStories:1,spacedGates:1,relicRecharge:1,classicErrands:1,frontierEncounters:1,frontierStories:1,frontierGuide:1,frontierParley:1,frontierPressure:1,frontierTactics:1,caravanRescue:1,battlefieldRules:1});}archive={...archive,rules:{[engine.hash(source)]:source,...(archive.rules||{})}};archive=G.commit(archive,engine.intern({...G.ensureHero(G.current(archive)),ruleKey:G.current(archive).ruleKey||engine.hash(source)}));if(!PRACTICE){archive=unifyRogueCampaign(G,archive);if(!hadSave)archive={...archive,saga:{...archive.saga,jumpProfileVersion:4}}}archive=engine.intern(archive);state=current();activateRules(state);archive=keepSagaOpen(G,archive);state=current();map=G.campaignMap(state);save();selected=G.originTile(state);cityId=state.cities[0]?.id??null;unitId=state.units.find(u=>u.type===(state.landing?'settler':'scout')&&u.tile===selected)?.id??state.units.find(u=>u.tile===selected)?.id??null;timeline=archive.branches[archive.active].history.length-1;moving=manualMoveReady(getUnit())&&!waits().has(unitId);mapView=mountMap($('map'),{select:selectTile,gate:selectGate,building:inspectBuilding,unit:id=>{if(!mapView.isAnimating())chooseUnit(id)},city:id=>{if(!mapView.isAnimating())chooseCity(id)},route:previewRoute,context:contextMenu,resource:selectResource,yield:inspectYieldTile,foreign:inspectForeign,tileYields:(snapshot,tiles,tile)=>G.yields(engine,snapshot,tiles,tile),yieldVersion:()=>engine.source,figureBudget:density=>engine.runPolicy('figure-detail-budget',density)},$('mini-map'));mapView.setMode(mapMode);$('app').setAttribute('aria-busy','false');render();updateHome(hadSave);if(new URLSearchParams(location.search).get('studio')==='1')programming();}catch(err){$('home-status').textContent='Unable to load the local world. Refresh to retry.';sheet.innerHTML='<h2>World unavailable</h2><p class="warning">'+safe(err.message)+'</p><button onclick="location.reload()">Retry</button>';console.error(err)}}
init();
