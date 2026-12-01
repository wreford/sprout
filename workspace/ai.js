// CORE's one assistant layer. Every feature that has an assistant uses this, and only describes two things: what the
// assistant should see (its context) and what it may propose (its actions, as tools). This file does the rest, once:
//   one model picker: this browser's own model, or a Claude model from the list your key's account gives (grouped by
//     family, newest first; nothing about models is written into CORE, so a new model shows up when it's released);
//   one way of gathering context: the conventions, the records in view, and the feature's own;
//   one queue of changes waiting: an assistant proposes, a person applies. No assistant writes anything, anywhere.
//     A proposal waits, with what it would change, before and after, until someone applies it or turns it down;
//   TRACE: each change applied is recorded and signed, with the model that proposed it and the person who applied it.
// Questions go from this browser to Anthropic's API with your own key (or stay on this computer, with the browser's
// model). The demo's data is fictional; a real project's isn't, so the key and the choice are yours.
import { db, esc, fdate, pdate, ctx, inProject, titleOf, appOf, linksOf, persist, reindex, toast, index, APPS, appById } from "./core.js";
import { TODAY } from "./data.js";
import { sayChange } from "./cells.js";
import * as T from "../engine/trust.js";
import { emit } from "../engine/loop.js";

// the official SDK, a pinned version, fetched only when a question is first asked
export const SDK_URL = "https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk@1.15.0/+esm";

// ---------------------------------------------------------------- the model picker
const KEY = "taskiap.claude";   // (the name it has always been kept under, so a key saved before still works)
export const cfg = () => { let c = {}; try { c = JSON.parse(localStorage.getItem(KEY) || sessionStorage.getItem(KEY) || "{}") || {}; } catch (e) {} if (c.engine === "local") c.engine = "device"; return c; };
export const saveCfg = c => { try { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); delete c.auto; (c.remember ? localStorage : sessionStorage).setItem(KEY, JSON.stringify(c)); } catch (e) {} notify(); };
// a model's family is the word in its display name after "Claude"; the newest of each family comes first in the list
export const familyOf = name => String(name || "").split(/\s+/).find(w => /^[A-Z][a-z]{2,}$/.test(w) && w !== "Claude") || String(name || "");
export function families(models) { const seen = new Map(); for (const m of models || []) { const f = familyOf(m.name); if (!seen.has(f)) seen.set(f, m); } return [...seen].map(([family, m]) => ({ family, ...m })); }
export const modelName = (c = cfg()) => c.engine === "device" ? "this browser's own model" : ((c.models || []).find(m => m.id === c.model) || {}).name || c.model || "";
export const ready = (c = cfg()) => c.engine === "device" ? !!LM() : !!(c.key && c.model);
// the one picker, the same in every feature: this browser's model, each family's newest, every other model
export function pickerHtml(c = cfg()) {
  const fam = families(c.models), cur = c.engine === "device" ? "device" : c.model || "";
  const rest = (c.models || []).filter(m => !fam.some(f => f.id === m.id));
  return `<select data-ai-pick aria-label="Which model answers"><option value="device"${cur === "device" ? " selected" : ""}>On this device (the browser's own model)</option>
    ${c.key ? (c.models || []).length ? `<optgroup label="Claude, with your key">${fam.map(f => `<option value="${esc(f.id)}"${cur === f.id ? " selected" : ""}>${esc(f.family)} · ${esc(f.name)}</option>`).join("")}</optgroup>${rest.length ? `<optgroup label="Every other model on your key">${rest.map(m => `<option value="${esc(m.id)}"${cur === m.id ? " selected" : ""}>${esc(m.name)}</option>`).join("")}</optgroup>` : ""}`
      : `<option value="" disabled>Claude: loading the models for your key…</option>` : `<option value="" disabled>Claude: add your API key under Ask Claude</option>`}
    ${cur && cur !== "device" && !(c.models || []).some(m => m.id === cur) ? `<option value="${esc(cur)}" selected>${esc(cur)}</option>` : ""}</select>`;
}
export function pick(value) { const c = cfg(); if (value === "device") c.engine = "device"; else if (value) { c.engine = "claude"; c.model = value; } saveCfg(c); }
// who proposed a change: kept on the change and in TRACE
const proposer = (c = cfg()) => c.engine === "device" ? { by: "assistant", engine: "device", label: "the browser's own model" } : { by: "assistant", engine: "claude", model: c.model, label: modelName(c) };

let SDK = null;
async function sdk() { if (SDK) return SDK; try { SDK = (await import(SDK_URL)).default; return SDK; } catch (e) { throw Object.assign(new Error("The Anthropic SDK couldn't be loaded from cdn.jsdelivr.net. A firewall, an ad blocker or no connection can stop it; try another network, or allow that site."), { kind: "sdk" }); } }
export async function client() { const c = cfg(); if (!c.key) throw Object.assign(new Error("Add your API key first (Ask Claude, Your key and model)."), { kind: "key" }); const A = await sdk(); return new A({ apiKey: c.key, dangerouslyAllowBrowser: true, maxRetries: 2 }); }
export async function loadModels(c = cfg()) {
  const cl = await client(), models = []; for await (const m of cl.models.list()) models.push({ id: m.id, name: m.display_name || m.id });
  if (!models.length) throw Object.assign(new Error("Your key has no models listed. Check the key's workspace at console.anthropic.com."), { kind: "models" });
  c.models = models; if (!c.model || (!models.some(m => m.id === c.model) && !c.typed)) c.model = models[0].id; saveCfg(c); return models.length;
}
// what went wrong, said plainly, with what to do about it
export function explain(e) {
  if (!e) return "Something went wrong."; if (e.kind) return e.message;
  const s = e.status, m = (e.error && e.error.error && e.error.error.message) || e.message || String(e);
  if (e.name === "APIUserAbortError" || /abort/i.test(e.name || "")) return "Stopped.";
  if (s === 401) return "Anthropic didn't accept that API key. Check it was copied whole (it starts sk-ant-), or make a new one at console.anthropic.com.";
  if (s === 403) return `That key isn't allowed to do this: ${m}`;
  if (s === 404) return `That model isn't available to your key. Pick another. (${m})`;
  if (s === 400 && /credit|balance|billing/i.test(m)) return "Your Anthropic account is out of credit. Add some under Billing at console.anthropic.com, then ask again.";
  if (s === 400) return `Anthropic couldn't take that request: ${m}`;
  if (s === 413) return "That was too much to send at once. Narrow what's in view (pick one project at the top) and ask again.";
  if (s === 429) { const ra = e.headers && (e.headers.get ? e.headers.get("retry-after") : e.headers["retry-after"]); return `Too many requests for your key just now. Wait ${ra ? ra + " seconds" : "a minute"} and ask again.`; }
  if (s === 529 || s === 503) return "Anthropic's API is busy right now. Wait a moment and ask again.";
  if (s >= 500) return `Anthropic's API had a problem (${s}). Ask again in a moment.`;
  if (/fetch|network|connection/i.test(e.name + " " + m)) return "Couldn't reach api.anthropic.com from this browser. Check the connection; a work network may block it.";
  return m;
}

