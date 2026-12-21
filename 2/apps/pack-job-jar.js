import * as Store from '../host/store.js';
import {whoOrAsk,me} from '../../engine/trust.js';
import {TODAY} from '../demo/data.js';
import {seedRows,past,PROJECT} from '../demo/demo.js';
import {recordURL} from '../host/core-directory.js';
import {KIND,CATEGORIES,dayKey,crewOptions,rowsFor,filtered,transition,customJob,blocker} from './pack-job-jar-model.js';
const panel=document.querySelector('#pack-job-jar');
const asOf=TODAY; // Harbour Island schedule and permit dates use the demonstration's planning date.
const kinds=['projects','activities','wbs','requirements','permits','rfis','submittals','issues','commitments','inventory',KIND,'lessons'];
const $=s=>panel.querySelector(s), h=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
let project='',crew='',category='',minutes=30,status='Available',snapshot=null,run=0,busy=false,opened=false,pending=null;
const clock=()=>dayKey();
const message=s=>{$('#jar-message').textContent=s;};
async function readData(p){
 await Store.idle();
 if(p===PROJECT&&!(await Store.query('select 1 from records limit 1')).length){const rows=seedRows({});await Store.seed(rows,past(rows));await Store.idle();}
 const rows=await Store.query('select kind,id,data,pos,(select coalesce(max(n),0) from changes) revision from records where kind in ('+kinds.map(()=>'?').join(',')+") and (json_extract(data,'$.project')=? or kind='projects' and id=?) order by kind,pos",[...kinds,p,p]);
 const data={},positions={};for(const r of rows){(data[r.kind]??=[]).push(JSON.parse(r.data));positions[r.kind+'|'+r.id]=r.pos;}
 const rev=rows[0]?.revision;
 if(!data.projects?.some(r=>r.id===p))throw Error('Select an existing project.');
 return {data,positions,rev};
}
function buttonFilter(){for(const x of panel.querySelectorAll('[data-jar-minutes]'))x.setAttribute('aria-pressed',String(Number(x.dataset.jarMinutes)===minutes));for(const x of panel.querySelectorAll('[data-jar-status]'))x.setAttribute('aria-pressed',String(x.dataset.jarStatus===status));}
function shell(){
 panel.innerHTML=`<header class="jar-head"><div><span class="pack-kicker">Flexible execution packages</span><h2><img src="flex-mark.svg" width="48" height="48" alt=""> Flexible crew work</h2><p>Unexpected gap? Pick a useful crew task that can stop when production is ready.</p></div><button type="button" class="pack-button" id="jar-new">＋ Add task</button></header>
 <div class="jar-intro" id="jar-intro"><div class="jar-motion"><span class="jar-held">WORKFACE HELD <i>●</i></span><img src="flex-mark.svg" alt="" width="66" height="66"><span class="jar-pop pop-one">15m · Lesson</span><span class="jar-pop pop-two">20m · Tools</span><span class="jar-pop pop-three">30m · Training</span></div><div><strong>Keep the hold. Keep the crew productive.</strong><p>Useful, interruptible extras. Never a workaround to a hold.</p></div><button type="button" id="jar-skip" class="pack-button">Skip</button></div><div class="jar-filters"><label>Crew<select id="jar-crew" aria-label="Crew"></select></label><fieldset><legend>Time available</legend><div class="jar-chips">${[15,30,60,120,480].map(n=>`<button type="button" data-jar-minutes="${n}">${n===480?'Any':n+' min'}</button>`).join('')}</div></fieldset><label>Category<select id="jar-category"><option value="">All categories</option>${CATEGORIES.map(c=>`<option>${h(c)}</option>`).join('')}</select></label></div>
 <div class="jar-states jar-chips" aria-label="Task status">${[['Available','Available'],['Claimed','Claimed'],['Done','Done'],['all','All']].map(([s,l])=>`<button type="button" data-jar-status="${s}">${l} <span data-jar-count="${s}"></span></button>`).join('')}</div>
 <p class="jar-safety"><strong>Support work only.</strong> No package release, permits, production progress or training certification. Confirm appropriate supervision, time and safe designated area before starting. Breaks and mandatory training come first.</p><p id="jar-message" role="status" aria-live="polite"></p><div id="jar-list" class="jar-list" aria-label="Crew tasks"></div>
 <dialog id="jar-dialog" aria-labelledby="jar-dialog-title"><form id="jar-form"><header><h3 id="jar-dialog-title"></h3><button type="button" class="pack-button" id="jar-close">Close</button></header><div id="jar-form-body"></div><p id="jar-form-error" role="alert"></p><button class="pack-button jar-primary" type="submit" id="jar-submit">Save</button></form></dialog>`;
 $('#jar-crew').onchange=e=>{crew=e.target.value;render()};
 $('#jar-category').onchange=e=>{category=e.target.value;render()};
 $('#jar-new').onclick=openNew;
 $('#jar-skip').onclick=()=>{const a=$('#jar-intro');a.classList.remove('jar-playing');a.hidden=true;};
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){$('#jar-intro').classList.add('jar-playing');setTimeout(()=>{const a=$('#jar-intro');if(a&&!a.hidden){a.classList.remove('jar-playing');$('#jar-skip').textContent='Dismiss';}},5400);}else $('#jar-skip').textContent='Dismiss';
 $('#jar-close').onclick=()=>$('#jar-dialog').close();
 $('#jar-dialog').addEventListener('close',()=>{pending=null});
 $('#jar-form').onsubmit=submit;
 panel.addEventListener('click',e=>{
  if(e.target.closest('[data-jar-minutes]')){minutes=Number(e.target.closest('[data-jar-minutes]').dataset.jarMinutes);render();}
  else if(e.target.closest('[data-jar-status]')){status=e.target.closest('[data-jar-status]').dataset.jarStatus;render();}
  else if(e.target.closest('[data-jar-action]')){const b=e.target.closest('[data-jar-action]');openAction(b.dataset.jarId,b.dataset.jarAction)}
 });
 buttonFilter();
}
function render(){
 if(!snapshot)return;
 const cs=crewOptions(snapshot.data,project,asOf);
 if(!cs.some(c=>c.name===crew))crew=cs[0]?.name||'';
 $('#jar-crew').innerHTML=cs.map(c=>`<option value="${h(c.name)}">${h(c.name)}</option>`).join('');
 $('#jar-crew').value=crew;$('#jar-new').disabled=!crew||busy;
 const rows=rowsFor(snapshot.data,project,clock(),asOf), own=rows.filter(r=>r.crew===crew);
 for(const s of ['Available','Claimed','Done','all'])panel.querySelector('[data-jar-count="'+s+'"]').textContent=own.filter(r=>(s==='all'||r.status===s)&&(!category||r.category===category)&&(r.status!=='Available'||r.minutes<=minutes)&&!(s==='Available'&&blocker(r,snapshot.data,asOf))).length;
 buttonFilter();
 const shown=filtered(rows,{crew,minutes,category,status},snapshot.data,asOf).filter(r=>crew&&r.crew===crew);
 const fmt=r=>`<article class="jar-card"><div class="jar-card-top"><span class="jar-badge">${h(r.category)}</span><span class="jar-duration">${h(r.minutes)} min</span></div><h3>${h(r.title)}</h3><p>${h(r.description)}</p><p class="jar-context">${r.example?'Fictional recurring example':'Crew-added support task'} · ${h(r.day)}<br>Context: <a href="${h(recordURL('wbs',r.scope,{project}))}">${h(r.scopeName||r.scope)}</a> · <a href="${h(recordURL('activities',r.activity,{project}))}">Crew activity</a></p>${r.blocked?`<p class="jar-warning">Blocked: ${h(r.blocked)}</p>`:''}${r.status==='Claimed'?`<p class="jar-attribution">Claimed by ${h(r.claimedBy)}</p>`:r.status==='Done'?`<p class="jar-attribution">Completed by ${h(r.completedBy)}${r.note?' · '+h(r.note):''}</p>`:''}<div class="jar-card-actions">${r.status==='Available'&&!r.blocked?act(r,'Claim','Claim task'):r.status==='Claimed'&&me()===r.claimedBy?act(r,'Complete','Complete')+act(r,'Return','Return to jar'):''}${r.status==='Claimed'&&me()!==r.claimedBy?'<small>Only the named claimant can complete or return.</small>':''}</div></article>`;
 const act=(r,a,label)=>`<button type="button" class="pack-button ${a==='Return'?'':'jar-primary'}" data-jar-action="${a}" data-jar-id="${h(r.id)}" ${busy?'disabled':''}>${label}</button>`;
 $('#jar-list').innerHTML=shown.length?shown.map(fmt).join(''):`<div class="jar-empty">${crew?'No matching crew tasks. Try more time, another category or All.':'No remaining activities with assigned crews for this project.'}</div>`;
}
async function refresh(p){
 if(!p)return;const token=++run;project=p;message('Loading crew tasks…');
 try{const next=await readData(p);if(token!==run)return;snapshot=next;render();message(Store.lasting?'':'Storage is not shared persistently across tabs on this device.');}
 catch(e){if(token===run){snapshot=null;$('#jar-list').textContent='';message('Cannot open job jar: '+e.message)}}
}
function dialog(title,body,label,action){$('#jar-dialog-title').textContent=title;$('#jar-form-body').innerHTML=body;$('#jar-submit').textContent=label;$('#jar-form-error').textContent='';pending=action;$('#jar-dialog').showModal()}
const confirmBox='<label class="jar-check"><input id="jar-confirm" type="checkbox" required> The supervisor agrees this fits the available time and designated safe support area; required training, permits and conditions are satisfied. No workface release is implied.</label>';
function openAction(id,action){
 const r=rowsFor(snapshot.data,project,clock(),asOf).find(r=>r.id===id);if(!r)return;
 const note=action==='Complete'?`<label>${r.category==='Lessons learned'?'What happened':'What was done (optional)'}<textarea id="jar-note" rows="3" maxlength="1000" ${r.category==='Lessons learned'?'required':''}></textarea></label>`:'';
 const recommendation=action==='Complete'&&r.category==='Lessons learned'?'<label>What should change (draft recommendation)<textarea id="jar-learned" rows="3" maxlength="1000" required></textarea></label>':'';
 dialog(action+' · '+r.title,`<p>${h(r.description)}</p>${note}${recommendation}${action==='Return'?'<p>Return the unfinished task to the available queue.</p>':confirmBox}`,action==='Claim'?'Claim task':action==='Complete'?'Save completion':'Return task',{id,action,project,rev:snapshot.rev});
}
function openNew(){
 dialog('Add flexible support work',`<label>Task<input id="jar-title" maxlength="140" required></label><label>Category<select id="jar-new-category">${CATEGORIES.map(c=>`<option>${h(c)}</option>`).join('')}</select></label><label>Minutes<input id="jar-new-minutes" type="number" min="5" max="480" step="1" value="30" required></label><label>Safe support-area instructions<textarea id="jar-description" rows="3" maxlength="600" placeholder="Describe where and what can be done without releasing a workface" required></textarea></label>${confirmBox}`,'Add to crew jar',{action:'New',project,crew,rev:snapshot.rev});
}
async function submit(e){
 e.preventDefault();if(busy||!pending)return;
 const p={...pending},b=$('#jar-submit');
 try{
  const who=whoOrAsk('to save this FLEX task');if(!who)return;
  busy=true;b.disabled=true;
  // The exact revision reviewed remains authoritative; no automatic retry on concurrent edits.
  const current=await readData(p.project);
  if(p.project!==project||current.rev!==p.rev)throw Error('Project records changed since you opened the task. Close and reopen it.');
  const at=new Date().toISOString(),confirmed=!!$('#jar-confirm')?.checked;if($('#jar-learned')&&!$('#jar-learned').value.trim())throw Error('Add a draft recommendation.');
  let row;
  if(p.action==='New'){
   if(!confirmed)throw Error('Confirm safe support conditions.');
   const context=crewOptions(current.data,p.project,asOf).find(c=>c.name===p.crew);
   row=customJob({project:p.project,crew:p.crew,context,category:$('#jar-new-category').value,title:$('#jar-title').value,minutes:Number($('#jar-new-minutes').value),description:$('#jar-description').value,day:clock(),id:'flex-user-'+crypto.randomUUID(),who});
   if(blocker(row,current.data,asOf))throw Error('Task prerequisites changed.');
  }else{
   const source=rowsFor(current.data,p.project,clock(),asOf).find(r=>r.id===p.id);
   if(!source)throw Error('Task no longer exists for this crew / day.');
   row=transition(source,p.action,who,at,current.data,asOf,{confirmed,note:$('#jar-note')?.value||''});
  }
  const oldPos=current.positions[KIND+'|'+row.id],pos=oldPos??Math.max(-1,...Object.entries(current.positions).filter(([k])=>k.startsWith(KIND+'|')).map(([,v])=>v))+1;
  const puts=[[KIND,row.id,row,pos]];
  if(p.action==='Complete'&&row.category==='Lessons learned'){
   const lesson={id:'lesson-flex-'+crypto.randomUUID(),project:p.project,title:row.title+' · '+row.crew,happened:row.note,learned:$('#jar-learned').value.trim(),category:'Planning',applied:'',links:row.id+', '+row.scope+', '+row.activity,owner:who,status:'Draft',draft:true};
   puts.push(['lessons',lesson.id,lesson,Math.max(-1,...Object.entries(current.positions).filter(([k])=>k.startsWith('lessons|')).map(([,v])=>v))+1]);row.lesson=lesson.id;
  }
  const n=await Store.guardedWrite(puts,current.rev,who);
  if(n!==puts.length)throw Error('Saved task count did not match.');
  $('#jar-dialog').close();
  status=row.status;
  await refresh(project);message(p.action==='Complete'?(row.lesson?'Completed; draft lesson added to CORE for review.':'Completion saved; production status unchanged.'):p.action==='Claim'?'Claim saved. Production readiness remains unchanged.':'Task available in crew jar.');
 }catch(err){$('#jar-form-error').textContent=err.message}
 finally{busy=false;b.disabled=false;render()}
}
function enter(){if(!panel)return;if(!opened){shell();opened=true;}const selected=document.querySelector('#project')?.value;refresh(selected&&selected!=='Opening project…'?selected:new URL(location.href).searchParams.get('project')||'harbour-island')}
if(panel){document.addEventListener('pack-view-change',e=>{if(e.detail==='jar')enter()});document.addEventListener('pack-project-change',e=>{if(!panel.hidden){if(project!==e.detail)crew='';refresh(e.detail)}});let debounce;Store.heard(ks=>{if(!panel.hidden&&opened&&(!ks.length||ks.some(k=>kinds.includes(k)))){clearTimeout(debounce);debounce=setTimeout(()=>refresh(project),200)}});if(!panel.hidden)enter();}
