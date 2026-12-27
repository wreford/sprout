import {ARM_KEYS,ARM_MARKERS} from './military.js?v=46-armies-20261227';
import {EXTRA_LEADERS,ORIGINAL_LEADERS} from './leaders.js?v=46-armies-20261227';
import {mapStyle,TACTICAL_PALETTE,movementCostLabel} from './map-options.js?v=46-armies-20261227';
import {UNIT_MARKERS,RESOURCES} from './map-symbols.js?v=46-armies-20261227';
import { W,H,N,xy,id,distance,TERRAIN,RIVALS,rnd,owners,originTile,isMilitary,health,veteranRank,combatTargets } from './game-model.js?v=46-armies-20261227';
const SQ=Math.sqrt(3), TILT=.80, ART={grass:0,forest:1,hill:2,mountain:3,desert:4,water:6,tundra:7};
const unitArtIndex={...Object.fromEntries(ARM_KEYS.map((k,i)=>[k,i+28])),traveler:15,warrior:12,archer:13,cavalry:14,scout:4,settler:5,builder:6,envoy:7};
const unitGlyph={...Object.fromEntries(ARM_KEYS.map(k=>[k,ARM_MARKERS[k][0]])),traveler:"✧",warrior:'⚔',archer:'➶',cavalry:'♞',scout:'⌖',settler:'⚑',builder:'⚒',envoy:'◇'};
const mapX=(x,y,r)=>(x+(y&1)*.5)*SQ*r, mapY=(y,r)=>y*1.5*r*TILT;
// Alpha bounds use the actual figure, not the varying transparent atlas padding.
export function figureBounds(bytes,width,height,threshold=100){
 let x0=width,y0=height,x1=-1,y1=-1;
 for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(bytes[4*(y*width+x)+3]>=threshold){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
 return x1<0?{x:0,y:0,w:width,h:height}:{x:x0,y:y0,w:x1-x0+1,h:y1-y0+1}
}
export function figureLayout(bounds,size,mounted=false){
 const height=size*(mounted?1.05:.84),scale=height/Math.max(1,bounds.h);
 return {scale,height,left:-(bounds.x+bounds.w/2)*scale,top:-(bounds.y+bounds.h)*scale}
}
// Keep map labels visible around floating controls without changing their world
// position or hit target. Candidate locations are ranked by displacement.
export function placeMapLabel(x,y,width,height,w,h,obstacles=[]){
 const gap=5,hw=width/2,hh=height/2;
 const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
 if(w<width+2*gap||h<height+2*gap)return null;
 const xs=[clamp(x,hw+gap,w-hw-gap)],ys=[clamp(y,hh+gap,h-hh-gap)];
 for(const o of obstacles){xs.push(clamp(o.x-hw-gap,hw+gap,w-hw-gap),clamp(o.x+o.w+hw+gap,hw+gap,w-hw-gap));ys.push(clamp(o.y-hh-gap,hh+gap,h-hh-gap),clamp(o.y+o.h+hh+gap,hh+gap,h-hh-gap))}
 let best=null,score=Infinity;
 for(const nx of xs)for(const ny of ys){
   if(obstacles.some(o=>nx+hw+gap>o.x&&nx-hw-gap<o.x+o.w&&ny+hh+gap>o.y&&ny-hh-gap<o.y+o.h))continue;
   const cost=(nx-x)**2+1.5*(ny-y)**2;if(cost<score){score=cost;best={x:nx,y:ny}}
 }
 return best
}
export function hexEdge(x,y,r,j){
 const a=(j*60-90)*Math.PI/180,b=a+Math.PI/3;
 return [x+r*Math.cos(a),y+r*TILT*Math.sin(a),x+r*Math.cos(b),y+r*TILT*Math.sin(b)]
}
// A marker's whole circle must stay inside the projected hex. Try only
// interior points, choosing the one closest to its intended position and
// penalizing overlap with existing labels. The border itself is never a slot.
const badgeSlots=new Map();
function slotsFor(r,br){
 const key=r+':'+br;if(badgeSlots.has(key))return badgeSlots.get(key);
 const candidates=[[0,0]];for(const f of [.18,.30,.43,.55])for(let j=0;j<12;j++){const a=j*Math.PI/6;candidates.push([r*f*Math.cos(a),r*TILT*f*Math.sin(a)])}
 const edges=Array.from({length:6},(_,j)=>hexEdge(0,0,r,j));
 const valid=candidates.filter(([x,y])=>edges.every(([ax,ay,bx,by])=>Math.abs((bx-ax)*(y-ay)-(by-ay)*(x-ax))/Math.hypot(bx-ax,by-ay)>=br+2));
 badgeSlots.set(key,valid);if(badgeSlots.size>32)badgeSlots.delete(badgeSlots.keys().next().value);return valid
}
export function badgeInHex(cx,cy,r,br,wantX,wantY,occupied=[]){
 let best={x:cx,y:cy},score=Infinity;
 for(const [dx,dy] of slotsFor(r,br)){const x=cx+dx,y=cy+dy;
   let cost=(x-wantX)**2+(y-wantY)**2;
   for(const o of occupied){if(x+br+1>o.x&&x-br-1<o.x+o.w&&y+br+1>o.y&&y-br-1<o.y+o.h)cost+=r*r*2}
   if(cost<score){score=cost;best={x,y}}
 }
 return best
}
// Never choose a position which visually overlaps an occupied annotation.
// Shrink first, and only use a tiny fallback when a whole tile is occluded.
export function openBadgeSlot(cx,cy,r,preferredRadius,wantX,wantY,occupied=[]){
 for(const br of [...new Set([preferredRadius,Math.max(6,preferredRadius-2),5,4])]){
  let best=null,score=Infinity;
  for(const [dx,dy] of slotsFor(r,br)){
   const x=cx+dx,y=cy+dy;
   if(occupied.some(o=>x+br+1>o.x&&x-br-1<o.x+o.w&&y+br+1>o.y&&y-br-1<o.y+o.h))continue;
   const cost=(x-wantX)**2+(y-wantY)**2;if(cost<score){score=cost;best={x,y,br}}
  }
  if(best)return best
 }
 return null
}
export function mountMap(canvas,callbacks,mini){
 const ctx=canvas.getContext('2d',{alpha:false});let view={r:40,x:0,y:0},w=1,h=1,dpr=1,chromeBoxes=[],world=null,selection=-1,selectedUnit=null,mode='landscape',lastCentre=null;
 let atlas=new Image();atlas.onload=()=>{terrainCache.clear();patternTiles.clear();schedule()};atlas.src='./art/terrain-atlas.webp?v=7';let sprites=new Image();sprites.onload=()=>{unitArt.clear();schedule()};sprites.src='./art/sprites.webp?v=7';let scenery=new Image();scenery.onload=()=>schedule();scenery.src='./art/scenery.webp?v=7';function sprite(n,x,y,size){if(!sprites.complete||!sprites.naturalWidth)return false;let sw=sprites.naturalWidth/4,sh=sprites.naturalHeight/3;ctx.drawImage(sprites,(n%4)*sw,Math.floor(n/4)*sh,sw,sh,x-size/2,y-size/2,size,size);return true}const pointers=new Map();let drag=null,pin=null,dirty=false;const staticCache=new Map();let unitTargets=[],cityTargets=[],resourceTargets=[],reachable=new Set(),waiting=new Set(),previewTile=-1,previewPath=[],raf=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');let motion=null,work=null,battleFX=[],rivalMotion=new Map();
 const schedule=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw()})};
 function prop(n,x,y,size,alpha=1){if(!scenery.complete||!scenery.naturalWidth)return false;const sw=scenery.naturalWidth/4,sh=scenery.naturalHeight/3;ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(scenery,(n%4)*sw,Math.floor(n/4)*sh,sw,sh,x-size/2,y-size*.78,size,size);ctx.restore();return true}
 function unitOffset(s,id,tile){const peers=s.units.filter(u=>u.tile===tile),ix=peers.findIndex(u=>u.id===id),columns=Math.min(peers.length,3);if(ix<0)return [0,.15];const isCity=s.cities.some(c=>c.tile===tile)||s.rivals.some(q=>q.cities.some(c=>c.tile===tile));return [(ix%3-(columns-1)/2)*.93,(isCity?.68:.15)+Math.floor(ix/3)*.62]}
 function animateUnit(id,tiles){previewTile=-1;previewPath=[];if(tiles.length<2||reduced.matches){center(tiles.at(-1));return}let destination=tiles.at(-1),[tx,ty]=xy(destination);lastCentre=destination;motion={id,tiles,offset:unitOffset(world.state,id,tiles[0]),start:performance.now(),duration:Math.min(1350,Math.max(520,(tiles.length-1)*390)),fromX:view.x,fromY:view.y,toX:w/2-mapX(tx,ty,view.r),toY:h*.46-mapY(ty,view.r),follow:true};schedule()}
 function animateBattles(events){if(reduced.matches)return;const start=performance.now();for(const e of events)if(world.seen.has(e.from)&&world.seen.has(e.to)){battleFX.push({...e,start,duration:700})}if(battleFX.length)schedule()}
 function animateWork(tile){if(!reduced.matches){work={tile,start:performance.now(),duration:850};schedule()}}
 function animateRivals(traces){if(reduced.matches)return;const seen=world.seen,units=world.state.rivals.flatMap(r=>r.units||[]),routes=new Map();for(const trace of traces){const prior=routes.get(trace.unit);routes.set(trace.unit,prior?[...prior,...trace.tiles.slice(1)]:trace.tiles)}for(const [id,tiles] of routes){if(units.some(u=>u.id===id)&&tiles.every(k=>seen.has(k))&&tiles.length>1)rivalMotion.set(id,{tiles,start:performance.now(),duration:Math.min(1100,Math.max(350,(tiles.length-1)*220))})}if(rivalMotion.size)schedule()}
 function clearMotion(){motion=null;work=null;battleFX=[];rivalMotion.clear();previewTile=-1;previewPath=[]}
 function frameMotion(){const now=performance.now();battleFX=battleFX.filter(e=>now-e.start<e.duration);if(battleFX.length)schedule();let phase=null;if(motion){let t=Math.min(1,(now-motion.start)/motion.duration),f=t*t*(3-2*t);if(motion.follow){view.x=motion.fromX+(motion.toX-motion.fromX)*f;view.y=motion.fromY+(motion.toY-motion.fromY)*f}
 if(t>=1){motion=null}else{const z=t*(motion.tiles.length-1),i=Math.floor(z),p=pos(motion.tiles[i]),q=pos(motion.tiles[i+1]),v=z-i;const end=unitOffset(world.state,motion.id,motion.tiles.at(-1)),sx=motion.offset[0]+(end[0]-motion.offset[0])*f,sy=motion.offset[1]+(end[1]-motion.offset[1])*f;phase={id:motion.id,x:p[0]+(q[0]-p[0])*v+sx*view.r,y:p[1]+(q[1]-p[1])*v+sy*view.r-Math.abs(Math.sin(z*Math.PI*5))*view.r*.06,flip:q[0]<p[0],gait:Math.sin(z*Math.PI*8)*.025};schedule()}}
 const rivals=new Map();for(const [id,m] of rivalMotion){const t=Math.min(1,(now-m.start)/m.duration);if(t>=1){rivalMotion.delete(id);continue}const z=t*(m.tiles.length-1),i=Math.floor(z),a=pos(m.tiles[i]),b=pos(m.tiles[i+1]),v=z-i;rivals.set(id,{x:a[0]+(b[0]-a[0])*v,y:a[1]+(b[1]-a[1])*v+view.r*.15,flip:b[0]<a[0],gait:Math.sin(z*Math.PI*8)*.025});schedule()}
 let build=1;if(work){build=Math.min(1,(now-work.start)/work.duration);if(build>=1)work=null;else schedule()}return {phase,build,rivals}}

 // Cache composited, world-aligned material tiles. Each known border fades to the adjoining
 // material at the shared edge, and elevation differences add subtle directional relief.
 const TEX=144,TR=TEX/2,AP=SQ*TR/2,LAND_HEIGHT={water:0,grass:.13,forest:.25,desert:.12,tundra:.18,hill:.60,mountain:1};
 const terrainCache=new Map(),patternTiles=new Map();let lastTerrainMap=null;
 function makeCanvas(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 // Prepare silhouettes once from the actual unit art. The cached dark keyline
 // keeps intricate figures readable over trees, cities, hills and highlighted hexes.
 // All cast shadows share the terrain's upper-left sun direction.
 const unitArt=new Map();
 const artBounds=source=>figureBounds(source.getContext('2d').getImageData(0,0,source.width,source.height).data,source.width,source.height);
 const mountedFigure=n=>n===14||n===23||n===31; // Horse and rider may be taller than a standing human.
 function layoutArt(art,size,n){return figureLayout(art.bounds,size,mountedFigure(n))}

 // Render-only masks trim the illustrated display bases from the four existing
 // sprites while preserving the individual hooves, boots, wheels and flagstaff.
 // Coordinates are in the original 240px artwork cells; the atlas is unchanged.
 const figureFeet={
   4:[
    [[0,0],[240,0],[240,136],[167,136],[162,150],[162,168],[158,178],[153,181],[149,176],[150,159],[148,150],[144,147],[141,158],[144,174],[145,182],[139,186],[132,181],[134,169],[134,155],[130,136],[115,134],[106,145],[104,156],[116,169],[116,175],[111,178],[104,174],[99,164],[96,152],[93,139],[86,140],[82,155],[82,167],[86,173],[84,177],[77,178],[73,173],[75,158],[73,145],[62,143],[0,143]]
   ],
   5:[
    [[0,0],[240,0],[240,128],[0,128]],
    [[28,124],[76,124],[73,140],[69,148],[69,159],[65,169],[59,168],[60,157],[58,151],[53,151],[51,160],[49,168],[43,169],[39,165],[43,154],[42,144],[35,142]],
    [[76,124],[121,124],[126,145],[121,157],[121,173],[128,184],[134,190],[132,194],[125,195],[116,192],[112,183],[109,171],[106,160],[101,157],[95,167],[93,175],[96,183],[90,187],[82,184],[80,179],[86,169],[88,157],[84,144]],
    [[125,122],[139,122],[140,156],[143,176],[145,189],[141,190],[138,173],[136,150],[132,139],[129,137]],
    [[130,124],[181,124],[178,139],[172,151],[164,157],[154,156],[145,149],[140,139]],
    [[169,123],[215,123],[215,144],[218,162],[215,172],[208,176],[192,173],[178,172],[173,163],[175,149]]
   ],
   6:[
    [[0,0],[240,0],[240,132],[0,132]],
    [[55,124],[106,124],[106,146],[108,161],[111,171],[119,181],[119,186],[111,189],[103,187],[99,180],[98,167],[95,154],[87,149],[77,149],[69,163],[62,178],[66,181],[60,186],[53,182],[52,176],[57,163],[60,151],[56,140]],
    [[112,124],[213,124],[213,141],[207,151],[199,159],[190,163],[180,161],[174,155],[170,146],[157,146],[148,145],[146,168],[138,170],[136,163],[139,145],[125,146],[118,139]]
   ],
   7:[
    [[0,0],[240,0],[240,153],[137,153],[137,174],[134,186],[130,186],[130,169],[127,163],[119,164],[120,174],[124,179],[117,182],[110,178],[108,170],[102,166],[100,178],[98,185],[91,188],[82,185],[73,179],[65,178],[60,169],[53,166],[46,159],[40,154],[0,154]]
   ]
 };
 function clipFigure(g,n,pad){
   const paths=figureFeet[n];if(!paths)return;
   g.beginPath();for(const points of paths){for(let i=0;i<points.length;i++){const [x,y]=points[i];if(i===0)g.moveTo(x+pad,y+pad);else g.lineTo(x+pad,y+pad)}g.closePath()}g.clip()
 }
 const signatureIds=[...ORIGINAL_LEADERS,...EXTRA_LEADERS];
 const signatureArt=new Image();signatureArt.onload=()=>{for(let i=16;i<24;i++)unitArt.delete(i);schedule()};signatureArt.src='./art/signature-units-v22.webp';
 const newSignatureArt=new Image();newSignatureArt.onload=()=>{for(let i=24;i<28;i++)unitArt.delete(i);schedule()};newSignatureArt.src='./art/signature-units-v42.webp';
 const atlasHero=new Image();atlasHero.onload=()=>{unitArt.delete(15);schedule()};atlasHero.src='./art/atlas-jackson.webp?v=18';
 const baseSpriteIndex={12:0,13:1,14:2,4:3,6:4,5:5,7:6,15:7};
 const baseMinis=new Image();baseMinis.onload=()=>{for(const n of Object.keys(baseSpriteIndex))unitArt.delete(Number(n));schedule()};baseMinis.src='./art/unit-minis-v25.webp';
 const advancedArt=new Image();advancedArt.onload=()=>{for(let i=28;i<36;i++)unitArt.delete(i);schedule()};
 function unitArtwork(n){
   if(n>=28){if(!advancedArt.src)advancedArt.src='./art/military-minis-v46.webp';if(!advancedArt.complete||!advancedArt.naturalWidth)return null;
    if(unitArt.has(n))return unitArt.get(n);
    const i=n-28,side=256,source=makeCanvas(side),g=source.getContext('2d'),sw=advancedArt.naturalWidth/2,sh=advancedArt.naturalHeight/4;
    g.drawImage(advancedArt,(i%2)*sw,Math.floor(i/2)*sh,sw,sh,0,0,side,side);
    const mask=makeCanvas(side),m=mask.getContext('2d');m.drawImage(source,0,0);m.globalCompositeOperation='source-in';m.fillStyle='#07141c';m.fillRect(0,0,side,side);
    const outlined=makeCanvas(side),o=outlined.getContext('2d');for(let k=0;k<8;k++){const a=k*Math.PI/4;o.drawImage(mask,Math.cos(a)*2.6,Math.sin(a)*2.6)}o.drawImage(source,0,0);
    const subdued=makeCanvas(side),d=subdued.getContext('2d');d.filter='grayscale(55%) brightness(85%)';d.drawImage(outlined,0,0);
    const result={mask,outlined,subdued,bounds:artBounds(source)};unitArt.set(n,result);return result
   }
   if(Object.hasOwn(baseSpriteIndex,n)&&baseMinis.complete&&baseMinis.naturalWidth){
    if(unitArt.has(n))return unitArt.get(n);
    const side=256,i=baseSpriteIndex[n],source=makeCanvas(side),g=source.getContext('2d'),sw=baseMinis.naturalWidth/2,sh=baseMinis.naturalHeight/4;
    g.drawImage(baseMinis,(i%2)*sw,Math.floor(i/2)*sh,sw,sh,0,0,side,side);
    const mask=makeCanvas(side),m=mask.getContext('2d');m.drawImage(source,0,0);m.globalCompositeOperation='source-in';m.fillStyle='#07141c';m.fillRect(0,0,side,side);
    const outlined=makeCanvas(side),o=outlined.getContext('2d');for(let k=0;k<8;k++){const a=k*Math.PI/4;o.drawImage(mask,Math.cos(a)*2.6,Math.sin(a)*2.6)}o.drawImage(source,0,0);
    const subdued=makeCanvas(side),d=subdued.getContext('2d');d.filter='grayscale(55%) brightness(85%)';d.drawImage(outlined,0,0);
    const result={mask,outlined,subdued,bounds:artBounds(source)};unitArt.set(n,result);return result
   }

   if(n>=16){
    const extra=n>=24,atlas=extra?newSignatureArt:signatureArt;if(!atlas.complete||!atlas.naturalWidth)return null;
    if(unitArt.has(n))return unitArt.get(n);
    const side=256,source=makeCanvas(side),g=source.getContext('2d'),i=n-(extra?24:16),sw=atlas.naturalWidth/2,sh=atlas.naturalHeight/(extra?2:4);
    g.drawImage(atlas,(i%2)*sw,Math.floor(i/2)*sh,sw,sh,7,7,242,242);
    const mask=makeCanvas(side),m=mask.getContext('2d');m.drawImage(source,0,0);m.globalCompositeOperation='source-in';m.fillStyle='#07141c';m.fillRect(0,0,side,side);
    const outlined=makeCanvas(side),o=outlined.getContext('2d');for(let k=0;k<8;k++){const a=k*Math.PI/4;o.drawImage(mask,Math.cos(a)*3,Math.sin(a)*3)}o.drawImage(source,0,0);
    const subdued=makeCanvas(side),d=subdued.getContext('2d');d.filter='grayscale(55%) brightness(85%)';d.drawImage(outlined,0,0);
    const result={mask,outlined,subdued,ratio:1.17,bounds:artBounds(source)};unitArt.set(n,result);return result
   }

   if(n===15&&atlasHero.complete&&atlasHero.naturalWidth){
    if(unitArt.has(n))return unitArt.get(n);
    const side=256,source=makeCanvas(side),g=source.getContext('2d'),h=230,w=h*atlasHero.naturalWidth/atlasHero.naturalHeight;
    g.drawImage(atlasHero,(side-w)/2,12,w,h);
    const mask=makeCanvas(side),m=mask.getContext('2d');m.drawImage(source,0,0);m.globalCompositeOperation='source-in';m.fillStyle='#07141c';m.fillRect(0,0,side,side);
    const outlined=makeCanvas(side),o=outlined.getContext('2d');for(let i=0;i<8;i++){const a=i*Math.PI/4;o.drawImage(mask,Math.cos(a)*3,Math.sin(a)*3)}o.drawImage(source,0,0);
    const subdued=makeCanvas(side),d=subdued.getContext('2d');d.filter='grayscale(55%) brightness(85%)';d.drawImage(outlined,0,0);
    const result={mask,outlined,subdued,ratio:1.17,bounds:artBounds(source)};unitArt.set(n,result);return result
   }
   if(n===15)return null;

   if(n>=12){
    if(unitArt.has(n))return unitArt.get(n);
    const side=256,source=makeCanvas(side),g=source.getContext('2d');
    // Original map miniatures with no terrain base. Painted silhouette,
    // shield/weapon, bevelled armour and simple directional light.
    function poly(points,fill,stroke='#182433',width=5){g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=fill;g.fill();g.strokeStyle=stroke;g.lineWidth=width;g.lineJoin='round';g.stroke()}
    const grad=g.createLinearGradient(65,60,165,190);grad.addColorStop(0,'#b1bfad');grad.addColorStop(.45,'#657a81');grad.addColorStop(1,'#303b48');
    if(n===14){poly([[53,142],[63,100],[120,85],[169,87],[194,64],[214,73],[199,111],[190,145],[171,165],[165,204],[151,204],[149,163],[88,164],[79,206],[65,203],[68,166]],'#865b42');poly([[190,77],[201,55],[207,77]],'#bc9871');}
    const dy=n===14?-44:0;g.save();g.translate(0,dy);
    poly([[105,133],[117,133],[122,183],[113,209],[99,207],[103,184]],'#473b34');poly([[139,132],[151,135],[158,186],[153,209],[138,208],[140,182]],'#473b34');
    poly([[111,68],[142,66],[155,87],[165,142],[145,155],[114,153],[96,140],[96,93]],grad);
    poly([[105,50],[118,32],[138,33],[151,48],[145,72],[115,75]],'#d5ae84');poly([[103,50],[109,30],[132,23],[150,35],[155,50],[133,46],[109,56]],grad);
    poly([[97,91],[80,114],[84,133],[99,127],[111,102]],'#b89b7c');
    poly([[150,88],[169,105],[174,123],[163,132],[147,108]],'#b89b7c');
    if(n===13){g.strokeStyle='#cf9b5c';g.lineWidth=8;g.beginPath();g.ellipse(175,108,21,62,0,-Math.PI/2,Math.PI/2);g.stroke();g.strokeStyle='#f6e7c7';g.lineWidth=2;g.beginPath();g.moveTo(175,46);g.lineTo(175,170);g.stroke();g.strokeStyle='#f3db9f';g.lineWidth=4;g.beginPath();g.moveTo(158,110);g.lineTo(217,110);g.stroke();}
    else {poly([[64,97],[102,83],[134,99],[128,144],[103,170],[76,149]],'#b98642','#27313b');poly([[76,102],[103,93],[122,103],[117,139],[103,153],[86,140]],'#a94c38','#e8cca3',4);g.strokeStyle='#e3ded2';g.lineWidth=7;g.beginPath();g.moveTo(172,151);g.lineTo(190,38);g.stroke();poly([[181,45],[190,14],[199,44]],'#b9c8cc')}
    g.restore();const mask=makeCanvas(side),m=mask.getContext('2d');m.drawImage(source,0,0);m.globalCompositeOperation='source-in';m.fillStyle='#07141c';m.fillRect(0,0,side,side);
    const subdued=makeCanvas(side),d=subdued.getContext('2d');d.filter='grayscale(75%) brightness(85%)';d.drawImage(source,0,0);const result={mask,outlined:source,subdued,ratio:256/240,bounds:artBounds(source)};unitArt.set(n,result);return result
   }
   if(!sprites.complete||!sprites.naturalWidth)return null;
   if(unitArt.has(n))return unitArt.get(n);
   const sw=sprites.naturalWidth/4,sh=sprites.naturalHeight/3,pad=8,dim=240,side=dim+pad*2;
   const source=makeCanvas(side),g=source.getContext('2d');
   clipFigure(g,n,pad);g.drawImage(sprites,(n%4)*sw,Math.floor(n/4)*sh,sw,sh,pad,pad,dim,dim);
   const mask=makeCanvas(side),m=mask.getContext('2d');m.drawImage(source,0,0);m.globalCompositeOperation='source-in';m.fillStyle='#07141c';m.fillRect(0,0,side,side);
   const outlined=makeCanvas(side),o=outlined.getContext('2d');
   // Outer silhouette + tighter dark edge, baked once, not a filter each frame.
   o.globalAlpha=.42;for(let i=0;i<8;i++){let a=i*Math.PI/4;o.drawImage(mask,Math.cos(a)*6,Math.sin(a)*6)}
   o.globalAlpha=.95;for(let i=0;i<8;i++){let a=i*Math.PI/4;o.drawImage(mask,Math.cos(a)*3,Math.sin(a)*3)}
   o.globalAlpha=1;o.drawImage(source,0,0);
   const subdued=makeCanvas(side),d=subdued.getContext('2d');d.drawImage(outlined,0,0);const pixels=d.getImageData(0,0,side,side),bytes=pixels.data;
   for(let i=0;i<bytes.length;i+=4){const grey=bytes[i]*.213+bytes[i+1]*.715+bytes[i+2]*.072;for(let j=0;j<3;j++)bytes[i+j]=Math.round((bytes[i+j]*.26+grey*.74)*.88)}d.putImageData(pixels,0,0);
   const result={mask,outlined,subdued,ratio:side/dim,bounds:artBounds(source)};unitArt.set(n,result);return result
 }
 function ellipseShade(x,y,rx,ry,alpha){
   ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);const grad=ctx.createRadialGradient(0,0,.13,0,0,1);
   grad.addColorStop(0,'rgba(5,15,20,'+alpha+')');grad.addColorStop(.58,'rgba(5,15,20,'+(alpha*.63)+')');grad.addColorStop(1,'rgba(5,15,20,0)');
   ctx.fillStyle=grad;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 function unitShadow(x,y,size,n,flip){
   const art=unitArtwork(n),foot=y+size*.17;
   ellipseShade(x+size*.045,foot,size*.40,size*.13,.73);
   if(!art)return;
   // Project the figure silhouette onto the map plane. Flip the figure when
   // walking west, but never reverse the direction of the sun.
   const layout=layoutArt(art,size,n),side=art.mask.width*layout.scale;
   ctx.save();ctx.translate(x+size*.12,foot+size*.06);
   ctx.transform(flip?-1:1,0,-.45,.29,0,0);ctx.globalAlpha=.29;
   ctx.drawImage(art.mask,layout.left,layout.top,side,side);ctx.restore()
 }
 function drawUnitArt(n,x,y,size,flip,ready,gait=0){
   const art=unitArtwork(n);if(!art)return false;
   const layout=layoutArt(art,size,n),side=art.mask.width*layout.scale;
   ctx.save();ctx.translate(x,y+size*.17);if(gait)ctx.rotate(gait);if(flip)ctx.scale(-1,1);
   ctx.drawImage(ready?art.outlined:art.subdued,layout.left,layout.top,side,side);ctx.restore();return true
 }
 const fogTiles=[];
 function fogTile(k){
   const variant=k%5;if(fogTiles[variant])return fogTiles[variant];
   const c=makeCanvas(TEX),g=c.getContext('2d'),mid=TEX/2;
   const grad=g.createLinearGradient(0,0,TEX,TEX);grad.addColorStop(0,'#41494c');grad.addColorStop(.48,'#303b42');grad.addColorStop(1,'#222d35');g.fillStyle=grad;g.fillRect(0,0,TEX,TEX);
   // Subtle engraved shading: only five tiny cached canvases, no extra asset.
   for(let j=0;j<1200;j++){const x=rnd(j*31+variant*79)*TEX,y=rnd(j*91+variant*37+3)*TEX;g.fillStyle=j%2?'#e3d8bd0a':'#080e1512';g.fillRect(x,y,1+(j%3===0),1)}
   function hex(r){g.beginPath();for(let j=0;j<6;j++){let a=(j*60-90)*Math.PI/180,x=mid+Math.cos(a)*r,y=mid+Math.sin(a)*r;j===0?g.moveTo(x,y):g.lineTo(x,y)}g.closePath()}
   hex(mid-4);g.strokeStyle='#0b18257d';g.lineWidth=4;g.stroke();
   hex(mid-8);g.strokeStyle='#a8aca344';g.lineWidth=1.3;g.stroke();
   // Compass medallions read like cartographic decoration, not unexplored terrain.
   if(variant===0||variant===3){g.save();g.translate(mid,mid);g.strokeStyle='#d8cab72f';g.lineWidth=1.4;g.beginPath();g.arc(0,0,27,0,Math.PI*2);g.stroke();g.beginPath();g.arc(0,0,20,0,Math.PI*2);g.stroke();g.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8,r=i%2?8:i%4?22:31;const x=Math.cos(a)*r,y=Math.sin(a)*r;i===0?g.moveTo(x,y):g.lineTo(x,y)}g.closePath();g.stroke();g.restore()}
   else{hex(44);g.strokeStyle='#d8cab715';g.lineWidth=1.5;g.stroke()}
   fogTiles[variant]=c;return c
 }
 const edgeLayer=makeCanvas(TEX),edgeCtx=edgeLayer.getContext('2d');
 function edgeNeighbors(k){const [x,y]=xy(k),d=y&1;return [[x+d,y-1],[x+1,y],[x+d,y+1],[x+d-1,y+1],[x-1,y],[x+d-1,y-1]].map(p=>id(...p))}
 function material(k){const t=world.map[k];if(world.state.improvements[k]==='farm'||t.terrain==='grass'&&t.resource==='grain')return 8;if(t.terrain==='water')return 6;if(['forest','hill','mountain'].includes(t.terrain))return 0;return ART[t.terrain]}
 function materialSource(a){if(patternTiles.has(a))return patternTiles.get(a);let c=makeCanvas(288),g=c.getContext('2d'),stamp=makeCanvas(144),b=stamp.getContext('2d');const sw=atlas.naturalWidth/3,sh=atlas.naturalHeight/3;b.drawImage(atlas,(a%3)*sw+2,Math.floor(a/3)*sh+2,sw-4,sh-4,0,0,144,144);for(let y=0;y<2;y++)for(let x=0;x<2;x++){g.save();g.translate(x?288:0,y?288:0);g.scale(x?-1:1,y?-1:1);g.drawImage(stamp,0,0);g.restore()}patternTiles.set(a,c);return c}
 function paintMaterial(g,a,wx,wy){const source=materialSource(a);const pat=g.createPattern(source,'repeat');g.save();g.translate(-wx,-wy);g.fillStyle=pat;g.fillRect(wx,wy,TEX,TEX);g.restore()}
 function terrainImage(k){
   let mt=material(k),ns=edgeNeighbors(k),adj=ns.map(n=>n>=0&&world.seen.has(n)?material(n):-1),heights=ns.map(n=>n>=0&&world.seen.has(n)?LAND_HEIGHT[world.map[n].terrain]:-1),height=LAND_HEIGHT[world.map[k].terrain],key=k+':'+mt+':'+adj.join('.')+':'+heights.join('.');
   let c=terrainCache.get(key);if(c){terrainCache.delete(key);terrainCache.set(key,c);return c}
   c=makeCanvas(TEX);const g=c.getContext('2d'),[tx,ty]=xy(k),wx=mapX(tx,ty,TR)-TR,wy=ty*1.5*TR-TR;
   paintMaterial(g,mt,wx,wy);
   for(let j=0;j<6;j++){const a=adj[j];if(a<0)continue;const angle=(j*60-60)*Math.PI/180,nx=Math.cos(angle),ny=Math.sin(angle),outerX=TR+nx*AP,outerY=TR+ny*AP,inX=TR+nx*(AP-TR*.33),inY=TR+ny*(AP-TR*.33);
     if(a!==mt&&a!==6&&mt!==6){edgeCtx.clearRect(0,0,TEX,TEX);paintMaterial(edgeCtx,a,wx,wy);edgeCtx.globalCompositeOperation='destination-in';let grad=edgeCtx.createLinearGradient(inX,inY,outerX,outerY);grad.addColorStop(0,'rgba(0,0,0,0)');grad.addColorStop(.45,'rgba(0,0,0,.17)');grad.addColorStop(1,'rgba(0,0,0,.50)');edgeCtx.fillStyle=grad;edgeCtx.fillRect(0,0,TEX,TEX);edgeCtx.globalCompositeOperation='source-over';g.drawImage(edgeLayer,0,0)}
     if((a===6)!==(mt===6)){let coast=g.createLinearGradient(inX,inY,outerX,outerY);if(mt===6){coast.addColorStop(0,'#126f8200');coast.addColorStop(.65,'#39b2a76b');coast.addColorStop(1,'#78ccbdc9')}else{coast.addColorStop(0,'#dcbe8300');coast.addColorStop(.55,'#e2c38c95');coast.addColorStop(1,'#e8cea8e8')}g.fillStyle=coast;g.fillRect(0,0,TEX,TEX)}
     const delta=height-heights[j],light=-(nx+ny)*.707;if(Math.abs(delta)>.15){let amount=Math.min(.17,Math.abs(delta)*.20),bright=delta*light>0,shade=g.createLinearGradient(inX,inY,outerX,outerY);shade.addColorStop(0,'rgba(0,0,0,0)');shade.addColorStop(1,bright?'rgba(255,241,195,'+amount+')':'rgba(0,9,20,'+amount+')');g.fillStyle=shade;g.fillRect(0,0,TEX,TEX)}
   }
   terrainCache.set(key,c);if(terrainCache.size>144)terrainCache.delete(terrainCache.keys().next().value);return c
 }

 function refreshChrome(){
   const bounds=canvas.getBoundingClientRect();chromeBoxes=[];
   for(const el of document.querySelectorAll('.mast,.hud,.nav,.map-tools,.inspector,#turn-control,#overview,#attention,#map-label')){const q=el.getBoundingClientRect();if(q.width&&q.height&&q.right>bounds.left&&q.left<bounds.right&&q.bottom>bounds.top&&q.top<bounds.bottom)chromeBoxes.push({x:q.left-bounds.left,y:q.top-bounds.top,w:q.width,h:q.height})}
 }
 function resize(){let rect=canvas.getBoundingClientRect(),ow=w,oh=h;if(rect.width<=1||rect.height<=1)return;w=rect.width;h=rect.height;dpr=Math.min(2,devicePixelRatio||1);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);refreshChrome();if(world&&(lastCentre===null||ow<=1||oh<=1))center(lastCentre??originTile(world.state));else{if(ow>1&&oh>1){view.x+=(w-ow)/2;view.y+=(h-oh)/2}draw()}}
 resize();new ResizeObserver(resize).observe(canvas);const chromeObserver=new ResizeObserver(()=>{refreshChrome();schedule()});for(const el of document.querySelectorAll('.mast,.hud,.nav,.map-tools,.inspector,#turn-control,#overview,#attention,#map-label'))chromeObserver.observe(el);
 function hexPath(c,r){ctx.beginPath();for(let j=0;j<6;j++){let a=(j*60-90)*Math.PI/180,x=c[0]+r*Math.cos(a),y=c[1]+r*TILT*Math.sin(a);j===0?ctx.moveTo(x,y):ctx.lineTo(x,y)}ctx.closePath()}
 function pos(k){let [x,y]=xy(k);return [view.x+mapX(x,y,view.r),view.y+mapY(y,view.r)]}
 function color(tile){return TERRAIN[tile.terrain][1]}
 function label(str,x,y,size=12,color='#fff6da',font='bold'){ctx.font=font+' '+size+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=3;ctx.strokeStyle='#081b20cf';ctx.strokeText(str,x,y);ctx.fillStyle=color;ctx.fillText(str,x,y)}
 function plant(x,y,s,c){ctx.fillStyle='#132c27';ctx.fillRect(x-s*.08,y-s*.15,s*.16,s*.55);ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x,y-s);ctx.lineTo(x-s*.58,y+s*.15);ctx.lineTo(x+s*.6,y+s*.15);ctx.closePath();ctx.fill();ctx.fillStyle='#a7c6a325';ctx.beginPath();ctx.moveTo(x,y-s);ctx.lineTo(x,y+s*.15);ctx.lineTo(x+s*.6,y+s*.15);ctx.closePath();ctx.fill()}
 function tileArt(tile,x,y,r){if(atlas.complete&&atlas.naturalWidth){ctx.drawImage(terrainImage(tile.i),x-r,y-r*TILT,2*r,2*r*TILT);return}
 ctx.fillStyle=color(tile);ctx.fillRect(x-r,y-r,2*r,2*r);
 let grad=ctx.createLinearGradient(x-r,y-r,x+r,y+r);grad.addColorStop(0,'#ffffff26');grad.addColorStop(.5,'#ffffff00');grad.addColorStop(1,'#00000050');ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,2*r,2*r);
 for(let j=0;j<9;j++){let a=rnd(tile.i*29+j*19),b=rnd(tile.i*53+j*43),px=x+(a-.5)*r*1.7,py=y+(b-.5)*r*1.6;if(tile.terrain==='forest'){plant(px,py,r*(.16+b*.22),j%2?'#25513d':'#3f7950')}else if(tile.terrain==='hill'||tile.terrain==='mountain'){let z=r*(.22+a*.36);ctx.fillStyle=j%2?'#5e6b67':'#adac89';ctx.beginPath();ctx.moveTo(px-z,py+z*.45);ctx.lineTo(px,py-z);ctx.lineTo(px+z,py+z*.45);ctx.fill();if(tile.terrain==='mountain'){ctx.fillStyle='#e0e8de';ctx.beginPath();ctx.moveTo(px,py-z);ctx.lineTo(px-z*.27,py-z*.30);ctx.lineTo(px+z*.21,py-z*.2);ctx.fill()}}else if(tile.terrain==='water'){ctx.strokeStyle='#a5d5d022';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(px-r*.15,py);ctx.quadraticCurveTo(px,py-r*.07,px+r*.18,py);ctx.stroke()}else{ctx.fillStyle='#ffffff19';ctx.fillRect(px,py,r*.08,r*.03)}}}
 function tacticalMark(tile,x,y,r){
  const z=r*.25;if(r<19)return;ctx.save();ctx.strokeStyle='#f0ead077';ctx.fillStyle='#182d2e88';ctx.lineWidth=Math.max(1,r*.032);ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();
  if(tile.terrain==='forest'){for(const a of [-.5,.5]){const cx=x+a*z;ctx.moveTo(cx,y-z*.75);ctx.lineTo(cx-z*.43,y+z*.25);ctx.lineTo(cx+z*.43,y+z*.25);ctx.closePath()}ctx.fill();ctx.stroke()}
  else if(tile.terrain==='mountain'||tile.terrain==='hill'){ctx.moveTo(x-z,y+z*.5);ctx.lineTo(x-z*.25,y-z*.65);ctx.lineTo(x+z*.28,y+z*.15);ctx.lineTo(x+z*.6,y-z*.3);ctx.lineTo(x+z,y+z*.5);ctx.stroke()}
  else if(tile.terrain==='water'){for(let k=0;k<2;k++){ctx.moveTo(x-z,y+(k-.5)*z*.6);ctx.quadraticCurveTo(x,y+(k-.5)*z*.6-z*.35,x+z,y+(k-.5)*z*.6)}ctx.stroke()}
  else if(tile.terrain==='desert'){ctx.moveTo(x-z,y+z*.3);ctx.quadraticCurveTo(x,y-z*.7,x+z,y+z*.3);ctx.stroke()}
  else if(tile.terrain==='tundra'){for(let k=0;k<3;k++){const a=k*Math.PI/3;ctx.moveTo(x-Math.cos(a)*z*.6,y-Math.sin(a)*z*.6);ctx.lineTo(x+Math.cos(a)*z*.6,y+Math.sin(a)*z*.6)}ctx.stroke()}
  ctx.restore()
 }
 function tacticalUnit(u,x,y,rr,active,ready){const radius=Math.max(10,rr*.92),color=u.faction?RIVALS[u.faction-1].color:active?'#f8de93':ready?'#a3ddc3':'#83929c';ctx.save();ctx.shadowColor='#061622';ctx.shadowBlur=2;ctx.beginPath();ctx.arc(x,y,radius+2,0,Math.PI*2);ctx.fillStyle='#102332';ctx.fill();ctx.shadowBlur=0;ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();ctx.strokeStyle=active?'#fff1bd':'#dce8eb';ctx.lineWidth=active?2:1;ctx.stroke();ctx.fillStyle='#142431';ctx.textAlign='center';ctx.textBaseline='middle';const marker=UNIT_MARKERS[u.type]?.[0]||'?';ctx.font='800 '+Math.max(7,radius*(marker.length===2?.75:1))+'px system-ui';ctx.fillText(marker,x,y+.5);ctx.restore();return radius}
 function draw(){if(!world||w<=1||h<=1)return;const {phase,build,rivals}=frameMotion();ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#091522';ctx.fillRect(0,0,w,h);const r=view.r,seen=world.seen,own=world.owner,tactical=mode==='tactical';unitTargets=[];cityTargets=[];resourceTargets=[];
 for(let k=0;k<N;k++){let [x,y]=pos(k);if(x<-r||x>w+r||y<-r||y>h+r)continue;let t=world.map[k],known=seen.has(k);hexPath([x,y],r+.25);ctx.save();ctx.clip();if(known){if(tactical){ctx.fillStyle=TACTICAL_PALETTE[t.terrain]||'#6d838b';ctx.fillRect(x-r,y-r,2*r,2*r)}else tileArt(t,x,y,r)}else{if(tactical){ctx.fillStyle='#182b36';ctx.fillRect(x-r,y-r,2*r,2*r)}else ctx.drawImage(fogTile(k),x-r,y-r*TILT,2*r,2*r*TILT);hexPath([x,y],r+.25);}
 if(known&&own[k]>=0){ctx.fillStyle=own[k]===0?'#53e5c61a':(RIVALS[own[k]-1]?.color||'#aaa')+'24';ctx.fillRect(x-r,y-r,2*r,2*r)}
 ctx.restore();ctx.strokeStyle=tactical?'#132833a6':known?'#202d2a30':'#141f28a6';ctx.lineWidth=tactical?1.1:known?.6:1.2;ctx.stroke();
 if(!phase&&reachable.has(k)){hexPath([x,y],r-2);ctx.fillStyle='#6bf1ff24';ctx.fill();ctx.strokeStyle='#102b3dba';ctx.lineWidth=3.5;ctx.stroke();ctx.strokeStyle='#b3f0f7d9';ctx.lineWidth=1.8;ctx.stroke();}
 if(!known)continue;
 }
 // Terrain features are original alpha sprites, depth-sorted by row, not painted into repeated square tiles.
 const cityTiles=new Set([...world.state.cities,...world.state.rivals.flatMap(q=>q.cities)].map(c=>c.tile));
 for(let k=0;k<N;k++){if(!seen.has(k))continue;let [x,y]=pos(k);if(x<-2*r||x>w+2*r||y<-2*r||y>h+2*r)continue;
   const t=world.map[k],imp=world.state.improvements[k],n=rnd(k*117+9),o=rnd(k*31+8),occupied=cityTiles.has(k);
   if(tactical){if(!occupied&&!imp)tacticalMark(t,x,y,r);if(imp&&!occupied)label({farm:'F',mine:'M',trade:'T'}[imp],x,y,Math.max(9,r*.24),'#f4e8bf')}
   else if(occupied&&imp){const a=({farm:4,mine:5,trade:6})[imp],progress=work?.tile===k?build:1;prop(a,x+r*.53,y+r*.32,r*.73,.25+.75*progress)}
   if(!tactical&&!occupied){
     if(imp){const a=({farm:4,mine:5,trade:6})[imp];const progress=work?.tile===k?build:1;prop(a,x,y+r*.25,r*(1.26+.18*progress),.25+.75*progress)}
     else if(t.terrain==='mountain')prop(0,x,y+r*.28,r*1.94);
     else if(t.terrain==='hill')prop(1,x,y+r*.29,r*1.66);
     else if(t.terrain==='forest'){prop(n>.52?2:3,x-r*.22,y+r*.12,r*1.15);prop(n>.52?3:2,x+r*.29,y+r*.42,r*.91)}
     else if(t.terrain==='desert'&&n>.36)prop(10,x+(o-.5)*r*.45,y+r*.28,r*1.25);
     else if(t.terrain==='tundra')prop(11,x,y+r*.28,r*1.35);

     if(t.site)prop(8,x+r*.16,y+r*.19,r*.91)
   }
   if(t.site)label((world.state.attunedGates||[]).includes(k)?'✦':'✧',x,y-r*.38,Math.max(13,r*.36),(world.state.attunedGates||[]).includes(k)?'#9bfff4':'#ffeb93');
   // Resource badges are drawn in a final legibility pass above terrain and units.
   if(!tactical&&imp&&(!scenery.complete||!scenery.naturalWidth))label({farm:'▧',mine:'⚒',trade:'═'}[imp],x,y,Math.max(12,r*.27),'#e1f5d9');
   if(work?.tile===k){const z=.2+.8*(1-build);hexPath([x,y],r*(.45+build*.52));ctx.strokeStyle='rgba(255,234,157,'+z+')';ctx.lineWidth=3*(1-build)+.8;ctx.stroke()}
 }
 // Borders use exact shared hex vertices, with one stroke per faction.
 // Painting all under-strokes before the colours removes capped seams and little
 // gaps at corners; a shared frontier is emitted once, for the lower owner id.
 const frontiers=new Map();
 for(let k=0;k<N;k++){if(!seen.has(k)||own[k]<0)continue;let [x,y]=pos(k);if(x<-r||x>w+r||y<-r||y>h+r)continue;
  const ns=edgeNeighbors(k),country=own[k];if(!frontiers.has(country))frontiers.set(country,new Path2D());const outline=frontiers.get(country);
  for(let j=0;j<6;j++){const n=ns[j];if(n>=0&&seen.has(n)&&(own[n]===country||(own[n]>=0&&own[n]<country)))continue;
   const [ax,ay,bx,by]=hexEdge(x,y,r,j);outline.moveTo(ax,ay);outline.lineTo(bx,by);
  }
 }
 ctx.save();ctx.lineJoin='round';ctx.lineCap='round';ctx.lineWidth=4.2;ctx.strokeStyle='#193928bb';for(const path of frontiers.values())ctx.stroke(path);
 ctx.lineWidth=2.2;for(const [country,path] of frontiers.entries()){ctx.strokeStyle=country===0?'#a9eb91':RIVALS[country-1].color;ctx.stroke(path)}ctx.restore();
 if(!phase&&previewPath.length>1){ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();for(let i=0;i<previewPath.length;i++){const [x,y]=pos(previewPath[i]);if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.strokeStyle='#092a3bcf';ctx.lineWidth=6;ctx.stroke();ctx.strokeStyle='#ffe7a5';ctx.lineWidth=2.8;ctx.setLineDash([7,4]);ctx.stroke();ctx.setLineDash([]);for(let i=1;i<previewPath.length;i++){const [x,y]=pos(previewPath[i]);ctx.fillStyle='#ffdb8b';ctx.strokeStyle='#122b3c';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(x,y,i===previewPath.length-1?5:3,0,Math.PI*2);ctx.fill();ctx.stroke()}ctx.restore()}
 if(selection>=0){let p=pos(selection);hexPath(p,r*.95);ctx.strokeStyle='#143340c0';ctx.lineWidth=6;ctx.stroke();ctx.strokeStyle='#ffe069';ctx.lineWidth=3.4;ctx.stroke()}
 // Cities get a castle silhouette and a distinct banner; labels are drawn over the tiles.
 const resourcePins=[],labelPainters=[];
 for(let k=0;k<N;k++){if(!seen.has(k)||!world.map[k].resource)continue;const [x,y]=pos(k);if(x<-r||x>w+r||y<-r||y>h+r)continue;
  const br=Math.min(12,Math.max(8,r*.15)),spot=badgeInHex(x,y,r,br,x-r*.27,y+r*.22);
  resourcePins.push({tile:k,cx:x,cy:y,br,x:spot.x,y:spot.y});
 }
 const cityList=[...world.state.cities.map(c=>({...c,faction:0})),...world.state.rivals.flatMap((ra,j)=>ra.cities.map(c=>({...c,name:c.name||ra.name,faction:j+1})))];
 for(const c of cityList){if(!seen.has(c.tile))continue;let [x,y]=pos(c.tile);if(x<-r||x>w+r||y<-r||y>h+r)continue;let clr=c.faction===0?'#a4efd2':RIVALS[c.faction-1].color;ctx.fillStyle='#0f272dc9';ctx.beginPath();ctx.ellipse(x,y+r*.06,r*.51,r*.26,0,0,Math.PI*2);ctx.fill();
 let tier=c.faction===0?world.state.techs.length:world.state.rivals[c.faction-1].tier;let era=tier>=7?3:tier>=4?2:tier>=2?1:0;let cityScale=work?.tile===c.tile&&!world.state.improvements[c.tile]?(.75+.25*build):1;let drawn=!tactical&&sprite(era,x,y-r*.18,r*1.86*cityScale);if(!drawn){ctx.fillStyle='#c2b9a0';ctx.strokeStyle='#333f3b';ctx.lineWidth=1.4;ctx.fillRect(x-r*.34,y-r*.27,r*.68,r*.48);ctx.strokeRect(x-r*.34,y-r*.27,r*.68,r*.48);for(let d of [-.28,0,.28]){ctx.fillStyle='#d2cbb4';ctx.fillRect(x+r*d-r*.11,y-r*.45,r*.23,r*.55);ctx.fillStyle=clr;ctx.beginPath();ctx.moveTo(x+r*d-r*.13,y-r*.45);ctx.lineTo(x+r*d,y-r*.64);ctx.lineTo(x+r*d+r*.13,y-r*.45);ctx.fill()}}
 if(!tactical&&c.buildings?.includes('greatlibrary'))sprite(9,x+r*.56,y-r*.46,r*.68);else if(!tactical&&c.buildings?.includes('aqueduct'))sprite(10,x+r*.56,y-r*.46,r*.68);else if(!tactical&&c.buildings?.includes('canal'))sprite(11,x+r*.56,y-r*.46,r*.68);else if(!tactical&&c.buildings?.includes('observatory'))sprite(8,x+r*.56,y-r*.46,r*.68);
 if(!tactical&&c.pop>1&&r>28){prop(7,x-r*.56,y+r*.29,Math.min(r*.69,r*(.44+c.pop*.035)));if(c.pop>3)prop(7,x+r*.6,y+r*.27,r*.61)}
 const name=c.name.toUpperCase(),fs=Math.max(11,Math.min(15,r*.30));ctx.font='700 '+fs+'px system-ui';const tw=Math.max(58,ctx.measureText(name).width+fs*2.5),bh=Math.max(23,fs*1.6),preferredY=y-r*.97;
 const nearPins=resourcePins.filter(p=>Math.abs(p.x-x)<r*2.6+tw/2&&Math.abs(p.y-preferredY)<r*2.4).map(p=>({x:p.x-p.br-1,y:p.y-p.br-1,w:p.br*2+2,h:p.br*2+2}));const baseObstacles=[...chromeBoxes,...cityTargets];const withPins=placeMapLabel(x,preferredY,tw+8,bh+8,w,h,[...baseObstacles,...nearPins]);const placed=withPins&&Math.hypot(withPins.x-x,withPins.y-preferredY)<=Math.max(80,r*1.6)?withPins:placeMapLabel(x,preferredY,tw+8,bh+8,w,h,baseObstacles);if(!placed||((x<0||x>w||y<0||y>h)&&Math.hypot(placed.x-x,placed.y-preferredY)>Math.max(100,r*2.8)))continue;const bx=placed.x,by=placed.y;
 cityTargets.push({id:c.id,faction:c.faction,tile:c.tile,x:bx-tw/2-5,y:by-bh/2-6,w:tw+10,h:bh+12});
 labelPainters.push(()=>{ctx.font='700 '+fs+'px system-ui';if(Math.abs(bx-x)>5||Math.abs(by-preferredY)>5){ctx.beginPath();ctx.moveTo(x,Math.max(preferredY,y-r*.4));ctx.lineTo(bx,by+bh*.45);ctx.strokeStyle='#081a21b0';ctx.lineWidth=3;ctx.stroke();ctx.strokeStyle=clr;ctx.lineWidth=1.25;ctx.stroke()}
 ctx.fillStyle='#06111bc9';ctx.beginPath();ctx.roundRect(bx-tw/2-2,by-bh/2+2,tw+4,bh+3,6);ctx.fill();ctx.fillStyle=c.faction===0?'#0b243efc':'#402135f8';ctx.beginPath();ctx.roundRect(bx-tw/2,by-bh/2,tw,bh,5);ctx.fill();ctx.strokeStyle=clr;ctx.lineWidth=c.tile===selection?1.8:1.1;ctx.stroke();ctx.fillStyle='#ffffff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(name,bx-fs*.43,by);
 ctx.fillStyle=c.faction===0?'#bcebd7':clr;ctx.beginPath();ctx.arc(bx+tw/2-bh*.46,by,bh*.36,0,2*Math.PI);ctx.fill();ctx.fillStyle='#183241';ctx.font='800 '+Math.max(10,fs*.8)+'px system-ui';ctx.fillText(c.pop,bx+tw/2-bh*.46,by);
 if(c.faction===0){const threat=world.state.rivals.some(r=>r.war&&(r.units||[]).some(u=>seen.has(u.tile)&&isMilitary(u)&&distance(u.tile,c.tile)<=2));if(!c.project||threat){ctx.fillStyle=threat?'#d6493b':'#f5ce82';ctx.beginPath();ctx.arc(bx+tw/2,by-bh/2,8,0,2*Math.PI);ctx.fill();ctx.strokeStyle='#142030';ctx.lineWidth=1.5;ctx.stroke();ctx.font='800 10px system-ui';ctx.fillStyle=threat?'#fff':'#182b34';ctx.fillText('!',bx+tw/2,by-bh/2)}}});
 }
 // Miniatures are composed in ground-shadow and depth-sorted figure passes.
 // Shadows stay attached to the moving unit rather than jumping to its destination.
 const unitGroups=new Map(),figures=[];
 for(const u of [...world.state.units,...world.state.rivals.flatMap((r,j)=>(r.units||[]).filter(u=>seen.has(u.tile)).map(u=>({...u,faction:j+1})))]){if(!unitGroups.has(u.tile))unitGroups.set(u.tile,[]);unitGroups.get(u.tile).push(u)}
 for(const [tile,peers] of unitGroups){let [cx,cy]=pos(tile);if((cx<-2*r||cx>w+2*r||cy<-2*r||cy>h+2*r)&&!peers.some(u=>u.id===phase?.id||rivals.has(u.id)))continue;
 const isCity=cityList.some(c=>c.tile===tile);
 for(let ix=0;ix<peers.length;ix++){const u=peers[ix],active=u.id===selectedUnit,columns=Math.min(peers.length,3),row=Math.floor(ix/3);
 let x=cx+(ix%3-(columns-1)/2)*r*.93,y=cy+(isCity?r*.68:r*.15)+row*r*.62,rr=Math.max(9,r*.34),size=Math.max(32,r*1.47);
 const travel=phase?.id===u.id?phase:rivals.get(u.id),traveling=!!travel;if(traveling){x=travel.x;y=travel.y}
 figures.push({u,active,x,y,cx,cy,rr,size,traveling,flip:traveling&&travel.flip,gait:traveling?travel.gait:0,ready:!!u.faction||!!u.mp&&!waiting.has(u.id),n:signatureIds.includes(u.variant)?16+signatureIds.indexOf(u.variant):unitArtIndex[u.type]});
 }}
 figures.sort((a,b)=>a.y-b.y||a.x-b.x);
 if(!tactical)for(const f of figures)unitShadow(f.x,f.y,f.size,f.n,f.flip);
 const badgeBoxes=[...cityTargets,...chromeBoxes],resolvedPins=[];
 for(const p of resourcePins){
  const spot=openBadgeSlot(p.cx,p.cy,r,p.br,p.x,p.y,badgeBoxes)||openBadgeSlot(p.cx,p.cy,r,2,p.x,p.y,badgeBoxes);
  if(!spot)continue;
  const {x,y,br}=spot;resolvedPins.push({...p,x,y,br});badgeBoxes.push({x:x-br,y:y-br,w:br*2,h:br*2});
 }

 for(const {u,active,x,y,cx,cy,rr,size,traveling,flip,n,ready,gait} of figures){
 // No miniature pedestal: feet and wheels rest directly on the map. Only the
 // selected piece gets a very thin ground ring, painted under the figure art.
 const foot=y+size*.17;
 if(active){ctx.strokeStyle='#392b17b0';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(x,foot,rr*1.23,rr*.43,0,0,Math.PI*2);ctx.stroke();ctx.strokeStyle='#ffdf86';ctx.lineWidth=2;ctx.stroke()}
 if(tactical){const br=tacticalUnit(u,x,y,rr,active,ready);badgeBoxes.push({x:x-br-2,y:y-br-2,w:2*br+4,h:2*br+4})}else if(!drawUnitArt(n,x,y,size,flip,ready||active,gait))label(unitGlyph[u.type],x,y,Math.max(16,rr*1.3),active?'#f1cb83':'#e5f2df');
 // A discreet, high-contrast type badge supports recognition at minimum zoom.
 const preferred=Math.min(12,Math.max(7,r*.16)),spot=traveling?{x:x+rr*.58,y:y+rr*.30,br:preferred}:openBadgeSlot(cx,cy,r,preferred,x+rr*.58,y+rr*.30,badgeBoxes);
 if(spot&&!tactical){const {x:bx,y:by,br}=spot;badgeBoxes.push({x:bx-br,y:by-br,w:br*2,h:br*2});ctx.beginPath();ctx.arc(bx,by,br+1.5,0,2*Math.PI);ctx.fillStyle='#071321';ctx.fill();
 ctx.beginPath();ctx.arc(bx,by,br,0,2*Math.PI);ctx.fillStyle=u.faction?RIVALS[u.faction-1].color:active?'#ffdc8c':ready?'#17354b':'#485762';ctx.fill();ctx.strokeStyle=active?'#fff1bc':ready&&!u.faction?'#ffd777':ready?'#d2f5ee':'#89969d';ctx.lineWidth=1;ctx.stroke();ctx.fillStyle=u.faction||active?'#142334':'#ffffff';
 const marker=UNIT_MARKERS[u.type]?.[0]||'?';ctx.font='800 '+(marker.length===2?Math.max(6,br*.85):Math.max(7,br))+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(marker,bx,by+.5);
 unitTargets.push({id:u.id,faction:u.faction||0,tile:u.tile,x:bx,y:by,r:Math.max(9,br),badge:true})}
 if(isMilitary(u)){const bw=Math.max(19,r*.56),hh=4,px=x-bw/2,py=tactical?y-rr-8:foot-size*(mountedFigure(n)?1.05:.84)-7;ctx.fillStyle='#081522';ctx.fillRect(px-1,py-1,bw+2,hh+2);ctx.fillStyle=u.faction?'#ed7d68':'#93e4aa';ctx.fillRect(px,py,bw*health(u)/100,hh);const rank=veteranRank(u);if(rank&&r>=28){ctx.fillStyle='#ffdf88';for(let k=0;k<rank;k++){const cx=x+(k-(rank-1)/2)*5;ctx.beginPath();ctx.moveTo(cx-2.5,py-3);ctx.lineTo(cx,py-6.5);ctx.lineTo(cx+2.5,py-3);ctx.closePath();ctx.fill()}}badgeBoxes.push({x:px,y:py-(rank&&r>=28?7:0),w:bw,h:hh+(rank&&r>=28?7:0)})}
 unitTargets.push({id:u.id,faction:u.faction||0,tile:u.tile,x,y:tactical?y:y-size*.10,r:tactical?Math.max(14,rr):Math.max(15,size*.44),badge:false});
 }
 // The numbers are actual Sprout path costs, not distance estimates.
 if(!phase&&reachable instanceof Map&&r>=25){for(const [k,cost] of reachable){if(!tactical&&cost===1)continue;if(cityTiles.has(k)||unitGroups.has(k))continue;const [cx,cy]=pos(k);if(cx<-r||cx>w+r||cy<-r||cy>h+r)continue;const spot=openBadgeSlot(cx,cy,r,Math.min(10,Math.max(7,r*.16)),cx,cy-r*.32,badgeBoxes);if(!spot)continue;const {x,y,br}=spot,value=movementCostLabel(reachable,k);if(!value)continue;ctx.beginPath();ctx.arc(x,y,br,0,2*Math.PI);ctx.fillStyle='#102c3be8';ctx.fill();ctx.strokeStyle='#b9e4e8';ctx.lineWidth=1;ctx.stroke();ctx.font='750 '+Math.max(9,br)+'px system-ui';ctx.fillStyle='#d6f4f0';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(value,x,y);badgeBoxes.push({x:x-br,y:y-br,w:br*2,h:br*2})}}
 // Mark legal targets in red, before the resource pass, while keeping
 // the terrain and resource symbols unobstructed.
 const activeUnit=world.state.units.find(u=>u.id===selectedUnit);
 for(const t of combatTargets(world.state,activeUnit)){const [x,y]=pos(t.tile);ctx.strokeStyle='#361719';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(x,y,r*.61,r*.39,0,0,Math.PI*2);ctx.stroke();ctx.strokeStyle='#ff836d';ctx.lineWidth=2;ctx.stroke()}
 // Brief battle impact and damage numbers. Always render before resource badges.
 for(const e of battleFX){const t=(performance.now()-e.start)/e.duration,[ax,ay]=pos(e.from),[bx,by]=pos(e.to);ctx.save();ctx.globalAlpha=Math.max(0,1-t);
 if(t<.45){ctx.beginPath();ctx.moveTo(ax,ay-r*.18);ctx.lineTo(bx,by-r*.18);ctx.strokeStyle='#ffcf92';ctx.lineWidth=2.5;ctx.stroke()}
 ctx.beginPath();ctx.arc(bx,by-r*.14,r*(.12+.62*t),0,Math.PI*2);ctx.strokeStyle='#ff8665';ctx.lineWidth=3;ctx.stroke();
 label('−'+e.damage,bx,by-r*(.55+t*.45),Math.max(13,r*.34),'#ffb092');if(e.counter)label('−'+e.counter,ax,ay-r*(.42+t*.45),Math.max(12,r*.3),'#ffcf94');ctx.restore()}
 // One simple icon per resource, in the interior of the hex. The small
 // dark coin improves legibility without a halo across the frontier.
 function resourceGlyph(kind,x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);const colors={grain:'#ffe6a8',ore:'#dbe5ee',gems:'#e7b9ff',fish:'#a5e6f2'};ctx.strokeStyle=colors[kind]||'#fff0bd';ctx.fillStyle=colors[kind]||'#fff0bd';ctx.lineWidth=.22;ctx.lineJoin='round';ctx.lineCap='round';
   if(kind==='grain'){ctx.beginPath();ctx.moveTo(0,.7);ctx.lineTo(0,-.65);for(const a of [-.35,0,.35]){ctx.moveTo(0,a);ctx.lineTo(-.48,a-.25);ctx.moveTo(0,a);ctx.lineTo(.48,a-.25)}ctx.stroke()}
   else if(kind==='ore'){ctx.beginPath();ctx.moveTo(-.68,.43);ctx.lineTo(-.74,-.04);ctx.lineTo(-.37,-.49);ctx.lineTo(.08,-.37);ctx.lineTo(.45,-.52);ctx.lineTo(.72,-.04);ctx.lineTo(.49,.48);ctx.closePath();ctx.fill();ctx.strokeStyle='#655937';ctx.beginPath();ctx.moveTo(-.36,-.45);ctx.lineTo(-.13,.06);ctx.lineTo(.49,.48);ctx.moveTo(-.13,.06);ctx.lineTo(.45,-.52);ctx.stroke()}
   else if(kind==='gems'){ctx.beginPath();ctx.moveTo(0,-.68);ctx.lineTo(.65,0);ctx.lineTo(0,.68);ctx.lineTo(-.65,0);ctx.closePath();ctx.stroke();ctx.beginPath();ctx.moveTo(-.64,0);ctx.lineTo(.64,0);ctx.moveTo(0,-.68);ctx.lineTo(0,.68);ctx.stroke()}
   else{ctx.beginPath();ctx.ellipse(-.1,0,.49,.31,0,0,Math.PI*2);ctx.moveTo(.38,0);ctx.lineTo(.75,-.32);ctx.lineTo(.75,.32);ctx.closePath();ctx.stroke();ctx.beginPath();ctx.arc(-.36,-.05,.065,0,Math.PI*2);ctx.fill()}
   ctx.restore()
 }
 for(const {tile,x:bx,y:by,br} of resolvedPins){
  const kind=world.map[tile].resource;
  ctx.fillStyle='#081b28';ctx.strokeStyle=RESOURCES[kind]?.color||'#fff0b6';ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(bx,by,br,0,2*Math.PI);ctx.fill();ctx.stroke();resourceGlyph(kind,bx,by,br*.96);
  resourceTargets.push({tile,x:bx,y:by,r:Math.max(8,br)})
 }
 // Labels paint last so a passing unit can never cover a city name.
 for(const paint of labelPainters)paint();
 let vg=ctx.createLinearGradient(0,0,0,h);vg.addColorStop(0,'#081e2933');vg.addColorStop(.16,'#081e2900');vg.addColorStop(.84,'#081e2900');vg.addColorStop(1,'#081e2940');ctx.fillStyle=vg;ctx.fillRect(0,0,w,h);
 }
 function zoom(f,x=w/2,y=h/2){if(motion)motion.follow=false;let nr=Math.max(22,Math.min(78,view.r*f)),rat=nr/view.r;view.x=x-(x-view.x)*rat;view.y=y-(y-view.y)*rat;view.r=nr;clampView();schedule()}
 function center(k){if(motion)motion.follow=false;lastCentre=k;let [x,y]=xy(k);view.x=w/2-mapX(x,y,view.r);view.y=h*.46-mapY(y,view.r);draw()}
 function clampView(){const maxX=mapX(W-1,1,view.r),maxY=mapY(H-1,view.r);view.x=Math.max(w*.25-maxX,Math.min(w*.75,view.x));view.y=Math.max(h*.25-maxY,Math.min(h*.75,view.y))}
 function local(e){let p=canvas.getBoundingClientRect();return {x:e.clientX-p.left,y:e.clientY-p.top}}
 function target(x,y){
  const city=cityTargets.find(t=>x>=t.x&&x<=t.x+t.w&&y>=t.y&&y<=t.y+t.h);
  if(city)return {kind:city.faction?'foreign-city':'city',id:city.id,tile:city.tile,faction:city.faction};
  const pin=resourceTargets.map(t=>({...t,d:Math.hypot(t.x-x,t.y-y)})).filter(t=>t.d<=t.r).sort((a,b)=>a.d-b.d)[0];if(pin)return {kind:'resource',tile:pin.tile};
  const hit=unitTargets.map(t=>({...t,d:Math.hypot(t.x-x,t.y-y)})).filter(t=>t.d<t.r).sort((a,b)=>Number(b.badge)-Number(a.badge)||a.d-b.d)[0];
  if(hit)return {kind:hit.faction?'foreign-unit':'unit',id:hit.id,tile:hit.tile,faction:hit.faction};
  let closest=-1,d=Infinity;for(let k=0;k<N;k++){let p=pos(k),dist=(p[0]-x)**2+((p[1]-y)/TILT)**2;if(dist<d){closest=k;d=dist}}return d<view.r**2?{kind:'tile',tile:closest}:null
 }
 function clearPreview(){if(previewTile!==-1||previewPath.length){previewTile=-1;previewPath=[];schedule()}}
 function hoverPreview(p){if(!world||motion||!reachable.size){clearPreview();return}const t=target(p.x,p.y),tile=t?.kind==='tile'&&reachable.has(t.tile)?t.tile:-1;if(tile===previewTile)return;previewTile=tile;previewPath=tile>=0?callbacks.route?.(tile)||[]:[];schedule()}
 function pick(x,y){let t=target(x,y);if(!t)return;if(t.kind==='city'&&callbacks.city)callbacks.city(t.id);else if(t.kind==='unit'&&callbacks.unit)callbacks.unit(t.id);else if(t.kind==='resource'&&callbacks.resource)callbacks.resource(t.tile);else if(t.kind.startsWith('foreign-')&&callbacks.foreign)callbacks.foreign(t);else callbacks.select(t.tile)}
 let holdTimer=0,lastContext=0;function cancelHold(){clearTimeout(holdTimer);holdTimer=0}
 function contextAt(p,e){if(!world||!callbacks.context||Date.now()-lastContext<500)return;const t=target(p.x,p.y);if(t){lastContext=Date.now();callbacks.context(t,e.clientX,e.clientY)}}
 canvas.addEventListener('contextmenu',e=>{e.preventDefault();cancelHold();if(drag)drag.moved=true;contextAt(local(e),e)});
 canvas.addEventListener('pointerdown',e=>{if(e.button&&e.button!==0)return;canvas.setPointerCapture(e.pointerId);let p=local(e);pointers.set(e.pointerId,p);if(pointers.size===1){hoverPreview(p);drag={start:p,last:p,moved:false};if(e.pointerType==='touch'||e.pointerType==='pen'||e.pointerType==='mouse'){cancelHold();holdTimer=setTimeout(()=>{if(drag&&!drag.moved&&pointers.size===1){drag.moved=true;contextAt(p,e)}},520)}}if(pointers.size===2){clearPreview();cancelHold();let [a,b]=pointers.values();pin={distance:Math.hypot(a.x-b.x,a.y-b.y),x:(a.x+b.x)/2,y:(a.y+b.y)/2};drag=null}});
 canvas.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId)){if(e.pointerType==='mouse')hoverPreview(local(e));return}let p=local(e);pointers.set(e.pointerId,p);if(pointers.size===2&&pin){let [a,b]=pointers.values(),d=Math.hypot(a.x-b.x,a.y-b.y),cx=(a.x+b.x)/2,cy=(a.y+b.y)/2;if(pin.distance>0){view.x+=cx-pin.x;view.y+=cy-pin.y;zoom(d/pin.distance,cx,cy)}pin={distance:d,x:cx,y:cy};return}if(drag&&pointers.size===1){let dx=p.x-drag.last.x,dy=p.y-drag.last.y;if(Math.hypot(p.x-drag.start.x,p.y-drag.start.y)>4){drag.moved=true;clearPreview();cancelHold()}if(drag.moved){if(motion)motion.follow=false;view.x+=dx;view.y+=dy;clampView();schedule()}drag.last=p}});
 function end(e,cancel=false){cancelHold();clearPreview();let p=local(e);if(!cancel&&drag&&!drag.moved&&pointers.size===1)pick(p.x,p.y);pointers.delete(e.pointerId);if(pointers.size===0){drag=null;pin=null}else if(pointers.size===1){let a=pointers.values().next().value;drag={start:a,last:a,moved:true};pin=null}}
 canvas.addEventListener('pointerleave',clearPreview);canvas.addEventListener('pointerup',e=>end(e));canvas.addEventListener('pointercancel',e=>end(e,true));canvas.addEventListener('wheel',e=>{e.preventDefault();let p=local(e);zoom(Math.exp(-e.deltaY/400),p.x,p.y)},{passive:false});
 function drawMini(){if(!mini||!world||mini.parentElement.hidden)return;const c=mini.getContext('2d');mini.width=190;mini.height=234;const r=6.2,offsetX=8,offsetY=6; c.fillStyle='#162e3d';c.fillRect(0,0,mini.width,mini.height); for(let k=0;k<N;k++){if(!world.seen.has(k))continue;const [tx,ty]=xy(k),x=offsetX+mapX(tx,ty,r),y=offsetY+mapY(ty,r);c.beginPath();for(let i=0;i<6;i++){const a=(i*60-90)*Math.PI/180;const px=x+r*Math.cos(a),py=y+r*TILT*Math.sin(a);if(i===0)c.moveTo(px,py);else c.lineTo(px,py)}c.closePath();c.fillStyle=world.owner[k]===0?'#9bd6c1':world.owner[k]>0?RIVALS[world.owner[k]-1].color:TERRAIN[world.map[k].terrain][1];c.fill();if(world.map[k].resource){c.fillStyle='#0d1e2a';c.beginPath();c.arc(x,y,2.4,0,Math.PI*2);c.fill();c.fillStyle='#ffebac';c.beginPath();c.arc(x,y,1.35,0,Math.PI*2);c.fill()}}if(selection>=0){const [tx,ty]=xy(selection);c.beginPath();c.arc(offsetX+mapX(tx,ty,r),offsetY+mapY(ty,r),4,0,Math.PI*2);c.fillStyle='#f7d58c';c.fill();}}
 if(mini)mini.addEventListener('click',e=>{if(!world)return;const box=mini.getBoundingClientRect(),x=(e.clientX-box.left)*190/box.width,y=(e.clientY-box.top)*234/box.height;let nearest=-1,best=Infinity;for(let k of world.seen){const [tx,ty]=xy(k),d=(x-8-mapX(tx,ty,6.2))**2+(y-6-mapY(ty,6.2))**2;if(d<best){best=d;nearest=k}}if(nearest>=0)center(nearest)});
 return {setMode(value){mode=mapStyle(value);if(world)draw();return mode},getMode:()=>mode,update(s,map,sel,unit,destinations=new Set(),waitSet=new Set()){if(lastTerrainMap!==map){lastTerrainMap=map;terrainCache.clear();clearMotion()}world={state:s,map,seen:new Set(s.explored),owner:owners(s)};selection=sel;selectedUnit=unit;reachable=destinations;waiting=waitSet;previewTile=-1;previewPath=[];if(lastCentre===null){view.r=Math.max(35,Math.min(59,w/9.2));center(originTile(s))}draw();drawMini()},center,zoom,draw,drawMini,animateUnit,animateRivals,animateWork,animateBattles,clearMotion,isAnimating:()=>!!motion||rivalMotion.size>0};
}
