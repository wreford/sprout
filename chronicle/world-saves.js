// Saves for large worlds. A long campaign repeats itself from turn to turn, so
// each distinct unit, city or list is written once and referred to after that.
// Lossless and in order: what is read back is the same data, key for key.
// Compact campaigns are still saved exactly as before.
const ROOM=3_600_000; // Characters. Browsers allow about five million for a site.
export const bigArchive=a=>!!a?.saga||!!a?.branches?.some(b=>b.history?.some(s=>s.world));
export function packValue(value){
 const shapes=[],shapeIds=new Map(),nodes=[],texts=new Map(),objects=new Map();
 function inner(v){return v!==null&&typeof v==='object'?[node(v)]:v===undefined?null:v}
 function node(v){
  let at=objects.get(v);if(at!==undefined)return at;let row;
  if(Array.isArray(v)){
   // Explored land is long runs of neighbouring tile numbers.
   let runs=v.length>8?['r']:null;for(let i=0;runs&&i<v.length;){if(!Number.isInteger(v[i])||v[i]<0||Object.is(v[i],-0)){runs=null;break}let n=1;while(i+n<v.length&&v[i+n]===v[i]+n)n++;runs.push(v[i],n);i+=n}
   row=runs&&runs.length<v.length?runs:['a',...v.map(inner)]
  }else{
   const keys=Object.keys(v).filter(k=>v[k]!==undefined),name=JSON.stringify(keys);let id=shapeIds.get(name);if(id===undefined){id=shapes.length;shapes.push(keys);shapeIds.set(name,id)}
   row=[id,...keys.map(k=>inner(v[k]))]
  }
  const text=JSON.stringify(row);at=texts.get(text);if(at===undefined){at=nodes.length;nodes.push(text);texts.set(text,at)}
  objects.set(v,at);return at
 }
 const root=inner(value);return '{"packed":1,"root":'+JSON.stringify(root)+',"shapes":'+JSON.stringify(shapes)+',"nodes":['+nodes.join(',')+']}'
}
export function unpackValue(p){
 if(p?.packed!==1||!Array.isArray(p.nodes)||!Array.isArray(p.shapes))throw Error('Unknown save format');
 const built=[],value=v=>Array.isArray(v)?built[v[0]]:v;
 for(const row of p.nodes){
  const [kind,...rest]=row;let v;
  if(kind==='r'){v=[];for(let i=0;i<rest.length;i+=2)for(let k=0;k<rest[i+1];k++)v.push(rest[i]+k)}
  else if(kind==='a')v=rest.map(value);
  else{const keys=p.shapes[kind];if(!keys)throw Error('Damaged save');v={};keys.forEach((k,i)=>Object.defineProperty(v,k,{value:value(rest[i]),enumerable:true,writable:true,configurable:true}))}
  built.push(Object.freeze(v))
 }
 return value(p.root)
}
// If a long history outgrows the device's room, the oldest turns go first. The
// present, and as much of every timeline as fits, is always kept.
function trimBook(book,keep){return {...book,branches:book.branches.map(b=>({...b,history:b.history.slice(-Math.max(1,keep))}))}}
function trimSaga(archive,keep){const a=trimBook(archive,keep);if(archive.saga)a.saga={...archive.saga,worlds:Object.fromEntries(Object.entries(archive.saga.worlds||{}).map(([id,book])=>[id,trimBook(book,keep)]))};return a}
export function saveText(archive,room=ROOM){
 if(!bigArchive(archive))return JSON.stringify(archive);
 for(let keep=100;;keep=Math.floor(keep*.6)){
  const text=packValue(keep>=100?archive:trimSaga(archive,keep));
  if(text.length<=room||keep<=1)return text
 }
}
export function readSave(text){const v=JSON.parse(text);return v?.packed?unpackValue(v):v}
