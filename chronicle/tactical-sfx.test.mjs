import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {renderTacticalCue,TACTICAL_VARIANTS,tacticalCue,movementCue} from './tactical-sfx.js';import {battleCueFor} from './battle-presentation.js';
const keys=['battle-melee','battle-clash','battle-ranged','battle-relic','battle-decisive','battle-decisive-ranged','battle-decisive-relic','fortify','battle-wolves','battle-boar','battle-frontier-clear','battle-breach','battle-ranged-counter','battle-frontier-clear-ranged'];
const stats=s=>{let peak=0,power=0;for(const a of s){peak=Math.max(peak,Math.abs(a));power+=a*a}return {peak,rms:Math.sqrt(power/s.length)}};
const hash=s=>createHash('sha256').update(Buffer.from(s.buffer)).digest('hex');
test('original mono tactile effects are finite, bounded, short, reproducible and varied',()=>{
 const distinct=new Set();
 for(const key of keys){assert(tacticalCue(key));for(let i=0;i<TACTICAL_VARIANTS;i++){
  const a=renderTacticalCue(key,i),s=a.samples,q=stats(s);assert.equal(a.rate,24000);assert(s.length<=.68*a.rate);assert(s.every(Number.isFinite));assert(q.peak>.10&&q.peak<.72);assert(q.rms>.012&&q.rms<.20);
  assert.equal(s[0],0);assert(Math.abs(s.at(-1))<.005);assert.equal(hash(s),hash(renderTacticalCue(key,i).samples));distinct.add(hash(s));
 }}
 assert.equal(distinct.size,keys.length*TACTICAL_VARIANTS);assert(!tacticalCue('rare-loot'));assert.equal(renderTacticalCue('bad'),null);
});
test('movement uses seven distinct quiet finite texture families with three deterministic variants',()=>{
 const keys=['move','forest-step','stone-step','sand-step','sail','ford-step','bridge-step'],distinct=new Set();
 for(const key of keys)for(let i=0;i<TACTICAL_VARIANTS;i++){
  assert(movementCue(key));const a=renderTacticalCue(key,i),q=stats(a.samples);assert(a.samples.length<=a.rate*.40);assert(q.peak>.08&&q.peak<.28);assert(q.rms>.012&&q.rms<.05);assert(a.samples.every(Number.isFinite));assert.equal(hash(a.samples),hash(renderTacticalCue(key,i).samples));distinct.add(hash(a.samples))
 }
 assert.equal(distinct.size,21);assert(!movementCue('battle-clash'));
 assert(!movementCue('battle-wolves'));
});
test('contact lands near actual visible melee and projectile impact, later counter is distinct',()=>{
 for(const [key,impact] of [['battle-melee',.164],['battle-clash',.164],['battle-ranged',.252],['battle-relic',.252],['battle-decisive-ranged',.252],['battle-breach',.252],['battle-ranged-counter',.252],['battle-frontier-clear-ranged',.252]]){
  const {samples,rate}=renderTacticalCue(key,0),rms=(a,b)=>stats(samples.slice(Math.round(a*rate),Math.round(b*rate))).rms;
  assert(rms(impact,impact+.08)>rms(impact-.06,impact-.015)*1.15,key);
  if(key==='battle-clash')assert(rms(.325,.405)>rms(.28,.31),key);
  if(key==='battle-ranged-counter')assert(rms(.405,.48)>rms(.365,.39),key);
 }
});
test('ranged and relic outcome cues are truthful; ordinary losses/frontier priorities preserved',()=>{
 const b={damage:30,counter:0,presentation:{style:'relic',defenderKind:'unit'}};
 assert.equal(battleCueFor(b),'battle-relic');assert.equal(battleCueFor({...b,presentation:{...b.presentation,defenderLost:true}}),'battle-decisive-relic');
 assert.equal(battleCueFor({...b,presentation:{...b.presentation,style:'ranged',defenderLost:true}}),'battle-decisive-ranged');
 assert.equal(battleCueFor({...b,counter:12,presentation:{...b.presentation,style:'ranged'}}),'battle-ranged-counter');
 assert.equal(battleCueFor({...b,presentation:{...b.presentation,style:'ranged',defenderKind:'hostile',defenderLost:true}}),'battle-frontier-clear-ranged');
});
test('actual WebAudio entry rotates three cached buffers, respects shared battle cooldown and mute',async()=>{
 const handlers={},made=[],played=[],saved={};let ctx;
 const ok=()=>{},param={value:0,setValueAtTime:ok,exponentialRampToValueAtTime:ok};
 class AC{constructor(){ctx=this;this.state='running';this.currentTime=1;this.sampleRate=48000;this.destination={}}
 createGain(){return {gain:{...param},connect:ok}}
 createBuffer(ch,n,rate){const samples=new Float32Array(n),b={sampleRate:rate,getChannelData:()=>samples};made.push(b);return b}
 createBufferSource(){return {connect:ok,start(){played.push(this.buffer)}}}
 suspend(){this.state='suspended';return Promise.resolve()}resume(){this.state='running';return Promise.resolve()}}
 const globals={document:{hidden:false,getElementById:()=>null,addEventListener:(k,f)=>handlers[k]=f},window:{AudioContext:AC,addEventListener:ok},localStorage:{getItem:k=>saved[k]??null,setItem:(k,v)=>saved[k]=v},sessionStorage:{getItem:()=>null,setItem:ok}};
 const old=Object.fromEntries(Object.keys(globals).map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 try{for(const [k,v] of Object.entries(globals))Object.defineProperty(globalThis,k,{value:v,configurable:true,writable:true});
 const {playSound,changeAudio}=await import('./audio.js?tactical-cache-test');handlers.pointerdown();
 playSound('battle-clash');playSound('battle-ranged');assert.equal(played.length,1);
 for(let i=0;i<3;i++){ctx.currentTime+=.6;playSound('battle-clash')}
 assert.equal(played.length,4);assert.equal(made.length,3);assert.equal(played[0],played[3]);assert.equal(new Set(played.slice(0,3).map(b=>hash(b.getChannelData(0)))).size,3);
 ctx.currentTime+=1;playSound('move');playSound('forest-step');playSound('sail');assert.equal(played.length,5);ctx.currentTime+=.43;playSound('forest-step');assert.equal(played.length,6);assert.notEqual(played[4],played[5]);
 changeAudio('muted',true);ctx.currentTime+=1;playSound('battle-clash');playSound('stone-step');assert.equal(played.length,6);
 }finally{for(const [k,v] of Object.entries(old))if(v)Object.defineProperty(globalThis,k,v);else delete globalThis[k]}
});
