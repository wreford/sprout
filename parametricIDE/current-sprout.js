// Current (2/sprout) compiler and immutable cell semantics for CAD input.
// This is an input boundary, not a second CAD kernel. Data crosses to the existing
// feature builder only after the complete source evaluates successfully.
import * as C from '../2/sprout/compile.js';
import {files,library} from '../2/sprout/rings.js';
export const MARK='-- sprout-2';
export const currentSource=s=>/^\s*-- sprout-2(?:\s|$)/.test(s);
let runtime, pending;
export function loadCurrent(read=async file=>{const res=await fetch(new URL('../2/sprout/'+file,import.meta.url));if(!res.ok)throw Error('Current Sprout unavailable: '+file);return res.text()}){
 if(runtime)return Promise.resolve(runtime);
 return pending??=(async()=>{const text=Object.fromEntries(await Promise.all(files().map(async file=>[file,await read(file)])));const {up}=library(C,file=>text[file]);const vocabulary=C.exec(C.load(WORDS,'xtrud-current-words'),up).cell;return runtime=C.scope(vocabulary,up)})().catch(e=>{pending=null;throw e});
}
// These are data constructors in the current language. The full kernel's other
// feature records can be written directly; no legacy source string is generated.
const WORDS=`reference : [name | [reference : name]]
part : [name features | [part : name, features : features]]
rect : [width height at : [0, 0] | [pieces : [[kind : "rect", width : width, height : height, at : at, cut : false]]]]
circle : [radius at : [0, 0] | [pieces : [[kind : "circle", radius : radius, at : at, cut : false]]]]
top : [plane : "top", offset : 0]
front : [plane : "front", offset : 0]
side : [plane : "right", offset : 0]
extrude : [shape depth on : top, centred : false, reverse : false | [feature : "extrude", shape : shape, depth : depth, on : on, centred : centred, reverse : reverse]]
cut : [shape depth : "through", on : top, centred : false, reverse : false | [feature : "cut", shape : shape, depth : depth, on : on, centred : centred, reverse : reverse]]
poly : [points | [pieces : [[kind : "poly", points : points, cut : false]]]]
profile : [drawn | [pieces : [[kind : "profile", drawn : drawn, cut : false]]]]
point : [x y fixed : false | [geometry : "point", px : x, py : y, fixed : fixed]]
line : [from to | [geometry : "line", from : from, to : to]]
arc : [centre from to | [geometry : "arc", centre : centre, from : from, to : to]]
horizontal : [what | [rule : "horizontal", what : what]]
vertical : [what | [rule : "vertical", what : what]]
length : [line size | [rule : "length", a : line, size : size]]
distance : [a b size | [rule : "distance", a : a, b : b, size : size]]
across : [a b size | [rule : "hdistance", a : a, b : b, size : size]]
upward : [a b size | [rule : "vdistance", a : a, b : b, size : size]]
radius : [arc size | [rule : "radius", a : arc, size : size]]
equal : [a b | [rule : "equal", a : a, b : b]]
parallel : [a b | [rule : "parallel", a : a, b : b]]
perpendicular : [a b | [rule : "perpendicular", a : a, b : b]]
tangent : [line arc | [rule : "tangent", a : line, b : arc]]
same : [a b | [rule : "coincident", a : a, b : b]]
section : [shape on | [shape : shape, on : on]]
hole : [at diameter on : top, depth : "through", counterbore : false | [feature : "hole", at : at, diameter : diameter, on : on, depth : depth, counterbore : counterbore]]
fillet : [edges radius | [feature : "fillet", edges : edges, size : radius]]
chamfer : [edges size | [feature : "chamfer", edges : edges, size : size]]
revolve : [shape angle : 360, on : front, axis : "v" | [feature : "revolve", shape : shape, angle : angle, on : on, axis : axis, cut : false]]
loft : [sections | [feature : "loft", sections : sections]]
shell : [thickness open : ["top"] | [feature : "shell", thickness : thickness, open : open]]
move-body : [by | [feature : "move-body", by : by]]
turn-body : [axis angle about : [0, 0, 0] | [feature : "turn-body", axis : axis, angle : angle, about : about]]
copy-body : [by count : 1 | [feature : "copy-body", by : by, count : count]]

`;
function data(v,up,depth=0,memo=new Map()){
 if(depth>80)throw Error('CAD data is nested too deeply');
 if(v==null||typeof v!=='object')return v;
 if(!C.isCell(v)||v.fn||v.host)throw Error('CAD input must resolve to a plain cell, not a callable word');
 const all=[...v.f], named=all.filter(([k])=>typeof k==='string'), numbered=all.filter(([k])=>typeof k==='number');
 if(memo.has(v))return memo.get(v);
 const value=k=>data(C.get(v,k,up),up,depth+1,memo);
 if(named.length&&numbered.length)throw Error('CAD inputs cannot contain mixed named and indexed fields');
 const out=named.length?{}:[];memo.set(v,out);if(named.length){for(const [k] of named)Object.defineProperty(out,k,{enumerable:true,value:value(k)});}else for(const [k] of numbered)out.push(value(k));
 return out;
}
export function evaluateCurrent(source){
 if(!runtime)throw Error('Current Sprout compiler is not ready');
 const def=C.load(source,'xtrud.sp'),cell=C.exec(def,runtime).cell,result=new Map(),memo=new Map();
 for(const [k] of cell.f){if(typeof k!=='string'||k.startsWith('#'))continue;const v=C.get(cell,k,runtime);if(v?.fn||v?.host)continue;result.set(k,data(v,runtime,0,memo))}
 return result;
}
export function inspectCurrent(source,expr){
 if(!runtime)throw Error('Current Sprout compiler is not ready');
 const file=C.exec(C.load(source,'xtrud.sp'),runtime).cell,up=C.scope(file,runtime),result=C.exec(C.load(expr,'inspect'),up).last,v=data(result,up);
 return {text:JSON.stringify(v),kind:Array.isArray(v)?'list':v&&typeof v==='object'?'record':typeof v,fields:v&&typeof v==='object'&&!Array.isArray(v)?Object.entries(v).map(([name,x])=>({name,text:JSON.stringify(x)})):[],items:Array.isArray(v)?v.map(x=>JSON.stringify(x)):[]};
}
export const referenceSource=name=>MARK+'\n-- Recorded SITE geometry reference. No parametric design intent.\nrecorded-shapes : reference '+JSON.stringify(name)+'\n';
