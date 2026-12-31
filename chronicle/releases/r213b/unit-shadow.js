// Screen-space orthographic light projection of the original alpha silhouette.
// One small raster per art/flip, never a filter or getImageData during drawing.
// Ground coordinates remain anchored to the figure's existing foot origin.
export const SHADOW_SIZE=64,SHADOW_WIDTH=128,SHADOW_HEIGHT=56,SHADOW_X=44,SHADOW_Y=25;
export const SHADOW_CACHE_LIMIT=64,SHADOW_CACHE_BYTES=SHADOW_CACHE_LIMIT*SHADOW_WIDTH*SHADOW_HEIGHT*4;
export const SHADOW_PROJECTION=Object.freeze([1,0,-.54,-.27,SHADOW_X,SHADOW_Y]);
// Original 512px frontier art has multiple feet at different screen depths.
// These approximate contact coordinates are measured from opaque paw/boot
// bottoms, not arbitrary spots or altered anatomy. Tent bundles rest farther
// back. The shadow never changes those source positions.
const FRONTIER_CONTACTS=Object.freeze({
 'frontier-wolves':[[96,358,9],[161,342,9],[229,398,10],[305,374,10],[341,273,9],[373,313,10],[442,306,10]],
 'frontier-boar':[[80,358,12],[188,339,12],[253,402,14],[369,375,14]],
 'frontier-raider':[[123,401,13],[288,379,14],[354,324,31],[435,282,9]]
});
export function frontierShadowContacts(type){
 const scale=SHADOW_SIZE*1.2/512;
 return (FRONTIER_CONTACTS[type]||[]).map(([x,y,r])=>({x:SHADOW_X+(x-256)*scale,y:SHADOW_Y+(y-512*.8)*scale+.7,rx:Math.max(1.25,r*scale),ry:1.25,alpha:.53}))
}
export function shadowPlacement(x,y,size){
 const scale=size/SHADOW_SIZE;
 return {x:x-SHADOW_X*scale,y:y-SHADOW_Y*scale,w:SHADOW_WIDTH*scale,h:SHADOW_HEIGHT*scale}
}
// Work in alpha, not RGB: original colours and transparent padding cannot
// contaminate the ground. A separable five-tap kernel softens the cast shape.
function smooth(a,w,h,vertical){
 const out=new Uint8Array(a.length),stride=vertical?w:1;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const k=y*w+x,at=vertical?y:x,limit=vertical?h:w;
  let v=a[k]*6;if(at>0)v+=a[k-stride]*4;if(at>1)v+=a[k-2*stride];
  if(at+1<limit)v+=a[k+stride]*4;if(at+2<limit)v+=a[k+2*stride];
  out[k]=Math.round(v/16)
 }
 return out
}
export function groundShadowAlpha(raw,w=SHADOW_WIDTH,h=SHADOW_HEIGHT,foot=SHADOW_Y,contacts=[]){
 const soft=smooth(smooth(raw,w,h,false),w,h,true);
 // The lowest projected rows correspond to the actual boots, horse hooves,
 // animal paws or wheel contact. Their opaque islands keep a close contact
 // shade, rather than a wide generic puddle under a spear or cloak.
 const contact=new Uint8Array(w);
 for(let x=0;x<w;x++)for(let y=Math.max(0,foot-1);y<=Math.min(h-1,foot+3);y++)contact[x]=Math.max(contact[x],raw[y*w+x]);
 const footprint=smooth(contact,w,1,false),result=new Uint8Array(raw.length);
 for(let y=0;y<h;y++){
  const distance=Math.max(0,y-foot),cast=.46-.20*Math.min(1,distance/22);
  const fall=(contacts.length?.28:.59)*Math.exp(-(((y-foot-.45)/2.05)**2));
  for(let x=0;x<w;x++){
   const a=soft[y*w+x]/255*cast,b=footprint[x]/255*fall;
   result[y*w+x]=Math.round(255*(1-(1-a)*(1-b)))
  }
 }
 // Add tiny local contact occlusion under each measured paw/boot. In a
 // group the rear animal's paws cannot all share the foremost ground line.
 for(const c of contacts)for(let y=Math.max(0,Math.floor(c.y-c.ry*3));y<=Math.min(h-1,Math.ceil(c.y+c.ry*3));y++)for(let x=Math.max(0,Math.floor(c.x-c.rx*3));x<=Math.min(w-1,Math.ceil(c.x+c.rx*3));x++){
  const k=y*w+x,v=c.alpha*Math.exp(-.5*(((x-c.x)/c.rx)**2+((y-c.y)/c.ry)**2));
  result[k]=Math.round(255*(1-(1-result[k]/255)*(1-v)))
 }
 return result
}
export function makeUnitShadow(makeCanvas,paint,contacts=[]){
 const canvas=makeCanvas(SHADOW_WIDTH,SHADOW_HEIGHT),ctx=canvas.getContext('2d',{willReadFrequently:true});
 if(!ctx)return null;
 ctx.setTransform(...SHADOW_PROJECTION);
 if(!paint(ctx))return null;
 ctx.setTransform(1,0,0,1,0,0);
 const data=ctx.getImageData(0,0,SHADOW_WIDTH,SHADOW_HEIGHT),raw=new Uint8Array(SHADOW_WIDTH*SHADOW_HEIGHT);
 for(let i=0;i<raw.length;i++)raw[i]=data.data[i*4+3];
 if(!raw.some(a=>a>=100))return null;
 const shade=groundShadowAlpha(raw,SHADOW_WIDTH,SHADOW_HEIGHT,SHADOW_Y,contacts);
 for(let i=0;i<raw.length;i++){
  const k=i*4;data.data[k]=17;data.data[k+1]=22;data.data[k+2]=23;data.data[k+3]=shade[i];
 }
 ctx.putImageData(data,0,0);return canvas
}
export function createUnitShadowCache(makeCanvas){
 const cache=new Map();
 return {
  get(key,paint,contacts=[]){
   if(cache.has(key))return cache.get(key);
   let c=null;try{c=makeUnitShadow(makeCanvas,paint,contacts)}catch{return null}
   if(!c)return null;
   if(cache.size>=SHADOW_CACHE_LIMIT)cache.delete(cache.keys().next().value);
   cache.set(key,c);return c
  },
  get size(){return cache.size}
 }
}
