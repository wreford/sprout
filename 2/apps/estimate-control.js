import * as S from '../host/store.js';
import {seedRows,past} from '../demo/demo.js';
import {TODAY} from '../demo/data.js';
import {me,setMe} from '../../engine/trust.js';
import {validDate} from '../../engine/time.js';
import {recordURL} from '../host/core-directory.js';
import {csvRows} from '../host/csv.js';
import {KINDS,controlModel,estimateTotals,compareQuote,forecastReview,draftReview,remainingLabourLine} from './estimate-control-model.js';
const $=id=>document.getElementById('ec-'+id),q=new URLSearchParams(location.search),state={db:{},revision:0,position:0,project:q.get('project')||'harbour-island',scope:q.get('wbs')||q.get('package')||'',activity:q.get('activity')||'',date:validDate(q.get('date'))?q.get('date'):TODAY,lines:[],quotes:[],prior:null,review:null,stale:false,busy:false};
const el=(tag,t,cl)=>{const x=document.createElement(tag);if(t!==undefined)x.textContent=t;if(cl)x.className=cl;return x};
const money=n=>n===null||n===undefined?'Not recorded':new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD',maximumFractionDigits:2}).format(n);
const num=n=>Number(n).toLocaleString('en-CA',{maximumFractionDigits:2});
const name=r=>r?.title||r?.name||r?.id||'Unknown';
const url=(file,params)=>file+'?'+new URLSearchParams(params).toString();
const link=(label,href)=>{const a=el('a',label);a.href=href;return a};
const ref=(kind,id,label)=>link(label||id,recordURL(kind,id,{project:state.project})||url('core-record.html',{kind,id}));
const message=(v,error=false)=>{$('message').textContent=v;$('message').classList.toggle('ec-error',error)};
const btn=(label,fn,cl)=>{const b=el('button',label,cl);b.type='button';b.onclick=fn;return b};
const option=(id,t)=>new Option(t,id);
const pct=()=>Object.fromEntries(['indirect','markup','contingency'].map(k=>[k,$(k).value]));
const forecastInput=()=>Object.fromEntries(['actual','actualBasis','etc','etcMode','assemblyRemaining','etcBasis','budgetDelta','reserve','draw','revisionBasis'].map(k=>[k,$(k).type==='checkbox'?$(k).checked:$(k).value]));
const freshLine=mode=>({mode,description:'',unit:'',quantity:'',basis:'',activity:state.control?.scope.acts.some(a=>a.id===state.activity)?state.activity:'',production:'',workers:'',labourRate:state.control?.pr.hourRate??'',machines:0,equipmentRate:'',materialPerUnit:0,materialRate:'',otherRate:0,factor:1,rate:'',factorSource:'',standard:''});
const clearReview=()=>{state.review=null;$('confirm').hidden=true};
function kpis(root,pairs){root.className='ec-kpis';root.replaceChildren(...pairs.map(([k,v,note])=>{const b=el('div',undefined,'ec-kpi');b.append(el('span',k),el('strong',v));if(note)b.append(el('span',note));return b}))}
function factsTable(head,rows){const wrap=el('div',undefined,'ec-table-wrap'),table=el('table'),thead=el('thead'),tr=el('tr');for(const h of head)tr.append(el('th',h));thead.append(tr);const body=el('tbody');for(const r of rows){const row=el('tr');for(const v of r){const cell=el('td');if(v instanceof Node)cell.append(v);else cell.textContent=v??'—';row.append(cell)}body.append(row)}table.append(thead,body);wrap.append(table);return wrap}
function progressView(){
 const root=$('progress'),rows=state.control.progress||[];root.replaceChildren();
 $('progress-link').href=url('quantity-progress.html',{project:state.project,package:state.scope,date:state.date});
 if(!rows.length){root.append(el('p','No reviewed progress measure for this WBS branch and date. Define or claim measured work in Quantity progress.','ec-muted'));return}
 root.append(el('p','Measures remain separate: different units, overlapping work and time-entry records cannot be summed safely. Only accepted field decisions through '+state.date+' appear; no costs are transferred to actuals.','ec-muted'));
 const list=el('div',undefined,'ec-progress-list');
 for(const p of rows){
  const m=p.measure,s=p.info,card=el('article',undefined,'ec-item'),h=el('div',undefined,'ec-item-head');
  h.append(link(m.title,url('quantity-progress.html',{project:state.project,package:m.package,measure:m.id,date:state.date})),el('span',m.package,'ec-muted'));card.append(h);
  const metrics=el('div');kpis(metrics,[['Accepted weighted equivalent',p.quantityEntered?num(s.earnedQuantity)+' / '+num(m.planned)+' '+m.unit:'Not yet accepted'],['Approved labour',p.labourEntered?num(s.acceptedHours)+' h':'Not yet accepted'],['Approved equipment',p.equipmentEntered?num(s.acceptedEquipment)+' h':'Not yet accepted'],['Labour cost estimate',p.labourEntered?money(s.labourCost):'Not yet accepted'],['Direct labour + equipment estimate',p.labourEntered||p.equipmentEntered?money(s.directCost):'Not yet accepted'],['Allocated earned value',p.quantityEntered?money(s.earnedValue):'Not yet accepted']]);card.append(metrics);
  const details=el('details');details.append(el('summary',p.evidence.length+' accepted source claim'+(p.evidence.length===1?'':'s')+' · credit steps'));
  details.append(factsTable(['Credit step','Weight','Accepted quantity'],s.steps.map(x=>[x.title,num(x.weight)+'%',num(x.accepted)+' '+m.unit])));
  if(p.evidence.length)details.append(factsTable(['Claim source','Accepted quantity','Approved labour','Approved equipment'],p.evidence.map(r=>[link(r.date+' · '+r.by,url('quantity-progress.html',{project:state.project,measure:m.id,show:r.id,date:state.date})),r.quantityStatus==='Accepted'?num(r.quantity)+' '+m.unit:'—',r.hoursStatus==='Accepted'?num(r.hours)+' h':'—',r.equipmentStatus==='Accepted'?num(r.equipmentHours)+' h':'—'])));
  card.append(details);
  if(Number.isFinite(s.estimatedRemainingHours)&&s.estimatedRemainingHours>0&&Number.isFinite(m.labourRate)){
   card.append(el('p','Remaining labour forecast '+num(s.estimatedRemainingHours)+' h · '+money(s.remainingLabourEstimate)+' · representative paired accepted sample assumed.','ec-muted'));
   const b=btn('Copy remaining labour to estimate',()=>{try{
    if(state.lines.some(l=>l.progressSource?.measure===m.id))throw Error('This measure already has a remaining labour line.');
    // Other items may overlap: require explicit separate-scope review before copying.
    const line=remainingLabourLine(p);
    if(state.lines.some(l=>l.activity&&l.activity===m.activity)||state.lines.some(l=>l.progressSource)) {
     const overlap=el('div',undefined,'ec-confirm');overlap.append(el('p','Existing estimate items may cover the same remaining work. Copy only if the scope is separate; no financial actuals will change.'),btn('Copy as separate labour-only item',()=>{state.lines.push(line);renderLines();clearReview();tab('estimate');progressView();message('Copied labour-only forecast as a working estimate; not posted cost.')},'ec-primary'),btn('Cancel',()=>{overlap.remove();b.disabled=false}));card.append(overlap);b.disabled=true;
    }else{state.lines.push(line);renderLines();clearReview();tab('estimate');progressView();message('Copied labour-only forecast as a working estimate; not posted cost.')}
   }catch(e){message(e.message,true)}});
   b.disabled=state.lines.some(l=>l.progressSource?.measure===m.id);if(b.disabled)b.textContent='Already included in working estimate';card.append(b)
  }list.append(card)
 }root.append(list);
}
function source(){
 const c=state.control, l=c.ledger;
 kpis($('kpis'),[['WBS recorded budget',money(c.budget),c.scope.budget.used.length+' budget source rows'],['Committed value entered',money(l.value.amount),l.value.entered+'/'+l.value.total+' controlling rows'],['Invoiced value entered',money(l.invoiced.amount),'Not actual cost'],['Contract balance',money(l.balance.amount),'Value less invoiced'],['Approved linked changes',money(c.approvedChanges),c.approvedCount+' rows · incorporation unknown'],['Project forecast',money(c.projectForecast),c.projectForecast===null?'Only project total is stored':'Existing project forecast, not assembly']]);
 $('note').textContent=l.references+' reference rows and '+l.frameworks+' framework ceilings excluded from commitment totals. Do not add budget, commitments, invoices and forecast. Amounts are CAD.';
 const d=$('source');d.replaceChildren(el('h3','Budget sources'));
 d.append(factsTable(['WBS record','Budget'],c.scope.budget.used.slice(0,25).map(id=>{const r=c.scope.nodes.find(x=>x.id===id);return [ref('wbs',id,name(r)),money(r?.budget)]})));if(c.scope.budget.used.length>25)d.append(el('p','First 25 of '+c.scope.budget.used.length+' controlling budget rows. See SCOPE for all.'));
 d.append(el('h3','Commercial commitments'),factsTable(['Controlling commitment','Status','Value','Invoiced'],c.primary.slice(0,30).map(r=>[ref('commitments',r.id,name(r)),r.status,money(r.value),money(r.invoiced)])));
 if(c.primary.length>30)d.append(el('p','First 30 of '+c.primary.length+' controlling commitments. Open full register above.'));
 d.append(el('h3','Changes linked by exact scope / activity / component / commitment'),el('p','Pending linked change value '+money(c.pendingChanges)+' ('+c.pendingCount+' rows); no assumption that an approved value was added to the recorded budget.'),factsTable(['Change','Status','Recorded amount'],c.changes.slice(0,25).map(r=>[ref('changes',r.id,name(r)),r.status,money(r.value)])));
 d.append(el('h3','Entered labour hours through '+state.date),el('p',c.timeCount+' exact-scope time entries. Status matters; draft and submitted hours are not approved actual costs.'));
 if(Object.keys(c.byTime).length)d.append(factsTable(['Status','Hours'],Object.entries(c.byTime).map(([k,v])=>[k,num(v)])));
 else d.append(el('p','No exact-scope time entries.'));
 d.append(el('p','No posted equipment cost or WBS actual-cost ledger is present in these records. Accepted measured equipment hours above are separate from posted cost. Use a source-backed amount in the forecast tab.'));
}
function context(){
 state.control=controlModel(state.db,state.project,state.scope,state.date);state.scope=state.control.scope.node.id;
 const u=new URL(location.href);u.searchParams.set('project',state.project);u.searchParams.set('wbs',state.scope);u.searchParams.set('date',state.date);history.replaceState(null,'',u);
 $('wbs').href=url('wbs.html',{project:state.project,show:state.scope});$('phase').href=url('scope-path.html',{project:state.project,wbs:state.scope,date:state.date});$('contract').href=url('commitment-workspace.html',{project:state.project});
 source();progressView();library();renderLines();renderQuotes();historyView();update();
}
function library(){
 const filter=$('find').value.trim().toLowerCase(),was=$('standard').value;
 state.standards=(state.db.standards||[]).filter(r=>!r.project||r.project===state.project).filter(r=>!filter||(name(r)+' '+r.basis).toLowerCase().includes(filter));
 $('standard').replaceChildren(option('','Select standard'),...state.standards.map(r=>option(r.id,name(r)+' · '+money(r.first)+' / '+(r.unit||'unit'))));if(state.standards.some(r=>r.id===was))$('standard').value=was;standardNote()
}
function standardNote(){const s=state.standards.find(r=>r.id===$('standard').value);$('standard-note').textContent=s?name(s)+' · '+(s.basis||'Stored first-unit estimate')+' · '+(s.built??'Unknown')+' previously built in this library entry. No actual costs inferred.':'Select a standard to inspect its basis.'}
const actOpts=l=>[option('','Not linked'),...state.control.scope.acts.map(r=>option(r.id,name(r))),...(l.progressSource&&l.activity&&!state.control.scope.acts.some(a=>a.id===l.activity)?[option(l.activity,name((state.db.activities||[]).find(a=>a.id===l.activity))+' · inherited control')]:[])];
function field(obj,key,label,{type='text',choices,placeholder,min,max,step,onchange}={}){
 const l=el('label',label),x=choices?el('select'):el('input');x.dataset.field=key;
 if(choices)x.replaceChildren(...choices);else {x.type=type;if(type==='number')x.step=step||'any';if(min!==undefined)x.min=min;if(max!==undefined)x.max=max;if(placeholder)x.placeholder=placeholder}
 if(type==='checkbox'){x.checked=!!obj[key];l.className='ec-check';l.prepend(x)}else{x.value=obj[key]??'';l.append(x)}
 x.addEventListener(choices||type==='checkbox'?'change':'input',()=>{obj[key]=type==='checkbox'?x.checked:x.value;onchange?.(x);clearReview();update()});return l
}
const number=(obj,key,label,opts={})=>field(obj,key,label,{type:'number',min:0,...opts});
function renderLines(){
 const root=$('lines');root.replaceChildren();for(let i=0;i<state.lines.length;i++){
 const l=state.lines[i],item=el('article',undefined,'ec-item');item.dataset.item=i;
 const head=el('div',undefined,'ec-item-head');head.append(el('h3',(i+1)+' · '+(l.mode==='unit'?'Unit-rate item':'Crew / equipment assembly')),btn('Remove',()=>{state.lines.splice(i,1);state.quotes=state.quotes.filter(x=>Number(x.item)!==i).map(x=>({...x,item:Number(x.item)>i?Number(x.item)-1:x.item}));renderLines();renderQuotes();progressView();clearReview();update()}));item.append(head);
 const common=el('div',undefined,'ec-form-grid');common.append(field(l,'description','Work item',{placeholder:'e.g. concrete placement'}),number(l,'quantity','Measured quantity'),field(l,'unit','Output unit',{placeholder:'m³, t, ea…'}),field(l,'activity','Linked activity',{choices:actOpts(l)}),field(l,'basis','Quantity / rate source',{placeholder:'Drawing and rate assumption'}));item.append(common);if(l.progressSource)item.append(el('p','Imported remaining labour estimate. Quantity and rate may be revised explicitly; verify scope overlap. Source measure '+l.progressSource.measure+' · '+l.progressSource.asOf+'.','ec-muted'),link('Open progress source',url('quantity-progress.html',{project:state.project,measure:l.progressSource.measure,date:l.progressSource.asOf})));
 if(l.mode==='unit'){const g=el('div',undefined,'ec-form-grid');g.append(number(l,'rate','Direct cost per unit (CAD)'));item.append(g);if(l.standard)item.append(ref('standards',l.standard,'Open selected standard'))}
 else{
 const g=el('div',undefined,'ec-form-grid'),factors=(state.db.factors||[]).filter(r=>(!r.project||r.project===state.project)&&Number(r.value)>0&&Number(r.value)<=20&&/labou?r hour/i.test(r.applies||''));
 g.append(number(l,'production','Output / crew-hour'),number(l,'workers','Workers / crew',{step:'1'}),number(l,'labourRate','CAD / worker-hour'),number(l,'machines','Equipment units',{step:'1'}),number(l,'equipmentRate','CAD / equipment-hour'),number(l,'materialPerUnit','Material units / output'),number(l,'materialRate','CAD / material unit'),number(l,'otherRate','Other direct / output (CAD)'),
 field(l,'factorSource','Labour-hour factor source',{choices:[option('','Manual / none'),...factors.map(r=>option(r.id,name(r)+' × '+r.value))],onchange:x=>{const f=factors.find(r=>r.id===x.value);if(f){l.factor=f.value;renderLines()}}}),
 number(l,'factor','Labour-hour multiplier',{min:.01,max:20,onchange:()=>{if(l.factorSource){const f=factors.find(r=>r.id===l.factorSource);if(Number(l.factor)!==Number(f?.value)){l.factorSource='';item.querySelector('[data-field="factorSource"]').value=''}}}}));item.append(g);
 if(l.factorSource){const f=factors.find(r=>r.id===l.factorSource);if(f)item.append(el('p','Factor: '+(f.basis||name(f))+' (affects labour hours only).','ec-muted'))}
 }
 const result=el('div',undefined,'ec-amounts');result.id='ec-price-'+i;item.append(result);root.append(item)
 }
}
function renderQuotes(){
 const root=$('quote-lines');root.replaceChildren();if(!state.quotes.length)root.append(el('p','Add supplier quote inputs for a specific priced item. None are stored in the project as independently received market quotes.','ec-muted'));
 for(let i=0;i<state.quotes.length;i++){const q=state.quotes[i],card=el('article',undefined,'ec-item'),h=el('div',undefined,'ec-item-head');h.append(el('h3','Quote '+(i+1)),btn('Remove',()=>{state.quotes.splice(i,1);renderQuotes();clearReview();update()}));card.append(h);const f=el('div',undefined,'ec-form-grid');
 f.append(field(q,'item','Comparable estimate item',{choices:[option('','Select item'),...state.lines.map((l,j)=>option(j,l.description||'Item '+(j+1)))]}),field(q,'vendor','Supplier / quote label'),field(q,'basis','Quote reference, inclusions and exclusions'),number(q,'quantity','Quoted quantity'),field(q,'unit','Quoted unit'),number(q,'amount','Quote amount (CAD)'),number(q,'add','Add missing scope (CAD)'),number(q,'deduct','Deduct non-comparable scope (CAD)'),field(q,'linear','Price scales linearly for a different quantity',{type:'checkbox'}));
 card.append(f);const r=el('div',undefined,'ec-amounts');r.id='ec-quote-'+i;card.append(r);root.append(card)}
}
function update(){
 if(!state.control)return;
 const t=estimateTotals(state.lines,pct());state.total=t;
 t.priced.forEach((p,i)=>{const root=$('price-'+i);if(!root)return;root.replaceChildren(el('span',p.error||'Direct '+money(p.direct),p.error?'ec-error':''));if(!p.error)root.append(el('span',money(p.unitCost)+' / '+p.unit),el('span','Labour '+money(p.labour)+' ('+num(p.hours)+' h)'),el('span','Equipment '+money(p.equipment)+' ('+num(p.equipmentHours)+' h)'),el('span','Materials '+money(p.materials)),el('span','Other '+money(p.other)))});
 if(t.error){$('total').className='';$('total').textContent=t.error}else kpis($('total'),[['Direct estimate',money(t.direct)],['Indirect',money(t.indirect)],['Markup',money(t.markup)],['Contingency',money(t.contingency)],['Estimate total',money(t.total)],['Estimated labour hours',num(t.hours)]]);
 const qr=state.quotes.map(q=>compareQuote(q,t.priced[q.item]));qr.forEach((r,i)=>{const x=$('quote-'+i);if(x)x.textContent=r.error||'Equivalent '+money(r.equivalent)+' · vs direct estimate '+money(r.delta)+(r.prorated?' · quantity normalized':'')});
 const valid=qr.filter(r=>!r.error);$('quote-summary').replaceChildren();if(valid.length)$('quote-summary').append(factsTable(['Comparable quote','Equivalent','Delta vs direct','Basis'],valid.map(r=>[r.vendor,money(r.equivalent),money(r.delta),r.basis])));
 const fi=forecastInput(),f=forecastReview(fi,t,state.control);$('etc-wrap').hidden=fi.etcMode==='assembly';$('remaining-wrap').hidden=fi.etcMode!=='assembly';
 if(f.error){$('forecast-result').className='';$('forecast-result').textContent=f.error}else kpis($('forecast-result'),[['Actual cost entered',money(f.ac)],['Estimate to complete',money(f.etc)],['Estimate at completion',money(f.eac)],['Variance vs recorded budget',money(f.variance),'Positive = headroom'],['Proposed budget',money(f.revised),'Not approved'],['Proposed budget headroom',money(f.revisedVariance)],['Reserve after draw',money(f.reserveAfter),'Separate reserve, not a budget addition']]);
 $('review-result').textContent=t.error||'Estimate '+money(t.total)+($('include-forecast').checked?f.error?' · Forecast inputs incomplete':' · Forecast '+money(f.eac):' · estimate only.');
 $('preview').disabled=state.busy||state.stale||!S.lasting||!!t.error||($('include-forecast').checked&&!!f.error);
}
function historyView(){
 const rows=(state.db.actions||[]).filter(r=>r.project===state.project&&r.wbs===state.scope&&r.kind==='estimate-control'&&r.estimateControl).sort((a,b)=>String(b.estimateControl.date).localeCompare(String(a.estimateControl.date)));
 const root=$('history');root.replaceChildren();if(!rows.length){root.append(el('p','No saved estimate reviews for this scope yet.','ec-muted'));return}
 root.append(factsTable(['Review','Date / owner','Estimate','Forecast','Version'],rows.map(r=>[ref('actions',r.id,r.title),r.estimateControl.date+' · '+r.owner,money(r.estimateControl.total?.total),money(r.estimateControl.forecast?.eac),btn('Use as next revision',()=>loadPrior(r))])));
}
function loadPrior(r){
 const e=r.estimateControl;state.prior=r;state.lines=structuredClone(e.lines);state.quotes=structuredClone(e.quotes||[]);for(const [k,v] of Object.entries(e.percentages||{}))if($(k))$(k).value=v;
 if(e.input)for(const [k,v] of Object.entries(e.input))if($(k))$(k).type==='checkbox'?$(k).checked=v:$(k).value=v;
 $('include-forecast').checked=!!e.input;$('title').value=r.title+' · revision';$('owner').value=r.owner;$('notes').value='';renderLines();renderQuotes();progressView();clearReview();update();message('Loaded '+r.title+' as a new working revision. Original review remains unchanged.')
}
function tab(key){for(const b of document.querySelectorAll('[data-tab]'))b.setAttribute('aria-pressed',String(b.dataset.tab===key));for(const k of ['estimate','quotes','forecast','review'])$(k).hidden=k!==key;if(key==='quotes')renderQuotes();update()}
function scopeOptions(){
 const rows=(state.db.wbs||[]).filter(r=>r.project===state.project||r.id===state.project),selected=rows.find(r=>r.id===state.scope),activity=(state.db.activities||[]).find(a=>a.id===state.activity&&a.project===state.project);if(!selected&&activity)state.scope=activity.wbs;
 if(!rows.some(r=>r.id===state.scope))state.scope=state.project;
 const opts=rows.filter(r=>r.id===state.scope||r.type==='Project'||r.type==='WBS'||r.budget!==undefined&&!r.planningDetail);
 $('scope').replaceChildren(...opts.map(r=>option(r.id,name(r)+' · '+r.id)));$('scope').value=state.scope
}
async function read(){
 state.busy=true;clearReview();message('Opening shared scope, commercial records and time entries…');
 try{
 if(!(await S.query("select 1 from records where kind='meta' limit 1")).length){const rows=seedRows({});await S.seed(rows,past(rows));await S.idle()}
 const rows=await S.query("select kind,id,pos,data,(select coalesce(max(n),0) from changes) revision from records where kind in ("+KINDS.map(()=>'?').join(',')+") order by kind,pos",KINDS);
 const db={};for(const x of rows)(db[x.kind]??=[]).push(JSON.parse(x.data));state.db=db;state.revision=Number(rows[0]?.revision||0);state.position=Math.max(-1,...rows.filter(r=>r.kind==='actions').map(r=>Number(r.pos)))+1;
 if(!db.projects?.some(r=>r.id===state.project))state.project=db.projects?.[0]?.id||'';
 $('project').replaceChildren(...(db.projects||[]).map(r=>option(r.id,name(r))));$('project').value=state.project;scopeOptions();$('date').value=state.date;
 state.stale=false;state.busy=false;$('workspace').hidden=false;context();message(S.lasting?'Shared project records loaded. Working estimates are not approved costs.':'Read-only preview: persistent project store is unavailable.');
 }catch(e){state.busy=false;state.stale=true;message(e.message,true);if(state.control)update()}
}
$('project').onchange=()=>{state.project=$('project').value;state.scope=state.project;state.activity='';state.prior=null;for(const l of state.lines)l.activity='';scopeOptions();clearReview();context()};
$('scope').onchange=()=>{state.scope=$('scope').value;state.prior=null;state.activity='';for(const l of state.lines)l.activity='';clearReview();context()};
$('date').onchange=()=>{if(validDate($('date').value)){state.date=$('date').value;clearReview();context()}};
$('reload').onclick=read;$('find').oninput=library;$('standard').onchange=standardNote;
$('add').onclick=()=>{state.lines.push(freshLine('assembly'));renderLines();clearReview();update()};
$('add-unit').onclick=()=>{state.lines.push(freshLine('unit'));renderLines();clearReview();update()};
$('add-standard').onclick=()=>{const s=state.standards.find(r=>r.id===$('standard').value);if(!s)return;state.lines.push({...freshLine('unit'),description:name(s),unit:s.unit||'',rate:s.first??'',basis:'Standard '+s.id+' · '+(s.basis||'Stored first-unit estimated rate'),standard:s.id});renderLines();clearReview();update()};
$('add-quote').onclick=()=>{state.quotes.push({item:state.lines.length?'0':'',vendor:'',basis:'',quantity:'',unit:state.lines[0]?.unit||'',amount:'',add:0,deduct:0,linear:false});renderQuotes();clearReview();update()};
for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>tab(b.dataset.tab);
for(const k of ['indirect','markup','contingency','actual','actualBasis','etc','etcMode','assemblyRemaining','etcBasis','budgetDelta','reserve','draw','revisionBasis','include-forecast','title','reviewer','owner','due','notes'])$(k).addEventListener('input',()=>{clearReview();update()});
$('reviewer').value=me()||'';$('owner').value=me()||'';$('due').value=TODAY;
$('preview').onclick=()=>{try{
 const r=draftReview({id:'action-estimate-'+crypto.randomUUID(),project:state.project,control:state.control,lines:state.lines,percentages:pct(),quotes:state.quotes,input:$('include-forecast').checked?forecastInput():null,reviewer:$('reviewer').value,owner:$('owner').value,due:$('due').value,date:state.date,title:$('title').value,notes:$('notes').value,prior:state.prior});
 state.review={r,revision:state.revision,who:$('reviewer').value.trim()};$('confirm').hidden=false;$('confirm-note').textContent='Create one open review action linked to '+state.scope+'; estimate '+money(r.estimateControl.total.total)+(r.estimateControl.forecast?' and forecast '+money(r.estimateControl.forecast.eac):'')+'. No source-budget or commercial record will change.';message('Review the draft before saving.');
 }catch(e){message(e.message,true);clearReview()}};
