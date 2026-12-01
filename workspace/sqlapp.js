// Experimental: the workspace as a relational database. Each time it opens, every list of records becomes a SQLite
// table (one row a record, one column a field), the links between records become a table of their own, and a few
// views put the lists side by side (records, linked, open_items, late_items). SQLite runs in this browser (sql.js,
// WebAssembly). Queries run on that copy, never on the workspace: a change made in SQL stays in the copy unless
// "Write changes back to the workspace" is chosen, and then only changed fields of records whose list has an app.
import { db, esc, fdate, ftime, toast, persist, reindex, linksOf, index, drawer, APPS } from "./core.js";
import { TODAY } from "./data.js";

// ---------------------------------------------------------------- SQLite, loaded once
const VENDOR = new URL("../sprout3/vendor/sqljs/", import.meta.url).href;
let SQLP = null;
function loadSQL() {
  if (SQLP) return SQLP;
  SQLP = new Promise((ok, no) => {
    const go = () => window.initSqlJs({ locateFile: f => VENDOR + f }).then(ok, no);
    if (window.initSqlJs) return go();
    const s = document.createElement("script"); s.src = VENDOR + "sql-wasm.js"; s.async = true;
    s.onload = go; s.onerror = () => no(new Error("Couldn't load sql.js from " + VENDOR));
    document.head.appendChild(s);
  }).catch(e => { SQLP = null; throw e; });
  return SQLP;
}

