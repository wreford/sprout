import {activeWorkspace,HARBOUR} from '../host/project-workspace.js';
import {MAP_KINDS,PULSE_KINDS,readPulseKinds,pulseChanges} from './site-pulse-snapshot.js';
import {mapGroups,pageSlice} from '../host/field-viewport.js';
import {fieldMessages,photoReader} from '../host/field-events.js';
import * as S from '../host/store.js';
import {geo,reports,filter,types,day} from './site-pulse-engine.js';
const $=id=>document.getElementById(id), q=new URLSearchParams(location.search), SVG='http://www.w3.org/2000/svg';
const svg=(tag,attrs={},text)=>{const el=document.createElementNS(SVG,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));if(text)el.textContent=text;return el};
const colors={hazard:'#ff9c68',deficiency:'#fa8197','near-miss':'#f8d477',progress:'#76e6ca',delivery:'#78b8ff','message-photo':'#b5a7f7','as-found':'#7ce9d8'};
const typeName=r=>types[r.type]||r.type.replaceAll('-',' ');
const state={project:q.get('project'),date:q.get('date')||'',from:q.get('after')||'',to:q.get('before')||'',type:q.get('type')||'',trade:q.get('trade')||'',location:q.get('location')||'',scope:['located','unlocated'].includes(q.get('scope'))?q.get('scope'):'all',photos:q.get('photos')==='1',selected:q.get('report')||q.get('photo')||''};
let data={},anchor,rows=[],shown=[],view={x:-500,y:-350,w:1000,h:700},natural,selection=0,timer,drag=new Map(),moved=false,fitQueued=false,pinFrame=0,listStart=0,groupKeys=null;
const map=$('map'),workspace=activeWorkspace(),changes=pulseChanges();let initialized=false,sourceLabel='Shared project store';
function url(file,params){const u=new URL(file,location.href);if(state.project)u.searchParams.set('project',state.project);for(const [k,v] of Object.entries(params))if(v)u.searchParams.set(k,v);return u.pathname+u.search}
function remember(){
 const u=new URL(location.href);
 for(const [k,v] of Object.entries({project:state.project,date:state.date,after:state.from,before:state.to,type:state.type,trade:state.trade,location:state.location,scope:state.scope==='all'?'':state.scope,photos:state.photos?'1':'',report:state.selected}))v?u.searchParams.set(k,v):u.searchParams.delete(k);
 history.replaceState(null,'',u);
 $('development').href=url('site-path.html',{project:state.project,date:state.date,from:'site'});$('pulse').href=url('pulse.html',{});
}
function boxPoints(b){return [[b[0],-b[3]],[b[1],-b[3]],[b[1],-b[2]],[b[0],-b[2]]]}
function validBox(b){return Array.isArray(b)&&b.length>=4&&b.slice(0,4).every(Number.isFinite)&&b[0]<=b[1]&&b[2]<=b[3]}
function projectShape(b,cls,fill='#55737a',name=''){
 if(!validBox(b))return null;
 return svg('rect',{x:b[0],y:-b[3],width:Math.max(.3,b[1]-b[0]),height:Math.max(.3,b[3]-b[2]),fill,stroke:'#94b7b7', 'stroke-width':.8,'vector-effect':'non-scaling-stroke',class:cls,'aria-label':name});
}
function geometry(){
 const g=$('geometry');g.replaceChildren();if(!anchor){natural=null;return}
 const lot=(anchor.lot||[]).map(p=>Array.isArray(p)&&geo(anchor,{latitude:p[0],longitude:p[1]})).filter(Boolean).map(p=>[p.x,-p.y]);
 const els=(data['model-elements']||[]).filter(e=>e.model===anchor.model&&!e.detailOf&&validBox(e.box)&&!/Harbour<1>|Shoreline<1>/.test(e.element||''));
 if(lot.length>2)g.append(svg('polygon',{points:lot.map(p=>p.join(',')).join(' '),fill:'#718e7526',stroke:'#91bd9c','stroke-width':1.4,'stroke-dasharray':'6 4','vector-effect':'non-scaling-stroke'}));
 for(const e of els.sort((a,b)=>(b.box[1]-b.box[0])*(b.box[3]-b.box[2])-(a.box[1]-a.box[0])*(a.box[3]-a.box[2]))){
   const name=String(e.element||e.id).replace(/<\d+>/g,'');
   const fill=/Island|Fill/.test(name)?'#273e3c':/Breakwater|Seawall/.test(name)?'#4c6760':/Runway|Ramp|Road/.test(name)?'#54636b':/^Tower/.test(name)?'#557a92':/Solar/.test(name)?'#345d74':/Wastewater|District Energy/.test(name)?'#456660':'#466a74';
   g.append(projectShape(e.box,'element',fill,name));
   if((e.box[1]-e.box[0])>30&&(e.box[3]-e.box[2])>18&&!/Island|Fill/.test(name))g.append(svg('text',{x:(e.box[0]+e.box[1])/2,y:-(e.box[2]+e.box[3])/2,'text-anchor':'middle',class:'map-label'},name));
 }
 const points=lot.length?lot:els.flatMap(e=>boxPoints(e.box));
 natural=points.length?{x:Math.min(...points.map(p=>p[0])),y:Math.min(...points.map(p=>p[1])),w:Math.max(20,Math.max(...points.map(p=>p[0]))-Math.min(...points.map(p=>p[0]))),h:Math.max(20,Math.max(...points.map(p=>p[1]))-Math.min(...points.map(p=>p[1])))}:null;
 $('compass').style.transform='rotate('+(-Number(anchor.turn||0))+'deg)';
}
function applyView(){map.setAttribute('viewBox',[view.x,view.y,view.w,view.h].join(' '));queuePins();const per=view.w/map.clientWidth;$('scale').textContent='Site plan · '+Math.max(1,Math.round(100*per))+' m / 100 px · grouped markers; individual GPS exact'}
function fit(gps=false){
 let b=natural||{x:-450,y:-300,w:900,h:600};
 const points=shown.filter(r=>r.gps).map(r=>r.gps);if(gps&&points.length){let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;for(const p of points){const r=p.accuracy||0;x0=Math.min(x0,p.x-r);x1=Math.max(x1,p.x+r);y0=Math.min(y0,-p.y-r);y1=Math.max(y1,-p.y+r)}const w=Math.max(180,x1-x0+60),h=Math.max(100,y1-y0+60);b={x:(x0+x1-w)/2,y:(y0+y1-h)/2,w,h}}
 const W=map.clientWidth,H=map.clientHeight,top=document.querySelector('.toolbar').getBoundingClientRect().bottom+8,bottom=document.querySelector('.dock').getBoundingClientRect().top-8;
 const free=Math.max(80,bottom-top), m=Math.max(b.w/Math.max(80,W-72),b.h/free)*1.10;
 view={x:b.x+b.w/2-W*m/2,y:b.y+b.h/2-(top+free/2)*m,w:W*m,h:H*m};applyView();
}
function pinColor(r){return colors[r.type]||'#92dce0'}
function choose(r,focus=false){
 if(!r){state.selected='';$('detail').hidden=true;selection++;renderList();queuePins();remember();return}
 state.selected=r.key;if(groupKeys&&!groupKeys.has(r.key))groupKeys=null;const matching=groupKeys?shown.filter(r=>groupKeys.has(r.key)):shown;const i=matching.findIndex(x=>x.key===r.key);if(i>=0)listStart=Math.floor(i/40)*40;renderList();queuePins();remember();detail(r);
 if(focus&&r.gps){const g=r.gps;const size=Math.max(110,(g.accuracy||0)*3), scale=Math.min(view.w/map.clientWidth,size/Math.max(100,Math.min(map.clientWidth,map.clientHeight)*.55));const W=map.clientWidth*scale,H=map.clientHeight*scale;
  view={x:g.x-W*.42,y:-g.y-H*.43,w:W,h:H};applyView()}
}
function queuePins(){if(!pinFrame)pinFrame=requestAnimationFrame(()=>{pinFrame=0;pins()})}
function pins(){
 const g=$('pins');g.replaceChildren();if(!anchor)return;
 const per=view.w/map.clientWidth,radius=8*per;
 // Draw circles at their unmodified recorded coordinates. Coincident reports stay coincident;
 // all remain individually accessible through the report list, never nudged into fake locations.
 for(const group of mapGroups(shown,view,map.clientWidth,map.clientHeight,state.selected)){
  if(group.rows.length>1){
   const count=group.rows.length,el=svg('g',{class:'pin cluster',tabindex:'0',role:'button','aria-label':count+' observations in this area; browse group'});
   el.append(svg('circle',{cx:group.x,cy:group.y,r:radius*1.75,fill:'#1d515c',stroke:'#85e8d9',class:'marker'}),svg('text',{x:group.x,y:group.y,'text-anchor':'middle','dominant-baseline':'central','font-size':radius*1.25,fill:'#fff','pointer-events':'none'},String(count)));
   const open=()=>{groupKeys=new Set(group.rows.map(r=>r.key));listStart=0;renderList();const pts=group.rows.map(r=>r.gps);let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;for(const p of pts){minX=Math.min(minX,p.x);maxX=Math.max(maxX,p.x);minY=Math.min(minY,-p.y);maxY=Math.max(maxY,-p.y)}const scale=Math.max(0.3,(maxX-minX+80)/Math.max(100,map.clientWidth*.7),(maxY-minY+80)/Math.max(80,map.clientHeight*.5));const w=map.clientWidth*scale,h=map.clientHeight*scale;if(w<view.w){view={x:(minX+maxX-w)/2,y:(minY+maxY-h)/2,w,h};applyView()}};
   el.addEventListener('click',e=>{e.stopPropagation();if(!moved)open()});el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}});g.append(el);continue
  }
  const r=group.rows[0];
  const p=r.gps,c=pinColor(r),sel=r.key===state.selected,el=svg('g',{class:'pin'+(sel?' selected':''),tabindex:'0',role:'button','aria-label':r.title+' · '+(p.accuracy==null?'accuracy not supplied':'±'+p.accuracy+' m')});
  if(p.accuracy!==null)el.append(svg('circle',{cx:p.x,cy:-p.y,r:p.accuracy,fill:c+'16',stroke:c,class:'uncertainty'}));
  el.append(svg('circle',{cx:p.x,cy:-p.y,r:radius*1.7,fill:'transparent'}),svg('circle',{cx:p.x,cy:-p.y,r:radius,fill:c,class:'marker'}));
  if(r.hasPhoto||r.photoName)el.append(svg('rect',{x:p.x-radius*.44,y:-p.y-radius*.33,width:radius*.88,height:radius*.66,rx:radius*.15,fill:'#102b35','pointer-events':'none'}));
  el.addEventListener('click',e=>{e.stopPropagation();if(!moved)choose(r)});el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(r)}});g.append(el);
 }
}
function node(tag,text,cls=''){const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e}

