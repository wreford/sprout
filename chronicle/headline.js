import {firstHourStatus} from './first-hour.js';
import {vaultGuardianNews} from './vault-guardian.js';
import {caravanRescueNews} from './caravan-rescue.js';
import {ruinEncounterReceipt} from './ruin-encounters.js';
// The one line shown when a turn ends. It is chosen from what changed for the
// player between two snapshots, never from whatever happened to be logged last,
// so it reads the same whether the turn was played in a worker or on the page.
// Everything else stays in the Chronicle history.
import {unitTitle,JOURNEY_NEWS,gateName,standingFortified,PROJECTS} from './game-model.js?v=99-harvest';
import {completedDiscoveries} from './breakthrough-view.js?v=99-harvest';
import {cityThreats,newAlarms} from './turn-review.js?v=99-harvest';
const listed=names=>names.length<2?names.join(''):names.slice(0,-1).join(', ')+' and '+names.at(-1);
export function turnHeadline(before,after,result=null){
 // The end of the game, then danger, then a breakthrough, then the day's news.
 if(after.victory&&!before.victory)return {kind:'end',text:after.log.find(l=>l.turn===after.turn&&l.text.includes(after.victory))?.text||after.victory};
 const lost=before.cities.filter(c=>!after.cities.some(q=>q.id===c.id));
 if(lost.length){const taker=after.rivals.find(r=>r.cities.some(c=>c.id===lost[0].id));return {kind:'threat',text:(taker?taker.name+' captured ':'You lost ')+listed(lost.map(c=>c.name))+'.'}}
 const foes=after.rivals.filter((r,i)=>r.war&&!before.rivals[i]?.war);if(foes.length)return {kind:'threat',text:listed(foes.map(r=>r.name))+(foes.length>1?' declare':' declares')+' war on you.'};
 const was=new Set(cityThreats(before).map(c=>c.id)),threats=cityThreats(after).filter(c=>!was.has(c.id));if(threats.length)return {kind:'threat',text:'Enemies near '+listed(threats.map(c=>c.name))+'.'};
 const alarms=newAlarms(before,after);if(alarms.length)return {kind:'threat',text:alarms.length===1?alarms[0].held?'Enemy near your waiting '+unitTitle(alarms[0])+'.':standingFortified(alarms[0])?'Enemy near your fortified '+unitTitle(alarms[0])+'.':'Enemy near Atlas. Her journey waits for you.':'Enemies near '+alarms.length+' of your quiet units.'};
 // The reducer's real receipt identifies a fresh warning/strike even if
 // other things happened later in the turn. Do not re-announce auto escapes.
 if(after.turn>before.turn&&after.frontierPressure===1){
  const pressure=result?.frontierPressureEvents||[],rank=(a,b)=>Number(b.lost)-Number(a.lost)||b.damage-a.damage||a.unitId-b.unitId;
  const hit=pressure.filter(e=>e.kind==='strike').sort(rank)[0],warn=pressure.filter(e=>e.kind==='warning').sort(rank)[0];
  if(hit)return {kind:'threat',text:hit.name+' strikes '+hit.unitName+' · '+hit.damage+' HP lost'+(hit.lost?' · unit lost':'')+'.'};
  if(warn)return {kind:'threat',text:warn.name+' threatens '+warn.unitName+(warn.volley?' · arrows in range':'')+' · retreat or risk '+warn.damage+' HP next turn.',focusUnit:warn.unitId};
  // Old callers inspecting historic turns may have no presentation result.
  if(!result){const strike=after.log.find(l=>l.turn===after.turn&&/^(Wolf pack|Wild boar|Vault boar|Raider camp) strikes /.test(l.text));if(strike)return {kind:'threat',text:strike.text}}
 }
 // A new or nearly finished claim to a peaceful victory; a rival's is danger.
 const claim=after.log.find(l=>l.turn===after.turn&&/^(Victory claim · |5 turns left · |You claim |Your .* claim (is lost|has lapsed))/.test(l.text));if(claim)return {kind:'threat',text:claim.text};
 if((after.campaign?.stages?.length||0)>(before.campaign?.stages?.length||0)){const line=after.log.find(l=>l.turn===after.turn&&l.text.startsWith('Gateway stage '));if(line)return {kind:'stage',text:line.text}}
 const vault=vaultGuardianNews(before,after);if(vault)return {kind:'rescue',text:vault};
 const rescue=caravanRescueNews(before,after);if(rescue)return {kind:'rescue',text:rescue};
 if(firstHourStatus(after)?.mark&&!firstHourStatus(before)?.mark)return {kind:'rescue',text:'First expedition trail complete · +1 permanent travel mark.'};
 const found=completedDiscoveries(before,after);
 if(found.length)return {kind:'discovery',text:listed(found.map(t=>t.name))+' discovered'+(found.length===1?' · '+found[0].description.split(';')[0]:'')+'.'};
 const echo=after.cityEcho;if(echo?.claimedTurn!=null&&before.cityEcho?.claimedTurn==null)return {kind:'echo',text:'Echo of '+echo.city+' · +'+echo.science+' science.'};
 const hero=after.units.find(u=>u.type==='traveler'),old=before.units.find(u=>u.id===hero?.id);if(hero?.journey?.why&&(old?.journey?.on||old?.journey?.gate!==hero.journey.gate))return {kind:'journey',text:JOURNEY_NEWS[hero.journey.why](gateName(after,hero.journey.gate))};
 const vow=after.vows?.last;if(vow?.turn===after.turn&&before.vows?.last?.turn!==vow.turn){const line=after.log.find(l=>l.turn===after.turn&&l.text.startsWith('A vow '));if(line)return {kind:'vow',text:line.text}}
 const errand=(after.expeditions||[]).find((e,i)=>e.boon?.errand?.turn===after.turn&&before.expeditions?.[i]?.boon?.errand?.turn===undefined);if(errand){const line=after.log.find(l=>l.turn===after.turn&&l.text.startsWith('Errand done'));if(line)return {kind:'errand',text:line.text}}
 const news=after.log[0];return news?.turn===after.turn?{kind:'news',text:news.text}:{kind:'plain',text:'Turn '+after.turn+' begins.'}
}