// ---------------------------------------------------------------- the one way of gathering context
// the records in view, compact; the full record is one tool call away (get_record)
export function recordsInView(limit = 700) {
  const seen = new Set(), rows = [];
  for (const { r } of index.values()) { if (!r || !r.id || seen.has(r.id) || !inProject(r)) continue; seen.add(r.id); const app = appOf(r.id), o = { id: r.id, app: app ? app.id : "", title: titleOf(r) };
    for (const k of ["project", "status", "stage", "owner", "due", "start", "finish", "pct", "critical", "float", "p", "i", "cost", "value", "budget", "court", "need", "have"]) if (r[k] != null && r[k] !== "") o[k] = r[k];
    const l = linksOf(r); if (l.length) o.links = l.slice(0, 10); rows.push(o); if (rows.length >= limit) break; }
  return { today: TODAY, project: ctx.project, count: rows.length, records: rows };
}
const editable = APPS.filter(a => a.data && a.fields);
const SCHEMA = editable.map(a => `${a.id} (${a.name}): ${a.fields.map(f => `${f.k}:${f.type}${f.options ? `[${f.options.join("|")}]` : ""}`).join(", ")}${a.statuses ? `; statuses ${Object.keys(a.statuses).join("|")}` : ""}`).join("\n");
const BASE = `You work inside CORE, TaskIAP's construction project information system (a demonstration with fictional data). Today is ${TODAY}. Dates are DDMMMYYYY in what you write (19APR2027) and YYYY-MM-DD in tool inputs; times DDMMMYYYY HH:MM on a 24-hour clock. Canadian spelling, Ontario terminology (washrooms and portable toilets). Record ids are lowercase words (rfi-017): cite them.
You propose; people apply. You read and propose through run_command, CORE's command line: every change you make with it waits for a person to apply it or turn it down, in CORE's queue of changes waiting. Never say a change is made: say what you proposed and why, briefly. Keep judgement calls with people: say what the records show and what you'd weigh, and leave the decision to them.
Forecasts are FMC's: each project's record forecast-<project id> holds its P10 to P90 finish and cost, how precise each is, when it was worked out, each activity's criticality and float, and what moved it. Quote them with their band and their as-of time; never work out or invent a date of your own. Each forecast record's waiting list prices the open items (what waiting costs a day, P50 to P80, which delay-cost parts it counts, free until, cost so far): quote it as a forecast, not an invoice. Costs belong to items: never rank, compare or total them by person, company or discipline.`;
const localLines = () => { const lines = []; for (const { r } of index.values()) { if (!r || !r.id || !inProject(r)) continue; const a = appOf(r.id); if (!a || !a.fields) continue;
  lines.push([r.id, titleOf(r).slice(0, 70), r.status || r.stage || "", r.owner || "", r.due || r.finish || ""].filter(Boolean).join(" | ")); if (lines.length >= 90) break; } return lines.join("\n"); };

