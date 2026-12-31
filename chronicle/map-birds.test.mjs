import test from 'node:test';
import assert from 'node:assert/strict';
import {birdFlightSample,birdFlightFrames,createBirdLayer,BIRDS_PER_FLOCK,BIRD_HORIZONTAL_PAD,BIRD_VERTICAL_PAD} from './map-birds.js';
const r=40,row=7,SQ=Math.sqrt(3),tiles=Array.from({length:row*3},(_,i)=>i),pos=k=>[35+(k%row+(Math.floor(k/row)%2)*.5)*SQ*r,65+Math.floor(k/row)*r*1.2],map=tiles.map(k=>({terrain:k<row?'water':'grass'}));
const input={visible:tiles,seen:new Set(tiles),map,pos,r,w:455,h:330,seed:824201};
test('a bounded deterministic flight reserves the entire flock inside charted habitat and clear raster lanes',()=>{
 const obstacles=[{x:160,y:22,w:95,h:75},{x:5,y:100,w:110,h:55},{x:275,y:155,w:115,h:75}],result=birdFlightSample({...input,obstacles});assert(result);
 const x=Math.min(result.start,result.end)-BIRD_HORIZONTAL_PAD,y=result.y-BIRD_VERTICAL_PAD,w=Math.abs(result.start-result.end)+2*BIRD_HORIZONTAL_PAD,h=2*BIRD_VERTICAL_PAD;
 assert(x>=0&&x+w<=input.w);assert(y>=0&&y+h<=input.h);assert(w<=270+2*BIRD_HORIZONTAL_PAD);
 for(const o of obstacles)assert(!(x<o.x+o.w&&x+w>o.x&&y<o.y+o.h&&y+h>o.y));
 assert(result.flight>=4600&&result.flight<=11200);assert(result.cycle-result.flight>=11800);assert(result.scale>=8&&result.scale<=12);
 assert.deepEqual(birdFlightSample({...input,visible:[...tiles].reverse(),obstacles}),result);
 // Every sampled point in the reserved strip is actually inside at least
 // one known projected hex, rather than floating over an unknown gap.
 for(let i=x;i<x+w;i+=2)for(let j=y;j<y+h;j+=2)assert(tiles.some(k=>{const [cx,cy]=pos(k),dx=Math.abs(cx-i),dy=Math.abs(cy-j)/.8;return dx<=SQ*r/2+.051&&dy<=r-dx/SQ+.051}));
 const unknown=tiles.filter(k=>k%row!==2),hidden=new Proxy(map,{get(t,k){if(String(k)!=='length'&&Number.isInteger(Number(k))&&!unknown.includes(Number(k)))throw Error('hidden habitat read');return t[k]}});assert(birdFlightSample({...input,map:hidden,seen:new Set(unknown)}));
});
test('no flock in barren geography, ink-only, tiny zoom, or a blocked view',()=>{
 assert.equal(birdFlightSample({...input,map:tiles.map(()=>({terrain:'mountain'}))}),null);
 assert.equal(birdFlightSample({...input,seen:new Set()}),null);
 assert.equal(birdFlightSample({...input,r:15}),null);
 assert.equal(birdFlightSample({...input,obstacles:[{x:0,y:0,w:input.w,h:input.h}]}),null);
 const coast=birdFlightSample({...input,map:tiles.map(()=>({terrain:'water'}))});assert(coast?.sea);
});
test('three staggered silhouettes fly, fade and leave a long quiet interval using only composite transforms and opacity',()=>{
 const f=birdFlightSample(input),frames=Array.from({length:BIRDS_PER_FLOCK},(_,i)=>birdFlightFrames(f,i));
 assert.equal(BIRDS_PER_FLOCK,3);assert.equal(new Set(frames.map(q=>q[0].transform)).size,3);
 for(const q of frames){assert.equal(q[0].offset,0);assert.equal(q[0].opacity,0);assert.equal(q.at(-1).opacity,0);assert.equal(q.at(-1).offset,1);assert(q.at(-2).offset<.5);assert(q.some(k=>k.opacity>.5));assert(q.every(k=>Object.keys(k).sort().join(',')==='offset,opacity,transform'));assert(q.every((k,i)=>!i||k.offset>=q[i-1].offset));}
});
test('one pointer-transparent DOM flock reuses its nodes and animations; hidden or changed lanes pause or cancel without scheduling frames',()=>{
 const records=[],children=[],animations=[];
 const make=(type)=>{
  const n={type,style:{},attrs:{},children:[],setAttribute(k,v){this.attrs[k]=v},append(c){this.children.push(c)},querySelector(){return this.wings??=(make('g'))},animate(keys,options){const a={keys,options,state:'running',play(){this.state='running'},pause(){this.state='paused'},cancel(){this.state='cancelled'}};animations.push(a);return a}};
  return n;
 };
 const doc={hidden:false,createElement:make,createElementNS:(ns,t)=>make(t)},canvas={ownerDocument:doc,insertAdjacentElement(where,n){records.push(where);children.push(n)}};
 const flock=createBirdLayer(canvas),sample=birdFlightSample(input);
 flock.show(sample);assert.deepEqual(records,['afterend']);const layer=children[0];assert.equal(layer.attrs['aria-hidden'],'true');assert.equal(layer.style.pointerEvents,'none');assert.equal(layer.children.length,3);assert.equal(animations.length,6);assert(new Set(animations.filter(a=>a.id.includes('wingbeat')).map(a=>a.options.duration)).size===3);
 assert(layer.children.every(b=>b.children[0].innerHTML.includes('bird-wings')&&b.children[0].innerHTML.includes('<path')));
 flock.show({...sample});assert.equal(animations.length,6);flock.hide();assert.equal(layer.style.visibility,'hidden');assert(animations.every(a=>a.state==='paused'));
 flock.show(sample);assert(animations.every(a=>a.state==='running'));doc.hidden=true;flock.show(sample);assert(animations.every(a=>a.state==='paused'));
 doc.hidden=false;flock.show({...sample,y:sample.y+1});assert.equal(animations.length,12);assert(animations.slice(0,6).every(a=>a.state==='cancelled'));assert(animations.slice(6).every(a=>a.state==='running'));assert.equal(children.length,1);
 flock.show(null);assert(animations.slice(6).every(a=>a.state==='paused'));
});
