// TaskIAP's SQLite browser: 2.0's database, every 2.0 page's (2/host/store.js: SQLite in a worker, on the
// browser's private file system under the store's lock; in memory in a private window), read-only. Records change only
// through the loop, so anything but SELECT, WITH, EXPLAIN, VALUES and reading PRAGMAs is refused here, and the store's
// sql() runs the rest with query_only on, inside a savepoint it rolls back.
// The editor's keys (Tab indents, Ctrl/Cmd-Enter runs, paste as plain text) and the result table's escaping follow
// sqlime by Anton Zhiyanov (MIT, https://github.com/nalgeon/sqlime; THIRD-PARTY.md); the rest is TaskIAP's.
import * as St from "../host/store.js";
import { seedRows, past } from "../demo/demo.js";
import { ownerOf, ownerURL, recordURL } from "../host/core-directory.js";
import {openSQLRows,supportsKind} from "../host/sprout-context.js";
import { csvCell as safeCSVCell } from "../apps/core-workbench-model.js";

const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const qi = s => '"' + String(s).replace(/"/g, '""') + '"', lit = s => "'" + String(s).replace(/'/g, "''") + "'";
const MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"], p2 = n => String(n).padStart(2, "0");
const when = ms => { const d = new Date(ms); return `${p2(d.getDate())}${MON[d.getMonth()]}${d.getFullYear()} ${p2(d.getHours())}:${p2(d.getMinutes())}`; };
const keep = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem("taskiap.sqlite." + k)) || []; localStorage.setItem("taskiap.sqlite." + k, JSON.stringify(v)); } catch (e) { return []; } };
const PAGE = 100;

