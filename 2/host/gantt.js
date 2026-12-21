// The Gantt and the pull-planning wall (view.sp's gantt and wall): drawn here from rows the page worked out in Sprout
// (the forward and backward pass, the baseline, PATH's runs). Only looking happens here: a bar dragged, its end dragged,
// a pinch, a note dragged to another week or trade go back as the page's own events; its rules apply, it saves, and the
// answer is drawn again. Ported in spirit from 1.0's workspace/schedule.js (bars, baseline, links, today, drag).
import {day as dayOf, isoDate, projectRows, dateBounds, scaleTicks, fitPpd} from "./gantt-view-model.js";
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const M = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const dmy = d => { const t = new Date(d * 864e5); return String(t.getUTCDate()).padStart(2, '0') + M[t.getUTCMonth()] + t.getUTCFullYear() };
const PPD = { day: 34, week: 13, month: 3.6, quarter: 0.9 }, ORDER = ['month', 'week', 'day'];
const coarse = () => matchMedia('(pointer: coarse)').matches;

// ---- the Gantt
// All filtering, grouping and display settings are local to this chart. Dates
// and edits still go through the existing Sprout schedule event/CPM pipeline.
const STATUS=[['all','All'],['ahead','Next 21 days'],['critical','Critical'],['underway','In progress'],['not-started','Not started'],['done','Complete'],['milestones','Milestones'],['late','Past baseline']];
const icon={
 expand:'<path d="M8 3H3v5M12 3h5v5M8 17H3v-5m9 5h5v-5"/>',
 shrink:'<path d="M3 8h5V3m9 5h-5V3M3 12h5v5m9-5h-5v5"/>',
 jump:'<path d="M3 3h14v14H3zM10 6v8m-4-4h8m-5-1 1-1 1 1"/>',
 filter:'<path d="M3 5h14M6 10h8m-5 5h2M7 3v4m6 1v4m-3 1v4"/>'
};
const svgIcon=k=>'<svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icon[k]+'</svg>';
const opt=(pairs,selected)=>pairs.map(([v,label])=>'<option value="'+esc(v)+'"'+(v===selected?' selected':'')+'>'+esc(label)+'</option>').join('');
const isoMonth=d=>{const t=new Date(d*864e5);return M[t.getUTCMonth()]+' '+t.getUTCFullYear()};
const monthDay=d=>{const t=new Date(d*864e5);return String(t.getUTCDate()).padStart(2,'0')+' '+M[t.getUTCMonth()]};
const defaultView=()=>({query:'',status:'all',crew:'',area:'',group:'none',collapsed:[],density:'normal',layers:{baseline:true,links:true,float:true,risk:true},edit:false,fit:false,panel:'',jumpDate:''});
const rowLabel=r=>r.milestone?'Milestone':r.critical?'Critical':r.pct>=100?'Complete':(r.started||r.pct>0)?r.pct+'%':'Not started';