// The single transient status line summarises actual player changes. Counts
// are read from snapshots rather than noisy log order; all named details and
// secondary events remain available in the Journal. Never displace danger.
export function turnChanges(before,after,steps=[]){
 const oldCities=new Map(before.cities.map(c=>[c.id,c])),oldUnits=new Set(before.units.map(u=>u.id)),newUnits=new Set(after.units.map(u=>u.id));
 const founded=after.cities.filter(c=>!oldCities.has(c.id)).length,grown=after.cities.filter(c=>oldCities.has(c.id)&&c.pop>oldCities.get(c.id).pop).length;
 let built=0;for(const c of after.cities)if(oldCities.has(c.id)){const previous=new Set(oldCities.get(c.id).buildings||[]);built+=(c.buildings||[]).filter(k=>!previous.has(k)).length}
 const recruited=after.units.filter(u=>!oldUnits.has(u.id)).length,settled=new Set(steps.filter(a=>a.type==='settle').map(a=>a.unit));
 const lost=before.units.filter(u=>!newUnits.has(u.id)&&!settled.has(u.id)).length;
 const cacheReady=(after.fieldFinds||[]).filter(q=>{
  if(q.resolved!==undefined)return false;
  const r=ruinEncounterReceipt(q);
  return r?r.ready>before.turn&&r.ready<=after.turn:Number.isInteger(q.searchTurn)&&q.searchTurn>=before.turn&&q.searchTurn<after.turn
 }).length;
 const count=(n,singular,plural)=>n?n+' '+(n===1?singular:plural):'';
 return [count(lost,'unit lost','units lost'),count(cacheReady,'cache ready','caches ready'),count(founded,'new city','new cities'),count(grown,'city grew','cities grew'),count(built,'building finished','buildings finished'),count(recruited,'unit recruited','units recruited')].filter(Boolean)
}
export function turnSummary(before,after,result={},automationOnly=false){
 const headline=turnHeadline(before,after,result),steps=result.steps||[],changes=turnChanges(before,after,steps);
 const sameTurn=before.turn===after.turn;
 if(!automationOnly){
  // The map is not a turn report. Retain danger, real breakthroughs, the
  // next expedition decision, new cities, caches and unit loss. Ordinary
  // growth, recruits, improvements, inspirations and auto counts belong in
  // the journal. Inspect all same-turn receipts so a trivial late event
  // cannot cover an earlier meaningful one.
  const notable=/^(Golden age ·|Civic completed:|Relic discovered:|A discovery awaits|Legendary expedition:|Beyond the gate:|A letter from Elias Vale|Capital rebuilt ·|Evidence:|A vow |Errand done|Temporal echo:)|(?: finished elsewhere\.| stopped repeat production:| skipped unavailable | removed from the queue;| declares war| captured | captures | attacks | gate restored ·| signs a friendship compact\.)/i;
  const oldCities=new Map(before.cities.map(c=>[c.id,c])),wonders=[];
  for(const c of after.cities){const prior=new Set(oldCities.get(c.id)?.buildings||[]);for(const k of c.buildings||[])if(!prior.has(k)&&PROJECTS[k]?.once)wonders.push(PROJECTS[k].name)}
  const recent=after.log.filter(l=>l.turn===after.turn&&(!sameTurn||!before.log.some(x=>x.turn===l.turn&&x.text===l.text)));
  const important=changes.filter(x=>/ (?:units? lost|caches? ready|new cit(?:y|ies))$/.test(x));
  const major=headline.kind!=='news'&&headline.kind!=='plain'?headline.text:
   (wonders.length?wonders.join(', ')+' completed.':recent.find(l=>notable.test(l.text))?.text||'');
  if(!major&&!important.length)return {kind:headline.kind,text:''};
  let text=major||'Turn '+after.turn;
  for(const line of important)if(text.length+line.length+3<=125)text+=' · '+line;
  return {kind:headline.kind,text,...(Number.isInteger(headline.focusUnit)?{focusUnit:headline.focusUnit}:{})};
 }
 // Manual Run automation may leave the headline's newest log unchanged.
 // Never repeat the old headline or a log entry we just aggregated.
 const routine=headline.kind==='news'&&changes.length&&/(?: grew to \d+ population\.| finished .+\.)$/.test(headline.text)&&!headline.text.includes(' elsewhere');
 const stale=sameTurn&&headline.kind==='news'&&before.log[0]?.text===headline.text;
 const primary=headline.kind==='plain'||routine||stale?'':headline.text;
 const automatic=steps.length?steps.length+' auto order'+(steps.length===1?'':'s'):'';
 const base=primary||(automationOnly?(result.paused?'Automation paused':'Automation complete'):'');
 const additions=[...changes,automatic].filter(Boolean);
 if(!base&&!additions.length)return {kind:headline.kind,text:''};
 let text=base||'Turn '+after.turn;
 for(const line of additions){if(text.length+line.length+3>125)break;text+=' · '+line}
 return {kind:headline.kind,text}
}
