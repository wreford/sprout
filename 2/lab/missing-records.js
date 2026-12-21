import * as Store from '../host/store.js';
import {recordURL} from '../host/core-directory.js';
import {METRICS,analyse,sources} from './missing-records-model.js';
const $=id=>document.getElementById(id), num=n=>Number(n).toLocaleString('en-CA'), el=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x};
const label=new Map(METRICS.map(([k,l,desc])=>[k,{l,desc}]));
const btn=(text,fn,cls)=>{const b=el('button',text,cls);b.type='button';if(fn)b.onclick=fn;return b};
const q=new URLSearchParams(location.search),state={project:q.get('project')||'',view:['matrix','map','review'].includes(q.get('view'))?q.get('view'):'matrix',metric:q.get('metric')||'model',node:q.get('branch')||'',query:'',only:false,db:null,analysis:null,root:'',nodes:new Map(),map:[],epoch:0,request:0,worker:null,local:null,activeCell:null,offset:0,reviewLimit:70,loading:false,pending:false};
const validMetric=()=>label.has(state.metric)&&state.metric!=='scope'&&state.metric!=='master'?state.metric:'model';
state.metric=validMetric();
for(const [k,l] of METRICS)if(k!=='scope'&&k!=='master'){$('metric').append(new Option(l,k))}
$('metric').value=state.metric;
function url(){const u=new URL(location.href);u.searchParams.set('project',state.project);u.searchParams.set('view',state.view);u.searchParams.set('metric',state.metric);if(state.node&&state.node!==state.root)u.searchParams.set('branch',state.node);else u.searchParams.delete('branch');history.replaceState(null,'',u)}
function showEmpty(title,copy,link){const n=$('empty');n.replaceChildren(el('strong',title),el('p',copy));if(link){const a=el('a','Open project home →');a.href='../apps/home.html';n.append(a)}n.hidden=false}
function chip(n,l,cls=''){const s=el('span',undefined,'status-chip '+cls);s.append(el('b',num(n)),document.createTextNode(' '+l));return s}
function status(){if(!state.analysis){$('status').replaceChildren(el('span',state.loading?'Reading stored project…':'No project data'));return}
 const {totals,root}=state.analysis,r=state.nodes.get(root);
 $('status').replaceChildren(chip(totals.issues,'stored issues','bad'),chip(totals.signals,'peer contrasts','warn'),chip(totals.stored,'project records'),chip(r.measures.master.count,'masters'),chip(r.measures.work.count,'work details'),el('span',totals.analysisMs+' ms analysis'+(Store.lasting?'':' · tab-local store')));
}
function links(kind,id){return '../apps/'+recordURL(kind,id,{project:state.project})}
function ancestry(n){const result=[];let at=n,seen=new Set();while(at&&!seen.has(at.id)){seen.add(at.id);result.unshift(at);at=state.nodes.get(at.parent)}return result}
function branchRows(n){const out=[],todo=[...n.children].reverse();while(todo.length){const at=state.nodes.get(todo.pop());if(!at)continue;out.push(at);for(const child of [...at.children].reverse())todo.push(child)}return out}
function branchHas(ancestor,descendant){return ancestry(state.nodes.get(descendant)).some(x=>x.id===ancestor)}
function isReview(n){return n.signals||n.measures.links.count||n.measures.owner.state==='broken'}
function rowsShown(n){if(!state.query.trim())return n.children.map(id=>state.nodes.get(id)).filter(x=>x&&(!state.only||isReview(x)));
 const terms=state.query.toLowerCase().trim().split(/\s+/);return branchRows(n).filter(x=>(!state.only||isReview(x))&&terms.every(t=>(x.title+' '+x.id+' '+x.type+' '+x.discipline).toLowerCase().includes(t))).slice(0,250)}
