import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import * as G from './game-model.js'
import {createEngine} from './engine.js'
import {watchStart} from './watch-model.js'
import {beginSaga,advanceSaga,openSagaChapter} from './saga-engine.js'
import {saveText,readSave} from './world-saves.js'
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'))
const cfg={id:'random',region:'nile',size:'compact',pace:'marathon',rivals:2,victory:'sandbox',openingPace:1,openingAdventure:1,openingArtisans:2,regionalNames:1}
const hash=s=>createHash('sha256').update(JSON.stringify(s)).digest('hex')
const go=(s,map,a)=>{const r=G.transition(E,s,map,a);assert.equal(r.error,'');return r.state}
const receipt=s=>G.allFinds(s).find(q=>q.key==='council')
const settle=(s,map,extra={})=>go(s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id,...extra})
test('old seeded settle and every historic manual council receipt reproduce exact pre-change state hashes',()=>{
 const oldHashes=[
 ['eec3f38f4af6e082afc917c256fe4c80b2fa10d5e08196ca1c7c6836a7ac05d9','0c381a7e2460f45d0c14954bd09f9f8dd5ebb7500a89ebb4bbc44c6c05613e87','ce149809bf813563e04bcb3b7fb4386a97bf6bd029f77d95b3d1b435aaac13c7','a37c5906ab5decb26185ce6d7514603e1f98959c1c337cca4e38f73e19a57b2b'],
 ['190579c7c2149b0cecae8b1f62b3b4bf0e5c2877de955167fd2a83de0591de3e','de497731074e354775cc93d7644d3e4c64eb09f278b265acab6206db2545935f','a3bdb9ee5a31772cfe52c12521b84c0d1e0cea53d0f7bd628ae699e3f6347a19','30dbb0d110d1b1098e83b4573c26f22d55fcb780b18a4666a2b78d3c9a15a418']]
 for(const [i,seed] of [824201,824199].entries()){
  const s=G.newLanding(seed,cfg),map=G.campaignMap(s),founded=settle(s,map)
  assert.deepEqual([hash(founded),...[0,1,2].map(choice=>hash(go(founded,map,{type:'opening-find',key:'council',choice})))],oldHashes[i])
 }
})
test('marked founding automatically receives artisans, queues Granary, no cost or repeat; historic patron remains free',()=>{
 const s=G.newLanding(824201,{...cfg,foundingCouncil:1}),map=G.campaignMap(s),f=settle(s,map),q=receipt(f)
 assert.equal(f.foundingCouncil,1);assert.equal(q.choice,0);assert.equal(q.resolved,1);assert(q.automatic);assert.match(q.detail,/Builder joins · \+8 production · capital builds Granary/)
 assert.equal(f.cities[0].production,8);assert.equal(f.cities[0].project,'granary');assert.equal(f.units.filter(u=>u.type==='builder').length,1);assert(!f.leaderId);assert(!G.pendingFinds(f).some(q=>q.kind==='council'))
 assert.equal(G.transition(E,f,map,{type:'opening-find',key:'council',choice:0}).state,f)
 const old=settle(G.newLanding(s.seed,cfg),map),manual=go(old,map,{type:'opening-find',key:'council',choice:0})
 for(const key of ['units','cities','science','gold','nextId','score'])assert.deepEqual(f[key],manual[key],key)
 const changed=go(f,map,{type:'project',city:f.cities[0].id,project:'warrior'});assert.equal(changed.cities[0].project,'warrior');assert.equal(changed.cities[0].production,8)
 const archive=G.commit(G.newArchive(s.seed,true,{...cfg,foundingCouncil:1}),f,true);assert.deepEqual(readSave(saveText(archive)),archive)
})
test('explicit alternatives at founding award exactly their old entitlement and do not negate the free choice',()=>{
 const s=G.newLanding(824201,{...cfg,foundingCouncil:1}),map=G.campaignMap(s),plain=settle(G.newLanding(s.seed,cfg),map);
 for(const choice of [0,1,2]){const f=settle(s,map,{councilChoice:choice}),manual=go(plain,map,{type:'opening-find',key:'council',choice});assert.equal(receipt(f).choice,choice);assert(!receipt(f).automatic)
  for(const key of ['units','cities','science','gold','nextId','score'])assert.deepEqual(f[key],manual[key],key)
  assert(!G.pendingFinds(f).some(q=>q.kind==='council'))
 }
 assert(G.transition(E,s,map,{type:'settle',unit:s.units[0].id,councilChoice:9}).error)
 const later=G.clone(s);later.turn=70;const f=settle(G.freeze(later),map);assert.equal(receipt(f).resolved,70);assert.equal(f.cities[0].project,'granary')
})
test('Watch starts with same default; explicitly enabled next chapter preserves old archived state',()=>{
 const a=watchStart(E,824201,{scenario:{...cfg,foundingCouncil:1}});assert(receipt(a.state).automatic);assert.equal(a.state.cities[0].project,'granary')
 const archive=beginSaga(G,G.newArchive(824201,true,{...cfg,rosterVersion:5}),{parallel:true,duration:'micro',profile:4}).archive,q=G.clone(G.current(archive));q.units=q.units.filter(u=>u.type!=='traveler');q.victory='Defeat · lost'
 const next=advanceSaga(G,E,G.commit(archive,G.freeze(q)),{evacuate:true,foundingCouncil:1,openingArtisans:2});assert.equal(next.error,'');const s=G.current(next.archive);assert.equal(s.foundingCouncil,1);const f=settle(s,G.campaignMap(s));assert(receipt(f).automatic)
 const back=openSagaChapter(G,next.archive,'stranded');assert.equal(back.error,'');assert.equal(G.current(back.archive).foundingCouncil,undefined)
})
