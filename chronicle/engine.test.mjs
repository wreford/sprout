import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createEngine,Arena,LRU,binding} from './engine.js'
import * as C from './sprout/compile.js'
import * as S from './sprout/core.js'
import {library} from './sprout/rings.js'
const texts=Object.fromEntries(['lib.sp','ext.sp','batteries.sp'].map(f=>[f,readFileSync(new URL('./sprout/'+f,import.meta.url),'utf8')]))
const src=readFileSync(new URL('game.sp',import.meta.url),'utf8')
const mk=async(source=src,options={})=>createEngine(source,{texts,...options})
test('step binding preserves left-to-right and legacy mode',()=>{
  for(const E of [S,C]){
    const up=library(E,f=>texts[f]).up
    for(const [code,expected] of [
      ['x : 2 + 3 * 4\nx',20],
      ['r : [a : 2, b : a * 3]\ns : r .. [a := 4]\n[r b, s b]',[6,12]],
      ['r : [a : 3]\nr a := r a + 4\nr a',7],
      ['x : 2\nx := x + 8 * 3\nx',30],
      ['f : [a b : 3 | a * b]\nf [4]',12]
    ]){binding.mode='step';assert.deepEqual(E.toJS(E.exec(E.load(code),up).last),expected)}
    binding.mode='legacy';assert.throws(()=>E.load('x : 2 + 3 * 4'),/takes one message/)
    assert.equal(E.exec(E.load('x : (2 + 3 * 4)\nx'),up).last,20)
  }
  binding.mode='step'
})
test('exact structural keys, subtree sharing, null, bound memory',()=>{
  const a=new Arena(1000),x=a.node({b:[1,2],a:{n:1},v:null}),y=a.node({v:null,a:{n:1},b:[1,2]})
  assert.equal(x,y);assert.equal(x.value.v,null);assert.ok(Object.isFrozen(x.value.b))
  const z=a.node({a:{n:1},b:[1,3],v:null});assert.equal(x.value.a,z.value.a);assert.notEqual(x.value.b,z.value.b)
  assert.notEqual(a.node(1).id,a.node('1').id);assert.notEqual(a.node(-0).id,a.node(0).id);assert.notEqual(a.node([1]).id,a.node({'1':1}).id)
  const c={};c.self=c;assert.throws(()=>a.node(c),/cycle/)
  for(let i=0;i<2000;i++)a.node({v:i});assert.ok(a.nodes.size<=1000)
})
test('dependency plans survive unrelated edits and invalidate actual transitive captures',async()=>{
  const source='factor : 2\nnoise : 10\nbase : [x | x * factor]\nf : [x | base x]\ng : [x | x + noise]'
  const e=await mk(source)
  assert.equal(e.run('f',5),10);assert.equal(e.run('g',5),15)
  let h=e.stats.hits;e.replaceSource(source.replace('noise : 10','noise : 20'))
  assert.equal(e.run('f',5),10);assert.equal(e.stats.hits,h+1);assert.equal(e.run('g',5),25)
  e.replaceSource(source.replace('factor : 2','factor : 3'))
  assert.equal(e.run('f',5),15);assert.equal(e.run('g',5),15)
  e.replaceSource(source);h=e.stats.hits;assert.equal(e.run('f',5),10);assert.equal(e.stats.hits,h+1)
})
test('effects not committed; unsafe rule refuses execution',async()=>{
  const e=await mk('f : [x | print x, x]')
  assert.throws(()=>e.run('f',4),/effect|print|loop/i);assert.equal(e.stats.hits,0)
})
test('all game rules identical to referee with varied inputs',async()=>{
 const fast=await mk(),slow=await mk(src,{reference:true,cache:false,aot:false})
 const fixtures=[]
 for(const terrain of ['grass','forest','hill','desert','water','tundra','mountain'])for(const res of ['','grain','fish','gems','ore'])for(const imp of ['','farm','mine','trade'])fixtures.push(['tile-yield',[terrain,res,imp,1]])
 for(let i=1;i<=20;i++){
   fixtures.push(['growth',[i*3,i,i%9+1]],['city-yield',[i,3,2,i%9+1,1,0,1,1,2]],['civic-score',[i%4+1,i,3,1,2]],['production',[i,7,25]],['rival-income',[i%5+1,i]],['border-pressure',[i%4,2,1]],['research-cost',i],['travel',['water',i%2===0,true]],['settlement-value',[i,4,3,i%6]],['adjacency-yield',[i,2,3,4,1,1,0,0]])
   if(src.includes('mega-yield :'))fixtures.push(['mega-yield',[i,3,2,5,1,0,1,1,0]])
 }
 for(const [word,input] of fixtures)assert.deepEqual(fast.run(word,input),slow.run(word,input),word+JSON.stringify(input))
 const before=fast.stats.hits
 for(const [word,input] of fixtures)fast.run(word,input)
 assert.equal(fast.stats.hits-before,fixtures.length)
 console.log('Game differential cases:',fixtures.length,'AOT:',fast.stats.aotReused,'compiled:',fast.stats.generatedJS)
})

