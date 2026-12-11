// Procedures (SOPs), in 2.0 (1.0's workspace/#/sops): the company's procedures, each with its purpose, scope, roles,
// steps, checks, records and references; who approved the current revision to run on its own; who has read it; its
// runs and what each step said; and what it proposed, which waits in Changes waiting for a person (AI and procedures
// propose, people apply). Read-only: a procedure's automated steps are programs in the older Sprout (1.0's
// workspace/sop-run.js loads 1.0's language), which nothing under 2/ may load, so they run in 1.0 and are shown here as text.
// The records are 1.0's own sops, read from the shared store; a procedure 1.0 has not opened yet has its text from
// workspace/sop-docs.js (plain data). Plain JavaScript: no Sprout runs here.
import * as St from "../../engine/store.js";
import { fdate } from "../../engine/time.js";
import { seedRows, past } from "../../workspace/demo.js";
import { TODAY } from "../../workspace/data.js";
import { SOP_DOCS } from "../../workspace/sop-docs.js";

const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const fd = v => /^\d{4}-\d\d-\d\d/.test(String(v || "")) ? fdate(String(v).slice(0, 10)) : esc(v || "");
const SECTIONS = [["purpose", "Purpose"], ["scope", "Scope"], ["roles", "Who does what"], ["steps", "Steps"], ["checks", "Checks"], ["records", "Records kept"], ["references", "References"]];
const KIND = { sprout: "Sprout program", core: "CORE action", hook: "API hook" };
const WHEN = (w) => { if (!w) return ""; const [t, app] = String(w).split(":"), a = app ? ` ${app}` : "";
  return t === "always" ? "kept current, after every change" : t === "daily" ? "every day" : t === "opened" ? `when${a || " an app"} opens` : t === "added" ? `when a record is added${a ? " to" + a : ""}` : t === "changed" ? `when a record is changed${a ? " in" + a : ""}` : t + a; };