// ---------------------------------------------------------------- what every assistant may do with records
function clean(app, fields) {
  const out = {}, problems = [];
  for (const [k, v0] of Object.entries(fields || {})) { const f = app.fields.find(x => x.k === k); if (!f) { problems.push(`${k} isn't a field of ${app.name}`); continue; }
    let v = v0 == null ? "" : v0;
    if (f.type === "date" && v !== "") { const d = pdate(String(v)); if (!d) { problems.push(`${k}: "${v}" isn't a date`); continue; } v = d; }
    else if (/^(num|money|pct|pct1)$/.test(f.type) && v !== "") { if (!Number.isFinite(+v)) { problems.push(`${k}: "${v}" isn't a number`); continue; } v = +v; }
    else if (f.type === "bool") v = v === true || v === 1 || v === "true" || v === "yes";
    else v = String(v).slice(0, 4000);
    if ((k === "status" || k === app.statusField) && v && app.statuses && !(v in app.statuses)) problems.push(`${k}: "${v}" isn't one of ${Object.keys(app.statuses).join(", ")} (kept anyway)`);
    out[k] = v; }
  return { out, problems };
}
export const RECORD_TOOLS = [
  { name: "get_record", description: "Read one record in full by its id.", input_schema: { type: "object", properties: { id: { type: "string" } }, required: ["id"] },
    doing: i => `read ${i.id}`, run: i => { const x = index.get(String(i.id || "")); return x ? JSON.stringify({ app: (appOf(x.r.id) || {}).id, ...x.r }) : `No record ${i.id}.`; } },
  { name: "find_records", description: "Find records whose title or text contains the words, optionally in one app and with one status. Returns up to 25.", input_schema: { type: "object", properties: { text: { type: "string" }, app: { type: "string" }, status: { type: "string" } }, required: ["text"] },
    doing: i => `searched "${i.text}"`, run: i => { const q = String(i.text || "").toLowerCase(), out = [];
      for (const { r } of index.values()) { if (!r || !r.id || !inProject(r)) continue; const a = appOf(r.id); if (i.app && (!a || a.id !== i.app)) continue; if (i.status && String(r.status || r.stage || "") !== i.status) continue;
        if (JSON.stringify(r).toLowerCase().includes(q)) out.push({ id: r.id, app: a ? a.id : "", title: titleOf(r), status: r.status || r.stage || "" }); if (out.length >= 25) break; }
      return JSON.stringify(out); } },
  { name: "propose_update", proposes: true, description: "Propose changing fields of an existing record. Only the fields given change; an empty string clears a field. It waits for a person to apply it.", eager_input_streaming: true, input_schema: { type: "object", properties: { id: { type: "string" }, fields: { type: "object" }, why: { type: "string" } }, required: ["id", "fields", "why"] },
    doing: i => `proposed a change to ${i.id}`, run: i => { const x = index.get(String(i.id || "")); if (!x) return { error: `No record ${i.id}.` }; const app = appOf(x.r.id); if (!app || !app.fields) return { error: `${i.id} can't be edited here.` };
      const { out, problems } = clean(app, i.fields); if (!Object.keys(out).length) return { error: problems.join("; ") || "No fields to change." };
      return { card: { kind: "update", target: { id: x.r.id, app: app.id }, title: `${x.r.id} ${titleOf(x.r)}`, fields: out, before: Object.fromEntries(Object.keys(out).map(k => [k, x.r[k] ?? null])), why: String(i.why || "").slice(0, 400), problems } }; } },
  { name: "propose_record", proposes: true, description: "Propose adding a new record to an app, with its fields. It waits for a person to apply it.", eager_input_streaming: true, input_schema: { type: "object", properties: { app: { type: "string", enum: editable.filter(a => !a.special).map(a => a.id) }, fields: { type: "object" }, why: { type: "string" } }, required: ["app", "fields"] },
    doing: i => `drafted a new ${(appById[i.app] || {}).name || "record"}`, run: i => { const app = appById[i.app]; if (!app || !app.fields || !app.data) return { error: `${i.app} isn't an app records can be added to.` };
      const { out, problems } = clean(app, i.fields); if (!Object.keys(out).length) return { error: problems.join("; ") || "No fields given." };
      return { card: { kind: "add", target: { app: app.id }, title: `New ${app.name}: ${out.title || out.name || ""}`, fields: out, why: String(i.why || "").slice(0, 400), problems } }; } },
];
// the one tool: a line of CORE's command line (command.js). Reads answer at once; a write becomes a proposal shown as
// the command itself, so the person can read it, edit it and run it again. (cfg().oldTools brings back the tools above.)
export const RUN_COMMAND = { name: "run_command", proposes: true, description: "Run one line of CORE's command line: a Sprout expression in the vocabulary given in the system prompt (rfis late, 'rfi-002 due, @sam actions, query \"select …\"). Reads answer at once. A write is written as a person would type it, ending with ! ('action-05 due tomorrow!, 'action-03 close!), and becomes a proposal waiting for a person to apply it.", input_schema: { type: "object", properties: { command: { type: "string" } }, required: ["command"] },
  doing: i => `ran ${i.command}`, run: async (i, ad = {}) => { const C = await import("./command.js"), r = await C.run(String(i.command || ""), { dry: ad.dry, by: i.by }); return r.cards.length || !r.errors.length ? { text: r.text, cards: ad.dry ? [] : r.cards } : { error: r.errors.join(" ") }; } };

