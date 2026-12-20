// Procedures (SOPs), in 2.0 (1.0's workspace/#/sops): the company's procedures, each with its purpose, scope, roles,
// steps, checks, records and references; who approved the current revision to run on its own; who has read it; its
// runs and what each step said; and what it proposed, which waits in Changes waiting for a person (AI and procedures
// propose, people apply). Read-only: a procedure's automated steps are programs in the older Sprout (1.0's
// workspace/sop-run.js loads 1.0's language), which nothing under 2/ may load, so they run in 1.0 and are shown here as text.
// The records are 1.0's own sops, read from the shared store; a procedure 1.0 has not opened yet has its text from
// workspace/sop-docs.js (plain data). Plain JavaScript: no Sprout runs here.
import * as St from "../host/store.js";
import { fdate } from "../../engine/time.js";
import { seedRows, past } from "../demo/demo.js";
import { TODAY } from "../demo/data.js";
import { SOP_DOCS } from "../demo/sop-docs.js";

const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const fd = v => /^\d{4}-\d\d-\d\d/.test(String(v || "")) ? fdate(String(v).slice(0, 10)) : esc(v || "");
const SECTIONS = [["purpose", "Purpose"], ["scope", "Scope"], ["roles", "Who does what"], ["steps", "Steps"], ["checks", "Checks"], ["records", "Records kept"], ["references", "References"]];
const KIND = { sprout: "Automated check", core: "CORE action", hook: "API hook" };
const WHEN = (w) => { if (!w) return ""; const [t, app] = String(w).split(":"), a = app ? ` ${app}` : "";
  return t === "always" ? "kept current, after every change" : t === "daily" ? "every day" : t === "opened" ? `when${a || " an app"} opens` : t === "added" ? `when a record is added${a ? " to" + a : ""}` : t === "changed" ? `when a record is changed${a ? " in" + a : ""}` : t + a; };
const STATE = { waiting: "Waiting for a person", applied: "Applied", dropped: "Turned down", undone: "Undone" };
const approved = r => !!(r.approved && r.approved.rev === r.rev);
const docOf = r => r.doc || SOP_DOCS[r.id] || {};

const hashId=()=>{try{return decodeURIComponent(location.hash.slice(1))}catch{return ""}};
let list = [], proposals = [], sel = hashId() || new URLSearchParams(location.search).get("show") || "";

