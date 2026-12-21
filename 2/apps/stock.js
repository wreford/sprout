import * as S from '../host/store.js';
import {seedRows,past,PROJECT} from '../demo/demo.js';
import {TODAY} from '../demo/data.js';
import {whoOrAsk,me} from '../../engine/trust.js';
import {recordURL} from '../host/core-directory.js';
import {projection,physical,actionsFor,transition,order,connections,packages,componentOptions} from './stock-model.js';
const $=x=>document.querySelector(x),h=x=>String(x??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const url=new URL(location.href),fmt=n=>Number.isFinite(Number(n))?Number(n).toLocaleString('en-CA',{maximumFractionDigits:6}):'—';
let project=url.searchParams.get('project')||PROJECT,selected=url.searchParams.get('show')||'',packageFilter=url.searchParams.get('package')||'',view=['materials','locations','kits'].includes(url.searchParams.get('view'))?url.searchParams.get('view'):'materials',filter='all',q='',inspect=!!selected,db={},positions=new Map(),rev=0,loading=false,queued=false,mutating=false,safe=false;
const kinds=['inventory','commitments','activities','wbs','components','laydown','projects','orgs'];
const filters=[['all','All'],['attention','Attention'],['incoming','Incoming'],['stored','Stored'],['kits','Allocated'],['references','References']];
const escQ=x=>encodeURIComponent(x);
function link(k,id){if(!id)return '#';if(k==='inventory')return 'stock.html?project='+escQ(project)+'&show='+escQ(id);if(k==='wbs')return 'pack.html?project='+escQ(project)+'&show='+escQ(id);if(k==='laydown')return 'atlas.html?project='+escQ(project)+'#rec=laydown/'+escQ(id);return recordURL(k,id,{project})||'atlas.html?project='+escQ(project)+'#rec='+escQ(k)+'/'+escQ(id)}
const scoped=k=>(db[k]||[]).filter(r=>r.project===project),all=()=>scoped('inventory'),name=(k,id)=>scoped(k).find(r=>r.id===id)?.title||scoped(k).find(r=>r.id===id)?.name||id;
const row=()=>all().find(r=>r.id===selected);
function saveURL(){const u=new URL(location.href);u.searchParams.set('project',project);if(inspect&&selected)u.searchParams.set('show',selected);else u.searchParams.delete('show');if(packageFilter)u.searchParams.set('package',packageFilter);else u.searchParams.delete('package');if(view==='materials')u.searchParams.delete('view');else u.searchParams.set('view',view);history.replaceState(null,'',u)}
function records(){const lower=q.trim().toLowerCase().split(/\s+/).filter(Boolean);return all().map(projection).filter(p=>{
 if(filter==='references'?!p.reference:p.reference)return false;
 if(packageFilter&&!connections(p.row,db).packages.some(w=>w.id===packageFilter)&&!p.portions.some(x=>x.packageId===packageFilter))return false;
 if(filter==='attention'&&!p.attention||filter==='incoming'&&!p.outstanding||filter==='stored'&&!(p.amounts.Stored>0)||filter==='kits'&&!p.portions.some(x=>x.packageId))return false;
 if(!lower.length)return true;
 const connected=connections(p.row,db),hay=[p.row.title,p.row.id,p.row.location,p.row.po,p.row.unit,p.row.status,connected.po?.title,...connected.packages.map(x=>x.name),...p.portions.flatMap(x=>[x.lot,x.owner,x.custodian,x.location,x.state,x.packageId])].join(' ').toLowerCase();
 return lower.every(w=>hay.includes(w));
}).sort((a,b)=>Number(b.attention)-Number(a.attention)||String(a.row.need||'9999').localeCompare(b.row.need||'9999')||a.row.title.localeCompare(b.row.title));}
const chip=(txt,risk=false)=>'<span class="stock-state '+(risk?'stock-risk':'')+'">'+h(txt)+'</span>';
const openButton=(r,txt)=>'<button type="button" data-record="'+h(r.id)+'">'+h(txt||r.title)+'</button>';
function card(p){
 const r=p.row,ordered=Number(r.ordered),pct=n=>ordered>0?Math.min(100,Math.max(0,Number(n)/ordered*100)):0,held=p.amounts.Received+p.amounts['Inspection hold']+p.unassessed;
 const state=p.reference?'Reference only':p.invalid?'Review balance':held>0?'Inspection unassessed':p.outstanding?'Incoming':p.amounts.Stored>0?'In store':r.status||'Not stated';
 return '<button class="stock-row" type="button" data-record="'+h(r.id)+'" aria-current="'+(selected===r.id)+'"><span><span class="stock-row-title">'+h(r.title)+'</span><span class="stock-row-meta">'+h(r.location||'Location not recorded')+'</span><span class="stock-row-meta">'+h(r.need?'Need '+r.need:'No need date')+' · '+h(r.unit)+'</span></span><span class="stock-row-balance">'+(p.reference?chip('Reference'):chip(state,p.attention)+'<br>'+fmt(r.received)+' / '+fmt(r.ordered)+'<br><span class="stock-row-meta">'+fmt(r.issued)+' issued</span>')+'</span>'+(!p.reference?'<span class="stock-bar" aria-hidden="true"><i class="issued" style="width:'+pct(r.issued)+'%"></i><i class="pending" style="width:'+pct(Math.min(held,p.onHand))+'%"></i><i style="width:'+pct(Math.max(0,p.onHand-held))+'%"></i></span>':'')+'</button>';
}
const action=(a,id='')=>'<button type="button" data-action="'+h(a)+'" data-portion="'+h(id)+'" class="'+(['Receive','Reconcile','Release','Store','Allocate','Issue','Install'].includes(a)?'stock-primary':'')+'">'+h(a)+'</button>';
function detail(){
 const r=row(),node=$('#stock-detail');node.hidden=!r;if(!r){node.innerHTML='';return}
 const p=projection(r),c=connections(r,db);
 const sources='<div class="stock-linkline">'+(c.po?'<a href="'+h(link('commitments',c.po.id))+'">Commitment · '+h(c.po.title)+'</a>':'<span>Commitment not linked</span>')+'<a href="atlas.html?project='+escQ(project)+'#rec=inventory/'+escQ(r.id)+'">CORE record / history</a>'+c.packages.map(w=>'<a href="'+h(link('wbs',w.id))+'">PACK · '+h(w.name)+'</a>').join('')+c.activities.map(a=>'<a href="'+h(link('activities',a.id))+'">'+h(a.name)+'</a>').join('')+'</div>';
 node.innerHTML='<div class="stock-detail-top"><button class="stock-back" type="button" id="stock-back">Back to list</button>'+chip(p.reference?'Reference only':r.status||'Not stated',p.attention)+'<button type="button" data-context>Actions</button></div><h2>'+h(r.title)+'</h2><p>'+h(r.id)+' · '+h(r.unit||'Unit not stated')+'</p>'+sources;
 if(p.reference){node.innerHTML+='<p>This is a traceability reference; it contributes no physical quantities.</p>'+(r.parentRecord?'<div class="stock-actions"><a href="'+h(link('inventory',r.parentRecord))+'">Open physical parent material</a></div>':'');return}
 node.innerHTML+='<div class="stock-qty">'+[['Ordered',r.ordered],['Received',r.received],['On hand',p.onHand],['Issued',r.issued]].map(([l,v])=>'<div><small>'+l+'</small><b>'+fmt(v)+'</b></div>').join('')+'</div><p>Reported location: '+h(r.location||'not entered')+' · Needed '+h(r.need||'not entered')+'</p>';
 if(p.invalid){node.innerHTML+='<p class="stock-state stock-risk">Tracking totals differ from the canonical inventory. Review source history before further changes.</p>';return}
 if(!safe){node.innerHTML+='<p class="stock-state stock-risk">Store is not persistently shared. No custody changes can be made from this copy.</p>';return}
 node.innerHTML+='<div class="stock-actions">'+(p.outstanding>0?action('Receive'):'')+(p.unassessed>0?action('Reconcile'):'')+'</div>';
 if(p.unassessed>0)node.innerHTML+='<p class="stock-state stock-risk">'+fmt(p.unassessed)+' '+h(r.unit)+' of prior on-hand quantity is unassessed. Count and identify it before inspection or issue.</p>';
 if(p.legacyIssued>0)node.innerHTML+='<p>'+fmt(p.legacyIssued)+' '+h(r.unit)+' prior issued; installation / custody not verified here.</p>';
 if(r.stock?.externalHold)node.innerHTML+='<p class="stock-state stock-risk">A pre-existing canonical hold remains active. STOCK will not clear it automatically.</p>';
 node.innerHTML+='<h3>Tracked lot portions · '+p.portions.length+'</h3>'+(p.portions.length?p.portions.map(l=>'<article class="stock-lot"><header><span>'+h(l.lot)+' · '+fmt(l.qty)+' '+h(r.unit)+'</span>'+chip(l.state,l.state==='Inspection hold'||l.state==='Received')+'</header><p>'+h(l.location)+' · Owner '+h(l.owner)+' · Custodian '+h(l.custodian)+'</p>'+(l.packageId?'<p><a href="'+h(link('wbs',l.packageId))+'">'+h(name('wbs',l.packageId))+'</a></p>':'')+(l.componentId?'<p><a href="'+h(link('components',l.componentId))+'">'+h(name('components',l.componentId))+'</a></p>':'')+(l.locationId?'<p><a href="'+h(link('laydown',l.locationId))+'">Mapped laydown · '+h(name('laydown',l.locationId))+'</a></p>':'')+'<p>'+h(l.evidence)+' · '+h(l.by)+' · '+h(l.updated?.slice(0,10)||'')+'</p><div class="stock-actions">'+actionsFor(l).map(a=>action(a,l.id)).join('')+'</div></article>').join(''):'<p>No tracked portions yet. Receive outstanding material or reconcile the reported balance.</p>');
 if(c.references.length)node.innerHTML+='<details><summary>Traceability references · '+c.references.length+'</summary>'+c.references.map(x=>'<p><a href="'+h(link('inventory',x.id))+'">'+h(x.title)+'</a></p>').join('')+'</details>';
}
function groups(ps,mode){
 const buckets=new Map();function add(key,x){if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(x)}
 for(const p of ps){if(p.reference||p.invalid)continue;for(const l of p.portions){
   if(mode==='locations'&&!['Issued','Installed'].includes(l.state))add(l.location,{r:p.row,l});
   if(mode==='kits'&&l.packageId)add(l.packageId,{r:p.row,l});
  }if(mode==='locations'&&p.unassessed)add(p.row.stock?.legacyLocation||p.row.location||'Location not recorded',{r:p.row,l:{qty:p.unassessed,state:'Unassessed legacy balance'}});
 }
 return [...buckets].sort(([a],[b])=>a.localeCompare(b)).map(([key,items])=>'<article class="stock-summary-card"><h3>'+h(mode==='kits'?name('wbs',key):key)+'</h3>'+(mode==='kits'?'<p><a href="'+h(link('wbs',key))+'">Open package in PACK</a> · '+items.length+' tracked portions</p>':'<p>'+items.length+' reported / tracked portions</p>')+items.map(({r,l})=>'<div class="stock-group-row">'+openButton(r,r.title)+'<span>'+fmt(l.qty)+' '+h(r.unit)+'<br>'+chip(l.state,l.state.includes('hold')||l.state.includes('Unassessed'))+'</span></div>').join('')+'</article>').join('')||'<p class="stock-empty">'+(mode==='kits'?'No allocated material lots yet. Allocate a released, stored portion to an existing work package.':'No storage balances match. Receive or reconcile a material quantity first.')+'</p>';
}
function render(){
 const ps=records(),base=all().filter(physical).map(projection),cnt=(fn)=>base.filter(fn).length;
 $('#stock-tiles').innerHTML=[['all',base.length,'Material lines'],['attention',cnt(p=>p.attention),'Attention'],['stored',cnt(p=>p.amounts.Stored>0),'Verified store'],['kits',cnt(p=>p.portions.some(l=>l.packageId)),'Linked to kits']].map(([f,n,l])=>'<button type="button" class="stock-tile" data-filter="'+f+'" aria-pressed="'+(filter===f)+'"><span>'+n+'</span><small>'+l+'</small></button>').join('');
 $('#stock-filters').innerHTML=filters.filter(([f])=>['all','incoming','references'].includes(f)&&(view==='materials'||f!=='references')).map(([f,l])=>'<button type="button" data-filter="'+f+'" aria-pressed="'+(filter===f)+'">'+l+'</button>').join('');
 for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',String(b.dataset.view===view));
 $('#stock-count').innerHTML=h(ps.length+' matching · '+base.length+' physical materials · '+all().filter(r=>!physical(r)).length+' traceability references')+(packageFilter?' <button data-clear-package type="button">Clear package filter</button>':'');
 if(!selected||!row()||!inspect&&view==='materials'&&!ps.some(p=>p.row.id===selected)){selected=ps[0]?.row.id||'';inspect=false}
 $('#stock-list').innerHTML=view==='materials'?(ps.length?ps.map(card).join(''):'<p class="stock-empty">No matching materials. Change the filter or search.</p>'):groups(ps,view);
 $('#stock-workspace').classList.toggle('inspect',inspect);
 detail();$('#stock-list').setAttribute('aria-busy','false');$('#stock-new').disabled=!safe||!project;saveURL();
 document.body.dataset.idle='1';
}
async function read(){
 if(loading){queued=true;return}loading=true;$('#stock-refresh').disabled=true;document.body.dataset.idle='';
 try{
  await S.idle();if(!(await S.query("select 1 from records limit 1")).length){const rows=seedRows({});await S.seed(rows,past(rows));await S.idle()}
  const rows=await S.query('select kind,id,data,pos,(select coalesce(max(n),0) from changes) revision from records where kind in ('+kinds.map(()=>'?').join(',')+') order by kind,pos',kinds);
  db={};positions=new Map();for(const r of rows){(db[r.kind]??=[]).push(JSON.parse(r.data));positions.set(r.kind+'|'+r.id,r.pos)}rev=Number(rows[0]?.revision||0);safe=S.lasting;
  const ps=db.projects||[];if(!ps.some(p=>p.id===project))project=ps.find(p=>p.id===PROJECT)?.id||ps[0]?.id||'';
  $('#stock-project').innerHTML=ps.map(p=>'<option value="'+h(p.id)+'">'+h(p.title||p.name||p.id)+'</option>').join('');$('#stock-project').value=project;$('#stock-project').disabled=!ps.length;
  const warn=$('#stock-warning');warn.hidden=safe&&!S.migrationWarning;warn.textContent=(!safe?'Read-only: this browser did not open shared persistent storage. ':'')+(S.migrationWarning||'');
  if(selected&&row()&&!physical(row()))filter='references';
  render();
 }catch(e){safe=false;$('#stock-list').innerHTML='<p role="alert" class="stock-empty">Could not open project materials: '+h(e.message)+'. Try Refresh.</p>';$('#stock-count').textContent='Store unavailable';$('#stock-list').setAttribute('aria-busy','false');$('#stock-detail').hidden=true;$('#stock-new').disabled=true}
 finally{loading=false;$('#stock-refresh').disabled=false;if(queued){queued=false;read()}}
}
function pick(id){if(!all().some(r=>r.id===id))return;selected=id;inspect=true;if(!physical(row()))filter='references';render();if(matchMedia('(max-width:760px)').matches)$('#stock-detail').scrollIntoView({block:'start'})}
function field(label,id,attrs='',value=''){return '<label>'+h(label)+'<input name="'+id+'" id="stock-'+id+'" '+attrs+' value="'+h(value)+'"></label>'}
function select(label,id,rows,placeholder,required=false){return '<label class="stock-full">'+h(label)+'<select name="'+id+'" id="stock-'+id+'" '+(required?'required':'')+'><option value="">'+h(placeholder)+'</option>'+rows.map(r=>'<option value="'+h(r.id)+'">'+h(r.name||r.title||r.part||r.id)+'</option>').join('')+'</select></label>'}
let pending=null;function dialog(title,body,actionName,p){
 const d=$('#stock-dialog');d.innerHTML='<form><header><h2>'+h(title)+'</h2><button type="button" id="stock-close">Close</button></header><div class="stock-fields">'+body+'</div><p class="stock-error" role="alert" id="stock-error"></p><div class="stock-dialog-actions"><button type="submit" class="stock-primary">'+h(actionName)+'</button></div></form>';
 pending={...p,project,revision:rev};d.querySelector('#stock-close').onclick=()=>d.close();d.querySelector('form').onsubmit=submit;d.showModal();
}
function getAction(a,id){
 const r=row(),p=r&&projection(r),lot=p?.portions.find(x=>x.id===id);if(!safe||!r||p.invalid)return;
 if(a==='Receive'&&p.outstanding<=0||a==='Reconcile'&&p.unassessed<=0)return;
 if(!['Receive','Reconcile'].includes(a)&&(!lot||!actionsFor(lot).includes(a)))return;
 const max=a==='Receive'?p.outstanding:a==='Reconcile'?p.unassessed:lot.qty;
 const context=a==='Reconcile'?'Physical count required. This does not record another receipt or imply inspection.':a==='Release'?'Record actual acceptance by the responsible inspector. This releases material only, never work.':a==='Hold'?'Place this quantity on hold; enter the reason/reference.':a==='Install'?'Record an actual installation. No automatic model completion or work release.':'Only enter a verified quantity and actual custody movement.';
 let body='<p class="stock-dialog-note stock-full">'+h(r.title)+' · '+h(context)+'</p>'+field('Quantity ('+r.unit+')','quantity','type="number" min="0.000001" step="0.000001" max="'+max+'" required',max);
 if(a==='Receive'||a==='Reconcile')body+=field('Lot / receipt reference','lot','required maxlength="180"')+field('Material owner','owner','required maxlength="180"')+field('Current custodian','custodian','required maxlength="180"');
 if(['Receive','Reconcile','Store','Issue','Install'].includes(a))body+=field(a==='Install'?'Installed location':a==='Issue'?'Destination':'Actual storage / receipt location','location','required maxlength="180"',a==='Store'||a==='Receive'||a==='Reconcile'?lot?.location||r.stock?.legacyLocation||r.location||'':'')+select('Mapped laydown (optional)','locationId',scoped('laydown'),'Not linked');
 if(a==='Issue')body+=field('Receiving person / crew','custodian','required maxlength="180"');
 if(a==='Release')body+=field('Acceptance authority / inspector','inspection','required maxlength="180"');
 if(a==='Allocate')body+=select('CWP / IWP','packageId',packages(db,project),'Select existing package',true);
 if(a==='Install')body+=select('Installed component (optional)','componentId',componentOptions(db,project,lot.packageId),'Not linked');
 body+='<label class="stock-full">'+(a==='Hold'?'Hold reason / NCR reference':'Document / handoff reference')+'<textarea name="evidence" maxlength="400" rows="2" required></textarea></label>';
 dialog(a+' material',body,'Save '+a.toLowerCase(),{kind:'transition',id:r.id,action:a,portion:id});
}
function create(){if(!safe)return;const committed=scoped('commitments').filter(p=>['Committed','Complete','Issued','In progress','Invoiced','Closed','Paid','Approved'].includes(p.status));
 dialog('New ordered material','<p class="stock-full stock-dialog-note">Enter material actually ordered under an existing commitment. This does not purchase anything.</p>'+field('Material name','title','required maxlength="180"')+field('Quantity unit','unit','required maxlength="25" placeholder="ea, set, m…"')+field('Ordered quantity','quantity','type="number" min="0.000001" step="0.000001" required')+field('Needed on site','need','type="date" required',TODAY)+select('Existing commitment','po',committed,'Select committed order',true)+select('Intended CWP / IWP (optional)','packageId',packages(db,project),'Not yet allocated'),'Create ordered material',{kind:'order'});
}
async function submit(e){
 e.preventDefault();if(mutating||!pending||!safe)return;const d=$('#stock-dialog'),p=pending,b=e.target.querySelector('[type=submit]');b.disabled=true;mutating=true;
 try{
  if(p.project!==project||p.revision!==rev)throw Error('Project changed while the form was open. Close and reopen.');
  const who=whoOrAsk('to save this material movement');if(!who)return;
  const values=Object.fromEntries(new FormData(e.target));let result,pos;
  if(p.kind==='order'){result=order(db,project,{...values,id:'inventory-stock-'+crypto.randomUUID()});pos=Math.max(-1,...all().map(r=>positions.get('inventory|'+r.id)||0))+1}
  else{const source=all().find(r=>r.id===p.id);if(!source)throw Error('Material no longer exists.');result=transition(source,{...values,action:p.action,portion:p.portion,newId:'portion-'+crypto.randomUUID()},db,who);pos=positions.get('inventory|'+result.id)||0}
  await S.guardedWrite([['inventory',result.id,result,pos]],p.revision,who);
  const saved=await S.query("select data from records where kind='inventory' and id=?",[result.id]);if(!saved.length)throw Error('The movement was not kept.');
  d.close();selected=result.id;inspect=true;filter='all';view='materials';q='';$('#stock-search').value='';await read();
 }catch(err){$('#stock-error').textContent=err.message}finally{mutating=false;b.disabled=false}
}
function menu(){
 const r=row(),p=r&&projection(r);if(!r)return;const d=$('#stock-menu');d.innerHTML='<header><h2>'+h(r.title)+'</h2><button id="stock-menu-close">Close</button></header><div class="stock-menu-list">'+(!p.invalid&&safe?(p.outstanding?action('Receive'):'')+(p.unassessed?action('Reconcile'):''):'')+'<a href="atlas.html?project='+escQ(project)+'#rec=inventory/'+escQ(r.id)+'">Open CORE source / history</a>'+(r.po?'<a href="'+h(link('commitments',r.po))+'">Open commitment</a>':'')+(r.parentRecord?'<a href="'+h(link('inventory',r.parentRecord))+'">Open physical parent</a>':'')+'</div>';d.querySelector('#stock-menu-close').onclick=()=>d.close();d.showModal();
}
$('#stock-project').onchange=e=>{project=e.target.value;selected='';packageFilter='';inspect=false;read()};
$('#stock-refresh').onclick=read;$('#stock-new').onclick=create;$('#stock-search').oninput=e=>{q=e.target.value;inspect=false;render()};
$('#app').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.record){pick(b.dataset.record);return}if(b.dataset.filter){filter=b.dataset.filter;inspect=false;render();return}
 if(b.dataset.view){view=b.dataset.view;filter='all';inspect=false;render();return}
 if(b.hasAttribute('data-clear-package')){packageFilter='';render();return}
 if(b.id==='stock-back'){inspect=false;render();return}
 if(b.hasAttribute('data-context'))menu();
 if(b.dataset.action){if($('#stock-menu').open)$('#stock-menu').close();getAction(b.dataset.action,b.dataset.portion)}
});
$('#stock-list').addEventListener('contextmenu',e=>{const b=e.target.closest('[data-record]');if(b){e.preventDefault();selected=b.dataset.record;render();menu()}});
let timer;S.heard(k=>{if(!k.length||k.some(x=>kinds.includes(x))){clearTimeout(timer);timer=setTimeout(read,150)}});
read();
