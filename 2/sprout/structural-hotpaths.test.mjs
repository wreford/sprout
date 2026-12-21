// Canonical text and structural equality use Fields' dense/named representation.
// Verify the language against its referee, not just the compiler's old loops.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as C from './compile.js';
import * as R from './core.js';
import {library} from './rings.js';
import {DEFAULT,under} from './harness.js';
await import('./wasm.js');
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8');
const scopes=new Map([[C,library(C,read).up],[R,library(R,read).up]]);
function answer(E,src){
  const log=[],was=E.hooks.log;E.hooks.log=x=>log.push(x);
  try {const v=E.exec(E.load(src),scopes.get(E)).last;return {value:E.show(v,1,true),log}}
  catch(e){return {error:e.message,log}} finally{E.hooks.log=was}
}
const samples=[
  '[[1,2,3] = [1,2,3], [1,2] = [1,2,3], [x : 1,y : 2] = [y : 2,x : 1]]',
  'a : [1,2]\nb : a .. [3]\n[a,b,a = b,b = [1,2,3]]',
  'a : [x : 7,y : (x + 1)]\nb : a .. [x := 9]\n[a,b,a = b,b = [x : 9,y : 10]]',
  'a : [1, x : "east", 2, y : [3,4]]\nb : [x : "east", 1, y : [3,4], 2]\n[a,b,a = b]',
  '[[x | x] = [x | x], [x | x] = [y | y], 1.000000000000001 = 1.000000000000002]',
  'a : [(print "first", 1),(print "second", 2)]\nb : [(print "third", 1),(print "fourth", 2)]\na = b',
  'a : [(print "first", 1),(fail "stop", 2)]\nb : [2,2]\na = b',
  'a : [(print "first", 1),2]\nb : [3,4]\na = b',
  'a : [(print "first", 1),2]\na',
  'a : [[x | x], [x | x + 1], 1.234567890123456, "a{b}"]\na',
];
for(const set of [DEFAULT,{...DEFAULT,held:'read'},{...DEFAULT,run:'written'},{...DEFAULT,run:'steps'},{...DEFAULT,join:'copy'},{...DEFAULT,memo:'off'},{...DEFAULT,words:'sprout'},{...DEFAULT,numbers:'wasm'}]) {
  under(set,()=>{for(const src of samples) assert.deepEqual(answer(C,src),answer(R,src),src)});
}
let rng=73;const rand=n=>((rng=(Math.imul(rng,1664525)+1013904223)>>>0)%n);
function sample(depth){if(depth===0)return [rand(40),null,true,'text '+rand(40)][rand(4)];const o={};for(let i=0;i<rand(5);i++)o['field'+i]=sample(depth-1);return rand(2)?o:Array.from({length:rand(5)},()=>sample(depth-1))}
for(let i=0;i<150;i++){
  const x=sample(4),y=rand(2)?JSON.parse(JSON.stringify(x)):sample(4),a=C.fromJS(x),b=C.fromJS(y),r=R.fromJS(x),s=R.fromJS(y);
  assert.equal(C.show(a,1,true),R.show(r,1,true));assert.equal(C.same(a,b),R.same(r,s));
}
// A sparse numeric key can exist above the dense bound; a shared array's
// appended tail belongs only to its newer version in both text and equality.
const sparse=engine=>{const x=engine.fromJS([1]);engine.define(x,4,9);return x};
assert.equal(C.show(sparse(C),1,true),R.show(sparse(R),1,true));
assert.equal(C.same(sparse(C),C.fromJS([1,9])),R.same(sparse(R),R.fromJS([1,9])));
const older=C.fromJS([1,2]);const newer={f:older.f.copy()};C.define(newer,3,3);
assert.equal(C.show(older,1,true),'[1, 2]');assert.equal(C.show(newer,1,true),'[1, 2, 3]');assert.equal(C.same(older,newer),false);
// A sparse key in one cell can be dense in the other. Preserve reads of
// common fields before rejecting a later missing key, including held effects.
let readSparse = 0;
const sparseLeft = C.fromJS([1]);
sparseLeft.f.set(3,{get v(){readSparse++;return 3}});
C.define(sparseLeft,5,5);
assert.equal(C.same(sparseLeft,C.fromJS([1,2,3])),false);
assert.equal(readSparse,1);
// Canonical formatting retains the historical numeric-range filtering.
const fractional=C.fromJS([1,2]);C.define(fractional,1.5,9);
assert.equal(C.show(fractional,1,true),'[1, 2]');
// Stored record cells have a lazy SQL count and a proxy-backed array; the
// structural loops must still consult the count and load exactly once.
let counted=0,loaded=0;
const stored=C.stored(()=>{counted++;return 3},()=>{loaded++;return C.fromJS([1,2,3]).f.a});
assert.equal(C.same(stored,C.fromJS([1])),false);assert.equal(counted,1);assert.equal(loaded,0);
assert.equal(C.show(stored,1,true),'[1, 2, 3]');assert.equal(C.same(stored,C.fromJS([1,2,3])),true);
assert.equal(counted,1);assert.equal(loaded,1);
console.log('Structural hot paths: exact referee text/equality, nested data, shared bounds, sparse keys, held effects/errors, eight strategies including WASM.');
