import {resourceProfile,healthChecks,captureBaseline,baselineVariance,levelPreview,earnedValue,progressCurve} from './path-analysis-model.js';
import {me} from '../../engine/trust.js';
import * as S from '../host/store.js';
import {TODAY} from '../demo/data.js';
import {seedRows,past,PROJECT} from '../demo/demo.js';
import {HOLDING,calculate} from './site-path-engine.js';
import {day,createModel,matches,sortRows,trace,kpis,csv,status} from './path-controls-model.js';

const $=id=>document.getElementById(id), params=new URLSearchParams(location.search);
const kinds=[...new Set(['projects','activities','wbs','schedule-baselines',...HOLDING])];
const state={project:params.get('project')||'',today:Number.isFinite(day(params.get('date')))?params.get('date'):TODAY,selected:params.get('activity')||'',focus:'',dir:1,allChains:false,issue:'',db:{},model:null,rows:[],busy:false,readId:0,worker:null,mode:['resources','quality','progress','baselines'].includes(params.get('view'))?params.get('view'):'activities',plan:null,revision:0,positions:new Map(),capacity:'',trade:'',horizon:12,quality:'',baseline:''};
const filterKeys=['search','crew','wbs','status','issue','group','sort'];
const fmt=s=>s&&Number.isFinite(day(s))?s.slice(8)+' '+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][Number(s.slice(5,7))-1]+' '+s.slice(0,4):'—';
const signed=n=>n===null?'—':(n>0?'+':'')+n+' d';
const value=n=>n===null?'—':String(n)+' d';
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
const url=(file,p={})=>{const u=new URL(file,location.href);for(const [k,v] of Object.entries(p))if(v)u.searchParams.set(k,v);return u.pathname+u.search};
function notice(s,err=false){$('pc-status').textContent=s;$('pc-status').classList.toggle('error',err)}
function options(select,items,defaultLabel){
 const value=select.value;select.replaceChildren(...(defaultLabel?[new Option(defaultLabel,'')]:[]),...items.map(([v,t])=>new Option(t,v)));
 if([...select.options].some(o=>o.value===value))select.value=value
}
function setBusy(v){state.busy=v;$('run').disabled=v;$('export').disabled=v||!state.rows.length;$('project').disabled=v;$('today').disabled=v}
function context(){const u=new URL(location.href);for(const [k,v] of Object.entries({project:state.project,date:state.today,activity:state.selected,view:state.mode==='activities'?'':state.mode}))v?u.searchParams.set(k,v):u.searchParams.delete(k);history.replaceState(null,'',u);$('path-return').href=url('path.html',{project:state.project,show:state.selected});$('path-return').hidden=state.project!==PROJECT;$('crew-capacity-link').hidden=state.project!==PROJECT;$('crew-capacity-link').href=url('crew-capacity.html',{project:state.project,date:state.today,activity:state.selected,crew:state.trade});if($('path-back'))$('path-back').hidden=state.project!==PROJECT;$('studio-link').href=url('schedule-studio.html',{project:state.project,date:state.today,activity:state.selected});$('status-link').href=url('schedule-studio.html',{project:state.project,date:state.today,activity:state.selected,mode:'status'})}
function filters(){return {...Object.fromEntries(filterKeys.map(k=>[k,$(k).value])),focus:state.focus,today:state.today}}
function setFocus(f){state.focus=state.focus===f?'':f;render()}
const statName=a=>({done:'Complete',started:'In progress','not-started':'Not started',unknown:'Unknown'})[status(a)];
function makeKpis(){
 const data=kpis(state.model.rows), items=[['critical',data.critical,'Critical'],['low-float',data.lowFloat,'≤5 days float'],['late',data.late,'Late to baseline'],['look-ahead',state.model.rows.filter(a=>matches(a,{focus:'look-ahead',today:state.today})).length,'Next 6 weeks'],['',data.total,'All activities']];
 $('kpis').replaceChildren(...items.map(([f,n,t])=>{const b=el('button',undefined,'pc-kpi');b.type='button';b.dataset.focus=f;b.setAttribute('aria-pressed',String(state.focus===f));b.append(el('strong',n),el('small',t));b.onclick=()=>{state.focus=f===state.focus?'':f;render()};return b}))
}
function cell(row,label,text,small,cls){const td=el('td',undefined,cls);td.dataset.label=label;td.append(el('strong',text));if(small)td.append(el('small',small));row.append(td);return td}
function select(id,scroll=false){state.selected=id;state.allChains=false;context();renderRows(false);renderDetail();if(scroll&&innerWidth<1150)$('inspector').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
function renderRows(recount=true){
 if(recount){const f=filters();state.rows=sortRows(state.model.rows.filter(a=>matches(a,f)),f.sort||'start',state.dir)}
 const group=$('group').value, groups=new Map();
 for(const a of state.rows){const g=group?a[group]||'':null;if(!groups.has(g))groups.set(g,[]);groups.get(g).push(a)}
 const body=document.createDocumentFragment();
 for(const [g,rows] of groups){if(group){const tr=el('tr',undefined,'pc-group'),td=el('td',(group==='wbs'?(state.model.nodeBy.get(g)?.name||g):g)||'Unassigned');td.colSpan=6;td.append(document.createTextNode(' · '+rows.length));tr.append(td);body.append(tr)}
 for(const a of rows){const tr=el('tr',undefined,a.id===state.selected?'selected':'');tr.dataset.activity=a.id;
 const name=el('td'),button=el('button',a.name,'pc-row-select');button.type='button';button.setAttribute('aria-pressed',String(a.id===state.selected));button.onclick=()=>select(a.id,true);name.append(button,el('small',a.id));if(a.critical)name.append(el('span','Critical','pc-pill pc-risk'));if(a.flags.some(x=>x.key==='broken'||x.key==='unplanned'))name.append(el('span','Review logic','pc-pill pc-risk'));tr.append(name);
 cell(tr,'Trade / WBS',a.crew||'Unassigned',a.wbsName||'No WBS');cell(tr,'Forecast',fmt(a.start),fmt(a.finish));cell(tr,'Total float',value(a.float),'',a.float!==null&&a.float<=0?'pc-risk':'');cell(tr,'Finish Δ',signed(a.variance),a.baselineFinish?'vs '+fmt(a.baselineFinish):'No baseline',a.variance>0?'pc-risk':'');cell(tr,'Progress',a.pct===null?'—':a.pct+'%',statName(a));body.append(tr)
 }}
 $('rows').replaceChildren(body);$('empty').hidden=state.rows.length>0;$('results').textContent=state.rows.length+' of '+state.model.rows.length+' activities';$('export').disabled=state.busy||!state.rows.length
}
function facts(items){const dl=el('dl',undefined,'pc-facts');for(const [k,v] of items){const d=el('div');d.append(el('dt',k),el('dd',String(v)));dl.append(d)}return dl}
function chain(name,entries,all){
 const section=el('section'),heading=el('h3',name+' ('+entries.length+')');section.append(heading);
 if(!entries.length){section.append(el('p','None in this project.'));return section}
 const list=el('ul',undefined,'pc-chain');
 for(const p of entries){const row=el('li'),a=state.model.byId.get(p.id);row.append(el('span',(p.type+(p.lag?' '+signed(p.lag):''))+(all?' / '+p.depth:'')));
 if(a){const b=el('button',a.name);b.type='button';b.title=a.id;b.onclick=()=>select(a.id,false);row.append(b)}
 else row.append(el('span',p.id+' (unresolved)'));
 list.append(row)
 }section.append(list);return section
}
function renderDetail(){
 const a=state.model.byId.get(state.selected),detail=$('detail');detail.replaceChildren();
 $('detail-name').textContent=a?.name||'Select an activity';$('detail-id').textContent=a?.id||'';
 if(!a){detail.append(el('p','Use the register to inspect an activity’s schedule and logic.'));return}
 detail.append(facts([['Forecast start',fmt(a.start)],['Forecast finish',fmt(a.finish)],['Resume remaining work',fmt(a.resume)],['Progress logic',a.retained?'Retained logic':'Progress override'],['Actual start',fmt(a.actualStart)],['Actual finish',fmt(a.actualFinish)],['Start no earlier',fmt(a.notBefore)],['Finish no later',fmt(a.finishBy)],['Baseline start',fmt(a.baselineStart)],['Baseline finish',fmt(a.baselineFinish)],['Finish Δ (workdays)',signed(a.variance)],['Total float (workdays)',value(a.float)],['Free float (workdays)',value(a.freeFloat)],[a.retained?'Late resume':'Late start',fmt(a.lateStart)],['Late finish',fmt(a.lateFinish)],['Duration (workdays)',value(a.duration)],['Remaining (workdays)',value(a.remaining)],['Entered remaining',value(a.remainingEntered)],['Status date',fmt(a.statusDate)],['Status',statName(a)],['Owner',a.owner||'Unassigned'],['Crew',a.crew||'Unassigned'],['WBS',a.wbsName||'Unassigned']]));
 if(a.constraint){detail.append(el('h3','Recorded constraint'),el('p',a.constraint))}
 const links=el('nav',undefined,'pc-links');for(const [label,file] of [['Crew capacity','crew-capacity.html'],['Quantity progress','quantity-progress.html'],['Estimate & cost control','estimate-control.html'],['Edit logic & preview','schedule-studio.html'],['Edit in Schedule','schedule.html'],['Open forecast','path.html'],['Estimate in Time-phased estimate','scope-path.html']]){if(state.project!==PROJECT&&['schedule.html','path.html','crew-capacity.html'].includes(file))continue;const link=el('a',label,'pc-btn pc-quiet');link.href=url(file,{project:state.project,date:state.today,activity:a.id,show:a.id,wbs:a.wbs});links.append(link)}detail.append(links);
 const toggle=el('button',state.allChains?'Show direct links':'Trace full network','pc-btn pc-quiet');toggle.type='button';toggle.setAttribute('aria-pressed',String(state.allChains));toggle.onclick=()=>{state.allChains=!state.allChains;renderDetail()};detail.append(toggle);
 const tight=a.predecessors.filter(p=>state.model.byId.get(p.id)?.linkSlack?.[a.id+':'+p.type]===0);if(tight.length){detail.append(el('h3','Tight incoming logic'),el('p',tight.map(p=>(state.model.byId.get(p.id)?.name||p.id)+' · '+p.type).join('; ')));}
 detail.append(chain('Predecessors',state.allChains?trace(state.model,a.id,'up'):a.predecessors,state.allChains),chain('Successors',state.allChains?trace(state.model,a.id,'down'):a.successors,state.allChains));
 detail.append(el('h3','Quality review'));if(a.flags.length){const ul=el('ul',undefined,'pc-flags');for(const flag of a.flags)ul.append(el('li',flag.label));detail.append(ul)}else detail.append(el('p','No review flags from these checks.'))
}
function btn(label,fn){const b=el('button',label,'pc-btn');b.type='button';b.onclick=fn;return b}
function formLabel(title,input){const l=el('label',title);l.append(input);return l}
function table(head,rows){const wrap=el('div',undefined,'pc-analysis-table'),t=el('table'),h=el('thead'),tr=el('tr');for(const v of head)tr.append(el('th',v));h.append(tr);t.append(h);const body=el('tbody');for(const row of rows){const tr=el('tr');for(const v of row){const td=el('td');if(v instanceof Node)td.append(v);else td.textContent=String(v??'—');tr.append(td)}body.append(tr)}t.append(body);wrap.append(t);return wrap}
function openAct(id){state.mode='activities';select(id);render()}
function resourceView(root,records){
 const filters=el('div',undefined,'pc-analysis-controls'),trade=el('select'),horizon=el('select'),capacity=el('input');
 const profile=resourceProfile(records,state.plan,state.today,{weeks:state.horizon,trade:state.trade,capacity:state.capacity===''?null:Number(state.capacity)});
 trade.append(new Option('All trades',''),...profile.trades.map(t=>new Option(t,t)));trade.value=state.trade;trade.onchange=()=>{state.trade=trade.value;renderAnalysis()};
 horizon.append(...[6,12,26,52,104].map(n=>new Option(n+' weeks',n)));horizon.value=state.horizon;horizon.onchange=()=>{state.horizon=Number(horizon.value);renderAnalysis()};
 capacity.type='number';capacity.min='0';capacity.step='1';capacity.placeholder='Not set';capacity.value=state.capacity;capacity.onchange=()=>{if(capacity.reportValidity()){state.capacity=capacity.value;renderAnalysis()}};
 filters.append(formLabel('Trade',trade),formLabel('Horizon',horizon),formLabel('Available people',capacity));root.append(el('h2','Resource loading'),filters,
 facts([['Peak crew demand',profile.peak],['Person-days',profile.totalPersonDays.toLocaleString('en-CA')],['Activities without crew size',profile.missing.length]]));
 root.append(el('p','Forecast demand from activity crew sizes on working days. Not timesheets or named assignments. Capacity is an analysis input only.','pc-note'));
 const rows=profile.weeks.map(w=>{const bar=el('div',undefined,'pc-resource-bar'),fill=el('span');fill.style.width=(profile.peak?w.peak/profile.peak*100:0)+'%';if(w.overDays)fill.className='over';bar.append(fill,el('small',String(w.peak)));
 const detail=btn(w.peakIds.length?'View '+w.peakIds.length+' activities':'—',()=>{const list=$('pc-resource-detail');list.replaceChildren(el('h3','Peak day '+fmt(w.peakDate)));for(const id of w.peakIds){const a=profile.activities.find(x=>x.id===id);list.append(btn((a?.name||id)+' · '+(a?.size??'')+' people',()=>openAct(id)))}});
 detail.disabled=!w.peakIds.length;return [fmt(w.week),bar,w.average.toFixed(1),w.personDays,w.overDays??'—',detail]});
 root.append(table(['Week','Peak people','Daily avg.','Person-days','Over capacity (days)','Drill down'],rows));const detail=el('div',undefined,'pc-analysis-detail');detail.id='pc-resource-detail';root.append(detail);
 const breakdown=profile.weeks.reduce((m,w)=>{for(const [k,v] of Object.entries(w.byTrade))m.set(k,Math.max(v,m.get(k)||0));return m},new Map());
 root.append(el('h3','Peak by trade'),table(['Trade','Peak people'],[...breakdown].sort((a,b)=>b[1]-a[1])));
 const lev=btn('Preview resource levelling',async()=>{
  if(state.capacity==='')return;lev.disabled=true;const revision=state.revision,base=state.plan,project=state.project,date=state.today,staff=Number(state.capacity),scope=state.trade,weeks=state.horizon;levelResult.replaceChildren(el('p','Testing noncritical, unstarted work against the shared CPM engine…'));
  try{
   const result=await levelPreview(records,base,date,{trade:scope,capacity:staff,weeks,calculate:async draft=>{const map=new Map(draft.map(a=>[a.id,a]));return plan({...state.db,activities:state.db.activities.map(a=>map.get(a.id)||a)},project,date)}});
   levelResult.replaceChildren(el('h3','Levelling preview'),el('p',result.before+' → '+result.after+' excess person-days in the selected window · '+result.trials+' trials · Project finish '+fmt(result.plan.finish)+'.'));
   if(!result.edits.length){levelResult.append(el('p','No improving move found within available float. Review crew assignments or capacity.'));return}
   const after=new Map(result.plan.rows.map(a=>[a.id,a])),before=new Map(base.rows.map(a=>[a.id,a]));
   levelResult.append(table(['Activity','Current forecast start','Proposed forecast start'],result.edits.map(e=>[e.before.name,fmt(before.get(e.id).start),fmt(after.get(e.id).start)])));
   const planner=el('input');planner.placeholder='Planner name';planner.value=me()||'';const commit=btn('Commit reviewed moves',async()=>{try{if(!S.lasting||!planner.value.trim())throw Error('Durable storage and planner name required.');if(state.revision!==revision||state.project!==project||state.today!==date)throw Error('Project changed. Review again.');if(!confirm('Apply these reviewed activity date changes? Forecast finish does not move in this preview.'))return;commit.disabled=true;
    await S.guardedWrite(result.edits.map(e=>['activities',e.id,e.after,state.positions.get(e.id)]),revision,planner.value.trim());await refresh()}catch(e){levelResult.append(el('p',e.message,'pc-note'));commit.disabled=false}});levelResult.append(formLabel('Planner',planner),commit)
  }catch(e){levelResult.replaceChildren(el('p',e.message))}finally{lev.disabled=false}
 });lev.disabled=state.capacity===''||Number(state.capacity)<1||!profile.weeks.some(w=>w.overDays);
 const levelResult=el('div',undefined,'pc-analysis-detail');root.append(lev,levelResult,el('p','Levelling is a bounded proposal over the visible horizon; not a guarantee of a globally feasible resource plan.','pc-note'));

}
function qualityView(root,records){
 const checks=healthChecks(records,state.plan,state.today);root.append(el('h2','Schedule quality'),el('p','Diagnostic checks, not an automatic pass/fail certification. Review intended milestones and relationships.','pc-note'));
 root.append(table(['Check','Count / population','Interpretation','Details'],checks.map(c=>[c.label,c.count+' / '+c.denominator,c.note,btn('Inspect',()=>{state.quality=c.key;renderAnalysis()})])));
 const check=checks.find(c=>c.key===state.quality);if(check){root.append(el('h3',check.label+' · '+check.ids.length+' affected activities'));const list=el('div',undefined,'pc-analysis-detail');for(const id of check.ids){const a=state.model.byId.get(id);list.append(btn(a?.name||id,()=>openAct(id)))}root.append(list)}
}
function baselineView(root,records){
 const saved=(state.db['schedule-baselines']||[]).filter(a=>a.project===state.project),name=el('input'),who=el('input'),picker=el('select'),status=el('p');
 name.placeholder='Baseline name';who.value=me()||'';who.placeholder='Planner name';picker.append(new Option('Choose saved baseline',''),...saved.map(r=>new Option(r.name+' · '+r.date,r.id)));picker.value=state.baseline;picker.onchange=()=>{state.baseline=picker.value;renderAnalysis()};
 const capture=btn('Capture forecast',async()=>{try{if(!S.lasting)throw Error('Durable project storage is required.');if(!who.value.trim())throw Error('Planner name required.');const b=captureBaseline(state.project,name.value,state.today,records,state.plan);b.id='schedule-baseline-'+crypto.randomUUID();b.who=who.value.trim();state.baseline=b.id;capture.disabled=true;await S.guardedWrite([['schedule-baselines',b.id,b,Date.now()]],state.revision,b.who);await refresh()}catch(e){status.textContent=e.message;capture.disabled=false}});
 root.append(el('h2','Baseline manager'),el('p','Capture named immutable forecast snapshots, compare dates, or adopt a reviewed snapshot as the active baseline.','pc-note'));
 const controls=el('div',undefined,'pc-analysis-controls');controls.append(formLabel('Name',name),formLabel('Planner',who),capture,formLabel('Compare',picker));root.append(controls,status);
 const selected=saved.find(x=>x.id===state.baseline);if(!selected)return;
 const v=baselineVariance(selected,records,state.plan);root.append(facts([['Snapshot activities',selected.rows.length],['Added since',v.added.length],['Removed since',v.removed.length],['Later finish',v.rows.filter(x=>x.delta>0).length]]));
 const apply=btn('Adopt as active baseline',async()=>{try{if(!S.lasting||!who.value.trim())throw Error('Durable storage and planner name are required.');if(v.added.length||v.removed.length)throw Error('Activity membership changed; capture a complete current snapshot instead.');if(!confirm('Adopt this snapshot as the project baseline? Original baseline dates will be archived first. Forecast dates and progress stay unchanged.'))return;
 const old={id:'schedule-baseline-'+crypto.randomUUID(),project:state.project,name:'Previous active baseline · '+new Date().toISOString(),date:state.today,who:who.value.trim(),rows:records.filter(a=>a.bstart&&a.bfinish).map(a=>({id:a.id,start:a.bstart,finish:a.bfinish}))};
 const by=new Map(selected.rows.map(r=>[r.id,r]));const puts=records.map(a=>['activities',a.id,{...a,bstart:by.get(a.id).start,bfinish:by.get(a.id).finish},state.positions.get(a.id)]);apply.disabled=true;
 await S.guardedWrite([['schedule-baselines',old.id,old,Date.now()],...puts],state.revision,who.value.trim());await refresh()
 }catch(e){status.textContent=e.message;apply.disabled=false}});root.append(apply,table(['Activity','Snapshot finish','Current finish','Calendar days Δ'],v.rows.map(r=>[btn(r.name||r.id,()=>openAct(r.id)),fmt(r.baseline),fmt(r.finish),signed(r.delta)])));
}
function progressChart(curve){
 const fig=el('figure',undefined,'pc-progress-chart'),ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');const width=innerWidth<600?360:720,right=width-20;svg.setAttribute('viewBox','0 0 '+width+' 218');svg.setAttribute('role','img');svg.setAttribute('aria-label','Baseline and current schedule progress curves; reported completion at data date');
 const node=(tag,attrs,text)=>{const q=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))q.setAttribute(k,v);if(text!==undefined)q.textContent=text;svg.append(q);return q};
 const t0=day(curve.points[0].date),t1=day(curve.points.at(-1).date),x=t=>42+(day(t)-t0)/Math.max(86400000,t1-t0)*(right-42),y=p=>184-p*1.52;
 for(const n of [0,25,50,75,100]){node('line',{x1:42,x2:right,y1:y(n),y2:y(n),stroke:'currentColor',opacity:'.14'});node('text',{x:9,y:y(n)+4,fill:'currentColor','font-size':12},n+'%')}
 for(const [key,col] of [['planned','#aeb9c3'],['forecast','#27a5b3']])node('polyline',{points:curve.points.map(p=>x(p.date)+','+y(p[key])).join(' '),fill:'none',stroke:col,'stroke-width':2.5});
 node('line',{x1:x(state.today),x2:x(state.today),y1:32,y2:184,stroke:'currentColor','stroke-dasharray':'3 4',opacity:'.6'});node('circle',{cx:x(state.today),cy:y(curve.actual),r:6,fill:'#e7a65a',stroke:'currentColor','stroke-width':1});node('text',{x:42,y:208,fill:'currentColor','font-size':12},fmt(curve.points[0].date));node('text',{x:right,y:208,fill:'currentColor','font-size':12,'text-anchor':'end'},fmt(curve.points.at(-1).date));
 const caption=el('figcaption','Baseline (grey) · Forecast (teal) · Reported completion '+curve.actual.toFixed(1)+'% (amber) · '+curve.coverage+'/'+curve.total+' activities with valid baseline. Weighted by baseline activity days, not earned dollars.');fig.append(svg,caption);return fig;
}
function progressView(root,records){
 const value=earnedValue(records,state.today),v=value.total,amt=x=>x==null?'—':Math.round(x).toLocaleString('en-CA'),ratio=x=>x==null?'—':x.toFixed(2);
 root.append(el('h2','Progress and earned value'));const curve=progressCurve(records,state.plan,state.today);if(curve.points.length)root.append(progressChart(curve));root.append(facts([['Budget coverage',v.budgeted+' / '+v.count],['Actual cost coverage',v.actualKnown+' / '+v.count],['Budget (BAC)',v.budgeted?amt(v.bac):'—'],['Planned value',v.validBaseline?amt(v.pv):'—'],['Earned value',v.budgeted?amt(v.ev):'—'],['Actual cost',v.actualKnown?amt(v.actual):'—'],['Schedule index',ratio(v.spi)],['Cost index (paired)',ratio(v.cpi)]]));
 root.append(el('p','Only explicitly entered activity budget and actual costs count. Planned value is straight-line across baseline working days, earned value uses reported completion. CPI uses only activities with both cost and budget; partial coverage is not a project-wide EVM measure.','pc-note'));
 root.append(table(['WBS','Complete / activities','Budget coverage','BAC','PV','EV','AC','SPI','CPI'],value.groups.map(g=>[state.model.nodeBy.get(g.wbs)?.name||g.wbs,g.complete+' / '+g.count,g.budgeted+' / '+g.count,g.budgeted?amt(g.bac):'—',g.validBaseline?amt(g.pv):'—',g.budgeted?amt(g.ev):'—',g.actualKnown?amt(g.actual):'—',ratio(g.spi),ratio(g.cpi)])));
 const link=el('a','Update progress in Status sheet','pc-btn');link.href=url('schedule-studio.html',{project:state.project,date:state.today,activity:state.selected,mode:'status'});root.append(link);
}
function renderAnalysis(){if(!state.model)return;const root=$('pc-analysis');root.replaceChildren();const records=scopeData().records;
 if(state.mode==='resources')resourceView(root,records);else if(state.mode==='quality')qualityView(root,records);else if(state.mode==='baselines')baselineView(root,records);else if(state.mode==='progress')progressView(root,records)}
