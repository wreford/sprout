import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createEngine} from './engine.js'
import * as G from './game-model.js'
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'))
function fixture(){
 const s=G.newLanding(824201,{id:'sandbox',region:'aegean',victory:'sandbox',rivals:1}),map=G.campaignMap(s)
 const r=G.transition(E,s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id});assert.equal(r.error,'');return {s:G.clone(r.state),map}
}
function go(s,map,a){const r=G.transition(E,s,map,a);assert.equal(r.error,'',JSON.stringify(a));return r.state}
test('repeat production is a real saved standing order; explicit queue gets priority, then unit repeats until cancelled',()=>{
 let {s,map}=fixture(),city=s.cities[0].id;s.gold=999
 s=go(s,map,{type:'project',city,project:'scout'})
 s=go(s,map,{type:'repeat-project',city,project:'scout'})
 s=go(s,map,{type:'queue-project',city,project:'builder'})
 s=go(s,map,{type:'buy',city});s=go(s,map,{type:'turn'})
 assert.equal(s.cities[0].project,'builder');assert.equal(G.repeatingProject(s.cities[0]),'scout')
 s=go(s,map,{type:'buy',city});s=go(s,map,{type:'turn'})
 assert.equal(s.cities[0].project,'scout')
 const reload=JSON.parse(JSON.stringify(s));assert.equal(G.repeatingProject(reload.cities[0]),'scout')
 const count=s.units.length;s=go(reload,map,{type:'buy',city});s=go(s,map,{type:'turn'})
 assert.equal(s.units.length,count+1);assert.equal(s.cities[0].project,'scout')
 s=go(s,map,{type:'repeat-project',city,project:null});assert.equal(G.repeatingProject(s.cities[0]),null);assert.equal(s.cities[0].project,'scout')
 s=go(s,map,{type:'buy',city});s=go(s,map,{type:'turn'});assert.equal(s.cities[0].project,null)
 assert(G.transition(E,s,map,{type:'repeat-project',city,project:'granary'}).error)
})
test('wake all changes only true resting units, never grants movement, and preserves health and experience',()=>{
 let {s,map}=fixture();const c=s.cities[0],u=s.units.find(q=>q.type==='scout');assert(u)
 u.held=true;u.mp=1
 const m={id:901,type:'warrior',tile:c.tile,home:c.id,mp:0,hp:71,xp:9,fortified:true,standingFortify:true}
 s.units.push(m);const untouched=s.units.filter(q=>q.id!==u.id&&q.id!==m.id).map(q=>[q.id,q.mp])
 const n=go(s,map,{type:'wake-all'}),a=n.units.find(q=>q.id===u.id),b=n.units.find(q=>q.id===m.id)
 assert.equal(a.mp,1);assert(!G.resting(a));assert.equal(b.mp,0);assert.equal(b.hp,71);assert.equal(b.xp,9);assert(!G.resting(b));assert(!b.fortified)
 assert.deepEqual(n.units.filter(q=>q.id!==u.id&&q.id!==m.id).map(q=>[q.id,q.mp]),untouched)
 assert(G.transition(E,n,map,{type:'wake-all'}).error)
})
