import * as S from '../host/store.js';
import {me,setMe} from '../../engine/trust.js';
import {TODAY} from '../demo/data.js';
import {recordRoute} from '../host/site-connections.js';
import {csvRows} from '../host/csv.js';
import {KINDS,LANES,buildTurnover,filterTurnover,createTurnoverAction} from '../host/turnover-model.js';
const $=id=>document.getElementById(id),q=new URLSearchParams(location.search),PAGE=24;
let state={project:q.get('project')||'harbour-island',system:q.get('system')||q.get('package')||'',object:q.get('object')||'',model:null,report:null,overview:[],page:0,quantityPage:0,stale:false,busy:true,rev:0,pos:0,unassigned:false,epoch:0};
const labels={recorded:'Recorded',pending:'Outstanding',attention:'Needs review',unknown:'Unknown',context:'Context only'};
const label=Object.fromEntries(LANES),title=r=>r.title||r.name||r.element||r.id;
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
const link=(text,href)=>{const a=el('a',text);a.href=href;return a};
const button=(text,click)=>{const b=el('button',text);b.type='button';b.onclick=click;return b};
const url=(base,p)=>base+'?'+new URLSearchParams(p);
const fmt=v=>new Intl.NumberFormat('en-CA').format(v);
const status=(t,bad=false)=>{$('to-status').textContent=t;$('to-status').classList.toggle('to-gap',bad)};
const href=r=>recordRoute(r,state.project,TODAY)||url('core-record.html',{kind:r.kind,id:r.id,project:state.project});
function controls(){$('to-create').disabled=state.busy||state.stale||state.unassigned||!state.report?.scope||!S.lasting;$('to-refresh').disabled=state.busy}
function bar(c){
 const d=el('div'),b=el('div',undefined,'to-bar');
 if(!c.total){d.append(el('div','Not linked','to-cell-label'));return d}
 for(const k of Object.keys(labels)){if(c[k]){const x=el('span',undefined,k);x.style.width=(100*c[k]/c.total)+'%';b.append(x)}}
 const text=Object.keys(labels).filter(k=>c[k]).map(k=>c[k]+' '+labels[k].toLowerCase()).join(' · ');b.title=text;b.setAttribute('aria-label',text);b.role='img';
 d.append(b,el('div',c.recorded+'/'+c.total+' recorded','to-cell-label'));
 if(c.context)d.append(el('div',c.context+' context','to-cell-label'));
 if(c.pending+c.attention+c.unknown)d.append(el('div',(c.pending+c.attention+c.unknown)+' to review','to-cell-label'));
 return d;
}
function overview(){
 const root=$('to-overview'),table=el('table',undefined,'to-overview-table'),head=el('thead'),tr=el('tr');
 for(const [t,extra] of [['System',false],['Progress',false],['Tests',false],['Defects',false],['Dossier',false],['Verification',true],['Documents',true],['Commitments',true],['Follow-up',true]])tr.append(el('th',t,extra?'to-extra':''));
 head.append(tr);table.append(head);const body=el('tbody');
 for(const r of state.overview){
  const row=el('tr');row.setAttribute('aria-current',String(r.scope.id===state.system&&!state.unassigned));
  const td=el('td');td.append(button(title(r.scope),()=>select(r.scope.id)));row.append(td);
  for(const k of ['construction','testing','deficiencies','dossier','verification','documents','commercial','followup']){const c=el('td',undefined,['verification','documents','commercial','followup'].includes(k)?'to-extra':'');c.append(bar(r.laneCounts[k]));row.append(c)}
  body.append(row);
 }
 table.append(body);root.replaceChildren(table);
}
function options(){
 const select=$('to-system'),opts=[];
 const add=(r,depth=0)=>{opts.push(new Option('  '.repeat(depth)+title(r),r.id));for(const c of state.model.report(r.id).children)add(c,depth+1)};
 for(const r of state.model.top)add(r);
 if(state.system&&!opts.some(o=>o.value===state.system)&&state.model.wbs.has(state.system))opts.push(new Option(title(state.model.wbs.get(state.system))+' · selected scope',state.system));
 if(!opts.length&&state.model.root)opts.push(new Option(title(state.model.wbs.get(state.model.root)),state.model.root));
 select.replaceChildren(...opts);select.value=state.system;
}
function select(id,updateURL=true){
 if(!state.model.wbs.has(id))return;
 state.system=id;state.unassigned=false;$('to-unassigned').textContent='Review';state.report=state.model.report(id);state.page=0;state.quantityPage=0;$('to-filter').value='';$('to-lane').value='';$('to-search').value='';$('to-ref').checked=false;
 $('to-system').value=id;$('to-title').textContent=title(state.report.scope);
 $('to-bounds').textContent=(state.report.scope.owner||'No scope owner recorded')+' · '+state.report.scope.id;
 const nav=$('to-links');nav.replaceChildren(link('Scope',href(state.report.scope)),link('PACK',url('pack.html',{project:state.project,show:id})));
 if(state.report.parent&&state.report.parent!==state.model.root)nav.append(button('Parent scope',()=>select(state.report.parent)));
 // The top-level matrix shows each system; selected child scope gets an additional local row.
 state.overview=state.model.top.map(r=>state.model.report(r.id));
 if(!state.overview.some(r=>r.scope.id===id))state.overview.push(state.report);
 overview();summary();renderQuantities();renderRows();controls();
 $('to-owner').value=state.report.scope.owner||'';$('to-note').value='';$('to-action-result').textContent='';
 if(updateURL){const u=new URL(location.href);u.searchParams.set('project',state.project);u.searchParams.set('system',id);u.searchParams.delete('object');u.searchParams.delete('package');history.replaceState(null,'',u)}
}
function summary(){
 const r=state.report,l=r.laneCounts;
 const cards=[['Activities marked 100%',l.construction.recorded,l.construction.total],['Tests reported met',l.testing.recorded,l.testing.total],['Open deficiencies',l.deficiencies.attention,null],['Accepted deliverables',l.dossier.recorded,l.dossier.total],['Linked commitments',l.commercial.total,null]];
 $('to-kpis').replaceChildren(...cards.map(([t,n,total])=>{const a=el('div',undefined,'to-kpi');a.append(el('strong',total===null?fmt(n):fmt(n)+' / '+fmt(total)),el('small',t));return a}));
 $('to-readiness').textContent=r.state+' · '+fmt(r.open)+' outstanding record dispositions · '+fmt(r.unknown)+' unknown.';
 $('to-gaps').replaceChildren(...(r.gaps.length?r.gaps:['No missing lane detected; completeness remains subject to system owner review.']).map(x=>el('li',x)));
 const u=state.model.unassigned;$('to-unassigned-note').textContent=fmt(u.length)+' project-wide records without a work assignment · '+fmt(state.model.unassignedCounts.deficiencies.total)+' deficiencies · '+fmt(state.model.unassignedCounts.testing.total)+' test/demonstration requirements.'+(state.model.ambiguous.length?' '+state.model.ambiguous.length+' ambiguous record IDs excluded.':'');
}
const quantityNumber=v=>Number.isFinite(v)?v.toLocaleString('en-CA',{maximumFractionDigits:3}):'—';
function renderQuantities(){
 const panel=$('to-quantity-panel');panel.hidden=state.unassigned;if(state.unassigned)return;
 const rows=state.report.quantities||[],pageSize=12,first=state.quantityPage*pageSize,root=$('to-quantities');
 const valid=rows.filter(x=>x.progress),withAccepted=valid.filter(x=>x.acceptedClaims>0),decisions=valid.reduce((n,x)=>n+x.progress.pending,0);
 $('to-measure-link').href=url('quantity-progress.html',{project:state.project,package:state.system});
 $('to-quantity-summary').textContent=rows.length?fmt(rows.length)+(rows.length===1?' linked measure · ':' linked measures · ')+fmt(withAccepted.length)+' with accepted quantity claims · '+fmt(decisions)+(decisions===1?' claim decision pending':' claim decisions pending')+(rows.length-valid.length?' · '+(rows.length-valid.length)+' measures not assessed':''):'Unknown · No quantity measures are linked to this selected scope.';
 $('to-quantity-paging').hidden=rows.length<=pageSize;$('to-quantity-prev').disabled=state.quantityPage===0;$('to-quantity-next').disabled=first+pageSize>=rows.length;$('to-quantity-page').textContent=(first+1)+'–'+Math.min(first+pageSize,rows.length)+' of '+rows.length;
 root.replaceChildren();
 for(const {measure:m,progress:p,acceptedClaims,error} of rows.slice(first,first+pageSize)){
  const box=el('details',undefined,'to-measure');box.dataset.measure=m.id;
  const head=el('summary'),name=el('span',title(m)),credit=el('span',p?(acceptedClaims?quantityNumber(p.percent)+'% · '+quantityNumber(p.earnedQuantity)+' / '+quantityNumber(m.planned)+' '+m.unit+' earned equivalent':'No accepted quantity claims · '+quantityNumber(m.planned)+' '+m.unit+' planned'):'Unknown · not assessed','to-measure-credit');
  head.append(name,credit);box.append(head);
  const basis=el('p',p?(acceptedClaims?fmt(acceptedClaims)+(acceptedClaims===1?' accepted quantity claim. ':' accepted quantity claims. '):'No accepted quantity evidence. ')+fmt(p.pending)+(p.pending===1?' independent claim decision pending.':' independent claim decisions pending.'):error,'to-note');
  const measuresHref=url('quantity-progress.html',{project:state.project,package:m.package,measure:m.id});
  box.append(basis,link('Open measure',measuresHref));
  if(p&&p.rows.length){
   const claimList=el('ul',undefined,'to-claim-list');
   for(const c of [...p.rows].sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,12)){
    const item=el('li');item.dataset.claim=c.id;
    item.append(link((c.date||'Undated')+' · '+(c.by||c.id),url('quantity-progress.html',{project:state.project,package:m.package,measure:m.id,show:c.id})),el('small','Quantity '+(c.quantityStatus||'Unknown')+(c.quantity==null?'':' · '+quantityNumber(c.quantity)+' '+m.unit)+' · labour '+(c.hoursStatus||'Unknown')+' · equipment '+(c.equipmentStatus||'Unknown')));
    claimList.append(item)
   }
   box.append(claimList);
   if(p.rows.length>12)box.append(link('All '+fmt(p.rows.length)+' claims',measuresHref))
  }
  root.append(box)
 }
}
$('to-quantity-prev').onclick=()=>{if(state.quantityPage>0)state.quantityPage--;renderQuantities()};
$('to-quantity-next').onclick=()=>{state.quantityPage++;renderQuantities()};
const data=()=>state.unassigned?state.model.unassigned:state.report.items;
const filter=()=>filterTurnover(data(),{query:$('to-search').value,lane:$('to-lane').value,state:$('to-filter').value,references:$('to-ref').checked||$('to-filter').value==='context'||['commercial','documents','milestones'].includes($('to-lane').value)});
function renderRows(){
 const rows=filter(),max=Math.max(0,Math.ceil(rows.length/PAGE)-1);state.page=Math.min(state.page,max);const start=state.page*PAGE;
 $('to-count').textContent=fmt(rows.length)+' / '+fmt(data().length)+' '+(state.unassigned?'unassigned':'linked');
 $('to-page').textContent=rows.length?(start+1)+'–'+Math.min(start+PAGE,rows.length)+' of '+rows.length:'No matching records';
 $('to-prev').disabled=state.page===0;$('to-next').disabled=state.page>=max;$('to-export').disabled=!rows.length;
 const tr=rows.slice(start,start+PAGE).map(x=>{
  const r=x.record,t=el('tr');t.dataset.kind=r.kind;t.dataset.record=r.id;
  const a=el('td');a.append(link(title(r),href(r)),el('small',label[x.lane]+' · '+r.id),el('small',x.basis+(x.shared?' · also linked outside selected scope':'')));
  const b=el('td');b.append(el('div',labels[x.state],'to-status-'+x.state),el('small',x.reason));
  const c=el('td',r.owner||r.reviewer||r.by||'—');c.append(el('small',r.due||r.expected||r.finish||r.date||''));
  t.append(a,b,c);return t;
 });
 if(!tr.length){const row=el('tr'),td=el('td','No records match the selected filter.');td.colSpan=3;row.append(td);tr.push(row)}
 $('to-rows').replaceChildren(...tr);
}
async function load(){
 state.busy=true;state.stale=false;controls();status('Reading shared project records…');const epoch=++state.epoch;
 try{
  await S.idle();if(!(await S.query('select 1 from records limit 1')).length){const {seedRows,past}=await import('../demo/demo.js');const rows=seedRows({});await S.seed(rows,past(rows));await S.idle()}
  const projects=await S.query("select id,data from records where kind='projects' order by pos");
  if(epoch!==state.epoch)return;
  const ps=projects.map(x=>JSON.parse(x.data));if(!ps.some(r=>r.id===state.project))state.project=ps[0]?.id;
  if(!state.project)throw Error('No project records are available.');
  $('to-project').replaceChildren(...ps.map(r=>new Option(title(r),r.id)));$('to-project').value=state.project;
  // Geometry and components are projected to exact link fields: no shapes, photos or large source payloads.
  const rows=await S.query("select kind,id,pos,case when kind='model-elements' then json_object('id',id,'project',data->>'project','model',data->>'model','element',data->>'element','component',data->>'component') when kind='components' then json_object('id',id,'project',data->>'project','name',data->>'name','wbs',data->>'wbs','activity',data->>'activity','modelElement',data->>'modelElement','detailOf',data->>'detailOf') when kind='wbs' then json_object('id',id,'project',data->>'project','name',data->>'name','type',data->>'type','owner',data->>'owner','parent',data->>'parent','seq',data->>'seq','planningDetail',json_extract(data,'$.planningDetail'),'control',data->>'control','activityIds',json_extract(data,'$.activityIds'),'componentIds',json_extract(data,'$.componentIds'),'modelElementIds',json_extract(data,'$.modelElementIds')) else data end data,(select coalesce(max(n),0) from changes) rev,(select coalesce(max(pos),-1)+1 from records where kind='actions') nextPos from records where kind in ("+KINDS.map(()=>'?').join(',')+") and (data->>'project'=? or kind='projects' and id=?) order by kind,pos",[...KINDS,state.project,state.project]);
  if(epoch!==state.epoch)return;
  state.rev=Number(rows[0]?.rev||0);state.pos=Number(rows[0]?.nextPos||0);
  state.model=buildTurnover(rows.map(r=>({...JSON.parse(r.data),kind:r.kind})),state.project);
  if(!state.model.root)throw Error('No WBS system boundaries are available in this project.');
  const requested=state.system||state.model.ownerFor(state.object);
  state.system=state.model.wbs.has(requested)?requested:state.model.top[0]?.id||state.model.root;const missingBoundary=!!(requested&&!state.model.wbs.has(requested)||state.object&&!requested);options();
  $('to-work').hidden=false;state.busy=false;select(state.system);state.object='';
  status('Shared records loaded'+(missingBoundary?' · requested work boundary unavailable':'')+(S.lasting?'':' · read-only local fallback'));
 }catch(e){if(epoch===state.epoch){state.busy=false;status(e.message,true);$('to-work').hidden=true}}
 finally{controls()}
}
$('to-project').onchange=()=>{state.project=$('to-project').value;state.system='';state.object='';load()};
$('to-system').onchange=()=>select($('to-system').value);
$('to-refresh').onclick=load;
for(const [k,t] of LANES)$('to-lane').add(new Option(t,k));
for(const id of ['to-search','to-lane','to-filter','to-ref'])$(id).oninput=()=>{state.page=0;renderRows()};
$('to-prev').onclick=()=>{state.page--;renderRows()};$('to-next').onclick=()=>{state.page++;renderRows()};
$('to-unassigned').onclick=()=>{state.unassigned=!state.unassigned;state.page=0;$('to-filter').value='';$('to-lane').value='';$('to-search').value='';$('to-ref').checked=state.unassigned;$('to-title').textContent=state.unassigned?'Unassigned project-wide evidence':title(state.report.scope);$('to-unassigned').textContent=state.unassigned?'Back to system':'Review';$('to-bounds').textContent=state.unassigned?'Return to the system using the selector.':(state.report.scope.owner||'No scope owner recorded')+' · '+state.report.scope.id;renderRows();overview();renderQuantities();controls()};
$('to-export').onclick=()=>{const rows=filter(),csv=csvRows([['Scope','Kind','ID','Title','Lane','Disposition','Reason','Link basis','Owner','Date'],...rows.map(x=>[state.unassigned?'unassigned':state.system,x.record.kind,x.record.id,title(x.record),label[x.lane],labels[x.state],x.reason,x.basis,x.record.owner||x.record.reviewer||'',x.record.due||x.record.expected||x.record.finish||x.record.date||''])],true);const u=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})),a=el('a');a.href=u;a.download='turnover-'+(state.unassigned?'unassigned':state.system)+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
$('to-create').onclick=async()=>{
 if(state.stale||state.busy||state.unassigned||!S.lasting)return;
 const result=$('to-action-result'),who=$('to-who').value.trim();
 try{
  if(!who)throw Error("Enter the reviewer's name.");
  const r=createTurnoverAction({scope:state.report.scope,project:state.project,owner:$('to-owner').value,due:$('to-due').value,note:$('to-note').value,id:'action-turnover-'+crypto.randomUUID()});
  state.busy=true;controls();result.classList.remove('to-gap');result.textContent='Saving reviewed action…';
  if(await S.guardedWrite([['actions',r.id,r,state.pos]],state.rev,who)!==1)throw Error('Unexpected action count');
  const check=await S.query("select data from records where kind='actions' and id=?",[r.id]);if(!check.length||JSON.parse(check[0].data).status!=='Open')throw Error('Action readback could not be verified');
  setMe(who);await load();result.replaceChildren(document.createTextNode('Saved and verified. '),link('Open action',href({...r,kind:'actions'})));
 }catch(e){result.textContent=e.message;result.classList.add('to-gap');if(state.busy){state.stale=true;status('Refresh source before another write.',true)}}
 finally{state.busy=false;controls()}
};
$('to-due').value=TODAY;$('to-who').value=me()||'';
S.heard(kinds=>{if(kinds.some(k=>KINDS.includes(k))){state.stale=true;status('Project records changed in another tab. Refresh before reviewing or creating actions.',true);controls()}});
load();
