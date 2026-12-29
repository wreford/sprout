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

import * as G from './game-model.js';
import {settlementRows,simulationWorldSettings} from './simulation.js';
// The second hash was recorded again when the eleven discoveries joined the tree. With their data left out it is 2ade70a2cd8f3da2, as before.
test('original Compact no-option benchmark and historical API campaign hashes remain unchanged',async()=>{
 const p={games:1,turns:4,policy:'balanced',mode:'cached'};
 const a=await simulateBatch(source,p),b=await simulateBatch(source,{...p,campaign:true});
 assert.equal(a.results[0].hash,'d72e0107392a9cff');assert.equal(b.results[0].hash,'d82f04f026d2a5d8');
 assert.equal(a.rankings,285);assert.equal(b.rankings,285);
});
test('selected Huge, 12 rivals and Marathon run the real campaign on both verified backends',async()=>{
 const options={games:1,seed:824201,turns:3,policy:'balanced',campaign:true,size:'huge',rivals:12,pace:'marathon',includeState:true};
 const a=await simulateBatch(source,{...options,mode:'cached'}),b=await simulateBatch(source,{...options,mode:'simd'});
 assert.deepEqual(a.results,b.results);
 assert.equal(a.tilesPerMap,6996);assert.equal(a.rivals,12);assert.equal(a.pace,'marathon');
 assert.equal(a.totalTurns,3);assert.equal(a.results[0].state.turn,4);assert.equal(a.results[0].state.rivals.length,12);
 assert.equal(G.geometryOf(a.results[0].state).n,6996);assert.equal(G.gamePace(a.results[0].state).name,'Marathon');
 const map=G.campaignMap(a.results[0].state);
 assert.equal(a.rankings,map.filter(t=>!['water','mountain'].includes(t.terrain)).length);
 // Check a truly high-index land tile with its own map geometry (including
 // any water neighbors), not the 15×19 compact geometry.
 const e=await createEngine(source),p=settlementRows(e,a.results[0].state,map),tile=p.tiles.at(-1);
 assert(tile>G.N);
 const expected=[0,0,0,0];for(const k of G.geometryOf(a.results[0].state).around(tile,1)){const t=map[k],y=e.run('tile-yield',[t.terrain,t.resource,'',0]);for(let j=0;j<3;j++)expected[j]+=y[j]}
 assert.deepEqual(p.rows.at(-1),expected);
 console.log('Huge actual 3-turn timing:',JSON.stringify([a,b].map(r=>({backend:r.backend,tiles:r.tilesPerMap,rankings:r.rankings,turns:r.totalTurns,setupMs:Math.round(r.setupMs),kernelMs:Math.round(r.kernelMs*100)/100,validationMs:Math.round(r.validationMs),simulationMs:Math.round(r.simulationMs),totalMs:Math.round(r.totalMs),hash:r.results[0].hash}))))
});
test('explicit smaller benchmark settings and full journey options are applied and validated',async()=>{
 const r=await simulateBatch(source,{games:1,turns:1,seed:824199,mode:'cached',size:'compact',rivals:1,pace:'marathon',includeState:true});
 assert.equal(r.results[0].state.rivals.length,1);assert.equal(G.gamePace(r.results[0].state).name,'Marathon');
 assert.throws(()=>simulationWorldSettings({size:'compact',rivals:12}),/Choose 1–3 rivals/);
 assert.throws(()=>simulationWorldSettings({size:'huge',pace:'fast'}),/Unknown campaign pace/);
 const a=await simulateBatch(source,{games:1,turns:1,seed:824199,mode:'simd',campaign:true,size:'compact',rivals:2,pace:'standard',scenario:'gateway',includeState:true});
 assert.equal(a.results[0].state.scenario.id,'gateway');assert(a.results[0].state.gateSites.length>=10);assert(a.results[0].state.cities.length>=1);
});
test('unavailable GPU falls back to a verified CPU backend and edited rank rule is not accelerated',async()=>{
 if(typeof navigator==='undefined'||!navigator.gpu){
  const r=await simulateBatch(source,{games:1,turns:1,mode:'gpu'});
  assert(r.fallback.some(f=>f.startsWith('WebGPU:')));assert.notEqual(r.backend,'WebGPU');
 }
 await assert.rejects(simulateBatch(source.replace('food * 4 + (prod * 3)', 'food * 5 + (prod * 3)'),{games:1,turns:1,mode:'simd'}),/original settlement ranking rule/);
});
test('simulation page posts explicit world, rival, pace and campaign options and compares like configurations',()=>{
 const html=readFileSync(new URL('./simulation.html',import.meta.url),'utf8');
 for(const id of ['size','rivals','pace','scenario'])assert(html.includes('id="'+id+'"'));
 assert.match(html,/value="huge">Huge · 6,996 hexes/);assert.match(html,/huge:\[12,12\]/);
 assert.match(html,/size:\$\('size'\).value,rivals:\+\$\('rivals'\).value,pace:\$\('pace'\).value/);
 assert.match(html,/settings.size,settings.rivals,settings.pace,settings.scenario/);
 assert.match(html,/not game turns/);
});
test('the browser worker entry accepts selected world settings and delivers progress and final results',async()=>{
 const oldSelf=globalThis.self,oldFetch=globalThis.fetch,events=[];
 try{
  globalThis.self={postMessage:m=>events.push(m)};
  globalThis.fetch=async url=>{assert(url.href.includes('/game.sp?'));return {ok:true,text:async()=>source}};
  await import('./simulation-worker.js');
  await globalThis.self.onmessage({data:{games:1,turns:1,size:'compact',rivals:2,pace:'marathon',campaign:true,mode:'cached'}});
  assert.equal(events[0].type,'progress');assert.equal(events[0].done,1);
  const last=events.at(-1);assert.equal(last.type,'done',last.message);assert.equal(last.result.rivals,2);assert.equal(last.result.pace,'marathon');assert.equal(last.result.totalTurns,1);
 }finally{if(oldSelf===undefined)delete globalThis.self;else globalThis.self=oldSelf;globalThis.fetch=oldFetch}
});

