import test from 'node:test';
import assert from 'node:assert/strict';
import {scoreResume,SCORE_TRACKS} from './sound-policy.js';
test('score cursor is limited to recent compatible settings and valid local tracks',()=>{
 const n=1234567,a={mode:'cycle',key:'river',at:17,when:n-1000};
 assert.deepEqual(scoreResume(a,'cycle',n),{key:'river',at:17});
 assert.equal(scoreResume(a,'quiet',n),null);assert.equal(scoreResume({...a,key:'constructor'},'cycle',n),null);
 for(const at of [-1,NaN,4000,Infinity])assert.equal(scoreResume({...a,at},'cycle',n),null);
 assert.equal(scoreResume({...a,when:n-900001},'cycle',n),null);assert.equal(scoreResume({...a,when:n+1},'cycle',n),null);
});
test('same-tab page navigation resumes the exact local score after a gesture, and changed soundtrack does not seek',async()=>{
 const handlers={},mediaEvents={},stored={},session={},writes=[],calls=[];let source='',time=0,paused=true,ready=0;
 const media={duration:120,volume:1,loop:true,preload:'auto',addEventListener(k,f){mediaEvents[k]=f},get currentTime(){return time},set currentTime(v){time=v},get readyState(){return ready},get src(){return source},set src(v){source=v;ready=0;time=0;paused=true},get paused(){return paused},play(){calls.push({source,time});paused=false;return Promise.resolve()},pause(){paused=true}};
 const doc={hidden:false,getElementById:id=>id==='score'?media:null,addEventListener:(k,f)=>handlers[k]=f};
 const globals={document:doc,window:{addEventListener:(k,f)=>handlers[k]=f},localStorage:{getItem:k=>stored[k]??null,setItem:(k,v)=>stored[k]=v},sessionStorage:{getItem:k=>session[k]??null,setItem:(k,v)=>{session[k]=v;writes.push(JSON.parse(v))}}};
 const old=Object.fromEntries(Object.keys(globals).map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 try{
  for(const [k,v] of Object.entries(globals))Object.defineProperty(globalThis,k,{value:v,writable:true,configurable:true});
  session['chronicle-score-cursor-v1']=JSON.stringify({mode:'cycle',key:'river',at:34.5,when:Date.now()});
  const audio=await import('./audio.js?fixture=continuity');assert.equal(calls.length,0,'no autoplay');
  handlers.pointerdown();await Promise.resolve();assert.equal(calls[0].source,SCORE_TRACKS.river);assert.equal(calls[0].time,34.5);
  ready=1;mediaEvents.loadedmetadata();assert.equal(time,34.5);mediaEvents.seeked();time=37.25;handlers.pagehide();assert(paused);assert.equal(JSON.parse(session['chronicle-score-cursor-v1']).at,37.25);
  audio.changeAudio('musicTrack','quiet');assert.equal(source,SCORE_TRACKS.quiet);assert.equal(time,0);
  audio.changeAudio('muted',true);assert(paused);handlers.pointerdown();assert(paused);
  assert.equal(writes.at(-1).mode,'quiet');assert.equal(writes.at(-1).key,'quiet');assert.equal(writes.at(-1).at,0);
 }finally{for(const [k,d] of Object.entries(old))if(d)Object.defineProperty(globalThis,k,d);else delete globalThis[k]}
});
