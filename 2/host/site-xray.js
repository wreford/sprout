import { define, groupOrder, indexXray, reveal, label } from './site-xray-model.js';
import { photoReader, imageSource } from './field-events.js';
import { recordRoute, orderedConnections, connectionActions, relationType } from './site-connections.js';

const KIND = Object.keys(define), cache=new Map();
const text=(tag,content,cn)=>{const n=document.createElement(tag); if(content!=null)n.textContent=content;if(cn)n.className=cn;return n};
let st, pictures, watched=false, open;
async function store() {
  st??=await import('./store.js');
  pictures??=photoReader(st,6);
  if(!watched){watched=true;st.heard(kinds=>{if(kinds.some(k=>KIND.includes(k)||['model-sites','messages'].includes(k))){cache.clear();pictures.clear()}})}
  return st;
}
async function read(model,project) {
  const S=await store();
  const candidates=await S.query("select distinct data->>'project' project from records where kind='model-sites' and coalesce(data->>'model',id)=? and (?='' or data->>'project' = ?)",[model,project,project]);
  if(candidates.length!==1||!candidates[0].project)return null;
  const site=candidates[0];
  // Only indexed kinds in this project, and the selected model's elements. Load
  // metadata (no shape or photo payloads) so pointer gestures never query SQLite.
  const rows=await S.query(`select kind,id,json_remove(data,'$.shapes','$.box','$.body','$.photo','$.fix','$.notes') data,
    case when kind='field-reports' and json_type(data,'$.photo')='text' and length(data->>'photo')>0 then 1 else 0 end hasPhoto
    from records where kind in (select value from json_each(?)) and (
      (kind='model-elements' and data->>'model'=? and coalesce(nullif(data->>'project',''),?)=?)
      or (kind<>'model-elements' and data->>'project'=?)
      or (kind in ('contacts','orgs') and data->>'project' is null)
    )`,[JSON.stringify(KIND),model,site.project,site.project,site.project]);
  const fields=await S.query(`select id,data->'$.capture'->>'id' report from records
    where kind='messages' and data->>'project'=? and coalesce(data->>'kind','')!='reaction'
      and json_type(data,'$.capture')='object' and json_type(data,'$.photo')='text' and length(data->>'photo')>0 order by pos,id`,[site.project]);
  const photoIds=new Map();
  for(const r of fields)if(r.report&&!photoIds.has(r.report))photoIds.set(r.report,r.id);
  const confirmed=await S.query("select report,element from report_about where model=?",[model]);
  return {project:site.project,graph:indexXray(rows.map(r=>({
    ...JSON.parse(r.data), id:r.id, kind:r.kind, originalPhoto:!!r.hasPhoto, photo:r.kind==='field-reports'&&(!!r.hasPhoto||photoIds.has(r.id)),
    imageMessage:r.kind==='field-reports'?photoIds.get(r.id):null,
  })),model,confirmed)};
}
function data(model,project=''){
  const key=JSON.stringify([model,project]);
  if(!cache.has(key)){
    if(cache.size>=4)cache.delete(cache.keys().next().value);
    cache.set(key,read(model,project).catch(e=>{cache.delete(key);throw e}));
  }
  return cache.get(key);
}
function action(name,fn) { const b=text('button',name,'v-button');b.type='button';b.onclick=fn;return b }
const amount = n => Number.isFinite(n) ? new Intl.NumberFormat('en-CA',{maximumFractionDigits:2}).format(n) : '';
function facts(r) {
  const fields=(define[r.kind]??[])[1], a=[];
  if(fields)a.push(fields);
  if(r.status)a.push(r.status);
  if(r.kind!=='activities'){const when=r.date||r.day||r.due||r.reported;if(typeof when==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(when))a.push(when)}
  if(r.kind==='activities'){if(r.start||r.finish)a.push([r.start,r.finish].filter(Boolean).join(' → ')); if(Number.isFinite(r.pct))a.push(`${r.pct}% reported`)}
  if(r.kind==='commitments'&&Number.isFinite(r.value))a.push(`Committed ${amount(r.value)}`);
  if(r.kind==='changes'&&Number.isFinite(r.cost))a.push(`Recorded change ${amount(r.cost)}`);
  if(r.kind==='risks'&&Number.isFinite(r.cost))a.push(`Cost if it happens ${amount(r.cost)}`);
  if(r.kind==='field-reports'&&r.photo)a.push('Photo attached');
  return a.join(' · ');
}
function card(x,project,date) {
  const r=x.record, art=text('article',null,'xr-card'),href=recordRoute(r,project,date);
  const lead=href?text('a',label(r)):text('strong',label(r));
  if(href)lead.href=href;
  art.append(lead,text('small',facts(r)),text('small',relationType(x)+' · '+r.id+' · '+x.reasons.join(' · '),'xr-why'));
  if(r.imageMessage||r.originalPhoto){
    const b=action('Show attached photo',async()=>{b.disabled=true;b.textContent='Loading…';
      let src;
      try{if(r.imageMessage)src=await pictures.read(r.imageMessage,project);
        if(!src&&r.originalPhoto){const v=(await st.query("select data->>'photo' photo from records where kind='field-reports' and id=? and data->>'project'=?",[r.id,project]))[0];src=imageSource(v?.photo)}
      }catch{}
      if(src){const im=text('img');im.src=src;im.alt=`Photo attached to ${label(r)}`;b.replaceWith(im)}
      else {b.textContent='Photo not available';b.disabled=false}
    });art.append(b);
  }
  return art;
}
function renderBody(body,result,project,target) {
  const {root,component,owners,rows}=result;
  if(result.missing){body.replaceChildren(text('p',target.id?'There is no matching stored record for this selection.':'Nothing with a stored project record was selected. Choose a component or a marked laydown area.'));return}
  const cost=component?.detailOf ? 'Cost carried by the parent component, not allocated separately.' :
    Number.isFinite(component?.cost)&&component.cost!==0 ? `Component cost: ${project==='harbour-island'?'CAD ':''}${amount(component.cost)}` : '';
  const lead=text('div',null,'xr-summary');
  lead.append(text('strong',root.id),text('p',component?`CORE component ${component.id}${cost?' · '+cost:''}`:
    root.kind==='model-elements'?(result.ambiguity?'More than one component matches; no component link inferred.':'No matching CORE component; showing stored element links only.'):'Laydown record · explicit links only'));
  body.replaceChildren(lead);
  const routes=connectionActions(result,{project,date:target.date,model:target.model});
  if(routes.length){
    const section=text('nav',null,'xr-shortcuts');section.setAttribute('aria-label','Open linked project records');
    for(const {label:app,record,href} of routes){
      const a=text('a',null,'xr-shortcut');a.href=href;a.append(text('strong',app),text('small',label(record)));a.title=label(record);section.append(a)
    }
    body.append(section)
  }
  const filters=text('div',null,'xr-filters');filters.setAttribute('aria-label','Relationship categories');
  const cards=text('div',null,'xr-cards');body.append(filters,cards);
  const ordered=orderedConnections(rows);
  const groups=new Map(groupOrder.map(g=>[g,ordered.filter(x=>define[x.record.kind]?.[0]===g)]));
  const overview=['Schedule','Requirements','Risks','Commercial','Field evidence','Accountability','Decisions & blockers','Scope'];
  const filtered=key=>{
    cards.replaceChildren();
    for(const g of key==='All'?overview:[key]){
      const list=groups.get(g);
      if(key!=='All'&&key!==g)continue;
      if(!list.length&&!(g==='Accountability'&&owners.length))continue;
      const sec=text('section',null,'xr-section');sec.append(text('h3',g));
      if(g==='Accountability')for(const r of owners.slice(0,key==='All'?1:40)){
        const a=text('article',null,'xr-card');a.append(text('strong',r.name),text('small',`${r.field} · ${r.sourceTitle} (${r.source})`));sec.append(a);
      }
      let shown=0;const count=key==='All'?1:20;
      const more=action(key==='All'?`All ${g.toLowerCase()} →`:'Show 20 more',()=>{if(key==='All'){filtered(g);return}more.remove();append()});
      function append(){for(const x of list.slice(shown,shown+count))sec.append(card(x,project,target.date));shown+=count;
        if(shown<list.length||key==='All'&&g==='Accountability'&&owners.length>1)sec.append(more);}
      append();
      if(g==='Accountability'&&key!=='All'&&owners.length>40)sec.append(text('p','Showing the first 40 stored role assignments.'));
      cards.append(sec);
    }
    if(!cards.childElementCount)cards.append(text('p','No additional records link to this selection.'));
    for(const b of filters.children)b.setAttribute('aria-pressed',String(b.dataset.category===key));
  };
  for(const g of ['All',...groupOrder]){
    const n=g==='All'?rows.length+owners.length:groups.get(g).length+(g==='Accountability'?owners.length:0);
    const b=action(`${g} ${n}`,()=>filtered(g));b.dataset.category=g;b.disabled=g!=='All'&&!n;filters.append(b);
  }
  filtered('All');
}

