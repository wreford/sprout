import {mountXer} from './schedule-xer-ui.js';
import {exportSchedule,importSchedule} from './schedule-exchange.js';
import * as S from '../host/store.js';
import {me} from '../../engine/trust.js';
import {TODAY} from '../demo/data.js';
import {seedRows,past} from '../demo/demo.js';
import {HOLDING,calculate} from './site-path-engine.js';
import {day} from './path-controls-model.js';
import {editable,changed,edges,relationFields,patched,validate,compare,following,labelDelta,newActivity,started,milestone,statusOf} from './schedule-studio-model.js';

const $=id=>document.getElementById(id), el=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e};
const params=new URLSearchParams(location.search), kinds=[...new Set(['projects','activities',...HOLDING])], fmt=d=>Number.isFinite(day(d))?new Intl.DateTimeFormat('en-CA',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(day(d))):'—';
const state={project:params.get('project')||'harbour-island',date:Number.isFinite(day(params.get('date')))?params.get('date'):TODAY,selected:params.get('activity')||'',snapshot:null,records:[],base:null,drafts:new Map(),result:null,busy:false,stale:false,filter:'all',created:new Set(),mode:params.get('mode')==='status'?'status':'detail',statusPage:0};
$('data-date').value=state.date;$('planner').value=me()||'';
function msg(s,bad=false){$('status').textContent=s;$('status').classList.toggle('st-red',bad)}
function selection(){return state.records.find(a=>a.id===state.selected)}
function snapDraft(a){return state.drafts.get(a.id)||editable(a)}
function allDraftRecords(){return state.records.map(a=>state.drafts.has(a.id)?patched(a,state.drafts.get(a.id)):a)}
function url(file,query){const u=new URL(file,location.href);for(const [k,v] of Object.entries(query))if(v)u.searchParams.set(k,v);return u.pathname+u.search}
function context(){const u=new URL(location.href);for(const [k,v] of Object.entries({project:state.project,date:state.date,activity:state.selected,mode:state.mode==='status'?'status':''}))v?u.searchParams.set(k,v):u.searchParams.delete(k);history.replaceState(null,'',u);
 $('gantt').href=url('schedule.html',{show:state.selected});$('controls').href=url('path-controls.html',{project:state.project,date:state.date,activity:state.selected});if(state.project!=='harbour-island'){$('gantt').hidden=true}else $('gantt').hidden=false}