// ---------------------------------------------------------------- building the copy
// fields that hold another record's id (the same list core.js follows for links), and the project field
const REF = ["parent", "wbs", "activity", "vendor", "org", "contact", "from", "cwp", "pwp", "po", "firm", "authority", "portfolio", "host", "at", "owner", "standard", "set", "factory"];
const DONE = ["Closed", "Done", "Answered", "Validated", "Approved", "Resolved", "Issued", "Met"];
const ITEMS = ["rfis", "actions", "issues", "risks", "submittals", "assumptions", "requirements", "changes", "safety", "punch", "permits", "inventory"];
const q = s => '"' + String(s).replace(/"/g, '""') + '"';
const lit = s => "'" + String(s).replace(/'/g, "''") + "'";
const L = v => Array.isArray(v) ? v.map(String) : String(v || "").split(/\s*,\s*/).filter(Boolean);
const appFor = key => APPS.find(a => a.data === key && a.fields);

// a column's SQL type, worked out from its values (or the app's field type when no record has it)
function kindOf(vals, field) {
  const vs = vals.filter(v => v != null && v !== "");
  if (!vs.length) { const t = field && field.type; return /money|num|pct/.test(t || "") ? "real" : t === "bool" ? "bool" : "text"; }
  if (vs.every(v => typeof v === "boolean")) return "bool";
  if (vs.every(v => typeof v === "number")) return vs.every(Number.isInteger) ? "int" : "real";
  if (vs.every(v => typeof v === "object")) return "json";
  if (vs.every(v => typeof v === "string")) return "text";
  return "mixed";
}
const SQLTYPE = { int: "INTEGER", real: "REAL", bool: "INTEGER", json: "TEXT", text: "TEXT", mixed: "TEXT" };
const toSql = (v, kind) => v == null ? null : typeof v === "boolean" ? (v ? 1 : 0) : typeof v === "object" ? JSON.stringify(v) : kind === "text" || kind === "mixed" ? (typeof v === "number" ? v : String(v)) : v;

function build(SQL) {
  const d = new SQL.Database(), meta = { tables: [], views: [], links: 0, records: 0 };
  d.run("PRAGMA foreign_keys = OFF");
  const cols = {};
  // every list of records in the workspace, each a table
  const keys = Object.keys(db).filter(k => Array.isArray(db[k]) && db[k].some(r => r && typeof r === "object" && r.id != null) && /^[A-Za-z_][A-Za-z0-9_]*$/.test(k)).sort();
  d.run("BEGIN");
  for (const key of keys) {
    const app = appFor(key), rs = db[key].filter(r => r && typeof r === "object" && r.id != null);
    const order = ["id"], seen = new Set(["id"]);
    const add = k => { const lk = k.toLowerCase(); if (!seen.has(lk)) { seen.add(lk); order.push(k); } };
    for (const f of (app ? app.fields : [])) add(f.k);
    for (const r of rs) for (const k of Object.keys(r)) add(k);
    const fieldOf = k => app && app.fields.find(f => f.k === k);
    const cs = order.map(k => { const kind = k === "id" ? "text" : kindOf(rs.map(r => r[k]), fieldOf(k)), f = fieldOf(k);
      return { name: k, kind, type: SQLTYPE[kind], label: f ? f.label : "", ftype: f ? f.type : "" }; });
    d.run(`CREATE TABLE ${q(key)} (${cs.map(c => `${q(c.name)} ${c.type}${c.name === "id" ? " PRIMARY KEY" : ""}`).join(", ")})`);
    const ins = d.prepare(`INSERT OR IGNORE INTO ${q(key)} VALUES (${cs.map(() => "?").join(", ")})`);
    let dupes = 0;
    for (const r of rs) { ins.run(cs.map(c => c.name === "id" ? String(r.id) : toSql(r[c.name], c.kind))); if (!d.getRowsModified()) dupes++; }
    ins.free();
    cols[key] = cs;
    meta.tables.push({ name: key, collection: true, app: app ? app.id : "", appName: app ? app.name : "", cols: cs, rows: rs.length - dupes, dupes });
    meta.records += rs.length - dupes;
  }
  // the links: every link a record makes (its links, its predecessors, a field holding another id, a line of minutes)
  d.run(`CREATE TABLE links (from_id TEXT NOT NULL, to_id TEXT NOT NULL, via TEXT)`);
  const li = d.prepare(`INSERT INTO links VALUES (?, ?, ?)`), done = new Set();
  for (const key of keys) for (const r of db[key]) {
    if (!r || r.id == null) continue;
    for (const to of linksOf(r)) {
      const k = r.id + "\u0000" + to; if (done.has(k)) continue; done.add(k);
      const via = L(r.links).includes(to) ? "links" : L(r.after).includes(to) ? "after" : L(r.with).includes(to) ? "with" : REF.find(f => r[f] === to) || "minutes";
      li.run([String(r.id), to, via]); meta.links++;
    }
  }
  li.free();
  d.run(`CREATE INDEX links_from ON links (from_id)`); d.run(`CREATE INDEX links_to ON links (to_id)`);
  d.run(`CREATE TABLE demo (today TEXT)`); d.run(`INSERT INTO demo VALUES (?)`, [TODAY]);
  d.run("COMMIT");
  meta.tables.push({ name: "links", cols: [["from_id", "TEXT"], ["to_id", "TEXT"], ["via", "TEXT"]].map(([name, type]) => ({ name, type })), rows: meta.links, note: "One row a link: from_id links to to_id. via says how: links (the record's links), after (a predecessor), a field's name (wbs, vendor, parent…), or minutes." });
  meta.tables.push({ name: "demo", cols: [{ name: "today", type: "TEXT" }], rows: 1, note: `One row: the demo's today, ${TODAY}. Queries can also use :today.` });

  // the views: every record in one list, links both ways, what is open and what is late
  const has = (key, c) => cols[key].some(x => x.name === c);
  const pick = (key, ...cs) => { const c = cs.find(x => has(key, x)); return c ? q(c) : "NULL"; };
  const statusExpr = key => key === "activities" ? `CASE WHEN pct >= 100 THEN 'Done' WHEN pct > 0 THEN 'In progress' WHEN start <= (SELECT today FROM demo) THEN 'Late start' ELSE 'Not started' END`
    : key === "sops" ? `CASE WHEN review < (SELECT today FROM demo) THEN 'Review overdue' ELSE 'Current' END` : pick(key, "status", "stage");
  const dueExpr = key => { const a = appFor(key), k = (a && a.due) || "due"; return has(key, k) ? q(k) : "NULL"; };
  const ownerExpr = key => key === "fleet" ? "NULL" : pick(key, "owner", "raised", "by", "chair", "pm");
  const sel = key => `SELECT id, ${lit(key)} AS collection, ${pick(key, "title", "name", "summary", "id")} AS title, ${pick(key, "project")} AS project, ${statusExpr(key)} AS status, ${ownerExpr(key)} AS owner, ${dueExpr(key)} AS due FROM ${q(key)}`;
  const V = [
    ["records", `CREATE VIEW records AS ${keys.map(sel).join("\nUNION ALL ")}`, "Every record in one list: id, collection (its table), title, project, status (as its app works it out), owner, due."],
    ["linked", `CREATE VIEW linked AS SELECT from_id AS id, to_id AS other_id, 'links to' AS direction, via FROM links UNION ALL SELECT to_id, from_id, 'linked from', via FROM links`, "The links both ways: every record (id) with each record it links to or is linked from (other_id)."],
    ["open_items", `CREATE VIEW open_items AS SELECT * FROM records WHERE collection IN (${ITEMS.filter(k => cols[k]).map(lit).join(", ") || "''"}) AND status IS NOT NULL AND status NOT IN (${DONE.map(lit).join(", ")}, 'Received', 'In the standard')`, "Records in the trackers (RFIs, actions, issues, risks, submittals, assumptions, requirements, changes, safety, punch, permits, inventory) not yet closed, done, answered or met."],
    ["late_items", `CREATE VIEW late_items AS SELECT *, CAST(julianday((SELECT today FROM demo)) - julianday(due) AS INTEGER) AS days_late FROM open_items WHERE due < (SELECT today FROM demo)`, "Open items past their date, with how many days late."],
  ];
  for (const [name, sql, note] of V) { d.run(sql); meta.views.push({ name, note }); }
  for (const v of meta.views) { const r = d.exec(`SELECT COUNT(*) FROM ${q(v.name)}`); v.rows = r[0].values[0][0]; v.cols = d.exec(`PRAGMA table_info(${q(v.name)})`)[0].values.map(x => ({ name: x[1], type: x[2] || "" })); }

  // where each id-holding column points, worked out from the ids it holds (nothing is enforced)
  const where = new Map(); for (const key of keys) for (const r of db[key]) if (r && r.id != null) { const id = String(r.id); if (!where.has(id)) where.set(id, new Set()); where.get(id).add(key); }
  for (const t of meta.tables) if (t.collection) for (const c of t.cols) {
    if (c.name === "id") continue;
    const refish = REF.includes(c.name) || c.ftype === "ref" || c.ftype === "project" || c.ftype === "links" || c.name === "after" || c.name === "with";
    if (c.ftype === "person") c.note = "a person's name";
    if (c.ftype === "date") c.note = "date, ISO (YYYY-MM-DD)";
    if (c.kind === "json") c.note = "JSON";
    if (c.kind === "bool") c.note = "1 yes, 0 no";
    if (!refish) continue;
    const n = new Map(); for (const r of db[t.name]) for (const v of (c.ftype === "links" || c.name === "links" || c.name === "after" || c.name === "with" ? L(r[c.name]) : r[c.name] ? [String(r[c.name])] : [])) for (const k of where.get(v) || []) n.set(k, (n.get(k) || 0) + 1);
    const targets = [...n.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => k);
    if (targets.length) c.ref = c.name === "links" || c.ftype === "links" || c.name === "after" || c.name === "with" ? `ids, comma-separated: ${targets.slice(0, 4).join(", ")}${targets.length > 4 ? "…" : ""} (see links)` : `→ ${targets.slice(0, 3).map(k => k + ".id").join(" or ")}`;
    else if (c.ftype === "person") c.ref = "";
  }
  // what the copy started as, to see later what has changed
  const snap = {};
  for (const t of meta.tables) if (t.collection) { const r = d.exec(`SELECT * FROM ${q(t.name)}`)[0]; const m = new Map(); if (r) for (const row of r.values) m.set(row[0], Object.fromEntries(r.columns.map((c, i) => [c, row[i]]))); snap[t.name] = m; }
  return { d, meta, snap };
}

// ---------------------------------------------------------------- the saved examples
const EXAMPLES = [
  { t: "Open RFIs by ball in court", why: "Each open RFI with how old it is in days (julianday) and how many others share its ball in court.", sql:
`SELECT court AS ball_in_court,
       COUNT(*) OVER (PARTITION BY court) AS open_in_court,
       id, title, "to" AS waiting_on,
       CAST(julianday(:today) - julianday("on") AS INTEGER) AS age_days,
       CAST(julianday(due) - julianday(:today) AS INTEGER) AS days_to_answer
FROM rfis
WHERE status = 'Open'
ORDER BY court, age_days DESC;` },
  { t: "Risks and the activities they touch", why: "Each risk joined, through the links, to the schedule activities it is linked with (either way).", sql:
`SELECT r.id AS risk, r.title, r.p * r.i AS score, r.status,
       a.id AS activity, a.name AS activity_name, a.start, a.critical
FROM risks r
JOIN linked k ON k.id = r.id
JOIN activities a ON a.id = k.other_id
ORDER BY score DESC, a.start;` },
  { t: "Commitments over budget, by vendor", why: "Commitments whose committed value is above their budget line, added up by vendor (joined to organizations).", sql:
`SELECT COALESCE(o.name, c.vendor) AS vendor,
       COUNT(*) AS commitments,
       SUM(c.budget) AS budget, SUM(c.value) AS committed,
       SUM(c.value - c.budget) AS over_by,
       ROUND(100.0 * SUM(c.value - c.budget) / SUM(c.budget), 1) AS over_pct
FROM commitments c
LEFT JOIN orgs o ON o.id = c.vendor
WHERE c.value > c.budget
GROUP BY c.vendor
ORDER BY over_by DESC;` },
  { t: "Everything linked to requirement-105", why: "Every record that requirement-105 links to or is linked from, whatever list it is in.", sql:
`SELECT k.direction, k.via, r.collection, r.id, r.title, r.status
FROM linked k
JOIN records r ON r.id = k.other_id
WHERE k.id = 'requirement-105'
ORDER BY r.collection, r.id;` },
  { t: "Constraints: work starting in 21 days", why: "Activities starting in the next three weeks that are linked to records still open (RFIs, submittals, permits…).", sql:
`SELECT a.id, a.name, a.start, a.critical,
       COUNT(o.id) AS open_linked,
       GROUP_CONCAT(o.id || ' (' || o.status || ')', ', ') AS open_records
FROM activities a
JOIN linked k ON k.id = a.id
JOIN open_items o ON o.id = k.other_id
WHERE a.start BETWEEN :today AND date(:today, '+21 days')
GROUP BY a.id
ORDER BY a.start;` },
  { t: "People by open items", why: "Who owns, raised or chairs what is still open, and how much of it is late.", sql:
`SELECT owner AS person,
       COUNT(*) AS open_items,
       SUM(due < :today) AS late,
       GROUP_CONCAT(DISTINCT collection) AS in_lists
FROM open_items
WHERE owner IS NOT NULL
GROUP BY owner
ORDER BY open_items DESC, late DESC;` },
  { t: "The WBS under riverside-tower, rolled up", why: "A recursive walk down the work breakdown from riverside-tower, with each element's own budget beside the sum of the lowest-level budgets beneath it.", sql:
`WITH RECURSIVE tree(id, depth, path) AS (
  SELECT id, 0, printf('%04d', 0) FROM wbs WHERE id = 'riverside-tower'
  UNION ALL
  SELECT w.id, t.depth + 1, t.path || '/' || printf('%04d', COALESCE(w.seq, 0)) || w.id
  FROM wbs w JOIN tree t ON w.parent = t.id
),
under(top, id) AS (
  SELECT id, id FROM tree
  UNION ALL
  SELECT u.top, w.id FROM under u JOIN wbs w ON w.parent = u.id
)
SELECT replace(hex(zeroblob(t.depth)), '00', '· ') || w.name AS element,
       w.id, w.type, w.budget AS own_budget,
       (SELECT SUM(x.budget) FROM under u JOIN wbs x ON x.id = u.id
         WHERE u.top = t.id AND NOT EXISTS (SELECT 1 FROM wbs c WHERE c.parent = x.id)) AS rolled_up
FROM tree t JOIN wbs w ON w.id = t.id
ORDER BY t.path;` },
  { t: "Risks ranked by exposure in each project", why: "A window function: exposure (cost × likelihood ÷ 5) ranked within each project, with the project's running total.", sql:
`SELECT project, id, title, p, i, cost,
       ROUND(cost * p / 5.0) AS exposure,
       RANK() OVER (PARTITION BY project ORDER BY cost * p DESC) AS rank_in_project,
       SUM(ROUND(cost * p / 5.0)) OVER (PARTITION BY project ORDER BY cost * p DESC) AS running_total
FROM risks
WHERE status <> 'Closed'
ORDER BY project, rank_in_project;` },
  { t: "Requirements not met, and what is being done", why: "Each requirement flagged against the design, with the RFIs, actions and changes linked to it.", sql:
`SELECT q.id, q.title, q.need, q.have,
       GROUP_CONCAT(r.id || ': ' || COALESCE(r.status, '—'), '; ') AS working_on_it
FROM requirements q
LEFT JOIN linked k ON k.id = q.id
LEFT JOIN records r ON r.id = k.other_id AND r.collection IN ('rfis', 'actions', 'changes', 'issues')
WHERE q.status IN ('Not met', 'Open') AND q.id NOT LIKE 'need-%'
GROUP BY q.id
ORDER BY q.status DESC, q.id;` },
  { t: "Budget and commitments by work package", why: "Commitments added up by the work package they are charged to, against the WBS element's own budget.", sql:
`SELECT w.id AS work_package, w.name, w.budget AS wbs_budget,
       COUNT(c.id) AS commitments,
       SUM(c.value) AS committed, SUM(c.invoiced) AS invoiced,
       w.budget - SUM(c.value) AS left_to_commit
FROM wbs w
JOIN commitments c ON c.wbs = w.id
GROUP BY w.id
ORDER BY committed DESC;` },
  { t: "Late items by list", why: "How many open items are past their date in each list, the oldest and the average lateness.", sql:
`SELECT collection,
       COUNT(*) AS late,
       MAX(days_late) AS oldest_days,
       ROUND(AVG(days_late), 1) AS average_days
FROM late_items
GROUP BY collection
ORDER BY late DESC;` },
  { t: "The most connected records", why: "Records with the most links in and out: where a change ripples furthest.", sql:
`SELECT r.id, r.collection, r.title,
       SUM(k.direction = 'links to') AS links_out,
       SUM(k.direction = 'linked from') AS links_in,
       COUNT(*) AS total
FROM linked k
JOIN records r ON r.id = k.id
GROUP BY r.id
ORDER BY total DESC
LIMIT 20;` },
  { t: "Materials and the money behind them", why: "Inventory joined to its purchase commitment and vendor, with what is short and when it is needed.", sql:
`SELECT i.id, i.title, i.ordered - i.received AS short, i.unit, i.need,
       CAST(julianday(i.need) - julianday(:today) AS INTEGER) AS days_until_needed,
       c.id AS commitment, o.name AS vendor, i.status
FROM inventory i
LEFT JOIN commitments c ON c.id = i.po
LEFT JOIN orgs o ON o.id = c.vendor
ORDER BY i.need;` },
  { t: "Records with no links at all", why: "An anti-join: records that link to nothing and that nothing links to.", sql:
`SELECT r.collection, r.id, r.title, r.status
FROM records r
LEFT JOIN linked k ON k.id = r.id
WHERE k.id IS NULL
ORDER BY r.collection, r.id;` },
];

// ---------------------------------------------------------------- the app
const PAGE = 100;
const S = { sql: EXAMPLES[0].sql, ex: 0, res: null, page: 0, sort: null, err: "", plan: null, mode: "workspace", importName: "", ran: false };
let SQL = null, W = null, IMP = null;   // sql.js, the workspace's copy { d, meta, snap }, an imported file { d, meta }
const cur = () => S.mode === "import" && IMP ? IMP : W;
const params = { ":today": TODAY, "$today": TODAY, "@today": TODAY };

export async function sqlApp(host, header) {
  host.innerHTML = header + `<div class="sqlapp"><p class="sq-loading mut">Starting SQLite in this browser…</p></div>`;
  for (const k of ["onclick", "onchange", "oninput", "onkeydown"]) host[k] = null;
  const root = host.querySelector(".sqlapp");
  try { SQL = await loadSQL(); } catch (e) { root.innerHTML = `<div class="sq-err" role="alert"><b>SQLite didn't start.</b> ${esc(e.message || e)}</div>`; return; }
  if (!root.isConnected) return;   // another app opened while SQLite loaded
  rebuild();
  draw(host, root);
  if (S.ran && S.lastReadOnly) run(host, root, S.sql, true);
}
function rebuild() { if (W) W.d.close(); W = build(SQL); }

function draw(host, root) {
  const c = cur(), m = c.meta, imp = S.mode === "import";
  root.innerHTML = `
  <section class="panel sq-intro">
    <p><b>What this is.</b> The workspace's records as a relational database: every list a table, every link a row in <code>links</code>, and views that put them side by side. It's SQLite, running in this browser.</p>
    <p class="mut small">${imp ? `You're querying <b>${esc(S.importName)}</b>, a file you opened. It's read-only and separate from the workspace.` : `Queries run on a copy made when this page opened. Changes you make with UPDATE, INSERT or DELETE stay in the copy unless you write them back.`}</p>
  </section>
  <div class="tiles small sq-tiles">${[["Tables", m.tables.length], ["Views", m.views.length], ["Rows", (imp ? m.tables.reduce((t, x) => t + x.rows, 0) : m.records).toLocaleString("en-CA")], ["Links", imp ? "—" : m.links.toLocaleString("en-CA")]].map(([a, b]) => `<div class="tile"><small>${a}</small><b>${b}</b></div>`).join("")}</div>
  <div class="sq-bar">
    ${imp ? `<button class="btn" data-sq="back">Back to the workspace copy</button>` : `<button class="btn" data-sq="reload" title="Throw the copy away and make a new one from the workspace">Reload from the workspace</button><button class="btn" data-sq="writeback" title="Changed fields only, after you confirm">Write changes back to the workspace</button>`}
    <span class="sp"></span>
    <button class="btn" data-sq="export">Export .sqlite</button>
    <label class="btn sq-file">Open a .sqlite file<input type="file" accept=".sqlite,.sqlite3,.db,application/x-sqlite3,application/vnd.sqlite3" data-sq="import"></label>
  </div>
  <div class="sq-grid">
    <div class="sq-mainc">
      <section class="panel sq-editor">
        <div class="sq-edhead"><h2>Query</h2><small class="mut">Ctrl+Enter (⌘+Enter) runs it. <code>:today</code> is ${fdate(TODAY)}, the demo's day.</small></div>
        <div class="sq-ed"><pre class="sq-gutter" aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="SQL query" rows="12"></textarea></div>
        <div class="sq-run"><button class="btn main" data-sq="run">Run</button><button class="btn" data-sq="plan">Explain query plan</button><button class="btn" data-sq="clear">Clear</button></div>
      </section>
      <section class="sq-out" aria-live="polite"></section>
      <section class="panel sq-examples"><h2>Examples</h2><p class="small mut">Each shows something a join, a view, a recursive query or a window function can say about the demo. Pick one to load it and run it.</p>
        <ol>${EXAMPLES.map((e, i) => `<li><button class="sq-ex${S.ex === i ? " on" : ""}" data-ex="${i}"><b>${esc(e.t)}</b><span>${esc(e.why)}</span></button></li>`).join("")}</ol></section>
    </div>
    <aside class="panel sq-schema" aria-label="Schema"><h2>Schema</h2>
      <p class="small mut">Click a name to look at its first 50 rows. ${imp ? "" : `Ids in one table point at another by value (nothing is enforced): the arrows say where. Some column names are SQL words (<code>"on"</code>, <code>"to"</code>, <code>"from"</code>, <code>"set"</code>, <code>"at"</code>): put them in double quotes.`}</p>
      <h3>Tables</h3>${m.tables.map(t => schemaItem(t, "table")).join("")}
      ${m.views.length ? `<h3>Views</h3>${m.views.map(t => schemaItem(t, "view")).join("")}` : ""}
    </aside>
  </div>`;
  const ta = root.querySelector("textarea"), gut = root.querySelector(".sq-gutter");
  const lines = () => { const n = ta.value.split("\n").length; gut.textContent = Array.from({ length: n }, (_, i) => i + 1).join("\n"); gut.scrollTop = ta.scrollTop; };
  ta.value = S.sql; lines();
  ta.oninput = () => { S.sql = ta.value; lines(); };
  ta.onscroll = () => { gut.scrollTop = ta.scrollTop; };
  ta.onkeydown = e => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(host, root, ta.value); } };
  root.onclick = e => {
    const ex = e.target.closest("[data-ex]"); if (ex) { const i = +ex.dataset.ex; S.ex = i; S.sql = ta.value = EXAMPLES[i].sql; lines(); root.querySelectorAll(".sq-ex").forEach((b, j) => b.classList.toggle("on", j === i)); run(host, root, S.sql); ta.scrollIntoView({ block: "nearest" }); return; }
    const t = e.target.closest("[data-table]"); if (t) { e.preventDefault(); S.sql = ta.value = `SELECT * FROM ${/^[a-z_][a-z0-9_]*$/i.test(t.dataset.table) ? t.dataset.table : q(t.dataset.table)} LIMIT 50;`; lines(); run(host, root, S.sql); return; }
    const sort = e.target.closest("[data-sort]"); if (sort) { const i = +sort.dataset.sort; S.sort = S.sort && S.sort.i === i ? { i, dir: -S.sort.dir } : { i, dir: 1 }; S.page = 0; out(root); return; }
    const pg = e.target.closest("[data-page]"); if (pg) { S.page += +pg.dataset.page; out(root); return; }
    const o = e.target.closest("[data-open]"); if (o) { e.preventDefault(); drawer(o.dataset.open); return; }
    const b = e.target.closest("button[data-sq]"); if (!b) return;
    const act = b.dataset.sq;
    if (act === "run") run(host, root, ta.value);
    else if (act === "plan") plan(root, ta.value);
    else if (act === "clear") { S.sql = ta.value = ""; lines(); S.res = null; S.err = ""; S.plan = null; out(root); ta.focus(); }
    else if (act === "reload") { rebuild(); S.res = null; S.err = ""; S.plan = null; draw(host, root); toast("A fresh copy of the workspace, " + W.meta.records.toLocaleString("en-CA") + " records"); }
    else if (act === "writeback") writeBack(host, root);
    else if (act === "export") exportDb();
    else if (act === "csv") csv();
    else if (act === "back") { if (IMP) IMP.d.close(); IMP = null; S.mode = "workspace"; S.importName = ""; S.res = null; S.err = ""; S.plan = null; draw(host, root); }
  };
  root.querySelector("input[type=file]").onchange = e => importFile(host, root, e.target.files[0]);
  out(root);
}
function schemaItem(t, kind) {
  return `<details class="sq-t"><summary><a href="#" data-table="${esc(t.name)}">${esc(t.name)}</a> <small class="mut">${kind === "view" ? "view · " : ""}${(t.rows || 0).toLocaleString("en-CA")} row${t.rows === 1 ? "" : "s"}${t.appName ? ` · ${esc(t.appName)}` : ""}</small></summary>
    ${t.note ? `<p class="small mut">${esc(t.note)}</p>` : ""}${t.dupes ? `<p class="small late">${t.dupes} record${t.dupes === 1 ? "" : "s"} with an id already used in this list left out.</p>` : ""}
    <ul>${(t.cols || []).map(c => `<li><code>${esc(c.name)}</code> <small>${esc(c.type || "")}</small>${c.label && c.label.toLowerCase() !== c.name.toLowerCase() ? ` <small class="mut">${esc(c.label)}</small>` : ""}${c.ref ? ` <small class="sq-ref">${esc(c.ref)}</small>` : c.note ? ` <small class="mut">${esc(c.note)}</small>` : ""}</li>`).join("")}</ul></details>`;
}

