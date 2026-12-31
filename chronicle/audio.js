import {renderTacticalCue,tacticalCue,TACTICAL_VARIANTS} from './tactical-sfx.js';
import {AUDIO_DEFAULTS,normalizeAudio,nextScore,SCORE_TRACKS,SCORE_MODES,musicEnabled,effectsEnabled,scoreResume,contextAmbience} from './sound-policy.js?v=92-culture';
import {gameStorageKey} from './game-storage.js?v=96-journeys';
// Original, dependency-free game audio. Nothing is fetched except the local score.
// Music starts only on a user gesture, and pauses while the page is hidden.
const STORE=gameStorageKey('chronicle-audio-v1'),CURSOR=gameStorageKey('chronicle-score-cursor-v1');
let settings=normalizeAudio();
try{settings=normalizeAudio(JSON.parse(localStorage.getItem(STORE)))}catch{}
const track=document.getElementById('score');
let currentTrack=null,playPending=false,playGeneration=0,context=null,master=null,opened=false,ready=false,pendingSeek=null,lastCursorWrite=0;
let resume=null;try{resume=scoreResume(JSON.parse(sessionStorage.getItem(CURSOR)),settings.musicTrack)}catch{}
const lastCue=new Map();let lastAmbience=-Infinity,ambienceBus=null;
function rememberScore(force=false){
 if(!track||!currentTrack)return;
 const at=pendingSeek?.key===currentTrack?pendingSeek.at:track.currentTime;if(!Number.isFinite(at)||at<0)return;
 const now=Date.now();if(!force&&now-lastCursorWrite<1500)return;lastCursorWrite=now;
 try{sessionStorage.setItem(CURSOR,JSON.stringify({key:currentTrack,mode:settings.musicTrack,at,when:now}))}catch{}
}
function applySeek(){
 if(!track||!pendingSeek||pendingSeek.key!==currentTrack)return;
 const at=Math.min(pendingSeek.at,Number.isFinite(track.duration)?Math.max(0,track.duration-.15):pendingSeek.at);
 try{track.currentTime=at}catch{pendingSeek=null;rememberScore(true)}
}
if(track){track.loop=false;track.preload='none';track.volume=settings.musicVolume;track.addEventListener('loadedmetadata',applySeek);track.addEventListener('seeked',()=>{if(pendingSeek?.key===currentTrack&&track.readyState>=1){pendingSeek=null;rememberScore(true)}});track.addEventListener('timeupdate',()=>rememberScore());track.addEventListener('ended',()=>{
 const next=nextScore(settings.musicTrack,currentTrack,true);setTrack(next,true);startMusic()
})}
function save(){try{localStorage.setItem(STORE,JSON.stringify(settings))}catch{}}
function updateButton(){let el=document.getElementById('sound');if(!el)return;let on=musicEnabled(settings)||effectsEnabled(settings);el.setAttribute('aria-label',on?'Sound settings':settings.muted?'Muted · sound settings':'Sound off · settings');el.classList.toggle('silent',!on);el.title=on?'Sound settings':settings.muted?'Muted':'Sound off'}
function setTrack(key,restart=false){
 if(!track)return;
 if(currentTrack!==key){
  const seek=!currentTrack&&resume?.key===key&&resume.at>.1?resume:null;
  currentTrack=key;resume=null;pendingSeek=seek;playGeneration++;playPending=false;track.src=SCORE_TRACKS[key];
  if(seek)applySeek();else {try{sessionStorage.setItem(CURSOR,JSON.stringify({key,mode:settings.musicTrack,at:0,when:Date.now()}))}catch{}}
 }
 else if(restart)track.currentTime=0;
}
function startMusic(){
 if(!track)return;
 if(!opened||!musicEnabled(settings)||document.hidden){playGeneration++;playPending=false;track.pause();return}
 setTrack(nextScore(settings.musicTrack,currentTrack||resume?.key));track.volume=settings.musicVolume;
 if(!track.paused||playPending)return;
 playPending=true;const generation=++playGeneration;
 Promise.resolve(track.play()).catch(()=>{}).finally(()=>{if(generation===playGeneration)playPending=false})
}
function unlock(){
 opened=true;
 if(effectsEnabled(settings)&&!context){let A=window.AudioContext||window.webkitAudioContext;if(A)try{context=new A;master=context.createGain();master.gain.value=settings.sfxVolume*.45;master.connect(context.destination)}catch{}}
 if(effectsEnabled(settings)&&context?.state==='suspended')context.resume().catch(()=>{});
 startMusic();ready=true;
}
// Safari can deny the first gesture or suspend after switching apps. A
// subsequent genuine gesture retries without rewinding an already playing track.
for(const type of ['pointerdown','keydown'])document.addEventListener(type,()=>{
 if(!opened||musicEnabled(settings)&&track?.paused||effectsEnabled(settings)&&(!context||context.state==='suspended'))unlock()
},{capture:true});
function suspend(){stopContextAmbience();rememberScore(true);playGeneration++;playPending=false;track?.pause();if(context?.state==='running')context.suspend().catch(()=>{})}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else if(opened)unlock()});
window.addEventListener('pagehide',suspend);
window.addEventListener('pageshow',()=>{if(opened&&!document.hidden)unlock()});
function tone(f,d=.14,v=.25,delay=0,type='sine',end=f,dest=master){if(!context||!master||context.state!=='running')return;let t=context.currentTime+delay,o=context.createOscillator(),g=context.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(15,end),t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+Math.min(.018,d*.2));g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(dest);o.start(t);o.stop(t+d+.02)}
function chime(midi,delay=0,amp=.16,d=.45){let f=440*2**((midi-69)/12);tone(f,d,amp,delay);tone(f*2.01,d*.67,amp*.16,delay);tone(f*3.49,d*.35,amp*.07,delay)}
function noise(d=.09,v=.10,delay=0,band=650,dest=master){if(!context||!master||context.state!=='running')return;let b=context.createBuffer(1,Math.ceil(context.sampleRate*d),context.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/a.length,3);let n=context.createBufferSource(),f=context.createBiquadFilter(),g=context.createGain(),t=context.currentTime+delay;n.buffer=b;f.type='bandpass';f.frequency.value=band;f.Q.value=.7;g.gain.value=v;n.connect(f);f.connect(g);g.connect(dest);n.start(t)}
// The environmental one-shot has its own bus. Fade just this sound when
// opening a menu, leaving the map, muting or hiding the page; never cut the
// score, a real gate cue, or battle feedback.
export function stopContextAmbience(){
 if(!ambienceBus||!context)return;
 const g=ambienceBus.gain,now=context.currentTime;g.cancelScheduledValues(now);g.setValueAtTime(g.value,now);g.linearRampToValueAtTime(0,now+.06);
}
export function playContextAmbience(kind){
 if(!ready||document.hidden||context?.state!=='running')return;
 const now=context.currentTime,event=contextAmbience(settings,kind,now,lastAmbience);
 if(!event)return;lastAmbience=now;
 if(!ambienceBus){ambienceBus=context.createGain();ambienceBus.connect(master)}
 const gain=ambienceBus.gain;gain.cancelScheduledValues(now);gain.setValueAtTime(1,now);
 const n=(d,v,delay,band)=>noise(d,v,delay,band,ambienceBus),t=(f,d,v,delay,type,end)=>tone(f,d,v,delay,type,end,ambienceBus);
 // One finite original environmental impression (under a second), not a
 // music phrase, recording, or loop. The closest water sounds softer than
 // footsteps; woodland has a little leaf rustle and one brief bird-like chirp.
 if(kind==='city'){n(.74,.043,0,270);n(.13,.032,.18,1700);n(.12,.020,.44,1350);t(155,.16,.022,.44,'triangle',108)}
 else if(kind==='water'){n(.68,.033,0,460);n(.49,.027,.09,1030);n(.24,.016,.23,1850)}
 else if(kind==='woodland'){n(.55,.032,0,810);n(.32,.022,.16,1750);t(1470,.09,.013,.23,'sine',1810)}
 else{n(.58,.034,0,480);n(.32,.020,.15,910)}
}
// Lazy cached PCM (one bounded mono buffer per variant, no per-frame work).
// The audio device performs its usual native sample-rate conversion. Rotate
// variants only on a cue that passes the existing shared combat cooldown.
const tacticalBuffers=new Map(),tacticalCursor=new Map();
function playTactical(event){
 const v=tacticalCursor.get(event)??0,k=event+':'+v;
 let buffer=tacticalBuffers.get(k);
 if(!buffer){const clip=renderTacticalCue(event,v);if(!clip)return;buffer=context.createBuffer(1,clip.samples.length,clip.rate);buffer.getChannelData(0).set(clip.samples);tacticalBuffers.set(k,buffer)}
 tacticalCursor.set(event,(v+1)%TACTICAL_VARIANTS);
 const source=context.createBufferSource();source.buffer=buffer;source.connect(master);source.start(context.currentTime);
}
export function playSound(event){
 if(!event||!effectsEnabled(settings)||!ready||document.hidden||context?.state!=='running')return;
 const now=context.currentTime,cooldown=event==='select'?.12:event==='turn'?.65:event.startsWith('battle-')?.50:.18;
 const key=event==='attack'||event.startsWith('battle-')?'battle':event;
 if(now-(lastCue.get(key)??-Infinity)<cooldown)return;lastCue.set(key,now);
 if(tacticalCue(event)){playTactical(event);return}
 switch(event){
 case 'select':tone(560,.09,.10,0,'sine',430);noise(.028,.06,0,2000);break;
 case 'move':noise(.11,.15,0,620);noise(.105,.13,.12,760);tone(105,.11,.11,0,'sine',75);break;
 case 'turn':tone(275,.15,.08,0,'sine',220);break;
 case 'forest-step':noise(.10,.12,0,1300);noise(.10,.09,.13,1800);tone(92,.08,.06,0,'sine',65);break;
 case 'stone-step':noise(.055,.14,0,2600);noise(.08,.10,.12,1800);tone(150,.09,.08,0,'triangle',78);break;
 case 'sail':noise(.34,.15,0,440);noise(.27,.09,.17,800);tone(75,.25,.04,0,'sine',58);break;
 case 'purchase':noise(.065,.09,0,3200);chime(84,.035,.10,.20);chime(79,.11,.07,.17);break;
 // A short original sound effect: stone resonance opens into a glassy,
 // inharmonic shimmer. No repeated melody, sample, or additional music.
 case 'gate-awaken':tone(86,.48,.15,0,'sine',155);tone(197,.25,.07,.07,'triangle',268);noise(.19,.06,.10,1050);tone(463,.37,.09,.16,'sine',618);tone(713,.30,.055,.22,'sine',736);break;
 case 'gate-restore':case 'gate':tone(78,.72,.17,0,'sine',140);tone(180,.58,.07,.12,'sine',350);noise(.38,.06,.20,1200);chime(66,.32,.10,.65);chime(73,.47,.09,.85);break;
 case 'return':tone(140,.60,.12,0,'sine',63);noise(.44,.08,0,540);chime(62,.27,.12,.64);chime(69,.42,.10,.76);break;
 case 'loot':noise(.10,.06,0,1050);chime(64,.06,.10,.36);chime(71,.19,.11,.52);break;
 // Short tactile pack sounds: a buckle settles, a wrapped item slides into
 // a case, or a rare object answers with a single inharmonic resonance.
 case 'gear-equip':noise(.045,.065,0,2100);tone(156,.11,.095,.025,'triangle',101);noise(.04,.052,.10,950);break;
 case 'gear-store':noise(.13,.055,0,720);tone(99,.085,.065,.08,'triangle',65);noise(.035,.045,.15,1650);break;
 case 'rare-loot':noise(.065,.055,0,1300);tone(142,.22,.11,.035,'triangle',98);tone(587,.42,.10,.095,'sine',564);tone(1309,.24,.035,.11,'sine',1281);tone(1927,.13,.018,.13,'sine',1840);break;
 case 'enhance':tone(130,.38,.12,0,'sine',240);chime(69,.13,.12,.52);chime(76,.29,.10,.66);break;
 case 'excavate':noise(.12,.13,0,920);tone(120,.17,.08,.05,'triangle',89);noise(.09,.09,.16,1700);break;
 // Two brief mechanical contacts and one damped, falling bronze resonance.
 // Nonmusical feedback for the pattern wheel's actual built improvement.
 case 'pattern-wheel':noise(.046,.10,0,1800);tone(145,.13,.09,.02,'triangle',83);noise(.055,.07,.09,2400);break;
 case 'relic':chime(72,0,.11,.59);tone(330,.38,.06,.09,'sine',440);chime(79,.17,.06,.45);break;
 case 'banner':tone(196,.30,.08,0,'triangle',196);tone(294,.40,.08,.14,'triangle',294);chime(67,.30,.09,.50);break;
 case 'tradition':chime(57,0,.11,.55);chime(64,.14,.09,.55);chime(72,.33,.10,.73);break;
 case 'discovery':chime(65,0,.12,.55);chime(69,.11,.10,.50);chime(74,.22,.08,.55);break;
 case 'growth':chime(62,0,.07,.35);chime(67,.15,.07,.38);break;
 case 'danger':noise(.20,.10,0,385);tone(110,.36,.14,0,'triangle',95);tone(98,.45,.11,.25,'sine',72);break;
 case 'defeat':tone(196,.72,.12,0,'sine',171);tone(146,.85,.11,.23,'sine',110);tone(98,1.05,.09,.5,'sine',73);break;
 case 'attack':noise(.13,.17,0,1900);tone(210,.11,.09,.015,'triangle',95);noise(.18,.11,.095,480);break;
 // One short original theatrical effect per committed encounter. These are
 // stylized tactile sounds, not a music cue or a realistic weapon recording.
 // Stylized rustle, growl and contact for visible animal encounters, not a recording.
 case 'battle-wolves':noise(.16,.075,0,660);tone(124,.16,.085,.025,'triangle',87);noise(.08,.095,.12,1630);tone(171,.10,.075,.16,'triangle',104);break;
 case 'battle-boar':noise(.17,.10,0,360);tone(80,.19,.10,.02,'triangle',52);noise(.11,.13,.18,710);tone(105,.11,.075,.20,'sine',60);break;
 // A cleared frontier ends in a short exhale, not the heavy loss impact.
 case 'battle-frontier-clear':noise(.09,.10,0,860);tone(132,.17,.11,.04,'triangle',78);noise(.22,.045,.13,440);tone(376,.24,.058,.18,'sine',355);break;
 case 'improve':noise(.11,.16,0,1150);tone(180,.17,.10,.04,'triangle',110);chime(67,.20,.17);break;
 case 'settle':chime(55,0,.18);chime(62,.11,.15);chime(67,.23,.19,.7);chime(71,.32,.11,.7);break;
 // A quiet seal closing and warm bronze resonance: distinct from the
 // bright scientific discovery chime and from routine turn feedback.
 // A small tactile seal: a paperlike click followed by one struck, inharmonic
 // metallic resonance. Distinct from the score, study and discovery chimes.
 case 'quest-complete':noise(.065,.048,0,1650);tone(184,.16,.09,0,'triangle',132);tone(517,.31,.10,.045,'sine',503);tone(1133,.16,.027,.045,'sine',1091);break;
 case 'civic-complete':noise(.065,.055,0,870);tone(236,.34,.12,.045,'triangle',228);tone(489,.24,.038,.055,'sine',467);tone(341,.38,.085,.17,'sine',338);break;
 case 'research':chime(69,0,.14);chime(74,.1,.13);chime(77,.2,.14,.6);break;
 case 'complete':chime(60,0,.13);chime(67,.095,.14);chime(72,.20,.17,.74);break;
 case 'treaty':chime(57,0,.12);chime(64,.14,.12);chime(69,.28,.16);break;
 case 'error':tone(190,.18,.11,0,'sine',125);break;
 case 'victory':[55,62,67,71,74,79].forEach((n,i)=>chime(n,i*.15,.15,.85));break;
 }
}
export function audioSettings(){return {...settings}}
export function changeAudio(k,value){
 if(!Object.hasOwn(AUDIO_DEFAULTS,k))return;
 const v=k.endsWith('Volume')?Number(value):k==='musicTrack'?value:!!value;
 if(k.endsWith('Volume')&&!Number.isFinite(v)||k==='musicTrack'&&!SCORE_MODES.includes(v))return;
 settings=normalizeAudio({...settings,[k]:v});save();
 if(!settings.ambience||!effectsEnabled(settings))stopContextAmbience();
 if(master)master.gain.value=effectsEnabled(settings)?settings.sfxVolume*.45:0;
 if(track)track.volume=settings.musicVolume;
 // Muting cuts the master bus while already-scheduled short effects
 // expire silently. Disabling effects themselves can suspend the engine.
 if(!settings.sfx&&context?.state==='running')context.suspend().catch(()=>{});
 unlock();updateButton();if(k==='sfx'&&effectsEnabled(settings))playSound('select');
}
export function setupAudio(){updateButton()}
