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

test('paired strategy comparison shares identical map seed and actual rules',async()=>{
 const r=await simulateBatch(source,{games:1,turns:3,seed:824199,policy:'paired',mode:'simd'});
 assert.equal(r.seedCount,1);assert.equal(r.games,4);assert.equal(new Set(r.results.map(x=>x.seed)).size,1);assert.equal(new Set(r.results.map(x=>x.policy)).size,4);assert.equal(r.rankings,285);
})

test('full campaign simulation actually settles random region and runs the new victory rules on both backends',async()=>{
 const config={games:1,turns:4,campaign:true,includeState:true,seed:824199};
 const a=await simulateBatch(source,{...config,mode:'cached'}),b=await simulateBatch(source,{...config,mode:'simd'});
 assert.deepEqual(a.results,b.results);assert(a.campaign);const s=a.results[0].state;assert.equal(s.campaign.version,2);assert(s.arrival);assert(s.cities.length>=1);assert(s.units.some(u=>u.type==='traveler'));
})

test('live simulation uses the same direct diplomacy mode as the normal game and preserves deterministic backends',async()=>{
 const config={games:1,turns:8,campaign:true,includeState:true,seed:10477};
 const a=await simulateBatch(source,{...config,mode:'cached'}),b=await simulateBatch(source,{...config,mode:'simd'});
 assert.deepEqual(a.results,b.results);const s=a.results[0].state;assert(s.directDiplomacy);assert(![s,...s.rivals].some(f=>f.units.some(u=>u.type==='envoy')));assert(a.directDiplomacy);
 const worker=readFileSync(new URL('./simulation-worker.js',import.meta.url),'utf8');assert.match(worker,/simulateBatch\(source,\{\.\.\.data,/);assert.equal((await simulateBatch(source,{...config,turns:1,directDiplomacy:false,mode:'cached'})).directDiplomacy,true);
});
