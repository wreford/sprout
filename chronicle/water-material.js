// Large original water paintings become a long periodic surface once. Blend
// overlapping source margins across the wrap instead of reflecting/stamping
// the same 144px wave onto adjacent tiles. No runtime animation or readback.
export const WATER_SOURCE_SIZE=1024,WATER_PERIOD=768,WATER_OVERLAP=(WATER_SOURCE_SIZE-WATER_PERIOD)/2;
export const WATER_ART=Object.freeze({deep:'sea-current-v203.webp',shallow:'sea-shallows-v203.webp'});
export const waterKind=base=>base===14?'shallow':base===12||base===13?'deep':null;
export const waterMaterialBase=base=>waterKind(base)==='deep'?13:base;
export const wrapFade=t=>{const v=Math.max(0,Math.min(1,t));return .5*(1-v*v*(3-2*v))};
export function wrapWaterTexture(image,makeCanvas){
 const n=WATER_SOURCE_SIZE,p=WATER_PERIOD,o=WATER_OVERLAP,original=makeCanvas(n,n),orig=original.getContext('2d',{alpha:false});
 if(!orig)return null;orig.drawImage(image,0,0,n,n);
 const horizontal=makeCanvas(p,n),h=horizontal.getContext('2d',{alpha:false}),final=makeCanvas(p,p),f=final.getContext('2d',{alpha:false});
 if(!h||!f)return null;
 // Crop the middle, then crossfade only the two opposing overlap margins.
 // At the periodic seam both sides equal the same 50:50 source mixture.
 function strip(target,source,sx,sy,sw,sh,x,y,axis,reverse){
  const c=makeCanvas(sw,sh),g=c.getContext('2d');if(!g)return;
  g.drawImage(source,sx,sy,sw,sh,0,0,sw,sh);g.globalCompositeOperation='destination-in';
  const grad=g.createLinearGradient(0,0,axis==='x'?sw:0,axis==='y'?sh:0);
  for(let i=0;i<=8;i++){const t=i/8;grad.addColorStop(t,'rgba(0,0,0,'+wrapFade(reverse?1-t:t)+')')}
  g.fillStyle=grad;g.fillRect(0,0,sw,sh);target.drawImage(c,x,y)
 }
 h.drawImage(original,o,0,p,n,0,0,p,n);
 strip(h,original,p+o,0,o,n,0,0,'x',false);
 strip(h,original,0,0,o,n,p-o,0,'x',true);
 f.drawImage(horizontal,0,o,p,p,0,0,p,p);
 strip(f,horizontal,0,p+o,p,o,0,0,'y',false);
 strip(f,horizontal,0,0,p,o,0,p-o,'y',true);
 return final
}
