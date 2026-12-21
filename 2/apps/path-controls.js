import * as S from '../host/store.js';
import {TODAY} from '../demo/data.js';
import {seedRows,past,PROJECT} from '../demo/demo.js';
import {HOLDING,calculate} from './site-path-engine.js';
import {day,createModel,matches,sortRows,trace,kpis,csv,status} from './path-controls-model.js';

const $=id=>document.getElementById(id), params=new URLSearchParams(location.search);
const kinds=[...new Set(['projects','activities','wbs',...HOLDING])];
const state={project:params.get('project')||'',today:Number.isFinite(day(params.get('date')))?params.get('date'):TODAY,selected:params.get('activity')||'',focus:'',dir:1,allChains:false,issue:'',db:{},model:null,rows:[],busy:false,readId:0,worker:null};
const filterKeys=['search','crew','wbs','status','issue','group','sort'];
const fmt=s=>s&&Number.isFinite(day(s))?s.slice(8)+' '+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][Number(s.slice(5,7))-1]+' '+s.slice(0,4):'—';
const signed=n=>n===null?'—':(n>0?'+':'')+n+' d';
const value=n=>n===null?'—':String(n)+' d';
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
const url=(file,p={})=>{const u=new URL(file,location.href);for(const [k,v] of Object.entries(p))if(v)u.searchParams.set(k,v);return u.pathname+u.search};
function notice(s,err=false){$('pc-status').textContent=s;$('pc-status').classList.toggle('error',err)}
function options(select,items,defaultLabel){
 const value=select.value;select.replaceChildren(...(defaultLabel?[new Option(defaultLabel,'')]:[]),...items.map(([v,t])=>new Option(t,v)));
 if([...select.options].some(o=>o.value===value))select.value=value
}
function setBusy(v){state.busy=v;$('run').disabled=v;$('export').disabled=v||!state.rows.length;$('project').disabled=v;$('today').disabled=v}
function context(){const u=new URL(location.href);for(const [k,v] of Object.entries({project:state.project,date:state.today,activity:state.selected}))v?u.searchParams.set(k,v):u.searchParams.delete(k);history.replaceState(null,'',u);$('path-return').href=url('path.html',{project:state.project,show:state.selected});$('path-return').hidden=state.project!==PROJECT;if($('path-back'))$('path-back').hidden=state.project!==PROJECT;$('studio-link').href=url('schedule-studio.html',{project:state.project,date:state.today,activity:state.selected})}
function filters(){return {...Object.fromEntries(filterKeys.map(k=>[k,$(k).value])),focus:state.focus,today:state.today}}
function setFocus(f){state.focus=state.focus===f?'':f;render()}
const statName=a=>({done:'Complete',started:'In progress','not-started':'Not started',unknown:'Unknown'})[status(a)];
function makeKpis(){
 const data=kpis(state.model.rows), items=[['critical',data.critical,'Critical'],['low-float',data.lowFloat,'≤5 days float'],['late',data.late,'Late to baseline'],['look-ahead',state.model.rows.filter(a=>matches(a,{focus:'look-ahead',today:state.today})).length,'Next 6 weeks'],['',data.total,'All activities']];
 $('kpis').replaceChildren(...items.map(([f,n,t])=>{const b=el('button',undefined,'pc-kpi');b.type='button';b.dataset.focus=f;b.setAttribute('aria-pressed',String(state.focus===f));b.append(el('strong',n),el('small',t));b.onclick=()=>{state.focus=f===state.focus?'':f;render()};return b}))
}
function cell(row,label,text,small,cls){const td=el('td',undefined,cls);td.dataset.label=label;td.append(el('strong',text));if(small)td.append(el('small',small));row.append(td);return td}
function select(id,scroll=false){state.selected=id;state.allChains=false;context();renderRows(false);renderDetail();if(scroll&&innerWidth<1150)$('inspector').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
function renderRows(recount=true){
 if(recount){const f=filters();state.rows=sortRows(state.model.rows.filter(a=>matches(a,f)),f.sort||'start',state.dir)}
 const group=$('group').value, groups=new Map();
 for(const a of state.rows){const g=group?a[group]||'':null;if(!groups.has(g))groups.set(g,[]);groups.get(g).push(a)}
 const body=document.createDocumentFragment();
 for(const [g,rows] of groups){if(group){const tr=el('tr',undefined,'pc-group'),td=el('td',(group==='wbs'?(state.model.nodeBy.get(g)?.name||g):g)||'Unassigned');td.colSpan=6;td.append(document.createTextNode(' · '+rows.length));tr.append(td);body.append(tr)}
 for(const a of rows){const tr=el('tr',undefined,a.id===state.selected?'selected':'');tr.dataset.activity=a.id;
 const name=el('td'),button=el('button',a.name,'pc-row-select');button.type='button';button.setAttribute('aria-pressed',String(a.id===state.selected));button.onclick=()=>select(a.id,true);name.append(button,el('small',a.id));if(a.critical)name.append(el('span','Critical','pc-pill pc-risk'));if(a.flags.some(x=>x.key==='broken'||x.key==='unplanned'))name.append(el('span','Review logic','pc-pill pc-risk'));tr.append(name);
 cell(tr,'Trade / WBS',a.crew||'Unassigned',a.wbsName||'No WBS');cell(tr,'Forecast',fmt(a.start),fmt(a.finish));cell(tr,'Total float',value(a.float),'',a.float!==null&&a.float<=0?'pc-risk':'');cell(tr,'Finish Δ',signed(a.variance),a.baselineFinish?'vs '+fmt(a.baselineFinish):'No baseline',a.variance>0?'pc-risk':'');cell(tr,'Progress',a.pct===null?'—':a.pct+'%',statName(a));body.append(tr)
 }}
 $('rows').replaceChildren(body);$('empty').hidden=state.rows.length>0;$('results').textContent=state.rows.length+' of '+state.model.rows.length+' activities';$('export').disabled=state.busy||!state.rows.length
}
function facts(items){const dl=el('dl',undefined,'pc-facts');for(const [k,v] of items){const d=el('div');d.append(el('dt',k),el('dd',String(v)));dl.append(d)}return dl}
function chain(name,entries,all){
 const section=el('section'),heading=el('h3',name+' ('+entries.length+')');section.append(heading);
 if(!entries.length){section.append(el('p','None in this project.'));return section}
 const list=el('ul',undefined,'pc-chain');
 for(const p of entries){const row=el('li'),a=state.model.byId.get(p.id);row.append(el('span',all?p.type+' / '+p.depth:p.type));
 if(a){const b=el('button',a.name);b.type='button';b.title=a.id;b.onclick=()=>select(a.id,false);row.append(b)}
 else row.append(el('span',p.id+' (unresolved)'));
 list.append(row)
 }section.append(list);return section
}
function renderDetail(){
 const a=state.model.byId.get(state.selected),detail=$('detail');detail.replaceChildren();
 $('detail-name').textContent=a?.name||'Select an activity';$('detail-id').textContent=a?.id||'';
 if(!a){detail.append(el('p','Use the register to inspect an activity’s schedule and logic.'));return}
 detail.append(facts([['Forecast start',fmt(a.start)],['Forecast finish',fmt(a.finish)],['Baseline start',fmt(a.baselineStart)],['Baseline finish',fmt(a.baselineFinish)],['Finish Δ (workdays)',signed(a.variance)],['Total float (workdays)',value(a.float)],['Late finish',fmt(a.lateFinish)],['Duration (workdays)',value(a.duration)],['Status',statName(a)],['Owner',a.owner||'Unassigned'],['Crew',a.crew||'Unassigned'],['WBS',a.wbsName||'Unassigned']]));
 if(a.constraint){detail.append(el('h3','Recorded constraint'),el('p',a.constraint))}
 const links=el('nav',undefined,'pc-links');for(const [label,file] of [['Edit logic & preview','schedule-studio.html'],['Edit in Schedule','schedule.html'],['Open forecast','path.html'],['Estimate in Time-phased estimate','scope-path.html']]){if(state.project!==PROJECT&&['schedule.html','path.html'].includes(file))continue;const link=el('a',label,'pc-btn pc-quiet');link.href=url(file,{project:state.project,date:state.today,activity:a.id,show:a.id,wbs:a.wbs});links.append(link)}detail.append(links);
 const toggle=el('button',state.allChains?'Show direct links':'Trace full network','pc-btn pc-quiet');toggle.type='button';toggle.setAttribute('aria-pressed',String(state.allChains));toggle.onclick=()=>{state.allChains=!state.allChains;renderDetail()};detail.append(toggle);
 detail.append(chain('Predecessors',state.allChains?trace(state.model,a.id,'up'):a.predecessors,state.allChains),chain('Successors',state.allChains?trace(state.model,a.id,'down'):a.successors,state.allChains));
 detail.append(el('h3','Quality review'));if(a.flags.length){const ul=el('ul',undefined,'pc-flags');for(const flag of a.flags)ul.append(el('li',flag.label));detail.append(ul)}else detail.append(el('p','No review flags from these checks.'))
}
function render(){if(!state.model)return;makeKpis();renderRows();renderDetail()}
function plan(db,project,today){
 if(typeof Worker!=='function')return calculate(db,project,today);
 return new Promise((resolve,reject)=>{let w,timer,done=false;const finish=(e,p)=>{if(done)return;done=true;clearTimeout(timer);w?.terminate();if(state.worker===w)state.worker=null;e?reject(e):resolve(p)}
 try{w=new Worker(new URL('./site-path-engine.js',import.meta.url),{type:'module'});state.worker=w;timer=setTimeout(()=>finish(new Error('Schedule did not finish within 30 seconds')),30000);w.onmessage=e=>finish(e.data.error?new Error(e.data.error):null,e.data.plan);w.onerror=e=>finish(new Error(e.message||'Schedule worker failed'));w.postMessage({db,project,today})}catch(e){finish(e)}
 }).catch(()=>calculate(db,project,today))
}
function scopeData(){
 const project=state.project,records=(state.db.activities||[]).filter(a=>a.project===project),nodes=(state.db.wbs||[]).filter(a=>a.project===project||a.id===project);
 return {records,nodes};
}
async function recalc(){
 if(state.busy)return;const id=++state.readId;state.today=$('today').value;
 if(!Number.isFinite(day(state.today))){notice('Choose a valid data date.',true);return}
 state.project=$('project').value;const {records,nodes}=scopeData();setBusy(true);notice('Recalculating schedule dates and total float…');
 try{
  let p=null,error='';try{if(records.length)p=await plan(state.db,state.project,state.today)}catch(e){error=e.message||'Schedule could not be calculated';p={rows:[],error}}
  if(id!==state.readId)return;
  state.model=createModel(records,p,nodes);if(!state.model.byId.has(state.selected))state.selected='';
  const oldCrew=$('crew').value,oldWbs=$('wbs').value;
  const crews=[...new Set(records.map(a=>a.crew).filter(Boolean))].sort().map(x=>[x,x]);options($('crew'),crews,'All trades');
  const names=[...new Set(state.model.rows.flatMap(a=>a.wbsAncestors))];options($('wbs'),names.map(x=>[x,state.model.nodeBy.get(x)?.name||x]).sort((a,b)=>a[1].localeCompare(b[1])),'All WBS');
  if(oldCrew&&crews.some(x=>x[0]===oldCrew))$('crew').value=oldCrew;if(oldWbs&&names.includes(oldWbs))$('wbs').value=oldWbs;
  $('workspace').hidden=false;context();render();notice(error?'Could not calculate forecast: '+error+'. Stored links and quality checks remain available; calculated figures are unavailable.':records.length+' activities · '+(state.model.finish?'Forecast finish '+fmt(state.model.finish)+' · ':'')+'Read-only · '+fmt(state.today),Boolean(error))
 }finally{if(id===state.readId)setBusy(false)}
}
let refreshing=false;
async function refresh(){
 if(refreshing||state.busy)return;refreshing=true;notice('Reading project activities…');setBusy(true);
 try{await S.idle();const existing=await S.query('select count(*) n from records');if(!Number(existing[0]?.n)){const rows=seedRows({});await S.seed(rows,past(rows));await S.idle()}const r=await S.query('select kind,data from records where kind in ('+kinds.map(()=>'?').join(',')+') order by kind,pos',kinds);state.db={};for(const row of r)(state.db[row.kind]||=[]).push(JSON.parse(row.data));
 const projects=(state.db.projects||[]).filter(p=>p.id);if(!projects.length){notice('No project records in this browser. Open Project home first to initialize the demonstration.',true);$('workspace').hidden=true;return}
 options($('project'),projects.map(p=>[p.id,p.title||p.name||p.id]));const chosen=projects.some(p=>p.id===state.project)?state.project:projects.find(p=>p.id==='harbour-island')?.id||projects[0].id;$('project').value=chosen;$('today').value=state.today
 setBusy(false);await recalc()
 }catch(e){notice('Could not read the local store: '+(e.message||e),true)}finally{refreshing=false;setBusy(false)}
}
$('project-form').onsubmit=e=>{e.preventDefault();recalc()};$('project').onchange=()=>{state.selected='';recalc()};
for(const k of filterKeys)$(k).addEventListener(k==='search'?'input':'change',render);
$('direction').onclick=()=>{state.dir=-state.dir;$('direction').textContent=state.dir===1?'↑ Ascending':'↓ Descending';$('direction').setAttribute('aria-label','Sort '+(state.dir===1?'ascending':'descending'));renderRows()};
$('reset').onclick=()=>{state.focus='';state.dir=1;for(const k of filterKeys)$(k).value=k==='sort'?'start':'';$('direction').textContent='↑ Ascending';$('direction').setAttribute('aria-label','Sort ascending');render()};
$('export').onclick=()=>{const a=el('a'),u=URL.createObjectURL(new Blob([csv(state.rows)],{type:'text/csv;charset=utf-8'}));a.href=u;a.download='path-controls-'+state.project+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),3000)};
if($('path-back'))$('path-back').onclick=()=>location.assign(url('path.html',{show:state.selected}));$('today').value=state.today;
let timer;S.heard(changed=>{if(changed.some(k=>kinds.includes(k))){clearTimeout(timer);const again=()=>{if(refreshing||state.busy)timer=setTimeout(again,800);else refresh()};timer=setTimeout(again,200)}});
refresh();
