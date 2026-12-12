// CORE's engine: one set of records for every app, the links between them (both ways), the router, search,
// and the register screen every tracker shares: headline numbers that filter, a list, and a record that opens to its
// details, everything it links to and everything that links to it. Edits stay in this browser (SQLite; engine/store.js).
import * as D from "./data.js";
import { SOURCES, fresh, seedRows, past, expectMissing, EXPECT_SQL, PROJECT } from "./demo.js";
import * as S from "../engine/store.js";
import * as T from "../engine/time.js";
import { APPS, appById, GROUPS, late, day, today, termOf } from "./apps.js";
import { calendarInto, DATES } from "./calendar.js";
import { icon, appIcon } from "./icons.js";
import { emit } from "../engine/loop.js";
import { attach, dateOf } from "./complete.js";
import { me, record as traceRecord } from "../engine/trust.js";
import "../pulse/share.js";   // PULSE's report types and share format (PulseShare): a field report's own labels
import { ganttView, wireGantt, gstate, activitiesFor, waitingOn, whatItIs, slip, status as actStatus, holdsKnown } from "./schedule.js";
export const $ = s => document.querySelector(s);
export const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
export const money = v => v == null || v === "" ? "—" : (v < 0 ? "−$" : "$") + Math.abs(Math.round(v)).toLocaleString("en-CA");
export const short$ = v => v >= 1e9 ? "$" + (v / 1e9).toFixed(2) + "B" : v >= 1e6 ? "$" + (v / 1e6).toFixed(1) + "M" : v >= 1e3 ? "$" + Math.round(v / 1e3) + "k" : money(v);
// dates are always DDMMMYYYY (19APR2027), times DDMMMYYYY HH:MM on a 24-hour clock, months MMMYYYY
// (a value that isn't a date comes back escaped, since every caller puts the result straight into the page)
export const fdate = s => esc(T.fdate(s)), fstamp = s => esc(T.fstamp(s));
export const { fmonth, ftime } = T;
export const dshort = fdate, dlong = fdate;
export const { pdate } = T;   // a date typed as 19APR2027 (or 19 Apr 2027, or 2027-04-19) back to an ISO date; null if it isn't one
export const DISCLAIMER = "Demonstration only. Not production software: built to show how project information connects. Every project, company, person and number here is fictional.";

// ---------------------------------------------------------------- the records
// kept in the engine's store (SQLite; engine/store.js): loaded once here, before any app reads a record. Without
// WebAssembly (Lockdown Mode turns it off) there's no SQLite, so CORE says so instead of opening.
if (typeof WebAssembly !== "object") { document.body.innerHTML = `<main id="main"><p class="demo" role="alert">CORE needs WebAssembly, which this browser has turned off (Lockdown Mode does this). Turn it off for this site, or use another device.</p></main>`; await new Promise(() => {}); }
// (CORE's own are there once it has kept its list of kinds, meta: before that, the store may hold only what Xtrůd and PULSE wrote)
// Nothing kept yet: the demonstration is written first (demo.js), as a 2.0 page would; edited: changed since it was
let stored = await S.load();
if (!stored || !stored.meta) { const rows = seedRows(stored); await S.seed(rows, past(rows)); stored = await S.load(); }
// (a store written before some open items had an Expected to clear gets those dates once, as nobody's, where the record is as written: demo.js)
else { const more = expectMissing((await S.query(EXPECT_SQL).catch(() => [])).map(r => [r.kind, r.id, r.data, r.pos])); if (more.length) { await S.write(more, [], false, [], null); stored = await S.load(); } }
const saved = stored && stored.meta ? stored : null, keptKinds = saved && saved.meta[0] && saved.meta[0].list;
const touched = saved ? !!(await S.query("select exists(select 1 from changes where n > (select min(n) from changes where kind = 'meta')) e").catch(() => [{ e: 1 }]))[0].e : false;
if (saved) { delete saved.meta; for (const k of keptKinds || []) if (!saved[k]) saved[k] = []; }   // a list emptied stays empty
// saved data is taken only where it has the right shape: a list that isn't one is left at the demo's own
export const db = saved ? Object.assign(fresh(), Object.fromEntries(Object.entries(saved).filter(([k, v]) => !(k in SOURCES) || Array.isArray(v)))) : fresh();
if (!saved && stored && stored["field-reports"]) db["field-reports"].push(...stored["field-reports"].filter(r => !db["field-reports"].some(d => d.id === r.id)));   // PULSE's, written before CORE kept anything: in with the demo's
// persist: what changed since the last time (a record, or its place in its list), record by record, at the end of the current task (so a burst is one write)
const kept = new Map(), keyOf = (k, id) => k + "\u0000" + id;
if (saved) for (const [k, v] of Object.entries(db)) if (Array.isArray(v)) v.forEach((r, i) => kept.set(keyOf(k, r.id), i + " " + JSON.stringify(r)));
let due = false;
export const persist = () => { if (due) return; due = true; queueMicrotask(() => { due = false; const put = [], seen = new Set(), lists = Object.keys(db).filter(k => Array.isArray(db[k]));
  for (const [k, id, r, i] of [["meta", "kinds", { id: "kinds", list: lists }, 0], ...lists.flatMap(k => db[k].map((r, i) => [k, r.id, r, i]))]) { const key = keyOf(k, id), j = JSON.stringify(r); seen.add(key); if (kept.get(key) !== i + " " + j) { kept.set(key, i + " " + j); put.push([k, id, j, i]); } }
  const del = [...kept.keys()].filter(key => !seen.has(key)).map(key => { kept.delete(key); return key.split("\u0000"); });
  S.write(put, del); }); };
export async function resetDemo() { try { localStorage.removeItem("taskiap.schedule.edits"); } catch (e) {} await S.clear(); location.reload(); }
export const edited = () => touched;
// live: another tab wrote (a 2.0 app, or CORE in another tab), heard on the store's channel: those kinds are read again
// from the store and the page drawn again, a burst at once; while a box here is being typed in, the drawing waits for it
let news = new Set(), newsAt = 0;
S.heard(kinds => { for (const k of kinds) if (k !== "meta" && (Array.isArray(db[k]) || !k.startsWith("model-"))) news.add(k); clearTimeout(newsAt); newsAt = setTimeout(takeIn, 100); });
async function takeIn() {
  const ks = [...news]; news = new Set(); if (!ks.length) return;
  for (const k of ks) { const rows = (await S.list(k).catch(() => null)) || [], list = db[k] || (db[k] = []); list.splice(0, list.length, ...rows);
    for (const key of [...kept.keys()]) if (key.startsWith(k + "\u0000")) kept.delete(key);
    rows.forEach((r, i) => kept.set(keyOf(k, r.id), i + " " + JSON.stringify(r))); }
  reindex(); redraw();
}
const redraw = () => { const a = document.activeElement; if (a && a.matches("input, textarea, select") && a.closest("#main, #drawer")) return a.addEventListener("blur", redraw, { once: true }); window.dispatchEvent(new Event("hashchange")); };

// every record by its id, and what links to what: a record links to the ids in its links, and to any id one of its
// fields holds (a work package, an organization, the meeting it came from); the reverse is worked out, not stored
export let index = new Map(), backlinks = new Map();
export function reindex() {
  index = new Map(); backlinks = new Map();
  for (const [k, app] of Object.entries(SOURCES)) for (const r of db[k]) index.set(r.id, { app, data: k, r });
  for (const m of db.meetings) for (const it of m.items || []) for (const id of D.L(it[2])) addBack(id, m.id);
  for (const { r } of index.values()) for (const id of linksOf(r)) addBack(id, r.id);
}
function addBack(to, from) { if (to === from || !index.has(to)) return; if (!backlinks.has(to)) backlinks.set(to, new Set()); backlinks.get(to).add(from); }
const REF_FIELDS = ["parent", "wbs", "activity", "vendor", "org", "contact", "from", "cwp", "pwp", "po", "firm", "authority", "portfolio", "host", "at", "owner", "standard", "set", "factory"];
// record ids in free text (a meeting's notes): the words shaped like ids that name a record
const ID_RE = /\b[a-z]+(?:-[a-z0-9.]+)*-\d[\w.]*\b/g;
export const idsIn = text => [...new Set((String(text || "").match(ID_RE) || []).map(id => id.replace(/\.+$/, "")))].filter(id => index.has(id));
// an activity by its id or name (a progress record from PULSE names one as it was typed)
export const activityNamed = name => { const want = String(name || "").trim().toLowerCase(); return db.activities.find(a => a.id === want) || db.activities.find(a => a.name.toLowerCase() === want) || db.activities.find(a => want.length > 3 && a.name.toLowerCase().includes(want)); };
export function linksOf(r) {
  const out = new Set([...D.L(r.links), ...D.L(r.after), ...D.L(r.with)]);   // (an activity's predecessors are links too)
  for (const f of REF_FIELDS) if (r[f] && index.has(r[f])) out.add(r[f]);
  for (const it of r.items || []) for (const id of D.L(it[2])) out.add(id);
  // ids written in a meeting's notes, or anywhere in a field report's text, link themselves; a progress report, its activity
  for (const t of [r.notes, r.text, ...(r.fields && typeof r.fields === "object" ? Object.values(r.fields) : [])]) if (typeof t === "string") for (const id of idsIn(t)) out.add(id);
  if (r.type === "progress" && r.fields) { const a = activityNamed(r.fields.activity); if (a) out.add(a.id); }
  return [...out].filter(id => id !== r.id && index.has(id));
}
reindex();
export const rec = id => index.get(id);
export const titleOf = r => r ? r.title || r.name || r.summary || r.id : "";
export const appOf = id => { const x = index.get(id); return x && appById[x.app]; };

