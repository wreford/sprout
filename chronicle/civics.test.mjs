import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import * as G from './game-model.js'
import {createEngine} from './engine.js'
import {CIVICS,CIVIC_BY_ID,initialCulture,civicSlots,culturePerTurn,civicQuote,civicAvailable,advanceCulture,civicAction,applyCivicBonuses,policyPreview} from './civics.js'
import {civicsHtml} from './civics-view.js'
import {collectWatchEvents,sceneRecipe} from './watch-model.js'
import {saveText,readSave} from './world-saves.js'
const source=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(source)
const start=(culture=false)=>{const landing=G.newLanding(824201,{id:'sandbox',rivals:1,pace:'marathon',culture}),map=G.campaignMap(landing),q=G.transition(E,landing,map,{type:'settle',unit:landing.units.find(u=>u.type==='settler').id});assert.equal(q.error,'');return {s:q.state,map}}
test('19 distinct civics form a reachable acyclic tree and every branch can be completed',()=>{
 assert.equal(CIVICS.length,19);assert.equal(new Set(CIVICS.map(q=>q.id)).size,19)
 let {s}=start(true);s=G.clone(s);s.culture={...s.culture,auto:true,points:100000}
 for(let i=0;i<19;i++){const old=s.culture.completed.length;advanceCulture(E,s);assert.equal(s.culture.completed.length,old+1)}
 assert.equal(new Set(s.culture.completed).size,19);assert.equal(civicSlots(s),3);assert.equal(s.culture.policies.length,3);assert.equal(s.culture.study,null)
})
test('real culture rate and civics price match Sprout including historical inspiration',()=>{
 let {s}=start(true);s=G.clone(s);s.cities[0].pop=6;s.cities[0].buildings=['monument','library','academy']
 assert.equal(culturePerTurn(E,s),7)
 s.culture.completed=['oral','commons'];const q=CIVIC_BY_ID.charters
 assert(civicAvailable(s,q));assert.deepEqual(civicQuote(E,s,q),{base:36,cost:27,inspired:true,remaining:27})
 assert.equal(civicQuote(E,s,q).cost,civicQuote(null,s,q).cost)
 assert.equal(culturePerTurn(E,s),culturePerTurn(null,s))
})
test('manual policies are bounded, prerequisites enforced and old saves can opt in',()=>{
 let {s,map}=start();assert.equal(s.culture,undefined)
 let q=G.transition(E,s,map,{type:'culture-start'});assert.equal(q.error,'');s=q.state
 assert.equal(s.culture.points,0);assert.equal(civicSlots(s),1)
 assert(G.transition(E,s,map,{type:'civic-study',key:'constitution'}).error)
 q=G.transition(E,s,map,{type:'civic-study',key:'oral'});assert.equal(q.error,'');assert.equal(q.state.culture.auto,false)
 let later=G.freeze({...q.state,culture:{...q.state.culture,completed:['oral','commons'],policies:['oral'],points:100,study:'commons'}})
 assert(G.transition(E,later,map,{type:'civic-policy',key:'commons'}).error)
 later=G.transition(E,later,map,{type:'civic-policy',key:'oral'}).state
 later=G.transition(E,later,map,{type:'civic-policy',key:'commons'}).state
 assert.deepEqual(later.culture.policies,['commons']);assert.equal(later.culture.auto,false)
})
test('active policy changes actual next-turn economy, not just the preview',()=>{
 const {s,map}=start(true),a=G.freeze({...s,culture:{...s.culture,completed:['oral','commons'],policies:['commons'],auto:false}})
 const base=G.economy(E,s,map,s.cities[0]),newE=G.economy(E,a,map,a.cities[0])
 assert.equal(newE.food,base.food+1);assert.equal(newE.prod,base.prod);assert.deepEqual(policyPreview(a,'commons'),[1,0,0,0])
 const after=G.transition(E,a,map,{type:'turn'});assert.equal(after.error,'');assert.equal(after.state.culture.points,culturePerTurn(E,after.state));assert(after.state.rivals[0].culture?.auto)
 const saved=readSave(saveText({version:1,active:0,branches:[{history:[after.state]}]}))
 assert.deepEqual(saved.branches[0].history[0].culture,after.state.culture)
})
test('CPU and player both complete real civic study and select policies with the same engine',()=>{
 let {s,map}=start(true);s=G.freeze({...s,culture:{...s.culture,points:12},rivals:s.rivals.map(r=>({...r,culture:{...initialCulture(true),points:12}}))})
 const r=G.transition(E,s,map,{type:'turn'});assert.equal(r.error,'');assert(r.state.culture.completed.includes('oral'));assert(r.state.rivals[0].culture.completed.includes('oral'));assert.equal(r.state.culture.policies[0],'oral');assert.equal(r.state.rivals[0].culture.policies[0],'oral')
 const event=collectWatchEvents(s,r.state,map).find(e=>e.kind==='civic');if(event)assert(existsSync(new URL('art/'+sceneRecipe(event,r.state).art.file,import.meta.url)))
})
test('forecasts keep original culture immutable and do not reuse a stale policy-dependent yield',()=>{
 const {s,map}=start(true);const a=G.freeze({...s,culture:{...s.culture,points:11,study:'oral',auto:true}})
 const before=JSON.stringify(a),b=G.forecastDevelopment(E,a,map,[],3)
 assert.equal(JSON.stringify(a),before);assert(b.state.culture.completed.includes('oral'));assert.equal(b.state.culture.policies[0],'oral')
})
test('pre-civics worker rules have exact deterministic reference semantics',async()=>{
 const legacy=source.split('-- A separate culture economy')[0],F=await createEngine(legacy),{s}=start(true)
 assert.equal(culturePerTurn(F,s),culturePerTurn(E,s))
 let a=G.clone({...s,culture:{...s.culture,points:12}}),b=G.clone(a)
 advanceCulture(E,a);advanceCulture(F,b);assert.deepEqual(a.culture,b.culture)
 assert.deepEqual(applyCivicBonuses(E,a,a.cities[0],[1,2,3,4]),applyCivicBonuses(F,b,b.cities[0],[1,2,3,4]))
})
test('civic view shows only legal research and keeps locked requirements visible in full tree',()=>{
 const {s}=start(true),html=civicsHtml(E,s,'study'),tree=civicsHtml(E,s,'tree')
 assert.match(html,/Oral traditions/);assert(!html.includes('Constitutional order'))
 assert.match(tree,/Constitutional order/);assert.match(tree,/Requires Civil service/);assert.match(tree,/Full tree/)
 for(const name of ['governance','commerce','knowledge'])assert(existsSync(new URL('art/civic-'+name+'-v89.webp',import.meta.url)))
})
