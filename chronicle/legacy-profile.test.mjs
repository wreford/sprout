import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as G from './game-model.js'
import {createEngine} from './engine.js'
import {advanceSaga,beginSaga,sagaProgress,restartParallelSaga,openSagaChapter} from './saga-engine.js'
import {buyMastery,masteryStatus} from './atlas-mastery.js'
import {bankUnfinished,ledgerOf,lifetimeMarks,mergeTravelProfiles} from './legacy-profile.js'
import {sagaHtml,travelHtml,restartSagaHtml} from './saga-view.js'
import {makeCampaignBackup,prepareCampaignBackup} from './campaign-backup.js'
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const landing=seed=>G.newArchive(seed,true,{id:'random',era:'foundations',rivals:3,culture:true,parallel:'continuity'});
function completedFirst(seed=771){
 let a=beginSaga(G,landing(seed),{parallel:true,duration:'micro'}).archive;
 const s=G.clone(G.current(a)),tile=G.originTile(s);s.landing=false;s.cities=[{id:990,tile,name:'A',buildings:[]},{id:991,tile:tile+1,name:'B',buildings:[]}];s.techs=G.TECHS.slice(0,12).map(x=>x.id);s.expeditions=[{world:'eloi',choice:0,artifact:'Seed',turn:9}];s.turn=20;
 a=G.commit(a,G.freeze(s),true);assert(sagaProgress(G,a).complete);return advanceSaga(G,E,a,{jump:'shelter',duration:'micro'}).archive
}
test('banked mastery survives a new campaign and grants its real effect at the first landing',()=>{
 const a=completedFirst(),b=buyMastery(a,'field-notebook');assert.equal(b.error,'');const before=JSON.stringify(b.archive),fresh=landing(772),base=G.current(fresh);
 const out=restartParallelSaga(G,b.archive,fresh,{duration:'micro'});assert.equal(out.error,'');assert.equal(G.current(out.archive).science,base.science+8);assert.equal(G.current(out.archive).sagaMasteryArrival.science,8);
 assert(masteryStatus(out.archive).mastery.unlocked.includes('field-notebook'));assert.equal(lifetimeMarks(out.archive),lifetimeMarks(b.archive));assert.equal(JSON.stringify(b.archive),before);
 const packed=prepareCampaignBackup(makeCampaignBackup(out.archive)).archive;assert.deepEqual(packed,out.archive);assert.deepEqual(ledgerOf(packed),ledgerOf(out.archive));
})
test('a final-world loss closes and banks actual achievements once, with no peril success bonus',()=>{
 let a=completedFirst(773);const s=G.clone(G.current(a));s.landing=false;s.turn=23;s.units=[];s.cities=[];s.victory='Defeat · capital captured';s.techs=[...s.techs,'engineering'];s.expeditions=[{world:'eloi',choice:0,artifact:'Seed',turn:18}];s.chronoJump={id:'peril',duration:'micro',goals:{}};s.sagaChapter='home';
 a=G.commit({...a,saga:{...a.saga,active:'home'}},G.freeze(s),true);
 const p=sagaProgress(G,a);assert.equal(p.next,null);assert(!p.atlasAlive);assert.match(sagaHtml(G,a,p),/Bank memories from the final world/);assert.match(travelHtml(G,a,p,{escape:true}),/Bank memories/);
 const done=advanceSaga(G,E,a,{evacuate:true});assert.equal(done.error,'');assert(done.archive.saga.completed.home.lost);assert(done.archive.saga.completed.home.parallelMarks.includes('world:eloi'));assert(!done.archive.saga.completed.home.parallelMarks.some(m=>m.startsWith('jump:')));
 assert.equal(advanceSaga(G,E,done.archive,{evacuate:true}).archive,done.archive);assert.equal(lifetimeMarks(done.archive),lifetimeMarks(a)+done.archive.saga.completed.home.parallelMarks.length);assert.match(sagaHtml(G,done.archive,sagaProgress(G,done.archive)),/last gate fell silent/);assert.match(restartSagaHtml(done.archive),/Download a complete backup/)
})
test('withdrawal does not award free crossings; same seed and older restore cannot multiply or erase a receipt',()=>{
 const fresh=beginSaga(G,landing(770),{parallel:true}).archive;assert.deepEqual(bankUnfinished(fresh,G.current(fresh)).receipts,{});
 const a=completedFirst(771),profile=bankUnfinished(a,G.current(a)),b=completedFirst(771);const merged=mergeTravelProfiles({...a,legacyProfile:profile},b);assert.deepEqual(merged.receipts,ledgerOf(a));
 const next=restartParallelSaga(G,a,landing(774),{duration:'micro'}).archive;const back=mergeTravelProfiles(next,fresh);assert.deepEqual(back.receipts,ledgerOf(next));
 const reopened=openSagaChapter(G,a,'stranded').archive;assert.equal(lifetimeMarks(reopened),lifetimeMarks(a));assert.equal(masteryStatus(reopened).pendingMarks,0);
})
