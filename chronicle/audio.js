import {gameStorageKey} from './game-storage.js?v=73-relations-20261228';
// Original, dependency-free game audio. Nothing is fetched except the local score.
// Music starts only on a user gesture, and pauses while the page is hidden.
const STORE=gameStorageKey('chronicle-audio-v1');
let settings={music:true,sfx:true,musicVolume:.38,sfxVolume:.55};
try{const x=JSON.parse(localStorage.getItem(STORE));if(x){for(const k of ['music','sfx'])if(typeof x[k]==='boolean')settings[k]=x[k];for(const k of ['musicVolume','sfxVolume'])if(Number.isFinite(x[k]))settings[k]=Math.min(1,Math.max(0,x[k]));}}catch{}
const track=document.getElementById('score');track.loop=true;track.preload='none';track.volume=settings.musicVolume;
let context=null,master=null,opened=false,ready=false;
function save(){try{localStorage.setItem(STORE,JSON.stringify(settings))}catch{}}
function updateButton(){let el=document.getElementById('sound');if(!el)return;let on=settings.music||settings.sfx;el.setAttribute('aria-label',on?'Sound settings':'Sound off · settings');el.classList.toggle('silent',!on);el.title=on?'Sound settings':'Sound off'}
function startMusic(){if(!opened||!settings.music||document.hidden){track.pause();return}track.volume=settings.musicVolume;track.play().catch(()=>{})}
function unlock(){opened=true;if(settings.sfx&&!context){let A=window.AudioContext||window.webkitAudioContext;if(A)try{context=new A;master=context.createGain();master.gain.value=settings.sfxVolume*.45;master.connect(context.destination)}catch{}}if(settings.sfx&&context?.state==='suspended')context.resume().catch(()=>{});startMusic();ready=true;}
document.addEventListener('pointerdown',unlock,{capture:true,once:true});document.addEventListener('keydown',unlock,{capture:true,once:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){track.pause();if(context?.state==='running')context.suspend().catch(()=>{})}else if(opened){startMusic();if(settings.sfx&&context?.state==='suspended')context.resume().catch(()=>{})}});
window.addEventListener('pagehide',()=>track.pause());
function tone(f,d=.14,v=.25,delay=0,type='sine',end=f){if(!context||!master||context.state!=='running')return;let t=context.currentTime+delay,o=context.createOscillator(),g=context.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(15,end),t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+Math.min(.018,d*.2));g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.02)}
function chime(midi,delay=0,amp=.16,d=.45){let f=440*2**((midi-69)/12);tone(f,d,amp,delay);tone(f*2.01,d*.67,amp*.16,delay);tone(f*3.49,d*.35,amp*.07,delay)}
function noise(d=.09,v=.10,delay=0,band=650){if(!context||!master||context.state!=='running')return;let b=context.createBuffer(1,Math.ceil(context.sampleRate*d),context.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/a.length,3);let n=context.createBufferSource(),f=context.createBiquadFilter(),g=context.createGain(),t=context.currentTime+delay;n.buffer=b;f.type='bandpass';f.frequency.value=band;f.Q.value=.7;g.gain.value=v;n.connect(f);f.connect(g);g.connect(master);n.start(t)}
export function playSound(event){
 if(!settings.sfx||!ready||document.hidden)return;
 switch(event){
 case 'select':tone(560,.09,.10,0,'sine',430);noise(.028,.06,0,2000);break;
 case 'move':noise(.11,.15,0,620);noise(.105,.13,.12,760);tone(105,.11,.11,0,'sine',75);break;
 case 'turn':chime(55,0,.15,.75);chime(62,.09,.14,.60);chime(67,.19,.13,.75);break;
 case 'attack':noise(.13,.17,0,1900);tone(210,.11,.09,.015,'triangle',95);noise(.18,.11,.095,480);break;
 case 'fortify':noise(.11,.09,0,500);tone(160,.16,.08,.05,'triangle',100);break;
 case 'improve':noise(.11,.16,0,1150);tone(180,.17,.10,.04,'triangle',110);chime(67,.20,.17);break;
 case 'settle':chime(55,0,.18);chime(62,.11,.15);chime(67,.23,.19,.7);chime(71,.32,.11,.7);break;
 case 'research':chime(69,0,.14);chime(74,.1,.13);chime(77,.2,.14,.6);break;
 case 'complete':chime(60,0,.13);chime(67,.095,.14);chime(72,.20,.17,.74);break;
 case 'treaty':chime(57,0,.12);chime(64,.14,.12);chime(69,.28,.16);break;
 case 'error':tone(190,.18,.11,0,'sine',125);break;
 case 'victory':[55,62,67,71,74,79].forEach((n,i)=>chime(n,i*.15,.15,.85));break;
 }
}
export function audioSettings(){return {...settings}}
export function changeAudio(k,value){if(!Object.hasOwn(settings,k))return;settings[k]=k.endsWith('Volume')?Math.max(0,Math.min(1,Number(value))):!!value;save();unlock();track.volume=settings.musicVolume;if(master)master.gain.value=settings.sfxVolume*.45;updateButton();if(!settings.sfx&&context?.state==='running')context.suspend().catch(()=>{});if(k==='sfx'&&settings.sfx)playSound('select')}
export function setupAudio(){updateButton()}
