import assert from 'node:assert/strict';
import {neutralHex} from './model-palette.js';
const rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
for(const x of ['#4f86b8','#8ba67c','#e0a526','#d5d5d5','#1d1f21','#fff000']){
 const [r,g,b]=rgb(neutralHex(x));
 const before=rgb(x);
 assert(Math.max(r,g,b)-Math.min(r,g,b)<=Math.max(...before)-Math.min(...before));
 assert(Math.abs((r*.2126+g*.7152+b*.0722)-(before[0]*.2126+before[1]*.7152+before[2]*.0722))<1);
}
assert.equal(neutralHex(0x808080),'#808080');
assert.equal(neutralHex('#8899aa',0),'#8899aa');
assert.equal(neutralHex('invalid'),'invalid');
console.log('Neutral architectural palette maintains luminance and source values; no model mutation.');