// ---------------------------------------------------------------- the queue of changes waiting
// A change: { id, kind, feature, target, title, fields, before, why, problems, by (who proposed it), at, state
// (waiting | applied | dropped | undone), appliedBy, appliedAt, result, error, trace (its TRACE entry), module }
const QKEY = "taskiap.ai.queue";
export const queue = (() => { try { const q = JSON.parse(localStorage.getItem(QKEY) || "[]"); return Array.isArray(q) ? q : []; } catch (e) { return []; } })();
const saveQ = () => { if (queue.length > 400) queue.splice(0, queue.length - 400); try { localStorage.setItem(QKEY, JSON.stringify(queue)); } catch (e) {} };
const listeners = new Set();
export const onChange = f => { listeners.add(f); return () => listeners.delete(f); };
function notify() { for (const f of [...listeners]) { try { f(); } catch (e) {} } }
export const waiting = feature => queue.filter(k => (k.state === "waiting" || k.state === "undone") && (!feature || k.feature === feature));
// how each kind of change is applied and undone: core records here; a feature registers its own (and names its module,
// so a change can be applied from the queue before that feature has been opened)
const KINDS = {};
export function kind(name, def) { KINDS[name] = def; }
async function ensureKind(k) { if (!KINDS[k.kind] && k.module) { try { await import(k.module); } catch (e) {} } return KINDS[k.kind]; }
export function propose(card, by = proposer()) {
  const n = queue.reduce((m, k) => Math.max(m, +(/-(\d+)$/.exec(k.id) || [0, 0])[1]), 0) + 1;
  Object.assign(card, { id: `proposal-${n}`, at: new Date().toISOString(), state: "waiting", by, problems: card.problems || [] });
  queue.push(card); saveQ(); notify(); return card;
}
export const summary = k => `${k.title || k.kind}: ${Object.entries(k.fields || {}).map(([f, v]) => `${f} ${k.before && f in k.before ? `${show(k.before[f])} → ` : ""}${show(v)}`).join("; ")}`.slice(0, 300);
const show = v => v == null || v === "" ? "empty" : String(v).length > 60 ? String(v).slice(0, 59) + "…" : String(v);
// a person applies it: the change is made, recorded in TRACE (who proposed it, who applied it) and told to CORE's loop
export async function apply(k) {
  if (k.state === "applied") return { ok: true, said: "Already applied." };
  const who = T.whoOrAsk("before applying a change"), p = T.can(who, "apply", k); if (!p.ok) return p;
  const def = await ensureKind(k); if (!def) return { ok: false, said: `CORE can't apply a ${k.kind} change from here: open the feature it came from.` };
  let res; try { res = await def.apply(k, who); } catch (e) { res = { ok: false, said: e.message || String(e) }; }
  if (!res || !res.ok) { k.error = res ? res.said : "It couldn't be applied."; saveQ(); notify(); return { ok: false, said: k.error }; }
  Object.assign(k, { state: "applied", appliedBy: who, appliedAt: new Date().toISOString(), result: res.said || "", undo: res.undo ?? null }); delete k.error;
  const te = await T.record({ kind: "applied", what: summary(k) + (k.why ? ` (why: ${k.why})` : ""), target: k.target, before: k.before || null, after: k.fields, proposed: k.by, applied: who });
  k.trace = te.n; saveQ(); notify();
  if (res.event) emit({ ...res.event, by: who, trace: te.n, what: `${res.event.id || res.event.app} ${res.event.type}, proposed by ${k.by.label} and applied by ${who}`, why: k.by.sop ? [{ at: k.at, what: `${k.by.sop} rev ${k.by.rev}`, sop: k.by.sop, rev: k.by.rev, step: k.by.step }] : [] });
  return { ok: true, said: res.said };
}
export async function undo(k) {
  if (k.state !== "applied") return { ok: false, said: "Only an applied change can be undone." };
  const who = T.whoOrAsk("before undoing a change"); if (!who) return { ok: false, said: "Give your name first." };
  const def = await ensureKind(k); if (!def || !def.undo) return { ok: false, said: "This kind of change can't be undone from here." };
  const res = await def.undo(k, k.undo); if (res && res.ok === false) return res;
  k.state = "undone"; k.undoneBy = who; await T.record({ kind: "undone", what: `Undone: ${summary(k)}`, target: k.target, before: k.fields, after: k.before || null, proposed: k.by, applied: who });
  saveQ(); notify(); return { ok: true, said: `Undone: ${k.title || k.id}` };
}
export function drop(k) { k.state = "dropped"; k.droppedBy = T.me(); saveQ(); notify(); }

// core records: change one, add one, delete one
const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
kind("update", {
  apply(k, who) { const x = index.get(k.target.id); if (!x) return { ok: false, said: `${k.target.id} no longer exists.` };
    const moved = Object.keys(k.fields).filter(f => k.before && !same(x.r[f], k.before[f])); if (moved.length) return { ok: false, said: `${k.target.id} has changed since this was proposed (${moved.join(", ")}). Ask again, so the proposal starts from what's there now.` };
    for (const [f, v] of Object.entries(k.fields)) { if (v === "" || v == null) delete x.r[f]; else x.r[f] = v; }
    x.r.log = [...(x.r.log || []), { at: fdate(TODAY), what: `Changed ${Object.keys(k.fields).join(", ")}: proposed by ${k.by.label}, applied by ${who}${k.why ? ` (${k.why})` : ""}` }];
    persist(); reindex(); return { ok: true, said: `Changed ${k.target.id}`, event: { type: "changed", app: k.target.app, id: k.target.id, fields: Object.keys(k.fields) } }; },
  undo(k) { const x = index.get(k.target.id); if (!x) return { ok: false, said: `${k.target.id} no longer exists.` };
    for (const [f, v] of Object.entries(k.before || {})) { if (v == null) delete x.r[f]; else x.r[f] = v; }
    x.r.log = [...(x.r.log || []), { at: fdate(TODAY), what: `Change undone (${k.id})` }]; persist(); reindex(); return { ok: true }; },
  open: k => `#/${k.target.app}/${k.target.id}`,
});
kind("add", {
  apply(k, who) { const app = appById[k.target.app], list = db[app.data], prefix = (list.find(r => /-\d+$/.test(r.id)) || { id: app.id + "-0" }).id.replace(/-[\d.]+$/, "");
    // (a record that comes with its own id, as a field report does, keeps it, and isn't added twice)
    if (k.fields.id && index.has(k.fields.id)) return { ok: false, said: `${k.fields.id} is already in CORE.` };
    const n = Math.max(0, ...list.map(r => +(/-(\d+)$/.exec(r.id) || [0, 0])[1])) + 1, id = k.fields.id || `${prefix}-${String(n).padStart(3, "0")}`;
    const r = { project: ctx.project === "ALL" ? "" : ctx.project, ...k.fields, id };
    if (!r.status && app.statuses && !app.status) r.status = Object.keys(app.statuses).find(s => /Open|Draft|Planned/.test(s)) || Object.keys(app.statuses)[0];
    r.log = [{ at: fdate(TODAY), what: `Added: proposed by ${k.by.label}, applied by ${who}${k.why ? ` (${k.why})` : ""}` }]; list.push(r); k.target.id = id;
    persist(); reindex(); return { ok: true, said: `Added ${id}`, undo: { id }, event: { type: "added", app: app.id, id } }; },
  undo(k, u) { const app = appById[k.target.app], list = db[app.data], i = list.findIndex(r => r.id === (u && u.id)); if (i >= 0) list.splice(i, 1); persist(); reindex(); return { ok: true }; },
  open: k => k.target.id ? `#/${k.target.app}/${k.target.id}` : `#/${k.target.app}`,
});
kind("delete", {
  apply(k) { const x = index.get(k.target.id); if (!x) return { ok: false, said: `${k.target.id} no longer exists.` };
    const list = db[x.data], at = list.indexOf(x.r); list.splice(at, 1); persist(); reindex();
    return { ok: true, said: `Deleted ${k.target.id}`, undo: { data: x.data, at, r: x.r }, event: { type: "deleted", app: k.target.app, id: k.target.id } }; },
  undo(k, u) { if (index.has(k.target.id)) return { ok: false, said: `${k.target.id} is already there.` }; const list = db[u.data]; list.splice(Math.min(u.at, list.length), 0, u.r); persist(); reindex(); return { ok: true }; },
  open: k => `#/${k.target.app}`,
});

