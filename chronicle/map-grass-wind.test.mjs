import test from 'node:test';
import assert from 'node:assert/strict';
import {grassPatches,grassBudget,grassFrames,grassMarkup,createGrassWindLayer} from './map-grass-wind.js';
const visible=Array.from({length:25},(_,i)=>i),seen=new Set(visible),r=45,pos=k=>[54+(k%5+Math.floor(k/5)%2*.5)*Math.sqrt(3)*r,57+Math.floor(k/5)*r*1.2],map=visible.map(()=>({terrain:'grass'})),input={visible,seen,map,pos,r,w:460,h:360,seed:824207};
test('sparse deterministic meadow patches fit wholly inside their charted hex and view',()=>{
 const p=grassPatches(input);assert.equal(p.length,grassBudget(460,360));assert.deepEqual(p,grassPatches({...input,visible:[...visible].reverse()}));
 for(const q of p){const [cx,cy]=pos(q.tile);for(const x of [q.box.x,q.box.x+q.box.w])for(const y of [q.box.y,q.box.y+q.box.h]){const dx=Math.abs(cx-x),dy=Math.abs(cy-y)/.8;assert(dx<Math.sqrt(3)*r/2);assert(dy<r-dx/Math.sqrt(3));}}
 assert.equal(grassBudget(393,700),4);assert.equal(grassBudget(320,568),2);assert.equal(grassBudget(1280,800),7);assert.deepEqual(grassPatches({...input,r:29}),[]);
});
test('fog never read, no river channel, resource, site, developed or occupied tile, no blocked geometry',()=>{
 const hidden=new Set(visible.filter(k=>k%2!==0)),obstacles=[{x:0,y:0,w:200,h:150}],excluded=new Set([2,4,6,8]);
 const m=map.map((t,k)=>k===10?{...t,resource:'wheat'}:k===12?{...t,site:'ruin'}:k===14?{...t,riverBank:1}:k===16?{...t,riverTo:20}:t);
 const proxy=new Proxy(m,{get(t,k){if(hidden.has(Number(k)))throw Error('fog terrain read');return t[k]}});
 const p=grassPatches({...input,map:proxy,seen:new Set(visible.filter(k=>!hidden.has(k))),obstacles,excluded});assert(p.length);
 for(const q of p){assert(!hidden.has(q.tile)&&!excluded.has(q.tile));assert(![10,12,16].includes(q.tile));for(const o of obstacles)assert(q.box.x>=o.x+o.w||q.box.x+q.box.w<=o.x||q.box.y>=o.y+o.h||q.box.y+q.box.h<=o.y)}
 assert.deepEqual(grassPatches({...input,obstacles:[{x:0,y:0,w:460,h:360}]}),[]);
});
test('every blade has fixed ground-root coordinates, only skew wind animation',()=>{
 const p=grassPatches(input)[0],frames=grassFrames(p);assert.equal(frames[0].transform,'skewX(0.00deg)');assert.deepEqual(frames[0].transform,frames.at(-1).transform);assert(frames.every(f=>/^skewX\([-\d.]+deg\)$/.test(f.transform)));assert(new Set([0,1,2].map(grassMarkup)).size===3);assert(grassMarkup(0).includes('M5 14'));assert(Math.tan(11*Math.PI/180)*32*.36<3);
});
test('layer reuses existing animation, hides and pauses without map draw callback',()=>{
 const anim=[],children=[];
 const make=()=>({style:{},dataset:{},attrs:{},setAttribute(k,v){this.attrs[k]=v},append(){},remove(){},animate(frames,opts){const a={frames,opts,state:'running',play(){this.state='running'},pause(){this.state='paused'},cancel(){this.state='cancelled'}};anim.push(a);return a}});
 const doc={hidden:false,defaultView:{Element:{prototype:{animate(){}}}},createElement:make,createElementNS:make};
 const canvas={ownerDocument:doc,insertAdjacentElement(_,n){children.push(n)}},p=grassPatches(input),reduced={matches:false},layer=createGrassWindLayer(canvas,{reduced});
 layer.show(p);assert.equal(children.length,1);assert.equal(anim.length,p.length);assert.equal(children[0].style.pointerEvents,'none');assert.equal(children[0].attrs['aria-hidden'],'true');layer.show(p);assert.equal(anim.length,p.length);
 reduced.matches=true;layer.show(p);assert(anim.every(a=>a.state==='paused'));assert.equal(children[0].style.visibility,'hidden');reduced.matches=false;layer.show(p);assert(anim.every(a=>a.state==='running'));layer.hide();assert(anim.every(a=>a.state==='paused'));
});
