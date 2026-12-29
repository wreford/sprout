import test from 'node:test'
import assert from 'node:assert/strict'
import * as G from './game-model.js'
import {beginSaga,unifyRogueCampaign,sagaProgress} from './saga-engine.js'
import {sagaHtml} from './saga-view.js'
const make=()=>G.newArchive(823372,true,{id:'random',culture:true,pace:'marathon'})
test('ordinary saved campaign migrates to one roguelike without regenerating city, map, seed, unit or previous branches',()=>{
 let a=make();const initial=G.current(a),fork=G.fork(a,0,0),s=G.clone(G.current(fork));s.gold=93;s.turn=9;s.techs.push('writing');a=G.commit(fork,G.freeze(s));
 const b=unifyRogueCampaign(G,a),n=G.current(b);assert(b.saga.parallel);assert.equal(b.saga.active,'stranded');assert.equal(b.saga.duration,'marathon');assert(n.campaign.freeplay)
 assert.equal(n.gold,s.gold);assert.equal(n.turn,s.turn);assert.equal(n.seed,s.seed);assert.deepEqual(n.units,s.units);assert.deepEqual(n.techs,s.techs);assert.deepEqual(G.campaignMap(n),G.campaignMap(s))
 assert.equal(b.branches.length,a.branches.length);assert.equal(b.branches[0],a.branches[0]);assert.equal(a.branches[0].history[0],initial)
 assert.equal(unifyRogueCampaign(G,b),b)
})
test('classic saga converts in place, and a defeated old journey can bank memories without reviving Atlas',()=>{
 const classic=beginSaga(G,make()).archive,converted=unifyRogueCampaign(G,classic);assert(converted.saga.parallel);assert.equal(converted.saga.rootSeed,classic.saga.rootSeed);assert.deepEqual(G.current(converted),G.current(classic))
 const a=make(),s=G.clone(G.current(a));s.units=s.units.filter(u=>u.type!=='traveler');s.victory='Defeat · a rival captures the capital';const lost=G.commit(a,G.freeze(s)),n=unifyRogueCampaign(G,lost)
 assert(n.saga.parallel);assert.equal(G.current(n).victory,s.victory);assert(!G.current(n).units.some(u=>u.type==='traveler'))
 assert.match(sagaHtml(G,n,sagaProgress(G,n)),/Preserve memories/)
})
test('unstarted history exposes only one expedition choice, not competing modes',()=>{
 const a=make(),html=sagaHtml(G,a,sagaProgress(G,a));assert.match(html,/Begin this expedition/);assert.match(html,/parallel Earths/);assert.match(html,/carry earned mastery forward/);assert(!html.includes('Begin saga with this world'));assert(!html.includes('Begin parallel journey'))
})
