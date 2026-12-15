// Changes waiting, in 2.0 (1.0's workspace/#/proposals): the one queue of changes that assistants and procedures
// propose, each shown before and after with who or what proposed it and why. A person applies it or turns it down; the
// receipt follows. Nothing applies without a person's tap (decision 59: AI proposes, people apply).
// 2.0's own proposals are records of the kind proposals in the one store (assistant.js makes them: the assistant's
// rules, no model, each with its why; Look over the project runs them); 1.0's queue (localStorage, workspace/ai.js) is
// listed beside them. A change applied is written through 2.0's store, which logs who made it, and recorded in TRACE
// (engine/trust.js) with who proposed it and who applied it, as 1.0 does. Changes to records (change, add, delete) apply here; the other kinds (a procedure's hook,
// a control-centre tile, an Xtrůd change) apply in 1.0, where their code is. Plain JavaScript: no Sprout runs here.
import * as St from "../host/store.js";
import * as T from "../../engine/trust.js";
import { fdate, ftime } from "../../engine/time.js";
import { appById } from "../demo/apps.js";
import { PROJECT } from "../demo/demo.js";
import { lookOver } from "./assistant.js";

const QKEY = "taskiap.ai.queue", LKEY = "taskiap.trace.v1", PICKED = "taskiap.workspace.project";
const KINDS = { update: "Change a record", add: "Add a record", delete: "Delete a record", hook: "A procedure's step", tile: "A control-centre tile", "tile-change": "A control-centre tile", layout: "The control centre's layout", xtrud: "An Xtrůd change" };
const FEATURES = { core: "Ask Claude", control: "Control centre", sops: "Procedures", "field-reports": "Field reports, pasted from a text", command: "The command line" };
const HERE = new Set(["update", "add", "delete"]);   // the kinds applied here; the rest in 1.0
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const read = k => { try { const v = JSON.parse(localStorage.getItem(k) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
const stamp = iso => { const d = new Date(iso); return isNaN(d) ? "" : ftime(d); };
const show = v => { if (v && typeof v === "object") v = Object.entries(v).filter(([, x]) => x != null && x !== "").map(([k, x]) => `${k} ${typeof x === "object" ? JSON.stringify(x) : x}`).join(", ");
  return v == null || v === "" ? `<span class="w-mut">empty</span>` : /^\d{4}-\d\d-\d\d$/.test(String(v)) ? fdate(v) : esc(String(v).length > 160 ? String(v).slice(0, 159) + "…" : v); };
const short = v => v == null || v === "" ? "empty" : String(v).length > 60 ? String(v).slice(0, 59) + "…" : String(v);
const summary = k => `${k.title || k.kind}: ${Object.entries(k.fields || {}).map(([f, v]) => `${f} ${k.before && f in k.before ? `${short(k.before[f])} → ` : ""}${short(v)}`).join("; ")}`.slice(0, 300);
const kindOf = k => KINDS[k.kind] || k.kind;
const sourceOf = k => (k.by && (k.by.label || k.by.by)) || "unknown";
const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
const where = k => !k.target || !k.target.app ? null : "pos" in k ? `app.html?name=${k.target.app}${k.target.id ? "&show=" + k.target.id : ""}` : `/workspace/#/${k.target.app}${k.target.id ? "/" + k.target.id : ""}`;

let filter = { kind: "", source: "" }, checked = null, busy = false, said = "", last = "";   // last: the change just settled, its receipt shown first
try { Object.assign(filter, JSON.parse(sessionStorage.getItem("taskiap.2.waiting.filter") || "{}")); } catch (e) {}

// the queue as kept now: 2.0's proposals from the store (read again after each change: another tab may have written),
// then 1.0's (re-read each time: 1.0 in another tab may have changed it); and one card's change saved where it came from
let stored = [];
const refresh = async () => { stored = (await St.query("select pos, data from records where kind = 'proposals' order by pos")).map(x => ({ ...JSON.parse(x.data), pos: x.pos })); draw(); };
const queue = () => [...stored, ...read(QKEY)];
async function saveCard(k) { if ("pos" in k) { const { pos, ...r } = k; St.write([["proposals", k.id, r, pos]]); return St.idle(); }
  const q = read(QKEY), i = q.findIndex(x => x.id === k.id); if (i < 0) return; q[i] = k; try { localStorage.setItem(QKEY, JSON.stringify(q)); } catch (e) {} }
const picked = () => { let p = ""; try { p = localStorage.getItem(PICKED) || ""; } catch (e) {} return p || PROJECT; };
// the assistant's rules over the project in view: what they propose joins the queue
async function look() { const made = await lookOver(picked()); await refresh();
  return made.length ? `The rules proposed ${made.length} change${made.length === 1 ? "" : "s"}: each waits below for you.` : "The rules found nothing to propose in this project: every answered RFI is closed."; }
// TRACE as kept now, so an entry follows the last one even when 1.0 added some in another tab
const freshTrace = () => T.log.splice(0, T.log.length, ...read(LKEY));

// ---- applying a change to a record through the store, which logs who applied it; the why and who proposed it are the receipt's and TRACE's
const found = async id => { const r = await St.query("select kind, pos, data from records where id = ? limit 1", [id]); return r[0] ? { kind: r[0].kind, pos: r[0].pos, r: JSON.parse(r[0].data) } : null; };
const DO = {
  async update(k, who) { const x = await found(k.target.id); if (!x) return { ok: false, said: `${k.target.id} no longer exists.` };
    const moved = Object.keys(k.fields).filter(f => k.before && !same(x.r[f], k.before[f]));
    if (moved.length) return { ok: false, said: `${k.target.id} has changed since this was proposed (${moved.join(", ")}). Ask again, so the proposal starts from what's there now.` };
    for (const [f, v] of Object.entries(k.fields)) { if (v === "" || v == null) delete x.r[f]; else x.r[f] = v; }
    St.write([[x.kind, x.r.id, x.r, x.pos]]); await St.idle(); return { ok: true, said: `Changed ${k.target.id}` }; },
  async add(k, who) { const app = appById[k.target.app]; if (!app || !app.data) return { ok: false, said: `There's no app ${k.target.app} to add it to.` };
    if (k.fields.id && await found(k.fields.id)) return { ok: false, said: `${k.fields.id} is already in CORE.` };
    const list = (await St.list(app.data)) || [], prefix = (list.find(r => /-\d+$/.test(r.id)) || { id: app.id + "-0" }).id.replace(/-[\d.]+$/, "");
    const n = Math.max(0, ...list.map(r => +(/-(\d+)$/.exec(r.id) || [0, 0])[1])) + 1, id = k.fields.id || `${prefix}-${String(n).padStart(3, "0")}`;
    let project = ""; try { project = localStorage.getItem(PICKED) || ""; } catch (e) {}
    const r = { project: project === "ALL" ? "" : project, ...k.fields, id };
    if (!r.status && app.statuses && !app.status) r.status = Object.keys(app.statuses).find(s => /Open|Draft|Planned/.test(s)) || Object.keys(app.statuses)[0];
    k.target.id = id;
    St.write([[app.data, id, r, list.length]]); await St.idle(); return { ok: true, said: `Added ${id}`, undo: { id } }; },
  async delete(k) { const x = await found(k.target.id); if (!x) return { ok: false, said: `${k.target.id} no longer exists.` };
    St.write([], [[x.kind, x.r.id]]); await St.idle(); return { ok: true, said: `Deleted ${k.target.id}`, undo: { data: x.kind, at: x.pos, r: x.r } }; },
};
async function apply(id) {
  const k = queue().find(x => x.id === id); if (!k) return "That change is no longer in the queue.";
  if (k.state === "applied") return "Already applied.";
  if (k.state === "dropped") return "It was turned down.";
  const who = T.me(), p = T.can(who, "apply", k); if (!p.ok) return p.said;
  if (!HERE.has(k.kind)) return "This kind of change is applied in 1.0, where its code is: open it there.";
  let res; try { res = await DO[k.kind](k, who); } catch (e) { res = { ok: false, said: e.message || String(e) }; }
  if (!res.ok) { k.error = res.said; await saveCard(k); return res.said; }
  Object.assign(k, { state: "applied", appliedBy: who, appliedAt: new Date().toISOString(), result: res.said, undo: res.undo ?? null }); delete k.error;
  freshTrace(); const te = await T.record({ kind: "applied", what: summary(k) + (k.why ? ` (why: ${k.why})` : ""), target: k.target, before: k.before || null, after: k.fields, proposed: k.by, applied: who });
  k.trace = te.n; await saveCard(k); return res.said;
}
async function drop(id) { const k = queue().find(x => x.id === id); if (!k || k.state === "applied") return "Nothing to turn down.";
  Object.assign(k, { state: "dropped", droppedBy: T.me() }); await saveCard(k); return "Turned down: nothing changed."; }

// ---- drawing
function card(k) {
  const open = where(k), here = HERE.has(k.kind), fs = Object.entries(k.fields || {});
  return `<article class="w-card${k.state === "applied" ? " done" : ""}" data-card="${esc(k.id)}">
    <p class="w-head"><b>${esc(k.title || kindOf(k))}</b></p>
    <p class="w-meta">${esc(kindOf(k))} · proposed by ${esc(sourceOf(k))}${k.feature ? ` in ${esc(FEATURES[k.feature] || k.feature)}` : ""}${k.at ? ` · ${stamp(k.at)}` : ""} · ${esc(k.id)}</p>
    ${k.command ? `<p class="w-meta">From the command <code>${esc(k.command)}</code></p>` : ""}
    ${fs.length ? `<table class="w-diff"><thead><tr><th>Field</th>${k.before ? "<th>Before</th>" : ""}<th>After</th></tr></thead><tbody>${fs.map(([f, v]) => `<tr><th>${esc(f)}</th>${k.before ? `<td class="was">${f in k.before ? show(k.before[f]) : `<span class="w-mut">empty</span>`}</td>` : ""}<td class="now">${show(v)}</td></tr>`).join("")}</tbody></table>` : ""}
    ${k.why ? `<p class="w-why">Why: ${esc(k.why)}</p>` : ""}
    ${k.problems && k.problems.length ? `<p class="w-warn">${k.problems.map(esc).join("; ")}</p>` : ""}
    ${k.error && k.state !== "applied" ? `<p class="w-warn">${esc(k.error)}</p>` : ""}
    ${k.state === "applied" ? `<p class="w-receipt">Applied by <b>${esc(k.appliedBy)}</b> · ${stamp(k.appliedAt)}${k.trace ? ` · TRACE ${k.trace}` : ""}${k.result ? ` · ${esc(k.result)}` : ""}${open ? ` · <a href="${esc(open)}">Open it${"pos" in k ? "" : " in 1.0"}</a>` : ""}</p>`
      : k.state === "dropped" ? `<p class="w-receipt">Turned down${k.droppedBy ? ` by ${esc(k.droppedBy)}` : ""}</p>`
      : `<div class="w-acts">${here ? `<button class="v-button primary" data-apply="${esc(k.id)}"${busy ? " disabled" : ""}>Apply</button>` : `<a class="v-button" href="/workspace/#/proposals">Apply in 1.0</a>`}<button class="v-button" data-drop="${esc(k.id)}"${busy ? " disabled" : ""}>Not this one</button>${k.state === "undone" ? ` <span class="v-chip">undone</span>` : ""}</div>`}
  </article>`;
}
const options = (all, on, none) => `<option value="">${none}</option>` + [...new Set(all)].sort().map(v => `<option value="${esc(v)}"${v === on ? " selected" : ""}>${esc(v)}</option>`).join("");
function draw() {
  const q = queue(), pick = k => (!filter.kind || kindOf(k) === filter.kind) && (!filter.source || sourceOf(k) === filter.source);
  const all = q.filter(k => k.state === "waiting" || k.state === "undone"), w = all.filter(pick), done = q.filter(k => k.state === "applied" || k.state === "dropped").filter(pick).slice(-20).reverse();
  const tr = read(LKEY), who = T.me();
  document.title = `${all.length ? `(${all.length}) ` : ""}Changes waiting · TaskIAP BETA`;
  $("#app").innerHTML = `<h1>Changes waiting</h1>
    <p class="w-lede">Assistants and procedures propose; people apply. Nothing here changes anything until a person applies it, and each one applied goes into TRACE with who proposed it and who applied it.</p>
    <form class="w-me" id="me"><label for="who">You are</label><input id="who" class="v-text-box" value="${esc(who)}" placeholder="Your name, for TRACE" autocomplete="name"><button class="v-button">${who ? "Change" : "Save"}</button></form>
    <div class="w-acts"><button class="v-button primary" id="look"${busy ? " disabled" : ""}>Look over the project</button><span class="w-mut w-small">The assistant's rules read the project in view and propose; no model. Today's rule: an RFI with its answer recorded and still open is proposed closed.</span></div>
    ${said ? `<p class="w-said" role="status">${esc(said)}</p>` : ""}${last && q.find(k => k.id === last && k.state !== "waiting") ? card(q.find(k => k.id === last)) : ""}
    <div class="w-filters"><label>Kind <select id="fkind" class="v-pick">${options(q.map(kindOf), filter.kind, "Every kind")}</select></label><label>Source <select id="fsource" class="v-pick">${options(q.map(sourceOf), filter.source, "Every source")}</select></label></div>
    <h2>Waiting <span class="w-mut">${w.length}${w.length !== all.length ? ` of ${all.length}` : ""}</span></h2>
    ${w.length ? w.map(card).join("") : `<p class="w-mut">${all.length ? "None of that kind or source." : `Nothing waiting. Look over the project, above, runs the assistant's rules; proposals also come from the procedures, from Ask Claude and from a feature's Ask panel in <a href="/workspace/#/proposals">1.0</a>. Each waits here for a person.`}</p>`}
    ${done.length ? `<details class="w-done"><summary><h2>Settled recently <span class="w-mut">${done.length}</span></h2></summary>${done.map(card).join("")}</details>` : ""}
    <h2>TRACE <span class="w-mut">the signed record · ${tr.length} entr${tr.length === 1 ? "y" : "ies"}</span></h2>
    <p class="w-mut w-small">Each entry: what changed, before and after, who proposed it, who applied it, when; chained to the one before by its fingerprint and signed by this browser's key. The signature names this browser, not a person: the name is the one typed.</p>
    <div class="w-acts"><button class="v-button" id="verify">Check the chain</button>${checked ? `<span class="w-said">${esc(checked.said)}</span>` : ""}</div>
    ${tr.length ? `<ol class="w-trace">${tr.slice(-12).reverse().map(e => `<li><span class="w-mut">${e.n} · ${stamp(e.at)}</span> ${e.kind === "undone" ? "<b>Undone.</b> " : e.kind === "approved" ? "<b>Approved.</b> " : e.kind === "automatic" ? "<b>Automatic.</b> " : ""}${esc(e.what)}<br><span class="w-mut">proposed by ${esc(e.proposed ? e.proposed.label || e.proposed.by : "")} · applied by ${esc(e.applied || "")}</span></li>`).join("")}</ol>` : `<p class="w-mut">Nothing recorded yet.</p>`}`;
}

$("#app").addEventListener("click", async e => {
  const b = e.target.closest("[data-apply], [data-drop], #verify, #look"); if (!b || busy) return;
  if (b.id === "verify") { freshTrace(); checked = await T.verify(); return draw(); }
  busy = true; draw();
  try { if (b.id === "look") said = await look(); else { last = b.dataset.drop || b.dataset.apply; said = b.dataset.drop ? await drop(b.dataset.drop) : await apply(b.dataset.apply); } }
  catch (er) { said = er.message || String(er); } finally { busy = false; await refresh(); }
});
$("#app").addEventListener("submit", e => { e.preventDefault(); const n = T.setMe($("#who").value); said = n ? `TRACE will record you as ${n}.` : "Name cleared."; draw(); });
$("#app").addEventListener("change", e => { if (e.target.id !== "fkind" && e.target.id !== "fsource") return;
  filter[e.target.id === "fkind" ? "kind" : "source"] = e.target.value; try { sessionStorage.setItem("taskiap.2.waiting.filter", JSON.stringify(filter)); } catch (er) {} draw(); });
addEventListener("storage", e => { if (e.key === QKEY || e.key === LKEY || e.key === null) draw(); });   // 1.0 in another tab proposed or applied
St.heard(changed => { if (changed.includes("proposals")) refresh(); });   // another 2.0 tab proposed or applied
draw(); refresh();
