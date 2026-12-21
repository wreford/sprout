import assert from 'node:assert/strict';
import {sprout} from '../lab/lab.js';
const {C,up}=await sprout(), WA=await import('../sprout/wasm.js');
const source='net : network [[[id : "a", start : "2027-04-19", days : 5], [id : "b", start : "2027-04-19", days : 3, finish-after : ["a"], finish-by : "2027-04-23", lag : [a : 2]], [id : "c", start : "2027-04-19", days : 2, finish-with : ["b"], lag : [b : -1]]], weekdays, "2027-04-19"]\n';
const ends=['forecast [net, 100, draws 3]','activity-odds [net acts, [], 100, draws 3]','wait-runs [net acts, [], [[p : [2]]], [100,100,100], 100, draws 3]'];
const run=word=>C.toJS(C.exec(C.load(source+word),up).last);
C.choose({numbers:'js'});const expected=ends.map(run);
C.choose({numbers:'wasm'});for(const [i,word] of ends.entries()){
 const before=WA.stats.ran;assert.deepEqual(run(word),expected[i]);const n=WA.stats.ran-before;
 // The full 100-run pass is fused; not 100 separately dispatched WASM runs.
 assert.ok(n>=1&&n<=8,word+' dispatched '+n+' WASM calls');
 console.log(word+': exact JS/WASM result, '+n+' WASM calls for 100 runs.')
}
