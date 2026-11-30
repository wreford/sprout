// The workspace's engine: one set of records for every app, the links between them (both ways), the router, search,
// and the register screen every tracker shares: headline numbers that filter, a list, and a record that opens to its
// details, everything it links to and everything that links to it. Edits stay in this browser (localStorage).
import * as D from "./data.js";
import { APPS, appById, GROUPS, late, day, today } from "./apps.js";
export const $ = s => document.querySelector(s);
export const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
export const money = v => v == null || v === "" ? "—" : (v < 0 ? "−$" : "$") + Math.abs(Math.round(v)).toLocaleString("en-CA");
export const short$ = v => v >= 1e9 ? "$" + (v / 1e9).toFixed(2) + "B" : v >= 1e6 ? "$" + (v / 1e6).toFixed(1) + "M" : v >= 1e3 ? "$" + Math.round(v / 1e3) + "k" : money(v);
export const dshort = s => s ? new Date(s + "T12:00:00Z").toLocaleDateString("en-CA", { month: "short", day: "numeric", timeZone: "UTC" }) : "—";
export const dlong = s => s ? new Date(s + "T12:00:00Z").toLocaleDateString("en-CA", { weekday: "short", year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }) : "—";
export const DISCLAIMER = "Demonstration only. Not production software: built to show how project information connects. Every project, company, person and number here is fictional.";

// ---------------------------------------------------------------- the records
// records the trackers own, plus the ones the special views own (projects, milestones, WBS, activities, the model)
// (the WBS comes first, so the project itself, not the WBS element of the same code, answers to "RVT")
const SOURCES = { wbs: "wbs", ...Object.fromEntries(APPS.filter(a => a.data && a.data !== "wbs").map(a => [a.data, a.id])), portfolios: "portfolio", projects: "portfolio", milestones: "portfolio", components: "model" };
const KEY = "taskiap.workspace.v1";
const fresh = () => Object.fromEntries(Object.keys(SOURCES).map(k => [k, structuredClone(D[k])]));
let saved = null; try { saved = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
export const db = saved && saved.v === 2 ? Object.assign(fresh(), saved.db) : fresh();
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify({ v: 2, db })); } catch (e) {} };
export function resetDemo() { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); }
export const edited = () => !!(saved && saved.v === 2);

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
const REF_FIELDS = ["parent", "wbs", "activity", "vendor", "org", "contact", "from", "cwp", "pwp", "po", "firm", "authority", "portfolio", "host", "at", "owner"];
export function linksOf(r) {
  const out = new Set(D.L(r.links));
  for (const f of REF_FIELDS) if (r[f] && index.has(r[f])) out.add(r[f]);
  for (const it of r.items || []) for (const id of D.L(it[2])) out.add(id);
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
export const ctx = { project: saved0 && (saved0 === "ALL" || index.has(saved0)) ? saved0 : "SO-RVT" };
export function inProject(r) {
  const c = ctx.project;
  if (c === "ALL" || !r.project || r.project === c) return true;
  if (isPortfolio(c)) return projectsIn(c).includes(r.project);
  return r.project === portfolioOf(c);
}
export const shared = r => isPortfolio(r.project);   // shared across a portfolio
const scoped = (app, rs) => app.global ? rs : rs.filter(inProject);   // lessons, procedures and the CRM belong to the whole company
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
  return esc(v);
}

