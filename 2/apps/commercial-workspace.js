import {compareLocalNumber} from '../host/collation.js';
import * as S from '../host/store.js';
import {me} from '../../engine/trust.js';
import {recordURL} from '../host/core-directory.js';
import {KINDS,LABELS,STATUS,CONTRACT_TYPES,DOCUMENT_TYPES,inactive,isReference,isFramework,isDate,number,days,balance,headroom,released,dueOf,late,commitmentSummary,documentSummary,linksOf,webURL,addLink,removeLink,relatedIDs,matches,editedFields,validateEdit,refsFor,csvCell} from './commercial-workspace-model.js';
const $=id=>document.getElementById(id),el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
const params=new URLSearchParams(location.search),documentMode=document.body.dataset.commercial==='document',PAGE=35;
const state={kind:documentMode&&KINDS.slice(1).includes(params.get('kind'))?params.get('kind'):documentMode?'packages':'commitments',project:params.get('project')||'harbour-island',asOf:isDate(params.get('date'))?params.get('date'):'2027-04-19',selected:params.get('show')||'',all:[],db:{},meta:new Map(),revision:0,offset:0,sort:'priority',reverse:false,view:'register',draft:null,editing:false,dirty:false,preview:null,busy:false,stale:false,token:0,linkToken:0,initial:true};
const msg=(s,error=false)=>{$('comm-message').textContent=s;$('comm-message').classList.toggle('comm-error',error)};
const text=v=>String(v??''),date=v=>isDate(v)?v:'—';
const money=v=>number(v)===null?'—':new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD',maximumFractionDigits:0}).format(Number(v));
const shortMoney=v=>number(v)===null?'—':new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD',notation:'compact',maximumFractionDigits:2}).format(Number(v));
const partyKey=()=>({commitments:'vendor',packages:'firm',submittals:'from',deliverables:'contract',documents:'owner'})[state.kind],groupKey=()=>({commitments:'kind',packages:'discipline',submittals:'spec',deliverables:'section',documents:'documentType'})[state.kind];
const refs=()=>state.db[state.kind]||[],projectRows=()=>refs().filter(r=>r.project===state.project);
const titleOf=r=>r?.title||r?.name||r?.element||r?.id||'—',label=id=>state.meta.get(id)?titleOf(state.meta.get(id)):text(id),selected=()=>refs().find(r=>r.id===state.selected&&r.project===state.project);
const aLink=(title,href)=>{const a=el('a',title);a.href=href;return a};
const coreHref=(kind,id)=>'core-record.html?kind='+encodeURIComponent(kind)+'&id='+encodeURIComponent(id)+'&project='+encodeURIComponent(state.project);
function route(kind,id,project=state.project){if(kind==='commitments')return 'commitment-workspace.html?project='+encodeURIComponent(project||state.project)+'&show='+encodeURIComponent(id);if(KINDS.includes(kind))return 'document-workspace.html?kind='+encodeURIComponent(kind)+'&project='+encodeURIComponent(project||state.project)+'&show='+encodeURIComponent(id);return recordURL(kind,id,{project})||coreHref(kind,id)}
const btn=(t,fn,cls)=>{const b=el('button',t,cls);b.type='button';b.onclick=fn;return b};
function options(select,rows,defaultLabel='All'){
 const prior=select.value;select.replaceChildren(...(defaultLabel?[new Option(defaultLabel,'')]:[]),...rows.map(([v,t])=>new Option(t,v)));
 if([...select.options].some(o=>o.value===prior))select.value=prior
}
const statusText=r=>r.status||'Not entered';
function formLabel(t,input,wide=false){const l=el('label',t,wide?'comm-wide':'');l.append(input);if(input._choices)l.append(input._choices);return l}
const description=(t)=>el('p',t,'comm-muted');
function context(){
 const u=new URL(location.href);for(const [k,v] of Object.entries({kind:documentMode?state.kind:'',project:state.project,date:state.asOf,show:state.selected})){v?u.searchParams.set(k,v):u.searchParams.delete(k)}history.replaceState(null,'',u);
}
function allowDiscard(){return !state.dirty||confirm('Discard the unsaved draft?')}
function clearEditor(){state.editing=false;state.draft=null;state.dirty=false;state.preview=null;state.token++;state.linkToken++}
function setFocus(f){$('comm-focus').value=$('comm-focus').value===f?'':f;state.offset=0;renderRegister()}
function setContext(){
 $('comm-project').value=state.project;$('comm-date').value=state.asOf;
 const names={commitments:['Vendor','Contract type'],packages:['Design firm','Discipline'],submittals:['Submitted by','Specification'],deliverables:['Contract','Section'],documents:['Owner','Document type']}[state.kind];$('comm-party-label').firstChild.textContent=names[0];$('comm-group-label').firstChild.textContent=names[1];
 options($('comm-status-filter'),[...new Set(projectRows().map(statusText))].sort().map(s=>[s,s]),'Any status');
 options($('comm-party'),[...new Set(projectRows().map(r=>r[partyKey()]).filter(Boolean))].map(id=>[id,label(id)]).sort((a,b)=>a[1].localeCompare(b[1])),documentMode?'All '+names[0].toLowerCase()+'s':'All vendors');
 options($('comm-group'),[...new Set(projectRows().map(r=>r[groupKey()]).filter(Boolean))].sort().map(v=>[v,v]),'All '+names[1].toLowerCase()+'s');
 options($('comm-focus'),documentMode?[['open','Outstanding'],['released','Completed disposition'],['late','Past due / forecast late'],['undated','Missing date']]:[['pending','Pending / on hold'],['over-budget','Over budget'],['over-invoiced','Invoice exceeds value'],['framework','Frameworks'],['late','Past expected award']],'All records');
 options($('comm-view'),documentMode?[['register','Register'],['queue','Review queue']]:[['register','Register'],['vendor','Vendor rollup'],['group','WBS rollup']],'');$('comm-view').value=state.view;options($('comm-sort'),documentMode?[['priority','Review priority'],['title','Title'],['party','Party'],['rev','Revision / code'],['date','Due / planned date'],['status','Disposition']]:[['priority','Review priority'],['title','Title'],['party','Vendor'],['budget','Budget'],['value','Value'],['invoiced','Invoiced'],['balance','Outstanding'],['headroom','Headroom'],['status','Status']],'');$('comm-sort').value=state.sort;
 if(documentMode){$('comm-tabs').hidden=false;$('comm-tabs').replaceChildren(...KINDS.slice(1).map(k=>{const b=btn(LABELS[k]+' · '+(state.db[k]||[]).filter(r=>r.project===state.project&&!isReference(r)).length,()=>changeKind(k));b.setAttribute('aria-pressed',String(state.kind===k));return b}))}
}
function resetFilters(){for(const id of ['comm-search','comm-status-filter','comm-party','comm-group','comm-focus'])$(id).value='';$('comm-reference').value='primary';state.offset=0;state.sort='priority';state.reverse=false;$('comm-sort').value='priority'}
function changeKind(kind){if(state.kind===kind||!allowDiscard())return;clearEditor();state.kind=kind;state.selected='';state.view='register';resetFilters();setContext();renderRegister();renderDetail();context()}
function filters(){return {project:state.project,asOf:state.asOf,status:$('comm-status-filter').value,party:$('comm-party').value,group:$('comm-group').value,references:$('comm-reference').value,focus:$('comm-focus').value,query:$('comm-search').value}}
function currentRows(){return projectRows().filter(r=>matches(state.kind,r,filters(),label)).sort((a,b)=>{
 const val=r=>state.sort==='party'?label(r[partyKey()]):state.sort==='date'?dueOf(state.kind,r)||'9999-99-99':state.sort==='balance'?balance(r):state.sort==='headroom'?headroom(r):state.sort==='rev'?(state.kind==='deliverables'?r.code:r.rev):state.sort==='priority'?(isReference(r)?5:late(state.kind,r,state.asOf)?0:state.kind==='commitments'?(headroom(r)<0||balance(r)<0?1:released(state.kind,r)?3:2):released(state.kind,r)||inactive(state.kind,r)?4:2):r[state.sort];
 const av=val(a),bv=val(b),c=typeof av==='number'&&typeof bv==='number'?av-bv:compareLocalNumber(String(av??''),String(bv??''));
 return (state.reverse?-c:c)||text(a.title).localeCompare(text(b.title))
})}
function stat(label,value,small,focus,active){const b=btn('',focus?()=>setFocus(focus):()=>setFocus(''),'comm-kpi');b.setAttribute('aria-pressed',String(active===focus));b.append(el('span',label),el('strong',value),el('span',small));return b}
function summary(){
 const r=projectRows(),f=$('comm-focus').value,root=$('comm-kpis'),cards=[];
 if(state.kind==='commitments'){
  const v=commitmentSummary(r),coverage=x=>x.entered+'/'+x.total+' value'+(x.total===1?'':'s')+' entered';
  for(const [title,key] of [['Contract budgets','budget'],['Committed value','value'],['Invoiced','invoiced'],['Outstanding value','balance'],['Budget headroom','headroom']]){
   const x=v[key];cards.push(stat(title,shortMoney(x.amount),coverage(x),'',f))
  }
  cards.push(stat('Over budget',v.overBudget,'Independent commitments','over-budget',f),stat('Invoice exceeds value',v.overInvoiced,'Investigate discrepancy','over-invoiced',f),stat('Pending / on hold',v.pending,'Not automatically awarded','pending',f));
  $('comm-summary-note').textContent='Project totals exclude '+v.references+' parent reference'+(v.references===1?'':'s')+' and '+v.frameworks+' framework ceiling'+(v.frameworks===1?'':'s')+(v.frameworks?' ('+shortMoney(v.ceiling.amount)+' recorded)':'')+'. Outstanding and headroom use paired amounts only; no missing value is assumed to be zero.';
 }else{
  const d=documentSummary(state.kind,r,state.asOf),name=state.kind==='packages'?'Issued for construction':state.kind==='submittals'?'Approved / as noted':state.kind==='documents'?'Issued':'Accepted';
  cards.push(stat('Controlling records',d.primary,'Independent of annexes','',f),stat(name,d.released,'Stored disposition','released',f),stat('Outstanding',d.pending,'Not yet at final disposition','open',f),stat('Due or forecast late',d.late,'As of '+state.asOf,'late',f),stat('Missing due date',d.undated,'Not assumed complete','undated',f));
  $('comm-summary-note').textContent=(state.kind==='documents'?d.archived+' superseded or withdrawn. Document index stores metadata and explicit source links, not binary files. ':'')+d.references+' administrative reference'+(d.references===1?'':'s')+' excluded from release counts. Stored dispositions are not design certification or execution authorization.';
 }
 root.replaceChildren(...cards)
}
function cell(value,small,cls='',num=false){const td=el('td',undefined,cls);if(num)td.dataset.num='true';td.append(el('span',value));if(small)td.append(el('small',small));return td}
function headerCell(key,display){const th=el('th');th.scope='col';const b=btn(display+(state.sort===key?(state.reverse?' ↓':' ↑'):''),()=>{if(state.sort===key)state.reverse=!state.reverse;else{state.sort=key;state.reverse=false}state.offset=0;$('comm-sort').value=state.sort;renderRegister()});th.setAttribute('aria-sort',state.sort===key?(state.reverse?'descending':'ascending'):'none');th.append(b);return th}
function rowTable(rows){
 const wrap=el('div',undefined,'comm-scroll'),table=el('table',undefined,'comm-table'),head=el('thead'),hr=el('tr'),body=el('tbody');wrap.tabIndex=0;wrap.setAttribute('aria-label','Record table, scroll to see all columns');const heads=state.kind==='commitments'?[['title','Commitment'],['party','Vendor / type'],['budget','Budget'],['value','Value'],['invoiced','Invoiced'],['balance','Outstanding'],['status','Status']]:[['title','Document / deliverable'],['party',state.kind==='deliverables'?'Contract':state.kind==='documents'?'Owner':'Party'],['rev',state.kind==='deliverables'?'Code':'Rev'],['date',state.kind==='packages'?'Planned / forecast IFC':'Due'],['status','Disposition']];
 for(const [key,display] of heads)hr.append(headerCell(key,display));head.append(hr);table.append(head);
 for(const r of rows){
  const tr=el('tr');tr.dataset.active=String(r.id===state.selected);tr.dataset.id=r.id;tr.dataset.recordKind=state.kind;tr.dataset.recordId=r.id;
  const name=el('td'),b=btn(r.title||r.id,()=>selectRecord(r.id),'comm-row');b.setAttribute('aria-label','Open '+(r.title||r.id));name.append(b,el('small',r.id,'comm-id'));if(state.kind==='documents')name.append(el('small',r.documentNo||'No document number'));if(isReference(r))name.append(el('small','Administrative reference'));tr.append(name);
  tr.append(cell(label(r[partyKey()])||'—',r[groupKey()]||''));
  if(state.kind==='commitments'){const bal=balance(r);tr.append(cell(shortMoney(r.budget),null,'',true),cell(shortMoney(r.value),null,headroom(r)!==null&&headroom(r)<0?'comm-error':'',true),cell(shortMoney(r.invoiced),null,bal!==null&&bal<0?'comm-error':'',true),cell(shortMoney(bal),null,bal!==null&&bal<0?'comm-error':'',true))}
  else{tr.append(cell(state.kind==='deliverables'?r.code||'—':r.rev===undefined||r.rev===''?'—':text(r.rev)),cell(date(dueOf(state.kind,r)),state.kind==='packages'?'Forecast '+date(r.forecast):r.reviewed?'Reviewed '+r.reviewed:'',late(state.kind,r,state.asOf)?'comm-error':''))}
  const td=el('td'),chip=el('span',statusText(r),'comm-chip');if(released(state.kind,r)&&!isReference(r))chip.classList.add('comm-good');else if(late(state.kind,r,state.asOf))chip.classList.add('comm-error');td.append(chip);tr.append(td);for(let i=0;i<tr.children.length;i++)tr.children[i].dataset.col=heads[i][1];body.append(tr)
 }
 table.append(body);wrap.append(table);return wrap
}
function rollups(rows){
 const container=el('div',undefined,'comm-rollups'),map=new Map(),key=state.view==='vendor'?'vendor':'wbs';
 for(const r of rows){const id=r[key]||'';if(!map.has(id))map.set(id,[]);map.get(id).push(r)}
 const groups=[...map].sort((a,b)=>(commitmentSummary(b[1]).value.amount||0)-(commitmentSummary(a[1]).value.amount||0));
 for(const [id,recs] of groups){
  const d=el('details'),s=commitmentSummary(recs),sum=el('summary',(label(id)||'Unassigned')+' · '+recs.length+' records');
  sum.append(el('small','Budget '+shortMoney(s.budget.amount)+' / Committed '+shortMoney(s.value.amount)+' / Invoiced '+shortMoney(s.invoiced.amount)+' / Outstanding '+shortMoney(s.balance.amount)+(s.references?' · '+s.references+' references':'')+(s.frameworks?' · '+s.frameworks+' frameworks excluded':'')));
  d.append(sum);let built=false;d.addEventListener('toggle',()=>{if(d.open&&!built){built=true;d.append(rowTable(recs));}});container.append(d)
 }
 return container
}
function queue(rows){
 const wrap=el('div',undefined,'comm-queue'),group=new Map();for(const r of rows){const key=r.status||'Not entered';if(!group.has(key))group.set(key,[]);group.get(key).push(r)}
 for(const [status,records] of [...group].sort((a,b)=>Number(released(state.kind,{status:a[0]}))-Number(released(state.kind,{status:b[0]})))){
  const section=el('section'),h=el('h3',status);h.append(el('span',String(records.length)));section.append(h);
  for(const r of records.slice(0,20)){const b=btn(r.title||r.id,()=>selectRecord(r.id));b.dataset.recordKind=state.kind;b.dataset.recordId=r.id;b.setAttribute('aria-current',String(r.id===state.selected));b.append(el('small',[date(dueOf(state.kind,r)),label(r[partyKey()]),late(state.kind,r,state.asOf)?'Late':'',isReference(r)?'Reference':''].filter(Boolean).join(' · ')));section.append(b)}
  if(records.length>20)section.append(btn('Show all '+records.length,()=>{$('comm-status-filter').value=status;$('comm-view').value=state.view='register';state.offset=0;renderRegister()}));
  wrap.append(section)
 }
 return wrap
}
function renderRegister(){
 summary();const rows=currentRows(),root=$('comm-register');state.offset=Math.max(0,Math.min(state.offset,Math.max(0,Math.floor((rows.length-1)/PAGE)*PAGE)));root.replaceChildren();
 $('comm-count').textContent=rows.length+' shown of '+projectRows().length+' records';$('comm-pages').hidden=state.view!=='register';$('comm-page-count').textContent=rows.length?(state.offset+1)+'–'+Math.min(state.offset+PAGE,rows.length)+' of '+rows.length:'0';$('comm-prev').disabled=state.offset===0;$('comm-next').disabled=state.offset+PAGE>=rows.length;$('comm-export').disabled=!rows.length;
 if(!rows.length)root.append(el('p',state.kind==='documents'&&!projectRows().length?'No independent documents registered. Create a metadata entry with a number, revision and explicit source link; design packages and submittals are already available on their tabs.':'No records match these filters.','comm-muted'));else if(state.view==='register')root.append(rowTable(rows.slice(state.offset,state.offset+PAGE)));else if(state.view==='queue')root.append(queue(rows));else root.append(rollups(rows))
}
function selectRecord(id,scroll=true){if(id!==state.selected&&!allowDiscard())return;if(id!==state.selected){clearEditor();state.selected=id;context();renderRegister();renderDetail()}if(scroll&&innerWidth<=850)$('comm-inspector').scrollIntoView({block:'start'})}
function facts(items){const dl=el('dl');for(const [k,v] of items){const d=el('div');d.append(el('dt',k),el('dd',v??'—'));dl.append(d)}return dl}
function finance(r){const box=el('div',undefined,'comm-finance'),max=Math.max(1,...[r.value,r.invoiced,r.budget].map(v=>number(v)||0));
 for(const [title,key] of [['Budget','budget'],['Committed','value'],['Invoiced','invoiced']]){const x=number(r[key]),line=el('div',undefined,'comm-amount-row '+key),track=el('span',undefined,'comm-bartrack'),fill=el('span');fill.style.width=100*Math.max(0,x||0)/max+'%';if(key==='value'&&headroom(r)<0||key==='invoiced'&&balance(r)<0)line.classList.add('over');track.append(fill);line.append(el('span',title),track,el('span',money(x)));box.append(line)}
 return box}
