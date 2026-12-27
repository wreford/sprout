import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createEngine} from './engine.js'
import {scoreSIMD,scoreJS,wasmBytes} from './kernels.js'
import {simulateBatch} from './simulation.js'
const source=readFileSync(new URL('./game.sp',import.meta.url),'utf8')
test('SIMD128 binary is valid and every lane including tails matches Sprout',async()=>{
 assert.ok(WebAssembly.validate(wasmBytes()))
 const engine=await createEngine(source)
 const rows=Array.from({length:1031},(_,i)=>[i%23,(i*3)%31,i%9,i%17])
 const {values}=await scoreSIMD(rows),reference=rows.map(r=>engine.run('settlement-value',r))
 assert.deepEqual([...values],reference);assert.deepEqual([...scoreJS(rows).values],reference)
})
test('seeded full autoplay outcome identical across backends',async()=>{
 const settings={games:2,turns:18,includeState:true}
 const a=await simulateBatch(source,{...settings,mode:'cached'})
 const b=await simulateBatch(source,{...settings,mode:'simd'})
 assert.deepEqual(a.results,b.results)
 assert.ok(a.results.some(r=>r.cities>1));assert.ok(a.stats.hits>a.stats.misses)
 console.log('Autoplay matches',a.totalTurns,'full transitions;',Math.round(a.turnsPerSecond),'turns/s cached,',Math.round(b.turnsPerSecond),'SIMD')
})
