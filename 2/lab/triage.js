import * as Store from '../host/store.js';
import {seedRows,past,PROJECT} from '../demo/demo.js';
import {TODAY} from '../demo/data.js';
import {validDate,shiftDate} from '../../engine/time.js';
import {whoOrAsk,me} from '../../engine/trust.js';
import {fieldEntries,fieldMessages,photoReader} from '../host/field-events.js';
import {recordURL} from '../host/core-directory.js';
import {KINDS,projectQueue,filterQueue,mappedHolds,reviewWrites,windowRange,dateLabel} from './triage-model.js';
const $=id=>document.getElementById(id), q=new URLSearchParams(location.search),feed=$('feed'),container=$('cards'),dialog=$('decision-dialog'),reader=photoReader(Store);
const input={project:$('project'),date:$('date'),kind:$('kind'),query:$('query'),order:$('order')};
const state={project:q.get('project')||PROJECT,today:validDate(q.get('date'))?q.get('date'):TODAY,mode:['queue','later','reviewed'].includes(q.get('mode'))?q.get('mode'):'queue',kind:'',query:'',order:'attention',rows:[],reviews:[],holds:new Map(),photos:new Map(),cards:[],visible:[],revision:0,reading:false,busy:false,again:false,epoch:0,worker:null,first:0,stride:490,range:'',frame:0,selection:null,undo:null};
input.date.value=state.today;
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
function button(label,fn,cls){const b=el('button',label,cls);b.type='button';b.onclick=fn;return b}
function link(label,href){const a=el('a',label);a.href=href;return a}
function toast(s,undo=null){state.undo=undo;$('toast-text').textContent=s;$('undo').hidden=!undo;$('toast').hidden=false}
function status(s){$('summary').textContent=s}
function url(){const p=new URL(location.href);p.searchParams.set('project',state.project);p.searchParams.set('date',state.today);p.searchParams.set('mode',state.mode);history.replaceState(null,'',p)}
function fact(label,value){const n=el('div',undefined,'fact');n.append(el('span',label),el('strong',value||'Not entered'));return n}
function card(c,index){
 const a=el('article',undefined,'t-card');a.dataset.key=c.k;a.dataset.index=String(index);a.style.height=(state.stride-12)+'px';
 const top=el('div',undefined,'kind');top.append(el('span',c.label),el('span',c.status));a.append(top,el('h2',c.title));
 const reason=el('div',undefined,'reason');reason.dataset.rank=String(c.rank);reason.append(el('span',c.changed?'Source changed since review':c.why,'pill'));if(c.hold)reason.append(el('span',c.hold+' linked '+(c.hold===1?'activity':'activities'),'pill'));if(c.review?.until&&c.disposition==='later')reason.append(el('span','Review '+c.review.until,'pill'));a.append(reason);
 const info=el('div',undefined,'record-info');
 if(c.detail)info.append(el('p',c.detail,'detail'));
 const facts=el('div',undefined,'facts');facts.append(fact(c.kind==='field-reports'||c.kind==='safety'?'Reported by':'Owner / with',c.owner),fact('Due',c.due?dateLabel(c.due,state.today):'Not entered'));info.append(facts);
 if(c.photo?.messageId){const slot=el('p','Photo attached','photo-slot');slot.dataset.photo=c.photo.messageId;slot.dataset.project=state.project;info.append(slot)}
 if(c.rank===0)info.append(el('p','Safety flag as captured. Follow site procedures first; reviewing here does not clear it.','safety-note'));
 const source=el('div',undefined,'source-line');source.append(link('Open source ↗',c.href),el('code',c.id));a.append(info,source);
 if(c.followups.length)a.append(link('Open existing action ↗','../apps/'+recordURL('actions',c.followups[0].id,{project:state.project})));
 const actions=el('div',undefined,'card-actions');
 if(state.mode!=='queue')actions.append(button('Return to queue',()=>save(c,'queue'), 'primary'));
 else{actions.append(button('Reviewed',()=>save(c,'reviewed'),'primary'),button('Later',()=>openDecision(c,'later')));const b=button(c.kind==='actions'||c.followups.length?'Open action':'Follow-up',()=>c.kind==='actions'?location.assign(c.href):c.followups.length?location.assign('../apps/'+recordURL('actions',c.followups[0].id,{project:state.project})):openDecision(c,'followup'));actions.append(b)}
 a.append(actions);return a
}
const observe=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){const slot=e.target;observe.unobserve(slot);reader.read(slot.dataset.photo,slot.dataset.project).then(src=>{if(src&&slot.isConnected){const img=el('img');img.className='preview-photo';img.alt='Attached field image';img.src=src;slot.replaceChildren(img)}}).catch(()=>{})}},{root:feed,rootMargin:'120px'});
function renderWindow(force=false){
 const win=windowRange(state.visible.length,feed.scrollTop,state.stride,feed.clientHeight),key=[win.start,win.end,state.stride].join(':');state.first=win.first;
 $('position').textContent=state.visible.length?(win.first+1)+' / '+state.visible.length:'0 / 0';$('prev').disabled=win.first===0;$('next').disabled=win.first>=state.visible.length-1;
 if(!force&&key===state.range)return;state.range=key;
 const focused=document.activeElement?.closest?.('.t-card')?.dataset.key;
 observe.disconnect();$('spacer-top').style.height=win.top+'px';$('spacer-bottom').style.height=win.bottom+'px';container.replaceChildren(...state.visible.slice(win.start,win.end).map((c,i)=>card(c,win.start+i)));
 for(const img of container.querySelectorAll('[data-photo]'))observe.observe(img);
 if(focused&&!Array.from(container.children).some(n=>n.dataset.key===focused))feed.focus({preventScroll:true});
}
function move(index){const n=Math.min(Math.max(index,0),Math.max(0,state.visible.length-1));feed.scrollTop=n*state.stride;renderWindow()}
function refreshQueue({keep=null,index=0}={}){
 state.cards=projectQueue(state.rows,state.reviews,{project:state.project,today:state.today,holds:state.holds,photos:state.photos});
 for(const mode of ['queue','later','reviewed'])$('count-'+mode).textContent=state.cards.filter(c=>c.disposition===mode).length;
 state.visible=filterQueue(state.cards,{mode:state.mode,kind:state.kind,query:state.query,order:state.order});
 $('empty').hidden=state.visible.length!==0;$('empty-title').textContent=state.mode==='queue'?'You’re caught up.':'Nothing in this view.';
 $('empty-copy').textContent=state.query||state.kind?'Try another filter.':'Reviewing does not close source records; changed records return to the queue.';
 const found=keep?state.visible.findIndex(c=>c.k===keep):-1;state.range='';feed.scrollTop=Math.max(0,found>=0?found:Math.min(index,state.visible.length-1))*state.stride;renderWindow(true);
 status(state.visible.length+' matching · '+state.today+(state.holds.size?' · mapped holds from PACK':' · current shared records')+(Store.lasting?'':' · tab-local storage'));url()
}
async function analyseHolds(epoch,db){
 try{state.worker?.terminate();const worker=new Worker('../apps/pack-worker.js',{type:'module'});state.worker=worker;worker.onmessage=({data})=>{worker.terminate();if(epoch!==state.epoch||data.error)return;state.holds=mappedHolds(data.rows);refreshQueue({keep:state.visible[state.first]?.k,index:state.first})};worker.onerror=()=>worker.terminate();worker.postMessage({id:epoch,db,project:state.project})}catch{}
}
async function read({keep=state.visible[state.first]?.k}={}){
 if(state.reading){state.again=true;return}state.reading=true;const epoch=++state.epoch;
 try{
  if(!(await Store.query('select 1 from records limit 1')).length){const rows=seedRows({});await Store.seed(rows,past(rows));await Store.idle()}
  const projects=await Store.list('projects')||[];if(!projects.length)throw Error('No projects in the shared store.');
  if(!projects.some(r=>r.id===state.project))state.project=projects.find(r=>r.id===PROJECT)?.id||projects[0].id;
  input.project.replaceChildren(...projects.map(r=>new Option(r.name||r.title||r.id,r.id)));input.project.value=state.project;
  const kinds=[...KINDS,'activities','components','triage-reviews'];
  const [raw,messages]=await Promise.all([Store.query("select r.kind,r.id,r.data,coalesce((select max(n) from changes c where c.kind=r.kind and c.id=r.id),0) n,(select coalesce(max(n),0) from changes) revision from records r where kind in ("+kinds.map(()=>'?').join(',')+") and (json_extract(r.data,'$.project')=? or json_extract(r.data,'$.project') is null) order by kind,pos,id",[...kinds,state.project]),fieldMessages(Store,state.project)]);
  if(epoch!==state.epoch)return;
  state.rows=raw.filter(x=>x.kind!=='triage-reviews').map(x=>({kind:x.kind,id:x.id,r:JSON.parse(x.data),n:Number(x.n)}));state.reviews=raw.filter(x=>x.kind==='triage-reviews').map(x=>JSON.parse(x.data));state.revision=Number(raw[0]?.revision||0);state.holds=new Map();reader.clear();
  const db={messages};for(const x of state.rows)(db[x.kind]??=[]).push(x.r);
  state.photos=new Map(fieldEntries(db,state.project).observations.filter(x=>x.messageId).map(x=>[x.r.id,{messageId:x.messageId}]));
  const old=input.kind.value;input.kind.replaceChildren(new Option('All types',''),...KINDS.filter(k=>db[k]?.length).map(k=>new Option(k.replaceAll('-',' '),k)));if([...input.kind.options].some(o=>o.value===old))input.kind.value=old;else state.kind='';
  refreshQueue({keep,index:state.first});analyseHolds(epoch,db)
 }catch(e){status('Could not open current project records: '+e.message);toast('Refresh the project store before reviewing.')}
 finally{state.reading=false;if(state.again){state.again=false;read()}}
}
function openDecision(c,type){
 if(state.busy||dialog.open)return;state.selection={c,type};$('decision-title').textContent=type==='later'?'Review later':'Create follow-up action';$('decision-source').textContent=c.title;$('later-fields').hidden=type!=='later';$('action-fields').hidden=type!=='followup';
 $('until').value=shiftDate(state.today,1);$('instruction').value='Follow up: '+c.title;$('owner').value=['field-reports','safety'].includes(c.kind)?'':c.owner||'';$('due').value=c.due&&c.due>=state.today?c.due:shiftDate(state.today,1);$('dialog-note').textContent=type==='later'?'Only this queue changes; source status remains unchanged.':'Creates a real open CORE action linked to the source; it does not resolve the source.';$('decision-error').textContent='';dialog.showModal()
}
async function save(c,type,more={}){
 if(state.busy)return;state.busy=true;for(const b of container.querySelectorAll('.card-actions button'))b.disabled=true;$('decision-save').disabled=true;
 try{
  if(state.reading)throw Error('Refreshing project records. Try again shortly.');
  const current=state.cards.find(x=>x.k===c.k&&x.n===c.n);
  if(!current)throw Error('Source changed. Review the latest version first.');
  const actor=me()||whoOrAsk('to review project records');if(!actor)return;
  const rows=reviewWrites(current,{state:type,actor,today:state.today,...more,actionId:'action-triage-'+crypto.randomUUID()});
  const wrote=await Store.guardedWrite(rows,state.revision,actor);
  if(Number(wrote)!==rows.length){await read();throw Error('Store did not confirm every change. Refresh and check the source.')}
  const oldIndex=state.visible.findIndex(x=>x.k===c.k),review=rows[0][2];state.revision+=rows.length;state.reviews=state.reviews.filter(r=>r.id!==review.id).concat(review);
  if(rows[1])state.rows.push({kind:'actions',id:rows[1][1],r:rows[1][2],n:state.revision});
  if(dialog.open)dialog.close();
  refreshQueue({index:Math.max(0,oldIndex)});toast(type==='reviewed'?'Reviewed · source unchanged':type==='later'?'Deferred until '+review.until+' · source unchanged':type==='followup'?'Open CORE action created · source unchanged':'Returned to queue',type==='reviewed'||type==='later'?c.k:null);
 }catch(e){if(dialog.open)$('decision-error').textContent=e.message;else toast(e.message);if(/changed since preview/i.test(e.message))await read()}
 finally{state.busy=false;for(const b of container.querySelectorAll('.card-actions button'))b.disabled=false;$('decision-save').disabled=false}
}
$('decision-form').onsubmit=e=>{e.preventDefault();const sel=state.selection;if(!sel)return;save(sel.c,sel.type,{until:$('until').value,instruction:$('instruction').value,owner:$('owner').value,due:$('due').value})};
$('decision-cancel').onclick=()=>dialog.close();$('toast-close').onclick=()=>$('toast').hidden=true;$('undo').onclick=()=>{const c=state.cards.find(x=>x.k===state.undo);if(c)save(c,'queue')};
$('filter-toggle').onclick=()=>{$('filters').hidden=!$('filters').hidden;$('filter-toggle').setAttribute('aria-expanded',String(!$('filters').hidden))};$('refresh').onclick=()=>read();
function changeMode(mode){state.mode=mode;for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode));refreshQueue()}
for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>changeMode(b.dataset.mode);
$('reset').onclick=()=>{state.query=state.kind='';input.query.value=input.kind.value='';changeMode('queue')};
input.project.onchange=()=>{state.project=input.project.value;state.rows=[];state.reviews=[];state.visible=[];state.first=0;read({keep:null})};
input.date.onchange=()=>{if(validDate(input.date.value)){state.today=input.date.value;refreshQueue()}};
input.kind.onchange=()=>{state.kind=input.kind.value;refreshQueue()};input.order.onchange=()=>{state.order=input.order.value;refreshQueue()};
let debounce;input.query.oninput=()=>{clearTimeout(debounce);debounce=setTimeout(()=>{state.query=input.query.value;refreshQueue()},100)};
$('prev').onclick=()=>move(state.first-1);$('next').onclick=()=>move(state.first+1);
feed.addEventListener('scroll',()=>{if(!state.frame)state.frame=requestAnimationFrame(()=>{state.frame=0;renderWindow()})},{passive:true});
new ResizeObserver(()=>{const n=Math.max(350,Math.min(560,feed.clientHeight-48));if(n!==state.stride){const index=state.first;state.stride=n;state.range='';move(index)}}).observe(feed);
document.addEventListener('keydown',e=>{if(dialog.open||state.busy||e.target.closest('input,textarea,select,button,a')||e.altKey||e.ctrlKey||e.metaKey)return;const c=state.visible[state.first];if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();move(state.first+(e.key==='ArrowDown'?1:-1))}else if(c&&state.mode==='queue'&&e.key==='1'){e.preventDefault();save(c,'reviewed')}else if(c&&state.mode==='queue'&&e.key==='2'){e.preventDefault();openDecision(c,'later')}else if(c&&state.mode==='queue'&&e.key==='3'&&c.kind!=='actions'&&!c.followups.length){e.preventDefault();openDecision(c,'followup')}});
let changed;Store.heard(kinds=>{if(kinds.some(k=>[...KINDS,'triage-reviews','projects','messages','activities','components'].includes(k))){clearTimeout(changed);changed=setTimeout(()=>read(),120)}});
read();
