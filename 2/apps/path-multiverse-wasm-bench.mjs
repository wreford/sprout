// Run in fresh processes to compare cold construction and three warm branch turns:
// node 2/apps/path-multiverse-wasm-bench.mjs auto 500
// node 2/apps/path-multiverse-wasm-bench.mjs js 500
// Uses the actual expanded Harbour Island seed and shipped PATH definitions.
// Time includes source preparation, open items, scheduling, forecasts, summaries.
import {seedRows} from '../demo/demo.js';
import {prepareContext} from './path-multiverse-engine.js';
const numbers=process.argv[2]||'auto',runs=+(process.argv[3]||500),db={};
for(const [kind,,record] of seedRows(null))(db[kind]??=[]).push(record);
const project='harbour-island',date='2027-04-19',act='activity-hi-t4-finish';
const changes=[{what:'days',act,n:900},{what:'start',act,date:'2029-01-01'}];
let t=performance.now(),ctx=await prepareContext(db,project,date,runs,{numbers});
console.log('cold baseline',Math.round(performance.now()-t)+' ms',ctx.baseline.finish,ctx.baseline.p80,ctx.baseline.cost80,ctx.diagnostics());
for(let i=0;i<3;i++){t=performance.now();const result=ctx.compare(changes);console.log('warm branch '+(i+1),Math.round(performance.now()-t)+' ms',result.finish,result.p80,result.cost80,ctx.diagnostics())}
