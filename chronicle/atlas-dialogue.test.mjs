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

test('the seven expedition worlds each have distinctive arrival and paid-quest reflections, not unearned or repeated notes',()=>{
 const worlds=['sampo','vineta','redoubt','ladyland','lucian','ravenna','twain-court'],texts=new Set();
 for(const world of worlds)for(const choice of [0,1]){
  const s=G.clone(G.newLanding(19,{id:'random'}));s.turn=28;s.expeditions=[{world,turn:26,choice,artifact:'receipt',boon:{errand:{kind:'build',need:2,done:1,pays:'gold',amount:18}}}];
  const arrival=snapshotThoughts(s,G).find(q=>q.key==='world:'+world);assert.equal(arrival.kind,world);assert.equal(arrival.turn,26);assert(ATLAS_DIALOGUE[world].includes(arrival.text));assert(!snapshotThoughts(s,G).some(q=>q.key==='errand:'+world));
  const q=s.expeditions[0].boon.errand;q.turn=28;q.done=2;
  const before=JSON.stringify(s),note=snapshotThoughts(s,G).find(q=>q.key==='errand:'+world);assert(note);assert.equal(note.turn,28);assert.equal(JSON.stringify(s),before);assert(!texts.has(note.text));texts.add(note.text);
  q.turn=29;assert(!snapshotThoughts(s,G).some(q=>q.key==='errand:'+world));
  q.turn=28;s.expeditions[0].choice=2;assert(!snapshotThoughts(s,G).some(q=>q.key==='errand:'+world));
  const thought=eventThought({kind:'dimension',world,turn:26},s);assert(ATLAS_DIALOGUE[world].includes(thought.text));assert.equal(eventThought({kind:'dimension',world,turn:26},s,new Set([thought.key])),null);
 }
 assert.equal(texts.size,14);
})
