import {recurringPlan,recurringTargets,occurrenceAction,cadences} from './rounds-recurring.js';
import {whoOrAsk} from '../../engine/trust.js';
import {fieldMessages} from '../host/field-events.js';
import * as St from '../host/store.js';
import { seedRows,past } from '../demo/demo.js';
import { TODAY } from '../demo/data.js';
import { localOf } from '../../engine/geo.js';
import { day,shift,links,title,sourceLink,projectModel,checks,walkAction,packageCheckId } from './rounds-model.js';
const $=s=>document.querySelector(s), e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const p=new URLSearchParams(location.search), form=$('#round-plan'), view=$('#round-view'), demo=$('#round-demo');
let data={},model=null,mode='checks',selected=null,project='',refreshing=false,updating=false,selectionKey=p.get('show')||'',pending=null,formKey='',revision=0,selectedDue=p.get('occurrence')||'',followup=p.get('kind')==='field-reports'||p.get('view')==='observations'?p.get('show')||'':'';
const date=$('#round-date'), unit=$('#round-unit'), horizon=$('#round-horizon'), filter=$('#round-filter'), projectPick=$('#round-project');
date.value=day(p.get('date'))?p.get('date'):TODAY; unit.value=p.get('unit')==='weeks'?'weeks':'days';
const displayDate=d=>day(d)?new Intl.DateTimeFormat('en-CA',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(d+'T00:00Z')):'Not set';
const rowKey=x=>x.kind+'/'+x.r.id+'/'+(x.offset||'')+'/'+(x.next?.id||'')+'/'+(x.kind==='round-plans'?x.due:'');
const chip=(k,r)=>'<a class="rd-link" href="'+e(sourceLink(k,r.id))+'">'+e(title(r))+'</a>';
const status=r=>r.status?'<span class="rd-tag">'+e(r.status)+'</span>':'';
const shapeBox=s=>Array.isArray(s)?s.slice(0,4):[Math.min(s.from[0],s.to[0])-s.size/2,Math.max(s.from[0],s.to[0])+s.size/2,Math.min(s.from[1],s.to[1])-s.size/2,Math.max(s.from[1],s.to[1])+s.size/2];
function updateURL(){let q=new URLSearchParams(location.search);q.set('project',project);q.set('date',date.value);q.set('unit',unit.value);q.set('view',mode);if(selected){q.set('show',selected.r.id);q.set('kind',selected.kind==='wbs'&&['CWP','IWP'].includes(selected.r.type)?'package':selected.kind);if(selected.kind==='round-plans')q.set('occurrence',selected.due);else q.delete('occurrence')}else{q.delete('show');q.delete('kind');q.delete('occurrence')};history.replaceState(null,'',location.pathname+'?'+q+location.hash)}
function locationOf(x){
  if(!model.site||x.kind!=='field-reports'||!x.fix)return null;
  try{let [xx,zz]=localOf(model.site,+x.fix.latitude,+x.fix.longitude),q=[xx/1000,-zz/1000];return q.every(Number.isFinite)?q:null}catch{return null}
}
function drawMap(){
  let all=model?.elements||[], sel=selected?.geometry||[], gps=selected?locationOf(selected):null, svg=$('#round-map');
  const panel=$('#round-map-panel');panel.hidden=!sel.length&&!gps;if(panel.hidden)return;
  if(!all.length&&!gps){svg.innerHTML='';svg.hidden=true;$('#round-map-empty').hidden=false;$('#round-map-note').textContent='No model geometry or recorded location for this project. Plan in the list.';return}
  svg.hidden=false;$('#round-map-empty').hidden=true;
  const lot=model.site?.lot;
  let bounds=Array.isArray(lot)?lot.flatMap(x=>{try{let [xx,zz]=localOf(model.site,x[0],x[1]);return Number.isFinite(xx)&&Number.isFinite(zz)?[[xx/1000,xx/1000,-zz/1000,-zz/1000]]:[]}catch{return []}}):[];
  if(bounds.length<3)bounds=all.map(shapeBox);
  let b=[...bounds,...sel.map(shapeBox)];
  if(gps)b.push([gps[0]-15,gps[0]+15,gps[1]-15,gps[1]+15]);
  if(!b.length)return;
  let xmin=Math.min(...b.map(s=>s[0])),xmax=Math.max(...b.map(s=>s[1])),ymin=Math.min(...b.map(s=>s[2])),ymax=Math.max(...b.map(s=>s[3]));
  const margin=Math.max(25,(xmax-xmin)*.05,(ymax-ymin)*.05),scale=Math.max(xmax-xmin,ymax-ymin);
  svg.setAttribute('viewBox',[xmin-margin,-ymax-margin,Math.max(1,xmax-xmin+2*margin),Math.max(1,ymax-ymin+2*margin)].join(' '));
  const shape=(s,c)=>Array.isArray(s)?'<rect class="'+c+'" x="'+s[0]+'" y="'+(-s[3])+'" width="'+Math.max(.1,s[1]-s[0])+'" height="'+Math.max(.1,s[3]-s[2])+'"/>':'<line class="'+c+'" x1="'+s.from[0]+'" y1="'+(-s.from[1])+'" x2="'+s.to[0]+'" y2="'+(-s.to[1])+'" stroke-width="'+Math.max(.1,s.size)+'"/>';
  const area=x=>{let b=shapeBox(x.shape);return (b[1]-b[0])*(b[3]-b[2])};
  let layers=[...(model.mapElements||[])].sort((a,b)=>area(b)-area(a));
  let labels=[...new Map(layers.filter(x=>/^(Tower|Tunnel Portal|Wastewater Plant|District Energy Centre|Solar Field|Marine Terminal|Runway|Helipad)/i.test(x.name)).map(x=>[x.name,x])).values()];
  svg.innerHTML=layers.map(x=>shape(x.shape,'rd-model-shape '+(/harbour/i.test(x.name)?'rd-water-shape':/reclaimed island|airfield fill|shoreline/i.test(x.name)?'rd-land-shape':'rd-building-shape'))).join('')+sel.map(s=>shape(s,'rd-selected-shape')).join('')+
  labels.map(x=>{const q=shapeBox(x.shape),cx=(q[0]+q[1])/2,cy=-(q[2]+q[3])/2;if(cx<xmin||cx>xmax||-cy<ymin||-cy>ymax)return '';return '<text class="rd-map-label" x="'+cx+'" y="'+cy+'" font-size="'+Math.max(12,scale/65)+'">'+e(x.name.replace(/<\d+>/g,'').replace('Tower ',''))+'</text>'}).join('')+
  (gps?'<circle class="rd-pin-ring" cx="'+gps[0]+'" cy="'+(-gps[1])+'" r="'+Math.max(0,Number(selected.fix?.accuracy)||0)+'"/><circle class="rd-pin" cx="'+gps[0]+'" cy="'+(-gps[1])+'" r="'+Math.max(7,scale/125)+'"/>':'');
  $('#round-map-note').textContent=selected?(gps?'Recorded PULSE position; accuracy circle when supplied.':sel.length?'Highlighted linked model components, not an access point.':'No linked geometry or GPS for this source.'):'Select a check or report to see its linked area.';
}
function rows(){
  if(!model)return[];
  const q=mode==='observations'?'':filter.value.trim().toLowerCase();
  let out=mode==='checks'?[...checks(model,{date:date.value,unit:unit.value,horizon:+horizon.value,all:horizon.value==='all'}),...recurringTargets(data['round-plans']||[],model.actions,project,shift(date.value,-7),shift(date.value,horizon.value==='all'?90:+horizon.value),{carryMissed:true})].sort((a,b)=>a.due.localeCompare(b.due)||title(a.r).localeCompare(title(b.r))):mode==='observations'?model.reports.filter(x=>x.r.id===followup):model.actions.map(r=>({kind:'actions',r,sources:[],geometry:[]}));
  return out.filter(x=>!q||[title(x.r),x.r.id,x.r.location,x.r.owner,x.r.status,x.r.type,x.r.category,x.r.instructions,x.offset,x.due,x.r.from].join(' ').toLowerCase().includes(q));
}
function drawDetail(){
  const out=$('#round-detail');
  if(!selected){formKey='';out.innerHTML=mode==='observations'?'<p class="rd-muted">Choose an observation in <a href="../apps/pulse.html">PULSE</a> and use Plan walkdown.</p>':'<p class="rd-muted">Choose a package check or planned action.</p>';form.hidden=true;drawMap();return}
  let x=selected,r=x.r;
  let top='<div class="rd-detail-title"><div><span class="rd-kicker">'+e(x.kind==='wbs'?x.offset||'Package':x.kind==='field-reports'?r.type||'Observation':x.kind==='round-plans'?'Recurring check':'Planned action')+'</span><h2>'+e(title(r))+'</h2></div>'+status(r)+'</div><p class="rd-muted">'+e(r.owner||r.by||'Owner not set')+'</p>';
  if(x.kind==='wbs') top+='<div class="rd-facts"><div><span>Stored activity start</span><b>'+e(displayDate(x.next?.start))+'</b></div><div><span>Check target</span><b>'+e(displayDate(x.due))+'</b></div></div><p class="rd-muted">Derived from '+e(title(x.next))+' · '+e(unit.value==='weeks'?'calendar weeks':'calendar days')+' before the activity start. Not evidence of readiness.</p>'+(x.action?'<p class="rd-muted">Already planned · '+e(displayDate(x.action.due))+' · '+e(x.action.status)+(x.action.due!==x.due?' · schedule changed since planning':'')+'</p>':'');
  if(x.kind==='round-plans')top+='<p>'+e(r.category)+' · '+e(r.location)+' · '+e(cadences[r.cadence])+'</p><p>'+e(r.instructions)+'</p><p>Due '+e(displayDate(x.due))+(x.action?' · '+e(x.action.status):' · Not yet planned')+'</p>'+(x.carryover?'<p class="field-note">Earlier unplanned occurrence: latest check before the selected window. Use the review date to inspect earlier dates.</p>':'');
  if(x.kind==='field-reports')top+='<p>'+e(r.location||'Location not entered')+(r.level?' · '+e(r.level):'')+'</p><p class="rd-muted">'+e(r.at||'Date not set')+'</p>';
  if(x.kind==='actions')top+='<p>Due '+e(displayDate(r.due))+'</p>';
  const source=x.kind==='round-plans'?'<button id="edit-rec-selected" type="button">Edit schedule</button>':x.kind==='actions'?'<a class="rd-link" href="'+e(sourceLink('actions',r.id))+'">Open CORE action ↗</a>':chip(x.kind,r), activity=x.next?chip('activities',x.next):'', pack=x.kind==='wbs'&&['CWP','IWP'].includes(r.type)?'<a class="rd-link" href="../apps/pack.html?project='+encodeURIComponent(project)+'&type='+encodeURIComponent(r.type)+'&show='+encodeURIComponent(r.id)+'">Review in PACK</a>':'', items=x.sources||[];
  let sourceRow=x.kind==='actions'?(model.packages.find(z=>z.r.id===r.from)||model.reports.find(z=>z.r.id===r.from)||(data['round-plans']||[]).filter(z=>z.project===project).map(r=>({kind:'round-plans',r})).find(z=>z.r.id===r.from)):null;
  out.innerHTML=top+'<div class="rd-links">'+source+pack+(activity||'')+(sourceRow?chip(sourceRow.kind,sourceRow.r):'')+(x.action?'<a class="rd-link" href="'+e(sourceLink('actions',x.action.id))+'">Open planned action ↗</a>':'')+(x.kind==='actions'&&r.project==='harbour-island'?'<a class="rd-link" href="../apps/pulse.html?show='+encodeURIComponent(r.id)+'">Capture in PULSE ↗</a>':'')+'</div>'+(items.length?'<details open><summary>Related sources ('+items.length+')</summary><p class="rd-muted">Explicit references or linked model components; not a readiness assessment.</p><ul class="rd-evidence">'+items.map(y=>'<li>'+chip(y.kind,y.r)+status(y.r)+'</li>').join('')+'</ul></details>':(x.kind==='wbs'||x.kind==='field-reports'?'<p class="rd-muted">No additional related source links found. This does not mean constraints are cleared.</p>':''));
  const action=x.kind==='actions'?r:x.action;
  if(action){
    const linked=model.reports.filter(obs=>obs.r.from===action.id||links(obs.r.links).includes(action.id));
    out.insertAdjacentHTML('beforeend','<h3>Linked PULSE observations</h3><p class="rd-muted">Observations are not approvals or proof of completion. Review the source and status in CORE.</p>'+(linked.length?'<ul class="rd-evidence">'+linked.map(obs=>'<li>'+chip('field-reports',obs.r)+'<span class="rd-muted">'+e(obs.r.type||'Observation')+'</span></li>').join('')+'</ul>':'<p class="rd-muted">No field observations linked to this action yet.</p>'));
  }
  out.insertAdjacentHTML('beforeend','<details class="rd-source-id"><summary>Source ID</summary>'+e(r.id)+'</details>');
  const edit=$('#edit-rec-selected');if(edit)edit.onclick=()=>{$('#round-recurring').open=true;recSelect.value=r.id;editRecurring();$('#round-recurring').scrollIntoView({block:'nearest'})};
  form.hidden=x.kind==='actions'||!!x.action;if(form.hidden)formKey=''; if(!form.hidden&&formKey!==rowKey(x)){formKey=rowKey(x);$('#round-owner').value=x.kind==='wbs'||x.kind==='round-plans'?r.owner||'':'';$('#round-due').value=x.due||date.value;$('#round-due').readOnly=x.kind==='round-plans'||x.kind==='wbs';$('#round-description').value=x.kind==='round-plans'?title(r)+' · '+r.instructions:(x.offset?x.offset+' walkdown: '+title(x.next)+' · ':'Follow-up walkdown: ')+title(r)}
  drawMap()
}
function drawList(){
  $('#round-filter-summary').textContent=displayDate(date.value)+' · '+(unit.value==='weeks'?'Weeks':'Days');
  const follow=document.querySelector('[data-round-mode=observations]');follow.hidden=!followup;filter.disabled=mode==='observations';
  $('#round-recurring').hidden=mode!=='checks';const rs=rows();let n=$('#round-list');$('#round-count').textContent=rs.length+' '+(mode==='checks'?'check targets'+(horizon.value==='all'?' · recurring: next 90 days':''):mode==='observations'?'selected observation':rs.length===1?'planned action':'planned actions');
  if(!selected||!rs.some(x=>rowKey(x)===rowKey(selected))){const requested=selectionKey;selected=requested?rs.find(x=>x.r.id===requested&&(!selectedDue||x.due===selectedDue))||rs.find(x=>x.r.id===requested)||null:rs[0]||null;if(requested&&!selected)$('#round-count').textContent+=' · Requested item has no matching walkdown target';selectionKey='';selectedDue=''}else selected=rs.find(x=>rowKey(x)===rowKey(selected));
  n.innerHTML=rs.length?rs.map(x=>'<button type="button" class="rd-row'+(selected&&rowKey(selected)===rowKey(x)?' on':'')+'" data-key="'+e(rowKey(x))+'" aria-pressed="'+String(!!selected&&rowKey(selected)===rowKey(x))+'"><div class="rd-row-main"><span class="rd-kicker">'+e(x.kind==='round-plans'?x.r.category:x.offset||x.r.type||x.r.status||'Walkdown')+' '+e(displayDate(x.due||x.r.due||String(x.r.at||'').slice(0,10)))+'</span><b>'+e(title(x.r))+'</b><span class="rd-muted">'+e(x.kind==='round-plans'?[x.r.location,x.r.owner,x.action?.status||(x.carryover?'Earlier unplanned check':'Not planned')].join(' · '):x.next?title(x.next)+' · '+(x.r.owner||'Owner not set'):x.r.owner||x.r.location||x.r.by||'Owner or location not set')+'</span></div><span class="rd-chevron">›</span></button>').join(''):'<p class="rd-muted">No matching '+(mode==='checks'?'check targets. Try All dates or another project.':'records.')+'</p>';
  drawDetail();updateURL()
}
const recForm=$('#round-rec-form'),recSelect=$('#rec-select');let recDirty=false,recProject='';recForm.addEventListener('input',()=>recDirty=true);
function editRecurring(){
 recDirty=false;recProject=project;
 const r=(data['round-plans']||[]).find(x=>x.id===recSelect.value&&x.project===project);
 for(const [field,key] of Object.entries({name:'title',category:'category',cadence:'cadence',location:'location',owner:'owner',first:'first',until:'until',instructions:'instructions'})){
  const input=$('#rec-'+field);input.value=r?.[key]??({category:'Preventative maintenance',cadence:'monthly',first:date.value}[field]||'');
 }
 $('#rec-active').checked=r?.active!==false;
}
function refreshRecurringSelect(){
 const old=recSelect.value,plans=(data['round-plans']||[]).filter(r=>r.project===project);
 recSelect.replaceChildren(new Option('New recurring check',''),...plans.map(r=>new Option((r.active===false?'Paused · ':'')+r.title,r.id)));
 recSelect.value=plans.some(r=>r.id===old)?old:'';if(!recDirty||recProject!==project||recSelect.value!==old)editRecurring();
}
recSelect.onchange=editRecurring;
recForm.onsubmit=async ev=>{
 ev.preventDefault();if(updating||refreshing)return;updating=true;$('#rec-save').disabled=true;
 try{
  const old=(data['round-plans']||[]).find(x=>x.id===recSelect.value&&x.project===project);
  const input=Object.fromEntries(Object.entries({title:'name',category:'category',cadence:'cadence',location:'location',owner:'owner',first:'first',until:'until',instructions:'instructions'}).map(([key,field])=>[key,$('#rec-'+field).value]));
  const r=recurringPlan({...input,id:old?.id||'round-'+crypto.randomUUID(),project,active:$('#rec-active').checked},old);
  const who=whoOrAsk('to save this recurring check');if(!who)throw Error('Enter your name to save the schedule.');
  await St.guardedWrite([['round-plans',r.id,r]],revision,who);
  $('#rec-message').textContent='Schedule saved in CORE. Existing actions were not changed.';
  recDirty=false;selected=null;selectionKey=r.id;await read();recSelect.value=r.id;editRecurring();
 }catch(err){$('#rec-message').textContent=err.message+' · Refresh before retrying if the project changed.'}
 finally{updating=false;$('#rec-save').disabled=false}
};
function makeModel(){model=projectModel(data,project);drawList()}
async function read(){
  if(refreshing)return;refreshing=true;
  try{
    if(!(await St.query('select 1 from records limit 1')).length){let seed=seedRows({});await St.seed(seed,past(seed));}
    const kinds=['projects','wbs','activities','field-reports','round-plans','requirements','actions','components','model-elements','model-sites','rfis','submittals','packages','issues','safety','permits','inventory','commitments'];
    const records=await St.query('select kind,data,(select coalesce(max(n),0) from changes) revision from records where kind in ('+kinds.map(()=>'?').join(',')+') order by pos',kinds);revision=Number(records[0]?.revision||0);data={};for(const v of records)(data[v.kind]??=[]).push(JSON.parse(v.data));
    const projects=data.projects||[];
    project=projects.some(r=>r.id===project)?project:projects.some(r=>r.id===p.get('project'))?p.get('project'):projects.find(r=>r.id==='harbour-island')?.id||projects[0]?.id||'';
    projectPick.innerHTML=projects.map(r=>'<option value="'+e(r.id)+'">'+e(title(r))+'</option>').join('');projectPick.value=project;
    data.messages=await fieldMessages(St,project);refreshRecurringSelect();
    $('#round-loading').hidden=true;$('#round-work').hidden=false;
    if(selectionKey&&!selected&&!p.has('view')){const preview=projectModel(data,project);if(preview.reports.some(x=>x.r.id===selectionKey)){mode='observations';followup=selectionKey}else if(preview.actions.some(x=>x.id===selectionKey))mode='saved';else if(preview.packages.some(x=>x.r.id===selectionKey))horizon.value='all';else if((data['round-plans']||[]).some(x=>x.id===selectionKey&&x.project===project)){mode='checks';horizon.value='all'}for(const b of document.querySelectorAll('[data-round-mode]'))b.setAttribute('aria-pressed',String(b.dataset.roundMode===mode));$('#round-check-controls').hidden=mode!=='checks'}
    if(selectionKey&&mode==='checks'&&projectModel(data,project).packages.some(x=>x.r.id===selectionKey))horizon.value='all';
    makeModel()
  }catch(err){$('#round-loading').textContent='Could not open project store: '+err.message;$('#round-loading').hidden=false}
  finally{refreshing=false}
}
function setMode(next){mode=next;selected=null;if(next==='observations')selectionKey=followup;for(const b of document.querySelectorAll('[data-round-mode]'))b.setAttribute('aria-pressed',String(b.dataset.roundMode===mode));$('#round-check-controls').hidden=mode!=='checks';drawList()}
const initial=p.get('view'); mode=['checks','observations','saved'].includes(initial)&&!(initial==='observations'&&!followup)?initial:'checks';
for(const b of document.querySelectorAll('[data-round-mode]'))b.addEventListener('click',()=>{setMode(b.dataset.roundMode)});
projectPick.addEventListener('change',()=>{project=projectPick.value;selected=null;followup='';recDirty=false;if(mode==='observations'){mode='checks';for(const b of document.querySelectorAll('[data-round-mode]'))b.setAttribute('aria-pressed',String(b.dataset.roundMode===mode));$('#round-check-controls').hidden=false}read()});
for(const f of [date,unit,horizon])f.addEventListener('change',()=>{selected=null;if(day(date.value))drawList()});
filter.addEventListener('input',drawList);
$('#round-list').addEventListener('click',ev=>{let b=ev.target.closest('[data-key]');if(!b)return;const key=b.dataset.key;selected=rows().find(x=>rowKey(x)===key)||null;drawList();if(matchMedia('(max-width:760px)').matches){const target=$('#round-detail');target.tabIndex=-1;target.focus({preventScroll:true});$('.rd-spatial').scrollIntoView({block:'start'})}else $('#round-list .rd-row.on')?.focus({preventScroll:true});});
$('#round-back-targets').onclick=()=>{const target=$('#round-list .rd-row.on')||$('#round-filter');target.focus({preventScroll:true});$('.rd-list-pane').scrollIntoView({block:'start'})};
form.addEventListener('submit',async ev=>{
  ev.preventDefault();if(!selected||updating)return;updating=true;const button=$('#round-save');button.disabled=true;
  try{
    if(!pending)pending='action-rounds-'+Date.now()+'-'+Math.random().toString(36).slice(2,7);
    const recurring=selected.kind==='round-plans';
    const a=recurring?occurrenceAction(selected,$('#round-owner').value,$('#round-description').value):walkAction({source:selected,project,owner:$('#round-owner').value,due:$('#round-due').value,description:$('#round-description').value,id:selected.kind==='wbs'?packageCheckId(selected):pending});
    if(selected.action)throw Error('This check already has an action.');const who=whoOrAsk('to plan this check');if(!who)throw Error('Enter your name to save the action.');await St.guardedWrite([['actions',a.id,a]],revision,who);
    const saved=(await St.query('select data from records where kind=? and id=?',['actions',a.id]))[0];
    if(!saved||JSON.parse(saved.data).id!==a.id)throw Error('The store has not confirmed this action. Try again.');
    pending=null;$('#round-message').textContent='Saved an open action in CORE. Work status unchanged.';
    selectionKey=a.id;mode='saved';selected=null;for(const b of document.querySelectorAll('[data-round-mode]'))b.setAttribute('aria-pressed',String(b.dataset.roundMode==='saved'));$('#round-check-controls').hidden=true;filter.value='';await read()
  }catch(err){$('#round-message').textContent=err.message}
  finally{updating=false;button.disabled=false}
});
St.heard(kinds=>{if(view.hidden||updating)return;if(kinds.some(k=>['projects','wbs','activities','field-reports','messages','round-plans','requirements','actions','components','model-elements','model-sites','rfis','submittals','packages','issues','safety','permits','inventory','commitments'].includes(k))){clearTimeout(refresh);refresh=setTimeout(read,250)}});
let refresh=0,demoStarted=false;
$('#round-demo-toggle').addEventListener('click',async()=>{const show=demo.hidden;demo.hidden=!show;view.hidden=show;$('#round-demo-toggle').textContent=show?'Back to project records':'Illustrative route';if(show&&!demoStarted){demoStarted=true;(await import('./rounds.js')).show()}else if(!show)await read()});
for(const b of document.querySelectorAll('[data-round-mode]'))b.setAttribute('aria-pressed',String(b.dataset.roundMode===mode));$('#round-check-controls').hidden=mode!=='checks';
read();
