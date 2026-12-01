// Experimental: CORE as a relational database, queried where its records are kept. CORE's records live in SQLite
// (engine/store.js); here each list of them is a table, every link is a row in links, and a few views put the lists
// side by side (records, linked, open_items, late_items). The tables and views are made for each query, over the
// store itself, and dropped after it. SQL here never writes to the store: an UPDATE, INSERT or DELETE on a list runs
// on a temporary copy of that list, and what it would do is proposed, so the change goes through Changes waiting and
// the event loop, the procedures, the forecast and TRACE see it like any other. A .sqlite file can be opened beside
// CORE, read-only, as file.
import { db, esc, fdate, toast, linksOf, index, drawer, APPS, persist, titleOf } from "./core.js";
import { TODAY } from "./data.js";
import * as Store from "../engine/store.js";
import * as AI from "./ai.js";

// ---------------------------------------------------------------- the tables and views, made for each query
// fields that hold another record's id (the same list core.js follows for links)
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

// the prelude every query runs after: one view a list (each field a column, read from the record's JSON), the links
// as a table (bound as JSON), the demo's today, and the views over them
function schema() {
  const meta = { tables: [], views: [], links: 0, records: 0 }, cols = {}, links = [], seen = new Set();
  const keys = Object.keys(db).filter(k => Array.isArray(db[k]) && db[k].some(r => r && typeof r === "object" && r.id != null) && /^[A-Za-z_][A-Za-z0-9_]*$/.test(k)).sort();
  let sql = `CREATE TEMP TABLE links AS SELECT value->>0 AS from_id, value->>1 AS to_id, value->>2 AS via FROM json_each(?);
CREATE INDEX temp.links_from ON links (from_id); CREATE INDEX temp.links_to ON links (to_id);
CREATE TEMP VIEW demo AS SELECT ${lit(TODAY)} AS today;\n`;
  for (const key of keys) {
    const app = appFor(key), rs = db[key].filter(r => r && typeof r === "object" && r.id != null), order = ["id"], got = new Set(["id"]);
    const add = k => { if (!got.has(k.toLowerCase())) { got.add(k.toLowerCase()); order.push(k); } };
    for (const f of (app ? app.fields : [])) add(f.k);
    for (const r of rs) for (const k of Object.keys(r)) add(k);
    const fieldOf = k => app && app.fields.find(f => f.k === k);
    cols[key] = order.map(k => { const f = fieldOf(k), kind = k === "id" ? "text" : kindOf(rs.map(r => r[k]), f); return { name: k, kind, type: SQLTYPE[kind], label: f ? f.label : "", ftype: f ? f.type : "" }; });
    sql += `CREATE TEMP VIEW ${q(key)} AS SELECT ${cols[key].map(c => `data->${lit("$." + q(c.name))} AS ${q(c.name)}`.replace("->", c.kind === "json" ? "->" : "->>")).join(", ")} FROM main.records WHERE kind = ${lit(key)} ORDER BY pos;\n`;
    meta.tables.push({ name: key, app: app ? app.id : "", appName: app ? app.name : "", cols: cols[key], rows: rs.length }); meta.records += rs.length;
    for (const r of rs) for (const to of linksOf(r)) { const k = r.id + "\u0000" + to; if (seen.has(k)) continue; seen.add(k);
      links.push([String(r.id), to, L(r.links).includes(to) ? "links" : L(r.after).includes(to) ? "after" : L(r.with).includes(to) ? "with" : REF.find(f => r[f] === to) || "minutes"]); }
  }
  meta.links = links.length;
  meta.tables.push({ name: "report_about", cols: ["report", "model", "element", "how"].map(name => ({ name, type: "TEXT" })), note: "What a report is about, as people confirmed it (a report's about list). Kept in step with the reports by the store." },
    ...[["elements_rt", "z"], ["reports_rt", ""]].map(([name, z]) => ({ name, cols: ["rid", "min_x", "max_x", "min_y", "max_y", ...(z ? ["min_z", "max_z"] : []), "model", "id"].map(name => ({ name, type: /^m(in|ax)_/.test(name) ? "REAL" : name === "rid" ? "INTEGER" : "TEXT" })),
      note: `An R-tree of the ${z ? "elements' boxes" : "reports, each box grown by its accuracy"} in site metres, for finding what is near what quickly. Derived: kept in step by the store, droppable.` })));
  meta.tables.push({ name: "links", cols: ["from_id", "to_id", "via"].map(name => ({ name, type: "TEXT" })), rows: links.length, note: "One row a link: from_id links to to_id. via says how: links (the record's links), after or with (an activity's predecessors), a field holding the other id, or minutes (a meeting's)." },
    { name: "demo", cols: [{ name: "today", type: "TEXT" }], rows: 1, note: `One row: the demo's today, ${TODAY}. Queries can also use :today.` },
    { name: "main.records", cols: ["kind", "id", "pos", "data"].map(name => ({ name, type: name === "pos" ? "INTEGER" : "TEXT" })), rows: meta.records, note: "The store itself: one row a record, its JSON in data. Every table above reads from it." },
    { name: "main.changes", cols: ["n", "at", "kind", "id", "data"].map(name => ({ name, type: /^(n|at)$/.test(name) ? "INTEGER" : "TEXT" })), note: "The store's log: every write, in order (at is milliseconds since 1970; data is null for a deletion). Named main.changes because changes is the change orders." },
    { name: "main.search", cols: ["kind", "id", "project", "title", "body"].map(name => ({ name, type: "TEXT" })), note: "The full-text index of the records (FTS5): a title and every word in each record, stemmed and without accents. Try SELECT id, title FROM search WHERE search MATCH 'crane' ORDER BY rank." });
  // the views: every record in one list, links both ways, what is open and what is late
  const has = (key, c) => cols[key].some(x => x.name === c), pick = (key, ...cs) => { const c = cs.find(x => has(key, x)); return c ? q(c) : "NULL"; };
  const statusExpr = key => key === "activities" ? `CASE WHEN pct >= 100 THEN 'Done' WHEN pct > 0 THEN 'In progress' WHEN start <= (SELECT today FROM demo) THEN 'Late start' ELSE 'Not started' END`
    : key === "sops" ? `CASE WHEN review < (SELECT today FROM demo) THEN 'Review overdue' ELSE 'Current' END` : pick(key, "status", "stage");
  const dueExpr = key => { const a = appFor(key), k = (a && a.due) || "due"; return has(key, k) ? q(k) : "NULL"; };
  const sel = key => `SELECT id, ${lit(key)} AS collection, ${pick(key, "title", "name", "summary", "id")} AS title, ${pick(key, "project")} AS project, ${statusExpr(key)} AS status, ${key === "fleet" ? "NULL" : pick(key, "owner", "raised", "by", "chair", "pm")} AS owner, ${dueExpr(key)} AS due FROM ${q(key)}`;
  for (const [name, def, note] of [
    ["records", keys.map(sel).join("\nUNION ALL "), "Every record in one list: id, collection (its table), title, project, status (as its app works it out), owner, due."],
    ["linked", `SELECT from_id AS id, to_id AS other_id, 'links to' AS direction, via FROM links UNION ALL SELECT to_id, from_id, 'linked from', via FROM links`, "The links both ways: every record (id) with each record it links to or is linked from (other_id)."],
    ["open_items", `SELECT * FROM records WHERE collection IN (${ITEMS.filter(k => cols[k]).map(lit).join(", ") || "''"}) AND status IS NOT NULL AND status NOT IN (${DONE.map(lit).join(", ")}, 'Received', 'In the shop')`, "Records in the tracking lists that aren't closed."],
    ["late_items", `SELECT *, CAST(julianday((SELECT today FROM demo)) - julianday(due) AS INTEGER) AS days_late FROM open_items WHERE due < (SELECT today FROM demo)`, "Open items past their date, with how many days late."]]) {
    sql += `CREATE TEMP VIEW ${name} AS ${def};\n`; meta.views.push({ name, note }); }
  // the model on the Earth and PULSE's field reports (decision 52): kept in the store itself (engine/geo.js), worked out
  // from the records by the engine; site_x, site_y (latitude, longitude, anchor), site_lat, site_lon (x, y, anchor), box_metres and metres_between work in any query
  meta.views.push(...[["sites", "Each model's anchor as its Sprout says (Xtrůd writes it at each build): model, project, latitude, longitude, turn, storeys, anchor. The one stored coordinate."],
    ["elements", "Each model's elements as its last build left them: model, id, part, ifc, uniformat, storey, package, tag, and its box in site metres (min_x … max_z: x east, y north on plan, z up)."],
    ["field_reports", "PULSE's reports: id, type, title, project, at, level, location (as typed), latitude, longitude and accuracy (the GPS fix, else the photo's own), position (gps or photo), photo, data (all of it, raw)."],
    ["report_where", "Each report in each model frame of its project, worked out from its fix and the anchor: report, model, x, y, accuracy (metres). Move the anchor and every report moves with it."],
    ["near", "Report and element pairs where the element is inside the report's accuracy circle: report, model, element, metres, accuracy, status (maybe, until a person confirms it in the report's about)."]].map(([name, note]) => ({ name, note })));
  // where each id-holding column points, worked out from the ids it holds (nothing is enforced)
  const where = new Map(); for (const key of keys) for (const r of db[key]) if (r && r.id != null) { const id = String(r.id); if (!where.has(id)) where.set(id, new Set()); where.get(id).add(key); }
  for (const t of meta.tables) if (cols[t.name]) for (const c of t.cols) {
    if (c.name === "id") continue;
    const many = c.ftype === "links" || ["links", "after", "with"].includes(c.name), refish = many || REF.includes(c.name) || c.ftype === "ref" || c.ftype === "project";
    c.note = c.ftype === "person" ? "a person's name" : c.ftype === "date" ? "date, ISO (YYYY-MM-DD)" : c.kind === "json" ? "JSON" : c.kind === "bool" ? "1 yes, 0 no" : "";
    if (!refish) continue;
    const n = new Map(); for (const r of db[t.name]) for (const v of (many ? L(r[c.name]) : r[c.name] ? [String(r[c.name])] : [])) for (const k of where.get(v) || []) n.set(k, (n.get(k) || 0) + 1);
    const targets = [...n.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => k);
    if (targets.length) c.ref = many ? `ids, comma-separated: ${targets.slice(0, 4).join(", ")}${targets.length > 4 ? "…" : ""} (see links)` : `→ ${targets.join(", ")}`;
  }
  return { sql, bind: [JSON.stringify(links)], meta };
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
  { t: "Photos of everything classed as a stair", why: "Field reports with a photo about an element the model classes as a stair (IfcStair, or UniFormat C2010): confirmed by a person, or maybe (the stair is inside the report's accuracy circle).", sql:
`SELECT e.model, e.id AS element, e.ifc, e.uniformat, f.id AS report, f.type, f.at, f.photo, k.status
FROM elements e
JOIN (SELECT report, model, element, 'confirmed' AS status FROM report_about
      UNION SELECT report, model, element, status FROM near WHERE status = 'maybe') k ON k.model = e.model AND k.element = e.id
JOIN field_reports f ON f.id = k.report
WHERE (e.ifc = 'IfcStair' OR e.uniformat LIKE 'C2010%') AND f.photo IS NOT NULL
ORDER BY k.status, f.at;` },
  { t: "Issues by work package on level 2", why: "Deficiencies, hazards and near misses on each model's second storey, by the work package that installs the element they are about (as people confirmed it); those not linked to an element yet, by the level typed.", sql:
`SELECT s.model, s.storeys->>1 AS level, COALESCE(e.package, '(not linked to an element yet)') AS work_package,
       COUNT(DISTINCT f.id) AS issues, GROUP_CONCAT(DISTINCT f.id) AS reports
FROM field_reports f
JOIN sites s ON s.project = f.project
LEFT JOIN report_about a ON a.report = f.id AND a.model = s.model
LEFT JOIN elements e ON e.model = a.model AND e.id = a.element
WHERE f.type IN ('deficiency', 'hazard', 'near-miss') AND COALESCE(e.storey, f.level) = s.storeys->>1
GROUP BY s.model, work_package
ORDER BY issues DESC;` },
  { t: "Reports within 10 m of the stair this week", why: "Field reports of the last seven days within 10 m of the stair on plan, found with the R-trees: within when the whole accuracy circle is, maybe when only part of it is.", sql:
`WITH d AS (
  SELECT t.id AS report, e.model, e.id AS element, (t.max_x - t.min_x) / 2 AS accuracy,
         box_metres((t.min_x + t.max_x) / 2, (t.min_y + t.max_y) / 2, e.min_x, e.max_x, e.min_y, e.max_y) AS metres
  FROM elements_rt e
  JOIN reports_rt t ON t.model = e.model AND t.max_x >= e.min_x - 10 AND t.min_x <= e.max_x + 10 AND t.max_y >= e.min_y - 10 AND t.min_y <= e.max_y + 10
  WHERE (e.model, e.id) IN (SELECT model, id FROM elements WHERE ifc = 'IfcStair'))
SELECT d.report, f.type, f.at, d.element, ROUND(d.metres, 1) AS metres, ROUND(d.accuracy, 1) AS accuracy,
       CASE WHEN d.metres + d.accuracy <= 10 THEN 'within' ELSE 'maybe' END AS status
FROM d JOIN field_reports f ON f.id = d.report
WHERE d.metres - d.accuracy <= 10 AND f.at >= date(:today, '-6 days') AND f.at < date(:today, '+1 day')
ORDER BY status DESC, d.metres;` },
];