function button(text,fn,cls){const b=el('button',text,cls);b.type='button';b.onclick=fn;return b}
function selectOption(value,text){return new Option(text,value)}
function label(text,control){const lab=el('label',text);lab.append(control);return lab}
function controls(){const n=state.drafts.size;
 $('preview').disabled=state.busy||!n||state.stale||!state.base;$('discard').disabled=state.busy||!n;$('reload').disabled=state.busy;$('export-inputs').disabled=state.busy||!state.records.length;$('import-inputs').disabled=state.busy||state.stale||state.created.size>0||!state.records.length;$('project').disabled=state.busy;$('data-date').disabled=state.busy;
 $('commit-panel').hidden=!state.result;$('commit').disabled=state.busy||state.stale||!state.result||!n||!$('planner').value.trim()||!S.lasting;
 $('draft-count').textContent=String(n);$('draft-state').textContent=state.stale?'Store changed — reload':state.result?'Previewed; not saved':n?'Unreviewed draft':'Not saved to project';
 const editorPreview=$('editor-preview'),editorReset=$('editor-reset');if(editorPreview)editorPreview.disabled=$('preview').disabled;if(editorReset){editorReset.hidden=!state.drafts.has(state.selected);editorReset.disabled=state.busy;}
 $('new-activity').disabled=state.busy||state.stale;$('status-preview').disabled=$('preview').disabled;$('status-rows').querySelectorAll('[data-edit]').forEach(e=>{e.disabled=state.busy||e.dataset.lock==='true'});
 $('editor').querySelectorAll('[data-edit]').forEach(e=>{e.disabled=state.busy||e.dataset.lock==='true'});xer?.refresh();
}
function resetResult(){state.result=null;$('after-finish').textContent='—';$('finish-delta').textContent='Preview to calculate';$('finish-delta').className='';$('affected').textContent='—';$('affected-detail').textContent='No draft forecast';$('impact').className='st-empty';$('impact').textContent=state.drafts.size?'Draft edits are staged locally. Preview the network before committing.':'Select an activity and edit dates or its predecessors. The project does not change until you commit a reviewed draft.';controls()}
function updateDraft(a,d,redraw=false){if(state.busy)return;if(state.created.has(a.id)||changed(a,d))state.drafts.set(a.id,d);else state.drafts.delete(a.id);resetResult();drawList();if(state.mode==='status')drawStatusSheet();if(redraw)drawEditor();msg('Draft only. Preview to calculate forecast impacts.')}
function drawList(){
 const box=$('activities'), filter=$('find').value.toLowerCase().trim().split(/\s+/).filter(Boolean), current=new Map((state.base?.rows||[]).map(r=>[r.id,r]));
 const rows=state.records.filter(a=>filter.every(w=>[a.id,a.name,a.crew,a.wbs].join(' ').toLowerCase().includes(w))&&
  (state.filter==='all'||state.filter==='critical'&&current.get(a.id)?.critical||state.filter==='draft'&&state.drafts.has(a.id)||state.filter==='underway'&&statusOf(patched(a,snapDraft(a)))==='underway'));
 $('count').textContent=rows.length+' / '+state.records.length;
 box.replaceChildren();for(const a of rows){const r=current.get(a.id),b=button('',()=>choose(a.id));b.dataset.activity=a.id;b.setAttribute('aria-pressed',String(a.id===state.selected));const nm=el('strong',(state.drafts.has(a.id)?'◆ ':'')+(a.name||a.id));const detail=el('small',(r?.critical?'● Critical · ':'')+(state.created.has(a.id)?'New draft · ':statusOf(patched(a,snapDraft(a)))==='complete'?'Done · ':statusOf(patched(a,snapDraft(a)))==='underway'?'Started · ':'')+(a.crew||'No crew')+' · '+(r?fmt(r.finish):'No forecast'));if(r?.critical)detail.className='st-dot';b.append(nm,detail);box.append(b)}if(!rows.length)box.append(el('p','No matching activities.','st-empty'));
}
function choose(id){if(state.busy)return;state.selected=id;context();drawList();drawEditor()}
function section(title){const s=el('section',undefined,'st-section');s.append(el('h3',title));return s}
function editControl(e,locked=false){e.dataset.edit='1';e.dataset.lock=String(locked);e.disabled=locked||state.busy;return e}
function drawEditor(){
 const box=$('editor');box.replaceChildren();const a=selection();if(!a){box.append(el('p','Choose an activity to inspect or edit.','st-empty'));return}
 const d=snapDraft(a),by=new Map(state.records.map(r=>[r.id,r])),r=state.base?.rows?.find(x=>x.id===a.id),done=Number(a.pct)>=100,begun=started(a),locked=done||begun,isMilestone=milestone(a),draftBegun=started(patched(a,d));
 const h=el('div',undefined,'st-ed-header'),title=el('div');title.append(el('h2',a.name||a.id),el('p',a.id+' · '+(a.crew||'No crew')+' · '+(a.wbs||'No WBS')+(d.p6TaskCode?' · P6 '+d.p6ProjectCode+' / '+d.p6TaskCode:'')));h.append(title);
 const actions=el('div',undefined,'st-ed-actions'),reset=button(state.created.has(a.id)?'Remove new draft':'Reset activity',()=>{if(state.created.has(a.id)){if(following(allDraftRecords(),a.id).length){msg('Remove draft successor links before removing this activity.',true);return}state.created.delete(a.id);state.records=state.records.filter(r=>r.id!==a.id);state.selected=state.records[0]?.id||'';context()}state.drafts.delete(a.id);resetResult();drawList();drawEditor()}),topPreview=button('Preview draft',async()=>{await preview();$('results').scrollIntoView({block:'start',behavior:'instant'})},'st-primary');reset.id='editor-reset';topPreview.id='editor-preview';actions.append(reset,topPreview);h.append(actions);box.append(h,el('p',done?'Completed — locked.':begun?'In progress — start and predecessor links locked.':isMilestone?'Milestone — one date, no duration.':'Edit stored planned dates and predecessor logic.','st-note'));
 const dates=section('Planned dates'), grid=el('div',undefined,'st-dates');for(const key of ['start','finish']){const input=editControl(el('input'),key==='start'?locked:done);input.type='date';input.value=d[key];input.id='edit-'+key;input.onchange=()=>{const next={...snapDraft(a),[key]:input.value};if(isMilestone){next.start=input.value;next.finish=input.value}updateDraft(a,next,isMilestone)};grid.append(label(key==='start'?'Planned start':'Planned finish',input))}dates.append(grid,el('p','Current forecast: '+fmt(r?.start)+' → '+fmt(r?.finish)+' · '+(r?.days??'—')+' workdays · Float '+(r?.float??'—')+' d. Baseline: '+fmt(a.bstart)+' → '+fmt(a.bfinish),'st-note'));box.append(dates);
 const status=section('Status and assignments'),fields=el('div',undefined,'st-dates');
 for(const [key,text,type] of [['name','Activity name','text'],['pct','Complete (%)','number'],['actualStart','Actual start','date'],['actualFinish','Actual finish','date'],['remainingDays','Remaining workdays','number'],['progressMode','Progress logic mode','choice'],['notBefore','Start no earlier than','date'],['finishBy','Finish no later than','date'],['crew','Trade / crew','text'],['size','Crew size','number'],['owner','Responsible planner','text'],['wbs','WBS ID','text'],['budgetCost','Budgeted cost','number'],['actualCost','Actual cost to date','number']]){
  const input=editControl(el(key==='wbs'||key==='progressMode'?'select':'input'),done&&!['owner','wbs','budgetCost','actualCost'].includes(key)||['remainingDays','progressMode'].includes(key)&&(!draftBegun||isMilestone||Number(d.pct)>=100));if(key==='wbs'){input.append(new Option('Unassigned',''));for(const w of (state.snapshot?.db?.wbs||[]).filter(w=>w.project===state.project||w.id===state.project))input.append(new Option(w.name||w.id,w.id));if(d.wbs&&![...input.options].some(o=>o.value===d.wbs))input.append(new Option(d.wbs+' (unresolved)',d.wbs));}else if(key==='progressMode'){input.append(new Option('Progress override (default)',''),new Option('Progress override (explicit)','Progress override'),new Option('Retained logic','Retained logic'))}else input.type=type;input.value=d[key];input.id='edit-'+key;
  if(key==='pct'){input.min='0';input.max='100';input.step='any'}if(key==='size'){input.min='0';input.step='1'}if(key==='remainingDays'){input.min='1';input.max='36500';input.step='1';input.placeholder=r?.remaining!=null?String(r.remaining)+' estimated':'Automatic estimate'}if(key==='budgetCost'||key==='actualCost'){input.min='0';input.step='.01'}
  if(['actualStart','actualFinish'].includes(key))input.max=state.date;
  input.onchange=()=>{let value=type==='number'&&input.value!==''?Number(input.value):input.value;if(!input.reportValidity())return;const next={...snapDraft(a),[key]:value};if(key==='pct'&&Number(value)>=100)next.remainingDays=0;if(key==='actualStart'&&!value&&Number(next.pct)===0){next.remainingDays='';next.progressMode='';}updateDraft(a,next,['actualStart','pct'].includes(key))};fields.append(label(text,input))
 }
 status.append(fields,el('p','Actual dates and reported progress are separate from planned dates. Remaining days are independent of physical progress; clear the field for an automatic estimate. Reported starts can have 0% physical progress. Retained logic waits for predecessor/hold dates before resuming, while keeping the actual start. Start constraints gate unstarted work; finish constraints limit late dates and may show negative float.','st-note'));box.append(status);
 const rel=section('Predecessors'), rows=el('div',undefined,'st-relationships');
 function setEdge(id,type,lag){
   const old=snapDraft(a),next={...old,lag:{...old.lag}};
   for(const k of Object.values(relationFields))next[k]=(old[k]||[]).filter(x=>x!==id);
   delete next.lag[id];
   if(type){next[relationFields[type]].push(id);if(lag)next.lag[id]=lag}
   updateDraft(a,next,true)
 }
 function relationshipSelect(value){const s=editControl(el('select'),locked);for(const key of Object.keys(relationFields))s.append(selectOption(key,key));s.value=value;return s}
 for(const {id,type,lag=0} of edges(d)){
  const row=el('div',undefined,'st-rel'),name=el('span',by.get(id)?.name||'Unresolved: '+id);name.append(el('small',id));
  const chooseType=relationshipSelect(type);chooseType.setAttribute('aria-label','Relationship for '+id);chooseType.onchange=()=>setEdge(id,chooseType.value,lag);
  const lagIn=editControl(el('input'),locked);lagIn.type='number';lagIn.step='1';lagIn.min='-3650';lagIn.max='3650';lagIn.value=lag;lagIn.setAttribute('aria-label','Lag working days for '+id);lagIn.onchange=()=>{if(lagIn.checkValidity())setEdge(id,type,Number(lagIn.value));else lagIn.reportValidity()};
  const remove=editControl(button('Remove',()=>setEdge(id,null,0)),locked);remove.setAttribute('aria-label','Remove predecessor '+id);
  row.append(name,chooseType,label('Lag',lagIn),remove);rows.append(row)
 }if(!rows.children.length)rows.append(el('p','No predecessors in this draft.','st-note'));rel.append(rows);
 const add=el('div',undefined,'st-add'),pick=editControl(el('select'),locked),type=relationshipSelect('FS');
 pick.id='add-predecessor';type.id='add-type';pick.append(selectOption('','Choose activity…'));const used=new Set(edges(d).map(e=>e.id));
 for(const record of [...state.records].sort((x,y)=>String(x.name).localeCompare(String(y.name))))if(record.id!==a.id&&!used.has(record.id))pick.append(selectOption(record.id,(record.name||record.id)+' · '+record.id));
 const lag=editControl(el('input'),locked);lag.type='number';lag.step='1';lag.min='-3650';lag.max='3650';lag.value='0';lag.id='add-lag';
 const addBtn=editControl(button('Add',()=>{if(pick.value&&lag.reportValidity())setEdge(pick.value,type.value,Number(lag.value))}),locked);addBtn.id='add-link';
 add.append(label('Predecessor',pick),label('Type',type),label('Lag (days)',lag),addBtn);rel.append(add,el('p','FS finish-to-start · SS start-to-start · FF finish-to-finish · SF start-to-finish. Negative lag is a lead.','st-note'));box.append(rel);
 const next=section('Successors'), links=el('div',undefined,'st-successors');for(const edge of following(allDraftRecords(),a.id)){links.append(button((by.get(edge.id)?.name||edge.id)+' · '+edge.type+(edge.lag?' '+labelDelta(edge.lag):''),()=>choose(edge.id)))}if(!links.children.length)links.append(el('p','No successors in the current draft.','st-note'));next.append(links);box.append(next);
 controls();
}
async function forecast(db,project,date){
 if(typeof Worker!=='function')return calculate(db,project,date);
 return new Promise((ok,no)=>{let w;try{w=new Worker(new URL('./site-path-engine.js',import.meta.url),{type:'module'})}catch{calculate(db,project,date).then(ok,no);return}const timer=setTimeout(()=>{w.terminate();no(Error('Schedule engine timed out.'))},35000);const finish=(p,e)=>{clearTimeout(timer);w.terminate();e?no(Error(e)):ok(p)};w.onmessage=({data})=>finish(data.plan,data.error);w.onerror=e=>finish(null,e.message||'Schedule worker failed.');w.postMessage({db,project,today:date})});
}
async function snapshot(){
 await S.idle();if(!(await S.query("select 1 from records where kind='meta' limit 1")).length){const rows=seedRows({});await S.seed(rows,past(rows));await S.idle()}
 // The revision and source rows are read in ONE SQL statement.
 const rows=await S.query('select kind,id,data,pos,(select coalesce(max(n),0) from changes) revision from records where kind in ('+kinds.map(()=>'?').join(',')+') order by kind,pos',kinds);
 const db={},positions=new Map();for(const row of rows){(db[row.kind]||=[]).push(JSON.parse(row.data));if(row.kind==='activities')positions.set(row.id,row.pos)}
 return {db,positions,revision:Number(rows[0]?.revision||0)};
}
async function read(){
 if(state.busy)return;state.busy=true;state.stale=false;state.base=null;state.drafts.clear();state.created.clear();resetResult();controls();$('source').textContent='Reading shared SQLite records and calculating schedule…';msg('');
 try{
  const s=await snapshot();state.snapshot=s;const projects=s.db.projects||[];if(!projects.length)throw Error('No project records found.');
  if(!projects.some(p=>p.id===state.project))state.project=projects[0].id;
  $('project').replaceChildren(...projects.map(p=>selectOption(p.id,p.title||p.name||p.id)));$('project').value=state.project;
  state.records=(s.db.activities||[]).filter(a=>a.project===state.project);
  state.base=state.records.length?await forecast(s.db,state.project,state.date):{finish:'',rows:[]};if((state.base.rows||[]).length!==state.records.length)throw Error('Schedule did not return every project activity.');
  if(!state.records.some(a=>a.id===state.selected))state.selected=state.records.find(a=>Number(a.pct)<100)?.id||state.records[0]?.id||'';
  $('before-finish').textContent=fmt(state.base.finish);$('current-critical').textContent=(state.base.rows||[]).filter(r=>r.critical).length+' critical activities';$('source').textContent=state.records.length+' activities · '+(S.lasting?'SQLite project store':'Browser-local fallback; commit unavailable');$('work').hidden=false;context();drawList();drawEditor();showMode();msg('Draft changes are not saved to the project.');
 }catch(e){$('source').textContent='Schedule unavailable: '+e.message;$('work').hidden=true}
 finally{state.busy=false;controls();drawEditor();if(state.mode==='status')drawStatusSheet()}
}
function drawImpact(result){
 const impact=$('impact');impact.className='';impact.replaceChildren();$('after-finish').textContent=fmt(result.finish1);$('finish-delta').textContent=result.delta===null?'First forecast':result.delta===0?'Finish unchanged':(result.delta>0?'+':'')+result.delta+' calendar days';$('finish-delta').className=result.delta>0?'st-red':result.delta<0?'st-green':'';$('affected').textContent=String(result.impact.length);$('affected-detail').textContent=result.moved+' dates moved'+(result.added?' · '+result.added+' added':'')+' · '+result.criticalChanges+' critical status changes';$('commit-description').textContent=state.drafts.size+' reviewed activity edit'+(state.drafts.size===1?'':'s')+(state.created.size?' · '+state.created.size+' new':'')+' · baseline remains unchanged; status and assignments change only if explicitly edited. Changed status fields record their data date. The analysis date does not change the project clock.';
 const intro=el('div',undefined,'st-impact-head');intro.append(el('span','■ Current forecast','st-old-key'),el('span','■ Draft forecast','st-new-key'),el('span',result.critical0+' → '+result.critical1+' critical activities'));impact.append(intro);
 // Include directly edited activities even if an upstream hold leaves their forecast unaltered.
 const all=new Map(result.impact.map(r=>[r.id,r]));for(const id of state.drafts.keys())if(!all.has(id)){const before=state.base.rows.find(r=>r.id===id),after=result.plan.rows.find(r=>r.id===id);if(before&&after)all.set(id,{id,name:after.name,crew:after.crew,before,after,start:0,finish:0,float:0,critical:false})}
 const list=[...all.values()];if(!list.length){impact.append(el('p','No forecast dates, float or critical status changed.','st-empty'));return}
 // Use a single scale across every impacted activity. Each row shows exact dates, not just relative bars.
 const start=Math.min(...list.flatMap(r=>[...(r.before?[day(r.before.start)]:[]),day(r.after.start)])),end=Math.max(start+86400000,...list.flatMap(r=>[...(r.before?[day(r.before.finish)+86400000]:[]),day(r.after.finish)+86400000])),span=end-start;
 const range=el('div',undefined,'st-impact-head');range.append(el('span',fmt(new Date(start).toISOString().slice(0,10))),el('span','→ '+fmt(new Date(end-86400000).toISOString().slice(0,10))));impact.append(range);
 for(const row of list){const div=el('div',undefined,'st-impact-row'),n=button((state.drafts.has(row.id)?'◆ ':'')+row.name,()=>{choose(row.id);$('editor').scrollIntoView({block:'nearest'})});n.append(el('small',row.id+' · '+(row.crew||'No crew')));const track=el('div',undefined,'st-track');for(const [kind,r] of [['old',row.before],['new',row.after]]){if(!r)continue;const bar=el('span',undefined,'st-bar '+kind+(kind==='new'&&row.finish>0?' late':''));bar.style.left=((day(r.start)-start)/span*100)+'%';bar.style.width=((day(r.finish)+86400000-day(r.start))/span*100)+'%';bar.title=fmt(r.start)+' – '+fmt(r.finish);track.append(bar)}const shifts=el('div',undefined,'st-shifts');shifts.append(el('small',row.before?'Current '+fmt(row.before.start)+' → '+fmt(row.before.finish)+(row.before.resume?' (resume '+fmt(row.before.resume)+')':''):'New activity — no prior dates'),el('small','Draft '+fmt(row.after.start)+' → '+fmt(row.after.finish)+(row.after.resume?' (resume '+fmt(row.after.resume)+')':'')),el('strong','Finish '+labelDelta(row.finish)+' · Float '+labelDelta(row.float),row.finish>0?'st-red':row.finish<0?'st-green':''));if(row.critical)shifts.append(el('span',row.after.critical?'Now critical':'No longer critical'));div.append(n,track,shifts);impact.append(div)}
}
async function preview(){
 if(state.busy||state.stale||!state.drafts.size)return;
 const result=validate(state.records,state.drafts,state.date,state.created);if(result.errors.length){resetResult();$('impact').className='st-empty st-red';$('impact').replaceChildren(...result.errors.map(s=>el('p',s)));msg('Correct draft logic before previewing.',true);return}
 state.busy=true;resetResult();controls();msg('Calculating the draft using the shared CPM engine…');$('impact').textContent='Recalculating forecast and criticality…';
 try{
  const replacement=new Map(result.records.map(r=>[r.id,r])),db={...state.snapshot.db,activities:[...(state.snapshot.db.activities||[]).map(r=>replacement.get(r.id)||r),...[...state.created].map(id=>replacement.get(id))]};
  const plan=await forecast(db,state.project,state.date);const cmp=compare(state.base,plan,state.created);let position=Math.max(0,...state.snapshot.positions.values());state.result={...cmp,plan,revision:state.snapshot.revision,puts:[...state.drafts.keys()].map(id=>['activities',id,replacement.get(id),state.created.has(id)?++position:state.snapshot.positions.get(id)])};drawImpact(state.result);msg(state.stale?'Project changed during preview. Reload before committing.':'Preview ready. No project records have changed.',state.stale)
 }catch(e){state.result=null;$('impact').textContent='Forecast could not be calculated: '+e.message;msg('Nothing was saved.',true)}
 finally{state.busy=false;controls()}
}
async function commit(){
 if(state.busy||!state.result||state.stale||!$('planner').value.trim()||!S.lasting)return;const approved=state.result,who=$('planner').value.trim();state.busy=true;controls();msg('Committing reviewed schedule inputs…');
 try{
  const n=await S.guardedWrite(approved.puts,approved.revision,who);if(n!==approved.puts.length)throw Error('Unexpected saved activity count.');
  state.busy=false;await read();msg('Committed '+n+' reviewed activity edit'+(n===1?'':'s')+' as '+who+'. Forecast recalculated from shared records.')
 }catch(e){state.stale=true;msg('Not committed: '+e.message+' Reload project and preview again.',true)}
 finally{state.busy=false;controls()}
}
function showMode(){
 $('activity-workspace').hidden=state.mode!=='detail';$('status-sheet').hidden=state.mode!=='status';for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===state.mode));if(state.mode==='status')drawStatusSheet();else drawEditor();context();controls()
}
function drawStatusSheet(){
 const wrap=$('status-rows'),query=$('status-find').value.toLowerCase().trim().split(/\s+/).filter(Boolean),filter=$('status-filter').value;
 const rows=state.records.filter(a=>{const d=snapDraft(a),s=statusOf(patched(a,d));return query.every(q=>[a.id,d.name,d.crew,d.wbs,d.owner].join(' ').toLowerCase().includes(q))&&(filter==='all'||filter==='active'&&s!=='complete'||filter===s||filter==='draft'&&state.drafts.has(a.id))});
 const limit=20,max=Math.max(0,Math.ceil(rows.length/limit)-1);state.statusPage=Math.min(max,state.statusPage);const shown=rows.slice(state.statusPage*limit,(state.statusPage+1)*limit);
 $('status-prev').disabled=state.statusPage===0||state.busy;$('status-next').disabled=state.statusPage===max||state.busy;$('status-count').textContent=(rows.length?(state.statusPage*limit+1)+'–'+Math.min(rows.length,(state.statusPage+1)*limit):'0')+' / '+rows.length;
 wrap.replaceChildren();if(!rows.length){wrap.append(el('p','No matching activities.','st-empty'));return}
 const body=el('div',undefined,'st-status-grid');const head=el('div',undefined,'st-status-head');for(const t of ['Activity','State and date','Actual start','Actual finish','Physical %','Remaining days','Logic mode','Draft shortcut'])head.append(el('span',t));body.append(head);
 const plan=new Map((state.base?.rows||[]).map(r=>[r.id,r]));
 for(const a of shown){const d=snapDraft(a),s=statusOf(patched(a,d)),done=Number(a.pct)>=100,ms=milestone(a),row=el('div',undefined,'st-status-row'),name=button((state.drafts.has(a.id)?'Draft · ':'')+(d.name||a.id),()=>{state.mode='detail';choose(a.id);showMode()},'st-status-name');name.append(el('small',a.crew||'No crew'));row.append(name);const stat=el('div',undefined,'st-status-meta');stat.append(el('span',ms?'Milestone':s==='underway'?'In progress':s==='complete'?'Complete':'Not started'),el('small',a['status-date']?'Reported '+fmt(a['status-date']):'No reporting date'));row.append(stat);
  const update=(key,value)=>{const next={...snapDraft(a),[key]:value};if(key==='pct'&&Number(value)>=100)next.remainingDays=0;else if(key==='actualStart'&&!value&&Number(next.pct)===0){next.remainingDays='';next.progressMode='';}updateDraft(a,next)};
  for(const [key,title,type] of [['actualStart','Actual start','date'],['actualFinish','Actual finish','date'],['pct','Physical %','number'],['remainingDays','Remaining days','number'],['progressMode','Logic mode','choice']]){const lock=done||['remainingDays','progressMode'].includes(key)&&(ms||s!=='underway');const input=editControl(el(type==='choice'?'select':'input'),lock);if(type==='choice')input.append(new Option('Override',''),new Option('Override (explicit)','Progress override'),new Option('Retain logic','Retained logic'));else input.type=type;input.value=d[key]??'';input.setAttribute('aria-label',title+' — '+a.name);if(type==='date')input.max=state.date;if(key==='pct'){input.min='0';input.max='100';input.step='any'}if(key==='remainingDays'){input.min='1';input.max='36500';input.step='1';input.placeholder=plan.get(a.id)?.remaining??'Auto'}input.onchange=()=>{if(!input.reportValidity())return;update(key,type==='number'&&input.value!==''?Number(input.value):input.value)};row.append(label(title,input))}
  const short=el('div',undefined,'st-status-shortcut');if(!done){const today=state.date;
   if(ms){const b=editControl(button('Achieved on date',()=>updateDraft(a,{...snapDraft(a),actualStart:today,actualFinish:today,pct:100,remainingDays:0})));short.append(b)}else if(s==='not-started'){short.append(editControl(button('Start on date',()=>updateDraft(a,{...snapDraft(a),actualStart:today}))))}else if(s==='underway'&&d.actualStart){short.append(editControl(button('Finish on date',()=>updateDraft(a,{...snapDraft(a),actualFinish:today,pct:100,remainingDays:0}))))}
  }if(!short.children.length)short.append(el('span',done?'Locked':'Enter actual start'));row.append(short);body.append(row)
 }wrap.append(body);controls()
}
for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>{state.mode=b.dataset.mode;showMode()};
$('status-filter').onchange=()=>{state.statusPage=0;drawStatusSheet()};$('status-find').oninput=()=>{state.statusPage=0;drawStatusSheet()};$('status-prev').onclick=()=>{state.statusPage--;drawStatusSheet()};$('status-next').onclick=()=>{state.statusPage++;drawStatusSheet()};$('status-preview').onclick=async()=>{await preview();$('results').scrollIntoView({block:'start',behavior:'instant'})};
$('new-activity').onclick=()=>{$('create').hidden=false;$('new-name').focus()};$('cancel-new').onclick=()=>{$('create').hidden=true};$('create').onsubmit=e=>{e.preventDefault();if(state.busy||state.stale)return;try{const id='activity-'+crypto.randomUUID(),a=newActivity({id,project:state.project,name:$('new-name').value,date:state.date,milestone:$('new-type').value==='Milestone'});state.created.add(id);state.records=[...state.records,a];state.mode='detail';state.filter='all';$('find').value='';$('create').hidden=true;$('new-name').value='';state.selected=id;updateDraft(a,editable(a),true);showMode();msg('New activity staged. Add logic and review before committing.')}catch(e){msg(e.message,true)}};
const xer=mountXer({getContext:()=>{if(!state.snapshot)return null;const project=(state.snapshot.db.projects||[]).find(p=>p.id===state.project);return project?{project,dataDate:state.date,revision:state.snapshot.revision,records:(state.snapshot.db.activities||[]).filter(a=>a.project===project.id),allRecords:state.snapshot.db.activities||[],wbs:(state.snapshot.db.wbs||[]).filter(w=>w.project===project.id||w.id===project.id),plan:state.base,busy:state.busy,stale:state.stale}:null},stage:r=>{if(state.busy||state.stale)return false;if(state.drafts.size&&!confirm('Replace the current draft with reviewed XER activity changes?'))return false;state.records=r.records;state.created=r.created;state.drafts=r.drafts;state.selected=[...state.drafts.keys()][0]||state.records[0]?.id||'';state.mode='detail';state.filter='all';$('find').value='';resetResult();drawList();showMode();msg(r.drafts.size+' XER changes staged. Preview the native CPM forecast before committing.');return true}});
$('export-inputs').onclick=()=>{if(!state.records.length)return;const blob=new Blob([exportSchedule(state.records,state.drafts)],{type:'text/csv;charset=utf-8'}),u=URL.createObjectURL(blob),a=el('a');a.href=u;a.download='schedule-inputs-'+state.project+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),3000)};
$('import-inputs').onclick=()=>$('input-file').click();
$('input-file').onchange=async()=>{const f=$('input-file').files?.[0];$('input-file').value='';if(!f||state.busy||state.stale)return;
 try{const draft=importSchedule(await f.text(),state.records,state.project,state.date);if(state.drafts.size&&!confirm('Replace the current draft with these imported edits?'))return;state.drafts=draft;resetResult();drawList();drawEditor();msg(draft.size+' imported edits staged. Preview the forecast before committing.')}
 catch(e){msg('CSV not imported: '+e.message,true)}
};
$('find').oninput=drawList;for(const b of document.querySelectorAll('[data-filter]'))b.onclick=()=>{state.filter=b.dataset.filter;for(const x of document.querySelectorAll('[data-filter]'))x.setAttribute('aria-pressed',String(x===b));drawList()};
$('project').onchange=()=>{if(state.drafts.size&&!confirm('Discard this draft before switching projects?')){$('project').value=state.project;return}state.project=$('project').value;state.selected='';read()};
$('data-date').onchange=()=>{if(!Number.isFinite(day($('data-date').value))){$('data-date').value=state.date;return}if(state.drafts.size&&!confirm('Discard this draft before changing the analysis date?')){$('data-date').value=state.date;return}state.date=$('data-date').value;read()};
$('preview').onclick=preview;$('commit').onclick=commit;$('planner').oninput=controls;
$('discard').onclick=()=>{state.records=state.records.filter(a=>!state.created.has(a.id));state.created.clear();if(!selection())state.selected=state.records[0]?.id||'';state.drafts.clear();resetResult();drawList();drawEditor();showMode();msg('Draft discarded. No project changes.')};$('reload').onclick=()=>{if(!state.drafts.size||confirm('Discard this draft and reload the latest project records?'))read()};
S.heard(changedKinds=>{if(!changedKinds.length)return;if(state.drafts.size||state.busy){state.stale=true;msg('Another project write was detected. Reload and review again before committing.',true);controls()}else read()});
read();
