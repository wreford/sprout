import * as St from '../host/store.js';
import {seedRows,past,PROJECT} from '../demo/demo.js';
import {stateLabel,sourceURL,LABELS} from './pack-model.js';
import {buildLens,interval,bounds} from './site-pack-model.js';
const $=s=>document.querySelector(s),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),e=Object.fromEntries(['project','model','package','from','to','fit','refresh','status','map','zoom','detail','controls','filtersToggle','showHal','selection'].map(k=>[k,$('#'+k)])),url=new URL(location.href);
let project=url.searchParams.get('project')||PROJECT,model=url.searchParams.get('model')||'',pick=url.searchParams.get('show')||'',data={},packages=[],lens=null,busy=false,again=false,overview=false,serial=0;
const K=['projects','model-sites','model-elements','laydown','activities','components','orgs',...Object.keys(LABELS)];
const opt=(v,t)=>'<option value="'+esc(v)+'">'+esc(t)+'</option>',rangeText=r=>r?.join(' – ')||'No dates',selected=()=>packages.find(r=>r.id===pick);
const packLink=p=>'pack.html?project='+encodeURIComponent(project)+'&type='+encodeURIComponent(p.type)+'&show='+encodeURIComponent(p.id);
function fill(el,rows,idOf,nameOf,chosen){el.innerHTML=rows.map(r=>opt(idOf(r),nameOf(r))).join('');el.value=rows.some(r=>idOf(r)===chosen)?chosen:rows[0]?idOf(rows[0]):'';el.disabled=!rows.length;return el.value}
let worker;
function analyse(db,p){if(!worker)worker=new Worker(new URL('./pack-worker.js',import.meta.url),{type:'module'});const id=++serial;return new Promise((resolve,reject)=>{let t=setTimeout(()=>{cleanup();worker.terminate();worker=null;reject(new Error('Constraint rules timed out'))},25000);const cleanup=()=>{clearTimeout(t);worker?.removeEventListener('message',on);worker?.removeEventListener('error',bad)};const on=ev=>{if(ev.data.id!==id)return;cleanup();ev.data.error?reject(new Error(ev.data.error)):resolve(ev.data.rows)};const bad=ev=>{cleanup();reject(new Error(ev.message||'Constraint rules unavailable'))};worker.addEventListener('message',on);worker.addEventListener('error',bad);worker.postMessage({id,db,project:p})})}
function packageDates(){const p=selected();if(p?.start&&p?.finish){e.from.value=p.start;e.to.value=p.finish}else{e.from.value=packages.map(p=>p.start).filter(Boolean).sort()[0]||'';e.to.value=packages.map(p=>p.finish).filter(Boolean).sort().at(-1)||''}}
function setURL(){const u=new URL(location.href);for(const [k,v] of Object.entries({project,model,show:pick,from:e.from.value,to:e.to.value}))v?u.searchParams.set(k,v):u.searchParams.delete(k);history.replaceState(null,'',u)}
const activity=a=>'<a href="'+esc(sourceURL('activities',a.id))+'">'+esc(a.name||a.id)+'</a>',element=r=>'<a href="'+esc(sourceURL('components',r.c.id))+'">'+esc(r.c.part||r.e.element)+'</a>';
function render(){
 const p=selected(),window=interval(e.from.value,e.to.value);setURL();e.selection.textContent=p?(p.name||p.id)+' · '+rangeText(window):'No work package selected';
 if(!p||!model||!window){lens=null;draw();e.status.textContent=!p?'No IWP/CWP for this project.':!model?'No anchored site model for this project.':'Select a valid date range.';e.detail.textContent='Select a work package, site model and stored date range.';return}
 lens=buildLens(data,packages,project,model,p,window);
 const covered=new Set(lens.focus.map(r=>r.a.id)).size,active=p.packageActs.filter(a=>interval(a.start,a.finish)&&a.start<=window[1]&&a.finish>=window[0]).length;
 e.status.textContent='Stored dates · '+rangeText(window)+' · '+covered+' of '+active+' in-window activities mapped · '+lens.overlaps.length+' potential 3D pairs · '+lens.laydown.length+' laydown pairs';
 const row=(a,b,record='')=>'<li class="sp-record">'+a+'<span>'+b+'</span>'+record+'</li>';
 const overlapItems=lens.overlaps.map(x=>row(activity(x.a.a)+' / '+activity(x.b.a),esc(rangeText(x.time))+' · '+esc(x.a.e.element)+' × '+esc(x.b.e.element)+' · '+[0,2,4].map(i=>(x.box[i+1]-x.box[i]).toFixed(1)).join(' × ')+' m intersecting bounds','<a href="'+esc(packLink(x.b.own))+'">'+esc(x.b.own.name||x.b.own.id)+'</a>'));
 const pads=lens.laydown.map(x=>row(activity(x.a.a),esc(x.p.title||x.p.id)+' · '+esc(rangeText(x.time))+' · plan-area only','<a href="site.html">Open SITE laydown</a>'));
 const missing=xs=>xs.map(x=>row(activity(x.a),esc(x.reasons.join('; '))));
 const focus=lens.focus.map(x=>row(activity(x.a),esc(rangeText(x.time))+' · '+esc(x.e.box.map(n=>Number(n.toFixed(1))).join(', '))+' m',element(x)));
 e.detail.innerHTML='<h2 class="sp-detail-title">'+esc(p.name||p.id)+'</h2><p>'+esc(p.type)+' · '+esc(p.stored)+' · '+esc(stateLabel(p))+'</p><a class="sp-open" href="'+esc(packLink(p))+'">Open this package in PACK ↗</a><div class="sp-metrics"><div><strong>'+covered+'</strong>Mapped activities</div><div class="attention"><strong>'+lens.overlaps.length+'</strong>Potential 3D pairs</div><div class="attention"><strong>'+lens.laydown.length+'</strong>Laydown pairs</div></div><p class="sp-alert">'+(lens.focus.length?'No detected pair means only that the available bounds and dates did not intersect.':'No selected activity has model bounds and dates within this window. No clash conclusion is possible.')+'</p><h3>Potential space-time overlaps</h3>'+(overlapItems.length?'<ul>'+overlapItems.join('')+'</ul>':'<p>No other mapped package bounds intersect in this window.</p>')+'<h3>Laydown footprint observations</h3>'+(lens.padsUnavailable?'<p>Layer cannot be assigned to a unique model anchor.</p>':pads.length?'<ul>'+pads.join('')+'</ul>':'<p>No overlapping recorded laydown footprint in this window.</p>')+'<h3>Known package holds · '+p.holds.length+'</h3>'+(p.holds.length?'<ul>'+p.holds.map(h=>row('<a href="'+esc(h.href)+'">'+esc(h.title)+'</a>',esc(h.status)+' · '+esc(h.date||'No clearance date'))).join('')+'</ul>':'<p>No mapped open hold. Not clearance.</p>')+'<details><summary>Mapped package geometry · '+lens.focus.length+'</summary><ul>'+focus.join('')+'</ul></details><details '+(lens.missing.length?'open':'')+'><summary>Missing / incomplete selected activity mapping · '+lens.missing.length+'</summary><ul>'+missing(lens.missing).join('')+'</ul></details><details><summary>Other package activity mapping gaps · '+lens.otherMissing.length+'</summary><ul>'+missing(lens.otherMissing).join('')+'</ul></details><p class="sp-note">'+lens.unpackaged.length+' mapped activity/component links outside AWP packages excluded from comparisons.</p>';
 draw();
}
function draw(){
 const can=e.map,rect=can.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);can.width=Math.max(1,Math.round(rect.width*d));can.height=Math.max(1,Math.round(rect.height*d));const g=can.getContext('2d');g.scale(d,d);const w=rect.width,h=rect.height;g.fillStyle='#10232c';g.fillRect(0,0,w,h);
 if(!lens){g.fillStyle='#a7bcc7';g.font='14px system-ui';g.fillText('Select a project and work package',14,24);return}
 const surrounding=(data['model-elements']||[]).filter(a=>a.project===project&&a.model===model&&!a.detailOf&&bounds(a.box));
 const selectedBoxes=[...lens.focus.map(r=>r.e.box),...lens.overlaps.map(r=>r.b.e.box),...lens.laydown.map(r=>r.p.box)];
 const box=overview||!selectedBoxes.length?surrounding.map(r=>r.box):selectedBoxes;
 if(!box.length){g.fillStyle='#a7bcc7';g.font='14px system-ui';g.fillText('No valid model bounds',14,24);return}
 let x0=Math.min(...box.map(b=>b[0])),x1=Math.max(...box.map(b=>b[1])),y0=Math.min(...box.map(b=>b[2])),y1=Math.max(...box.map(b=>b[3]));if(!overview&&selectedBoxes.length){const m=Math.max(25,(x1-x0)*.45,(y1-y0)*.45);x0-=m;x1+=m;y0-=m;y1+=m}const pad=20,s=Math.min((w-2*pad)/Math.max(1,x1-x0),(h-2*pad)/Math.max(1,y1-y0));
 if(!(s>0))return;
 const P=(x,y)=>[w/2+(x-(x0+x1)/2)*s,h/2-(y-(y0+y1)/2)*s],rbox=(b,fill,line,dash=[])=>{const [x,y]=P(b[0],b[3]),ww=(b[1]-b[0])*s,hh=(b[3]-b[2])*s;g.fillStyle=fill;g.strokeStyle=line;g.setLineDash(dash);g.fillRect(x,y,ww,hh);g.strokeRect(x,y,ww,hh);g.setLineDash([])};
 g.save();g.beginPath();g.rect(0,0,w,h);g.clip();g.lineWidth=1;
 const step=10**Math.floor(Math.log10(Math.max(1,65/s)));g.strokeStyle='#253d47';g.beginPath();for(let x=Math.floor(x0/step)*step;x<=x1;x+=step){const [px]=P(x,0);g.moveTo(px,0);g.lineTo(px,h)}for(let y=Math.floor(y0/step)*step;y<=y1;y+=step){const [,py]=P(0,y);g.moveTo(0,py);g.lineTo(w,py)}g.stroke();
 for(const r of surrounding){const shapes=(r.shapes||[]).filter(s=>bounds(s));for(const shape of shapes.length?shapes:[r.box])rbox(shape,'rgba(69,92,107,.11)','#34505e')}
 for(const r of lens.others)rbox(r.e.box,'rgba(110,138,160,.27)','#657e94');
 for(const p of lens.pads)rbox(p.box,'rgba(169,130,222,.23)','#bb9ae8',[4,3]);
 for(const r of lens.focus){rbox(r.e.box,'rgba(61,189,175,.15)','#75e4d6',[5,3]);for(const shape of (r.e.shapes||[]).filter(s=>bounds(s)))rbox(shape,'rgba(61,189,175,.14)','#68b7ae')}
 for(const r of [...lens.overlaps,...lens.laydown])rbox(r.box,'rgba(247,160,79,.65)','#ffbd72');
 g.font='600 11px system-ui';g.textAlign='center';for(const r of lens.focus){const [x,y]=P((r.e.box[0]+r.e.box[1])/2,(r.e.box[2]+r.e.box[3])/2);g.fillStyle='#eafffc';g.fillText(r.c.part||r.e.element,x,y)}
 g.restore();g.fillStyle='#b8d0d9';g.font='11px system-ui';g.textAlign='left';g.fillText('↑ Site Y',9,16);const unit=10**Math.floor(Math.log10(Math.max(1,55/s)));g.fillRect(12,h-14,unit*s,2);g.fillText(unit+' m',12,h-20);
}
async function read(initial=false){if(busy){again=true;return}busy=true;e.refresh.disabled=true;e.status.textContent='Reading shared model and constraints…';try{
 await St.idle();const empty=await St.query('select count(*) as n from records');if(!Number(empty[0]?.n)){const seed=seedRows({});await St.seed(seed,past(seed));await St.idle()}
 const rs=await St.query('select kind,data from records where kind in ('+K.map(()=>'?').join(',')+') order by kind,pos',K);data={};for(const r of rs)(data[r.kind]||=[]).push(JSON.parse(r.data));
 project=fill(e.project,data.projects||[],r=>r.id,r=>r.name||r.title||r.id,project);
 model=fill(e.model,(data['model-sites']||[]).filter(s=>s.project===project),r=>r.model,r=>r.title||r.model,model);
 packages=project?await analyse(data,project):[];
 if(!pick&&model){const names=new Set((data['model-elements']||[]).filter(r=>r.model===model&&r.project===project&&bounds(r.box)).map(r=>r.element));const mapped=new Set((data.components||[]).filter(r=>r.project===project&&names.has(r.name)).map(r=>r.activity));pick=packages.find(p=>p.type==='IWP'&&p.packageActs.some(a=>mapped.has(a.id)))?.id||''}
 pick=fill(e.package,packages,r=>r.id,r=>r.type+' · '+(r.name||r.id),pick);
 if(initial&&interval(url.searchParams.get('from'),url.searchParams.get('to'))){e.from.value=url.searchParams.get('from');e.to.value=url.searchParams.get('to')}else if(!interval(e.from.value,e.to.value))packageDates();
 render();
 }catch(err){lens=null;draw();e.status.textContent='Could not load project data';e.detail.textContent=err.message||'Refresh and try again.'}finally{busy=false;e.refresh.disabled=false;if(again){again=false;read()}}}
