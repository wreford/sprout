import {drawings,bounds,linksFor} from './drawing-viewer-model.js';
import sample from './drawing-viewer-sample.js';
const $=s=>document.querySelector(s),canvas=$('#drawing'),ctx=canvas.getContext('2d'),project='harbour-island',params=new URLSearchParams(location.search);
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
const explicitId=params.get('show')||params.get('object');
const status=$('#source-state'),state={id:'',view:'plan',detail:false,rows:[],all:[],parent:'',offset:0,polys:[],hidden:new Set(),camera:{x:0,y:0,k:1},width:0,height:0,dpr:1,dirty:false,renderCount:0};
let St,metadata=[],byId=new Map(),children=new Map(),wbs=[],cache=new Map(),request=0,selected=null,visibleIds=[],currentOwner=null;
const label=r=>String(r?.element||r?.id||'').replace(/<\d+>$/,'');
function schedule(){if(!state.dirty){state.dirty=true;requestAnimationFrame(render)}}
function theme(){const s=getComputedStyle(document.documentElement);return Object.fromEntries(['drawing','grid','fg','act','mut'].map(k=>[k,s.getPropertyValue('--'+k).trim()]))}
function visible(){return state.polys.filter(p=>!state.hidden.has(p.layer))}
function viewBounds(){return bounds(visible())}
function fit(){const b=viewBounds();if(!b)return;const [x0,y0,x1,y1]=b,w=Math.max(1,x1-x0),h=Math.max(1,y1-y0);state.camera={x:(x0+x1)/2,y:(y0+y1)/2,k:Math.max(.0001, Math.min((state.width-44)/w,(state.height-44)/h))};schedule()}
function resize(){const {width,height}=canvas.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);if(width<1||height<1)return;const old=state.width;state.width=width;state.height=height;state.dpr=dpr;canvas.width=Math.ceil(width*dpr);canvas.height=Math.ceil(height*dpr);if(!old)fit();schedule()}
new ResizeObserver(resize).observe(canvas);
const px=(x,y)=>[(x-state.camera.x)*state.camera.k+state.width/2,(state.camera.y-y)*state.camera.k+state.height/2];
function render(){state.dirty=false;state.renderCount++;const {width:w,height:h,dpr,camera}=state;if(!w||!h)return;const t=theme();ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle=t.drawing;ctx.fillRect(0,0,w,h);
 let grid=10**Math.floor(Math.log10(80/camera.k));if(grid*camera.k<36)grid*=5;const [left,top]=[camera.x-w/2/camera.k,camera.y+h/2/camera.k];ctx.strokeStyle=t.grid;ctx.lineWidth=1;ctx.beginPath();
 for(let x=Math.floor(left/grid)*grid;x<left+w/camera.k;x+=grid){const [a]=px(x,0);ctx.moveTo(a,0);ctx.lineTo(a,h)}
 for(let y=Math.floor(top/grid)*grid;y>top-h/camera.k;y-=grid){const [,a]=px(0,y);ctx.moveTo(0,a);ctx.lineTo(w,a)}ctx.stroke();
 const list=visible();for(const p of list){ctx.beginPath();p.points.forEach(([x,y],i)=>{const pt=px(x,y);i?ctx.lineTo(...pt):ctx.moveTo(...pt)});ctx.closePath();ctx.fillStyle=p.colour;ctx.globalAlpha=p.child?.23:.15;ctx.fill();ctx.globalAlpha=1;ctx.lineWidth=p.child?1.35:2;ctx.strokeStyle=p.child?p.colour:t.act;ctx.stroke()}
 const step=10**Math.floor(Math.log10(100/camera.k));$('#scale').textContent=step.toLocaleString('en-CA')+' m';$('#scale').style.minWidth=Math.max(25,Math.min(180,step*camera.k))+'px';canvas.dataset.paints=state.renderCount;
}
function setRows(rows){state.rows=rows;updateProjection(true)}
function updateProjection(reset=false){state.polys=drawings(state.rows,state.view);state.hidden.clear();renderLayers();const b=viewBounds();$('#bounds').textContent=b?((b[2]-b[0]).toFixed(2)+' × '+(b[3]-b[1]).toFixed(2)+' m envelope'):'No geometry';$('#projection').textContent=({plan:'Plan projection',front:'Front elevation',side:'Side elevation'})[state.view];$('#axis').textContent=({plan:'East / North · m',front:'East / Up · m',side:'North / Up · m'})[state.view];if(reset)fit();schedule()}
function renderLayers(){const layers=$('#layers'),names=[...new Set(state.polys.map(x=>x.layer))];layers.replaceChildren();for(const name of names){const l=el('label'),c=el('input');c.type='checkbox';c.checked=!state.hidden.has(name);c.addEventListener('change',()=>{c.checked?state.hidden.delete(name):state.hidden.add(name);schedule()});l.append(c,el('span',name));layers.append(l)}}
function zoom(f,x=state.width/2,y=state.height/2){const c=state.camera,k=Math.max(.00001,Math.min(500,c.k*f)),wx=c.x+(x-state.width/2)/c.k,wy=c.y-(y-state.height/2)/c.k;c.x=wx-(x-state.width/2)/k;c.y=wy+(y-state.height/2)/k;c.k=k;schedule()}
const pointer=new Map();let last=null;
function pos(e){const r=canvas.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);pointer.set(e.pointerId,pos(e));last=null});
canvas.addEventListener('pointermove',e=>{if(!pointer.has(e.pointerId))return;const prev=pointer.get(e.pointerId),next=pos(e);pointer.set(e.pointerId,next);
 if(pointer.size===1){state.camera.x-=(next.x-prev.x)/state.camera.k;state.camera.y+=(next.y-prev.y)/state.camera.k;schedule()}
 else if(pointer.size===2){const [a,b]=pointer.values(),d=Math.hypot(a.x-b.x,a.y-b.y);if(last&&d)zoom(d/last,(a.x+b.x)/2,(a.y+b.y)/2);last=d}
});
for(const kind of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(kind,e=>{pointer.delete(e.pointerId);last=null});
canvas.addEventListener('wheel',e=>{e.preventDefault();const p=pos(e);zoom(Math.exp(-Math.max(-200,Math.min(200,e.deltaY))*.002),p.x,p.y)},{passive:false});
canvas.addEventListener('keydown',e=>{const c=state.camera,n=32/c.k;if(e.key==='+'||e.key==='=')zoom(1.2);else if(e.key==='-')zoom(1/1.2);else if(e.key==='ArrowLeft')c.x-=n;else if(e.key==='ArrowRight')c.x+=n;else if(e.key==='ArrowUp')c.y+=n;else if(e.key==='ArrowDown')c.y-=n;else if(e.key==='Home')fit();else return;e.preventDefault();schedule()});
$('#zoom-in').onclick=()=>zoom(1.3);$('#zoom-out').onclick=()=>zoom(1/1.3);$('#fit').onclick=fit;
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>{state.view=b.dataset.view;for(const x of document.querySelectorAll('[data-view]'))x.setAttribute('aria-pressed',String(x===b));updateProjection(true)};
new MutationObserver(schedule).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
function showMeta(row,link){$('#part-title').textContent=label(row);$('#part-id').textContent=row.id;$('#part-meta').textContent=[row.ifc||'Model element',row.detailBasis||'Stored conceptual model shapes'].join(' · ');const p=$('#links');p.replaceChildren();if(!link)return;const add=(name,url)=>{const a=el('a',name);a.href=url;p.append(a)};
 add('SITE source','/app/site/?show='+encodeURIComponent(row.id));add('Open in Xtrůd','/app/xtrud/?part='+encodeURIComponent(row.id)+'&kind=model-elements');if(link.component)add('CORE component','/app/core/?project=harbour-island#rec=components/'+encodeURIComponent(link.component.id));if(link.iwp)add('IWP · '+link.iwp.name,'/app/pack/?project=harbour-island&show='+encodeURIComponent(link.iwp.id));else p.append(el('span','No uniquely linked IWP','empty'));
}
function list(){const q=$('#search').value.trim().toLowerCase();const rows=q?metadata.filter(r=>[r.id,r.element,r.ifc].join(' ').toLowerCase().includes(q)):(children.get(state.parent)||[]);visibleIds=rows.map(r=>r.id);state.offset=Math.min(state.offset,Math.max(0,Math.floor((rows.length-1)/80)*80));$('#count').textContent=rows.length?(state.offset+1)+'–'+Math.min(state.offset+80,rows.length)+' of '+rows.length:'0 items';$('#prev').disabled=state.offset===0;$('#next').disabled=state.offset+80>=rows.length;$('#up').disabled=!state.parent;const root=$('#records');root.replaceChildren();for(const r of rows.slice(state.offset,state.offset+80)){const line=el('div',undefined,'row'),b=el('button',label(r));b.classList.toggle('selected',r.id===state.id);b.dataset.id=r.id;b.append(el('small',r.id));b.onclick=()=>open(r.id);line.append(b);if(children.get(r.id)?.length){const a=el('button','›','branch');a.setAttribute('aria-label','Browse children of '+label(r));a.onclick=()=>{state.parent=r.id;state.offset=0;$('#search').value='';list();open(r.id)};line.append(a)}root.append(line)}if(!rows.length)root.append(el('p','No matching drawing items.','empty'))}
$('#search').addEventListener('input',()=>{state.offset=0;list()});$('#up').onclick=()=>{state.parent=byId.get(state.parent)?.detailOf||'';state.offset=0;list()};$('#prev').onclick=()=>{state.offset=Math.max(0,state.offset-80);list();$('#records').scrollTop=0};$('#next').onclick=()=>{state.offset+=80;list();$('#records').scrollTop=0};
async function geometry(id){if(cache.has(id)){const r=cache.get(id);cache.delete(id);cache.set(id,r);return r}
 const r=(await St.query("select data from records where kind='model-elements' and id=? and (data->>'project'=? or data->>'model'=?)",[id,project,project]))[0];if(!r)return null;const row=JSON.parse(r.data);cache.set(id,row);if(cache.size>25)cache.delete(cache.keys().next().value);return row
}
async function open(id,detail=false){const seq=++request;state.id=id;state.detail=detail;$('#detail').setAttribute('aria-pressed',String(detail));list();status.textContent='Reading selected drawing…';try{
 const row=await geometry(id);if(seq!==request)return;if(!row)throw Error('Selected model element is not present.');
 selected=row;$('#detail').disabled=!(children.get(id)?.length);const ch=detail?(children.get(id)||[]):[];
 // Only one branch of detail; never decode the full portfolio geometry.
 const ids=ch.slice(0,250).map(x=>x.id);const detailRows=ids.length?(await St.query("select data from records where kind='model-elements' and id in (select value from json_each(?))",[JSON.stringify(ids)])).map(x=>JSON.parse(x.data)):[];if(seq!==request)return;
 setRows([row,...detailRows.filter(Boolean)]);showMeta(row,null);
 const comps=(await St.query("select data from records where kind='components' and data->>'project'=? and (id=? or data->>'modelElement'=? or data->>'name'=?)",[project,row.component||'',row.id,row.element||''])).map(x=>JSON.parse(x.data));if(seq!==request)return;
 const link=linksFor(row,comps,wbs);showMeta(row,link);status.textContent='Current browser project · '+(detail?detailRows.filter(Boolean).length+' detail items'+(ch.length>250?' (first 250)':''):'assembly geometry');
 const u=new URL(location.href);u.searchParams.set('show',id);history.replaceState(null,'',u);
 }catch(e){if(seq===request){status.textContent=e.message;setRows([]);$('#links').replaceChildren()}}
}
$('#detail').onclick=()=>open(state.id,!state.detail);
async function load(){
 try{St=await import('../host/store.js');if(!(await St.query('select 1 from records limit 1')).length){status.textContent='Preparing sample project · preview only';const {seedRows,past}=await import('../demo/demo.js'),seed=seedRows({});await St.seed(seed,past(seed));await St.idle()}
 metadata=await St.query("select id,data->>'element' element,data->>'detailOf' detailOf,data->>'ifc' ifc from records where kind='model-elements' and (data->>'project'=? or data->>'model'=?) and json_array_length(data,'$.shapes')>0 order by pos,id",[project,project]);byId=new Map(metadata.map(r=>[r.id,r]));children=new Map();for(const r of metadata){const parent=byId.has(r.detailOf)?r.detailOf:'';if(!children.has(parent))children.set(parent,[]);children.get(parent).push(r)}
 wbs=await St.query("select id,data->>'name' name,data->>'type' type,data->>'parent' parent from records where kind='wbs' and data->>'project'=?",[project]);
 $('#search').disabled=false;const id=explicitId||sample.id;if(byId.has(id)){state.parent=byId.get(id)?.detailOf||'';await open(id)}else if(!!explicitId){setRows([]);status.textContent='Requested model item is not available in this browser.';list()}else if(metadata.length)await open(metadata[0].id);else{setRows([]);status.textContent='No drawable geometry in this browser project.';list()}
 }catch(e){status.textContent='Project data unavailable · '+(!!explicitId?'no drawing loaded':'shipped sample preview only');console.warn(e)}
}
if(!explicitId){status.textContent='Shipped sample preview · loading browser project';showMeta(sample,null);setRows([sample])}
resize();load();
