// The atlas, in 2.0 (1.0's workspace/#/atlas): every kind of record in the store, how many, and how the kinds link to
// each other, as a map; a kind's records; a record's fields, what it links to and what links to it. Each record opens in
// its 2.0 app where one reads its kind (as the quick switcher finds it), else in 1.0. What links to what is 1.0's rule
// (workspace/core.js linksOf): ids in links, after and with, in the reference fields, in a meeting's items, and ids
// written in notes and text. Read-only, as 1.0's atlas is. Plain JavaScript: no Sprout runs here.
import * as St from "../../engine/store.js";
import { fdate } from "../../engine/time.js";
import { seedRows, past } from "../../workspace/demo.js";
import { APPS } from "../../workspace/apps.js";

const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const enc = encodeURIComponent, num = n => n.toLocaleString("en-CA");
const titleOf = r => r.title || r.name || r.summary || r.id;
const L = v => Array.isArray(v) ? v.map(String) : typeof v === "string" && v ? v.split(/\s*,\s*/).filter(Boolean) : [];
const REF = ["parent", "wbs", "activity", "vendor", "org", "contact", "from", "cwp", "pwp", "po", "firm", "authority", "portfolio", "host", "at", "owner", "standard", "set", "factory"];
const ID_RE = /\b[a-z]+(?:-[a-z0-9.]+)*-\d[\w.]*\b/g;
const app1 = new Map(APPS.filter(a => a.data).map(a => [a.data, a]));   // 1.0's app for a kind
const nameOf = k => (app1.get(k) || {}).name || k;

// ---- each kind's 2.0 app: the 1.0 register 2.0 runs for it (register.sp), else the first listed app whose page reads
// "kind" records (as the quick switcher finds it); each app's title as the list gives it
const apps2 = new Map(), titles = new Map();
async function readApps() {
  const html = await fetch("index.html").then(r => r.text()).catch(() => "");
  for (const [, n, t] of html.matchAll(/<a href="app\.html\?name=([a-z][a-z0-9-]*)">([^<]*)<\/a>/g)) titles.set(n, t);
  const cut = html.indexOf('id="registers"'), of = h => [...h.matchAll(/<a href="app\.html\?name=([a-z][a-z0-9-]*)">/g)].map(m => m[1]);
  const names = of(cut < 0 ? html : html.slice(0, cut)), regs = cut < 0 ? [] : of(html.slice(cut));   // 2.0's own pages; 1.0's registers, run by register.sp
  for (const n of regs) { const a = APPS.find(x => x.id === n); if (a && a.data && !apps2.has(a.data)) apps2.set(a.data, n); }
  const srcs = await Promise.all(names.map(n => fetch(`${n}.sp`).then(r => r.ok ? r.text() : "").catch(() => "")));
  names.forEach((n, i) => { const s = srcs[i];
    if (/requires[^\n]*apps/.test(s.slice(0, 400))) return;   // a page that reads every app (home, TODAY) is no kind's own
    for (const [, k] of s.matchAll(/"([a-z][a-z0-9-]*)" records/g)) if (!apps2.has(k)) apps2.set(k, n); });
}
const open = (k, id) => apps2.has(k) ? { href: `app.html?name=${apps2.get(k)}&show=${enc(id)}`, where: "2.0" }
  : app1.has(k) ? { href: `/workspace/#/${app1.get(k).id}/${enc(id)}`, where: "1.0" }
  : { href: `/workspace/#/${k === "milestones" || k === "projects" || k === "portfolios" ? "portfolio" : "atlas"}`, where: "1.0" };

