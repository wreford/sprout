// The schedule: work packages and gates read off an assembly (the words package and gate). What stands where on a
// day, which packages are critical, what is out of order, and where two crews are planned into the same place at the
// same time. Days are counted from 1 January 1970, as Sprout's dates are. Nothing here touches the page.

export const dayText = (d, year = true) => new Date(d * 86400000).toLocaleDateString("en-CA", { day: "numeric", month: "short", ...(year ? { year: "numeric" } : {}), timeZone: "UTC" });
export const dayISO = d => new Date(d * 86400000).toISOString().slice(0, 10);
export const isoDay = s => { const m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(String(s).trim()); return m ? Math.round(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86400000) : null; };

// working days: Monday to Friday. workdays(d) counts them up to and including day d, so a difference of two is the
// working days between (1 January 1970 was a Thursday).
// Holidays (the model's calendar) are taken off: setHolidays is called with the calendar's days before a plan is worked.
// The working week: Monday to Friday (5), to Saturday (6), or every day (7), as the calendar says.
let HOLIDAYS = [], WEEK = 5;
const working = d => { const w = (d + 4) % 7; return WEEK >= 7 || (w >= 1 && w <= WEEK); };
export const setHolidays = (days, week = 5) => { WEEK = [5, 6, 7].includes(week) ? week : 5; HOLIDAYS = [...new Set(days || [])].filter(working).sort((a, b) => a - b); };
export const workWeek = () => WEEK;
export const holidays = () => HOLIDAYS.slice();
const weekdays = d => { const n = d + 1, weeks = Math.floor(n / 7); let count = weeks * Math.min(7, WEEK); for (let i = weeks * 7; i < n; i++) if (working(i)) count++; return count; };
export const workdays = d => { let c = weekdays(d); if (HOLIDAYS.length) for (const h of HOLIDAYS) { if (h > d) break; c--; } return c; };
// the day of the n-th working day (the inverse of workdays)
export const workDayAt = n => { let d = Math.floor(n / WEEK) * 7 - 7; while (workdays(d) < n) d++; return d; };
// CPM's forward pass for one activity: its early start and finish, from what it follows, as days. links:
// [{ start, finish, type, lag }] of what it follows (dates already worked out, or a gate's by as both), earliest: a
// no-earlier-than day or the data date. Lengths and waits are in working days.
export function earlyDates(days, links, earliest) {
  let es = workdays(earliest - 1) + 1;   // working-day number of the first working day on or after earliest
  for (const l of links) {
    const qs = workdays(l.start - 1) + 1, qf = workdays(l.finish), lag = l.lag || 0;
    if (l.gate) es = Math.max(es, workdays(l.finish) + 1);
    else if (l.type === "SS") es = Math.max(es, qs + lag);
    else if (l.type === "FF") es = Math.max(es, qf + lag - days + 1);
    else if (l.type === "SF") es = Math.max(es, qs + lag - days + 1);
    else es = Math.max(es, qf + 1 + lag);
  }
  return { start: workDayAt(es), finish: workDayAt(es + days - 1) };
}

