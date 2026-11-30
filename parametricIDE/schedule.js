// The schedule: work packages and gates read off an assembly (the words package and gate). What stands where on a
// day, which packages are critical, what is out of order, and where two crews are planned into the same place at the
// same time. Days are counted from 1 January 1970, as Sprout's dates are. Nothing here touches the page.

// the two formats made once: toLocaleDateString builds a new formatter on every call, which a Gantt of hundreds of
// rows, each with its dates in a table and a tooltip, felt as a tenth of a second a redraw
const DAY_FMT = [false, true].map(year => new Intl.DateTimeFormat("en-CA", { day: "numeric", month: "short", ...(year ? { year: "numeric" } : {}), timeZone: "UTC" }));
export const dayText = (d, year = true) => DAY_FMT[year ? 1 : 0].format(new Date(d * 86400000));
export const dayISO = d => new Date(d * 86400000).toISOString().slice(0, 10);
// a day that is not on the calendar (2027-02-30) is not a day: null, rather than quietly the 2nd of March
export const isoDay = s => { const m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(String(s).trim()); if (!m) return null; const t = Date.UTC(+m[1], +m[2] - 1, +m[3]), back = new Date(t); return back.getUTCMonth() === +m[2] - 1 && back.getUTCDate() === +m[3] ? Math.round(t / 86400000) : null; };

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
// the holidays on or before d, by halving: a calendar of many years' holidays is counted in a few steps, not one by one
const holidaysTo = d => { let lo = 0, hi = HOLIDAYS.length; while (lo < hi) { const m = (lo + hi) >> 1; if (HOLIDAYS[m] <= d) lo = m + 1; else hi = m; } return lo; };
export const workdays = d => HOLIDAYS.length ? weekdays(d) - holidaysTo(d) : weekdays(d);
// the day of the n-th working day (the inverse of workdays): the first day whose count reaches n, found by halving
// between a day before it (the weeks alone, less a week) and one after it (as many more weeks as there are holidays)
export const workDayAt = n => {
  const per = Math.min(7, WEEK); let lo = Math.floor(n / per) * 7 - 7, hi = lo + 21 + Math.ceil(HOLIDAYS.length / per) * 7;
  while (workdays(hi) < n) hi += 7 + hi - lo;   // never expected; keeps it right for any n
  while (lo < hi) { const m = Math.floor((lo + hi) / 2); if (workdays(m) < n) lo = m + 1; else hi = m; }
  return lo;
};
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
  // by the kind of link: finish to start, it must end before the follower's latest start (less any wait); start to
  // start, it must start by then, so it may end its own length later; finish to finish, it ends by the follower's end.
  // A due day (finish no later than) caps it too, as P6 takes a constraint: work planned past its due day, and all
  // that leads to it, has negative float, a measure of how late it is rather than a flat zero
  const latest = new Map(), end = workdays(last), lateFinish = p => latest.has(p.name) ? latest.get(p.name) : end;
  const cap = p => p.due !== null && p.due !== undefined ? Math.min(end, workdays(p.due)) : end;
  const worked = p => Math.min(cap(p), ...followers.get(p.name).map(({ q, type, lag }) => type === "SS" ? lateFinish(q) - length(q) - lag + length(p) : type === "FF" ? lateFinish(q) - lag : type === "SF" ? lateFinish(q) - lag + length(p) - 1 : lateFinish(q) - length(q) - lag));
  // worked backwards from the end, each after all that follows it, with a stack of its own rather than recursion, so
  // a chain thousands of packages long never runs out of stack; a loop (the bridge lets a package come only after
  // ones made above it, so there should be none) is cut where it closes, taking the plan's last day there
  const seen = new Map();
  for (const root of packages) {
    if (seen.has(root.name)) continue;
    const stack = [[root, 0]]; seen.set(root.name, 1);
    while (stack.length) {
      const top = stack[stack.length - 1], fs = followers.get(top[0].name) || [];
      if (top[1] < fs.length) { const q = fs[top[1]++].q; if (!seen.has(q.name)) { seen.set(q.name, 1); stack.push([q, 0]); } continue; }
      stack.pop(); latest.set(top[0].name, worked(top[0])); seen.set(top[0].name, 2);
    }
  }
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
    // start to finish: it may finish no sooner than the day the other starts (and any wait after), as CPM has it
    else if (type === "SF") { if (p.finish < x.start || workdays(p.finish) - workdays(x.start) < lag) problems.push({ kind: "order", a: p.name, b: x.name, line: p.line, text: `${p.name} is planned to finish ${dayText(p.finish, false)}, before ${x.name} starts (${dayText(x.start, false)})${waits(lag)}` }); }
    else if (type === "FF") { if (p.finish < x.finish || workdays(p.finish) - workdays(x.finish) < lag) problems.push({ kind: "order", a: p.name, b: x.name, line: p.line, text: `${p.name} is planned to finish ${dayText(p.finish, false)}, before ${x.name} finishes (${dayText(x.finish, false)})${waits(lag)}` }); }
    else if (p.start <= x.finish || workdays(p.start - 1) - workdays(x.finish) < lag) problems.push({ kind: "order", a: p.name, b: x.name, line: p.line, text: `${p.name} is planned to start ${dayText(p.start, false)}, before ${x.name} finishes (${dayText(x.finish, false)})${waits(lag)}` });
  }
  // due dates (finish no later than): a package planned to finish after its due day has negative float, said plainly
  const plural = n => `${n} working day${n === 1 ? "" : "s"}`;
  for (const p of packages) if (p.due !== null && p.due !== undefined && p.finish > p.due) problems.push({ kind: "due", a: p.name, b: null, line: p.line, text: `${p.name} finishes ${dayText(p.finish, false)}, ${plural(workdays(p.finish) - workdays(p.due))} after it is due (${dayText(p.due, false)})` });
  // and no earlier than: dates typed before the package's own not-before day (CPM never plans one so)
  for (const p of packages) if (p.notBefore !== null && p.notBefore !== undefined && workdays(p.start - 1) < workdays(p.notBefore - 1)) problems.push({ kind: "not-before", a: p.name, b: null, line: p.line, text: `${p.name} is planned to start ${dayText(p.start, false)}, before its not-before day (${dayText(p.notBefore, false)})` });
  // P9: a schedule check, in the spirit of DCMA's fourteen points: what a scheduler would be asked about
  const hasSucc = new Set(packages.flatMap(p => linksOf(p).map(l => l.name))), checks = [];
  const openStart = rows.filter(r => !linksOf(r).length && !r.notBefore), openEnd = rows.filter(r => !hasSucc.has(r.name) && r.finish < last);
  const highFloat = rows.filter(r => r.slack > 44), longOnes = rows.filter(r => r.days > 44 && !r.milestone), lagged = packages.flatMap(p => linksOf(p).filter(l => l.lag > 0)), ss = packages.flatMap(p => linksOf(p).filter(l => l.type !== "FS"));
  const linkCount = packages.reduce((n, p) => n + linksOf(p).length, 0);
  const add = (name, list, limit, what) => checks.push({ name, count: list.length, share: rows.length ? list.length / rows.length : 0, ok: list.length / Math.max(1, rows.length) <= limit, what, items: list.slice(0, 8).map(x => x.name || x) });
  add("open starts", openStart.slice(1), 0.05, "work that follows nothing (beyond the first)");
  add("open ends", openEnd, 0.05, "work nothing follows, ending before the plan does");
  add("high float", highFloat, 0.05, "over 44 working days of float: is a link missing?");
  add("long work", longOnes, 0.05, "over 44 working days long: worth breaking up");
  checks.push({ name: "waits on links", count: lagged.length, share: linkCount ? lagged.length / linkCount : 0, ok: !linkCount || lagged.length / linkCount <= 0.05, what: "links with a wait (lags): fine for curing, a smell if many" });
  checks.push({ name: "other than finish to start", count: ss.length, share: linkCount ? ss.length / linkCount : 0, ok: !linkCount || ss.length / linkCount <= 0.1, what: "start to start, finish to finish and start to finish links" });
  checks.push({ name: "late against due", count: problems.filter(x => x.kind === "due").length, share: 0, ok: !problems.some(x => x.kind === "due"), what: "work planned to finish after its due day (negative float)" });
  const workingDays = workdays(last) - workdays(first - 1);
  return { first, last, days: last - first + 1, workingDays, checks, rows, gates, by, problems, holidays: holidays(), week: WEEK, risks: (asm.risks || []).filter(r => r.on), drivers: asm.drivers || [] };
}