function stepHtml(s, r) {
  const run = s.run;
  const auto = run && run.kind !== "hook" && run.when;
  const gate = !run ? "Person performs this step" : run.kind === "hook" ? "Person sends this from Changes waiting" : run.propose ? "Proposal · a person applies the change" : auto ? (approved(r) ? "Automatic · current revision authorized" : "Blocked · owner approval needed") : "Runs when started in Workspace";
  return `<li><span class="p-gate${auto && !approved(r) ? " p-bad" : ""}">${esc(gate)}</span><b>${esc(s.title)}.</b> ${esc(s.text)}${s.record ? `<small class="p-mut"> Record: ${esc(s.record)}</small>` : ""}
    ${run ? `<div class="p-run"><span class="v-chip">${esc(KIND[run.kind] || run.kind)}</span>${auto ? ` <span class="v-chip" title="${approved(r) ? "Runs on its own" : "Waits for the owner's approval to run on its own"}">⟳ ${esc(WHEN(run.when))}${run.only ? ", if its condition holds" : ""}${approved(r) ? "" : ", once approved"}</span>` : ""}
      ${run.kind === "core" ? `<p class="p-small">${run.propose ? "Proposes" : run.action === "open" ? "Opens" : "Adds"} a record in ${esc(run.app)}${run.propose ? ": it waits in Changes waiting for a person" : ""}.</p>` : ""}
      ${run.kind === "hook" ? `<p class="p-small">Calls ${esc((run.method || "POST").toUpperCase())} ${esc(run.url)}: never on its own; a person sends it from Changes waiting.</p>` : ""}
      ${r.auto && r.auto[s.title] ? `<p class="p-small">Last on its own, ${esc(r.auto[s.title].trigger)}: <span class="${r.auto[s.title].ok === false ? "p-bad" : ""}">${esc(r.auto[s.title].said)}</span></p>` : ""}</div>` : ""}</li>`;
}
function sectionHtml(k, v, r) {
  if (v == null || (Array.isArray(v) && !v.length) || v === "") return "";
  const body = k === "purpose" || k === "scope" ? `<p>${esc(v)}</p>`
    : k === "roles" ? `<dl class="p-dl">${v.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join("")}</dl>`
    : k === "steps" ? `<ol class="p-steps">${v.map(s => stepHtml(s, r)).join("")}</ol>`
    : k === "references" ? `<ul>${v.map(([a, b]) => `<li><b>${esc(a)}</b>${b ? ` · ${esc(b)}` : ""}</li>`).join("")}</ul>`
    : `<ul>${v.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
  return `<section class="p-sec" id="proc-${k}"><h3>${SECTIONS.find(s => s[0] === k)[1]}</h3>${body}</section>`;
}

function draw() {
  if (!list.length) { $("#app").innerHTML = `<h1>PROCS</h1><p class="p-mut">No procedures in the store.</p>`; return; }
  const missing=sel&&!list.some(r => r.id === sel)?sel:"";
  if (!list.some(r => r.id === sel)) sel = list[0].id;
  const r = list.find(x => x.id === sel), d = docOf(r), runs = r.runs || [], acks = r.acks || [], ideas = (r.ideas || []).filter(i => !i.closed);
  const trig = (d.steps || []).filter(s => s.run && s.run.kind !== "hook" && s.run.when);
  const readNow = acks.filter(a => a.rev === r.rev), props = proposals.filter(k => k.by && k.by.sop === r.id).reverse();
  const overdue = r.review && r.review < TODAY;
  $("#app").innerHTML = `<header class="p-mast"><div><span class="p-kicker">CONTROLLED PROCEDURES</span><h1>PROCS</h1><p class="p-lede">The current revision, who does each step, and what needs human approval.</p></div><a class="v-button" href="waiting.html">Changes waiting</a></header>
    ${missing ? `<p role="alert" class="p-bad">Procedure ${esc(missing)} was not found; showing the first available procedure.</p>` : ""}
    <p class="p-mode"><b>Read-only here.</b> Run procedures and manage authorizations in <a href="/workspace/#/sops">Workspace</a>. A person still applies any proposed change.</p>
    <label class="p-pick"><span>Procedure</span><select id="pick" class="v-pick">${list.map(x => `<option value="${esc(x.id)}"${x.id === sel ? " selected" : ""}>${esc(x.id)}: ${esc(x.title)}</option>`).join("")}</select></label>
    <div class="p-lib"><nav class="p-nav" aria-label="Procedures">${list.map(x => `<button data-pick="${esc(x.id)}"${x.id === sel ? ` class="on" aria-current="true"` : ""}><span>${esc(x.title)}</span><small>${x.review && x.review < TODAY ? `<span class="p-bad">review overdue</span>` : `rev ${esc(x.rev)}`}</small></button>`).join("")}</nav>
    <div class="p-main">
      <article class="p-card">
        <header class="p-doc">
          <p class="p-kicker">${esc(r.id)} · REV ${esc(r.rev)} · ${r.project ? esc(r.project) : "COMPANY-WIDE"}</p>
          <h2 id="proc-title" tabindex="-1">${esc(r.title)}</h2>
          <dl class="p-identity"><div><dt>Owner</dt><dd>${esc(r.owner || "Not assigned")}</dd></div><div><dt>In effect</dt><dd>${fd(r.effective) || "Not set"}</dd></div><div><dt>${overdue ? "Review overdue since" : "Next review"}</dt><dd class="${overdue ? "p-bad" : ""}">${fd(r.review) || "Not set"}</dd></div><div><dt>Phase</dt><dd>${esc(r.phase || "Not set")}</dd></div></dl>
        </header>
        <section class="p-approve"><h3>Automation authorization</h3><p>${!trig.length ? "No automatic triggers are configured for this revision." : approved(r) ? `<b>Current revision authorized.</b> Approved by ${esc(r.approved.by)} on ${fd(r.approved.on)}${r.approved.demo ? " (demo approval)" : ""}.` : `<b>Current revision not authorized.</b> ${trig.length} triggered step${trig.length === 1 ? "" : "s"} cannot run automatically until the procedure owner approves.`}</p><p>External requests and proposed changes still need a person in <a href="waiting.html">Changes waiting</a>.</p></section>
        <nav class="p-jumps" aria-label="In this procedure">${(d.steps || []).length ? `<button type="button" data-jump="proc-steps">Steps (${d.steps.length})</button>` : ""}${(d.checks || []).length ? `<button type="button" data-jump="proc-checks">Checks</button>` : ""}<button type="button" data-jump="proc-proposals">Proposals (${props.length})</button><button type="button" data-jump="proc-history">Run history (${runs.length})</button></nav>
        ${SECTIONS.map(([k]) => sectionHtml(k, d[k], r)).join("")}
      </article>
      <section class="p-card" id="proc-proposals"><h3>What it proposed${props.length ? ` (${props.length})` : ""}</h3>
        ${props.length ? `<ul class="p-list">${props.slice(0, 12).map(k => `<li><b>${esc(STATE[k.state] || k.state)}</b> · ${fd(k.at)} · ${esc(k.title || k.kind)}${k.by.rev ? ` <span class="p-mut">(rev ${esc(k.by.rev)})</span>` : ""}</li>`).join("")}</ul><p><a class="v-button" href="waiting.html">Changes waiting</a></p>` : `<p class="p-mut">Nothing proposed yet. A step that adds a record or calls another system proposes it; a person applies it in <a href="waiting.html">Changes waiting</a>.</p>`}</section>
      <section class="p-card" id="proc-history"><h3>Run history${runs.length ? ` (${runs.length})` : ""}</h3>
        ${runs.length ? `<ul class="p-list">${runs.slice(-10).reverse().map(x => `<li>${fd(x.on)} · ${esc(x.who)}${x.trigger ? `, ${esc(x.trigger)}` : ""}: ${x.steps ? x.steps.map(s => `“${esc(s.step)}” <span class="${s.ok === false ? "p-bad" : ""}">${esc(s.said || "")}</span>`).join("; ") : `${esc(x.done)} of ${esc(x.of)} checks${x.done < x.of ? ` <span class="p-bad">${x.of - x.done} not done</span>` : ""}`}</li>`).join("")}</ul>` : `<p class="p-mut">No runs recorded yet.</p>`}</section>
      <section class="p-card"><h3>Read and understood</h3>
        <p>${readNow.length ? readNow.map(a => `<span class="v-chip">${esc(a.who)} · ${fd(a.on)}</span>`).join(" ") : `<span class="p-mut">Nobody has acknowledged revision ${esc(r.rev)} yet.</span>`}</p></section>
      ${ideas.length ? `<section class="p-card"><h3>Suggestions (${ideas.length})</h3><ul class="p-list">${ideas.map(i => `<li>${esc(i.text)} <span class="p-mut">${esc(i.who)} · ${fd(i.on)}</span></li>`).join("")}</ul></section>` : ""}
      ${(d.changes || []).length ? `<section class="p-card"><h3>Revisions</h3><ul class="p-list">${[...d.changes].reverse().map(c => `<li><b>Rev ${esc(c.rev)}</b> · ${fd(c.date)} · ${esc(c.by)}: ${esc(c.what)}</li>`).join("")}</ul></section>` : ""}
    </div></div>`;
}
const pick = id => { sel = id; history.replaceState(null, "", "#" + encodeURIComponent(id)); draw(); };
$("#app").addEventListener("change", e => { if (e.target.id === "pick") pick(e.target.value); });
$("#app").addEventListener("click", e => { const b = e.target.closest("[data-pick]"); if (b) { pick(b.dataset.pick); $("#proc-title")?.focus({ preventScroll: true }); return; }
  const jump = e.target.closest("[data-jump]"), target = jump && document.getElementById(jump.dataset.jump);
  if (target) { target.tabIndex = -1; target.focus({ preventScroll: true }); target.scrollIntoView({ block: "start" }); } });
window.addEventListener("hashchange", () => { const id = hashId(); if (id && id !== sel) { sel = id; if (list.length) draw(); } });

// 1.0's procedures and the store's proposals, read from the shared store (the demonstration seeded once, as 2.0's host does, where nothing is kept yet)
async function read() {
  if (!(await St.query("select 1 from records where kind = 'meta' limit 1")).length) { const rows = seedRows({}); St.seed(rows, past(rows)); await St.idle(); }
  list = ((await St.list("sops")) || []).sort((a, b) => a.id.localeCompare(b.id)); proposals = (await St.list("proposals")) || [];
}
St.heard(kinds => { if (kinds.includes("sops") || kinds.includes("proposals")) read().then(draw); });   // a procedure changed, or a proposal made or settled, in another tab
read().then(draw, e => { $("#app").innerHTML = `<h1>PROCS</h1><p class="p-bad">The store didn't open: ${esc(e.message || e)}</p>`; });
