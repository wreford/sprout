// Exact native PATH scenario parity and feature/failure fallback (not a timing assertion).
import assert from 'node:assert/strict';
import {seedRows} from '../demo/demo.js';
import * as C from '../sprout/compile.js';
import {prepareContext} from './path-multiverse-engine.js';
const db={};for(const [kind,,record] of seedRows(null))(db[kind]??=[]).push(record);
const original=JSON.stringify(db),strategy=C.use.numbers,project='harbour-island',date='2027-04-19',activity='activity-hi-t4-finish';
const crew=db.activities.find(a=>a.id===activity).crew;
const edits=[{what:'days',act:activity,n:900},{what:'start',act:activity,date:'2029-01-01'},{what:'crews',crew,n:2},{what:'risk',act:activity,risk:{id:'risk-whatif-wasm-parity',project,title:'Hypothetical risk',cause:'Parity test',effect:'',owner:'',p:3,i:3,cost:100000,days:30,response:'',status:'Open',trend:'',links:activity}},{what:'hold',item:'commitment-hi-04',n:10}];
const js=await prepareContext(db,project,date,500,{numbers:'js'}),expected=js.compare(edits);
assert.equal(C.use.numbers,strategy);assert.equal(js.diagnostics().strategy,'js');assert.equal(js.diagnostics().ran,0);
const wasm=await prepareContext(db,project,date,500);
assert.deepEqual(wasm.baseline,js.baseline);assert.deepEqual(wasm.compare(edits),expected);assert.deepEqual(wasm.compare([]),js.baseline);assert.deepEqual(wasm.compare(edits),expected);
assert.equal(C.use.numbers,strategy);const measured=wasm.diagnostics();assert.equal(measured.strategy,'wasm');assert.ok(measured.ran>=9,'actual Sprout WebAssembly runs');assert.ok(measured.compiled>0,'actual generated modules');assert.equal(measured.fallbacks,0);
const saved=WebAssembly.Module;
try{
 WebAssembly.Module=function(){throw new WebAssembly.CompileError('Synthetic code-generation denial for fallback test')};
 const blocked=await prepareContext(db,project,date,500);
 assert.equal(blocked.diagnostics().strategy,'js');assert.equal(blocked.diagnostics().fallbacks,1);
 assert.deepEqual(blocked.baseline,js.baseline);assert.deepEqual(blocked.compare(edits),expected);
 assert.equal(C.use.numbers,strategy);
}finally{WebAssembly.Module=saved}
assert.equal(JSON.stringify(db),original);
console.log('Sprout numeric WASM exact scenario/JS/fallback parity passed; actual Wasm counters:',measured);
