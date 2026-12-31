import {fieldRewardCue} from './field-feedback.js';
// Sound follows actual actions/state deltas, not every render or AI order.
import {visibleBattles,battleCueFor,strongestBattle} from './battle-presentation.js';
import {riverChannel,riverBank} from './rivers.js';
import {playerFactionName} from './city-names.js';
import {PROJECTS} from './game-model.js?v=99-harvest';
import {gearStats,packItems,stashItems} from './atlas-pack.js';
export const SCORE_TRACKS=Object.freeze({journey:'./audio/theme.mp3?v=19',quiet:'./audio/quiet-v83.mp3',unwritten:'./audio/unwritten-v120.mp3',doorway:'./audio/doorway-stars-v152.mp3',river:'./audio/river-keeps-time-v160.mp3'});
export const SCORE_MODES=Object.freeze(['cycle','journey','quiet','unwritten','doorway','river']);
export const AUDIO_DEFAULTS=Object.freeze({music:true,sfx:true,muted:false,musicVolume:.38,sfxVolume:.55,musicTrack:'cycle',turnChime:false,ambience:false});
export function normalizeAudio(raw={}){
 const x={...AUDIO_DEFAULTS};if(!raw||typeof raw!=='object')return x;
 for(const k of ['music','sfx','muted','turnChime','ambience'])if(typeof raw[k]==='boolean')x[k]=raw[k];
 for(const k of ['musicVolume','sfxVolume'])if(Number.isFinite(raw[k]))x[k]=Math.min(1,Math.max(0,raw[k]));
 if(SCORE_MODES.includes(raw.musicTrack))x.musicTrack=raw.musicTrack;
 return x;
}
export const musicEnabled=a=>a.music&&!a.muted;
export const effectsEnabled=a=>a.sfx&&!a.muted;
// Only intentional inspection, never render or automatic turns. Return one of
// two bounded environmental cues; a shared 15-second interval keeps it quiet.
export function contextAmbience(settings,kind,now,last){
 return settings.ambience&&effectsEnabled(settings)&&['city','field','woodland','water'].includes(kind)&&Number.isFinite(now)&&now-last>=15?'ambience-'+kind:null;
}
// Classify only the inspected, charted tile. A hidden channel or forest must
// never give the player information through sound. City ambience wins on city
// ground; riverbanks are actual visible drainage art, not nearby guesses.
export function terrainAmbience(tile,known,city=false){
 if(!tile||!known)return null;
 return city?'city':tile.terrain==='water'||riverChannel(tile)||riverBank(tile)?'water':tile.terrain==='forest'?'woodland':'field';
}
// An audio cursor is only a short-lived, same-tab presentation preference.
// It never enters a saved game and cannot change the chosen soundtrack.
export function scoreResume(raw,mode,now=Date.now()){
 if(!raw||raw.mode!==mode||!Object.hasOwn(SCORE_TRACKS,raw.key)||mode!=='cycle'&&mode!==raw.key)return null;
 if(!Number.isFinite(raw.at)||raw.at<0||raw.at>3600||!Number.isFinite(raw.when)||now-raw.when<0||now-raw.when>15*60*1000)return null;
 return {key:raw.key,at:raw.at}
}
export function nextScore(mode,current,ended=false){
 if(Object.hasOwn(SCORE_TRACKS,mode))return mode;
 const rotation=Object.keys(SCORE_TRACKS),index=rotation.indexOf(current);
 if(index<0)return rotation[0];
 return ended?rotation[(index+1)%rotation.length]:current;
}
const ACTION_CUES=Object.freeze({move:'move',settle:'settle',improve:'improve',trade:'treaty',gadget:'relic',recharge:'relic',attack:'attack',fortify:'fortify',war:'danger',peace:'treaty',project:'select',research:'select',buy:'purchase',hold:'select',wake:'select',expedition:'return',rally:'banner',ward:'relic',pantheon:'tradition','opening-find':'discovery','choose-patron':'banner',worldview:'select',value:'select','examine':'discovery','gear-take':'loot','gear-replace':'loot','gear-use':'relic','gear-socket':'enhance','ruin-search':'excavate','ruin-encounter':'excavate','city-state-favour':'treaty','city-state-pact':'treaty'});
// A gate receipt is the committed change, not the clicked button, a log
// string, or how many times an illustration is shown. Both old saves and
// restored timelines can be inspected without emitting anything. A committed
// turn/frame coalesces multiple fresh gates into one brief cue.
const newGate=(before,after,key)=>(after[key]||[]).some(tile=>!(before[key]||[]).includes(tile));
export function gateCue(before,after){
 if(!before||!after)return null;
 if(newGate(before,after,'restoredGates'))return 'gate-restore';
 if(newGate(before,after,'attunedGates'))return 'gate-awaken';
 return null
}
// One cue for a committed batch. Actual receipts with known coordinates must
// be on charted land; generic legacy tests/callers without coordinates keep
// their old neutral attack cue, never a guessed ranged or decisive cue.
export function battleCue(after,result={},before=null){
 const events=[...(result.battle?[result.battle]:[]),...(result.battles||[])];
 if(!events.length)return null;
 const visible=visibleBattles(events,new Set(after?.explored||[])),b=strongestBattle(visible);
 // A player loss is not a win, even when the enemy also falls. Keep the
 // neutral legacy cue if no before-state is available. Match actual player
 // IDs and faction, require disappearance, and never announce hidden combat.
 if(before&&after&&visible.length){
  const faction=playerFactionName(before),prior=new Set((before.units||[]).map(u=>u.id)),remaining=new Set((after.units||[]).map(u=>u.id));
  const gone=id=>Number.isInteger(id)&&prior.has(id)&&!remaining.has(id);
  if(visible.some(e=>e.presentation&&(e.attackerFaction===faction&&e.presentation.attackerLost&&gone(e.presentation.attackerId)||e.defenderFaction===faction&&e.presentation.defenderKind==='unit'&&e.presentation.defenderLost&&gone(e.presentation.defenderId))))return 'battle-unit-lost';
 }
 const cue=battleCueFor(b);
 // An actual loss/capture in the same visual batch outranks a neutral clear.
 if(cue?.startsWith('battle-frontier-clear')){const loss=visible.map(battleCueFor).find(c=>c?.startsWith('battle-decisive'));if(loss)return loss}
 return cue||(events.some(e=>!Number.isInteger(e.from)||!Number.isInteger(e.to))?'attack':null)
}
function gatePriority(before,after,result){
 const gate=gateCue(before,after);if(!gate)return null;
 if(after.victory&&!before.victory)return outcomeCue(after.victory);
 return battleCue(after,result,before)||gate
}
// Completion is the paid receipt carried by the expedition, never a log,
// progress counter, opened quest screen, or the crossing itself.
export function questCue(before,after){
 if(!before||!after||after.turn<before.turn)return null;
 const completed=q=>Number.isInteger(q?.turn)&&q.done>=q.need;
 const old=new Map((before.expeditions||[]).map(e=>[e.world,e.boon?.errand]));
 return (after.expeditions||[]).some(e=>{
  const q=e.boon?.errand;
  return completed(q)&&q.turn>=before.turn&&q.turn<=after.turn&&!completed(old.get(e.world))&&
   (old.has(e.world)||e.turn>=before.turn&&e.turn<=q.turn);
 })?'quest-complete':null;
}
function questPriority(before,after,result,type){
 if(!questCue(before,after))return null;
 if(after.victory&&!before.victory)return outcomeCue(after.victory);
 if(type==='war'||result.events?.some(e=>e.kind==='capture')||before.cities?.some(c=>!after.cities?.some(n=>n.id===c.id)))return 'danger';
 const battle=battleCue(after,result,before);if(battle)return battle;
 if(type==='attack'&&!result.battle&&!result.battles?.length)return 'attack';
 return studyCue(before,after)||'quest-complete';
}
// New acquisition is a claimed ID actually present in the owned collection.
// A preview, reslot, auto-sale, stored item re-equip or replay is not new loot.
export function rareGearCue(before,after){
 if(!before||!after||after.turn<before.turn)return null;
 const old=before.backpack?.claimed||[],next=after.backpack?.claimed||[];
 if(next.length<=old.length)return null;
 const earned=new Set(next.filter(id=>!old.includes(id)));
 if(!earned.size)return null;
 return [...packItems(after),...stashItems(after)].some(x=>earned.has(x.id)&&['Rare','Legendary'].includes(gearStats(x).rarity))?'rare-loot':null;
}
function gearChangeCue(type,before,after){
 if(!before||!after)return null;
 if(!['gear-equip','gear-keep','gear-discard','gear-take','gear-replace'].includes(type))return null;
 const prior=new Set(packItems(before).map(x=>x.id)),packed=packItems(after);
 if(['gear-equip','gear-replace','gear-take'].includes(type)&&packed.some(x=>!prior.has(x.id)))return type==='gear-take'?'loot':'gear-equip';
 if(['gear-keep','gear-discard'].includes(type)){
  const stored=new Set(stashItems(before).map(x=>x.id));
  if(stashItems(after).some(x=>!stored.has(x.id)))return 'gear-store';
 }
 return null;
}
// Presentation-only receipts emitted by actual player pressure rules. They
// are deliberately not inferred from saved warnings or a rival's location.
export function frontierPressureCue(result={}){
 const events=Array.isArray(result?.frontierPressureEvents)?result.frontierPressureEvents:[];
 const valid=e=>Number.isInteger(e?.unitId)&&Number.isInteger(e.tile)&&Number.isInteger(e.siteId)&&Number.isInteger(e.siteTile)&&Number.isFinite(e.damage)&&e.damage>0&&typeof e.lost==='boolean';
 if(events.some(e=>valid(e)&&e.kind==='strike'))return 'frontier-strike';
 if(events.some(e=>valid(e)&&e.kind==='warning'&&!e.lost))return 'frontier-warning';
 return null;
}
function pressurePriority(before,after,result,type){
 const pressure=frontierPressureCue(result);if(!pressure)return null;
 if(after?.victory&&!before?.victory)return outcomeCue(after.victory);
 if(type==='war'||result.events?.some(e=>e.kind==='capture')||(before&&after&&newDanger(before,after)))return 'danger';
 const battle=battleCue(after,result,before);if(battle)return battle;
 if(pressure==='frontier-strike')return pressure;
 return gateCue(before,after)||pressure;
}
// Use only actually entered channel hexes (including a multi-step path
// that ends on dry ground), rather than a planned route, nearby riverbank,
// failed move, or hidden geography. One cue per committed player action.
// A bridge requires a physical trade crossing. The abstract railway travel
// discount is not evidence of a bridge, so leave its usual movement cue.
export function riverMovementCue(map,before,after,result={}){
 const tiles=result.motion?.tiles;
 if(!Array.isArray(tiles)||tiles.length<2||!map||!before||!after||result.error)return null;
 const seen=new Set(after.explored||[]),unit=after.units?.find(u=>u.id===result.motion.unit),prior=before.units?.find(u=>u.id===result.motion.unit);
 if(!unit||!prior||prior.tile!==tiles[0]||unit.tile!==tiles.at(-1))return null;
 const rail=before.cities?.some(c=>c.buildings?.includes('railway'));
 for(const k of tiles.slice(1).reverse()){
  if(!seen.has(k)||!riverChannel(map[k])||!seen.has(map[k].riverTo))continue;
  if(before.improvements?.[k]==='trade')return 'bridge-step';
  if(!rail)return 'ford-step';
 }
 return null
}
export function actionCue(type,terrain,automated=false,before=null,after=null,result={},map=null){
 if(!automated){const pressure=pressurePriority(before,after,result,type);if(pressure)return pressure;}
 const gate=gatePriority(before,after,result);if(gate)return gate;
 const quest=questPriority(before,after,result,type);if(quest)return quest;
 const field=fieldRewardCue(before,after);if(field&&!result.error&&!result.battle&&!result.battles?.length)return field;
 if(automated)return null;
 if(after?.victory&&!before?.victory)return outcomeCue(after.victory);
 if(result.battle||result.battles?.length)return battleCue(after,result,before);
 if(type!=='expedition'&&rareGearCue(before,after))return studyCue(before,after)||'rare-loot';
 if(before&&after&&['gear-equip','gear-keep','gear-discard','gear-take','gear-replace'].includes(type))return gearChangeCue(type,before,after);
 // The wheel's construction is a committed improvement at Atlas's current
 // tile, not the item preview, drag, or an unsuccessful use.
 if(type==='gear-use'&&before&&after){
  const tile=before.units?.find(u=>u.type==='traveler')?.tile;
  const spent=(before.backpack?.items||[]).some(i=>i.type==='patternwheel'&&(after.backpack?.items?.find(q=>q.id===i.id)?.charges??0)<i.charges);
  if(spent&&Number.isInteger(tile)&&!before.improvements?.[tile]&&after.improvements?.[tile])return 'pattern-wheel';
 }
 if(type==='move')return riverMovementCue(map,before,after,result)||(terrain==='water'?'sail':terrain==='forest'?'forest-step':terrain==='hill'||terrain==='mountain'?'stone-step':terrain==='desert'?'sand-step':'move');
 return ACTION_CUES[type]||null;
}
export function outcomeCue(outcome){
 if(!outcome)return null;
 return /^(Defeat|A rival)/i.test(outcome)?'defeat':'victory';
}
// Only committed discoveries count. A civic and a technology in the same
// turn share one cue; a new research selection or inspiration is not completion.
export function studyCue(before,after){
 if(!before||!after)return null;
 if((after.techs||[]).some(id=>!(before.techs||[]).includes(id)))return 'research';
 if((after.culture?.completed||[]).some(id=>!(before.culture?.completed||[]).includes(id)))return 'civic-complete';
 return null
}
// A new loss/declaration is danger; ongoing war is not another alert.
const newDanger=(old,next)=>(old.cities||[]).some(c=>!(next.cities||[]).some(n=>n.id===c.id))||(next.rivals||[]).some((r,i)=>r.war&&!old.rivals?.[i]?.war);
function landmarkCue(old,next){
 const cities=old.cities||[],known=[...cities,...(old.rivals||[]).flatMap(r=>r.cities||[])];
 if((next.cities||[]).some(c=>!known.some(q=>q.id===c.id)))return 'settle';
 const already=new Set(cities.flatMap(c=>c.buildings||[]));
 return (next.cities||[]).some(c=>cities.some(q=>q.id===c.id)&&(c.buildings||[]).some(k=>!already.has(k)&&(PROJECTS[k]?.type==='megaproject'||PROJECTS[k]?.once)))?'complete':null;
}
export function turnCue(old,next,result={},turnChime=false){
 if(next.victory&&!old.victory)return outcomeCue(next.victory);
 if(newDanger(old,next))return 'danger';
 if(battleCue(next,result,old)==='battle-unit-lost')return 'battle-unit-lost';
 const pressure=pressurePriority(old,next,result);if(pressure)return pressure;
 const gate=gatePriority(old,next,result);if(gate)return gate;
 const study=studyCue(old,next);if(study)return study;
 const quest=questPriority(old,next,result);if(quest)return quest;
 const battle=battleCue(next,result,old);if(battle)return battle;
 const field=fieldRewardCue(old,next);if(field&&!result.error)return field;
 const landmark=landmarkCue(old,next);if(landmark)return landmark;
 const rare=rareGearCue(old,next);if(rare)return rare;
 // The existing preference controls all routine end-turn feedback, not
 // just the empty turn sound. No additional settings or saved-state fields.
 if(!turnChime)return null;
 if(next.cities.some(c=>c.buildings.length>(old.cities.find(q=>q.id===c.id)?.buildings.length??0))||next.units.length>old.units.length)return 'complete';
 if(next.cities.some(c=>c.pop>(old.cities.find(q=>q.id===c.id)?.pop??c.pop)))return 'growth';
 return 'turn';
}
// Watch uses the same actual gate delta even if the matching scene was
// dropped by the cinematic priority limit or the player disabled scenes.
export const watchGateCue=(before,next,result={})=>gatePriority(before,next,result);
export function watchFrameCue(before,next,result={}){
 if(!before||!next)return null;
 if(next.victory&&!before.victory)return outcomeCue(next.victory);
 if(!newDanger(before,next)&&battleCue(next,result,before)==='battle-unit-lost')return 'battle-unit-lost';
 const pressure=pressurePriority(before,next,result);if(pressure)return pressure;
 return (newDanger(before,next)&&battleCue(next,result,before)?'danger':null)||watchGateCue(before,next,result)||studyCue(before,next)||questPriority(before,next,result)||battleCue(next,result,before)||rareGearCue(before,next);
}
export function sceneCue(event){
 const kinds={capture:'danger','opening-find':'discovery','research-insight':'discovery','hero-command':'banner','companion-mastery':'banner','golden-age':'tradition',foundation:'settle',dimension:'return',gate:'gate-awaken',research:'research','domestic-rail':'complete','domestic-commerce':'treaty','maritime-commerce':'sail',chapter:'complete',wonder:'complete','resource-accord':'treaty',trade:'treaty',peace:'treaty'};
 return event?.kind==='legacy'?outcomeCue(event.title):kinds[event?.kind]||null;
}