export function gantt(el, n, emit) {
  const state=el._scheduleView||=(defaultView());
  if(!state.jumpDate)state.jumpDate=n.today;
  // For a read-only rollup, keep the original rows and scale choices.
  const baseRows=n.rows||[], projection=n.fixed?{rows:baseRows,source:baseRows.filter(r=>!r.group),chosen:baseRows.filter(r=>!r.group),crews:[],groups:[]}:projectRows(baseRows,state,n.today,n['scope-nodes']||[]);
  const rows=projection.rows, named=!!n.fixed||el._names!==false;
  const screen=el.clientWidth||Math.max(280,innerWidth-(innerWidth>1000?260:20)), compact=screen<650;
  const lw=named?Math.round(Math.min(screen*.42,screen<650?150:screen<1000?210:screen<1500?250:300)):0;
  const rh=state.density==='dense'?(coarse()?34:29):(coarse()?42:35), today=dayOf(n.today);
  const {first,last}=dateBounds(baseRows,n.today), nativeScale=n.zoom||'month', fitting=!n.fixed&&state.fit;
  const far=fitting||nativeScale==='month'||nativeScale==='quarter';
  const t0=first-(fitting?7:nativeScale==='quarter'?45:far?14:5),t1=last+(fitting?7:nativeScale==='quarter'?90:far?30:10);
  const ppd=fitting?fitPpd(screen-lw-4,t1+1-t0):PPD[nativeScale]||PPD.week;
  const renderScale=fitting?'fit':nativeScale, layer=n.fixed?defaultView().layers:state.layers;
  const key=JSON.stringify([baseRows,n['scope-nodes'],renderScale,ppd,n.today,n.sel,n.head,n.fixed,compact,lw,rh,el._names,state.query,state.status,state.crew,state.area,state.group,state.collapsed,layer,state.edit]);
  el._n=n;el._emit=emit;
  el.classList.toggle('fixed',!!n.fixed);el.classList.toggle('gt-interactive',!n.fixed);el.classList.toggle('gt-focus',!n.fixed&&!!el._focused);el.classList.toggle('gt-density',state.density==='dense');
  if(el._drag){el._pending=true;return}
  if(el._key===key){el._fit?.();return}
  el._key=key;
  const existing=el.querySelector('.gt-wrap'),focus=document.activeElement&&el.contains(document.activeElement)?document.activeElement:null;
  const active=focus?.dataset?.control, range=focus?.tagName==='INPUT'&&focus.type==='search'?[focus.selectionStart,focus.selectionEnd]:null;
  const keep=existing?[existing.scrollLeft,existing.scrollTop,el._t0,el._ppd,el._rh]:null;
  const X=d=>Math.round((d-t0)*ppd), W=Math.max(44,X(t1+1)), H=rows.length*rh, index=new Map(rows.map((r,i)=>[r.id,i]));
  const {months,day:days,week:weeks}=scaleTicks(ppd), ax=[],grid=[];
  for(let d=t0;d<=t1;d++){const t=new Date(d*864e5),wd=t.getUTCDay(),md=t.getUTCDate(),month=t.getUTCMonth(),tick=md===1&&month%months===0;
    if(tick)ax.push('<span class="m" style="left:'+X(d)+'px">'+(months===12?t.getUTCFullYear():M[month]+' '+t.getUTCFullYear())+'</span>');
    if(days)ax.push('<span class="w" style="left:'+X(d)+'px">'+('SMTWTFS'[wd])+md+'</span>');
    else if(weeks&&wd===1)ax.push('<span class="w" style="left:'+X(d)+'px">'+String(md).padStart(2,'0')+'</span>');
    if((days||weeks)&&wd===6)grid.push('<i class="we" style="left:'+X(d)+'px;width:'+Math.max(1,2*ppd)+'px"></i>');
    if(days?true:weeks?wd===1:tick)grid.push('<i class="vl'+(tick?' month':'')+'" style="left:'+X(d)+'px"></i>');
  }
  if(!n.fixed)grid.push('<i class="la" style="left:'+X(today)+'px;width:'+Math.max(1,X(today+21)-X(today))+'px" title="Next 21 calendar days"></i>');
  grid.push('<i class="now" style="left:'+X(today)+'px" title="Today, '+dmy(today)+'"></i>');
  const bh=state.density==='dense'?18:coarse()?25:22,top=i=>i*rh+(rh-bh)/2-3,parts=[],links=[];
  const validDate=x=>Number.isFinite(dayOf(x));
  rows.forEach((r,i)=>{
    if(r.group){parts.push('<div class="gt-groupband" style="top:'+i*rh+'px;height:'+rh+'px">'+(!named&&r.groupKey?'<button type="button" data-group="'+esc(r.id)+'" aria-expanded="'+!r.collapsed+'">'+(r.collapsed?'▸ ':'▾ ')+esc(r.name)+' · '+r.count+'</button>':'')+'</div>');return}
    const s=dayOf(r.start),f=dayOf(r.finish);if(!Number.isFinite(s)||!Number.isFinite(f))return;
    const cls=(r.critical?' crit':'')+(r.pct>=100?' done':'')+(r.id===n.sel?' sel':'');
    const tip=r.tip||r.name+': '+dmy(s)+' to '+dmy(f)+(r.critical?', critical':r.pct>=100?', done':', float '+r.float)+(r.variance?', '+Math.abs(r.variance)+' working days '+(r.variance>0?'late':'early')+' against baseline':'')+(r.pushed?', pushed '+r.pushed+' by logic':'')+(r.retained&&r.resume?'; remaining work resumes '+r.resume:'')+(r.constraint?'; constraint: '+r.constraint:'')+(r.p50?'; P50 '+dmy(dayOf(r.p50))+', P80 '+dmy(dayOf(r.p80)):'');
    const bs=dayOf(r.bstart),bf=dayOf(r.bfinish);
    if(layer.baseline&&Number.isFinite(bs)&&Number.isFinite(bf))parts.push('<i class="gt-base" style="left:'+X(bs)+'px;width:'+Math.max(2,X(bf+1)-X(bs))+'px;top:'+(top(i)+bh+3)+'px" title="Baseline '+dmy(bs)+' to '+dmy(bf)+'"></i>');
    if(layer.baseline&&r.pushed>0&&validDate(r.was)){const w0=dayOf(r.was);parts.push('<i class="gt-ghost" style="left:'+X(w0)+'px;width:'+Math.max(2,X(w0+f-s+1)-X(w0))+'px;top:'+top(i)+'px;height:'+bh+'px" title="Own start, '+dmy(w0)+'; dependencies pushed it"></i>')}
    if(layer.float&&!r.critical&&r.pct<100&&validDate(r['late-finish'])&&dayOf(r['late-finish'])>f)parts.push('<i class="gt-float" style="left:'+X(f+1)+'px;width:'+Math.max(1,X(dayOf(r['late-finish'])+1)-X(f+1))+'px;top:'+(top(i)+bh/2)+'px" title="Float: '+esc(r.float)+' working days"></i>');
    if(layer.risk&&validDate(r.p50)&&validDate(r.p80)){const a=dayOf(r.p50),b=dayOf(r.p80);parts.push('<i class="gt-odds" style="left:'+X(a)+'px;width:'+Math.max(2,X(b+1)-X(a))+'px;top:'+(top(i)-4)+'px" title="PATH runs: P50 '+dmy(a)+', P80 '+dmy(b)+'"></i>')}
    if(r.id===n.sel)parts.push('<i class="gt-rowsel" style="top:'+i*rh+'px;height:'+rh+'px"></i>');
    const ms=fitting?Math.min(10,bh-6):bh-6, right=r.milestone?X(s)+ms/2+4:X(f+1)+4;
    if(r.milestone)parts.push('<i class="gt-ms'+cls+'" data-id="'+esc(r.id)+'" style="left:'+(X(s)-ms/2)+'px;top:'+(top(i)+(bh-ms)/2)+'px;width:'+ms+'px;height:'+ms+'px" title="'+esc(tip)+'" aria-label="'+esc(tip)+'"></i>');
    else {const total=Math.max(1,f-s+1),historic=Math.max(0,Math.min(100,(today-s)/total*100)),resume=r.retained&&validDate(r.resume)?Math.max(0,Math.min(100,(dayOf(r.resume)-s)/total*100)):null;const segments=resume===null?'<b style="width:'+Math.max(0,Math.min(100,r.pct||0))+'%"></b>':'<b class="gt-historic" style="width:'+historic+'%"></b><b class="gt-resume" style="left:'+resume+'%;width:'+(100-resume)+'%"></b>';parts.push('<div class="gt-bar'+cls+(resume!==null?' retained':'')+'" data-id="'+esc(r.id)+'" style="left:'+X(s)+'px;width:'+Math.max(fitting?2:5,X(f+1)-X(s))+'px;top:'+top(i)+'px;height:'+bh+'px" title="'+esc(tip)+'">'+segments+'<span>'+(ppd>=9&&named?esc(r.name):'')+'</span>'+(!n.fixed&&state.edit&&!fitting&&r.pct<100?'<i class="end"></i>':'')+'</div>')}
    for(const [md,mt,done] of r.marks||[]){if(validDate(md))parts.push('<i class="gt-mk'+(done?' done':'')+'" style="left:'+(X(dayOf(md))-6)+'px;top:'+(top(i)+bh/2-5)+'px" title="'+esc(mt+': '+dmy(dayOf(md))+(done?', done':''))+'"></i>')}
    if(layer.baseline&&r.variance&&!fitting)parts.push('<small class="gt-var'+(r.variance>0?' late':'')+'" style="left:'+right+'px;top:'+(top(i)+bh-6)+'px">'+(r.variance>0?'+':'−')+Math.abs(r.variance)+'d</small>');
    if(!named&&!fitting)parts.push('<span class="gt-lab'+(r.critical?' crit':'')+'" style="left:'+(right+(layer.baseline&&r.variance?26:0))+'px;top:'+(top(i)+bh/2-8)+'px">'+esc(r.name)+'</span>');
    if(layer.links)for(const [p,kind] of r.after||[]){const j=index.get(p);if(j===undefined)continue;const q=rows[j],x1=(kind==='ss'||kind==='sf')?X(dayOf(q.start)):q.milestone?X(dayOf(q.start))+ms/2:X(dayOf(q.finish)+1),x2=(kind==='ff'||kind==='sf')?X(dayOf(r.finish)+1)-(r.milestone?ms/2:0):X(r.retained&&validDate(r.resume)?dayOf(r.resume):s)-(r.milestone?ms/2:0),y1=top(j)+bh/2,y2=top(i)+bh/2,mid=Math.max(x1+3,Math.min(x2-3,x1+9));if(Number.isFinite(x1))links.push('<path class="'+(r.critical&&q.critical?'crit':'')+(kind==='ss'?' ss':'')+'" d="M'+x1+' '+y1+' H'+mid+' V'+y2+' H'+(x2-1)+'" marker-end="url(#gt-a)"/>')}
  });
  el.style.setProperty('--rh',rh+'px');el.style.setProperty('--lw',lw+'px');
  const zooms=n.zooms||(n.fixed?ORDER:['quarter','month','week','day']), scale=(n.fixed?[]:[['fit','Fit']]).concat(zooms.map(z=>[z,z[0].toUpperCase()+z.slice(1)]));
  const count=projection.chosen.length, total=projection.source.length, visible=rows.filter(r=>!r.group).length;
  const filtered=state.query||state.crew||state.area||state.status!=='all',selectedOutside=n.sel&&!rows.some(r=>r.id===n.sel);
  const btn=(id,label,content,more='')=>'<button type="button" data-t="'+id+'" aria-label="'+esc(label)+'" title="'+esc(label)+'" '+more+'>'+content+'</button>';
  const toolbar='<div class="gt-tools">'+btn('today','Jump to today','Today')+'<label class="gt-zoom"><span>Scale</span><select aria-label="Timeline scale" data-control="scale">'+opt(scale,renderScale)+'</select></label>'+
      (n.fixed?'':btn('filter','Search and filter activities','Filter'+(filtered?' <b class="gt-badge">•</b>':''),'aria-expanded="'+(state.panel==='filter')+'"')+
       btn('jump','Jump to dates and corners','Jump','aria-expanded="'+(state.panel==='jump')+'"')+
       btn('focus',el._focused?'Exit expanded chart':'Expand chart',svgIcon(el._focused?'shrink':'expand'),'aria-pressed="'+!!el._focused+'"')+
       '<span class="gt-editmode">'+btn('edit',state.edit?'Stop editing dates':'Enable date editing',state.edit?'Editing dates':'Edit dates','aria-pressed="'+state.edit+'"'+(fitting?' disabled':''))+'</span>')+'</div>';
  const filterPanel=n.fixed?'':'<div class="gt-panel" data-panel="filter" '+(state.panel==='filter'?'':'hidden')+'><div class="gt-panel-head"><strong>Activities</strong>'+btn('clear','Clear all filters','Clear')+btn('panel-close','Close filters','Close')+'</div><label class="gt-find">Find activity<input type="search" aria-label="Find activity" data-control="query" value="'+esc(state.query)+'" placeholder="Name, ID, crew or WBS"></label><div class="gt-panel-grid"><label>Status<select data-control="status" aria-label="Activity status">'+opt(STATUS,state.status)+'</select></label><label>Crew<select data-control="crew" aria-label="Filter by crew">'+opt([['','All crews'],...projection.crews.map(c=>[c,c])],state.crew)+'</select></label><label>Work area<select data-control="area" aria-label="Filter by work area">'+opt([['','All work areas'],...projection.areas.filter(a=>a.key).map(a=>[a.key,a.name])],state.area)+'</select></label><label>Group<select data-control="group" aria-label="Group activities">'+opt([['none','By start'],['area','By work area'],['crew','By crew']],state.group)+'</select></label><label>Rows<select data-control="density" aria-label="Row density">'+opt([['normal','Comfortable'],['dense','Compact']],state.density)+'</select></label></div><fieldset class="gt-layer-controls"><legend>Show on chart</legend>'+[['baseline','Baseline/variance'],['links','Dependencies'],['float','Float'],['risk','Forecast risk']].map(([k,l])=>'<label><input type="checkbox" data-control="layer:'+k+'" '+(layer[k]?'checked':'')+'>'+l+'</label>').join('')+'</fieldset>'+btn('names',named?'Hide activity names':'Show activity names',named?'Hide names':'Show names')+'<p class="gt-help">Pan the chart. Select a bar for details; enable Edit dates to move or resize it.</p></div>';
  const jumpPanel=n.fixed?'':'<div class="gt-panel gt-jumps" data-panel="jump" '+(state.panel==='jump'?'':'hidden')+'><div class="gt-panel-head"><strong>Navigate schedule</strong>'+btn('panel-close','Close navigation','Close')+'</div><div class="gt-corners">'+btn('tl','Earliest date, first activity','↖ Start / first')+btn('tr','Latest date, first activity','↗ Finish / first')+btn('bl','Earliest date, last activity','↙ Start / last')+btn('br','Latest date, last activity','↘ Finish / last')+'</div><div class="gt-jump-row">'+btn('selected','Jump to selected activity','Selected',selectedOutside||!n.sel?'disabled':'')+btn('today','Jump to today','Today')+'</div><label class="gt-find">Jump to date<input aria-label="Jump to date" type="date" data-control="date" min="'+isoDate(t0)+'" max="'+isoDate(t1)+'" value="'+esc(state.jumpDate)+'"></label>'+btn('date','Go to date','Go to date')+'</div>';
  const critical=projection.chosen.filter(r=>r.critical&&r.pct<100).length,work=projection.chosen.filter(r=>(r.started||r.pct>0)&&r.pct<100).length;
  el.classList.toggle('gt-editing',!n.fixed&&state.edit&&!fitting);el.classList.toggle('gt-fit',fitting);
  el.innerHTML=toolbar+'<div class="gt-summary"><span data-count>'+((n.fixed?total+' areas':count+'/'+total+' · '+critical+' crit · '+work+' active')+(visible<count?' · '+visible+' expanded':''))+'</span><span data-window>'+isoMonth(t0)+'</span>'+(n.fixed?'':(fitting?'<span class="gt-mode">Fit · inspect</span>':state.edit?'<span class="gt-mode editing">Date editing</span>':''))+'</div>'+filterPanel+jumpPanel+
    '<div class="gt-wrap'+(named?'':' solo')+'" tabindex="0" role="region" aria-label="Schedule chart, scroll dates and activities. Select a bar for details. Enable Edit dates to move bars."><div class="gt-grid"><div class="gt-names"'+(named?'':' hidden')+'><div class="head">'+esc(n.head||'Activity')+'</div>'+rows.map(r=>'<div data-id="'+esc(r.id)+'" class="'+(r.group?'grp':'')+(r.critical?' crit':'')+(r.id===n.sel?' sel':'')+'" title="'+esc(r.name)+'"'+(r.group?(r.groupKey?' tabindex="0" role="button" aria-expanded="'+!r.collapsed+'"':''):' tabindex="0" role="button" aria-label="'+esc(r.name+', '+rowLabel(r))+'"')+'><span class="gt-rowname">'+(r.groupKey?(r.collapsed?'▸ ':'▾ '):r.milestone?'◆ ':'')+esc(r.name)+'</span>'+(r.group?(r.groupKey?'<small class="gt-rowstat">'+r.count+'</small>':''):'<small class="gt-rowstat">'+esc(rowLabel(r))+'</small>')+'</div>').join('')+'</div><div class="gt-canvas" style="width:'+W+'px"><div class="gt-axis">'+ax.join('')+'</div><div class="gt-body" style="height:'+H+'px">'+grid.join('')+'<svg class="gt-links" width="'+W+'" height="'+H+'"><defs><marker id="gt-a" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L8 4 L0 8z"/></marker></defs>'+links.join('')+'</svg>'+parts.join('')+'</div></div></div></div>'+
     (!visible?'<p class="gt-empty">No activities match the current view. '+(filtered?'Clear filters or adjust the selection.':'Expand a crew group.')+'</p>':'')+
     (selectedOutside?'<div class="gt-selection-note">Selected activity is outside the current chart view. '+(baseRows.some(r=>r.id===n.sel)?btn('reveal-selection','Clear chart filters and reveal selected activity','Show on chart'):'Its details remain open.')+'</div>':'');
  const wrap=el.querySelector('.gt-wrap'),names=el.querySelector('.gt-names'),windowText=el.querySelector('[data-window]');
  const redraw=()=>{el._key=null;gantt(el,el._n,el._emit)};
  const openPanel=p=>{state.panel=state.panel===p?'':p;el.querySelectorAll('[data-panel]').forEach(x=>x.hidden=x.dataset.panel!==state.panel);el.querySelectorAll('[aria-expanded][data-t]').forEach(x=>x.setAttribute('aria-expanded',String(x.dataset.t===state.panel)));fit()};
  const dismiss=()=>{const panel=state.panel,restore=panel&&el.querySelector('[data-panel='+panel+']')?.contains(document.activeElement);state.panel='';el.querySelectorAll('[data-panel]').forEach(x=>x.hidden=true);el.querySelectorAll('[aria-expanded][data-t]').forEach(x=>x.setAttribute('aria-expanded','false'));fit();if(restore)el.querySelector('.gt-tools [data-t='+panel+']')?.focus({preventScroll:true})};
  const k=rows.findIndex(r=>r.id===n.sel&&!r.group),nextSelected=!!n.sel&&n.sel!==el._sel;
  const cw=()=>Math.max(20,wrap.clientWidth-lw),horizontal=(d,offset=.25)=>{wrap.scrollLeft=Math.max(0,X(d)-cw()*offset)};
  const toToday=()=>{horizontal(today,1/3);const i=rows.findIndex(r=>!r.group&&r.finish>=n.today&&r.pct<100);wrap.scrollTop=Math.max(0,(i-1)*rh)};
  const toSelected=(force=false)=>{if(k<0)return;const r=rows[k],x=X(dayOf(r.start)),f=X(dayOf(r.finish)+1);if(force||x>wrap.scrollLeft+cw()||f<wrap.scrollLeft)horizontal(dayOf(r.start));if(force||k*rh<wrap.scrollTop||(k+1)*rh>wrap.scrollTop+wrap.clientHeight-36)wrap.scrollTop=Math.max(0,(k-2)*rh)};
  const dates=()=>{const a=Math.max(t0,Math.min(t1,Math.floor(t0+wrap.scrollLeft/ppd))),b=Math.max(a,Math.min(t1,Math.floor(t0+(wrap.scrollLeft+cw())/ppd)));windowText.textContent=(ppd<1?isoMonth(a):monthDay(a))+' – '+(ppd<1?isoMonth(b):monthDay(b)+' '+new Date(b*864e5).getUTCFullYear())};
  let queued=false;wrap.addEventListener('scroll',()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;dates()})},{passive:true});
  const fit=()=>{const toolbarHeight=el.querySelector('.gt-tools').offsetHeight;for(const panel of el.querySelectorAll('[data-panel]'))panel.style.top=(toolbarHeight+2)+'px';const t=wrap.getBoundingClientRect().top;if(t>0&&!n.fixed){const vh=globalThis.visualViewport?.height||innerHeight;wrap.style.height=Math.max(108,(state.panel||el._focused)?vh-t-8:Math.min(H+36,vh-t-8))+'px'}dates()};
  const place=()=>{fit();if(fitting)wrap.scrollLeft=0;else if(keep&&Number.isFinite(keep[2])&&keep[3])horizontal(keep[2]+keep[0]/keep[3],0);else toToday();if(keep)wrap.scrollTop=keep[1]/(keep[4]||rh)*rh;else if(!fitting)toToday();if(el._revealSelected){el._revealSelected=false;toSelected(true)}else if(nextSelected||!keep&&k>=0)toSelected();dates()};
  place();if(!wrap.isConnected||!wrap.clientWidth)requestAnimationFrame(place);
  el._zoom=n.zoom;el._t0=t0;el._ppd=ppd;el._rh=rh;el._sel=n.sel;el._fit=fit;
  el.querySelector('.gt-zoom select').onchange=e=>{const v=e.target.value;if(v==='fit'){state.fit=true;state.edit=false;redraw()}else if(zooms.includes(v)){const wasFit=state.fit;state.fit=false;if(v!==n.zoom)el._emit({...n.pinch,is:v});else if(wasFit)redraw()}};
  el.querySelector('.gt-tools').onclick=e=>{const t=e.target.closest('[data-t]')?.dataset.t;if(t==='today'){dismiss();toToday()}else if(t==='filter'||t==='jump'){openPanel(t);if(t==='filter'&&state.panel&&!coarse())el.querySelector('[data-control=query]')?.focus({preventScroll:true})}else if(t==='focus'){dismiss();el._focused=!el._focused;redraw();el.querySelector('[data-t=focus]')?.focus({preventScroll:true})}else if(t==='edit'){state.edit=!state.edit;redraw()}};
  for(const panel of el.querySelectorAll('[data-panel]')){
    panel.onclick=e=>{const t=e.target.closest('[data-t]')?.dataset.t;if(!t)return;
      if(t==='panel-close'){dismiss();return}
      if(t==='clear'){state.query='';state.crew='';state.area='';state.status='all';state.collapsed=[];redraw();return}
      if(t==='names'){el._names=!named;redraw();return}
      if(t==='selected'){dismiss();toSelected(true);return}
      if(t==='today'){dismiss();toToday();return}
      if(t==='date'){const d=dayOf(panel.querySelector('[data-control=date]').value||state.jumpDate);if(Number.isFinite(d)){dismiss();horizontal(Math.max(t0,Math.min(t1,d)))}return}
      if(['tl','tr','bl','br'].includes(t)){dismiss();wrap.scrollLeft=t.endsWith('r')?Math.max(0,wrap.scrollWidth-wrap.clientWidth):0;wrap.scrollTop=t.startsWith('b')?Math.max(0,wrap.scrollHeight-wrap.clientHeight):0;dates()}
    };
    panel.onchange=e=>{const c=e.target.dataset.control;if(c==='date'){state.jumpDate=e.target.value;return}if(['status','crew','area','density','group'].includes(c)){state[c]=e.target.value;if(c==='group')state.collapsed=[];redraw()}else if(c?.startsWith('layer:')){state.layers[c.slice(6)]=e.target.checked;redraw()}};
    panel.oninput=e=>{if(e.target.dataset.control==='date'){state.jumpDate=e.target.value;return}if(e.target.dataset.control!=='query')return;state.query=e.target.value;clearTimeout(el._searchTimer);el._searchTimer=setTimeout(redraw,100)};
  }
  if(active){const f=[...el.querySelectorAll('[data-control]')].find(x=>x.dataset.control===active);if(f&&!f.closest('[hidden]')){f.focus({preventScroll:true});if(range)try{f.setSelectionRange(...range)}catch{}}}
  el.querySelector('[data-t=reveal-selection]')?.addEventListener('click',()=>{state.query='';state.crew='';state.area='';state.status='all';state.collapsed=[];el._revealSelected=true;redraw()});
  const rowAction=id=>{const r=rows.find(x=>x.id===id);if(r?.groupKey){const c=new Set(state.collapsed);if(c.has(r.groupKey))c.delete(r.groupKey);else c.add(r.groupKey);state.collapsed=[...c];redraw()}else if(r&&!r.group)tapped(el,id)};
  names.onkeydown=e=>{const row=e.target.closest('[data-id]');if(row&&(e.key==='Enter'||e.key===' ')){e.preventDefault();rowAction(row.dataset.id)}else if(row&&(e.key==='ArrowDown'||e.key==='ArrowUp')){e.preventDefault();const target=e.key==='ArrowDown'?row.nextElementSibling:row.previousElementSibling;target?.matches('[tabindex]')&&target.focus()}};
  names.onclick=e=>{const d=e.target.closest('[data-id]');if(d)rowAction(d.dataset.id)};for(const button of el.querySelectorAll('[data-group]'))button.onclick=()=>rowAction(button.dataset.group);
  if(!el._fitBound){el._fitBound=true;let resizeWait=0;const resize=()=>{if(!el.isConnected||el._drag)return;cancelAnimationFrame(resizeWait);resizeWait=requestAnimationFrame(()=>{el._fit?.();gantt(el,el._n,el._emit)})};addEventListener('resize',resize);globalThis.visualViewport?.addEventListener('resize',resize);el.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(el._scheduleView.panel){e.preventDefault();e.stopPropagation();el._scheduleView.panel='';gantt(el,el._n,el._emit);el.querySelectorAll('[data-panel]').forEach(x=>x.hidden=true);el.querySelectorAll('[aria-expanded][data-t]').forEach(x=>x.setAttribute('aria-expanded','false'));return}if(el._focused){e.preventDefault();e.stopPropagation();el._focused=false;el._key=null;gantt(el,el._n,el._emit);el.querySelector('[data-t=focus]')?.focus({preventScroll:true})}})}
  el.querySelector('.gt-hint')?.addEventListener('click',e=>{if(e.target.closest('[data-t]')){saw();e.currentTarget.remove()}});
  dragging(el,wrap,ppd);
}
// a bar (or a milestone) held and moved: by whole days under the pointer; by its right end, its finish only. A tap picks it
function dragging(el, wrap, ppd) {
  const body = el.querySelector('.gt-body'); let d = null; const pts = new Map(); let pinch = null;
  body.onpointerdown = e => { const b = e.target.closest('[data-id]'); if (!b || e.button > 0) return;
    if (d) return; d = { b, id: b.dataset.id, pointer:e.pointerId, x: e.clientX, y:e.clientY, at:performance.now(), touch:e.pointerType==='touch', left: parseFloat(b.style.left), width: parseFloat(b.style.width), end: !!e.target.closest('.end'), sx:wrap.scrollLeft, sy:wrap.scrollTop, mode:'', days: 0, moved: false };
    b.setPointerCapture(e.pointerId); e.preventDefault(); el._drag = true };
  body.onpointermove = e => { if (!d || e.pointerId!==d.pointer || pinch) return; const dx = e.clientX - d.x, dy=e.clientY-d.y; if (!d.moved && Math.hypot(dx,dy)<6) return; if(!d.mode)d.mode=el._n.fixed||!el._scheduleView?.edit||el._scheduleView.fit||(d.touch&&performance.now()-d.at<280)?'pan':'drag'; d.moved = true; if(d.mode==='pan'){wrap.scrollLeft=d.sx-dx;wrap.scrollTop=d.sy-dy;return} if(el._n.fixed)return;
    d.days = Math.round(dx / ppd); d.b.classList.add('dragging');
    if (d.end) d.b.style.width = Math.max(ppd, d.width + d.days * ppd) + 'px'; else d.b.style.left = d.left + d.days * ppd + 'px';
    let tip = el.querySelector('.gt-tip'); if (!tip) { tip = document.createElement('div'); tip.className = 'gt-tip'; el.appendChild(tip) }
    const r = el._n.rows.find(x => x.id === d.id), s = dayOf(r.start), f = dayOf(r.finish);
    tip.textContent = d.end ? `finish ${dmy(f + d.days)}` : `${dmy(s + d.days)} to ${dmy(f + d.days)}`;
    const box = d.b.getBoundingClientRect(), mine = el.getBoundingClientRect(); tip.style.left = Math.max(4, box.left - mine.left) + 'px'; tip.style.top = Math.max(0, box.top - mine.top - 26) + 'px' };
  const up = e => { if (!d||e.pointerId!==d.pointer) return; const { id, days, moved, end, mode } = d; d.b.classList.remove('dragging'); d = null; el._drag = false; el.querySelector('.gt-tip')?.remove();
    const again = () => { if (el._pending) { el._pending = false; el._key = null; gantt(el, el._n, el._emit) } };
    if(mode==='pan'||pinch){again();return} if (!moved) { again(); return tapped(el, id) }
    if (!days) { el._pending = false; el._key = null; return gantt(el, el._n, el._emit) }
    saw(); el.querySelector('.gt-hint')?.remove(); el._pending = false;
    el._emit({ ...el._n.on, id, part: end ? 'end' : 'move', days }) };
  body.onpointerup = up; body.onpointercancel = e => { if (d) { d.moved = false; d = null; el._drag = false; el._pending = false; el._key = null; gantt(el, el._n, el._emit) } };
  // two fingers on the chart: pinched apart, a closer zoom; together, a farther one (sent when let go). Ctrl and the wheel too
  wrap.addEventListener('touchstart', e => { if (e.touches.length === 2) pinch = { d0: span(e.touches), d: span(e.touches) } }, { passive: true });
  wrap.addEventListener('touchmove', e => { if (pinch && e.touches.length === 2) { pinch.d = span(e.touches); e.preventDefault() } }, { passive: false });
  wrap.addEventListener('touchend', () => { if (!pinch) return; const r = pinch.d / pinch.d0; pinch = null; step(el, r > 1.25 ? 1 : r < 0.8 ? -1 : 0) });
  wrap.addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); clearTimeout(el._wheel); el._wheel = setTimeout(() => step(el, e.deltaY < 0 ? 1 : -1), 120) }, { passive: false });
}
// the first-time hint, shown once in this browser (a convenience: without storage it shows each time)
const seen = () => { try { return localStorage.getItem('taskiap.gantt.hint') === '1' } catch (e) { return false } };
const saw = () => { try { localStorage.setItem('taskiap.gantt.hint', '1') } catch (e) {} };
const span = ts => Math.hypot(ts[0].clientX - ts[1].clientX, ts[0].clientY - ts[1].clientY);
// a tap: a row with go opens that page (fixed: a chart only to look at and open from); else the page's tap event
const tapped = (el, id) => { const r = (el._n.rows || []).find(x => x.id === id); if (r?.go) location.assign(r.go); else el._emit({ ...el._n.tap, id }) };
const step = (el, k) => { if (!k) return; const O = el._n.zooms || (el._n.fixed?ORDER:['quarter',...ORDER]), fit=el._scheduleView?.fit; if(fit){el._scheduleView.fit=false;el._key=null;const z=O[0];if(z!==el._n.zoom)el._emit({...el._n.pinch,is:z});else gantt(el,el._n,el._emit);return} const i = O.indexOf(el._n.zoom), z = O[Math.max(0, Math.min(O.length - 1, i + k))]; if (z !== el._n.zoom) el._emit({ ...el._n.pinch, is: z }) };