// ---- reading: every query through the store, read-only
async function q(sql) { const t = performance.now(), r = await St.sql(sql); return { ...r, ms: performance.now() - t }; }
// what may run: each statement SELECT, WITH, EXPLAIN, VALUES or a PRAGMA that reads, and no writing word outside strings
const WRITES = /\b(insert|update|delete|replace|create|drop|alter|attach|detach|vacuum|reindex|analyze|begin|commit|rollback|savepoint|release)\b/i;
export function refused(sql) {
  const bare = sql.replace(/--[^\n]*|\/\*[\s\S]*?\*\//g, " ").replace(/'(?:[^']|'')*'|"(?:[^"]|"")*"/g, "''");
  for (const st of bare.split(";").map(s => s.trim()).filter(Boolean)) {
    const first = st.split(/\s+/)[0].toLowerCase();
    if (!["select", "with", "explain", "values", "pragma"].includes(first) || WRITES.test(st) || first === "pragma" && /=|\(\s*[-+]?\d|\(\s*'?(on|off|true|false|yes|no)\b/i.test(st)) {
      const k = (sql.match(/kind\s*=\s*'([a-z0-9-]+)'/i) || [])[1], app = k && ownerOf(k);
      return `This browser only reads. In TaskIAP nothing changes a record except through the loop, so every change is checked and its person named (TRACE). ` +
        (app ? `To change ${esc(k)} records, open <a href="../apps/${esc(ownerURL(k))}">${esc(app.label)}</a>.` : `To change a record, open its app: <a href="../apps/atlas.html">CORE</a>.`);
    }
  }
  return "";
}

// Explicit owner map shared with CORE. A consumer of a kind is not necessarily its owner.
const recordLink = (kind,id,project) => project===undefined?
  "../apps/atlas.html#rec="+encodeURIComponent(kind)+"/"+encodeURIComponent(id):
  "../apps/"+recordURL(kind,id,{project:project||"@shared"});

// ---- the grid: a result as a table; a kind and id together open the record in its app; at (milliseconds) as a date
function grid(el, { columns, rows }, sort) {
  const ki = columns.indexOf("kind"), ii = columns.indexOf("id"), pi = columns.indexOf("project");
  const cell = (v, c, r) => { if (v == null) return `<td class="null">null</td>`;
    if (typeof v === "number") return `<td class="n"${/^(at|when)$/.test(columns[c]) && v > 1e11 ? ` title="${v}">${when(v)}` : `>${v}`}</td>`;
    if (v instanceof Uint8Array) return `<td class="null">${v.length} bytes</td>`;
    if (c === ii && ki >= 0 && r[ki]) return `<td><a href="${esc(recordLink(r[ki],v,pi>=0?r[pi]:undefined))}" data-rec>${esc(v)}</a></td>`;
    return `<td title="${esc(String(v).slice(0, 600))}">${esc(String(v).slice(0, 300))}</td>`; };
  el.innerHTML = columns.length ? `<table><thead><tr>${columns.map((c, i) => `<th data-c="${i}">${esc(c)}${sort && sort.col === c ? (sort.desc ? " ↓" : " ↑") : ""}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((v, c) => cell(v, c, r)).join("")}</tr>`).join("")}</tbody></table>` : "";
}

// ---- the side list: tables and views with their row counts
let schema = [];
async function tables() {
  const list = (await q("select name, type, sql from sqlite_schema where type in ('table', 'view') and name not like 'sqlite!_%' escape '!' and name not in ('versions', 'drafts') order by type, name")).rows;   // the pages' own source is not shown (the owner, 17DEC2026)
  const counts = list.length ? (await q(list.map(([n]) => `select ${lit(n)}, (select count(*) from ${qi(n)})`).join(" union all "))).rows : [];
  const cols = list.length ? (await q(list.map(([n]) => `select ${lit(n)} t, name from pragma_table_info(${lit(n)})`).join(" union all "))).rows : [];
  schema = list.map(([name, type, sql], i) => ({ name, type, sql, rows: counts[i]?.[1] ?? 0, cols: cols.filter(c => c[0] === name).map(c => c[1]) }));
  drawTables();
}
function drawTables() {
  const f = $("#tfilter").value.toLowerCase();
  $("#tables").innerHTML = schema.filter(t => t.name.toLowerCase().includes(f)).map(t => `<button class="sb-item${t.name === B.table ? " on" : ""}" data-t="${esc(t.name)}"><span class="${t.type === "view" ? "v" : ""}">${esc(t.name)}</span><small>${t.rows.toLocaleString("en-CA")}</small></button>`).join("");
}

// ---- browse: a table's rows, paged, sorted, filtered; records with their JSON's fields as columns
let browseLast=null;
const B = { table: "", kind: "", page: 0, sort: null, filter: "", cols: [] };
async function browse() {
  if (!B.table) return; browseLast=null;$("#bsprout").disabled=true; $("#btitle").textContent = B.table; drawTables();
  const t = schema.find(x => x.name === B.table) || { cols: [] }, isRec = B.table === "records";
  $("#kind").hidden = !isRec;
  let from = qi(B.table), cols = t.cols.map(qi), names = t.cols, where = [];
  if (isRec) {
    if (!$("#kind").options.length) { const ks = (await q("select kind, count(*) from records group by kind order by kind")).rows; $("#kind").innerHTML = `<option value="">every kind</option>` + ks.map(([k, n]) => `<option value="${esc(k)}">${esc(k)} (${n})</option>`).join(""); $("#kind").value = B.kind; }
    if (B.kind) { const keys = (await q(`select key from records, json_each(records.data) where kind = ${lit(B.kind)} and key <> 'id' group by key order by count(*) desc, key limit 14`)).rows.map(r => r[0]);
      names = ["kind", "id", ...keys]; cols = ["kind", "id", ...keys.map(k => `json_extract(data, ${lit("$." + JSON.stringify(k))})`)]; where.push(`kind = ${lit(B.kind)}`); }
    else { names = ["kind", "id", "title", "bytes"]; cols = ["kind", "id", "coalesce(data->>'title', data->>'name', data->>'summary')", "length(data)"]; }
  }
  if (B.filter) where.push("(" + cols.map(c => `cast(${c} as text) like ${lit("%" + B.filter + "%")}`).join(" or ") + ")");
  const W = where.length ? " where " + where.join(" and ") : "", si = B.sort ? names.indexOf(B.sort.col) : -1;
  const n = (await q(`select count(*) from ${from}${W}`)).rows[0][0];
  const r = await q(`select ${cols.map((c, i) => `${c} as ${qi(names[i])}`).join(", ")} from ${from}${W}${si >= 0 ? ` order by ${cols[si]}${B.sort.desc ? " desc" : ""}` : ""} limit ${PAGE} offset ${B.page * PAGE}`);
  grid($("#bgrid"), r, B.sort); B.cols = names;browseLast=isRec&&supportsKind(B.kind)?r:null;$("#bsprout").disabled=!browseLast?.rows.length;
  $("#bcount").textContent = `${n.toLocaleString("en-CA")} rows · ${r.ms.toFixed(1)} ms`; $("#page").textContent = `${B.page + 1} of ${Math.max(1, Math.ceil(n / PAGE))}`;
  $("#prev").disabled = B.page === 0; $("#next").disabled = (B.page + 1) * PAGE >= n;
}
function openTable(name) { Object.assign(B, { table: name, kind: "", page: 0, sort: null, filter: "" }); $("#bfilter").value = ""; $("#kind").innerHTML = ""; tab("browse"); browse(); drawSchema(); $("#side").classList.remove("open"); }

// ---- schema: each table's SQL, columns and indexes
async function drawSchema() {
  const shown = B.table ? schema.filter(t => t.name === B.table) : schema;
  const idx = (await q(`select tbl_name, name, sql from sqlite_schema where type in ('index', 'trigger') and sql is not null order by tbl_name, name`)).rows;
  $("#sch").innerHTML = `<div class="sb-schema">${shown.map(t => `<h2>${esc(t.name)} <span class="sb-mut">${t.type}, ${t.rows.toLocaleString("en-CA")} rows, ${t.cols.length} columns</span></h2><pre>${esc(t.sql || "")}${idx.filter(i => i[0] === t.name).map(i => "\n\n" + esc(i[2])).join("")}</pre>`).join("")}</div>`;
}

// ---- the SQL editor: colouring, completion, keys
const KW = "select from where group by order having limit offset join left inner cross on as and or not in is null like glob between case when then else end distinct union all with recursive explain query plan pragma values count sum avg min max total coalesce json_extract json_each json_tree length substr lower upper date datetime unixepoch strftime cast match snippet bm25 desc asc exists".split(" ");
const ed = $("#ed"), hl = $("#hl"), comp = $("#comp");
function colour(s, caret = -1) {
  const names = new Set(schema.flatMap(t => [t.name, ...t.cols]).map(x => x.toLowerCase()));
  let out = "", i = 0;
  const re = /(--[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|('(?:[^']|'')*'?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][\w]*)|([\s\S])/g; let m;
  while ((m = re.exec(s))) { const [t] = m, w = t.toLowerCase();
    if (caret >= m.index && caret < m.index + t.length && caret > -1) { /* the caret marker goes in below */ }
    out += m[1] ? `<span class="c">${esc(t)}</span>` : m[2] ? `<span class="s">${esc(t)}</span>` : m[3] ? `<span class="d">${t}</span>` : m[4] ? (KW.includes(w) ? `<span class="k">${t}</span>` : names.has(w) ? `<span class="t">${t}</span>` : t) : esc(t); }
  return out + "\n";
}
const paint = () => { hl.innerHTML = colour(ed.value); hl.scrollTop = ed.scrollTop; };
let pick = 0, opts = [];
function complete() {
  const before = ed.value.slice(0, ed.selectionStart), w = (before.match(/[A-Za-z_]\w*$/) || [""])[0];
  if (!w) return close();
  const lw = w.toLowerCase(), seen = new Set();
  opts = [...schema.map(t => [t.name, t.type]), ...schema.flatMap(t => t.cols.map(c => [c, t.name])), ...KW.map(k => [k, ""])]
    .filter(([x]) => x.toLowerCase().startsWith(lw) && x.toLowerCase() !== lw && !seen.has(x) && seen.add(x)).slice(0, 12);
  if (!opts.length) return close();
  // where the caret is: the coloured text up to it, with a marker at its end
  hl.innerHTML = colour(before).slice(0, -1) + `<span id="cm"></span>` + esc(ed.value.slice(ed.selectionStart)) + "\n"; const cm = $("#cm");
  comp.style.left = Math.min(cm.offsetLeft, ed.clientWidth - 200) + "px"; comp.style.top = cm.offsetTop + 22 - ed.scrollTop + "px"; paint();
  pick = 0; comp.hidden = false; drawComp();
}
const drawComp = () => { comp.innerHTML = opts.map(([x, d], i) => `<li class="${i === pick ? "on" : ""}" data-i="${i}">${esc(x)}<small>${esc(d)}</small></li>`).join(""); };
const close = () => { comp.hidden = true; opts = []; };
function accept(i) { const [x] = opts[i], s = ed.selectionStart, before = ed.value.slice(0, s), w = before.match(/[A-Za-z_]\w*$/)[0];
  ed.setRangeText(x, s - w.length, s, "end"); close(); paint(); ed.focus(); }
ed.addEventListener("input", () => { paint(); complete(); });
ed.addEventListener("scroll", () => { hl.scrollTop = ed.scrollTop; });
ed.addEventListener("blur", () => setTimeout(close, 150));
ed.addEventListener("keydown", e => {
  if (!comp.hidden) { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); pick = (pick + (e.key === "ArrowDown" ? 1 : opts.length - 1)) % opts.length; return drawComp(); }
    if ((e.key === "Enter" && !e.ctrlKey && !e.metaKey) || e.key === "Tab") { e.preventDefault(); return accept(pick); } if (e.key === "Escape") return close(); }
  if (e.key === "Tab") { e.preventDefault(); ed.setRangeText("  ", ed.selectionStart, ed.selectionEnd, "end"); paint(); return; }   // (sqlime: Tab indents)
  if ((e.ctrlKey || e.metaKey) && (e.key === "Enter" || e.keyCode === 10 || e.keyCode === 13)) { e.preventDefault(); run(); }   // (sqlime: Ctrl/Cmd-Enter runs)
});
comp.addEventListener("mousedown", e => { const li = e.target.closest("li"); if (li) { e.preventDefault(); accept(+li.dataset.i); } });

// ---- running a query: the selection, or all of it
let last = null,lastSQL="";
const say = (html, ok) => { const m = $("#msg"); m.hidden = !html; m.innerHTML = html || ""; m.classList.toggle("ok", !!ok); };
export async function run(plan = false) {
  const sel = ed.value.slice(ed.selectionStart, ed.selectionEnd).trim(), sql = (sel || ed.value).trim(); if (!sql) return;last=null;lastSQL="";$("#qsprout").disabled=true;
  $("#chart").hidden = true; $("#out").innerHTML = ""; const no = refused(sql); if (no) { last = null; $("#took").textContent = ""; return say(no); }
  try {
    const r = await q(plan ? "explain query plan " + sql.replace(/^\s*explain\s+(query\s+plan\s+)?/i, "") : sql); say("");
    const h = keep("history").filter(x => x !== sql); h.unshift(sql); keep("history", h.slice(0, 30)); drawLists();
    $("#took").textContent = `${r.rows.length.toLocaleString("en-CA")} rows · ${r.ms.toFixed(1)} ms`;
    if (plan || /^explain\s+query\s+plan/i.test(sql)) { last = r; return drawPlan(r); }
    last = r;lastSQL=sql;$("#qsprout").disabled=!r.rows.length; grid($("#out"), r, null);
  } catch (e) { last = null; $("#took").textContent = ""; say(esc(String(e.message || e).replace(/^Error: /, ""))); }
}
function drawPlan({ columns, rows }) {   // id, parent, notused, detail: a tree
  const ci = n => columns.indexOf(n), kids = p => rows.filter(r => r[ci("parent")] === p);
  const node = r => `<div>${esc(r[ci("detail")])}${kids(r[ci("id")]).map(node).join("")}</div>`;
  $("#out").innerHTML = `<div class="sb-tree">${kids(0).map(node).join("") || "(no plan)"}</div>`;
}

// ---- copy, CSV, chart
const csvCell = v => safeCSVCell(v);
$("#copy").onclick = async () => { if (!last) return; try { await navigator.clipboard.writeText([last.columns, ...last.rows].map(r => r.map(v => v ?? "").join("\t")).join("\n")); say(`Copied ${last.rows.length} rows.`, true); } catch(e) { say("Clipboard unavailable. Download CSV instead."); } };
$("#csv").onclick = () => { if (!last) return; const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([[last.columns, ...last.rows].map(r => r.map(csvCell).join(",")).join("\r\n")], { type: "text/csv" })); a.download = "taskiap-query.csv"; const url=a.href; a.click(); setTimeout(()=>URL.revokeObjectURL(url),30000); };
$("#chartbtn").onclick = () => { const c = $("#chart"); if (!c.hidden) return (c.hidden = true); const svg = chart(last); if (!svg) return say("A chart needs a column of numbers and at least two rows.", true); c.innerHTML = svg; c.hidden = false; };
// one numeric column against the first other column: a line when that's dates in order, else bars; one series, one axis
export function chart(r) {
  if (!r || r.rows.length < 2) return "";
  const num = r.columns.findIndex((_, i) => r.rows.every(x => x[i] == null || typeof x[i] === "number") && r.rows.some(x => typeof x[i] === "number"));
  if (num < 0) return ""; const lab = r.columns.findIndex((_, i) => i !== num); const rows = r.rows.slice(0, 60);
  const label = x => lab < 0 ? "" : String(x[lab] ?? ""), v = x => +x[num] || 0, max = Math.max(...rows.map(v), 0), min = Math.min(...rows.map(v), 0), span = max - min || 1;
  const dated = rows.every(x => /^\d{4}-\d\d(-\d\d)?/.test(label(x)));
  const title = `<text class="lab" x="0" y="12">${esc(r.columns[num])}${lab >= 0 ? " by " + esc(r.columns[lab]) : ""}</text>`;
  if (dated) { const W = 640, H = 220, L = 50, T = 24, B = 24, xs = i => L + i * (W - L - 10) / (rows.length - 1), ys = y => T + (H - T - B) * (1 - (y - min) / span);
    return `<svg viewBox="0 0 ${W} ${H}" role="img">${title}<line class="axis" x1="${L}" x2="${W - 10}" y1="${ys(min)}" y2="${ys(min)}"/><text x="${L - 6}" y="${ys(max) + 4}" text-anchor="end">${max.toLocaleString("en-CA")}</text><text x="${L - 6}" y="${ys(min) + 4}" text-anchor="end">${min.toLocaleString("en-CA")}</text>
      <path class="line" d="${rows.map((x, i) => (i ? "L" : "M") + xs(i).toFixed(1) + " " + ys(v(x)).toFixed(1)).join("")}"/>${rows.map((x, i) => `<circle class="mark" r="4" cx="${xs(i)}" cy="${ys(v(x))}"><title>${esc(label(x))}: ${v(x).toLocaleString("en-CA")}</title></circle>`).join("")}
      <text x="${L}" y="${H - 6}">${esc(label(rows[0]))}</text><text x="${W - 10}" y="${H - 6}" text-anchor="end">${esc(label(rows.at(-1)))}</text></svg>`; }
  const W = 640, bh = 18, gap = 2, L = 170, T = 24, H = T + rows.length * (bh + gap) + 4, xs = y => L + (W - L - 70) * (y - min) / span;
  return `<svg viewBox="0 0 ${W} ${H}" role="img">${title}${rows.map((x, i) => { const y = T + i * (bh + gap), a = xs(Math.min(0, v(x))), b = xs(Math.max(0, v(x)));
    return `<text class="lab" x="${L - 6}" y="${y + 13}" text-anchor="end">${esc(label(x).slice(0, 26))}</text><rect class="mark" x="${a}" y="${y}" width="${Math.max(1, b - a)}" height="${bh}" rx="4"><title>${esc(label(x))}: ${v(x).toLocaleString("en-CA")}</title></rect><text x="${b + 4}" y="${y + 13}">${v(x).toLocaleString("en-CA")}</text>`; }).join("")}</svg>`;
}

