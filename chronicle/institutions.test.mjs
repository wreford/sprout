import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as G from './game-model.js'
import {createEngine} from './engine.js'
import {CIVICS,CIVIC_BY_ID,INSTITUTIONS,POLICY_BY_ID,initialCulture,civicSlots,policyUnlocked,policyChoice,policyPreview,chosenPolicies,availablePolicies,applyCivicBonuses,advanceCulture,policiesConflict} from './civics.js'
import {civicsHtml} from './civics-view.js'
import {saveText,readSave} from './world-saves.js'
const source=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(source)
const start=()=>{const landing=G.newLanding(824201,{id:'sandbox',rivals:1,pace:'marathon',culture:true}),map=G.campaignMap(landing),q=G.transition(E,landing,map,{type:'settle',unit:landing.units.find(u=>u.type==='settler').id});assert.equal(q.error,'');return {s:G.clone(q.state),map}}
const learned=['oral','commons','barter','charters','guilds','apprentices','scribes','education']
const activate=(s,completed=learned,policies=[])=>{s.culture={...initialCulture(false),completed:[...completed],policies:[...policies]};return s}
const action=(s,map,key)=>G.transition(E,G.freeze(s),map,{type:'civic-policy',key})
test('eight optional institutions combine distinct paths without bloating the civic tech tree',()=>{
 assert.equal(CIVICS.length,19);assert.equal(INSTITUTIONS.length,8)
 assert.equal(new Set(INSTITUTIONS.map(q=>q.id)).size,8)
 for(const q of INSTITUTIONS){
  assert.equal(q.requires.length,2);assert(q.requires.every(id=>CIVIC_BY_ID[id]))
  assert.notEqual(CIVIC_BY_ID[q.requires[0]].branch,CIVIC_BY_ID[q.requires[1]].branch)
  assert(q.effect.some(e=>e[2]<0)&&q.effect.some(e=>e[2]>0))
  assert.equal(POLICY_BY_ID[q.id],q)
 }
})
test('real transition rejects locked institutions then replaces both source policies atomically',()=>{
 const {s,map}=start();activate(s,['oral','commons'],['commons'])
 assert(!policyUnlocked(s,'institution-freeholds'))
 assert(action(s,map,'institution-freeholds').error)
 const a=G.clone(s);activate(a,learned,['commons','barter'])
 assert.equal(civicSlots(a),2)
 const pick=policyChoice(a,'institution-freeholds')
 assert.deepEqual(pick.replace,['commons','barter']);assert.deepEqual(pick.delta,[1,0,-2,0])
 const before=JSON.stringify(a),q=action(a,map,'institution-freeholds')
 assert.equal(q.error,'');assert.deepEqual(q.state.culture.policies,['institution-freeholds'])
 assert.equal(JSON.stringify(a),before)
 assert.equal(q.state.culture.auto,false)
 const restored=action(G.clone(q.state),map,'commons')
 assert.equal(restored.error,'');assert.deepEqual(restored.state.culture.policies,['commons'])
})
test('overlapping institutions cannot stack and unrelated policies still respect slot cap',()=>{
 const {s,map}=start();activate(s,learned,['institution-freeholds','guilds'])
 assert(policiesConflict('institution-freeholds','institution-granary'))
 const blocked=action(s,map,'oral');assert(blocked.error)
 const r=action(G.clone(s),map,'institution-granary')
 assert.equal(r.error,'');assert.deepEqual(r.state.culture.policies,['guilds','institution-granary'])
 assert(!r.state.culture.policies.includes('institution-freeholds'))
 const undo=action(G.clone(r.state),map,'institution-granary')
 assert.equal(undo.error,'');assert.deepEqual(undo.state.culture.policies,['guilds'])
})
test('institution modifiers affect actual city economy through Sprout and remain bounded',()=>{
 const {s,map}=start();activate(s)
 const before=G.economy(E,s,map,s.cities[0])
 const q=action(s,map,'institution-freeholds');assert.equal(q.error,'')
 const after=G.economy(E,q.state,map,q.state.cities[0])
 assert.equal(after.food,before.food+2);assert.equal(after.gold,before.gold-1)
 assert.equal(after.prod,before.prod);assert.equal(after.science,before.science)
 assert.deepEqual(policyPreview(q.state,'institution-freeholds'),[2,0,-1,0])
 assert.deepEqual(applyCivicBonuses(E,q.state,q.state.cities[0],[0,0,0,0]),[2,0,0,0])
 const turn=G.transition(E,q.state,map,{type:'turn'});assert.equal(turn.error,'')
 assert(turn.state.culture.policies.includes('institution-freeholds'))
})
test('chartered workshops and scholarly estates specialize different actual cities',()=>{
 const {s,map}=start();activate(s)
 s.cities[0].pop=4;s.cities[0].buildings=['workshop','library','academy','market','monument']
 const base=G.economy(E,s,map,s.cities[0])
 const craft=action(s,map,'institution-craft');assert.equal(craft.error,'')
 const ce=G.economy(E,craft.state,map,craft.state.cities[0])
 assert.deepEqual([ce.food-base.food,ce.prod-base.prod,ce.gold-base.gold,ce.science-base.science],[0,4,-1,0])
 const schol=action(G.clone(s),map,'institution-scholarship');assert.equal(schol.error,'')
 const se=G.economy(E,schol.state,map,schol.state.cities[0])
 assert.deepEqual([se.food-base.food,se.prod-base.prod,se.gold-base.gold,se.science-base.science],[0,-1,-1,6])
})
test('auto civil government chooses specialization deterministically without conflicting policies',()=>{
 const {s}=start();activate(s,learned,[])
 s.cities[0].pop=4;s.cities[0].buildings=['workshop','library','academy'];s.culture.auto=true;s.culture.focus='science'
 const a=G.clone(s),b=G.clone(s)
 advanceCulture(E,a);advanceCulture(E,b)
 assert.deepEqual(a.culture,b.culture)
 assert(a.culture.policies.includes('institution-scholarship'))
 assert(a.culture.policies.length<=civicSlots(a))
 for(const id of a.culture.policies){assert(policyUnlocked(a,id));assert(!a.culture.policies.some(k=>policiesConflict(k,id)))}
 const archive={version:1,active:0,branches:[{history:[a]}]}
 assert.deepEqual(readSave(saveText(archive)).branches[0].history[0].culture,a.culture)
})
test('legacy rule sources use exact signed policy modifiers, no migration or new state field',async()=>{
 const legacy=source.split('-- A separate culture economy')[0],F=await createEngine(legacy)
 const {s}=start();activate(s,learned,['institution-freeholds','institution-craft'])
 assert.deepEqual(applyCivicBonuses(F,s,s.cities[0],[4,5,6,7]),applyCivicBonuses(E,s,s.cities[0],[4,5,6,7]))
 assert.equal(s.culture.completed.length,learned.length)
})
test('policy screen exposes actual modifiers, future requirements and honest replacement preview',()=>{
 const {s}=start();activate(s,learned,['commons','barter'])
 const html=civicsHtml(E,s,'policies')
 assert.match(html,/Institutions/)
 assert.match(html,/Freehold councils/)
 assert.match(html,/−1 gold/)
 assert.match(html,/Replaces Shared commons \+ Market day · Net \+1 food · −2 gold/)
 assert.match(html,/Future institutions/)
 assert.match(html,/Requires Public law \+ Trading leagues/)
 assert.match(html,/data-key="institution-freeholds" >Replace/)
 assert.match(html,/no city yield can fall below zero/)
})

test('auto portfolio is globally best against exhaustive legal combinations',()=>{
 const {s}=start();activate(s,CIVICS.map(q=>q.id),[])
 s.cities[0].pop=7;s.cities[0].buildings=['workshop','library','academy','market','harbor','foundry','monument']
 s.rivals[0].treaty=true;s.rivals[0].war=false
 const candidates=availablePolicies(s),weights={growth:[5,2,1,1],industry:[1,5,1,2],science:[1,1,1,5],balanced:[2,2,2,2]}
 for(const [focus,w] of Object.entries(weights)){
  const score=ids=>ids.reduce((total,id)=>total+policyPreview(s,id).reduce((n,v,i)=>n+v*w[i],0),0)
  let best=0
  function brute(ids,start){
   best=Math.max(score(ids),best);if(ids.length>=civicSlots(s))return
   for(let i=start;i<candidates.length;i++)if(ids.every(q=>!policiesConflict(q,candidates[i])))brute([...ids,candidates[i]],i+1)
  }
  brute([],0)
  assert.equal(score(chosenPolicies(s,focus)),best,focus)
 }
})
