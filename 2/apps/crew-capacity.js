import * as S from '../host/store.js';
import {seedRows,past,PROJECT} from '../demo/demo.js';
import {TODAY} from '../demo/data.js';
import {me} from '../../engine/trust.js';
import {calculate,HOLDING} from './site-path-engine.js';
import {validDate,fdate} from '../../engine/time.js';
import {KINDS,model,transfer,updated,assessment,reviewedDraft,capacityFor,choose} from './crew-capacity-model.js';
const $=id=>document.getElementById('cc-'+id),q=new URLSearchParams(location.search);
const state={project:'',db:null,m:null,revision:0,positions:new Map(),busy:false,stale:false,proposal:null,result:null,source:'',target:'',crew:'',package:q.get('package')||q.get('wbs')||'',map:'',mapFit:false,drag:'',seq:0,saved:null};
const nf=new Intl.NumberFormat('en-CA',{maximumFractionDigits:1}),cf=new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD',maximumFractionDigits:0});
const n=v=>v===null||v===undefined||!Number.isFinite(Number(v))?'Unknown':nf.format(v);
const cost=v=>v==null?'Not assessed':cf.format(v);
const diff=(v,u='')=>v==null?'—':(v>0?'+':'')+n(v)+u;
const fmt=x=>validDate(x)?fdate(x):'—';
const el=(tag,t,c)=>{const e=document.createElement(tag);if(t!==undefined)e.textContent=t;if(c)e.className=c;return e};
const button=(t,fn)=>{const b=el('button',t);b.type='button';b.onclick=fn;return b};
const url=(p,args={})=>p+'?'+new URLSearchParams(Object.entries(args).filter(([,v])=>v!==''&&v!==null&&v!==undefined));
const aLink=(t,p,args={})=>{const a=el('a',t);a.href=url(p,args);return a};
const ctx=()=>({project:state.project,date:$('date').value});
function status(t,error=false){$('status').textContent=t;$('status').classList.toggle('cc-error',error)}
function choices(select,items,placeholder='Select…',value=''){
 select.replaceChildren(new Option(placeholder,''),...items.map(([k,t])=>new Option(t,k)));select.value=items.some(([k])=>k===value)?value:'';
}
function updateContext(){
 if(!state.project)return;
 const p=ctx();$('nav').replaceChildren(aLink('PATH forecast','path.html',p),aLink('Schedule controls','path-controls.html',{...p,view:'resources'}),aLink('PACK','pack.html',{...p,show:state.m?.activityBy.get(state.source)?.package||state.package}));
 const u=new URL(location.href);for(const [k,v] of Object.entries({...p,crew:state.crew,activity:state.source,package:state.package}))v?u.searchParams.set(k,v):u.searchParams.delete(k);history.replaceState(null,'',u);
 $('site').href=url('site.html',{project:state.project,show:state.map||state.m?.activityBy.get(state.source)?.mapped[0]});
}
function invalidate(){state.proposal=null;state.result=null;$('results').hidden=true;$('results').replaceChildren();if(state.m)renderLoading()}
function lock(v){state.busy=v;for(const k of ['project','date','crew','horizon','capacity','load','source','target','people','hours','search','clear'])$(k).disabled=v;for(const x of document.querySelectorAll('[name=cc-mode]'))x.disabled=v;if(!v)updateBrief();else $('preview').disabled=true}
function native(db,project,today){
 if(typeof Worker!=='function')return calculate(db,project,today);
 return new Promise((resolve,reject)=>{
  let timer,w,done=false;const finish=(e,p)=>{if(done)return;done=true;clearTimeout(timer);w?.terminate();e?reject(e):resolve(p)};
  try{w=new Worker(new URL('./site-path-engine.js',import.meta.url),{type:'module'});timer=setTimeout(()=>finish(Error('The native schedule did not respond within 45 seconds.')),45000);w.onmessage=e=>finish(e.data.error?Error(e.data.error):null,e.data.plan);w.onerror=e=>finish(Error(e.message||'Schedule worker failed.'));w.postMessage({db,project,today})}catch(e){finish(e)}
 }).catch(()=>calculate(db,project,today));
}
function readCapacity(){const v=$('capacity').value;return v===''?null:Number(v)}
function inputs(){return {source:state.source,target:state.target,people:$('people').value,mode:document.querySelector('[name=cc-mode]:checked').value,capacity:readCapacity(),hours:$('hours').value===''?null:Number($('hours').value),horizon:Number($('horizon').value)}}
function selectSource(id){
 const a=state.m?.activityBy.get(id);if(state.busy||!a?.eligible)return;
 state.crew=a.crew;state.source=a.id;if(state.target===a.id||state.m.activityBy.get(state.target)?.crew!==a.crew)state.target='';
 $('crew').value=state.crew;state.map='';state.mapFit=false;invalidate();render();
}
function selectTarget(id){
 const a=state.m?.activityBy.get(id),s=state.m?.activityBy.get(state.source);
 if(state.busy||!a?.eligible||!s||a.id===s.id||a.crew!==s.crew)return;
 state.target=id;invalidate();render();
}
function fillChoices(){
 const m=state.m;
 const sources=m.activities.filter(a=>a.eligible&&a.crew===state.crew);
 if(!sources.some(a=>a.id===state.source))state.source='';
 choices($('source'),sources.map(a=>[a.id,a.name+' · '+n(a.size)]),'Choose source activity',state.source);
 const targets=sources.filter(a=>a.id!==state.source);if(!targets.some(a=>a.id===state.target)||!state.source)state.target='';
 choices($('target'),(state.source?targets:[]).map(a=>[a.id,a.name+' · '+n(a.size)]),'Choose receiving activity',state.target);
}
function updateBrief(){
 if(!state.m){$('preview').disabled=true;return}
 $('people').max=String(Math.max(1,(state.m.activityBy.get(state.source)?.size??1)-1));
 const a=state.m.activityBy.get(state.source),b=state.m.activityBy.get(state.target);
 if(!a||!b){$('brief').textContent='Choose two eligible activities in the same crew category.';$('preview').disabled=true;return}
 try{const p=transfer(state.m,inputs());const parts=p.changes.map(x=>n(x.fromSize)+' → '+n(x.toSize)+' people');
  $('brief').textContent=parts.join(' / ')+(p.overlap?' · Forecast windows overlap.':' · No overlap in current forecast windows: this changes planned allocations, not a simultaneous redeployment.')+(p.mode==='linear'?' Remaining work is held constant and rounded to working days.':' Durations remain unchanged.');
  $('preview').disabled=state.busy||state.stale;
 }catch(e){$('brief').textContent=e.message;$('preview').disabled=true}
}
function kpis(){
 const c=readCapacity(),m=state.m;let p;
 try{p=capacityFor(m,state.crew,Number.isSafeInteger(c)&&c>=0?c:null,Number($('horizon').value))}catch(e){return}
 const list=[['Peak demand',n(p.peak)+' people'],['Available input',Number.isSafeInteger(c)&&c>=0?n(c)+' people':'Not entered'],['Peak utilisation',p.utilization==null?'Not assessed':n(p.utilization)+'%'],['Over capacity',p.over==null?'Not assessed':n(p.over)+' d'],['Planned person-days',n(p.personDays)]];
 $('kpis').replaceChildren(...list.map(([k,v])=>{const d=el('div',undefined,'cc-kpi');d.append(el('strong',v),el('span',k));return d}));
}
const NS='http://www.w3.org/2000/svg';
function svg(tag,attrs,t){const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(t!==undefined)e.textContent=t;return e}
function drawMap(){
 const m=state.m,map=$('map');map.replaceChildren();
 const roots=m.macros;
 if(!m.site||!roots.length){$('map-fit').hidden=true;$('map-reset').hidden=true;map.setAttribute('viewBox','0 0 960 460');map.append(svg('text',{x:480,y:220,'text-anchor':'middle'},'No uniquely anchored project model'));$('map-note').textContent='Workfaces remain accessible by their saved WBS links.';return}
 // Preserve actual XY bounds of saved macro model boxes. North is up, no guessed coordinates.
 const match=choose(m,state.crew),linked=new Map();
 for(const a of match)for(const key of a.mapped){if(!linked.has(key))linked.set(key,[]);linked.get(key).push(a.id)}
 const sb=m.activityBy.get(state.source)?.mapped||[],tb=m.activityBy.get(state.target)?.mapped||[];
 const focused=roots.filter(r=>state.map?r.id===state.map:sb.includes(r.id)||tb.includes(r.id));
 const linkedRoots=roots.filter(r=>linked.has(r.id)),scope=!state.mapFit&&focused.length?focused:linkedRoots.length?linkedRoots:roots;
 const minX=Math.min(...scope.map(r=>r.box[0])),maxX=Math.max(...scope.map(r=>r.box[1])),minY=Math.min(...scope.map(r=>r.box[2])),maxY=Math.max(...scope.map(r=>r.box[3]));
 const width=maxX-minX,height=maxY-minY,pad=state.mapFit?Math.max(width,height)*.055:Math.max(28,Math.max(width,height)*.38);
 map.setAttribute('viewBox',`${minX-pad} ${-maxY-pad} ${width+2*pad} ${height+2*pad}`);
 const font=Math.max(width+2*pad,height+2*pad)*.024;
 $('map-fit').textContent=state.mapFit?'Focus proposal':'Fit all workfaces';
 $('map-fit').hidden=!linkedRoots.length;
 const sorted=[...roots].sort((a,b)=>((b.box[1]-b.box[0])*(b.box[3]-b.box[2]))-((a.box[1]-a.box[0])*(a.box[3]-a.box[2])));
 for(const r of sorted){
  const ids=linked.get(r.id)||[],from=sb.includes(r.id),to=tb.includes(r.id),both=from&&to,fill=from?'#e4a550':to?'#32b9c6':ids.length?'#7199ab':'#485a5e',outline=both?'#32b9c6':state.map===r.id?'#ffffff':from?'#e6c382':to?'#a0f0eb':'#a1b4bf';
  const g=svg('g',ids.length?{role:'button',tabindex:0,'aria-label':r.element+' · '+ids.length+' activities','aria-pressed':state.map===r.id?'true':'false'}:{});
  const b=r.box;
  g.append(svg('rect',{x:b[0],y:-b[3],width:b[1]-b[0],height:b[3]-b[2],rx:Math.max(0,font*.07),fill,opacity:ids.length?.87:.35,stroke:outline,'stroke-width':(state.map===r.id||both?font*.22:font*.08),'stroke-dasharray':both?font*.3+' '+font*.18:'none'}),svg('title',{},r.element+' · '+ids.length+' linked activities'));
  if(ids.length){
   g.dataset.element=r.id;const toggle=()=>{state.map=state.map===r.id?'':r.id;drawMap();board();updateContext()};
   g.onclick=toggle;g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}};
   const candidates=()=>{const a=m.activityBy.get(state.drag);return a?.eligible?ids.map(x=>m.activityBy.get(x)).filter(b=>b?.eligible&&b.crew===a.crew&&b.id!==a.id):[]};
   g.ondragover=e=>{if(candidates().length){e.preventDefault();e.dataTransfer.dropEffect='move';g.classList.add('drop')}};
   g.ondragleave=()=>g.classList.remove('drop');
   g.ondrop=e=>{
    e.preventDefault();g.classList.remove('drop');const opts=candidates(),source=state.drag;state.drag='';if(!opts.length)return;
    state.source=source;state.target=opts.length===1?opts[0].id:'';state.map=r.id;
    invalidate();render();if(opts.length>1)status('Several activities share this workface. Select the receiving activity explicitly in the filtered board.');
   };
  }
  map.append(g);
 }
 // Labels are separate and do not intercept pointer events. Suppress redundant
 // text on narrow geometry; hover/focus/board still identifies the exact element.
 for(const r of sorted){
  const ids=linked.get(r.id)||[];if(!ids.length)continue;
  const b=r.box,x=(b[0]+b[1])/2,y=-(b[2]+b[3])/2,selected=sb.includes(r.id)||tb.includes(r.id),title=r.element.replace(/<\d+>$/,'');
  map.append(svg('circle',{cx:x,cy:y,r:font*.56,fill:selected?'#172731':'#365c6d',stroke:'#e1e9e7','stroke-width':font*.09,'pointer-events':'none'}),svg('text',{x,y:y+font*.34,'text-anchor':'middle',style:'font-size:'+font+'px;stroke:none'},String(ids.length)));
  if(selected)map.append(svg('text',{x,y:y-font*.9,'text-anchor':'middle',style:'font-size:'+font*.95+'px'},title));
 }
 map.append(svg('text',{x:minX-pad+font*.4,y:-maxY-pad+font*1.1,style:'font-size:'+font*.92+'px'},'N ↑ · local metres'));
 const mapped=match.filter(a=>a.mapped.length).length;
 $('map-note').textContent=mapped+' of '+match.length+' unfinished activities in '+(state.crew||'this scope')+' have a resolved model association. Labels count linked activities, not people; one activity may span several model elements. Select a workface to filter the board; drag a source card onto it to choose an unambiguous destination.';
 $('map-reset').hidden=!state.map;
}
function board(){
 const m=state.m,items=choose(m,state.crew,state.package,$('search').value).filter(a=>!state.map||a.mapped.includes(state.map)),groups=new Map();
 for(const a of items){if(!groups.has(a.zoneName))groups.set(a.zoneName,[]);groups.get(a.zoneName).push(a)}
 $('count').textContent=items.length+' activities';$('package-label').hidden=!state.package;
 const frag=document.createDocumentFragment();
 for(const [zone,list] of groups){
  const group=el('div',undefined,'cc-area');group.append(el('h3',zone+' · '+list.length));
  for(const a of list){
   const card=el('article',undefined,'cc-card');card.dataset.id=a.id;card.dataset.eligible=String(a.eligible);card.dataset.role=a.id===state.source?'source':a.id===state.target?'target':'';
   const h=el('div',undefined,'cc-card-head');h.append(el('span',a.name,'cc-card-name'),el('strong',a.size===null?'Unknown':n(a.size)+' ppl'));card.append(h);
   card.append(el('p',a.packageName+' · '+(a.crew||'No crew label'),'cc-card-detail'),el('p',fmt(a.row?.start)+' → '+fmt(a.row?.finish)+' · '+n(a.remaining)+' workdays left · '+n(a.pct)+'% complete','cc-card-detail'));
   if(!a.mapped.length||a.partialMap)card.append(el('p',a.mapped.length?'Some geometry links unresolved':'No resolved model association','cc-missing'));
   if(!a.eligible)card.append(el('p','Planning transfer unavailable: missing crew, size or future duration.','cc-missing'));
   const actions=el('div',undefined,'cc-card-actions'),from=button('From',()=>selectSource(a.id)),to=button('To',()=>selectTarget(a.id));from.disabled=state.busy||!a.eligible;to.disabled=state.busy||!a.eligible||!state.source||state.source===a.id||m.activityBy.get(state.source)?.crew!==a.crew;from.setAttribute('aria-label','Source: '+a.name);to.setAttribute('aria-label','Destination: '+a.name);
   actions.append(from,to,aLink('Schedule','schedule-studio.html',{...ctx(),activity:a.id}));
   if(a.package)actions.append(aLink('Package','pack.html',{...ctx(),show:a.package}));
   card.append(actions);card.draggable=a.eligible&&!state.busy;
   card.ondragstart=e=>{if(!a.eligible||state.busy){e.preventDefault();return}state.drag=a.id;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',a.id)};
   card.ondragover=e=>{const source=m.activityBy.get(state.drag);if(source?.eligible&&source.id!==a.id&&source.crew===a.crew&&a.eligible){e.preventDefault();e.dataTransfer.dropEffect='move';card.classList.add('drop')}};
   card.ondragleave=()=>card.classList.remove('drop');card.ondragend=()=>{state.drag='';document.querySelectorAll('.cc-card.drop').forEach(c=>c.classList.remove('drop'))};
   card.ondrop=e=>{e.preventDefault();card.classList.remove('drop');const source=m.activityBy.get(state.drag);state.drag='';if(!source?.eligible||!a.eligible||source.crew!==a.crew||source.id===a.id)return;state.source=source.id;state.target=a.id;state.crew=a.crew;$('crew').value=state.crew;invalidate();render();$('source').focus({preventScroll:true})};
   group.append(card);
  }
  frag.append(group);
 }
 if(!items.length)frag.append(el('p','No unfinished activities match these filters.'));
 $('board').replaceChildren(frag);
}
function renderLoading(){
 if(!state.m)return;
 const cap=readCapacity(),valid=Number.isSafeInteger(cap)&&cap>=0,base=state.result?.baseline||capacityFor(state.m,state.crew,valid?cap:null,Number($('horizon').value)),after=state.result?.branch;
 const peak=Math.max(1,cap||0,base.peak,after?.peak||0);$('loading-label').textContent=state.crew+(after?' · current / proposed':' · forecast');const f=document.createDocumentFragment();
 for(let i=0;i<base.weeks.length;i++){
  const a=base.weeks[i],b=after?.weeks[i],tr=el('div',undefined,'cc-loading-row'),bar=el('span',undefined,'cc-bar'),ia=el('i');
  ia.style.width=(a.peak/peak*100)+'%';if(!b)ia.className='only';bar.append(ia);
  if(b){const ib=el('i',undefined,'after');ib.style.width=b.peak/peak*100+'%';bar.append(ib)}
  if(valid){const q=el('q');q.style.left=cap/peak*100+'%';bar.append(q)}
  tr.append(el('span',fmt(a.week)),bar,el('b',n(a.peak)+(b?' / '+n(b.peak):'')));f.append(tr)
 }
 $('loading').replaceChildren(f);
}
function render(){
 fillChoices();updateContext();kpis();drawMap();board();renderLoading();updateBrief();
}
function row(title,before,after,small){
 const r=el('div',undefined,'cc-row'),t=el('span',title);if(small)t.append(el('span',small,'cc-small'));r.append(t,el('strong',String(before)),el('strong',String(after)));return r
}
function tab(head,rows){
 const wrap=el('div',undefined,'cc-table-wrap'),table=el('table',undefined,'cc-table'),tr=el('tr');for(const v of head)tr.append(el('th',v));const th=el('thead');th.append(tr);table.append(th);const body=el('tbody');
 for(const rr of rows){const r=el('tr');for(const v of rr){const d=el('td');if(v instanceof Node)d.append(v);else d.textContent=String(v);r.append(d)}body.append(r)}table.append(body);wrap.append(table);return wrap
}
function showResult(p,a){
 const result=$('results');result.hidden=false;result.replaceChildren(el('h2','Proposal compared · '+p.people+' '+p.crew+' people'));
 result.append(el('p',p.overlap?'The current forecast windows overlap. This still does not establish physical availability.':'The current forecast windows do not overlap; the proposal changes planned staffing, not simultaneous crew deployment.','cc-note'));
 const grid=el('div',undefined,'cc-compare'),left=el('div'),right=el('div');
 left.append(row('Schedule and demand','Current','Proposed'),row('Project finish',fmt(a.finish0),fmt(a.finish1),diff(a.finishDelta,' calendar d')),row('Critical activities',n(a.critical0),n(a.critical1)),row('Peak people',n(a.baseline.peak),n(a.branch.peak)),row('Peak utilisation',a.baseline.utilization==null?'Not assessed':n(a.baseline.utilization)+'%',a.branch.utilization==null?'Not assessed':n(a.branch.utilization)+'%'),row('Over capacity (days)',n(a.baseline.over),n(a.branch.over)),row('Forecast person-days',n(a.baseline.personDays),n(a.branch.personDays)),row('Excess person-days',n(a.baseline.excess),n(a.branch.excess)));
 if(a.baseline.missing||a.branch.missing)left.append(el('p','Activities with absent or invalid size are omitted by loading calculation. Current / proposed: '+a.baseline.missing+' / '+a.branch.missing,'cc-note'));
 const c=a.cost;
 right.append(row('Indicative cost basis','Current','Proposed'),row('Affected remaining person-days',n(c.personDaysBefore),n(c.personDaysAfter)),row('Direct labour estimate',cost(c.labourBefore),cost(c.labourAfter),c.rate!==null&&c.hours!==null?cost(c.rate)+' / project hour · '+n(c.hours)+' h/day':'Project hourly rate and paid hours required'),row('Time-related exposure Δ','—',cost(c.delayDelta),c.indirectRate!==null?cost(c.indirectRate)+' / workday × '+diff(a.workingShift,' workdays'):'No applicable stored daily rate'));
 if(c.labourBefore!==null&&c.labourAfter!==null)right.append(el('p','Direct labour Δ: '+(c.labourAfter>=c.labourBefore?'+':'−')+cost(Math.abs(c.labourAfter-c.labourBefore)), 'cc-cost-delta'));
 right.append(el('p','Direct labour is an illustrative remaining-work estimate for the two activities only. Time-related exposure is separate and not automatically added. These are not actual or approved costs.','cc-note'));grid.append(left,right);result.append(grid);
 result.append(el('h3','Activity changes'),tab(['Activity','People','Remaining workdays','Forecast finish'],a.activities.map(x=>[aLink(x.name,'schedule-studio.html',{...ctx(),activity:x.id}),n(x.from)+' → '+n(x.to),n(x.fromRemaining)+' → '+n(x.toRemaining),fmt(x.fromFinish)+' → '+fmt(x.toFinish)])));
 if(a.affected.length){const detail=el('details'),summary=el('summary',a.affected.length+' activities with forecast, float or criticality differences');detail.append(summary,tab(['Activity','Start Δ (calendar d)','Finish Δ (calendar d)','Float Δ (workdays)'],a.affected.map(x=>[aLink(x.name,'path-controls.html',{...ctx(),activity:x.id}),diff(x.start),diff(x.finish),diff(x.float)])));result.append(detail)}
 const actions=el('div',undefined,'cc-result-actions'),review=button('Review & save',openReview);review.className='cc-primary';review.id='cc-review-open';review.disabled=state.stale;actions.append(review,el('p','Nothing has been saved.','cc-note'));result.append(actions);renderLoading();
}
async function run(){
 if(state.busy||state.stale||!state.m)return;
 try{
 const p=transfer(state.m,inputs()),seq=++state.seq;
 lock(true);invalidate();status('Recalculating both activity allocations in the native schedule…');
 const next=await native(updated(state.db,p),state.project,$('date').value);
 if(seq!==state.seq||state.stale)throw Error('The context changed. Reload before comparing.');
 const result=assessment(state.m,p,next);state.proposal=p;state.result=result;showResult(p,result);status('Comparison ready · project records unchanged.');$('results').scrollIntoView({block:'nearest',behavior:'instant'});
 }catch(e){status(e.message,true)}finally{lock(false)}
}
function openReview(){
 if(!state.proposal||!state.result||state.stale||state.busy)return;
 const p=state.proposal,a=state.result,r=$('review-summary');r.replaceChildren(el('p',p.people+' planned people: '+state.m.activityBy.get(p.source).name+' → '+state.m.activityBy.get(p.target).name+'.'),el('p',a.activities.map(x=>n(x.from)+' → '+n(x.to)+' people; '+n(x.fromRemaining)+' → '+n(x.toRemaining)+' workdays remaining').join(' / ')),el('p','Project finish '+fmt(a.finish0)+' → '+fmt(a.finish1)+'.'));
 r.append(el('p','Save draft only preserves all activity records. Apply reviewed plan changes the two activity planning sizes'+(p.mode==='linear'?' and their assumed durations':' only')+' and saves the same draft/change trace in one transaction. Neither option authorises physical work.','cc-note'));
 $('reviewer').value=me()||$('reviewer').value||'';$('reason').value='';$('review-error').textContent=S.lasting?'':'Durable SQLite storage is unavailable; this comparison is read-only.';$('apply').disabled=$('save-draft').disabled=!S.lasting;$('review').showModal();
}
async function save(apply){
 if(state.busy||state.stale||!state.proposal||!state.result||!S.lasting)return;
 try{
  const p=state.proposal,a=state.result,who=$('reviewer').value.trim(),reason=$('reason').value.trim(),record=reviewedDraft(state.m,p,a,{id:'change-crew-'+crypto.randomUUID(),reviewer:who,reason,apply,when:new Date().toISOString().slice(0,10)}),pos=Math.max(-1,...(state.db.changes||[]).map(r=>state.positions.get('changes:'+r.id)||0))+1;
  const puts=[['changes',record.id,record,pos],...(apply?p.changes.map(c=>['activities',c.id,c.after,state.positions.get('activities:'+c.id)]):[])];
  $('review-error').textContent='Saving reviewed planning change…';lock(true);$('apply').disabled=$('save-draft').disabled=true;
  await S.guardedWrite(puts,state.revision,who);
  const check=await S.query("select kind,id,data from records where (kind='activities' and id in (?,?)) or (kind='changes' and id=?)",[p.source,p.target,record.id]);
  const saved=check.find(r=>r.kind==='changes'&&r.id===record.id);
  if(!saved||JSON.parse(saved.data).crewCapacity.staffingApplied!==apply||p.changes.some(c=>{const r=check.find(x=>x.kind==='activities'&&x.id===c.id);return !r||Number(JSON.parse(r.data).size)!==(apply?c.toSize:c.fromSize)||apply&&p.mode==='linear'&&JSON.parse(r.data)['remaining-days']!==c.after['remaining-days']||apply&&JSON.parse(r.data).finish!==c.after.finish}))throw Error('Write returned but verification did not match. Reload before making another change.');
  $('review').close();state.saved={id:record.id,apply};lock(false);await read();status(apply?'Reviewed activity plan and draft saved. No work release was changed.':'Draft saved. Current activity allocations remain unchanged.');
  $('status').append(document.createTextNode(' · '),aLink('Open draft change','change-orders.html',{project:state.project,show:record.id}));
 }catch(e){$('review-error').textContent=e.message;lock(false);$('apply').disabled=$('save-draft').disabled=state.stale||!S.lasting;}
}
async function read(){
 if(state.busy)return;
 state.stale=false;state.seq++;lock(true);status('Reading shared project planning records…');$('work').hidden=true;state.m=null;state.result=null;state.proposal=null;
 try{
  await S.idle();const count=await S.query('select count(*) n from records');if(!Number(count[0]?.n)){const rows=seedRows({});await S.seed(rows,past(rows));await S.idle()}
  const projects=(await S.query("select data from records where kind='projects' order by pos")).map(r=>JSON.parse(r.data));if(!projects.length)throw Error('No project exists in the shared store.');
  const want=$('project').value||state.project||q.get('project')||PROJECT;state.project=projects.some(x=>x.id===want)?want:(projects.find(x=>x.id===PROJECT)?.id||projects[0].id);
  $('project').replaceChildren(...projects.map(p=>new Option(p.title||p.name||p.id,p.id)));$('project').value=state.project;
  if(!validDate($('date').value))throw Error('Choose a valid data date.');
  const scope=KINDS.map(()=>'?').join(','),holds=HOLDING.map(()=>'?').join(',');
  // One snapshot including its journal revision. Geometry is projected to bounds
  // and exact links only; detailed triangle/shape payloads are not needed here.
  const rows=await S.query(`select kind,id,pos,(select coalesce(max(n),0) from changes) revision,
    case when kind='model-elements' then json_object('id',id,'project',json_extract(data,'$.project'),'model',json_extract(data,'$.model'),'element',json_extract(data,'$.element'),'box',json_extract(data,'$.box'),'detailOf',json_extract(data,'$.detailOf'),'macroOf',json_extract(data,'$.macroOf')) else data end as data
    from records where kind in (${scope}) and ((kind='projects' and id=?) or json_extract(data,'$.project')=? or (kind='wbs' and id=?) or (kind in (${holds}) and coalesce(json_extract(data,'$.project'),'')='')) order by kind,pos`,[...KINDS,state.project,state.project,state.project,...HOLDING]);
  state.positions=new Map();state.db={};state.revision=Number(rows[0]?.revision??0);
  for(const r of rows){(state.db[r.kind]??=[]).push(JSON.parse(r.data));state.positions.set(r.kind+':'+r.id,r.pos)}
  const own=(state.db.activities||[]).filter(a=>a.project===state.project);if(!own.length)throw Error('This project has no activities.');
  status('Calculating native schedule and workface loading…');const plan=await native(state.db,state.project,$('date').value);if(!plan?.rows?.length||!validDate(plan.finish))throw Error('Native schedule did not return a complete date forecast.');
  if(state.stale)throw Error('Records changed during calculation. Reload to use the current version.');
  state.m=model(state.db,state.project,plan,$('date').value);
  const chosen=state.m.activityBy.get(state.source||q.get('activity'));
  state.crew=chosen?.crew||([state.crew,q.get('crew'),'concrete crew'].find(c=>state.m.crews.includes(c)))||state.m.crews[0]||'';
  if(!state.source&&!state.saved){const initial=chosen||state.m.activityBy.get('activity-hi-t2-structure');if(initial?.eligible&&initial.crew===state.crew)state.source=initial.id}
  if(!state.target&&!q.get('activity')&&!q.get('crew')&&!state.saved&&state.source==='activity-hi-t2-structure'&&state.m.activityBy.get('activity-hi-t3-structure')?.eligible)state.target='activity-hi-t3-structure';
  if(state.package&&!state.m.activities.some(a=>a.ancestors.includes(state.package)))state.package='';
  $('crew').replaceChildren(...state.m.crews.map(c=>new Option(c,c)));$('crew').value=state.crew;
  $('work').hidden=false;$('results').hidden=true;status(own.length+' activities · native project forecast '+fmt(plan.finish)+' · local planning records'+(S.migrationWarning?' · '+S.migrationWarning:''));render();
 }catch(e){status(e.message,true)}finally{lock(false);if(state.m)board()}
}
$('date').value=validDate(q.get('date'))?q.get('date'):TODAY;
$('people').value='20';
$('load').onclick=read;
$('project').onchange=()=>{state.source=state.target=state.crew=state.package=state.map='';read()};
$('date').onchange=read;
$('crew').onchange=()=>{state.crew=$('crew').value;state.source=state.target=state.map='';invalidate();render()};
$('source').onchange=()=>{if($('source').value)selectSource($('source').value);else{state.source=state.target='';invalidate();render()}};
$('target').onchange=()=>{if($('target').value)selectTarget($('target').value);else{state.target='';invalidate();render()}};
for(const id of ['people','hours','capacity','horizon'])$(id).oninput=()=>{if(state.m&&!state.busy){invalidate();kpis();updateBrief()}};
for(const x of document.querySelectorAll('[name=cc-mode]'))x.onchange=()=>{invalidate();updateBrief()};
$('search').oninput=board;$('map-reset').onclick=()=>{state.map='';drawMap();board();updateContext()};$('map-fit').onclick=()=>{state.mapFit=!state.mapFit;drawMap()};
$('clear-package').onclick=()=>{state.package='';board();updateContext()};
$('clear').onclick=()=>{state.source=state.target='';$('people').value='';state.map='';invalidate();render()};
$('preview').onclick=run;$('save-draft').onclick=()=>save(false);$('apply').onclick=()=>save(true);
S.heard(()=>{state.stale=true;state.seq++;state.proposal=null;state.result=null;status('Shared project records changed in another tab. Reload before preview or save.',true);$('preview').disabled=true;if($('review').open){$('save-draft').disabled=$('apply').disabled=true;$('review-error').textContent='Source snapshot changed. Close and reload.'}const b=$('review-open');if(b)b.disabled=true});
read();
