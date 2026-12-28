import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as G from './game-model.js'
import {createEngine} from './engine.js'
import {readSave,packValue} from './world-saves.js'
const engine=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'))
function start(size='compact',pace='marathon',victory='all'){
 let state=G.newLanding(824199,{id:'random',size,region:'aegean',pace,victory})
 const map=G.campaignMap(state);state=G.transition(engine,state,map,{type:'settle',unit:state.units.find(u=>u.type==='settler').id}).state
 return {state,map}
}
test('old surviving rival result continues without changing any gameplay field, then turn and packed save survive',()=>{
 for(const size of ['compact','grand']){
  const {state,map}=start(size),old=G.clone(state);old.turn=40;old.victory='A rival claims the era';old.gold=157;old.science=56;old.rivals[0].victory=true
  const save=readSave(packValue({version:1,active:0,branches:[{history:[old]}]})),terminal=G.current(save)
  assert(G.canContinueCampaign(terminal));const next=G.transition(engine,terminal,map,{type:'continue-campaign'});assert.equal(next.error,'')
  const omit=({campaign,log,victory,...rest})=>rest
  assert.deepEqual(omit(next.state),omit(terminal));assert.equal(next.state.campaign.achieved,terminal.victory);assert.equal(next.state.campaign.resultTurn,40)
  assert.equal(next.state.victory,'');assert(next.state.campaign.freeplay)
  const turn=G.transition(engine,next.state,map,{type:'turn'});assert.equal(turn.error,'');assert.equal(turn.state.turn,41);assert.equal(turn.state.victory,'')
  const reloaded=G.current(readSave(packValue(G.commit(G.commit(save,next.state),turn.state,true))))
  assert.deepEqual(reloaded,turn.state);assert.equal(reloaded.campaign.resultTurn,40)
 }
})
test('military defeat or no city cannot resurrect; player victory still continues',()=>{
 const {state,map}=start()
 for(const s of [{...state,victory:'Defeat · Iceni captures the capital'},{...state,cities:[],victory:'A rival claims the era'}]){
  assert(!G.canContinueCampaign(s));assert(G.transition(engine,s,map,{type:'continue-campaign'}).error)
 }
 assert(G.canContinueCampaign({...state,victory:'Gateway victory'}))
})
test('full Marathon both player and rival peaceful victories respect visible turn milestone, conquest and focused standard unchanged',()=>{
 for(const size of ['compact','grand']){
  const {state,map}=start(size),s=G.clone(state);s.turn=40;s.rivals[0].victory=true
  assert.equal(G.campaignVictoryEarliest(s),120);assert.equal(G.campaignOutcome(engine,s,map),'')
  const goal=G.campaignProgress(engine,s,map).find(p=>p.name==='Heritage').goals.at(-1);assert.equal(goal.target,120);assert(!goal.done)
  // From then on a rival must have held its claim long enough, as the player must.
  s.turn=120;assert.equal(G.campaignOutcome(engine,s,map),'');s.campaign.claims={heritage:{by:1,since:90}};assert.equal(G.campaignOutcome(engine,s,map),'A rival claims the era');delete s.campaign.claims
  s.turn=40;s.rivals.forEach(r=>r.defeated=true);assert.equal(G.campaignOutcome(engine,s,map),'Conquest victory')
 }
 for(const [pace,victory] of [['standard','all'],['marathon','heritage']]){
  const {state,map}=start('compact',pace,victory),s=G.clone(state);s.turn=40;s.rivals[0].victory=true;assert.equal(G.campaignVictoryEarliest(s),0);assert.equal(G.campaignOutcome(engine,s,map),'A rival claims the era')
 }
})
