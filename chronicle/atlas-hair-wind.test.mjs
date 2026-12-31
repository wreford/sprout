import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {HAIR_ART,HAIR_FRAMES,HAIR_COLUMNS,HAIR_ROWS,HAIR_PERIOD,HAIR_TICK,hairWindCell,createAtlasHairLayer} from './atlas-hair-wind.js';
test('one bounded loop visits all genuine cropped cells and returns to neutral without subpixel sheet sliding',()=>{
 assert.equal(HAIR_FRAMES,HAIR_COLUMNS*HAIR_ROWS);const frames=Array.from({length:HAIR_FRAMES},(_,i)=>hairWindCell(i,192));assert.equal(new Set(frames.map(f=>f.x+':'+f.y)).size,24);assert.deepEqual(hairWindCell(24,192),frames[0]);assert.equal(HAIR_PERIOD,2400);assert.equal(HAIR_TICK,100);
 for(const art of Object.values(HAIR_ART)){const b=readFileSync(new URL('art/'+art.file,import.meta.url));assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');assert(b.length<100000)}
});
test('one tiny native raster and one idle-only timer, original map draws until art is decoded',()=>{
 let schedules=0,id=0;const children=[],all=[],timers=new Map(),events={},mediaEvents={},draws=[];
 const make=tag=>{const n={tag,style:{},dataset:{},children:[],attrs:{},setAttribute(k,v){this.attrs[k]=v},getContext:()=>({clearRect(){},drawImage(...args){draws.push(args)}})};all.push(n);return n};
 const win={setInterval(fn,t){assert.equal(t,100);timers.set(++id,fn);return id},clearInterval(k){timers.delete(k)}},doc={defaultView:win,hidden:false,createElement:make,addEventListener:(k,fn)=>events[k]=fn},canvas={ownerDocument:doc,insertAdjacentElement:(place,node)=>{assert.equal(place,'afterend');children.push(node)}},reduced={matches:false,addEventListener:(k,v)=>mediaEvents[k]=v},app={dataset:{screen:'orders'}},dialog={open:false};
 const layer=createAtlasHairLayer(canvas,()=>schedules++,{reduced,app,dialog});
 layer.begin();assert.equal(layer.show(15,20,40,80,3),false);layer.finish();assert.equal(children.length,1);const root=children[0],img=all[1];assert.equal(root.style.visibility,'hidden');assert.equal(root.style.pointerEvents,'none');assert.equal(root.attrs['aria-hidden'],'true');assert(img.src.includes('atlas-wind-base-v211.webp'));img.naturalWidth=1152;img.naturalHeight=768;img.onload();assert.equal(schedules,1);
 layer.begin();assert(layer.show(15,20,40,80,3));layer.finish();assert.equal(root.style.visibility,'visible');assert.equal(root.style.left,'20px');assert.equal(root.style.top,'40px');assert.deepEqual([root.width,root.height],[240,240]);assert.equal(timers.size,1);assert.deepEqual(draws[0].slice(1),[0,0,192,192,0,0,240,240]);
 [...timers.values()][0]();assert.equal(root.dataset.frame,'1');assert.deepEqual(draws.at(-1).slice(1),[192,0,192,192,0,0,240,240]);assert.equal(schedules,1);
 layer.begin();assert(layer.show(15,21,41,80,3));layer.finish();assert.equal(timers.size,1);assert.equal(schedules,1);
 // Leaving an unobstructed settled map draws the normal original figure.
 layer.begin();layer.finish();assert.equal(root.style.visibility,'hidden');assert.equal(timers.size,0);
 layer.begin();assert(layer.show(15,20,40,80,3));layer.finish();reduced.matches=true;mediaEvents.change();assert.equal(timers.size,0);layer.begin();assert(!layer.show(15,20,40,80,3));layer.finish();assert.equal(root.style.visibility,'hidden');
 reduced.matches=false;layer.begin();assert(layer.show(15,20,40,80,3));layer.finish();assert.equal(timers.size,1);
 layer.begin();assert(!layer.show(62,20,40,80,3));layer.finish();assert.equal(timers.size,0);const hat=all[2];assert(hat.src.endsWith('atlas-wind-hat-v211.webp'));hat.naturalWidth=1536;hat.naturalHeight=1024;hat.onload();assert.equal(schedules,2);
 layer.begin();assert(layer.show(62,20,40,80,3));layer.finish();assert.equal(timers.size,1);doc.hidden=true;events.visibilitychange();assert.equal(timers.size,0);
 assert(!layer.show(14,0,0,80));assert(!layer.show(15,0,0,30));assert(!layer.show(15,0,0,181));
});
