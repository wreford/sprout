import {fieldMessages} from '../host/field-events.js';
// Shared browser store, same as CORE. Only the standard empty-store demo bootstrap may write;
// every editing action opens its owning app. The generated shift draft is not issued or persisted.
import * as St from "../host/store.js";
import { seedRows, past, PROJECT } from "../demo/demo.js";
import { TODAY } from "../demo/data.js";
import { fdate } from "../../engine/time.js";
import { handoff, reportText, sourceHref, validDay } from "./handoff-model.js";
const $=s=>document.querySelector(s), enc=encodeURIComponent;
const esc=s=>String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
const title=r=>r.title||r.name||r.id;
const params=new URLSearchParams(location.search);
let state={project:params.get("project")||PROJECT,day:validDay(params.get("day"))?params.get("day"):TODAY,meeting:params.get("meeting")||"",query:params.get("q")||"",mode:params.get("view")==="report"?"report":"board"};
let db=null,model=null,projects=[],generation=0,reloadTimer=0,notes=new Map();
const status=t=>$("#status").textContent=t;
const projectTitle=()=>state.project==="ALL"?"All projects":title(projects.find(p=>p.id===state.project)||{id:state.project});
const contextKey=()=>[state.project,state.day,state.meeting].join("\u0000");
const putURL=()=>{const p=new URLSearchParams({project:state.project,day:state.day,view:state.mode});if(state.meeting)p.set("meeting",state.meeting);if(state.query)p.set("q",state.query);history.replaceState(null,"","?"+p.toString())};
const opt=(id,label,on)=>`<option value="${esc(id)}"${on?" selected":""}>${esc(label)}</option>`;
function projectControl(){ const sel=$("#project");sel.innerHTML=opt("ALL","All projects",state.project==="ALL")+projects.map(r=>opt(r.id,title(r),r.id===state.project)).join(""); }
function meetingControl(){const sel=$("#meeting"),ms=(db?.meetings||[]).slice().sort((a,b)=>String(b.on||"").localeCompare(String(a.on||"")));
 sel.innerHTML=opt("","All sources",!state.meeting)+ms.map(r=>opt(r.id,`${r.on?fdate(r.on)+" · ":""}${title(r)}`,r.id===state.meeting)).join("");
 if(state.meeting&&!ms.some(r=>r.id===state.meeting)){sel.insertAdjacentHTML("beforeend",opt(state.meeting,`Missing source · ${state.meeting}`,true));}
}
const asRows=rs=>rs.map(x=>{let r;try{r=JSON.parse(x.data)}catch{}return r&&typeof r==="object"?r:null}).filter(Boolean);
async function bootstrap(){
 if(!(await St.query("select 1 from records limit 1")).length){const seed=seedRows({}); St.seed(seed,past(seed)); await St.idle();}
 const list=asRows(await St.query("select data from records where kind='projects' order by pos"));
 projects=list.filter(r=>r.id&&!r.removed);
 if(state.project!=="ALL"&&!projects.some(p=>p.id===state.project))state.project=projects.some(p=>p.id===PROJECT)?PROJECT:projects[0]?.id||"ALL";
 projectControl(); $("#day").value=state.day; $("#search").value=state.query;
}
async function read(){
 const g=++generation,p=state.project,d=state.day;
 status("Reading current records…"); $("#boardTab").disabled=true;$("#reportTab").disabled=true;
 model=null;$("#pane").innerHTML="";$("#manual").hidden=true;$("#copyfallback").hidden=true;
 try{
  const bind=[p,p], scope="(?='ALL' or json_extract(data,'$.project')=?)";
  const [am,fd,src,messages]=await Promise.all([
    St.query("select kind,data from records where kind in ('actions','meetings') and "+scope+" order by kind,pos",bind),
    St.query("select kind,data from records where kind in ('field-reports','daily') and "+scope+" and (kind='field-reports' or substr(coalesce(json_extract(data,'$.at'),json_extract(data,'$.on'),json_extract(data,'$.date')),1,10)=?) order by kind,pos",[...bind,d]),
    St.query("select kind,id,coalesce(json_extract(data,'$.title'),json_extract(data,'$.name'),id) as title from records where id in (select json_extract(data,'$.from') from records where kind='actions' and "+scope+")",bind),
    fieldMessages(St,p)
  ]);
  if(g!==generation)return;
  db={actions:asRows(am.filter(x=>x.kind==="actions")),meetings:asRows(am.filter(x=>x.kind==="meetings")),"field-reports":asRows(fd.filter(x=>x.kind==="field-reports")),daily:asRows(fd.filter(x=>x.kind==="daily")),sources:src,messages};
  meetingControl();status(St.lasting?"Current project records · read-only view":"Current records in this tab · store persistence is limited");render();putURL();
 }catch(e){if(g!==generation)return;status("Could not open the project records. Try again.");$("#pane").innerHTML='<button id="retry" type="button">Retry</button>';$("#retry").onclick=read;console.error(e)}
 finally{if(g===generation){$("#boardTab").disabled=false;$("#reportTab").disabled=false}}
}
const dueLabel={overdue:"Overdue",today:"Due today",later:"Upcoming",undated:"No due date"};
const sourceLabel=kind=>({"field-reports":"Field observation",meetings:"Meeting minutes",daily:"Daily report",punch:"Deficiency",safety:"Safety observation",rfis:"RFI",actions:"Action",requirements:"Requirement","round-plans":"Walkdown"})[kind]||"Source record";
const source=r=>r.from?(r.source? `<p class="source src">Source <a href="${esc(sourceHref(r.source.kind,r.source.id))}">${esc(r.source.title||r.from)}</a> <span class="reference-id">${esc(r.from)}</span></p>`:`<p class="source">Source ${esc(r.from)} · record unavailable</p>`):'<p class="source">No source recorded</p>';
const due=r=>r.status==="Done"?'<span class="badge done">Done</span>':`<span class="badge ${r.dueClass}">${esc(dueLabel[r.dueClass])}</span>`;
const cardSource=r=>r.from?(r.source?`<a class="source-link" href="${esc(sourceHref(r.source.kind,r.source.id))}" aria-label="Open source: ${esc(r.source.title||r.from)}" title="${esc(r.source.title||r.from)}">${esc(sourceLabel(r.source.kind))} <span aria-hidden="true">›</span></a>`:'<span class="source unavailable">Source unavailable</span>'):'<span class="source unavailable">No source</span>';
const card=r=>`<article class="card ${r.status==="Open"?r.dueClass:""}" data-action-id="${esc(r.id)}"><a class="cardtitle" href="actions.html?show=${enc(r.id)}"><span>${esc(title(r))}</span><span aria-hidden="true">›</span></a><div class="cardmeta"><span>${esc(r.owner||"No owner")}</span><span aria-hidden="true">·</span><span>${r.due?esc(fdate(r.due)):"No due date"}</span>${due(r)}</div><div class="cardrefs">${cardSource(r)}<details class="card-details"><summary>References</summary><div class="reference-details"><p>Action ID: <code>${esc(r.id)}</code></p>${r.from?`<p>Source: ${esc(r.source?.title||r.from)}</p><p>Source ID: <code>${esc(r.from)}</code></p>`:''}</div></details></div></article>`;
const empty=t=>`<p class="empty">${esc(t)}</p>`;
const perPage=40,lanePages=new Map();
const lane=(name,rows,note)=>{
 const count=Math.max(1,Math.ceil(rows.length/perPage)),page=Math.min(lanePages.get(name)||0,count-1);lanePages.set(name,page);
 const from=page*perPage,to=Math.min(from+perPage,rows.length);
 const pagination=count>1?`<div class="lane-pages"><button type="button" data-lane="${esc(name)}" data-page="${page-1}" ${page===0?"disabled":""} aria-label="Previous ${esc(name)} actions">‹</button><span>${from+1}–${to} of ${rows.length}</span><button type="button" data-lane="${esc(name)}" data-page="${page+1}" ${page===count-1?"disabled":""} aria-label="Next ${esc(name)} actions">›</button></div>`:"";
 return `<section class="lane" data-lane-name="${esc(name)}"><header class="lane-head"><h2>${esc(name)} <span>${rows.length}</span></h2><small>${esc(note)}</small></header>${pagination}${rows.length?rows.slice(from,to).map(card).join(""):empty("No actions in this lane.")}${pagination}</section>`;
};
const board=m=>`<div class="stats"><span>${m.open.length} open</span><span class="late">${m.overdue.length} overdue</span><span>${m.dueToday.length} due today</span><span>${m.done.length} done</span><span>${m.actions.length} of ${m.total} match filters</span></div><div class="board">${lane("Open",m.open,"Due order")}${lane("Done",m.done,"Current status")}${m.other.length?lane("Other status",m.other,"Not classified as Open/Done"):""}</div><p class="sub">Open an action to edit it in the Action log. This view does not change status.</p>`;
const row=r=>`<li><a href="actions.html?show=${enc(r.id)}">${esc(title(r))}</a><p class="meta">${esc(r.id)} · ${esc(r.owner||"No owner")} · Due ${esc(r.due?fdate(r.due):"not set")} · ${esc(r.status||"No status")}</p>${source(r)}</li>`;
const list=(label,rs,fn=row)=>`<section><h3>${esc(label)} <span class="badge">${rs.length}</span></h3>${rs.length?`<ul>${rs.map(fn).join("")}</ul>`:empty("None in view.")}</section>`;
const record=(r,kind,details)=>`<li><a href="${esc(sourceHref(kind,r.id))}">${esc(title(r))}</a><p class="meta">${esc(r.id)} · ${esc(details)}</p></li>`;
function daily(r){
 const work=r.work||"No work entered",delays=Array.isArray(r.delays)?r.delays:[];
 return `<li><a href="${esc(sourceHref("daily",r.id))}">Daily report · revision ${esc(r.rev??0)}</a><p class="meta">${esc(r.id)} · ${esc(r.status||"Status not set")}</p><b>Work:</b> ${esc(work)}${delays.length?`<p><b>Reported delays</b></p><ul>${delays.map(d=>`<li>${esc(d.what||d)} · ${esc(d.cause||"Cause not entered")}</li>`).join("")}</ul>`:""}</li>`;
}
function report(m){
 return `<div class="draft-head"><div><h2>Shift briefing <span class="badge">DRAFT</span></h2><p class="sub">${esc(projectTitle())} · ${esc(fdate(m.day))}</p></div><div class="jump"><button class="primary" id="copyDraft">Copy draft</button><button id="printDraft">Print</button></div></div><div class="draft"><p class="sub">Generated from current records. No approval, issue or work-release action is performed.${m.meeting?" Meeting filter applies to actions only. Field and daily records remain project-wide.":""}${m.query?" Search applies to actions only.":""}</p>${list("Overdue actions",m.overdue)}${list("Due on report date",m.dueToday)}${list("Due later",m.later)}${list("Missing due date",m.undated)}${list("Done · current status, completion date not established",m.done)}${m.other.length?list("Other status",m.other):""}${list("Meetings on report date",m.dayMeetings,r=>record(r,"meetings",r.status||"Status not set"))}${list("Field observations on report date",m.observations,r=>record(r,"field-reports",[r.type||"Unclassified",r.location||"",r.by||""].filter(Boolean).join(" · ")))}<section><h3>Daily site report · latest saved revision</h3>${m.daily.length?`<ul>${m.daily.map(daily).join("")}</ul>`:empty("No saved daily report for this date.")}</section></div>`;
}
function render(){
 $("#projectTitle").textContent=projectTitle()+" · "+fdate(state.day);$("#app").dataset.mode=state.mode;$("#boardTab").setAttribute("aria-pressed",String(state.mode==="board"));$("#reportTab").setAttribute("aria-pressed",String(state.mode==="report"));
 if(!db)return;
 model=handoff(db,state);$("#pane").innerHTML=state.mode==="board"?board(model):report(model);$("#manual").hidden=state.mode!=="report";$("#copyfallback").hidden=true;
 if(state.mode==="report"){
  $("#copyDraft").onclick=async()=>{const draft=reportText(model,projectTitle(),$("#manualNote").value);try{await navigator.clipboard.writeText(draft);status("Draft copied. Nothing was issued.")}catch{const a=$("#copyfallback");a.hidden=false;a.value=draft;a.focus();a.select();status("Select and copy the draft text.")}};
  $("#printDraft").onclick=()=>window.print();
 }
}
function switchContext(){lanePages.clear();notes.set(contextKey(),$("#manualNote").value);state.project=$("#project").value;state.day=$("#day").value;state.meeting=$("#meeting").value;$("#manualNote").value=notes.get(contextKey())||""}
$("#project").onchange=()=>{lanePages.clear();notes.set(contextKey(),$("#manualNote").value);state.project=$("#project").value;state.meeting="";$("#manualNote").value=notes.get(contextKey())||"";read()};
$("#day").onchange=()=>{if(validDay($("#day").value)){switchContext();read()}else $("#day").value=state.day};
$("#meeting").onchange=()=>{switchContext();render();putURL()};
$("#search").oninput=()=>{lanePages.clear();state.query=$("#search").value;if(db&&model){render();putURL()}};
$("#filter-toggle").onclick=()=>{const open=$("#app").dataset.filters!=="open";$("#app").dataset.filters=open?"open":"closed";$("#filter-toggle").setAttribute("aria-expanded",String(open));$("#filter-toggle").textContent=open?"Hide filters":"Filters";};
$("#pane").addEventListener("click",e=>{const b=e.target.closest("button[data-lane][data-page]");if(!b||b.disabled)return;const laneName=b.dataset.lane;lanePages.set(laneName,Number(b.dataset.page));render();const lane=[...document.querySelectorAll("[data-lane-name]")].find(x=>x.dataset.laneName===laneName);if(lane){lane.scrollIntoView({block:"start"});lane.querySelector(".lane-pages button:not(:disabled)")?.focus({preventScroll:true});}});
$("#boardTab").onclick=()=>{state.mode="board";render();putURL()};
$("#reportTab").onclick=()=>{state.mode="report";render();putURL()};
St.heard(kinds=>{if(!kinds.length||kinds.some(k=>["actions","meetings","field-reports","messages","daily","projects","round-plans"].includes(k))){clearTimeout(reloadTimer);reloadTimer=setTimeout(read,120)}});
addEventListener("pageshow",e=>{if(e.persisted&&db)read()});
addEventListener("focus",()=>{if(db){clearTimeout(reloadTimer);reloadTimer=setTimeout(read,150)}});
bootstrap().then(read,e=>{status("Unable to open the shared project store.");console.error(e)});
