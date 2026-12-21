import {activeWorkspace,MINING} from '../host/project-workspace.js';
// The atlas, in 2.0 (1.0's workspace/#/atlas): every kind of record in the store, how many, and how the kinds link to
// each other, as a map; a kind's records; a record's fields, what it links to and what links to it. Each record opens in
// its 2.0 app where one reads its kind (as the quick switcher finds it), else in 1.0. What links to what is 1.0's rule
// (workspace/core.js linksOf): ids in links, after and with, in the reference fields, in a meeting's items, and ids
// written in notes and text. Browse here; edit any actual record in CORE's reviewed field editor.
import * as St from "../host/store.js";
import { fdate } from "../../engine/time.js";
import { seedRows, past } from "../demo/demo.js";
import { APPS } from "../demo/apps.js";
import { REGISTER_SECTIONS, REGISTER_BY_KIND, ownerOf, ownerURL } from "../host/core-directory.js";
import { createWorkbench } from "./core-workbench.js";
import {recordHref,splitLinks,externalURL} from "./core-record-model.js";
import { supportsKind,openRecord,openRecords,reportError } from "../host/sprout-context.js";

const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const enc = encodeURIComponent, num = n => n.toLocaleString("en-CA");
const titleOf = r => r.title || r.name || r.summary || r.id;
const L = v => Array.isArray(v) ? v.map(String) : typeof v === "string" && v ? v.split(/\s*,\s*/).filter(Boolean) : [];
const REF = ["parent", "wbs", "activity", "vendor", "org", "contact", "from", "cwp", "pwp", "po", "firm", "authority", "portfolio", "host", "at", "owner", "standard", "set", "factory", "control", "detailOf", "modelElement", "component", "scope"];
const ID_RE = /\b[a-z]+(?:-[a-z0-9.]+)*-\d[\w.]*\b/g;
const app1 = new Map(APPS.filter(a => a.data).map(a => [a.data, a]));   // 1.0's app for a kind
const nameOf = k => REGISTER_BY_KIND.get(k)?.label || ownerOf(k)?.label || (app1.get(k) || {}).name || k;