// ---- ready-made, saved and past queries
export const READY = [
  ["Changes by person and day", "select coalesce(who, '(the demonstration)') as who, date(at / 1000, 'unixepoch') as day, count(*) as changes\nfrom changes group by who, day order by day desc, who"],
  ["Records by kind", "select kind, count(*) as records, sum(length(data)) as bytes\nfrom records group by kind order by records desc"],
  ["Changed since a date", "select n, datetime(at / 1000, 'unixepoch') as at, kind, id, coalesce(who, '(the demonstration)') as who\nfrom changes where at >= unixepoch('2027-04-01') * 1000 order by n desc limit 200"],
  ["The biggest records", "select kind, id, length(data) as bytes\nfrom records order by bytes desc limit 30"],
  ["Full-text search (FTS5)", "select kind, id, title, snippet(search, 4, '[', ']', '…', 10) as found\nfrom search where search match 'crane*' order by rank limit 50"],
  ["Records with the most versions", "select kind, id, count(*) as versions\nfrom changes group by kind, id order by versions desc limit 30"],
  ["The loop's queue by state", "select kind, state, count(*) as events from events group by kind, state order by kind, state"],
];
function drawLists() {
  const item = (label, i, src, del) => `<button class="sb-item" data-${src}="${i}"><span>${esc(label)}</span>${del ? `<small data-del="${i}" title="Forget">×</small>` : ""}</button>`;
  $("#ready").innerHTML = READY.map(([t], i) => item(t, i, "r")).join("");
  $("#saved").innerHTML = keep("saved").map((s, i) => item(s.name, i, "s", true)).join("") || `<p class="sb-mut">None yet: Save keeps the query in the editor.</p>`;
  $("#hist").innerHTML = keep("history").slice(0, 12).map((s, i) => item(s.replace(/\s+/g, " ").slice(0, 60), i, "h")).join("");
}
const load = sql => { ed.value = sql; paint(); tab("sql"); $("#side").classList.remove("open"); run(); };
$("#side").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return;
  if (e.target.dataset.del) { const s = keep("saved"); s.splice(+e.target.dataset.del, 1); keep("saved", s); return drawLists(); }
  if (b.dataset.t) openTable(b.dataset.t); else if (b.dataset.r) load(READY[+b.dataset.r][1]); else if (b.dataset.s) load(keep("saved")[+b.dataset.s].sql); else if (b.dataset.h) load(keep("history")[+b.dataset.h]); });
