// Compiled/native parity for the two indexed hot paths. No application or
// database assumptions: the referee is still the language definition.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as C from './compile.js';
import * as R from './core.js';
import {library} from './rings.js';
import {DEFAULT,under} from './harness.js';
await import('./wasm.js');
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8'),cup=library(C,read).up,rup=library(R,read).up;
function answer(E,up,src){const log=[],was=E.hooks.log;E.hooks.log=x=>log.push(x);try{return {log,value:E.show(E.exec(E.load(src),up).last,1,true)}}catch(e){return {log,error:e.message}}finally{E.hooks.log=was}}
const eq=src=>assert.deepEqual(answer(C,cup,src),answer(R,rup,src),src.slice(0,100));
let random=32;const rand=n=>((random=(Math.imul(random,1664525)+1013904223)>>>0)%n);const choices=['true','false','"true"','"0"','"n1"','0','-0','1','1.000000000000001','1.000000000000002','2','"two"','"\u03a9"','"same value"'];
for(let i=0;i<45;i++){const xs=Array.from({length:32+rand(55)},()=>choices[rand(choices.length)]);eq('['+xs.join(', ')+'] unique')}
const dense=Array.from({length:36},(_,i)=>String(i%9)).join(', ');
for(const src of [
 `[${dense}, [v : 1], [v : 1], [v : 2], [v : 1, x : 2], [x : 2, v : 1]] unique`, // structural equality, fallback
 `[${dense}, (print "one", 1), (print "two", 2)] unique`, // don't speculate or suppress effects
 `[${dense}, (print "first", 5), (fail "stop", 2), (print "last", 7)] unique`, // same failure position, no eager tail effects
 `[named : "not an item", ${dense}] unique`,
 `[${dense}, [x | x + 1], [x | x + 1], [x | x + 2]] unique`,
 `if : [x | false]\n[${dense}] fold [[], [seen x | if (seen keep [s | s = x] #count > 0) [seen, seen .. [x]]]]`, // identical user reducer text, custom if; never fuse
 'a : [x : 1, y : 2]\nb : a .. [z : 3]\n[a has "x", a get "z", b has "z", b get "y", b without "y", a]',
 'a : [x : 1, y : (print "held", 2)]\n[a has "x", a get "x", a without "x"]',
 'a : [x : 1, 2, 3]\nb : a .. [4]\n[a get 3, b get 3, a has 3, b has 3, a has "x", b has "x"]',
])eq(src);
// Compiler strategy parity; the guard is not reached when words:sprout or
// debugging strategy intentionally asks the library to do its normal work.
const canonical='['+Array.from({length:64},(_,i)=>choices[i%choices.length]).join(',')+'] unique';
const expected=answer(R,rup,canonical);
for(const set of [{...DEFAULT,words:'sprout'},{...DEFAULT,held:'read'},{...DEFAULT,run:'steps'},{...DEFAULT,join:'copy'},{...DEFAULT,memo:'off'},{...DEFAULT,numbers:'wasm'},{...DEFAULT}])under(set,()=>assert.deepEqual(answer(C,cup,canonical),expected));
let debugSteps=0;const stepWas=C.hooks.step;C.hooks.step=()=>debugSteps++;try{assert.deepEqual(answer(C,cup,canonical),expected);assert(debugSteps>64,'debugger sees the ordinary reducer steps, never fused')}finally{C.hooks.step=stepWas}
// Cached guard is per actual immutable Fields version. Define changes a
// version, while copied fields keep their own cache and shared array bounds.
const p=C.exec(C.load('lookup : [c k | c get k]\nseen : [c k | c has k]\ndedupe : [xs | xs unique]\ngeneric : [xs | xs fold [[], [seen x | if (seen keep [s | s = x] #count > 0) [seen, seen .. [x]]]]]'),cup).cell,word=w=>C.get(p,w,cup);
const old=C.fromJS({a:1,b:2}),lookup=word('lookup'),seen=word('seen');
assert.equal(C.call(lookup,C.list([old,'a']),cup),1);assert.equal(old.f.lazyScan,false);const copy={f:old.f.copy()};assert.equal(copy.f.lazyScan,undefined);C.define(copy,'c',3);assert.equal(C.call(lookup,C.list([copy,'c']),cup),3);assert.equal(C.call(seen,C.list([old,'c']),cup),false);C.define(old,'d',4);assert.equal(old.f.lazyScan,undefined);assert.equal(C.call(lookup,C.list([old,'d']),cup),4);assert.equal(old.f.lazyScan,false);assert.equal(C.call(seen,C.list([copy,'d']),cup),false);
// Deliberately construct the core's lazy-field representation: installing it
// after a scan invalidates that cached proof. The reference fold/get code must
// be used again; replacing with a plain value invalidates once more.
const dict=C.fromJS({a:1});assert.equal(C.call(seen,C.list([dict,'a']),cup),true);assert.equal(dict.f.lazyScan,false);dict.f.set('z',{lazy:{chain:C.load('3').items[0].chain},env:cup});assert.equal(dict.f.lazyScan,undefined);dict.f.set('z',{v:3});assert.equal(C.call(lookup,C.list([dict,'z']),cup),3);assert.equal(dict.f.lazyScan,false);
// Realistic 1,200 record IDs and 12,000 IDs. Time the compiled generic reducer
// (the pre-fusion algorithm) and optimized standard word once on same input.
const n=1200,keys=Array.from({length:n},(_,i)=>'component-'+i%960),input=C.fromJS(keys),start=performance.now(),generic=C.toJS(C.call(word('generic'),input,cup)),before=performance.now()-start,t=performance.now(),fast=C.toJS(C.call(word('dedupe'),input,cup)),after=performance.now()-t;assert.deepEqual(fast,generic);assert.deepEqual(fast,[...new Set(keys)]);
const big=Array.from({length:12000},(_,i)=>'workface-'+i%9600),s=performance.now(),bigResult=C.toJS(C.call(word('dedupe'),C.fromJS(big),cup));assert.deepEqual(bigResult,[...new Set(big)]);console.log(`Standard unique: ${n} IDs generic ${before.toFixed(2)}ms vs fused ${after.toFixed(2)}ms; 12,000 IDs ${(performance.now()-s).toFixed(2)}ms including input/output conversion.`);
const overtime=C.fromJS(Array.from({length:12000},(_,i)=>'deadline-'+i));assert.throws(()=>C.within(0,()=>C.call(word('dedupe'),overtime,cup)),e=>e.late===true,'fused loop observes the event turn deadline');
console.log('Sprout indexed hot paths: referee parity for 45 random dense arrays and effect/structural/custom/held cases, seven strategies including WASM, debugger, copy/mutation cache invalidation, complete indexed ID results.');
