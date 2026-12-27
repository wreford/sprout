import { W,H,N,xy,id,distance,TERRAIN,RIVALS,rnd,owners } from './game-model.js';
const SQ=Math.sqrt(3), ART={grass:0,forest:1,hill:2,mountain:3,desert:4,water:6,tundra:7};
const unitGlyph={scout:'⌖',settler:'⚑',builder:'⚒',envoy:'◇'};
const mapX=(x,y,r)=>(x+(y&1)*.5)*SQ*r, mapY=(y,r)=>y*1.5*r;
export function mountMap(canvas,callbacks){
 const ctx=canvas.getContext('2d',{alpha:false});let view={r:40,x:0,y:0},w=1,h=1,dpr=1,world=null,selection=-1,selectedUnit=null,mode='',lastCentre=null;
 let atlas=new Image();atlas.onload=()=>draw();atlas.src='./art/terrain-atlas.webp';let sprites=new Image();sprites.onload=()=>draw();sprites.src='./art/sprites.webp';function sprite(n,x,y,size){if(!sprites.complete||!sprites.naturalWidth)return false;let sw=sprites.naturalWidth/4,sh=sprites.naturalHeight/3;ctx.drawImage(sprites,(n%4)*sw,Math.floor(n/4)*sh,sw,sh,x-size/2,y-size/2,size,size);return true}const pointers=new Map();let drag=null,pin=null,dirty=false;const staticCache=new Map();let unitTargets=[];
 function resize(){let rect=canvas.getBoundingClientRect(),ow=w,oh=h;if(rect.width<=1||rect.height<=1)return;w=rect.width;h=rect.height;dpr=Math.min(2,devicePixelRatio||1);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);if(world&&(lastCentre===null||ow<=1||oh<=1))center(lastCentre??world.state.cities[0].tile);else{if(ow>1&&oh>1){view.x+=(w-ow)/2;view.y+=(h-oh)/2}draw()}}
 resize();new ResizeObserver(resize).observe(canvas);
 function hexPath(c,r){ctx.beginPath();for(let j=0;j<6;j++){let a=(j*60-90)*Math.PI/180,x=c[0]+r*Math.cos(a),y=c[1]+r*Math.sin(a);j===0?ctx.moveTo(x,y):ctx.lineTo(x,y)}ctx.closePath()}
 function pos(k){let [x,y]=xy(k);return [view.x+mapX(x,y,view.r),view.y+mapY(y,view.r)]}
 function color(tile){return TERRAIN[tile.terrain][1]}
 function label(str,x,y,size=12,color='#fff6da',font='bold'){ctx.font=font+' '+size+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=3;ctx.strokeStyle='#081b20cf';ctx.strokeText(str,x,y);ctx.fillStyle=color;ctx.fillText(str,x,y)}
 function plant(x,y,s,c){ctx.fillStyle='#132c27';ctx.fillRect(x-s*.08,y-s*.15,s*.16,s*.55);ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x,y-s);ctx.lineTo(x-s*.58,y+s*.15);ctx.lineTo(x+s*.6,y+s*.15);ctx.closePath();ctx.fill();ctx.fillStyle='#a7c6a325';ctx.beginPath();ctx.moveTo(x,y-s);ctx.lineTo(x,y+s*.15);ctx.lineTo(x+s*.6,y+s*.15);ctx.closePath();ctx.fill()}
 function tileArt(tile,x,y,r){const key=tile.terrain+':'+tile.resource;if(atlas.complete&&atlas.naturalWidth){let a=ART[tile.terrain];if(tile.terrain==='grass'&&tile.resource==='grain')a=8;if(tile.terrain==='water'&&tile.resource==='fish')a=5;const sw=atlas.naturalWidth/3,sh=atlas.naturalHeight/3,span=.82+(rnd(tile.i*123+51)*.10),cw=sw*span-2,ch=sh*span-2;const sx=(a%3)*sw+1+rnd(tile.i*101+9)*(sw-cw-2),sy=Math.floor(a/3)*sh+1+rnd(tile.i*71+3)*(sh-ch-2);ctx.drawImage(atlas,sx,sy,cw,ch,x-r,y-r,r*2,r*2);return}
 ctx.fillStyle=color(tile);ctx.fillRect(x-r,y-r,2*r,2*r);
 let grad=ctx.createLinearGradient(x-r,y-r,x+r,y+r);grad.addColorStop(0,'#ffffff26');grad.addColorStop(.5,'#ffffff00');grad.addColorStop(1,'#00000050');ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,2*r,2*r);
 for(let j=0;j<9;j++){let a=rnd(tile.i*29+j*19),b=rnd(tile.i*53+j*43),px=x+(a-.5)*r*1.7,py=y+(b-.5)*r*1.6;if(tile.terrain==='forest'){plant(px,py,r*(.16+b*.22),j%2?'#25513d':'#3f7950')}else if(tile.terrain==='hill'||tile.terrain==='mountain'){let z=r*(.22+a*.36);ctx.fillStyle=j%2?'#5e6b67':'#adac89';ctx.beginPath();ctx.moveTo(px-z,py+z*.45);ctx.lineTo(px,py-z);ctx.lineTo(px+z,py+z*.45);ctx.fill();if(tile.terrain==='mountain'){ctx.fillStyle='#e0e8de';ctx.beginPath();ctx.moveTo(px,py-z);ctx.lineTo(px-z*.27,py-z*.30);ctx.lineTo(px+z*.21,py-z*.2);ctx.fill()}}else if(tile.terrain==='water'){ctx.strokeStyle='#a5d5d022';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(px-r*.15,py);ctx.quadraticCurveTo(px,py-r*.07,px+r*.18,py);ctx.stroke()}else{ctx.fillStyle='#ffffff19';ctx.fillRect(px,py,r*.08,r*.03)}}}
 function draw(){if(!world||w<=1||h<=1)return;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#142d3d';ctx.fillRect(0,0,w,h);const r=view.r,seen=world.seen,own=world.owner;unitTargets=[];
 for(let k=0;k<N;k++){let [x,y]=pos(k);if(x<-r||x>w+r||y<-r||y>h+r)continue;let t=world.map[k],known=seen.has(k);hexPath([x,y],r+.25);ctx.save();ctx.clip();if(known)tileArt(t,x,y,r);else{ctx.fillStyle='#213d46';ctx.fillRect(x-r,y-r,2*r,2*r);}
 if(known&&own[k]>=0){ctx.fillStyle=own[k]===0?'#63d4a71e':(RIVALS[own[k]-1]?.color||'#aaa')+'24';ctx.fillRect(x-r,y-r,2*r,2*r)}
 ctx.restore();ctx.strokeStyle=known?'#18323877':'#3a566055';ctx.lineWidth=.65;ctx.stroke();
 if(!known)continue;
 if(t.site&&!world.state.sites.includes(k))label('✧',x,y-r*.33,Math.max(13,r*.36),'#ffeb93');
 if(t.resource&&r>=30){let sym={grain:'✿',ore:'◆',gems:'✦',fish:'≋'}[t.resource];label(sym,x-r*.48,y+r*.43,Math.max(11,r*.32),'#f4e9af')}
 if(world.state.improvements[k]&&r>=27)label({farm:'▧',mine:'⚒',trade:'═'}[world.state.improvements[k]],x+r*.4,y+r*.43,Math.max(13,r*.33),'#e1f5d9');
 }
 // Country boundaries, not a bright outline around every owned hex.
 for(let k=0;k<N;k++){if(!seen.has(k)||own[k]<0)continue;let [x,y]=pos(k);if(x<-r||x>w+r||y<-r||y>h+r)continue;let [tx,ty]=xy(k),d=ty&1;
 const ns=[[tx+d,ty-1],[tx+1,ty],[tx+d,ty+1],[tx+d-1,ty+1],[tx-1,ty],[tx+d-1,ty-1]];
 const clr=own[k]===0?'#a9e6c7':RIVALS[own[k]-1].color;
 for(let j=0;j<6;j++){const n=id(...ns[j]);if(n>=0&&own[n]===own[k]&&seen.has(n))continue;let a=(j*60-90)*Math.PI/180,b=a+Math.PI/3;
 ctx.beginPath();ctx.moveTo(x+(r-1)*Math.cos(a),y+(r-1)*Math.sin(a));ctx.lineTo(x+(r-1)*Math.cos(b),y+(r-1)*Math.sin(b));ctx.lineWidth=4;ctx.strokeStyle='#12292dbb';ctx.stroke();ctx.lineWidth=2;ctx.strokeStyle=clr;ctx.stroke();}
 }
 if(selection>=0){let p=pos(selection);hexPath(p,r*.96);ctx.strokeStyle='#f7db9c';ctx.lineWidth=2.8;ctx.stroke()}
 // Cities get a castle silhouette and a distinct banner; labels are drawn over the tiles.
 const cityList=[...world.state.cities.map(c=>({...c,faction:0})),...world.state.rivals.flatMap((ra,j)=>ra.cities.map(c=>({...c,name:ra.name,faction:j+1})))];
 for(const c of cityList){if(!seen.has(c.tile))continue;let [x,y]=pos(c.tile);if(x<-r||x>w+r||y<-r||y>h+r)continue;let clr=c.faction===0?'#a4efd2':RIVALS[c.faction-1].color;ctx.fillStyle='#0f272dc9';ctx.beginPath();ctx.ellipse(x,y+r*.14,r*.52,r*.25,0,0,Math.PI*2);ctx.fill();
 let tier=c.faction===0?world.state.techs.length:world.state.rivals[c.faction-1].tier;let era=tier>=7?3:tier>=4?2:tier>=2?1:0;let drawn=sprite(era,x,y-r*.24,r*1.86);if(!drawn){ctx.fillStyle='#c2b9a0';ctx.strokeStyle='#333f3b';ctx.lineWidth=1.4;ctx.fillRect(x-r*.34,y-r*.27,r*.68,r*.48);ctx.strokeRect(x-r*.34,y-r*.27,r*.68,r*.48);for(let d of [-.28,0,.28]){ctx.fillStyle='#d2cbb4';ctx.fillRect(x+r*d-r*.11,y-r*.45,r*.23,r*.55);ctx.fillStyle=clr;ctx.beginPath();ctx.moveTo(x+r*d-r*.13,y-r*.45);ctx.lineTo(x+r*d,y-r*.64);ctx.lineTo(x+r*d+r*.13,y-r*.45);ctx.fill()}}
 if(c.buildings?.includes('greatlibrary'))sprite(9,x+r*.56,y-r*.46,r*.68);else if(c.buildings?.includes('aqueduct'))sprite(10,x+r*.56,y-r*.46,r*.68);else if(c.buildings?.includes('canal'))sprite(11,x+r*.56,y-r*.46,r*.68);else if(c.buildings?.includes('observatory'))sprite(8,x+r*.56,y-r*.46,r*.68);
 const name=c.name+' · '+c.pop,fs=Math.max(11,Math.min(14,r*.30));ctx.font='600 '+fs+'px system-ui';const tw=ctx.measureText(name).width+14,by=y+r*.43;ctx.fillStyle='#142c2bef';ctx.beginPath();ctx.roundRect(x-tw/2,by-fs*.65,tw,fs*1.45,4);ctx.fill();ctx.strokeStyle=clr;ctx.lineWidth=.9;ctx.stroke();ctx.fillStyle='#f5f0e2';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(name,x,by+1)}
 // Illustrated units, with compact base rings instead of tiny button glyphs.
 const unitGroups=new Map();
 for(const u of world.state.units){if(!unitGroups.has(u.tile))unitGroups.set(u.tile,[]);unitGroups.get(u.tile).push(u)}
 for(const [tile,peers] of unitGroups){let [cx,cy]=pos(tile);if(cx<-2*r||cx>w+2*r||cy<-2*r||cy>h+2*r)continue;
 const isCity=cityList.some(c=>c.tile===tile);
 for(let ix=0;ix<peers.length;ix++){const u=peers[ix],active=u.id===selectedUnit,columns=Math.min(peers.length,3),row=Math.floor(ix/3);
 let x=cx+(ix%3-(columns-1)/2)*r*.93,y=cy+(isCity?r*.92:r*.15)+row*r*.60,rr=Math.max(10,r*.29),size=Math.max(29,r*1.02);
 ctx.fillStyle='#152d2bd0';ctx.strokeStyle=active?'#f8d897':u.mp?'#a4d7c3':'#758d85';ctx.lineWidth=active?2.3:1.2;
 ctx.beginPath();ctx.ellipse(x,y+size*.22,rr*1.08,rr*.49,0,0,Math.PI*2);ctx.fill();ctx.stroke();
 if(!sprite({scout:4,settler:5,builder:6,envoy:7}[u.type],x,y-size*.10,size))label(unitGlyph[u.type],x,y,Math.max(14,rr*1.3),active?'#f1cb83':'#e5f2df');
 if(!u.mp){ctx.fillStyle='#596d68';ctx.beginPath();ctx.arc(x+rr*.8,y+rr*.6,3,0,2*Math.PI);ctx.fill()}
 unitTargets.push({id:u.id,x,y:y-size*.10,r:Math.max(16,size*.46)});
 }}
 let vg=ctx.createLinearGradient(0,0,0,h);vg.addColorStop(0,'#081e2933');vg.addColorStop(.16,'#081e2900');vg.addColorStop(.84,'#081e2900');vg.addColorStop(1,'#081e2940');ctx.fillStyle=vg;ctx.fillRect(0,0,w,h);
 }
 function zoom(f,x=w/2,y=h/2){let nr=Math.max(23,Math.min(65,view.r*f)),rat=nr/view.r;view.x=x-(x-view.x)*rat;view.y=y-(y-view.y)*rat;view.r=nr;draw()}
 function center(k){lastCentre=k;let [x,y]=xy(k);view.x=w/2-mapX(x,y,view.r);view.y=h/2-mapY(y,view.r);draw()}
 function local(e){let p=canvas.getBoundingClientRect();return {x:e.clientX-p.left,y:e.clientY-p.top}}
 function pick(x,y){let hit=unitTargets.map(t=>({...t,d:Math.hypot(t.x-x,t.y-y)})).filter(t=>t.d<t.r).sort((a,b)=>a.d-b.d)[0];if(hit&&callbacks.unit){callbacks.unit(hit.id);return}let closest=-1,d=Infinity;for(let k=0;k<N;k++){let p=pos(k),dist=(p[0]-x)**2+(p[1]-y)**2;if(dist<d){closest=k;d=dist}}if(d<view.r**2)callbacks.select(closest)}
 canvas.addEventListener('pointerdown',e=>{if(e.button&&e.button!==0)return;canvas.setPointerCapture(e.pointerId);let p=local(e);pointers.set(e.pointerId,p);if(pointers.size===1)drag={start:p,last:p,moved:false};if(pointers.size===2){let [a,b]=pointers.values();pin={distance:Math.hypot(a.x-b.x,a.y-b.y),x:(a.x+b.x)/2,y:(a.y+b.y)/2};drag=null}});
 canvas.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;let p=local(e);pointers.set(e.pointerId,p);if(pointers.size===2&&pin){let [a,b]=pointers.values(),d=Math.hypot(a.x-b.x,a.y-b.y),cx=(a.x+b.x)/2,cy=(a.y+b.y)/2;if(pin.distance>0){view.x+=cx-pin.x;view.y+=cy-pin.y;zoom(d/pin.distance,cx,cy)}pin={distance:d,x:cx,y:cy};return}if(drag&&pointers.size===1){let dx=p.x-drag.last.x,dy=p.y-drag.last.y;if(Math.hypot(p.x-drag.start.x,p.y-drag.start.y)>4)drag.moved=true;if(drag.moved){view.x+=dx;view.y+=dy;draw()}drag.last=p}});
 function end(e,cancel=false){let p=local(e);if(!cancel&&drag&&!drag.moved&&pointers.size===1)pick(p.x,p.y);pointers.delete(e.pointerId);if(pointers.size===0){drag=null;pin=null}else if(pointers.size===1){let a=pointers.values().next().value;drag={start:a,last:a,moved:true};pin=null}}
 canvas.addEventListener('pointerup',e=>end(e));canvas.addEventListener('pointercancel',e=>end(e,true));canvas.addEventListener('wheel',e=>{e.preventDefault();let p=local(e);zoom(Math.exp(-e.deltaY/400),p.x,p.y)},{passive:false});
 return {update(s,map,sel,unit){world={state:s,map,seen:new Set(s.explored),owner:owners(s)};selection=sel;selectedUnit=unit;if(lastCentre===null){view.r=Math.max(32,Math.min(65,w/10));center(s.cities[0].tile)}draw()},center,zoom,draw};
}