// ---------------------------------------------------------------- asking: one loop, for every feature
// A feature's adapter: { feature, name, context() → text the assistant sees, tools: [{ name, description, input_schema,
// run(input) → text | { card } | { error }, doing(input) → what it did, in words, proposes? }], records (true to
// include the records in view and the record tools), quick: [[label, question]] }
const convs = {};
export const conv = feature => convs[feature] || (convs[feature] = { history: [], view: [], busy: false, stream: null, status: "", usage: null, live: null, labels: new Map() });
export const toolsOf = ad => [...(ad.records === false ? [] : cfg().oldTools ? RECORD_TOOLS : [RUN_COMMAND]), ...(ad.tools || [])];
async function runTool(ad, u) {
  const t = toolsOf(ad).find(x => x.name === u.name); if (!t) return `Unknown tool ${u.name}.`;
  const r = await t.run(t === RUN_COMMAND ? { ...u.input, by: u.by } : u.input || {}, ad); if (r && r.card) { r.card.feature = ad.feature; propose(r.card); } return r;
}
export async function ask(ad, text, update) {
  const c = cfg(), cv = conv(ad.feature); if (cv.busy) return;
  if (c.engine === "device") return askDevice(ad, text, update);
  let cl; try { cl = await client(); } catch (e) { cv.status = explain(e); return update(); }
  if (!c.model) { cv.status = "Pick a model first."; return update(); }
  const by = proposer(c);
  cv.busy = true; cv.status = ""; cv.view.push({ role: "user", text });
  const live = cv.live = { said: "", acts: [], phase: "sending the question", phaseAt: Date.now(), t0: Date.now() };
  const messages = [...cv.history, { role: "user", content: text }], usage = { input: 0, output: 0, cached: 0, written: 0 }, tools = toolsOf(ad);
  const words = ad.records === false || c.oldTools ? "" : `CORE's command line (run_command):\n${(await import("./command.js")).vocabText()}\n\n`;
  const system = `${BASE}\n\n${words}${ad.records === false ? "" : `Apps and their fields:\n${SCHEMA}\nThe records in view (compact; get_record for all of one):\n${JSON.stringify(recordsInView())}\n\n`}${ad.context ? ad.context() : ""}`;
  const tick = setInterval(() => { if (!cv.busy) return clearInterval(tick); update(true); }, 1000);
  update();
  try {
    for (let turn = 0; turn < 8; turn++) {
      if (live.said && !/\n\n$/.test(live.said)) live.said += "\n\n";
      const stream = cv.stream = cl.messages.stream({ model: c.model, max_tokens: 16000, system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }], tools: tools.map(({ name, description, input_schema, eager_input_streaming }) => ({ name, description, input_schema, ...(eager_input_streaming ? { eager_input_streaming } : {}) })), messages });
      live.phase = turn ? "thinking about what it found" : "thinking"; live.phaseAt = Date.now(); update(true);
      stream.on("streamEvent", ev => { if (ev.type !== "content_block_start") return; const b = ev.content_block.type; live.phase = /thinking/.test(b) ? "thinking" : b === "tool_use" ? "looking something up" : "writing"; live.phaseAt = Date.now(); update(true); });
      stream.on("text", d => { live.said += d; live.phase = "writing"; update(true); });
      const msg = await stream.finalMessage(); cv.stream = null;
      usage.input += msg.usage.input_tokens || 0; usage.output += msg.usage.output_tokens || 0; usage.cached += msg.usage.cache_read_input_tokens || 0; usage.written += msg.usage.cache_creation_input_tokens || 0;
      messages.push({ role: "assistant", content: msg.content });
      if (msg.stop_reason === "refusal") { live.said += "\n\n(It declined to answer this one.)"; break; }
      if (msg.stop_reason === "max_tokens") { live.said += "\n\n(The answer was cut off at its length limit. Ask for the rest, or something shorter.)"; break; }
      const uses = msg.content.filter(b => b.type === "tool_use"); if (msg.stop_reason !== "tool_use" || !uses.length) break;
      const results = [];
      for (const u of uses) {
        const t = tools.find(x => x.name === u.name); live.phase = t && t.busy ? t.busy : "looking it up"; live.phaseAt = Date.now(); update(true);
        let r; try { r = await runTool(ad, { ...u, by }); } catch (er) { r = { error: er.message || String(er) }; }
        try { live.acts.push(t && t.doing ? t.doing(u.input || {}) : u.name); } catch (er) {}
        if (typeof r === "string") results.push({ type: "tool_result", tool_use_id: u.id, content: r });
        else if (r.error) results.push({ type: "tool_result", tool_use_id: u.id, is_error: true, content: r.error });
        else if (!r.card) results.push({ type: "tool_result", tool_use_id: u.id, content: (r.text || "Done.") + (r.cards.length ? ` Proposed as ${r.cards.map(c => c.id).join(", ")}: waiting for a person to apply; nothing has changed yet.` : "") });
        else { r.card.by = by; results.push({ type: "tool_result", tool_use_id: u.id, content: `Proposed as ${r.card.id}. It waits for a person to apply it; nothing has changed yet.${r.card.problems.length ? " Notes: " + r.card.problems.join("; ") : ""}` }); }
      }
      messages.push({ role: "user", content: results }); update(true);
      if (turn === 7) live.said += "\n\n(It stopped after eight steps of looking things up. Ask it to carry on, or narrow the question.)";
    }
    cv.history = messages; cv.usage = usage;
  } catch (e) { cv.stream = null; cv.status = explain(e); if (!live.said && !live.acts.length) cv.view.pop(); }
  clearInterval(tick); cv.busy = false;
  if (live.said || live.acts.length) cv.view.push({ role: "shown", text: live.said || "(No written answer: see the changes proposed.)", acts: live.acts, secs: Math.round((Date.now() - live.t0) / 1000) });
  cv.live = null; update();
}
// the browser's own model (Chrome's built-in one, and Edge's where it's switched on), through the Prompt API: it runs on
// this computer, nothing is sent and no key is needed. It's small, so it sees a short summary and answers in one piece,
// as JSON: its answer and any changes it proposes (through the same tools, so they wait in the same queue).
export const LM = () => (typeof self !== "undefined" && (self.LanguageModel || (self.ai && self.ai.languageModel))) || null;
export async function deviceAvailability() { const L = LM(); if (!L) return "missing";
  try { if (L.availability) return await L.availability({ expectedOutputs: [{ type: "text", languages: ["en"] }] }); const c = await L.capabilities(); return c.available === "readily" ? "available" : c.available === "after-download" ? "downloadable" : "unavailable"; }
  catch (e) { return "unavailable"; } }
