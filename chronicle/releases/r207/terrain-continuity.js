// Tile textures are sampled in fixed world coordinates. Three surrounding
// centres contribute to every point, with identical weights on both sides of
// a shared edge and at a three-hex junction. Hidden/cross-shore materials
// are never sampled: missing participants are removed and renormalized.
const STEP=Math.PI/3,SQ=Math.sqrt(3);
const CENTRES=Object.freeze(Array.from({length:6},(_,j)=>Object.freeze([SQ*Math.cos((j-1)*STEP),SQ*Math.sin((j-1)*STEP)])));
export function terrainBlendWeights(x,y,r,mask=63,out=new Float64Array(7)){
 out.fill(0);
 const angle=(Math.atan2(y,x)+STEP+2*Math.PI)%(2*Math.PI),j=Math.min(5,Math.floor(angle/STEP)),k=(j+1)%6,[ax,ay]=CENTRES[j],[bx,by]=CENTRES[k],det=ax*by-ay*bx;
 // Adjacent-centre triangle barycentrics. Values just beyond its triangle
 // occur only outside the drawn hex (the input bitmap is square).
 const p=Math.max(0,(x*by-y*bx)/(r*det)),q=Math.max(0,(y*ax-x*ay)/(r*det)),a=Math.max(0,1-p-q);
 // Squared barycentric weights retain detail in each biome's centre rather
 // than washing the entire tile into a low-contrast blurred texture.
 const own=a*a,first=mask&(1<<j)?p*p:0,second=mask&(1<<k)?q*q:0,sum=own+first+second;
 if(sum>1e-12){out[0]=own/sum;out[j+1]=first/sum;out[k+1]=second/sum}else out[0]=1;
 return out
}
// Quantize all seven weights together. No accumulated alpha holes/seams:
// every pixel totals precisely 255, including three-way junctions.

// Geometry never depends on camera or eligible neighbours. Cache only the
// latest raster size, so creating a new shoreline/fog stencil doesn't repeat
// expensive angle/barycentric calculations 20,736 times.
let geometryCache=null;
function rasterGeometry(size){
 if(geometryCache?.size===size)return geometryCache;
 const n=size*size,r=size/2,own=new Float64Array(n),first=new Float64Array(n),second=new Float64Array(n),j=new Uint8Array(n),k=new Uint8Array(n);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const px=x+.5-r,py=y+.5-r,angle=(Math.atan2(py,px)+STEP+2*Math.PI)%(2*Math.PI),a=Math.min(5,Math.floor(angle/STEP)),b=(a+1)%6,[ax,ay]=CENTRES[a],[bx,by]=CENTRES[b],det=ax*by-ay*bx,p=Math.max(0,(px*by-py*bx)/(r*det)),q=Math.max(0,(py*ax-px*ay)/(r*det)),v=Math.max(0,1-p-q),at=y*size+x;
  own[at]=v*v;first[at]=p*p;second[at]=q*q;j[at]=a;k[at]=b;
 }
 return geometryCache={size,own,first,second,j,k}
}
export function terrainBlendMasks(size,mask){
 const n=size*size,values=Array.from({length:7},()=>new Uint8Array(n)),{own,first,second,j,k}=rasterGeometry(size);
 for(let at=0;at<n;at++){
  const a=own[at],f=mask&(1<<j[at])?first[at]:0,g=mask&(1<<k[at])?second[at]:0,sum=a+f+g;
  if(sum<=1e-12){values[0][at]=255;continue}
  const u=Math.floor(a/sum*255),v=Math.floor(f/sum*255),w=Math.floor(g/sum*255),b=j[at]+1,c=k[at]+1;
  values[0][at]=u;values[b][at]=v;values[c][at]=w;
  // Stable lowest-index tie break, identical to the full seven-way array.
  let largest=0,weight=a;if(f>weight){largest=b;weight=f}if(g>weight||g===weight&&c<largest)largest=c;
  values[largest][at]+=255-u-v-w;
 }
 return values
}
