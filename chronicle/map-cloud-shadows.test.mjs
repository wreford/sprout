import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cloudShadowSample,cloudShadowMaskSvg,cloudShadowFrames,CLOUD_SHADOW_PAINT,CLOUD_LIGHT_PAINT,SUNLIGHT_PAINT,createCloudShadowLayer} from './map-cloud-shadows.js';
const r=40,SQ=Math.sqrt(3),row=7,visible=Array.from({length:row*5},(_,i)=>i),pos=k=>[35+(k%row+(Math.floor(k/row)%2)*.5)*SQ*r,65+Math.floor(k/row)*r*1.2];
const seen=new Set(visible.filter(k=>k%row!==0&&k%row!==6)),input={visible,seen,pos,r,w:455,h:330,seed:824201,obstacles:[{x:180,y:92,w:45,h:80},{x:22,y:250,w:90,h:50}]};
test('shadows use only projected charted cells, stable geometry and bounded cloud count',()=>{
 const s=cloudShadowSample({...input,map:new Proxy({},{get(){throw Error('hidden terrain read')}})});assert(s);assert(s.known.length);assert(s.unknown.length);assert.equal(s.clouds.length,1);assert(s.clouds[0].w>=205&&s.clouds[0].w<=540);assert(s.clouds[0].h>=128&&s.clouds[0].h<=250);
 assert.deepEqual(s,cloudShadowSample({...input,visible:[...visible].reverse(),obstacles:[...input.obstacles].reverse()}));
 for(const [x,y] of s.known)assert(visible.some(k=>seen.has(k)&&Math.abs(pos(k)[0]-x)<=.051&&Math.abs(pos(k)[1]-y)<=.051));
 assert.equal(cloudShadowSample({...input,seen:new Set()}),null);assert.equal(cloudShadowSample({...input,r:15}),null);assert.equal(cloudShadowSample({...input,w:NaN}),null);assert.equal(cloudShadowSample({...input,obstacles:[{x:0,y:0,w:455,h:330}]}),null);
 const wide=cloudShadowSample({...input,w:1280,h:800});assert(wide.clouds.length<=2);
});
test('fixed alpha mask is charted white, unknown padded black, with opaque padded and feathered obstacle holes',()=>{
 const s=cloudShadowSample(input),svg=cloudShadowMaskSvg(s);assert.match(svg,/maskUnits="userSpaceOnUse"/);assert.match(svg,/mask-type="luminance"/);assert.match(svg,/<path fill="white" d="M/);assert.match(svg,/<path fill="black" d="M/);assert.match(svg,/<rect x="175" y="87" width="55" height="90" rx="5" fill="black" opacity="1"/);assert.match(svg,/opacity="0.16"/);assert.match(svg,/mask="url\(#ground\)"/);
 assert(!svg.includes('terrain'));assert(!svg.includes('resource'));assert.equal(svg,cloudShadowMaskSvg(s));assert(svg.length<40000);
});
test('slow cloud banks fade and drift only by compositor transforms and opacity',()=>{
 const s=cloudShadowSample(input),q=s.clouds[0],f=cloudShadowFrames(q);assert(q.duration>=16000&&q.duration<=21000);assert(q.delay<0);assert(f.some(k=>k.opacity>=.75));assert.equal(f[0].opacity,0);assert.equal(f.at(-1).opacity,0);assert.notEqual(f[0].transform,f.at(-1).transform);assert(f.every(k=>Object.keys(k).sort().join(',')==='offset,opacity,transform'));assert(CLOUD_SHADOW_PAINT.startsWith('radial-gradient'));assert.equal((CLOUD_SHADOW_PAINT.match(/radial-gradient/g)||[]).length,4);
});
test('fixed mask and compositor animations are reused, hidden for reduced motion/dialog/background, no canvas/RAF',()=>{
 const children=[],animations=[],events={},mediaEvents={},make=()=>({style:{},attrs:{},children:[],setAttribute(k,v){this.attrs[k]=v},append(n){this.children.push(n)},remove(){},animate(keys,options){const a={keys,options,state:'running',play(){this.state='running'},pause(){this.state='paused'},cancel(){this.state='cancelled'}};animations.push(a);return a}});
 const doc={hidden:false,defaultView:{CSS:{supports:()=>true}},createElement:make,addEventListener:(k,v)=>events[k]=v},canvas={ownerDocument:doc,insertAdjacentElement:(where,n)=>{assert.equal(where,'afterend');children.push(n)}},reduced={matches:false,addEventListener:(k,v)=>mediaEvents[k]=v},app={dataset:{screen:'orders'}},dialog={open:false};
 const layer=createCloudShadowLayer(canvas,{reduced,app,dialog}),s=cloudShadowSample(input);layer.show(s);assert.equal(children.length,1);const root=children[0],mask=root.style.maskImage;assert.equal(root.style.visibility,'visible');assert.equal(root.style.pointerEvents,'none');assert.equal(root.attrs['aria-hidden'],'true');assert.equal(animations.length,1);assert.equal(root.children.length,1);assert.match(mask,/^url\("data:image\/svg\+xml,/);
 layer.show(s);assert.equal(animations.length,1);assert.equal(root.style.maskImage,mask);
 layer.show({...s,clear:[...s.clear,[20,30,40,50]]});assert.notEqual(root.style.maskImage,mask);assert.equal(animations.length,1);
 reduced.matches=true;mediaEvents.change();assert.equal(root.style.visibility,'hidden');assert.equal(animations[0].state,'paused');reduced.matches=false;layer.show(s);assert.equal(animations[0].state,'running');
 doc.hidden=true;events.visibilitychange();assert.equal(root.style.visibility,'hidden');doc.hidden=false;layer.show(s);dialog.open=true;layer.show(s);assert.equal(root.style.visibility,'hidden');
 dialog.open=false;layer.show({...s,clouds:s.clouds.map(q=>({...q,cx:q.cx+5}))});assert.equal(animations.length,2);assert.equal(animations[0].state,'cancelled');assert.equal(animations[1].state,'running');layer.hide();assert.equal(animations[1].state,'paused');
 const source=readFileSync(new URL('map-cloud-shadows.js',import.meta.url),'utf8');assert(!/requestAnimationFrame\(|setInterval\(|setTimeout\(|getContext\(/.test(source));
});
test('founding ground can receive a visible shadow even with every known tile center occupied',()=>{
 const p={visible:[1,2,3],seen:new Set([1,2,3]),pos:k=>[k*66,150],r:40,w:320,h:450,obstacles:[1,2,3].map(k=>({x:k*66-4,y:146,w:8,h:8})),seed:201};
 const q=cloudShadowSample(p);assert(q);assert(q.clouds.length===1);const c=q.clouds[0];assert(c.duration<22000);assert(cloudShadowFrames(c).some(f=>f.opacity>.95))
});

test('warm cloud openings share the original mask, surface and timeline without additional DOM or animation',()=>{
 assert(CLOUD_LIGHT_PAINT.startsWith(CLOUD_SHADOW_PAINT+','));
 assert.equal((SUNLIGHT_PAINT.match(/radial-gradient/g)||[]).length,3);
 assert.equal((CLOUD_LIGHT_PAINT.match(/radial-gradient/g)||[]).length,7);
 for(const match of SUNLIGHT_PAINT.matchAll(/rgba\(\d+,\d+,\d+,([.\d]+)\)/g))assert(Number(match[1])<=.27);
 const source=readFileSync(new URL('map-cloud-shadows.js',import.meta.url),'utf8');assert(source.includes('backgroundImage:CLOUD_LIGHT_PAINT'));
});