// ---------------------------------------------------------------- the app
const PAGE = 100;
const S = { sql: EXAMPLES[0].sql, ex: 0, res: null, page: 0, sort: null, err: "", plan: null, ran: false };
let P = null;   // the prelude and what it makes: { sql, bind, meta }
// the .sqlite file open beside CORE ({ name, size, tables }). Up to 256 MB: the whole file is held in this tab's memory
// and copied into SQLite's for each query, and past that a tab can run out
let F = null; const MAX_MB = 256;
async function openFile(host, root, f) {
  if (f.size > MAX_MB * 1048576) { toast(`${f.name} is ${Math.round(f.size / 1048576)} MB. I open files up to ${MAX_MB} MB, since the whole file is held in this tab's memory.`); return; }
  try { F = { name: f.name, size: f.size, tables: await Store.attach(new Uint8Array(await f.arrayBuffer())) }; toast(`${f.name} is open as file, read-only: ${F.tables.length} table${F.tables.length === 1 ? "" : "s"}`); }
  catch (e) { F = null; toast(`${f.name} didn't open: ${e.message || e}`); }
  if (root.isConnected) draw(host, root);
}
const today = sql => sql.replace(/[:$@]today\b/g, lit(TODAY));

export async function sqlApp(host, header) {
  host.innerHTML = header + `<div class="sqlapp"><p class="sq-loading mut">Opening CORE's database…</p></div>`;
  for (const k of ["onclick", "onchange", "oninput", "onkeydown"]) host[k] = null;
  const root = host.querySelector(".sqlapp");
  P = schema(); draw(host, root); if (S.ran) run(root, S.sql);   // drawn at once (queries wait for the store); the views' row counts follow
  persist(); await Store.idle();   // everything in view is kept, so the store holds what CORE shows (queries wait for this too)
  try { const r = await Store.sql(P.meta.views.map(v => `SELECT ${lit(v.name)}, COUNT(*) FROM ${v.name}`).join(" UNION ALL "), P.sql, P.bind);
    for (const [name, n] of r.rows) { P.meta.views.find(v => v.name === name).rows = n; const el = root.querySelector(`[data-table="${name}"] + small`); if (el) el.textContent = `view · ${n.toLocaleString("en-CA")} row${n === 1 ? "" : "s"}`; } }
  catch (e) { const o = root.querySelector(".sq-out"); if (o) o.innerHTML = `<div class="sq-err" role="alert"><b>CORE's database didn't answer.</b> ${esc(e.message || e)}</div>`; return; }
}

