import * as S from '../host/store.js';
import {seedRows,past,DEMO_VERSION} from '../demo/demo.js';
import {TODAY} from '../demo/data.js';
import {me,setMe} from '../../engine/trust.js';
import {validDate} from '../../engine/time.js';
import {recordRoute} from '../host/site-connections.js';
import {recordURL} from '../host/core-directory.js';
import {csvRows} from '../host/csv.js';
import {priceLine} from './scope-path-model.js';
import {KINDS as pathKinds} from './path-multiverse-engine.js';
import {MODEL,GEOMETRY,GROUP,kinds,macroRows,buildImpact,assessImpact,visibleImpact,scheduleChange,scheduleDelta,draftChange,placementRows} from '../host/design-impact-model.js';
import {centre,towerID} from '../host/site-placement-model.js';
const $=id=>document.getElementById(id),q=new URLSearchParams(location.search),frag=new URLSearchParams(location.hash.slice(1)),PAGE=35,project=MODEL;
const state={rejectWorker:null,db:{},pos:new Map(),ctx:null,impact:null,object:q.get('object')||'hi-tower-t2',mode:frag.has('target')||q.get('mode')==='placement'?'placement':'revision',revision:0,stale:false,busy:true,group:'',page:0,selected:new Set(),schedule:null,worker:null,token:0,approved:null,estimate:null,estimateError:'',saved:false};
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
const button=(t,fn,cls)=>{const b=el('button',t,cls);b.type='button';b.onclick=fn;return b};
const link=(t,href)=>{const a=el('a',t);a.href=href;return a};
const url=(stem,p={})=>stem+'?'+new URLSearchParams(Object.entries(p).filter(([,v])=>v!==''&&v!=null));
const num=n=>Number(n).toLocaleString('en-CA'),money=v=>v===null||v===''||v===undefined||!Number.isFinite(Number(v))?'Not assessed':new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD',maximumFractionDigits:0}).format(Number(v));
const name=r=>r.title||r.name||r.element||r.part||r.id;
const status=(t,err=false)=>{$('di-status').textContent=t;$('di-status').classList.toggle('di-error',err)};
const target=()=>[$('di-east').value.trim()?Number($('di-east').value):NaN,$('di-north').value.trim()?Number($('di-north').value):NaN];
const date=()=> $('di-date').value;
let concept=null;
try{const c=JSON.parse(frag.get('concept')||'null');if(c&&Array.isArray(c.box)&&[4,6].includes(c.box.length)&&c.box.every(Number.isFinite))concept={source:'Xtrůd concept study',box:c.box,area:Number.isFinite(c.area)?c.area:null};}catch{}
const ns='http://www.w3.org/2000/svg';
const rect=(b,attrs)=>{const r=document.createElementNS(ns,'rect');for(const[k,v] of Object.entries({x:b[0],y:-b[3],width:b[1]-b[0],height:b[3]-b[2],...attrs}))r.setAttribute(k,v);return r};
function mapDraw(i){
 const g=$('di-map');g.replaceChildren();
 for(const r of macroRows(state.ctx.source))if(r.id!==i.root.id&&r.id!=='hi-harbour')for(const b of (r.shapes||[]).filter(s=>Array.isArray(s)&&s.length===6))g.append(rect(b,{fill:r.id==='hi-island-fill'?'#b9b18b':'#596c79',stroke:'#253b47','stroke-width':1,opacity:r.id==='hi-island-fill'?1:.8}));
 g.append(rect(i.root.box,{fill:'#437c9c',stroke:'#ecf4f7','stroke-width':3}));
 if(i.placement.changed)g.append(rect(i.placement.box,{fill:'#e9a83c44',stroke:i.placement.errors.length?'#f06d61':'#ffd279','stroke-dasharray':'8 4','stroke-width':4}));
}
function nav(){
 const p={project,model:MODEL,object:state.object};const nav=$('di-nav');nav.replaceChildren(link('SITE model',url('site.html',{project,show:state.object})),link('Inspect / GIS',url('site-inspect.html',p)),link('Xtrůd',url('/parametricIDE/',{part:state.object,kind:GEOMETRY})),link('Change orders',url('commercial-controls.html',{project,mode:'changes'})));
 if(towerID(state.object)){const back=link('Tower placement',url('site-placement.html',p));nav.prepend(back)}
}
function routeState(){
 const u=new URL(location.href);u.searchParams.set('project',project);u.searchParams.set('object',state.object);u.searchParams.set('mode',state.mode);
 const f=new URLSearchParams();if(state.mode==='placement'&&target().every(Number.isFinite))f.set('target',JSON.stringify(target()));if(concept)f.set('concept',JSON.stringify(concept));u.hash=f.toString();
 history.replaceState(null,'',u);
}
function setRoot(initial=false){
 const root=state.ctx.x.all.get(state.object);if(!root)return;
 if(!towerID(root.id))state.mode='revision';$('di-mode').value=state.mode;$('di-mode').querySelector('[value="placement"]').disabled=!towerID(root.id);
 const c=centre(root.box);let xy=c;
 if(initial&&frag.has('target')){try{const p=JSON.parse(frag.get('target'));if(Array.isArray(p)&&p.length===2&&p.every(Number.isFinite))xy=p}catch{}}
 $('di-east').value=xy[0];$('di-north').value=xy[1];$('di-title').value='Design change: '+name(root).replace('<1>','');
 state.selected.clear();state.group='';state.page=0;nav();update();
}
function kpis(i){
 const k=$('di-kpis');k.replaceChildren();
 const vals=[['Geometry members',num(i.parts.length)],['Linked activities',num(i.activities.length)],['Work assignments',num(i.packageIds.length)],['Records to screen',num(i.results.length-i.parts.length-i.componentIds.length)],['Macro allowance',money(i.directCost)]];
 for(const [label,value] of vals){const d=el('div',undefined,'di-kpi');d.append(el('b',value),el('span',label));k.append(d)}
 const parts=[];
 if(i.started.length)parts.push(i.started.length+' directly linked activities have reported progress. A design study does not relocate completed work or survey observations.');
 if(i.completed.length)parts.push(i.completed.length+' direct activities are completed.');
 if(i.ambiguity.length)parts.push(i.ambiguity.length+' ambiguous geometry links were excluded.');
 if(concept)parts.push('Xtrůd concept footprint '+(concept.area??'unassessed')+' m²; selected model envelope '+num((i.root.box[1]-i.root.box[0])*(i.root.box[3]-i.root.box[2]))+' m². Separate conceptual envelopes, not a replacement or takeoff.');
 parts.push('Macro allowance is stored context ('+i.pricedMacroCount+'/'+i.macroCount+' priced macro components), not change value. Schedule and cost are unchanged until separately approved.');
 $('di-note').textContent=parts.join(' ');
}
function rowsView(){
 const i=state.impact;if(!i)return;
 const groupRoot=$('di-groups');groupRoot.replaceChildren();
 const names=['',...Object.keys(i.counts)];for(const g of names){const b=button((g||'All')+' '+num(g?i.counts[g]:i.results.length),()=>{state.group=g;state.page=0;rowsView()});b.setAttribute('aria-pressed',String(state.group===g));groupRoot.append(b)}
 let rows=visibleImpact(i,{group:state.group,role:$('di-role').value,search:$('di-search').value});state.page=Math.min(state.page,Math.max(0,Math.ceil(rows.length/PAGE)-1));
 $('di-count').textContent=num(rows.length)+' matching · '+num(i.results.length)+' total';
 const body=$('di-rows');body.replaceChildren();for(const {record:r,roles,reasons} of rows.slice(state.page*PAGE,(state.page+1)*PAGE)){
  const tr=el('tr');tr.dataset.recordKind=r.kind;tr.dataset.recordId=r.id;
  let href=recordRoute(r,project,date());if(r.kind===GEOMETRY)href=url('site-inspect.html',{project,model:MODEL,object:r.id});if(r.kind==='wbs'&&['CWP','IWP'].includes(r.type))href=url('pack.html',{project,show:r.id});
  const a=el('td');a.append(link(name(r),href||recordURL(r.kind,r.id,{project})||url('core-record.html',{kind:r.kind,id:r.id})),el('small',r.id+(r.detailReference?' · reference only':'')));const b=el('td',roles.join(', '));b.append(el('small',reasons.slice(0,2).join('; ')+(reasons.length>2?' · +'+(reasons.length-2)+' more':'')));const c=el('td',r.status||'—');c.append(el('small',r.owner||r.lead||r.reviewer||''));
  const d=el('td');const check=el('input');check.type='checkbox';check.className='di-check';check.setAttribute('aria-label','Link '+name(r)+' to draft');check.checked=state.selected.has(r.id)||i.suggested.includes(r.id);check.disabled=i.suggested.includes(r.id)||state.busy||state.saved;
  check.onchange=()=>{check.checked?state.selected.add(r.id):state.selected.delete(r.id);selectionNote()};d.append(check);tr.append(a,b,c,d);body.append(tr);
 }
 $('di-pages').textContent=rows.length?num(state.page*PAGE+1)+'–'+num(Math.min(rows.length,(state.page+1)*PAGE))+' of '+num(rows.length):'No matching records';
 $('di-prev').disabled=state.page===0;$('di-next').disabled=(state.page+1)*PAGE>=rows.length;selectionNote();
}
function selectionNote(){
 if(!state.impact)return;$('di-selected').textContent=state.impact.suggested.length+' core source links + '+state.selected.size+' selected for follow-up. All screen counts saved in the assessment.';
}
function invalidateSchedule(){state.schedule=null;state.token++;if(state.rejectWorker){const reject=state.rejectWorker;state.rejectWorker=null;reject(Error('Forecast cancelled; source or inputs changed.'))}if(state.worker){state.worker.terminate();state.worker=null}$('di-forecast').textContent='Not modelled.';controls()}
function activityChoices(i){const chosen=$('di-activity').value;const list=i.activities.filter(a=>Number(a.pct)<100&&a['activity-type']!=='Milestone'&&(!(!a['activity-type']&&a.start===a.finish&&!a.crew)));$('di-activity').replaceChildren(...list.map(a=>new Option(name(a)+(Number(a.pct)>0?' · underway':''),a.id)));if(list.some(a=>a.id===chosen))$('di-activity').value=chosen}
function controls(){
 const good=state.impact&&!state.stale&&!state.busy&&!state.saved&&S.lasting;
 $('di-save').disabled=!good;
 $('di-apply').hidden=state.mode!=='placement';$('di-apply').disabled=!good||!state.impact?.placement?.changed||!!state.impact?.placement?.errors.length||state.db.meta?.[0]?.version!==DEMO_VERSION;
 $('di-run').disabled=!good||!$('di-activity').value||!validDate(date());
 $('di-commit').disabled=state.busy||state.stale;
 $('di-reload').disabled=state.busy;
 for(const id of ['di-object','di-mode','di-date','di-east','di-north','di-reset','di-activity','di-days'])$(id).disabled=state.busy;
 if(state.stale)$('di-note').textContent='Project records changed since this snapshot. Reload before committing. No draft will overwrite a newer version.';
}
function update(){
 if(!state.ctx)return;invalidateSchedule();state.approved=null;state.saved=false;$('di-result').replaceChildren();
 state.impact=null;try{
 const xy=state.mode==='placement'?target():null;const i=assessImpact(state.ctx,state.object,xy);state.impact=i;
 state.selected=new Set([...state.selected].filter(id=>i.results.some(r=>r.record.id===id)));state.page=0;
 $('di-position').hidden=!i.placement;if(i.placement){$('di-old').textContent='Saved centre: '+i.placement.old.join(', ')+' m';$('di-displacement').textContent='Δ '+i.placement.dx+' m east / '+i.placement.dy+' m north';$('di-conflicts').replaceChildren();for(const e of i.placement.errors)$('di-conflicts').append(el('p',e,'di-error'));for(const w of i.placement.warnings)$('di-conflicts').append(el('p',w,'di-warn'));if(!i.placement.errors.length&&!i.placement.warnings.length)$('di-conflicts').append(el('p','No macro envelope clash or footprint violation in this screen.','di-muted'));mapDraw(i);const list=$('di-interfaces');list.replaceChildren();for(const r of i.interfaces){const row=el('p');row.append(link(r.title,url('site-inspect.html',{project,model:MODEL,object:r.id})),document.createTextNode(' · '+r.before.toFixed(1)+' → '+r.after.toFixed(1)+' m'));list.append(row)}}
 kpis(i);activityChoices(i);rowsView();routeState();status('Reviewed source loaded · no projected changes have been committed.');
 }catch(e){$('di-conflicts').textContent=e.message;status(e.message,true);$('di-rows').replaceChildren()}
 controls();
}
function estimate(){
 const desc=$('di-estimate-desc').value,qty=$('di-qty').value,unit=$('di-unit').value,rate=$('di-rate').value,allowance=$('di-allowance').value;
 if(![desc,qty,unit,rate,allowance].some(v=>v.trim())){state.estimate=null;state.estimateError='';$('di-estimate').textContent='Not assessed';return}
 const raw={description:desc,quantity:qty,unit,rate,allowance},p=priceLine(raw);state.estimateError=p.error||'';state.estimate=p.error?null:{...raw,...p};$('di-estimate').textContent=p.error||'Illustrative incremental amount: '+money(p.total);
}
async function read(){
 state.busy=true;state.saved=false;state.stale=false;state.impact=null;invalidateSchedule();controls();status('Reading scoped project records…');
 try{
 await S.idle();if(!Number((await S.query('select count(*) n from records'))[0]?.n)){const rows=seedRows({});await S.seed(rows,past(rows));await S.idle()}
 const ks=[...new Set([...kinds,...pathKinds,'model-sites','meta'])];
 const rows=await S.query("select kind,id,pos,case when kind='field-reports' then json_object('id',id,'title',data->>'title','project',data->>'project','status',data->>'status','owner',coalesce(data->>'owner',data->>'by'),'type',data->>'type','links',json_extract(data,'$.links'),'from',data->>'from','about',json_extract(data,'$.about')) else data end data,(select coalesce(max(n),0) from changes) revision from records where kind in ("+ks.map(()=>'?').join(',')+") and (kind='meta' or id=? or coalesce(json_extract(data,'$.project'),'') in ('',?) or kind='model-elements' and json_extract(data,'$.model')=?) order by kind,pos",[...ks,project,project,MODEL]);
 const db={},pos=new Map();for(const row of rows){const r=JSON.parse(row.data);(db[row.kind]??=[]).push(r);pos.set(row.kind+'/'+row.id,row.pos)}
 if(!(db.projects||[]).some(r=>r.id===project)||!db[GEOMETRY]?.length)throw Error('The Harbour Island project is not in this browser.');
 state.db=db;state.pos=pos;state.revision=Number(rows[0]?.revision);const sources=kinds.flatMap(k=>(db[k]||[]).map(r=>({...r,recordKind:r.kind,kind:k})));state.ctx=buildImpact(sources,project,MODEL);
 const options=macroRows(sources);$('di-object').replaceChildren(...options.map(r=>new Option(name(r).replace('<1>',''),r.id)));if(!options.some(r=>r.id===state.object)){const prior=sources.find(r=>r.id===state.object);state.object=prior?.macroOf||prior?.detailOf||'hi-tower-t2';if(!options.some(r=>r.id===state.object))state.object=options[0]?.id}
 $('di-object').value=state.object;$('di-date').value=validDate(q.get('date'))?q.get('date'):TODAY;
 state.busy=false;$('di-work').hidden=false;setRoot(true);estimate();if(!S.lasting)status('Read-only: persistent SQLite storage is unavailable.',true)
 }catch(e){state.busy=false;status(e.message,true);$('di-work').hidden=true}finally{controls()}
}
function runWorker(worker,payload){
 return new Promise((resolve,reject)=>{state.rejectWorker=reject;worker.onmessage=e=>{state.rejectWorker=null;if(e.data.error)reject(Error(e.data.error));else resolve(e.data)};worker.onerror=e=>{state.rejectWorker=null;reject(Error(e.message||'Forecast worker failed'))};worker.postMessage(payload)})
}
$('di-run').onclick=async()=>{
 if(!state.impact)return;invalidateSchedule();const token=state.token;state.busy=true;controls();$('di-forecast').textContent='Calculating native PATH forecast…';
 const w=new Worker(new URL('path-multiverse-engine.js',import.meta.url),{type:'module'});state.worker=w;
 try{
 const db=Object.fromEntries(pathKinds.map(k=>[k,state.db[k]||[]]));const base=await runWorker(w,{id:1,db,project,date:date(),runs:500});
 if(state.token!==token||state.stale)return;
 const change=scheduleChange(state.impact,base.baseline,$('di-activity').value,$('di-days').value);
 const result=await runWorker(w,{id:2,branches:[{id:'design-change',changes:[change]}]});
 if(state.token!==token||state.stale)return;const branch=result.results?.[0];if(branch?.error)throw Error(branch.error);
 const d=scheduleDelta(base.baseline,branch?.result);state.schedule={assumption:change,additionalWorkingDays:Number($('di-days').value),result:d};
 const grid=el('div',undefined,'di-forecast-grid');for(const [k,v] of [['Forecast finish',d.finishBefore+' → '+d.finishAfter],['P80 finish',d.p80Before+' → '+d.p80After],['Finish shift',d.finishDelta+' calendar days'],['P80 modeled cost Δ',moneySigned(d.cost80After-d.cost80Before)]]){const e=el('div');e.append(el('small',k),el('p',v));grid.append(e)}
 const ul=el('ul',undefined,'di-moves');for(const r of d.moved.sort((a,b)=>Math.abs(b.delta)-Math.abs(a.delta))){const li=el('li');li.append(link(r.name,url('path-controls.html',{project,activity:r.id,date:date()})),el('div',r.before+' → '+r.after+' ('+r.delta+' d)'+(r.criticalAfter!==r.criticalBefore?' · criticality changed':'')));ul.append(li)}
 $('di-forecast').replaceChildren(grid,el('p',d.runs+' native runs · '+d.moved.length+' activities with changed dates, float or criticality. Modeled delay exposure is separate from the direct estimate.','di-muted'),ul);
 }catch(e){if(state.token===token)$('di-forecast').textContent='Not modelled: '+e.message}
 finally{w.terminate();if(state.worker===w)state.worker=null;state.busy=false;controls()}
};
function moneySigned(v){return Number.isFinite(v)?(v>0?'+':'')+new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD',maximumFractionDigits:0}).format(v):'Not assessed'}
function review(mode){
 try{
  if(state.stale||!S.lasting||!state.impact||state.saved)throw Error('Reload the source before reviewing changes.');
  estimate();if(state.estimateError)throw Error('Correct the estimate or clear the optional fields: '+state.estimateError);
  const actionFields={owner:$('di-action-owner').value,due:$('di-action-due').value};const action=(actionFields.owner.trim()||actionFields.due)?actionFields:null;
  const id='change-design-'+crypto.randomUUID(),actionId='action-design-'+crypto.randomUUID();
  const review=draftChange({id,project,title:$('di-title').value,reason:$('di-reason').value,date:date(),reviewer:$('di-who').value,impact:state.impact,selected:[...state.selected],estimate:state.estimate,schedule:state.schedule,mode,action,actionId});
  let geometry=[];if(concept)review.change.designImpact.concept=concept;
  if(mode==='placement'){if(state.db.meta?.[0]?.version!==DEMO_VERSION)throw Error('Complete the model upgrade before placement.');geometry=placementRows(state.impact,state.db[GEOMETRY],state.db.laydown)}
  state.approved={...review,geometry,revision:state.revision,who:$('di-who').value.trim()};
  const root=$('di-review-content');root.replaceChildren(el('p',review.change.title),el('p','Draft potential change · '+review.change.links.split(', ').length+' source / follow-up links.'),el('p','Commercial value: '+money(review.change.value)+' · modeled finish shift: '+(state.schedule?state.schedule.result.finishDelta+' calendar days':'not assessed')));
  root.append(el('p',geometry.length?'Also move '+geometry.length+' geometry members in the same local transaction. This is fictional design placement, not authorisation to move constructed work.':'No geometry will be changed.'),el('p',review.action?'Create one open follow-up action for '+review.action.owner+' due '+review.action.due+'.':'No follow-up action created.'),el('p','Official activity dates, costs, requirement decisions, release approvals, field locations and independently placed infrastructure remain unchanged.','di-muted'));
  if(state.impact.placement){for(const e of state.impact.placement.errors)root.append(el('p',e,'di-error'));for(const w of state.impact.placement.warnings)root.append(el('p',w,'di-warn'))}
  $('di-review-error').textContent='';$('di-review').showModal();
 }catch(e){status(e.message,true)}
}
$('di-save').onclick=()=>review('assessment');$('di-apply').onclick=()=>review('placement');$('di-cancel').onclick=()=>{$('di-review').close();state.approved=null};
$('di-commit').onclick=async()=>{
 if(state.busy||state.stale||!state.approved)return;
 const a=state.approved;state.busy=true;controls();$('di-review-error').textContent='Saving reviewed transaction…';
 try{
 const next=kind=>Math.max(-1,...[...state.pos].filter(([k])=>k.startsWith(kind+'/')).map(([,v])=>Number(v)))+1;
 const puts=[['changes',a.change.id,a.change,next('changes')],...a.geometry.map(r=>[GEOMETRY,r.id,r,state.pos.get(GEOMETRY+'/'+r.id)])];if(a.action)puts.push(['actions',a.action.id,a.action,next('actions')]);
 const n=await S.guardedWrite(puts,a.revision,a.who);if(n!==puts.length)throw Error('Unexpected number of records saved.');
 state.saved=true;state.stale=true;state.approved=null;setMe(a.who);$('di-review').close();
 const verify=await S.query("select kind,id,data from records where (kind='changes' and id=?) or (kind='actions' and id=?) or (kind='model-elements' and id=?)",[a.change.id,a.action?.id||'',a.geometry.length?state.object:'']);
 const ok=verify.some(r=>r.kind==='changes'&&JSON.parse(r.data).status==='Draft')&&(!a.action||verify.some(r=>r.kind==='actions'))&&(!a.geometry.length||verify.some(r=>r.kind===GEOMETRY&&JSON.stringify(JSON.parse(r.data).sitePlacement?.center)===JSON.stringify(state.impact.placement.target)));
 $('di-result').replaceChildren(el('p',ok?'Saved and verified.':'Save completed; reload to confirm readback.'),link('Open draft change record',url('commercial-controls.html',{project,mode:'changes',show:a.change.id})),link('Change orders',url('commercial-controls.html',{project,mode:'changes'})));
 if(a.action)$('di-result').append(link('Open review action',url('actions.html',{show:a.action.id})));
 if(a.geometry.length)$('di-result').append(link('Inspect moved assembly',url('site-inspect.html',{project,model:MODEL,object:state.object})));
 status(ok?'Reviewed design change saved and verified.':'Saved; readback needs verification.',!ok);
 }catch(e){state.stale=true;$('di-review-error').textContent=e.message;status('Not confirmed: '+e.message,true)}
 finally{state.busy=false;controls()}
};
$('di-export').onclick=()=>{if(!state.impact)return;const rows=visibleImpact(state.impact,{group:state.group,role:$('di-role').value,search:$('di-search').value});const csv=csvRows([['Kind','ID','Title','Relationship','Status','Owner','Basis'],...rows.map(x=>[x.record.kind,x.record.id,name(x.record),x.roles.join('; '),x.record.status||'',x.record.owner||'',x.reasons.join('; ')])],true),href=URL.createObjectURL(new Blob([csv],{type:'text/csv'})),a=link('Download',href);a.download='design-impact.csv';a.click();setTimeout(()=>URL.revokeObjectURL(href),3000)};
$('di-object').onchange=()=>{state.object=$('di-object').value;setRoot()};$('di-mode').onchange=()=>{state.mode=$('di-mode').value;update()};
for(const id of ['di-east','di-north'])$(id).oninput=update;
$('di-reset').onclick=()=>{const p=centre(state.impact.root.box);$('di-east').value=p[0];$('di-north').value=p[1];update()};
$('di-date').onchange=()=>{invalidateSchedule();controls()};$('di-activity').onchange=invalidateSchedule;$('di-days').oninput=invalidateSchedule;
for(const id of ['di-estimate-desc','di-qty','di-unit','di-rate','di-allowance'])$(id).oninput=estimate;
$('di-search').oninput=()=>{state.page=0;rowsView()};$('di-role').onchange=()=>{state.page=0;rowsView()};$('di-prev').onclick=()=>{state.page--;rowsView()};$('di-next').onclick=()=>{state.page++;rowsView()};$('di-reload').onclick=read;
$('di-who').value=me();S.heard(()=>{state.stale=true;invalidateSchedule();controls();status('Another tab changed records. Reload before reviewing or saving.',true);if($('di-review').open)$('di-review-error').textContent='Source changed; reload before applying.'});
if(q.get('project')&&q.get('project')!==project&&q.get('project')!=='ALL')status('This design study is available only for fictional Harbour Island.',true);else read();
