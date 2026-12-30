import {rulerInRoster} from './leaders.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as G from './game-model.js'
import {createEngine} from './engine.js'
import {NEW_LEADERS,LEGACY_LEADERS,leaderYields,portraitAtlas,signatureAtlas} from './leaders.js'
import {catalogEntries,unitArt} from './unit-browser.js'
import {watchStart,watchStep} from './watch-model.js'
const source=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(source)
const ids=['tokugawa','saladin','ahuizotl','eleanor']
const go=(e,s,m,a)=>{const r=G.transition(e,s,m,a);assert.equal(r.error,'',JSON.stringify(a));return r.state}
const fixture=()=>{
 const s=G.clone(G.newWorld(824199)),c=s.cities[0],hill=[...G.adjacent(c.tile)],map=G.makeMap(s.seed).map(t=>hill.includes(t.i)?{...t,terrain:'hill'}:t)
 s.techs=['irrigation','masonry','currency','writing'];c.buildings=['library','monument'];c.pop=4;
 return {s,c,map}
}
test('twenty unique peoples; the original sixteen-roster profile and deterministic current-game CPU rosters; legacy starts still map twelve old leaders',()=>{
 assert.deepEqual(NEW_LEADERS,ids);assert.equal(LEGACY_LEADERS.length,12);assert.equal(Object.keys(G.LEADERS).filter(k=>rulerInRoster(null,k)).length,20)
 assert.equal(new Set(Object.entries(G.LEADERS).filter(([k])=>rulerInRoster(null,k)).map(([,l])=>l.civilization)).size,20)
 assert.equal(new Set(Object.entries(G.LEADERS).filter(([k])=>rulerInRoster(null,k)).map(([,l])=>l.unit.name)).size,20)
 const seen=new Set()
 for(let i=1;i<=5;i++){
  const seed=824200+i,settings={id:'sandbox',size:'grand',culture:true},a=G.newLanding(seed,settings)
  assert(a.scenario.expandedRoster);assert.equal(a.rivals.length,12);assert.deepEqual(a,G.newLanding(seed,settings))
  for(const r of a.rivals){
   seen.add(r.leaderId);assert.equal(r.focus,G.LEADERS[r.leaderId].focus);assert.equal(r.name,G.LEADERS[r.leaderId].civilization)
   assert.equal(r.cities[0].name,G.LEADERS[r.leaderId].capital)
  }
  assert.equal(Object.keys(G.LEADERS).filter(k=>G.patronAvailable(a,k)).length,4)
  assert.equal(G.patronAvailable(a,a.rivals[0].leaderId),false)
  assert.deepEqual(G.campaignMap(a),G.campaignMap(JSON.parse(JSON.stringify(a))))
 }
 for(const id of ids)assert(seen.has(id),id)
 const old=G.newLanding(824201,{id:'sandbox',size:'grand'})
 assert.equal(old.scenario.expandedRoster,undefined);assert(old.rivals.every(r=>LEGACY_LEADERS.includes(r.leaderId)));assert(G.patronAvailable(old,old.rivals[0].leaderId))
})
test('all four exact Sprout bonuses depend on differing geography, buildings, peace or treaties',()=>{
 const {s,c,map}=fixture(),water=G.adjacent(c.tile).slice(0,4),wet=map.map(t=>water.includes(t.i)?{...t,terrain:'water'}:t)
 const quote=(key,state=s,town=c,world=map)=>leaderYields(E,{...state,leaderId:key},world,town,G.geometryOf(state).adjacent)
 assert.deepEqual(quote('tokugawa'),[0,2,1,0])
 const war={...s,rivals:s.rivals.map((r,i)=>({...r,war:i===0}))}
 assert.deepEqual(quote('tokugawa',war),[0,0,1,0])
 assert.deepEqual(quote('saladin'),[0,0,2,2])
 assert.deepEqual(quote('saladin',s,{...c,buildings:[]},wet),[0,0,2,0])
 assert.deepEqual(quote('ahuizotl'),[0,0,0,0])
 assert.deepEqual(quote('ahuizotl',s,c,wet),[3,1,0,0])
 const pacts={...s,rivals:s.rivals.map(r=>({...r,treaty:true}))}
 assert.deepEqual(quote('eleanor',pacts),[0,0,2,2])
 const broken={...pacts,rivals:pacts.rivals.map((r,i)=>({...r,war:i===0,defeated:i===1}))}
 assert.deepEqual(quote('eleanor',broken),[0,0,0,1])
 // An existing archived .sp module lacks the new policy. The new original
 // engine remains its base, so a new patron selected in an old timeline works.
 const original=source.slice(0,source.indexOf('-- Four more rulers'))
 const older=E.source;E.replaceSource(original)
 try{assert.deepEqual(quote('ahuizotl',s,c,wet),[3,1,0,0])}finally{E.replaceSource(older||source)}
})
test('all four patrons materially affect the same city economy and train their actual signature unit',()=>{
 for(const key of ids){
  const {s,c,map}=fixture(),wet=G.adjacent(c.tile).slice(0,2),world=map.map(t=>wet.includes(t.i)?{...t,terrain:'water'}:t)
  const chosen=go(E,s,world,{type:'choose-patron',key}),unit=G.LEADERS[key].unit,city=chosen.cities[0]
  const a=G.economy(E,{...chosen,leaderId:null},world,city),b=G.economy(E,chosen,world,city)
  assert.deepEqual(['food','prod','gold','science'].map(k=>b[k]-a[k]),leaderYields(E,chosen,world,city,G.geometryOf(chosen).adjacent))
  assert.notDeepEqual(a,b)
  const ordered=G.clone(go(E,chosen,world,{type:'project',city:city.id,project:unit.base}));ordered.cities[0].production=100
  const oldUnits=new Set(ordered.units.map(u=>u.id)),after=go(E,ordered,world,{type:'turn'}),made=after.units.find(u=>!oldUnits.has(u.id)&&u.variant===key)
  assert(made,key);assert.equal(G.unitTitle(made),unit.name);assert.equal(G.movement(made),G.movement({type:unit.base})+(unit.mp||0))
  if(unit.attack)assert.equal(G.combatStats(made,E).attack,G.MILITARY[unit.base].attack+unit.attack)
  if(unit.defense)assert.equal(G.combatStats(made,E).defense,G.MILITARY[unit.base].defense+unit.defense)
  const profile=catalogEntries(G,E,after).find(x=>x.variant===key);assert(profile?.buildable);assert.equal(profile.name,unit.name);assert.match(unitArt(profile),/signature-units-v96/)
  assert.equal(portraitAtlas(key).index,ids.indexOf(key));assert.equal(signatureAtlas(key).index,ids.indexOf(key))
 }
})
test('real CPU economy trains expanded signature units on the same rules, and replay with AOT disabled is exact',async()=>{
 const settings={id:'sandbox',size:'grand',pace:'marathon',culture:true},w=watchStart(E,824201,{scenario:settings}),s=G.clone(w.state)
 const found=s.rivals.filter(r=>ids.includes(r.leaderId));assert(found.length>=2)
 for(const r of found){
  r.techs=['irrigation','masonry','writing','currency'];r.cities[0].project=G.LEADERS[r.leaderId].unit.base;r.cities[0].production=100
 }
 const before=JSON.stringify(s),ref=await createEngine(source,{aot:false}),a=go(E,s,w.map,{type:'turn'}),b=go(ref,s,w.map,{type:'turn'})
 assert.deepEqual(a,b);assert.equal(JSON.stringify(s),before)
 for(const r of found){const v=a.rivals.find(q=>q.leaderId===r.leaderId),old=new Set(r.units.map(u=>u.id));assert(v.units.some(u=>!old.has(u.id)&&u.variant===r.leaderId),r.leaderId);assert(v.lastDecision)}
 for(const key of ids){const p=G.clone(s),r=p.rivals[0];r.leaderId=key
  const perspective=G.rivalPerspective(p,0),c=perspective.cities[0],a=G.economy(E,perspective,w.map,c),b=G.economy(E,{...perspective,leaderId:null},w.map,c),delta=leaderYields(E,perspective,w.map,c,G.geometryOf(perspective).adjacent)
  assert.deepEqual(['food','prod','gold','science'].map(k=>a[k]-b[k]),delta)
 }
})