export function openXray(target,from=document.activeElement) {
  if(open?.open)open.close();
  const d=text('dialog',null,'site-xray'), top=text('header',null,'xr-head'), labelNode=text('div');
  labelNode.append(text('p','SITE / X-RAY','xr-kicker'));
  const h=text('h2',target.label||'Map selection');h.id='site-xray-title';labelNode.append(h);
  top.append(labelNode,action('Close',()=>d.close()));
  const hint=text('p','Stored project links. “Via activity” is context, not a direct link.'+(/^\d{4}-\d{2}-\d{2}$/.test(target.date||'')?' Model frame: '+target.date+'.':''),'xr-hint');
  const body=text('div',null,'xr-body');body.append(text('p',target.id?'Opening the project records…':'Nothing with a stored project record was selected. Choose a component or a marked laydown area.'));
  d.setAttribute('aria-labelledby',h.id);d.append(top,hint,body);document.body.append(d);open=d;
  d.addEventListener('close',()=>{d.remove();if(open===d)open=null;if(from?.isConnected)from.focus({preventScroll:true})},{once:true});
  d.showModal();
  if(!target.id||!target.model)return;
  data(target.model,target.project||'').then(g=>{
    if(open!==d||!d.open)return;
    if(!g){body.replaceChildren(text('p','No stored project context exists for this model.'));return}
    const result=reveal(g.graph,target);h.textContent=result.title;
    renderBody(body,result,g.project,target);
  }).catch(()=>{if(d.open)body.replaceChildren(text('p','The project store could not be read. Close X-ray and try again.'))});
}
