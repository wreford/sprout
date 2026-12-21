import * as Store from '../host/store.js';
import {seedRows,PROJECT} from '../demo/demo.js';
import {recordURL} from '../host/core-directory.js';
import {project,SNAPSHOT_SQL,KINDS,inWindow,demand,weeks,weeklyPeak,fixtureRows,initialSource,hasLocalResources} from './workforce-model.js';
const $=s=>document.querySelector(s),el=(t,v,c)=>{const e=document.createElement(t);if(v!==undefined)e.textContent=v;if(c)e.className=c;return e},fmt=n=>n.toLocaleString('en-CA');
let snapshot=null,localSnapshot=null,bundledSnapshot=null,mode=null,chosenMode=null,localError='',fixtureMs=0,view='resources',resource='labour',queryMs=0,selectedWeek=null,limit=30,seq=0,queued=false;
const match=(q,...vals)=>vals.some(v=>String(v??'').toLowerCase().includes(q));
function a(kind,r,label){
 const link=el('a',label||r.title||r.name||r.id);
 if(mode==='fixture'){
  link.href='#fixture-record';link.onclick=e=>{e.preventDefault();const dialog=$('#fixture-record');$('#fixture-title').textContent=label||r.title||r.name||r.id;const fields=$('#fixture-fields');fields.replaceChildren();
   for(const [k,v] of Object.entries({kind,...r})){if(v==null||v===''||k==='crewKey')continue;fields.append(el('dt',k),el('dd',typeof v==='object'?JSON.stringify(v):String(v)))}
   dialog.showModal();};
 }else link.href='../apps/'+recordURL(kind,r.id,{project:PROJECT});return link
}
function btn(label,fn,active){const b=el('button',label);b.type='button';b.onclick=fn;if(active!==undefined)b.setAttribute('aria-pressed',String(active));return b}
function panel(title,hint,wide=false){const p=el('section',undefined,'panel'+(wide?' wide':''));const h=el('header'),t=el('div');t.append(el('h2',title),el('p',hint));h.append(t);p.append(h);return p}
function kpis(...vs){const k=el('div',undefined,'kpis');for(const [v,t] of vs){const x=el('div',undefined,'kpi');x.append(el('span',typeof v==='number'?fmt(v):v),el('small',t));k.append(x)}return k}
function row(link,description,value,max){const r=el('div',undefined,'row'),left=el('div');left.append(typeof link==='string'?el('span',link):link);if(description)left.append(el('small',description));r.append(left,el('span',value??'','metric'));if(max){const b=el('div',undefined,'bar'),i=el('i');i.style.width=Math.min(100,Number(value)/max*100)+'%';b.append(i);r.append(b)}return r}
function list(p,rows){const wrap=el('div',undefined,'rows');wrap.append(...rows.slice(0,limit));if(!rows.length)wrap.append(el('p','No matching entries.','empty'));p.append(wrap);if(rows.length>limit)p.append(btn('Show '+Math.min(30,rows.length-limit)+' more · '+limit+' of '+rows.length,()=>{limit+=30;render()}))}
function resources(out,day,trade,q){
 const active=snapshot.activities.filter(r=>inWindow(r,day)&&(!trade||r.crewKey===trade)&&match(q,r.name,r.crew,r.owner,r.area));
 const d=demand(active,day),fleet=snapshot.fleet.filter(r=>match(q,r.title,r.organization,r.status)&&(!trade||(Array.isArray(r.links)?r.links:String(r.links||'').split(/,\s*/)).some(id=>active.some(a=>a.id===id))));
 const inventory=snapshot.inventory.filter(r=>!trade&&match(q,r.title,r.location,r.status)),roles=snapshot.roles.filter(r=>!trade&&match(q,r.title,r.person,r.organization));
 out.append(kpis([d.people,'Planned crew demand'],[fleet.length,'Fleet entries'],[inventory.length,'Inventory entries']));
 const board=el('div',undefined,'board'),p=panel('Allocation by resource','Selected date · planned activities'),l=panel('Resource register',mode==='fixture'?'Open bundled example details':'Browse original sources');
 const totals=snapshot.trades.filter(t=>!trade||t.key===trade).map(t=>({t,...demand(active.filter(a=>a.crewKey===t.key),day)})).filter(t=>t.count).sort((a,b)=>b.people-a.people),max=Math.max(1,...totals.map(t=>t.people));
 for(const t of totals)p.append(row(btn(t.t.label,()=>{$('#trade').value=t.t.key;view='trades';render()}),t.count+' activities',String(t.people),max));
 if(!totals.length)p.append(el('p','No crew demand matches those filters.','empty'));if(d.unknown)p.append(el('p',d.unknown+' activities have incomplete crew or size data.','note'));
 const bar=el('div',undefined,'list-controls');for(const [k,label] of [['labour','Crews'],['fleet','Plant & trailers'],['inventory','Materials'],['roles','People & roles']])bar.append(btn(label,()=>{resource=k;limit=30;render()},resource===k));l.append(bar);
 const rows=resource==='labour'?active.map(r=>row(a('activities',r),[r.crew||'Crew not set',r.area,r.owner].filter(Boolean).join(' · '),r.size===null?'Not entered':fmt(r.size))):resource==='fleet'?fleet.map(r=>row(a('fleet',r),[r.organization,r.status,r.until?'Off hire '+r.until:''].filter(Boolean).join(' · '),r.kind)):resource==='inventory'?inventory.map(r=>row(a('inventory',r),[r.location,r.status].filter(Boolean).join(' · '),[r.received??'?',r.ordered??'?'].join('/')+' '+(r.unit||''))):roles.map(r=>row(a('positions',r),[r.person||'Holder not entered',r.organization].filter(Boolean).join(' · '),''));
 if(trade&&['roles','inventory'].includes(resource))l.append(el('p','No authoritative trade relationship for these records. Clear the trade filter to browse.','note'));
 list(l,rows);board.append(p,l);out.append(board);
}
function trades(out,day,trade,q){const trs=snapshot.trades.filter(t=>(!trade||t.key===trade)&&match(q,t.label,...t.activities.map(a=>a.name+' '+a.area)));const wk=weeks(day),all=trs.flatMap(t=>t.activities),peak=Math.max(0,...wk.map(w=>weeklyPeak(all,w)));
 out.append(kpis([trs.length,'Crew categories'],[demand(all,day).people,'Classified demand on date'],[peak,'Eight-week peak demand']));
 if(!trade&&!q){const missing=demand(snapshot.activities.filter(a=>!a.crewKey),day);if(missing.count)out.append(el('p',missing.count+' scheduled activities have no crew category ('+fmt(missing.people)+' planned people). They are included in Resources, not allocated to a trade.','note'))}
 const cellPeak=Math.max(1,...trs.flatMap(t=>wk.map(w=>weeklyPeak(t.activities,w))));const p=panel('Trade demand heatmap','Select a cell to see its scheduled activities. Each cell is the peak planned count in the seven-day window.',true),wrap=el('div',undefined,'matrix-wrap'),table=el('table',undefined,'matrix'),h=el('tr');h.append(el('th','Crew category'));wk.forEach(w=>h.append(el('th',w[0].slice(5))));table.append(h);
 for(const t of trs){const tr=el('tr'),head=el('td');head.append(btn(t.label,()=>{$('#trade').value=t.key;selectedWeek=null;render()}));tr.append(head);wk.forEach(w=>{const value=weeklyPeak(t.activities,w),cell=el('td'),b=btn(fmt(value),()=>{selectedWeek={key:t.key,w};render();document.querySelector('#trade-detail')?.scrollIntoView({block:'start'})});b.style.setProperty('--heat',value/cellPeak);b.classList.toggle('hot',value/cellPeak>=.65);b.setAttribute('aria-label',t.label+' week '+w[0]+': '+value+' planned people');cell.append(b);tr.append(cell)});table.append(tr)}
 if(!trs.length)p.append(el('p','No matching trade categories.','empty'));wrap.append(table);p.append(wrap);out.append(p);
 const w=selectedWeek?.w||wk[0],key=selectedWeek?.key,detail=panel('Scheduled work · '+w[0],'Activity size, work area and responsible owner');detail.id='trade-detail';const acts=all.filter(a=>inWindow(a,w[0],w[1])&&(!key||key===a.crewKey));list(detail,acts.map(r=>row(a('activities',r),[r.crew,r.area,r.owner].join(' · '),r.size===null?'Unknown':fmt(r.size))));if(selectedWeek)detail.append(btn('Reset selected week',()=>{selectedWeek=null;render()}));out.append(detail);
}
function training(out,day,trade,q){
 const topics=snapshot.topics.filter(t=>(!trade||t.tradeKeys.includes(trade))&&match(q,t.title,...t.tradeKeys));
 const candidateTrades=snapshot.trades.filter(t=>(!trade||t.key===trade)&&topics.some(x=>x.tradeKeys.includes(t.key)));
 const links=topics.reduce((n,t)=>n+t.tradeKeys.filter(k=>!trade||k===trade).length,0);
 out.append(kpis([topics.length,'Illustrative topics'],[links,'Candidate crew/topic pairs'],['—','Verified credentials / expiry']));
 const note=el('p','No person-level qualifications, course completions or expiry dates exist in this source. All topics below are illustrative planning prompts; even a blank cell does not mean training is unnecessary. Verify against the approved training matrix and competent personnel.','note');out.append(note);
 const p=panel('Training planning matrix','Candidate checks, not mandatory courses or clearance.',true),wrap=el('div',undefined,'matrix-wrap'),table=el('table',undefined,'matrix'),th=el('tr');th.append(el('th','Crew category'));for(const t of topics){const h=el('th',t.title);h.style.whiteSpace='normal';h.style.minWidth='95px';th.append(h)}table.append(th);
 for(const t of candidateTrades){const tr=el('tr'),h=el('td',t.label);tr.append(h);for(const topic of topics){const td=el('td'),relevant=topic.tradeKeys.includes(t.key);if(relevant){const b=btn('Check',()=>{document.getElementById('topic-'+topic.id)?.scrollIntoView({block:'center',behavior:'auto'})});b.setAttribute('aria-label','Review '+topic.title+' for '+t.label);b.style.setProperty('--heat',.35);td.append(b)}else td.textContent='—';tr.append(td)}table.append(tr)}
 wrap.append(table);p.append(wrap);out.append(p);
 const l=panel('Training topic list','Review candidates and source procedure references.');l.classList.add('training');for(const t of topics){const r=el('div',undefined,'row');r.id='topic-'+t.id;const d=el('div');d.append(el('span',t.title),el('small',t.tradeKeys.filter(k=>!trade||k===trade).join(' · ')));for(const s of t.sources)d.append(a('sops',s,'Related procedure: '+s.title));d.append(el('small','Completion / expiry: not recorded'));r.append(d,el('span','Not verified','tag'));l.append(r)}if(!topics.length)l.append(el('p','No matching topics.','empty'));out.append(l);
}
function render(){if(!snapshot)return;const t=performance.now(),day=$('#date').value||'2027-04-19',trade=$('#trade').value,q=$('#search').value.trim().toLowerCase();const out=el('div');$('#date').closest('label').hidden=view==='training';document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));({resources,trades,training})[view](out,day,trade,q);$('#output').replaceChildren(out);$('#metrics').textContent=(mode==='fixture'?'Bundled fixture projection '+fixtureMs.toFixed(1)+' ms':'SQLite read + transfer '+queryMs.toFixed(1)+' ms')+' · last DOM build '+(performance.now()-t).toFixed(1)+' ms · '+snapshot.activities.length+' master activities · '+snapshot.trades.length+' distinct crew labels';}
function queue(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;render()})}
function setSource(next){
 mode=next;
 if(next==='fixture'&&!bundledSnapshot){const start=performance.now();bundledSnapshot=project(fixtureRows(seedRows({}),PROJECT));fixtureMs=performance.now()-start}
 snapshot=next==='fixture'?bundledSnapshot:localSnapshot;
 const selected=$('#trade').value;$('#trade').replaceChildren(new Option('All trades',''),...(snapshot?.trades||[]).map(t=>new Option(t.label,t.key)));$('#trade').value=snapshot?.trades.some(t=>t.key===selected)?selected:'';
 $('#source-mode').hidden=false;
 $('#source-label').textContent=next==='fixture'?'Bundled Harbour Island example · read-only':'Local Harbour Island project · read-only view';
 $('#source-note').textContent=next==='fixture'?(localError?'Local source unavailable. ':hasLocalResources(localSnapshot)?'This example is separate from your local edits. ':'No Harbour Island resource rows in this browser. ')+'No local records are changed. Example details are not links to your project.'
 :localError?'The local store could not be read.':!snapshot?.activities.length?'No locally stored Harbour Island schedule activities. Other resource records remain visible.':'Reads the browser’s stored Harbour Island records; not the bundled example.';
 $('#source-toggle').textContent=next==='fixture'?'Show local records':'View bundled example';
 $('#status').textContent=next==='local'&&localError?'Local project sources unavailable: '+localError:'';
 if(snapshot)render();else $('#output').replaceChildren();
}
async function load(){const own=++seq;$('#status').textContent='Reading local project sources…';try{
 await Store.idle();const start=performance.now(),rows=await Store.query(SNAPSHOT_SQL,[PROJECT,PROJECT]);queryMs=performance.now()-start;if(own!==seq)return;localSnapshot=project(rows);localError='';setSource(chosenMode||initialSource(localSnapshot));
 }catch(e){if(own!==seq)return;localSnapshot=project([]);localError=e.message;setSource(chosenMode||'fixture')}
}
$('#source-toggle').onclick=()=>{chosenMode=mode==='fixture'?'local':'fixture';selectedWeek=null;limit=30;setSource(chosenMode)};
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>{view=b.dataset.view;limit=30;selectedWeek=null;render()};for(const id of ['date','trade','search'])$('#'+id).oninput=()=>{limit=30;selectedWeek=null;queue()};$('#reload').onclick=load;Store.heard(kinds=>{if(kinds.some(k=>KINDS.includes(k)||k==='wbs'))load()});load();