test('new Marathon campaign in lab uses the same versioned opening and tactical rules as Watch and game',async()=>{
 const options={games:1,turns:3,seed:824199,campaign:true,size:'compact',rivals:2,pace:'marathon',openingPace:1,tacticalRules:2,encounters:true,policy:'balanced',includeState:true};
 const a=await simulateBatch(source,{...options,mode:'cached'}),b=await simulateBatch(source,{...options,mode:'simd'});
 assert.deepEqual(a.results,b.results);assert.equal(a.openingPace,1);assert.equal(a.tacticalRules,2);assert.equal(G.tacticalRules(a.results[0].state),2);
 assert.equal(a.results[0].state.openingPace,1);assert.equal(G.rivalPerspective(a.results[0].state,0).openingPace,1);
 assert.equal(a.encounters,true);assert.equal(a.results[0].state.turn,4);
 const old=await simulateBatch(source,{...options,openingPace:0,tacticalRules:1,mode:'simd'});
 assert.equal(old.results[0].state.openingPace,undefined);assert.equal(G.tacticalRules(old.results[0].state),1);
 await assert.rejects(simulateBatch(source,{games:1,tacticalRules:2}),/require a full campaign/);
});

// Recorded again as the new discoveries and worlds came in. With their data left out this campaign is 46677b275f80de37, as before.
test('Watch simulation reproduces the actual same-seed spectator campaign, without injecting settlement ranks',async()=>{
 const options={games:1,turns:80,seed:824199,mode:'cached',policy:'balanced',driver:'watch',campaign:true,size:'compact',rivals:2,pace:'standard',scenario:'random',campaignTurnLimit:80,culture:true,openingPace:1,tacticalRules:2,encounters:true,includeState:true};
 const r=await simulateBatch(source,options),x=r.results[0];
 assert.equal(r.driver,'watch');assert.equal(r.rankings,0);assert.equal(r.kernelMs,0);assert.equal(r.validationMs,0);
 assert.match(r.backend,/Sprout Watch/);assert(x.completed);assert.equal(x.victory,'Heritage victory');assert.equal(x.played,13);assert.equal(x.hash,'890896db55eb59ff');assert.equal(x.state.expeditions.length,3);
 // No story-mode rival grace and no extra artificial rank/move policy.
 assert.equal(x.state.campaign.rivalGrace,0);
});
test('Watch paired seeds use all four real policies and a requested rank accelerator is not used',async()=>{
 const r=await simulateBatch(source,{games:1,turns:1,policy:'paired',driver:'watch',campaign:true,mode:'simd',size:'compact',rivals:2,pace:'standard'});
 assert.deepEqual(r.results.map(x=>x.policy),['balanced','expansion','science','industry']);assert.equal(new Set(r.results.map(x=>x.seed)).size,1);
 assert.equal(r.rankings,0);assert.equal(r.games,4);assert.equal(r.totalTurns,4);assert.match(r.backend,/no rank accelerator/);
 await assert.rejects(simulateBatch(source,{driver:'watch',campaign:false,games:1,turns:1}),/requires the campaign landing/);
});
test('simulation lab defaults to real Watch, and isolates ranking options and prior-run comparisons by driver',()=>{
 const html=readFileSync(new URL('./simulation.html',import.meta.url),'utf8');
 assert.match(html,/id="driver"><option value="watch" selected/);assert.match(html,/driver:\$\('driver'\).value/);
 assert.match(html,/settings.policy,settings.driver,settings.campaign/);assert.match(html,/if\(!full\)\$\('driver'\).value='economy'/);
 assert.match(html,/no settlement ranking accelerator/);assert.match(html,/wins among/);
});

