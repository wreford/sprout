import {firstHourEnabled} from './first-hour.js';
import {singleCityFindChoice} from './single-city.js';
import {geometryOf} from './world-geometry.js';
import {ruinLoot,encounterLoot} from './atlas-pack.js?v=106-pack';
import {RUIN_ENCOUNTERS,ruinEncounterReceipt,ruinExpeditionReceipt,encounterCostText,encounterBonusText} from './ruin-encounters.js';
import {gamePace,pacedCost,earlyPacing} from './pace.js?v=92-culture';
// Optional early adventure opportunities, earned by actual milestones.
// No timers, randomness outside the seed, compulsory alerts, or repeated claims.
const choice=(name,text,bonus)=>Object.freeze({name,text,...bonus});
const find=(title,text,art,choices)=>Object.freeze({title,text,art,choices:Object.freeze(choices)});
export const OPENING_FINDS=Object.freeze({
 council:find('The first council','Families gather in the new settlement. They can offer skilled hands, protection, or knowledge. What should Atlas ask for?','atlas-first-council-v67.webp',[
  choice('Welcome the artisans','A builder joins the capital, with supplies to begin your next project.',{recruit:'builder',production:8}),
  choice('Raise a city guard','A company of infantry volunteers to defend the settlement.',{recruit:'warrior',gold:6}),
  choice('Share their knowledge','Learn the local traditions and finance early research.',{science:14,gold:16})
 ]),
 caravan:find('The wandering caravan','A caravan has taken shelter among the ruins. Its people offer to share what they know.','atlas-resource-accord-v54.webp',[
  choice('Invite the pathfinders','A scout joins the capital and shares maps.',{recruit:'scout',science:6}),
  choice('Trade for supplies','Stock the granaries and treasury.',{food:16,gold:22}),
  choice('Hire the craftspeople','A builder joins the capital with equipment.',{recruit:'builder',production:6})
 ]),
 archive:find('The buried archive','A sealed chamber holds tablets and engraved instruments, left by a forgotten culture.','atlas-research-v29.webp',[
  choice('Translate the tablets','Study the inscriptions for a breakthrough.',{science:24}),
  choice('Recover the instruments','Use the precision tools to improve construction.',{production:18,science:6}),
  choice('Share the find','Exchange the surplus artifacts for supplies.',{gold:30,food:8})
 ]),
 workshop:find('The abandoned workshop','An ancient forge survives beneath the collapsed roof. Its tools still work.','atlas-forge-v41.webp',[
  choice('Recover the tools','Give your capital a considerable construction boost.',{production:24}),
  choice('Train local defenders','An infantry company joins the capital.',{recruit:'warrior',gold:8}),
  choice('Exchange the metal','Trade recovered metal for food and supplies.',{gold:24,food:14})
 ]),
 observatory:find('The silent observatory','An engraved instrument points to the same stars as the gate. Its origin remains unexplained.','atlas-observatory-v56.webp',[
  choice('Study its calculations','Recover science from the extraordinary instrument.',{science:18,gold:8}),
  choice('Restore the mechanism','Use its moving parts in the capital’s workshops.',{production:20,science:8}),
  choice('Fund another expedition','Recover valuable material to fund the next journey.',{gold:35})
 ]),
 crossroads:find('A civilization takes root','The settlement has grown beyond mere survival. Its citizens want to invest in the next chapter.','atlas-foundation-v29.webp',[
  choice('Send a new expedition','A settler joins the capital with food for the journey.',{recruit:'settler',food:12}),
  choice('Build for the generations','Put labour and supplies toward the capital’s current project.',{production:28}),
  choice('Found a circle of scholars','Advance research and fund the scholars.',{science:22,gold:14})
 ]),
 horizon:find('The next horizon','News of your growing civilization has spread. Visitors bring an offer of support for a greater undertaking.','atlas-wonder-v29.webp',[
  choice('Mobilize the builders','Support an ambitious construction project.',{production:38}),
  choice('Extend our frontiers','A settler and funding for a new city.',{recruit:'settler',gold:25}),
  choice('Exchange new discoveries','A collection of discoveries and trade goods.',{science:30,gold:20})
 ]),
 exchange:find('A gathering of cultures','Travellers from distant lands arrive at the thriving settlement, bringing new ways to work, learn and explore.','atlas-trade-v29.webp',[
  choice('Invite the engineers','Apply new construction techniques to the capital.',{production:48}),
  choice('Exchange knowledge','Scholars share their discoveries across borders.',{science:40,gold:18}),
  choice('Welcome new citizens','A settler joins the capital with supplies.',{recruit:'settler',food:35,gold:15})
 ]),
 'frontier-tracks':find('Tracks beyond the den','The pack scatters. Hunters can chart its trails or send food home.','frontier-wolves-v190.webp',[
  choice('Chart the hunting trails','Share the hunters’ local map.',{radius:2}),
  choice('Supply the settlement','Share preserved food with the capital.',{food:9})
 ]),
 'frontier-hunt':find('The wild hunt','The boar is down. Preserve its meat or commission sturdy tools.','frontier-boar-v190.webp',[
  choice('Fill the granary','Preserve the meat for the capital.',{food:12}),
  choice('Carve useful tools','Use the recovered materials for construction.',{production:9})
 ]),
 'frontier-camp':find('The abandoned stores','The raiders have fled. Their stores and route records are yours.','frontier-raider-v190.webp',[
  choice('Read the route records','Chart the surrounding land and recover a little knowledge.',{radius:3,science:4}),
  choice('Refit the equipment','Equip the capital’s builders with useful material.',{production:12}),
  choice('Return the trade goods','Exchange the recovered goods for gold.',{gold:12})
 ]),
 'river-charter':find('The River Charter','A river community has lost its home to the rising waters. Atlas can chart a safe refuge and aid its people.','atlas-river-charter-v199.webp',[
  choice('Send provisions','Pay for immediate relief.',{food:8}),
  choice('Escort the survivors','Guide the community home.',{food:12})
 ]),
 testament:find('The first chapter of history','What began as a temporary refuge is now a civilization with a future of its own. Atlas can dedicate the next great effort to one legacy.','atlas-legacy-v29.webp',[
  choice('Leave a monument','Mobilize labour and resources for a great work.',{production:65}),
  choice('Leave a legacy of knowledge','Fund discoveries that will outlive Atlas.',{science:55,gold:20}),
  choice('Leave a prosperous land','A substantial gift to the treasury and granaries.',{gold:75,food:35})
 ])
});
// In the compact map notice, lead with the optional action, not a bare
// story heading. The full illustrated title still appears on opening it.
export const openingActionLabel=kind=>({
 council:'Meet the council',caravan:'Meet the caravan',archive:'Investigate archive',workshop:'Investigate workshop',
 observatory:'Investigate observatory',crossroads:'Plan the next chapter',horizon:'Explore new horizons',
 exchange:'Meet the travellers',testament:'Choose a legacy','river-charter':'Help the river community','frontier-tracks':'Follow the tracks','frontier-hunt':'Share the hunt','frontier-camp':'Recover the stores'
})[kind]||'Investigate discovery';
// The existing optional map notice identifies the newest unresolved find,
 // rather than becoming an anonymous counter once a second one appears.
