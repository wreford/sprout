import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,statSync,readFileSync} from 'node:fs';
import {normalizeAudio,musicEnabled,effectsEnabled,SCORE_TRACKS,nextScore,actionCue,turnCue,sceneCue,gateCue,watchGateCue} from './sound-policy.js';
test('old sound preferences survive; default quietly rotates five actual local recordings',()=>{
 const a=normalizeAudio({music:false,sfx:true,musicVolume:.25,sfxVolume:2});
 assert.equal(a.music,false);assert.equal(a.musicVolume,.25);assert.equal(a.sfxVolume,1);assert.equal(a.musicTrack,'cycle');assert.equal(a.turnChime,false);assert.equal(a.muted,false);
 const muted=normalizeAudio({...a,muted:true});assert.equal(musicEnabled(muted),false);assert.equal(effectsEnabled(muted),false);assert.equal(muted.musicVolume,.25);assert.equal(muted.sfx,true);
 assert.equal(normalizeAudio({musicVolume:NaN,musicTrack:'fake'}).musicVolume,.38);
 assert.equal(normalizeAudio({musicTrack:'river'}).musicTrack,'river');assert.equal(nextScore('river','journey',true),'river');
 for(const path of Object.values(SCORE_TRACKS)){const file=new URL(path.split('?')[0],import.meta.url);assert(existsSync(file));assert(statSync(file).size>500000)}
 assert.equal(nextScore('cycle',null),'journey');assert.equal(nextScore('cycle','journey',true),'quiet');assert.equal(nextScore('cycle','quiet',true),'unwritten');assert.equal(nextScore('cycle','unwritten',true),'doorway');assert.equal(nextScore('cycle','doorway',true),'river');assert.equal(nextScore('cycle','river',true),'journey');assert.equal(nextScore('cycle','unwritten'),'unwritten');assert.equal(nextScore('unwritten','quiet',true),'unwritten');
 assert.equal(nextScore('quiet','journey',true),'quiet');assert.equal(nextScore('cycle','quiet'),'quiet');
});
test('distinct sounds reflect real terrain and Atlas actions; automated clicks do not spam',()=>{
 const steps=['water','forest','hill','grass','desert'].map(t=>actionCue('move',t));assert.equal(new Set(steps).size,5);
 for(const type of ['expedition','gadget','rally','pantheon','opening-find','buy'])assert(actionCue(type));
 assert.equal(actionCue('move','water',true),null);assert.equal(actionCue('settle','grass',true),null);
 assert.equal(actionCue('unknown'),null);
 assert.equal(actionCue('gear-take'),'loot');assert.equal(actionCue('gear-socket'),'enhance');assert.equal(actionCue('ruin-search'),'excavate');
 assert.equal(actionCue('gear-use'),'relic');assert.equal(actionCue('restore-gate'),null);assert.equal(actionCue('attune-gate'),null);assert.equal(actionCue('city-state-pact'),'treaty');
 for(const type of ['gear-take','gear-socket','ruin-search','gear-use','restore-gate','city-state-pact','gear-move','gear-rotate'])assert.equal(actionCue(type,'grass',true),null);
 assert.equal(actionCue('gear-move'),null);assert.equal(actionCue('gear-rotate'),null);

});
test('ordinary turns stay quiet, true defeat is never celebrated, discovery wins priority',()=>{
 const old={cities:[{id:1,buildings:[],pop:1}],units:[],techs:[],victory:''};
 assert.equal(turnCue(old,old),null);assert.equal(turnCue(old,old,{},true),'turn');
 assert.equal(turnCue(old,{...old,victory:'A rival claims the era'}),'defeat');
 assert.equal(turnCue(old,{...old,victory:'Defeat · lost capital'}),'defeat');
 assert.equal(turnCue(old,{...old,victory:'Celestial victory'}),'victory');
 assert.equal(turnCue(old,{...old,techs:['masonry']},{battles:[{}]}),'research');
 const growth={...old,cities:[{id:1,buildings:[],pop:2}]};
 assert.equal(turnCue(old,growth),null);assert.equal(turnCue(old,growth,{},true),'growth');
 assert.equal(turnCue(old,old,{battles:[{}]}),'attack');
 assert.equal(sceneCue({kind:'gate'}),'gate-awaken');assert.equal(sceneCue({kind:'dimension'}),'return');
 assert.equal(sceneCue({kind:'legacy',title:'A rival claims the era'}),'defeat');assert.equal(sceneCue({kind:'rival'}),null);
});
test('real audio module waits for a gesture, retries rejected play, preserves position and rotates songs',async()=>{
 const handlers={},mediaHandlers={},saved={},plays=[],suspends=[];let source='',paused=true,fail=true;
 const media={currentTime:0,volume:0,loop:true,preload:'auto',addEventListener(k,f){mediaHandlers[k]=f},get src(){return source},set src(v){source=v;paused=true;this.currentTime=0},get paused(){return paused},play(){plays.push(source);if(fail){fail=false;return Promise.reject(Error('gesture rejected'))}paused=false;return Promise.resolve()},pause(){paused=true}};
 const ok=()=>{};const param={value:.1,setValueAtTime:ok,exponentialRampToValueAtTime:ok};
 let osc=0;
 class AC{constructor(){this.state='running';this.currentTime=0;this.sampleRate=8000;this.destination={};suspends.push(this)}createGain(){return {gain:{...param},connect:ok}}createOscillator(){return {frequency:{...param},connect:ok,start(){osc++},stop:ok}}createBuffer(ch,n){return {getChannelData:()=>new Float32Array(n)}}createBufferSource(){return {connect:ok,start:ok}}createBiquadFilter(){return {frequency:{},Q:{},connect:ok}}suspend(){this.state='suspended';return Promise.resolve()}resume(){this.state='running';return Promise.resolve()}}
 const doc={hidden:false,getElementById:k=>k==='score'?media:null,addEventListener:(k,f)=>handlers[k]=f};
 const globals={document:doc,window:{AudioContext:AC,addEventListener:(k,f)=>handlers[k]=f},localStorage:{getItem:k=>saved[k]??null,setItem:(k,v)=>saved[k]=v}};
 const prior=Object.fromEntries(Object.keys(globals).map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 try{
  for(const [k,v] of Object.entries(globals))Object.defineProperty(globalThis,k,{value:v,writable:true,configurable:true});
  const sound=await import('./audio.js?fixture=83');const settle=()=>new Promise(resolve=>setImmediate(resolve));
  assert.equal(plays.length,0);handlers.pointerdown();await settle();assert.equal(plays.length,1);assert(paused);
  handlers.pointerdown();await settle();assert.equal(plays.length,2);assert(!paused);
  media.currentTime=12;handlers.pointerdown();assert.equal(plays.length,2);assert.equal(media.currentTime,12);
  sound.playSound('gate-awaken');const fired=osc;assert.equal(fired,4);sound.playSound('gate-awaken');assert.equal(osc,fired);
  doc.hidden=true;handlers.visibilitychange();assert(paused);assert.equal(suspends[0].state,'suspended');
  doc.hidden=false;handlers.visibilitychange();await settle();assert.equal(media.currentTime,12);assert(!paused);
  media.pause();mediaHandlers.ended();await settle();assert.equal(source,SCORE_TRACKS.quiet);assert(!paused);
  media.pause();mediaHandlers.ended();await settle();assert.equal(source,SCORE_TRACKS.unwritten);assert(!paused);
  media.currentTime=21;handlers.pointerdown();await settle();assert.equal(media.currentTime,21);
  media.pause();mediaHandlers.ended();await settle();assert.equal(source,SCORE_TRACKS.doorway);assert(!paused);
  media.pause();mediaHandlers.ended();await settle();assert.equal(source,SCORE_TRACKS.river);assert(!paused);
  media.pause();mediaHandlers.ended();await settle();assert.equal(source,SCORE_TRACKS.journey);assert(!paused);
  sound.changeAudio('musicTrack','unwritten');await settle();assert.equal(source,SCORE_TRACKS.unwritten);
  media.pause();mediaHandlers.ended();await settle();assert.equal(source,SCORE_TRACKS.unwritten);assert(!paused);

  sound.changeAudio('musicTrack','journey');await settle();assert.equal(source,SCORE_TRACKS.journey);
  media.currentTime=17;const beforeMute=sound.audioSettings();sound.changeAudio('muted',true);assert(paused);assert.deepEqual(sound.audioSettings(),{...beforeMute,muted:true});
  sound.playSound('gate-awaken');sound.playSound('discovery');assert.equal(osc,fired);handlers.pointerdown();await settle();assert(paused);
  sound.changeAudio('muted',false);await settle();assert(!paused);assert.equal(media.currentTime,17);assert.deepEqual(sound.audioSettings(),beforeMute);
  sound.changeAudio('music',false);assert(paused);sound.changeAudio('sfx',false);assert.equal(suspends[0].state,'suspended');sound.playSound('gate-awaken');assert.equal(osc,fired);
  sound.playSound('pattern-wheel');assert.equal(osc,fired);
  sound.changeAudio('sfx',true);const beforeWheel=osc; sound.playSound('pattern-wheel');assert.equal(osc,beforeWheel+1);
  sound.playSound('pattern-wheel');assert.equal(osc,beforeWheel+1);
  sound.changeAudio('muted',true);sound.playSound('pattern-wheel');assert.equal(osc,beforeWheel+1);
  sound.changeAudio('musicVolume','invalid');assert.equal(sound.audioSettings().musicVolume,.38);
 }finally{for(const [k,v] of Object.entries(prior))if(v)Object.defineProperty(globalThis,k,v);else delete globalThis[k]}
});

test('actual action entry plays one cue for successful discoveries, no error cue during automation',()=>{
 const js=readFileSync(new URL('game.js',import.meta.url),'utf8');
 assert.match(js,/if\(out.error\)\{if\(!automated\)\{toast\(out.error\);playSound\('error'\)\}return false\}/);
 for(const kind of ['opening-choose','city-state-favour','city-state-sign']){
  const body=js.split("case '"+kind+"':")[1].split("case '")[0];
  assert.doesNotMatch(body,/playSound\(/);
 }
 assert.match(js,/actionCue\(a.type,map\[(?:a.tile\?\?getUnit\(\)\?\.tile|soundTile)\]\?\.terrain,automated,old,state,out,map\)/);
 assert.match(js,/\['unwritten','The Unwritten Maps'\]/);assert.match(js,/\['doorway','Doorway Beneath the Stars'\]/);assert.match(js,/\['river','The River Keeps Time'\]/);
});

test('master mute is shared across manual and Watch settings without changing either specific channel',()=>{
 const a=normalizeAudio({music:false,sfx:true,musicVolume:.2,sfxVolume:.7,muted:true});
 assert(!musicEnabled(a)&&!effectsEnabled(a));const b=normalizeAudio({...a,muted:false});assert(!musicEnabled(b)&&effectsEnabled(b));assert.deepEqual({...b,muted:true},a);
 const game=readFileSync(new URL('game.js',import.meta.url),'utf8'),watch=readFileSync(new URL('watch.js',import.meta.url),'utf8');assert.match(game,/id="mute-switch" data-audio="muted"/);assert.match(game,/class="audio-more"/);assert.match(game,/id="music-percent"/);assert.match(watch,/changeAudio\('muted',watchMute.checked\)/);
});

test('gate receipts are the only awakening trigger; victory and battle take priority',()=>{
 const old={cities:[],units:[],techs:[],victory:'',attunedGates:[3]},awake={...old,attunedGates:[3,5]},restored={...awake,restoredGates:[5]};
 assert.equal(gateCue(old,old),null);assert.equal(gateCue(null,awake),null);assert.equal(gateCue(awake,old),null);
 assert.equal(gateCue(old,awake),'gate-awaken');assert.equal(gateCue(awake,restored),'gate-restore');
 assert.equal(actionCue('attune-gate','grass',false,old,awake),'gate-awaken');assert.equal(actionCue('restore-gate','grass',false,awake,restored),'gate-restore');
 assert.equal(actionCue('attune-gate','grass',true,old,awake),'gate-awaken');assert.equal(actionCue('attune-gate','grass',false,awake,awake),null);
 assert.equal(actionCue('city-state-favour','grass',false,old,awake),'gate-awaken');
 assert.equal(turnCue(old,{...awake,techs:['writing']}),'gate-awaken');
 assert.equal(turnCue(old,awake,{battles:[{}]}),'attack');
 assert.equal(turnCue(old,{...awake,victory:'Gateway victory'},{battles:[{}]}),'victory');
 assert.equal(watchGateCue(old,awake,{events:[]}),'gate-awaken');assert.equal(watchGateCue(awake,awake,{events:[{kind:'gate'}]}),null);
 assert.equal(watchGateCue(old,awake,{battles:[{}]}),'attack');assert.equal(watchGateCue(old,{...awake,victory:'A rival claims the era'}),'defeat');
});

test('quiet routine preference, rare landmarks and one actual battle priority',()=>{
 const old={cities:[{id:1,buildings:[],pop:2}],units:[{id:1}],rivals:[{war:false,cities:[{id:4}]}],techs:[],victory:''};
 const ordinary={...old,cities:[{id:1,buildings:['granary'],pop:3}],units:[...old.units,{id:2}]};
 assert.equal(turnCue(old,ordinary),null);assert.equal(turnCue(old,ordinary,{},true),'complete');
 assert.equal(turnCue(old,ordinary,{battles:[{}]}),'attack');assert.equal(turnCue(old,ordinary,{battles:[{}]},true),'attack');
 const wonder={...old,cities:[{id:1,buildings:['pyramid'],pop:2}]};assert.equal(turnCue(old,wonder),'complete');assert.equal(turnCue(wonder,wonder),null);
 const founded={...old,cities:[...old.cities,{id:2,buildings:[],pop:1}]};assert.equal(turnCue(old,founded),'settle');assert.equal(turnCue(founded,founded),null);
 const captured={...old,cities:[...old.cities,{id:4,buildings:['pyramid'],pop:1}]};assert.equal(turnCue(old,captured,{battles:[{}]}),'attack');assert.equal(turnCue(old,captured),null);
 assert.equal(turnCue(old,wonder,{battles:[{}]}),'attack');
});
test('only new war or owned-city loss warns; outcome remains first, repeated war quiet',()=>{
 const old={cities:[{id:1,buildings:[],pop:1}],units:[],rivals:[{war:false,cities:[]}],techs:[],victory:''};
 const war={...old,rivals:[{war:true,cities:[]}],techs:['writing']};assert.equal(turnCue(old,war),'danger');assert.equal(turnCue(war,war),null);
 const lost={...war,cities:[]};assert.equal(turnCue(war,lost,{battles:[{}]}),'danger');assert.equal(turnCue(lost,lost),null);
 assert.equal(turnCue(old,{...lost,victory:'Defeat · captured'}),'defeat');
 assert.equal(turnCue(old,{...war,attunedGates:[5]}),'danger');
});
test('pattern-wheel cue is a newly built Atlas tile only, not previews, ordinary gear or auto orders',()=>{
 const old={units:[{type:'traveler',tile:8}],improvements:{},backpack:{items:[{id:'wheel',type:'patternwheel',charges:1}]}};
 const built={...old,improvements:{8:'farm'},backpack:{items:[]}};
 assert.equal(actionCue('gear-use','grass',false,old,built),'pattern-wheel');
 assert.equal(actionCue('gear-use','grass',false,old,old),'relic');assert.equal(actionCue('gear-use','grass',false,old,{...built,improvements:{7:'farm'}}),'relic');
 assert.equal(actionCue('gear-use','grass',false,old,{...old,improvements:{8:'farm'}}),'relic','unspent wheel cannot emit cue');
 assert.equal(actionCue('gear-use','grass',true,old,built),null);assert.equal(actionCue('gear-rotate','grass',false,old,built),null);
 assert.equal(actionCue('gear-use','grass',false,built,built),'relic');assert.equal(actionCue('gear-use','grass',false,old,{...built,attunedGates:[2]}),'gate-awaken');
 const beforeQuest={...old,turn:1,expeditions:[{world:'twain-court',turn:1,boon:{errand:{need:1,done:0}}}]},afterQuest={...built,turn:1,expeditions:[{world:'twain-court',turn:1,boon:{errand:{need:1,done:1,turn:1}}}]};
 assert.equal(actionCue('gear-use','grass',false,beforeQuest,afterQuest),'quest-complete');
});
