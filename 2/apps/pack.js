// PACK reads and creates planned packages in the same SQLite project store.
// It never releases work or certifies readiness.
import * as St from '../host/store.js';
import {seedRows,past,PROJECT} from '../demo/demo.js';
import {TODAY} from '../demo/data.js';
import {sourceURL,filterRows,stateLabel,LABELS} from './pack-model.js';
import {setUnlockData,openUnlock} from './pack-unlock-view.js';
const $=s=>document.querySelector(s), esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const path=new URL(location.href), valid=(v,options,fallback)=>options.includes(v)?v:fallback;
let project=path.searchParams.get('project')||PROJECT, type=valid(path.searchParams.get('type'),['IWP','CWP','all'],'IWP'), filter=valid(path.searchParams.get('filter'),['all','hold','review','unmapped','complete','detail'],'all'), q=path.searchParams.get('q')||'';
let view=valid(path.searchParams.get('view'),['packages','unlock','jar'],'packages');
let pick=path.searchParams.get('show')||'', inspecting=!!pick, all=[], db={}, loading=false, queued=false, request=0, worker=null, serial=0, analysisId=0;
let createPending=path.searchParams.has('create');
const KINDS=['projects','activities','components','orgs',...Object.keys(LABELS)];
const filters=[['all','All'],['hold','Holds'],['review','Review'],['unmapped','Unmapped'],['complete','Complete'],['detail','Detail']];
const el={project:$('#project'),type:$('#type'),find:$('#find'),refresh:$('#refresh'),filters:$('#filters'),count:$('#count'),workspace:$('#workspace'),list:$('#list'),detail:$('#detail')};
el.type.value=type;el.find.value=q;
const fmt=d=>!d?'Not dated':/^\d{4}-\d{2}-\d{2}$/.test(d)?new Date(d+'T12:00:00Z').toLocaleDateString('en-CA',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}):String(d);
const recordLink=(kind,id)=>project===PROJECT?sourceURL(kind,id,{project}):'atlas.html?project='+encodeURIComponent(project)+'#rec='+encodeURIComponent(kind)+'/'+encodeURIComponent(id);
const dateRange=r=>r.start&&r.finish?`${fmt(r.start)} – ${fmt(r.finish)}`:r.start?fmt(r.start):r.finish?fmt(r.finish):'No linked dates';
const card=r=>`<button class="pack-row" type="button" data-package="${esc(r.id)}" aria-current="${r.id===pick}"><span><span class="pack-name">${esc(r.name||r.id)}</span><span class="pack-meta" style="display:block">${esc(r.type)} · ${esc(r.discipline||'Discipline not set')} · ${esc(r.owner||'Owner not set')}</span><span class="pack-meta" style="display:block">${esc(r.stored)} · ${esc(r.forecastStart?'Forecast '+fmt(r.forecastStart):r.start?'Planned '+fmt(r.start):r.planningStart?'Detail '+fmt(r.planningStart):'No start date')}</span></span><span class="pack-state ${r.state}">${esc(r.state==='hold'&&!r.complete?(r.holds.length?`${r.holds.length} hold${r.holds.length===1?'':'s'}`:'Stored hold'):stateLabel(r))}</span></button>`;
function saveURL(){const u=new URL(location.href);for(const [k,v] of Object.entries({project,type,filter,q,view:view==='packages'?'':view,show:view==='packages'&&inspecting?pick:''}))v?u.searchParams.set(k,v):u.searchParams.delete(k);history.replaceState(null,'',u)}
const recName=(kind,id)=>db[kind]?.find(r=>r.id===id)?.title||db[kind]?.find(r=>r.id===id)?.name||id;
const reference=(id)=>{const k=['components','requirements','wbs'].find(k=>db[k]?.some(r=>r.id===id));return k?`<a href="${esc(recordLink(k,id))}">${esc(id)}</a>`:esc(id)};
const holdRow=h=>`<li><span class="pack-meta"><span class="pack-kind">${esc(LABELS[h.kind]||h.kind)}</span>${esc(h.status)}${h.date?' · Clears / needed '+esc(fmt(h.date)):' · No clearance date stored'}</span><a href="${esc(recordLink(h.kind,h.id))}">${esc(h.title)}</a><span class="pack-meta">${esc(h.id)}${h.owner?' · '+esc(recName('orgs',h.owner)):''}</span>${h.activity.length?`<span class="pack-meta">Holds: ${h.activity.map(a=>`<a href="${esc(recordLink('activities',a.id))}">${esc(recName('activities',a.id))}</a>${a.via.length?' through '+a.via.map(reference).join(', '):''}`).join('; ')}</span>`:h.direct?'<span class="pack-meta">Direct package reference; no open activity link found.</span>':''}</li>`;
const activityRow=a=>`<li><a href="${esc(recordLink('activities',a.id))}">${esc(a.name||a.id)}</a><span class="pack-meta">${esc(a.id)} · ${esc('Planned '+dateRange(a))}${a.forecastStart?' · Forecast '+esc(dateRange({start:a.forecastStart,finish:a.forecastFinish})):''} · ${a.pct===''||a.pct==null?'Progress not specified':esc(a.pct)+'% stored progress'}</span></li>`;
function selection(r){
 if(!r){el.detail.innerHTML='<p>Select a package to inspect its constraints.</p>';return}
 const parent=all.find(p=>p.id===(r.parentCwp||r.parent)&&p.type==='CWP'), related=parent?.holds.filter(h=>!r.holds.some(x=>x.kind===h.kind&&x.id===h.id))||[];
 const facts=[['Stored status',r.stored],['Owner',r.owner||'Not assigned'],['Discipline',r.discipline||'Not set'],['Linked planned dates',dateRange(r)],['Forecast at '+fmt(TODAY),r.forecastStart?dateRange({start:r.forecastStart,finish:r.forecastFinish}):r.forecastError?'Unavailable':'No linked dates']];if(r.planningDetail)facts.push(['Detail planning window',dateRange({start:r.planningStart,finish:r.planningFinish})],['Detail baseline',dateRange({start:r.bstart,finish:r.bfinish})],['Detail estimated range',r.fastest+'–'+r.slowest+' workdays']);
 const summary=r.modelElementIds?.length?'Planned scope only. The existing schedule activities and parent holds remain context; the responsible owner must review release.':r.state==='detail'?'This is a workface planning breakdown with a linked master activity, not another CPM activity. No separate scope release or progress is certified.':r.state==='hold'?'At least one known hold is linked to this package, or its stored status is constrained.':r.state==='unmapped'?'No schedule activities currently reference this package or its descendants. Review the package-to-schedule mapping.':r.state==='complete'?'Marked complete in the WBS. This is stored status, not an independent completion check.':'No open holds are mapped by the current PATH rules and direct package references. Review readiness with the responsible owner.';
 el.detail.innerHTML=`<button class="pack-button pack-back" type="button" id="back">‹ Packages</button><div class="pack-trail">${esc(r.ancestry.join(' › '))}</div><div class="pack-identity"><span class="pack-id">${esc(r.id)}</span><span class="pack-state ${r.state}">${esc(stateLabel(r))}</span></div><h2>${esc(r.name||r.id)}</h2><p>${esc(summary)}</p>
  <dl class="pack-facts">${facts.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
  ${r.forecastError?`<p class="pack-meta">Forecast unavailable: ${esc(r.forecastError)}</p>`:''}
   ${r.modelElementIds?.length? `<p class="pack-meta">Curated model scope · ${r.modelElementIds.length} elements. <a href="site.html?project=${encodeURIComponent(project)}&show=${encodeURIComponent(r.id)}">View workface</a></p>`:''}
  ${r.notes?`<p><b>Package notes:</b> ${esc(r.notes)}</p>`:''}
  <div class="pack-actions"><a href="${esc(recordLink('wbs',r.id))}">${project===PROJECT?"Open in SCOPE":"Open in CORE"}</a><a href="stock.html?project=${encodeURIComponent(project)}&package=${encodeURIComponent(r.id)}">Materials &amp; kits</a>${project===PROJECT?`<a href="turnover-systems.html?project=${encodeURIComponent(project)}&package=${encodeURIComponent(r.id)}">System turnover</a><a href="quantity-progress.html?project=${encodeURIComponent(project)}&package=${encodeURIComponent(r.id)}">Quantity progress</a><a href="crew-capacity.html?project=${encodeURIComponent(project)}&package=${encodeURIComponent(r.id)}">Crew capacity</a>`: ''}${r.type==='IWP'?'<button type="button" class="pack-button" id="pack-export">Coordination CAD ZIP</button><span role="status" id="pack-export-status"></span>':''}${!r.modelElementIds?.length&&(!r.planningDetail||r.packageActs.length)?`<a href="../lab/rounds.html?project=${encodeURIComponent(project)}&show=${encodeURIComponent(r.id)}">Plan walkdown</a><a href="site-pack.html?project=${encodeURIComponent(project)}&show=${encodeURIComponent(r.id)}">Workface clashes</a>`:''}${parent?`<a href="?project=${encodeURIComponent(project)}&type=CWP&show=${encodeURIComponent(parent.id)}">Parent CWP</a>`:''}</div>
  ${r.modelElementIds?.length?`<h3>Schedule context · ${r.contextActivities?.length||0}</h3><p>Existing CPM activities are not duplicated or reassigned.</p><ul class="pack-links">${(r.contextActivities||[]).map(activityRow).join('')}</ul>${r.masterHolds?.length?`<details class="pack-context"><summary>Linked activity holds (context) · ${r.masterHolds.length}</summary><ul class="pack-links">${r.masterHolds.map(holdRow).join('')}</ul></details>`:''}`:r.planningDetail?`<h3>Linked master activity</h3>${r.controlRecord?`<p><a href="${esc(recordLink('activities',r.controlRecord.id))}">${esc(r.controlRecord.name||r.controlRecord.id)}</a><span class="pack-meta" style="display:block">Planned ${esc(dateRange(r.controlRecord))} · Master progress ${esc(r.controlRecord.pct)}%</span>${r.controlForecast?`<span class="pack-meta" style="display:block">Master forecast ${esc(dateRange(r.controlForecast))}</span>`:''}</p>`:'<p>Master activity not found. Review links before release.</p>'}<p class="pack-meta">Master dates do not independently predict this workface's readiness. Detail dates are allocated planning windows.</p>${r.masterHolds?.length?`<details class="pack-context"><summary>Master activity holds (context) · ${r.masterHolds.length}</summary><p>These affect the control activity, not necessarily this detail's exact workface.</p><ul class="pack-links">${r.masterHolds.map(holdRow).join('')}</ul></details>`:''}`:''}
  ${r.workDetailCount?`<details class="pack-context" open><summary>Work breakdown detail · ${r.workDetailCount}</summary><p>Child scope and planning ranges, tied to the existing master activities; budget and crew remain in their control accounts.</p><ul class="pack-links">${r.childDetails.map(d=>`<li><a href="${esc(recordLink('wbs',d.id))}">${esc(d.name)}</a><span class="pack-meta">${esc(d.type)} · ${esc(dateRange(d))}</span></li>`).join('')}</ul></details>`:''}
  <h3>Known holds · ${r.holds.length}</h3>${r.holds.length?`<ul class="pack-links">${r.holds.map(holdRow).join('')}</ul>`:'<p>No open hold is mapped to this package by these rules.</p>'}
  ${related.length?`<details class="pack-context"><summary>Parent CWP holds · ${related.length}</summary><p>These affect the parent package. They are context for this IWP, not automatically assigned to it.</p><ul class="pack-links">${related.map(holdRow).join('')}</ul></details>`:''}
  <h3>Linked schedule activities · ${r.packageActs.length}</h3>${r.packageActs.length?`<ul class="pack-links">${r.packageActs.map(activityRow).join('')}</ul>`:r.planningDetail?'<p>No independent CPM activity. See the linked master activity above.</p>':'<p>No independent CPM activity assigned. The linked schedule context above retains its existing WBS ownership.</p>'}
  <details class="pack-context"><summary>Review and source rules</summary><p>PATH’s canonical open-items, holds-work and needed-by rules are used for the unfinished activities mapped to the WBS. Direct open package references are also shown. Forecast dates use the same weekday calendar and current mapped holds as PATH. Planned dates are stored schedule inputs. Creation stores planned scope; no field here releases a hold or certifies readiness. An approved handoff is not yet implemented in PACK.</p></details>`;
}
function render(){
 const typed=filterRows(all,{type}), shown=filterRows(typed,{type,filter,q});
 if(!shown.some(r=>r.id===pick)){pick=shown[0]?.id||'';inspecting=false}
 el.filters.innerHTML=filters.map(([k,label])=>`<button type="button" data-filter="${k}" aria-pressed="${filter===k}">${label}${k==='all'?'':`<span class="pack-filter-number"> · ${typed.filter(r=>r.state===k).length}</span>`}</button>`).join('');
 el.count.textContent=`${shown.length} of ${typed.length} packages`;
 el.list.innerHTML=shown.length?shown.map(card).join(''):'<p>No matching packages. Change a filter or select a different project.</p>';
 el.workspace.classList.toggle('inspect',inspecting);
 el.list.setAttribute('aria-busy','false');selection(shown.find(r=>r.id===pick));saveURL();
}
function setView(next){
 view=next;for(const b of document.querySelectorAll('[data-pack-view]'))b.setAttribute('aria-pressed',String(b.dataset.packView===view));
 for(const n of document.querySelectorAll('.pack-only'))n.hidden=view!=='packages';
 $('#pack-unlock').hidden=view!=='unlock';$('#pack-job-jar').hidden=view!=='jar';
 $('.pack-toolbar').classList.toggle('pack-other-view',view!=='packages');
 if(view==='unlock')openUnlock();saveURL();
 document.dispatchEvent(new CustomEvent('pack-view-change',{detail:view}));
}
for(const b of document.querySelectorAll('[data-pack-view]'))b.addEventListener('click',()=>setView(b.dataset.packView));
function scenario(blockers){
 if(!worker||!analysisId)return Promise.reject(Error('Open the current project constraints first.'));
 const id=++serial,baseId=analysisId;
 return new Promise((resolve,reject)=>{
  const receive=e=>{if(e.data.id!==id)return;cleanup();if(e.data.error||analysisId!==baseId)reject(Error(e.data.error||'Project refreshed; test the current set again.'));else resolve(e.data)};
  const cleanup=()=>{clearTimeout(timer);worker?.removeEventListener('message',receive)};
  const timer=setTimeout(()=>{cleanup();reject(Error('Schedule scenario timed out.'))},25000);
  worker.addEventListener('message',receive);worker.postMessage({id,scenario:true,baseId,blockers});
 })
}
function calculate(data,p){
 if(!worker)worker=new Worker(new URL('./pack-worker.js',import.meta.url),{type:'module'});
 const id=++serial;
 return new Promise((resolve,reject)=>{
  const receive=e=>{if(e.data.id!==id)return;cleanup();e.data.error?reject(new Error(e.data.error)):(analysisId=id,resolve(e.data.rows))};
  const failed=e=>{cleanup();reject(new Error(e.message||'PACK rules worker failed'))};
  const timer=setTimeout(()=>{cleanup();worker?.terminate();worker=null;reject(new Error('Constraint analysis timed out'))},25000);
  const cleanup=()=>{clearTimeout(timer);worker?.removeEventListener('message',receive);worker?.removeEventListener('error',failed)};
  worker.addEventListener('message',receive);worker.addEventListener('error',failed);worker.postMessage({id,db:data,project:p,today:TODAY});
 })
}
async function read(){
 if(loading){queued=true;return}
 loading=true;el.refresh.disabled=true;el.list.setAttribute('aria-busy','true');el.count.textContent='Checking project data…';
 try{
  await St.idle();
  const empty=await St.query("select count(*) as n from records");
  if(!empty.length||!Number(empty[0].n)){const rows=seedRows({});await St.seed(rows,past(rows));await St.idle()}
  const rows=await St.query('select kind,data from records where kind in ('+KINDS.map(()=>'?').join(',')+') order by kind,pos',KINDS);
  const current={};for(const r of rows)(current[r.kind]||=[]).push(JSON.parse(r.data));db=current;
  const projects=db.projects||[];if(!projects.some(p=>p.id===project))project=projects.find(p=>p.id===PROJECT)?.id||projects[0]?.id||'';
  el.project.innerHTML=projects.map(p=>`<option value="${esc(p.id)}">${esc(p.title||p.name||p.id)}</option>`).join('');el.project.value=project;el.project.disabled=!projects.length;document.dispatchEvent(new CustomEvent('pack-project-change',{detail:project}));for(const a of document.querySelectorAll('.pack-foot a'))a.hidden=project!==PROJECT;
  const p=project, run=++request;
  if(!p){all=[];render();el.count.textContent='No projects in the store';return}
  const computed=await calculate(current,p);if(run!==request||project!==p){queued=true;return}all=computed;setUnlockData(all,db,p,TODAY,scenario);
  const selected=all.find(r=>r.id===pick);
  if(selected&&inspecting&&type!=='all'&&selected.type!==type){type=selected.type;el.type.value=type}
  render(); $('#pack-new').disabled=false; if(createPending){createPending=false;openCreate({cwa:path.searchParams.get('cwa')??undefined,elements:path.searchParams.getAll('element')});}
 }catch(e){all=[];pick='';inspecting=false;el.workspace.classList.remove('inspect');el.count.textContent='Could not read project constraints';el.list.innerHTML='<p>'+esc(e.message||'Could not open project records')+'. Try Refresh.</p>';el.list.setAttribute('aria-busy','false');selection(null)}
 finally{loading=false;el.refresh.disabled=false;if(queued){queued=false;read()}}
}
el.refresh.addEventListener('click',read);el.project.addEventListener('change',()=>{project=el.project.value;analysisId=0;setUnlockData([],{},project,TODAY,scenario);document.dispatchEvent(new CustomEvent('pack-project-change',{detail:project}));pick='';inspecting=false;all=[];el.workspace.classList.remove('inspect');el.list.innerHTML='<p>Loading the selected project…</p>';selection(null);read()});
el.type.addEventListener('change',()=>{type=el.type.value;pick='';inspecting=false;render()});
el.find.addEventListener('input',()=>{q=el.find.value;inspecting=false;render()});
el.filters.addEventListener('click',e=>{const b=e.target.closest('[data-filter]');if(!b)return;filter=b.dataset.filter;inspecting=false;render()});
el.list.addEventListener('click',e=>{const b=e.target.closest('[data-package]');if(!b)return;pick=b.dataset.package;inspecting=true;render();if(matchMedia('(max-width:760px)').matches){el.detail.scrollIntoView({block:'start'});el.detail.querySelector('#back')?.focus({preventScroll:true})}});
el.detail.addEventListener('click',async e=>{if(e.target.id==='pack-export'){const b=e.target,status=$('#pack-export-status');b.disabled=true;try{const {downloadIwpCad}=await import('./iwp-cad-export.js');const rows=await St.query("select kind,data from records where kind in ('model-elements','model-sites')");const data={...db};for(const r of rows)(data[r.kind]??=[]).push(JSON.parse(r.data));await downloadIwpCad(data,project,pick);status.textContent='Export prepared.'}catch(err){status.textContent=err.message}finally{b.disabled=false}return}if(e.target.id!=='back')return;inspecting=false;render();el.list.querySelector('[aria-current=true]')?.focus()});
let debounce;St.heard(kinds=>{if(!kinds.length||kinds.some(k=>KINDS.includes(k))){clearTimeout(debounce);debounce=setTimeout(read,150)}});
async function openCreate(opts={}){const {openCreator}=await import('./pack-create.js');await openCreator(project,{...opts,holds:Object.fromEntries(all.filter(r=>r.type==='CWP').map(r=>[r.id,r.holds]))},id=>{const u=new URL(location.href);for(const k of ['create','cwa','element'])u.searchParams.delete(k);history.replaceState(null,'',u);type='IWP';el.type.value=type;filter='all';q='';el.find.value='';pick=id;inspecting=true;setView('packages');read()})}
$('#pack-new').onclick=()=>openCreate({cwp:all.find(r=>r.id===pick&&r.type==='CWP')?.id});
setView(view);read();
