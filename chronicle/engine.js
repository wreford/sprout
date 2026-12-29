// Chronicle's experimental cache layer on the actual TaskIAP Sprout compiler.
// This API is for closed, deterministic, JSON-data-only rules. No effect memoization.
import * as C from './sprout/compile.js'
import * as S from './sprout/core.js'
import {library, files} from './sprout/rings.js'
import {binding} from './sprout/read.js'
export {binding}
const now=()=>performance.now()
const has=(x,k)=>Object.prototype.hasOwnProperty.call(x,k)
const NEGATIVE_ZERO=Symbol('negative zero')
function digest(s){
  let a=2166136261,b=0x9e3779b9;
  for(let i=0;i<s.length;i++){let c=s.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b^c,2246822519)}
  return (a>>>0).toString(16).padStart(8,'0')+(b>>>0).toString(16).padStart(8,'0')
}
// Stable map entries avoid delete/reinsert churn on the overwhelmingly hot hit path.
export class LRU {
  constructor(limit) {
    this.limit = limit; this.map = new Map()
    this.root = {}; this.root.prev = this.root.next = this.root
  }
  unlink(n) { n.prev.next = n.next; n.next.prev = n.prev }
  front(n) {
    n.prev = this.root; n.next = this.root.next
    n.next.prev = n; this.root.next = n
  }
  touch(n) { if (n.prev !== this.root) { this.unlink(n); this.front(n) } }
  get(k) {
    const n = this.map.get(k)
    if (n) { this.touch(n); return n.value }
  }
  set(k,value) {
    let n = this.map.get(k)
    if (n) { n.value = value; this.touch(n); return }
    n = {key:k,value}; this.map.set(k,n); this.front(n)
    if (this.map.size > this.limit) {
      const last = this.root.prev; this.unlink(last); this.map.delete(last.key)
    }
  }
  clear() { this.map.clear(); this.root.prev = this.root.next = this.root }
  get size() { return this.map.size }
}
// Content addressing: subtree signatures contain canonically ordered keys and child identity.
// Full signature is the actual lookup key; digest is only a display fingerprint, never authority.
// Fresh IDs cannot collide even if a previous intern entry has been evicted.
export class Arena{
  constructor(limit=24000){this.nodes=new LRU(limit);this.shapes=new LRU(4096);this.owned=new WeakMap();this.serial=0;this.reused=0;this.created=0}
  node(x,seen=new WeakSet(),depth=0){
    if(depth>100)throw Error('Snapshot nesting exceeds 100')
    if(x!==null&&typeof x==='object'){
      let old=this.owned.get(x);if(old){this.reused++;return old}
      if(seen.has(x))throw Error('Snapshot contains a cycle')
      seen.add(x)
      const arr=Array.isArray(x)
      if(!arr&&Object.getPrototypeOf(x)!==Object.prototype&&Object.getPrototypeOf(x)!==null)throw Error('Only plain data in snapshots')
      if(arr&&Object.keys(x).length!==x.length)throw Error('Sparse or custom array fields')
      const ks=arr?null:Object.keys(x).sort()
      if(ks?.some(k=>k==='__proto__'||k==='constructor'||k==='prototype'))throw Error('Reserved object key')
      const length=arr?x.length:ks.length,cs=new Array(length)
      for(let i=0;i<length;i++)cs[i]=this.node(x[arr?i:ks[i]],seen,depth+1)
      seen.delete(x)
      const shape=arr?'["array",'+length+']':JSON.stringify(['object',ks])
      if(!this.shapes.get(shape))this.shapes.set(shape,{id:++this.serial,hash:digest(shape)})
      // Internal identity uses the closed JSON shape, followed by decimal IDs
      // separated by commas. Public content fingerprints retain their original
      // canonical JSON encoding (old saves and rule versions depend on that).
      let sig=shape
      for(let i=0;i<length;i++)sig+=','+cs[i].id
      old=this.nodes.get(sig)
      if(old){this.reused++;return old}
      const value=arr?cs.map(n=>n.value):Object.fromEntries(ks.map((k,i)=>[k,cs[i].value]))
      Object.freeze(value)
      const n={id:++this.serial,value,children:cs,keys:ks??Array.from({length},(_,i)=>String(i)),arr,hash:digest(JSON.stringify([shape,cs.map(c=>c.hash)])),sprout:undefined}
      this.owned.set(value,n);this.nodes.set(sig,n);this.created++;return n
    }
    if(x===undefined)throw Error('Undefined is not a snapshot value')
    if(typeof x==='number'&&!Number.isFinite(x))throw Error('Non-finite number in snapshot')
    if(x!==null&&!['number','string','boolean'].includes(typeof x))throw Error('Unsupported snapshot value')
    // Primitive Map keys avoid serializing numbers and booleans; strings have
    // a tag to stay disjoint from structural signatures. Negative zero is
    // distinct even though JavaScript Map treats +0 and -0 as equal.
    const negativeZero=Object.is(x,-0),type=typeof x,sig=negativeZero?NEGATIVE_ZERO:type==='string'?'s'+x:x
    let n=this.nodes.get(sig)
    if(n){this.reused++;return n}
    n={id:++this.serial,value:x,hash:digest(JSON.stringify([type,negativeZero?'-0':x])),sprout:x===null?false:x,primitive:true}
    this.nodes.set(sig,n);this.created++;return n
  }
  // Host marshaling shares the actual compiled Sprout Fields for identical data subtrees.
  // Sprout copies fields before modification; versioned original arguments remain immutable.
  toSprout(n){
    if(n.primitive)return n.sprout
    if(n.sprout!==undefined)return n.sprout
    const cs=n.children.map(c=>({v:this.toSprout(c)}))
    let f
    if(n.arr)f=new C.Fields(cs)
    else {
      const m=new Map();let a=[]
      for(let i=0;i<n.keys.length;i++){
        if(n.keys[i]==='$'){
          const child=n.children[i]
          if(!child.arr)throw Error('Mixed cell $ must contain an array')
          a=child.children.map(c=>({v:this.toSprout(c)}))
        }else m.set(n.keys[i],cs[i])
      }
      f=new C.Fields(a,a.length,m.size?m:null)
    }
    return n.sprout={f}
  }
}
// Real legacy and experimental parser share evaluator and compiler. Direct browser/Node loading.
async function ringTexts(){
  if(typeof process!=='undefined'&&process.versions?.node){
    const fs=await import('node:fs/promises')
    return Object.fromEntries(await Promise.all(files().map(async f=>[f,await fs.readFile(new URL('./sprout/'+f,import.meta.url),'utf8')])))
  }
  return Object.fromEntries(await Promise.all(files().map(async f=>{
    const r=await fetch(new URL('./sprout/'+f,import.meta.url));if(!r.ok)throw Error('Missing Sprout library '+f)
    return [f,await r.text()]
  })))
}
export async function createEngine(source,options={}){
  const E=options.reference?S:C
  const [texts,aot]=await Promise.all([options.texts||ringTexts(),E===C&&options.aot!==false?import('./game-aot.js?v=99-settlers-arrive-20261229'):null])
  if(aot)C.registerAot(aot.default)
  const startAot={...C.aotStats}
  const rings=library(E,f=>texts[f])
  let current,cache=new LRU(options.cacheLimit||8192),arena=new Arena(options.nodeLimit||48000)
  let calls=0,hits=0,misses=0,runtimeMs=0,preparingMs=0,inputReuse=0,version=0
  const registry=new Map(),plans=new LRU(4096)
  let planSerial=0,planReuses=0
  // Exact source slices, not cosmetic hashes. If a module cannot be shown to have
  // a fixed top-level environment, fall back to an isolated version key.
  function signatures(ast,src){
    const defs=new Map(),refs=new Map(),out=new Map()
    let closed=true
    function visit(terms,into){
      for(const t of terms){
        if(t.w!==undefined)into.add(t.w)
        if(t.c){for(const i of t.c.inputs)if(i.dflt)visit(i.dflt,into);for(const i of t.c.items)visit(i.chain,into)}
        if(t.bang)visit([t.bang],into)
        if(t.parts)for(let i=1;i<t.parts.length;i+=2)visit(t.parts[i],into)
      }
    }
    for(const it of ast.items){
      if(it.name===undefined||it.change||defs.has(it.name)){closed=false;continue}
      defs.set(it.name,it.text);const r=new Set();visit(it.chain,r);refs.set(it.name,r)
    }
    const kindNames=[...defs.keys()].filter(k=>String(k).startsWith('literal-'))
    for(const word of ast.pure||[]){
      const marked=new Set()
      function walk(k){if(marked.has(k)||!defs.has(k))return;marked.add(k);for(const w of refs.get(k))walk(w)}
      walk(word);kindNames.forEach(walk)
      const key=closed?JSON.stringify([...marked].sort().map(k=>[k,defs.get(k)])):JSON.stringify([src,word])
      let id=plans.get(key);if(id===undefined){id=++planSerial;plans.set(key,id)}else planReuses++
      out.set(word,id)
    }
    return out
  }
  function prepare(src){
    const start=now(), prior=binding.mode;binding.mode=options.binding||'step'
    try{
      const ast=E.load(src,'chronicle.sp')
      const oldLog=E.hooks.log;E.hooks.log=()=>{throw Error('Print effect forbidden in rule module')}
      // Every top-level rule is closed over the same immutable source module.
      // Reject host effects at runtime, even if an indirect call hides them.
      let mod;try{mod=E.exec(ast,rings.up,{effect:e=>{throw Error('Effects forbidden in cached rules: '+e.effect)}}).cell}finally{E.hooks.log=oldLog}
      const scope=E.scope(mod,rings.up)
      const pure=new Set(ast.pure||[])
      preparingMs+=now()-start
      const moduleVersion=++version,rulePlans=signatures(ast,src);
      // The dependency plan is immutable for this module. Precompute the
      // complete cache namespace once rather than rebuilding it on every send.
      const prefixes=new Map([...pure].map(word=>[word,(rulePlans.get(word)||('v'+moduleVersion))+':'+word+':']));
      return {src,mod,scope,pure,prefixes,version:moduleVersion,functions:new Map()}
    }finally{binding.mode=prior}
  }
  current=prepare(source);registry.set(source,current);const baseModule=current;let policyCalls=0;
  // Hot-path fast cache key for flat plain scalar messages, without recursively
  // allocating Merkle nodes or marshaling to Sprout. Object/closure-like messages
  // still use the structurally interned path; -0, non-finite, holes never fast-key.
  let flatHits=0,structuralHits=0
  const scalar=x=>x===null||typeof x==='string'||typeof x==='boolean'||typeof x==='number'&&Number.isFinite(x)&&!Object.is(x,-0)
  function tupleKey(x){
    if(scalar(x))return 's'+(typeof x==='string'?JSON.stringify(x):x)
    if(!Array.isArray(x)||Object.getPrototypeOf(x)!==Array.prototype||'toJSON' in x||x.length>32||Object.keys(x).length!==x.length)return null
    // Most economy and combat rules take small signed integer tuples.
    // One UTF-16 code unit per integer is an exact, variable-length key;
    // 65536 possible values cannot collide with the JSON fallback.
    let packed='i'
    for(let i=0;i<x.length;i++){
      const v=x[i]
      if(!has(x,i)||!scalar(v))return null
      if(packed!==null){
        if(Number.isInteger(v)&&v>=-32768&&v<=32767)packed+=String.fromCharCode(v<0?32767-v:v)
        else packed=null
      }
    }
    return packed??('a'+JSON.stringify(x))
  }
  function run(word,args,module=current){
    if(typeof word!=='string')throw Error('Rule name required')
    const prefix=module.prefixes.get(word)
    if(prefix===undefined)throw Error('Rule must be pure: effectful or unknown word '+word)
    calls++
    const canCache=options.cache!==false
    const flat=canCache&&options.flat!==false?tupleKey(args):null
    let node,key
    if(flat!==null){
      key=prefix+flat
      const hit=cache.get(key);if(hit!==undefined){hits++;flatHits++;return hit.value}
    }else{
      node=arena.node(args);key=prefix+'n'+node.id
      if(canCache){const hit=cache.get(key);if(hit!==undefined){hits++;structuralHits++;return hit.value}}
    }
    node??=arena.node(args)
    misses++
    const start=now()
    let fn=module.functions.get(word)
    if(!fn){fn=E.get(module.mod,word,rings.up);if(!fn?.fn)throw Error('Not a Sprout rule: '+word);module.functions.set(word,fn)}
    let message
    if(E===C&&options.cache!==false){if(node.sprout!==undefined)inputReuse++;message=arena.toSprout(node)}
    else message=E.fromJS(node.value)
    // Each call is a new actual Sprout turn. Never cache effectful computations.
    E.turn()
    let result,val;const log=E.hooks.log;E.hooks.log=()=>{throw Error('Print effect forbidden in cached rules')}
    try{result=E.call(fn,message,module.scope,e=>{throw Error('Effects forbidden in cached rules: '+e.effect)});val=E.toJS(result)}
    finally{runtimeMs+=now()-start;E.hooks.log=log}
    if(val===null&&typeof result==='object'&&!E.isCell(result))throw Error('Rules must return plain values')
    const output=arena.node(val)
    if(canCache && fn.fn.pure)cache.set(key,output)
    return output.value
  }
  return {
    run(word,args){return run(word,args)},
    // Added policy words remain available to snapshots with older saved rule sources.
    // Existing rules always retain the snapshot’s own definition.
    runPolicy(word,args){policyCalls++;return run(word,args,current.pure.has(word)?current:baseModule)},
    intern(x){return arena.node(x).value},
    hash(x){return arena.node(x).hash},
    replaceSource(src){
      if(src===current.src)return
      // Dependency signatures protect capture changes. Switching back to an existing exact module
      // reuses its code, cached rule results, and data without stale-world execution.
      const next=registry.get(src)||prepare(src)
      if(!registry.has(src)){if(registry.size>=16)registry.delete(registry.keys().next().value);registry.set(src,next)}
      current=next
    },
    get source(){return current.src},
    clear(){cache.clear();calls=policyCalls=hits=misses=runtimeMs=inputReuse=flatHits=structuralHits=0},
    get stats(){return {calls,policyCalls,hits,misses,flatHits,structuralHits,cacheSize:cache.size,aotReused:C.aotStats.reused-startAot.reused,generatedJS:C.aotStats.compiled-startAot.compiled,dependencyPlans:plans.size,planReuses,nodes:arena.nodes.size,shapeCount:arena.shapes.size,inputReuse,runtimeMs,preparingMs,internHits:arena.reused,internCreated:arena.created,ruleVersions:registry.size,version:current.version}}
  }
}