export const DEVICE_SAY = { missing: "This browser has no built-in model. Chrome has one on desktop (Windows, macOS, Linux): use a recent Chrome, and if it still says this, turn on chrome://flags/#prompt-api-for-gemini-nano and restart. Edge has one in its Canary and Dev builds.",
  unavailable: "This browser has a built-in model, but it can't run here: it needs a computer with enough memory and storage (about 22 GB free), and it isn't offered on phones.",
  downloadable: "The browser's model isn't on this computer yet. Get it once (a few gigabytes, from the browser's maker); after that it works offline.", downloading: "The browser is downloading its model…", available: "The browser's own model is ready. Questions stay on this computer." };
let deviceSession = null;
export async function deviceSessionFor(onProgress) {
  if (deviceSession) return deviceSession; const L = LM(); if (!L) throw Object.assign(new Error(DEVICE_SAY.missing), { kind: "local" });
  const system = `You help on a construction project in CORE (a demonstration with fictional data). Today is ${TODAY}. Be brief and plain; Canadian spelling; write dates as DDMMMYYYY. Cite record ids. You only propose changes; a person applies them. Answer as JSON: "answer" (your reply) and "proposals" (only when the user asks for a change: each a tool's name and its input as a JSON object written as text; otherwise an empty list).`;
  const opts = { monitor(m) { m.addEventListener("downloadprogress", e => onProgress && onProgress(e.loaded)); }, expectedOutputs: [{ type: "text", languages: ["en"] }] };
  deviceSession = L.availability ? await L.create({ ...opts, initialPrompts: [{ role: "system", content: system }] }) : await L.create({ ...opts, systemPrompt: system });
  return deviceSession;
}
async function askDevice(ad, text, update) {
  const cv = conv(ad.feature), by = proposer({ engine: "device" }), tools = toolsOf(ad).filter(t => t.proposes);
  cv.busy = true; cv.status = ""; cv.view.push({ role: "user", text });
  cv.live = { said: "", acts: [], phase: "thinking, on this computer", phaseAt: Date.now(), t0: Date.now() }; update();
  try {
    const s = await deviceSessionFor(p => { cv.live.phase = `downloading the browser's model: ${Math.round(p * 100)}%`; update(true); });
    const ctxText = `${ad.records === false ? "" : `The records in view (id | title | status | owner | date):\n${localLines()}\n\n`}${ad.context ? String(ad.context()).slice(0, 4000) : ""}`;
    const prompt = `${ctxText}\n\nYou may propose, with these tools:\n${tools.map(t => `${t.name} (${Object.keys(t.input_schema.properties).join(", ")}): ${t.description}`).join("\n")}\n\nThe user asks: ${text}`;
    const schema = { type: "object", properties: { answer: { type: "string" }, proposals: { type: "array", items: { type: "object", properties: { tool: { type: "string", enum: tools.map(t => t.name) }, input: { type: "string" } }, required: ["tool", "input"] } } }, required: ["answer", "proposals"] };
    let raw; try { raw = await s.prompt(prompt, { responseConstraint: schema }); } catch (e) { if (/constraint|schema/i.test(e.message || "")) raw = JSON.stringify({ answer: await s.prompt(prompt), proposals: [] }); else throw e; }
    let j; try { j = JSON.parse(raw); } catch (e) { j = { answer: raw, proposals: [] }; }
    const notes = []; let n = 0;
    for (const p of (j.proposals || []).slice(0, 10)) { let input; try { input = typeof p.input === "string" ? JSON.parse(p.input) : p.input; } catch (e) { notes.push(`${p.tool}: its input wasn't JSON`); continue; }
      const r = await runTool(ad, { name: p.tool, input }); if (r && r.card) { r.card.by = by; n++; } else if (r && r.cards) n += r.cards.length; else if (r && r.error) notes.push(r.error); }
    cv.view.push({ role: "shown", text: String(j.answer || "") + (n ? `\n\n(${n} change${n === 1 ? "" : "s"} proposed: ${n === 1 ? "it waits" : "they wait"} for you below. Nothing has changed yet.)` : "") + (notes.length ? `\n\n(Some proposals couldn't be made: ${notes.join("; ")})` : ""), acts: [], secs: Math.round((Date.now() - cv.live.t0) / 1000) });
  } catch (e) { cv.view.pop(); deviceSession = null; cv.status = e.kind ? e.message : /quota|too large|exceed/i.test(e.message || "") ? "That was too much for the browser's model. Pick one project at the top, or ask something shorter." : `The browser's model couldn't answer: ${e.message || e}`; }
  cv.busy = false; cv.live = null; update();
}

