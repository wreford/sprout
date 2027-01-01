import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createConstraints} from './constraints.js';
import {mergeCompatibility,registerStrips} from './face-blend.js';
const maps=['android','cyborg'].map(id=>JSON.parse(fs.readFileSync(id+'-compatibility.json','utf8')));
const hybrid=mergeCompatibility(...maps),individual=maps.map(createConstraints);let tested=0;
for(const [label,data] of [['android',maps[0]],['cyborg',maps[1]],['hybrid',hybrid]]){
 const solver=createConstraints(data);let solo=0,linked=0;
 for(let f=0;f<solver.M;f++)for(let k=0;k<solver.M;k++)if(f!==k)for(let i=0;i<solver.N;i++){
 const base=Array(solver.N).fill(f),p=solver.change(base,i,k);assert.equal(p.next[i],k);assert.equal(solver.conflicts(p.next),0);assert.equal(base[i],f);
 if(label==='hybrid')for(const s of individual)assert.equal(s.conflicts(p.next),0);
 if(p.changed.length===1)solo++;else linked++;tested++}
 let x=Array(128).fill(0),seed=19;
 for(let i=0;i<2500;i++){seed=(seed*25173+13849)%65536;x=solver.change(x,seed%128,(seed>>>8)%solver.M).next;assert.equal(solver.conflicts(x),0);tested++}
 assert(solo>0&&linked>0);console.log({label,solo,linked,blocked:solver.count})
}
for(let m=0;m<=1;m+=.05)for(const h of [640,1774,1884,2100]){let end=0;const strips=registerStrips(m,h);for(const row of strips){assert.equal(row.dy,end);assert(row.dh>0);assert(row.src.every(x=>x.h>0));end+=row.dh}assert.equal(end,h)}
console.log({tested,landmarkStrips:'positive coverage at 84 combinations'})