// the plan as a whole: its span, each package's length and slack in working days, the critical ones, and what is out
// of order. The planned dates are taken as given (as a scheduling tool leaves them); slack is how many working days
// a package could slip without moving the last day, worked backwards along what comes after it.
export function plan(asm) {
  const packages = (asm && asm.packages) || [], gates = (asm && asm.gates) || [];
  if (!packages.length) return null;
  const by = new Map([...packages, ...gates].map(x => [x.name, x])), isGate = x => x.what !== undefined;
  const first = Math.min(...packages.map(p => p.start), ...gates.map(g => g.by)), last = Math.max(...packages.map(p => p.finish));
  const followers = new Map(packages.map(p => [p.name, []])), linksOf = p => p.links || p.after.map(name => ({ name, type: "FS", lag: 0 }));
  for (const p of packages) for (const l of linksOf(p)) if (followers.has(l.name)) followers.get(l.name).push({ q: p, type: l.type, lag: l.lag });
  const length = p => Math.max(1, workdays(p.finish) - workdays(p.start - 1));
  // latest finish, as a count of working days, from the end backwards: the working day before the latest start of
  // whatever follows soonest
  const latest = new Map(), lateFinish = p => {
    if (latest.has(p.name)) return latest.get(p.name);
    latest.set(p.name, workdays(last));   // guards a loop; the bridge only lets a package come after ones made above it
    // by the kind of link: finish to start, it must end before the follower's latest start (less any wait); start to
    // start, it must start by then, so it may end its own length later; finish to finish, it ends by the follower's end
    const f = Math.min(workdays(last), ...followers.get(p.name).map(({ q, type, lag }) => type === "SS" ? lateFinish(q) - length(q) - lag + length(p) : type === "FF" ? lateFinish(q) - lag : type === "SF" ? lateFinish(q) - lag + length(p) - 1 : lateFinish(q) - length(q) - lag));
    latest.set(p.name, f); return f;
  };
  // free float: how far it could slip without moving anything that follows it (total float, slack, moves the end)
  const freeFloat = p => {
    const fs = followers.get(p.name); if (!fs.length) return workdays(last) - workdays(p.finish);
    return Math.max(0, Math.min(...fs.map(({ q, type, lag }) => {
      const ps = workdays(p.start - 1) + 1, pf = workdays(p.finish), qs = workdays(q.start - 1) + 1, qf = workdays(q.finish);
      return type === "SS" ? qs - lag - ps : type === "FF" ? qf - lag - pf : type === "SF" ? qf - lag - ps : qs - 1 - lag - pf;
    })));
  };
  const rows = packages.map(p => ({ ...p, days: length(p), slack: lateFinish(p) - workdays(p.finish), free: freeFloat(p) }));
  for (const r of rows) r.critical = r.slack <= 0;
  // out of order: starting before something it comes after is planned to finish, or before a gate is due
  const problems = [];
  const waits = lag => lag ? `, and ${lag} working day${lag === 1 ? "" : "s"} more` : "";
  for (const p of packages) for (const { name: a, type, lag } of linksOf(p)) {
    const x = by.get(a); if (!x) continue;
    if (isGate(x)) { if (p.start < x.by) problems.push({ kind: "gate", a: p.name, b: x.name, line: p.line, text: `${p.name} is planned to start ${dayText(p.start, false)}, before ${x.name} is due (${dayText(x.by, false)})` }); }
    else if (type === "SS") { if (p.start < x.start || workdays(p.start - 1) - workdays(x.start - 1) < lag) problems.push({ kind: "order", a: p.name, b: x.name, line: p.line, text: `${p.name} is planned to start ${dayText(p.start, false)}, before ${x.name} starts (${dayText(x.start, false)})${waits(lag)}` }); }
    else if (type === "SF") { if (p.finish < x.start || workdays(p.finish) - workdays(x.start - 1) < lag) problems.push({ kind: "order", a: p.name, b: x.name, line: p.line, text: `${p.name} is planned to finish ${dayText(p.finish, false)}, before ${x.name} starts` }); }
    else if (type === "FF") { if (p.finish < x.finish || workdays(p.finish) - workdays(x.finish) < lag) problems.push({ kind: "order", a: p.name, b: x.name, line: p.line, text: `${p.name} is planned to finish ${dayText(p.finish, false)}, before ${x.name} finishes (${dayText(x.finish, false)})${waits(lag)}` }); }
    else if (p.start <= x.finish || workdays(p.start - 1) - workdays(x.finish) < lag) problems.push({ kind: "order", a: p.name, b: x.name, line: p.line, text: `${p.name} is planned to start ${dayText(p.start, false)}, before ${x.name} finishes (${dayText(x.finish, false)})${waits(lag)}` });
  }
  // due dates (finish no later than): a package planned to finish after its due day has negative float, said plainly
  for (const p of packages) if (p.due !== null && p.due !== undefined && p.finish > p.due) problems.push({ kind: "due", a: p.name, b: null, line: p.line, text: `${p.name} finishes ${dayText(p.finish, false)}, ${workdays(p.finish) - workdays(p.due)} working days after it is due (${dayText(p.due, false)})` });
  return { first, last, days: last - first + 1, rows, gates, by, problems, holidays: holidays(), week: WEEK, risks: (asm.risks || []).filter(r => r.on), drivers: asm.drivers || [] };
}

