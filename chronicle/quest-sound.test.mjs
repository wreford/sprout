import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {actionCue,questCue,turnCue,watchFrameCue} from './sound-policy.js';
import {saveText,readSave} from './world-saves.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const go=(s,map,a)=>{const out=G.transition(E,s,map,a);assert.equal(out.error,'');return out.state};
const edit=(s,fn)=>{const d=G.clone(s);fn(d);return G.freeze(d)};
test('a real Vineta crossing offers a quest, and only its actual paid treaty completes it',()=>{
 const l=G.newLanding(824201,{id:'gateway',region:'aegean',pace:'standard',victory:'sandbox',classicErrands:1}),map=G.campaignMap(l),tile=l.gateSites[0];
 const founded=go(l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id});
 const approach=edit(founded,s=>{const h=s.units.find(u=>u.type==='traveler');h.tile=tile;h.hp=80;h.mp=3;s.gold=60;s.traveler.charge=4;s.attunedGates=[tile];s.gatewayLinks={[tile]:'vineta'};s.explored=G.geometryOf(s).around(tile,3).slice();s.arrivalQuestRewarded=true});
 const crossed=go(approach,map,{type:'expedition',tile,choice:0});
 const receipt=s=>s.expeditions[0].boon.errand;
 assert.equal(receipt(crossed).done,0);assert.equal(questCue(approach,crossed),null);assert.equal(actionCue('expedition','grass',false,approach,crossed),'return');
 const rival=crossed.rivals.findIndex(r=>!r.treaty&&!r.defeated);
 const before=edit(crossed,s=>{s.gold+=20;s.techs=[...new Set([...s.techs,'currency'])];s.rivals[rival].war=false;s.explored=[...new Set([...s.explored,s.rivals[rival].cities[0].tile])].sort((a,b)=>a-b)});
 const a={type:'trade',rival},out=G.transition(E,before,map,a);assert.equal(out.error,'');const after=out.state;
 assert.equal(receipt(after).done,receipt(after).need);assert.equal(receipt(after).turn,after.turn);assert(after.log.some(l=>l.text.startsWith('Errand done')));
 assert.equal(questCue(before,after),'quest-complete');
 assert.equal(actionCue(a.type,'grass',false,before,after,out),'quest-complete');
 assert.equal(actionCue(a.type,'grass',true,before,after,out),'quest-complete');
 assert.equal(turnCue(before,after,out),'quest-complete');
 assert.equal(watchFrameCue(before,after,{...out,events:[]}),'quest-complete');
 const saved=G.current(readSave(saveText({version:1,active:0,branches:[{name:'Origin',history:[after]}]})));
 assert.equal(questCue(saved,saved),null);assert.equal(watchFrameCue(saved,saved,{}),null);
 const next=go(after,map,{type:'turn'});assert.equal(questCue(after,next),null);
 const failed=G.transition(E,after,map,a);assert(failed.error);assert.equal(questCue(after,failed.state),null);
});
test('coalesce simultaneous receipts, reject mere progress/stale receipts and preserve higher cues',()=>{
 const e={world:'vineta',turn:4,boon:{errand:{need:1,done:0}}},a={turn:5,cities:[],units:[],techs:[],expeditions:[e]},paid={...e,boon:{errand:{need:1,done:1,turn:6}}},b={...a,turn:6,expeditions:[paid,{...paid,world:'another',turn:5}]};
 assert.equal(questCue(a,b),'quest-complete');
 assert.equal(questCue(a,{...b,expeditions:[{...paid,boon:{errand:{need:1,done:1}}}]}),null);
 assert.equal(questCue(a,{...b,expeditions:[{...paid,boon:{errand:{need:1,done:1,turn:4}}}]}),null);
 assert.equal(questCue(null,b),null);
 for(const fn of [turnCue,watchFrameCue]){
  assert.equal(fn(a,b,{battles:[{}]}),'attack');
  assert.equal(fn(a,{...b,victory:'A rival claims the era'},{}),'defeat');
  assert.equal(fn(a,{...b,techs:['writing']},{}),'research');
  assert.equal(fn(a,{...b,attunedGates:[3]},{}),'gate-awaken');
  assert.equal(fn(a,b,{}),'quest-complete');
 }
 assert.equal(watchFrameCue(a,b,{events:[{kind:'capture'}]}),'danger');
 assert.equal(actionCue('war','grass',false,a,b),'danger');
 assert.equal(actionCue('attack','grass',false,a,b),'attack');
 assert.equal(actionCue('trade','grass',false,a,{...b,techs:['writing']}),'research');
});