// ---------------------------------------------------------------- what's in view: everything, a portfolio, or a project
// A project sees its own records, what its portfolio shares (records whose project is the portfolio's id) and what
// belongs to the whole company (no project). A portfolio sees its projects' records and its shared ones.
export const isPortfolio = id => db.portfolios.some(p => p.id === id);
export const portfolioOf = id => isPortfolio(id) ? id : ((db.projects.find(p => p.id === id) || {}).portfolio || "");
export const projectsIn = pf => db.projects.filter(p => pf === "ALL" || p.portfolio === pf).map(p => p.id);
const saved0 = (() => { try { return localStorage.getItem("taskiap.workspace.project"); } catch (e) { return null; } })();
export const ctx = { project: saved0 && (saved0 === "ALL" || index.has(saved0)) ? saved0 : PROJECT };
export function inProject(r) {
  const c = ctx.project;
  if (c === "ALL" || !r.project || r.project === c) return true;
  if (isPortfolio(c)) return projectsIn(c).includes(r.project);
  return r.project === portfolioOf(c);
}
export const shared = r => isPortfolio(r.project);   // shared across a portfolio
// (a record placed at a project in view, like a trailer on its site, is in view too, and so is a host's site-office project)
export const viewIds = () => { const c = ctx.project, ps = c === "ALL" ? db.projects : isPortfolio(c) ? db.projects.filter(p => p.portfolio === c) : db.projects.filter(p => p.id === c); return new Set(ps.flatMap(p => [p.id, ...db.projects.filter(q => q.host === p.id).map(q => q.id)])); };
const scoped = (app, rs) => { if (app.global) return rs; const v = app.alsoAt && viewIds(); return rs.filter(r => inProject(r) || (v && v.has(r[app.alsoAt]))); };   // lessons, procedures and the CRM belong to the whole company
export const people = () => [...new Set([...index.values()].flatMap(({ r }) => [r.owner, r.by, r.raised, r.to, r.chair, r.pm]).filter(Boolean))].sort();

// ---------------------------------------------------------------- status: an app may work it out, or a record carries it
export const statusOf = (app, r) => app && app.status ? app.status(r) : r.status || r.stage || "";
export function tone(app, s) { return (app && app.statuses && app.statuses[s]) || "muted"; }
export const pill = (app, r) => { const s = statusOf(app, r); return s ? `<span class="pill ${tone(app, s)}">${esc(s)}</span>` : ""; };

// a link to a record: its id and a short title, opening the record wherever it lives
export function chip(id, { title = true } = {}) {
  const x = index.get(id); if (!x) return `<span class="chip dead" title="not in this demo">${esc(id)}</span>`;
  const a = appById[x.app]; return `<a class="chip" href="#/${x.app}/${encodeURIComponent(id)}" title="${esc(a ? a.name : "")}: ${esc(titleOf(x.r))}"><b>${esc(id)}</b>${title ? `<span>${esc(titleOf(x.r)).slice(0, 60)}</span>` : ""}</a>`;
}

// a field's value as the list and the record show it
export function show(f, r, wide) {
  const v = r[f.k];
  if (f.type === "status") return pill(appById[index.get(r.id) ? index.get(r.id).app : ""], r);
  if (v == null || v === "") return wide ? `<span class="none">—</span>` : "";
  if (f.type === "money") return money(v);
  if (f.type === "date") { const lateNow = (f.k === "due" || f.k === "verify" || f.k === "need" || f.k === "review") && late({ ...r, due: v }); return `<span class="${lateNow ? "late" : ""}">${dshort(v)}${lateNow ? ` · ${today - day(v)}d late` : ""}</span>`; }
  if (f.type === "pct") return `<span class="bar"><i style="width:${Math.min(100, v)}%"></i></span> ${v}%`;
  if (f.type === "pct1") return Math.round(v * 100) + "%";
  if (f.type === "bool") return v ? "Yes" : "No";
  if (f.type === "ref") return index.has(v) ? chip(v, { title: wide }) : esc(v);
  if (f.type === "links") return D.L(v).map(id => chip(id, { title: wide })).join(" ");
  if (f.type === "project") return isPortfolio(v) ? `<span class="proj shared" title="Shared across ${esc(titleOf(rec(v).r))}">${esc(v)} · shared</span>` : index.has(v) ? `<span class="proj">${esc(v)}</span>` : esc(v);
  if (f.type === "long") return wide ? `<span class="longtext">${esc(v)}</span>` : esc(String(v).slice(0, 90));
  if (f.type === "num") return Number(v).toLocaleString("en-CA");
  if (f.type === "stamp") return esc(ftime(new Date(v)));
  // a position as it came (a GPS fix, a photo's own), with how sure it is; the link is worked out from it (geo:, RFC 5870)
  if (f.type === "place") return v.latitude == null ? esc(v.name || "") : `${v.name ? esc(v.name) + ", its own position " : ""}<a href="geo:${+v.latitude},${+v.longitude}${v.accuracy != null ? `;u=${+v.accuracy}` : ""}" title="Open this position in this device's maps">${(+v.latitude).toFixed(6)}, ${(+v.longitude).toFixed(6)}</a> ±${v.accuracy != null ? +(+v.accuracy).toFixed(1) + " m" : "? m"}`;
  return esc(v);
}

// ---------------------------------------------------------------- this browser's choices: the menu, the look, each list's columns
export const prefs = (() => { try { return JSON.parse(localStorage.getItem("taskiap.workspace.prefs") || "{}") || {}; } catch (e) { return {}; } })();
export const savePrefs = () => { try { localStorage.setItem("taskiap.workspace.prefs", JSON.stringify(prefs)); } catch (e) {} };
const TITLES = ["title", "name", "summary"];
export const columnsOf = app => { const tk = (app.fields.find(f => TITLES.includes(f.k)) || {}).k, chosen = (prefs.cols || {})[app.id] || app.columns || app.fields.slice(0, 4).map(f => f.k);
  return [tk, ...chosen.filter(k => k !== tk)].filter(Boolean); };

