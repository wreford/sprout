import {gamePace,pacedCost} from './pace.js?v=99-settlers-arrive-20261229';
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
 testament:find('The first chapter of history','What began as a temporary refuge is now a civilization with a future of its own. Atlas can dedicate the next great effort to one legacy.','atlas-legacy-v29.webp',[
  choice('Leave a monument','Mobilize labour and resources for a great work.',{production:65}),
  choice('Leave a legacy of knowledge','Fund discoveries that will outlive Atlas.',{science:55,gold:20}),
  choice('Leave a prosperous land','A substantial gift to the treasury and granaries.',{gold:75,food:35})
 ])
});
const RUINS=['caravan','archive','workshop','observatory'];
export const allFinds=s=>Array.isArray(s.fieldFinds)?s.fieldFinds:[];
export const pendingFinds=s=>s.victory||!s.cities?.length?[]:allFinds(s).filter(q=>q.resolved===undefined&&Object.hasOwn(OPENING_FINDS,q.kind));
export function addFind(s,key,kind,tile){
 if(!s.arrival||s.factionName||s.turn>50*gamePace(s).chapterScale||!s.cities.length||allFinds(s).some(q=>q.key===key))return false;
 const gap=gamePace(s).findGap,last=allFinds(s).at(-1);if(gap&&last&&s.turn-last.turn<gap)return false;
 s.fieldFinds=[...allFinds(s),{key,kind,tile,turn:s.turn}];return true
}
export function discoverFind(s,tile,seedOrder){
 if(s.openingTechBase===undefined)return false;
 const used=allFinds(s).filter(q=>q.key.startsWith('ruin:'));if(used.length>=RUINS.length)return false;
 const remaining=RUINS.filter(k=>!used.some(q=>q.kind===k));
 return addFind(s,'ruin:'+tile,remaining[Math.floor(seedOrder*remaining.length)],tile)
}
export function openingMilestones(s,projectTypes){
 if(s.openingTechBase===undefined||!s.cities.length||s.factionName||s.turn>50*gamePace(s).chapterScale)return;
 const count=s.techs.length-s.openingTechBase,worlds=(s.expeditions||[]).length;
 if(s.turn>=6*gamePace(s).chapterScale&&(s.cities.length>=2||count>=4||worlds>=2))addFind(s,'crossroads','crossroads',s.cities[0].tile);
 const wonders=s.cities.reduce((n,c)=>n+c.buildings.filter(k=>projectTypes[k]?.type==='megaproject').length,0);
 if(s.turn>=15*gamePace(s).chapterScale&&(s.cities.length>=3||count>=8||worlds>=4||wonders))addFind(s,'horizon','horizon',s.cities[0].tile);
 if(s.turn>=25*gamePace(s).chapterScale&&(s.cities.length>=3&&count>=6||worlds>=3&&count>=5||wonders>=2))addFind(s,'exchange','exchange',s.cities[0].tile);
 if(s.turn>=38*gamePace(s).chapterScale&&(s.cities.length>=4||count>=12||worlds>=6||wonders>=3))addFind(s,'testament','testament',s.cities[0].tile)
}
export function findRewardText(p,projects){
 return [p.recruit&&projects[p.recruit].name+' joins',p.food&&'+'+p.food+' food',p.production&&'+'+p.production+' production',p.gold&&'+'+p.gold+' gold',p.science&&'+'+p.science+' science'].filter(Boolean).join(' · ')
}
// Watch uses precisely the same offered choices and real reducer as the player.
export function findOrder(engine,s,focus,projects){
 const q=pendingFinds(s)[0];if(!q)return null;
 const choices=OPENING_FINDS[q.kind].choices;
 let best=0,value=-Infinity;
 for(let i=0;i<choices.length;i++){
  const p=choices[i],count=s.units.filter(u=>u.type===p.recruit).length;
  const n=engine.runPolicy('opening-find-value',[p.food||0,p.production||0,p.gold||0,p.science||0,p.recruit||'',p.recruit?pacedCost(engine,s,projects[p.recruit].cost,'production'):0,count,focus]);
  if(n>value){value=n;best=i}
 }
 return {type:'opening-find',key:q.key,choice:best}
}
