import {neutralHex} from '../host/model-palette.js';
import {campScene,areaFor,CAMP_MODEL} from './camp-scene-model.js';
import {activeWorkspace,MINING} from '../host/project-workspace.js';
import {screenVisible} from '../host/workspace-visibility.js';
import {fieldMessages} from '../host/field-events.js';
import {planPolygons,sectionPolygons,polygonBounds} from './site-drawing-model.js';
import * as S from '../host/store.js?boot=2';
import {seedRows,past} from '../demo/demo.js';
import {validAnchor,asGeo,asLocal,dimensions,center,envelope,measure,modelData,overviewRows,detailRows,matches,featureCollection,csv} from './site-inspect-model.js';
const $=id=>document.getElementById(id), q=new URLSearchParams(location.search), SVG='http://www.w3.org/2000/svg', K=['model-sites','model-elements','components','activities','laydown','field-reports',...(activeWorkspace()===MINING?['wbs']:[])];
const map=$('map'),marks=$('marks'),fmt=(n,d=1)=>Number.isFinite(n)?n.toLocaleString('en-CA',{maximumFractionDigits:d,minimumFractionDigits:d}):'—';
let db={},sites=[],site=null,data=null,selected=q.get('object')||'',detail=q.get('detail')||'',mode='plan',isolated=false,view=[-500,-350,1000,700],measurement=null,busy=false,again=false,area='',scene=null,scenePending=null,sceneBuildKey='',sceneData=null,modelVersion=0,sceneReset=true,pickedSource='';
function elem(tag,a={},txt){const n=document.createElementNS(SVG,tag);for(const [k,v] of Object.entries(a))n.setAttribute(k,String(v));if(txt)n.textContent=txt;return n}
const option=(id,title)=>new Option(title,id);
function link(file,params={}){const u=new URL(file,location.href);for(const [k,v] of Object.entries(params))if(v)u.searchParams.set(k,v);return u.pathname+u.search}
function levelRows(){const rows=detailRows(data?.rows||[],detail);if(!area||site?.model!==CAMP_MODEL)return rows;const hier=new Map((db.wbs||[]).map(r=>[r.id,r]));return rows.filter(r=>areaFor(r,hier)===area)}
function visible(){return levelRows().filter(r=>(!isolated||r.id===selected)&&matches(r,$('search').value,$('class').value))}
function rectangle(b,attrs={}){return elem('rect',{x:b[0],y:-b[3],width:Math.max(.001,b[1]-b[0]),height:Math.max(.001,b[3]-b[2]),'vector-effect':'non-scaling-stroke',...attrs})}
function boxAttrs(r){return {fill:r.colour&&/^#[0-9a-f]{6}$/i.test(r.colour)?neutralHex(r.colour):'#92999b','fill-opacity':r.id===selected ? .95 : .52,stroke:r.id===selected?'#ffffff':'#96aeb7','stroke-width':r.id===selected?2.3:.8,class:'element'+(r.id===selected?' selected':''),role:'button',tabindex:0,'aria-label':r.title}}
function shape(r,polygons){const g=elem('g',{...boxAttrs(r)});if(!polygons.length)return g;g.append(elem('title',{},r.title+' · '+r.cls));for(const p of polygons)g.append(elem('polygon',{points:p.map(([x,y])=>x+','+(-y)).join(' '),'vector-effect':'non-scaling-stroke'}));g.addEventListener('click',()=>choose(r.id));g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(r.id)}});return g}
function applyView(){map.setAttribute('viewBox',view.join(' '));$('scale').textContent='View width '+fmt(view[2],0)+' m'}
function fit(focus=false,siteExtent=false){let r=visible();if(focus&&selected){const x=r.find(x=>x.id===selected);if(x)r=[x]}
 if(mode==='3d'){let b=envelope(r);if(scene)scene.fit(b);else sceneReset=true;return}
 let bounds;if(mode==='section'){const cut=Number($('cut').value),axis=$('axis').value;bounds=polygonBounds(r.flatMap(x=>sectionPolygons(x,axis,cut)))}else{const b=envelope(r);if(b)bounds=b.slice(0,4);if(siteExtent&&data?.lot?.length){const x=data.lot.map(p=>p[0]),y=data.lot.map(p=>p[1]);bounds=[Math.min(...x),Math.max(...x),Math.min(...y),Math.max(...y)]}}
 if(bounds){const [x0,x1,y0,y1]=bounds,dx=Math.max(8,x1-x0),dy=Math.max(8,y1-y0);view=[(x0+x1)/2-dx*.6,-(y0+y1)/2-dy*.6,dx*1.2,dy*1.2]}else view=[-100,-100,200,200];applyView()}