// the ways to see a list, shown as tabs at the top of it
const VIEW_ICON = { gantt: "schedule", list: "list", board: "board", calendar: "calendar" },VIEW_NOTE = { gantt: "the plan in time", list: "every record", board: "cards by status", calendar: "by date" };
export function setView(appId, v) { (filters[appId] = filters[appId] || {}).view = v; }
// ---------------------------------------------------------------- the register screen
const filters = {};   // per app: { q, status, owner, kpi }
// the module that draws each page, for its "Code" link (expert mode): the registers are core.js's, defined in apps.js
const CODE_OF = { home: "views.js", metrics: "views.js", portfolio: "views.js", wbs: "views.js", model: "views.js", charts3d: "chart3d.js", calendar: "calendar.js", reports: "reports.js", budget: "budget.js", library: "library.js", lab: "lab.js", sops: "sops.js", atlas: "atlas.js", time: "time.js", control: "control.js", import: "importers.js", sql: "sqlapp.js", claude: "claude.js", oauth: "oauth.js", quantities: "civil.js", water: "civil.js", tools: "tools.js", forecast: "fmc-view.js", chase: "chase.js", proposals: "changes.js" };
export function header(app, extra = "") {
  const code = app.id ? `<a class="pagecode x-only" href="../source/#workspace/${CODE_OF[app.id] || "core.js"}" target="source" title="How this page is written">Code</a>` : "";
  return `<header class="apphead"><div><h1>${app.icon ? appIcon(app) : ""}${esc(app.name)}${app.group === "Experimental" ? ` <span class="pill warn" title="The whole site is an experiment; this more so">Experimental</span>` : ""}</h1><p class="blurb">${esc(app.blurb || "")} <a class="helplink" href="/help/#core-${esc(app.id)}" target="taskiap-help">Help</a>${code}</p></div>${extra}</header>
    <p class="demo" role="note"><b>Demonstration only.</b><span class="long"> Not production software: built to show how project information connects. All data is fictional.</span><span class="short"> Not production software; fictional data.</span></p>`;
}
// headline tiles are summaries: never green (the whitepaper, ch. 6), whatever tone their caller asks for; red and amber stay
export function tiles(list) {
  return `<div class="tiles">${list.map(([label, value, note, , t], i) => `<button class="tile ${String(t || "").replace(/\bgood\b/, "").trim()}" data-kpi="${i}"><small>${esc(label)}</small><b>${esc(value)}</b>${note ? `<span>${esc(note)}</span>` : ""}</button>`).join("")}</div>`;
}
export function register(app, host, openId) {
  const all = scoped(app, db[app.data]), F = filters[app.id] = filters[app.id] || {};
  const kpis = app.kpis ? app.kpis(all) : [];
  let rows = all;
  if (F.kpi != null && kpis[F.kpi]) rows = rows.filter(kpis[F.kpi][3]);
  if (F.status) rows = rows.filter(r => statusOf(app, r) === F.status);
  if (F.owner) rows = rows.filter(r => [r.owner, r.by, r.raised, r.to, r.chair].includes(F.owner));
  if (F.q) { const q = F.q.toLowerCase(); rows = rows.filter(r => JSON.stringify(r).toLowerCase().includes(q)); }
  if (F.cell) rows = rows.filter(r => r.status !== "Closed" && r.p === F.cell[0] && r.i === F.cell[1]);
  const statuses = [...new Set(all.map(r => statusOf(app, r)).filter(Boolean))], owners = [...new Set(all.flatMap(r => [r.owner, r.by, r.raised]).filter(Boolean))].sort();
  let ck = columnsOf(app); if (!db.projects.some(p => p.id === ctx.project) && app.fields.some(f => f.k === "project") && !ck.includes("project") && !app.global) ck = [ck[0], "project", ...ck.slice(1)];   // more than one project in view: say whose each row is
  const cols = ck.map(k => app.fields.find(f => f.k === k)).filter(Boolean), tk = cols[0] && cols[0].k;
  const picker = `<details class="colpick"${F.picking ? " open" : ""}><summary class="btn">Columns</summary><div class="pop">${app.fields.filter(f => f.type !== "links" && f.k !== tk).map(f => `<label><input type="checkbox" data-col="${esc(f.k)}"${cols.some(c => c.k === f.k) ? " checked" : ""}> ${esc(f.label)}</label>`).join("")}<button class="linkish" data-act="cols-reset">As it was</button></div></details>`;
  const views = [...(app.data === "activities" ? [["gantt", "Gantt"]] : []), ["list", "List"], ...(canBoard(app) ? [["board", "Board"]] : []), ...(DATES[app.data] ? [["calendar", "Calendar"]] : [])], want = F.view || (prefs.views || {})[app.id], view = views.some(v => v[0] === want) ? want : views[0][0];
  host.innerHTML = header(app, `<div class="headbtns">${app.data === "activities" ? `<button class="btn" data-planit="">Plan it with the crews</button>` : ""}<button class="btn" data-act="csv">Export CSV</button>${app.paste ? `<button class="btn main" data-act="paste">Paste from a text</button>` : `<button class="btn main" data-act="new">New</button>`}</div>`) +
    (views.length > 1 ? `<nav class="viewtabs" aria-label="Ways to see ${esc(app.name.toLowerCase())}">${views.map(([v, l]) => `<button data-view="${v}" class="${view === v ? "on" : ""}" aria-pressed="${view === v}"><i>${icon(VIEW_ICON[v])}</i>${l}<small>${VIEW_NOTE[v]}</small></button>`).join("")}</nav>` : "") +
    (kpis.length ? tiles(kpis.map((k, i) => [...k.slice(0, 3), null, (F.kpi === i ? "on " : "") + (k[4] || "")])) : "") +
    (app.heat ? heatmap(all) : "") +
    `<div class="toolbar"><input type="search" placeholder="Search ${esc(app.name.toLowerCase())}" value="${esc(F.q || "")}" data-f="q" aria-label="Search">
      <select data-f="status" aria-label="Status"><option value="">Any status</option>${statuses.map(s => `<option${F.status === s ? " selected" : ""}>${esc(s)}</option>`).join("")}</select>
      ${owners.length ? `<select data-f="owner" aria-label="Owner"><option value="">Anyone</option>${owners.map(s => `<option${F.owner === s ? " selected" : ""}>${esc(s)}</option>`).join("")}</select>` : ""}
      ${view === "list" ? picker : ""}
      <span class="count">${rows.length} of ${all.length}${F.kpi != null || F.status || F.owner || F.q || F.cell ? ` · <button class="linkish" data-act="clear">clear filters</button>` : ""}</span></div>` +
    (view === "gantt" ? ganttView(rows) : view === "board" ? board(app, rows) : view === "calendar" ? `<div class="calhost"></div>` : table(app, cols, rows));
  if (view === "gantt") wireGantt(host);
  if (view === "calendar") calendarInto(host.querySelector(".calhost"), { only: app.data, rows });
  if (view === "board") boardWire(app, host);
  host.onclick = e => {
    const k = e.target.closest("[data-kpi]"); if (k) { F.kpi = F.kpi === +k.dataset.kpi ? null : +k.dataset.kpi; register(app, host); return; }
    const v = e.target.closest("[data-view]"); if (v) { F.view = v.dataset.view; prefs.views = { ...(prefs.views || {}), [app.id]: F.view }; savePrefs(); register(app, host); return; }
    if (e.target.closest(".lane .addcard, .lane [data-addcard], .cal")) return;
    const a = e.target.closest("[data-act]"); if (a) { if (a.dataset.act === "csv") csv(app, rows, cols); else if (a.dataset.act === "new") edit(app); else if (a.dataset.act === "paste") import("./fieldreports.js").then(m => m.pasteDialog()); else if (a.dataset.act === "clear") { filters[app.id] = { view: F.view }; register(app, host); } else if (a.dataset.act === "cols-reset") { if (prefs.cols) delete prefs.cols[app.id]; savePrefs(); register(app, host); } return; }
    const gz = e.target.closest("[data-gz]"); if (gz) { gstate.zoom = gz.dataset.gz === "auto" ? null : gz.dataset.gz; register(app, host); return; }
    if (e.target.closest("[data-gg]")) { gstate.group = e.target.closest("[data-gg]").checked; register(app, host); return; }
    if (e.target.closest(".gantt2")) return;
    const h = e.target.closest("[data-heat]"); if (h) { const c = h.dataset.heat.split(",").map(Number); F.cell = F.cell && F.cell.join() === c.join() ? null : c; register(app, host); return; }
    const row = e.target.closest("tr[data-id], .card[data-id]"); if (row && !e.target.closest("a")) location.hash = `#/${app.id}/${encodeURIComponent(row.dataset.id)}`;
  };
  host.onchange = e => { const c = e.target.dataset.col; if (!c) return; const now = columnsOf(app).slice(1), next = e.target.checked ? [...now, c] : now.filter(k => k !== c);
    prefs.cols = { ...(prefs.cols || {}), [app.id]: next }; savePrefs(); F.picking = true; register(app, host); F.picking = false; };
  const dp = host.querySelector(".colpick"); if (dp) dp.ontoggle = () => { F.picking = dp.open; };
  host.oninput = e => { const f = e.target.dataset.f; if (!f) return; F[f] = e.target.value; clearTimeout(host._t); host._t = setTimeout(() => { register(app, host); const el = host.querySelector(`[data-f="${f}"]`); if (el && f === "q") { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }, f === "q" ? 150 : 0); };
  if (openId) drawer(openId);
}
const rowHTML = (app, cols, r) => `<tr data-id="${esc(r.id)}" tabindex="0" class="${late({ ...r, due: r[app.due || "due"] }) ? "islate" : ""}"><td class="id">${esc(r.id)}</td>${cols.map((f, i) => `<td class="${f.type === "money" || f.type === "num" ? "n" : ""}${i === 0 ? " main" : ""}">${i === 0 ? `<b>${esc(app.title ? app.title(r) : titleOf(r))}</b>` : show(f, r)}</td>`).join("")}</tr>`;
function table(app, cols, rows) {
  if (!rows.length) return `<div class="emptybox">Nothing matches. <button class="linkish" data-act="clear">Clear the filters</button></div>`;
  return `<div class="tablewrap"><table class="reg"><thead><tr><th>Id</th>${cols.map(f => `<th class="${f.type === "money" || f.type === "num" ? "n" : ""}">${esc(f.label)}</th>`).join("")}</tr></thead><tbody>${rows.map(r => rowHTML(app, cols, r)).join("")}</tbody></table></div>`;
}
// ---------------------------------------------------------------- the board: a list per status, cards dragged between them
// (Trello's way: a lane for each status in the order work moves, a card for each record, + Add a card at the foot of a
// lane; drag a card, or focus it and press Alt and an arrow, to move it on)
const RANK = { muted: 0, open: 1, warn: 2, bad: 3, good: 4 };
const statusKey = app => app.statusField || (app.status ? null : "status");
export const canBoard = app => !!(app.statuses && statusKey(app));
const lanesOf = (app, rows) => { const known = app.flow || Object.keys(app.statuses).sort((a, b) => RANK[app.statuses[a]] - RANK[app.statuses[b]]); return [...new Set([...known, ...rows.map(r => statusOf(app, r)).filter(Boolean)])]; };
const initials = n => String(n || "").split(/\s+/).filter(w => /^[A-Z]/.test(w)).slice(0, 2).map(w => w[0]).join("");
function card(app, r) {
  const due = r[app.due || "due"] || r.need || r.close, lt = late({ ...r, due }), who = r.owner || r.by || r.raised || "", links = linksOf(r).length, multi = !db.projects.some(p => p.id === ctx.project);
  return `<article class="card" data-id="${esc(r.id)}" draggable="true" tabindex="0" aria-label="${esc(titleOf(r))}, ${esc(statusOf(app, r))}"><b class="ct">${esc(app.title ? app.title(r) : titleOf(r))}</b>
    <div class="cm"><small class="cid">${esc(r.id)}</small>${due ? `<span class="due${lt ? " late" : ""}" title="${lt ? "Late" : "Due"}">${dshort(due)}</span>` : ""}${r.value && app.id !== "risks" ? `<span>${short$(r.value)}</span>` : ""}${multi && r.project ? `<span class="proj">${esc(r.project)}</span>` : ""}${links ? `<span title="${links} links">↔ ${links}</span>` : ""}${who ? `<span class="who" title="${esc(who)}">${esc(initials(who) || who.slice(0, 2))}</span>` : ""}</div></article>`;
}
function board(app, rows) {
  return `<div class="kanban">${lanesOf(app, rows).map(s => { const rs = rows.filter(r => statusOf(app, r) === s); return `<section class="lane" data-lane="${esc(s)}"><header><span class="pill ${tone(app, s)}">${esc(s)}</span><small>${rs.length}</small></header><div class="cards">${rs.map(r => card(app, r)).join("")}</div><button class="addc" data-addcard="${esc(s)}">+ Add a card</button></section>`; }).join("")}</div>
    <p class="small mut boardhint">Drag a card to another list, or focus it and press Alt and ← or →. Click a card to open it.</p>`;
}
function boardWire(app, host) {
  const k = statusKey(app), move = (id, to) => { const x = index.get(id); if (!x || statusOf(app, x.r) === to) return; update(id, k, to, `${app.statusLabel || "Status"}: ${statusOf(app, x.r)} → ${to} (on the board)`); };
  const kb = host.querySelector(".kanban"); let dragging = null;
  kb.ondragstart = e => { const c = e.target.closest(".card"); if (!c) return; dragging = c.dataset.id; e.dataTransfer.setData("text/plain", dragging); e.dataTransfer.effectAllowed = "move"; c.classList.add("dragging"); };
  kb.ondragend = e => { const c = e.target.closest(".card"); if (c) c.classList.remove("dragging"); kb.querySelectorAll(".lane.over").forEach(l => l.classList.remove("over")); dragging = null; };
  kb.ondragover = e => { const l = e.target.closest(".lane"); if (!l || !dragging) return; e.preventDefault(); kb.querySelectorAll(".lane.over").forEach(x => x !== l && x.classList.remove("over")); l.classList.add("over"); };
  kb.ondrop = e => { const l = e.target.closest(".lane"); if (!l) return; e.preventDefault(); const id = e.dataTransfer.getData("text/plain") || dragging; move(id, l.dataset.lane); };
  kb.onkeydown = e => { const c = e.target.closest(".card"); if (!c || !e.altKey || !/Arrow(Left|Right)/.test(e.key)) return; e.preventDefault(); const lanes = [...kb.querySelectorAll(".lane")].map(l => l.dataset.lane), at = lanes.indexOf(c.closest(".lane").dataset.lane), to = lanes[at + (e.key === "ArrowRight" ? 1 : -1)];
    if (to) { move(c.dataset.id, to); const again = host.querySelector(`.card[data-id="${CSS.escape(c.dataset.id)}"]`); if (again) again.focus(); } };
  kb.addEventListener("click", e => { const b = e.target.closest("[data-addcard]"); if (!b) return; e.stopPropagation(); const lane = b.closest(".lane"), f = document.createElement("form"); f.className = "addcard";
    f.innerHTML = `<textarea rows="2" placeholder="What is it?" aria-label="A new card's title"></textarea><div class="row"><button class="btn main small">Add card</button><button type="button" class="btn small" data-x>Cancel</button></div>`; b.replaceWith(f); const ta = f.querySelector("textarea"); ta.focus();
    const done = () => register(app, host);
    f.querySelector("[data-x]").onclick = done; ta.onkeydown = ev => { if (ev.key === "Enter" && !ev.shiftKey) { ev.preventDefault(); f.requestSubmit(); } else if (ev.key === "Escape") { ev.stopPropagation(); done(); } };
    f.onsubmit = ev => { ev.preventDefault(); const text = ta.value.trim(); if (!text) return done(); const tk = (app.fields.find(z => TITLES.includes(z.k)) || { k: "title" }).k, r = { id: nextId(app), project: ctx.project === "ALL" ? "riverside-tower-site-offices" : ctx.project, [tk]: text, [k]: lane.dataset.lane, log: [{ at: stamp(), what: "Added on the board" }] };
      if (app.global) delete r.project; db[app.data].unshift(r); persist(); reindex(); emit({ type: "added", app: app.id, id: r.id, by: me(), undo: { kind: "add", data: app.data, id: r.id } }); register(app, host); toast(`${r.id} added to ${lane.dataset.lane}`); const nf = host.querySelector(`.lane[data-lane="${CSS.escape(lane.dataset.lane)}"] [data-addcard]`); if (nf) nf.click(); }; }, true);
}
export function heatmap(rs) {
  const open = rs.filter(r => r.status !== "Closed");
  let h = `<div class="heatwrap"><div class="heat" role="table" aria-label="Risks by likelihood and impact">`;
  for (let p = 5; p >= 1; p--) { h += `<span class="hl">${p}</span>`; for (let i = 1; i <= 5; i++) { const n = open.filter(r => r.p === p && r.i === i).length, s = p * i; h += `<button class="hc ${s >= 15 ? "bad" : s >= 8 ? "warn" : "good"}" data-heat="${p},${i}" title="likelihood ${p}, impact ${i}: ${n} risk${n === 1 ? "" : "s"}">${n || ""}</button>`; } }
  return h + `<span></span>${[1, 2, 3, 4, 5].map(i => `<span class="hl">${i}</span>`).join("")}</div><p class="small mut">Likelihood up, impact across. Click a square for its risks.</p></div>`;
}
function csv(app, rows, cols) {
  const q = v => `"${String(v == null ? "" : Array.isArray(v) ? v.join(" / ") : v).replace(/"/g, '""')}"`, fs = app.fields;
  const text = [["id", ...fs.map(f => f.label)].map(q).join(","), ...rows.map(r => [r.id, ...fs.map(f => f.k === "status" ? statusOf(app, r) : r[f.k])].map(q).join(","))].join("\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/csv" })); a.download = `taskiap-demo-${app.id}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  toast(`${rows.length} ${app.name.toLowerCase()} saved as CSV`);
}

// ---------------------------------------------------------------- a record: every field changes where it shows
// Click a value (or tab to it and press Enter) to change it; Enter or leaving the field keeps it, Esc puts it back.
// The fields left empty wait under "Add a field"; links are added by id and taken off with ×; minutes gain lines.
const TITLE_KEYS = ["title", "name", "summary"];
const titleKey = r => TITLE_KEYS.find(k => k in r) || "title";
const stamp = () => ftime();
export const fieldsFor = x => FIELDS_OF[x.data] || (appById[x.app] || {}).fields || [];
const isEmpty = v => v == null || v === "";
// why a record exists, when a procedure made it: the chain from what started it, through each procedure step, to it
// more about a record, from other parts of CORE (FMC's forecast for it, say): each a function (id, record) → html
export const drawerExtras = [];
export const whyHtml = r => Array.isArray(r.why) && r.why.length ? `<section class="whychain"><h4>Why this exists</h4><ol>${r.why.map(l => `<li>${l.sop ? `<a href="#/sops/${esc(l.sop)}">${esc(l.sop)}</a> rev ${esc(l.rev)}, step “${esc(l.step)}”` : esc(l.what)}${l.at ? ` <small class="mut">${esc(fstamp(l.at))}</small>` : ""}</li>`).join("")}<li><b>${esc(r.id)}</b></li></ol></section>` : "";
export function drawer(id, focus) {
  if (!index.has(id)) { const c = db.components.find(k => k.name === id || k.part === id); if (c) id = c.id; }
  const x = index.get(id); if (!x) { toast(`${id} isn't in this demo`); return; }
  const app = appById[x.app] || {}, r = x.r, tk = titleKey(r);
  const all = fieldsFor(x).filter(f => f.type !== "links" && !TITLE_KEYS.includes(f.k)), worked = f => f.type === "status" && app.status, fixed = f => f.ro || worked(f);
  const shown = all.filter(f => !isEmpty(r[f.k]) || worked(f)), empty = all.filter(f => !shown.includes(f) && !f.ro);
  const own = D.L(r.links), out = linksOf(r), back = [...(backlinks.get(id) || [])].filter(b => !out.includes(b));
  const group = (ids, removable) => { const by = {}; for (const i of ids) { const a = appOf(i); (by[a ? a.name : "Other"] = by[a ? a.name : "Other"] || []).push(i); } return Object.entries(by).map(([n, is]) => `<div class="lgroup"><h4>${esc(n)}</h4>${is.map(i => `<div class="lrow">${chip(i)} ${pill(appOf(i), rec(i).r)}${removable && own.includes(i) ? `<button class="unlink" data-unlink="${esc(i)}" aria-label="Take off the link to ${esc(i)}" title="Take off this link">×</button>` : ""}</div>`).join("")}</div>`).join(""); };
  let d = $("#drawer"); if (!d) { d = document.createElement("aside"); d.id = "drawer"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "false"); document.body.appendChild(d); }
  d.innerHTML = `<div class="dhead"><div><small>${esc(app.name || "")} · ${esc(id)}</small><h2 class="ed" data-edit="${esc(tk)}" tabindex="0" title="Click to change">${esc(titleOf(r))}</h2>${pill(app, r)}</div><button class="x" data-dact="close" aria-label="Close">✕</button></div>
    <p class="demo small">Demonstration only. Fictional data; changes stay in this browser.</p>
    ${extraFor(x, r)}
    ${inSchedule(x, r)}
    <dl class="fields">${shown.map(f => fixed(f) ? `<dt>${esc(f.label)}</dt><dd title="${f.ro ? "As it came from the field: kept, never changed" : "Worked out from the other fields"}">${show(f, r, true)}</dd>` : `<dt>${esc(f.label)}</dt><dd class="ed" data-edit="${esc(f.k)}" tabindex="0" title="Click to change">${show(f, r, true)}</dd>`).join("")}</dl>
    ${empty.length ? `<details class="addf"><summary>Add a field <small>(${empty.length})</small></summary>${empty.map(f => `<button class="btn small" data-addf="${esc(f.k)}">${esc(f.label)}</button>`).join("")}</details>` : ""}
    <section><h3>Links to</h3>${out.length ? group(out, true) : `<p class="mut small">Nothing yet.</p>`}
      <form class="addlink"><input name="to" list="allids" placeholder="Link to… type an id or a word" aria-label="Link to another record" autocomplete="off"><button class="btn small">Link</button></form></section>
    ${back.length ? `<section><h3>Linked from</h3>${group(back)}</section>` : ""}
    ${drawerExtras.map(f => { try { return f(id, x) || ""; } catch (e) { return ""; } }).join("")}${whyHtml(r)}${(r.log || []).length ? `<details class="hist"><summary>History <small>(${r.log.length})</small></summary>${r.log.slice().reverse().map(l => `<p class="small"><b>${esc(fstamp(l.at))}</b> ${esc(l.what)}</p>`).join("")}</details>` : ""}
    <div class="dfoot"><a class="btn" href="#/${x.app}">All ${esc((app.name || "").toLowerCase())}</a><button class="btn quiet" data-dact="delete">Delete</button></div>
    <datalist id="allids">${[...index.values()].filter(v => v.r.id !== id).map(v => `<option value="${esc(v.r.id)}">${esc(titleOf(v.r)).slice(0, 70)}</option>`).join("")}</datalist>`;
  d.hidden = false; document.body.classList.add("drawer-open");
  d.onclick = e => {
    const ed = e.target.closest(".ed"); if (ed && !ed.querySelector("input, select, textarea") && !e.target.closest("a")) { startEdit(x, ed); return; }
    const af = e.target.closest("[data-addf]"); if (af) { const dl = d.querySelector("dl.fields"), f = all.find(z => z.k === af.dataset.addf); dl.insertAdjacentHTML("beforeend", `<dt>${esc(f.label)}</dt><dd class="ed" data-edit="${esc(f.k)}" tabindex="0"></dd>`); af.remove(); startEdit(x, dl.lastElementChild); return; }
    const un = e.target.closest("[data-unlink]"); if (un) { setField(x, "links", own.filter(i => i !== un.dataset.unlink).join(", "), `Link taken off: ${un.dataset.unlink}`); return; }
    const it = e.target.closest("[data-delitem]"); if (it) { const items = r.items.slice(); const [gone] = items.splice(+it.dataset.delitem, 1); setField(x, "items", items, `Minutes: line taken off (${gone[1].slice(0, 40)})`); return; }
    const b = e.target.closest("[data-dact]"); if (!b) return; const act = b.dataset.dact;
    if (act === "close") closeDrawer(); else if (act === "delete") removeRecord(x); else if (act === "model") showInModel(b.dataset.names.split("|")); else if (act === "scope") setScope(b.dataset.id, "#/home"); };
  d.onkeydown = e => { const ed = e.target.closest(".ed"); if (e.key === "Enter" && ed && e.target === ed) { e.preventDefault(); startEdit(x, ed); } };
  d.querySelector("form.addlink").onsubmit = e => { e.preventDefault(); const v = e.target.to.value.trim(), to = index.has(v) ? v : (v.match(/^\S+/) || [""])[0];
    if (!index.has(to)) { toast(`No record with the id “${v}”`); return; } if (to === id || own.includes(to)) { toast(`Already linked to ${to}`); return; } setField(x, "links", [...own, to].join(", "), `Linked to ${to}`); };
  // the meeting's notes: saved as they're typed (quietly), told to CORE once when the writing stops (leaving the box)
  const mn = d.querySelector("[data-mnotes]");
  if (mn) { const fk = FREE[x.data]; let t = null, was = freeText(x.data, r);
    const keep = () => { r[fk] = mn.value; persist(); const s = d.querySelector("[data-msaved]"); if (s) s.textContent = `Saved ${ftime(new Date()).slice(-5)}.`; };
    mn.oninput = () => { clearTimeout(t); t = setTimeout(keep, 500); };
    mn.onblur = () => { clearTimeout(t); keep(); if (mn.value === was) return; const before = was, said = x.data === "meetings" ? "minutes" : "report text"; was = mn.value; r.log = [...(r.log || []), { at: stamp(), what: `${said[0].toUpperCase() + said.slice(1)} written` }]; persist(); reindex();
      emit({ type: "changed", app: x.app, id: r.id, fields: [fk], by: me(), what: `${r.id}: ${said} written`, undo: { kind: "fields", id: r.id, was: { [fk]: before }, set: { [fk]: r[fk] } } }); refresh(r.id); }; }
  if (mn) attach(mn, known());
  // a line made a record: its title, owner, date and links from the line, the rest from the meeting (LINES), or from
  // the field report as if it were one (its day, and whoever reported it in the chair)
  d.querySelectorAll("[data-mmake]").forEach(b => b.onclick = () => { const line = noteLines(freeText(x.data, r)).find(l => l.i === +b.dataset.mmake); if (!line) return;
    const m = x.data === "meetings" ? r : { ...r, on: String(r.at || "").slice(0, 10), chair: r.by, title: `field report ${r.id}` }, from = x.data === "meetings" ? "the minutes of" : "field report";
    const L = LINES[line.kind], app = appById[L.app], list = db[app.data], at = dateOf(line.text, D.TODAY), mention = /@([A-Za-z][\w-]*)/.exec(line.text);
    const who = people().find(p => line.text.includes(p)) || (mention && personOf(mention[1])) || (L.chair ? m.chair : "");
    const title = line.text.replace(at ? new RegExp(`\\s+(?:by\\s+)?${at.text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}.*$`, "i") : /$^/, "").replace(/@([A-Za-z][\w-]*)/g, (s, w) => personOf(w) || s);
    const rec2 = { id: nextId(app), project: r.project, title: title.slice(0, 200), links: [r.id, ...idsIn(line.text)].join(", "), [L.who]: who, ...(L.date ? { [L.date]: at ? at.iso : "" } : {}), ...L.more(m, line.text), log: [{ at: stamp(), what: `From ${from} ${r.id}` }] };
    for (const k of Object.keys(rec2)) if (rec2[k] === "") delete rec2[k];
    list.unshift(rec2); r.made = [...(r.made || []), line.kind + ":" + line.text]; r.items = [...(r.items || []), [line.kind, line.text, rec2.id]];
    r.log = [...(r.log || []), { at: stamp(), what: `${line.kind} made a record: ${rec2.id}` }]; persist(); reindex();
    emit({ type: "added", app: app.id, id: rec2.id, by: me(), what: `${rec2.id} from ${from} ${r.id}`, undo: { kind: "add", data: app.data, id: rec2.id } });
    toast(`${rec2.id} added from ${from.replace(/ of$/, "")}`); refresh(r.id); });
  const add = d.querySelector("form.additem"); if (add) add.onsubmit = e => { e.preventDefault(); const f = e.target, text = f.text.value.trim(); if (!text) return; setField(x, "items", [...(r.items || []), [f.kind.value, text, f.links.value.trim()]], `Minutes: ${f.kind.value.toLowerCase()} added`); };
  const at = focus && d.querySelector(`[data-edit="${focus}"]`); (at || d.querySelector(".x")).focus({ preventScroll: true });
}
// one field, edited in place: the right control for its type
function startEdit(x, el) {
  const r = x.r, k = el.dataset.edit, item = el.dataset.item, f = item != null ? { k: "items", label: "Minutes", type: "text" } : TITLE_KEYS.includes(k) ? { k, label: "Title", type: "text" } : fieldsFor(x).find(z => z.k === k), app = appById[x.app] || {};
  if (!f) return;
  const v = item != null ? r.items[+item][1] : r[k] == null ? "" : r[k];
  if (f.type === "bool") { setField(x, k, !v, `${f.label}: ${v ? "Yes → No" : "No → Yes"}`, k); return; }
  const opts = f.type === "status" ? Object.keys(app.statuses || {}) : f.options;
  let c;
  if (f.type === "long") c = `<textarea rows="4">${esc(v)}</textarea>`;
  else if (opts) c = `<select>${(opts.includes(v) || v === "" ? ["", ...opts] : ["", v, ...opts]).map(o => `<option${o === v ? " selected" : ""}>${esc(o)}</option>`).join("")}</select>`;
  else if (f.type === "project") c = `<select>${db.portfolios.map(pf => `<optgroup label="${esc(pf.title)}"><option value="${pf.id}"${pf.id === v ? " selected" : ""}>${esc(pf.id)} · shared by the portfolio</option>${db.projects.filter(p => p.portfolio === pf.id).map(p => `<option value="${p.id}"${p.id === v ? " selected" : ""}>${esc(p.id)} · ${esc(p.title)}</option>`).join("")}</optgroup>`).join("")}</select>`;
  else if (f.type === "date") c = `<input value="${esc(v ? fdate(v) : "")}" type="text" inputmode="text" placeholder="19APR2027" pattern="\\d{1,2}\\s?[A-Za-z]{3}\\s?\\d{4}" aria-label="${esc(f.label)}, as DDMMMYYYY">`;
  else c = `<input value="${esc(v)}" type="${/money|num|pct/.test(f.type) ? "number" : "text"}"${f.type === "pct1" ? ' step="0.05"' : ""}${f.type === "person" ? ' list="people"' : f.type === "ref" ? ' list="allids"' : ""}>`;
  el.innerHTML = c + (f.type === "person" ? `<datalist id="people">${people().map(p => `<option value="${esc(p)}">`).join("")}</datalist>` : "");
  const inp = el.querySelector("input, select, textarea"); inp.focus(); if (inp.select && inp.type === "text") inp.select();
  let done = false;
  const keep = () => { if (done) return; let nv = inp.value; if (/money|num|pct/.test(f.type)) nv = nv === "" ? "" : Number(nv); else nv = String(nv).trim();
    if (f.type === "date" && nv) { const iso = pdate(nv); if (!iso) { toast(`Write the date as DDMMMYYYY, like 19APR2027`); inp.focus(); return; } nv = iso; }
    done = true;
    if (item != null) { if (nv === v || nv === "") return drawer(r.id); const items = r.items.map((z, i) => i === +item ? [z[0], nv, z[2]] : z); return setField(x, "items", items, `Minutes: a line changed`); }
    if (String(nv) === String(v)) { drawer(r.id, k); return; }
    const said = s => isEmpty(s) ? "—" : f.type === "date" ? fdate(s) : s;
    setField(x, k, nv, `${f.label}: ${said(v)} → ${said(nv)}`, k); };
  inp.onkeydown = e => { if (e.key === "Escape") { e.stopPropagation(); e.preventDefault(); done = true; drawer(r.id, k); } else if (e.key === "Enter" && f.type !== "long") { e.preventDefault(); keep(); } else if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) keep(); };
  inp.onblur = keep; if (inp.tagName === "SELECT") inp.onchange = keep;
}
// a change, kept: the record, its history, the links both ways, and every screen showing it
// ---------------------------------------------------------------- what Xtrůd's model says, taken in
// Whether the site offices' design meets its requirements is the model's to say. Xtrůd hands its results over whenever
// its model changes; CORE brings its requirements into line and says what moved. (The dates are TaskIAP's.)
const XSTATUS = { met: "Met", "not met": "Not met", open: "Open" };
export function fromXtrud() {
  let x = null; try { x = JSON.parse(localStorage.getItem("taskiap.fromXtrud") || "null"); } catch (e) {}
  if (!x || x.doc !== "compound" || !x.at || x.at <= (db.xtrudAt || 0)) return 0;
  const said = `${x.source === "room" ? "From TaskIAP Interactive Planning" : "From Xtrůd's model"}, ${ftime(new Date(x.at))}`; let n = 0;
  // (the schedule is TaskIAP's own: Xtrůd only says whether the design meets its requirements)
  for (const q of x.reqs || []) { const r = db.requirements.find(z => z.id === q.id), s = XSTATUS[q.status]; if (!r || !s || r.status === s) continue;
    r.log = [...(r.log || []), { at: stamp(), what: `${said}: ${r.status} → ${s}${q.said ? ` (${q.said})` : ""}` }]; r.status = s; n++; }
  db.xtrudAt = x.at; persist(); reindex(); return n;
}
// the schedule's changes made in Xtrůd or TaskIAP Interactive Planning (schedule-store.js), taken in: each recorded in the
// activity's history, then kept here like any other change
// progress recorded in PULSE (taskiap.progress.inbox): each matched to an activity by its id or name, its percent
// complete set, the record's history and TRACE saying who reported it and when (field testimony), and CORE's loop told,
// so the forecast takes it in. One that matches no activity stays in the inbox, and is counted.
export function takeProgress() {
  let q = []; try { q = JSON.parse(localStorage.getItem("taskiap.progress.inbox") || "[]"); } catch (e) {}
  if (!Array.isArray(q) || !q.length) return { n: 0, missed: 0 };
  const keep = []; let n = 0;
  for (const e of q) {
    if (!e || !e.activity || !Number.isFinite(+e.percent)) continue;
    const pct = Math.max(0, Math.min(100, Math.round(+e.percent))), r = activityNamed(e.activity);
    if (!r) { keep.push(e); continue; }
    const was = +r.pct || 0, who = String(e.by || "someone on site").slice(0, 60), when = new Date(Date.parse(e.at) || Date.now());
    r.pct = pct; r.log = [...(r.log || []), { at: ftime(when), what: `Progress record from PULSE: ${was}% → ${pct}%, ${who}${e.location ? `, ${e.location}` : ""}` }]; n++;
    traceRecord({ kind: "testimony", what: `Progress record on ${r.name} (${r.id}): ${was}% → ${pct}%${e.location ? `, ${e.location}` : ""}`, target: { id: r.id, app: "schedule" }, before: { pct: was }, after: { pct }, proposed: { by: "PULSE", label: `PULSE, ${who}` }, applied: who })
      .then(te => emit({ type: "changed", app: "schedule", id: r.id, fields: ["pct"], by: who, what: `progress record on ${r.name}`, at: when.toISOString(), trace: te.n }));
  }
  try { if (keep.length) localStorage.setItem("taskiap.progress.inbox", JSON.stringify(keep)); else localStorage.removeItem("taskiap.progress.inbox"); } catch (e) {}
  if (n) { persist(); reindex(); } return { n, missed: keep.length };
}
export function takeScheduleChanges() {
  let q = []; try { q = JSON.parse(localStorage.getItem("taskiap.schedule.edits") || "[]"); } catch (e) {}
  if (!Array.isArray(q) || !q.length) { try { localStorage.removeItem("taskiap.schedule.edits"); } catch (e) {} return 0; }
  // only what a schedule change can carry, each checked: a broken entry is skipped, never allowed to stop the page
  const OK = { start: v => !!pdate(v), finish: v => !!pdate(v), after: v => typeof v === "string", with: v => typeof v === "string", pct: v => typeof v === "number" && v >= 0 && v <= 100 };
  let n = 0;
  try { for (const e of q) { if (!e || typeof e.id !== "string" || !e.set || typeof e.set !== "object") continue; // an activity, or a work package planned in the room's work-package job (its planned window only)
      const r = db.activities.find(a => a.id === e.id) || db.wbs.find(w => w.id === e.id && /^(IWP|CWP)$/.test(w.type)); if (!r) continue; const pkg = !db.activities.includes(r);
      const set = Object.fromEntries(Object.entries(e.set).filter(([k, v]) => Object.hasOwn(OK, k) && OK[k](v) && (!pkg || k === "start" || k === "finish")).map(([k, v]) => [k, k === "start" || k === "finish" ? pdate(v) : v]));
      if (set.start && (set.finish || r.finish) < set.start) continue;
      const diff = Object.keys(set).filter(k => String(r[k] ?? "") !== String(set[k] ?? "")); if (!diff.length) continue;
      const was = Object.fromEntries(diff.map(k => [k, r[k]])), show = (k, v) => v == null ? "—" : k === "start" || k === "finish" ? fdate(v) : v;
      Object.assign(r, set); const what = typeof e.said === "string" ? e.said.slice(0, 300) : diff.map(k => `${k} ${show(k, was[k])} → ${show(k, set[k])}`).join("; ");
      r.log = [...(r.log || []), { at: Number.isFinite(e.at) ? ftime(new Date(e.at)) : stamp(), what: `${String(e.from || "Elsewhere").slice(0, 60)}: ${what}` }]; n++;
      emit({ type: "changed", app: pkg ? "wbs" : "schedule", id: e.id, fields: diff, by: String(e.from || "").slice(0, 60), what: `${e.id}: ${what}`, at: Number.isFinite(e.at) ? new Date(e.at).toISOString() : undefined }); } }
  finally { try { localStorage.removeItem("taskiap.schedule.edits"); } catch (e) {} }
  if (n) { persist(); reindex(); } return n;
}
// a change made from a list, the board or the calendar: kept and logged like one made on the record, the view redrawn
// what a change can be taken back to (the forecast's receipt offers it): the fields as they were, and as they were set
const snapshot = (r, ks) => Object.fromEntries(ks.map(k => [k, Object.hasOwn(r, k) ? structuredClone(r[k]) : null]));
const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
// take changes back, newest first, while each record still shows the change (otherwise say why not, and change nothing)
export function undoChanges(us) {
  for (const u of us) { if (u.kind === "fields") { const x = index.get(u.id); if (!x) return { ok: false, said: `${u.id} is gone` }; const moved = Object.keys(u.set).filter(k => !same(x.r[k] ?? null, u.set[k])); if (moved.length) return { ok: false, said: `${u.id} has changed since (${moved.join(", ")}): undo it from the record` }; }
    if (u.kind === "add" && !index.has(u.id)) return { ok: false, said: `${u.id} is already gone` }; if (u.kind === "delete" && index.has(u.r.id)) return { ok: false, said: `${u.r.id} is back already` }; }
  for (const u of [...us].reverse()) {
    if (u.kind === "fields") updateMany(u.id, Object.fromEntries(Object.entries(u.was).map(([k, v]) => [k, v ?? ""])), "Undone from the forecast's receipt");
    else if (u.kind === "add") { const list = db[u.data], i = list.findIndex(r => r.id === u.id); if (i >= 0) { const r = list[i]; list.splice(i, 1); persist(); reindex(); emit({ type: "deleted", app: (appOf(u.id) || {}).id || "", id: u.id, by: me(), what: `${u.id} taken back`, undo: { kind: "delete", data: u.data, at: i, r } }); } }
    else if (u.kind === "delete") { const list = db[u.data]; list.splice(Math.min(u.at, list.length), 0, u.r); persist(); reindex(); emit({ type: "added", app: "", id: u.r.id, by: me(), what: `${u.r.id} put back`, undo: { kind: "add", data: u.data, id: u.r.id } }); }
  }
  window.dispatchEvent(new Event("hashchange")); return { ok: true, said: `Undone: ${us.length} change${us.length === 1 ? "" : "s"}` };
}
export function updateMany(id, kv, said) { const x = index.get(id); if (!x) return; const was = snapshot(x.r, Object.keys(kv)); for (const [k, v] of Object.entries(kv)) { if (isEmpty(v)) delete x.r[k]; else x.r[k] = v; }
  x.r.log = [...(x.r.log || []), { at: stamp(), what: said }]; persist(); reindex(); emit({ type: "changed", app: x.app, id, fields: Object.keys(kv), by: me(), undo: { kind: "fields", id, was, set: snapshot(x.r, Object.keys(kv)) } }); window.dispatchEvent(new Event("hashchange")); }
