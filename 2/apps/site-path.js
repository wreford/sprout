import {activeWorkspace,HARBOUR} from '../host/project-workspace.js';
import {scene} from '../host/scene.js';
import * as S from '../host/store.js';
import {TODAY} from '../demo/data.js';
import {day,iso,MS,baseline,forecast,siteData,KINDS,calculate,finishDelta} from './site-path-engine.js';

const $=id=>document.getElementById(id), q=new URLSearchParams(location.search);
const workspace=activeWorkspace(),requested=q.get('project')&&q.get('project')!=='ALL'?q.get('project'):workspace, entry=q.get('from')==='path'?'path':'site';
const format=d=>Number.isFinite(day(d))?new Intl.DateTimeFormat('en-CA',{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(day(d))):'Not captured';
const fmtRange=(a,b)=>a&&b?format(a)+' – '+format(b):'Not captured';
const KIND={'Reclaimed Island<1>':'fill','Airfield Fill<1>':'fill','Seawall<1>':'stone','Breakwater<1>':'stone','Runway<1>':'runway','Helipad<1>':'helipad','Solar Field<1>':'solar','Outfall<1>':'pipe','Gas Main<1>':'pipe','Marine Terminal Building<1>':'building','Air Terminal<1>':'building'};
const AXIS={'Shore Tunnel<1>':'-y','Gas Main<1>':'-y','Outfall<1>':'-x','Runway<1>':'+x','Airfield Fill<1>':'+x','Solar Field<1>':'+y','Ferry Piers<1>':'+x','Breakwater<1>':'+y'};
let db,data,view,plan,byId=new Map(),parts=[],oldSignature='',gen=0,worker,timer,playTimer,playing=false,updateId;
const state={date:Number.isFinite(day(q.get('date')))?q.get('date'):TODAY,mode:['forecast','baseline','compare'].includes(q.get('mode'))?q.get('mode'):'forecast',selected:q.get('activity')||'',object:q.get('object')||'',critical:q.get('critical')==='1',detail:false,first:0,last:1,origin:'',today:TODAY};
function href(file,params={}){const u=new URL(file,location.href);u.searchParams.set('project',data?.project||requested);for(const [k,v] of Object.entries(params))if(v)u.searchParams.set(k,v);return u.pathname+u.search}
function remember(){
  const u=new URL(location.href);
  for(const [k,v] of Object.entries({project:data?.project,date:state.date,activity:state.selected,object:state.object,mode:state.mode,critical:state.critical?'1':''}))v?u.searchParams.set(k,v):u.searchParams.delete(k);
  history.replaceState(null,'',u);
  $('site').href=href('site.html',{show:state.object});
  $('path').href=href('path.html',{show:state.selected});
  $('schedule').href=href('schedule.html',{show:state.selected});
  $('field-images').href=href('site-pulse.html',{project:data?.project,date:state.date,object:state.object,from:'site'});
  $('back').href=entry==='path'?$('path').href:$('site').href;
}
function notice(text,err=false){$('loading').hidden=!text;$('loading').classList.toggle('error',err);$('loading-text').textContent=text}
function inputs(on){for(const id of ['play','prev','next','today','date','scrub','activity','critical'])$(id).disabled=!on;for(const el of document.querySelectorAll('[data-mode]'))el.disabled=!on||((el.dataset.mode!=='forecast')&&!plan?.rows.some(r=>baseline(r,state.date)!==null))}
function fit(full=false){
  if(!view||!parts.length)return;
  const boxes=parts.map(p=>p.box);
  const box=[Math.min(...boxes.map(b=>b[0])),Math.max(...boxes.map(b=>b[1])),Math.min(...boxes.map(b=>b[2])),Math.max(...boxes.map(b=>b[3])),Math.min(0,...boxes.map(b=>b[4])),Math.max(...boxes.map(b=>b[5]))];
  const tall=innerWidth<600,short=innerHeight<500&&innerWidth>innerHeight; const target=full?box:[-720,720,-460,430,0,330]; view.fit(target,{bearing:162,tilt:short?10:15,closer:full?.82:short?.36:tall?.66:.50,lift:short?35:tall?-30:0});
}
function createModel(){
  if(view)view.dispose();view=null;$('canvas').replaceChildren();parts=[];
  if(data.site.model!=='harbour-island'){notice('This 4D canvas currently supports Harbour Island. Open SITE for the selected model.',true);return false}
  view=scene($('canvas'),{sun:[250,20],held:'#fa7772',picked:'#43dbca',onPick:id=>{
    if(!id){choose('','',false);return}
    const p=parts.find(x=>x.id===id);
    if(p)choose(p.comp?.activity||'',p.id,false);
  }});
  if(!view){notice('WebGL 2 is unavailable. Activity timeline remains usable.',true);return false}
  for(const e of data.elements){
    if(/Shoreline/.test(e.element)){view.shore(e.box);continue}
    if(/Harbour<1>/.test(e.element))continue;
    const kind=KIND[e.element]||(/^Tower /.test(e.element)?'glass':'concrete');
    view.add(e.id,e.shapes,{kind,kinds:kind==='glass'?e.shapes.map((_,i)=>i===0?'podium':'glass'):null,colour:e.colour,axis:AXIS[e.element]||'up',frame:kind==='glass'});
    parts.push(e);
  }
  for(const s of data.surfaces)if(s.kind==='existing')view.lakebed(s);
  fit();return parts.length>0;
}
function mark(el,t){el.style.left=t+'%'}
function bands(a){
  const pc=d=>Math.max(0,Math.min(100,(day(d)-state.first)/(state.last-state.first)*100));
  function band(id,s,f){const el=$(id),on=Number.isFinite(day(s)+day(f));el.style.display=on?'':'none';if(on){el.style.left=pc(s)+'%';el.style.width=Math.max(.4,pc(f)-pc(s))+'%'}}
  band('baseline-band',a?.bstart,a?.bfinish);band('forecast-band',a?.start,a?.finish);mark($('now-marker'),pc(state.today));
}
function legend(){
  const items=state.mode==='compare'?[['#f3b96a','Behind baseline'],['#43dbca','Ahead of baseline'],['#dcebf2','Aligned'],['#7c8791','No baseline']]:
    [['#dcebf2','Scheduled extent'],['#7990a166','Remaining'],['#7c8791','Unlinked']];
  if(state.critical)items.push(['#fa7772','Critical only']);
  $('legend').replaceChildren(...items.map(([c,t])=>{const s=document.createElement('span'),i=document.createElement('i');i.className='swatch';i.style.background=c;s.append(i,document.createTextNode(t));return s}));
}
function details(){
  const row=byId.get(state.selected),p=parts.find(x=>x.id===state.object);
  $('detail-toggle').disabled=!row&&!p;$('focus').disabled=!parts.some(e=>e.comp?.activity===state.selected)&&!p;
  const panel=$('detail');panel.hidden=!state.detail||(!row&&!p);$('detail-toggle').setAttribute('aria-expanded',String(!panel.hidden));
  if(panel.hidden)return;
  panel.replaceChildren();
  const cell=(title,content,cls='')=>{const el=document.createElement('div');el.className=cls;const h=document.createElement('span');h.textContent=title;const b=document.createElement('strong');b.textContent=content;el.append(h,b);panel.append(el);return el};
  if(!row){cell(p?.comp?.part||p?.element||'Component',p?.ambiguous?'Ambiguous model link · not scheduled':'No linked scheduled activity','title');return}
  const title=cell(row.id,row.name,'title');const a=document.createElement('a');a.textContent='Open Schedule activity';a.href=href('schedule.html',{show:row.id});title.append(a);
  cell('Baseline',fmtRange(row.bstart,row.bfinish));
  cell('Forecast',fmtRange(row.start,row.finish));
  const f=forecast(row,state.date,state.today),b=baseline(row,state.date),variance=finishDelta(row.finish,row.bfinish);
  cell('At selected date',(f==null?'–':Math.round(f*100)+'% forecast')+(b==null?'':' · '+Math.round(b*100)+'% baseline')+(variance==null?'':'; '+(variance>0?'+':'')+variance+' calendar days finish variance'));
}
function render(){
  updateId=null;if(!data)return;
  const date=state.date;
  $('date-title').textContent=format(date);
  $('date-context').textContent=state.mode==='compare'?'Compare: larger scheduled extent':date===state.today?'Project data date':date<state.today?'Past schedule reconstruction':'Future schedule projection';
  $('scrub').value=String(Math.round((day(date)-state.first)/MS));
  $('scrub').setAttribute('aria-valuetext',format(date));$('date').value=date;
  let mapped=0,shown=0;
  for(const p of parts){
    const row=byId.get(p.comp?.activity),f=forecast(row,date,state.today),b=baseline(row,date);
    if(row)mapped++;
    const picked=state.object===p.id||Boolean(state.selected&&row?.id===state.selected);
    const hidden=state.critical&&(!row?.critical||Number(row.pct)>=100);
    const v=state.mode==='baseline'?b:state.mode==='compare'&&b!==null&&f!==null?Math.max(f,b):f;
    let paint=null;
    if(state.mode==='compare')paint=b===null||f===null?'#7c8791':f<b-.015?'#f3b96a':f>b+.015?'#43dbca':null;
    if(v===null)paint='#7c8791';
    if(!hidden)shown++;
    const show=hidden?'hidden':v===null?'ghost':v===0?'ghost':v>=1?'built':'rising';
    view?.set(p.id,{show,fraction:v??0,paint,picked,held:0,crane:false,skin:null});
  }
  bands(byId.get(state.selected));
  $('summary').textContent=plan?shown+' model pieces · '+mapped+' linked'+(state.critical?' · critical filter':''):'';
  details();remember();
}
function queue(){if(!updateId)updateId=requestAnimationFrame(render)}
function setDate(d){const n=day(d);if(Number.isFinite(n)){state.date=iso(Math.max(state.first,Math.min(state.last,n)));queue()}}
function choose(id,obj='',focus=true){
  state.selected=byId.has(id)?id:'';state.object=obj;$('activity').value=state.selected;state.detail=Boolean(state.selected||obj);
  if(focus&&state.selected){const ids=parts.filter(p=>p.comp?.activity===state.selected).map(p=>p.id);if(ids.length)view?.focus(ids)}
  queue();
}
function togglePlay(on){
 playing=on&&!!plan;clearInterval(playTimer);$('play').textContent=playing?'Ⅱ':'▷';$('play').setAttribute('aria-label',playing?'Pause construction sequence':'Play construction sequence');
 if(playing){if(day(state.date)>=state.last)setDate(iso(state.first));playTimer=setInterval(()=>{const n=day(state.date)+7*MS;if(n>state.last){setDate(iso(state.last));togglePlay(false)}else setDate(iso(n))},155)}
}
function setPlan(p){
  plan=p;byId=new Map(p.rows.map(r=>[r.id,r]));
  const stamps=p.rows.flatMap(r=>[r.start,r.finish,r.bstart,r.bfinish]).map(day).filter(Number.isFinite);
  state.first=Math.min(day(state.today),...stamps);state.last=Math.max(state.first+MS,day(state.today),...stamps);
  $('scrub').max=String(Math.round((state.last-state.first)/MS));$('first').textContent=format(iso(state.first));$('last').textContent=format(iso(state.last));$('date').min=iso(state.first);$('date').max=iso(state.last);
  const sel=$('activity');sel.replaceChildren(new Option('All activities',''));
  for(const r of p.rows){const linked=parts.some(e=>e.comp?.activity===r.id);sel.add(new Option((r.critical?'● ':'')+r.name+(linked?'':' · no geometry'),r.id))}
  if(state.object&&!parts.some(e=>e.id===state.object))state.object='';
  if(state.object&&!state.selected)state.selected=parts.find(e=>e.id===state.object)?.comp?.activity||'';
  if(!byId.has(state.selected))state.selected='';
  sel.value=state.selected;state.detail=!!(state.selected||state.object);
  if(!p.rows.some(r=>baseline(r,state.date)!==null))state.mode='forecast';
  for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===state.mode));
  $('critical').setAttribute('aria-pressed',String(state.critical));legend();inputs(p.rows.length>0);setDate(state.date);notice(view?'':'WebGL 2 unavailable · timeline only',!view);
  document.body.dataset.ready='1';
}
async function read(){
  const n=++gen;try{const records=await S.query('select kind,data from records where kind in (select value from json_each(?)) order by pos',[JSON.stringify(KINDS)]);
  let source=records.length?'Shared project store':workspace===HARBOUR?'Demonstration · no local project records':'No saved records in this project';
  const next={};for(const row of records)(next[row.kind]||=[]).push(JSON.parse(row.data));
  if(!records.length&&workspace===HARBOUR){const {fresh}=await import('../demo/demo.js');Object.assign(next,fresh())}
  if(n!==gen)return;
  db=next;data=siteData(db,requested);state.origin=source;
  $('source').textContent=source+' · CPM forecast; geometry is interpolated, not observed.';
  if(!data.site){view?.dispose();view=null;parts=[];oldSignature='';$('canvas').replaceChildren();notice('No published model for this project. Open SITE to switch projects.',true);inputs(false);return}
  $('project-label').textContent=data.projectTitle;
  const signature=JSON.stringify(data.elements.map(e=>[e.id,e.shapes,e.comp?.activity,e.colour]));
  if(signature!==oldSignature){oldSignature=signature;createModel()}
  if(!data.activities.length){notice('No activities are linked to this project yet.',true);inputs(false);return}
  notice('Calculating current schedule');inputs(false);
  worker?.terminate();worker=null;
  try {worker=new Worker(new URL('./site-path-engine.js',import.meta.url),{type:'module'});
    worker.onmessage=({data:m})=>{if(n!==gen)return;worker?.terminate();worker=null;if(m.error){notice('Schedule unavailable: '+m.error,true);return}setPlan(m.plan)};
    worker.onerror=()=>{if(n!==gen)return;worker?.terminate();worker=null;calculate(db,data.project,state.today).then(p=>n===gen&&setPlan(p)).catch(e=>{if(n===gen)notice('Schedule unavailable: '+e.message,true)})};
    worker.postMessage({db,project:data.project,today:state.today});
  }catch(e){const p=await calculate(db,data.project,state.today);if(n===gen)setPlan(p)}
 }catch(e){if(n===gen){notice('Could not read project: '+e.message,true);inputs(false)}}
}
for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>{state.mode=b.dataset.mode;for(const x of document.querySelectorAll('[data-mode]'))x.setAttribute('aria-pressed',String(x===b));legend();queue()};
$('critical').onclick=()=>{state.critical=!state.critical;$('critical').setAttribute('aria-pressed',String(state.critical));legend();queue()};
$('reset').onclick=()=>fit(true);$('activity').onchange=e=>choose(e.target.value);$('focus').onclick=()=>{const ids=parts.filter(e=>e.id===state.object||e.comp?.activity===state.selected).map(e=>e.id);if(ids.length)view?.focus(ids)};
$('detail-toggle').onclick=()=>{state.detail=!state.detail;details()};
$('scrub').oninput=e=>{togglePlay(false);setDate(iso(state.first+Number(e.target.value)*MS))};$('date').onchange=e=>{togglePlay(false);setDate(e.target.value)};
$('play').onclick=()=>togglePlay(!playing);$('prev').onclick=()=>{togglePlay(false);setDate(iso(day(state.date)-7*MS))};$('next').onclick=()=>{togglePlay(false);setDate(iso(day(state.date)+7*MS))};$('today').onclick=()=>{togglePlay(false);setDate(state.today)};
document.addEventListener('visibilitychange',()=>{if(document.hidden)togglePlay(false)});
const cameraClass=()=>innerHeight<500&&innerWidth>innerHeight?'short':innerWidth<600?'tall':'wide';let lastCameraClass=cameraClass();
addEventListener('resize',()=>{const n=cameraClass();if(n!==lastCameraClass){lastCameraClass=n;requestAnimationFrame(()=>fit())}});
$('play').textContent='▷';
S.heard(kinds=>{if(!kinds.length||kinds.some(k=>KINDS.includes(k))){gen++;worker?.terminate();worker=null;clearTimeout(timer);timer=setTimeout(read,200)}});
new ResizeObserver(()=>document.documentElement.style.setProperty('--dock-h',document.querySelector('.dock').offsetHeight+'px')).observe(document.querySelector('.dock'));
inputs(false);read();
