// Exercise the actual PATH function, against its former exact 24-pass formula.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {sprout} from '../2/lab/lab.js';
import * as R from '../2/sprout/core.js';
import {library} from '../2/sprout/rings.js';
const {C,up,texts}=await sprout();const ref=library(R,f=>texts[f]).up;
const src=readFileSync(new URL('../2/apps/path.sp',import.meta.url),'utf8'),current=src.slice(src.indexOf('finish-bars :\n'),src.indexOf('\n#what-drives-the-p80'));
const previous=current.replace(/  -- Bucket each run once[^\n]*\n  bins[^\n]*\n  counts[^\n]*/, '  counts : (24 times [k | finishes keep [f | f - earliest / width floor + 1 = k] count])');
assert.notEqual(current,previous);
function maker(E,scope,source){const fn=E.get(E.exec(E.load(source),scope).cell,'finish-bars',scope);return nums=>E.toJS(E.call(fn,E.fromJS([nums,{p50:'2027-04-19',p80:'2027-05-19'}]),scope))}
const old=maker(C,up,previous),next=maker(C,up,current),refOld=maker(R,ref,previous),refNext=maker(R,ref,current);
let x=20261221;const rand=n=>((x=Math.imul(x,1664525)+1013904223|0)>>>0)%n;
const samples=[[],[0],[1],[3,3,3],[-3,-2,8,9],[0,2,2,2,3,3,10,30],Array.from({length:24},(_,i)=>i),Array.from({length:25},(_,i)=>i),Array.from({length:48},(_,i)=>i/2)];
for(let i=0;i<30;i++)samples.push(Array.from({length:rand(140)},()=>rand(317)-100));
for(const nums of samples){const a=old(nums),b=next(nums);assert.deepEqual(b,a);assert.deepEqual(refNext(nums),refOld(nums));assert.deepEqual(b,refNext(nums))}
for(const n of [500,10000]){const nums=Array.from({length:n},()=>14900+rand(317));const t=[[],[]];assert.deepEqual(next(nums),old(nums));for(let i=0;i<5;i++)for(const j of (i%2?[0,1]:[1,0])){const start=performance.now();[old,next][j](nums);t[j].push(performance.now()-start)}console.log(n+' runs: '+t.map(a=>a.sort((a,b)=>a-b)[2].toFixed(2)).join(' → ')+' ms')}
console.log('PATH histogram parity: empty, degenerate, boundaries, fractional, negative and random samples, both Sprout engines.');
