import {targets,appendDraft,appendReview,project} from './flowsheet-model.js';
const $=s=>document.querySelector(s),ns='http://www.w3.org/2000/svg',key='taskiap.lab.flowsheet.v1';
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
const svgEl=(tag,attrs)=>{const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e};
let events=[],selected='',reviewId='';
try{const stored=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(stored))events=stored}catch{$('#message').textContent='Local drafts could not be loaded.'}
const fmt=t=>new Date(t).toLocaleString('en-CA',{dateStyle:'medium',timeStyle:'short'});
const label=id=>targets.find(x=>x[0]===id)?.[1]||'Unknown item';
const form=$('#new-mark'),select=$('#target'),register=$('#register'),search=$('#search'),diag=$('#review-dialog');
for(const [id,name] of targets){const opt=el('option',name);opt.value=id;select.append(opt)}
function selectTarget(id){
 selected=id;select.value=id;$('#selection-desc').textContent=id?label(id):'Choose an item on the drawing';
 document.querySelectorAll('.target').forEach(e=>{e.classList.toggle('selected',e.dataset.id===id);e.setAttribute('aria-pressed',String(e.dataset.id===id))});
}
document.querySelectorAll('.target').forEach(e=>{
 e.addEventListener('click',()=>selectTarget(e.dataset.id));
 e.addEventListener('keydown',event=>{if(['Enter',' '].includes(event.key)){event.preventDefault();selectTarget(e.dataset.id)}});
});
select.addEventListener('change',()=>selectTarget(select.value));$('#reset-view').addEventListener('click',()=>selectTarget(''));
function persist(next){
 try{localStorage.setItem(key,JSON.stringify(next));events=next;$('#message').textContent='Saved in this browser only.';render();return true}catch{$('#message').textContent='Draft not saved: local browser storage is unavailable or full.';return false}
}
function eventNode(e){
 const div=el('div',undefined,'event');
 const title=e.type==='draft'?'Draft created · '+e.kind:'Local '+(e.action==='request'?'review request':'review note')+' · '+e.actor;
 div.append(el('p',title),el('time',fmt(e.at)),el('p',e.note));return div;
}
function render(){
 const rows=project(events),query=search.value.trim().toLowerCase();
 $('#count').textContent=rows.length+' local markup'+(rows.length===1?'':'s')+' · no operational status';
 register.replaceChildren();
 const visible=rows.filter(r=>[r.kind,label(r.target),r.source,r.owner,r.note,r.status,r.due].join(' ').toLowerCase().includes(query));
 if(!visible.length)register.append(el('p',rows.length?'No matching drafts.':'Nothing marked yet. Select a drawing item to create a draft review trigger.','empty'));
 for(const r of visible){
  const card=el('article',undefined,'card'),main=el('div'),meta=el('div'),button=el('button','Review history');
  button.type='button';button.addEventListener('click',()=>openReview(r.id));
  main.append(el('small',r.kind+' · '+label(r.target)),el('p',r.note,'note'),el('small','Source: '+r.source));
  meta.append(el('p',r.status,'status'),el('small','Owner: '+r.owner+' · Due '+r.due),el('small','Created '+fmt(r.at)));
  card.append(main,meta,button);register.append(card);
 }
 const pins=$('#pins');pins.replaceChildren();
 for(const [id,,x,y] of targets){
  const n=rows.filter(r=>r.target===id).length;if(!n)continue;
  const g=svgEl('g',{class:'pin',transform:'translate('+x+' '+y+')','pointer-events':'none'});
  const t=svgEl('text',{x:0,y:1});t.textContent=n>99?'99+':n;
  g.append(svgEl('circle',{r:13}),t);pins.append(g);
 }
 $('#history-count').textContent='('+events.length+')';
 $('#history').replaceChildren(...events.slice().reverse().map(eventNode));
}
form.addEventListener('submit',e=>{
 e.preventDefault();try{const values=Object.fromEntries(new FormData(form));if(persist(appendDraft(events,values,new Date().toISOString(),crypto.randomUUID()))){form.reset();selectTarget(values.target);}}catch(err){$('#message').textContent=err.message}
});
search.addEventListener('input',render);
function openReview(id){
 const r=project(events).find(x=>x.id===id);if(!r)return;
 reviewId=id;$('#review-meta').replaceChildren(el('p',r.kind+' · '+label(r.target)),el('p',r.note),el('p','Source: '+r.source+' · Owner: '+r.owner+' · Due: '+r.due),el('p',r.status));
 $('#review-history').replaceChildren(...r.events.slice().reverse().map(eventNode));$('#review-form').reset();if(!diag.open)diag.showModal();
}
$('#review-form').addEventListener('submit',e=>{
 e.preventDefault();try{if(persist(appendReview(events,reviewId,Object.fromEntries(new FormData(e.currentTarget)),new Date().toISOString())))openReview(reviewId)}catch(err){$('#message').textContent=err.message}
});
$('#clear-drafts').addEventListener('click',()=>{if(events.length&&confirm('Delete all local flow sheet drafts and local review history in this browser? No project records are affected.'))persist([])});
render();selectTarget('');