function render(){if(!state.model)return;for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===state.mode));$('pc-activities').hidden=state.mode!=='activities';$('pc-analysis').hidden=state.mode==='activities';if(state.mode==='activities'){makeKpis();renderRows();renderDetail()}else renderAnalysis()}
for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>{state.mode=b.dataset.mode;context();render()};
function plan(db,project,today){
 if(typeof Worker!=='function')return calculate(db,project,today);
 return new Promise((resolve,reject)=>{let w,timer,done=false;const finish=(e,p)=>{if(done)return;done=true;clearTimeout(timer);w?.terminate();if(state.worker===w)state.worker=null;e?reject(e):resolve(p)}
 try{w=new Worker(new URL('./site-path-engine.js',import.meta.url),{type:'module'});state.worker=w;timer=setTimeout(()=>finish(new Error('Schedule did not finish within 30 seconds')),30000);w.onmessage=e=>finish(e.data.error?new Error(e.data.error):null,e.data.plan);w.onerror=e=>finish(new Error(e.message||'Schedule worker failed'));w.postMessage({db,project,today})}catch(e){finish(e)}
 }).catch(()=>calculate(db,project,today))
}
function scopeData(){
 const project=state.project,records=(state.db.activities||[]).filter(a=>a.project===project),nodes=(state.db.wbs||[]).filter(a=>a.project===project||a.id===project);
 return {records,nodes};
}
async function recalc(){
 if(state.busy)return;const id=++state.readId;state.today=$('today').value;
 if(!Number.isFinite(day(state.today))){notice('Choose a valid data date.',true);return}
 state.project=$('project').value;const {records,nodes}=scopeData();setBusy(true);notice('Recalculating schedule dates and total float…');
 try{
  let p=null,error='';try{if(records.length)p=await plan(state.db,state.project,state.today)}catch(e){error=e.message||'Schedule could not be calculated';p={rows:[],error}}
  if(id!==state.readId)return;
  state.plan=p;state.model=createModel(records,p,nodes);if(!state.model.byId.has(state.selected))state.selected='';
  const oldCrew=$('crew').value,oldWbs=$('wbs').value;
  const crews=[...new Set(records.map(a=>a.crew).filter(Boolean))].sort().map(x=>[x,x]);options($('crew'),crews,'All trades');
  const names=[...new Set(state.model.rows.flatMap(a=>a.wbsAncestors))];options($('wbs'),names.map(x=>[x,state.model.nodeBy.get(x)?.name||x]).sort((a,b)=>a[1].localeCompare(b[1])),'All WBS');
  if(oldCrew&&crews.some(x=>x[0]===oldCrew))$('crew').value=oldCrew;if(oldWbs&&names.includes(oldWbs))$('wbs').value=oldWbs;
  $('workspace').hidden=false;context();render();notice(error?'Could not calculate forecast: '+error+'. Stored links and quality checks remain available; calculated figures are unavailable.':records.length+' activities · '+(state.model.finish?'Forecast finish '+fmt(state.model.finish)+' · ':'')+'Read-only · '+fmt(state.today),Boolean(error))
 }finally{if(id===state.readId)setBusy(false)}
}
let refreshing=false;
async function refresh(){
 if(refreshing||state.busy)return;refreshing=true;notice('Reading project activities…');setBusy(true);
 try{await S.idle();const existing=await S.query('select count(*) n from records');if(!Number(existing[0]?.n)){const rows=seedRows({});await S.seed(rows,past(rows));await S.idle()}const r=await S.query('select kind,id,data,pos,(select coalesce(max(n),0) from changes) revision from records where kind in ('+kinds.map(()=>'?').join(',')+') order by kind,pos',kinds);state.db={};state.positions=new Map();state.revision=Number(r[0]?.revision||0);for(const row of r){(state.db[row.kind]||=[]).push(JSON.parse(row.data));if(row.kind==='activities')state.positions.set(row.id,row.pos)}
 const projects=(state.db.projects||[]).filter(p=>p.id);if(!projects.length){notice('No project records in this browser. Open Project home first to initialize the demonstration.',true);$('workspace').hidden=true;return}
 options($('project'),projects.map(p=>[p.id,p.title||p.name||p.id]));const chosen=projects.some(p=>p.id===state.project)?state.project:projects.find(p=>p.id==='harbour-island')?.id||projects[0].id;$('project').value=chosen;$('today').value=state.today
 setBusy(false);await recalc()
 }catch(e){notice('Could not read the local store: '+(e.message||e),true)}finally{refreshing=false;setBusy(false)}
}
$('project-form').onsubmit=e=>{e.preventDefault();recalc()};$('project').onchange=()=>{state.selected='';recalc()};
for(const k of filterKeys)$(k).addEventListener(k==='search'?'input':'change',render);
$('direction').onclick=()=>{state.dir=-state.dir;$('direction').textContent=state.dir===1?'↑ Ascending':'↓ Descending';$('direction').setAttribute('aria-label','Sort '+(state.dir===1?'ascending':'descending'));renderRows()};
$('reset').onclick=()=>{state.focus='';state.dir=1;for(const k of filterKeys)$(k).value=k==='sort'?'start':'';$('direction').textContent='↑ Ascending';$('direction').setAttribute('aria-label','Sort ascending');render()};
$('export').onclick=()=>{const a=el('a'),u=URL.createObjectURL(new Blob([csv(state.rows)],{type:'text/csv;charset=utf-8'}));a.href=u;a.download='path-controls-'+state.project+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),3000)};
if($('path-back'))$('path-back').onclick=()=>location.assign(url('path.html',{show:state.selected}));$('today').value=state.today;
let timer;S.heard(changed=>{if(changed.some(k=>kinds.includes(k))){clearTimeout(timer);const again=()=>{if(refreshing||state.busy)timer=setTimeout(again,800);else refresh()};timer=setTimeout(again,200)}});
refresh();
