import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {watchStart,collectWatchEvents} from './watch-model.js';
import {knownReachable} from './automation.js';
import {catalogEntries} from './unit-browser.js';
import {journeyMemories} from './atlas-saga.js';
import {beginSaga,advanceSaga,openSagaChapter} from './saga-engine.js';
import {saveText,readSave} from './world-saves.js';
const src=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(src);
const go=(s,map,action,e=E)=>{const r=G.transition(e,s,map,action);assert.equal(r.error,'');return r.state};
const find=s=>s.units.find(u=>u.companion==='plateau'),cfg={id:'gateway',size:'compact',region:'aegean',victory:'sandbox',rivals:2,pace:'marathon'};
function fixture(modern=true){const a=G.newArchive(824201,true,{...cfg,...(modern?{companionTravel:1}:{})}),s=G.current(a),map=G.campaignMap(s),settled=G.clone(go(s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id})),hero=settled.units.find(u=>u.type==='traveler'),site=settled.gateSites[0];hero.tile=site;hero.hp=100;hero.mp=3;settled.traveler.charge=4;settled.attunedGates=[site];settled.gatewayLinks={[site]:'plateau'};settled.explored=G.around(site,3);settled.arrivalQuestRewarded=true;return {a,s:settled,map,site}}
function recruited(modern=true){const f=fixture(modern),s=G.clone(go(f.s,f.map,{type:'expedition',tile:f.site,choice:2}));return {...f,s}}
function prepared(modern=true){const f=recruited(modern),u=find(f.s);u.mp=3;u.journeyProgress=29;const to=G.adjacent(u.tile).find(k=>!['water','mountain'].includes(f.map[k].terrain));f.s.explored=[u.tile,to];return {...f,id:u.id,to}}
test('only fresh Lost World recruitment opts into new travel mastery, no benefit before actual mastery',()=>{
 const n=recruited(),old=recruited(false),u=find(n.s),v=find(old.s);assert.equal(u.trailblazer,1);assert.equal(v.trailblazer,undefined);assert.equal(G.movement(u),3);assert.equal(G.movement(v),3);assert(!G.trailblazer(u));assert.match(G.companionJourneyText(u,E),/Trailblazer/);assert.doesNotMatch(G.companionJourneyText(v,E),/Trailblazer/);
 assert.equal(watchStart(E,824201,{scenario:{...cfg,companionTravel:1}}).state.companionTravel,1);
 assert.equal(watchStart(E,824201,{scenario:cfg}).state.companionTravel,undefined);
 assert(!G.trailblazer({type:'scout',companion:'lucian',mastered:true,trailblazer:1}));assert(!G.trailblazer({type:'warrior',companion:'plateau',mastered:true,trailblazer:1}));
});
test('real new charting earns Trailblazer precisely once; current movement spent remains spent; next turn has four actual moves',()=>{
 const f=prepared(),same=G.clone(f.s);same.explored=G.around(f.to,3);const vacant=go(same,f.map,{type:'move',unit:f.id,tile:f.to});assert.equal(find(vacant).journeyProgress,29);assert(!find(vacant).mastered);
 const actual=go(f.s,f.map,{type:'move',unit:f.id,tile:f.to}),u=find(actual),old=prepared(false),prior=go(old.s,old.map,{type:'move',unit:old.id,tile:old.to});assert(u.mastered);assert(G.trailblazer(u));assert.equal(G.movement(u),4);assert.equal(G.movement(find(prior)),3);assert.equal(u.mp,find(prior).mp);assert.equal(G.sightRadius(u,E),4);assert.equal(actual.companionMoments.length,1);assert.match(actual.companionMoments[0].detail,/Trailblazer.*from next turn/);assert.match(G.companionJourneyText(u,E),/Trailblazer \+1 move/);
 const events=collectWatchEvents(f.s,actual,f.map).filter(e=>e.kind==='companion-mastery');assert.equal(events.length,1);assert.match(events[0].detail,/Trailblazer/);
 const next=go(actual,f.map,{type:'turn'}),guide=find(next);assert.equal(guide.mp,4);
 const wide=G.clone(next);wide.explored=f.map.map(t=>t.i);const m=find(wide),reachable=knownReachable(E,wide,f.map,m),target=[...reachable].find(([,cost])=>cost===4);assert(target);const dest=target[0],oldWide={...wide,units:wide.units.map(q=>q.id===m.id?{...q,trailblazer:undefined,mp:3}:q)};assert(!knownReachable(E,oldWide,f.map,find(oldWide)).has(dest));const moved=go(wide,f.map,{type:'move',unit:m.id,tile:dest});assert.equal(find(moved).tile,dest);assert.equal(find(moved).mp,0);assert.equal(moved.companionMoments.length,1);
 const row=catalogEntries(G,E,next).find(x=>x.companion==='plateau');assert.equal(row.movement,4);assert.match(row.description,/Trailblazer/);
});
test('selected mastered Mara carries real four moves into a new Earth; legacy guide never retrofits and archive still retains old state',()=>{
 for(const modern of [true,false]){const f=prepared(modern),earned=go(f.s,f.map,{type:'move',unit:f.id,tile:f.to}),book=G.commit(f.a,earned),started=beginSaga(G,book,{parallel:true,duration:'micro',profile:4}).archive,q=G.clone(G.current(started)),guide=find(q);q.turn=6;
 const before=G.commit(started,G.freeze(q)),mem=journeyMemories(q).companions.find(c=>c.id==='plateau');assert.equal(mem.trailblazer,modern?1:undefined);
 const result=advanceSaga(G,E,before,{evacuate:true,companions:['plateau'],companionTravel:1});assert.equal(result.error,'');const s=G.current(result.archive),v=find(s);assert(v?.mastered);assert.equal(v.trailblazer,modern?1:undefined);assert.equal(v.mp,modern?4:3);assert.equal(s.companionTravel,1);
 const returned=openSagaChapter(G,result.archive,'stranded');assert.equal(returned.error,'');assert.equal(find(G.current(returned.archive)).trailblazer,guide.trailblazer);
 const saved=readSave(saveText(result.archive));assert.equal(find(G.current(saved)).mp,modern?4:3);
 }
});
test('unmastered marked carry preserves earned progress but no early extra movement',()=>{
 const f=recruited(),u=find(f.s);u.journeyProgress=17;const a=beginSaga(G,G.commit(f.a,f.s),{parallel:true,duration:'micro',profile:4}).archive,q=G.clone(G.current(a));q.turn=6;const result=advanceSaga(G,E,G.commit(a,G.freeze(q)),{evacuate:true,companions:['plateau'],companionTravel:1});assert.equal(result.error,'');const v=find(G.current(result.archive));assert.equal(v.journeyProgress,17);assert.equal(v.trailblazer,1);assert(!v.mastered);assert.equal(v.mp,3);
});

test('duplicate carried guides deterministically favor versioned mastery without a nontransitive mixed-companion ordering',()=>{
 const units=[{id:11,type:'scout',companion:'plateau',mastered:true,xp:12},{id:12,type:'warrior',companion:'roc',mastered:true,xp:8},{id:13,type:'scout',companion:'plateau',mastered:true,xp:1,trailblazer:1}];
 const chosen=journeyMemories({units}).companions;assert.equal(chosen.find(c=>c.id==='plateau').trailblazer,1);assert.deepEqual(journeyMemories({units:[...units].reverse()}).companions,chosen);assert.deepEqual(journeyMemories({units:[units[1],units[2],units[0]]}).companions,chosen)
});