$('cancel').onclick=clearReview;
$('commit').onclick=async()=>{if(!state.review||state.busy||state.stale)return;const {r,revision,who}=state.review;state.busy=true;$('commit').disabled=true;update();try{const n=await S.guardedWrite([['actions',r.id,r,state.position]],revision,who);if(n!==1)throw Error('Expected one saved review action.');const row=(await S.query("select data from records where kind='actions' and id=?",[r.id]))[0];if(!row||JSON.parse(row.data).id!==r.id)throw Error('Save could not be verified.');setMe(who);state.prior=r;await read();message('Saved and verified review action '+r.id+'. Official costs and budget unchanged.');$('review-result').append(document.createTextNode(' '),ref('actions',r.id,'Open saved review'))}catch(e){state.stale=true;message(e.message+' Refresh before retrying.',true)}finally{state.busy=false;$('commit').disabled=false;clearReview();update()}};
$('export').onclick=()=>{const t=state.total;const rows=[['Description','Activity','Quantity','Unit','Basis','Labour CAD','Equipment CAD','Materials CAD','Other CAD','Direct CAD','Labour hours'],...state.lines.map((l,i)=>{const p=t.priced[i];return [l.description,l.activity,l.quantity,l.unit,l.basis,p.labour,p.equipment,p.materials,p.other,p.direct,p.hours]}),['Total incl indirect/markup/contingency','','','','',,,,,t.total]];const a=el('a');a.href=URL.createObjectURL(new Blob([csvRows(rows,true)],{type:'text/csv'}));a.download='scope-estimate.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)};
S.heard(kinds=>{if(kinds.some(k=>KINDS.includes(k))){state.stale=true;clearReview();message('Shared records changed in another tab. Refresh before saving.',true);update()}});
read();
