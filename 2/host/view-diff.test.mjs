import assert from 'node:assert/strict';
import * as S from '../sprout/compile.js';
globalThis.onmessage=null;globalThis.postMessage=()=>{};
const {viewOf}=await import('./worker.js');
const make=(tag,kids=[],props={})=>{const v=S.fields({tag,...props});kids.forEach((child,i)=>S.define(v,i+1,child));return v};
// The previous renderer's positional identity protocol, including its recursive
// copy of an unchanged subtree. Compare the complete diff stream, not counts.
function old(v,at,was,now){if(!S.isCell(v)||!v.f.has('tag'))return S.toJS(v);const keep=(v,at)=>{now.set(at,v);for(let k=1;k<=S.count(v.f);k++)if(S.isCell(v.f.get(k).v))keep(v.f.get(k).v,at+'/'+k)};if(was.get(at)===v){keep(v,at);return {same:1}}now.set(at,v);const o={},n=S.count(v.f);for(const [k,f] of v.f)if(!(typeof k==='number'&&k<=n)&&'v' in f)o[k]=S.toJS(f.v);if(n)o.$=Array.from({length:n},(_,i)=>old(v.f.get(i+1).v,at+'/'+(i+1),was,now));return o}
const a=make('label',[],{text:'A'}),b=make('label',[],{text:'B'}),untagged=S.fromJS([1,{text:'raw'}]),sub=make('row',[a,untagged,b]),root=make('column',[sub,make('label',[],{text:'tail'})]),swap=make('row',[b,untagged,a]),diff=make('row',[a,untagged,make('label',[],{text:'B2'})]);
let maps=[new Map(),new Map()];for(const v of [root,root,make('column',[sub,b]),make('column',[diff,b]),make('column',[swap,b]),make('column',[sub,a]),make('column',[]),root]){const fresh=[new Map(),new Map()];assert.deepEqual(viewOf(v,'',maps[1],fresh[1]),old(v,'',maps[0],fresh[0]));maps=fresh}
// Independent time bar cache, with a reset (e.g. when going back in time).
const n=new Map();assert.deepEqual(viewOf(a,'time',new Map(),n),{tag:'label',text:'A'});assert.deepEqual(viewOf(a,'time',n,new Map()),{same:1});assert.deepEqual(viewOf(a,'',n,new Map()),{tag:'label',text:'A'});
const rows=Array.from({length:6000},(_,i)=>make('row',[make('label',[],{text:'row '+i}),make('button',[],{text:'Open',on:S.fromJS({on:'show',id:'r'+i})})]));
const list=make('column',rows),big=make('column',[list,a]),next=make('column',[list,b]),fn=[old,viewOf],med=x=>x.sort((a,b)=>a-b)[x.length>>1];
const first=[[],[]],again=[[],[]],changed=[[],[]];for(let i=0;i<15;i++)for(const j of (i%2?[0,1]:[1,0])){let p=new Map(),t=performance.now();fn[j](big,'',new Map(),p);first[j].push(performance.now()-t);let q=new Map();t=performance.now();assert.deepEqual(fn[j](big,'',p,q),{same:1});again[j].push(performance.now()-t);t=performance.now();assert.deepEqual(fn[j](next,'',q,new Map()),{tag:'column',$:[{same:1},{tag:'label',text:'B'}]});changed[j].push(performance.now()-t)}
console.log('18,003-node full serialization, old/new ms:',first.map(med).map(x=>x.toFixed(3)).join(' → '));console.log('Unchanged tree, old/new ms:',again.map(med).map(x=>x.toFixed(3)).join(' → '));console.log('One label changed, large subtree unchanged, old/new ms:',changed.map(med).map(x=>x.toFixed(3)).join(' → '));
console.log('Exact positional view diffs, repeated unchanged tree, nested changes, reorder, removal and time cache reset passed.');
