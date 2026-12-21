import * as Store from '../host/store.js';
import {PROJECT,seedRows,past} from '../demo/demo.js';
import {whoOrAsk} from '../../engine/trust.js';
import {loadManifest,loadLaw,sourceCitation,sectionNumber,recordId,requirementFor,sectionText} from './trace-legal-model.js';
const $=id=>document.getElementById(id),q=new URLSearchParams(location.search),project=q.get('project')||PROJECT;
const state={manifest:null,docs:[],family:'all',selected:null,section:null,search:'',results:null,request:0,page:0,worker:null,load:0,tracking:false};
const N=40,collate=new Intl.Collator('en-CA',{numeric:true});
const el=(tag,t,cls)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;if(cls)n.className=cls;return n};
function btn(label,run,cls){const n=el('button',label,cls);n.type='button';n.onclick=run;return n}
function link(label,href,external=false){const n=el('a',label);n.href=href;if(external){n.target='_blank';n.rel='noopener noreferrer'}return n}
function status(t){$('status').textContent=t}
const count=n=>Number(n||0).toLocaleString('en-CA');
const docs=()=>state.docs.filter(m=>state.family==='all'||m.family===state.family);
const visible=()=>state.results!==null?state.results:docs();
const metaBy=id=>state.docs.find(x=>x.id===id);
const present=m=>!!m?.file&&Number(m.sectionCount)>0;
function sourceStatus(m){return m.future?'Future instrument · not yet in force':!present(m)?'Official link · text unavailable':m.outdated?'Earlier snapshot · check current law':m.verifiedMetadata?'Edition metadata matches · unofficial extract':'Dated unofficial extract · check current law'}
function setURL(law,section){const u=new URL(location.href);u.searchParams.set('project',project);law?u.searchParams.set('law',law.id):u.searchParams.delete('law');section?u.searchParams.set('section',section.id):u.searchParams.delete('section');history.replaceState(null,'',u)}
function coverage(){
 const available=docs(),rows=available.filter(present),missing=available.length-rows.length,caps=[['Legal instruments',available.length],['Provisions indexed',rows.reduce((sum,r)=>sum+Number(r.sectionCount),0)],['Text unavailable',missing]];
 $('counts').replaceChildren(...caps.map(([title,n])=>{const d=el('div',undefined,'legal-stat');d.append(el('b',count(n)),el('span',title));return d}))
}
function list(){
 const all=visible(),pages=Math.max(1,Math.ceil(all.length/N));state.page=Math.min(state.page,pages-1);const top=state.page*N;
 $('law-list').replaceChildren(...all.slice(top,top+N).map(m=>{
  const meta=state.results!==null?metaBy(m.law):m,known=present(meta);
  const b=btn('',()=>openLaw(meta,state.results!==null?m.id:null),state.results!==null?'legal-hit':'legal-doc');
  b.setAttribute('aria-current',String(state.selected?.id===meta.id&&(state.results===null||state.section?.id===m.id)));
  b.append(el('strong',state.results!==null?(m.heading||'Section '+m.id):meta.title),el('span',meta.citation+(state.results!==null?(m.number?' · '+m.number:''):' · '+count(meta.sectionCount)+' provisions')));
  if(state.results!==null&&m.preview)b.append(el('span',m.preview));
  const tag=el('span',sourceStatus(meta),'legal-badge '+(!known||meta.outdated?'warn':''));
  b.append(tag);return b;
 }));
 if(!all.length)$('law-list').append(el('p',state.results!==null?'No matching provisions in the downloaded corpus.':'No instruments in this filter.'));
 $('pager').hidden=pages<=1;$('prev').disabled=state.page===0;$('next').disabled=state.page>=pages-1;$('page').textContent=(state.page+1)+' / '+pages;
}
async function search(){
 const text=$('search').value.trim();state.search=text;state.page=0;const request=++state.request;
 if(!text){state.results=null;status(count(docs().length)+' instruments in view. Choose one to browse.');list();return}
 status('Searching law titles, citations and provision text…');
 // Search title/citation even for missing text (not falsely counting as clauses).
 state.results=[];list();
 if(!state.worker){state.worker=new Worker('./trace-legal-worker.js',{type:'module'});state.worker.onmessage=({data})=>{
   if(data.request!==state.request)return;
   if(!data.done){status('Search · '+count(data.checked)+' / '+count(data.total)+' local instruments checked…');return}
   const q=state.search.toLowerCase();const refs=docs().filter(m=>!present(m)&&q.split(/\s+/).every(t=>(m.title+' '+m.citation).toLowerCase().includes(t))).map(m=>({law:m.id,id:null,heading:m.title,preview:'Official source only; local text unavailable.'}));state.results=[...data.results,...refs];state.page=0;list();
   status(count(data.results.length)+' matching provisions in downloaded snapshots'+(refs.length?' and '+refs.length+' official titles':'')+'. '+(data.failed?data.failed+' files could not be read. ':'')+'Unavailable or newer editions may contain additional material.');
 }};
 state.worker.postMessage({docs:docs().filter(present),query:text,request});
}
let debounce; $('search').addEventListener('input',()=>{clearTimeout(debounce);debounce=setTimeout(search,180)});
for(const b of document.querySelectorAll('[data-family]'))b.onclick=()=>{state.family=b.dataset.family;for(const c of document.querySelectorAll('[data-family]'))c.setAttribute('aria-pressed',String(c===b));coverage();search()};
$('prev').onclick=()=>{state.page--;list();$('law-list').scrollTop=0};$('next').onclick=()=>{state.page++;list();$('law-list').scrollTop=0};
function showDetail(){document.querySelector('.legal-workspace').dataset.mode='detail';if(matchMedia('(max-width:720px)').matches)$('detail').scrollIntoView({block:'start',behavior:'instant'})}
function back(){document.querySelector('.legal-workspace').dataset.mode='list';$('law-list').scrollIntoView({block:'start',behavior:'instant'})}
function detailHeader(meta){
 const box=$('detail'),title=el('div');title.append(btn('← All instruments',back,'legal-back'),el('div',meta.citation,'legal-eyebrow'),el('h2',meta.title));
 title.append(el('p',sourceStatus(meta)+' · '+(meta.consolidation||meta.asOf||'Edition pending verification'),'edition-line'));
 if(meta.future&&meta.effectiveDate)title.append(el('p','Effective date: '+meta.effectiveDate+' — not yet in force.','edition-line'));
 if(meta.sourceDate)title.append(el('p','Snapshot captured '+String(meta.sourceDate).slice(0,10)+'. Full current text has not been independently verified.','edition-line'));
 if(meta.currentConsolidation&&meta.currentConsolidation!==meta.consolidation)title.append(el('p','Official metadata reports edition '+meta.currentConsolidation+'; this copy is not that edition.','edition-line'));
 const actions=el('div',undefined,'source-actions');actions.append(link('Official Ontario e-Laws ↗',meta.url,true));
 if(meta.snapshotURL)actions.append(link('Snapshot provenance ↗',meta.snapshotURL,true));title.append(actions);box.replaceChildren(title);return box
}
async function openLaw(meta,selected){
 if(!meta)return;const ticket=++state.load;
 state.selected=meta;state.section=null;setURL(meta,null);showDetail();list();const box=detailHeader(meta);
 if(!present(meta)){box.append(el('p','The official source is listed, but a complete local text could not be verified. Open the official law for its provisions; no text or project requirement has been invented.'));return}
 const spinner=el('p','Reading provision snapshot…');box.append(spinner);
 try{
  const law=await loadLaw(meta);if(ticket!==state.load)return;
  const choice=law.sections.find(s=>String(s.id)===String(selected))||law.sections[0];await drawSection(meta,law,choice);
 }catch(e){if(ticket===state.load){spinner.textContent='Could not load the local provisions. Use the official source link. '+e.message;}}
}
async function existingRecord(law,section){
 const id=recordId(law,section,project);const rows=await Store.query("select id from records where kind='requirements' and id=?",[id]);return rows?.[0]?.id||null
}
function projectLink(id){return 'requirements.html?show='+encodeURIComponent(id)}
async function track(meta,law,section,b){
 if(state.tracking)return;state.tracking=true;b.disabled=true;
 try{
  // No decision about applicability or compliance is made here.
  const who=whoOrAsk('to track this legal clause');if(!who){b.disabled=false;return}
  const prior=await existingRecord(law,section);if(prior){location.href=projectLink(prior);return}
  const projectExists=await Store.query("select id from records where kind='projects' and id=?",[project]);
  if(!projectExists.length){
   const exists=await Store.query("select 1 from records where kind='meta' limit 1");
   if(exists.length)throw Error('Select a valid project before tracking legislation.');
   const rows=seedRows({});await Store.seed(rows,past(rows));await Store.idle()
  }
  const rev=(await Store.query("select coalesce(max(n),0) n from changes"))[0]?.n;
  const pos=(await Store.query("select coalesce(max(pos),-1)+1 n from records where kind='requirements'"))[0]?.n;
  const r=requirementFor(law,section,project);
  await Store.guardedWrite([['requirements',r.id,r,pos]],rev,who);
  if(!await existingRecord(law,section))throw Error('The record was not confirmed in the store.');
  b.replaceWith(link('Open tracked requirement ↗',projectLink(r.id)));
  status('Added an unassessed requirement to TRACE. No compliance status was inferred.');
 }catch(e){status('Could not track the provision: '+e.message);b.disabled=false}finally{state.tracking=false}
}
async function drawSection(meta,law,section){
 if(!section)return;state.section={...section,id:String(section.id)};const box=detailHeader(meta);setURL(meta,state.section);list();
 const sel=el('select');sel.setAttribute('aria-label','Choose provision');for(const s of law.sections){const o=el('option',sectionNumber(law,s)+' · '+String(s.heading||'Section '+sectionNumber(law,s)).slice(0,125));o.value=String(s.id);o.selected=String(s.id)===state.section.id;sel.append(o)}
 sel.onchange=()=>drawSection(meta,law,law.sections.find(s=>String(s.id)===sel.value));
 const row=el('div',undefined,'source-actions'),idx=law.sections.indexOf(section),p=btn('Previous clause',()=>drawSection(meta,law,law.sections[idx-1])),n=btn('Next clause',()=>drawSection(meta,law,law.sections[idx+1]));p.disabled=idx===0;n.disabled=idx===law.sections.length-1;row.append(p,n,el('small',count(idx+1)+' / '+count(law.sections.length)));box.append(sel,row);
 box.append(el('h3',sourceCitation(law,section)+(section.heading?' — '+section.heading:'')));
 if(sectionText(section)){
  const actions=el('div',undefined,'source-actions'),b=btn('Track in project TRACE',()=>track(meta,law,section,b),'primary');actions.append(b);box.append(actions,el('small','Adds an open, unassessed requirement only. It does not assign applicability, acceptance, evidence or a schedule hold.','edition-line'));
  existingRecord(law,section).then(id=>{if(id&&b.isConnected)b.replaceWith(link('Open tracked requirement ↗',projectLink(id)))}).catch(()=>{});
 }
 box.append(el('div',sectionText(section)||'No section text available. Consult the official law.','provision'));
 const foot=el('p','© King’s Printer for Ontario, '+(meta.year||'year of first publication not verified')+'. Unofficial dated reproduction; verify the official current version.','edition-line');box.append(foot);
 if(law.sourceLimitations||law.source?.limitations)box.append(el('p',law.sourceLimitations||law.source.limitations,'edition-line'));
 if(law.sourceText){const whole=el('details');whole.append(el('summary','Entire captured source text (headings and appendices)'),el('div',undefined,'provision'));whole.addEventListener('toggle',()=>{if(whole.open&&!whole.lastChild.textContent)whole.lastChild.textContent=law.sourceText});box.append(whole)}


}
(async()=>{try{
 state.manifest=await loadManifest();const priority=m=>m.id==='90o01'||m.id==='00e41'?0:m.id==='910213'||m.id==='010285'||m.id==='010288'?1:m.future?9:2;state.docs=state.manifest.docs.sort((a,b)=>(a.family==='ohsa'?0:1)-(b.family==='ohsa'?0:1)||priority(a)-priority(b)||collate.compare(a.citation,b.citation));
 $('edition').textContent=state.manifest.notice||'Source editions vary by instrument; see each reference.';
 coverage();status(count(state.docs.length)+' instruments. Choose one to browse, or search the dated local text.');list();
 const m=metaBy(q.get('law'));if(m)await openLaw(m,q.get('section'));
}catch(e){status('Ontario legislation inventory unavailable: '+e.message)}})();
