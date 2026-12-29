import test from 'node:test'
import assert from 'node:assert/strict'
import * as G from './game-model.js'
import {snapshotThoughts,journalThoughts,eventThought,voiceLine,ATLAS_DIALOGUE} from './atlas-dialogue.js'
test('stranded Atlas only knows what she has seen; no pre-granted tech achievements',()=>{
 const s=G.newLanding(19,{id:'random',era:'modern'}),q=snapshotThoughts(s,G)
 assert.deepEqual(q.map(x=>x.key),['arrival'])
 assert.equal(voiceLine(19,'arrival','arrival'),voiceLine(19,'arrival','arrival'))
 assert(Object.values(ATLAS_DIALOGUE).flat().length>=40)
})
test('journal uses current branch, deduplicates enduring facts, retains dated expedition and never leaks another fork',()=>{
 const a=G.newArchive(19,true,{id:'random'}),s=G.clone(G.current(a))
 s.turn=7;s.expeditions=[{world:'flatland',turn:6,choice:0,artifact:'test'}]
 const b=G.commit(a,G.freeze(s),true),c=G.commit(b,G.freeze({...G.clone(G.current(b)),turn:8}),true)
 assert.equal(journalThoughts(c,G).filter(q=>q.key==='world:flatland').length,1)
 assert.equal(journalThoughts(c,G).find(q=>q.key==='world:flatland').turn,6)
 const f=G.fork(c,0,0);assert(!journalThoughts(f,G).some(q=>q.key==='world:flatland'))
})
test('watch thoughts have a cooldown, event deduplication and no talk after Atlas is lost',()=>{
 const s=G.newLanding(42,{id:'random'}),e={kind:'dimension',world:'blazing',turn:7}
 const first=eventThought(e,s);assert(first?.text);assert.equal(eventThought(e,s,new Set([first.key])),null)
 assert.equal(eventThought(e,s,new Set(),6),null)
 assert.equal(eventThought(e,{...s,units:[]}),null)
 assert.equal(eventThought({kind:'survey',turn:9},s),null)
})
