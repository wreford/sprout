import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {frontierPressureCue,actionCue,turnCue,watchFrameCue} from './sound-policy.js';import {renderTacticalCue,TACTICAL_VARIANTS} from './tactical-sfx.js';
const old={turn:4,cities:[{id:1,buildings:[]}],units:[{id:12,hp:100}],explored:[4,5],rivals:[],techs:[],victory:''},next={...old,turn:5};
const warning={kind:'warning',unitId:12,unitName:'Scout',tile:4,siteId:99,siteTile:5,name:'Wolf pack',damage:9,lost:false},strike={...warning,kind:'strike',damage:9},result=(...events)=>({frontierPressureEvents:events});
test('new exact player pressure receipts alone emit one warning or strike; no saved/replayed/automatic warning',()=>{
 assert.equal(frontierPressureCue(result(warning)),'frontier-warning');assert.equal(frontierPressureCue(result(warning,strike)),'frontier-strike');
 assert.equal(frontierPressureCue(result({...strike,damage:0})),null);assert.equal(frontierPressureCue(result({...warning,unitId:null})),null);assert.equal(frontierPressureCue(result({...warning,lost:true})),null);
 assert.equal(frontierPressureCue({frontierPressureEvents:[]}),null);assert.equal(frontierPressureCue({}),null);
 assert.equal(actionCue('move','forest',false,old,next,result(warning)),'frontier-warning');
 assert.equal(actionCue('move','forest',true,old,next,result(warning)),null,'auto subaction remains silent; final committed frame owns receipt');
 assert.equal(turnCue(old,next,result(warning,strike)),'frontier-strike');assert.equal(watchFrameCue(old,next,result(warning,strike)),'frontier-strike');
 const saved={...next,frontierPressure:{12:{siteId:99,turn:5}}};assert.equal(turnCue(saved,saved),null);assert.equal(watchFrameCue(saved,saved),null);
});
test('visible combat, loss/capture and victory outrank pressure; risk/strike outrank routine research and warning yields to gate',()=>{
 const studied={...next,techs:['writing']},gate={...studied,attunedGates:[5]},battle={from:4,to:5,damage:6,counter:2,presentation:{style:'melee',defenderKind:'unit'}};
 for(const e of [warning,strike]){
  assert.equal(turnCue(old,studied,result(e)),e.kind==='strike'?'frontier-strike':'frontier-warning');
  assert.equal(watchFrameCue(old,studied,result(e)),e.kind==='strike'?'frontier-strike':'frontier-warning');
  assert.equal(actionCue('move','grass',false,old,studied,result(e)),e.kind==='strike'?'frontier-strike':'frontier-warning');
  assert.equal(turnCue(old,{...next,victory:'A rival claims the era'},result(e)),'defeat');
  assert.equal(turnCue(old,{...next,cities:[]},result(e)),'danger');
  assert.equal(turnCue(old,next,{...result(e),events:[{kind:'capture'}]}),'danger');
  assert.equal(turnCue(old,studied,{...result(e),battles:[battle]}),'battle-clash');
  assert.equal(turnCue(old,studied,{...result(e),battles:[{...battle,to:500}]}),e.kind==='strike'?'frontier-strike':'frontier-warning');
 }
 assert.equal(turnCue(old,gate,result(warning)),'gate-awaken');assert.equal(turnCue(old,gate,result(strike)),'frontier-strike');
 assert.equal(turnCue(old,next,result({...strike,lost:true})),'frontier-strike');
});
test('frontier warning and strike are separate short original finite PCM families, three bounded variants',()=>{
 const hashes=new Set();let bytes=0;
 for(const cue of ['frontier-warning','frontier-strike'])for(let i=0;i<TACTICAL_VARIANTS;i++){
  const a=renderTacticalCue(cue,i),s=a.samples;bytes+=s.byteLength;let peak=0,sum=0;for(const x of s){assert(Number.isFinite(x));peak=Math.max(peak,Math.abs(x));sum+=x*x}
  assert(s.length/a.rate<=.48);assert(peak>.10&&peak<.45);assert(Math.sqrt(sum/s.length)>.014&&Math.sqrt(sum/s.length)<.05);
  hashes.add(createHash('sha256').update(Buffer.from(s.buffer)).digest('hex'));
 }
 assert.equal(hashes.size,6);assert(bytes<260000);
});