const imageReader=photoReader(S),localImage=imageReader.read;

const thumbs=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){const b=e.target;thumbs.unobserve(b);localImage(b.dataset.message,b.dataset.project).then(src=>{if(src&&b.isConnected){const img=document.createElement('img');img.alt='';img.src=src;img.className='thumbnail';b.classList.add('with-photo');b.prepend(img)}}).catch(()=>{})}},{root:$('list')});
async function detail(r){
 const n=++selection,p=$('detail');p.replaceChildren();p.hidden=false;
 const close=node('button','Close','close');close.onclick=()=>choose(null);p.append(close,node('h2',r.title),node('p',typeName(r)+' · '+(r.at||'Date not recorded')));
 if(r.hasPhoto){
  const img=node('p','Loading local image…');p.append(img);
  try{const src=await localImage(r.messageId,r.project);
   if(n!==selection)return;if(src){const pic=document.createElement('img');pic.alt=r.title;pic.src=src;img.replaceWith(pic)}else img.textContent='Image is not available locally (external images are never requested).'
  }catch(e){if(n===selection)img.textContent='Could not read local image'}
 }else if(r.photoName)p.append(node('p','Photo listed: '+r.photoName+' · image bytes not stored here.'));
 if(n!==selection)return;
 p.append(node('p',[r.location,r.level,r.trade,r.by].filter(Boolean).join(' · ')||'No descriptive location or trade recorded'));
 const gps=r.gps;
 p.append(node('p',gps?gps.latitude.toFixed(6)+', '+gps.longitude.toFixed(6)+(gps.accuracy===null?' · accuracy not recorded':' · ±'+gps.accuracy+' m'):r.rawFix?'GPS recorded, but no published site anchor':'No recorded GPS · not plotted'));
 if(r.notes)p.append(node('p',r.notes));
 if(gps){const b=node('button','Centre recorded position');b.onclick=()=>choose(r,true);p.append(b)}
 const a=node('a',r.type==='message-photo'?'Open PULSE conversation ↗':'Open in PULSE ↗');a.href=url('pulse.html',{show:r.type==='message-photo'?'pulse-threads':r.id});p.append(a);
}
function refresh(preserve=false){
 shown=filter(rows,state);
 if(state.selected&&!shown.some(r=>r.key===state.selected)){state.selected='';$('detail').hidden=true;selection++}
 const located=shown.filter(r=>r.gps).length;
 $('counts').textContent=shown.length+' observations · '+located+' on map · '+(shown.length-located)+' unlocated'+(shown.some(r=>r.hasPhoto)?' · '+shown.filter(r=>r.hasPhoto).length+' image'+(shown.filter(r=>r.hasPhoto).length===1?'':'s'):'');
 $('filter-count').textContent=[state.from,state.to,state.type,state.trade,state.location].filter(Boolean).length||'';
 $('photos').setAttribute('aria-pressed',String(state.photos));
 for(const b of document.querySelectorAll('[data-scope]'))b.setAttribute('aria-pressed',String(b.dataset.scope===state.scope));
 if(preserve!==true){groupKeys=null;listStart=0}else if(groupKeys&&!shown.some(r=>groupKeys.has(r.key)))groupKeys=null;renderList();
 $('status').textContent=!anchor?'No published site anchor for this project. Observations are listed without pins.':!shown.length?'No matching observations.':!located?'Nothing is plotted: no GPS in these results.':'';
 queuePins();remember();
}
function renderList(){
 const list=$('list'),matching=groupKeys?shown.filter(r=>groupKeys.has(r.key)):shown,page=pageSlice(matching,listStart,40);listStart=page.offset;
 const old=list.scrollLeft;thumbs.disconnect();list.replaceChildren();
 if(page.prev){const b=node('button','‹ Newer','page-turn');b.onclick=()=>{listStart-=40;renderList();list.scrollLeft=0};list.append(b)}
 for(const r of page.rows){const b=node('button','','record'+(state.selected===r.key?' selected':''));b.title=r.title;b.append(node('strong',r.title),node('span',(r.gps?'● GPS':'○ No GPS')+' · '+typeName(r)+' · '+(day(r.at)||'Date unknown')+(r.hasPhoto?' · image':r.photoName?' · photo listed':'')));b.onclick=()=>choose(r,!!r.gps);list.append(b);if(r.hasPhoto){b.dataset.message=r.messageId;b.dataset.project=r.project;thumbs.observe(b)}}
 if(page.next){const b=node('button','Older ›','page-turn');b.onclick=()=>{listStart+=40;renderList();list.scrollLeft=0};list.append(b)}
 if(!matching.length)list.append(node('p','No observations match these filters.','empty'));list.scrollLeft=old;
 $('group-reset').hidden=!groupKeys;$('group-reset').textContent=groupKeys?'All '+shown.length:'All results';
 $('list-window').textContent=page.total>40?(page.offset+1)+'–'+(page.offset+page.rows.length)+' / '+page.total:groupKeys?matching.length+' in area':'';
}
$('group-reset').onclick=()=>{groupKeys=null;listStart=0;renderList()};
function options(id,values,label,value){const el=$(id);el.replaceChildren(new Option(label,''),...values.map(([k,t])=>new Option(t,k)));if(!values.some(([k])=>k===value))state[id]='';el.value=state[id]||''}
async function read(){
 const run=changes.start(),{kinds}=run;if(!kinds.length)return;
 try{
 const next=await readPulseKinds(S,kinds);if(!changes.current(run))return;
 const db={...data,...next};let source=sourceLabel;
 // No Harbour data is substituted for another isolated project. A genuine
 // empty Harbour browser may still inspect the explicitly labelled example.
 if(!initialized&&!Object.values(next).some(r=>r.length)&&workspace===HARBOUR){const {fresh}=await import('../demo/demo.js');Object.assign(db,fresh());source='Demonstration · no local project records'}
 const project=state.project&&state.project!=='ALL'?state.project:workspace;
 if(kinds.includes('messages'))db.messages=await fieldMessages(S,project);
 if(!changes.commit(run))return;
 const previousAnchor=anchor,first=!initialized,mapChanged=first||kinds.some(k=>MAP_KINDS.includes(k));
 data=db;state.project=project;initialized=true;sourceLabel=source;
 const portfolio=(db.projects||[]).find(p=>p.id===project)?.portfolio;
 anchor=(db['model-sites']||[]).find(s=>s.project===project)||(db['model-sites']||[]).find(s=>portfolio&&s.project===portfolio);
 const title=(db.projects||[]).find(p=>p.id===project);$('project').textContent=title?.title||title?.name||anchor?.title||project||'Field images';
 if(kinds.includes('messages'))imageReader.clear();rows=reports(db,project,anchor);
 const exact=rows.find(r=>r.key===state.selected)||rows.find(r=>r.id===state.selected&&r.key.startsWith('report:'))||rows.find(r=>r.id===state.selected);if(exact)state.selected=exact.key;
 if(mapChanged)geometry();
 if(first&&exact)listStart=Math.max(0,Math.floor(filter(rows,state).findIndex(r=>r.key===exact.key)/40)*40);
 options('type',[...new Set(rows.map(r=>r.type))].map(t=>[t,types[t]||t]),'All types',state.type);
 const trades=[...new Set(rows.map(r=>r.trade).filter(Boolean))].sort().map(x=>[x,x]);if(rows.some(r=>!r.trade))trades.push(['unknown','Not recorded']);options('trade',trades,'All trades',state.trade);
 $('source').textContent=source+' · Published plan (not as-built) · Coordinates as recorded; no guessed positions or remote images.';
 refresh(true);if(first||JSON.stringify([previousAnchor?.model,previousAnchor?.latitude,previousAnchor?.longitude,previousAnchor?.turn])!==JSON.stringify([anchor?.model,anchor?.latitude,anchor?.longitude,anchor?.turn]))fit(innerHeight<500&&innerWidth>innerHeight);
 const chosen=shown.find(r=>r.key===state.selected||r.id===state.selected);if(chosen)detail(chosen);
 document.body.dataset.ready='1';
 }catch(e){if(changes.current(run))$('status').textContent='Could not read project: '+e.message}
}
let filterFrame=0;for(const id of ['from','to','type','trade','location']){$(id).value=state[id];$(id).addEventListener(id==='location'?'input':'change',()=>{state[id]=$(id).value;if(id==='location'){cancelAnimationFrame(filterFrame);filterFrame=requestAnimationFrame(refresh)}else refresh()})}
$('filters').onclick=()=>{const on=$('filter-panel').hidden;$('filter-panel').hidden=!on;$('filters').setAttribute('aria-expanded',String(on))};
$('clear').onclick=()=>{for(const id of ['from','to','type','trade','location']){$(id).value='';state[id]=''}state.scope='all';state.photos=false;refresh()};
for(const b of document.querySelectorAll('[data-scope]'))b.onclick=()=>{state.scope=b.dataset.scope;refresh()};$('photos').onclick=()=>{state.photos=!state.photos;refresh()};
$('expand').onclick=()=>{const b=$('list').classList.toggle('expanded');$('expand').setAttribute('aria-expanded',String(b));$('expand').textContent=b?'Collapse ▾':'Browse ▴'};
function zoom(f,cx=map.clientWidth/2,cy=map.clientHeight/2){if(view.w*f<20||view.w*f>200000)return;const a=cx/map.clientWidth,b=cy/map.clientHeight;view={x:view.x+view.w*a*(1-f),y:view.y+view.h*b*(1-f),w:view.w*f,h:view.h*f};applyView()}
$('plus').onclick=()=>zoom(.7);$('minus').onclick=()=>zoom(1/.7);$('fit').onclick=()=>fit(false);$('fit-gps').onclick=()=>fit(true);
map.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY>0?1.18:.85,e.clientX,e.clientY)},{passive:false});
map.addEventListener('pointerdown',e=>{if(!drag.size)moved=false;drag.set(e.pointerId,[e.clientX,e.clientY]);if(drag.size>1){moved=true;map.setPointerCapture(e.pointerId)}});
map.addEventListener('pointermove',e=>{if(!drag.has(e.pointerId))return;const old=drag.get(e.pointerId),next=[e.clientX,e.clientY],dx=next[0]-old[0],dy=next[1]-old[1];if(Math.hypot(dx,dy)>2){moved=true;map.setPointerCapture(e.pointerId);map.classList.add('dragging')}
 if(moved){if(drag.size===2){const other=[...drag.entries()].find(([id])=>id!==e.pointerId)[1],a=Math.hypot(old[0]-other[0],old[1]-other[1]),b=Math.hypot(next[0]-other[0],next[1]-other[1]);if(b>2&&a>2)zoom(a/b,(next[0]+other[0])/2,(next[1]+other[1])/2)}else{view.x-=dx*view.w/map.clientWidth;view.y-=dy*view.h/map.clientHeight;applyView()}}
 drag.set(e.pointerId,next)});
for(const name of ['pointerup','pointercancel','lostpointercapture'])map.addEventListener(name,e=>{drag.delete(e.pointerId);if(!drag.size)map.classList.remove('dragging')});
map.addEventListener('keydown',e=>{if(e.target!==map)return;if(e.key==='+'||e.key==='=')zoom(.8);else if(e.key==='-')zoom(1.25);else if(e.key==='Home')fit();else return;e.preventDefault()});
new ResizeObserver(()=>{document.documentElement.style.setProperty('--dock',document.querySelector('.dock').offsetHeight+'px');if(!fitQueued){fitQueued=true;requestAnimationFrame(()=>{fitQueued=false;if(!document.body.dataset.ready)return;applyView()})}}).observe(document.querySelector('.dock'));
addEventListener('resize',()=>fit(innerHeight<500&&innerWidth>innerHeight));
S.heard(k=>{if(changes.invalidate(k)){clearTimeout(timer);timer=setTimeout(read,200)}});
read();