// ---- the records, and the links between them
let recs = [], byId = new Map(), out = new Map(), back = new Map(), kinds = [], pairs = new Map();
async function read() {
  if (!(await St.query("select 1 from records where kind = 'meta' limit 1")).length) { const rows = seedRows({}); St.seed(rows, past(rows)); await St.idle(); }
  const rows = await St.query("select kind, id, data from records where kind <> 'meta' order by kind, pos");
  recs = rows.map(x => { let r; try { r = JSON.parse(x.data); } catch (e) { r = {}; } return { kind: x.kind, id: x.id, r: r && typeof r === "object" ? r : {} }; });
  byId = new Map(); for (const x of recs) if (!byId.has(x.id) || x.kind === "projects") byId.set(x.id, x);
  out = new Map(); back = new Map(); pairs = new Map();
  const idsIn = t => (String(t).match(ID_RE) || []).map(s => s.replace(/\.+$/, ""));
  for (const x of recs) { const r = x.r, to = new Set([...L(r.links), ...L(r.after), ...L(r.with)]);
    for (const f of REF) if (typeof r[f] === "string") to.add(r[f]);
    for (const it of Array.isArray(r.items) ? r.items : []) if (Array.isArray(it)) for (const id of L(it[2])) to.add(id);
    for (const t of [r.notes, r.text, ...(r.fields && typeof r.fields === "object" ? Object.values(r.fields) : [])]) if (typeof t === "string") for (const id of idsIn(t)) to.add(id);
    const ok = [...to].filter(id => id !== x.id && byId.has(id)).map(id => byId.get(id)); out.set(x, ok);
    for (const y of ok) { if (!back.has(y)) back.set(y, []); back.get(y).push(x); const p = x.kind + "\n" + y.kind; pairs.set(p, (pairs.get(p) || 0) + 1); } }
  const count = {}; for (const x of recs) count[x.kind] = (count[x.kind] || 0) + 1;
  const order = APPS.map(a => a.data).filter(Boolean);   // 1.0's order, so related kinds sit together on the map
  kinds = Object.keys(count).sort((a, b) => ((order.indexOf(a) + 1 || 999) - (order.indexOf(b) + 1 || 999)) || a.localeCompare(b)).map(k => ({ k, n: count[k] }));
}
const linksOfKind = (k, dir) => { const m = {}; for (const [p, n] of pairs) { const [a, b] = p.split("\n"); if (dir === "out" ? a === k : b === k) { const o = dir === "out" ? b : a; m[o] = (m[o] || 0) + n; } } return Object.entries(m).sort((a, b) => b[1] - a[1]); };
const kindList = ps => ps.map(([k, n]) => `${esc(nameOf(k))} ${num(n)}`).join(", ");

