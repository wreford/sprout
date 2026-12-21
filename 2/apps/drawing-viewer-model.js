// Local metre projections of exact stored SITE shapes, consistent with Xtrůd reference geometry.
// Not an approved drawing or reconstructed parametric design intent.
const valid=(s,n)=>Array.isArray(s)&&s.length===n&&s.every(Number.isFinite);
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const l=Math.hypot(...a);return l?a.map(v=>v/l):null};
export function corners(s){
 if(valid(s,6)&&s.every((v,i)=>i%2?v>s[i-1]:true)){return [s[0],s[1]].flatMap(x=>[s[2],s[3]].flatMap(y=>[s[4],s[5]].map(z=>[x,y,z])))}
 if(valid(s?.from,3)&&valid(s?.to,3)&&Number.isFinite(s.size)&&s.size>0){
  const d=s.to.map((v,i)=>v-s.from[i]),z=norm(d);if(!z)return [];
  const x=norm(cross(Math.abs(z[2])>.999999?[0,1,0]:[0,0,1],z)),y=cross(z,x),h=s.size/2;
  return [s.from,s.to].flatMap(p=>[-h,h].flatMap(a=>[-h,h].map(b=>p.map((v,i)=>v+x[i]*a+y[i]*b))));
 }
 return [];
}
const axes={plan:[0,1],front:[0,2],side:[1,2]};
export function hull(points){
 const unique=[...new Map(points.map(p=>[p.join(','),p])).values()].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 if(unique.length<3)return unique;
 const cross2=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
 const chain=xs=>{const a=[];for(const p of xs){while(a.length>=2&&cross2(a.at(-2),a.at(-1),p)<=0)a.pop();a.push(p)}return a.slice(0,-1)};
 return [...chain(unique),...chain([...unique].reverse())];
}
export function drawings(rows,view){
 const axis=axes[view]||axes.plan,polys=[];
 for(const r of rows)for(const s of Array.isArray(r.shapes)?r.shapes:[]){
  const points=hull(corners(s).map(p=>[p[axis[0]],p[axis[1]]]));if(points.length>2)polys.push({points,id:r.id,layer:r.ifc||'Assembly envelope',colour:r.colour||'#678c9c',child:!!r.detailOf});
 }
 return polys;
}
export function bounds(polys){
 let a=Infinity,b=Infinity,c=-Infinity,d=-Infinity;
 for(const p of polys)for(const [x,y] of p.points){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}
 return Number.isFinite(a)?[a,b,c,d]:null;
}
export function linksFor(row,components,wbs){
 const matches=components.filter(c=>row.component?c.id===row.component:c.modelElement===row.id||c.name===row.element);
 const component=matches.length===1?matches[0]:null;
 const map=new Map(wbs.map(r=>[r.id,r]));let id=component?.wbs,iwp=null;const seen=new Set();
 while(id&&!seen.has(id)){seen.add(id);const r=map.get(id);if(!r)break;if(r.type==='IWP'){iwp=r;break}id=r.parent}
 return {component,iwp};
}
