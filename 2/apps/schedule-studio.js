import * as S from '../host/store.js';
import {me} from '../../engine/trust.js';
import {TODAY} from '../demo/data.js';
import {seedRows,past} from '../demo/demo.js';
import {HOLDING,calculate} from './site-path-engine.js';
import {day} from './path-controls-model.js';
import {editable,changed,edges,patched,validate,compare,following,labelDelta} from './schedule-studio-model.js';

const $=id=>document.getElementById(id), el=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e};
const params=new URLSearchParams(location.search), kinds=[...new Set(['projects','activities',...HOLDING])], fmt=d=>Number.isFinite(day(d))?new Intl.DateTimeFormat('en-CA',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(day(d))):'—';
const state={project:params.get('project')||'harbour-island',date:Number.isFinite(day(params.get('date')))?params.get('date'):TODAY,selected:params.get('activity')||'',snapshot:null,records:[],base:null,drafts:new Map(),result:null,busy:false,stale:false,filter:'all'};
$('data-date').value=state.date;$('planner').value=me()||'';
function msg(s,bad=false){$('status').textContent=s;$('status').classList.toggle('st-red',bad)}
function selection(){return state.records.find(a=>a.id===state.selected)}
function snapDraft(a){return state.drafts.get(a.id)||editable(a)}
function allDraftRecords(){return state.records.map(a=>state.drafts.has(a.id)?patched(a,state.drafts.get(a.id)):a)}
function url(file,query){const u=new URL(file,location.href);for(const [k,v] of Object.entries(query))if(v)u.searchParams.set(k,v);return u.pathname+u.search}
function context(){const u=new URL(location.href);for(const [k,v] of Object.entries({project:state.project,date:state.date,activity:state.selected}))v?u.searchParams.set(k,v):u.searchParams.delete(k);history.replaceState(null,'',u);
 $('gantt').href=url('schedule.html',{show:state.selected});$('controls').href=url('path-controls.html',{project:state.project,date:state.date,activity:state.selected});if(state.project!=='harbour-island'){$('gantt').hidden=true}else $('gantt').hidden=false}
