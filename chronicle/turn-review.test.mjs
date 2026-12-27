import {test} from 'node:test'
import assert from 'node:assert/strict'
import {newWorld,clone,TECHS} from './game-model.js'
import {pendingOrders,DEFAULT_REMINDERS} from './turn-review.js'
test('turn review respects movement, deliberate waits, idle production and research',()=>{
 const s=clone(newWorld())
 s.units[1].mp=0;s.cities[0].project=null;s.research=null
 const first=pendingOrders(s)
 assert.deepEqual(first.units.map(u=>u.id),[s.units[0].id,s.units[2].id])
 assert.equal(first.cities.length,1);assert(first.research);assert.equal(first.count,4)
 assert.equal(pendingOrders(s,DEFAULT_REMINDERS,new Set([s.units[0].id])).count,3)
 assert.equal(pendingOrders(s,{units:false,cities:false,research:false}).count,0)
 s.techs=TECHS.map(t=>t.id);assert.equal(pendingOrders(s).research,false)
 s.victory='Civic victory';assert.equal(pendingOrders(s).count,0)
})
