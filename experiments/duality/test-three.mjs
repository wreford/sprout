import assert from 'node:assert/strict';
import fs from 'node:fs';
import {makeMesh,register} from './body-rig.js';
import {mergeCompatibility,registerStrips} from './face-blend.js';
import {createConstraints} from './constraints.js';
import {chooseIdentity,identities,validPair} from './character-profile.js';
for(const a of identities)for(const b of identities)if(a!==b)for(const x of identities){
 const r=chooseIdentity([a,b],.3,x);assert(validPair(r.pair));assert.equal(r.pair[r.identity],x)
}
for(const a of [0,1,2])for(const b of [0,1,2])if(a!==b){
 for(const [nx,ny] of [[64,128],[22,44]]){const m=makeMesh(nx,ny,[a,b]);assert(m.vertices.every(Number.isFinite));assert.equal(m.indices.length,nx*ny*6);assert(m.indices.every(i=>i<m.vertices.length/6))}
 for(const mix of [0,.25,.5,.75,1]){
 const strips=registerStrips(mix,1884,[a,b]);let y=0;for(const row of strips){assert.equal(row.dy,y);assert(row.dh>0);assert(row.src.every(x=>x.h>0));y+=row.dh}assert.equal(y,1884)
 }
}
for(const n of [0,1,2]){assert.deepEqual(register(0,0,n),[0,0]);assert.deepEqual(register(887,1774,n),[887,1774])}
const maps=identities.map(id=>JSON.parse(fs.readFileSync(id+'-compatibility.json','utf8')));
const individuals=maps.map(createConstraints);let tested=0;
for(const [label,data,checks] of [['Vale',maps[2],[individuals[2]]],['Vesper / Vale',mergeCompatibility(maps[0],maps[2]),[individuals[0],individuals[2]]],['Lumi / Vale',mergeCompatibility(maps[1],maps[2]),[individuals[1],individuals[2]]]]){
 const solver=createConstraints(data);
 for(let f=0;f<solver.M;f++)for(let k=0;k<solver.M;k++)if(f!==k)for(let i=0;i<solver.N;i++){const p=solver.change(Array(solver.N).fill(f),i,k);assert.equal(p.next[i],k);for(const check of checks)assert.equal(check.conflicts(p.next),0);tested++}
 let x=Array(128).fill(0),seed=19;for(let i=0;i<2500;i++){seed=(seed*25173+13849)%65536;x=solver.change(x,seed%128,(seed>>>8)%solver.M).next;for(const check of checks)assert.equal(check.conflicts(x),0);tested++}
 console.log(label,solver.count,'blocked pairs')
}
console.log({tested,meshPairs:6,stripPairs:6,identitySelection:'passed'});
