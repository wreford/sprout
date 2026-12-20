const events=[
 {id:"OBS-051",time:"07:16",kind:"Field observation",title:"Access route crosses the diversion work area",by:"Mira Chen · field coordinator",note:"Verified in the demo by the field lead at 07:28.",quote:"The east access shown on the handoff sketch crosses the temporary utility diversion boundary. Keep it closed pending a utility walkdown."},
 {id:"MIN-014",time:"13:40",kind:"PCC meeting minutes",title:"Next-shift access plan agreed",by:"Priya Raman · PCC chair",note:"Minutes marked verified in the demo at 14:10. The east route stays closed; the west route is for deliveries only.",quote:"Walk the diversion boundary with the utilities lead. Brief the temporary delivery route. Update the access sketch after the walkdown is confirmed.",assignments:[
    {id:"ACT-081",title:"Walk the diversion boundary",owner:"Ines Okafor · utilities lead",due:"20 Apr · day shift"},
    {id:"ACT-082",title:"Brief the west delivery route",owner:"Dave Singh · foreperson",due:"19 Apr · day shift"},
    {id:"ACT-083",title:"Update the access sketch",owner:"Mira Chen · field coordinator",due:"20 Apr · day shift",after:"ACT-081"}
 ]},
 {id:"LOG-018",time:"15:35",kind:"Shift event",title:"West delivery route briefed",completed:"ACT-082",by:"Dave Singh · foreperson",note:"Crew briefing confirmed by the field coordinator at 15:46.",quote:"Delivery leads acknowledged the west route. No change to the east access restriction."}
];
// The board comes from the minutes' structured assignments; the verified log supplies initial completion.
const seed=events.flatMap(e=>(e.assignments||[]).map(a=>{
 const log=events.find(x=>x.completed===a.id);
 return {...a,source:e.id,evidence:log?.id,status:log?"Done":"To do"};
}));
const states=["To do","In progress","Done"],key="taskiap.demo.shift.v1";
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const read=()=>{try{return JSON.parse(localStorage.getItem(key))||{}}catch{return{}}};
const initial=read();let picks=initial.picks??{},signoff=initial.signoff??null,selected="MIN-014",view="board";
const list=()=>seed.map(a=>({...a,status:states.includes(picks[a.id])?picks[a.id]:a.status}));
const say=text=>{$("#notice").textContent=text};
const save=()=>{try{localStorage.setItem(key,JSON.stringify({picks,signoff}))}catch{}};
const button=id=>`<button type="button" class="src-link" data-source="${id}">${id}</button>`;
const condition=a=>a.after&&list().find(b=>b.id===a.after)?.status!=="Done";
function sources(){
 $("#sources").innerHTML=events.map(e=>`<button type="button" class="source-button" data-source="${e.id}" aria-pressed="${selected===e.id}"><small>${e.time} · ${e.kind}</small><strong>${e.title}</strong></button>`).join("");
 const e=events.find(e=>e.id===selected);
 $("#source-detail").innerHTML=`<span class="eyebrow">${e.id} · Verified in demo</span><h3>${e.by}</h3><p>${e.note}</p><blockquote>${e.quote}</blockquote>`;
}
function ticket(a){
 return `<article class="ticket"><span class="eyebrow">${a.id}</span><h4>${a.title}</h4><dl><dt>Owner</dt><dd>${a.owner}</dd><dt>Due</dt><dd>${a.due}</dd></dl><div>${button(a.source)}${a.evidence?" "+button(a.evidence):""}</div>${condition(a)?`<p class="empty warn">Waits for ${a.after}</p>`:""}<select data-action="${a.id}" aria-label="Status: ${a.title}">${states.map(s=>`<option${s===a.status?" selected":""}${s!=="To do"&&condition(a)?" disabled":""}>${s}</option>`).join("")}</select></article>`;
}
function board(actions){
 const remaining=actions.filter(a=>a.status!=="Done").length;
 return `<header class="work-head"><div><div class="eyebrow">FROM PCC MINUTES · ${button("MIN-014")}</div><h2>Next-shift actions</h2><p>Each action keeps its source, owner and due shift.</p></div><span class="tokens">${remaining} OPEN / ${actions.length} TOTAL</span></header><div class="lanes">${states.map(s=>{const group=actions.filter(a=>a.status===s);return `<section class="lane" data-lane="${s}"><h3>${s}<span>${group.length}</span></h3>${group.length?group.map(ticket).join(""):'<p class="empty">No actions</p>'}</section>`}).join("")}</div>`;
}
function report(actions){
 const pending=actions.filter(a=>a.status!=="Done"),done=actions.filter(a=>a.status==="Done");
 return `<header class="work-head"><div><div class="eyebrow">AUTO-COMPILED · 19 APR 2027</div><h2>Day shift report</h2><p>Built from three verified demo events and the current action board.</p></div><span class="tokens ${signoff?"approved":"draft"}">${signoff?"APPROVED LOCALLY":"DRAFT · HUMAN REVIEW REQUIRED"}</span></header>
 <div class="report"><section><h3>Access constraint</h3><p>East access remains closed pending review of the diversion boundary. West access is for deliveries only. ${button("OBS-051")} ${button("MIN-014")}</p></section>
 <section><h3>Verified progress this shift</h3><p>Delivery leads acknowledged the west route at 15:35. ${button("LOG-018")}</p></section>
 <section><h3>Actions marked done (${done.length})</h3>${done.length?`<ul>${done.map(a=>`<li>${a.title} · ${a.owner} ${button(a.source)} ${a.evidence?button(a.evidence):'<span class="warn">· completion not independently verified</span>'}</li>`).join("")}</ul>`:"<p>None marked done.</p>"}</section>
 <section><h3>Carry forward (${pending.length})</h3>${pending.length?`<ul>${pending.map(a=>`<li><b>${a.title}</b> · ${a.owner} · ${a.due}${condition(a)?` · waits for ${a.after}`:""} ${button(a.source)}</li>`).join("")}</ul>`:"<p>No open actions. This does not clear the east access restriction.</p>"}</section>
 ${signoff?`<div class="approval"><div><strong>Approved by ${esc(signoff.name)}</strong><p>Saved in this browser only. Nothing was sent.</p></div><button type="button" class="primary" data-reopen>Reopen draft</button></div>`:`<form class="approval"><label>Reviewer name<input name="reviewer" placeholder="e.g. Priya Raman" maxlength="80" required></label><button type="submit" class="primary">Approve locally</button><p>Approval is a demo sign-off. Nothing is sent.</p></form>`}</div>`;
}
function draw(focus){
 const actions=list();
 $("#work").innerHTML=view==="board"?board(actions):report(actions);
 $("#board-badge").textContent=actions.filter(a=>a.status!=="Done").length+" OPEN";
 $("#report-badge").textContent=signoff?"APPROVED":"DRAFT";
 document.querySelectorAll("[data-view]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.view===view)));
 sources();
 if(focus) $("#work").querySelector(`[data-action="${focus}"]`)?.focus();
}
document.addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b)return;
 if(b.dataset.view){view=b.dataset.view;draw()}
 if(b.dataset.source){selected=b.dataset.source;sources();$("#source-detail").focus();say("Showing source "+selected)}
 if(b.hasAttribute("data-reopen")){signoff=null;save();draw();$("#work input")?.focus();say("Draft reopened.")}
 if(b.hasAttribute("data-reset")){picks={};signoff=null;selected="MIN-014";view="board";save();draw();say("Demo reset.")}
});
$("#work").addEventListener("change",e=>{
 const a=list().find(a=>a.id===e.target.dataset.action),next=e.target.value;if(!a||!states.includes(next)||next===a.status)return;
 if(condition(a)&&next!=="To do"){draw(a.id);return}
 if(next!=="Done"&&list().some(b=>b.after===a.id&&b.status!=="To do")){draw(a.id);say("Return dependent actions to To do before reopening this action.");return}
 const wasApproved=!!signoff;picks[a.id]=next;signoff=null;save();draw(a.id);
 say(a.id+" moved to "+next+"."+ (wasApproved?" Report approval reset; review the updated draft.":""));
});
$("#work").addEventListener("submit",e=>{
 e.preventDefault();const name=String(new FormData(e.target).get("reviewer")||"").trim();
 if(!name){say("Enter a reviewer name.");return}
 signoff={name};save();draw();$("#work [data-reopen]")?.focus();say("Shift report approved locally. Nothing was sent.");
});
draw();
