import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as G from './game-model.js'
import {createEngine} from './engine.js'
import {initialCulture,culturePerTurn} from './civics.js'
import {cohesionSummary,throneCohesionPreview,unityText} from './cohesion-view.js'
import {watchStart} from './watch-model.js'
import {beginSaga,advanceSaga,openSagaChapter} from './saga-engine.js'
const source=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(source)
const cfg={id:'sandbox',region:'nile',size:'compact',pace:'marathon',rivals:2,culture:true}
const go=(s,map,action,e=E)=>{const r=G.transition(e,s,map,action);assert.equal(r.error,'');return r.state}
function fixture(value=85){
 const l=G.newLanding(824201,cfg),map=G.campaignMap(l),s=G.clone(go(l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id}))
 s.society={...G.society(s),cohesion:value};s.culture=initialCulture(false);s.cities[0].project=null;s.cities[0].production=0;s.cities[0].food=0
 return {s:G.freeze(s),map}
}
const rates=(s,map)=>{const y=G.economy(E,s,map,s.cities[0]);return [y.food,y.prod,y.gold,y.science,culturePerTurn(E,s)]}
test('versioned Unity uses real Sprout benefits at 85, legacy remains exact and lower/middle unchanged',()=>{
 for(const level of [0,35,36,60,84,85,86,100]){
  const {s,map}=fixture(level),marked=G.freeze({...s,unityRules:1}),legacy=rates(s,map),newer=rates(marked,map)
  assert.deepEqual(newer.map((v,i)=>v-legacy[i]),level>=85?[1,0,0,0,1]:[0,0,0,0,0])
  const neutral={...marked,society:{...marked.society,cohesion:60}},neutralRates=rates(neutral,map)
  assert.deepEqual(newer.map((v,i)=>v-neutralRates[i]),level>=85?[1,1,0,0,1]:level<=35?[-1,0,0,0,0]:[0,0,0,0,0])
  assert.equal(culturePerTurn(E,marked),culturePerTurn(null,marked))
  const summary=cohesionSummary(level,true,true)
  if(level>=85)assert.match(summary.effect,/\+1 food, \+1 production, \+1 culture per city/)
  if(level>=85)assert.match(cohesionSummary(level).effect,/^United · \+1 production per city$/)
 }
 assert.match(throneCohesionPreview(82,true,true),/\+1 food, \+1 production, \+1 culture per city/)
 assert(!throneCohesionPreview(82,true,false).includes('culture'))
 assert.equal(unityText('2 cohesion · +1 Cohesion'),'2 Unity · +1 Unity')
})
test('real turn and forecast share Unity growth, production and culture, including a new 85 threshold',()=>{
 const {s,map}=fixture(83),draft=G.clone(s);draft.society.values=['solidarity'];for(const r of draft.rivals){r.defeated=true;r.cities=[];r.units=[]}
 draft.cities[0].food=0;draft.cities[0].population=1;draft.campaign={version:2,freeplay:true};const old=G.freeze(draft),marked=G.freeze({...old,unityRules:1}),cache=new Map()
 for(const v of [old,marked])assert.deepEqual(G.forecastEconomies(E,v,map,cache),G.forecastEconomies(E,v,map,new Map()))
 const prior=go(old,map,{type:'turn'}),actual=go(marked,map,{type:'turn'}),forecast=G.forecastDevelopment(E,marked,map,[],1).state
 assert.equal(actual.society.cohesion,85)
 assert.equal(actual.cities[0].food,prior.cities[0].food+1)
 assert.equal(actual.cities[0].production,prior.cities[0].production)
 assert.equal(actual.culture.points,prior.culture.points+1)
 for(const key of ['food','production','pop'])assert.equal(actual.cities[0][key],forecast.cities[0][key])
 assert.equal(actual.culture.points,forecast.culture.points)
 const cached=G.forecastEconomies(E,actual,map,cache);assert.deepEqual(cached,G.forecastEconomies(E,actual,map,new Map()))
 assert.equal(cached[0].food,G.forecastEconomies(E,{...actual,unityRules:undefined},map,cache)[0].food+1)
})
test('CPU actually earns the marked culture bonus and uses same city-yield policy',()=>{
 const {s,map}=fixture(60),d=G.clone(s),r=d.rivals[0];r.society={...G.society(r),cohesion:85,worldview:'plural',values:[]};r.culture=initialCulture(false);r.war=false;r.treaty=false;r.cities[0].pop=1;r.cities[0].food=0;r.cities[0].project=null;r.cities[0].production=0;r.explored=[r.cities[0].tile];const plain=G.freeze(d),marked=G.freeze({...plain,unityRules:1}),p=G.rivalPerspective(marked,0),q=G.rivalPerspective(plain,0)
 assert.equal(p.unityRules,1);assert.equal(q.unityRules,undefined);assert.equal(G.economy(E,p,map,p.cities[0]).food,G.economy(E,q,map,q.cities[0]).food+1);assert.equal(culturePerTurn(E,p),culturePerTurn(E,q)+1)
 const a=go(plain,map,{type:'turn'}),b=go(marked,map,{type:'turn'});assert.equal(b.rivals[0].culture.points,a.rivals[0].culture.points+1);assert.equal(b.rivals[0].cities[0].food,a.rivals[0].cities[0].food+1)
})
test('Watch and explicit next chapter marker, old timeline unchanged',()=>{
 const a=watchStart(E,824201,{scenario:{...cfg,unityRules:1}});assert.equal(a.state.unityRules,1)
 const archive=beginSaga(G,G.newArchive(824201,true,cfg),{parallel:true,duration:'micro',profile:4}).archive,q=G.clone(G.current(archive));q.units=q.units.filter(u=>u.type!=='traveler');q.victory='Defeat · lost'
 const next=advanceSaga(G,E,G.commit(archive,G.freeze(q)),{evacuate:true,unityRules:1});assert.equal(next.error,'');assert.equal(G.current(next.archive).unityRules,1)
 assert.equal(G.current(openSagaChapter(G,next.archive,'stranded').archive).unityRules,undefined)
})
