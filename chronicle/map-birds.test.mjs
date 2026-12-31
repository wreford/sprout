import test from 'node:test';
import assert from 'node:assert/strict';
import {birdFlightSample,birdFlightFrames,createBirdLayer,BIRDS_PER_FLOCK,MIN_BIRDS_PER_FLOCK,BIRD_HORIZONTAL_PAD,BIRD_VERTICAL_PAD} from './map-birds.js';
const r=40,row=7,SQ=Math.sqrt(3),tiles=Array.from({length:row*3},(_,i)=>i),pos=k=>[35+(k%row+(Math.floor(k/row)%2)*.5)*SQ*r,65+Math.floor(k/row)*r*1.2],map=tiles.map(k=>({terrain:k<row?'water':'grass'}));
const input={visible:tiles,seen:new Set(tiles),map,pos,r,w:455,h:330,seed:824201};
test('a bounded deterministic flight reserves the entire flock inside charted habitat and clear raster lanes',()=>{
 const obstacles=[{x:160,y:22,w:95,h:75},{x:5,y:100,w:110,h:55},{x:275,y:155,w:115,h:75}],result=birdFlightSample({...input,obstacles});assert(result);
 const x=Math.min(result.start,result.end)-BIRD_HORIZONTAL_PAD,y=result.y-BIRD_VERTICAL_PAD,w=Math.abs(result.start-result.end)+2*BIRD_HORIZONTAL_PAD,h=2*BIRD_VERTICAL_PAD;
 assert(x>=0&&x+w<=input.w);assert(y>=0&&y+h<=input.h);assert(w<=270+2*BIRD_HORIZONTAL_PAD);
 for(const o of obstacles)assert(!(x<o.x+o.w&&x+w>o.x&&y<o.y+o.h&&y+h>o.y));
 assert(result.flight>=4600&&result.flight<=11200);assert(result.cycle-result.flight>=4700&&result.cycle-result.flight<=8600);assert(result.scale>=7.5&&result.scale<=14);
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
test('five to seven staggered silhouettes fly, fade and leave a quiet interval using only composite transforms and opacity',()=>{
 const f=birdFlightSample(input),frames=Array.from({length:BIRDS_PER_FLOCK},(_,i)=>birdFlightFrames(f,i));
 assert.equal(BIRDS_PER_FLOCK,7);assert.equal(new Set(frames.map(q=>q[0].transform)).size,7);assert(f.count>=MIN_BIRDS_PER_FLOCK&&f.count<=BIRDS_PER_FLOCK);
 for(const q of frames){assert.equal(q[0].offset,0);assert.equal(q[0].opacity,0);assert.equal(q.at(-1).opacity,0);assert.equal(q.at(-1).offset,1);assert(q.at(-2).offset<.75);assert(q.some(k=>k.opacity>.5));assert(q.every(k=>Object.keys(k).sort().join(',')==='offset,opacity,transform'));assert(q.every((k,i)=>!i||k.offset>=q[i-1].offset));}
});
test('one pointer-transparent DOM flock reuses its nodes and animations; hidden or changed lanes pause or cancel without scheduling frames',()=>{
 const records=[],children=[],animations=[];
 const make=(type)=>{
  const n={type,style:{},attrs:{},children:[],setAttribute(k,v){this.attrs[k]=v},append(c){this.children.push(c)},querySelector(){return this.wings??=(make('g'))},animate(keys,options){const a={keys,options,state:'running',play(){this.state='running'},pause(){this.state='paused'},cancel(){this.state='cancelled'}};animations.push(a);return a}};
  return n;
 };
 const doc={hidden:false,createElement:make,createElementNS:(ns,t)=>make(t)},canvas={ownerDocument:doc,insertAdjacentElement(where,n){records.push(where);children.push(n)}};
 const flock=createBirdLayer(canvas),sample=birdFlightSample(input);
 flock.show(sample);assert.deepEqual(records,['afterend']);const layer=children[0];assert.equal(layer.attrs['aria-hidden'],'true');assert.equal(layer.style.pointerEvents,'none');const n=sample.count*2;assert.equal(layer.children.length,7);assert.equal(layer.children.filter(b=>b.style.display!=='none').length,sample.count);assert.equal(animations.length,n);assert(new Set(animations.filter(a=>a.id.includes('wingbeat')).map(a=>a.options.duration)).size===sample.count);
 assert(layer.children.every(b=>b.children[0].innerHTML.includes('bird-wings')&&b.children[0].innerHTML.includes('<path')));
 flock.show({...sample});assert.equal(animations.length,n);flock.hide();assert.equal(layer.style.visibility,'hidden');assert(animations.every(a=>a.state==='paused'));
 flock.show(sample);assert(animations.every(a=>a.state==='running'));doc.hidden=true;flock.show(sample);assert(animations.every(a=>a.state==='paused'));
 doc.hidden=false;flock.show({...sample,y:sample.y+1});assert.equal(animations.length,n*2);assert(animations.slice(0,n).every(a=>a.state==='cancelled'));assert(animations.slice(n).every(a=>a.state==='running'));assert.equal(children.length,1);
 flock.show(null);assert(animations.slice(n).every(a=>a.state==='paused'));
 const sea=birdFlightSample({...input,map:tiles.map(()=>({terrain:'water'}))});flock.show(sea);
 const coastal=animations.slice(n*2).filter(a=>a.id.includes('wingbeat'));assert.equal(coastal.length,sea.count);
 assert(coastal.every(a=>a.options.duration>=1000&&a.keys[0].transform===a.keys[1].transform&&a.keys[1].offset>.5));
 assert(layer.children[0].children[0].innerHTML.includes('9.1 6.2'));assert.equal(layer.children[0].children[0].style.fill,'#e1e0ca');
});

test('water lanes produce independently gliding pale coastal birds and land lanes provide varied formations',()=>{
 const sea=birdFlightSample({...input,map:tiles.map(()=>({terrain:'water'}))});assert.equal(sea.formation,'shore');
 const samples=Array.from({length:30},(_,seed)=>birdFlightSample({...input,map:tiles.map(()=>({terrain:'grass'})),seed}));
 assert(samples.some(s=>s.formation==='chevron'));assert(samples.some(s=>s.formation==='loose'));
 for(const f of [...samples,sea])for(let i=0;i<f.count;i++){
  for(const frame of birdFlightFrames(f,i)){
   const [,x,y]=frame.transform.match(/translate3d\(([-.\d]+)px,([-.\d]+)px/).map(Number);
   assert(x>=Math.min(f.start,f.end)-BIRD_HORIZONTAL_PAD+6.5&&x<=Math.max(f.start,f.end)+BIRD_HORIZONTAL_PAD-6.5);
   assert(Math.abs(y-f.y)+5.5<=BIRD_VERTICAL_PAD);
  }
 }
});
test('crowded mobile corridors shrink the formation, not fog or obstacle clearance',()=>{
 const f=birdFlightSample({...input,obstacles:[{x:0,y:0,w:150,h:330},{x:258,y:0,w:197,h:330}]});
 assert(f);assert.equal(f.spread,.65);assert.equal(f.count,5);
 assert(Math.min(f.start,f.end)-21>=154);assert(Math.max(f.start,f.end)+21<=254);
 for(let i=0;i<f.count;i++)for(const frame of birdFlightFrames(f,i)){
  const [,x,y]=frame.transform.match(/translate3d\(([-.\d]+)px,([-.\d]+)px/).map(Number);
  assert(x>=Math.min(f.start,f.end)-21+5.2&&x<=Math.max(f.start,f.end)+21-5.2);
  assert(Math.abs(y-f.y)+5<=12);
 }
});
