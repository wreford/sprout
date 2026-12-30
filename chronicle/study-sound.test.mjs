import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {endTurn} from './turn-flow.js';
import {CIVICS,civicAvailable} from './civics.js';
import {watchStart,watchStep} from './watch-model.js';
import {studyCue,turnCue,watchFrameCue,actionCue,sceneCue} from './sound-policy.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const go=(s,map,a)=>{const out=G.transition(E,s,map,a);assert.equal(out.error,'');return out.state};
test('actual discovery delta, not research selection or ordinary progress, makes a single quiet civic cue',()=>{
 const landing=G.newLanding(824201,{id:'random',size:'compact',pace:'marathon',victory:'sandbox',rivals:1,culture:true}),map=G.campaignMap(landing);
 let s=go(landing,map,{type:'settle',unit:landing.units.find(u=>u.type==='settler').id});
 if(!s.culture)s=go(s,map,{type:'culture-start'});
 const available=CIVICS.find(q=>civicAvailable(s,q))?.id;
 const old0=s,choice=go(s,map,{type:'civic-study',key:available});
 assert.equal(studyCue(old0,choice),null);
 s=choice;let heard=0,quiet=0;
 for(let i=0;i<20&&!heard;i++){
  const old=s,out=endTurn(E,s,map);assert.equal(out.error,'');s=out.state;
  const cue=studyCue(old,s);if(cue==='civic-complete'){heard++;assert.equal(turnCue(old,s,out),'civic-complete');assert.equal(watchFrameCue(old,s,{...out,events:[]}),'civic-complete')}
  else if(!cue)quiet++;
 }
 assert.equal(heard,1);assert(quiet>0);assert.equal(studyCue(s,s),null);assert.equal(watchFrameCue(s,s,{}),null);
});
test('actual Watch science and civic receipts survive disabled scenes, with no replays on same state',()=>{
 let {state:s,map}=watchStart(E,824201,{scenario:{id:'random',size:'compact',pace:'marathon',victory:'sandbox',rivals:1,culture:true}}),heard=new Set;
 for(let i=0;i<40&&heard.size<2;i++){
  const old=s,frame=watchStep(E,s,map,'science');s=frame.state;
  const expected=studyCue(old,s),cue=watchFrameCue(old,s,{...frame,events:[]});if(expected&&cue===expected)heard.add(cue);
  assert.equal(watchFrameCue(s,s,{}),null);
 }
 assert.deepEqual(heard,new Set(['research','civic-complete']));
});
test('one cue for simultaneous breakthroughs and gate outcome priority',()=>{
 const a={techs:[],culture:{completed:[]},attunedGates:[]},b={...a,techs:['writing'],culture:{completed:['oral']}};
 assert.equal(studyCue(a,b),'research');assert.equal(watchFrameCue(a,b,{}),'research');
 assert.equal(watchFrameCue(a,{...b,attunedGates:[1]},{}),'gate-awaken');
 assert.equal(watchFrameCue(a,{...b,victory:'A rival claims the era'},{}),'defeat');
 assert.equal(watchFrameCue(null,b),null);assert.equal(studyCue(b,a),null);
 assert.equal(sceneCue({kind:'research-insight'}),'discovery');assert.equal(actionCue('examine'),'discovery');
});