// where a package stands on a day. By the plan: not started, in progress, done. By what really happened (started and
// finished, as recorded): the same, and "late" when the plan had it done and it is not, "held" when a gate it waits
// for has not passed. Done is worked out, never stored: a package is done when it finished and so did all it follows.
// As recorded, each answer leans on those of what it follows, so they are kept for the day asked (per plan): without
// that a plan of a few hundred linked packages asked each one's standing walked the same chains again and again.
const STOOD = new WeakMap();
export function standing(pl, name, day, real) {
  const p = pl.by.get(name); if (!p) return "not started";
  if (p.what !== undefined) return real ? (p.passed ? "passed" : day > p.by ? "late" : "open") : day >= p.by ? "passed" : "open";
  if (!real) return day < p.start ? "not started" : day > p.finish ? "done" : "in progress";
  let kept = STOOD.get(pl); if (!kept || kept.day !== day) STOOD.set(pl, kept = { day, by: new Map() });
  if (kept.by.has(name)) return kept.by.get(name);
  kept.by.set(name, "not started");   // a loop of links reads as not started where it closes
  const out = standingAsRecorded(pl, p, day); kept.by.set(name, out); return out;
}
function standingAsRecorded(pl, p, day) {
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
  // in order of start, each is compared only with those that start before it finishes: the rest cannot share a day
  // (the pair kept in the order the plan gives them, so a clash reads as it did when every pair was tried)
  const rank = new Map(pl.rows.map((p, i) => [p.name, i])), order = pl.rows.slice().sort((a, b) => a.start - b.start || rank.get(a.name) - rank.get(b.name));
  for (let i = 0; i < order.length; i++) for (let j = i + 1; j < order.length && order[j].start <= order[i].finish; j++) {
    const [a, b] = rank.get(order[i].name) < rank.get(order[j].name) ? [order[i], order[j]] : [order[j], order[i]], from = Math.max(a.start, b.start), to = Math.min(a.finish, b.finish);
    if (from > to) continue;                     // not at the same time
    const sa = spaces.get(a.name), sb = spaces.get(b.name); if (!sa.length || !sb.length) continue;
    compared++;
    const shared = sa.flatMap(x => sb.map(y => meet(x, y))).filter(m => volume(m) > 0); if (!shared.length) continue;
    const total = list => list.reduce((s, x) => s + volume(x), 0), part = Math.min(1, total(shared) / Math.max(1, Math.min(total(sa), total(sb))));
    if (part >= share) found.push({ a: a.name, b: b.name, from, to, days: to - from + 1, share: part, box: around(shared), line: b.line, sameArea: a.area === b.area });
  }
  found.sort((x, y) => y.share * y.days - x.share * x.days || rank.get(x.a) - rank.get(y.a) || rank.get(x.b) - rank.get(y.b));
  return { found, compared, unplaced, spaces };
}