// Owning routes are explicit, shared with the compact launcher; no app source scan.
// ---- the records, and the links between them
let recs = [], byId = new Map(), out = new Map(), back = new Map(), kinds = [], pairs = new Map(), fullReady = false, mapWanted = false;
const directorySql = "select kind,id,json_object('id',json_extract(data,'$.id'),'title',json_extract(data,'$.title'),'name',json_extract(data,'$.name'),'summary',json_extract(data,'$.summary'),'status',json_extract(data,'$.status'),'owner',json_extract(data,'$.owner'),'discipline',json_extract(data,'$.discipline'),'project',json_extract(data,'$.project')) data from records where kind <> 'meta' order by kind,pos";
const fullSql = "select kind,id,case when json_type(data,'$.photo')='text' then json_set(json_remove(data,'$.photo'),'$.hasPhoto',json('true')) else data end data from records where kind <> 'meta' order by kind,pos";
async function read(full = false) {
  if (!(await St.query("select 1 from records where kind = 'meta' limit 1")).length) { const rows = seedRows({}); St.seed(rows, past(rows)); await St.idle(); }
  const rows = await St.query(full ? fullSql : directorySql);
  recs = rows.map(x => { let r; try { r = JSON.parse(x.data); } catch (e) { r = {}; } return { kind: x.kind, id: x.id, r: r && typeof r === "object" ? r : {} }; });
  byId = new Map(); for (const x of recs) if (!byId.has(x.id) || x.kind === "projects") byId.set(x.id, x);
  if (project && project !== "@shared" && !recs.some(x=>x.kind==="projects" && x.id===project)) { project=""; try { sessionStorage.removeItem(("taskiap.core.project."+activeWorkspace())); } catch {} }
  out = new Map(); back = new Map(); pairs = new Map();
  if (full) {
  const idsIn = t => (String(t).match(ID_RE) || []).map(s => s.replace(/\.+$/, ""));
  for (const x of recs) { const r = x.r, to = new Set([...L(r.links), ...L(r.after), ...L(r.with)]);
    for (const f of REF) if (typeof r[f] === "string") to.add(r[f]);
    for (const it of Array.isArray(r.items) ? r.items : []) if (Array.isArray(it)) for (const id of L(it[2])) to.add(id);
    for (const t of [r.notes, r.text, ...(r.fields && typeof r.fields === "object" ? Object.values(r.fields) : [])]) if (typeof t === "string") for (const id of idsIn(t)) to.add(id);
    const ok = [...to].filter(id => id !== x.id && byId.has(id)).map(id => byId.get(id)); out.set(x, ok);
    for (const y of ok) { if (!back.has(y)) back.set(y, []); back.get(y).push(x); const p = x.kind + "\n" + y.kind; pairs.set(p, (pairs.get(p) || 0) + 1); } }
  }
  fullReady = full;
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
const trail = (...xs) => `<nav class="a-trail" aria-label="Where you are"><a href="#">All records</a>${xs.map(x => ` › ${x}`).join("")}</nav>`;
const openLink = x => { const owner=ownerOf(x.kind), url=ownerURL(x.kind,x.id,projectOf(x)||"@shared");
  return owner && url ? `<a class="a-open" href="${esc(url)}">${owner.select ? "Open in " : "Open "}${esc(owner.label)}${owner.select ? "" : " register"}</a>` : `<span class="a-small">${owner ? "The owning register opens in Harbour Island context. To avoid switching projects, inspect this record here." : "No dedicated register for this kind. The stored fields and relationships are below."}</span>`; };
const recRow = x => `<li><a class="go" href="?project=${enc(projectOf(x)||"@shared")}#rec=${enc(x.kind)}/${enc(x.id)}">${esc(titleOf(x.r))}</a><span class="n">${esc(x.id)}${x.r.status ? ` · ${esc(x.r.status)}` : ""}</span><span class="why">${esc(projectName(x))}</span></li>`;

let shown = 100, find = "", project = "";
try { project = sessionStorage.getItem(("taskiap.core.project."+activeWorkspace())) || ""; } catch {}
const requestedProject = new URLSearchParams(location.search).get("project"); if (requestedProject !== null) project = requestedProject === "ALL" ? "" : requestedProject;
const projects = () => recs.filter(x => x.kind === "projects");
const projectOf = x => x.kind === "projects" ? x.id : x.r.project || "";
const scoped = x => !project || (project === "@shared" ? !projectOf(x) : projectOf(x) === project);
const projectName = x => titleOf(byId.get(projectOf(x))?.r || { id: projectOf(x) }) || "Shared";
const match = x => !find || find.toLowerCase().split(/\s+/).every(w => [x.id, titleOf(x.r), x.r.status, x.r.owner, x.r.discipline, nameOf(x.kind), projectName(x)].join(" ").toLowerCase().includes(w));
const setProject=p=>{project=p;const u=new URL(location.href);u.searchParams.set("project",project||"ALL");if(u.href!==location.href)history.replaceState(null,"",u);try{sessionStorage.setItem(("taskiap.core.project."+activeWorkspace()),project)}catch{}};
const wb = createWorkbench($("#app"), { nameOf, projectName, ownerOf, ownerURL, projectSelected:setProject });
let wbHash = "";
function controls(k = "") {
  const wanted = k;
  const recordTypes = [...new Set([...REGISTER_BY_KIND.keys(), ...kinds.map(x=>x.k)])].sort((a,b)=>nameOf(a).localeCompare(nameOf(b)));
  return `<form class="a-find core-filters" id="find">
    <label>Project<select name="project"><option value="">All portfolio records</option>${projects().map(x => `<option value="${esc(x.id)}"${project === x.id ? " selected" : ""}>${esc(titleOf(x.r))}</option>`).join("")}<option value="@shared"${project === "@shared" ? " selected" : ""}>Portfolio-level records</option></select></label>
    <label>Record type<select name="family"><option value="">All record types</option>${recordTypes.map(k => `<option value="${esc(k)}"${wanted === k ? " selected" : ""}>${esc(nameOf(k))}</option>`).join("")}</select></label>
    <label class="core-query">Search<input class="v-text-box" name="q" type="search" value="${esc(find)}" placeholder="Title, ID, status or owner"></label>
    <button class="v-button">Find</button>
  </form>`;
}
// A filtered other-project list must never imply a working editor for that scope.
const registerLink=(kind,label)=>{const url=ownerURL(kind,"",project);return url? `<a class="core-direct" href="${esc(url)}" aria-label="Open ${esc(label)} register">${project&&project!=="@shared"?"Open":"Open register"} <span aria-hidden="true">›</span></a>`:"";};
function home() {
  const all = recs.filter(scoped), rs = find ? all.filter(match) : [];
  const counts = new Map(); for (const x of all) counts.set(x.kind, (counts.get(x.kind) || 0) + 1);
  const desktop = matchMedia("(min-width:760px)").matches;
  const folders = REGISTER_SECTIONS.map(([section, types]) => {
    const n=types.reduce((total,[k])=>total+(counts.get(k)||0),0);
    return `<details class="core-family"${desktop ? " open" : ""}><summary><strong>${esc(section)}</strong><span>${num(n)} records</span></summary><ul class="a-rows">${types.map(([k,route,label])=>
      `<li><a class="go" href="#kind=${enc(k)}">${esc(label)} <span class="core-type-count">${num(counts.get(k)||0)}</span></a>${registerLink(k,label)}</li>`).join("")}</ul></details>`;
  }).join("");
  const rest = kinds.filter(({k})=>!REGISTER_BY_KIND.has(k) && counts.has(k));
  const other = rest.length ? `<details class="core-map"><summary>Other stored record types <span class="a-mut">(${rest.length})</span></summary><p class="a-small">Specialized app data and system records. Inspect every stored field; use the reviewed editor for changes.</p><ul class="a-rows">${rest.map(({k})=>`<li><a class="go" href="#kind=${enc(k)}">${esc(nameOf(k))}</a><span class="n">${num(counts.get(k)||0)}</span></li>`).join("")}</ul></details>` : "";
  return `<div class="core-head operational-title"><div><p class="core-kicker">Project records</p><h1>CORE</h1><p class="a-small">Find records, explore their connections or open a register.</p></div><a class="cw-home-link" href="#workbench">Workbench</a></div>
    ${controls()}
    ${find ? `<h2>Results <span class="a-mut">${num(rs.length)}</span></h2>${rs.length ? `<ul class="a-rows core-results">${rs.slice(0, shown).map(recRow).join("")}</ul>` : '<p class="a-mut">No matching records. Try a broader search or change the project.</p>'}${rs.length > shown ? '<p><button class="v-button a-more" data-more>Show more</button></p>' : ''}` :
      `<div class="core-count">${num(all.length)} stored records · ${counts.size} types in view</div><div class="core-families">${folders}</div>${other}`}
    <details class="core-map" data-relationship-map ${mapWanted?"open":""}><summary>Explore the relationship map</summary><p class="a-small">The full store. Bigger dots have more records; thicker lines have more links.</p>${mapWanted&&fullReady?map(""):"<p class=\"a-small\">Open to calculate relationships.</p>"}</details><p class="core-db"><a href="../sqlite/">Open SQLite</a></p>`;
}
function kind(k) {
  const all = recs.filter(x => x.kind === k && scoped(x)), rs = all.filter(match);
  const o = mapWanted&&fullReady?linksOfKind(k, "out"):[], i = mapWanted&&fullReady?linksOfKind(k, "in"):[], owner = ownerOf(k), register=ownerURL(k,"",project);
  return `${trail(esc(nameOf(k)))}<h1>${esc(nameOf(k))} <span class="a-mut">${num(all.length)}</span></h1>
    <p class="a-small">${register ? `<a class="a-open" href="${esc(register)}">Open ${esc(owner.label)} register</a>` : owner ? "The owning register opens in Harbour Island context; inspect these records here." : "No dedicated register yet."} <a class="a-open" href="#workbench=${enc(k)}">Workbench: ${esc(nameOf(k))}</a></p>
    ${controls(k)}
    <h2>Records <span class="a-mut">${num(rs.length)}</span></h2>
    ${project&&project!=="@shared"&&supportsKind(k)&&rs.length?`<button class="v-button" type="button" data-sprout-list="${esc(k)}">Open displayed cells in Sprout (${Math.min(100,shown,rs.length)} of ${num(rs.length)})</button>`:""}
    <ul class="a-rows">${rs.slice(0, shown).map(recRow).join("")}</ul>
    ${rs.length > shown ? `<p><button class="v-button a-more" data-more>The next ${Math.min(100, rs.length - shown)} of ${num(rs.length - shown)}</button></p>` : rs.length ? "" : `<p class="a-mut">None match.</p>`}
    <details class="core-map" data-relationship-map ${mapWanted?"open":""}><summary>Explore this record type on the map</summary>${mapWanted&&fullReady?`<div class="a-cols"><section><h2>Links to</h2><p class="a-small">${o.length ? kindList(o) : "Nothing."}</p></section><section><h2>Linked from</h2><p class="a-small">${i.length ? kindList(i) : "Nothing."}</p></section></div>${map(k)}`:"<p class=\"a-small\">Open to calculate relationships.</p>"}</details>`;
}
const show = v => v == null || v === "" ? `<span class="a-mut">empty</span>` : typeof v === "object" ? esc(JSON.stringify(v).slice(0, 300)) : /^\d{4}-\d\d-\d\d$/.test(String(v)) ? fdate(v) : typeof v === "number" ? num(v) : esc(String(v).slice(0, 600));
// High-fanout WBS/action records may link to thousands of timesheet and
// model rows. Keep the initially rendered relationship list bounded.
const linkShown=new Map();
const grouped = (xs,dir) => { const by = {}; for (const x of xs) (by[x.kind] = by[x.kind] || []).push(x);
  return Object.keys(by).length ? Object.entries(by).map(([k, ys]) => {
    const key=dir+"/"+k,limit=linkShown.get(key)||50;
    return `<h3 class="a-small">${esc(nameOf(k))} <span class="a-mut">${num(ys.length)}</span></h3><ul class="a-rows">${ys.slice(0,limit).map(recRow).join("")}</ul>${ys.length>limit?`<button class="v-button a-more" data-link-more="${esc(key)}">Next ${Math.min(50,ys.length-limit)} of ${num(ys.length-limit)}</button>`:''}`;
  }).join("") : `<p class="a-mut">Nothing.</p>`; };
function record(k, id) {
  const x = recs.find(y => y.kind === k && y.id === id);
  if (!x) return `${trail(`<a href="#kind=${enc(k)}">${esc(nameOf(k))}</a>`)}<h1>${esc(id)}</h1><p class="a-mut">No ${esc(k)} record ${esc(id)} in the store.</p>`;
  // An explicit record link is authoritative even if a previous filter differs.
  setProject(projectOf(x)||"@shared");
  const fields = Object.entries(x.r).filter(([f]) => f !== "id" && f !== "log"), lg = Array.isArray(x.r.log) ? x.r.log.length : 0;
  return `${trail(`<a href="#kind=${enc(k)}">${esc(nameOf(k))}</a>`, esc(id))}<h1>${esc(titleOf(x.r))}</h1>
    <p class="a-small">${esc(id)} · ${esc(nameOf(k))} · ${esc(projectName(x))}${x.r.status ? ` · ${esc(x.r.status)}` : ""}${lg ? ` · ${lg} entr${lg === 1 ? "y" : "ies"} in its history` : ""}</p>
    <p>${openLink(x)} ${x.kind!=="meta"&&x.kind!=="schedule-baselines"?`<a class="a-open" href="${esc(recordHref(x.kind,x.id))}">Edit all fields</a>`:""} ${projectOf(x)&&supportsKind(x.kind)?`<button class="v-button" type="button" data-sprout-record="${esc(x.id)}" data-sprout-kind="${esc(x.kind)}" data-sprout-project="${esc(projectOf(x))}">Open in Sprout</button>`:""}</p>
    <div class="a-cols"><section><h2>Links to <span class="a-mut">${(out.get(x) || []).length}</span></h2>${grouped(out.get(x) || [],"out")}</section>
    <section><h2>Linked from <span class="a-mut">${(back.get(x) || []).length}</span></h2>${grouped(back.get(x) || [],"back")}</section></div>
    ${splitLinks(x.r.links).filter(externalURL).length?`<section><h2>Bookmarks</h2><ul class="a-rows">${splitLinks(x.r.links).filter(externalURL).map(u=>`<li><a class="go" href="${esc(externalURL(u))}" target="_blank" rel="noopener noreferrer">${esc(u)}</a></li>`).join("")}</ul></section>`:""}<h2>Fields</h2><table class="a-fields"><tbody>${fields.map(([f, v]) => `<tr><th>${esc(f)}</th><td>${show(v)}</td></tr>`).join("")}</tbody></table>`;
}
function route() { try { return decodeURIComponent(location.hash.slice(1)); } catch { return ""; } }
const needsFull = () => mapWanted || /^(rec=|workbench(?:=|$))/.test(route());
function draw() {
  if (needsFull() && !fullReady) { document.body.dataset.idle = ""; refresh(); return; }
  const h = route();
  const wh = /^workbench(?:=(.+))?$/.exec(h);
  if (wh) { if (!wb.isActive() || wbHash !== h) {wb.enter(wh[1] || "",project,wbHash===h); wbHash=h;} wb.render(recs); document.title="CORE Workbench · TaskIAP BETA"; document.body.dataset.idle="1"; return; }
  wb.leave();
  const m = /^(kind|rec)=([^/]+)(?:\/(.+))?$/.exec(h);
  $("#app").innerHTML = !m ? home() : m[1] === "kind" ? kind(m[2]) : record(m[2], m[3] || "");
  document.title = `${m ? (m[1] === "rec" ? m[3] : nameOf(m[2])) + " · " : ""}CORE · TaskIAP BETA`;
  document.body.dataset.idle = "1";
}
addEventListener("hashchange", () => { shown = 100; linkShown.clear(); mapWanted=false; draw(); scrollTo(0, 0); });
// Closed relationship maps do not load and allocate all 27k record relationships.
$("#app").addEventListener("toggle", e => {
  const d=e.target;
  if(!d.isConnected||!d.matches("details[data-relationship-map]"))return;
  if(d.open===mapWanted)return;
  mapWanted=d.open;
  if(mapWanted)draw();
},true);
$("#app").addEventListener("submit", e => {
  if (wb.isActive()) return wb.submit(e);
  if (e.target.id !== "find") return;
  e.preventDefault();
  const values = new FormData(e.target);
  setProject(values.get("project")); const family = values.get("family"); find = values.get("q").trim(); shown = 100;
  const next = family ? "#kind=" + enc(family) : "";
  if (location.hash !== next) location.hash = next;
  else { draw(); $("#find input").focus(); }
});
$("#app").addEventListener("change", e => {
  if (wb.isActive()) return wb.change(e);
  if (e.target.matches("#find select")) e.target.form.requestSubmit();
});
$("#app").addEventListener("click", e => { if (wb.isActive()) return wb.click(e);
 const spr=e.target.closest("[data-sprout-record],[data-sprout-list]");
 if(spr){spr.disabled=true;const k=spr.dataset.sproutList,rows=k?recs.filter(x=>x.kind===k&&scoped(x)&&match(x)):null;
 const go=rows?openRecords({kind:k,project,ids:rows.slice(0,Math.min(100,shown)).map(x=>x.id),total:rows.length,note:"CORE filtered directory · "+find}):openRecord({id:spr.dataset.sproutRecord,kind:spr.dataset.sproutKind,project:spr.dataset.sproutProject});
 go.catch(reportError).finally(()=>{spr.disabled=false});return;}
 if (e.target.closest("[data-more]")) { shown += 100; draw(); } else {const b=e.target.closest("[data-link-more]");if(b){const k=b.dataset.linkMore;linkShown.set(k,(linkShown.get(k)||50)+50);draw();const next=[...$("#app").querySelectorAll("[data-link-more]")].find(x=>x.dataset.linkMore===k);next?.focus({preventScroll:true});}} });
let readBusy=false,readAgain=false,readTimer;
async function refresh(){
 if(readBusy){readAgain=true;return}readBusy=true;document.body.dataset.idle="";
 try{await read(needsFull());if(needsFull()&&!fullReady)await read(true);draw()}catch(e){$("#app").innerHTML=`<h1>CORE</h1><p class="a-mut">The store didn't open: ${esc(e.message||e)}</p>`}
 finally{readBusy=false;if(readAgain){readAgain=false;refresh()}}
}
St.heard(()=>{clearTimeout(readTimer);readTimer=setTimeout(refresh,120)});refresh();