function zoom(f){if(mode==='3d'){scene?.zoom(f);return}const [x,y,w,h]=view,ww=Math.min(40000,Math.max(1,w*f)),ff=ww/w,hh=h*ff;view=[x+(w-ww)/2,y+(h-hh)/2,ww,hh];applyView()}
function draw(){marks.replaceChildren();if(!site||!data)return;const rows=visible(),cut=Number($('cut').value),axis=$('axis').value;
 if(mode==='3d'){drawCamp(rows);return}
 if(mode==='plan'){
  if($('lay').checked&&!isolated)for(const l of data.laydown){const r=rectangle(l.box,{fill:'#d3a15335',stroke:'#eec481','stroke-dasharray':'4 3','vector-effect':'non-scaling-stroke'});r.append(elem('title',{},(l.title||l.id)+' · '+(l.from||'No start')+' to '+(l.until||'No finish')));marks.append(r)}
  if($('els').checked)for(const r of [...rows].sort((a,b)=>dimensions(b.box)[0]*dimensions(b.box)[1]-dimensions(a.box)[0]*dimensions(a.box)[1]))marks.append(shape(r,planPolygons(r)));
  if($('lot').checked&&data.lot.length)marks.append(elem('polygon',{points:data.lot.map(([x,y])=>x+','+(-y)).join(' '),fill:'none','pointer-events':'none',stroke:'#9ac49c','stroke-dasharray':'5 4','stroke-width':1.2,'vector-effect':'non-scaling-stroke'}));
  if(screenVisible('pulse')&&$('obs').checked&&!isolated)for(const r of data.reports.filter(r=>r.point)){const [x,y]=r.point;if(r.accuracy!==null)marks.append(elem('circle',{cx:x,cy:-y,r:r.accuracy,fill:'#ff9b7b22',stroke:'#ffab87','stroke-width':.8,'vector-effect':'non-scaling-stroke'}));const dot=elem('circle',{cx:x,cy:-y,r:Math.max(view[2]/140,1),fill:'#ffab87',stroke:'#101a23','vector-effect':'non-scaling-stroke'});dot.append(elem('title',{},(r.title||r.id)+' · '+r.position+(r.accuracy===null?' · accuracy not recorded':' · ±'+fmt(r.accuracy)+' m')));const a=elem('a',{href:link('site-pulse.html',{project:site.project,report:r.id}),'aria-label':(r.title||r.id)+' · Open field report'});a.append(dot);marks.append(a)}
  if(measurement){const a=data.rows.find(r=>r.id===measurement[0]),b=data.rows.find(r=>r.id===measurement[1]);if(a&&b){const p=center(a.box),z=center(b.box);marks.append(elem('line',{x1:p[0],y1:-p[1],x2:z[0],y2:-z[1],stroke:'#ffdf83','stroke-width':2,'vector-effect':'non-scaling-stroke','stroke-dasharray':'4 3'}))}}
  $('maplabel').textContent='Local X east-plan / Y north-plan · m';
 }else{
  if($('els').checked)for(const r of rows){const polygons=sectionPolygons(r,axis,cut);if(polygons.length)marks.append(shape(r,polygons))}
  $('maplabel').textContent='Section '+axis.toUpperCase()+' = '+fmt(cut)+' m · '+(axis==='x'?'Y':'X')+' / Z elevation';
 }
 applyView()
}
function drawCamp(rows){
 const panel=$('camp-3d');if(!scene){
   if(scenePending)return;
   panel.textContent='Loading interactive 3D model…';
   scenePending=import('./camp-scene.js?rev=software3d').then(({createCampScene})=>{scene=createCampScene(panel,(id,source)=>choose(id,source),report=>location.assign(link('app.html',{name:'pulse',project:site.project,show:report})));scenePending=null;if(mode==='3d')draw()}).catch(e=>{scenePending=null;console.warn('Boreal WebGL view unavailable',e);mode='plan';modeUI();fit(false,true);draw();$('status').textContent='3D unavailable on this device · Plan and Section remain available.'});
   return;
 }
 const stage=$('stage').value,date=$('stage-date').value||'2027-04-19',key=JSON.stringify([modelVersion,detail,area,isolated?selected:'',$('search').value,$('class').value,stage,date,$('els').checked,$('obs').checked,$('lay').checked]);
 if(key!==sceneBuildKey){sceneBuildKey=key;sceneData=campScene(data.rows,$('els').checked?rows:[],{stage,date,selected,wbs:db.wbs||[]})}
 const sel=rows.find(r=>r.id===selected)?.box;
 let reportPins=[];if(screenVisible('pulse')&&$('obs').checked){const hier=new Map((db.wbs||[]).map(x=>[x.id,x])),by=new Map(data.rows.map(x=>[x.id,x]));reportPins=data.reports.filter(p=>p.point&&(!area||p.about?.some(a=>{const r=by.get(a.element);return r&&areaFor(r,hier)===area})))}
 scene.set({data:sceneData,selectedBox:sel||null,reportPins,buildKey:key,boundary:envelope(overviewRows(data.rows)),reset:sceneReset,fitBox:envelope(rows)});sceneReset=false;
 $('maplabel').textContent=stage==='reported'?'Reported stage · synthetic':stage==='planned'?'Schedule envelopes · '+date:'Design geometry · select a part';
 $('scale').textContent=sceneData.rects.length.toLocaleString('en-CA')+' solids';
}
function modeUI(){
 const camp=site?.model===CAMP_MODEL,three=camp&&mode==='3d';$('camp-3d').hidden=!three;map.hidden=three;
 document.querySelector('[data-view="3d"]').hidden=!camp;
 for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',String(b.dataset.view===mode));
 $('section-controls').hidden=mode!=='section';$('stage-controls').hidden=!three;$('stage-date-wrap').hidden=$('stage').value!=='planned';
 $('area-wrap').hidden=!camp;for(const k of ['lot','lay'])$(k).closest('label').hidden=three;
 if(camp)$('model-caption').textContent=three?'Drag to orbit · pinch or scroll to zoom · tap to select. '+(screenVisible('pulse')?'Camera badges open field observations. ':'')+'Model geometry and reported-stage examples are illustrative, not surveyed or approved.':'Plan and Section show published illustrative solids. Distance and clearance still use bounding boxes.';
}
function clearMeasurement(){measurement=null;$('measurement').textContent='Select two distinct elements.';}
function choose(id,source=''){selected=id;pickedSource=source&&source!==id?source:'';clearMeasurement();const r=data?.rows.find(x=>x.id===selected);if(r){$('from').value=r.id;if(isolated)fit(true)}renderList();details();draw();remember()}
function remember(){const u=new URL(location.href);for(const [k,v] of Object.entries({model:site?.model,project:site?.project,object:selected,detail}))v?u.searchParams.set(k,v):u.searchParams.delete(k);history.replaceState(null,'',u);$('back').href=link(site?.model==='longlac-camp'?'camp-home.html':'site.html',{project:site?.project,show:selected});$('view3d').href=$('back').href;if(site?.model==='longlac-camp')$('view3d').textContent='Camp home'}
function renderList(){const rows=visible(),box=$('elements');box.replaceChildren();$('count').textContent=rows.length+' / '+levelRows().length;for(const r of rows){const b=document.createElement('button'),sub=document.createElement('small');b.type='button';b.textContent=r.title;b.setAttribute('aria-pressed',String(r.id===selected));sub.textContent=r.cls+' · '+r.id;b.append(sub);b.onclick=()=>choose(r.id);box.append(b)}if(!rows.length){const p=document.createElement('p');p.textContent='No matching model elements.';box.append(p)}$('geo').disabled=!rows.length||!validAnchor(site);$('csv').disabled=!rows.length}
function details(){const r=data?.rows.find(x=>x.id===selected),el=$('detail');el.replaceChildren();$('isolate').disabled=!r;$('isolate').setAttribute('aria-pressed',String(isolated));$('cutSelected').disabled=!r;
 const h=document.createElement('h2');h.textContent=r?.title||'Select an element';el.append(h);if(!r){const p=document.createElement('p');p.textContent='Choose an element to inspect the source bounds and linked records.';el.append(p);return}
 const d=dimensions(r.box),c=center(r.box),g=asGeo(site,c[0],c[1]),p=document.createElement('p');p.textContent=r.id+' · '+r.cls+(r.ambiguous?' · multiple matching CORE components: link withheld':'');el.append(p);
 const facts=document.createElement('div');facts.className='facts';for(const [key,value] of [['Bounding dimensions',d.map(n=>fmt(n)).join(' × ')+' m'],['Box volume (not solid)',fmt(d[0]*d[1]*d[2])+' m³'],['Local box centre',c.map(n=>fmt(n)).join(', ')+' m'],['Lat / lon',g?fmt(g[1],6)+', '+fmt(g[0],6):'No valid anchor'],['Parent geometry',r.detailOf||'Macro element'],['Macro assembly',r.macroOf||r.detailOf||r.id],['Level / zone',[r.level,r.zone].filter(x=>x!==undefined&&x!=='').join(' · ')||'Not assigned'],['CORE component',r.comp?.id||'Not linked'],['Activity',r.activity?.name||'Not linked'],['Work package',r.activity?.wbs||'Not linked'],['Cost field',r.detailOf?'Included in parent; not separately priced':Number.isFinite(r.comp?.cost)?r.comp.cost.toLocaleString('en-CA')+(r.comp.currency?' '+r.comp.currency:' (stored value)'):'Not assigned']]){const b=document.createElement('div'),sm=document.createElement('small'),st=document.createElement('strong');sm.textContent=key;st.textContent=value;b.append(sm,st);facts.append(b)}el.append(facts);
 const links=document.createElement('div');links.className='links';if(site.model==='harbour-island'){const a=document.createElement('a');a.textContent='Design impact';a.href=link('design-impact.html',{project:site.project,model:site.model,object:r.macroOf||r.detailOf||r.id});links.append(a);const t=document.createElement('a');t.textContent='System turnover';t.href=link('turnover-systems.html',{project:site.project,object:r.id});links.append(t);const f=document.createElement('a');f.textContent='Model coordination';f.href=link('model-federation.html',{project:site.project,model:site.model,object:r.id});links.append(f)}if(site.model==='harbour-island'&&/^hi-tower-t[1-5]$/.test(r.macroOf||r.detailOf||r.id)){const a=document.createElement('a');a.textContent='Move tower';a.href=link('site-placement.html',{project:site.project,model:site.model,object:r.id});links.append(a)}for(const [l,f,params] of (site.model==='longlac-camp'?[['Camp site plan','camp-home.html',{project:site.project}],['Field observations','site-pulse.html',{project:site.project}]]:[['3D model','site.html',{show:r.id,project:site.project}],[r.detailOf?'Parent 4D':'4D activity','site-path.html',{object:r.macroOf||r.detailOf||r.id,activity:r.activity?.id,project:site.project}],['Field images on site','site-pulse.html',{project:site.project}],...(r.activity?.wbs?[['Work package','site-pack.html',{show:r.activity.wbs,model:site.model,project:site.project}]]:[])])){const a=document.createElement('a');a.textContent=l+' ↗';a.href=link(f,params);links.append(a)}if(site.model==='harbour-island'&&screenVisible('pulse')){
  const reports=data.reports.filter(p=>p.about?.some(a=>a.element===r.id&&(a.model===site.model))).sort((a,b)=>String(b.at||'').localeCompare(String(a.at||'')));
  if(reports.length){const title=document.createElement('p');title.textContent=reports.length+' linked field observations · latest 3';el.append(title);for(const p of reports.slice(0,3)){const a=document.createElement('a');a.textContent=p.title||p.id;a.href=link('site-pulse.html',{project:site.project,report:p.id});links.append(a)}}
 }if(site.model===CAMP_MODEL){const source=data.rows.find(x=>x.id===pickedSource);
  if(data.rows.some(x=>x.detailOf===r.id)){const b=document.createElement('button');b.type='button';b.textContent='Inspect assembly parts';b.onclick=()=>{detail=r.id;selected='';pickedSource='';sceneReset=true;setModel(false)};links.append(b)}
  if(source?.id!==r.id&&source?.detailOf){const b=document.createElement('button');b.type='button';b.textContent='Open picked part';b.title=source.title;b.onclick=()=>{selected=source.id;detail=source.detailOf;pickedSource='';sceneReset=true;setModel(false)};links.append(b)}
  const ids=new Set([r.id,r.detailOf,r.macroOf,pickedSource].filter(Boolean));for(const p of data.reports.filter(x=>x.demoImage&&x.about?.some(a=>{const e=data.rows.find(y=>y.id===a.element);return ids.has(a.element)||ids.has(e?.macroOf)}))){
   const a=document.createElement('a');a.textContent='PULSE · '+p.title;a.href=link('app.html',{name:'pulse',project:site.project,show:p.id});links.append(a)}
 }const z=document.createElement('button');z.type='button';z.textContent='Zoom to element';z.onclick=()=>{fit(true);draw();(mode==='3d'?$('camp-3d'):map).scrollIntoView({block:'nearest',behavior:'auto'})};links.append(z);el.append(links)
}
function reportStatus(){const n=data.reports.filter(r=>r.point).length;const unknown=data.reports.length-n;$('status').textContent=(isolated?'LOD 3 · Individual · ':detail?(data.rows.find(r=>r.id===detail)?.detailOf?'LOD 2 · Subassembly · ':'LOD 1 · Assembly · '):'LOD 0 · Overview · ')+(isolated?visible().length:levelRows().length)+' shown / '+data.rows.length+' published elements · '+data.invalid+' invalid bounds excluded · '+n+' located reports · '+unknown+' not located · '+(validAnchor(site)?'WGS84 anchor':'No valid coordinate anchor')}
function setModel(preserve=false){const prior=site?.model;site=sites.find(s=>s.model===$('model').value);if(!site){data=null;selected='';marks.replaceChildren();renderList();details();$('status').textContent='No published site model in this project store.';return}
 const old=selected;data=modelData(db,site);modelVersion++;
 const camp=site.model===CAMP_MODEL;document.querySelector('.workspace').toggleAttribute('data-boreal',camp);
 if(prior!==site.model){mode=camp?'3d':'plan';area='';sceneReset=true;}
 if(camp){const areas=(db.wbs||[]).filter(w=>w.project===site.project&&w.type==='CWA');$('area').replaceChildren(option('','All areas'),...areas.map(w=>option(w.id,w.name)));$('area').value=area;modeUI()}else modeUI();selected=data.rows.some(r=>r.id===old)?old:'';
 const groups=new Set(data.rows.filter(r=>r.detailOf).map(r=>r.detailOf));
 detail=data.rows.find(r=>r.id===selected)?.detailOf||detail;
 if(!groups.has(detail))detail='';
 const parent=data.rows.find(r=>r.id===detail),root=parent?.detailOf||detail;
 const top=data.rows.filter(r=>!r.detailOf&&groups.has(r.id)).sort((a,b)=>a.title.localeCompare(b.title));
 $('detail-group').replaceChildren(option('','LOD 0 · Project overview'),...top.map(r=>option(r.id,r.title)));$('detail-group').value=root;
 const sub=root?data.rows.filter(r=>r.detailOf===root&&groups.has(r.id)):[];
 $('detail-subgroup-wrap').hidden=!sub.length;$('detail-subgroup').replaceChildren(option(root,'LOD 1 · Assembly overview'),...sub.map(r=>option(r.id,r.title)));$('detail-subgroup').value=detail;
 if(!levelRows().some(r=>r.id===selected))selected='';
 if(!preserve)isolated=false;clearMeasurement();const cls=$('class').value;$('class').replaceChildren(option('','All classes'),...[...new Set(levelRows().map(r=>r.cls))].sort().map(x=>option(x,x)));$('class').value=[...$('class').options].some(o=>o.value===cls)?cls:'';
 for(const id of ['from','to']){const old=$(id).value;$(id).replaceChildren(option('','Select element'),...levelRows().map(r=>option(r.id,r.title)));if(levelRows().some(r=>r.id===old))$(id).value=old}
 if(selected)$('from').value=selected;$('measurement').textContent='Select two distinct elements.';$('converted').textContent='';$('anchor').textContent=validAnchor(site)?'Origin '+fmt(site.latitude,6)+', '+fmt(site.longitude,6)+' · plan north bearing '+fmt(site.turn||0)+'°':'No valid WGS84 anchor';renderList();details();if(!preserve)fit(Boolean(selected),!selected);draw();remember();reportStatus()}
