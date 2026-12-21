// Actual native app entry points against the complete seeded Harbour store.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {sqlite} from '../lab/lab.js';
import {seedRows,past} from '../demo/demo.js';
import * as E from './store-worker.js';
const sq=await sqlite(),rows=seedRows(null);globalThis.onmessage=null;let messages=[];globalThis.postMessage=m=>messages.push(m);
const W=await import('./worker.js');await W.prepare(async u=>readFileSync(new URL(u),'utf8'),new sq.oo1.DB(':memory:'));E.write(W.store(),{put:rows.map(([k,id,r,p])=>[k,id,JSON.stringify(r),p]),seed:true,past:past(rows)});
const source=name=>readFileSync(new URL('../apps/'+name+'.sp',import.meta.url),'utf8'),before=W.store().selectValue('select count(*) from records');
function all(v,tag){return (!v||typeof v!=='object')?[]:[...(v.tag===tag?[v]:[]),...(v.$||[]).flatMap(x=>all(x,tag))]}
function latest(){const m=messages.findLast(x=>x.view);assert(m,messages.flatMap(x=>x.notes||[]).join('\n'));assert(!m.notes?.length,m.notes?.join('\n'));return m.view}
const t0=performance.now();await W.opened('home',source('home'),'2027-04-19');
const views=messages.flatMap(m=>all(m.view,'home-site'));assert(views.length);assert.equal(views[0].items.length,23);assert.equal(views[0].context.length,0,'first paint is not blocked by work-link query');
const contexts=views.filter(v=>v.context?.length===23);assert(contexts.length);const t2=contexts.at(-1).context.find(f=>f.element==='hi-tower-t2');
assert.equal(t2.activity.id,'activity-hi-t2-structure');assert.equal(t2.package.id,'installation-work-package-hi-towers-2.1.02');assert.equal(t2.activity.pct,55);console.log('Harbour dashboard first paint and 23 native work contexts; full seed elapsed ms',Math.round(performance.now()-t0));
messages=[];await W.opened('site',source('site'),'2027-04-19');messages=[];await W.sent({on:'show',id:'hi-tower-t2'});
const urls=all(latest(),'link').map(x=>x.go);
assert(urls.includes('schedule.html?project=harbour-island&show=activity-hi-t2-structure'));assert(urls.includes('path.html?project=harbour-island&show=activity-hi-t2-structure'));assert(urls.includes('pack.html?project=harbour-island&type=IWP&show=installation-work-package-hi-towers-2.1.02'));
messages=[];await W.sent({on:'show',id:'hi-harbour'});assert(all(latest(),'link').some(x=>x.go.includes('object=hi-harbour')));
assert.equal(W.store().selectValue('select count(*) from records'),before);
console.log('Exact SITE Schedule/PATH/PACK and geometry-only Inspect links; source records unchanged.');
