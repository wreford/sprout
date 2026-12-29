import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createEngine} from './engine.js'
import * as G from './game-model.js'
import {makeUndoRecord,canUndoOrder,undoLabel} from './order-undo.js'
const src=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(src)
test('undo holds the exact prior immutable state including gold, units and city order; only the current branch and rules may use it',()=>{
 const a=G.newArchive(824201,true,{id:'sandbox',region:'aegean'}),landing=G.current(a),map=G.campaignMap(landing),s=G.transition(E,landing,map,{type:'settle',unit:landing.units.find(u=>u.type==='settler').id}).state
 const book=G.commit(a,s),p=G.transition(E,s,map,{type:'project',city:s.cities[0].id,project:'scout'});assert.equal(p.error,'')
 const afterBook=G.commit(book,p.state),r=makeUndoRecord(s,p.state,{type:'project'},{book:afterBook,source:src,selection:{selected:s.cities[0].tile},waiting:[],autoDone:null})
 assert(canUndoOrder(r,p.state,afterBook,src));assert.equal(r.before,s);assert.equal(r.label,'production choice')
 assert(!canUndoOrder(r,p.state,book,src));assert(!canUndoOrder(r,p.state,afterBook,'edited rules'))
 const restored=G.commit(afterBook,r.before);assert.deepEqual(G.current(restored),s)
 const turn=G.transition(E,p.state,map,{type:'turn'}).state;assert(!canUndoOrder(r,turn,afterBook,src))
 assert.equal(makeUndoRecord(p.state,turn,{type:'project'},{book:afterBook,source:src}),null)
 assert.equal(undoLabel({type:'turn'}),null)
})
