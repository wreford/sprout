import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as G from './game-model.js'
import {createEngine} from './engine.js'
import {watchStart,watchStep} from './watch-model.js'
import {readSave,saveText} from './world-saves.js'
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'))
test('Huge is an actual 6,996-hex world, with a selectable full twelve rivals and stable map after reload',()=>{
 const s=G.newLanding(824201,{size:'huge',id:'random',pace:'marathon',rivals:12}),map=G.campaignMap(s),g=G.geometryOf(s)
 assert.equal(g.w,106);assert.equal(g.h,66);assert.equal(g.n,6996);assert.equal(map.length,g.n)
 assert.equal(s.rivals.length,12);assert.equal(new Set(s.world.starts).size,13)
 assert.equal(g.id(105,65),6995);assert.deepEqual(g.xy(6995),[105,65])
 assert(map.some(t=>t.i>2880&&t.terrain!=='water'))
 const restored=readSave(saveText({version:1,active:0,branches:[{name:'Origin',history:[s]}]}));assert.deepEqual(G.campaignMap(G.current(restored)),map)
})
test('Huge Watch and manual engine share actual turns, retain unique ids and packed saves',()=>{
 const options={id:'random',size:'huge',region:'aegean',pace:'marathon',victory:'sandbox'},w=watchStart(E,824201,{scenario:options})
 let s=w.state,archive={version:1,active:0,branches:[{history:[s]}]}
 for(let i=0;i<12;i++){s=watchStep(E,s,w.map,'balanced').state;archive=G.commit(archive,s,true)}
 assert.equal(s.turn,13);assert.equal(s.rivals.length,12);assert.equal(s.victory,'')
 const entities=[s,...s.rivals].flatMap(q=>[...q.cities,...q.units]);assert.equal(new Set(entities.map(e=>e.id)).size,entities.length)
 assert(entities.every(e=>e.tile>=0&&e.tile<6996))
 assert.deepEqual(G.current(readSave(saveText(archive))),s)
})