test('flat tuple cache returns exact typed values, structural fallback and guarded changes',async()=>{
 const e=await mk('identity : [x | x]\nf : [a b | [a, b]]')
 assert.deepEqual(e.run('f',[1,'1']),[1,'1'])
 assert.deepEqual(e.run('f',['1',1]),['1',1])
 assert.deepEqual(e.run('f',[1,'1']),[1,'1']);assert.equal(e.stats.flatHits,1)
 const obj={a:1,b:[2,3]};assert.deepEqual(e.run('identity',obj),obj)
 assert.deepEqual(e.run('identity',{b:[2,3],a:1}),obj);assert.equal(e.stats.structuralHits,1)
 assert.deepEqual(e.run('identity',null),false)
 assert.equal(e.run('identity',false),false)
 const before=e.stats.hits;assert.equal(e.run('identity',false),false);assert.equal(e.stats.hits,before+1)
})

test('Sprout owns shared policy priorities and supports older snapshot source',async()=>{
 const e=await mk(),slow=await mk(src,{reference:true,cache:false,aot:false});
 const weights={balanced:[0,3,3,3,3,3,3],military:[18,2,9,3,1,0,1],growth:[0,12,3,1,4,1,2],industry:[0,2,14,4,2,4,6],science:[0,2,2,14,1,1,7],expansion:[0,4,3,2,15,1,2],commerce:[0,8,4,2,1,14,2],wonders:[0,1,7,7,2,1,15]};
 const cats=['military','growth','industry','science','expansion','commerce','wonders'];
 for(const [focus,row] of Object.entries(weights))for(let i=0;i<cats.length;i++){
   const args=[focus,cats[i],17];assert.equal(e.runPolicy('strategy-priority',args),17+row[i]);assert.equal(e.runPolicy('strategy-priority',args),slow.runPolicy('strategy-priority',args))
 }
 for(const key of ['warrior','archer','cavalry','scout','settler','builder','envoy','granary','workshop','library','canal','celestial'])for(const war of [false,true]){
   const kind=['granary','workshop','library'].includes(key)?'building':['canal','celestial'].includes(key)?'megaproject':'unit',args=[kind,key,war,3,1,0,0],base=kind==='megaproject'?22:kind==='building'?20:7;
   const wanted=base+(['warrior','archer','cavalry'].includes(key)?(war?28:13):0)+(key==='granary'?6:0)+(key==='workshop'?3:0)+(key==='settler'?16:0)+(key==='builder'?12:0);
   assert.equal(e.runPolicy('production-priority',args),wanted);assert.equal(slow.runPolicy('production-priority',args),wanted)
 }
 const legacy=src.split('-- The strategy cells')[0];e.replaceSource(legacy);assert.equal(e.source,legacy);assert.equal(e.runPolicy('strategy-priority',['military','military',17]),35);assert.throws(()=>e.run('strategy-priority',['military','military',17]),/unknown/);
 e.replaceSource(src.replace('priority + (strategy-weight [focus, category])','priority + (strategy-weight [focus, category]) + 5'));assert.equal(e.runPolicy('strategy-priority',['military','military',17]),40);assert(e.stats.policyCalls>50)
})

