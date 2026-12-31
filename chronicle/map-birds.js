// Birds are an occasional presentation-only flock, not units or game events.
// Plan a narrow clear flight corridor once per ordinary map paint, then let
// the compositor animate a small living flock. No timers, RAF or map paint.
const SQ=Math.sqrt(3),TILT=.80,MIN_RADIUS=28;
const habitat=new Set(['grass','forest','hill','water']);
export const BIRDS_PER_FLOCK=7;
export const MIN_BIRDS_PER_FLOCK=5;
export const BIRD_HORIZONTAL_PAD=29,BIRD_VERTICAL_PAD=14;
const hash=n=>{n=(n|0)^0x6d2b79f5;n=Math.imul(n^(n>>>15),1|n);n^=n+Math.imul(n^(n>>>7),61|n);return ((n^(n>>>14))>>>0)/4294967296};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function merged(rows){
 const out=[];
 for(const [lo,hi] of rows.sort((a,b)=>a[0]-b[0]||a[1]-b[1])){
  const last=out.at(-1);
  if(last&&lo<=last[1]+.05)last[1]=Math.max(last[1],hi);
  else out.push([lo,hi]);
 }
 return out;
}
function subtract(rows,lo,hi){
 return rows.flatMap(([a,b])=>hi<=a||lo>=b?[[a,b]]:[[a,Math.min(lo,b)],[Math.max(hi,a),b]].filter(([x,y])=>y>x));
}
// Horizontal corridor reserves the whole flock, including the outer wings,
// slight climb and stagger, against known terrain and rendered obstacles.
// A hex's safe cross-section is computed at the worst y in the band; no
// terrain lookup is performed until that tile is confirmed charted.
export function birdFlightSample({visible,seen,map,pos,r,w,h,obstacles=[],seed=0}){
 if(r<MIN_RADIUS||w<165||h<180)return null;
 const cells=[];
 for(const k of visible){if(!seen.has(k))continue;const t=map[k];if(!habitat.has(t?.terrain))continue;
  const [x,y]=pos(k);if(x<-r||x>w+r||y<-r||y>h+r)continue;
  cells.push({x,y,water:t.terrain==='water',tile:k})
 }
 if(!cells.length)return null;
 const lane={cells,r,w,h,obstacles,seed};
 return flightCorridor(lane,false)||flightCorridor(lane,true)
}
function flightCorridor({cells,r,w,h,obstacles,seed},compact){
 const horizontalPad=compact?21:BIRD_HORIZONTAL_PAD,verticalPad=compact?12:BIRD_VERTICAL_PAD;
 // Row-centres are the widest natural air lanes through a hex landscape.
 // Midlines permit additional paths where staggered tiles are both known.
 const bands=[...new Set(cells.flatMap(({y})=>[Math.round(y),Math.round(y-r*.22),Math.round(y+r*.22)]))].filter(y=>y>verticalPad+4&&y<h-verticalPad-4).sort((a,b)=>a-b);
 const options=[];
 for(const y of bands.slice(0,72)){
  let spans=[];
  for(const c of cells){const dy=(Math.abs(y-c.y)+verticalPad)/TILT;if(dy>=r)continue;
   const dx=Math.min(r*SQ/2,SQ*(r-dy));
   const lo=Math.max(0,c.x-dx),hi=Math.min(w,c.x+dx);if(hi>lo)spans.push([lo,hi]);
  }
  spans=merged(spans);
  for(const o of obstacles){
   if(!o||!Number.isFinite(o.x)||!Number.isFinite(o.y)||!Number.isFinite(o.w)||!Number.isFinite(o.h))continue;
   if(y+verticalPad+4<=o.y||y-verticalPad-4>=o.y+o.h)continue;
   spans=subtract(spans,o.x-4,o.x+o.w+4);if(!spans.length)break;
  }
  for(const [a,b] of spans){
   const length=b-a-2*horizontalPad;if(length<54)continue;
   // A flock should be a passing detail, not a long flight over the whole
   // desktop. Keep the actual lane inside the safely charted strip.
   const travel=Math.min(270,length),middle=(a+b)/2,from=middle-travel/2,to=middle+travel/2;
   const nearby=cells.filter(c=>Math.abs(c.y-y)<r&&c.x>from-r&&c.x<to+r),sea=nearby.length>0&&nearby.filter(c=>c.water).length>nearby.length*.64;
   const jitter=hash(seed+Math.round(y*17+from*31)),score=travel+Math.min(y,h-y)*.06+jitter*14;
   options.push({from,to,y,sea,score,jitter})
  }
 }
 if(!options.length)return null;
 options.sort((a,b)=>b.score-a.score||a.y-b.y||a.from-b.from);
 const q=options[0],direction=q.jitter>.52?1:-1;
 const start=direction>0?q.from:q.to,end=direction>0?q.to:q.from,flight=Math.round(clamp((q.to-q.from)*42,4600,11200));
 return {start:Math.round(start*10)/10,end:Math.round(end*10)/10,y:q.y,sea:q.sea,scale:Math.round(clamp(r*.30,9,14)*(compact?.84:1)*10)/10,spread:compact?.65:1,direction,flight,count:compact?5:(q.to-q.from)>175?7:(q.to-q.from)>110?6:5,formation:q.sea?'shore':q.jitter>.5?'chevron':'loose',cycle:flight+Math.round(4700+q.jitter*3900),phase:Math.round(q.jitter*360)};
}