// where a package stands on a day. By the plan: not started, in progress, done. By what really happened (started and
// finished, as recorded): the same, and "late" when the plan had it done and it is not, "held" when a gate it waits
// for has not passed. Done is worked out, never stored: a package is done when it finished and so did all it follows.
export function standing(pl, name, day, real) {
  const p = pl.by.get(name); if (!p) return "not started";
  if (p.what !== undefined) return real ? (p.passed ? "passed" : day > p.by ? "late" : "open") : day >= p.by ? "passed" : "open";
  if (!real) return day < p.start ? "not started" : day > p.finish ? "done" : "in progress";
  // ready: what it waits for has finished (or passed); for start to start, only started; finish to finish does not hold the start
  const links = p.links || p.after.map(name => ({ name, type: "FS" })), before = links.map(l => standing(pl, l.name, day, true));
  const began = name => { const q = pl.by.get(name); return q && (q.what !== undefined ? q.passed : q.started !== null && q.started <= day); };
  const ready = links.every((l, i) => l.type === "FF" || (l.type === "SS" ? began(l.name) : before[i] === "done" || before[i] === "passed"));
  if (p.finished !== null && p.finished <= day) return ready ? "done" : "done out of order";
  if (p.started !== null && p.started <= day) return day > p.finish ? "late" : "in progress";
  if (!ready && day >= p.start && before.some(s => s === "open" || s === "late")) return "held";
  return day > p.start ? "late" : "not started";
}

// a package's workspace: a box round each thing it installs, with room to work. boxOf gives a component's box
// ({ min: [x, y, z], max: [x, y, z] }) as it stands in the assembly, or null. Things far apart stay separate boxes,
// so a crew on the roof is not in the way of one on the ground.
export function workspace(p, boxOf) {
  const out = [];
  for (const c of p.installs) { const b = boxOf(c); if (b) out.push({ min: b.min.map(v => v - p.room), max: b.max.map(v => v + p.room) }); }
  return out;
}
const volume = b => b.max.reduce((s, v, i) => s * Math.max(0, v - b.min[i]), 1);
const meet = (a, b) => ({ min: a.min.map((v, i) => Math.max(v, b.min[i])), max: a.max.map((v, i) => Math.min(v, b.max[i])) });
const around = list => ({ min: [0, 1, 2].map(i => Math.min(...list.map(b => b.min[i]))), max: [0, 1, 2].map(i => Math.max(...list.map(b => b.max[i]))) });

// workspace clashes: every pair of packages planned for the same days is compared; a pair clashes when the space they
// share is at least a tenth of the smaller one's workspace. The answer names how many pairs were compared, so
// "none" can be told from "not looked at".
export function clashes(pl, boxOf, share = 0.1) {
  const spaces = new Map(pl.rows.map(p => [p.name, workspace(p, boxOf)])), found = []; let compared = 0, unplaced = 0;
  for (const p of pl.rows) if (!spaces.get(p.name).length) unplaced++;
  for (let i = 0; i < pl.rows.length; i++) for (let j = i + 1; j < pl.rows.length; j++) {
    const a = pl.rows[i], b = pl.rows[j], from = Math.max(a.start, b.start), to = Math.min(a.finish, b.finish);
    if (from > to) continue;                     // not at the same time
    const sa = spaces.get(a.name), sb = spaces.get(b.name); if (!sa.length || !sb.length) continue;
    compared++;
    const shared = sa.flatMap(x => sb.map(y => meet(x, y))).filter(m => volume(m) > 0); if (!shared.length) continue;
    const total = list => list.reduce((s, x) => s + volume(x), 0), part = Math.min(1, total(shared) / Math.max(1, Math.min(total(sa), total(sb))));
    if (part >= share) found.push({ a: a.name, b: b.name, from, to, days: to - from + 1, share: part, box: around(shared), line: b.line, sameArea: a.area === b.area });
  }
  found.sort((x, y) => y.share * y.days - x.share * x.days);
  return { found, compared, unplaced, spaces };
}