// ---------------------------------------------------------------- running a query
function run(host, root, sql, quiet) {
  const c = cur(); S.err = ""; S.plan = null; S.page = 0; S.sort = null; S.sql = sql;
  if (!sql.trim()) { S.res = null; out(root); return; }
  const t0 = performance.now(); let last = null, changed = 0, n = 0, wrote = false;
  try {
    for (const st of c.d.iterateStatements(sql)) {
      try {
        n++; st.bind(params);
        const cols = st.getColumnNames(), rows = [];
        while (st.step()) { rows.push(st.get()); if (rows.length > 200000) break; }
        if (cols.length) last = { cols, rows };
        const text = st.getSQL();
        if (!/^\s*(select|with|explain|pragma|values)\b/i.test(text)) { wrote = true; changed += c.d.getRowsModified(); }
      } finally { st.free(); }
    }
  } catch (e) { S.err = String(e.message || e); }
  const ms = performance.now() - t0;
  S.res = last ? { ...last, ms, n, changed, wrote } : { cols: [], rows: [], ms, n, changed, wrote, none: true };
  S.ran = true; S.lastReadOnly = !wrote;
  if (wrote && !S.err && S.mode === "workspace" && !quiet) toast(`${changed} row${changed === 1 ? "" : "s"} changed in the copy. The workspace is as it was until you write the changes back.`);
  if (wrote && S.mode === "workspace") { const m = W.meta; for (const t of m.tables) { try { t.rows = W.d.exec(`SELECT COUNT(*) FROM ${q(t.name)}`)[0].values[0][0]; } catch (e) {} } }
  out(root);
}
function plan(root, sql) {
  const c = cur(); S.err = ""; S.plan = null;
  try {
    const texts = []; for (const st of c.d.iterateStatements(sql)) { texts.push(st.getSQL()); st.free(); }
    const lastSql = texts.filter(s => s.trim()).pop(); if (!lastSql) return;
    const st = c.d.prepare("EXPLAIN QUERY PLAN " + lastSql); st.bind(params); const rows = []; while (st.step()) rows.push(st.get()); st.free();
    const depth = new Map([[0, -1]]); S.plan = rows.map(([id, parent, , detail]) => { const dp = (depth.get(parent) ?? -1) + 1; depth.set(id, dp); return { dp, detail }; });
  } catch (e) { S.err = String(e.message || e); }
  out(root);
}
const isNum = v => typeof v === "number";
function sorted() {
  const r = S.res; if (!r || !S.sort) return r ? r.rows : [];
  const { i, dir } = S.sort;
  return r.rows.slice().sort((a, b) => { const x = a[i], y = b[i]; if (x == null && y == null) return 0; if (x == null) return 1; if (y == null) return -1;
    return dir * (isNum(x) && isNum(y) ? x - y : String(x).localeCompare(String(y), "en-CA", { numeric: true })); });
}
function cell(v) {
  if (v == null) return `<td class="sq-null">null</td>`;
  if (v instanceof Uint8Array) return `<td class="mut">[${v.length} bytes]</td>`;
  if (isNum(v)) return `<td class="n">${esc(Number.isInteger(v) ? v : Math.round(v * 1e4) / 1e4)}</td>`;
  const s = String(v);
  if (S.mode === "workspace" && index.has(s)) return `<td><a href="#" data-open="${esc(s)}" title="Open ${esc(s)} as it is in the workspace">${esc(s)}</a></td>`;
  const cls = s.length > 40 ? ` class="sq-long"` : "";
  return s.length > 160 ? `<td${cls} title="${esc(s.slice(0, 2000))}">${esc(s.slice(0, 160))}…</td>` : `<td${cls}>${esc(s)}</td>`;
}
function out(root) {
  const el = root.querySelector(".sq-out"); if (!el) return;
  const r = S.res;
  let h = "";
  if (S.err) h += `<div class="sq-err" role="alert"><b>SQLite says:</b> ${esc(S.err)}</div>`;
  if (S.plan) h += `<div class="panel sq-plan"><h2>Query plan</h2><p class="small mut">How SQLite means to run the last statement: SCAN reads a whole table, SEARCH uses an index or the primary key.</p><ul>${S.plan.map(p => `<li style="margin-left:${p.dp * 18}px"><code>${esc(p.detail)}</code></li>`).join("")}</ul></div>`;
  if (r && !S.plan) {
    const rows = sorted(), from = S.page * PAGE, to = Math.min(rows.length, from + PAGE);
    const meta = `${r.none ? (r.wrote ? `${r.changed} row${r.changed === 1 ? "" : "s"} changed` : "Done, no rows to show") : `${rows.length.toLocaleString("en-CA")} row${rows.length === 1 ? "" : "s"}`} · ${r.ms < 10 ? r.ms.toFixed(1) : Math.round(r.ms)} ms${r.n > 1 ? ` · ${r.n} statements` : ""}`;
    h += `<div class="panel sq-res"><div class="sq-reshead"><h2>Result</h2><span class="mut small">${meta}</span><span class="sp"></span>${r.cols.length ? `<button class="btn small" data-sq="csv">Export CSV</button>` : ""}</div>`;
    if (r.cols.length) {
      h += rows.length ? `<div class="tablewrap sq-tw"><table class="reg sq-table"><thead><tr>${r.cols.map((c, i) => `<th><button data-sort="${i}" aria-label="Sort by ${esc(c)}">${esc(c)}${S.sort && S.sort.i === i ? (S.sort.dir > 0 ? " ▲" : " ▼") : ""}</button></th>`).join("")}</tr></thead><tbody>${rows.slice(from, to).map(row => `<tr>${row.map(cell).join("")}</tr>`).join("")}</tbody></table></div>`
        : `<div class="emptybox">No rows.</div>`;
      if (rows.length > PAGE) h += `<div class="sq-pager"><button class="btn small" data-page="-1"${from === 0 ? " disabled" : ""}>Previous</button><span class="small mut">${(from + 1).toLocaleString("en-CA")}–${to.toLocaleString("en-CA")} of ${rows.length.toLocaleString("en-CA")}</span><button class="btn small" data-page="1"${to >= rows.length ? " disabled" : ""}>Next</button></div>`;
    }
    h += `</div>`;
  }
  if (!h) h = `<p class="small mut sq-hint">Run a query, or pick an example below.</p>`;
  el.innerHTML = h;
}

