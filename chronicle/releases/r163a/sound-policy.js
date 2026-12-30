// Sound follows actual actions/state deltas, not every render or AI order.
export const SCORE_TRACKS=Object.freeze({journey:'./audio/theme.mp3?v=19',quiet:'./audio/quiet-v83.mp3',unwritten:'./audio/unwritten-v120.mp3',doorway:'./audio/doorway-stars-v152.mp3',river:'./audio/river-keeps-time-v160.mp3'});
export const SCORE_MODES=Object.freeze(['cycle','journey','quiet','unwritten','doorway','river']);
export const AUDIO_DEFAULTS=Object.freeze({music:true,sfx:true,muted:false,musicVolume:.38,sfxVolume:.55,musicTrack:'cycle',turnChime:false});
export function normalizeAudio(raw={}){
 const x={...AUDIO_DEFAULTS};if(!raw||typeof raw!=='object')return x;
 for(const k of ['music','sfx','muted','turnChime'])if(typeof raw[k]==='boolean')x[k]=raw[k];
 for(const k of ['musicVolume','sfxVolume'])if(Number.isFinite(raw[k]))x[k]=Math.min(1,Math.max(0,raw[k]));
 if(SCORE_MODES.includes(raw.musicTrack))x.musicTrack=raw.musicTrack;
 return x;
}
export const musicEnabled=a=>a.music&&!a.muted;
export const effectsEnabled=a=>a.sfx&&!a.muted;
export function nextScore(mode,current,ended=false){
 if(Object.hasOwn(SCORE_TRACKS,mode))return mode;
 const rotation=Object.keys(SCORE_TRACKS),index=rotation.indexOf(current);
 if(index<0)return rotation[0];
 return ended?rotation[(index+1)%rotation.length]:current;
}
const ACTION_CUES=Object.freeze({move:'move',settle:'settle',improve:'improve',trade:'treaty',gadget:'relic',recharge:'relic',attack:'attack',fortify:'fortify',war:'danger',peace:'treaty',project:'select',research:'select',buy:'purchase',hold:'select',wake:'select','attune-gate':'gate',expedition:'return',rally:'banner',ward:'relic',pantheon:'tradition','opening-find':'discovery','choose-patron':'banner',worldview:'select',value:'select','examine':'research','restore-gate':'gate','gear-take':'loot','gear-replace':'loot','gear-use':'relic','gear-socket':'enhance','ruin-search':'excavate','ruin-encounter':'excavate','city-state-favour':'treaty','city-state-pact':'treaty'});
export function actionCue(type,terrain,automated=false){
 if(automated)return null;
 if(type==='move')return terrain==='water'?'sail':terrain==='forest'?'forest-step':terrain==='hill'||terrain==='mountain'?'stone-step':'move';
 return ACTION_CUES[type]||null;
}
export function outcomeCue(outcome){
 if(!outcome)return null;
 return /^(Defeat|A rival)/i.test(outcome)?'defeat':'victory';
}
export function turnCue(old,next,result={},turnChime=false){
 if(next.victory&&!old.victory)return outcomeCue(next.victory);
 if(next.techs.length>old.techs.length)return 'research';
 if(next.cities.some(c=>c.buildings.length>(old.cities.find(q=>q.id===c.id)?.buildings.length??0))||next.units.length>old.units.length)return 'complete';
 if(next.cities.some(c=>c.pop>(old.cities.find(q=>q.id===c.id)?.pop??c.pop)))return 'growth';
 if(result.battles?.length)return 'attack';
 return turnChime?'turn':null;
}
export function sceneCue(event){
 const kinds={capture:'danger','opening-find':'discovery','research-insight':'research','hero-command':'banner','companion-mastery':'banner','golden-age':'tradition',foundation:'settle',dimension:'return',gate:'gate',research:'research','domestic-rail':'complete','domestic-commerce':'treaty','maritime-commerce':'sail',chapter:'complete',wonder:'complete','resource-accord':'treaty',trade:'treaty',peace:'treaty',battle:'attack'};
 return event?.kind==='legacy'?outcomeCue(event.title):kinds[event?.kind]||null;
}