// ---------------------------------------------------------------- the register screen
const filters = {};   // per app: { q, status, owner, kpi }
export function header(app, extra = "") {
  return `<header class="apphead"><div><h1>${esc(app.name)}</h1><p class="blurb">${esc(app.blurb || "")}</p></div>${extra}</header>
    <p class="demo" role="note"><b>Demonstration only.</b> Not production software: built to show how project information connects. All data is fictional.</p>`;
}
export function tiles(list) {
  return `<div class="tiles">${list.map(([label, value, note, , t], i) => `<button class="tile ${t || ""}" data-kpi="${i}"><small>${esc(label)}</small><b>${esc(value)}</b>${note ? `<span>${esc(note)}</span>` : ""}</button>`).join("")}</div>`;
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
  const cols = (app.columns || app.fields.slice(0, 4).map(f => f.k)).map(k => app.fields.find(f => f.k === k)).filter(Boolean);
  const view = F.view || "list";
  host.innerHTML = header(app, `<div class="headbtns"><button class="btn" data-act="csv">Export CSV</button><button class="btn main" data-act="new">New</button></div>`) + (kpis.length ? tiles(kpis.map((k, i) => [...k.slice(0, 3), null, (F.kpi === i ? "on " : "") + (k[4] || "")])) : "") +
    (app.heat ? heatmap(all) : "") +
    `<div class="toolbar"><input type="search" placeholder="Search ${esc(app.name.toLowerCase())}" value="${esc(F.q || "")}" data-f="q" aria-label="Search">
      <select data-f="status" aria-label="Status"><option value="">Any status</option>${statuses.map(s => `<option${F.status === s ? " selected" : ""}>${esc(s)}</option>`).join("")}</select>
      ${owners.length ? `<select data-f="owner" aria-label="Owner"><option value="">Anyone</option>${owners.map(s => `<option${F.owner === s ? " selected" : ""}>${esc(s)}</option>`).join("")}</select>` : ""}
      ${app.board ? `<span class="seg"><button data-view="list" class="${view === "list" ? "on" : ""}">List</button><button data-view="board" class="${view === "board" ? "on" : ""}">Board</button></span>` : ""}
      <span class="count">${rows.length} of ${all.length}${F.kpi != null || F.status || F.owner || F.q || F.cell ? ` · <button class="linkish" data-act="clear">clear filters</button>` : ""}</span></div>` +
    (view === "board" && app.board ? board(app, rows) : table(app, cols, rows));
  host.onclick = e => {
    const k = e.target.closest("[data-kpi]"); if (k) { F.kpi = F.kpi === +k.dataset.kpi ? null : +k.dataset.kpi; register(app, host); return; }
    const v = e.target.closest("[data-view]"); if (v) { F.view = v.dataset.view; register(app, host); return; }
    const a = e.target.closest("[data-act]"); if (a) { if (a.dataset.act === "csv") csv(app, rows, cols); else if (a.dataset.act === "new") edit(app, null); else if (a.dataset.act === "clear") { filters[app.id] = {}; register(app, host); } return; }
    const h = e.target.closest("[data-heat]"); if (h) { const c = h.dataset.heat.split(",").map(Number); F.cell = F.cell && F.cell.join() === c.join() ? null : c; register(app, host); return; }
    const row = e.target.closest("tr[data-id], .card[data-id]"); if (row && !e.target.closest("a")) location.hash = `#/${app.id}/${encodeURIComponent(row.dataset.id)}`;
  };
  host.oninput = e => { const f = e.target.dataset.f; if (!f) return; F[f] = e.target.value; clearTimeout(host._t); host._t = setTimeout(() => { register(app, host); const el = host.querySelector(`[data-f="${f}"]`); if (el && f === "q") { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }, f === "q" ? 150 : 0); };
  if (openId) drawer(openId);
}
const rowHTML = (app, cols, r) => `<tr data-id="${esc(r.id)}" tabindex="0" class="${late({ ...r, due: r[app.due || "due"] }) ? "islate" : ""}"><td class="id">${esc(r.id)}</td>${cols.map((f, i) => `<td class="${f.type === "money" || f.type === "num" ? "n" : ""}${i === 0 ? " main" : ""}">${i === 0 ? `<b>${esc(app.title ? app.title(r) : titleOf(r))}</b>` : show(f, r)}</td>`).join("")}</tr>`;
function table(app, cols, rows) {
  if (!rows.length) return `<div class="emptybox">Nothing matches. <button class="linkish" data-act="clear">Clear the filters</button></div>`;
  return `<div class="tablewrap"><table class="reg"><thead><tr><th>Id</th>${cols.map(f => `<th class="${f.type === "money" || f.type === "num" ? "n" : ""}">${esc(f.label)}</th>`).join("")}</tr></thead><tbody>${rows.map(r => rowHTML(app, cols, r)).join("")}</tbody></table></div>`;
}
function board(app, rows) {
  const cols = [...new Set([...Object.keys(app.statuses || {}), ...rows.map(r => statusOf(app, r))])].filter(s => rows.some(r => statusOf(app, r) === s) || Object.keys(app.statuses || {}).includes(s));
  return `<div class="board">${cols.map(s => `<section class="lane"><h3><span class="pill ${tone(app, s)}">${esc(s)}</span> <small>${rows.filter(r => statusOf(app, r) === s).length}</small></h3>${rows.filter(r => statusOf(app, r) === s).map(r => `<article class="card" data-id="${esc(r.id)}" tabindex="0"><small>${esc(r.id)}</small><b>${esc(titleOf(r))}</b><span>${esc(r.owner || (r.org && rec(r.org) ? titleOf(rec(r.org).r) : "") || "")}${r.due ? " · " + dshort(r.due) : ""}${r.value ? " · " + short$(r.value) : ""}</span></article>`).join("")}</section>`).join("")}</div>`;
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

// ---------------------------------------------------------------- a record: details, links both ways, its history
export function drawer(id) {
  if (!index.has(id)) { const c = db.components.find(k => k.name === id || k.part === id); if (c) id = c.id; }
  const x = index.get(id); if (!x) { toast(`${id} isn't in this demo`); return; }
  const app = appById[x.app] || {}, r = x.r, fields = (FIELDS_OF[x.data] || app.fields || []).filter(f => f.k !== "links" && f.k !== "title" && f.k !== "name" && (!app.special || x.app === "wbs" || r[f.k] != null));
  const out = linksOf(r), back = [...(backlinks.get(id) || [])].filter(b => !out.includes(b));
  const group = ids => { const by = {}; for (const i of ids) { const a = appOf(i); (by[a ? a.name : "Other"] = by[a ? a.name : "Other"] || []).push(i); } return Object.entries(by).map(([n, is]) => `<div class="lgroup"><h4>${esc(n)}</h4>${is.map(i => `<div class="lrow">${chip(i)} ${pill(appOf(i), rec(i).r)}</div>`).join("")}</div>`).join(""); };
  let d = $("#drawer"); if (!d) { d = document.createElement("aside"); d.id = "drawer"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "false"); document.body.appendChild(d); }
  d.innerHTML = `<div class="dhead"><div><small>${esc(app.name || "")} · ${esc(id)}</small><h2>${esc(titleOf(r))}</h2>${pill(app, r)}</div><button class="x" data-dact="close" aria-label="Close">✕</button></div>
    <p class="demo small">Demonstration only. Fictional data.</p>
    ${extraFor(x, r)}
    <dl class="fields">${fields.map(f => `<dt>${esc(f.label)}</dt><dd>${show(f, r, true)}</dd>`).join("")}</dl>
    ${out.length ? `<section><h3>Links to</h3>${group(out)}</section>` : ""}
    ${back.length ? `<section><h3>Linked from</h3>${group(back)}</section>` : ""}
    ${!out.length && !back.length ? `<p class="mut">Nothing links here yet.</p>` : ""}
    ${(r.log || []).length ? `<section><h3>History</h3>${r.log.slice().reverse().map(l => `<p class="small"><b>${esc(l.at)}</b> ${esc(l.what)}</p>`).join("")}</section>` : ""}
    <div class="dfoot">${app.fields && !app.special || x.app === "wbs" ? `<button class="btn" data-dact="edit">Edit</button>` : ""}<a class="btn" href="#/${x.app}">All ${esc((app.name || "").toLowerCase())}</a></div>`;
  d.hidden = false; document.body.classList.add("drawer-open");
  d.onclick = e => { const b = e.target.closest("[data-dact]"); if (!b) return; if (b.dataset.dact === "close") closeDrawer(); else if (b.dataset.dact === "edit") edit(app, r); else if (b.dataset.dact === "model") showInModel(b.dataset.names.split("|")); else if (b.dataset.dact === "scope") setScope(b.dataset.id, "#/home"); };
  d.querySelector(".x").focus({ preventScroll: true });
}
// the records the special views own, as the record drawer shows them
const FIELDS_OF = {
  portfolios: [{ k: "owner", label: "Portfolio manager", type: "person" }, { k: "purpose", label: "What it's for", type: "long" }, { k: "shared", label: "What its projects share", type: "long" }],
  projects: [{ k: "portfolio", label: "Portfolio", type: "ref" }, { k: "host", label: "Serves", type: "ref" }, { k: "client", label: "Client", type: "text" }, { k: "kind", label: "What", type: "text" }, { k: "city", label: "Where", type: "text" }, { k: "phase", label: "Phase", type: "text" }, { k: "start", label: "Start", type: "date" }, { k: "finish", label: "Finish", type: "date" }, { k: "pm", label: "Project manager", type: "person" }],
  milestones: [{ k: "project", label: "Project", type: "project" }, { k: "date", label: "Date", type: "date" }, { k: "done", label: "Reached", type: "bool" }],
  components: [{ k: "name", label: "In the model", type: "text" }, { k: "ifc", label: "IFC class", type: "text" }, { k: "wbs", label: "Work package", type: "ref" }, { k: "activity", label: "Installed by", type: "ref" }, { k: "cost", label: "Cost (5D)", type: "money" }, { k: "tag", label: "Asset tag", type: "text" }, { k: "maintainer", label: "Looked after by", type: "text" }, { k: "until", label: "On site until", type: "date" }, { k: "service", label: "Service", type: "text" }, { k: "end", label: "At the end", type: "text" }],
};
// what a record shows above its fields: a meeting its minutes, a component its 6D card, a WBS element its children
function extraFor(x, r) {
  if (x.data === "meetings") return minutesOf(r);
  return extraMore(x, r);
}
const minutesOf = r => `<section class="minutes"><h3>Minutes</h3><p class="small mut">${esc(r.attendees || "")}</p><ol>${(r.items || []).map(([kind, text, links]) => `<li><span class="kind ${kind.toLowerCase()}">${esc(kind)}</span> ${esc(text)} ${D.L(links).map(i => chip(i, { title: false })).join(" ")}</li>`).join("")}</ol></section>`;
function extraMore(x, r) {
  if (x.data === "components") { const six = [...(backlinks.get(r.id) || [])].filter(l => /^(requirements|rfi|risks|actions|commitments|changes|submittals|issues|inventory)$/.test((index.get(l) || {}).app));
    return `<div class="sixd">${[["3D", r.part, r.ifc.replace(/^Ifc/, "")], ["4D", r.activity ? titleOf(rec(r.activity).r) : "—", r.activity ? `${dshort(rec(r.activity).r.start)} to ${dshort(rec(r.activity).r.finish)}` : ""], ["5D", money(r.cost), "from the model's estimate"], ["6D", `${six.length} record${six.length === 1 ? "" : "s"}`, "requirements, RFIs, risks, actions… (below)"]].map(([d, a, b]) => `<div><small>${d}</small><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join("")}</div><button class="btn main" data-dact="model" data-names="${esc(r.name)}">Show it in the model</button>`; }
  if (x.data === "activities" && r.xtrud) return `<p class="row"><a class="btn main" href="../parametricIDE/plan.html#site-offices" target="room">Plan it in the planning room</a> <a class="btn" href="../parametricIDE/#compound" target="xtrud">Open the model in Xtrůd</a></p>`;
  if (x.data === "meetings" && r.kind === "Planning") return `<p class="row"><a class="btn main" href="../parametricIDE/plan.html#site-offices" target="room">Open the pull plan</a></p>` + minutesOf(r);
  if (x.data === "wbs") { const kids = db.wbs.filter(w => w.parent === r.id); return kids.length ? `<section><h3>Beneath it</h3>${kids.map(k => `<div class="lrow">${chip(k.id)} <span class="pill muted">${esc(k.type)}</span></div>`).join("")}</section>` : ""; }
  if (x.data === "portfolios") { const ps = db.projects.filter(p => p.portfolio === r.id), sh = [...index.values()].filter(v => v.r.project === r.id);
    return `<div class="tiles small">${[["Projects", String(ps.length)], ["Budget", short$(ps.reduce((t, p) => t + p.budget, 0))], ["Shared records", String(sh.length)]].map(([a, b]) => `<div class="tile"><small>${a}</small><b>${b}</b></div>`).join("")}</div><button class="btn main" data-dact="scope" data-id="${esc(r.id)}">Look at this portfolio</button>`; }
  if (x.data === "projects") return `<p class="row"><button class="btn main" data-dact="scope" data-id="${esc(r.id)}">Look at this project</button></p>` + `<div class="tiles small">${[["Budget", short$(r.budget)], ["Forecast", short$(r.forecast)], ["Finish", dshort(r.finish)]].map(([a, b]) => `<div class="tile"><small>${a}</small><b>${b}</b></div>`).join("")}</div><p>${esc(r.summary || "")}</p>`;
  return "";
}
export function closeDrawer() { const d = $("#drawer"); if (d) d.hidden = true; document.body.classList.remove("drawer-open"); const h = location.hash.split("/"); if (h.length > 2) history.replaceState(null, "", h.slice(0, 2).join("/")); }
// look at a portfolio or a project (the selector at the top does the same)
export function setScope(id, hash) { ctx.project = id; try { localStorage.setItem("taskiap.workspace.project", id); } catch (e) {} const s = $("#project"); if (s) s.value = id; if (hash && location.hash !== hash) location.hash = hash; else window.dispatchEvent(new Event("hashchange")); }
// the model: Xtrůd opens the site offices and lights these components (the same hand-off the planning room uses)
export function showInModel(names) {
  try { localStorage.setItem("pide.focus", JSON.stringify({ doc: "compound", names, n: names.length === 1 ? names[0].replace(/<\d+>$/, "") : `${names.length} components`, at: Date.now() })); } catch (e) {}
  open("../parametricIDE/#compound", "xtrud");
}

// ---------------------------------------------------------------- editing a record (or making one)
export function edit(app, r) {
  const isNew = !r, base = r || { id: nextId(app), project: ctx.project === "ALL" ? "SO-RVT" : ctx.project };
  const fields = app.fields.filter(f => f.type !== "links");
  const inp = f => { const v = base[f.k] == null ? "" : base[f.k];
    if (f.type === "long") return `<textarea name="${f.k}" rows="3">${esc(v)}</textarea>`;
    if (f.type === "select" || f.type === "status") { const opts = f.options || Object.keys(app.statuses || {}); return `<select name="${f.k}">${["", ...opts].map(o => `<option${o === v ? " selected" : ""}>${esc(o)}</option>`).join("")}</select>`; }
    if (f.type === "person") return `<input name="${f.k}" value="${esc(v)}" list="people">`;
    if (f.type === "project") return `<select name="${f.k}">${db.portfolios.map(pf => `<optgroup label="${esc(pf.title)}"><option value="${pf.id}"${pf.id === v ? " selected" : ""}>${esc(pf.id)} · shared by the portfolio</option>${db.projects.filter(p => p.portfolio === pf.id).map(p => `<option value="${p.id}"${p.id === v ? " selected" : ""}>${esc(p.id)} · ${esc(p.title)}</option>`).join("")}</optgroup>`).join("")}</select>`;
    if (f.type === "bool") return `<input type="checkbox" name="${f.k}"${v ? " checked" : ""}>`;
    return `<input name="${f.k}" value="${esc(v)}" type="${f.type === "date" ? "date" : /money|num|pct/.test(f.type) ? "number" : "text"}"${f.type === "pct1" ? ' step="0.05"' : ""}>`; };
  const m = document.createElement("div"); m.className = "modal"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true");
  m.innerHTML = `<form class="in"><h2>${isNew ? "New" : "Edit"} ${esc(app.name.toLowerCase().replace(/s$/, ""))} <small>${esc(base.id)}</small></h2><p class="demo small">Demonstration only: changes stay in this browser.</p>
    ${app.fields.some(f => f.k === "title" || f.k === "name") ? "" : ""}${fields.map(f => `<label><span>${esc(f.label)}</span>${inp(f)}</label>`).join("")}
    <label><span>Links (ids, separated by commas)</span><input name="links" value="${esc(base.links || "")}" placeholder="RFI-002, R-201"></label>
    <datalist id="people">${people().map(p => `<option value="${esc(p)}">`).join("")}</datalist>
    <div class="row"><button class="btn main" type="submit">${isNew ? "Add it" : "Save"}</button><button class="btn" type="button" data-x>Cancel</button></div></form>`;
  document.body.appendChild(m); m.querySelector("input, select, textarea").focus();
  m.onclick = e => { if (e.target === m || e.target.closest("[data-x]")) m.remove(); };
  m.querySelector("form").onsubmit = e => { e.preventDefault(); const fd = new FormData(e.target), now = new Date().toISOString().slice(0, 16).replace("T", " ");
    const next = { ...base }; for (const f of app.fields) { if (f.type === "bool") next[f.k] = fd.get(f.k) === "on"; else if (fd.has(f.k)) { const v = fd.get(f.k); next[f.k] = /money|num|pct/.test(f.type) && v !== "" ? Number(v) : v; } }
    const changed = isNew ? ["added"] : app.fields.filter(f => String(next[f.k] ?? "") !== String(base[f.k] ?? "")).map(f => `${f.label}: ${base[f.k] ?? "—"} → ${next[f.k] ?? "—"}`);
    next.log = [...(base.log || []), { at: now, what: isNew ? "Added in this browser" : changed.join("; ") || "Saved, no change" }];
    const list = db[app.data]; if (isNew) list.unshift(next); else list[list.indexOf(r)] = next;
    persist(); reindex(); m.remove(); toast(isNew ? `${next.id} added` : `${next.id} saved`); window.dispatchEvent(new Event("hashchange")); if (!isNew) setTimeout(() => drawer(next.id), 50); };
}
function nextId(app) { const ids = db[app.data].map(r => r.id), m = ids.map(i => /^(.*?)(\d+)$/.exec(i)).filter(Boolean); if (!m.length) return app.id.toUpperCase() + "-1"; const [, pre, n] = m.sort((a, b) => +b[2] - +a[2])[0]; return pre + String(+n + 1).padStart(n.length, "0"); }

// ---------------------------------------------------------------- search everything (Ctrl+K)
export function palette() {
  const m = document.createElement("div"); m.className = "modal pal"; m.setAttribute("role", "dialog"); m.setAttribute("aria-label", "Search everything");
  m.innerHTML = `<div class="in"><input type="search" placeholder="Search every record and app: an id, a word, a person" aria-label="Search"><div class="palist"></div><p class="small mut">↑ ↓ to move, Enter to open, Esc to close</p></div>`;
  document.body.appendChild(m); const inp = m.querySelector("input"), list = m.querySelector(".palist"); let at = 0, hits = [];
  const draw = () => { const q = inp.value.trim().toLowerCase(); hits = [...APPS.map(a => ({ app: a.id, id: "", label: a.name, sub: "app" })), ...[...index.values()].map(({ app, r }) => ({ app, id: r.id, label: titleOf(r), sub: `${r.id} · ${(appById[app] || {}).name || app}` }))].filter(h => !q || (h.label + " " + h.sub).toLowerCase().includes(q)).slice(0, 40);
    at = Math.min(at, Math.max(0, hits.length - 1)); list.innerHTML = hits.map((h, i) => `<div class="pi${i === at ? " on" : ""}" data-i="${i}"><b>${esc(h.label)}</b><small>${esc(h.sub)}</small></div>`).join("") || `<p class="mut">Nothing found.</p>`; };
  const go = i => { const h = hits[i]; if (!h) return; m.remove(); location.hash = `#/${h.app}${h.id ? "/" + encodeURIComponent(h.id) : ""}`; };
  inp.oninput = () => { at = 0; draw(); }; inp.onkeydown = e => { if (e.key === "ArrowDown") { at = Math.min(hits.length - 1, at + 1); draw(); e.preventDefault(); } else if (e.key === "ArrowUp") { at = Math.max(0, at - 1); draw(); e.preventDefault(); } else if (e.key === "Enter") go(at); else if (e.key === "Escape") m.remove(); };
  list.onclick = e => { const p = e.target.closest("[data-i]"); if (p) go(+p.dataset.i); }; m.onclick = e => { if (e.target === m) m.remove(); };
  draw(); inp.focus();
}
let tT; export function toast(t) { let el = $("#toast"); if (!el) { el = document.createElement("div"); el.id = "toast"; el.setAttribute("role", "status"); document.body.appendChild(el); } el.textContent = t; el.classList.add("on"); clearTimeout(tT); tT = setTimeout(() => el.classList.remove("on"), 2600); }
export { APPS, appById, GROUPS, late, day, today };