test('linked LRU preserves exact ordering, bounded eviction and clear',()=>{
 const c=new LRU(2);c.set('a',1);c.set('b',2);assert.equal(c.get('a'),1);c.set('c',3);
 assert.equal(c.get('b'),undefined);assert.equal(c.get('c'),3);c.set('a',10);c.set('d',4);
 assert.equal(c.get('c'),undefined);assert.equal(c.get('a'),10);assert.equal(c.size,2);
 c.clear();assert.equal(c.size,0);c.set('x',5);assert.equal(c.get('x'),5);const empty=new LRU(0);empty.set('x',1);assert.equal(empty.size,0);assert.equal(empty.get('x'),undefined)
});

test('numeric cache keys distinguish length, edges, and nonnumeric lookalikes',async()=>{
 const source='pair : [a b | [a,b]]\nsix : [a b c d e f | [a,b,c,d,e,f]]\none : [a | a]';
 const fast=await mk(source),direct=await mk(source,{cache:false});
 const pairs=[[0,0],[0,1],[1,0],[255,255],[256,0],[0,256],[0.5,1],[false,1],['0',1],[0,'1'],[-0,0],[-1,0],[]];
 const cases=pairs.filter(x=>x.length===2).map(x=>['pair',x]).concat([['six',[255,255,255,255,255,255]],['six',[0,0,0,0,0,1]],['six',[0,0,0,0,1,0]],['one',1]]);
 for(const [name,input] of cases)assert.deepEqual(fast.run(name,input),direct.run(name,input));
 const before=fast.stats.hits;
 for(const [name,input] of cases)assert.deepEqual(fast.run(name,input),direct.run(name,input));
 assert.equal(fast.stats.hits-before,cases.length);
});

test('compact cache and arena preserve stable saved content fingerprints across numeric and string boundaries',()=>{
 const a=new Arena()
 const fixtures=[
  [null,'42690c47e1caab7f'],[false,'59369aa4bd2ad064'],[true,'e25d6b1159398835'],
  [0,'345f5a68717a886c'],[-0,'96ddb46711bdd6c7'],[1,'f85cbd5d21fb7299'],
  ['1','47e68587dd79571b'],['\u0000','79447205aa21d285'],[[],'2c44e436400bf96a'],
  [[1,2],'edcbd20e016ac616'],[{a:[1,'x'],z:0},'fff64bc61850df16'],
  [[0,false,'0',1.3,-0,null],'b8a24137f4c70637']
 ]
 for(const [v,hash] of fixtures)assert.equal(a.node(v).hash,hash)
 assert.notEqual(a.node({k:'x',v:'y'}),a.node({'k\",[\"v':',xy]'}))
 const k=['x,1','],2','[','\ud800','["array",1]']
 for(const x of k)assert.notEqual(a.node(x),a.node([x]))
 assert.equal(a.node({v:1,b:['[1,2]']}),a.node({b:['[1,2]'],v:1}))
})

test('packed UTF-16 tuple cache is exact on signed boundaries, surrogates and fallback',async()=>{
 const source='pair : [a b | [a,b]]'
 const fast=await mk(source),direct=await mk(source,{cache:false})
 const cases=[[-32768,32767],[-32769,32768],[-1,0],[0,-1],[-0,0],[0,0],[22528,23552],[22528,23553],['\ud800','\udc00'],[null,false],[false,null],[1.25,1],[1,1.25],[1e21,-1e-7],['1,2',3],[1,'2,3']]
 for(const args of cases)assert.deepEqual(fast.run('pair',args),direct.run('pair',args))
 const hits=fast.stats.hits
 for(const args of cases)assert.deepEqual(fast.run('pair',args),direct.run('pair',args))
 assert.equal(fast.stats.hits-hits,cases.length)
 const sparse=Array(2);sparse[0]=1
 assert.throws(()=>fast.run('pair',sparse),/sparse/i)
 const custom=[1,2];custom.extra=3
 assert.throws(()=>fast.run('pair',custom),/custom/i)
})