// Actual flying birds seen from above, with independently beating wings and
// a fixed head/body/tail. No emoji, font glyph or resource marker.
// These compact original vector silhouettes remain crisp at native DPR.
const SVG_NS='http://www.w3.org/2000/svg';
const SHAPES='<g class="bird-wings"><path d="M12.8 8.2C8.8 6.1 5 2.4 2.9 1.2 6.9 .5 11.3 2.7 13.2 5.1L15.8 7.8Z"/><path d="M12.8 9.7C8.9 12 5.1 15.8 3.7 16.4 7.8 17.2 11.9 14.9 13.7 12.4L15.8 10.2Z"/></g><path d="M3.9 7.6L8 8.2 11.5 7.6C14 6.7 16.2 6.6 17.4 7.6L21.8 8.6 18.1 9.6C16.6 11 13.9 11 11.3 10.2L8 9.6 4 10.5 5.5 9Z"/>';
const GULL_SHAPES='<g class="bird-wings"><path d="M13.4 8.1C9.1 6.2 5 2.3 1.2 2.1 3.8 4.8 6.6 4.9 10.6 7.8L13.8 9.2Z"/><path d="M13.4 9.7C9.1 11.3 5.1 15.7 1.3 15.8 3.8 13.4 6.6 12.7 10.7 10L13.8 8.7Z"/></g><path d="M4.7 7.7L8.5 8.4 12.7 7.9C15.2 7.2 16.8 7.9 17.5 8L23 8.9 17.4 9.6C15.3 10.6 13.5 10.2 11.9 10L8.5 9.6 4.9 10.4 6 9Z"/>';
const FORMATIONS={
 chevron:[[21,0],[9,-5],[9,5],[-4,-6],[-4,6],[-20,-5],[-20,5]],
 loose:[[19,-4],[7,6],[0,-6],[-8,2],[-21,-5],[-20,6],[20,6]],
 shore:[[21,0],[9,-6],[9,6],[-3,-1],[-17,-6],[-20,6],[21,7]]
};
const SCALE=[1,.88,.92,.82,.84,.76,.79],WINGBEATS=[690,570,830,710,910,640,1050],GULLBEATS=[1180,1400,1020,1570,1320,1230,1680],RISE=[-2,1,-1.5,2,-1,1.5,0];
function position(x,y){return 'translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0)'}
export function birdFlightFrames(f,i){
 const pair=(FORMATIONS[f.formation]||FORMATIONS.loose)[i],dx=pair[0]*f.direction*(f.spread||1),dy=pair[1]*(f.spread||1),rise=RISE[i],x=f.start+dx,end=f.end+dx,mid=(x+end)/2,phase=f.flight/f.cycle;
 return [
  {offset:0,opacity:0,transform:position(x,f.y+dy)},
  {offset:phase*.1,opacity:.88,transform:position(x+(end-x)*.10,f.y+dy+rise*.25)},
  {offset:phase*.52,opacity:.9,transform:position(mid,f.y+dy+rise)},
  {offset:phase*.9,opacity:.84,transform:position(x+(end-x)*.90,f.y+dy-rise*.35)},
  {offset:phase,opacity:0,transform:position(end,f.y+dy)},
  {offset:1,opacity:0,transform:position(end,f.y+dy)}
 ];
}
const disabledLayer=()=>({show(){},hide(){}});
export function createBirdLayer(canvas){
 const doc=canvas?.ownerDocument;
 if(!doc?.createElementNS||!doc.createElement||!canvas.insertAdjacentElement)return disabledLayer();
 let layer=null,flock=[],animations=[],key='',shown=false;
 function hide(){
  if(!shown)return;shown=false;layer.style.visibility='hidden';for(const a of animations)a.pause()
 }
 function make(){
  layer=doc.createElement('div');layer.className='map-birds';layer.setAttribute('aria-hidden','true');
  Object.assign(layer.style,{position:'absolute',inset:'0',pointerEvents:'none',visibility:'hidden',overflow:'hidden'});
  canvas.insertAdjacentElement('afterend',layer);
  for(let i=0;i<BIRDS_PER_FLOCK;i++){
   const bird=doc.createElement('div'),svg=doc.createElementNS(SVG_NS,'svg');bird.className='map-bird';Object.assign(bird.style,{position:'absolute',left:0,top:0,pointerEvents:'none',opacity:'0'});
   svg.setAttribute('viewBox','0 0 24 18');svg.setAttribute('aria-hidden','true');
   svg.innerHTML=SHAPES;
   Object.assign(svg.style,{position:'absolute',pointerEvents:'none',overflow:'visible',display:'block'});
   const wings=svg.querySelector('.bird-wings');if(wings)Object.assign(wings.style,{transformOrigin:'12px 9px',transformBox:'view-box'});
   bird.append(svg);layer.append(bird);flock.push({bird,svg,wings,sea:false});
  }
 }
 function show(sample){
  if(!sample||doc.hidden){hide();return}
  if(!layer)make();
  const next=JSON.stringify(sample);
  if(next!==key){
   key=next;for(const a of animations)a.cancel();animations=[];
   for(const [i,node] of flock.entries()){
    const {bird,svg}=node;
    const enabled=i<(sample.count||MIN_BIRDS_PER_FLOCK);bird.style.display=enabled?'':'none';if(!enabled)continue;
    const s=sample.scale*SCALE[i],birdHeight=s*.75;
    if(node.sea!==sample.sea){node.sea=sample.sea;svg.innerHTML=sample.sea?GULL_SHAPES:SHAPES;node.wings=svg.querySelector('.bird-wings');if(node.wings)Object.assign(node.wings.style,{transformOrigin:'12px 9px',transformBox:'view-box'})}
    const activeWings=node.wings;
    Object.assign(svg.style,{width:s+'px',height:birdHeight+'px',left:-s/2+'px',top:-birdHeight/2+'px',transform:sample.direction<0?'scaleX(-1)':'none',fill:sample.sea?'#e1e0ca':'#182028',stroke:sample.sea?'#263639':'#e7d6b6',strokeWidth:'.65',strokeOpacity:'.78'});
    if(typeof bird.animate==='function'){
     const flight=bird.animate(birdFlightFrames(sample,i),{duration:sample.cycle,iterations:Infinity,delay:[0,120,40,240,160,60,220][i],fill:'both',easing:'linear'});
     flight.id='map-bird-flight-'+i;animations.push(flight);
    }
    if(typeof activeWings?.animate==='function'){
     const beats=activeWings.animate(sample.sea?[{transform:'scaleY(1)'},{transform:'scaleY(1)',offset:.52},{transform:'scaleY(.44)',offset:.68},{transform:'scaleY(1.05)',offset:.83},{transform:'scaleY(1)'}]:[{transform:'scaleY(.48)'},{transform:'scaleY(1.12)',offset:.27},{transform:'scaleY(.64)',offset:.51},{transform:'scaleY(.93)',offset:.70},{transform:'scaleY(.48)'}],{duration:(sample.sea?GULLBEATS:WINGBEATS)[i],iterations:Infinity,delay:-(sample.phase+i*173),easing:'ease-in-out'});
     beats.id='map-bird-wingbeat-'+i;animations.push(beats);
    }
   }
  }
  if(!shown){shown=true;layer.style.visibility='inherit';for(const a of animations)a.play()}
 }
 return {show,hide};
}
