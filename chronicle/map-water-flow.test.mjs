import test from 'node:test';
import assert from 'node:assert/strict';
import {waterFlowSample,waterFlowFrames,createWaterFlowLayer,MAX_WATER_PATCHES} from './map-water-flow.js';
import {riverSegments} from './river-view.js';
const r=45,SQ=Math.sqrt(3),tiles=Array.from({length:70},(_,i)=>i),pos=k=>[55+(k%10+(Math.floor(k/10)%2)*.5)*SQ*r,70+Math.floor(k/10)*r*1.2],
 map=tiles.map(i=>({i,terrain:i>=30?'water':'grass'}));
map[11]={...map[11],riverTo:12,riverHead:1,riverFlow:1};map[12]={...map[12],riverTo:23,riverFlow:2};map[23]={...map[23],riverTo:33,riverFlow:3};
const input={visible:tiles,seen:new Set(tiles),map,pos,r,w:920,h:450,riverNetworks:true,seed:824207};
test('known sea and real river flow are deterministic, independently staggered and bounded',()=>{
 const s=waterFlowSample(input);assert.equal(s.length,MAX_WATER_PATCHES);assert.equal(s.filter(p=>p.kind==='river').length,3);assert.deepEqual(s,waterFlowSample({...input,visible:[...tiles].reverse()}));
 assert(s.every(p=>p.kind==='sea'?map[p.tile].terrain==='water':map[p.tile].riverTo===p.to));
 const mobile=waterFlowSample({...input,w:640});assert(mobile.length<=12&&mobile.some(x=>x.kind==='river')&&mobile.some(x=>x.kind==='sea'));
 assert.equal(waterFlowSample({...input,r:16}).length,0);
 assert.equal(waterFlowSample({...input,riverNetworks:false}).filter(p=>p.kind==='river').length,0);
 assert(new Set(s.map(x=>x.cycle)).size>10);
});
test('fog, resources, shoals, bridges and ordinary map obstacles never get a sweep',()=>{
 const seen=new Set(tiles.filter(k=>k!==12&&k!==42)),hidden=new Proxy(map,{get(a,k){if(k==='12'||k==='42')throw Error('read hidden map');return a[k]}});
 const excluded=new Set([44,45,23]),obstacles=[{x:pos(46)[0]-1,y:pos(46)[1]-1,w:2,h:2}];
 const copy=map.map(t=>({...t}));copy[43].resource='fish';copy[47].site=true;
 const s=waterFlowSample({...input,map:hidden,seen,excluded,obstacles});
 assert(!s.some(p=>[12,42,44,45,46,23].includes(p.tile)||p.to===12||p.to===23));
 assert(!waterFlowSample({...input,map:copy,excluded,obstacles}).some(p=>[43,47].includes(p.tile)));
 assert.deepEqual(waterFlowSample({...input,obstacles:[{x:0,y:0,w:920,h:450}]}),[]);
 const ownership=tiles.map(k=>k===12?0:-1);assert(!waterFlowSample({...input,ownership}).some(p=>p.tile===11||p.tile===12));
});
test('every river animation moves downstream within the centre ribbon, not its banks',()=>{
 const samples=waterFlowSample(input).filter(p=>p.kind==='river'),segments=riverSegments({...input}).filter(s=>samples.some(p=>p.tile===s.from));
 for(const p of samples){
  const s=segments.find(s=>s.from===p.tile),t=s.mouth?.53:.50,angle=p.angle*Math.PI/180,c=Math.cos(angle),q=Math.sin(angle),frames=waterFlowFrames(p);
  assert.equal(p.dy,0);assert(p.dx>0);assert(c*(s.ex-s.x)+q*(s.ey-s.y)>0);
  for(const f of frames){
   const [,x,y]=f.transform.match(/translate3d\(([-.\d]+)px,([-.\d]+)px/).map(Number);
   for(const vx of [-p.size/2,p.size/2])for(const vy of [-p.size*.18,p.size*.18]){
    const wx=p.x+(x+vx)*c-(y+vy)*q,wy=p.y+(x+vx)*q+(y+vy)*c;
    // Find actual nearest centreline of the painted channel, including spring taper.
    let best=Infinity;
    for(let i=0;i<=100;i++){const j=i/100,cx=(1-j)**2*s.x+2*(1-j)*j*s.cx+j*j*s.ex,cy=(1-j)**2*s.y+2*(1-j)*j*s.cy+j*j*s.ey;
     const taper=s.head?Math.min(1,.18+Math.sqrt(j)*1.10):1,half=r*(.57+(s.flow-1)*.065)/2*taper;
     best=Math.min(best,Math.hypot(wx-cx,wy-cy)-half);
    }
    assert(best<0,'surface left actual river core: '+best);
   }
  }
 }
});
test('sea sweep remains inside projected hex at every endpoint, with no shifting banks',()=>{
 for(const p of waterFlowSample(input).filter(p=>p.kind==='sea')){
  const [cx,cy]=pos(p.tile),angle=p.angle*Math.PI/180,c=Math.cos(angle),q=Math.sin(angle);
  for(const f of waterFlowFrames(p)){
   const [,x,y]=f.transform.match(/translate3d\(([-.\d]+)px,([-.\d]+)px/).map(Number);
   for(const vx of [-p.size/2,p.size/2])for(const vy of [-p.size*.205,p.size*.205]){
    const wx=p.x+(x+vx)*c-(y+vy)*q,wy=p.y+(x+vx)*q+(y+vy)*c,dx=Math.abs(wx-cx),dy=Math.abs(wy-cy)/.8;
    assert(dx<SQ*r/2&&dy<r-dx/SQ);
   }
  }
 }
});
test('bounded reusable pointer transparent layer schedules only transform and opacity animations',()=>{
 const events=[],animations=[];
 const make=()=>({style:{},dataset:{},children:[],setAttribute(k,v){this[k]=v},append(n){this.children.push(n)},animate(keys,opts){const a={keys,opts,state:'playing',play(){this.state='playing'},pause(){this.state='paused'},cancel(){this.state='cancelled'}};animations.push(a);return a}});
 const doc={hidden:false,createElement:make,createElementNS:make},canvas={ownerDocument:doc,insertAdjacentElement:(where,n)=>events.push([where,n])},layer=createWaterFlowLayer(canvas),s=waterFlowSample(input);
 layer.show(s);assert.equal(events.length,1);const n=events[0][1];assert.equal(n['aria-hidden'],'true');assert.equal(n.style.pointerEvents,'none');assert.equal(n.children.length,s.length);assert.equal(animations.length,s.length);assert(n.children.every((p,i)=>p.children[0].children[0].innerHTML.includes('id="atlas-water-wave-'+i+'"')));
 assert(animations.every(a=>a.keys.every(k=>Object.keys(k).sort().join(',')==='offset,opacity,transform')));
 layer.show(s);assert.equal(animations.length,s.length);layer.hide();assert(animations.every(a=>a.state==='paused'));assert.equal(n.style.visibility,'hidden');
 layer.show(s);assert(animations.every(a=>a.state==='playing'));doc.hidden=true;layer.show(s);assert(animations.every(a=>a.state==='paused'));
 doc.hidden=false;layer.show(s.slice(0,2));assert.equal(n.children.length,s.length);assert(animations.slice(0,s.length).every(a=>a.state==='cancelled'));assert.equal(n.children.filter(p=>p.style.display==='block').length,2);
 assert.equal(createWaterFlowLayer({}),null);
});