export function openingNotice(finds){
 const latest=finds.reduce((best,q)=>!best||q.turn>=best.turn?q:best,null);
 if(!latest)return {text:'',label:'Optional discoveries'};
 const title=OPENING_FINDS[latest.kind].title,others=finds.length-1;
 return {text:title+(others?' · +'+others:''),label:'Optional discovery: '+title+(others?' and '+others+' other '+(others===1?'discovery':'discoveries'):'')+'. Open discoveries.'}
}
const RUINS=['caravan','archive','workshop','observatory'];
export const allFinds=s=>Array.isArray(s.fieldFinds)?s.fieldFinds:[];
export const pendingFinds=s=>s.victory||!s.cities?.length?[]:allFinds(s).filter(q=>q.resolved===undefined&&Object.hasOwn(OPENING_FINDS,q.kind));
// A search is an optional expedition action, not a new outstanding order.
// Only Atlas can search a nearby known ruin. A completed search remains
// available until explicitly claimed, or the traveler leaves this world.
export function ruinAdventure(s,q){
 const gear=ruinLoot(s,q);if(!gear||q.resolved!==undefined||s.victory||s.factionName)return null;
 const searched=Number.isInteger(q.searchTurn)&&q.searchTurn>=q.turn&&q.searchTurn<=s.turn;
 const hero=s.units?.find(u=>u.type==='traveler'),better=ruinLoot(s,q,true),meaningful=gear.affix!==better.affix||gear.gemAward!==better.gemAward;
 const nearby=!!hero&&Number.isInteger(q.tile)&&q.tile>=0&&q.tile<geometryOf(s).n&&geometryOf(s).distance(hero.tile,q.tile)<=1,located=!!s.sites?.includes(q.tile);
 const rogue=s.gearTreeMode===1,markEarned=!!ruinExpeditionReceipt(s),otherRoute=rogue&&(s.vaultGuardian?.stage==='active'||allFinds(s).some(v=>v!==q&&v.resolved===undefined&&ruinEncounterReceipt(v)));
 const route=RUIN_ENCOUNTERS[q.kind],receipt=ruinEncounterReceipt(q),remaining=receipt?Math.max(0,receipt.ready-s.turn):0;
 const searchWaiting=searched&&s.turn<=q.searchTurn,waiting=searchWaiting||remaining>0;
 let encounter=null;
 if(route){
  const item=encounterLoot(s,q),cost=route.cost,charge=s.traveler?.charge??6,hp=hero?.hp??100;
  const unavailable=receipt?'This encounter has already begun.':searched?'The deeper search is your chosen route.':rogue&&markEarned?'This world’s expedition mark is already earned.':otherRoute?'Complete the current expedition first.':s.landing?'Found a city first.':!hero?'Atlas is unavailable.':!located||!s.explored?.includes(q.tile)?'Visit a known ruin first.':!nearby?'Bring Atlas beside this ruin.':!hero.mp?'Atlas needs movement.':(cost.gold||0)>s.gold?'Not enough gold.':(cost.charge||0)>charge?'Not enough relic charge.':(cost.hp||0)>=hp?'Atlas needs more health to survive.':'';
  encounter={...route,item,started:!!receipt,readyTurn:receipt?.ready??null,remaining,waiting:remaining>0,canStart:!unavailable,reason:unavailable,costText:encounterCostText(route),bonusText:encounterBonusText(route)};
 }
 const reason=rogue&&!searched?'Physical gear stays in Sanctuary.':receipt?'This encounter is your chosen route.':searched?(searchWaiting?'The deeper cache will be ready next turn.':'This cache has already been searched.'):!meaningful?'This cache is already unusually well preserved.':!hero?'Atlas is unavailable.':!located?'This old discovery cannot be searched again.':!nearby?'Atlas is too far away. Search beside the ruin.':!hero.mp?'Atlas has no movement left. Search next turn.':'';
 const canSearch=!reason&&!s.landing;
 const waitLabel=receipt?('Expedition · '+remaining+' '+(remaining===1?'turn':'turns')+' left'):'Searching · ready next turn';
 return {...(rogue?{rogue:true,markEarned,otherRoute}:{}),item:receipt?encounter.item:searched?better:gear,better,searched,waiting,waitLabel,canSearch,hero,nearby,located,meaningful,reason,encounter};
}
export function beginRuinSearch(s,key){
 const q=pendingFinds(s).find(v=>v.key===key),info=ruinAdventure(s,q);
 if(!info?.canSearch)return info?.reason||'Choose an available ruin beside Atlas.';
 info.hero.mp=0;
 s.fieldFinds=s.fieldFinds.map(v=>v===q?{...v,searchTurn:s.turn}:v);
 return '';
}
// A commitment pays its quoted cost once. Rewards wait for an explicit
// recovery; Atlas is free to move on while the expedition finishes.
export function beginRuinEncounter(s,key){
 const q=pendingFinds(s).find(v=>v.key===key),info=ruinAdventure(s,q),d=info?.encounter;
 if(!d?.canStart)return d?.reason||'Choose an available ruin beside Atlas.';
 const {gold=0,charge=0,hp=0}=d.cost,hero=info.hero;
 hero.mp=0;delete hero.held;delete hero.standingFortify;if(hero.fortified)hero.fortified=false;s.gold-=gold;
 if(hp)hero.hp=(hero.hp??100)-hp;
 if(charge){const t=s.traveler||{anchor:hero.id,charge:6,max:6,used:0};s.traveler={...t,anchor:hero.id,charge:t.charge-charge,used:(t.used||0)+charge}}
 s.fieldFinds=s.fieldFinds.map(v=>v===q?{...v,encounter:{route:d.id,started:s.turn,ready:s.turn+d.turns}}:v);
 return '';
}
export function addFind(s,key,kind,tile,{deferred=false,firstRuin=false}={}){
 if(!s.arrival||s.factionName||(!deferred&&s.turn>50*gamePace(s).chapterScale)||!s.cities.length||allFinds(s).some(q=>q.key===key))return false;
 const gap=gamePace(s).findGap,last=allFinds(s).at(-1);
 // The founding council is already resolved, not a field adventure. A new
 // player who walks onto their first real ruin on turns 1–3 may investigate
 // it immediately. Keep the one ordinary receipt and restart the normal
 // discovery gap from this earned visit; every subsequent event waits.
 const early=firstRuin&&s.firstRuin===1&&s.turn<=3&&key==='ruin:'+tile&&RUINS.includes(kind)&&s.sites?.includes(tile)&&s.explored?.includes(tile)&&allFinds(s).length===1&&last?.kind==='council'&&last.resolved!==undefined;
 if(gap&&last&&s.turn-last.turn<gap&&!early)return false;
 s.fieldFinds=[...allFinds(s),{key,kind,tile,turn:s.turn}];return true
}
export function discoverFind(s,tile,seedOrder){
 if(s.openingTechBase===undefined||(Array.isArray(s.ruinSites)&&!s.ruinSites.includes(tile)))return false;
 const delayed=s.openingPace===1&&Array.isArray(s.deferredRuins)?s.deferredRuins:[],used=[...allFinds(s).filter(q=>q.key.startsWith('ruin:')),...delayed];
 const key='ruin:'+tile;if(used.length>=RUINS.length||used.some(q=>q.key===key))return false;
 const remaining=RUINS.filter(k=>!used.some(q=>q.kind===k)),kind=remaining[Math.floor(seedOrder*remaining.length)];
 if(addFind(s,key,kind,tile,{firstRuin:used.length===0}))return true;
 // Visiting a site during a quiet interval should not destroy its encounter.
 // Keep a bounded real receipt; it is not an alert until the ordinary gap ends.
 if(earlyPacing(s)&&s.arrival&&!s.factionName&&s.cities.length&&s.turn<=50*gamePace(s).chapterScale){
  s.deferredRuins=[...delayed,{key,kind,tile,seenTurn:s.turn}];
 }
 return false;
}
function openDeferredRuin(s){
 const waiting=s.deferredRuins;if(s.openingPace!==1||!Array.isArray(waiting)||!waiting.length)return;
 const q=waiting[0];if(addFind(s,q.key,q.kind,q.tile,{deferred:true})){
  s.fieldFinds=[...allFinds(s).slice(0,-1),{...allFinds(s).at(-1),seenTurn:q.seenTurn}];
  if(waiting.length===1)delete s.deferredRuins;else s.deferredRuins=waiting.slice(1);
 }
}
const aftermathKinds=Object.freeze({'frontier-wolves':'frontier-tracks','frontier-boar':'frontier-hunt','frontier-raider':'frontier-camp'});
export function rememberFrontierAftermath(s,target){
 if(s.frontierStories!==1||s.factionName||target?.vaultGuardian===1||!target?.cleared||target.cleared.by!=='player'||firstHourEnabled(s)&&s.firstHourTrail?.chart?.kind===target.type)return;
 const kind=aftermathKinds[target.type],key='aftermath:'+kind;
 if(!kind||allFinds(s).some(q=>q.key===key)||(s.deferredFrontier||[]).some(q=>q.key===key))return;
 s.deferredFrontier=[...(s.deferredFrontier||[]),{key,kind,tile:target.tile,seenTurn:s.turn,encounterId:target.id}];
}
function openDeferredFrontier(s){
 const waiting=s.deferredFrontier;
 if(s.frontierStories!==1||!waiting?.length||pendingFinds(s).some(q=>q.key.startsWith('aftermath:'))||allFinds(s).some(q=>q.key.startsWith('aftermath:')&&q.turn===s.turn))return;
 const q=waiting[0];
 if(addFind(s,q.key,q.kind,q.tile,{deferred:true})){
  s.fieldFinds=[...allFinds(s).slice(0,-1),{...allFinds(s).at(-1),seenTurn:q.seenTurn,encounterId:q.encounterId}];
  if(waiting.length===1)delete s.deferredFrontier;else s.deferredFrontier=waiting.slice(1);
 }
}
export function openingMilestones(s,projectTypes){
 if(s.openingTechBase===undefined||!s.cities.length||s.factionName)return;
 openDeferredRuin(s);
 openDeferredFrontier(s);
 if(s.turn>50*gamePace(s).chapterScale)return;
 const count=s.techs.length-s.openingTechBase,worlds=(s.expeditions||[]).length;
 if((s.turn>=6*gamePace(s).chapterScale&&(s.cities.length>=2||count>=4||worlds>=2))||(firstHourEnabled(s)&&s.turn>=8&&s.cities[0]?.pop>=3&&s.cities[0].buildings.includes('granary')))addFind(s,'crossroads','crossroads',s.cities[0].tile);
 const wonders=s.cities.reduce((n,c)=>n+c.buildings.filter(k=>projectTypes[k]?.type==='megaproject').length,0);
 if(s.turn>=15*gamePace(s).chapterScale&&(s.cities.length>=3||count>=8||worlds>=4||wonders))addFind(s,'horizon','horizon',s.cities[0].tile);
 if(s.turn>=25*gamePace(s).chapterScale&&(s.cities.length>=3&&count>=6||worlds>=3&&count>=5||wonders>=2))addFind(s,'exchange','exchange',s.cities[0].tile);
 if(s.turn>=38*gamePace(s).chapterScale&&(s.cities.length>=4||count>=12||worlds>=6||wonders>=3))addFind(s,'testament','testament',s.cities[0].tile)
}
// The first council is an actual founding decision, not another set of
// repeated orders. Only a new, immediately founded city with its untouched
// default builder project gets a different project; later claims never
// overwrite work that the player has started.
export function foundingChoice(s,q,p){
 if(s.openingAdventure!==1&&s.openingArtisans!==2&&s.foundingCouncil!==1||q?.kind!=='council'||!p)return {};
 const c=s.cities[0],guard=p.recruit==='warrior',modern=s.openingArtisans===2||s.foundingCouncil===1;
 const untouched=p.recruit==='builder'&&(s.turn===1||s.foundingCouncil===1&&q.turn===s.turn)&&c?.project==='builder'&&!c.production&&(!modern||!s.openingManualBuild&&!c.queue?.length&&!c.repeatProject);
 return {guard,...(untouched?{project:modern?'granary':'warrior'}:{})};
}
export function foundingChoiceText(s,q,p){
 const f=foundingChoice(s,q,p);
 return f.project==='granary'?'Your new builder gets to work. The capital builds a granary next.':f.project?'Your new builder gets to work. The capital trains infantry next.':f.guard?'The new guard protects the capital until you wake it.':s.openingArtisans===2&&q?.kind==='council'&&p?.recruit==='builder'?'Your current production order stays in place.':'';
}
export const findChartCount=(s,q,p)=>p?.radius&&q?.key?.startsWith('aftermath:')?geometryOf(s).around(q.tile,p.radius).filter(k=>!s.explored.includes(k)).length:0;
export const findChoiceUseful=(s,q,p)=>!p?.radius||!!(findChartCount(s,q,p)||p.food||p.production||p.gold||p.science||p.recruit);
export function findRewardText(p,projects,s=null,q=null){
 p=singleCityFindChoice(s,p);return [p.recruit&&projects[p.recruit].name+' joins',p.food&&'+'+p.food+' food',p.production&&'+'+p.production+' production',p.gold&&'+'+p.gold+' gold',p.science&&'+'+p.science+' science',p.radius&&(s&&q?'Chart '+findChartCount(s,q,p)+' new hexes':'Chart '+p.radius+'-hex radius')].filter(Boolean).join(' · ')
}
// Watch uses precisely the same offered choices and real reducer as the player.
export function findOrder(engine,s,focus,projects,{onlyRuins=false,encounters=false}={}){
 const q=pendingFinds(s).find(q=>q.kind!=='river-charter'&&(!onlyRuins||!!ruinAdventure(s,q))&&!ruinAdventure(s,q)?.waiting);if(!q)return null;
 const ruin=ruinAdventure(s,q);if(encounters&&ruin?.encounter?.canStart&&({balanced:['caravan'],growth:['caravan'],science:['archive','observatory'],industry:['workshop'],military:['workshop'],commerce:['caravan'],expansion:['observatory'],wonders:['archive']}[focus]||[]).includes(q.kind))return {type:'ruin-encounter',key:q.key};
 if(ruin?.canSearch&&({science:['folio','lens'],industry:['forge'],growth:['salve'],expansion:['lens'],military:['salve'],balanced:['lens','folio','forge']}[focus]||[]).includes(ruin.item.type))return {type:'ruin-search',key:q.key};
 const choices=OPENING_FINDS[q.kind].choices;
 let best=0,value=-Infinity;
 for(let i=0;i<choices.length;i++){
  const p=singleCityFindChoice(s,choices[i]),count=s.units.filter(u=>u.type===p.recruit).length;
  if(!findChoiceUseful(s,q,p))continue;const charts=findChartCount(s,q,p);
  const n=engine.runPolicy('opening-find-value',[p.food||0,p.production||0,p.gold||0,p.science||0,p.recruit||'',p.recruit?pacedCost(engine,s,projects[p.recruit].cost,'production'):0,count,focus])+(charts?Math.min(12,charts)*(focus==='expansion'?2:1):0);
  if(n>value){value=n;best=i}
 }
 return {type:'opening-find',key:q.key,choice:best}
}
