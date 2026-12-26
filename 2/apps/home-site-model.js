import {neutralHex} from "../host/model-palette.js";
// The dashboard projects the same stored macro shapes as SITE, not a separate model.
const validBox=b=>Array.isArray(b)&&b.length===6&&b.every(Number.isFinite)&&b[0]<=b[1]&&b[2]<=b[3]&&b[4]<=b[5];
const validPoint=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite);
const validBeam=b=>b&&validPoint(b.from)&&validPoint(b.to)&&Number.isFinite(b.size)&&b.size>0;
export function modelRows(rows){return (Array.isArray(rows)?rows:[]).filter(r=>r?.model==='harbour-island'&&!r.detailOf&&validBox(r.box)&&typeof r.id==='string').map(r=>({id:r.id,name:String(r.element||r.name||r.id).replace(/<\d+>$/,''),colour:/^#[0-9a-f]{6}$/i.test(r.colour)?r.colour:'#899ea8',box:r.box,displayBands:(Array.isArray(r['display-bands'])?r['display-bands']:[]).filter(Number.isFinite).slice(0,120),shapes:(r.shapes||[]).filter(s=>validBox(s)||validBeam(s))})).filter(r=>r.shapes.length)}
export function envelope(rows){if(!rows.length)return null;return Array.from({length:6},(_,i)=>(i%2?Math.max:Math.min)(...rows.map(r=>r.box[i])))}
export function focusRows(rows,all=false){return rows.filter(r=>!['hi-harbour','hi-shoreline'].includes(r.id)&&(all||!['hi-outfall','hi-gas-main','hi-tunnel-tube'].includes(r.id)))}
export function siteHref(id=''){const q=new URLSearchParams({project:'harbour-island'});if(id)q.set('show',id);return '/2/apps/site.html?'+q.toString()}
const colour=(hex,scale)=>'#'+hex.slice(1).match(/../g).map(x=>Math.min(255,Math.round(parseInt(x,16)*scale)).toString(16).padStart(2,'0')).join('');
function corners(b){return [[b[0],b[2],b[4]],[b[1],b[2],b[4]],[b[1],b[3],b[4]],[b[0],b[3],b[4]],[b[0],b[2],b[5]],[b[1],b[2],b[5]],[b[1],b[3],b[5]],[b[0],b[3],b[5]]]}
export function projectedScene(rows,{turn=0,all=false,plan=false}={}){
 const angle=Math.PI/4+(turn%4)*Math.PI/2,c=Math.cos(angle),s=Math.sin(angle),faces=[],contextFaces=[];
 const project=p=>{const x=p[0]*c-p[1]*s,y=p[0]*s+p[1]*c;return plan?[x,-y, p[2]]:[x,y*.5-p[2]*.86,y+p[2]*.5]};
 const included=rows.filter(r=>!['hi-harbour','hi-shoreline'].includes(r.id));
 const fit=envelope(focusRows(rows,all))||envelope(included);
 const push=(r,pts,shade,beam=false,width=1,bands=[])=>{const points=pts.map(project);faces.push({id:r.id,name:r.name,colour:colour(neutralHex(r.colour,.38),shade),points:points.map(p=>p.slice(0,2)),depth:points.reduce((n,p)=>n+p[2],0)/points.length,beam,width,bands:bands.map(z=>[[pts[0][0],pts[0][1],z],[pts[1][0],pts[1][1],z]].map(p=>project(p).slice(0,2)))})};
 // Draw the actual stored water/shore surfaces behind work. The previous
 // blank background made a reclaimed island look like an isolated grey lot.
 for(const r of rows.filter(x=>['hi-harbour','hi-shoreline'].includes(x.id)))for(const b of r.shapes)if(validBox(b))contextFaces.push({name:r.name,colour:r.id==='hi-harbour'?'#87a5ad':'#b9bba9',points:corners(b).slice(4).map(p=>project(p).slice(0,2))});
 for(const r of included)for(const b of r.shapes){if(validBeam(b)){push(r,[b.from,b.to],.82,true,b.size);continue}const v=corners(b);
  if(!plan){ const ids=[[[0,1,5,4],-.0,-1,.78],[[1,2,6,5],1,0,.59],[[2,3,7,6],0,1,.78],[[3,0,4,7],-1,0,.59]];
   for(const [f,nx,ny,shade] of ids)if(nx*s+ny*c>0)push(r,f.map(i=>v[i]),shade,false,1,r.displayBands?.filter(z=>z>b[4]+.02&&z<b[5]-.02));
  }
  push(r,[4,5,6,7].map(i=>v[i]),1)
 }
 faces.sort((a,b)=>a.depth-b.depth);
 let view=[0,0,100,100];
 if(fit){const p=corners(fit).map(project),xs=p.map(v=>v[0]),ys=p.map(v=>v[1]),l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys),w=Math.max(1,r-l),h=Math.max(1,b-t),pad=Math.max(w,h)*.07;view=[l-pad,t-pad,w+2*pad,h+2*pad]}
 return {faces,contextFaces,view};
}

// Context from the same native snapshot, never inferred from a model color.
export function workLinks(fact){
 const act=fact?.activity,work=fact?.package,links=[];
 const url=(app,params)=>'/2/apps/'+app+'.html?'+new URLSearchParams({project:'harbour-island',...params});
 if(act?.id)links.push({screen:'path',name:'Schedule',href:url('path',{show:act.id})})
 if(work?.id){
  const pack=['CWP','IWP','EWP','PWP'].includes(work.type);
  links.push({screen:pack?'pack':'wbs',name:pack?'PACK':'SCOPE',href:url(pack?'pack':'wbs',{...(pack?{type:work.type}:{}),show:work.id})});
 }
 return links;
}

// Select a real, active linked workface with a recorded PATH hold on initial
// render. Never infer a hold from geometry, progress, or the model colour.
export function heldWorkface(rows,facts) {
 const ids=new Set(rows.map(r=>r.id));
 const held=(Array.isArray(facts)?facts:[]).filter(f=>ids.has(f?.element)&&f.forecast===true&&Number(f.holds)>0&&f.activity?.id&&Number.isFinite(f.activity.pct)&&f.activity.pct<100);
 return held.sort((a,b)=>Number(b.holds)-Number(a.holds)||String(a.element).localeCompare(String(b.element)))[0]?.element||'';
}