// ---------------------------------------------------------------- files: the database out, a database in, a result as CSV
function download(blob, name) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
function exportDb() {
  const c = cur(), bytes = c.d.export();
  if (S.mode === "import") c.d.run("PRAGMA query_only = ON");   // (exporting reopens the database, which forgets its pragmas)
  download(new Blob([bytes], { type: "application/vnd.sqlite3" }), S.mode === "import" ? S.importName : `taskiap-demo-workspace-${TODAY}.sqlite`);
  toast(`The database saved as a .sqlite file (${Math.round(bytes.length / 1024)} KB)`);
}
async function importFile(host, root, f) {
  if (!f) return;
  try {
    const d = new SQL.Database(new Uint8Array(await f.arrayBuffer()));
    const names = d.exec(`SELECT name, type FROM sqlite_master WHERE type IN ('table', 'view') AND name NOT LIKE 'sqlite_%' ORDER BY type, name`);
    const meta = { tables: [], views: [], links: 0, records: 0 };
    for (const [name, type] of (names[0] ? names[0].values : [])) {
      const cols = d.exec(`PRAGMA table_info(${q(name)})`)[0]; let rows = 0; try { rows = d.exec(`SELECT COUNT(*) FROM ${q(name)}`)[0].values[0][0]; } catch (e) {}
      (type === "view" ? meta.views : meta.tables).push({ name, rows, cols: cols ? cols.values.map(x => ({ name: x[1], type: x[2] })) : [] });
    }
    d.run("PRAGMA query_only = ON");
    if (IMP) IMP.d.close();
    IMP = { d, meta }; S.mode = "import"; S.importName = f.name; S.res = null; S.err = ""; S.plan = null;
    const first = meta.tables[0] || meta.views[0]; S.sql = first ? `SELECT * FROM ${q(first.name)} LIMIT 50;` : "SELECT name, type FROM sqlite_master;";
    draw(host, root); toast(`${f.name} opened: ${meta.tables.length} tables, read-only`);
  } catch (e) { S.err = `That file didn't open as a SQLite database (${e.message || e}).`; out(root); }
}
function csv() {
  const r = S.res; if (!r || !r.cols.length) return;
  const qv = v => { if (v == null) return ""; const s = v instanceof Uint8Array ? `[${v.length} bytes]` : String(v); return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const text = [r.cols.map(qv).join(","), ...sorted().map(row => row.map(qv).join(","))].join("\r\n");
  download(new Blob([text], { type: "text/csv" }), `taskiap-demo-query-${TODAY}.csv`);
  toast(`${r.rows.length} row${r.rows.length === 1 ? "" : "s"} saved as CSV`);
}

// ---------------------------------------------------------------- writing the copy's changes back to the workspace
// Only fields that changed, only in records that were there when the copy was made, only in lists that have an app.
// Rows added or deleted in SQL, and columns added, stay in the copy: those are made in the apps themselves.
function diff() {
  const changes = [], skip = { added: 0, removed: 0, noApp: 0, newCols: new Set(), bad: [] };
  for (const t of W.meta.tables) {
    if (!t.collection) continue;
    let res; try { res = W.d.exec(`SELECT * FROM ${q(t.name)}`)[0]; } catch (e) { continue; }   // (a table dropped in the copy is left alone)
    const now = new Map(); if (res) for (const row of res.values) now.set(row[res.columns.indexOf("id")], Object.fromEntries(res.columns.map((c, i) => [c, row[i]])));
    const was = W.snap[t.name], kinds = Object.fromEntries(t.cols.map(c => [c.name, c.kind]));
    if (res) for (const c of res.columns) if (!(c in kinds)) skip.newCols.add(t.name + "." + c);
    for (const id of now.keys()) if (!was.has(id)) skip.added++;
    for (const id of was.keys()) if (!now.has(id)) skip.removed++;
    for (const [id, row] of now) {
      const old = was.get(id); if (!old) continue;
      for (const c of t.cols) {
        if (c.name === "id" || !(c.name in row)) continue;
        const a = old[c.name], b = row[c.name];
        if (a === b || (a instanceof Uint8Array && b instanceof Uint8Array && a.join() === b.join())) continue;
        if (!t.app) { skip.noApp++; continue; }
        const r = db[t.name].find(x => x && String(x.id) === id); if (!r) continue;
        const v = back(b, c.kind, r[c.name]);
        if (v && v.bad) { skip.bad.push(`${id}.${c.name}`); continue; }
        changes.push({ table: t.name, id, k: c.name, label: c.label || c.name, from: r[c.name], to: v, r });
      }
    }
  }
  return { changes, skip };
}
// a value from SQLite, as the workspace keeps it
function back(v, kind, orig) {
  if (v == null || v === "") return undefined;
  if (kind === "bool") return typeof v === "string" ? /^(1|true|yes)$/i.test(v.trim()) : !!v;
  if (kind === "int" || kind === "real") { const n = Number(v); return Number.isFinite(n) ? n : String(v); }
  if (kind === "json" || (orig != null && typeof orig === "object")) { try { return JSON.parse(String(v)); } catch (e) { return { bad: true }; } }
  if (kind === "mixed" && typeof orig === "number" && v !== "" && Number.isFinite(Number(v))) return Number(v);
  if (kind === "mixed" && typeof orig === "boolean") return !!v;
  return kind === "mixed" && typeof v === "number" ? v : String(v);
}
const said = v => v == null || v === "" ? "—" : typeof v === "object" ? JSON.stringify(v).slice(0, 60) : String(v).slice(0, 60);
function writeBack(host, root) {
  const { changes, skip } = diff();
  const notes = [skip.added && `${skip.added} row${skip.added === 1 ? "" : "s"} added in SQL`, skip.removed && `${skip.removed} row${skip.removed === 1 ? "" : "s"} deleted in SQL`, skip.noApp && `${skip.noApp} change${skip.noApp === 1 ? "" : "s"} in lists without an app (projects, portfolios, milestones, the model)`, skip.newCols.size && `new columns (${[...skip.newCols].slice(0, 3).join(", ")})`, skip.bad.length && `${skip.bad.length} value${skip.bad.length === 1 ? "" : "s"} that aren't valid JSON`].filter(Boolean);
  const left = notes.length ? `\n\nLeft in the copy, not written back: ${notes.join("; ")}.` : "";
  if (!changes.length) { toast(notes.length ? `Nothing to write back. Left in the copy: ${notes.join("; ")}.` : "Nothing to write back: the copy matches the workspace."); return; }
  const recs = new Map(); for (const ch of changes) { if (!recs.has(ch.r)) recs.set(ch.r, []); recs.get(ch.r).push(ch); }
  const sample = changes.slice(0, 6).map(ch => `  ${ch.id}: ${ch.label} ${said(ch.from)} → ${said(ch.to)}`).join("\n") + (changes.length > 6 ? `\n  and ${changes.length - 6} more` : "");
  if (!confirm(`Write ${changes.length} changed field${changes.length === 1 ? "" : "s"} in ${recs.size} record${recs.size === 1 ? "" : "s"} back to the workspace?\n\n${sample}${left}\n\nEach record's history will say it was changed here.`)) return;
  const at = ftime();
  for (const [r, chs] of recs) {
    for (const ch of chs) { if (ch.to === undefined) delete r[ch.k]; else r[ch.k] = ch.to; }
    if (!chs.some(ch => ch.k === "log")) r.log = [...(Array.isArray(r.log) ? r.log : []), { at, what: `Changed in SQL (experimental): ${chs.map(ch => `${ch.label} ${said(ch.from)} → ${said(ch.to)}`).join("; ")}` }];
  }
  persist(); reindex();
  rebuild(); S.res = null; S.plan = null; S.err = "";
  draw(host, root);
  toast(`${changes.length} field${changes.length === 1 ? "" : "s"} in ${recs.size} record${recs.size === 1 ? "" : "s"} written back to the workspace`);
}
// (for a quick look from the console)
export const _sql = { EXAMPLES, get db() { return W && W.d; }, get meta() { return W && W.meta; }, diff: () => W && diff() };
