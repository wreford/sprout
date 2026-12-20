import * as St from '../host/store.js';
import {seedRows,past,PROJECT} from '../demo/demo.js';
import {TODAY} from '../demo/data.js';
import {HOLDING} from './site-path-engine.js';
import {scopeModel,priceLine,monthlyPhase,csv} from './scope-path-model.js';
const $=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const query=new URL(location.href).searchParams;
const dateOK=d=>/^\d{4}-\d{2}-\d{2}$/.test(d||'')&&Number.isFinite(Date.parse(d+'T00:00:00Z'))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;
const money=v=>v==null?'—':new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD',minimumFractionDigits:0,maximumFractionDigits:2}).format(v);
const link=(page,params)=>page+'?'+new URLSearchParams(params).toString(),amount=o=>money(o.amount),coverage=o=>o.total?o.count+' of '+o.total+' records have values':'No matching records';
const KINDS=[...new Set(['projects','activities','wbs','commitments','components','standards',...HOLDING])];
let project=query.get('project')||PROJECT,selected=query.get('wbs')||query.get('show')||'',chosenActivity=query.get('activity')||'',date=dateOK(query.get('date'))?query.get('date'):TODAY,db={},model=null,lines=[],plan=null,planState='Not calculated',busy=false,queued=false,worker=null,generation=0;
$('data-date').value=date;
const key=()=>JSON.stringify(['taskiap.scope-path.estimate.v1',project,selected]);
const categories=['Labour','Material','Equipment','Subcontract','Indirect','Other'];
function readDraft(){try{const rows=JSON.parse(localStorage.getItem(key())||'[]');return Array.isArray(rows)?rows.filter(r=>r&&typeof r==='object').slice(0,500).map(r=>({id:String(r.id||crypto.randomUUID()),description:String(r.description||''),category:categories.includes(r.category)?r.category:'Other',unit:String(r.unit||''),quantity:String(r.quantity??''),rate:String(r.rate??''),allowance:String(r.allowance??''),basis:String(r.basis||''),activity:String(r.activity||'')})):[]}catch{return []}}
function saveDraft(){try{localStorage.setItem(key(),JSON.stringify(lines));$('save-state').textContent='Draft kept on this browser for this scope.'}catch{$('save-state').textContent='Could not keep the draft. Export CSV before leaving.'}}
function params(){const u=new URL(location.href);for(const [k,v] of Object.entries({project,wbs:selected,activity:chosenActivity,date}))v?u.searchParams.set(k,v):u.searchParams.delete(k);u.searchParams.delete('show');history.replaceState(null,'',u)}
const card=(label,value,sub)=>'<div class="est-card"><span>'+esc(label)+'</span><strong>'+esc(value)+'</strong><small>'+esc(sub)+'</small></div>';
const range=(s,f)=>s&&f?s+' → '+f:s||f||'No dates';
function renderScope(){
 model=scopeModel(db,project,selected,plan?.rows);selected=model.node?.id||'';
 $('scope').innerHTML=model.nodes.map(r=>'<option value="'+esc(r.id)+'">'+esc(model.paths[r.id])+'</option>').join('');$('scope').value=selected;
 $('scope-link').href=link('wbs.html',{show:selected,project});$('path-link').href=link('path.html',{project});
 const p=(db.projects||[]).find(r=>r.id===project);
 $('summary').innerHTML=card('WBS budget roll-up',money(model.budget.amount),model.budget.used.length+' contributing WBS nodes')+card('Commitment values',amount(model.committed),coverage(model.committed))+card('Invoiced',amount(model.invoiced),coverage(model.invoiced))+card('Stored model estimates',amount(model.modelCost),coverage(model.modelCost));
 $('schedule-state').textContent=planState;
 $('schedule-summary').innerHTML=card('Baseline span',range(model.baselineStart,model.baselineFinish),model.baselineComplete?'All linked activities have baseline dates':'Partial or missing baseline')+card(model.fullPlan?'Calculated forecast span':'Stored / partial current dates',range(model.forecastStart,model.forecastFinish),model.fullPlan?'PATH network and holds at '+date:'Not a calculated whole-branch forecast')+card('Finish variance',model.variance==null||!model.baselineComplete||!model.forecastComplete?'—':(model.variance>0?'+':'')+model.variance+' days','Calendar days between latest mapped finishes');
 $('activities').innerHTML=model.acts.length?model.acts.map(a=>'<div class="source-row"><div><a href="'+esc(link('schedule.html',{show:a.id,project}))+'"><strong>'+esc(a.name||a.id)+'</strong></a><small>'+esc(a.id)+' · '+esc(model.paths[a.wbs]||a.wbs)+'</small><small>Baseline '+esc(range(a.bstart,a.bfinish))+' · '+(a.calculated?'Forecast':'Stored')+' '+esc(range(a.forecastStart,a.forecastFinish))+'</small></div><span class="n">'+(typeof a.pct==='number'?esc(a.pct)+'% stored':'Progress unknown')+'</span><button type="button" data-activity="'+esc(a.id)+'">Estimate</button></div>').join(''):'<p class="empty">No schedule activity references this branch.</p>';
 $('commitments').innerHTML=model.commits.length?model.commits.map(c=>'<div class="source-row"><div><a href="'+esc(link('commitments.html',{show:c.id,project}))+'"><strong>'+esc(c.title||c.id)+'</strong></a><small>'+esc(c.status||'No status')+' · '+esc(model.paths[c.wbs]||c.wbs)+'</small></div><span class="n">Value '+esc(money(c.value))+'<br>Invoiced '+esc(money(c.invoiced))+'</span></div>').join(''):'<p class="empty">No commitments are mapped to this branch.</p>';
 $('components').innerHTML=model.comps.length?model.comps.map(c=>'<div class="source-row"><div><strong>'+esc(c.name||c.id)+'</strong><small>'+esc(c.ifc||c.part||c.id)+' · '+esc(model.paths[c.wbs]||c.wbs)+'</small>'+(c.activity?'<a href="'+esc(link('schedule.html',{show:c.activity,project}))+'">Open linked activity</a>':'')+'</div><span class="n">'+esc(money(c.cost))+'</span></div>').join(''):'<p class="empty">No model components are mapped to this branch.</p>';
 $('standards').innerHTML=(db.standards||[]).filter(s=>!s.project||s.project===project).filter(s=>typeof s.first==='number'&&s.first>=0&&s.unit).map(s=>'<div class="rate-row"><div><strong>'+esc(s.title||s.id)+'</strong><small>'+esc(money(s.first))+' / '+esc(s.unit)+' · '+esc(s.id)+'</small></div><button type="button" data-standard="'+esc(s.id)+'">Use rate</button></div>').join('')||'<p class="empty">No stored standard unit rates.</p>';
 $('workspace').hidden=!model.node;params();
}
function lineInput(l,key,label,opts=''){return '<label>'+label+'<input data-field="'+key+'" value="'+esc(l[key])+'" '+opts+'></label>'}
function renderLines(){
 const focused=document.activeElement, field=focused?.dataset.field, row=focused?.closest('[data-line]')?.dataset.line;
 const cursor=field&&row&&typeof focused.selectionStart==='number'?[focused.selectionStart,focused.selectionEnd]:null;
 $('lines').innerHTML=lines.map(l=>'<article class="est-line" data-line="'+esc(l.id)+'">'+lineInput(l,'description','Description','placeholder="e.g. Concrete placement"')+'<label>Cost type<select data-field="category">'+categories.map(c=>'<option '+(c===l.category?'selected':'')+'>'+esc(c)+'</option>').join('')+'</select></label>'+lineInput(l,'unit','Unit','placeholder="m³, h, ea"')+lineInput(l,'quantity','Quantity','type="number" min="0" step="any" inputmode="decimal"')+lineInput(l,'rate','CAD / unit','type="number" min="0" step="any" inputmode="decimal"')+lineInput(l,'allowance','Allowance %','type="number" min="0" max="100" step="any" inputmode="decimal"')+ '<label class="basis">Rate / quantity basis<input data-field="basis" value="'+esc(l.basis)+'" placeholder="Supplier quote, takeoff, crew build-up…"></label><label class="allocation">Phase against activity<select data-field="activity"><option value="">Unallocated</option>'+(!model.acts.some(a=>a.id===l.activity)&&l.activity?'<option value="'+esc(l.activity)+'" selected>Unmapped · '+esc(l.activity)+'</option>':'')+model.acts.map(a=>'<option value="'+esc(a.id)+'" '+(l.activity===a.id?'selected':'')+'>'+esc(a.name||a.id)+'</option>').join('')+'</select></label><div class="line-actions"><button type="button" data-clone="'+esc(l.id)+'" aria-label="Duplicate line">Duplicate</button><button type="button" class="remove" data-remove="'+esc(l.id)+'" aria-label="Remove line">Remove</button></div><div class="amount"><span class="line-error"></span><strong class="line-total"></strong></div></article>').join('')||'<p class="empty">No draft estimate lines. Add a line, or copy a rate from the standards library.</p>';
 renderAmounts();
 if(field&&row){const replacement=[...$('lines').querySelectorAll('[data-line]')].find(e=>e.dataset.line===row)?.querySelector('[data-field="'+field+'"]');if(replacement){replacement.focus({preventScroll:true});if(cursor&&typeof replacement.setSelectionRange==='function')try{replacement.setSelectionRange(...cursor)}catch{}}}
}
function pricedLines(){return lines.map(l=>({...l,...priceLine(l)}))}
function renderAmounts(){
 const priced=pricedLines(), good=priced.filter(l=>!l.error), base=good.reduce((n,l)=>n+l.base,0), total=good.reduce((n,l)=>n+l.total,0),unpriced=priced.length-good.length;
 $('estimate-stats').innerHTML=card('Base estimate',money(good.length?base:null),good.length+' priced lines')+card('Allowance',money(good.length?total-base:null),'Explicit per-line percentage')+card('Draft total',money(good.length?total:null),unpriced?unpriced+' incomplete lines excluded':'No incomplete priced lines')+card('Draft less WBS budget',good.length&&model.budget.amount!=null?money(total-model.budget.amount):'—','Scenario difference only; not a budget variance');
 for(const el of $('lines').querySelectorAll('[data-line]')){const l=priced.find(x=>x.id===el.dataset.line);if(!l)continue;el.querySelector('.line-error').textContent=l.error||(!l.basis.trim()?'Basis not documented':'');el.querySelector('.line-total').textContent=l.error?'Unpriced':money(l.total)}
 renderPhase();
}
function renderPhase(){
 if(!model)return;const mode=$('phase-mode').value,p=monthlyPhase(lines,model.acts,mode),max=Math.max(1,...p.months.map(x=>x[1]));
 $('phase').innerHTML= '<div class="est-cards">'+card('Phased',money(p.phased),mode==='forecast'?(model.fullPlan?'Calculated forecast dates':'Stored / partial current dates'):'Stored baseline dates')+card('Unallocated',money(p.unphased),'No valid linked dates')+card('Incomplete lines',p.unpriced,'Excluded from totals')+'</div>'+ (p.months.length?p.months.map(([month,v])=>'<div class="phase-row"><span>'+esc(month)+'</span><span class="phase-track" aria-hidden="true"><i style="width:'+(100*v/max)+'%"></i></span><strong>'+esc(money(v))+'</strong></div>').join(''):'<p class="empty">Choose a schedule activity on a priced line to phase its estimate.</p>');
}
function addLine(fields={}){
 if(lines.length>=500){$('save-state').textContent='Draft limited to 500 lines. Export or remove lines.';return}
 lines.push({id:crypto.randomUUID(),description:'',category:'Other',unit:'',quantity:'',rate:'',allowance:'0',basis:'',activity:model.acts.some(a=>a.id===chosenActivity)?chosenActivity:'',...fields});saveDraft();renderLines();$('lines').lastElementChild?.scrollIntoView({block:'nearest'});$('lines').lastElementChild?.querySelector('input')?.focus();
}
$('lines').addEventListener('input',e=>{const f=e.target.dataset.field,l=lines.find(r=>r.id===e.target.closest('[data-line]')?.dataset.line);if(!f||!l)return;l[f]=e.target.value;saveDraft();renderAmounts()});
$('lines').addEventListener('change',e=>{const f=e.target.dataset.field,l=lines.find(r=>r.id===e.target.closest('[data-line]')?.dataset.line);if(!f||!l)return;l[f]=e.target.value;saveDraft();renderAmounts()});
$('lines').addEventListener('click',e=>{const copy=e.target.closest('[data-clone]');if(copy){const line=lines.find(r=>r.id===copy.dataset.clone);if(line){const {id,...fields}=line;addLine(fields)}return}const b=e.target.closest('[data-remove]');if(!b)return;lines=lines.filter(r=>r.id!==b.dataset.remove);saveDraft();renderLines()});
$('add-line').onclick=()=>addLine();$('standards').onclick=e=>{const s=(db.standards||[]).find(r=>r.id===e.target.closest('[data-standard]')?.dataset.standard);if(s)addLine({description:s.title||s.id,unit:s.unit,rate:String(s.first),basis:'Stored standard '+s.id+' first-unit cost; no adjustment applied'})};
$('activities').onclick=e=>{const id=e.target.closest('[data-activity]')?.dataset.activity,a=model.acts.find(r=>r.id===id);if(a){chosenActivity=id;params();addLine({description:a.name||a.id,activity:id})}};
$('phase-mode').onchange=renderPhase;
$('export').onclick=()=>{
 const rows=pricedLines();const output=[['Project',project],['WBS',selected],['Schedule data date',date],['Status','Unapproved working estimate; only draft line values'],['Description','Category','Quantity','Unit','CAD/unit','Allowance %','Base CAD','Total CAD','Basis','Activity','Status'],...rows.map(x=>[x.description,x.category,x.quantity,x.unit,x.rate,x.allowance,x.base,x.total,x.basis,x.activity,x.error||(!x.basis?'Basis missing':'Priced')])];
 const p=monthlyPhase(lines,model.acts,$('phase-mode').value);output.push([],['Timing basis',$('phase-mode').value,planState],['Month','CAD'],...p.months,['Unallocated',p.unphased],['Incomplete lines',p.unpriced]);
 const url=URL.createObjectURL(new Blob([csv(output)],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='scope-path-'+project+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
};
function openScope(newDraft=true){renderScope();if(newDraft)lines=readDraft();renderLines();$('save-state').textContent=lines.length?'Draft restored from this browser.':''}
function calculate(){
 const n=++generation;worker?.terminate();worker=null;plan=null;planState='Calculating PATH network…';if(model){renderScope();renderAmounts()}
 try{worker=new Worker(new URL('./site-path-engine.js',import.meta.url),{type:'module'});const finish=(message)=>{if(n!==generation)return;plan=message.plan||null;planState=plan?'Calculated with PATH’s scheduling rules':'PATH unavailable; stored dates only'+(message.error?' ('+message.error+')':'');worker?.terminate();worker=null;renderScope();renderAmounts()};
 const timeout=setTimeout(()=>finish({error:'timed out'}),25000);worker.onmessage=e=>{clearTimeout(timeout);finish(e.data)};worker.onerror=e=>{clearTimeout(timeout);finish({error:e.message||'worker unavailable'})};worker.postMessage({db,project,today:date})
 }catch(e){if(n===generation){planState='PATH unavailable; stored dates only';renderScope();renderAmounts()}}
}
async function read(){
 if(busy){queued=true;return}busy=true;$('refresh').disabled=true;$('status').textContent='Reading current project data…';
 try{await St.idle();const count=await St.query('select count(*) as n from records');if(!Number(count[0]?.n)){const seed=seedRows({});await St.seed(seed,past(seed));await St.idle()}
 const records=await St.query('select kind,data from records where kind in ('+KINDS.map(()=>'?').join(',')+') order by kind,pos',KINDS);const next={};for(const r of records)(next[r.kind]||=[]).push(JSON.parse(r.data));db=next;
 const projects=db.projects||[];if(!projects.some(p=>p.id===project))project=projects.find(p=>p.id===PROJECT)?.id||projects[0]?.id||'';
 $('project').innerHTML=projects.map(p=>'<option value="'+esc(p.id)+'">'+esc(p.title||p.name||p.id)+'</option>').join('');$('project').value=project;
 if(!project){$('workspace').hidden=true;$('status').textContent='No projects in this store.';return}
 if(!selected&&chosenActivity)selected=(db.activities||[]).find(a=>a.id===chosenActivity&&a.project===project)?.wbs||'';
 plan=null;planState='Calculating PATH network…';openScope();$('status').textContent=model.node?'Current project records · '+model.branch.length+' scope nodes':'No WBS nodes for this project';if(model.node)calculate()
 }catch(e){$('status').textContent='Cannot read project records: '+e.message;$('workspace').hidden=true}
 finally{busy=false;$('refresh').disabled=false;if(queued){queued=false;read()}}
}
$('scope').onchange=()=>{selected=$('scope').value;chosenActivity='';openScope()};
$('project').onchange=()=>{project=$('project').value;selected='';chosenActivity='';read()};
$('data-date').onchange=()=>{if(dateOK($('data-date').value)){date=$('data-date').value;params();calculate()}};
$('refresh').onclick=read;let timer;St.heard(k=>{if(!k.length||k.some(x=>KINDS.includes(x))){clearTimeout(timer);timer=setTimeout(read,250)}});read();
