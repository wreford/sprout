process.env.TZ='UTC';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {seedPayload} from '../seed-payload.js';
import {seedRows,past,fresh,freshWave1} from '../../demo/demo.js';
import {campSeedRows,campPast} from '../../demo/longlac-camp/data.js';
import {trailSeedRows,trailPast} from '../../demo/cedar-creek-trail/data.js';
const digest=rows=>{const h=createHash('sha256');for(const r of rows)h.update(JSON.stringify(r));return h.digest('hex')};
// All current rows and all history variants remain byte-for-byte equivalent.
// The shared serializer may only reuse exact current objects, not id collisions
// (an earlier RFI revision is a distinct object).
for(const [make,history,count] of [[seedRows,past,28684],[campSeedRows,campPast,18098],[trailSeedRows,trailPast,80]]){
 const rows=make(null),payload=seedPayload(rows,history);
 assert.equal(rows.length,count);
 assert.deepEqual(payload.put,rows.map(([k,id,r,pos])=>[k,id,JSON.stringify(r),pos]));
 assert.equal(digest(payload.past),digest(history(rows)));
 if(make===seedRows){
  // Approved three-project model linkage release added canonical IDs to Harbour field references.
  // This digest matches that exact published seed (verified before this audit).
  assert.equal(digest(rows.concat(payload.past)),'8c0668899eb465eaa8658222883b85600ee969897f68f1cf13539bcd9a37ccad');
  const rfi=payload.past.find(([,k,id])=>k==='rfis'&&payload.past.filter(([,kind,key])=>kind===k&&key===id).length>1);
  assert(rfi);assert.equal(JSON.parse(rfi[3]).status,'Open');
 }
}
const first=fresh();const d=digest(Object.values(first));first['model-elements'][0].box[0]+=999;first.requirements[0].title='Local mutation';assert.equal(digest(Object.values(fresh())),d);
// No generated object may be shared with another independent snapshot.
const collect=(v,seen)=>{if(v&&typeof v==='object'&&!seen.has(v)){seen.add(v);for(const child of Object.values(v))collect(child,seen)}};
const seen=new Set(),second=new Set();collect(first,seen);collect(fresh(),second);assert(![...second].some(v=>seen.has(v)),'snapshots cannot share mutable references');
const wave=freshWave1(),w=digest(Object.values(wave));wave['model-elements'][0].box[0]+=999;assert.equal(digest(Object.values(freshWave1())),w);
console.log('All 3 seeds and history exact; Harbour historical variants and independent fresh snapshots preserved.');