export function update(id, k, v, said) { const x = index.get(id); if (!x) return; const r = x.r, was = snapshot(r, [k]); if (isEmpty(v)) delete r[k]; else r[k] = v;
  r.log = [...(r.log || []), { at: stamp(), what: said }]; persist(); reindex(); emit({ type: "changed", app: x.app, id, fields: [k], by: me(), undo: { kind: "fields", id, was, set: snapshot(r, [k]) } }); window.dispatchEvent(new Event("hashchange")); }
function setField(x, k, v, said, focus) {
  const r = x.r, was = snapshot(r, [k]); if (isEmpty(v)) delete r[k]; else r[k] = v;
  r.log = [...(r.log || []), { at: stamp(), what: said }];
  persist(); reindex(); emit({ type: "changed", app: x.app, id: r.id, fields: [k], by: me(), undo: { kind: "fields", id: r.id, was, set: snapshot(r, [k]) } }); refresh(r.id, focus);
}
function refresh(id, focus) {
  const d = $("#drawer"), top = d ? d.scrollTop : 0;
  window.dispatchEvent(new Event("hashchange"));   // the view behind redraws, and reopens the record if the address names it
  const h = decodeURIComponent(location.hash.split("/")[2] || ""); if (h !== id || focus) drawer(id, focus);
  const d2 = $("#drawer"); if (d2) d2.scrollTop = top;
}
// delete, with a way back
function removeRecord(x) {
  const users = x.data === "library" ? db.library.filter(a => (a.parts || []).some(p => p.use === x.r.id)) : [];
  if (users.length) { toast(`${titleOf(x.r)} is used in ${users.map(titleOf).join(", ")}: take it out of ${users.length === 1 ? "that" : "those"} first`); return; }
  const list = db[x.data], at = list.indexOf(x.r); if (at < 0) return; list.splice(at, 1); persist(); reindex(); emit({ type: "deleted", app: x.app, id: x.r.id, by: me(), undo: { kind: "delete", data: x.data, at, r: x.r } }); closeDrawer(); window.dispatchEvent(new Event("hashchange"));
  toast(`${x.r.id} deleted`, ["Undo", () => { list.splice(at, 0, x.r); persist(); reindex(); window.dispatchEvent(new Event("hashchange")); drawer(x.r.id); }]);
}
// every record's place in the plan: an activity says how it stands against its baseline and what it is waiting on;
// anything else says which activities it bears on, and whether it is holding one up
function inSchedule(x, r) {
  if (x.data === "activities") { const w = waitingOn(r.id), s = slip(r);
    return `<section class="insched"><h3>In the schedule</h3>${r.xtrud ? `<p class="small mut">This is TaskIAP's schedule: Xtrůd shows it against the model (it installs ${esc(r.xtrud)}), and TaskIAP Interactive Planning builds it with the crews.</p>` : ""}<div class="sfacts"><div><small>Dates</small><b>${dshort(r.start)}${r.start !== r.finish ? ` to ${dshort(r.finish)}` : ""}</b><span>${esc(actStatus(r))}${r.pct ? `, ${r.pct}% done` : ""}</span></div><div><small>Against the baseline</small><b class="${s > 0 ? "late" : ""}">${s > 0 ? `${s} days later` : s < 0 ? `${-s} days ahead` : "on it"}</b><span>baseline ${dshort(r.bstart)} to ${dshort(r.bfinish)}</span></div><div><small>Float</small><b>${r.critical ? "critical" : `${r.float || 0} days`}</b><span>${r.critical ? "a day late here is a day late at the end" : "can slip this much"}</span></div></div>
      ${holdsKnown() ? "" : `<p class="small mut">Working out what holds work (procedure-07)…</p>`}${w.length && r.pct < 100 ? `<p class="small"><b class="late">Waiting on ${w.length}:</b> ${w.map(id => `${chip(id, { title: false })} <small class="mut">${esc(whatItIs(id))}</small>`).join(" ")}</p>` : r.pct < 100 ? `<p class="small mut">Nothing in CORE is holding it up.</p>` : ""}</section>`; }
  const as = activitiesFor(r.id); if (!as.length) return "";
  const need = r.due || r.need || r.verify || r.forecast, holds = as.filter(a => waitingOn(a.id).includes(r.id));
  return `<section class="insched"><h3>In the schedule</h3>${as.slice(0, 6).map(a => { const tight = need && a.pct < 100 && day(need) > day(a.start); return `<div class="lrow">${chip(a.id)} <small>${dshort(a.start)}${a.start !== a.finish ? `–${dshort(a.finish)}` : ""}${a.critical ? " · critical" : ""}${tight ? ` · <b class="late">needed by ${dshort(a.start)}, due ${dshort(need)}</b>` : ""}</small></div>`; }).join("")}${as.length > 6 ? `<p class="small mut">and ${as.length - 6} more.</p>` : ""}
    ${holdsKnown() ? "" : `<p class="small mut">Working out what holds work (procedure-07)…</p>`}${holds.length ? `<p class="small"><b class="late">Holding up ${holds.length} activit${holds.length === 1 ? "y" : "ies"}</b> until it's ${x.data === "rfis" ? "answered" : x.data === "submittals" ? "approved" : x.data === "permits" ? "issued" : x.data === "inventory" ? "on site" : "closed"}.</p>` : ""}</section>`;
}
// the records the special views own, as the record drawer shows them
const FIELDS_OF = {
  portfolios: [{ k: "owner", label: "Portfolio manager", type: "person" }, { k: "purpose", label: "What it's for", type: "long" }, { k: "shared", label: "What its projects share", type: "long" }],
  projects: [{ k: "portfolio", label: "Portfolio", type: "ref" }, { k: "host", label: "Serves", type: "ref" }, { k: "client", label: "Client", type: "text" }, { k: "kind", label: "What", type: "text" }, { k: "city", label: "Where", type: "text" }, { k: "phase", label: "Phase", type: "text" }, { k: "health", label: "Health", type: "select", options: ["good", "watch", "bad"] }, { k: "budget", label: "Budget", type: "money" }, { k: "forecast", label: "Forecast", type: "money" }, { k: "start", label: "Start", type: "date" }, { k: "finish", label: "Finish", type: "date" }, { k: "pm", label: "Project manager", type: "person" }, { k: "summary", label: "Where it stands", type: "long" }],
  milestones: [{ k: "project", label: "Project", type: "project" }, { k: "date", label: "Date", type: "date" }, { k: "done", label: "Reached", type: "bool" }],
  components: [{ k: "part", label: "Part", type: "text" }, { k: "ifc", label: "IFC class", type: "text" }, { k: "wbs", label: "Work package", type: "ref" }, { k: "activity", label: "Installed by", type: "ref" }, { k: "cost", label: "Cost (5D)", type: "money" }, { k: "tag", label: "Asset tag", type: "text" }, { k: "maintainer", label: "Looked after by", type: "text" }, { k: "until", label: "On site until", type: "date" }, { k: "service", label: "Service", type: "text" }, { k: "end", label: "At the end", type: "text" }],
};
// what a record shows above its fields: a meeting its minutes, a component its 6D card, a WBS element its children
function extraFor(x, r) {
  if (x.data === "meetings") return minutesOf(r);
  if (x.data === "field-reports") return reportOf(r);
  return extraMore(x, r);
}
// a meeting's minutes, written freely: the notes as they're typed (saved as you go), ids linking themselves, and each
// line that starts Action: or Decision: one click from being a record of its own (an action with its owner and date
// when the line names them; a decision by the chair, on the meeting's day). The lines made into records are kept below.
// Each kind of line makes its own record: the app, the field the person it names goes in (the chair, for a decision
// that names nobody), the field its date goes in, and the rest, from the meeting and the line.
const DONE = /^(Closed|Done|Answered|Validated|Approved|Resolved|Issued|Met)$/;
const cash = t => { const m = /\$\s?(\d[\d,]*(?:\.\d+)?)\s?([kmb])?\b/i.exec(t); return m ? Math.round(+m[1].replace(/,/g, "") * ({ k: 1e3, m: 1e6, b: 1e9 }[(m[2] || "").toLowerCase()] || 1)) : ""; };
export const LINES = {
  Action: { app: "actions", a: "an action", who: "owner", date: "due", more: m => ({ status: "Open", from: m.id }) },
  Decision: { app: "decisions", a: "a decision", who: "by", chair: true, more: m => ({ on: m.on, why: `Decided at ${m.title}` }) },
  Risk: { app: "risks", a: "a risk", who: "owner", more: (m, t) => ({ status: "Open", cost: cash(t) }) },
  RFI: { app: "rfi", a: "an RFI", who: "to", date: "due", more: (m, t) => ({ status: "Open", on: m.on, raised: m.chair || "", question: t }) },
  Issue: { app: "issues", a: "an issue", who: "owner", more: m => ({ status: "Open", raised: m.on }) },
};
const LINE_RE = /^\s*(action|decision|risk|rfi|issue)\s*:\s*(.+)$/i, kindOf = w => Object.keys(LINES).find(k => k.toLowerCase() === w.toLowerCase());
export const noteLines = text => String(text || "").split("\n").map((l, i) => { const m = LINE_RE.exec(l); return m ? { i, kind: kindOf(m[1]), text: m[2].trim() } : null; }).filter(Boolean);
// the people CORE knows, each with a word to call them by: the first name when only one person has it, or the whole name
export const personWord = p => { const f = p.split(/\s+/)[0].toLowerCase(); return people().filter(q => q.split(/\s+/)[0].toLowerCase() === f).length === 1 ? f : p.toLowerCase().replace(/[^a-z0-9]+/g, "-"); };
export const personOf = w => { w = String(w || "").toLowerCase(); return people().filter(p => /^[A-Z][a-z]+ [A-Z]/.test(p)).find(p => personWord(p) === w || p.toLowerCase().replace(/[^a-z0-9]+/g, "-") === w) || null; };
// what the minutes and the command line know, for completing and colouring them (complete.js)
export const known = (mode = "notes") => ({ mode, today: D.TODAY, ids: () => [...index.keys()], people: () => people().filter(p => /^[A-Z][a-z]+ [A-Z]/.test(p)), person: personOf, wordOf: personWord, term: termOf, open: id => drawer(id),
  rec: id => { const x = index.get(id); if (!x) return null; const s = statusOf(appById[x.app], x.r); return { title: titleOf(x.r), status: s, open: !!s && !DONE.test(s) }; } });
// the text a person writes freely on a record: a meeting's minutes, or a field report's text (until someone writes on
// it, what the report said: its main field and its notes, which stay as they came)
const FREE = { meetings: "notes", "field-reports": "text" };
export const freeText = (data, r) => data === "field-reports" && r.text == null ? [r.title, r.notes].filter(Boolean).join("\n") : r[FREE[data]] || "";
const notesHtml = (r, data = "meetings") => { const made = new Set(r.made || []), text = freeText(data, r), lines = noteLines(text);
  return `<div class="mnotes"><label class="sr" for="mnotes-${esc(r.id)}">${data === "meetings" ? "Notes" : "The report's text"}</label><textarea id="mnotes-${esc(r.id)}" data-mnotes spellcheck="true" rows="${Math.min(18, Math.max(data === "meetings" ? 6 : 3, text.split("\n").length + 2))}" placeholder="${data === "meetings" ? "Write the minutes as they happen" : "Write on the report"}. Ids like rfi-002 link themselves. Start a line with Action:, Decision:, Risk:, RFI: or Issue: to make it a record (Action: Sam Okoro to issue the lift plan by fri). Tab takes a suggestion.">${esc(text)}</textarea>
    <p class="small mut" data-msaved>Saved as you type, in this browser.</p>
    ${lines.length ? `<ul class="mlines">${lines.map(x => `<li><span class="kind ${x.kind.toLowerCase()}">${x.kind}</span> ${esc(x.text)} ${made.has(x.kind + ":" + x.text) ? `<span class="pill open">a record</span>` : `<button class="btn small" data-mmake="${x.i}">Make it ${LINES[x.kind].a}</button>`}</li>`).join("")}</ul>` : ""}
    ${idsIn(text).length ? `<p class="small">Linked from the ${data === "meetings" ? "notes" : "text"}: ${idsIn(text).map(id => chip(id, { title: false })).join(" ")}</p>` : ""}</div>`; };
// a field report: its text, written on freely like minutes, and what it said as it came from PULSE (never changed here)
const reportOf = r => { const t = globalThis.PulseShare && PulseShare.TYPE[r.type], label = k => ((t && t.fields.find(f => f.id === k)) || { label: k }).label, said = Object.entries(r.fields || {}).filter(([, v]) => !isEmpty(v));
  return `<section class="minutes"><h3>The report's text</h3>${notesHtml(r, "field-reports")}</section>${said.length ? `<section><h3>As reported${t ? ` <small class="mut">${esc(t.label)}</small>` : ""}</h3><dl class="fields">${said.map(([k, v]) => `<dt>${esc(label(k))}</dt><dd title="As it came from the field: kept, never changed">${esc(v)}</dd>`).join("")}</dl></section>` : ""}`; };
const minutesOf = r => `<section class="minutes"><h3>Minutes</h3><p class="small mut">${esc(r.attendees || "")}</p>${notesHtml(r)}${(r.items || []).length ? `<h4 class="mrec">Kept as records</h4>` : ""}<ol>${(r.items || []).map(([kind, text, links], i) => `<li><span class="kind ${kind.toLowerCase()}">${esc(kind)}</span> <span class="ed" data-item="${i}" tabindex="0" title="Click to change">${esc(text)}</span> ${D.L(links).map(id => chip(id, { title: false })).join(" ")}<button class="unlink" data-delitem="${i}" aria-label="Take this line off the minutes" title="Take this line off">×</button></li>`).join("")}</ol>
  <details class="x-only"><summary class="small">Add a line by hand</summary><form class="additem"><select name="kind" aria-label="Kind"><option>Info</option><option>Decision</option><option>Action</option></select><input name="text" placeholder="Add a line to the minutes" aria-label="Line"><input name="links" placeholder="ids it's about" aria-label="Links" list="allids" class="short"><button class="btn small">Add</button></form></details></section>`;
function extraMore(x, r) {
  if (x.data === "components") { const six = [...(backlinks.get(r.id) || [])].filter(l => /^(requirements|rfi|risks|actions|commitments|changes|submittals|issues|inventory)$/.test((index.get(l) || {}).app));
    return `<div class="sixd">${[["3D", r.part, ({ IfcBuildingElementProxy: "building element", IfcSanitaryTerminal: "toilet fixture" })[r.ifc] || r.ifc.replace(/^Ifc/, "").toLowerCase()], ["4D", r.activity ? titleOf(rec(r.activity).r) : "—", r.activity ? `${dshort(rec(r.activity).r.start)} to ${dshort(rec(r.activity).r.finish)}` : ""], ["5D", money(r.cost), "from the model's estimate"], ["6D", `${six.length} record${six.length === 1 ? "" : "s"}`, "requirements, RFIs, risks, actions… (below)"]].map(([d, a, b]) => `<div><small>${d}</small><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join("")}</div><button class="btn main" data-dact="model" data-names="${esc(r.name)}">Show it in the model</button>`; }
  if (x.data === "activities" && r.xtrud) return `<p class="row"><a class="btn main" href="#" data-planit="">Plan it in TaskIAP Interactive Planning</a> <a class="btn" href="../parametricIDE/#compound" target="xtrud">Open the model in Xtrůd</a></p>`;
  if (x.data === "meetings" && r.kind === "Planning") return `<p class="row"><a class="btn main" href="#" data-planit="">Open the pull plan</a></p>` + minutesOf(r);
  if (x.data === "wbs") { const kids = db.wbs.filter(w => w.parent === r.id); return kids.length ? `<section><h3>Beneath it</h3>${kids.map(k => `<div class="lrow">${chip(k.id)} <span class="pill muted">${esc(k.type)}</span></div>`).join("")}</section>` : ""; }
  if (x.data === "portfolios") { const ps = db.projects.filter(p => p.portfolio === r.id), sh = [...index.values()].filter(v => v.r.project === r.id);
    return `<div class="tiles small">${[["Projects", String(ps.length)], ["Budget", short$(ps.reduce((t, p) => t + p.budget, 0))], ["Shared records", String(sh.length)]].map(([a, b]) => `<div class="tile"><small>${a}</small><b>${b}</b></div>`).join("")}</div><button class="btn main" data-dact="scope" data-id="${esc(r.id)}">Look at this portfolio</button>`; }
  if (x.data === "projects") return `<p class="row"><button class="btn main" data-dact="scope" data-id="${esc(r.id)}">Look at this project</button></p>` + `<div class="tiles small">${[["Budget", short$(r.budget)], ["Forecast", short$(r.forecast)], ["Finish", dshort(r.finish)]].map(([a, b]) => `<div class="tile"><small>${a}</small><b>${b}</b></div>`).join("")}</div><p>${esc(r.summary || "")}</p>`;
  return "";
}
export function closeDrawer() { const d = $("#drawer"); if (d) d.hidden = true; document.body.classList.remove("drawer-open"); const h = location.hash.split("/"); if (h.length > 2) history.replaceState(null, "", h.slice(0, 2).join("/")); }
// look at a portfolio or a project (the selector at the top does the same)
export function setScope(id, hash) { ctx.project = id; try { localStorage.setItem("taskiap.workspace.project", id); } catch (e) {} const s = $("#project"); if (s) s.value = id; if (hash && location.hash !== hash) location.hash = hash; else window.dispatchEvent(new Event("hashchange")); }
// the model: Xtrůd opens the site offices and lights these components (the same hand-off TaskIAP Interactive Planning uses)
export function showInModel(names) {
  try { localStorage.setItem("pide.focus", JSON.stringify({ doc: "compound", names, n: names.length === 1 ? names[0].replace(/<\d+>$/, "") : `${names.length} components`, at: Date.now() })); } catch (e) {}
  open("../parametricIDE/#compound", "xtrud");
}

// ---------------------------------------------------------------- making a record: a title and the few fields its list shows
// (everything else is added on the record itself, where it shows)
export function edit(app) {
  const base = { id: nextId(app), project: ctx.project === "ALL" ? "riverside-tower-site-offices" : ctx.project }, tk = (app.fields.find(f => TITLE_KEYS.includes(f.k)) || { k: "title" }).k;
  const keys = [tk, ...(app.columns || app.fields.slice(0, 4).map(f => f.k))].filter((k, i, a) => a.indexOf(k) === i), fields = keys.map(k => app.fields.find(f => f.k === k)).filter(f => f && f.type !== "links" && !(f.type === "status" && app.status));
  const inp = f => { if (f.type === "long" && f.k !== tk) return `<textarea name="${f.k}" rows="3"></textarea>`;
    if (f.type === "select" || f.type === "status") { const opts = f.options || Object.keys(app.statuses || {}); return `<select name="${f.k}">${["", ...opts].map(o => `<option>${esc(o)}</option>`).join("")}</select>`; }
    if (f.type === "bool") return `<input type="checkbox" name="${f.k}">`;
    if (f.type === "date") return `<input name="${f.k}" type="text" placeholder="19APR2027" data-date>`;
    return `<input name="${f.k}" type="${/money|num|pct/.test(f.type) ? "number" : "text"}"${f.type === "person" ? ' list="people"' : f.type === "ref" ? ' list="allids2"' : ""}${f.k === tk ? " required" : ""}>`; };
  const m = document.createElement("div"); m.className = "modal"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true");
  m.innerHTML = `<form class="in"><h2>New ${esc(app.name.toLowerCase().replace(/s$/, "").replace(/ \(sops\)$/, ""))} <small>${esc(base.id)}</small></h2><p class="demo small">Demonstration only: changes stay in this browser. Everything else can be added on the record.</p>
    ${fields.map(f => `<label><span>${esc(f.k === tk ? f.label : f.label)}</span>${inp(f)}</label>`).join("")}
    <datalist id="people">${people().map(p => `<option value="${esc(p)}">`).join("")}</datalist><datalist id="allids2">${[...index.keys()].map(i => `<option value="${esc(i)}">`).join("")}</datalist>
    <div class="row"><button class="btn main" type="submit">Add it</button><button class="btn" type="button" data-x>Cancel</button></div></form>`;
  document.body.appendChild(m); m.querySelector("input, select, textarea").focus();
  m.onclick = e => { if (e.target === m || e.target.closest("[data-x]")) m.remove(); };
  m.querySelector("form").onsubmit = e => { e.preventDefault(); const fd = new FormData(e.target), next = { ...base };
    for (const f of fields) { if (f.type === "bool") next[f.k] = fd.get(f.k) === "on"; else { const v = String(fd.get(f.k) || "").trim(); if (v !== "") next[f.k] = /money|num|pct/.test(f.type) ? Number(v) : f.type === "date" ? (pdate(v) || v) : v; } }
    next.log = [{ at: stamp(), what: "Added in this browser" }];
    db[app.data].unshift(next); persist(); reindex(); emit({ type: "added", app: app.id, id: next.id, by: me(), undo: { kind: "add", data: app.data, id: next.id } }); m.remove(); toast(`${next.id} added`); location.hash = `#/${app.id}/${encodeURIComponent(next.id)}`; };
}
function nextId(app) { const ids = db[app.data].map(r => r.id), m = ids.map(i => /^(.*?)(\d+)$/.exec(i)).filter(Boolean); if (!m.length) return app.id.toUpperCase() + "-1"; const [, pre, n] = m.sort((a, b) => +b[2] - +a[2])[0]; return pre + String(+n + 1).padStart(n.length, "0"); }

// ---------------------------------------------------------------- search everything (Ctrl+K): the command line (command.js)
// actions the search can run, besides opening apps and records (main.js adds them): { label, sub, run, when? }
export const paletteActions = [];
export const palette = start => import("./command.js").then(m => m.commandBar(start));
let tT; export function toast(t, action) { let el = $("#toast"); if (!el) { el = document.createElement("div"); el.id = "toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
  el.textContent = t; if (action) { const b = document.createElement("button"); b.className = "linkish"; b.textContent = action[0]; b.onclick = () => { el.classList.remove("on"); action[1](); }; el.append(" ", b); }
  el.classList.add("on"); clearTimeout(tT); tT = setTimeout(() => el.classList.remove("on"), action ? 6000 : 2600); }
export { APPS, appById, GROUPS, late, day, today };