test('long external caps are opt-in, old API caps and outcomes remain exact, and early endings are honest',async()=>{
 const base={games:1,seed:824199,policy:'balanced',driver:'watch',campaign:true,size:'compact',rivals:2,pace:'standard',scenario:'random',campaignTurnLimit:80,culture:true,openingPace:1,tacticalRules:2,encounters:true,mode:'cached'};
 const progress=[],old=await simulateBatch(source,{...base,turns:480}),epic=await simulateBatch(source,{...base,turns:800,longCampaign:true,onTurnProgress:p=>progress.push(p)});
 assert.equal(old.requestedTurns,120);assert.equal(epic.requestedTurns,800);assert.equal(epic.longCampaign,true);
 assert.equal(old.results[0].hash,epic.results[0].hash);assert.equal(epic.results[0].hash,'890896db55eb59ff');
 assert.equal(epic.results[0].played,13);assert.equal(epic.results[0].stopReason,'campaign-ended');
 assert.equal(progress.length,epic.totalTurns);assert.equal(progress.at(-1).active.played,13);assert.equal(progress.at(-1).active.limit,800);
 for(let i=0;i<progress.length;i++){const p=progress[i];assert.equal(p.turns,i+1);assert.equal(p.done,0);assert(!('state'in p)&&!('results'in p))}
 await assert.rejects(simulateBatch(source,{games:1,campaign:false,longCampaign:true,turns:480}),/requires a full campaign/);
});
test('cooperative cancellation stops after exactly one actual turn boundary, with no partial completed row',async()=>{
 const ctrl=new AbortController(),turns=[],completed=[];
 await assert.rejects(simulateBatch(source,{games:1,turns:480,longCampaign:true,campaign:true,driver:'watch',mode:'cached',size:'compact',rivals:1,pace:'standard',scenario:'random',signal:ctrl.signal,onProgress:p=>completed.push(p),onTurnProgress:p=>{turns.push(p);if(p.active.played===3)ctrl.abort()}}),{name:'AbortError'});
 assert.deepEqual(turns.map(p=>p.active.played),[1,2,3]);assert.equal(completed.length,0);
});
test('lab explicitly offers 480/800 only for full campaigns and forwards labelled adaptive Watch settings',()=>{
 const html=readFileSync(new URL('./simulation.html',import.meta.url),'utf8'),js=readFileSync(new URL('./simulation.js',import.meta.url),'utf8');
 assert.match(html,/value="480">480 · long campaign/);assert.match(html,/value="800">800 · epic campaign/);
 assert.match(html,/option.disabled=!full&&\+option.value>100/);assert.match(html,/longCampaign:\$\('campaign'\).value==='full'&&\+\$\('turns'\).value>120/);
 assert.match(html,/Adaptive spending \(Watch\)/);assert.match(html,/settings.driver,settings.campaign,settings.adaptive/);
 assert.match(js,/watchStep\(engine,s,map,chosen,\{encounters,adaptive,scienceRoute\}\)/);
});
