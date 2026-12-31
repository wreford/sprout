import {firstHourMarks} from './first-hour.js';
import {singleCityMarks} from './single-city.js';
import {BROKEN_UNION,UNION_ART,UNION_FACT,UNION_FICTION,newFreedomNetwork,freedomCourts} from './broken-union.js';
import {citylessProgress,citylessMarks} from './cityless-expedition.js';
import {closingGateMarks} from './closing-gate.js';
import {caravanRescueReceipt} from './caravan-rescue.js';
import {ruinExpeditionReceipt} from './ruin-encounters.js';
import {riverCharterComplete} from './river-charter.js';
import {REBUILD_ART,REBUILD_FACT,REBUILD_FICTION,newRebuild,rebuildLegacy} from './rebuilding.js';
import {worldLawFor} from './world-laws.js';
import {ROME_ART,ROME_FACT,ROME_FICTION,newRomanCrisis,romanLegacy} from './roman-crisis.js?v=104-rome';
import {HARVEST_ART,HARVEST_FACT,HARVEST_FICTION,newHarvest} from './harvest-crisis.js?v=99-harvest';
// Optional divergent Earths. These are fictional counterfactuals, not claims
// about actual history. Every mechanical effect is a normal game asset/order.
const worlds=[
 {id:'continuity',name:'Unbroken Libraries',art:'saga-archive-v88.webp',cause:'The great libraries were preserved instead of scattered. Generations of scholars never had to rediscover the same ideas.',effect:'All capitals inherit a Library; all civilizations know Writing and Mathematics. Atlas begins with +14 science; rivals prioritize scholarship.',techs:['writing','mathematics'],building:'library',science:14,gold:0,unit:null,focus:'science',rivalGold:0},
 {id:'sea-league',name:'The Ocean Republics',art:'home-aegean-v26.webp',cause:'Coastal republics gained influence before inland empires. Merchant charts, shared coinage and shipyards became the centre of power.',effect:'All capitals inherit a Market and know Seafaring, Currency and Navigation. Atlas gains a Scout and +10 gold; rival merchants also receive +8 gold.',techs:['sailing','currency','navigation'],building:'market',science:0,gold:10,unit:'scout',diplomaticLicense:true,focus:'commerce',rivalGold:8},
 {id:'fractured',name:'The Shattered Imperium',art:'atlas-rally-v65.webp',cause:'Roman imperial authority in the West collapsed a century earlier in this world. Military engineers and border garrisons became the foundations of independent successor kingdoms.',effect:'All capitals inherit a Workshop and know Masonry. Atlas gains an Infantry unit but starts with 8 less gold; rivals prioritize armies.',techs:['masonry'],building:'workshop',science:0,gold:-8,unit:'warrior',focus:'military',rivalGold:0},
 {id:'green-covenant',name:'Rainkeepers’ Earth',art:'atlas-rainkeepers-v141.webp',cause:'An ancient drought made water conservation the first shared law. Stored harvests and practical irrigation became the basis of civilization.',effect:'All capitals inherit a Granary and know Irrigation and Pottery. Atlas gains a Builder but starts with 5 less gold; rivals prioritize population and food.',techs:['irrigation','pottery'],building:'granary',science:0,gold:-5,unit:'builder',focus:'growth',rivalGold:0},
 {id:'commons',name:'The Civic Commons',art:'saga-roads-v88.webp',cause:'Local assemblies survived the rise of dynasties. Public works, ceremonies and negotiated connections mattered more than hereditary treasuries.',effect:'All capitals inherit a Monument and know Masonry. Atlas begins with a Scout and +6 culture (when enabled); rivals prioritize expansion.',techs:['masonry'],building:'monument',science:0,gold:0,unit:'scout',culture:6,focus:'expansion',rivalGold:0},
 {id:'failed-summer',name:'The Summer That Failed',art:HARVEST_ART,cause:HARVEST_FACT+' '+HARVEST_FICTION,effect:'1816 · All capitals inherit a Granary. For 12 turns cities lose 3 food; invest in shared reserves or grain exchange. Rivals face the same shortage and make their own choice.',techs:['irrigation','pottery'],building:'granary',science:0,gold:0,unit:'scout',diplomaticLicense:true,focus:'growth',rivalGold:4,era:'industrial',year:1816},
 {id:'roman-crossroads',name:'After the Empire',art:ROME_ART,cause:ROME_FACT+' '+ROME_FICTION,effect:'476 CE · 12 turns of disrupted trade. Invest in roads or records for permanent benefits and a small legacy for the next world.',techs:['masonry','currency','writing'],building:'market',science:0,gold:0,unit:'scout',diplomaticLicense:true,focus:'commerce',rivalGold:6,era:'classical',year:476,region:'italy'},
 {id:'london-rebuilding',name:'London Reimagined',art:REBUILD_ART,cause:REBUILD_FACT+' '+REBUILD_FICTION,effect:'1666 · Your capital inherits a Workshop. Choose a reconstruction plan and complete its two real municipal works. Rivals rebuild too.',techs:['masonry','currency','writing'],building:'workshop',science:0,gold:0,unit:'builder',focus:'industry',rivalGold:0,era:'renaissance',year:1666,region:'thames'},
 {id:BROKEN_UNION,name:'The Broken Union',art:UNION_ART,cause:UNION_FACT+' '+UNION_FICTION,effect:'Fictional Confederate victory. Build a Granary + Market and sign the Lantern Ferry compact. Open a sanctuary; earn one travel mark.',techs:['masonry','currency','writing'],building:'workshop',science:0,gold:0,unit:'builder',focus:'commerce',rivalGold:0,era:'industrial',year:1874,region:'ohio'},
 {id:'quiet-atom',name:'The Quiet Atomic Age',art:'atlas-observatory-v56.webp',cause:'At the close of the Second World War, this Earth’s scientific institutions chose an international compact for peaceful atomic research. Laboratories and civilian knowledge became the measure of prestige.',effect:'The year is 1945. All capitals inherit an Academy and know Mathematics and Writing; Atlas gains +18 science and scientific rivals compete through knowledge. This world introduces no weapon mechanics.',techs:['mathematics','writing'],building:'academy',science:18,gold:0,unit:null,focus:'science',rivalGold:0,era:'modern',year:1945}
];
export const PARALLEL_HISTORIES=Object.freeze(worlds.map(h=>Object.freeze({...h,techs:Object.freeze(h.techs)})));
// Procedural Earths use the exact same landing contract as authored worlds.
// The ID encodes the immutable seed, so previews, saves and later returns
// reconstruct the same culture, starting assets and pressure without rerolls.
const wildThemes=[
 {name:'River',building:'granary',techs:['irrigation','pottery'],unit:'builder',focus:'growth',art:'home-nile-v26.webp',cause:'River settlements mastered storage and water sharing before political unification.'},
 {name:'Lantern',building:'library',techs:['writing','mathematics'],unit:null,focus:'science',art:'saga-archive-v88.webp',cause:'Networks of scribes carried practical knowledge across rival kingdoms.'},
 {name:'Copper',building:'workshop',techs:['masonry'],unit:'warrior',focus:'industry',art:'atlas-rally-v65.webp',cause:'Independent craft towns traded tools and techniques instead of relying on a single imperial workshop.'},
 {name:'Tidal',building:'market',techs:['sailing','currency'],unit:'scout',diplomaticLicense:true,focus:'commerce',art:'home-aegean-v26.webp',cause:'Harbours and market roads became the centres of power long before the largest cities.'},
 {name:'Stone',building:'monument',techs:['masonry'],unit:'scout',focus:'expansion',art:'saga-roads-v88.webp',cause:'Travel between sacred sites created a network of settlements and public works.'}
];
const wildNames=['Republics','Confederacy','Cities','Kingdoms','Commonwealth'];
const techNames={irrigation:'Irrigation',pottery:'Pottery',writing:'Writing',mathematics:'Mathematics',masonry:'Masonry',sailing:'Seafaring',currency:'Currency'};
const cap=x=>x.charAt(0).toUpperCase()+x.slice(1);
export function proceduralHistory(id){
 if(typeof id!=='string'||!/^wild-[0-9]{1,10}$/.test(id))return null;
 const seed=Number(id.slice(5));if(!Number.isSafeInteger(seed)||seed>2147483647)return null;
 const t=wildThemes[mix(seed,'theme')%wildThemes.length],name='The '+t.name+' '+wildNames[mix(seed,'name')%wildNames.length];
 const gold=[-5,0,6,10][mix(seed,'gold')%4],science=[0,5,10,15][mix(seed,'science')%4],rivalGold=[0,4,8][mix(seed,'rivals')%3];
 const effect='All capitals inherit a '+cap(t.building)+' and learn '+t.techs.map(k=>techNames[k]).join(' and ')+'. Atlas '+[gold?((gold>0?'gains ':'loses ')+Math.abs(gold)+' gold'):'keeps starting gold',science?'gains '+science+' science':null,t.unit?'brings '+(t.unit==='warrior'?'Infantry':'a '+cap(t.unit)):null].filter(Boolean).join(', ')+'. Rivals prioritize '+t.focus+(rivalGold?' and gain '+rivalGold+' gold':'')+'.';
 return Object.freeze({id,name,art:t.art,cause:t.cause,effect,techs:Object.freeze([...t.techs]),building:t.building,science,gold,unit:t.unit,...(t.diplomaticLicense?{diplomaticLicense:true}:{}),focus:t.focus,rivalGold,procedural:true})
}
export const parallelHistory=id=>PARALLEL_HISTORIES.find(x=>x.id===id)||proceduralHistory(id);
export const parallelChoice=value=>value==='random'||parallelHistory(value)?value:null;
const mix=(seed,key)=>{let n=(Number(seed)>>>0)^0x6c8e9cf5;for(const c of String(key))n=Math.imul(n^c.charCodeAt(0),0x45d9f3b)>>>0;n=Math.imul(n^(n>>>16),0x45d9f3b)>>>0;return (n^(n>>>16))>>>0};
export function chooseParallel(seed,choice,era){
 const known=parallelHistory(choice),eligible=PARALLEL_HISTORIES.filter(h=>h.id!=='roman-crossroads'&&h.id!=='london-rebuilding'&&h.id!==BROKEN_UNION&&(!h.era||h.era===era));
 return known||(choice==='random'?eligible[mix(seed,'landing')%eligible.length]:null)
}
// Each of the five later chapters sees a different Earth, but the same root
// seed will always choose the same order. Opening older books cannot reroll it.
const CHAPTERS=['first-gate','roads','archive','far-shore','home'];
function authoredForChapter(seed,chapter){
 const i=CHAPTERS.indexOf(chapter);if(i<0)return chooseParallel(seed,'random').id;
 if(chapter==='home'&&mix(seed,'atomic-arrival')%2===0)return 'quiet-atom';
 if(chapter==='far-shore'&&mix(seed,'summer-arrival')%2===0)return 'failed-summer';
 return PARALLEL_HISTORIES.filter(h=>!h.era).sort((a,b)=>mix(seed,a.id)-mix(seed,b.id)||a.id.localeCompare(b.id))[i].id
}
// Versioned new expeditions guarantee a mixture without changing any stored
// world. Fixed dated turning points stay authored. Other chapters may be wild.
export function parallelForChapter(seed,chapter,profile=0){
 if(profile===5)profile=4;
 if(profile===4&&chapter==='archive')return 'london-rebuilding';
 const authored=authoredForChapter(seed,chapter);if(![1,2,3,4].includes(profile)||['failed-summer','quiet-atom'].includes(authored))return authored;
 const i=CHAPTERS.indexOf(chapter),slot=mix(seed,'wild-slot')%3;
 const wild=chapter==='stranded'?mix(seed,'wild-arrival')%2===0:i===slot||i!==(slot+1)%3&&mix(seed,chapter+'-wild')%3===0;
 if(profile>=2&&!wild&&i===(slot+1)%3)return 'roman-crossroads';
 return wild?'wild-'+(mix(seed,chapter+'-world')%2147483647):authored;
}
// Version 3 forks the historical divergence, not just the size and seed.
// Steady keeps the prior chapter's planned history (including dated events).
// Shelter is a distinct authored civilisation; peril is a distinct generated
// Earth with a different inherited capital building. Nothing is rerolled by
// opening a dialog, switching duration, or returning to an archived chapter.
export function parallelForJump(seed,chapter,id='steady',profile=0){
 if(profile===5)profile=4;
 const steady=parallelForChapter(seed,chapter,profile);
 if(![3,4].includes(profile)||id==='steady')return steady;
 const inherited=parallelHistory(steady).building;
 const options=PARALLEL_HISTORIES.filter(h=>!h.era&&h.building!==inherited)
  .sort((a,b)=>mix(seed,chapter+'-shelter-'+a.id)-mix(seed,chapter+'-shelter-'+b.id)||a.id.localeCompare(b.id));
 const shelter=options[0];
 if(id==='shelter')return shelter.id;
 if(id!=='peril')return steady;
 for(let i=0;i<64;i++){
  const wild=proceduralHistory('wild-'+(mix(seed,chapter+'-peril-'+i)%2147483647));
  if(wild.building!==inherited&&wild.building!==shelter.building)return wild.id;
 }
 // Bounded deterministic fallback still supplies a third real inheritance.
 return options.find(h=>h.building!==shelter.building).id;
}
function grantTechs(s,ids,techs){
 const held=new Set(s.techs||[]),by=new Map(techs.map(t=>[t.id,t])),visiting=new Set();
 const add=id=>{if(held.has(id)||!by.has(id)||visiting.has(id))return;visiting.add(id);const needs=by.get(id).req;for(const r of Array.isArray(needs)?needs:needs?[needs]:[])add(r);held.add(id);visiting.delete(id)};
 ids.forEach(add);s.techs=[...held];
}
export function parallelSummary(s){const h=parallelHistory(s?.scenario?.parallel),law=s?.worldLaw?.version===1?worldLawFor(s.worldLaw.id):null;return h&&law?{...h,effect:h.effect+' World law: '+law.text}:h}
// Called once before a new landing is frozen, after normal era and difficulty
// setup. Rival cities already exist; the player's settlement is still a choice.
export function prepareParallelLanding(s,techs,makeUnit,tile,{laws=false}={}){
 const h=chooseParallel(s.seed,s.scenario?.parallel,s.scenario?.era);if(!h)return null;
 s.scenario={...s.scenario,parallel:h.id};if(laws&&worldLawFor(h.id))s.worldLaw={version:1,id:h.id};if(h.year&&s.arrival)s.arrival={...s.arrival,year:h.year};grantTechs(s,h.techs,techs);s.gold=Math.max(0,s.gold+h.gold);s.science=(s.science||0)+h.science;
 if(h.unit)s.units.push(makeUnit(s,h.unit,tile));if(h.diplomaticLicense)s.diplomaticLicense=true;
 if(h.id==='roman-crossroads'){s.romanCrisis=newRomanCrisis();for(const r of s.rivals)r.romanCrisis=newRomanCrisis();}
 if(h.id==='london-rebuilding'){s.rebuilding=newRebuild();for(const r of s.rivals)r.rebuilding=newRebuild(r.cities[0]?.id??null);}
 if(h.id===BROKEN_UNION)s.freedomNetwork=newFreedomNetwork(s);
 if(h.id==='failed-summer'){s.harvestCrisis=newHarvest();for(const r of s.rivals)r.harvestCrisis=newHarvest();}
 if(h.culture&&s.culture)s.culture={...s.culture,points:(s.culture.points||0)+h.culture};
 for(const r of s.rivals){grantTechs(r,h.techs,techs);r.tier=r.techs.length;r.gold=Math.max(0,(r.gold||0)+h.rivalGold);r.focus=h.id==='roman-crossroads'?(['commerce','science','industry'][s.rivals.indexOf(r)%3]):h.focus;const city=r.cities[0];if(city&&!city.buildings.includes(h.building))city.buildings.push(h.building)}
 if(h.id===BROKEN_UNION)freedomCourts(s);
 return parallelSummary(s)
}
export function grantParallelCapital(s,city){
 const h=parallelSummary(s);if(!h||!s.landing||city.buildings.includes(h.building))return false;
 city.buildings.push(h.building);if(s.freedomNetwork?.version===1&&s.freedomNetwork.capital===null)s.freedomNetwork={...s.freedomNetwork,capital:city.id};if(s.rebuilding?.version===1&&s.rebuilding.capital===null)s.rebuilding={...s.rebuilding,capital:city.id};return true
}
// Permanent travel marks only come from archived completed chapters; a fork
// can produce alternative history but never a second award for a chapter.
// The bonuses are deliberately small arrivals, not accumulating city yields.
export function parallelMarks(s,chapter){
 const field=citylessProgress(s);
 if(field)return [...citylessMarks(s,chapter),...(field.complete?['crossing:'+chapter]:[]),...(s.bondTandemReceipt===1?['mastery:tandem-strike']:[])].sort();
 const seen=new Set(['crossing:'+chapter]),add=(type,values)=>{for(const v of values||[])if(v!==undefined&&v!==null)seen.add(type+':'+String(v))};
 add('discovery',s.landing?[]:(s.techs||[]).slice(s.openingTechBase??0));
 add('world',(s.expeditions||[]).map(x=>x.world));
 add('city',(s.cities||[]).map(x=>x.tile));
 add('pact',(s.rivals||[]).filter(r=>r.treaty&&!r.war&&!r.defeated).map(r=>r.leaderId||r.name));
 add('mastery',(s.units||[]).filter(u=>u.companion&&u.mastered).map(u=>u.companion));
 add('project',(s.chapters||[]).map(x=>x.key));
 const legacy=romanLegacy(s);if(legacy)add('project',['rome-'+legacy.key]);const rebuild=rebuildLegacy(s);if(rebuild)add('project',['london-'+rebuild.key]);
 if(s.harvestCrisis?.choice&&s.turn>s.harvestCrisis.ends)add('project',['summer-'+s.harvestCrisis.choice]);
 if(s.riverStories===1&&riverCharterComplete(s))add('project',['river-charter']);
 if(ruinExpeditionReceipt(s))add('project',['ruin-expedition']);
 if(s.scenario?.parallel===BROKEN_UNION&&s.freedomNetwork?.version===1&&s.freedomNetwork.receipt?.key==='lantern-road')add('project',['lantern-road']);
 if(s.bondTactics===1&&s.bondTandemReceipt===1)add('mastery',['tandem-strike']);
 if(caravanRescueReceipt(s))add('project',['caravan-rescue']);
 for(const mark of closingGateMarks(s))seen.add(mark);
 for(const mark of singleCityMarks(s))seen.add(mark);for(const mark of firstHourMarks(s))seen.add(mark);
 return [...seen].sort()
}
export function parallelLegacy(completed={}){
 const ledger=Object.entries(completed||{}).flatMap(([chapter,entry])=>Array.isArray(entry?.parallelMarks)?[...new Set(entry.parallelMarks)].map(mark=>chapter+'|'+mark):[]);
 const marks=new Set(ledger).size,rank=Math.min(5,Math.floor(marks/6));
 return {marks,rank,gold:2*rank,science:2*rank,next:rank>=5?null:(rank+1)*6}
}