// ---- reading a schedule from Primavera P6: an XER file, or a CSV exported from it (or from anything with these columns)
// gives [{ id, name, start, finish, started, finished }] with days counted as above, null where the file has none
// a day from its year, month and day, or null when there is no such day (31 April, month 13)
const ymd = (y, mo, d) => { const t = Date.UTC(y, mo, d), back = new Date(t); return back.getUTCMonth() === ((mo % 12) + 12) % 12 && back.getUTCDate() === d && mo >= 0 && mo < 12 ? Math.round(t / 86400000) : null; };
const dateIn = (s, dayFirst = false) => {
  s = String(s || "").trim(); if (!s) return null;
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s); if (m) return ymd(+m[1], +m[2] - 1, +m[3]);
  m = /^(\d{1,2})[-\/ ]([A-Za-z]{3})[A-Za-z]*[-\/ ,]+(\d{2,4})/.exec(s);   // 01-Mar-27, P6's usual way
  if (m) { const mo = "janfebmaraprmayjunjulaugsepoctnovdec".indexOf(m[2].toLowerCase()) / 3; if (mo >= 0 && Number.isInteger(mo)) return ymd(+m[3] < 100 ? 2000 + +m[3] : +m[3], mo, +m[1]); }
  m = /^([A-Za-z]{3})[A-Za-z]*[-\/ ](\d{1,2})[-\/ ,]+(\d{2,4})/.exec(s);   // Mar-01-27, or Mar 1, 2027, as some exports have it
  if (m) { const mo = "janfebmaraprmayjunjulaugsepoctnovdec".indexOf(m[1].toLowerCase()) / 3; if (mo >= 0 && Number.isInteger(mo)) return ymd(+m[3] < 100 ? 2000 + +m[3] : +m[3], mo, +m[2]); }
  // numbers with slashes: month first, as P6 exports in North America, unless the first cannot be a month (25/03/2027)
  m = /^(\d{1,2})[\/.](\d{1,2})[\/.](\d{2,4})/.exec(s); if (m) { const y = +m[3] < 100 ? 2000 + +m[3] : +m[3]; return +m[1] > 12 || dayFirst ? ymd(y, +m[2] - 1, +m[1]) : ymd(y, +m[1] - 1, +m[2]); }
  return null;
};
// the links a Predecessors cell holds, as written by toCSV ("first SS+2 second") or by P6 ("A1000, A1010: SS, A1020: FF 5d")
const dateOf = s => dateIn(s);
const TYPE_WORDS = new Set(["FS", "SS", "FF", "SF"]);
export function readLinks(cell) {
  const out = [], words = String(cell || "").split(/[\s,;]+/).map(w => w.replace(/:$/, "")).filter(Boolean);
  let afterType = false;
  for (const w of words) {
    const typed = /^(FS|SS|FF|SF)([+-]\d+(?:\.\d+)?)?d?$/i.exec(w);
    if (typed && out.length && TYPE_WORDS.has(typed[1].toUpperCase())) { const l = out[out.length - 1]; l.type = typed[1].toUpperCase(); if (typed[2]) l.lag = Math.round(+typed[2]); afterType = true; continue; }
    // a wait: 5d anywhere after a link, or a bare 5 right after its type
    const lag = (afterType ? /^([+-]?\d+(?:\.\d+)?)d?$/i : /^([+-]?\d+(?:\.\d+)?)d$/i).exec(w); afterType = false;
    if (lag && out.length) { out[out.length - 1].lag = Math.round(+lag[1]); continue; }
    out.push({ id: w, type: "FS", lag: 0 });
  }
  return out;
}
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
  // hours in a working day, by calendar: P6 keeps lengths and waits in hours, and a 10-hour-day calendar's 40 hours
  // are four days, not five (8 hours where the file says nothing)
  const dayHours = new Map((tables.CALENDAR || []).map(c => [c.clndr_id, +c.day_hr_cnt > 0 ? +c.day_hr_cnt : 8])), hoursOf = r => (r && dayHours.get(r.clndr_id)) || 8;
  const tasks = new Map((tables.TASK || []).map(r => [r.task_id, r])), TYPES = { PR_FS: "FS", PR_SS: "SS", PR_FF: "FF", PR_SF: "SF" };
  // a wait is counted on the calendar of the work it follows, as P6 counts it unless told otherwise
  const links = new Map(); for (const p of tables.TASKPRED || []) { const k = tasks.get(p.task_id), from = tasks.get(p.pred_task_id); if (!k || !from || !k.task_code || !from.task_code) continue; if (!links.has(k.task_code)) links.set(k.task_code, []); links.get(k.task_code).push({ id: from.task_code, type: TYPES[p.pred_type] || "FS", lag: Math.round((+p.lag_hr_cnt || 0) / hoursOf(from)) }); }
  // constraints: start on or after (or on) as not-before, finish on or before (or on) as a due day
  const constraint = (r, kinds) => [[r.cstr_type, r.cstr_date], [r.cstr_type2, r.cstr_date2]].map(([t, d]) => kinds.includes(t) ? dateOf(d) : null).find(d => d !== null) ?? null;
  return (tables.TASK || []).filter(r => !/^TT_(WBS|LOE)$/.test(r.task_type || "")).map(r => ({ id: r.task_code || "", name: r.task_name || "", area: wbs.get(r.wbs_id) || "", milestone: /Mile/.test(r.task_type || ""),
    days: +r.target_drtn_hr_cnt > 0 ? Math.max(1, Math.round(+r.target_drtn_hr_cnt / hoursOf(r))) : null,
    start: dateOf(r.target_start_date || r.early_start_date), finish: dateOf(r.target_end_date || r.early_end_date), started: dateOf(r.act_start_date), finished: dateOf(r.act_end_date),
    notBefore: constraint(r, ["CS_MSOA", "CS_MSO"]), due: constraint(r, ["CS_MEOB", "CS_MEO"]), after: links.get(r.task_code) || [] }));
}
export function readCSV(text) {
  // the separator is the one the header row uses most: a comma, a semicolon (as Europe's spreadsheets save) or a tab,
  // so a comma in an unquoted name in a semicolon file stays in the name
  const headLine = text.slice(0, (text.search(/\r?\n/) + 1 || text.length + 1) - 1), count = c => headLine.split(c).length - 1;
  const SEP = [",", ";", "\t"].sort((a, b) => count(b) - count(a))[0];
  const rows = []; let row = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') quoted = false; else cell += c; }
    else if (c === '"') quoted = true; else if (c === SEP) { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cell); cell = ""; if (row.some(x => x.trim())) rows.push(row); row = []; }
    else cell += c;
  }
  row.push(cell); if (row.some(x => x.trim())) rows.push(row);
  if (rows.length < 2) return [];
  const head = rows[0].map(h => h.replace(/^﻿/, "").trim().toLowerCase()), col = (...names) => head.findIndex(h => names.some(n => h === n || h.replace(/[^a-z]/g, "") === n.replace(/[^a-z]/g, "")));
  const id = col("activity id", "task_code", "id", "package"), name = col("activity name", "task_name", "name"), s = col("start", "planned start", "target_start_date", "early start"), f = col("finish", "planned finish", "target_end_date", "early finish"), as = col("actual start", "act_start_date", "started"), af = col("actual finish", "act_end_date", "finished");
  // and what it comes after, how long it is, and whether it is a milestone, when the file says (toCSV writes all three)
  const pred = col("predecessors", "predecessor", "predecessor list"), dur = col("original duration", "duration", "target_drtn_hr_cnt"), type = col("type", "activity type", "task_type");
  const cellOf = (r, k) => k >= 0 && r[k] !== undefined ? r[k].trim() : "";
  // numbered dates are month first (as P6 writes them in North America) unless any in the file starts with a day past
  // the twelfth: then the whole file is day first, so 03/04/2027 beside 25/03/2027 is the 3rd of April
  const dayFirst = rows.slice(1).some(r => [s, f, as, af].some(k => { const m = /^(\d{1,2})[\/.]\d{1,2}[\/.]\d{2,4}/.exec(cellOf(r, k)); return m && +m[1] > 12; }));
  const dateOf = v => dateIn(v, dayFirst);
  return rows.slice(1).map(r => ({ id: cellOf(r, id), name: cellOf(r, name), start: s >= 0 ? dateOf(r[s]) : null, finish: f >= 0 ? dateOf(r[f]) : null, started: as >= 0 ? dateOf(r[as]) : null, finished: af >= 0 ? dateOf(r[af]) : null,
    milestone: /mile/i.test(cellOf(r, type)), days: parseFloat(cellOf(r, dur)) > 0 ? Math.round(parseFloat(cellOf(r, dur))) : null, after: pred >= 0 ? readLinks(cellOf(r, pred)) : [] }));
}
// match what a file holds to the model's packages (by activity id, or by a name that is, or holds, the package's)
// and say what would change; nothing is changed here
export function matchUp(pl, activities) {
  const plain = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), changes = [], unmatched = [];
  // the names made plain once, not once for every activity read; a name held in another goes to the longest that fits
  // whole words (so "Roofing, east" is roofing, not a package called r), then to any that fits at all
  const named = new Map(); for (const r of pl.rows) { const k = plain(r.name); if (!named.has(k)) named.set(k, r); }
  const longest = [...named].sort((a, b) => b[0].length - a[0].length);
  const within = text => { if (!text) return null; const t = "-" + text + "-"; return (longest.find(([k]) => k && t.includes("-" + k + "-")) || longest.find(([k]) => k && text.includes(k)) || [])[1] || null; };
  for (const a of activities) {
    const id = plain(a.id), nm = plain(a.name), p = named.get(id) || named.get(nm) || within(nm);
    // a progress update may carry only what really happened: the planned dates stay as they are
    const started = a.started ?? null, finished = a.finished ?? null, actuals = started !== null || finished !== null;
    const start = a.start ?? (p && actuals ? p.start : null), finish = a.finish ?? (p && actuals ? p.finish : null);
    if (!p || start === null || finish === null) { unmatched.push(a); continue; }
    changes.push({ activity: a, name: p.name, line: p.line, computed: !!p.computed, start, finish, started, finished, moved: start !== p.start || finish !== p.finish || started !== p.started || finished !== p.finished });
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
// the plan compiled for the Monte Carlo runs, CPU and GPU alike: everything a run reads, in typed arrays indexed by
// row. Links as flat arrays (kind 0 FS, 1 SS, 2 FF, 3 SF, 4 a gate, its day in the lag), only to rows above.
export function compilePlan(pl, e = null) {
  const rows = pl.rows, n = rows.length;
  const index = new Map(rows.map((p, i) => [p.name, i]));
  const A = new Float64Array(n), M = new Float64Array(n), B = new Float64Array(n), S0 = new Int32Array(n);
  rows.forEach((p, i) => { A[i] = p.fastest || Math.max(1, Math.round(p.days * 0.9)); M[i] = p.days; B[i] = p.slowest || Math.max(p.days, Math.round(p.days * 1.4)); S0[i] = workdays(p.start - 1) + 1; });
  // links: for row i, linkFrom[i]..linkFrom[i+1] in the flat arrays; kind 0 FS, 1 SS, 2 FF, 3 SF, 4 a gate (its day in lag)
  const linkFrom = new Int32Array(n + 1), lq = [], lk = [], ll = [], KIND = { FS: 0, SS: 1, FF: 2, SF: 3 };
  rows.forEach((p, i) => {
    linkFrom[i] = lq.length;
    for (const l of p.links || p.after.map(nm => ({ name: nm, type: "FS", lag: 0 }))) {
      const q = pl.by.get(l.name); if (!q) continue;
      if (q.what !== undefined) { lq.push(-1); lk.push(4); ll.push(workdays(q.by)); continue; }
      const j = index.get(q.name); if (j === undefined || j >= i) continue;   // only what is worked out above it
      lq.push(j); lk.push(KIND[l.type] ?? 0); ll.push(l.lag || 0);
    }
  });
  linkFrom[n] = lq.length; const LQ = Int32Array.from(lq), LK = Int8Array.from(lk), LL = Float64Array.from(ll);
  // every driver and every risk, schedule's and estimate's alike, drawn once a run
  const drivers = e ? [...new Set([...(pl.drivers || []), ...(e.drivers || [])])] : (pl.drivers || []), risks = e ? [...new Set([...(pl.risks || []), ...(e.risks || [])])] : (pl.risks || []);
  const schedDrivers = (pl.drivers || []).map(d => drivers.indexOf(d));
  // which rows each schedule driver stretches (all of them when it names none)
  const drows = schedDrivers.map(di => { const d = drivers[di]; return d.on ? Int32Array.from(d.on.map(nm => index.get(nm)).filter(x => x !== undefined)) : null; });
  // the risks on each row, as risk indices
  const riskRows = risks.map(k => k.on ? (index.get(k.on) ?? -1) : -1), rowRisks = Array.from({ length: n }, () => []);
  riskRows.forEach((r, k) => { if (r >= 0 && risks[k].days) rowRisks[r].push(k); });
  return { n, index, A, M, B, S0, linkFrom, LQ, LK, LL, drivers, risks, schedDrivers, drows, rowRisks };
}
// FMC: the full Monte Carlo. Each run draws every package's length (and every driver once, and every risk once),
// works the plan forward, and, given the estimate, costs that same run: crews paid for the days they took, rates and
// allowances drawn from their ranges, markups on top, and the cost of each risk that fired in that run. So time and
// cost come from one set of draws, as they happen on site: a run that slips also costs more.
// the plan as the forecast reads it, and no more: what goes to the worker (copied across), so the copy is small and
// never trips on anything the page has hung on the plan. Drivers and risks go as the same objects, so the estimate
// sent beside it still shares them.
export function forecastInput(pl) {
  const rows = pl.rows.map(p => ({ name: p.name, start: p.start, finish: p.finish, days: p.days, fastest: p.fastest ?? null, slowest: p.slowest ?? null, links: p.links || p.after.map(name => ({ name, type: "FS", lag: 0 })), after: p.after || [] }));
  const gates = pl.gates.map(g => ({ name: g.name, what: g.what, by: g.by, passed: g.passed }));
  return { first: pl.first, last: pl.last, rows, gates, by: new Map([...rows, ...gates].map(x => [x.name, x])), drivers: pl.drivers || [], risks: pl.risks || [], holidays: pl.holidays || [], week: pl.week || 5 };
}
export function forecast(pl, runs = 2000, seed = 1, e = null, keep = false) {
  if (pl.holidays) setHolidays(pl.holidays, pl.week);   // in a worker, the calendar comes with the plan
  let s = seed >>> 0; const random = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const tri = (a, m, b) => { if (b <= a) return m; const u = random(), c = (m - a) / (b - a); return u < c ? a + Math.sqrt(u * (b - a) * (m - a)) : b - Math.sqrt((1 - u) * (b - a) * (b - m)); };
  const rows = pl.rows, n = rows.length, assumed = rows.filter(p => p.fastest === null || p.fastest === undefined || p.slowest === null || p.slowest === undefined).length;
  const P = compilePlan(pl, e), { index, A, M, B, S0, linkFrom, LQ, LK, LL, drivers, risks, schedDrivers, drows, rowRisks } = P;
  const C = e ? compileEstimate(e, drivers, index) : null;
  const finishes = new Float64Array(runs), critical = new Int32Array(n), costs = e ? new Float64Array(runs) : null;
  const st = new Float64Array(n), fi = new Float64Array(n), stretch = new Float64Array(n), msAll = new Float64Array(drivers.length), fired = new Uint8Array(risks.length), share = new Float64Array(risks.length);
  for (let r = 0; r < runs; r++) {
    for (let k = 0; k < drivers.length; k++) { const d = drivers[k]; msAll[k] = (d.chance ?? 1) >= 1 || random() < d.chance ? tri(d.stretch[0], d.stretch[1], d.stretch[2]) : 1; }
    for (let k = 0; k < risks.length; k++) fired[k] = random() < risks[k].chance ? 1 : 0;
    for (let k = 0; k < risks.length; k++) share[k] = random();
    stretch.fill(1);
    for (let k = 0; k < schedDrivers.length; k++) { const m = msAll[schedDrivers[k]], on = drows[k]; if (m === 1) continue; if (!on) for (let i = 0; i < n; i++) stretch[i] *= m; else for (let x = 0; x < on.length; x++) stretch[on[x]] *= m; }
    let end = -Infinity, last = -1;
    for (let i = 0; i < n; i++) {
      // a risk on this package that fires adds its days (an opportunity takes them off), drawn evenly between low and high
      let extra = 0; const rr = rowRisks[i]; for (let x = 0; x < rr.length; x++) { const k = rr[x]; if (fired[k]) { const kk = risks[k]; extra += (kk.saves ? -1 : 1) * (kk.days[0] + share[k] * (kk.days[1] - kk.days[0])); } }
      const len = Math.max(1, Math.round(tri(A[i], M[i], B[i]) * stretch[i] + extra));
      let sv = S0[i];   // no earlier than planned
      for (let x = linkFrom[i], to = linkFrom[i + 1]; x < to; x++) {
        const q = LQ[x], k = LK[x], lag = LL[x];
        if (k === 4) { if (lag > sv) sv = lag; continue; }
        const v = k === 1 ? st[q] + lag : k === 2 ? fi[q] + lag - len + 1 : k === 3 ? st[q] + lag - len + 1 : fi[q] + 1 + lag;
        if (v > sv) sv = v;
      }
      st[i] = sv; fi[i] = sv + len - 1;
      if (fi[i] > end) { end = fi[i]; last = i; }
    }
    finishes[r] = end; if (last >= 0) critical[last]++;
    if (C) {
      let c = C.sample(random, tri, msAll, i => (fi[i] - st[i] + 1) / M[i]);
      for (let k = 0; k < risks.length; k++) { const kk = risks[k]; if (fired[k] && kk.cost && (kk.cost[0] || kk.cost[1])) c += (kk.saves ? -1 : 1) * (kk.cost[0] + share[k] * (kk.cost[1] - kk.cost[0])); }
      costs[r] = c;
    }
  }
  const sortedF = Float64Array.from(finishes).sort();
  const at = q => workDayAt(sortedF[Math.min(runs - 1, Math.floor(q * runs))]), planned = Math.max(...rows.map(p => p.finish));
  const plannedWD = workdays(planned);
  let onTimeN = 0; const spread = new Map();
  for (let r = 0; r < runs; r++) { if (sortedF[r] <= plannedWD) onTimeN++; }
  // the spread of finish days: one workDayAt per distinct finish, not per run
  for (let r = 0; r < runs;) { let k = r; while (k < runs && sortedF[k] === sortedF[r]) k++; spread.set(workDayAt(sortedF[r]), k - r); r = k; }
  let cost = null;
  if (C) {
    const sorted = Float64Array.from(costs).sort(), q = x => sorted[Math.min(runs - 1, Math.floor(x * runs))], p80d = sortedF[Math.min(runs - 1, Math.floor(0.8 * runs))], p80c = q(0.8);
    // how far time and cost move together (Pearson), and how often both come in at or under their own P80
    let mx = 0, my = 0; for (let r = 0; r < runs; r++) { mx += finishes[r]; my += costs[r]; } mx /= runs; my /= runs;
    let sxy = 0, sxx = 0, syy = 0, both = 0; for (let r = 0; r < runs; r++) { const dx = finishes[r] - mx, dy = costs[r] - my; sxy += dx * dy; sxx += dx * dx; syy += dy * dy; if (finishes[r] <= p80d && costs[r] <= p80c) both++; }
    cost = { p10: q(0.1), p50: q(0.5), p80: p80c, p90: q(0.9), mean: my, contingency: p80c - q(0.5), together: sxx && syy ? sxy / Math.sqrt(sxx * syy) : 0, both80: both / runs };
  }
  // keep: every run's finish (as a day) and cost, and how often each package ended the plan, for charts
  let samples = null;
  if (keep) { const memo = new Map(), dayOf = w => memo.has(w) ? memo.get(w) : (memo.set(w, workDayAt(w)), memo.get(w)); samples = { finish: Array.from(finishes, dayOf), cost: costs ? Array.from(costs) : null, last: rows.map((p, i) => [p.name, critical[i]]).filter(x => x[1]).sort((a, b) => b[1] - a[1]) }; }
  return { runs, p10: at(0.1), p50: at(0.5), p80: at(0.8), p90: at(0.9), planned, onTime: onTimeN / runs, spread: [...spread].sort((a, b) => a[0] - b[0]), assumed, cost, samples };
}
// the estimate compiled for the forecast's runs: one pass over typed arrays a run, drawing in the same order as before
// (ranged rows in order, then ranged allowances, then each markup's percent as the lines are walked, then the risks)
function compileEstimate(e, drivers, index) {
  const rows = e.rows, n = rows.length, q = new Float64Array(n), rate = new Float64Array(n), lo = new Float64Array(n), hi = new Float64Array(n), work = new Uint8Array(n), labour = new Int32Array(n).fill(-1);
  rows.forEach((x, i) => { q[i] = x.quantity; rate[i] = x.rate; lo[i] = x.low; hi[i] = x.high; work[i] = x.kind === "work" ? 1 : 0; if (x.labour) labour[i] = index.get(x.pkg) ?? -1; });
  const ranged = []; for (let i = 0; i < n; i++) if (lo[i] < hi[i]) ranged.push(i);
  const R = Int32Array.from(ranged), val = new Float64Array(n);
  // the drivers that stretch each work row that is not a crew's (a crew's hours go with the days its package took)
  const workDrivers = rows.map(x => x.kind === "work" && !x.labour ? drivers.map((d, k) => !d.on || d.on.includes(x.pkg || x.name) ? k : -1).filter(k => k >= 0) : null);
  const lines = e.lines, lineRanged = lines.map(l => l.kind === "allowance" && l.low < l.high);
  return {
    sample(random, tri, ms, took) {
      val.set(rate);
      for (let x = 0; x < R.length; x++) { const i = R[x]; val[i] = tri(lo[i], rate[i], hi[i]); }
      const lineVal = lines.map((l, k) => lineRanged[k] ? tri(l.low, l.amount, l.high) : l.amount);
      let running = 0;
      for (let i = 0; i < n; i++) {
        let v = q[i] * val[i];
        if (work[i]) { if (labour[i] >= 0) v *= took(labour[i]); else { const wd = workDrivers[i]; for (let k = 0; k < wd.length; k++) v *= ms[wd[k]]; } }
        running += v;
      }
      for (let k = 0; k < lines.length; k++) { const l = lines[k]; running += l.kind === "allowance" ? lineVal[k] : running * (l.low < l.high ? tri(l.low, l.percent, l.high) : l.percent) / 100; }
      return running;
    },
  };
}

// P6, P10: crews over their limit, day by day, and levelling them: each activity of a crew with a limit, in order of
// its start, moved to the first working day from which the crew has room for it every day it takes. Gives the
// activities to move and to when (a no-earlier-than day); work with typed dates is reported, not moved.
export function crewLoad(pl, limits) {
  const over = [];
  for (const [crew, lim] of Object.entries(limits)) {
    if (!lim) continue; const use = new Map();
    for (const p of pl.rows) if (p.crew === crew) for (let d = p.start; d <= p.finish; d++) { if (workdays(d) === workdays(d - 1)) continue; use.set(d, (use.get(d) || 0) + p.crewSize); }   // working days only (the calendar's)
    const bad = [...use].filter(([, n]) => n > lim).sort((a, b) => a[0] - b[0]);
    if (bad.length) over.push({ crew, limit: lim, days: bad.length, peak: Math.max(...bad.map(b => b[1])), first: bad[0][0] });
  }
  return over;
}
export function levelCrews(pl, limits) {
  const moves = [], fixed = [], use = new Map(), key = (c, d) => c + "|" + d;
  const order = pl.rows.filter(p => p.crew && limits[p.crew]).slice().sort((a, b) => a.start - b.start || b.critical - a.critical);
  for (const p of order) {
    const lim = limits[p.crew], wd = s => { const out = []; let n = workdays(s - 1) + 1; for (let k = 0; k < p.days; k++) out.push(workDayAt(n + k)); return out; };
    const fits = s => wd(s).every(d => (use.get(key(p.crew, d)) || 0) + p.crewSize <= lim);
    let s = p.start; let guard = 0; while (!fits(s) && guard++ < 2000) s = workDayAt(workdays(s) + 1);
    if (p.crewSize > lim) { fixed.push({ name: p.name, why: `needs ${p.crewSize} and there are ${lim}` }); s = p.start; }
    else if (s !== p.start) { if (p.computed) moves.push({ name: p.name, line: p.line, from: p.start, to: s }); else { fixed.push({ name: p.name, why: "its dates are typed: move it by hand" }); s = p.start; } }
    for (const d of wd(s)) use.set(key(p.crew, d), (use.get(key(p.crew, d)) || 0) + p.crewSize);
  }
  return { moves, fixed };
}