// ---- drawing: the map, a kind, a record (the address says which: #kind=rfis, #rec=rfis/rfi-001)
function map(sel) {
  const W = 640, C = W / 2, R = 200, N = kinds.length || 1, pos = new Map(), mx = Math.max(1, ...kinds.map(x => x.n));
  kinds.forEach((x, i) => { const a = i / N * 2 * Math.PI - Math.PI / 2; pos.set(x.k, { a, x: C + R * Math.cos(a), y: C + R * Math.sin(a) }); });
  const seen = new Map(); for (const [p, n] of pairs) { const [a, b] = p.split("\n"); if (a === b) continue; const key = [a, b].sort().join("\n"); seen.set(key, (seen.get(key) || 0) + n); }
  const edges = [...seen].map(([key, n]) => { const [a, b] = key.split("\n"), p = pos.get(a), q = pos.get(b), on = sel && (a === sel || b === sel);
    return `<path class="e${on ? " on" : ""}" d="M${p.x.toFixed(1)} ${p.y.toFixed(1)}Q${C} ${C} ${q.x.toFixed(1)} ${q.y.toFixed(1)}" stroke-width="${(0.6 + Math.log2(n)).toFixed(2)}"><title>${esc(nameOf(a))} and ${esc(nameOf(b))}: ${num(n)} links</title></path>`; });
  const nodes = kinds.map(({ k, n }) => { const p = pos.get(k), deg = p.a * 180 / Math.PI, flip = Math.cos(p.a) < 0, on = k === sel, r = 3 + 9 * Math.sqrt(n / mx);
    const lx = C + (R + r + 6) * Math.cos(p.a), ly = C + (R + r + 6) * Math.sin(p.a);
    return `<a href="#kind=${enc(k)}" aria-label="${esc(nameOf(k))}: ${num(n)} records"><circle class="n${on ? " on" : ""}" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r.toFixed(1)}"/><text class="${on ? "on" : ""}" x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" dy=".35em" text-anchor="${flip ? "end" : "start"}" transform="rotate(${(flip ? deg + 180 : deg).toFixed(1)} ${lx.toFixed(1)} ${ly.toFixed(1)})">${esc(nameOf(k))}</text><title>${esc(nameOf(k))}: ${num(n)} records</title></a>`; });
  // the labels reach past the circle: a frame wide enough for the longest
  const ext = R + 20 + 6.2 * Math.max(0, ...kinds.map(x => nameOf(x.k).length));
  return `<div class="a-map"><svg viewBox="${(C - ext).toFixed(0)} ${(C - ext).toFixed(0)} ${(2 * ext).toFixed(0)} ${(2 * ext).toFixed(0)}" role="img" aria-label="The kinds of record on a circle, each as big as its records, a line between two kinds that link, thicker for more links">${edges.join("")}${nodes.join("")}</svg></div>`;
}
const trail = (...xs) => `<nav class="a-trail" aria-label="Where you are"><a href="#">Every kind</a>${xs.map(x => ` › ${x}`).join("")}</nav>`;
const openLink = x => { const o = open(x.kind, x.id); return `<a class="a-open" href="${esc(o.href)}">Open in ${esc(o.where === "2.0" ? titles.get(apps2.get(x.kind)) || nameOf(x.kind) : nameOf(x.kind))} (${o.where})</a>`; };
const recRow = x => `<li><a class="go" href="#rec=${enc(x.kind)}/${enc(x.id)}">${esc(titleOf(x.r))}</a><span class="n">${esc(x.id)}${x.r.status ? ` · ${esc(x.r.status)}` : ""}</span></li>`;