function stateLabel(m,k){if(m.state==='thin')return 'Low vs siblings';if(m.state==='broken')return 'Stored data issue';if(m.state==='unassessed')return 'Not assessed';if(m.state==='na')return 'Not applicable to this view';if(m.state==='none')return 'No stored issue found';return 'Linked record count'}
function cellText(m,k){if(m.state==='na')return ['—','n/a'];if(k==='owner')return m.count?[num(m.named)+'/'+num(m.count),m.state==='broken'?'! blank':'named']:['?','not assessed'];if(k==='links')return [num(m.count),m.count?'! issue':'no flag'];if(!m.count&&m.state==='unassessed')return ['0','?'];return [num(m.count),m.state==='thin'?'↘ low':k==='model'?'depth '+m.depth:'linked']}
function chooseNode(id){if(!state.nodes.has(id))return;state.node=id;state.query='';$('search').value='';state.activeCell=null;state.reviewLimit=70;render();$('matrix').scrollTop=0;$('review-view').scrollTop=0;url()}
function crumb(n){const at=ancestry(n),nav=$('crumbs');nav.replaceChildren();for(const x of at){if(nav.children.length)nav.append(el('span','›'));const b=btn(x.title,()=>chooseNode(x.id));b.title=x.title;nav.append(b)}nav.lastElementChild?.scrollIntoView({block:'nearest',inline:'end'});$('up').disabled=!n.parent;$('branch-source').disabled=!n.source;$('branch-source').textContent='Inspect branch'}
function rowMeta(n){return n.kind==='project'?'Project total':(n.kind==='control'?'Master':n.kind==='work'?'Workface':n.kind==='unmapped'?'Unmapped':n.type||'Scope')+(n.signals?' · '+num(n.signals)+' contrasts':'')+(n.children.length?' · '+num(n.children.length)+' branches':'')}
function matrix(n){
 const pane=$('matrix'),oldScroll=pane.scrollLeft,items=rowsShown(n);
 const order=[METRICS.at(-1),METRICS.at(-2),...METRICS.slice(0,-2)];
 const t=el('table',undefined,'matrix'),head=el('thead'),tr=el('tr'),h=el('th','Scope / workface');h.scope='col';tr.append(h);for(const [k,l,d] of order){const x=el('th',l);x.scope='col';x.title=d;tr.append(x)}head.append(tr);t.append(head);
 const body=el('tbody'),shown=[n,...items],max=Object.fromEntries(METRICS.map(([k])=>[k,Math.max(1,...shown.map(r=>r.measures[k].count))]));
 for(const [i,row] of shown.entries()){
  const tr=el('tr',undefined,i===0?'branch-total':'');const h=el('th');h.scope='row';const b=btn(undefined,()=>i===0?inspect(row.id,'links'):chooseNode(row.id),'row-title');b.dataset.node=row.id;b.dataset.metric='links';b.setAttribute('aria-current',String(i===0));
  const left=el('span');left.append(el('strong',row.title),el('small',rowMeta(row)));b.append(left,el('span',row.children.length?'›':'·','arrow'));b.title=ancestry(row).map(x=>x.title).join(' › ');h.append(b);tr.append(h);
  for(const [k,l] of order){const m=row.measures[k],td=el('td'),[v,tag]=cellText(m,k),bb=btn(undefined,()=>inspect(row.id,k),'cell');bb.dataset.node=row.id;bb.dataset.metric=k;bb.dataset.state=m.state;bb.title=stateLabel(m,k)+' · '+row.title+' · '+l;bb.setAttribute('aria-label',row.title+', '+l+': '+v+' '+stateLabel(m,k));bb.style.setProperty('--density',String(Math.log1p(m.count)/Math.log1p(max[k])));bb.append(el('strong',v),el('small',tag));if(state.activeCell?.id===row.id&&state.activeCell.metric===k)bb.classList.add('selected');td.append(bb);tr.append(td)}
  body.append(tr)
 }
 t.append(body);pane.replaceChildren(t);
 if(state.query&&items.length===250){pane.append(el('p','First 250 matches. Refine the search.','review-note'))}
 if(!items.length&&state.query)pane.append(el('p','No matching descendants. The branch total remains visible.','review-note'));
 pane.scrollLeft=oldScroll;
}
const SVG='http://www.w3.org/2000/svg',svgNode=(tag,attrs={})=>{const n=document.createElementNS(SVG,tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,String(v)));return n};
const colors={present:'#328e81',thin:'#d29a59',broken:'#c9787a',unassessed:'#436171',na:'#263c4a',none:'#3c6877'};
function mapView(n){
 const pane=$('map-view'),geo=state.map;if(!geo.length){pane.replaceChildren(el('div','No physical model geometry in this project.','empty'));return}
 const tied=geo.filter(g=>g.anchor!==state.analysis.unmapped&&branchHas(n.id,g.anchor)), extent=tied.length?tied:geo;
 let x0=Math.min(...extent.map(g=>g.box[0])),x1=Math.max(...extent.map(g=>g.box[1])),y0=Math.min(...extent.map(g=>g.box[2])),y1=Math.max(...extent.map(g=>g.box[3]));
 const px=(x1-x0)*.045||1,py=(y1-y0)*.045||1;
 const s=svgNode('svg',{viewBox:[x0-px,-y1-py,x1-x0+2*px,y1-y0+2*py].join(' '),role:'group','aria-label':'Local physical model, north up. Select a macro element to inspect linked counts.'});
 const defs=svgNode('defs'),pat=svgNode('pattern',{id:'map-grid',width:'100',height:'100',patternUnits:'userSpaceOnUse'});pat.append(svgNode('path',{d:'M100 0H0V100',fill:'none',stroke:'#5e929b22','stroke-width':'1'}));defs.append(pat);s.append(defs,svgNode('rect',{x:x0-px,y:-y1-py,width:x1-x0+2*px,height:y1-y0+2*py,fill:'url(#map-grid)'}));
 const focus=state.metric,ordered=[...geo].sort((a,b)=>(b.box[1]-b.box[0])*(b.box[3]-b.box[2])-(a.box[1]-a.box[0])*(a.box[3]-a.box[2]));let mapped=0;
 for(const g of ordered){const loc=state.nodes.get(g.anchor)||state.nodes.get(state.analysis.unmapped),inBranch=branchHas(n.id,loc.id)&&g.anchor!==state.analysis.unmapped;if(inBranch)mapped++;const m=loc.measures[focus],mappedState=g.anchor===state.analysis.unmapped?'unassessed':m.state;const group=svgNode('g',{role:'button',tabindex:'0','aria-label':g.title+' · '+stateLabel(m,focus)+' · '+m.count});group.classList.add('map-marker');group.dataset.node=loc.id;group.dataset.metric=focus;group.setAttribute('opacity',inBranch?1:.24);
  for(const [a,b,c,d] of g.shape.length?g.shape:[g.box])group.append(svgNode('rect',{x:a,y:-d,width:Math.max(1,b-a),height:Math.max(1,d-c),fill:colors[mappedState]||colors.unassessed,'fill-opacity':.64}));
  if(inBranch&&tied.length<=8){const text=svgNode('text',{x:(g.box[0]+g.box[1])/2,y:-(g.box[2]+g.box[3])/2,'text-anchor':'middle','font-size':Math.max(2,(x1-x0)/35),fill:'#d9f2f2','paint-order':'stroke',stroke:'#10232a','stroke-width':Math.max(.4,(x1-x0)/300),'pointer-events':'none'});text.textContent=g.title.replace(/<\d+>$/,'');group.append(text)}
  const tt=svgNode('title');tt.textContent=g.title+' · '+label.get(focus).l+' '+m.count+' · '+loc.title;group.append(tt);
  group.onclick=()=>inspect(loc.id,focus,g);group.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();inspect(loc.id,focus,g)}};s.append(group)
 }
 const overlay=el('div',undefined,'map-overlay');overlay.append(el('strong',num(mapped)+' anchored macro elements'),el('span','Colours describe their linked scope/control · '+label.get(focus).l));
 const c=el('div',undefined,'map-canvas');c.append(s,overlay,el('p','Local model axes · N ↑ · Macro geometry shown; no survey/installation claim. Unrelated objects are faded.','map-caption'));pane.replaceChildren(c)
}
function review(n){
 const pane=$('review-view'),container=el('div',undefined,'review-list'),desc=[n,...branchRows(n)];
 container.append(el('h2','Stored data issues'));
 if(n.measures.links.count){const a=btn(undefined,()=>inspect(n.id,'links'),'review-card exact');const left=el('div');left.append(el('b',n.title),el('span','Unresolved references, blank structural or owner fields.'));a.append(left,el('strong',num(n.measures.links.count)+' issues'));container.append(a)}else container.append(el('p','No exact issue found in these inspected fields. That is not a completeness verdict.','review-note'));
 container.append(el('h2','Low direct record counts vs sibling workfaces'),el('p','Same parent, node type, discipline and work type. A low count is less than half the peer median. Review the reason before deciding whether more detail is needed.','review-note'));
 const candidates=[];for(const x of desc)for(const [k,l] of METRICS){const m=x.measures[k];if(m.peer)candidates.push({x,k,l,m})}
 candidates.sort((a,b)=>a.m.count-b.m.count||b.m.peer.median-a.m.peer.median||a.x.title.localeCompare(b.x.title));
 const found=state.query.trim()?candidates.filter(c=>(c.x.title+' '+c.x.id+' '+c.l).toLowerCase().includes(state.query.toLowerCase().trim())):candidates;
 for(const {x,k,l,m} of found.slice(0,state.reviewLimit)){const a=btn(undefined,()=>inspect(x.id,k),'review-card');a.dataset.node=x.id;a.dataset.metric=k;const left=el('div');left.append(el('b',x.title),el('span',l+' · '+m.peer.peers+' peers · median '+m.peer.median),el('span',ancestry(x).slice(-3,-1).map(p=>p.title).join(' › ')));a.append(left,el('strong',num(m.count)+' / '+num(m.peer.median)));container.append(a)}
 if(!found.length)container.append(el('p','No sibling count contrast met this screen. Missing or not assessed detail may still exist.','review-note'));
 if(found.length>state.reviewLimit)container.append(btn('Show more ('+num(found.length-state.reviewLimit)+')',()=>{state.reviewLimit+=70;review(n)}));
 pane.replaceChildren(container)
}
function render(){
 if(!state.analysis)return;
 const n=state.nodes.get(state.node)||state.nodes.get(state.root);state.node=n.id;
 $('empty').hidden=true;crumb(n);status();
 const panels={matrix:'matrix',map:'map-view',review:'review-view'};
 for(const [v,id] of Object.entries(panels))$(id).hidden=state.view!==v;
 for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',String(b.dataset.view===state.view));
 $('metric-label').hidden=state.view!=='map';$('search').disabled=state.view==='map';$('only-review').disabled=state.view!=='matrix';
 if(state.view==='matrix')matrix(n);else if(state.view==='map')mapView(n);else review(n);
}
function sourceCard(x,k){const d=el('article',undefined,'source-card'),a=el('a',x.title||x.id);a.href=links(x.kind,x.id);d.append(a,el('small',x.kind+' / '+x.id+(x.direct?' · exact branch':' · rolled up')));
 if(k==='links'){d.append(el('p',x.field+': '+x.why,'issue'));if(x.target)d.append(el('p','Target: '+x.target))}
 else{const meta=[x.status,x.owner?'Owner: '+x.owner:'',x.detailDepth!=null?'Stored depth '+x.detailDepth:'',x.missing?'Owner field blank':''].filter(Boolean).join(' · ');if(meta)d.append(el('p',meta))}
 return d}
