// SITE placement is one immutable model edit over existing model-element IDs.
// Geometry is local east/north/up metres. No activity, quantity or GIS anchor is changed.
export const towerID = id => /^hi-tower-t[1-5]$/.test(id || '');
const finite = n => typeof n === 'number' && Number.isFinite(n);
const boxOK = b => Array.isArray(b) && b.length === 6 && b.every(finite) && b[0]<=b[1] && b[2]<=b[3] && b[4]<=b[5];
export const centre = b => [(b[0]+b[1])/2,(b[2]+b[3])/2];
const rounded = n => Math.round(n*1e9)/1e9;
export function moveBox(b,dx,dy) {
 if(!boxOK(b)) throw Error('Invalid stored element bounds.');
 return b.map((n,i)=>i<2?rounded(n+dx):i<4?rounded(n+dy):n);
}
function moveShape(s,dx,dy) {
 if(Array.isArray(s))return moveBox(s,dx,dy);
 if(s && [s.from,s.to].every(p=>Array.isArray(p)&&p.length===3&&p.every(finite))){
  const move=p=>[rounded(p[0]+dx),rounded(p[1]+dy),p[2]];
  return {...s,from:move(s.from),to:move(s.to)};
 }
 throw Error('Unknown stored shape; move stopped rather than leaving geometry behind.');
}
export function family(rows,id) {
 if(!towerID(id))throw Error('Choose a Harbour Island tower.');
 const all=new Map(rows.map(r=>[r.id,r])), root=all.get(id), children=new Map();
 if(!root||root.detailOf||root.model!=='harbour-island')throw Error('Tower root not found.');
 if(all.size!==rows.length)throw Error('Duplicate geometry IDs.');
 for(const r of rows){if(!r.detailOf)continue;const a=children.get(r.detailOf)||[];a.push(r);children.set(r.detailOf,a)}
 const todo=[root], seen=new Set(), result=[];
 while(todo.length){const r=todo.pop();if(seen.has(r.id)||r.model!==root.model||(r.macroOf&&r.macroOf!==id))throw Error('Invalid tower hierarchy.');seen.add(r.id);result.push(r);todo.push(...(children.get(r.id)||[]))}
 if(rows.some(r=>r.macroOf===id&&!seen.has(r.id)))throw Error('Tower has an orphaned model element.');
 return result;
}
// Each cell of a rectangle partition must be covered by at least one fill slab.
function onFill(b,slabs) {
 const cuts=(a,z,edges)=>[...new Set([a,z,...edges.filter(x=>x>a&&x<z)])].sort((x,y)=>x-y);
 const xs=cuts(b[0],b[1],slabs.flatMap(s=>s.slice(0,2))),ys=cuts(b[2],b[3],slabs.flatMap(s=>s.slice(2,4)));
 return xs.slice(1).every((x,i)=>ys.slice(1).every((y,j)=>slabs.some(s=>s[0]<=xs[i]&&s[1]>=x&&s[2]<=ys[j]&&s[3]>=y)));
}
const overlap=(a,b,axis=4)=>Array.from({length:axis/2},(_,i)=>Math.min(a[2*i+1],b[2*i+1])-Math.max(a[2*i],b[2*i])>1e-7).every(Boolean);
export function preview(rows,id,target,laydown=[]) {
 const root=rows.find(r=>r.id===id);
 if(!root||!towerID(id)||!boxOK(root.box)||!Array.isArray(target)||target.length!==2||!target.every(finite)||target.some(x=>Math.abs(x)>2000))throw Error('Enter valid local east and north metres.');
 const old=centre(root.box), dx=rounded(target[0]-old[0]),dy=rounded(target[1]-old[1]), box=moveBox(root.box,dx,dy),errors=[],warnings=[];
 const slabs=rows.find(r=>r.id==='hi-island-fill')?.shapes?.filter(boxOK)||[];
 if(!onFill(box,slabs))errors.push('Outside reclaimed island footprint.');
 for(const r of rows){if(r.detailOf||r.id===id||r.id==='hi-island-fill'||r.id==='hi-harbour')continue;
  const b=r.shapes?.filter(boxOK)||[];
  if(b.some(s=>overlap(box,s,6)))errors.push('Model bounds overlap '+(r.element||r.id)+'.');
  else if(b.some(s=>overlap(box,s,4)))warnings.push('Plan alignment crosses '+(r.element||r.id)+'; check vertical clearance and interfaces.');
 }
 for(const r of laydown)if(Array.isArray(r.box)&&r.box.length>=4&&overlap(box,r.box,4))warnings.push('Overlaps fixed laydown: '+(r.title||r.id)+'.');
 return {old,target:[rounded(target[0]),rounded(target[1])],dx,dy,box,errors,warnings,changed:dx!==0||dy!==0};
}
export function relocate(rows,id,target,{laydown=[]}={}) {
 const items=family(rows,id),root=items[0],p=preview(rows,id,target,laydown);
 if(!p.changed||p.errors.length)throw Error(p.errors.join(' ')||'No change in placement.');
 const previous=root.sitePlacement;
 if(previous&&(!Array.isArray(previous.origin)||previous.origin.length!==2||!previous.origin.every(finite)||!Array.isArray(previous.center)||previous.center.length!==2||!previous.center.every((x,i)=>finite(x)&&Math.abs(x-p.old[i])<1e-7)))throw Error('Invalid original placement; move stopped.');
 return {preview:p,rows:items.map(r=>({...r,box:moveBox(r.box,p.dx,p.dy),shapes:r.shapes.map(s=>moveShape(s,p.dx,p.dy)),...(r.id===id?{sitePlacement:{origin:previous?.origin||p.old,previous:p.old,center:p.target}}:{})}))};
}
// Embedded fixed 4D example: overlay only SITE tower coordinates on its immutable demo geometry.
export function placedDemoRows(rows,placements) {
 if(!Array.isArray(placements)||!placements.length)return rows;
 const targets=new Map(placements.filter(r=>r&&towerID(r.id)&&Array.isArray(r.center)&&r.center.length===2&&r.center.every(x=>finite(x)&&Math.abs(x)<=2000)).map(r=>[r.id,r.center]));
 if(!targets.size)return rows;
 const moved=new Map();
 for(const [id,c] of targets){const root=rows.elements.find(r=>r.id===id);if(!root||!boxOK(root.box))continue;const o=centre(root.box),dx=c[0]-o[0],dy=c[1]-o[1];if(!dx&&!dy)continue;
  const descendants=new Set([id]);let n;do{n=descendants.size;for(const r of rows.elements)if(descendants.has(r.detailOf))descendants.add(r.id)}while(n!==descendants.size);
  for(const r of rows.elements)if(descendants.has(r.id))moved.set(r.id,{...r,box:moveBox(r.box,dx,dy),shapes:r.shapes.map(s=>moveShape(s,dx,dy))});
 }
 return {...rows,elements:rows.elements.map(r=>moved.get(r.id)||r)};
}