function detailFacts(r){
 if(state.kind==='commitments')return [r.kind||'—',facts([['Vendor',label(r.vendor)||'—'],['Work package',label(r.wbs)||'—'],['Budget headroom',money(headroom(r))],['Outstanding',money(balance(r))],['Awarded',date(r.awarded)],['Expected award',date(r.expected)]])];
 if(state.kind==='packages')return [r.discipline||'—',facts([['Design firm',label(r.firm)||'—'],['Revision',text(r.rev)||'—'],['Planned IFC',date(r.planned)],['Forecast IFC',date(r.forecast)],['Forecast variance',days(r.forecast,r.planned)===null?'—':days(r.forecast,r.planned)+' calendar days'],['Feeds',label(r.cwp)||'—']])];
 if(state.kind==='documents')return [r.documentType||'—',facts([['Document number',r.documentNo||'—'],['Revision',r.rev||'—'],['Owner',r.owner||'—'],['Reviewer',r.reviewer||'—'],['Review due',date(r.due)],['Reviewed',date(r.reviewed)],['Issued',date(r.issued)],['Attached links',String(linksOf(r.links).length)]])];
 if(state.kind==='submittals')return [r.spec||'—',facts([['Submitted by',label(r.from)||'—'],['Specification',r.spec||'—'],['Revision',text(r.rev)||'—'],['Reviewer',r.reviewer||'—'],['Submitted',date(r.submitted)],['Due',date(r.due)],['Review date',date(r.reviewed)],['Review elapsed',days(r.reviewed,r.submitted)===null?'—':days(r.reviewed,r.submitted)+' calendar days']])];
 return [r.section||'—',facts([['Code',r.code||'—'],['Contract',label(r.contract)||'—'],['Owner',r.owner||'—'],['Due',date(r.due)],['Reviewed by',r.reviewedBy||'—'],['Review reference',r.reviewReference||'—'],['Updated',r.updated||'—'],['Review provenance',r.illustrative?'Illustrative snapshot':'Browser record']])];
}
function section(title){const s=el('section');s.append(el('h3',title));return s}
function renderDocumentCoverage(r){
 if(state.kind!=='commitments')return null;
 const ds=(state.db.deliverables||[]).filter(d=>d.project===state.project&&d.contract===r.id);
 if(!ds.length){const s=section('Contract deliverables');s.append(description('No linked contract deliverables in this store.'));return s}
 const s=section('Contract deliverables'),counts=documentSummary('deliverables',ds,state.asOf);s.append(facts([['Accepted',counts.released+' / '+counts.primary],['Outstanding',String(counts.pending)],['Past due',String(counts.late)]]));
 const a=aLink('Open deliverables for this contract','document-workspace.html?kind=deliverables&project='+encodeURIComponent(state.project)+'&contract='+encodeURIComponent(r.id));s.append(a);return s
}
function renderDetail(){
 const root=$('comm-inspector'),r=selected();root.replaceChildren();delete root.dataset.recordKind;delete root.dataset.recordId;if(r){root.dataset.recordKind=state.kind;root.dataset.recordId=r.id}
 if(state.editing){editor(root);return}
 if(!r){root.append(el('h2','Select a record'),description(state.selected?'Requested record is not in the selected project and register.':'Open a row to inspect it and its linked project work.'));return}
 root.append(el('h2',r.title||r.id),description(r.id+' · '+statusText(r)));
 if(isReference(r))root.append(el('p',r.detailBasis||'Administrative reference; amounts, release and acceptance remain on the controlling record.','comm-warning'));
 if(state.kind==='commitments'){root.append(finance(r));if(isFramework(r))root.append(description('Framework ceiling. Excluded from committed totals to avoid double counting call-ups.'))}
 const [subtitle,detail]=detailFacts(r);root.append(description(subtitle),detail);
 if(late(state.kind,r,state.asOf))root.append(el('p','Past expected date or forecast after plan; investigate before updating disposition.','comm-warning'));
 if(state.kind==='submittals'&&released(state.kind,r)&&!isReference(r)&&(!r.reviewer||!isDate(r.reviewed)))root.append(el('p','Stored approval disposition is missing a reviewer or review date. Check the controlling source.','comm-warning'));
 if(state.kind==='documents'&&!linksOf(r.links).length)root.append(el('p','No source link attached. This record is a metadata entry only.','comm-warning'));
 if(state.kind==='deliverables'){const s=section('Acceptance criteria and review');s.append(el('p',r.acceptance||'No acceptance criteria entered.'),description(r.reviewNote||'No review note entered.'));root.append(s)}
 const actions=el('div',undefined,'comm-actions');actions.append(btn('Back to register',()=>document.querySelector('.comm-list').scrollIntoView({block:'start'}),'comm-list-back'),btn(isReference(r)?'Edit links':'Edit record',()=>startEdit(r),'comm-primary'),aLink('All fields in CORE',coreHref(state.kind,r.id)));if(isReference(r)&&r.parentRecord)actions.append(aLink('Controlling record',route(state.kind==='submittals'?'packages':state.kind,r.parentRecord)));
 if(state.kind==='commitments'){actions.append(aLink('Procurement / PO reconciliation','commercial-controls.html?'+new URLSearchParams({mode:'procurement',project:state.project,show:r.id})),aLink('Invoices / certificates','commercial-controls.html?'+new URLSearchParams({mode:'invoices',project:state.project,contract:r.id})),aLink('Change control','commercial-controls.html?'+new URLSearchParams({mode:'changes',project:state.project,contract:r.id})))}else if(['documents','packages','submittals'].includes(state.kind)){actions.append(aLink('Controlled transmittals','transmittal-workspace.html?'+new URLSearchParams({project:state.project,document:r.id,kind:state.kind})))}
 root.append(actions);const coverage=renderDocumentCoverage(r);if(coverage)root.append(coverage);
 const history=section('Record and revision history'),details=el('details'),sum=el('summary','Show recent logged changes');details.append(sum);history.append(details);details.ontoggle=()=>{if(details.open&&!details.dataset.loaded){details.dataset.loaded='1';loadHistory(details,r,state.kind)}};root.append(history);
 const related=section('Linked project records and URLs');related.id='comm-related';related.append(description('Reading links…'));root.append(related);loadRelated(related,r,false);
}
async function loadHistory(root,r,kind){
 const status=description('Reading the record log…');root.append(status);
 try{
  const rows=await S.query("select n,at,who,data from changes where kind=? and id=? order by n desc limit 21",[kind,r.id]);
  status.remove();if(!rows.length){root.append(description('No stored changes for this record.'));return}
  const list=el('div',undefined,'comm-links');
  for(let i=0;i<Math.min(20,rows.length);i++){
   const x=rows[i],old=rows[i+1]?.data?JSON.parse(rows[i+1].data):null,now=x.data?JSON.parse(x.data):null,line=el('div',undefined,'comm-link'),info=el('span');
   const when=Number(x.at);info.append(el('span',(Number.isFinite(when)?new Date(when).toLocaleString('en-CA'):text(x.at))+' · '+(x.who||'No person entered')));
   const keys=old&&now?[...new Set([...Object.keys(old),...Object.keys(now)])].filter(k=>JSON.stringify(old[k])!==JSON.stringify(now[k])):[];
   info.append(el('small',!now?'Record removed':old?keys.map(k=>names[k]||k).join(', ')||'No field difference from previous version':'Oldest visible version'));
   if(now)info.append(el('small',[now.rev!==undefined?'Revision '+now.rev:null,now.status||null,kind==='commitments'&&number(now.value)!==null?money(now.value):null].filter(Boolean).join(' · ')));
   line.append(info);list.append(line)
  }
  root.append(list);if(rows.length>20)root.append(description('Latest 20 changes shown; complete history remains in CORE.'))
 }catch(e){status.textContent=e.message}
}
const names={title:'Title',vendor:'Vendor',kind:'Commitment type',wbs:'Work package',budget:'Budget (CAD)',value:'Committed value (CAD)',invoiced:'Invoiced (CAD)',status:'Status',awarded:'Award date',expected:'Expected award',discipline:'Discipline',firm:'Design firm',rev:'Revision',planned:'Planned IFC',forecast:'Forecast IFC',cwp:'Feeds work package',from:'Submitted by',spec:'Specification',reviewer:'Reviewer',submitted:'Submission date',due:'Due date',reviewed:'Review date',section:'Section',code:'Deliverable code',owner:'Owner',acceptance:'Acceptance criteria',reviewReference:'Review reference',reviewNote:'Review note',documentNo:'Document number',documentType:'Document type',issued:'Issued date'};
const refKind=(field)=>refsFor(state.kind)[field];
function fieldInput(field,value){
 const type=refKind(field);let input;
 if(field==='status'||field==='kind'||field==='documentType'){
  input=el('select');const list=field==='status'?STATUS[state.kind]:field==='documentType'?DOCUMENT_TYPES:CONTRACT_TYPES,vals=[...new Set([value,...list].filter(Boolean))];input.append(new Option('Not entered',''),...vals.map(v=>new Option(v,v)));
 }else if(type==='wbs'){
  input=el('input');input.type='text';input.placeholder='WBS ID or search';const choices=el('datalist');choices.id='comm-wbs-candidates';input.setAttribute('list',choices.id);
  const ws=(state.db.wbs||[]).filter(r=>!r.project||r.project===state.project);const update=()=>{const q=input.value.trim().toLocaleLowerCase();choices.replaceChildren(...ws.filter(r=>!q||[r.id,r.name].some(v=>text(v).toLocaleLowerCase().includes(q))).slice(0,90).map(r=>new Option(titleOf(r),r.id)))};input.addEventListener('input',update);queueMicrotask(update);input._choices=choices;
 }else if(type){
  input=el('select');let vals=(state.db[type]||[]).filter(r=>(!r.project||r.project===state.project)&&(field!=='contract'||!isReference(r))).map(r=>[r.id,titleOf(r)+' · '+r.id]);if(value&&!vals.some(x=>x[0]===value))vals.unshift([value,value+' · not resolved']);input.append(new Option('Not assigned',''),...vals.map(([v,t])=>new Option(t,v)));
 }else if(['acceptance','reviewNote'].includes(field))input=el('textarea');
 else{input=el('input');input.type=['awarded','expected','planned','forecast','submitted','due','reviewed','issued'].includes(field)?'date':['budget','value','invoiced'].includes(field)||field==='rev'&&state.kind==='submittals'?'number':'text';if(input.type==='number'){input.min='0';input.step=field==='rev'?'1':'0.01'}}
 input.name=field;input.value=value??'';input.addEventListener('input',()=>{state.dirty=true;clearPreview()});return input
}
function clearPreview(){state.preview=null;$('comm-preview')?.replaceChildren()}
function startEdit(r){clearEditor();state.editing=true;state.draft={original:{...r},links:{...r},create:false};renderDetail()}
function createRecord(){
 if(!allowDiscard())return;clearEditor();state.selected='';state.editing=true;state.dirty=true;
 const defaults={id:state.kind.replace(/s$/,'')+'-'+crypto.randomUUID(),project:state.project,title:'',status:STATUS[state.kind][0],links:[]};
 if(state.kind==='commitments')defaults.kind='Purchase order';if(state.kind==='documents')defaults.documentType='Drawing';
 if(state.kind==='deliverables'){const contracts=(state.db.commitments||[]).filter(r=>r.project===state.project&&!isReference(r));if(!contracts.length){msg('Create a controlling contract before adding a deliverable.',true);clearEditor();return}defaults.contract=$('comm-party').value&&contracts.some(r=>r.id===$('comm-party').value)?$('comm-party').value:contracts[0].id}
 state.draft={original:defaults,links:defaults,create:true};context();renderRegister();renderDetail();if(innerWidth<=850)$('comm-inspector').scrollIntoView({block:'start'})
}
function editor(root){
 const d=state.draft,r=d.original,mode=state.kind;
 root.append(el('h2',d.create?'New '+LABELS[mode].toLowerCase().replace(/s$/,''):'Edit '+(r.title||r.id)),description('Changes are staged here until you review and save them to the shared store.'));
 if(isReference(r))root.append(el('p','This is a reference, not an independently released or billable record. Only links can be changed in this workspace.','comm-warning'));
 const form=el('form',undefined,'comm-form');form.id='comm-editor';form.onsubmit=e=>{e.preventDefault();preview()};
 if(mode==='deliverables'&&d.create){const inp=fieldInput('contract',r.contract);inp.name='contract';form.append(formLabel('Contract',inp,true))}
 const fields=editedFields(mode,r);
 for(const field of fields){const value=r[field],input=fieldInput(field,value);if(field==='title'||field==='documentNo'||field==='documentType')input.required=true;form.append(formLabel(names[field],input,['title','acceptance','reviewNote'].includes(field)))}
 const who=el('input');who.id='comm-reviewer';who.value=me();who.required=true;who.maxLength=80;who.placeholder='Name for the change log';who.oninput=()=>{state.dirty=true;clearPreview()};form.append(formLabel('Recorded by',who,true));
 if(mode==='deliverables'){const chk=el('input');chk.type='checkbox';chk.id='comm-accept';chk.onchange=clearPreview;const l=el('label','I reviewed the cited acceptance and its scope.','comm-check comm-wide');l.prepend(chk);form.append(l)}
 const buttons=el('div',undefined,'comm-actions'),bp=el('button','Review changes','comm-primary');bp.type='submit';buttons.append(btn('Cancel',()=>{clearEditor();renderDetail()}),bp);form.append(buttons);root.append(form);
 const linkSection=section('Links');const add=el('div',undefined,'comm-link-add'),input=el('input');input.id='comm-link-value';input.placeholder='Record ID or HTTPS URL';input.setAttribute('aria-label','Record ID or HTTPS URL');
 add.append(input,btn('Attach',()=>attach(input.value)));linkSection.append(add);const searchRow=el('div',undefined,'comm-link-add'),search=el('input');search.id='comm-link-search';search.placeholder='Search project records';search.setAttribute('aria-label','Search link candidates');searchRow.append(search,btn('Find',()=>searchLinks(search.value)));linkSection.append(searchRow);const picker=el('div',undefined,'comm-link-picker');picker.id='comm-link-picker';linkSection.append(picker);
 const related=el('div');related.id='comm-related';linkSection.append(related);root.append(linkSection);loadRelated(related,d.links,true);
 const review=el('section');review.id='comm-preview';root.append(review);if(d.create)form.querySelector('[name=title]')?.focus();
}
async function attach(v){
 if(!state.editing)return;
 const draft=state.draft,token=++state.linkToken;try{
  const s=text(v).trim();if(!webURL(s)){
   const found=await S.query("select kind,id from records where id=? and (coalesce(data->>'project','')='' or data->>'project'=?)",[s,state.project]);
   if(found.length!==1)throw Error(found.length?'Record ID is ambiguous.':'Record ID not found in this project.');
  }
  if(token!==state.linkToken||state.draft!==draft)return;
  draft.links=addLink(draft.links,s);state.dirty=true;clearPreview();$('comm-link-value').value='';loadRelated($('comm-related'),draft.links,true);msg('Link staged. Review changes to save.')
 }catch(e){if(state.draft===draft)msg(e.message,true)}
}
async function searchLinks(q){const draft=state.draft,token=++state.linkToken,root=$('comm-link-picker');root.replaceChildren();if(!q.trim())return;root.append(description('Searching…'));try{const rows=await S.search(q,{project:state.project,limit:15});if(token!==state.linkToken||draft!==state.draft)return;root.replaceChildren();for(const r of rows){if(r.id===draft.original.id)continue;root.append(btn((r.title||r.id)+' · '+r.kind+' · '+r.id,()=>attach(r.id)))}if(!root.childElementCount)root.append(description('No matches.'))}catch(e){if(token===state.linkToken)root.replaceChildren(description(e.message))}}
async function loadRelated(root,r,editing){
 const token=++state.token;if(!root)return;root.replaceChildren();
 const ids=relatedIDs(state.kind,r).filter(x=>!webURL(x));
 let records=[];try{if(ids.length)records=await S.query("select kind,id,coalesce(data->>'project','') project,coalesce(data->>'title',data->>'name',data->>'element',id) title,data->>'status' status,case when kind='model-elements' then json_array_length(data,'$.shapes') else null end shapes,data->>'modelElement' modelElement from records where id in (select value from json_each(?)) and (coalesce(data->>'project','')='' or data->>'project'=?)",[JSON.stringify(ids),state.project]);}catch(e){if(token===state.token)root.append(description('Some link details could not be read.'));return}
 if(token!==state.token||!root.isConnected)return;
 const explicit=linksOf(r.links),refs=editing?explicit:relatedIDs(state.kind,r),list=el('div',undefined,'comm-links');
 for(const id of refs){const line=el('div',undefined,'comm-link'),url=webURL(id),found=records.filter(x=>x.id===id);let node;
  if(url){node=aLink(id,url);node.target='_blank';node.rel='noopener noreferrer'}
  else if(found.length===1){const x=found[0];node=el('span');node.append(aLink(x.title,route(x.kind,x.id,x.project)),el('small',x.kind+' · '+(x.status||x.id)));if(x.kind==='model-elements'&&x.shapes>0)node.append(aLink('Open conceptual drawing','drawing-viewer.html?show='+encodeURIComponent(x.id)));else if(x.kind==='components'&&x.modelElement)node.append(aLink('Open conceptual drawing','drawing-viewer.html?show='+encodeURIComponent(x.modelElement)))}
  else node=el('span',id+' · '+(found.length?'Ambiguous ID':'Unresolved reference'));
  line.append(node);if(editing&&explicit.includes(id))line.append(btn('Remove',()=>{state.draft.links=removeLink(state.draft.links,id);state.dirty=true;clearPreview();loadRelated(root,state.draft.links,true)}));list.append(line)
 }
 if(!refs.length)list.append(description('No attached links.'));
 root.append(list);
 if(editing)return;
 // Inbound relations on known commercial/design registers, by exact ID, not a substring of a title.
 const incoming=state.all.filter(x=>x.r.id!==r.id&&x.r.project===state.project&&relatedIDs(x.kind,x.r).includes(r.id));
 if(incoming.length){root.append(el('h3','Linked from '+incoming.length+' other records'));const list=el('div',undefined,'comm-links');for(const x of incoming.slice(0,80)){const line=el('div',undefined,'comm-link');line.append(aLink(titleOf(x.r),route(x.kind,x.r.id,x.r.project)),el('small',x.kind));list.append(line)}if(incoming.length>80)list.append(description('First 80 linked records. Inspect full relationships in CORE.'));root.append(list)}
 if(state.kind==='packages'||state.kind==='submittals'||state.kind==='deliverables'||state.kind==='documents')root.append(description('Drawing viewer uses linked conceptual geometry only; external documents open as explicit links.'))
}
function preview(){
 if(state.busy||!state.editing)return;
 try{
  if(state.stale)throw Error('Project changed. Refresh before committing.');
  const d=state.draft,form=$('comm-editor'),r=d.original,fields={};
  for(const k of editedFields(state.kind,r)){const v=form.elements[k].value;if(d.create||text(r[k])!==v)fields[k]=v}
  const reviewer=$('comm-reviewer').value.trim();if(!reviewer)throw Error('Enter a person recording the change.');
  for(const [k,target] of Object.entries(refsFor(state.kind)))if(k in fields&&fields[k]&&!(state.db[target]||[]).some(x=>x.id===fields[k]&&(!x.project||x.project===state.project)))throw Error((names[k]||k)+' must be an ID from the selected project or shared register.');
  const sourceStatus=(state.db.requirements||[]).find(x=>x.id===r.obligation)?.status||'';
  if(state.kind==='deliverables'&&fields.status==='Accepted'&&r.obligation&&!sourceStatus)throw Error('The linked obligation is unresolved. Inspect it before recording acceptance.');
  let old=r;if(d.create&&state.kind==='deliverables'){old={...r,contract:form.elements.contract.value};if(!old.contract||!(state.db.commitments||[]).some(x=>x.id===old.contract&&x.project===state.project&&!isReference(x)))throw Error('Choose a controlling contract.')}
  const result=validateEdit(state.kind,old,fields,{reviewer,sourceStatus,confirm:$('comm-accept')?.checked});
  if(JSON.stringify(d.links.links)!==JSON.stringify(r.links))result.links=d.links.links;
  if(state.kind==='documents'){
   if(projectRows().some(x=>x.id!==result.id&&text(x.documentNo).trim().toLocaleLowerCase()===result.documentNo.toLocaleLowerCase()))throw Error('A document with this number already exists in the project. Open that record to revise it.');
   if(['Approved','Issued'].includes(result.status)&&!linksOf(result.links).length)throw Error('Attach a document source link before recording an approval or issue.');
  }
  const diff=[...new Set([...Object.keys(r),...Object.keys(result)])].filter(k=>JSON.stringify(r[k])!==JSON.stringify(result[k]));
  if(!diff.length&&!d.create)throw Error('No changes to save.');
  const row=state.all.find(x=>x.kind===state.kind&&x.r.id===r.id),pos=d.create?Math.max(-1,...state.all.filter(x=>x.kind===state.kind).map(x=>x.pos))+1:row?.pos;
  if(!Number.isFinite(pos))throw Error('No source record to update. Refresh first.');
  state.preview={kind:state.kind,result,pos,reviewer,revision:state.revision};
  const root=$('comm-preview');root.replaceChildren(el('h3',d.create?'Review new record':'Review '+diff.length+' changed field'+(diff.length===1?'':'s')));
  const list=el('ul');for(const k of diff){const display=x=>Array.isArray(x)?x.join(', '):text(x)||'—';list.append(el('li',(names[k]||k)+': '+display(r[k])+' → '+display(result[k])))}root.append(list);
  if(state.kind==='commitments'&&(headroom(result)<0||balance(result)<0))root.append(el('p','Recorded amounts indicate an over-budget or over-invoiced commitment. This save does not authorize payment.','comm-warning'));
  if(state.kind==='packages'&&result.status==='Issued for construction'&&result.status!==r.status&&!result.rev){state.preview=null;throw Error('Enter the revision when recording issue for construction.')}
  root.append(description('Review is for this browser record only; it does not issue an external document, authorize procurement, or certify the work.'));
  const action=el('div',undefined,'comm-actions');action.append(btn('Save reviewed changes',save,'comm-primary'));root.append(action);root.scrollIntoView({block:'nearest'});msg('Review ready. No project records have changed.')
 }catch(e){msg(e.message,true)}
}
async function save(){
 const p=state.preview;if(!p||state.busy)return;
 if(state.stale){msg('Project changed. Refresh before saving.',true);return}
 state.busy=true;for(const x of $('comm-preview').querySelectorAll('button'))x.disabled=true;msg('Saving one reviewed record…');
 try{const n=await S.guardedWrite([[p.kind,p.result.id,p.result,p.pos]],p.revision,p.reviewer);if(n!==1)throw Error('The store did not confirm exactly one saved record.');const id=p.result.id;clearEditor();state.selected=id;const opened=await load(false);if(opened)msg('Saved to shared project records. Change log updated.');else msg('Saved to the shared store, but the view could not reload. Refresh to verify the row.',true)}
 catch(e){state.stale=true;msg(e.message+' Keep or copy your draft, then refresh the current project.',true)}
 finally{state.busy=false}
}
async function snapshot(){
 await S.idle();
 if(!(await S.query("select 1 from records where kind='meta' limit 1")).length){
  const smoke=await S.query('select 1 from records limit 1');if(!smoke.length){const {seedRows,past}=await import('../demo/demo.js');const rows=seedRows({});await S.seed(rows,past(rows));await S.idle()}
 }
 // One statement for revision, all four record kinds and compact reference rows.
 // Do not deserialize model geometry or unrelated field-report bodies.
 const rows=await S.query(`select kind,id,pos,case when kind='wbs' then json_object('id',id,'name',data->>'name','project',data->>'project','type',data->>'type')
  when kind='orgs' then json_object('id',id,'name',data->>'name','project',data->>'project')
  when kind='requirements' then json_object('id',id,'title',data->>'title','project',data->>'project','status',data->>'status','links',json_extract(data,'$.links'))
  else data end data,(select coalesce(max(n),0) from changes) revision
  from records where kind in ('projects','commitments','packages','submittals','deliverables','documents','orgs','wbs','requirements','changes') order by kind,pos,id`);
 const all=rows.map(x=>({kind:x.kind,pos:x.pos,r:JSON.parse(x.data)})),db={},meta=new Map();for(const x of all){(db[x.kind]??=[]).push(x.r);if(!meta.has(x.r.id))meta.set(x.r.id,x.r)}
 return {all,db,meta,revision:Number(rows[0]?.revision||0)}
}
async function load(reset=true){
 if(state.busy&&reset)return;if(reset&&!allowDiscard())return;if(reset)clearEditor();msg('Reading shared project records…');
 $('comm-reload').disabled=true;
 try{
  Object.assign(state,await snapshot());state.stale=false;
  const projects=state.db.projects||[];if(!projects.length)throw Error('No project records in this store.');
  options($('comm-project'),projects.map(p=>[p.id,titleOf(p)]),'');
  if(state.initial&&state.selected&&(!params.has('project')||params.get('project')==='ALL')){
    const kinds=documentMode&&!params.has('kind')?KINDS.slice(1):[state.kind];
    const hits=kinds.flatMap(k=>(state.db[k]||[]).filter(r=>r.id===state.selected).map(r=>({k,r})));
    if(hits.length===1&&hits[0].r.project){state.project=hits[0].r.project;state.kind=hits[0].k;}
  }
  if(!projects.some(p=>p.id===state.project)){if(state.initial&&params.has('project')&&params.get('project')!=='ALL')throw Error('Requested project is not present in this store.');state.project=projects[0].id;}
  if(state.initial&&state.selected&&documentMode&&!params.has('kind')){const hits=KINDS.slice(1).filter(k=>(state.db[k]||[]).some(r=>r.id===state.selected&&r.project===state.project));if(hits.length===1)state.kind=hits[0]}
  if(state.initial&&state.selected){const row=selected();if(row&&isReference(row))$('comm-reference').value='all'}
  $('comm-source').textContent=S.lasting?'Shared SQLite · this browser':'SQLite memory fallback · this tab';$('comm-workspace').hidden=false;
  setContext();if(state.initial&&state.kind==='deliverables'&&params.has('contract'))$('comm-party').value=params.get('contract');state.initial=false;
  context();renderRegister();renderDetail();msg('Ready. Changes to records are logged in the shared store.');return true
 }catch(e){msg('Could not open this project: '+e.message,true);return false}
 finally{$('comm-reload').disabled=false}
}
$('comm-project').onchange=()=>{if(!allowDiscard()){$('comm-project').value=state.project;return}clearEditor();state.project=$('comm-project').value;state.selected='';resetFilters();setContext();context();renderRegister();renderDetail()};
$('comm-date').onchange=()=>{const v=$('comm-date').value;if(isDate(v)){state.asOf=v;state.offset=0;context();renderRegister()}};
$('comm-search').oninput=()=>{state.offset=0;renderRegister()};
for(const id of ['comm-status-filter','comm-party','comm-group','comm-reference','comm-focus'])$(id).onchange=()=>{state.offset=0;renderRegister()};
$('comm-sort').onchange=()=>{state.sort=$('comm-sort').value;state.reverse=false;state.offset=0;renderRegister()};
$('comm-view').onchange=()=>{state.view=$('comm-view').value;state.offset=0;renderRegister()};
$('comm-prev').onclick=()=>{state.offset-=PAGE;renderRegister()};$('comm-next').onclick=()=>{state.offset+=PAGE;renderRegister()};
$('comm-reset').onclick=()=>{resetFilters();renderRegister()};$('comm-reload').onclick=()=>load();$('comm-add').onclick=createRecord;
$('comm-export').onclick=()=>{const rows=currentRows(),headers=['id','project',...new Set(rows.flatMap(Object.keys).filter(k=>!['id','project'].includes(k)))],csv=[headers,...rows.map(r=>headers.map(k=>typeof r[k]==='object'?JSON.stringify(r[k]):r[k]))].map(row=>row.map(csvCell).join(',')).join('\r\n');const u=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})),a=el('a');a.href=u;a.download=state.kind+'-'+state.project+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
S.heard(kinds=>{if(!kinds.length)return;state.stale=true;msg('Project changed in another tab. Refresh to read the current records.',true)});
load(false);