// ---- reading a schedule from Primavera P6: an XER file, or a CSV exported from it (or from anything with these columns)
// gives [{ id, name, start, finish, started, finished }] with days counted as above, null where the file has none
const dateOf = s => {
  s = String(s || "").trim(); if (!s) return null;
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s); if (m) return Math.round(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86400000);
  m = /^(\d{1,2})[-\/ ]([A-Za-z]{3})[A-Za-z]*[-\/ ](\d{2,4})/.exec(s);   // 01-Mar-27, P6's usual way
  if (m) { const mo = "janfebmaraprmayjunjulaugsepoctnovdec".indexOf(m[2].toLowerCase()) / 3; if (mo >= 0 && Number.isInteger(mo)) return Math.round(Date.UTC(+m[3] < 100 ? 2000 + +m[3] : +m[3], mo, +m[1]) / 86400000); }
  m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(s); if (m) return Math.round(Date.UTC(+m[3], +m[1] - 1, +m[2]) / 86400000);   // US month first, as P6 exports in North America
  return null;
};
export function readXER(text) {
  // the tables wanted: activities, the links between them, and the WBS nodes they sit in (for their work area)
  const tables = {}; let table = null, fields = null;
  for (const line of text.split(/\r?\n/)) {
    const cells = line.split("\t");
    if (cells[0] === "%T") { table = cells[1]; fields = null; tables[table] = tables[table] || []; }
    else if (cells[0] === "%F" && table) fields = cells.slice(1);
    else if (cells[0] === "%R" && table && fields) tables[table].push(Object.fromEntries(fields.map((f, i) => [f, cells[i + 1]])));
  }
  const wbs = new Map((tables.PROJWBS || []).filter(w => w.proj_node_flag !== "Y").map(w => [w.wbs_id, w.wbs_name || w.wbs_short_name || ""]));
  const code = new Map((tables.TASK || []).map(r => [r.task_id, r.task_code || ""])), TYPES = { PR_FS: "FS", PR_SS: "SS", PR_FF: "FF", PR_SF: "SF" };
  const links = new Map(); for (const p of tables.TASKPRED || []) { const k = code.get(p.task_id), from = code.get(p.pred_task_id); if (!k || !from) continue; if (!links.has(k)) links.set(k, []); links.get(k).push({ id: from, type: TYPES[p.pred_type] || "FS", lag: Math.round((+p.lag_hr_cnt || 0) / 8) }); }
  return (tables.TASK || []).map(r => ({ id: r.task_code || "", name: r.task_name || "", area: wbs.get(r.wbs_id) || "", milestone: /Mile/.test(r.task_type || ""), start: dateOf(r.target_start_date || r.early_start_date), finish: dateOf(r.target_end_date || r.early_end_date), started: dateOf(r.act_start_date), finished: dateOf(r.act_end_date), after: links.get(r.task_code) || [] }));
}
export function readCSV(text) {
  const rows = []; let row = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') quoted = false; else cell += c; }
    else if (c === '"') quoted = true; else if (c === "," || c === ";" || c === "\t") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cell); cell = ""; if (row.some(x => x.trim())) rows.push(row); row = []; }
    else cell += c;
  }
  row.push(cell); if (row.some(x => x.trim())) rows.push(row);
  if (rows.length < 2) return [];
  const head = rows[0].map(h => h.replace(/^﻿/, "").trim().toLowerCase()), col = (...names) => head.findIndex(h => names.some(n => h === n || h.replace(/[^a-z]/g, "") === n.replace(/[^a-z]/g, "")));
  const id = col("activity id", "task_code", "id", "package"), name = col("activity name", "task_name", "name"), s = col("start", "planned start", "target_start_date", "early start"), f = col("finish", "planned finish", "target_end_date", "early finish"), as = col("actual start", "act_start_date", "started"), af = col("actual finish", "act_end_date", "finished");
  return rows.slice(1).map(r => ({ id: id >= 0 ? r[id].trim() : "", name: name >= 0 ? r[name].trim() : "", start: s >= 0 ? dateOf(r[s]) : null, finish: f >= 0 ? dateOf(r[f]) : null, started: as >= 0 ? dateOf(r[as]) : null, finished: af >= 0 ? dateOf(r[af]) : null }));
}
// match what a file holds to the model's packages (by activity id, or by a name that is, or holds, the package's)
// and say what would change; nothing is changed here
export function matchUp(pl, activities) {
  const plain = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), changes = [], unmatched = [];
  for (const a of activities) {
    const p = pl.rows.find(r => plain(r.name) === plain(a.id)) || pl.rows.find(r => plain(r.name) === plain(a.name)) || pl.rows.find(r => plain(a.name).includes(plain(r.name)));
    if (!p || a.start === null || a.finish === null) { unmatched.push(a); continue; }
    changes.push({ activity: a, name: p.name, line: p.line, start: a.start, finish: a.finish, started: a.started, finished: a.finished, moved: a.start !== p.start || a.finish !== p.finish || a.started !== p.started || a.finished !== p.finished });
  }
  return { changes, unmatched };
}