const STATE = { waiting: "Waiting for a person", applied: "Applied", dropped: "Turned down", undone: "Undone" };
const approved = r => !!(r.approved && r.approved.rev === r.rev);
const docOf = r => r.doc || SOP_DOCS[r.id] || {};
const queue = () => { try { const v = JSON.parse(localStorage.getItem("taskiap.ai.queue") || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } };

let list = [], sel = decodeURIComponent((location.hash.match(/^#([\w.-]+)/) || [])[1] || "");

function stepHtml(s, r) {
  const run = s.run;
  return `<li><b>${esc(s.title)}.</b> ${esc(s.text)}${s.record ? `<small class="p-mut"> Record: ${esc(s.record)}</small>` : ""}
    ${run ? `<div class="p-run"><span class="v-chip">${esc(KIND[run.kind] || run.kind)}</span>${run.when ? ` <span class="v-chip" title="${approved(r) ? "Runs on its own" : "Waits for the owner's approval to run on its own"}">⟳ ${esc(WHEN(run.when))}${run.only ? ", if its condition holds" : ""}${approved(r) ? "" : ", once approved"}</span>` : ""}
      ${run.kind === "sprout" && run.code ? `<details><summary>The program (older Sprout: runs in 1.0)</summary><pre>${esc(run.code)}</pre></details>` : ""}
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
  return `<section class="p-sec"><h3>${SECTIONS.find(s => s[0] === k)[1]}</h3>${body}</section>`;
}

function draw() {
  if (!list.length) { $("#app").innerHTML = `<h1>Procedures</h1><p class="p-mut">No procedures in the store.</p>`; return; }
  if (!list.some(r => r.id === sel)) sel = list[0].id;
  const r = list.find(x => x.id === sel), d = docOf(r), runs = r.runs || [], acks = r.acks || [], ideas = (r.ideas || []).filter(i => !i.closed);
  const trig = (d.steps || []).filter(s => s.run && s.run.when), autos = (d.steps || []).filter(s => s.run).length;
  const readNow = acks.filter(a => a.rev === r.rev), props = queue().filter(k => k.by && k.by.sop === r.id).reverse();
  const overdue = r.review && r.review < TODAY;
  $("#app").innerHTML = `<h1>Procedures</h1>
    <p class="p-lede">Read-only here. A procedure's automated steps are programs in the older Sprout, which 2.0 doesn't load: run them, record a run, acknowledge, suggest or issue a revision in <a href="/workspace/#/sops/${esc(r.id)}">1.0's Procedures</a>. What they propose waits in <a href="waiting.html">Changes waiting</a>, where a person applies it.</p>
    <label class="p-pick"><span>Procedure</span><select id="pick" class="v-pick">${list.map(x => `<option value="${esc(x.id)}"${x.id === sel ? " selected" : ""}>${esc(x.id)}: ${esc(x.title)}</option>`).join("")}</select></label>
    <div class="p-lib"><nav class="p-nav" aria-label="Procedures">${list.map(x => `<button data-pick="${esc(x.id)}"${x.id === sel ? ` class="on" aria-current="true"` : ""}><span>${esc(x.title)}</span><small>${x.review && x.review < TODAY ? `<span class="p-bad">review overdue</span>` : `rev ${esc(x.rev)}`}</small></button>`).join("")}</nav>
    <div class="p-main">
      <article class="p-card">
        <p class="p-meta">${esc(r.id)} · revision ${esc(r.rev)}, in effect ${fd(r.effective)} · owner ${esc(r.owner || "none")} · ${esc(r.phase || "")} · ${r.project ? esc(r.project) : "company-wide"}</p>
        <h2>${esc(r.title)}</h2>
        <p class="${overdue ? "p-bad" : "p-meta"}">${overdue ? `Due for review since ${fd(r.review)}.` : `Next review ${fd(r.review)}.`}</p>
        ${trig.length ? `<p class="p-approve">${approved(r) ? `<b>Runs on its own.</b> Revision ${esc(r.rev)} approved by ${esc(r.approved.by)} on ${fd(r.approved.on)}${r.approved.demo ? " (as the demo was set up)" : ""}.` : `<b>Waiting for approval.</b> Revision ${esc(r.rev)} has ${trig.length} step${trig.length === 1 ? "" : "s"} that would run on ${trig.length === 1 ? "its" : "their"} own; only the owner, ${esc(r.owner)}, can approve, in 1.0.`}</p>` : ""}
        ${!r.doc && !autos ? `<p class="p-meta">The steps' automations are set up the first time 1.0 opens its procedures; until then the text is the issued one.</p>` : ""}
        <p><a class="v-button" href="/workspace/#/sops/${esc(r.id)}">Run it in 1.0</a></p>
        ${SECTIONS.map(([k]) => sectionHtml(k, d[k], r)).join("")}
      </article>
      <section class="p-card"><h3>What it proposed${props.length ? ` (${props.length})` : ""}</h3>
        ${props.length ? `<ul class="p-list">${props.slice(0, 12).map(k => `<li><b>${esc(STATE[k.state] || k.state)}</b> · ${fd(k.at)} · ${esc(k.title || k.kind)}${k.by.rev ? ` <span class="p-mut">(rev ${esc(k.by.rev)})</span>` : ""}</li>`).join("")}</ul><p><a class="v-button" href="waiting.html">Changes waiting</a></p>` : `<p class="p-mut">Nothing proposed yet. A step that adds a record or calls another system proposes it; a person applies it in <a href="waiting.html">Changes waiting</a>.</p>`}</section>
      <section class="p-card"><h3>Used${runs.length ? ` (${runs.length})` : ""}</h3>
        ${runs.length ? `<ul class="p-list">${runs.slice(-10).reverse().map(x => `<li>${fd(x.on)} · ${esc(x.who)}${x.trigger ? `, ${esc(x.trigger)}` : ""}: ${x.steps ? x.steps.map(s => `“${esc(s.step)}” <span class="${s.ok === false ? "p-bad" : ""}">${esc(s.said || "")}</span>`).join("; ") : `${esc(x.done)} of ${esc(x.of)} checks${x.done < x.of ? ` <span class="p-bad">${x.of - x.done} not done</span>` : ""}`}</li>`).join("")}</ul>` : `<p class="p-mut">No runs recorded yet.</p>`}</section>
      <section class="p-card"><h3>Read and understood</h3>
        <p>${readNow.length ? readNow.map(a => `<span class="v-chip">${esc(a.who)} · ${fd(a.on)}</span>`).join(" ") : `<span class="p-mut">Nobody has acknowledged revision ${esc(r.rev)} yet.</span>`}</p></section>
      ${ideas.length ? `<section class="p-card"><h3>Suggestions (${ideas.length})</h3><ul class="p-list">${ideas.map(i => `<li>${esc(i.text)} <span class="p-mut">${esc(i.who)} · ${fd(i.on)}</span></li>`).join("")}</ul></section>` : ""}
      ${(d.changes || []).length ? `<section class="p-card"><h3>Revisions</h3><ul class="p-list">${[...d.changes].reverse().map(c => `<li><b>Rev ${esc(c.rev)}</b> · ${fd(c.date)} · ${esc(c.by)}: ${esc(c.what)}</li>`).join("")}</ul></section>` : ""}
    </div></div>`;
}
const pick = id => { sel = id; history.replaceState(null, "", "#" + encodeURIComponent(id)); draw(); };
$("#app").addEventListener("change", e => { if (e.target.id === "pick") pick(e.target.value); });
$("#app").addEventListener("click", e => { const b = e.target.closest("[data-pick]"); if (b) pick(b.dataset.pick); });
window.addEventListener("storage", e => { if (e.key === "taskiap.ai.queue") draw(); });
window.addEventListener("hashchange", () => { const id = decodeURIComponent(location.hash.slice(1)); if (id && id !== sel) { sel = id; if (list.length) draw(); } });

// 1.0's procedures, read from the shared store (the demonstration seeded once, as 2.0's host does, where nothing is kept yet)
async function read() {
  if (!(await St.query("select 1 from records where kind = 'meta' limit 1")).length) { const rows = seedRows({}); St.seed(rows, past(rows)); await St.idle(); }
  list = ((await St.list("sops")) || []).sort((a, b) => a.id.localeCompare(b.id));
}
St.heard(kinds => { if (kinds.includes("sops")) read().then(draw); });   // a procedure changed in another tab
read().then(draw, e => { $("#app").innerHTML = `<h1>Procedures</h1><p class="p-bad">The store didn't open: ${esc(e.message || e)}</p>`; });