async function read(){if(busy){again=true;return}busy=true;try{
 await S.idle();const count=await S.query('select count(*) as n from records');if(!Number(count[0]?.n)){const seed=seedRows({});await S.seed(seed,past(seed));await S.idle()}
 const rows=await S.query('select kind,data from records where kind in ('+K.map(()=>'?').join(',')+') order by kind,pos',K);db={};for(const r of rows)(db[r.kind]||=[]).push(JSON.parse(r.data));db.messages=await fieldMessages(S,'ALL');sites=(db['model-sites']||[]).filter(s=>s.model);const model=site?.model||q.get('model')||sites.find(s=>s.project===q.get('project'))?.model||sites[0]?.model;
 $('model').replaceChildren(...sites.map(s=>option(s.model,(s.title||s.model)+' · '+s.project)));if(sites.some(s=>s.model===model))$('model').value=model;$('model').disabled=!sites.length;setModel(site?.model===$('model').value)
 }catch(e){$('status').textContent='Could not read shared project records: '+e.message}finally{busy=false;if(again){again=false;read()}}}
$('model').onchange=()=>{detail='';selected='';setModel(false)};
for(const id of ['detail-group','detail-subgroup'])$(id).onchange=()=>{detail=$(id).value;selected='';$('class').value='';$('search').value='';setModel(false)};for(const id of ['search','class'])$(id).addEventListener(id==='search'?'input':'change',()=>{renderList();draw()});
$('isolate').onclick=()=>{isolated=!isolated;renderList();details();fit(isolated);draw();reportStatus()};
for(const id of ['lot','els','lay','obs'])$(id).onchange=draw;
for(const e of document.querySelectorAll('[data-view]'))e.onclick=()=>{mode=e.dataset.view;modeUI();if(mode==='3d')sceneReset=true;fit();draw()};
$('area').onchange=()=>{area=$('area').value;detail='';selected='';pickedSource='';sceneReset=true;setModel(false)};
$('stage').onchange=()=>{$('stage-date-wrap').hidden=$('stage').value!=='planned';$('stage-caption').textContent=$('stage').value==='reported'?'Recorded example solids · other design envelopes ghosted.':$('stage').value==='planned'?'In-progress packages show schedule envelopes, not measured installation.':'Complete intended design · select to inspect geometry.';draw()};
$('stage-date').onchange=draw;addEventListener('pagehide',()=>scene?.dispose(),{once:true});
for(const id of ['axis','cut'])$(id).onchange=()=>{fit();draw()};
$('cutSelected').onclick=()=>{const r=data.rows.find(r=>r.id===selected);if(r){$('cut').value=center(r.box)[$('axis').value==='x'?0:1];fit();draw()}};
$('fit').onclick=()=>{fit(Boolean(isolated));draw()};$('plus').onclick=()=>{zoom(.75);draw()};$('minus').onclick=()=>{zoom(1/.75);draw()};
map.addEventListener('wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();zoom(e.deltaY>0?1.2:.83);draw()},{passive:false});
const drag=new Map();let moved=false;
map.addEventListener('pointerdown',e=>{if(!drag.size)moved=false;drag.set(e.pointerId,[e.clientX,e.clientY]);if(drag.size>1){moved=true;for(const id of drag.keys())try{map.setPointerCapture(id)}catch{}}});
map.addEventListener('pointermove',e=>{if(!drag.has(e.pointerId))return;const prev=drag.get(e.pointerId),now=[e.clientX,e.clientY],dx=now[0]-prev[0],dy=now[1]-prev[1];if(Math.hypot(dx,dy)>2){moved=true;try{map.setPointerCapture(e.pointerId)}catch{}}
 if(moved){if(drag.size===2){const other=[...drag.entries()].find(([id])=>id!==e.pointerId)[1],old=Math.hypot(prev[0]-other[0],prev[1]-other[1]),next=Math.hypot(now[0]-other[0],now[1]-other[1]);if(old>2&&next>2)zoom(old/next)}else{const scale=Math.max(view[2]/map.clientWidth,view[3]/map.clientHeight);view[0]-=dx*scale;view[1]-=dy*scale;applyView()}}drag.set(e.pointerId,now)});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])map.addEventListener(ev,e=>drag.delete(e.pointerId));
