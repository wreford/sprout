import assert from 'node:assert/strict';
import {read,exposure,meets,visibleActs,ringAt,ringLayout,draw,table} from './weather-years.js';
import {weatherYears,maskOf} from '../../engine/fmc.js';
import {dayOf,weekday} from '../../engine/time.js';
import {store} from './lab.js';
const t=performance.now(),fixture=await read(),direct=performance.now()-t;
const s=performance.now(),{db}=await store(),legacy=performance.now()-s;
try{for(const k of ['projects','activities'])assert.deepEqual(fixture[k],db.selectObjects('select id,data from records where kind=? order by pos',[k]).map(x=>({...JSON.parse(x.data),id:x.id})));}finally{db.close()}
const years=weatherYears(),project=fixture.projects[0],all=meets(fixture.activities,project.id,years);assert.equal(all.length,23);
function brute(a,y){let n=0,w=0;for(let d=dayOf(a.start);d<=dayOf(a.finish);d++)if(weekday(d)%6){w++;const t=new Date(d*864e5),doy=Math.round((t-Date.UTC(t.getUTCFullYear(),0,1))/864e5);if(y[doy]&maskOf(a.weather))n++}return [n,w]}
for(const a of all)for(let i=0;i<years.length;i++){const [n,w]=brute(a,years[i]);assert.equal(a.met[i],n);assert.equal(a.working,w)}
const a={id:'test',project:'p',name:'Multi weather <test>',weather:'wind, cold',start:'2027-12-30',finish:'2028-01-03'};
const bad={...a,id:'bad',start:'2027-02-30'},rev={...a,id:'reverse',start:'2028-01-04'};
const Y=[new Uint8Array(366).fill(5),new Uint8Array(366).fill(0)];
const r=exposure([a,bad,rev],'p',Y);assert.deepEqual(r.excluded.map(a=>a.id),['bad','reverse']);
assert.equal(r.acts[0].working,3);assert.deepEqual(r.acts[0].met,[3,0]);assert.equal(r.acts[0].median,1.5);assert.equal(r.acts[0].share,.5);
const filtered=visibleActs(all,'cold','share');assert.ok(filtered.every(x=>x.kinds.includes('cold')));assert.ok(filtered.every((x,i)=>!i||x.share<=filtered[i-1].share));
const layout=ringLayout(320,30);assert.ok(layout.ring>3);assert.equal(ringAt(320,160+layout.inner+.5*layout.ring,160,30),0);assert.equal(ringAt(320,160,160,30),-1);
assert.match(table(r.acts,{title:'p'},'test',0),/Year 1/);assert.match(table(r.acts,{title:'p'},'test'),/&lt;test&gt;/);assert.match(table(r.acts,{title:'p'},'test'),/aria-pressed="true"/);
globalThis.document={documentElement:{}};globalThis.devicePixelRatio=3;globalThis.getComputedStyle=()=>({getPropertyValue:k=>k});
let strokes=0;const g=new Proxy({}, {get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});g.stroke=()=>{strokes++};
const canvas={parentElement:{clientWidth:320},style:{},getContext:()=>g};
draw(canvas,all[0],years,2);assert.equal(canvas.width,640,'bounded rendering pixel ratio');assert.equal(canvas.style.width,'320px');assert.ok(strokes<=135,'batched colour strokes, not a draw call per weather day');
console.log(`Weather: compact fixture parity (direct ${direct.toFixed(1)}ms; old SQLite initialization ${legacy.toFixed(1)}ms), 23 × 30 exact weekday counts, leap/crossover and overlap, invalid dates, filters, table escaping, ring hits and batched chart drawing pass.`);