function showSourcePage(m){if(m.epoch!==state.epoch||m.request!==state.request)return;
 $('inspect-sources').append(...m.rows.map(x=>sourceCard(x,state.activeCell.metric)));state.offset+=m.rows.length;$('more-sources').hidden=state.offset>=m.total||!m.rows.length;
 if(!state.offset)$('inspect-sources').append(el('p','No source records counted here.','review-note'))
}
function loadSources(){
 if(!state.activeCell)return;const request=++state.request, p={op:'sources',epoch:state.epoch,request,id:state.activeCell.id,metric:state.activeCell.metric,offset:state.offset,limit:60};
 if(state.local)showSourcePage({...sources(state.local,p.id,p.metric,{offset:p.offset,limit:p.limit}),epoch:p.epoch,request});else state.worker?.postMessage(p)
}
function inspect(id,k,mapObject=null){
 const n=state.nodes.get(id);if(!n||!n.measures[k])return;const m=n.measures[k],l=label.get(k);state.activeCell={id,metric:k};state.offset=0;
 $('inspect-tag').textContent=l.l.toUpperCase()+' · '+stateLabel(m,k).toUpperCase();$('inspect-title').textContent=mapObject?mapObject.title:n.title;
 const body=$('inspect-body');body.replaceChildren();
 if(mapObject){const a=el('a','Inspect model source ↗');a.href=links('model-elements',mapObject.id);body.append(a,el('p','Counts are for its explicitly connected scope/control: '+n.title+'.'))}
 else if(n.source){const a=el('a','Open source record ↗');a.href=links(n.source.kind,n.source.id);body.append(a)}
 const facts=k==='owner'?num(m.named)+' named owner fields / '+num(m.count)+' inspected records':m.state==='na'?'Not applicable at this node type':num(m.count)+' distinct '+(k==='links'?'issues':'linked records')+(k==='model'&&m.count?' · model depth '+m.depth:'');
 body.append(el('p',facts,'notice '+(m.state==='broken'?'broken':m.state==='thin'?'thin':'')),el('p',l.desc+'. '+num(m.direct)+' attached at this node, others rolled up from its descendants.'));
 if(m.peer)body.append(el('p','Peer contrast: '+m.count+' is below half of the '+m.peer.median+' median across '+m.peer.peers+' other siblings ('+m.peer.compare+'). This is a review prompt, not a requirement.','notice thin'));
 if(m.state==='unassessed'||m.state==='thin'&&!m.count)body.append(el('p','No direct counted link here is not proof a record is missing. A higher-level or indirectly linked register may carry the information.'));
 if(m.state==='na')body.append(el('p','A detailed workface does not have to be a separate master activity. Scope classification remains with its WBS branch.'));
 if(k==='links'&&!m.count)body.append(el('p','No exact issue found in the fields checked, not a declaration of completeness.'));
 if(k==='model'||k==='gates'||k==='req'||k==='field')body.append(el('p','Presence or stored status is not evidence of acceptance, approval, installation or regulatory compliance.'));
 $('inspect-sources').replaceChildren();$('more-sources').hidden=true;$('inspector').classList.add('open');if(state.view==='matrix'){for(const b of $('matrix').querySelectorAll('.cell.selected'))b.classList.remove('selected');for(const b of $('matrix').querySelectorAll('.cell'))if(b.dataset.node===id&&b.dataset.metric===k)b.classList.add('selected')}
 if(m.state!=='na'&&m.count)loadSources();else $('inspect-sources').append(el('p','No source rows for this measure.','review-note'));
}
function workerMessage(m){if(m.epoch!==state.epoch)return;if(m.op==='analysis'){
  state.analysis=m;state.root=m.root;state.nodes=new Map(m.nodes.map(n=>[n.id,n]));state.map=m.map;
  if(!state.nodes.has(state.node))state.node=state.root;state.loading=false;document.body.dataset.ready='1';render();url();if(state.pending){state.pending=false;read()}
 }else if(m.op==='sources')showSourcePage(m);else if(m.op==='error'){state.loading=false;if(m.request)$('inspect-sources').replaceChildren(el('p','Could not read sources: '+m.message));else showEmpty('Coverage analysis failed',m.message);status()}
}
function analyseProject(){
 const epoch=++state.epoch;state.loading=true;state.activeCell=null;state.request++;state.analysis=null;state.local=null;
 for(const p of ['matrix','map-view','review-view'])$(p).replaceChildren();showEmpty('Reading project shape','Resolving real record links and workface hierarchy…');status();
 if(state.worker)state.worker.terminate();
 try{state.worker=new Worker('./missing-records-worker.js',{type:'module'});state.worker.onmessage=e=>workerMessage(e.data);
  state.worker.onerror=()=>{state.worker?.terminate();state.worker=null;fallback(epoch)};
  state.worker.postMessage({op:'analyse',project:state.project,db:state.db,epoch})
 }catch{fallback(epoch)}
}
function fallback(epoch){setTimeout(()=>{if(epoch!==state.epoch)return;try{state.local=analyse(state.db,state.project);const {root,unmapped,serial,map,totals}=state.local;workerMessage({op:'analysis',epoch,root,unmapped,nodes:serial,map,totals})}catch(e){workerMessage({op:'error',epoch,message:String(e.message||e)})}},0)}
async function read(){if(state.loading){state.pending=true;return}
 state.loading=true;try{state.db=await Store.load();const ps=Array.isArray(state.db?.projects)?state.db.projects:[];
  $('project').replaceChildren(...ps.map(p=>new Option(p.name||p.title||p.id,p.id)));if(!ps.length){state.analysis=null;state.nodes.clear();state.loading=false;for(const id of ['matrix','map-view','review-view'])$(id).replaceChildren();showEmpty('No project records yet','This Lab only reads your existing browser project store. Open a project first.',true);status();return}
  if(!ps.some(p=>p.id===state.project))state.project=ps.some(p=>p.id==='harbour-island')?'harbour-island':ps[0].id;$('project').value=state.project;analyseProject()
 }catch(e){state.loading=false;showEmpty('Store unavailable',String(e.message||e));status()}
}
$('project').onchange=()=>{state.project=$('project').value;state.node='';state.query='';$('search').value='';analyseProject()};
$('reload').onclick=()=>read();
$('up').onclick=()=>chooseNode(state.nodes.get(state.node)?.parent);
$('branch-source').onclick=()=>{const n=state.nodes.get(state.node);if(n?.source)location.assign(links(n.source.kind,n.source.id))};
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>{state.view=b.dataset.view;state.reviewLimit=70;render();url()};
$('metric').onchange=()=>{state.metric=$('metric').value;render();url()};
let findTimer;$('search').oninput=()=>{clearTimeout(findTimer);findTimer=setTimeout(()=>{state.query=$('search').value;state.reviewLimit=70;render()},120)};
$('only-review').onclick=()=>{state.only=!state.only;$('only-review').setAttribute('aria-pressed',String(state.only));render()};
$('close-panel').onclick=()=>{$('inspector').classList.remove('open')};$('more-sources').onclick=loadSources;
const ctx=$('ctx');function closeMenu(){ctx.hidden=true}
document.addEventListener('contextmenu',e=>{const b=e.target.closest('[data-node]');if(!b||!state.nodes.has(b.dataset.node))return;e.preventDefault();const n=state.nodes.get(b.dataset.node),metric=b.dataset.metric||'links';ctx.replaceChildren(btn('Inspect linked records',()=>{closeMenu();inspect(n.id,metric)}),btn('Drill into branch',()=>{closeMenu();chooseNode(n.id)}));
 if(n.source){const a=el('a','Open owning source ↗');a.href=links(n.source.kind,n.source.id);ctx.append(a);ctx.append(btn('Copy source ID',async()=>{try{await navigator.clipboard.writeText(n.source.id);$('inspect-tag').textContent='SOURCE ID COPIED'}catch{}closeMenu()}))}
 ctx.hidden=false;const box=ctx.getBoundingClientRect();ctx.style.left=Math.max(4,Math.min(e.clientX,innerWidth-box.width-4))+'px';ctx.style.top=Math.max(4,Math.min(e.clientY,innerHeight-box.height-4))+'px';ctx.firstElementChild.focus()
});
document.addEventListener('pointerdown',e=>{if(!ctx.contains(e.target))closeMenu()});document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeMenu();$('inspector').classList.remove('open')}});
let refresh;Store.heard(()=>{clearTimeout(refresh);refresh=setTimeout(read,350)});
read()