function draw(host, root) {
  const m = P.meta;
  root.innerHTML = `
  <section class="panel sq-intro">
    <p><b>What this is.</b> CORE's records as a relational database: every list a table, every link a row in <code>links</code>, and views that put them side by side. It's the SQLite CORE keeps its records in, in this browser.</p>
    <p class="mut small">SQL here reads the records as they are now, and never writes to them itself. Write an <code>UPDATE</code>, <code>INSERT</code> or <code>DELETE</code> on a list (<code>actions</code>, <code>punch</code>…) and I work it out on a temporary copy, show each record before and after, and offer to propose the changes; a result with an <code>id</code> and new values for its fields can be proposed too. Either way they wait in Changes waiting for a person to apply. Open a .sqlite file to read its tables beside CORE's, as <code>file.</code> and the table's name.</p>
    ${Store.lasting ? "" : `<p class="mut small">This database is in memory in this tab, saved in this browser after each change but not lasting: ${esc(Store.why)}. Export .sqlite keeps a copy.</p>`}
  </section>
  <div class="tiles small sq-tiles">${[["Tables", m.tables.length], ["Views", m.views.length], ["Records", m.records.toLocaleString("en-CA")], ["Links", m.links.toLocaleString("en-CA")]].map(([a, b]) => `<div class="tile"><span>${a}</span><b>${b}</b></div>`).join("")}</div>
  <div class="sq-bar"><button class="btn" data-sq="export" title="CORE's database file as kept: the records and the log of changes">Export .sqlite</button>
    ${F ? `<span class="small">${esc(F.name)} is open as <code>file</code>, read-only (${Math.ceil(F.size / 1024)} KB)</span><button class="btn" data-sq="close">Close it</button>` : `<button class="btn" data-sq="open" title="A .sqlite or .db file on this device, up to ${MAX_MB} MB, to query beside CORE without changing either">Open a .sqlite file</button>`}<input type="file" accept=".sqlite,.sqlite3,.db,.db3" hidden></div>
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
      <p class="small mut">Click a name to look at its first 50 rows. Ids in one table point at another by value (nothing is enforced): the arrows say where. Some column names are SQL words (<code>"on"</code>, <code>"to"</code>, <code>"from"</code>): put them in double quotes.</p>
      <h3>Tables</h3>${m.tables.map(t => schemaItem(t, "table")).join("")}
      <h3>Views</h3>${m.views.map(t => schemaItem(t, "view")).join("")}
      ${F ? `<h3>${esc(F.name)}</h3>${F.tables.map(t => schemaItem({ ...t, name: "file." + (/^[A-Za-z_]\w*$/.test(t.name) ? t.name : q(t.name)) }, "table")).join("")}` : ""}
    </aside>
  </div>`;
  const ta = root.querySelector("textarea"), gut = root.querySelector(".sq-gutter");
  const lines = () => { gut.textContent = Array.from({ length: ta.value.split("\n").length }, (_, i) => i + 1).join("\n"); gut.scrollTop = ta.scrollTop; };
  ta.value = S.sql; lines();
  ta.oninput = () => { S.sql = ta.value; lines(); };
  ta.onscroll = () => { gut.scrollTop = ta.scrollTop; };
  ta.onkeydown = e => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(root, ta.value); } };
  const load = sql => { S.sql = ta.value = sql; lines(); run(root, sql); };
  root.onclick = e => {
    const ex = e.target.closest("[data-ex]"); if (ex) { S.ex = +ex.dataset.ex; root.querySelectorAll(".sq-ex").forEach((b, j) => b.classList.toggle("on", j === S.ex)); load(EXAMPLES[S.ex].sql); ta.scrollIntoView({ block: "nearest" }); return; }
    const t = e.target.closest("[data-table]"); if (t) { e.preventDefault(); load(`SELECT * FROM ${t.dataset.table} LIMIT 50;`); return; }   // (names in the list are SQL-ready)
    const sort = e.target.closest("[data-sort]"); if (sort) { const i = +sort.dataset.sort; S.sort = S.sort && S.sort.i === i ? { i, dir: -S.sort.dir } : { i, dir: 1 }; S.page = 0; out(root); return; }
    const pg = e.target.closest("[data-page]"); if (pg) { S.page += +pg.dataset.page; out(root); return; }
    const o = e.target.closest("[data-open]"); if (o) { e.preventDefault(); drawer(o.dataset.open); return; }
    const b = e.target.closest("button[data-sq]"); if (!b) return;
    const act = b.dataset.sq;
    if (act === "run") run(root, ta.value);
    else if (act === "plan") plan(root, ta.value);
    else if (act === "clear") { S.sql = ta.value = ""; lines(); S.res = null; S.err = ""; S.plan = null; out(root); ta.focus(); }
    else if (act === "export") exportDb();
    else if (act === "csv") csv();
    else if (act === "propose") proposeAll();
    else if (act === "open") root.querySelector("input[type=file]").click();
    else if (act === "close") Store.attach(null).then(() => { F = null; draw(host, root); });
  };
  root.querySelector("input[type=file]").onchange = e => e.target.files[0] && openFile(host, root, e.target.files[0]);
  out(root);
}
function schemaItem(t, kind) {
  return `<details class="sq-t"><summary><a href="#" data-table="${esc(t.name)}">${esc(t.name)}</a> <small class="mut">${kind === "view" ? "view · " : ""}${t.rows == null ? "" : `${t.rows.toLocaleString("en-CA")} row${t.rows === 1 ? "" : "s"}`}${t.appName ? ` · ${esc(t.appName)}` : ""}</small></summary>
    ${t.note ? `<p class="small mut">${esc(t.note)}</p>` : ""}
    <ul>${(t.cols || []).map(c => `<li><code>${esc(c.name)}</code> <small>${esc(c.type || "")}</small>${c.label && c.label.toLowerCase() !== c.name.toLowerCase() ? ` <small class="mut">${esc(c.label)}</small>` : ""}${c.ref ? ` <small class="sq-ref">${esc(c.ref)}</small>` : c.note ? ` <small class="mut">${esc(c.note)}</small>` : ""}</li>`).join("")}</ul></details>`;
}

