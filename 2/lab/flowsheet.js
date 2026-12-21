import {targets,appendDraft,appendReview,project,journalKey,readJournal,commitJournal,clearJournal,filterJournal} from './flowsheet-model.js';
const $=s=>document.querySelector(s),ns='http://www.w3.org/2000/svg';
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
const svgEl=(tag,attrs)=>{const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e};
let events=[],selected='',reviewId='',targetFilter='',limit=24,historyLimit=40,loadError=false;
const fmt=t=>new Date(t).toLocaleString('en-CA',{dateStyle:'medium',timeStyle:'short'});
const label=id=>targets.find(x=>x[0]===id)?.[1]||'Unknown item';
const form=$('#new-mark'),select=$('#target'),register=$('#register'),search=$('#search'),diag=$('#review-dialog'),drawing=$('#drawing-svg');
function message(text='',error=false,review=false){const n=review?$('#review-message'):$('#message');n.textContent=text;n.classList.toggle('error',error)}
function load(){
 try{events=readJournal(localStorage).events;loadError=false;return true}
 catch(e){loadError=true;message('Could not read local markup history. Nothing was overwritten. '+e.message,true);return false}
}
for(const [id,name] of targets){const opt=el('option',name);opt.value=id;select.append(opt)}
function selectTarget(id){
 selected=targets.some(x=>x[0]===id)?id:'';select.value=selected;$('#selection-desc').textContent=selected?label(selected):'Choose an item on the drawing';
 document.querySelectorAll('.target').forEach(e=>{e.classList.toggle('selected',e.dataset.id===selected);e.setAttribute('aria-pressed',String(e.dataset.id===selected))});
 $('#focus-item').disabled=!selected;updateSelectionLinks();
}
function updateSelectionLinks(){
 const n=project(events).filter(r=>r.target===selected).length,b=$('#show-selected');
 b.hidden=!selected||!n;b.textContent='View '+n+' markup'+(n===1?'':'s')+' on this item';
}
function showTarget(id){
 selectTarget(id);const rows=project(events).filter(r=>r.target===id);
 if(rows.length===1){openReview(rows[0].id);return}
 targetFilter=id;search.value='';limit=24;renderRegister();document.querySelector('.register').scrollIntoView({block:'nearest',behavior:'instant'});
}
function focusItem(){
 if(!selected)return;const n=document.querySelector('.target[data-id="'+selected+'"]');if(!n)return;
 const b=n.getBBox(),w=Math.max(185,b.width+42),h=Math.max(130,b.height+56),x=Math.max(-10,Math.min(750-w+10,b.x+(b.width-w)/2)),y=Math.max(-10,Math.min(400-h+10,b.y+(b.height-h)/2));drawing.setAttribute('viewBox',[x,y,w,h].join(' '));$('#fit-drawing').disabled=false;
}
function fit(){drawing.setAttribute('viewBox','0 0 750 400');$('#fit-drawing').disabled=true}
function chooseable(node,action){node.addEventListener('click',e=>{e.stopPropagation();action()});node.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();action()}})}
document.querySelectorAll('.target').forEach(e=>chooseable(e,()=>selectTarget(e.dataset.id)));
select.addEventListener('change',()=>selectTarget(select.value));$('#reset-view').addEventListener('click',()=>{selectTarget('');fit();targetFilter='';limit=24;renderRegister()});$('#focus-item').addEventListener('click',focusItem);$('#fit-drawing').addEventListener('click',fit);$('#show-selected').addEventListener('click',()=>showTarget(selected));
function persist(transition,{review=false}={}){
 if(loadError&&!load()){message('Local history cannot be opened. Save blocked; stored data was retained.',true,review);return false}
 try{events=commitJournal(localStorage,transition,crypto.randomUUID());message('Saved in this browser only.',false,review);render();return true}
 catch(e){message('Not saved: '+(e.message||String(e)),true,review);return false}
}
function eventNode(e){
 const div=el('div',undefined,'event'),t=e.type==='draft'?'Draft created · '+e.kind:'Local '+(e.action==='request'?'review request':'review note')+' · '+e.actor;
 div.append(el('p',t),el('time',fmt(e.at)),el('p',e.note));return div;
}
function renderRegister(){
 const rows=project(events),visible=filterJournal(rows,search.value,targetFilter);
 $('#count').textContent=visible.length+' of '+rows.length+' local markup'+(rows.length===1?'':'s')+' · no operational status';
 $('#target-filter').hidden=!targetFilter;$('#target-filter-label').textContent=targetFilter?label(targetFilter):'';
 register.replaceChildren();
 if(loadError)register.append(el('p','Local markup history is unavailable; stored data was retained.','empty'));else if(!visible.length)register.append(el('p',rows.length?'No matching drafts.':'Nothing marked yet. Select a drawing item to create a draft review trigger.','empty'));
 for(const r of visible.slice(0,limit)){
  const card=el('article',undefined,'card'),main=el('div'),meta=el('div'),buttons=el('div',undefined,'card-actions'),review=el('button','Review history'),locate=el('button','Locate item');
  review.type=locate.type='button';review.addEventListener('click',()=>openReview(r.id));locate.addEventListener('click',()=>{selectTarget(r.target);focusItem();document.querySelector('.drawing').scrollIntoView({block:'nearest',behavior:'instant'})});
  main.append(el('small',r.kind+' · '+label(r.target)),el('p',r.note,'note'),el('small','Source: '+r.source));meta.append(el('p',r.status,'status'),el('small','Owner: '+r.owner+' · Due '+r.due),el('small','Created '+fmt(r.at)+' · '+r.events.length+' event'+(r.events.length===1?'':'s')));
  buttons.append(review,locate);card.append(main,meta,buttons);register.append(card);
 }
 if(visible.length>limit){const more=el('button','Show more','more');more.type='button';more.onclick=()=>{limit+=24;renderRegister()};register.append(more)}
}
function renderPins(){
 const rows=project(events),pins=$('#pins');pins.replaceChildren();
 for(const [id,name,x,y] of targets){
  const n=rows.filter(r=>r.target===id).length;if(!n)continue;
  const g=svgEl('g',{class:'pin',transform:'translate('+x+' '+y+')',role:'button',tabindex:0,'aria-label':name+' · '+n+' local markup'+(n===1?'':'s')+', open'});
  const t=svgEl('text',{x:0,y:1,'pointer-events':'none'});t.textContent=n>99?'99+':n;
  g.append(svgEl('circle',{r:13,class:'badge'}),svgEl('circle',{r:1,class:'pin-hit',fill:'transparent',stroke:'transparent','stroke-width':44,'vector-effect':'non-scaling-stroke','pointer-events':'stroke'}),t);chooseable(g,()=>showTarget(id));pins.append(g);
 }
 updateSelectionLinks();
}
function renderHistory(){
 $('#history-count').textContent='('+events.length+')';
 if(!$('#history-details').open)return;
 $('#history').replaceChildren(...events.slice().reverse().slice(0,historyLimit).map(eventNode));
 if(events.length>historyLimit){const b=el('button','Show more','more');b.type='button';b.onclick=()=>{historyLimit+=40;renderHistory()};$('#history').append(b)}
}
function render(){renderPins();renderRegister();renderHistory()}
form.addEventListener('submit',e=>{
 e.preventDefault();const values=Object.fromEntries(new FormData(form)),at=new Date().toISOString(),id=crypto.randomUUID();
 if(persist(latest=>appendDraft(latest,values,at,id))){form.reset();selectTarget(values.target)}
});
search.addEventListener('input',()=>{limit=24;renderRegister()});$('#clear-filter').addEventListener('click',()=>{targetFilter='';limit=24;renderRegister()});$('#history-details').addEventListener('toggle',renderHistory);
function openReview(id,reset=true){
 const r=project(events).find(x=>x.id===id);if(!r){message('Markup no longer exists. It may have been removed in another tab.',true,true);return}
 reviewId=id;$('#review-meta').replaceChildren(el('p',r.kind+' · '+label(r.target)),el('p',r.note),el('p','Source: '+r.source+' · Owner: '+r.owner+' · Due: '+r.due),el('p',r.status));
 $('#review-history').replaceChildren(...r.events.slice().reverse().map(eventNode));if(reset){$('#review-form').reset();message('',false,true)}if(!diag.open)diag.showModal();
}
$('#review-form').addEventListener('submit',e=>{
 e.preventDefault();const values=Object.fromEntries(new FormData(e.currentTarget)),at=new Date().toISOString();
 if(persist(latest=>appendReview(latest,reviewId,values,at),{review:true})){openReview(reviewId,false);$('#review-form').reset()}
});
$('#clear-drafts').addEventListener('click',()=>{
 if((events.length||loadError)&&confirm('Delete all local flow sheet drafts and local review history in this browser? No project records are affected.')){
  try{clearJournal(localStorage);load();render();message('Local flow sheet markup history cleared.')}catch(e){message('Could not clear local history: '+e.message,true)}
 }
});
addEventListener('storage',e=>{if(e.key===null||e.key===journalKey||e.key.startsWith(journalKey+'.event.')){if(load()){render();if(diag.open)openReview(reviewId,false)}}});
load();render();selectTarget('');fit();
