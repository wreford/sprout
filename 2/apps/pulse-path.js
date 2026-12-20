import {pageSlice} from '../host/field-viewport.js';
import {fieldMessages,photoReader} from '../host/field-events.js';
import * as St from '../host/store.js';
import {seedRows,past} from '../demo/demo.js';
import {day,title,source,projectTimeline,lens,buckets} from './pulse-path-model.js';
const $=sel=>document.querySelector(sel), e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const p=new URLSearchParams(location.search), project=$('#pp-project'), activity=$('#pp-activity'), from=$('#pp-from'), to=$('#pp-to'), type=$('#pp-type'), photo=$('#pp-photos');
let model=null,view=null,allDays=[],dayStart=0,stripStart=0,lanePages=new Map(),active=p.get('show')||'',current=p.get('project')||'',reading=false,again=false,initial=true,filterReady=false;
const dateFormat=new Intl.DateTimeFormat('en-CA',{dateStyle:'medium',timeZone:'UTC'}),names=v=>String(v||'observation').replace(/-/g,' '), fmt=v=>v==='undated'?'Date not entered':day(v)?dateFormat.format(new Date(day(v)+'T00:00Z')):'Not set';
const dateShift=(d,n)=>new Date(Date.parse(d+'T00:00Z')+n*864e5).toISOString().slice(0,10);
const option=(v,n)=>'<option value="'+e(v)+'">'+e(n)+'</option>';
const noPhoto='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8" cy="10" r="1.4"/><path d="m4 18 5-5 3 3 4-5 5 6"/></svg>';
const imageReader=photoReader(St);
const seenPhotos=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){
  const box=entry.target;seenPhotos.unobserve(box);box.dataset.photoPending='1';
  imageReader.read(box.dataset.photoMessage,box.dataset.project).then(src=>{
    if(!box.isConnected)return;
    if(!src){box.textContent='Photo bytes unavailable';return}
    const img=document.createElement('img');img.alt=box.dataset.alt;img.loading='lazy';img.decoding='async';img.src=src;box.replaceChildren(img)
  }).catch(()=>{if(box.isConnected)box.textContent='Photo bytes unavailable'})
}});
function watchPhotos(){for(const box of document.querySelectorAll('.pp-picture[data-photo-message]:not([data-photo-pending])'))seenPhotos.observe(box)}
function picture(x){
  const alt='Photo attached to '+title(x.r);
  if(x.photo)return '<div class="pp-picture"><img loading="lazy" decoding="async" alt="'+e(alt)+'" src="'+e(x.photo)+'"></div>';
  if(x.hasPhoto&&x.messageId)return '<div class="pp-picture" data-photo-message="'+e(x.messageId)+'" data-project="'+e(current)+'" data-alt="'+e(alt)+'"><span>Loading photo…</span></div>';
  return '<div class="pp-picture"><div class="pp-unavailable">'+noPhoto+e(x.r.photo?'Photo file not available here':'No photo attached')+'</div></div>'
}
function reportTitle(x){return x.r.title||x.r.notes||'Site observation'}
const href=(kind,id)=>e(source(kind,id));
function replace(query){const q=new URLSearchParams();q.set('project',current);if(activity.value)q.set('activity',activity.value);q.set('after',from.value);q.set('before',to.value);if(type.value)q.set('type',type.value);if(photo.checked)q.set('photos','1');if(active)q.set('show',active);history.replaceState(null,'','?'+q+location.hash)}
function defaults(){
  const dates=model.reports.map(x=>x.day).filter(Boolean).sort(), latest=dates.at(-1);
  from.value=latest?dateShift(latest,-29):'';to.value=latest||'';
}
function buildOptions(a='',t=''){
  activity.innerHTML=option('','All activities')+model.activities.map(r=>option(r.id,title(r))).join('');
  activity.value=model.activities.some(r=>r.id===a)?a:'';
  const kinds=[...new Set(model.reports.map(x=>x.r.type).filter(Boolean))].sort();
  type.innerHTML=option('','All report types')+kinds.map(k=>option(k,names(k))).join('');
  type.value=kinds.includes(t)?t:'';
}
function renderPlan(){
  const a=view.chosen, s=$('#pp-plan');
  if(a){s.innerHTML='<div><strong>'+e(title(a))+'</strong><p>Stored start '+e(fmt(a.start))+' · Stored finish '+e(fmt(a.finish))+'</p><p>Only reports explicitly linked to this activity appear in its linked lane; WBS matches are context only.</p></div><div class="pp-plan-actions"><a href="'+href('activity',a.id)+'">Open activity ›</a>'+(a.wbs?'<a href="'+href('wbs',a.wbs)+'">Open work package ›</a>':'')+'</div>'}
  else s.innerHTML='<div><strong>'+view.activities.length+' activities intersect the selected date range</strong><p>Stored start and finish milestones only. An activity can span this range without a milestone inside it.</p></div><a href="schedule.html">Open schedule ›</a>';
}
function reportCard(x,kind){
  const r=x.r, related=kind==='linked'?x.direct:kind==='context'?x.work:[];
  const fieldDetails=r.fields&&typeof r.fields==='object'?Object.entries(r.fields).filter(([k,v])=>typeof v==='string'||typeof v==='number').map(([k,v])=>'<small>'+e(names(k))+': '+e(v)+'</small>').join(''):'';
  const time=String(r.at||'').match(/T(\d\d:\d\d)(?::\d\d)?(Z|[+-]\d\d:\d\d)?/);const clock=time?time[1]+(time[2]==='Z'?' UTC':time[2]?' '+time[2]:''):'';
  return '<article class="pp-record" id="report-'+e(r.id)+'" tabindex="-1">'+(x.hasPhoto||r.photo?picture(x):'')+'<div class="pp-record-body"><div class="pp-report-head"><span class="pp-kind">'+e(names(r.type))+'</span><small>'+e(clock)+'</small></div><b>'+e(reportTitle(x))+'</b><small>'+e(r.location||'Location not entered')+'</small><small>'+e(r.by||'Reporter not entered')+(r.photo&&!x.hasPhoto?' · Photo bytes unavailable':'')+'</small>'+(r.notes&&r.notes!==r.title?'<p>'+e(r.notes)+'</p>':'')+(fieldDetails?'<details><summary>Field details</summary>'+fieldDetails+'</details>':'')+'<div class="pp-links"><a href="'+href('report',r.id)+'">Open PULSE report ›</a>'+related.map(y=>'<a href="'+href(kind==='linked'?'activity':'wbs',y.id)+'">'+e(title(y))+' ›</a>').join('')+'</div></div></article>'
}
function scheduleCard(x){return '<article class="pp-schedule"><span class="pp-kind">Stored '+e(x.kind)+'</span><b>'+e(title(x.a))+'</b><a href="'+href('activity',x.a.id)+'">Open activity ›</a></article>'}
const laneNames={schedule:'Schedule dates',linked:'Linked activity',context:'WBS context – not an activity link',unlinked:'No schedule link'};
const DAY_PAGE=10,LANE_PAGE=12,STRIP_PAGE=36;
function renderDays(){
 const page=pageSlice(allDays,dayStart,DAY_PAGE);dayStart=page.offset;seenPhotos.disconnect();
 $('#pp-days').innerHTML=page.rows.map(d=>'<section class="pp-date"><h3 class="pp-day">'+e(fmt(d.day))+'</h3><div class="pp-grid">'+Object.entries(laneNames).map(([k,n])=>{
  const key=d.day+'|'+k,chunk=pageSlice(d[k],lanePages.get(key)||0,LANE_PAGE);lanePages.set(key,chunk.offset);
  const cards=chunk.rows.map(x=>k==='schedule'?scheduleCard(x):reportCard(x,k)).join('');
  const actions=chunk.total>LANE_PAGE?'<div class="pp-lane-pages">'+(chunk.prev?'<button data-lane="'+e(key)+'" data-dir="-1" type="button">‹</button>':'')+'<span>'+(chunk.offset+1)+'–'+(chunk.offset+chunk.rows.length)+' / '+chunk.total+'</span>'+(chunk.next?'<button data-lane="'+e(key)+'" data-dir="1" type="button">›</button>':'')+'</div>':'';
  return '<div class="pp-lane '+k+'"><h3>'+e(n)+'</h3>'+cards+actions+'</div>'
 }).join('')+'</div></section>').join('')||'<p class="pp-empty">No stored date markers or reports match this selection.</p>';
 $('#pp-prev').hidden=!page.prev;$('#pp-more').hidden=!page.next;
 $('#pp-page').textContent=page.total?(page.offset+1)+'–'+(page.offset+page.rows.length)+' of '+page.total+' dates':'';
 watchPhotos()
}
function renderStrip(){
 const xs=[...view.reports].sort((a,b)=>b.stamp-a.stamp||String(a.r.id).localeCompare(String(b.r.id))),page=pageSlice(xs,stripStart,STRIP_PAGE);stripStart=page.offset;
 $('#pp-strip').innerHTML=(page.prev?'<button type="button" data-strip-dir="-1">‹ Newer</button>':'')+page.rows.map(x=>'<button type="button" class="pp-tile" data-report="'+e(x.r.id)+'">'+picture(x)+'<span class="pp-body"><span class="pp-kind">'+e(names(x.r.type))+'</span><b>'+e(reportTitle(x))+'</b><small>'+e(fmt(x.day))+'</small></span></button>').join('')+(page.next?'<button type="button" data-strip-dir="1">Older ›</button>':'')||'<p class="pp-empty">No matching field reports. Schedule dates remain visible below.</p>';watchPhotos()
}
function focusReport(id){
 const ix=allDays.findIndex(d=>['linked','context','unlinked'].some(k=>d[k].some(x=>x.r.id===id)));if(ix<0)return;
 const target=allDays[ix],lane=['linked','context','unlinked'].find(k=>target[k].some(x=>x.r.id===id)),row=target[lane].findIndex(x=>x.r.id===id);
 dayStart=Math.floor(ix/DAY_PAGE)*DAY_PAGE;lanePages.set(target.day+'|'+lane,Math.floor(row/LANE_PAGE)*LANE_PAGE);renderDays();
 const el=document.getElementById('report-'+id);if(!el)return;
 for(const n of document.querySelectorAll('.pp-focus'))n.classList.remove('pp-focus');
 el.classList.add('pp-focus');el.focus({preventScroll:true});el.scrollIntoView({block:'center',behavior:'instant'});active=id;replace()
}
function render(){
  if(!model)return;
  if(from.value&&to.value&&from.value>to.value){$('#pp-summary').textContent='From must be on or before To.';return}
  view=lens(model,{activity:activity.value,from:from.value,to:to.value,type:type.value,photos:photo.checked});allDays=buckets(view);
  $('#pp-filter-note').textContent=[from.value||'Any start',to.value||'Any end',type.value?names(type.value):'',photo.checked?'Photos':''].filter(Boolean).join(' · ');
  const stats=[view.reports.length+' reports',view.reports.filter(x=>x.hasPhoto).length+' photos attached',view.linked.length+' activity-linked',view.context.length+' WBS context'];
  if(!view.chosen)stats.push(view.unlinked.length+' without schedule link');else stats.push('Other project reports hidden');
  $('#pp-summary').textContent=stats.join(' · ');
  const site=new URLSearchParams({project:current});if(activity.value)site.set('activity',activity.value);$('#pp-site').href='site-path.html?'+site;
  dayStart=0;stripStart=0;lanePages.clear();seenPhotos.disconnect();renderPlan();renderStrip();renderDays();replace();
}
async function load(){
  if(reading){again=true;return}reading=true;
  try{
    if(!(await St.query('select 1 from records limit 1')).length){const s=seedRows({});await St.seed(s,past(s))}
    const projects=(await St.list('projects'))||[], ids=new Set(projects.map(r=>r.id));
    if(!ids.has(current))current=projects.find(r=>r.id==='harbour-island')?.id||projects[0]?.id||'';
    if(initial&&active&&!p.has('project')){
      const match=(await St.query("select json_extract(data,'$.project') as p from records where kind='field-reports' and id=?",[active]))[0]?.p;
      if(ids.has(match))current=match;
    }
    project.innerHTML=projects.map(r=>option(r.id,title(r))).join('');project.value=current;
    const db={};if(current){const [rows,messages]=await Promise.all([St.query("select kind,data from records where json_extract(data,'$.project')=? and kind in ('activities','wbs','field-reports') order by pos",[current]),fieldMessages(St,current)]);for(const z of rows)(db[z.kind]??=[]).push(JSON.parse(z.data));db.messages=messages}
    imageReader.clear();

    model=projectTimeline(db,current);
    buildOptions(initial?p.get('activity'):activity.value,initial?p.get('type'):type.value);
    if(!filterReady){defaults();if(initial){if(p.has('after')||p.has('from'))from.value=day(p.get('after')??p.get('from'));if(p.has('before')||p.has('to'))to.value=day(p.get('before')??p.get('to'));photo.checked=p.get('photos')==='1';if(active&&!['after','before','from','to'].some(k=>p.has(k))){const x=model.reports.find(r=>r.r.id===active);if(x?.day){from.value=dateShift(x.day,-29);to.value=x.day}}}filterReady=true}
    $('#pp-loading').hidden=true;$('#pp-work').hidden=false;document.body.dataset.ready='1';render();
    if(initial&&active)requestAnimationFrame(()=>focusReport(active));initial=false
  }catch(err){$('#pp-loading').textContent='Could not open project store: '+err.message;$('#pp-loading').hidden=false}
  finally{reading=false;if(again){again=false;load()}}
}
$('#pp-filters').addEventListener('submit',ev=>ev.preventDefault());
project.addEventListener('change',()=>{current=project.value;activity.value='';type.value='';active='';filterReady=false;load()});
for(const el of [activity,from,to,type,photo])el.addEventListener('change',()=>{active='';render()});
$('#pp-all').addEventListener('click',()=>{from.value='';to.value='';active='';render()});
$('#pp-refresh').addEventListener('click',load);
$('#pp-more').addEventListener('click',()=>{dayStart+=DAY_PAGE;renderDays();$('#pp-days').scrollIntoView({block:'start'})});
$('#pp-prev').addEventListener('click',()=>{dayStart-=DAY_PAGE;renderDays();$('#pp-days').scrollIntoView({block:'start'})});
$('#pp-days').addEventListener('click',ev=>{const b=ev.target.closest('[data-lane]');if(b){lanePages.set(b.dataset.lane,(lanePages.get(b.dataset.lane)||0)+Number(b.dataset.dir)*LANE_PAGE);renderDays()}});
$('#pp-strip').addEventListener('click',ev=>{const b=ev.target.closest('[data-report]');if(b)focusReport(b.dataset.report);else{const dir=ev.target.closest('[data-strip-dir]');if(dir){stripStart+=Number(dir.dataset.stripDir)*STRIP_PAGE;renderStrip();$('#pp-strip').scrollLeft=0}}});
document.addEventListener('error',ev=>{const img=ev.target;if(img instanceof HTMLImageElement&&img.closest('.pp-picture')){const card=img.parentElement;img.remove();card.textContent='Photo could not be decoded'}},true);
let timer;St.heard(kinds=>{if(kinds.some(k=>['projects','activities','wbs','field-reports','messages'].includes(k))){clearTimeout(timer);timer=setTimeout(load,250)}});
if(matchMedia('(min-width:761px)').matches)$('.pp-advanced').open=true;
load();
