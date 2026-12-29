import test from 'node:test'
import assert from 'node:assert/strict'
import * as G from './game-model.js'
const city=(tile,pop=2,buildings=[])=>({tile,pop,buildings})
const reference=s=>{
 const g=G.geometryOf(s),own=new Array(g.n).fill(-1),best=new Float64Array(g.n).fill(-Infinity),groups=[s.cities,...s.rivals.map(r=>r.cities)],rank=i=>s.factionOrder?.[i]??i
 for(let i=0;i<groups.length;i++)for(const c of groups[i])for(let k of g.around(c.tile,2)){
  const score=c.pop*3+(c.buildings?.includes('monument')?4:0)-g.distance(c.tile,k)*3
  if(score>best[k]||score===best[k]&&rank(i)<rank(own[k])){own[k]=i;best[k]=score}
 }
 return own
}
test('equal-area maps with different dimensions use the correct cached hex geometry',()=>{
 const a={world:{w:16,h:24},cities:[city(47)],rivals:[{cities:[city(52)]}]}
 const b={...a,world:{w:24,h:16}}
 assert.notDeepEqual(reference(a),reference(b))
 for(const s of [a,b,a,b])assert.deepEqual(G.owners(s),reference(s))
})
test('frozen rival groups and mutable forecast cities retain exact pulls, order and ownership',()=>{
 const rivals=G.freeze([{cities:[city(49),city(78,4)]},{cities:[city(52,3,['monument'])]}])
 const s={world:{w:16,h:24},cities:[city(50)],rivals,factionOrder:[2,0,1]}
 for(let i=0;i<30;i++){
  s.cities[0].pop=2+i%7
  s.cities[0].buildings=i%3===0?['monument']:[]
  s.factionOrder=i%2?[0,2,1]:[2,0,1]
  assert.deepEqual(G.owners(s),reference(s))
 }
 const m=G.owners(s);assert.equal(m,G.owners({...s}))
})
test('shallow-frozen city lists with changing pull are not identity cached',()=>{
 const c=city(51,2),s={world:{w:16,h:24},cities:Object.freeze([c]),rivals:[{cities:[city(52,4)]}]}
 const before=G.owners(s);c.pop=10;const after=G.owners(s)
 assert.notDeepEqual(before,after);assert.deepEqual(after,reference(s))
 const b=city(51,2),t={...s,cities:Object.freeze([Object.freeze(b)])}
 const old=G.owners(t);b.buildings.push('monument');const changed=G.owners(t)
 assert.deepEqual(changed,reference(t));assert.notEqual(old,changed)
})
test('matching candidate fingerprints never merge different faction assignments',()=>{
 // The same equally sized claims with exchanged faction IDs can collide
 // in a cheap candidate fingerprint. The full ownership map must decide.
 const a={world:{w:16,h:24},cities:[city(91)],rivals:[{cities:[city(201)]}]}
 const b={...a,cities:[city(201)],rivals:[{cities:[city(91)]}]}
 const first=G.owners(a),second=G.owners(b)
 assert.notDeepEqual(first,second);assert.deepEqual(first,reference(a));assert.deepEqual(second,reference(b))
 assert.equal(G.owners({...a}),first);assert.equal(G.owners({...b}),second)
 // Changing a distant single city's pull without changing the owned tiles
 // should still hand back the identical canonical map, not just equal data.
 const grown={...a,cities:[city(91,4)]}
 assert.deepEqual(reference(grown),reference(a));assert.equal(G.owners(grown),first)
})