// ---------------------------------------------------------------- running a query, and its plan
const ONLY = "Writes go to a list's own table (UPDATE actions …, INSERT INTO rfis …, DELETE FROM punch …) and become proposals for a person to apply. The store (main.records, main.changes), links, the views and an opened file only read.";
const say = e => { const m = String(e.message || e); return /readonly|query_only|not authorized/i.test(m) ? "That would write somewhere SQL only reads. " + ONLY : m; };
// a write: UPDATE, INSERT or DELETE (after any comments), and the table it names
const WRITE = /^(?:\s+|--[^\n]*|\/\*[\s\S]*?\*\/)*(?:update(?:\s+or\s+\w+)?|(?:insert(?:\s+or\s+\w+)?|replace)\s+into|delete\s+from)\s+("[^"]+"|[\w.]+)/i;
let latest = 0;   // only the latest query's answer is shown: a slower earlier one never lands on top of it
async function run(root, sql) {
  const me = ++latest; S.err = ""; S.plan = null; S.page = 0; S.sort = null; S.sql = sql;
  if (!sql.trim()) { S.res = null; out(root); return; }
  const t0 = performance.now(), w = WRITE.exec(sql), key = w && w[1].replace(/"/g, ""), list = w && P.meta.tables.find(t => t.name === key && t.app);
  try { if (w && !list) throw new Error(`${key} only reads. ${ONLY}`); await Store.idle();   // (a change just applied is kept first)
    // a write to a list runs on a temporary copy of it (a table, not a view): what it would do is proposed
    const r = await (list ? Store.sql(today(sql), P.sql.replace(`CREATE TEMP VIEW ${q(key)} AS`, `CREATE TEMP TABLE ${q(key)} AS`), P.bind, q(key)) : Store.sql(today(sql), P.sql, P.bind));
    if (me !== latest) return; S.res = { ...(list ? changes(key, r) : { cols: r.columns, rows: r.rows, none: !r.columns.length }), ms: performance.now() - t0 }; }
  catch (e) { if (me !== latest) return; S.err = say(e); S.res = null; }
  S.ran = true; out(root);
}
async function plan(root, sql) {
  S.err = ""; S.plan = null;
  const last = sql.split(";").map(s => s.trim()).filter(Boolean).pop(); if (!last) return;
  try { const r = await Store.sql("EXPLAIN QUERY PLAN " + today(last), P.sql, P.bind), depth = new Map([[0, -1]]);
    S.plan = r.rows.map(([id, parent, , detail]) => { const dp = (depth.get(parent) ?? -1) + 1; depth.set(id, dp); return { dp, detail }; }); }
  catch (e) { S.err = say(e); }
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
  if (index.has(s)) return `<td><a href="#" data-open="${esc(s)}" title="Open ${esc(s)}">${esc(s)}</a></td>`;
  const cls = s.length > 40 ? ` class="sq-long"` : "";
  return s.length > 160 ? `<td${cls} title="${esc(s.slice(0, 2000))}">${esc(s.slice(0, 160))}…</td>` : `<td${cls}>${esc(s)}</td>`;
}
// the changes a result proposes: rows with an id, and columns named as fields of that record's app whose values differ
function proposals() {
  const r = S.res, at = r && r.cols.indexOf("id"); if (r && r.cards) return r.cards; if (!r || at < 0) return [];
  const tool = AI.RECORD_TOOLS.find(t => t.name === "propose_update"), out = [];
  for (const row of r.rows) { const x = index.get(String(row[at])), app = x && APPS.find(a => a.data === x.data && a.fields); if (!app) continue;
    const fields = {}; r.cols.forEach((c, i) => { if (c !== "id" && app.fields.some(f => f.k === c) && String(row[i] ?? "") !== String(x.r[c] ?? "")) fields[c] = row[i] ?? ""; });
    if (Object.keys(fields).length) { const p = tool.run({ id: x.r.id, fields, why: "Proposed from a query in SQL." }); if (p.card) out.push(p.card); } }
  return out;
}
// what a write did to the temporary copy of a list (each row's rowid first; was: rowid and id before), as each
// record before and after, and the proposals that would do it: changes, new records, deletions
const norm = v => v == null ? "" : typeof v === "object" ? JSON.stringify(v) : typeof v === "boolean" ? String(+v) : String(v);
function changes(key, r) {
  const app = appFor(key), was = new Map(r.was), cols = r.columns.slice(1), why = "Proposed from a write in SQL.", rows = [], cards = [];
  const fs = o => Object.entries(o).map(([k, v]) => `${k}: ${norm(v) || "empty"}`).join("; ");
  for (const [n, ...row] of r.rows) {
    const x = was.has(n) && index.get(String(was.get(n))), v = {}; was.delete(n);
    cols.forEach((c, i) => { if (c !== "id" && app.fields.some(f => f.k === c) && (x ? norm(row[i]) !== norm(x.r[c]) : row[i] != null)) v[c] = row[i] ?? ""; });
    if (!Object.keys(v).length) continue;
    const p = AI.RECORD_TOOLS.find(t => t.name === (x ? "propose_update" : "propose_record")).run(x ? { id: x.r.id, fields: v, why } : { app: app.id, fields: v, why });
    if (p.card) { cards.push(p.card); rows.push(x ? ["Change", x.r.id, fs(p.card.before), fs(p.card.fields)] : ["New", null, null, fs(p.card.fields)]); }
  }
  for (const id of was.values()) { const x = index.get(String(id)); if (!x) continue;
    cards.push({ kind: "delete", target: { id: x.r.id, app: app.id }, title: `Delete ${x.r.id} ${titleOf(x.r)}`, fields: {}, before: { ...x.r }, why });
    rows.push(["Delete", x.r.id, titleOf(x.r), "deleted"]); }
  return { cols: ["change", "id", "before", "after"], rows, cards, list: key };
}
function proposeAll() { const cards = proposals(); for (const c of cards) AI.propose({ ...c, feature: "sql" }, { by: "person", label: "a query in SQL" }); toast(`${cards.length} change${cards.length === 1 ? "" : "s"} waiting in Changes waiting, for a person to apply`); }
function out(root) {
  const el = root.querySelector(".sq-out"); if (!el) return;
  const r = S.res; let h = "";
  if (S.err) h += `<div class="sq-err" role="alert"><b>SQLite says:</b> ${esc(S.err)}</div>`;
  if (S.plan) h += `<div class="panel sq-plan"><h2>Query plan</h2><p class="small mut">How SQLite means to run the last statement: SCAN reads a whole table, SEARCH uses an index or the primary key.</p><ul>${S.plan.map(p => `<li style="margin-left:${p.dp * 18}px"><code>${esc(p.detail)}</code></li>`).join("")}</ul></div>`;
  if (r && !S.plan) {
    const rows = sorted(), from = S.page * PAGE, to = Math.min(rows.length, from + PAGE), n = proposals().length;
    h += `<div class="panel sq-res"><div class="sq-reshead"><h2>Result</h2><span class="mut small">${r.none ? "Done, no rows to show" : `${rows.length.toLocaleString("en-CA")} row${rows.length === 1 ? "" : "s"}`} · ${r.ms < 10 ? r.ms.toFixed(1) : Math.round(r.ms)} ms</span><span class="sp"></span>${n ? `<button class="btn small main" data-sq="propose">Propose ${n} change${n === 1 ? "" : "s"}</button>` : ""}${r.cols.length ? `<button class="btn small" data-sq="csv">Export CSV</button>` : ""}</div>`;
    if (r.list) h += `<p class="small mut">What the write would do, worked out on a temporary copy of <code>${esc(r.list)}</code>: nothing has changed. ${n ? "Propose the changes and they wait in Changes waiting for a person to apply." : "It changes no record."}</p>`;
    if (r.cols.length) {
      h += rows.length ? `<div class="tablewrap sq-tw"><table class="reg sq-table"><thead><tr>${r.cols.map((c, i) => `<th><button data-sort="${i}" aria-label="Sort by ${esc(c)}">${esc(c)}${S.sort && S.sort.i === i ? (S.sort.dir > 0 ? " ▲" : " ▼") : ""}</button></th>`).join("")}</tr></thead><tbody>${rows.slice(from, to).map(row => `<tr>${row.map(cell).join("")}</tr>`).join("")}</tbody></table></div>` : `<div class="emptybox">No rows.</div>`;
      if (rows.length > PAGE) h += `<div class="sq-pager"><button class="btn small" data-page="-1"${from === 0 ? " disabled" : ""}>Previous</button><span class="small mut">${(from + 1).toLocaleString("en-CA")}–${to.toLocaleString("en-CA")} of ${rows.length.toLocaleString("en-CA")}</span><button class="btn small" data-page="1"${to >= rows.length ? " disabled" : ""}>Next</button></div>`;
    }
    h += `</div>`;
  }
  el.innerHTML = h || `<p class="small mut sq-hint">Run a query, or pick an example below.</p>`;
}

// ---------------------------------------------------------------- files: the database out, a result as CSV
function download(blob, name) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
export async function exportDb() {
  try { const bytes = await Store.file(); download(new Blob([bytes], { type: "application/vnd.sqlite3" }), `taskiap-demo-core-${TODAY}.sqlite`); toast(`CORE's database saved as a .sqlite file (${Math.round(bytes.length / 1024)} KB)`); }
  catch (e) { toast(`It didn't save: ${e.message || e}`); }
}
function csv() {
  const r = S.res; if (!r || !r.cols.length) return;
  const qv = v => { if (v == null) return ""; const s = v instanceof Uint8Array ? `[${v.length} bytes]` : String(v); return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  download(new Blob([[r.cols.map(qv).join(","), ...sorted().map(row => row.map(qv).join(","))].join("\r\n")], { type: "text/csv" }), `taskiap-demo-query-${TODAY}.csv`);
  toast(`${r.rows.length} row${r.rows.length === 1 ? "" : "s"} saved as CSV`);
}
// a query for the command line: read only, over the same tables and views
export async function read(sql) { persist(); await Store.idle(); const p = schema(); return Store.sql(today(sql), p.sql, p.bind); }
// (for a quick look from the console)
export const _sql = { EXAMPLES, get meta() { return P && P.meta; }, schema };
