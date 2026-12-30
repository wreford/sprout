import {riverChannel} from './rivers.js';
// Distances are projected hex radii, not geographic units. Clip the broad
// channel to revealed corridor cells, so fog cannot expose an unseen bank.
export function riverSegments({map,visible,seen,pos,r}){
 const out=[];for(const k of visible){const t=map[k];if(!seen.has(k)||!riverChannel(t)||!seen.has(t.riverTo))continue;const j=t.riverTo,[x,y]=pos(k),[tx,ty]=pos(j),dx=tx-x,dy=ty-y,n=Math.hypot(dx,dy)||1,mouth=map[j]?.terrain==='water',bend=((Math.imul(k+1,2654435761)>>>28)-7.5)/7.5*r*.24;
  const end=mouth?.57:1,ex=x+dx*end,ey=y+dy*end;
  out.push({from:k,to:j,x,y,ex,ey,cx:x+dx*end*.5-dy/n*bend,cy:y+dy*end*.5+dx/n*bend,flow:Math.min(3,Math.max(1,t.riverFlow||1)),head:t.riverHead===1,mouth});}
 return out
}
// Natural tapered ribbons, sampled on each deterministic centreline. Neighbour
// paths overlap in the same material; source springs narrow to a point and
// tributary joins widen without a hard transverse seam.
const curve=(s,t)=>[(1-t)**2*s.x+2*(1-t)*t*s.cx+t*t*s.ex,(1-t)**2*s.y+2*(1-t)*t*s.cy+t*t*s.ey];
function ribbon(p,s,r,width){
 const a=[],b=[],half=r*(width+(s.flow-1)*.065)/2,phase=((Math.imul(s.from+1,1597334677)>>>24)/255)*Math.PI*2;
 for(let i=0;i<=10;i++){const t=i/10,[x,y]=curve(s,t),dx=2*((1-t)*(s.cx-s.x)+t*(s.ex-s.cx)),dy=2*((1-t)*(s.cy-s.y)+t*(s.ey-s.cy)),n=Math.hypot(dx,dy)||1;
  const taper=s.head?Math.min(1,.18+Math.sqrt(t)*1.10):1,rough=Math.sin(t*Math.PI)*.09,wl=half*taper*(1+rough*Math.sin(phase+t*12)),wr=half*taper*(1+rough*Math.cos(phase+t*10));
  a.push([x-dy/n*wl,y+dx/n*wl]);b.push([x+dy/n*wr,y-dx/n*wr]);}
 // Match the clockwise node circles so overlaps fill, never punch holes.
 p.moveTo(...b[0]);for(const q of b.slice(1))p.lineTo(...q);for(const q of a.reverse())p.lineTo(...q);p.closePath();
 // Shared nodes are filled to hide the minute wedge between curved limbs.
 for(const [x,y,rad] of [[s.x,s.y,s.head?half*.18:half],[s.ex,s.ey,s.mouth?0:half]])if(rad){p.moveTo(x+rad,y);p.arc(x,y,rad,0,Math.PI*2);p.closePath()}
}
const NATURAL_WIDTHS=[1.30,1.24,1.18,1.12,1.04,.86,.72,.57],TACTICAL_WIDTHS=[1.30,1.10,.99];
function riverGeometry(options){
 const {pos,r,tactical=false,seen,map,cache,cameraKey}=options,visible=[...options.visible],known=visible.filter(k=>seen.has(k)),key=cameraKey!==undefined?String(cameraKey)+'|'+Number(tactical)+'|'+known.join(',')+'|'+known.filter(k=>riverChannel(map[k])&&seen.has(map[k].riverTo)).join(','):null;
 // The main map already schedules all its own paints. Reuse channel paths
 // at an unchanged camera/visible footprint, without a timer or new layer.
 if(cache&&key!==null&&cache.key===key&&cache.map===map)return cache.geometry;
 const segments=riverSegments({...options,visible});if(!segments.length)return null;
 const clip=new Path2D(),cells=new Set(known);for(const s of segments){cells.add(s.from);cells.add(s.to)}for(const k of cells){const [x,y]=pos(k);for(let j=0;j<6;j++){const a=(j*60-90)*Math.PI/180,px=x+(r+.3)*Math.cos(a),py=y+(r+.3)*.8*Math.sin(a);j?clip.lineTo(px,py):clip.moveTo(px,py)}clip.closePath()}
 const paths=(tactical?TACTICAL_WIDTHS:NATURAL_WIDTHS).map(width=>{const p=new Path2D();for(const s of segments)ribbon(p,s,r,width);return p});const geometry={segments,clip,paths};if(cache&&key!==null)Object.assign(cache,{key,map,geometry});return geometry;
}
export function paintRivers(ctx,options){
 const g=riverGeometry(options);if(!g)return 0;const {tactical=false}=options,water=typeof options.water==='function'?options.water():options.water;ctx.save();ctx.clip(g.clip);
 // Reuse the exact existing terrain atlas by default. Shallow rocky water
 // feathers into the underlying land; the darker interior is blended, never
 // an outlined stripe. Fallback colors are only used before atlas decode.
 const shallow=water?.shallow||'#47787b',deep=water?.deep||'#2c6066';
 const layers=tactical?[['#354d48',.86],['#6d8571',.90],['#347e89',1]]:[['#263d30',.22],['#a79d78',.21],[shallow,.27],[shallow,.58],[shallow,.97],[deep,.30],[deep,.60],[deep,.57]];
 for(const [i,[color,alpha]] of layers.entries()){ctx.globalAlpha=alpha;ctx.fillStyle=color;ctx.fill(g.paths[i])}
 ctx.restore();return g.segments.length;
}
export function bankPosition(tile,pos,r){const [x,y]=pos(tile.i);if(!riverChannel(tile))return [x,y];const [a,b]=pos(tile.riverTo),dx=a-x,dy=b-y,n=Math.hypot(dx,dy)||1,side=tile.i%2?1:-1;return [x-side*dy/n*r*.61,y+side*dx/n*r*.55]}
// A bridge is shown only for actual crossing infrastructure, not for every
// river. The water remains visible on both sides of its short plank deck.
export function paintRiverBridge(ctx,tile,pos,r,from=null,to=null){if(!riverChannel(tile)||r<15)return;const [x,y]=pos(tile.i),[tx,ty]=pos(tile.riverTo);let dx=-(ty-y),dy=tx-x;if(from!==null&&to!==null){const a=pos(from),b=pos(to);dx=b[0]-a[0];dy=b[1]-a[1]}const n=Math.hypot(dx,dy)||1;
 ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(dy,dx));const length=r*.71,half=r*.105*(.83+Math.abs(dx/n)*.17),lift=Math.max(1,r*.055);
 // The miniature casts a soft shadow and has short stone abutments. Its
 // shaded wood sits above water; no icon-like border or flat beige slab.
 ctx.save();ctx.translate(r*.04,r*.09);ctx.scale(length*1.08,half*2.5);const shadow=ctx.createRadialGradient(0,0,.18,0,0,1);shadow.addColorStop(0,'#081b1ace');shadow.addColorStop(.65,'#0b1e1a5e');shadow.addColorStop(1,'#0b1e1a00');ctx.fillStyle=shadow;ctx.fillRect(-1,-1,2,2);ctx.restore();
 function deck(off){ctx.beginPath();ctx.moveTo(-length,-half+off);ctx.lineTo(length,-half+off);ctx.lineTo(length-r*.035,half+off);ctx.lineTo(-length+r*.035,half+off);ctx.closePath()}
 for(const side of [-1,1]){const a=side*(length-r*.035),stone=ctx.createLinearGradient(a-r*.10,-half*1.35,a+r*.10,half*1.5);stone.addColorStop(0,'#b0a58a');stone.addColorStop(.45,'#817d68');stone.addColorStop(1,'#4e5045');ctx.fillStyle=stone;ctx.beginPath();ctx.moveTo(a-r*.12,-half*1.45);ctx.lineTo(a+r*.13,-half*1.16);ctx.lineTo(a+r*.12,half*1.45+lift);ctx.lineTo(a-r*.12,half*1.78);ctx.closePath();ctx.fill()}
 deck(lift);ctx.fillStyle='#3b3021';ctx.fill();const wood=ctx.createLinearGradient(0,-half,0,half);wood.addColorStop(0,'#a18b67');wood.addColorStop(.48,'#806342');wood.addColorStop(1,'#5e4730');ctx.fillStyle=wood;deck(0);ctx.fill();
 ctx.save();deck(0);ctx.clip();for(let i=0;i<20;i++){const a=-length+(i+.4)*length*2/20,j=((Math.imul(tile.i+1,i+37)>>>3)&7)/7;ctx.fillStyle=i%3===0?'#e1c59318':'#241d1517';ctx.fillRect(a,-half,length*.09,half*2);ctx.strokeStyle='#392b205c';ctx.lineWidth=Math.max(.45,r*.012);ctx.beginPath();ctx.moveTo(a,-half);ctx.lineTo(a+r*.009*j,half);ctx.stroke()}ctx.restore();
 for(const side of [-1,1]){ctx.strokeStyle=side<0?'#c0a481':'#493b2d';ctx.lineWidth=Math.max(.7,r*.022);ctx.beginPath();ctx.moveTo(-length,side*half);ctx.lineTo(length,side*half);ctx.stroke()}
 ctx.restore();}