// a little Markdown, and record ids made into links
export function md(s) {
  const link = t => t.replace(/\b([a-z]+(?:-[a-z0-9]+)*-\d[\w.]*)\b/g, id => { const a = appOf(id); return a ? `<a href="#/${a.id}/${id}">${id}</a>` : id; });
  const inline = t => link(esc(t)).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/`([^`]+)`/g, "<code>$1</code>");
  const out = []; let list = null;
  for (const line of String(s).split("\n")) { const h = /^(#{1,4})\s+(.*)/.exec(line), li = /^\s*(?:[-*•]|\d+\.)\s+(.*)/.exec(line);
    if (li) { if (!list) list = []; list.push(`<li>${inline(li[1])}</li>`); continue; }
    if (list) { out.push(`<ul>${list.join("")}</ul>`); list = null; }
    if (h) out.push(`<h4>${inline(h[2])}</h4>`); else if (line.trim()) out.push(`<p>${inline(line)}</p>`); }
  if (list) out.push(`<ul>${list.join("")}</ul>`); return out.join("");
}

// ---------------------------------------------------------------- a change, as a card: what it would do, and its buttons
const fmt = v => { if (v && typeof v === "object") v = Object.entries(v).filter(([, x]) => x != null && x !== "").map(([k, x]) => `${k} ${typeof x === "object" ? JSON.stringify(x) : x}`).join(", ");
  return v == null || v === "" ? `<span class="mut">empty</span>` : /^\d{4}-\d\d-\d\d$/.test(String(v)) ? fdate(v) : esc(String(v).length > 160 ? String(v).slice(0, 159) + "…" : v); };
const stamp = iso => { const d = new Date(iso); return isNaN(d) ? "" : fdate(d.toISOString().slice(0, 10)) + " " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
export function cardHtml(k) {
  const def = KINDS[k.kind] || {}, open = def.open ? def.open(k) : null, said = k.command || (k.kind === "update" && k.target && index.has(k.target.id) ? sayChange(k.target.id, k.fields) : "");
  return `<div class="cl-card${k.state === "applied" ? " done" : ""}" data-card="${esc(k.id)}"><p><b>${esc(k.title || k.kind)}</b> <small class="mut">${esc(k.id)} · proposed by ${esc(k.by.label)}${k.at ? ` · ${stamp(k.at)}` : ""}</small></p>
    ${said ? `<p class="small">${k.command ? "From the command" : "As a command"} <button type="button" class="linkish" data-cmd-edit="${esc(said)}" title="Put it in the command line, to edit and run again"><code>${esc(said)}</code></button></p>` : ""}${def.preview ? `<div class="ai-preview">${def.preview(k)}</div>` : ""}${(k.kind === "update" || k.kind === "add") && k.state !== "applied" && k.state !== "dropped" ? `<div class="ai-whatif" data-whatif="${esc(k.id)}"></div>` : ""}
    ${Object.keys(k.fields || {}).length ? `<table class="cl-diff"><tbody>${Object.entries(k.fields).map(([f, v]) => `<tr><th>${esc(f)}</th>${k.before && f in k.before ? `<td class="was">${fmt(k.before[f])}</td><td>→</td>` : ""}<td class="now">${fmt(v)}</td></tr>`).join("")}</tbody></table>` : ""}
    ${k.why ? `<p class="small mut">${esc(k.why)}</p>` : ""}${k.problems && k.problems.length ? `<p class="small warnline">${k.problems.map(esc).join("; ")}</p>` : ""}${k.error && k.state !== "applied" ? `<p class="small warnline">${esc(k.error)}</p>` : ""}${k.result && k.state === "applied" ? `<p class="small">${esc(k.result)}</p>` : ""}
    <p class="row">${k.state === "applied" ? `<span class="pill good">Applied by ${esc(k.appliedBy)} · ${stamp(k.appliedAt)}${k.trace ? ` · TRACE ${k.trace}` : ""}</span>${open ? ` <a href="${esc(open)}">Open it</a>` : ""}${def.undo ? ` <button class="linkish" data-undo-card="${esc(k.id)}">Undo</button>` : ""}`
      : k.state === "dropped" ? `<span class="pill">Turned down</span>` : `<button class="btn main" data-apply-card="${esc(k.id)}">Apply</button><button class="btn" data-drop-card="${esc(k.id)}">Not this one</button>${k.state === "undone" ? ` <span class="pill warn">undone</span>` : ""}`}</p></div>`;
}
// the buttons on any card, wherever cards are shown: one handler
export async function onCardClick(e, after) {
  const ce = e.target.closest("[data-cmd-edit]"); if (ce) { (await import("./command.js")).commandBar(ce.dataset.cmdEdit); return true; }
  const b = e.target.closest("[data-apply-card], [data-drop-card], [data-undo-card]"); if (!b) return false;
  const k = queue.find(x => x.id === (b.dataset.applyCard || b.dataset.dropCard || b.dataset.undoCard)); if (!k) return true;
  if (b.dataset.dropCard) { drop(k); toast("Turned down: nothing changed"); }
  else { b.disabled = true; const res = b.dataset.applyCard ? await apply(k) : await undo(k); toast(res.ok ? (res.said || "Done") : res.said); }
  if (after) after(); return true;
}

// ---------------------------------------------------------------- the panel every feature mounts
// mountPanel(el, adapter): the picker, quick questions, the conversation, a box to ask, and this feature's changes
export function mountPanel(el, ad, { title = "✳ Ask", intro = "" } = {}) {
  const cv = conv(ad.feature);
  el.classList.add("ai-panel"); el.setAttribute("aria-label", `${title}: the assistant for ${ad.name}`);
  el.innerHTML = `<header class="ai-head"><h2>${esc(title)}</h2><span class="ai-pickwrap"></span></header>${intro ? `<p class="small mut">${intro}</p>` : ""}
    <div class="row cl-quick ai-quick">${(ad.quick || []).map(([l], i) => `<button type="button" class="btn small" data-q="${i}">${esc(l)}</button>`).join("")}</div>
    <div class="cl-out ai-out" aria-live="polite"></div><div class="ai-status"></div>
    <form class="cl-ask ai-ask"><textarea name="q" rows="2" placeholder="${esc(ad.placeholder || "Ask, or ask for a change")}"></textarea><button class="btn main">Ask</button></form>
    <div class="ai-cards"></div><p class="small mut ai-foot"></p>`;
  const $ = s => el.querySelector(s);
  const drawPick = () => { $(".ai-pickwrap").innerHTML = pickerHtml(); };
  const drawOut = () => {
    const shown = cv.view;
    const live = cv.live, secs = t => Math.round((Date.now() - t) / 1000);
    $(".ai-out").innerHTML = shown.map(m => m.role === "user" ? `<div class="cl-msg cl-you">${esc(cv.labels.get(m.text) || m.text)}</div>` : `<div class="cl-msg cl-claude">${md(m.text)}${m.acts && m.acts.length ? `<p class="cl-act done">It ${esc(m.acts.join(", "))}, in ${m.secs} s.</p>` : ""}</div>`).join("")
      + (live ? `<div class="cl-msg cl-claude">${md(live.said)}<p class="cl-act"><span class="cl-dot"></span>${live.acts.length ? esc(live.acts.join(" · ")) + " · " : ""}${esc(live.phase)}${secs(live.phaseAt) >= 2 ? ` ${secs(live.phaseAt)} s` : ""}${secs(live.t0) > 45 ? ` <span class="mut">(${secs(live.t0)} s so far: a long question can take a minute or two)</span>` : ""}</p></div>` : "");
    const o = $(".ai-out"); o.hidden = !o.innerHTML; o.scrollTop = o.scrollHeight;
  };
  const drawRest = () => {
    const c = cfg(), ok = ready(c);
    $(".ai-status").innerHTML = cv.status || cv.busy || !ok ? `<p class="cl-status ${cv.busy ? "" : "warn"}" role="status">${esc(cv.status || (!ok ? (c.engine === "device" ? DEVICE_SAY.missing : c.key ? "Pick a model above." : "Pick the browser's own model above, or add your Anthropic API key under Ask Claude.") : "Working…"))}${cv.busy ? ` <button type="button" class="btn small" data-stop>Stop</button>` : ""}${!c.key && c.engine !== "device" ? ` <a href="#/claude">Add a key</a>` : ""}</p>` : "";
    for (const b of el.querySelectorAll("[data-q], .ai-ask button, .ai-ask textarea")) b.disabled = cv.busy || !ok;
    const mine = queue.filter(k => k.feature === ad.feature && k.state !== "dropped").slice(-8), w = waiting();
    $(".ai-cards").innerHTML = mine.length ? `<h3>Changes proposed here <small class="mut">${waiting(ad.feature).length} waiting</small></h3>${mine.map(cardHtml).join("")}` : "";
    $(".ai-foot").innerHTML = `${cv.usage ? `Last answer: ${(cv.usage.input + cv.usage.cached + (cv.usage.written || 0)).toLocaleString("en-CA")} tokens read, ${cv.usage.output.toLocaleString("en-CA")} written. ` : ""}${w.length ? `<a href="#/proposals">${w.length} change${w.length === 1 ? "" : "s"} waiting across CORE</a>. ` : ""}${cv.view.length ? `<button type="button" class="linkish" data-clear>Start again</button>` : ""}`;
  };
  const update = liveOnly => { if (!el.isConnected) return; drawOut(); if (!liveOnly) drawRest(); else { const st = $(".ai-status"); if (cv.busy && !st.innerHTML) drawRest(); } };
  const full = () => { drawPick(); drawOut(); drawRest(); };
  const off = onChange(() => { if (!el.isConnected) return off(); drawPick(); drawRest(); });
  const go = async q => { if (!q || cv.busy) return; await ask(ad, q, update); };
  el.addEventListener("submit", e => { if (!e.target.classList.contains("ai-ask")) return; e.preventDefault(); const ta = e.target.q, q = ta.value.trim(); ta.value = ""; go(q); });
  el.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey && e.target.matches(".ai-ask textarea")) { e.preventDefault(); e.target.form.requestSubmit(); } });
  el.addEventListener("change", e => { if (e.target.matches("[data-ai-pick]")) { pick(e.target.value); cv.status = ""; full(); } });
  el.addEventListener("click", async e => {
    if (await onCardClick(e, full)) return;
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.q != null) { const [l, q] = ad.quick[+b.dataset.q]; if (typeof q === "function") { const t = q(); if (t && t.fill) { const ta = $(".ai-ask textarea"); ta.value = t.fill; ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); return; } cv.labels.set(t, l); return go(t); } cv.labels.set(q, l); return go(q); }
    if (b.hasAttribute("data-stop")) { if (cv.stream) cv.stream.abort(); return; }
    if (b.hasAttribute("data-clear")) { cv.history = []; cv.view = []; cv.usage = null; cv.status = ""; return full(); }
  });
  // a key saved, with no models listed yet: list them now
  const c0 = cfg(); if (c0.key && !(c0.models || []).length && c0.engine !== "device") loadModels(c0).then(full).catch(e => { cv.status = explain(e); full(); });
  full();
  return { ask: q => go(q), fill: t => { const ta = $(".ai-ask textarea"); ta.value = t; ta.focus(); }, label: (q, l) => cv.labels.set(q, l), redraw: full };
}
