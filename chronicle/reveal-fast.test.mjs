import test from 'node:test'
import assert from 'node:assert/strict'
import {reveal} from './game-model.js'
import {geometryFor} from './world-geometry.js'
const geo=geometryFor(106,66),range=n=>Array.from({length:n},(_,i)=>i);
// The prior sorted merge, including the legacy canonicalization branch.
function prior(s,tile,r,geo){
 const list=s.explored,ring=geo.around(tile,r),out=[];let i=0,j=0,last=-1,fresh=false;
 for(let k=0;k<list.length;k++)if(list[k]<=last){s.explored=[...new Set([...list,...ring])].sort((a,b)=>a-b);return}else last=list[k];
 while(i<list.length||j<ring.length){
  if(j>=ring.length||i<list.length&&list[i]<ring[j])out.push(list[i++]);
  else{if(i<list.length&&list[i]===ring[j])i++;else fresh=true;out.push(ring[j++])}
 }
 if(fresh)s.explored=out
}
function compare(list,tile,r,geometry=geo){
 const a={explored:list},b={explored:list};prior(a,tile,r,geometry);reveal(b,tile,r,geometry);
 assert.deepEqual(b.explored,a.explored);
 assert.equal(b.explored===list,a.explored===list);
 return b.explored
}
test('large sorted immutable known rings return the same snapshot identity, fresh rings still merge exactly',()=>{
 const list=Object.freeze(range(4500)),known=geo.id(20,18),frontier=geo.id(80,42);
 for(let i=0;i<4;i++)assert.equal(compare(list,known,3),list);
 const next=compare(list,frontier,3);assert.notEqual(next,list);assert(next.length>list.length);
 assert.equal(list.length,4500);assert(Object.isFrozen(list));
 const frozen=Object.freeze(next);assert.equal(compare(frozen,frontier,3),frozen);
 assert.notEqual(compare(list,frontier,3),list);
 const edge=geo.id(105,65);assert.deepEqual(compare(frozen,edge,3),[...new Set([...frozen,...geo.around(edge,3)])].sort((a,b)=>a-b));
})
test('legacy unsorted or duplicate lists canonicalize even if the requested ring is already known',()=>{
 const list=range(4500);list[2]=1;[list[12],list[13]]=[list[13],list[12]];
 for(const frozen of [false,true]){
  const input=frozen?Object.freeze(list.slice()):list.slice(),known=geo.id(20,18);
  const result=compare(input,known,2);assert.notEqual(result,input);
  assert.deepEqual(result,[...new Set([...input,...geo.around(known,2)])].sort((a,b)=>a-b));
 }
})
test('small and mutable lists retain legacy behavior, and mutable changes are never cached',()=>{
 const small=Object.freeze(range(200)),compact=geometryFor(15,19);
 assert.equal(compare(small,compact.id(7,4),1,compact),small);
 const list=range(4500),known=geo.id(20,18);assert.equal(compare(list,known,3),list);
 list[2]=1;assert.notEqual(compare(list,known,3),list);
})
test('frozen accessors are not trusted as immutable tiles',()=>{
 const list=range(4500);let value=10;Object.defineProperty(list,10,{get:()=>value,enumerable:true,configurable:true});Object.freeze(list);
 const known=geo.id(20,18);assert.equal(compare(list,known,2),list);
 value=9;assert.notEqual(compare(list,known,2),list);
})