map.addEventListener('click',e=>{if(moved){e.preventDefault();e.stopImmediatePropagation()}},true);
map.addEventListener('keydown',e=>{if(e.target!==map)return;const a={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(a){view[0]+=a[0]*view[2]/8;view[1]+=a[1]*view[3]/8;applyView()}else if(e.key==='+')zoom(.75);else if(e.key==='-')zoom(1/.75);else if(e.key==='Home')fit();else return;e.preventDefault();draw()});
for(const id of ['from','to'])$(id).onchange=()=>{clearMeasurement();draw()};
$('measure').onclick=()=>{const a=data?.rows.find(r=>r.id===$('from').value),b=data?.rows.find(r=>r.id===$('to').value);if(!a||!b||a.id===b.id){clearMeasurement();draw();return}measurement=[a.id,b.id];const m=measure(a.box,b.box);$('measurement').textContent='Plan centre distance: '+fmt(m.plan)+' m\n3D centre distance: '+fmt(m.spatial)+' m\nMinimum plan bounds gap: '+fmt(m.planClearance)+' m\nMinimum 3D bounds gap: '+fmt(m.clearance)+' m\nΔ X/Y/Z: '+m.delta.map(n=>fmt(n)).join(' / ')+' m';draw()};
$('direction').onchange=()=>{const loc=$('direction').value==='local';$('labA').firstChild.textContent=loc?'X (m)':'Latitude (°)';$('labB').firstChild.textContent=loc?'Y (m)':'Longitude (°)';$('converted').textContent=''};
$('convert').onclick=()=>{const a=$('a').valueAsNumber,b=$('b').valueAsNumber,loc=$('direction').value==='local',r=loc?asGeo(site,a,b):asLocal(site,a,b);$('converted').textContent=r?(loc?'Latitude '+fmt(r[1],7)+' · Longitude '+fmt(r[0],7):'X '+fmt(r[0],3)+' m · Y '+fmt(r[1],3)+' m'):'Enter valid coordinates and select a model with a valid WGS84 anchor.'};
function download(content,type,file){const u=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');a.href=u;a.download=file;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),500)}
$('geo').onclick=()=>{try{const {collection,skipped}=featureCollection(site,visible());if(!collection.features.length)throw Error('No valid non-zero footprint in the selected rows.');download(JSON.stringify(collection,null,2),'application/geo+json',site.model+'-bounds.geojson');$('export-status').textContent=collection.features.length+' exported · '+skipped+' invalid or zero-area footprints omitted.'}catch(e){$('export-status').textContent=e.message}};
$('csv').onclick=()=>{const r=visible();if(!r.length)return;download(csv(r),'text/csv;charset=utf-8',site.model+'-bounds.csv');$('export-status').textContent=r.length+' elements exported.'};
let debounce;S.heard(k=>{if(!k.length||k.some(x=>K.includes(x)||x==='messages')){clearTimeout(debounce);debounce=setTimeout(read,200)}});read();