// ---- ACE's morning question: which open constraints, cleared today, release the most work? A package is held by the
// open constraints it waits for, directly or through packages before it that have not finished. Clearing a constraint
// releases the packages held by it alone; some release nothing alone, and are shown with the partner they need.
export function heldBy(pl, day) {
  const held = new Map(), open = g => !g.passed, memo = new Map();
  const gatesOf = name => {
    if (memo.has(name)) return memo.get(name); memo.set(name, new Set());
    const p = pl.by.get(name), out = new Set(); if (!p) return out;
    if (p.what !== undefined) { if (open(p)) out.add(p.name); memo.set(name, out); return out; }
    if (p.finished !== null && p.finished <= day) { memo.set(name, out); return out; }   // finished: holds nothing back
    for (const l of p.links || p.after.map(n => ({ name: n }))) for (const g of gatesOf(l.name)) out.add(g);
    memo.set(name, out); return out;
  };
  for (const p of pl.rows) if (!(p.finished !== null && p.finished <= day)) held.set(p.name, gatesOf(p.name));
  return held;
}
export function morning(pl, day) {
  const held = heldBy(pl, day), rows = [];
  for (const g of pl.gates.filter(g => !g.passed)) {
    const alone = pl.rows.filter(p => held.has(p.name) && held.get(p.name).size === 1 && held.get(p.name).has(g.name));
    const pairs = new Map();
    for (const p of pl.rows) { const h = held.get(p.name); if (!h || h.size !== 2 || !h.has(g.name)) continue; const other = [...h].find(x => x !== g.name); pairs.set(other, (pairs.get(other) || []).concat(p)); }
    const best = [...pairs].map(([other, list]) => ({ other, days: list.reduce((s, p) => s + p.days, 0), packages: list.map(p => p.name) })).sort((a, b) => b.days - a.days)[0] || null;
    rows.push({ name: g.name, what: g.what, kind: g.kind || "constraint", by: g.by, late: day > g.by, days: alone.reduce((s, p) => s + p.days, 0), packages: alone.map(p => p.name), partner: best, line: g.line });
  }
  return rows.sort((a, b) => b.days - a.days || (b.partner ? b.partner.days : 0) - (a.partner ? a.partner.days : 0) || a.by - b.by);
}

