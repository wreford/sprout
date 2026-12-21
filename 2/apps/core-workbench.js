import {recordHref} from './core-record-model.js';
import {supportsKind,openRecords,reportError} from "../host/sprout-context.js";
import {BASE_COLUMNS,DEFAULT_COLUMNS,GROUPS,value,columnsFor,normalizeState,createRecordQuery,groups,pivot,csv,sqlFor} from "./core-workbench-model.js";
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const enc=encodeURIComponent, number=n=>n.toLocaleString("en-CA"), str=v=>v==null?"":typeof v==="object"?JSON.stringify(v):String(v);
const blank=v=>v===""?"Not set":v;
const savedKey="taskiap.core.workbench.views";
function saved(){try{const v=JSON.parse(localStorage.getItem(savedKey));return Array.isArray(v)?v.filter(x=>x&&typeof x.name==="string"&&x.state&&typeof x.state==="object").slice(0,20):[]}catch{return[]}}
function keep(v){try{localStorage.setItem(savedKey,JSON.stringify(v));return true}catch{return false}}
const PAGE=50, CARDS=24;
export function createWorkbench(root,options) {
  let state=normalizeState(), all=[], query=createRecordQuery(all), labels=new Map(), cols=BASE_COLUMNS, page=0, showCards=CARDS, active=false, message="";
  const {nameOf,projectName,ownerURL,ownerOf,projectSelected}=options;
  const link=x=>"?project="+enc(value(x,"project")||"@shared")+"#rec="+enc(x.kind)+"/"+enc(x.id);
  const owner=x=>ownerURL(x.kind,x.id,value(x,"project")||"@shared");
  const dataRecord=x=>' data-record-kind="'+esc(x.kind)+'" data-record-id="'+esc(x.id)+'"';
  const rawEdit=x=>['meta','schedule-baselines'].includes(x.kind)?'':'<a class="cw-edit" href="'+esc(recordHref(x.kind,x.id))+'" aria-label="Edit all fields for '+esc(x.id)+'">Fields</a>';
  const columnOptions=()=>cols.map(c=>'<option value="'+esc(c.id)+'"'+(state.field===c.id?' selected':'')+'>'+esc(c.label)+'</option>').join("");
  function enter(kind,project,preserve=false) {
    active=true;if(preserve)return; state={...state,kind:kind||"",project:project||"",status:"",owner:"",q:"",field:"",contains:""};page=0;showCards=CARDS;
  }
  function leave(){active=false}
  function option(v,l,s){return '<option value="'+esc(v)+'"'+(v===s?' selected':'')+'>'+esc(l)+'</option>'}
  function filterSelect(col,label,base,selected){
    const vs=groups(base,col).map(([v,r])=>[v,r.length]);
    if(selected && !vs.some(([v])=>selected===(v===""?"@unset":"v:"+v)))vs.push([selected==="@unset"?"":selected.slice(2),0]);
    return '<label>'+esc(label)+'<select name="'+col+'">'+option("","All",selected)+vs.map(([v,n])=>option(v===""?"@unset":"v:"+v,blank(v)+" ("+number(n)+")",selected)).join("")+'</select></label>';
  }
  function selectedBase(){return query.base(state)}
  function filters(){
    const base=selectedBase(), ps=all.filter(x=>x.kind==="projects"), kinds=[...new Set([...all.map(x=>x.kind),state.kind].filter(Boolean))].sort((a,b)=>nameOf(a).localeCompare(nameOf(b)));
    return '<form id="cw-filter" class="cw-filters"><label>Project<select name="project">'+option("","All projects",state.project)+
      ps.map(x=>option(x.id,value(x,"title"),state.project)).join("")+option("@shared","Shared records",state.project)+'</select></label>'+
      '<label>Record type<select name="kind">'+option("","All types",state.kind)+kinds.map(k=>option(k,nameOf(k),state.kind)).join("")+'</select></label>'+
      '<label class="cw-search">Search<input name="q" type="search" maxlength="300" placeholder="Title, ID, status, owner, project ID…" value="'+esc(state.q)+'"></label>'+
      '<div class="cw-filter-actions"><button class="v-button cw-primary" type="submit">Apply</button><button class="v-button" type="button" data-cw-reset>Clear</button></div>'+
      '<details class="cw-advanced"'+(state.status||state.owner||state.field||state.contains?' open':'')+'><summary>More filters'+(state.status||state.owner||state.field||state.contains?' · active':'')+'</summary><div class="cw-advanced-fields">'+
      filterSelect("status","Status / stage",base,state.status)+filterSelect("owner","Owner",base,state.owner)+
      '<label>Field contains<select name="field">'+option("","Any (search above)",state.field)+columnOptions()+'</select></label>'+
      '<label>Value<input name="contains" maxlength="300" placeholder="Filter the chosen field" value="'+esc(state.contains)+'"></label></div></details></form>';
  }
  function toolbar(rows){
    const views=[["sheet","Sheet"],["board","Board"],["pivot","Pivot"]];
    const modes=views.map(([m,t])=>'<button type="button" data-cw-mode="'+m+'" aria-pressed="'+(state.mode===m)+'">'+t+'</button>').join("");
    const stored=saved();
    return '<div class="cw-toolbar"><div class="cw-modes" role="group" aria-label="Workspace view">'+modes+'</div>'+
      (state.mode==="board"?'<label class="cw-inline">Group by<select id="cw-group">'+GROUPS.map(g=>option(g,labels.get(g),state.group)).join("")+'</select></label>':'')+
      '<span class="cw-spacer"></span>'+
      '<a class="v-button cw-link" href="../sqlite/#sql='+enc(sqlFor(state))+'">SQL <span aria-hidden="true">↗</span></a>'+
      '<button class="v-button" data-cw-csv type="button" '+(rows.length?'':'disabled')+'>CSV</button>'+
      '<button class="v-button" data-cw-sprout type="button" title="Select one project and exposed construction record type. Open current filtered source cells, not arbitrary values." '+(rows.length&&state.project&&state.project!=="@shared"&&supportsKind(state.kind)?'':'disabled')+'>Sprout '+(state.mode==="sheet"?'page':'cells')+'</button></div>'+
      '<div class="cw-secondary"><span class="cw-count" aria-live="polite">'+number(rows.length)+' matching records</span><details class="cw-view-options"><summary>View settings</summary><div class="cw-view-settings">'+
      '<details class="cw-column-menu"><summary>Columns ('+state.columns.length+')</summary><div class="cw-checks">'+cols.map(c=>'<label><input type="checkbox" data-cw-column="'+esc(c.id)+'" '+(state.columns.includes(c.id)?'checked ':'')+(c.id==="id"?'disabled':'')+'>'+esc(c.label)+'</label>').join("")+'</div><button type="button" class="v-button" data-cw-default>Default columns</button></details>'+
      '<details class="cw-saved-menu"><summary>Saved views</summary><div class="cw-saved"><label class="cw-inline">Views<select id="cw-load">'+option("","Saved views","")+stored.map((v,i)=>option(String(i),v.name,"")).join("")+'</select></label><button class="v-button" data-cw-save type="button">Save view</button>'+
      (stored.length?'<button type="button" class="v-button" data-cw-forget title="Remove a saved view">Forget…</button>':'')+'</div></details></div></details></div>';
  }
  function display(x,c){
    const v=value(x,c), s=str(v);
    if(c==="id")return '<a class="cw-id" href="'+link(x)+'">'+esc(x.id)+'</a>';
    if(c==="kind")return esc(nameOf(x.kind));
    if(c==="project")return '<span title="'+esc(s)+'">'+esc(projectName(x)||"Shared")+'</span>';
    if(!s)return '<span class="cw-empty">—</span>';
    return '<span title="'+esc(s.slice(0,600))+'">'+esc(s.length>180?s.slice(0,177)+"…":s)+'</span>';
  }
  function sheet(rows){
    const last=Math.max(0,Math.ceil(rows.length/PAGE)-1);page=Math.min(page,last);
    const part=rows.slice(page*PAGE,(page+1)*PAGE);
    return '<div class="cw-scroll" role="region" aria-label="Cross-register sheet" tabindex="0"><table class="cw-sheet">'+
      '<thead><tr>'+state.columns.map(c=>'<th scope="col"'+(state.sort===c?' aria-sort="'+(state.desc?'descending':'ascending')+'"':'')+'><button type="button" data-cw-sort="'+esc(c)+'">'+esc(labels.get(c)||c)+(state.sort===c?(state.desc?" ↓":" ↑"):"")+'</button></th>').join("")+
      '<th scope="col">Source</th></tr></thead><tbody>'+part.map(x=>'<tr'+dataRecord(x)+'>'+state.columns.map(c=>'<td>'+display(x,c)+'</td>').join("")+
      '<td>'+(owner(x)?'<a class="cw-edit" href="'+esc(owner(x))+'">'+(ownerOf(x.kind).select?'Open ':'Open register · ')+esc(ownerOf(x.kind).label)+'</a>':'<a href="'+link(x)+'">Inspect</a>')+' '+rawEdit(x)+'</td></tr>').join("")+
      '</tbody></table></div><div class="cw-pages"><button class="v-button" type="button" data-cw-page="-1" '+(page===0?'disabled':'')+'>Previous</button><span>'+number(rows.length?1+page*PAGE:0)+'–'+number(Math.min(rows.length,(page+1)*PAGE))+' of '+number(rows.length)+'</span><button class="v-button" type="button" data-cw-page="1" '+(page>=last?'disabled':'')+'>Next</button></div>';
  }
  function board(rows){
    const field=state.group, lanes=groups(rows,field);
    return '<div class="cw-board" role="region" aria-label="Cross-register board" tabindex="0">'+lanes.map(([k,rs])=>'<section class="cw-lane"><h2>'+esc(field==="kind"?nameOf(k):blank(k))+' <small>'+number(rs.length)+'</small></h2>'+
      rs.slice(0,showCards).map(x=>'<article class="cw-card"'+dataRecord(x)+'><p class="cw-meta">'+esc(nameOf(x.kind))+' · '+esc(x.id)+'</p><a class="cw-card-title" href="'+link(x)+'">'+esc(value(x,"title"))+'</a><p class="cw-meta">'+esc(projectName(x)||"Shared")+'</p>'+
       '<dl><div><dt>Status</dt><dd>'+esc(blank(value(x,"status")))+'</dd></div><div><dt>Owner</dt><dd>'+esc(blank(value(x,"owner")))+'</dd></div>'+(value(x,"due")?'<div><dt>Due</dt><dd>'+esc(value(x,"due"))+'</dd></div>':'')+'</dl>'+
       (owner(x)?'<a class="cw-edit" href="'+esc(owner(x))+'">'+(ownerOf(x.kind).select?'Open source ↗':'Open register ↗')+'</a>':'<a class="cw-edit" href="'+link(x)+'">Inspect →</a>')+'</article>').join("")+
      (rs.length>showCards?'<p class="cw-meta">'+number(rs.length-showCards)+' more in this lane</p>':'')+'</section>').join("")+'</div>'+
      (lanes.some(([,rs])=>rs.length>showCards)?'<button type="button" class="v-button" data-cw-more>Show more cards in each lane</button>':'');
  }
  function counts(rows){
    const p=pivot(rows), total=p.states.map((_,i)=>p.rows.reduce((n,r)=>n+r.counts[i],0));
    return '<p class="cw-meta">Counts of matching records by stored status / stage. Select a number to drill into the sheet.</p>'+
      '<div class="cw-scroll" role="region" aria-label="Count pivot" tabindex="0"><table class="cw-sheet cw-pivot"><thead><tr><th scope="col">Record type</th>'+p.states.map(k=>'<th scope="col">'+esc(blank(k))+'</th>').join("")+'<th scope="col">Total</th></tr></thead><tbody>'+
      p.rows.map(r=>'<tr><th scope="row">'+esc(nameOf(r.kind))+'</th>'+r.counts.map((n,i)=>'<td>'+(n?'<button type="button" data-cw-pivot-kind="'+esc(r.kind)+'" data-cw-pivot-status="'+esc(p.states[i]===""?"@unset":"v:"+p.states[i])+'" aria-label="'+esc(nameOf(r.kind)+", "+blank(p.states[i])+": "+n+" records")+'">'+number(n)+'</button>':"0")+'</td>').join("")+'<td>'+number(r.total)+'</td></tr>').join("")+
      '</tbody><tfoot><tr><th scope="row">Total</th>'+total.map(n=>'<td>'+number(n)+'</td>').join("")+'<td>'+number(rows.length)+'</td></tr></tfoot></table></div>';
  }
  function render(records) {
    if(all!==records){all=records;query=createRecordQuery(all);cols=columnsFor(all);labels=new Map(cols.map(c=>[c.id,c.label]));}
    state=normalizeState(state,cols.map(c=>c.id));
    if(state.project && state.project!=="@shared" && !all.some(x=>x.kind==="projects"&&x.id===state.project))state.project="";
    projectSelected?.(state.project);
    const rows=query.rows(state);
    root.innerHTML='<nav class="a-trail" aria-label="Where you are"><a href="#">All records</a> › Workbench</nav>'+
      '<div class="core-head"><div><p class="core-kicker">CROSS-REGISTER WORKSPACE</p><h1>CORE Workbench</h1><p class="a-small">Filter shared project records, or open their owning workspace.</p></div></div>'+
      filters()+toolbar(rows)+'<p class="cw-status" role="status">'+esc(message)+'</p>'+
      '<section class="cw-content">'+(!rows.length?'<div class="cw-no"><strong>No matching records</strong><p>Change filters or clear them to see the store.</p></div>':state.mode==="sheet"?sheet(rows):state.mode==="board"?board(rows):counts(rows))+'</section>';
    return rows;
  }
  function redraw(control,keepOpen=false){
    render(all);
    if(keepOpen){const outer=root.querySelector('.cw-view-options');if(outer)outer.open=true;const d=root.querySelector('.cw-column-menu');if(d)d.open=true}
    if(control){for(const e of root.querySelectorAll("button,select,input"))if(control(e)){for(let p=e.parentElement;p&&p!==root;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;e.focus({preventScroll:true});break}}
  }
  function changed(){page=0;showCards=CARDS;message=""}
  function submit(e){
    if(!active||e.target.id!=="cw-filter")return;
    e.preventDefault(); const fd=new FormData(e.target);
    for(const k of ["project","kind","status","owner","q","field","contains"])state[k]=String(fd.get(k)||"");
    changed();redraw(e=>e.matches("#cw-filter button[type=submit]"));
  }
  function change(e){
    if(!active)return;
    const t=e.target;
    if(t.matches("#cw-filter select")){
      if(t.name==="project"||t.name==="kind"){const f=t.form;f.elements.status.value="";f.elements.owner.value=""}
      const field=t.name; if(t.form.requestSubmit)t.form.requestSubmit();else submit({target:t.form,preventDefault(){}});
      root.querySelector('#cw-filter select[name="'+field+'"]')?.focus({preventScroll:true});
    } else if(t.matches("[data-cw-column]")){
      const c=t.dataset.cwColumn;
      if(c!=="id"){state.columns=t.checked?[...state.columns,c]:state.columns.filter(k=>k!==c);message="";redraw(e=>e.dataset.cwColumn===c,true)}
    } else if(t.id==="cw-group"){state.group=t.value;changed();redraw(e=>e.id==="cw-group")}
    else if(t.id==="cw-load"&&t.value!==""){
      const v=saved()[Number(t.value)];if(v){state=normalizeState(v.state,cols.map(c=>c.id));changed();message="Loaded “"+v.name+"”.";redraw(e=>e.id==="cw-load")}
    }
  }
  function click(e){
    if(!active)return;
    const b=e.target.closest("button");if(!b)return;
    const d=b.dataset;
    if("cwReset" in d){state={...state,project:"",kind:"",status:"",owner:"",q:"",field:"",contains:""};changed();redraw(e=>e.matches("[data-cw-reset]"))}
    else if(d.cwMode){state.mode=d.cwMode;changed();redraw(e=>e.dataset.cwMode===d.cwMode)}
    else if(d.cwSort){state.desc=state.sort===d.cwSort?!state.desc:false;state.sort=d.cwSort;page=0;redraw(e=>e.dataset.cwSort===d.cwSort)}
    else if(d.cwPage){page+=Number(d.cwPage);redraw(e=>e.dataset.cwPage===d.cwPage&&!e.disabled)}
    else if("cwMore" in d){showCards+=CARDS;redraw()}
    else if("cwDefault" in d){state.columns=DEFAULT_COLUMNS.slice();redraw(e=>e.matches("[data-cw-default]"),true)}
    else if(d.cwPivotKind){state.kind=d.cwPivotKind;state.status=d.cwPivotStatus;state.mode="sheet";changed();redraw(e=>e.dataset.cwMode==="sheet")}
    else if("cwSprout" in d){
      if(!state.project||state.project==="@shared"||!supportsKind(state.kind))return;
      const rows=query.rows(state),part=state.mode==="sheet"?rows.slice(page*PAGE,(page+1)*PAGE):rows.slice(0,100);
      const snapshotState={project:state.project,kind:state.kind,status:state.status,owner:state.owner,q:state.q,field:state.field,contains:state.contains,sort:state.sort,desc:state.desc,mode:state.mode,page:state.mode==="sheet"?page+1:1};
      b.disabled=true;openRecords({kind:state.kind,project:state.project,ids:part.map(x=>x.id),total:rows.length,note:"CORE Workbench "+JSON.stringify(snapshotState)}).catch(e=>{message=e.message;root.querySelector(".cw-status").textContent="Sprout: "+message;reportError(e)}).finally(()=>{b.disabled=false});
    }else if("cwCsv" in d){
      const rows=query.rows(state), blob=new Blob(["\uFEFF"+csv(rows,state.columns,labels)],{type:"text/csv;charset=utf-8"});
      const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="taskiap-core-workbench.csv";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
      message="Exported "+number(rows.length)+" matching records, using selected columns.";root.querySelector(".cw-status").textContent=message;
    } else if("cwSave" in d){
      const name=prompt("Name this browser-local view (filters, layout and columns).","My view")?.trim().slice(0,80);
      if(!name)return; const prev=saved().filter(v=>v.name!==name);
      message=keep([{name,state:normalizeState(state,cols.map(c=>c.id))},...prev].slice(0,20))?"Saved “"+name+"” in this browser.":"Could not save this view.";redraw(e=>e.matches("[data-cw-save]"));
    } else if("cwForget" in d){
      const list=saved(), name=prompt("Name of the saved view to forget:",list[0]?.name);
      if(!name||!list.some(v=>v.name===name))return;
      message=keep(list.filter(v=>v.name!==name))?"Forgot view “"+name+"”.":"Could not remove this view.";redraw(e=>e.matches("[data-cw-save]"));
    }
  }
  return {render,enter,leave,submit,change,click,isActive:()=>active};
}