// ---- the wall: a row per trade, a column per week, each note a sticky to drag to another week or trade; a tap picks it
const HUES = ['#ffe27a', '#a8e6ff', '#ffc1d9', '#c9b8ff', '#ffd2a6', '#bff0c8', '#e3e0d6', '#9fd8d0'];
export function wall(el, n, emit) {
  el._n = n; el._emit = emit;
  const key = JSON.stringify([n.trades, n.weeks, n.notes, n.picked]); if (el._key === key || el._lift) return; el._key = key;
  const ts = n.trades || [], ws = n.weeks || [], hue = t => HUES[Math.max(0, ts.indexOf(t)) % HUES.length];
  const note = x => `<button class="wl-note${x.id === n.picked ? ' sel' : ''}" data-id="${esc(x.id)}" style="background:${hue(x.trade)}">${esc(x.text)}<small>${x.days} working day${x.days === 1 ? '' : 's'}</small>${x.constraint ? `<span class="con">⚑ ${esc(x.constraint)}</span>` : ''}</button>`;
  el.innerHTML = `<div class="wl-grid" style="grid-template-columns:${innerWidth < 640 ? 92 : 130}px repeat(${ws.length}, ${innerWidth < 640 ? 128 : 150}px)"><div class="wh tr">Trade</div>${ws.map(([k, d]) => `<div class="wh">Week ${k}<br><small>${dmy(dayOf(d))}</small></div>`).join('')}
    ${ts.map(t => `<div class="tr">${esc(t)}</div>${ws.map(([k]) => `<div class="cell" data-week="${k}" data-trade="${esc(t)}">${(n.notes || []).filter(x => x.trade === t && x.week === k).map(note).join('')}</div>`).join('')}`).join('')}</div>`;
  let d = null;
  el.onpointerdown = e => { const b = e.target.closest('.wl-note'); if (!b || e.button > 0) return; d = { b, id: b.dataset.id, x: e.clientX, y: e.clientY, lift: null }; b.setPointerCapture(e.pointerId); e.preventDefault() };
  el.onpointermove = e => { if (!d) return; if (!d.lift && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6) return;
    if (!d.lift) { d.lift = d.b.cloneNode(true); d.lift.classList.add('lift'); document.body.appendChild(d.lift); d.b.style.opacity = '.3'; el._lift = true }
    d.lift.style.left = e.clientX - 60 + 'px'; d.lift.style.top = e.clientY - 20 + 'px';
    el.querySelectorAll('.cell.over').forEach(c => c.classList.remove('over')); under(e)?.classList.add('over');
    const r = el.getBoundingClientRect(); if (e.clientX > r.right - 30) el.scrollLeft += 12; if (e.clientX < r.left + 30) el.scrollLeft -= 12 };
  const under = e => document.elementsFromPoint(e.clientX, e.clientY).find(x => x.classList?.contains('cell') && el.contains(x));
  el.onpointerup = e => { if (!d) return; const { id, lift, b } = d; d = null; el._lift = false;
    if (!lift) return el._emit({ ...el._n.tap, id });
    lift.remove(); b.style.opacity = ''; const c = under(e); el.querySelectorAll('.cell.over').forEach(x => x.classList.remove('over'));
    if (c) el._emit({ ...el._n.on, id, week: +c.dataset.week, trade: c.dataset.trade }) };
  el.onpointercancel = () => { if (d?.lift) { d.lift.remove(); d.b.style.opacity = '' } d = null; el._lift = false };
}
