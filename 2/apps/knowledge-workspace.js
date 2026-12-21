import * as S from '../host/store.js';
import {me} from '../../engine/trust.js';
import {seedRows,past,PROJECT} from '../demo/demo.js';
import {TODAY} from '../demo/data.js';
import {ASSUMPTION_STATES,LESSON_CATEGORIES,clean,name,isDay,ids,recordLinks,externalLink,addLink,unlink,directoryOf,association,timing,assumptionGaps,assumptionStats,assumptionRows,lessonRows,lessonStats,lessonDisposition,lessonMatches,assumptionChange,lessonChange,APPLICATION_KINDS,relatedActions,makeAction,recordApplication} from './knowledge-workspace-model.js';
const $=id=>document.getElementById(id),p=new URLSearchParams(location.search);
const initial=(p.get('view')||p.get('kind'))==='lessons'?'lessons':'assumptions';
const QUEUE=[['all','All assumptions'],['open','Open review'],['overdue','Overdue'],['soon','Due within 14 days'],['undated','No verification date'],['gaps','Missing review fields'],['validated','Validated'],['invalidated','Invalidated']];
const LEARNING=[['all','All lessons'],['proposed','Proposed / unverified'],['note','Application note'],['feedback','Outcome noted'],['none','No application note']];
const DISPOSITION={proposed:'Proposed / unverified',note:'Application note',feedback:'Outcome noted',none:'Not recorded'};
const TIMING={overdue:'Overdue',today:'Due today',soon:'Due soon',undated:'No date',upcoming:'Open',validated:'Validated',invalidated:'Invalidated',unknown:'Unclassified'};
const state={view:initial,project:p.get('project')==='ALL'?'':(p.get('project')??(initial==='assumptions'?PROJECT:'')),selected:p.get('show')||p.get('id')||'',today:isDay(p.get('date'))?p.get('date'):TODAY,focus:p.has('show')||p.has('id')?'all':initial==='assumptions'?'open':'all',query:'',secondary:'',all:[],byKind:new Map(),dir:directoryOf([]),revision:0,busy:false,stale:false,dirty:false,followDrafts:new Set(),newRecord:false,mobileDetail:!!(p.get('show')||p.get('id')),explicitSelection:!!(p.get('show')||p.get('id')),page:0,rows:[],target:null,discoveryTarget:null};
const SIZE=16;
const el=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x};
const button=(text,fn,cls)=>{const b=el('button',text,cls);b.type='button';b.onclick=fn;return b};
const link=(text,href)=>{const a=el('a',text);a.href=href;return a};
const option=(label,value)=>new Option(label,value);
const label=(caption,control,cls)=>{const d=el('label',caption,cls);control.setAttribute('aria-label',caption);d.append(control);return d};
const input=(type,v='',placeholder='')=>Object.assign(el('input'),{type,value:v??'',placeholder});
const textarea=(v='',placeholder='')=>Object.assign(el('textarea'),{value:v??'',placeholder,rows:3});
const select=(choices,value)=>{const s=el('select');s.append(...choices.map(([v,label])=>option(label,v)));s.value=value;return s};
const formatDate=v=>isDay(v)?new Intl.DateTimeFormat('en-CA',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}).format(new Date(v)):'No date';
const chip=(text,type='')=>el('span',text,'kw-chip '+type);
const scope=r=>r.project||'@shared';
function msg(s,error=false){$('notice').textContent=s;$('notice').classList.toggle('kw-error',error)}
function projectName(id){return id==='@shared'||!id?'Shared / no project':name(state.byKind.get('projects')?.find(x=>x.id===id)?.r||{id})}
function generic(kind,id){const q=new URLSearchParams({kind,id});return 'core-record.html?'+q}
function selfLink(kind,id){const q=new URLSearchParams({view:kind,show:id});return 'knowledge-workspace.html?'+q}
function recordHref(row){return ['assumptions','lessons'].includes(row.kind)?selfLink(row.kind,row.id):generic(row.kind,row.id)}
function context(){
 const q=new URLSearchParams({view:state.view});if(state.project)q.set('project',state.project);if(state.selected&&!state.newRecord&&state.explicitSelection)q.set('show',state.selected);if(state.today!==TODAY)q.set('date',state.today);history.replaceState(null,'',location.pathname+'?'+q);
 $('register-link').href=state.view+'.html?generic=1';document.title=(state.view==='assumptions'?'Assumption review':'Lessons & application')+' · TaskIAP';
}
function layout(){ $('knowledge').classList.toggle('kw-mobile-detail',state.mobileDetail) }
function showList(){state.mobileDetail=false;state.explicitSelection=false;layout();context();$('knowledge').scrollIntoView({block:'start',behavior:'instant'})}
function canDiscard(){if(!state.dirty&&!state.followDrafts.size)return true;return confirm('Discard the unsaved changes to this record?')}
function clearDrafts(){state.dirty=false;state.followDrafts.clear()}
function bindFollow(form){const changed=()=>state.followDrafts.add(form);form.addEventListener('input',changed);form.addEventListener('change',changed)}
function busy(v){state.busy=v;$('workspace').inert=v;$('reload').disabled=v;$('project').disabled=v;$('asof').disabled=v;$('actor').disabled=v}
function selectedRow(){return state.byKind.get(state.view)?.find(x=>x.id===state.selected)||null}
function section(root,title){const s=el('section',undefined,'kw-section');s.append(el('h3',title));root.append(s);return s}
function compactRecord(x){
 const r=JSON.parse(x.data);
 return {kind:x.kind,id:x.id,pos:Number(x.pos),r,search:[x.id,name(r),x.kind,r.project,r.status].join(' ').toLowerCase()};
}
function populateScope(){
 const projects=(state.byKind.get('projects')||[]).map(x=>[x.id,name(x.r)]).sort((a,b)=>a[1].localeCompare(b[1]));
 // Preserve scopes that genuinely occur in imported records even if the project row is missing.
 for(const x of state.byKind.get(state.view)||[])if(x.r.project&&!projects.some(a=>a[0]===x.r.project))projects.push([x.r.project,x.r.project+' (project not in register)']);
 const choices=[['',state.view==='assumptions'?'All projects':'All source projects'],['@shared','Shared / no project'],...projects];
 $('project').replaceChildren(...choices.map(([v,t])=>option(t,v)));if(!choices.some(([v])=>v===state.project))state.project='';
 $('project').value=state.project;
}
function scoped(){return (state.byKind.get(state.view)||[]).filter(x=>!state.project||scope(x.r)===state.project)}
function refreshFilters(){
 const isAssumption=state.view==='assumptions';
 $('title').textContent=isAssumption?'Assumption review':'Lessons & application';
 $('subtitle').textContent=isAssumption?'Test planning premises before they become expensive surprises.':'Find what changed, apply it to a specific piece of work, and come back with the result.';
 $('project-caption').textContent=isAssumption?'Project':'Source project';
 $('secondary-wrap').firstChild.textContent=isAssumption?'Owner':'Category';
 const key=isAssumption?'owner':'category',values=[...new Set(scoped().map(x=>clean(x.r[key])).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
 $('secondary').replaceChildren(option(isAssumption?'All owners':'All categories',''),...values.map(v=>option(v,v)));
 if(!values.includes(state.secondary))state.secondary='';$('secondary').value=state.secondary;
 const f=isAssumption?QUEUE:LEARNING;if(!f.some(([v])=>v===state.focus))state.focus='all';
 $('focus').replaceChildren(...f.map(([v,t])=>option(t,v)));$('focus').value=state.focus;
 $('query').value=state.query;$('query').placeholder=isAssumption?'Assumption, basis, owner, link…':'Lesson, incident, practice, project…';
 $('new').textContent=isAssumption?'New assumption':'Capture lesson';
 $('footer-note').textContent=isAssumption?'A recorded disposition is the review decision, not automatic engineering acceptance.':'An application note or reported result is not independent verification.';
 for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',String(b.dataset.view===state.view));
 $('discovery').hidden=isAssumption;context();
}
function drawSummary(){
 const a=state.view==='assumptions',base=scoped(),s=a?assumptionStats(base,state.today):lessonStats(base);
 const cells=a?[['all',s.total,'All'],['open',s.open,'Open'],['overdue',s.overdue,'Overdue'],['soon',s.soon,'Due 14 d'],['undated',s.undated,'No date'],['gaps',s.gaps,'Missing inputs'],['validated',s.validated,'Validated'],['invalidated',s.invalidated,'Invalidated']]:[['all',s.total,'All lessons'],['proposed',s.proposed,'Proposed / unverified'],['note',s.note,'Application note'],['feedback',s.feedback,'Outcome noted'],['none',s.none,'No note']];
 $('summary').replaceChildren(...cells.map(([key,count,text])=>{const b=button('',()=>{state.focus=key;state.page=0;$('focus').value=key;drawRows()});b.setAttribute('aria-pressed',String(key===state.focus));if(['overdue','invalidated','gaps'].includes(key)&&count)b.className='kw-alert';b.append(el('b',String(count)),el('small',text));return b}));
}
function rowButton(x,shared){
 const r=x.r,assumption=state.view==='assumptions';const b=button('',()=>choose(x.id,true),'kw-row');b.dataset.record=x.id;b.dataset.recordKind=x.kind;b.dataset.recordId=x.id;b.setAttribute('aria-pressed',String(state.selected===x.id&&!state.newRecord));
 b.append(el('span',name(r),'kw-row-title'));
 const t=assumption?timing(r,state.today):lessonDisposition(r);
 b.append(chip(assumption?TIMING[t]:DISPOSITION[t],['overdue','invalidated'].includes(t)?'alert':['validated','feedback'].includes(t)?'good':['undated','proposed','soon','today'].includes(t)?'warn':''));
 if(assumption){
  const gaps=assumptionGaps(r),n=association(x,state.dir).length;
  b.append(el('span',[r.owner||'Unassigned',formatDate(r.verify),n+' link'+(n===1?'':'s'),gaps.length?gaps.length+' missing':''].filter(Boolean).join(' · '),'kw-row-meta'));
  if(r.ifwrong)b.append(el('span','If wrong: '+String(r.ifwrong).slice(0,120)+(String(r.ifwrong).length>120?'…':''),'kw-row-meta'));
 }else{
  b.append(el('span',[r.category||'Uncategorised',projectName(r.project),relatedActions(r,state.dir).filter(x=>x.r.status==='Open').length+' open follow-up(s)'].join(' · '),'kw-row-meta'));
  if(shared?.length)b.append(el('span','Shared terms: '+shared.join(', '),'kw-row-meta'));
 }return b;
}
function drawRows(){
 drawSummary();const a=state.view==='assumptions';const base=scoped();
 let records=a?assumptionRows(base,{focus:state.focus,owner:state.secondary,query:state.query,today:state.today}):lessonRows(base,{focus:state.focus,category:state.secondary,query:state.query});
 const shared=new Map();
 if(!a&&state.discoveryTarget){const matches=lessonMatches(records,state.discoveryTarget,records.length);records=matches.map(x=>x.row);for(const x of matches)shared.set(x.row.id,x.shared)}
 state.rows=records;const pages=Math.max(1,Math.ceil(records.length/SIZE));state.page=Math.min(state.page,pages-1);const start=state.page*SIZE,end=Math.min(records.length,start+SIZE);
 $('count').textContent=records.length?(start+1)+'–'+end+' of '+records.length+' matching':'No matching records';
 $('prev').disabled=state.page<=0;$('next').disabled=state.page>=pages-1;
 $('rows').replaceChildren(...records.slice(start,end).map(x=>rowButton(x,shared.get(x.id))));
 if(!records.length)$('rows').append(el('p','No matches. Clear the queue, search or work-record filter.','kw-empty'));
}
function revealSelected(){const idx=state.rows.findIndex(x=>x.id===state.selected);if(idx>=0){state.page=Math.floor(idx/SIZE);drawRows()}}
function choose(id,scroll=false){
 if(state.selected===id&&!state.newRecord){state.mobileDetail=true;state.explicitSelection=true;layout();context();if(scroll&&innerWidth<=930)$('knowledge').scrollIntoView({block:'start',behavior:'instant'});return}
 if(!canDiscard())return;state.selected=id;state.newRecord=false;clearDrafts();state.mobileDetail=true;state.explicitSelection=true;state.target=state.discoveryTarget;layout();context();drawRows();drawDetail();
 if(scroll&&innerWidth<=930)$('knowledge').scrollIntoView({block:'start',behavior:'instant'});
}
function bindDirty(form){form.addEventListener('input',()=>{state.dirty=true});form.addEventListener('change',()=>{state.dirty=true})}
function projectField(r){
 const list=(state.byKind.get('projects')||[]).map(x=>[x.id,name(x.r)]);return select([['','Select project'],...list,['@shared','Shared / no project']],r.project||state.project||'');
}
function facts(root,heading,note){
 root.append(el('h3',heading),el('p',note||'Not entered.','kw-note'));
}
function recordHead(root,x,r){
 const h=el('div',undefined,'kw-record-head'),names=el('div'),links=el('div',undefined,'kw-links');
 names.append(el('p',state.newRecord?'NEW RECORD':state.view==='assumptions'?'ASSUMPTION':'LESSON','kw-kicker'),el('h2',state.newRecord?(state.view==='assumptions'?'Capture assumption':'Capture lesson'):name(r)));
 if(!state.newRecord)names.append(el('p',projectName(r.project)+' · '+r.id,'kw-muted'));
 if(!state.newRecord)links.append(link('All fields in CORE',generic(x.kind,x.id)),link('Register detail',state.view+'.html?generic=1&show='+encodeURIComponent(x.id)));
 else links.append(button('Cancel',()=>{if(canDiscard()){state.newRecord=false;clearDrafts();state.selected='';showList();drawDetail()}}));
 h.append(names,links);root.append(button('Back to records',showList,'kw-mobile-back'),h);
}
function recordForm(root,x,r){
 const a=state.view==='assumptions',form=el('form',undefined,'kw-form'),title=input('text',r.title),project=state.newRecord?projectField(r):null;
 title.maxLength=240;title.required=true;
 form.append(label(a?'Assumption':'Lesson',title,'kw-span'));if(project)form.append(label('Project',project,'kw-span'));
 let readDraft;
 if(a){
  const basis=textarea(r.basis),owner=input('text',r.owner),verify=input('date',r.verify),impact=textarea(r.ifwrong),status=select(ASSUMPTION_STATES.map(v=>[v,v]),r.status||'Open'),review=textarea('','Required when disposition changes, or a closed assumption is materially revised.');
  form.append(label('Basis / supporting facts',basis,'kw-span'),label('Accountable owner',owner),label('Verify by',verify),label('Consequence if wrong',impact,'kw-span'),label('Disposition',status),el('p','The person named above makes the decision. A deadline or linked file alone does not validate an assumption.','kw-muted'));
  form.append(label('Review reason / verification result',review,'kw-span'));
  if(r.made)form.append(el('p','Raised '+formatDate(r.made),'kw-muted'));
  if(r.reviewNote||r.reviewedBy||r.reviewedOn){const note=el('p',([r.reviewedOn,r.reviewedBy].filter(Boolean).join(' · ')+'\n'+(r.reviewNote||'No reason stored.')).trim(),'kw-validation kw-span');form.append(note)}
  else if(!state.newRecord&&r.status!=='Open')form.append(el('p','A disposition is already stored. No reviewer narrative was supplied in the source record.','kw-muted kw-span'));
  const gaps=assumptionGaps(r);if(gaps.length&&!state.newRecord)form.append(el('p','Review gaps: '+gaps.join(', '),'kw-validation warn kw-span'));
  readDraft=()=>({title:title.value,basis:basis.value,owner:owner.value,verify:verify.value,ifwrong:impact.value,status:status.value,reviewNote:review.value});
 }else{
  const categories=[...new Set([...LESSON_CATEGORIES,r.category].filter(Boolean))],cat=select([['','Select category'],...categories.map(v=>[v,v])],r.category||''),happened=textarea(r.happened),learned=textarea(r.learned);
  form.append(label('Category',cat,'kw-span'),label('What happened',happened,'kw-span'),label('What we do differently now',learned,'kw-span'));
  readDraft=()=>({title:title.value,category:cat.value,happened:happened.value,learned:learned.value});
 }
 const buttons=el('div',undefined,'kw-row-actions'),reset=button('Reset',()=>{if(canDiscard()){clearDrafts();drawDetail()}}),save=button(state.newRecord?'Create record':'Save reviewed changes',null,'kw-primary');save.type='submit';buttons.append(reset,save);form.append(buttons);root.append(form);bindDirty(form);
 form.onsubmit=e=>{
  e.preventDefault();if(state.followDrafts.size&&!confirm('Discard the unsaved follow-up or application entry before saving this source edit?'))return;try{
   let original=r;if(project){if(!project.value)throw Error('Choose the project for this record.');original={...r,project:project.value==='@shared'?'':project.value}}
   const change=a?assumptionChange(original,readDraft(),{actor:$('actor').value,today:state.today,newRecord:state.newRecord}):lessonChange(original,readDraft(),{actor:$('actor').value});
   if(!state.newRecord&&JSON.stringify(change)===JSON.stringify(r)){state.dirty=false;return msg('No changes to save.')}
   const id=state.newRecord?(a?'assumption-':'lesson-')+crypto.randomUUID():x.id;change.id=id;
   saveRows([[state.view,id,change,state.newRecord?nextPosition(state.view):x.pos]],'Saved '+(a?'assumption':'lesson')+'.',{select:id,project:state.newRecord?scope(change):undefined});
  }catch(err){msg(err.message,true)}
 };
}
function nextPosition(kind){return (state.byKind.get(kind)||[]).reduce((max,x)=>Math.max(max,x.pos),-1)+1}
function searchRows(q,eligible=()=>true,limit=10){
 q=clean(q).toLowerCase();if(q.length<2)return [];
 const terms=q.split(/\s+/),exact=state.dir.byId.get(q)||[],found=[];
 // IDs may include upper case: the normal search is case-insensitive, but an exact pick preserves the ID.
 for(const row of exact)if(eligible(row))found.push(row);
 for(const row of state.all){if(found.length>=limit)break;if(!found.includes(row)&&eligible(row)&&terms.every(t=>row.search.includes(t)))found.push(row)}
 return found;
}
function picker(onChoose,{placeholder='Search record name or ID',eligible=()=>true,action='Choose',allowURL=false}={}){
 const root=el('div'),line=el('div',undefined,'kw-search-line'),q=input('search','',placeholder);q.setAttribute('aria-label',placeholder);const list=el('div',undefined,'kw-search-results');line.append(q);
 const exact=button(allowURL?'Add exact ID / HTTPS':'Choose exact ID',()=>{
  const v=clean(q.value);const u=allowURL?externalLink(v):'';if(u){onChoose({url:u});return}
  const hits=state.dir.byId.get(v)||[];if(hits.length!==1||!eligible(hits[0])){msg('Choose an existing, unambiguous record from the results.',true);return}onChoose(hits[0]);
 });line.append(exact);root.append(line,list);
 q.oninput=()=>{const matches=searchRows(q.value,eligible);list.replaceChildren(...matches.map(row=>{const b=button(action+': '+name(row.r),()=>onChoose(row));b.append(el('small',row.kind+' · '+projectName(row.r.project)+' · '+row.id));return b}));if(clean(q.value).length>=2&&!matches.length)list.append(el('p','No matching records.','kw-muted'))};
 q.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();exact.click()}};
 return root;
}
function noDirty(allowed=null){if(!state.dirty&&![...state.followDrafts].some(f=>f!==allowed))return true;msg('Save or reset other unsaved record or follow-up edits first.',true);return false}
function linkPanel(root,x){
 const r=x.r,s=section(root,'Related records'),all=association(x,state.dir),list=el('ul',undefined,'kw-listing');
 for(const a of all){
  const li=el('li'),body=el('div',undefined,'kw-link-body'),u=externalLink(a.id);
  if(u){const anchor=link(a.id,u);anchor.target='_blank';anchor.rel='noopener noreferrer';body.append(anchor,el('small','External reference','kw-muted'))}
  else if(a.record)body.append(link(name(a.record.r),recordHref(a.record)),el('small',(a.direction==='in'?'Linked from · ':'Links to · ')+a.record.kind+' · '+a.id,'kw-muted'));
  else body.append(el('span',a.id),el('small',a.repeated?'Ambiguous record ID':'Unresolved record ID','kw-muted'));
  li.append(body);if(a.direction==='out'&&ids(r.links).includes(a.id))li.append(button('Unlink',()=>{if(!noDirty()||!confirm('Remove this link from the record?'))return;saveRows([[x.kind,x.id,unlink(r,a.id),x.pos]],'Link removed.')}));list.append(li);
 }
 if(!all.length)list.append(el('li','No linked records yet.','kw-muted'));
 s.append(list,el('p','Links are reference IDs or HTTPS addresses. Incoming links are derived from the actual shared records.','kw-muted'));
 s.append(picker(row=>{if(!noDirty())return;try{const edited=addLink(r,row.url||row.id,state.dir.byId);if(edited.links===r.links)return msg('This record already has that link.');saveRows([[x.kind,x.id,edited,x.pos]],'Link saved.')}catch(e){msg(e.message,true)}},{placeholder:'Find related record or paste HTTPS URL',eligible:q=>q.id!==r.id&&state.dir.byId.get(q.id)?.length===1,action:'Link',allowURL:true}));
}
function targetBlock(host,onChange,selected,source){
 host.replaceChildren();if(selected){const box=el('div',undefined,'kw-target'),body=el('div');body.append(link(name(selected.r),recordHref(selected)),el('p',projectName(selected.r.project)+' · '+selected.kind+' · '+selected.id,'kw-muted'));box.append(body,button('Change',()=>onChange(null)));host.append(box);return}
 host.append(el('p','Choose the actual work record this decision or lesson affects.','kw-muted'));
 const eligible=x=>x.id!==source?.id&&APPLICATION_KINDS.has(x.kind)&&clean(x.r.project)&&state.dir.byId.get(x.id)?.length===1;
 const direct=source?association({r:source,id:source.id},state.dir).map(x=>x.record).filter(x=>x&&eligible(x)):[];
 if(direct.length){const quick=el('details');quick.append(el('summary','Linked work ('+direct.length+')'));const list=el('div',undefined,'kw-search-results');for(const t of [...new Map(direct.map(x=>[x.id,x])).values()].slice(0,15))list.append(button(name(t.r),()=>onChange(t)));quick.append(list);host.append(quick)}
 host.append(picker(onChange,{eligible,placeholder:'Find activity, package, requirement, work record…',action:'Use'}));
}
function followUps(root,x){
 const source=x.r,lesson=x.kind==='lessons',s=section(root,lesson?'Apply this lesson':'Follow-up action'),targetHost=el('div'),forms=el('div');
 const list=el('ul',undefined,'kw-listing');
 for(const a of relatedActions(source,state.dir)){const li=el('li'),body=el('div',undefined,'kw-link-body');body.append(link(name(a.r),recordHref(a)),el('small',[a.r.status||'Unknown',a.r.owner||'Unassigned',formatDate(a.r.due),projectName(a.r.project)].join(' · '),'kw-muted'));li.append(body);list.append(li)}
 if(list.childElementCount)s.append(list);
 s.append(targetHost,forms);
 function targetChanged(t){if(state.dirty){msg('Save or reset the source edits before changing the application target.',true);return}if(state.followDrafts.size&&!canDiscard())return;state.followDrafts.clear();state.target=t;drawTarget()}
 function drawTarget(){
  targetBlock(targetHost,targetChanged,state.target,source);forms.replaceChildren();const t=state.target;if(!t)return;
  const plan=el('details'),summary=el('summary',lesson?'Plan a follow-up to apply this lesson':'Assign a follow-up for this assumption');
  const f=el('form',undefined,'kw-form'),owner=input('text',source.owner||''),due=input('date',state.today),description=textarea((lesson?'Apply lesson: ':'Review assumption: ')+name(source));
  f.append(label('Action owner',owner),label('Due date',due),label('What needs to be done',description,'kw-span'));const save=button('Create linked action',null,'kw-primary');save.type='submit';f.append(save);plan.append(summary,f);forms.append(plan);bindFollow(f);
  f.onsubmit=e=>{e.preventDefault();if(!noDirty(f))return;try{
   const record=makeAction(source,t,{id:'action-'+crypto.randomUUID(),owner:owner.value,due:due.value,description:description.value,actor:$('actor').value},state.dir);
   saveRows([['actions',record.id,record,nextPosition('actions')]],'Linked follow-up action created in '+projectName(t.r.project)+'.');
  }catch(e){msg(e.message,true)}};
  if(!lesson)return;
  const application=el('details'),report=el('summary','Record an actual application and its feedback'),ff=el('form',undefined,'kw-form'),what=textarea('', 'What did the team change in the work?'),outcome=textarea('','What did the team observe? Include what did not work.');
  const open=relatedActions(source,state.dir,t.id).filter(x=>x.r.status==='Open'&&x.r.project===t.r.project);
  const close=select([['','Do not change an action'],...open.map(x=>[x.id,'Mark Done: '+name(x.r)])],'');
  ff.append(el('p','For work that has actually changed, not a proposed action. The dated account is appended to the existing application narrative.','kw-muted kw-span'),label('What was implemented',what,'kw-span'),label('Observed result / feedback',outcome,'kw-span'));
  if(open.length)ff.append(label('Existing follow-up to close (optional)',close,'kw-span'));
  const apply=button('Save application feedback',null,'kw-primary');apply.type='submit';ff.append(apply);application.append(report,ff);forms.append(application);bindFollow(ff);
  ff.onsubmit=e=>{e.preventDefault();if(!noDirty(ff))return;try{
   const updated=recordApplication(source,t,{actor:$('actor').value,today:state.today,what:what.value,outcome:outcome.value,closeId:close.value},state.dir);
   const puts=[[x.kind,x.id,updated.row,x.pos]];if(updated.close)puts.push(['actions',updated.close.id,updated.close.r,updated.close.pos]);
   saveRows(puts,'Application and feedback stored'+(updated.close?'; linked action marked Done.':'.'));
  }catch(e){msg(e.message,true)}};
 }
 // Explicit target choices in discovery are suggestions, never an automatically approved application.
 drawTarget();
}
function drawDetail(){
 const root=$('detail');root.replaceChildren();const x=selectedRow();delete root.dataset.recordKind;delete root.dataset.recordId;if(x&&!state.newRecord){root.dataset.recordKind=x.kind;root.dataset.recordId=x.id}
 if(!x&&!state.newRecord){root.append(el('p','Choose a record to inspect its basis, review or application.','kw-empty'));return}
 const r=state.newRecord?{id:'',title:'',project:state.project==='@shared'?'':state.project,...(state.view==='assumptions'?{status:'Open'}:{}),links:''}:x.r;
 recordHead(root,x,r);if(state.newRecord||state.view==='assumptions'){recordForm(root,x,r);if(state.newRecord)return;linkPanel(root,x);followUps(root,x);return}
 const practice=el('div',undefined,'kw-practice'),incident=el('section'),change=el('section');
 facts(incident,'What happened',r.happened);facts(change,'What we do differently now',r.learned);practice.append(incident,change);root.append(practice);
 const sectionEl=section(root,'Application and feedback');sectionEl.append(chip(DISPOSITION[lessonDisposition(r)],lessonDisposition(r)==='proposed'?'warn':''));
 sectionEl.append(el('p',r.applied||'No application has been recorded.','kw-note'));
 followUps(root,x);linkPanel(root,x);
 const edit=el('details');edit.className='kw-source-edit';edit.append(el('summary','Edit lesson source text and category'));recordForm(edit,x,r);root.append(edit);
}
function drawDiscovery(){
 const root=$('discovery');root.replaceChildren();if(state.view!=='lessons')return;
 const h=el('div',undefined,'kw-discovery-header');h.append(el('h3','Find lessons for a piece of work'));if(state.discoveryTarget)h.append(button('Show all lessons',()=>{state.discoveryTarget=null;state.page=0;drawDiscovery();drawRows()}));root.append(h);
 root.append(el('p','Search any actual work record. Shared meaningful words rank candidate lessons across the selected source library. A match is not an application.','kw-muted'));
 const host=el('div');
 targetBlock(host,t=>{if(!canDiscard())return;clearDrafts();state.discoveryTarget=t;state.page=0;state.target=t;drawDiscovery();drawRows();drawDetail()},state.discoveryTarget,null);root.append(host);
 if(state.discoveryTarget)root.append(el('p','Review the matching lessons, then choose a specific one to plan or document application.','kw-muted'));
}
async function read({message,select:pick,project,discard=false}={}){
 if(state.busy)return;
 if(!discard&&!canDiscard())return;
 clearDrafts();state.newRecord=false;busy(true);msg('Reading the shared project records…');
 try{
  await S.idle();
  if(!(await S.query("select 1 from records limit 1")).length){const rows=seedRows({});await S.seed(rows,past(rows));await S.idle()}
  // Atomically read the revision and source data; compact the other registers to the fields needed for links.
  const rows=await S.query(`select kind,id,pos,(select coalesce(max(n),0) from changes) as revision,
  case when kind in ('assumptions','lessons','actions','activities','projects') then data
  else json_object('id',id,'title',coalesce(json_extract(data,'$.title'),json_extract(data,'$.name'),json_extract(data,'$.summary'),json_extract(data,'$.element'),id),
  'project',json_extract(data,'$.project'),'status',json_extract(data,'$.status'),'links',json_extract(data,'$.links'),'from',json_extract(data,'$.from'),
  'discipline',json_extract(data,'$.discipline'),'crew',json_extract(data,'$.crew')) end as data
  from records where kind<>'meta' order by kind,pos`);
  state.revision=Number(rows[0]?.revision||0);state.all=rows.map(compactRecord);state.byKind=new Map();
  for(const x of state.all){if(!state.byKind.has(x.kind))state.byKind.set(x.kind,[]);state.byKind.get(x.kind).push(x)}
  state.dir=directoryOf(state.all);state.stale=false;
  if(pick){state.selected=pick;state.explicitSelection=true;state.mobileDetail=true}if(project!==undefined)state.project=project;
  const selected=selectedRow();if(selected&&state.project&&scope(selected.r)!==state.project)state.project=scope(selected.r);
  if(state.selected&&!selected)state.selected='';
  if(state.target){const previous=state.target;state.target=state.dir.byId.get(previous.id)?.find(x=>x.kind===previous.kind)||null}
  if(state.discoveryTarget){const previous=state.discoveryTarget;state.discoveryTarget=state.dir.byId.get(previous.id)?.find(x=>x.kind===previous.kind)||null}
  if(pick)state.focus='all';
  populateScope();refreshFilters();drawDiscovery();drawRows();if(!state.selected&&state.rows.length)state.selected=state.rows[0].id;revealSelected();drawDetail();layout();$('workspace').hidden=false;
  msg(message||('Read '+(state.byKind.get(state.view)||[]).length+' records from the shared store.'+(S.lasting?'':' This browser has no durable project storage; edits disabled.')),!S.lasting);
 }catch(e){msg('Knowledge workspace could not load: '+e.message,true);state.stale=true}
 finally{busy(false)}
}
async function saveRows(puts,success,{select,project}={}){
 if(state.busy)return false;if(state.stale){msg('Project records have changed. Reload before saving.',true);return false}
 const actor=clean($('actor').value);if(!actor){msg('Enter your reviewer or planner name before saving.',true);$('actor').focus();return false}
 if(!S.lasting){msg('Durable SQLite storage is unavailable; nothing saved.',true);return false}
 busy(true);msg('Saving reviewed changes…');
 try{
  const n=await S.guardedWrite(puts,state.revision,actor);if(n!==puts.length)throw Error('Unexpected saved record count.');
  clearDrafts();busy(false);await read({message:success,select,project,discard:true});return true;
 }catch(e){state.stale=true;msg('Not saved: '+e.message+' Reload project records before trying again.',true);return false}
 finally{busy(false)}
}
function swap(view){
 if(state.view===view||!canDiscard())return;state.view=view;state.project=view==='assumptions'?PROJECT:'';state.selected='';state.newRecord=false;clearDrafts();state.mobileDetail=false;state.explicitSelection=false;layout();state.target=null;state.discoveryTarget=null;state.query='';state.secondary='';state.focus=view==='assumptions'?'open':'all';state.page=0;
 populateScope();refreshFilters();drawDiscovery();drawRows();drawDetail();
}
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>swap(b.dataset.view);
$('reload').onclick=()=>read();$('project').onchange=()=>{if(!canDiscard()){$('project').value=state.project;return}state.project=$('project').value;state.page=0;state.selected='';state.secondary='';state.newRecord=false;clearDrafts();state.mobileDetail=false;state.explicitSelection=false;layout();state.target=null;refreshFilters();drawRows();drawDetail()};
$('asof').value=state.today;$('asof').onchange=()=>{if(!isDay($('asof').value)){$('asof').value=state.today;return}state.today=$('asof').value;state.page=0;context();drawRows()};
$('actor').value=me();
$('query').oninput=()=>{state.query=$('query').value;state.page=0;drawRows()};
$('secondary').onchange=()=>{state.secondary=$('secondary').value;state.page=0;drawRows()};
$('focus').onchange=()=>{state.focus=$('focus').value;state.page=0;drawRows()};
$('prev').onclick=()=>{state.page--;drawRows()};
$('next').onclick=()=>{state.page++;drawRows()};
$('new').onclick=()=>{if(!canDiscard())return;state.newRecord=true;state.selected='';clearDrafts();state.mobileDetail=true;state.explicitSelection=true;layout();state.target=null;context();drawRows();drawDetail();$('knowledge').scrollIntoView({block:'start',behavior:'instant'})};
S.heard(()=>{if(state.busy)return;state.stale=true;msg('Another view updated the project records. Reload before saving; any unsaved draft remains here.',true)});
read({discard:true});
