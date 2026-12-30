import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createEngine} from './engine.js'
import * as G from './game-model.js'
import {DEFAULT_AUTO,planAutomation} from './automation.js'
import {spendingLedger} from './automation-budget.js'
import {watchStart} from './watch-model.js'
import {advanceSaga,beginSaga,openSagaChapter} from './saga-engine.js'
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'))
const settings={...DEFAULT_AUTO,scouts:false,builders:false,settlers:false,research:false,production:false,military:true,trainMilitary:true,attack:false,heal:false,patrol:false,treasuryReserve:20}
function fixture(){
 const l=G.newLanding(824201,{id:'sandbox',region:'aegean',rivals:1,peacefulRefit:1}),map=G.campaignMap(l),settled=G.transition(E,l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id});
 assert.equal(settled.error,'');const s=G.clone(settled.state),c=s.cities[0],geo=G.geometryOf(s),own=G.owners(s)
 // Real mapped route to the city; no special movement or upgrade reducer.
 const homeTile=geo.adjacent(c.tile).find(k=>own[k]===0&&map[k].terrain==='grass')
 assert.notEqual(homeTile,undefined)
 s.gold=300;s.techs=['masonry','bronze','iron'];s.rivals.forEach(r=>{r.war=false})
 const u={id:900,type:'warrior',tile:homeTile,mp:2,hp:100,xp:3,home:c.id}
 s.units=[u]
 const cost=G.upgradeOffer(E,s,u).cost
 return {s,map,c,u,cost}
}
const plan=(s,map,opts=settings,waiting=new Set(),overrides={})=>planAutomation(E,G.freeze(G.clone(s)),map,opts,waiting,overrides)
const noRefit=p=>assert(!p.steps.some(a=>a.type==='move'||a.type==='upgrade-unit'))
test('a marked nearby delegated patrol returns then uses the same quoted city upgrade; no changed old snapshot',()=>{
 const {s,map,c,u,cost}=fixture(),before=JSON.stringify(s)
 const opts={...settings,cityGovernors:{[c.id]:{mode:'inherit',spendCap:cost}}}
 const p=plan(s,map,opts)
 assert.deepEqual(p.steps.map(a=>a.type),['move','upgrade-unit'])
 assert.deepEqual(p.steps[0],{type:'move',unit:u.id,tile:c.tile,knownOnly:true})
 assert.equal(p.steps[1].autoBudget.cost,cost)
 const after=p.state.units.find(v=>v.id===u.id)
 assert.deepEqual([after.type,after.id,after.hp,after.xp,after.home],['spearman',u.id,u.hp,u.xp,u.home])
 assert.equal(p.state.gold,s.gold-cost);assert.equal(spendingLedger(p.state).byCity[c.id],cost);assert.equal(JSON.stringify(s),before)
 let replay=G.freeze(G.clone(s))
 for(const a of p.steps){const out=G.transition(E,replay,map,a);assert.equal(out.error,'');replay=out.state}
 assert.deepEqual(replay,p.state)
})
test('unmarked replays, non-delegated troops, companions, signatures, injured units and active war never newly recall a patrol',()=>{
 const {s,map,u,cost}=fixture()
 for(const change of [
  q=>delete q.peacefulRefit,
  q=>q.units[0].variant='qin',
  q=>q.units[0].companion='roc',
  q=>q.units[0].hp=99,
  q=>q.rivals[0].war=true,
  q=>q.units[0].held=true,
  q=>Object.assign(q.units[0],{fortified:true,standingFortify:true}),
  q=>q.units[0].mp=0,
  q=>q.units[0].autoOrder=false,
  q=>q.units[0].home=-1,
  q=>q.gold=cost+19,
  q=>q.explored=q.explored.filter(k=>k!==q.cities[0].tile)
 ]){
  const q=G.clone(s);change(q);noRefit(plan(q,map))
 }
 noRefit(plan(s,map,{...settings,military:false}))
 noRefit(plan(s,map,{...settings,trainMilitary:false}))
 noRefit(plan(s,map,settings,new Set([u.id])))
 noRefit(plan(s,map,settings,new Set(),{[u.id]:false}))
 noRefit(plan(s,map,{...settings,cityGovernors:{[s.cities[0].id]:{mode:'manual'}}}))
})
test('insufficient city allowance or reserve cancels even the free recall movement; explicit purchases stay unchanged',()=>{
 const {s,map,c,cost}=fixture()
 for(const opts of [
  {...settings,treasuryReserve:s.gold-cost+1},
  {...settings,cityGovernors:{[c.id]:{mode:'inherit',spendCap:0}}},
  {...settings,cityGovernors:{[c.id]:{mode:'inherit',spendCap:cost-1}}},
 ]){const p=plan(s,map,opts);noRefit(p);assert.equal(p.state.gold,s.gold)}
 const q=G.clone(s);q.units[0].tile=c.tile;
 const manual=G.transition(E,q,map,{type:'upgrade-unit',unit:q.units[0].id})
 assert.equal(manual.error,'');assert.equal(manual.state.gold,q.gold-cost)
})
test('named units at their city retain their equipment under marked automation; existing manual and legacy paths still work',()=>{
 const {s,map,c}=fixture();s.units[0].tile=c.tile
 s.units[0].companion='roc';noRefit(plan(s,map))
 const manual=G.transition(E,G.freeze(G.clone(s)),map,{type:'upgrade-unit',unit:s.units[0].id})
 assert.equal(manual.error,'');assert.equal(manual.state.units[0].type,'spearman')
 const old=G.clone(s);delete old.peacefulRefit
 assert.equal(plan(old,map).steps[0]?.type,'upgrade-unit')
})
test('one return per home in a plan; awaiting upgrade column blocks a second return; standing garrison does not',()=>{
 const {s,map,c,u}=fixture()
 s.units.push({...u,id:u.id+1})
 let p=plan(s,map)
 assert.equal(p.steps.filter(a=>a.type==='move').length,1)
 assert.equal(p.steps.filter(a=>a.type==='upgrade-unit').length,1)
 assert.equal(p.state.units.find(v=>v.id===u.id+1).tile,u.tile)
 noRefit(plan(p.state,map))
 // Already waiting for a paid or newly completed refit at the city.
 const q=G.clone(s);q.units[1].tile=c.tile;q.units[1].mp=0;noRefit(plan(q,map))
 q.units[1].held=true;
 p=plan(q,map);assert.equal(p.steps.filter(a=>a.type==='move').length,1)
 assert.equal(p.state.units.find(v=>v.id===u.id+1).type,'warrior')
})
test('explicit fresh normal, Watch and future saga worlds opt in; old landings and archived chapters remain unchanged',()=>{
 const cfg={id:'gateway',size:'compact',rivals:2,culture:true,pace:'marathon'}
 const a=G.newArchive(824201,true,cfg),b=G.newArchive(824201,true,{...cfg,peacefulRefit:1});
 assert.equal(G.current(a).peacefulRefit,undefined);assert.equal(G.current(b).peacefulRefit,1)
 assert.equal(G.rivalPerspective(G.current(a),0).peacefulRefit,undefined);assert.equal(G.rivalPerspective(G.current(b),0).peacefulRefit,1)
 assert.equal(watchStart(E,824201,{scenario:{...cfg,peacefulRefit:1}}).state.peacefulRefit,1)
 assert.equal(watchStart(E,824201,{scenario:cfg}).state.peacefulRefit,undefined)
 const saga=beginSaga(G,a,{parallel:true,duration:'micro',profile:4}).archive,q=G.clone(G.current(saga));q.units=q.units.filter(u=>u.type!=='traveler');q.victory='Defeat · lost';
 const original=G.commit(saga,G.freeze(q)),cross=advanceSaga(G,E,original,{evacuate:true,peacefulRefit:1});
 assert.equal(cross.error,'');assert.equal(G.current(cross.archive).peacefulRefit,1);assert.equal(G.current(openSagaChapter(G,cross.archive,'stranded').archive).peacefulRefit,undefined)
})
