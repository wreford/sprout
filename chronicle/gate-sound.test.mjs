import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {createEngine} from './engine.js';import * as G from './game-model.js';
import {endTurn} from './turn-flow.js';import {atlasJourneyAction,atlasExploring} from './atlas-journey.js';import {watchStart,watchStep} from './watch-model.js';
import {actionCue,turnCue,watchGateCue} from './sound-policy.js';
import {saveText,readSave} from './world-saves.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8')),hero=s=>s.units.find(u=>u.type==='traveler');
const go=(s,map,a)=>{const r=G.transition(E,s,map,a);assert.equal(r.error,'');return r.state};
function begin(){
 const l=G.newLanding(824201,{id:'random',size:'compact',pace:'marathon',victory:'sandbox',rivals:1});const map=G.campaignMap(l);
 let s=go(l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id});const tile=G.knownGates(s,map)[0]?.tile;assert(Number.isInteger(tile));return {s,map,tile}
}
test('real manual awakening and standing Atlas expedition each emit precisely one delta cue',()=>{
 let {s,map,tile}=begin(),before=s,manual=0;
 for(let n=0;n<15&&!s.attunedGates?.includes(tile);n++){
  const order=atlasJourneyAction(E,s,map,tile);
  if(order?.type==='attune-gate'){const old=s,out=G.transition(E,s,map,order);assert.equal(out.error,'');s=out.state;assert.equal(actionCue(order.type,map[tile].terrain,false,old,s,out),'gate-awaken');manual++}
  else s=go(s,map,order?.type==='move'?order:{type:'turn'})
 }
 assert.equal(manual,1);assert(s.attunedGates.includes(tile));
 const repeat=G.transition(E,s,map,{type:'attune-gate',unit:hero(s).id,tile});assert(repeat.error);assert.equal(actionCue('attune-gate','grass',false,s,repeat.state,repeat),null);
 const saved=G.current(readSave(saveText({version:1,active:0,branches:[{name:'Origin',history:[s]}]})));assert.equal(watchGateCue(saved,saved),null);
 let q=go(before,map,{type:'journey',unit:hero(before).id,tile,mode:'expedition'}),heard=0;
 for(let n=0;n<15&&atlasExploring(hero(q));n++){const old=q,out=endTurn(E,q,map);assert.equal(out.error,'');q=out.state;
  if(turnCue(old,q,out)==='gate-awaken')heard++;
 }
 assert.equal(heard,1);assert(q.attunedGates.includes(tile));assert.equal(hero(q).journey.why,'enter');assert.equal(watchGateCue(q,q),null);
 const next=endTurn(E,q,map);assert.equal(next.error,'');assert.notEqual(turnCue(q,next.state,next),'gate-awaken')
});
test('Watch awakening is derived from a real completed frame, even without an illustrated scene',()=>{
 const {state,map}=watchStart(E,824201,{scenario:{id:'random',size:'compact',pace:'marathon',victory:'sandbox',rivals:1}});
 let s=state,heard=0;
 for(let n=0;n<15&&!heard;n++){const old=s,frame=watchStep(E,s,map,'balanced');s=frame.state;const delta=(s.attunedGates||[]).some(k=>!(old.attunedGates||[]).includes(k));
  if(delta&&!frame.battles.length&&!s.victory){assert.equal(watchGateCue(old,s,{...frame,events:[]}),'gate-awaken');heard++;assert.equal(watchGateCue(s,s,frame),null)}
 }
 assert.equal(heard,1)
});
