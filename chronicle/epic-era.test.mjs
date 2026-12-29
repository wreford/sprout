import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {beginSaga,advanceSaga,sagaProgress,sagaRetreatStatus,restartParallelSaga} from './saga-engine.js';
import {chapterProgress} from './atlas-saga.js';
import {chronoJumpOptions,chronoDuration} from './chrono-jumps.js';
import {restartSagaHtml,chronoRouteChoicesHtml} from './saga-view.js';
import {readSave,saveText} from './world-saves.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const seed=824201,opts={id:'random',culture:true,openingPace:1,openingAdventure:1,pace:'marathon',size:'huge',rivals:12,turnLimit:200,tacticalRules:2};
const go=(s,map,a)=>{const r=G.transition(E,s,map,a);assert.equal(r.error,'');return r.state};
const goals=p=>Object.fromEntries(p.goals.map(q=>[q.key,q]));
test('a real new Epic world starts on 6,996 hexes with 12 rivals, an 800-turn plan, and its own scaled milestones',()=>{
 const initial=G.newArchive(seed,true,opts),r=beginSaga(G,initial,{parallel:true,duration:'epic'});assert.equal(r.error,'');
 const s=G.current(r.archive),p=goals(sagaProgress(G,r.archive));assert.equal(G.geometryOf(s).n,6996);assert.equal(s.rivals.length,12);assert.equal(s.campaign.turnLimit,800);assert(s.campaign.freeplay);
 assert.equal(p.cities.target,10);assert.equal(p.worlds.target,12);assert.equal(p.discoveries.target,16);assert.equal(p.turns.target,240);assert.equal(p.turns.value,0);
 assert.equal(s.chronoJump.history,undefined,'the opening must not invent a second history');
 assert.equal(G.campaignOutcome(E,s,G.campaignMap(s)),'');
 const restored=readSave(saveText(r.archive));assert.deepEqual(restored,r.archive);assert.deepEqual(goals(sagaProgress(G,restored)),p);
 assert.match(restartSagaHtml(r.archive),/12 rivals · 240\+ turns to complete/);
});
test('the era is earned by actually completing 240 turns, not by building one city or seeing a single gate',()=>{
 const a=beginSaga(G,G.newArchive(seed,true,opts),{parallel:true,duration:'epic'}).archive,s=G.current(a),route=s.chronoJump;
 // Deliberately construct a goal-complete progress fixture to test the boundary
 // independently from a long simulation. No campaign orders are bypassed.
 const facts={...s,cities:Array.from({length:10},()=>({buildings:[]})),techs:G.TECHS.slice(0,16).map(t=>t.id),expeditions:Array.from({length:12},(_,i)=>({world:'world-'+i})),units:[{type:'traveler'}]};
 let p=chapterProgress({...facts,turn:240},'stranded',{siteCount:24,discoveryTarget:16});
 assert.equal(goals(p).turns.value,239);assert(!p.complete);assert(p.goals.filter(g=>g.key!=='turns').every(g=>g.done));
 p=chapterProgress({...facts,turn:241},'stranded',{siteCount:24,discoveryTarget:16});assert(p.complete);assert.equal(goals(p).turns.value,240);
 const old=chapterProgress({...facts,turn:40,chronoJump:{...route,goals:{cities:7,worlds:8}}},'stranded',{siteCount:24,discoveryTarget:16});
 assert(!goals(old).turns);assert(old.complete,'existing saved routes keep their original victory terms');
});
test('short and standard journeys remain short; new Epic jumps are 180, 240 or 300 turns with explicit early retreat',()=>{
 const old=beginSaga(G,G.newArchive(seed,true,{id:'random',pace:'standard'}),{parallel:true,duration:'micro'}).archive;
 assert(!goals(sagaProgress(G,old)).turns);
 const options=chronoJumpOptions(seed,'first-gate',undefined,'epic',3);
 assert.deepEqual(options.map(q=>q.goals.turns),[180,240,300]);
 assert(options.every(q=>q.settings.turnLimit===200));
 assert(chronoJumpOptions(seed,'first-gate',undefined,'marathon',3).every(q=>!q.goals.turns));
 const routeView=chronoRouteChoicesHtml(old,sagaProgress(G,old),'epic');
 for(const n of [180,240,300])assert.match(routeView,new RegExp(n+' turns to complete'));
 let s=G.current(old),map=G.campaignMap(s);s=go(s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id});
 // A compact, real preceding world can always be left after its ordinary
 // five played turns. On the far side, the newly chosen Epic terms persist.
 for(let i=0;i<5;i++)s=go(s,map,{type:'turn'});
 const played=G.commit(old,s);assert(sagaRetreatStatus(G,played).voluntary);
 const jumped=advanceSaga(G,E,played,{evacuate:true,jump:'steady',duration:'epic',openingAdventure:1});
 assert.equal(jumped.error,'');const next=G.current(jumped.archive);assert.equal(next.campaign.turnLimit,800);assert.equal(next.world.size,'huge');assert.equal(next.rivals.length,12);assert.equal(goals(sagaProgress(G,jumped.archive)).turns.target,240);assert.equal(next.openingAdventure,1);
});

import {researchScale} from './pace.js';
import {practiceInitial} from './game-storage.js';
test('all fresh duration choices use one simulation pace, never a faster tech or production slider',()=>{
 const counts=[];
 for(const id of ['micro','session','marathon','epic']){
  const d=chronoDuration(id),book=G.newArchive(seed,true,{...opts,size:d.size||'compact',rivals:d.rivals??3,pace:d.pace,turnLimit:d.turnLimit}),
  b=beginSaga(G,book,{parallel:true,duration:id}).archive,s=G.current(b),p=goals(sagaProgress(G,b));
  assert.equal(G.paceKey(s),'marathon');assert.equal(G.gamePace(s).production,3);assert.equal(G.gamePace(s).growth,3);
  for(const t of G.TECHS)assert.equal(researchScale(s,t.tier),researchScale({...s,chronoJump:undefined},t.tier));
  assert(chronoJumpOptions(seed,'first-gate',undefined,id,3).every(q=>q.settings.pace==='marathon'));
  counts.push([p.cities.target,p.discoveries.target,p.worlds.target,p.turns?.target||0]);
 }
 assert.deepEqual(counts.map(c=>c[0]),[1,2,3,10]);
 assert.deepEqual(counts.map(c=>c[1]),[2,4,6,16]);
 assert.deepEqual(counts.map(c=>c[2]),[1,2,3,12]);
 assert.deepEqual(counts.map(c=>c[3]),[0,0,0,240]);
 assert(!Object.hasOwn(practiceInitial('?practice=1&pace=standard').settings,'pace'));
});
