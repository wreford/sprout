// Native Schedule entry, seed to worker to user-view events, with a disposable DB.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {sqlite} from '../lab/lab.js';
import {seedRows,past} from '../demo/demo.js';
import * as E from './store-worker.js';
const q=await sqlite(),rows=seedRows(null);globalThis.onmessage=null;let messages=[];globalThis.postMessage=m=>messages.push(m);
const W=await import('./worker.js');await W.prepare(async u=>readFileSync(new URL(u),'utf8'),new q.oo1.DB(':memory:'));E.write(W.store(),{put:rows.map(([k,id,r,p])=>[k,id,JSON.stringify(r),p]),seed:true,past:past(rows)});
const source=readFileSync(new URL('../apps/schedule.sp',import.meta.url),'utf8'),before=W.store().selectValue('select count(*) from records'),beforeHistory=W.store().selectValue('select count(*) from changes');
function all(v,tag){return (!v||typeof v!=='object')?[]:[...(v.tag===tag?[v]:[]),...(v.$||[]).flatMap(x=>all(x,tag))]}
function latest(){const m=messages.findLast(x=>x.view);assert(m,messages.flatMap(x=>x.notes||[]).join('\n'));assert(!m.notes?.length,m.notes?.join('\n'));return m.view}
const t0=performance.now();await W.opened('schedule',source,'2027-04-19');const bars=all(latest(),'gantt')[0].rows;assert(bars.length>60);assert.equal(messages.flatMap(m=>m.notes||[]).length,0,'no retry/rollback messages before first complete chart');console.log('Full seed native Schedule',bars.length,'activities,',Math.round(performance.now()-t0),'ms including risk turns');
const target=bars.find(r=>r.id==='activity-hi-t2-structure');assert(target);assert(target.after.length);let t=performance.now();messages=[];await W.sent({on:'show',id:target.id});assert.equal(all(latest(),'gantt')[0].sel,target.id);console.log('Direct link selection',Math.round(performance.now()-t),'ms');
await W.sent({on:'logic-more'});const buttons=all(latest(),'button').filter(b=>b.on?.on==='logic-pick');assert(buttons.length>=target.after.length);const predecessor=buttons.find(b=>b.on.id===target.after[0][0]);assert(predecessor);assert(predecessor.text.includes('Predecessor · '+target.after[0][1].toUpperCase()));t=performance.now();await W.sent(predecessor.on);assert.equal(all(latest(),'gantt')[0].sel,predecessor.on.id);assert.equal(W.store().selectValue('select count(*) from records'),before);assert.equal(W.store().selectValue('select count(*) from changes'),beforeHistory);console.log('Exact relationship selection',Math.round(performance.now()-t),'ms; read-only, no new records');