e.project.addEventListener('change',()=>{project=e.project.value;model=pick='';e.from.value=e.to.value='';read()});e.model.addEventListener('change',()=>{model=e.model.value;render()});e.package.addEventListener('change',()=>{pick=e.package.value;packageDates();render()});
for(const x of [e.from,e.to])x.addEventListener('change',render);
e.fit.addEventListener('click',()=>{packageDates();render()});e.refresh.addEventListener('click',()=>read());e.zoom.addEventListener('click',()=>{overview=!overview;e.zoom.textContent=overview?'Focus package':'Site overview';e.zoom.setAttribute('aria-pressed',overview);draw()});new ResizeObserver(draw).observe(e.map);let debounce;St.heard(kinds=>{if(!kinds.length||kinds.some(k=>K.includes(k))){clearTimeout(debounce);debounce=setTimeout(read,180)}});const compact=matchMedia('(max-width:730px), (max-height:500px) and (orientation:landscape)'), immersive=matchMedia('(max-height:500px) and (orientation:landscape)');
function filterView(shown){e.controls.hidden=!shown;e.filtersToggle.setAttribute('aria-expanded',String(shown));e.filtersToggle.textContent=shown?'Hide filters':'Filters'}
function alignMode(){filterView(!compact.matches);document.body.classList.toggle('sp-immersive',immersive.matches);e.showHal.setAttribute('aria-pressed','false');e.showHal.textContent='Exit focus'}
e.filtersToggle.addEventListener('click',()=>filterView(e.controls.hidden));
e.showHal.addEventListener('click',()=>{const hidden=document.body.classList.toggle('sp-immersive');e.showHal.setAttribute('aria-pressed',String(!hidden));e.showHal.textContent=hidden?'Exit focus':'Focus map'});
compact.addEventListener('change',alignMode);immersive.addEventListener('change',alignMode);alignMode();read(true);