// ---- the plan as a distribution (ACE): each package's length drawn from fastest, likely (as planned) and slowest
// working days, many times over; each run walks the links forward, so a slow package pushes what waits for it. The
// finish becomes a spread: P50 and P80 are the days by which half and four in five of the runs have finished.
import { totalWith } from "./estimate.js";
// FMC: the full Monte Carlo. Each run draws every package's length (and every driver once, and every risk once),
// works the plan forward, and, given the estimate, costs that same run: crews paid for the days they took, rates and
// allowances drawn from their ranges, markups on top, and the cost of each risk that fired in that run. So time and
// cost come from one set of draws, as they happen on site: a run that slips also costs more.
export function forecast(pl, runs = 2000, seed = 1, e = null) {
  if (pl.holidays) setHolidays(pl.holidays, pl.week);   // in a worker, the calendar comes with the plan
  let s = seed >>> 0; const random = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const tri = (a, m, b) => { if (b <= a) return m; const u = random(), c = (m - a) / (b - a); return u < c ? a + Math.sqrt(u * (b - a) * (m - a)) : b - Math.sqrt((1 - u) * (b - a) * (b - m)); };
  const rows = pl.rows, assumed = rows.filter(p => p.fastest === null || p.fastest === undefined || p.slowest === null || p.slowest === undefined).length;
  const range = p => [p.fastest || Math.max(1, Math.round(p.days * 0.9)), p.days, p.slowest || Math.max(p.days, Math.round(p.days * 1.4))];
  const finishes = [], critical = new Map(rows.map(p => [p.name, 0])), costs = [], pairs = [];
  // every driver and every risk, schedule's and estimate's alike, drawn once a run
  const drivers = e ? [...new Set([...(pl.drivers || []), ...(e.drivers || [])])] : (pl.drivers || []), risks = e ? [...new Set([...(pl.risks || []), ...(e.risks || [])])] : (pl.risks || []);
  const ranged = e ? e.rows.map((x, i) => [i, x]).filter(([, x]) => x.low < x.high) : [], lineRange = e ? e.lines.filter(l => l.kind === "allowance" && l.low < l.high) : [];
  for (let r = 0; r < runs; r++) {
    const start = new Map(), finish = new Map(), msAll = drivers.map(d => (d.chance ?? 1) >= 1 || random() < d.chance ? tri(...d.stretch) : 1);   // each driver once a run, for all it acts on
    const ms = (pl.drivers || []).map(d => msAll[drivers.indexOf(d)]);
    const fired = risks.map(k => random() < k.chance), share = risks.map(() => random());   // whether each risk happens this run, and where in its range
    for (const p of rows) {
      const [a, m, b] = range(p);
      // a risk on this package that fires adds its days (an opportunity takes them off), drawn evenly between low and high
      let extra = 0; risks.forEach((k, i) => { if (k.on === p.name && fired[i] && k.days) extra += (k.saves ? -1 : 1) * (k.days[0] + share[i] * (k.days[1] - k.days[0])); });
      const stretch = (pl.drivers || []).reduce((x, d, i) => x * (!d.on || d.on.includes(p.name) ? ms[i] : 1), 1);
      const len = Math.max(1, Math.round(tri(a, m, b) * stretch + extra));
      let st = workdays(p.start - 1) + 1;   // no earlier than planned
      for (const l of p.links || p.after.map(n => ({ name: n, type: "FS", lag: 0 }))) {
        const q = pl.by.get(l.name); if (!q) continue;
        if (q.what !== undefined) { st = Math.max(st, workdays(q.by)); continue; }
        if (!finish.has(q.name)) continue;
        if (l.type === "SS") st = Math.max(st, start.get(q.name) + (l.lag || 0));
        else if (l.type === "FF") st = Math.max(st, finish.get(q.name) + (l.lag || 0) - len + 1);
        else if (l.type === "SF") st = Math.max(st, start.get(q.name) + (l.lag || 0) - len + 1);
        else st = Math.max(st, finish.get(q.name) + 1 + (l.lag || 0));
      }
      start.set(p.name, st); finish.set(p.name, st + len - 1);
    }
    let end = -Infinity, last = null; for (const p of rows) if (finish.get(p.name) > end) { end = finish.get(p.name); last = p.name; }
    finishes.push(end); if (last) critical.set(last, critical.get(last) + 1);
    if (e) {
      // this run's cost: a crew's hours go with the days its package took this run; other work and rates by their ranges
      const took = new Map(rows.map(p => [p.name, (finish.get(p.name) - start.get(p.name) + 1) / p.days]));
      const pickRow = new Map(ranged.map(([i, x]) => [i, tri(x.low, x.rate, x.high)])), pickLine = new Map(lineRange.map(l => [l, tri(l.low, l.amount, l.high)]));
      const stretch = (name, row) => row.labour ? (took.get(name) || 1) : drivers.reduce((m, d, i) => m * (!d.on || d.on.includes(name) ? msAll[i] : 1), 1);
      let c = totalWith(e, (kind, i, x) => kind === "row" ? (pickRow.has(i) ? pickRow.get(i) : x.rate) : (pickLine.has(x) ? pickLine.get(x) : x.amount), stretch, l => l.low < l.high ? tri(l.low, l.percent, l.high) : l.percent);
      risks.forEach((k, i) => { if (fired[i] && k.cost && (k.cost[0] || k.cost[1])) c += (k.saves ? -1 : 1) * (k.cost[0] + share[i] * (k.cost[1] - k.cost[0])); });
      costs.push(c); pairs.push([end, c]);
    }
  }
  finishes.sort((a, b) => a - b);
  const at = q => workDayAt(finishes[Math.min(finishes.length - 1, Math.floor(q * finishes.length))]), planned = Math.max(...rows.map(p => p.finish));
  const onTime = finishes.filter(f => workDayAt(f) <= planned).length / finishes.length;
  const spread = new Map(); for (const f of finishes) { const d = workDayAt(f); spread.set(d, (spread.get(d) || 0) + 1); }
  let cost = null;
  if (e && costs.length) {
    const sorted = costs.slice().sort((a, b) => a - b), q = x => sorted[Math.min(sorted.length - 1, Math.floor(x * sorted.length))], p80d = finishes[Math.min(finishes.length - 1, Math.floor(0.8 * finishes.length))], p80c = q(0.8);
    // how far time and cost move together (Pearson), and how often both come in at or under their own P80
    const mx = pairs.reduce((s, p) => s + p[0], 0) / pairs.length, my = pairs.reduce((s, p) => s + p[1], 0) / pairs.length;
    let sxy = 0, sxx = 0, syy = 0; for (const [x, y] of pairs) { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; syy += (y - my) ** 2; }
    cost = { p10: q(0.1), p50: q(0.5), p80: p80c, p90: q(0.9), mean: my, contingency: p80c - q(0.5), together: sxx && syy ? sxy / Math.sqrt(sxx * syy) : 0, both80: pairs.filter(([x, y]) => x <= p80d && y <= p80c).length / pairs.length };
  }
  return { runs, p10: at(0.1), p50: at(0.5), p80: at(0.8), p90: at(0.9), planned, onTime, spread: [...spread].sort((a, b) => a[0] - b[0]), assumed, cost };
}