function button(text,fn,cls){const b=el('button',text,cls);b.type='button';b.onclick=fn;return b}
function selectOption(value,text){return new Option(text,value)}
function label(text,control){const lab=el('label',text);lab.append(control);return lab}
function controls(){const n=state.drafts.size;
 $('preview').disabled=state.busy||!n||state.stale||!state.base;$('discard').disabled=state.busy||!n;$('reload').disabled=state.busy;$('project').disabled=state.busy;$('data-date').disabled=state.busy;
 $('commit-panel').hidden=!state.result;$('commit').disabled=state.busy||state.stale||!state.result||!n||!$('planner').value.trim()||!S.lasting;
 $('draft-count').textContent=String(n);$('draft-state').textContent=state.stale?'Store changed — reload':state.result?'Previewed; not saved':n?'Unreviewed draft':'Not saved to project';
 const editorPreview=$('editor-preview'),editorReset=$('editor-reset');if(editorPreview)editorPreview.disabled=$('preview').disabled;if(editorReset){editorReset.hidden=!state.drafts.has(state.selected);editorReset.disabled=state.busy;}
 $('editor').querySelectorAll('[data-edit]').forEach(e=>{e.disabled=state.busy||e.dataset.lock==='true'});
}
function resetResult(){state.result=null;$('after-finish').textContent='—';$('finish-delta').textContent='Preview to calculate';$('finish-delta').className='';$('affected').textContent='—';$('affected-detail').textContent='No draft forecast';$('impact').className='st-empty';$('impact').textContent=state.drafts.size?'Draft edits are staged locally. Preview the network before committing.':'Select an activity and edit dates or its predecessors. The project does not change until you commit a reviewed draft.';controls()}
function updateDraft(a,d,redraw=false){if(state.busy)return;if(changed(a,d))state.drafts.set(a.id,d);else state.drafts.delete(a.id);resetResult();drawList();if(redraw)drawEditor();msg('Draft only. Preview to calculate forecast impacts.')}
function drawList(){
 const box=$('activities'), filter=$('find').value.toLowerCase().trim().split(/\s+/).filter(Boolean), current=new Map((state.base?.rows||[]).map(r=>[r.id,r]));
 const rows=state.records.filter(a=>filter.every(w=>[a.id,a.name,a.crew,a.wbs].join(' ').toLowerCase().includes(w))&&
  (state.filter==='all'||state.filter==='critical'&&current.get(a.id)?.critical||state.filter==='draft'&&state.drafts.has(a.id)));
 $('count').textContent=rows.length+' / '+state.records.length;
 box.replaceChildren();for(const a of rows){const r=current.get(a.id),b=button('',()=>choose(a.id));b.dataset.activity=a.id;b.setAttribute('aria-pressed',String(a.id===state.selected));const nm=el('strong',(state.drafts.has(a.id)?'◆ ':'')+(a.name||a.id));const detail=el('small',(r?.critical?'● Critical · ':'')+(a.pct>=100?'Done · ':'')+(a.crew||'No crew')+' · '+(r?fmt(r.finish):'No forecast'));if(r?.critical)detail.className='st-dot';b.append(nm,detail);box.append(b)}if(!rows.length)box.append(el('p','No matching activities.','st-empty'));
}
function choose(id){if(state.busy)return;state.selected=id;context();drawList();drawEditor()}
function section(title){const s=el('section',undefined,'st-section');s.append(el('h3',title));return s}
function editControl(e,locked=false){e.dataset.edit='1';e.dataset.lock=String(locked);e.disabled=locked||state.busy;return e}
function drawEditor(){
 const box=$('editor');box.replaceChildren();const a=selection();if(!a){box.append(el('p','Choose an activity to inspect or edit.','st-empty'));return}
 const d=snapDraft(a),by=new Map(state.records.map(r=>[r.id,r])),r=state.base?.rows?.find(x=>x.id===a.id),done=Number(a.pct)>=100,started=Number(a.pct)>0,locked=done||started,milestone=a.start===a.finish&&!a.crew;
 const h=el('div',undefined,'st-ed-header'),title=el('div');title.append(el('h2',a.name||a.id),el('p',a.id+' · '+(a.crew||'No crew')+' · '+(a.wbs||'No WBS')));h.append(title);
 const actions=el('div',undefined,'st-ed-actions'),reset=button('Reset activity',()=>{state.drafts.delete(a.id);resetResult();drawList();drawEditor()}),topPreview=button('Preview draft',async()=>{await preview();$('results').scrollIntoView({block:'start',behavior:'instant'})},'st-primary');reset.id='editor-reset';topPreview.id='editor-preview';actions.append(reset,topPreview);h.append(actions);box.append(h,el('p',done?'Completed — locked.':started?'In progress — start and predecessor links locked.':milestone?'Milestone — one date, no duration.':'Edit stored planned dates and predecessor logic.','st-note'));
 const dates=section('Planned dates'), grid=el('div',undefined,'st-dates');for(const key of ['start','finish']){const input=editControl(el('input'),key==='start'?locked:done);input.type='date';input.value=d[key];input.id='edit-'+key;input.onchange=()=>{const next={...snapDraft(a),[key]:input.value};if(milestone){next.start=input.value;next.finish=input.value}updateDraft(a,next,milestone)};grid.append(label(key==='start'?'Planned start':'Planned finish',input))}dates.append(grid,el('p','Current forecast: '+fmt(r?.start)+' → '+fmt(r?.finish)+' · '+(r?.days??'—')+' workdays · Float '+(r?.float??'—')+' d. Baseline: '+fmt(a.bstart)+' → '+fmt(a.bfinish),'st-note'));box.append(dates);
 const rel=section('Predecessors'), rows=el('div',undefined,'st-relationships');
 for(const {id,type} of edges(d)){
  const row=el('div',undefined,'st-rel'),name=el('span',by.get(id)?.name||'Unresolved: '+id);name.append(el('small',id));const chooseType=editControl(el('select'),locked);chooseType.setAttribute('aria-label','Relationship for '+id);chooseType.append(selectOption('FS','FS'),selectOption('SS','SS'));chooseType.value=type;chooseType.onchange=()=>{const next={...snapDraft(a),after:snapDraft(a).after.filter(x=>x!==id),with:snapDraft(a).with.filter(x=>x!==id)};next[chooseType.value==='FS'?'after':'with'].push(id);updateDraft(a,next,true)};const remove=editControl(button('×',()=>{const old=snapDraft(a);updateDraft(a,{...old,after:old.after.filter(x=>x!==id),with:old.with.filter(x=>x!==id)},true)}),locked);remove.setAttribute('aria-label','Remove predecessor '+id);row.append(name,chooseType,remove);rows.append(row)
 }if(!rows.children.length)rows.append(el('p','No predecessors in this draft.','st-note'));rel.append(rows);
 const add=el('div',undefined,'st-add'),pick=editControl(el('select'),locked),type=editControl(el('select'),locked);pick.id='add-predecessor';type.id='add-type';pick.append(selectOption('','Choose activity…'));const used=new Set([...d.after,...d.with]);for(const record of [...state.records].sort((x,y)=>String(x.name).localeCompare(String(y.name))))if(record.id!==a.id&&!used.has(record.id))pick.append(selectOption(record.id,(record.name||record.id)+' · '+record.id));type.append(selectOption('FS','FS'),selectOption('SS','SS'));const addBtn=editControl(button('Add',()=>{if(!pick.value)return;const old=snapDraft(a),next={...old,after:[...old.after],with:[...old.with]};next[type.value==='FS'?'after':'with'].push(pick.value);updateDraft(a,next,true)}),locked);addBtn.id='add-link';add.append(label('Predecessor',pick),label('Type',type),addBtn);rel.append(add,el('p','FS = finish-to-start · SS = start-to-start. New circular logic is rejected before calculation.','st-note'));box.append(rel);
 const next=section('Successors'), links=el('div',undefined,'st-successors');for(const edge of following(allDraftRecords(),a.id)){links.append(button((by.get(edge.id)?.name||edge.id)+' · '+edge.type,()=>choose(edge.id)))}if(!links.children.length)links.append(el('p','No successors in the current draft.','st-note'));next.append(links);box.append(next);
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
 if(state.busy)return;state.busy=true;state.stale=false;state.base=null;state.drafts.clear();resetResult();controls();$('source').textContent='Reading shared SQLite records and calculating schedule…';msg('');
 try{
  const s=await snapshot();state.snapshot=s;const projects=s.db.projects||[];if(!projects.length)throw Error('No project records found.');
  if(!projects.some(p=>p.id===state.project))state.project=projects[0].id;
  $('project').replaceChildren(...projects.map(p=>selectOption(p.id,p.title||p.name||p.id)));$('project').value=state.project;
  state.records=(s.db.activities||[]).filter(a=>a.project===state.project);
  if(!state.records.length)throw Error('No activities in this project.');
  state.base=await forecast(s.db,state.project,state.date);if((state.base.rows||[]).length!==state.records.length)throw Error('Schedule did not return every project activity.');
  if(!state.records.some(a=>a.id===state.selected))state.selected=state.records.find(a=>Number(a.pct)<100)?.id||state.records[0].id;
  $('before-finish').textContent=fmt(state.base.finish);$('current-critical').textContent=(state.base.rows||[]).filter(r=>r.critical).length+' critical activities';$('source').textContent=state.records.length+' activities · '+(S.lasting?'SQLite project store':'Browser-local fallback; commit unavailable');$('work').hidden=false;context();drawList();drawEditor();msg('Draft changes are not saved to the project.');
 }catch(e){$('source').textContent='Schedule unavailable: '+e.message;$('work').hidden=true}
 finally{state.busy=false;controls();drawEditor()}
}
function drawImpact(result){
 const impact=$('impact');impact.className='';impact.replaceChildren();$('after-finish').textContent=fmt(result.finish1);$('finish-delta').textContent=result.delta===0?'Finish unchanged':(result.delta>0?'+':'')+result.delta+' calendar days';$('finish-delta').className=result.delta>0?'st-red':result.delta<0?'st-green':'';$('affected').textContent=String(result.impact.length);$('affected-detail').textContent=result.moved+' dates moved · '+result.criticalChanges+' critical status changes';$('commit-description').textContent=state.drafts.size+' reviewed activity edit'+(state.drafts.size===1?'':'s')+' · baseline and progress remain unchanged. The selected analysis data date is not written to the project.';
 const intro=el('div',undefined,'st-impact-head');intro.append(el('span','■ Current forecast','st-old-key'),el('span','■ Draft forecast','st-new-key'),el('span',result.critical0+' → '+result.critical1+' critical activities'));impact.append(intro);
 // Include directly edited activities even if an upstream hold leaves their forecast unaltered.
 const all=new Map(result.impact.map(r=>[r.id,r]));for(const id of state.drafts.keys())if(!all.has(id)){const before=state.base.rows.find(r=>r.id===id),after=result.plan.rows.find(r=>r.id===id);if(before&&after)all.set(id,{id,name:after.name,crew:after.crew,before,after,start:0,finish:0,float:0,critical:false})}
 const list=[...all.values()];if(!list.length){impact.append(el('p','No forecast dates, float or critical status changed.','st-empty'));return}
 // Use a single scale across every impacted activity. Each row shows exact dates, not just relative bars.
 const start=Math.min(...list.flatMap(r=>[day(r.before.start),day(r.after.start)])),end=Math.max(start+86400000,...list.flatMap(r=>[day(r.before.finish)+86400000,day(r.after.finish)+86400000])),span=end-start;
 const range=el('div',undefined,'st-impact-head');range.append(el('span',fmt(new Date(start).toISOString().slice(0,10))),el('span','→ '+fmt(new Date(end-86400000).toISOString().slice(0,10))));impact.append(range);
 for(const row of list){const div=el('div',undefined,'st-impact-row'),n=button((state.drafts.has(row.id)?'◆ ':'')+row.name,()=>{choose(row.id);$('editor').scrollIntoView({block:'nearest'})});n.append(el('small',row.id+' · '+(row.crew||'No crew')));const track=el('div',undefined,'st-track');for(const [kind,r] of [['old',row.before],['new',row.after]]){const bar=el('span',undefined,'st-bar '+kind+(kind==='new'&&row.finish>0?' late':''));bar.style.left=((day(r.start)-start)/span*100)+'%';bar.style.width=((day(r.finish)+86400000-day(r.start))/span*100)+'%';bar.title=fmt(r.start)+' – '+fmt(r.finish);track.append(bar)}const shifts=el('div',undefined,'st-shifts');shifts.append(el('small','Current '+fmt(row.before.start)+' → '+fmt(row.before.finish)),el('small','Draft '+fmt(row.after.start)+' → '+fmt(row.after.finish)),el('strong','Finish '+labelDelta(row.finish)+' · Float '+labelDelta(row.float),row.finish>0?'st-red':row.finish<0?'st-green':''));if(row.critical)shifts.append(el('span',row.after.critical?'Now critical':'No longer critical'));div.append(n,track,shifts);impact.append(div)}
}
async function preview(){
 if(state.busy||state.stale||!state.drafts.size)return;
 const result=validate(state.records,state.drafts);if(result.errors.length){resetResult();$('impact').className='st-empty st-red';$('impact').replaceChildren(...result.errors.map(s=>el('p',s)));msg('Correct draft logic before previewing.',true);return}
 state.busy=true;resetResult();controls();msg('Calculating the draft using the shared CPM engine…');$('impact').textContent='Recalculating forecast and criticality…';
 try{
  const replacement=new Map(result.records.map(r=>[r.id,r])),db={...state.snapshot.db,activities:(state.snapshot.db.activities||[]).map(r=>replacement.get(r.id)||r)};
  const plan=await forecast(db,state.project,state.date);const cmp=compare(state.base,plan);state.result={...cmp,plan,revision:state.snapshot.revision,puts:[...state.drafts.keys()].map(id=>['activities',id,replacement.get(id),state.snapshot.positions.get(id)])};drawImpact(state.result);msg(state.stale?'Project changed during preview. Reload before committing.':'Preview ready. No project records have changed.',state.stale)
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
$('find').oninput=drawList;for(const b of document.querySelectorAll('[data-filter]'))b.onclick=()=>{state.filter=b.dataset.filter;for(const x of document.querySelectorAll('[data-filter]'))x.setAttribute('aria-pressed',String(x===b));drawList()};
$('project').onchange=()=>{if(state.drafts.size&&!confirm('Discard this draft before switching projects?')){$('project').value=state.project;return}state.project=$('project').value;state.selected='';read()};
$('data-date').onchange=()=>{if(!Number.isFinite(day($('data-date').value))){$('data-date').value=state.date;return}if(state.drafts.size&&!confirm('Discard this draft before changing the analysis date?')){$('data-date').value=state.date;return}state.date=$('data-date').value;read()};
$('preview').onclick=preview;$('commit').onclick=commit;$('planner').oninput=controls;
$('discard').onclick=()=>{state.drafts.clear();resetResult();drawList();drawEditor();msg('Draft discarded. No project changes.')};$('reload').onclick=()=>{if(!state.drafts.size||confirm('Discard this draft and reload the latest project records?'))read()};
S.heard(changedKinds=>{if(!changedKinds.length)return;if(state.drafts.size||state.busy){state.stale=true;msg('Another project write was detected. Reload and review again before committing.',true);controls()}else read()});
read();