$("#save").onclick = () => { const name = prompt("Name this query", ed.value.replace(/\s+/g, " ").slice(0, 40)); if (!name) return; const s = keep("saved"); s.unshift({ name, sql: ed.value }); keep("saved", s); drawLists(); };

// ---- tabs and the rest
function tab(t) { for (const b of document.querySelectorAll("[data-tab]")) b.classList.toggle("on", b.dataset.tab === t); for (const p of ["browse", "sql", "schema"]) $("#" + p).hidden = p !== t; if (t === "schema") drawSchema(); }
document.querySelector(".sb-tabs").onclick = e => e.target.dataset.tab && tab(e.target.dataset.tab);
$("#menu").onclick = () => $("#side").classList.toggle("open");
$("#tfilter").oninput = drawTables;
$("#kind").onchange = () => { Object.assign(B, { kind: $("#kind").value, page: 0, sort: null }); browse(); };
let ft; $("#bfilter").oninput = () => { clearTimeout(ft); ft = setTimeout(() => { Object.assign(B, { filter: $("#bfilter").value, page: 0 }); browse(); }, 200); };
$("#prev").onclick = () => { B.page--; browse(); }; $("#next").onclick = () => { B.page++; browse(); };
$("#bgrid").addEventListener("click", e => { const th = e.target.closest("th"); if (!th) return; const col = B.cols[+th.dataset.c];
  B.sort = B.sort && B.sort.col === col ? (B.sort.desc ? null : { col, desc: true }) : { col, desc: false }; B.page = 0; browse(); });