function home() {
  const links = [...pairs.values()].reduce((a, b) => a + b, 0);
  return `<h1>Atlas: all the data</h1>
    <p class="a-small">${num(recs.length)} records of ${kinds.length} kinds in this browser's store, with ${num(links)} links between them. Each kind is a dot as big as its records; a line joins two kinds whose records link, thicker for more. Tap a kind to see its records.</p>
    ${map("")}
    <h2>The kinds</h2>
    <ul class="a-rows">${kinds.map(({ k, n }) => { const o = linksOfKind(k, "out"); return `<li><a class="go" href="#kind=${enc(k)}">${esc(nameOf(k))}</a><span class="n">${num(n)} records${apps2.has(k) ? "" : " · in 1.0"}</span>${o.length ? `<span class="why">Links to ${kindList(o.slice(0, 6))}${o.length > 6 ? ` and ${o.length - 6} more` : ""}</span>` : ""}</li>`; }).join("")}</ul>`;
}
let shown = 200, find = "";
function kind(k) {
  const all = recs.filter(x => x.kind === k), w = find.toLowerCase(), rs = w ? all.filter(x => (x.id + " " + titleOf(x.r)).toLowerCase().includes(w)) : all;
  const o = linksOfKind(k, "out"), i = linksOfKind(k, "in"), a2 = apps2.get(k);
  return `${trail(esc(nameOf(k)))}<h1>${esc(nameOf(k))} <span class="a-mut">${num(all.length)}</span></h1>
    <p class="a-small">Kept as <b>${esc(k)}</b> records. ${a2 ? `In 2.0 they open in <a href="app.html?name=${esc(a2)}">${esc(titles.get(a2) || a2)}</a>.` : app1.has(k) ? `They open in 1.0's <a href="/workspace/#/${esc(app1.get(k).id)}">${esc(nameOf(k))}</a>; 2.0 has no app for them yet.` : "No app shows them on their own yet."}</p>
    ${map(k)}
    <div class="a-cols"><section><h2>Links to</h2><p class="a-small">${o.length ? kindList(o) : "Nothing."}</p></section><section><h2>Linked from</h2><p class="a-small">${i.length ? kindList(i) : "Nothing."}</p></section></div>
    <h2>The records</h2>
    <form class="a-find" id="find"><input class="v-text-box" name="q" value="${esc(find)}" placeholder="Find by id or title" aria-label="Find by id or title"><button class="v-button">Find</button></form>
    <ul class="a-rows">${rs.slice(0, shown).map(recRow).join("")}</ul>
    ${rs.length > shown ? `<p><button class="v-button a-more" data-more>The next ${Math.min(200, rs.length - shown)} of ${num(rs.length - shown)}</button></p>` : rs.length ? "" : `<p class="a-mut">None match.</p>`}`;
}
const show = v => v == null || v === "" ? `<span class="a-mut">empty</span>` : typeof v === "object" ? esc(JSON.stringify(v).slice(0, 300)) : /^\d{4}-\d\d-\d\d$/.test(String(v)) ? fdate(v) : typeof v === "number" ? num(v) : esc(String(v).slice(0, 600));
const grouped = xs => { const by = {}; for (const x of xs) (by[x.kind] = by[x.kind] || []).push(x);
  return Object.keys(by).length ? Object.entries(by).map(([k, ys]) => `<h3 class="a-small">${esc(nameOf(k))} <span class="a-mut">${ys.length}</span></h3><ul class="a-rows">${ys.map(recRow).join("")}</ul>`).join("") : `<p class="a-mut">Nothing.</p>`; };
function record(k, id) {
  const x = recs.find(y => y.kind === k && y.id === id);
  if (!x) return `${trail(`<a href="#kind=${enc(k)}">${esc(nameOf(k))}</a>`)}<h1>${esc(id)}</h1><p class="a-mut">No ${esc(k)} record ${esc(id)} in the store.</p>`;
  const fields = Object.entries(x.r).filter(([f]) => f !== "id" && f !== "log"), lg = Array.isArray(x.r.log) ? x.r.log.length : 0;
  return `${trail(`<a href="#kind=${enc(k)}">${esc(nameOf(k))}</a>`, esc(id))}<h1>${esc(titleOf(x.r))}</h1>
    <p class="a-small">${esc(id)} · ${esc(nameOf(k))}${lg ? ` · ${lg} entr${lg === 1 ? "y" : "ies"} in its history` : ""}</p>
    <p>${openLink(x)}</p>
    <div class="a-cols"><section><h2>Links to <span class="a-mut">${(out.get(x) || []).length}</span></h2>${grouped(out.get(x) || [])}</section>
    <section><h2>Linked from <span class="a-mut">${(back.get(x) || []).length}</span></h2>${grouped(back.get(x) || [])}</section></div>
    <h2>Fields</h2><table class="a-fields"><tbody>${fields.map(([f, v]) => `<tr><th>${esc(f)}</th><td>${show(v)}</td></tr>`).join("")}</tbody></table>`;
}
function draw() {
  const h = decodeURIComponent(location.hash.slice(1)), m = /^(kind|rec)=([^/]+)(?:\/(.+))?$/.exec(h);
  $("#app").innerHTML = !m ? home() : m[1] === "kind" ? kind(m[2]) : record(m[2], m[3] || "");
  document.title = `${m ? (m[1] === "rec" ? m[3] : nameOf(m[2])) + " · " : ""}Atlas · TaskIAP 2.0`;
  document.body.dataset.idle = "1";
}
addEventListener("hashchange", () => { shown = 200; find = ""; draw(); scrollTo(0, 0); });
$("#app").addEventListener("submit", e => { e.preventDefault(); find = e.target.q.value.trim(); shown = 200; draw(); $("#find input").focus(); });
$("#app").addEventListener("click", e => { if (e.target.closest("[data-more]")) { shown += 200; draw(); } });
St.heard(() => read().then(draw));   // another tab wrote: the counts and links again
Promise.all([readApps(), read()]).then(draw, e => { $("#app").innerHTML = `<h1>Atlas</h1><p class="a-mut">The store didn't open: ${esc(e.message || e)}</p>`; });
