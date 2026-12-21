import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {sqlite} from '../lab/lab.js';
import {seedRows,past} from '../demo/demo.js';
import * as E from './store-worker.js';
const q=await sqlite(),rows=seedRows(null);globalThis.onmessage=null;let messages=[];globalThis.postMessage=m=>messages.push(m);
const W=await import('./worker.js');await W.prepare(async u=>readFileSync(new URL(u),'utf8'),new q.oo1.DB(':memory:'));E.write(W.store(),{put:rows.map(([k,id,r,p])=>[k,id,JSON.stringify(r),p]),seed:true,past:past(rows)});
const source=readFileSync(new URL('../apps/rentals.sp',import.meta.url),'utf8'),before=W.store().selectValue('select count(*) from records'),history=W.store().selectValue('select count(*) from changes');
function all(v,tag){return (!v||typeof v!=='object')?[]:[...(v.tag===tag?[v]:[]),...(v.$||[]).flatMap(x=>all(x,tag))]}
function view(){const m=messages.findLast(x=>x.view);assert(m,messages.flatMap(x=>x.notes||[]).join('\n'));assert(!m.notes?.length,m.notes?.join('\n'));return m.view}
let t=performance.now();await W.opened('rentals',source,'2027-04-19');const labels=all(view(),'label'),text=JSON.stringify(view());assert(text.includes('Floating crane'));assert(text.includes('Linked work through 27AUG2027'));assert(text.includes('not a recalculated CPM'));assert.equal(messages.flatMap(m=>m.notes||[]).length,0);console.log('Full seeded rental view',Math.round(performance.now()-t),'ms, assets and actual linked dates');
messages=[];await W.sent({on:'inspect',id:'fleet-hi-01'});const urls=all(view(),'link').map(x=>x.go);assert(urls.includes('schedule.html?project=harbour-island&show=activity-hi-tunnel-tube'));assert(urls.includes('fleet.html?project=harbour-island&show=fleet-hi-01'));assert(!urls.some(u=>u.includes('activity-hi-t2-structure')));assert.equal(W.store().selectValue('select count(*) from records'),before);assert.equal(W.store().selectValue('select count(*) from changes'),history);console.log('Floating crane drills to exact fleet/schedule records; view does not change records.');