$("#out").addEventListener("click", e => { const th = e.target.closest("th"); if (!th || !last) return; const i = +th.dataset.c, d = last.desc === i ? 1 : -1;
  last.rows.sort((a, b) => (a[i] > b[i] ? 1 : a[i] < b[i] ? -1 : 0) * -d); last.desc = d === 1 ? -1 : i; grid($("#out"), last, null); });
$("#run").onclick = () => run(); $("#plan").onclick = () => run(true);
$("#bsprout").onclick=()=>{if(!browseLast)return;const b=$("#bsprout");b.disabled=true;openSQLRows(browseLast).catch(e=>{alert("Sprout: "+e.message)}).finally(()=>{b.disabled=false})};
$("#qsprout").onclick=()=>{if(!last)return;const b=$("#qsprout");b.disabled=true;openSQLRows(last,lastSQL).catch(e=>say(esc("Sprout: "+e.message))).finally(()=>{b.disabled=false})};
St.heard(() => tables().then(() => B.table && browse()));   // another tab wrote: the counts and rows again

(async () => {
  drawLists(); paint();
  try { await tables(); } catch (e) { say("SQLite didn't open: " + esc(e.message || e)); tab("sql"); return; }
  // nothing kept yet (no 2.0 app opened before this page): the demonstration, written as the host writes it (2/host/worker.js seedDemo), by nobody
  if (!await St.list("meta")) { const rows = seedRows({ "field-reports": await St.list("field-reports") }); await St.write(rows, [], true, past(rows), null); await tables(); }
  $("#ver").textContent = "SQLite " + St.version;
  if (!St.lasting) { $("#banner").hidden = false; $("#banner").textContent = "This browser can't keep records for this page (a private window, or another tab has them open), so this is a copy in memory that lasts until this tab closes."; $("#banner").title = St.why; }
  const fromCore=new URLSearchParams(location.hash.slice(1)).get("sql");
  if(fromCore!==null&&fromCore.length<=120000){ed.value=fromCore;paint();tab("sql");say('Opened from CORE Workbench. Review the query, then Run. <a href="../apps/atlas.html#workbench">Back to CORE</a>.',true);}
  else openTable(new URLSearchParams(location.search).get("table") || "records");
  document.body.dataset.ready = "1";
})();
