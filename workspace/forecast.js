// Continuous FMC: the forecast that never stops. Any change that touches what a project's forecast rests on (an
// activity edited, a proposal applied, a progress record from PULSE, a procedure's action, a weather tag) starts it
// again, 300 ms after the last change. A newer change cancels the run in progress. The first answer comes after 500
// runs; it then refines in rounds toward the target (10,000 runs; fewer on a phone), and stops early once the P80 is
// known to within a working day.
//
// The results are records (cells): forecasts, one a project (forecast-<project id>), holding the P10, P50, P80 and P90
// of the finish and the cost with how precise each is, each activity's criticality and float, the runs, when, and the
// fingerprint of the inputs they came from. Everything else (Home, the Forecast page, the control centre, the
// assistants) reads those records and nothing else. While a change is being worked out, the record keeps the last
// settled answer and says it's updating; a number is never shown as current when it isn't.
//
// What moved it: when a forecast settles, it's compared with the one settled before, and the change is kept with its
// causes: every change since then that touched the project's inputs, with who and when, and its TRACE entry where it
// has one. Once a day the settled P50 and P80 go into the record's history, so the forecast can be graded later.
import { db, persist, index, titleOf } from "./core.js";
import { TODAY } from "./data.js";
import { on } from "./loop.js";
import { activitiesFor, isMilestone } from "./schedule.js";
import * as F from "./fmc.js";
import * as P from "./fmc-pool.js";

const CKEY = "taskiap.fmc";
export const settings = (() => { let s = {}; try { s = JSON.parse(localStorage.getItem(CKEY) || "{}") || {}; } catch (e) {} return { target: P.PHONE ? 4000 : 10000, first: 500, debounce: 300, ...s }; })();
export function setTarget(n) { settings.target = Math.max(1000, Math.min(100000, Math.round(+n) || 10000)); try { localStorage.setItem(CKEY, JSON.stringify({ target: settings.target })); } catch (e) {} kick("the target number of runs changed"); }
// a risk's likelihood (1 to 5) as a chance a run: the middle of each fifth
export const CHANCE = { 1: 0.1, 2: 0.3, 3: 0.5, 4: 0.7, 5: 0.9 };
const list = v => String(v || "").split(/,\s*/).filter(Boolean);

// ---------------------------------------------------------------- what a project's forecast rests on
export function inputFor(pid) {
  const p = db.projects.find(x => x.id === pid); if (!p) return null;
  const acts = db.activities.filter(a => a.project === pid).slice().sort((a, b) => a.id < b.id ? -1 : 1), ids = new Set(acts.map(a => a.id));
  if (!acts.length) return null;
  const firstOpen = rid => activitiesFor(rid).filter(a => ids.has(a.id) && a.pct < 100).sort((a, b) => a.start.localeCompare(b.start))[0];
  const risks = db.risks.filter(r => r.project === pid && r.status !== "Closed" && (r.days || r.cost)).sort((a, b) => a.id < b.id ? -1 : 1)
    .map(r => ({ id: r.id, chance: CHANCE[r.p] || 0, days: +r.days || 0, cost: +r.cost || 0, on: (firstOpen(r.id) || {}).id || null }));
  return { seed: F.hashId(pid), today: TODAY, planned: acts.reduce((m, a) => a.finish > m ? a.finish : m, ""), cost: { base: +p.forecast || +p.budget || 0, perDay: +p.indirect || 0 }, risks,
    acts: acts.map(a => ({ id: a.id, start: a.start, finish: a.finish, pct: +a.pct || 0, fastest: a.fastest ?? null, slowest: a.slowest ?? null, fixed: !!a.fixed, weather: a.weather || "", milestone: isMilestone(a),
      after: list(a.after).filter(x => ids.has(x)), with: list(a.with).filter(x => ids.has(x)) })) };
}
export const fingerprint = input => input ? (F.hashId(JSON.stringify(input)).toString(16).padStart(8, "0") + "-" + input.acts.length) : null;
export const cellOf = pid => db.forecasts.find(f => f.id === "forecast-" + pid);
const projects = () => db.projects.filter(p => db.activities.some(a => a.project === p.id)).map(p => p.id);

// ---------------------------------------------------------------- listeners (the pages that show forecasts)
const listeners = new Set();
export const onChange = f => { listeners.add(f); return () => listeners.delete(f); };
const notify = pid => { for (const f of [...listeners]) { try { f(pid); } catch (e) {} } };

// ---------------------------------------------------------------- causes: what changed since the last settled forecast
const pending = new Map();   // project → [{ at, what, by, trace }]
const projectOf = id => { if (!id) return null; if (db.projects.some(p => p.id === id)) return id; const x = index.get(id); return x && x.r.project || null; };
const hhmm = d => String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
on(ev => {
  if (!/^(added|changed|deleted)$/.test(ev.type) || ev.app === "forecast") return;
  const cause = { at: ev.at || new Date().toISOString(), what: ev.what || `${ev.id} ${ev.type}${ev.fields ? ` (${ev.fields.join(", ")})` : ""}`, by: ev.by || "", trace: ev.trace || null };
  const pid = ev.project || projectOf(ev.id);
  for (const p of pid && db.projects.some(x => x.id === pid) ? [pid] : projects()) {
    (pending.get(p) || pending.set(p, []).get(p)).push(cause);
    // what it rests on changed: say so at once, before the runs start (the answer on screen is no longer current)
    const c = cellOf(p); if (c && c.state === "settled" && c.fp !== fingerprint(inputFor(p))) markUpdating(p);
  }
  kick();
});

// ---------------------------------------------------------------- the runs
const jobs = new Map();   // project → { gen, fp, causes }
let gen = 0, timer = null;
export function kick(why) { clearTimeout(timer); timer = setTimeout(() => { timer = null; check(why); }, settings.debounce); }
// which projects' inputs changed since their forecast: those start again; a change that touched nothing they rest on is dropped
function check(why) {
  for (const pid of projects()) {
    const input = inputFor(pid), fp = fingerprint(input), cell = cellOf(pid), job = jobs.get(pid), causes = pending.get(pid) || []; pending.delete(pid);
    if (job && job.fp === fp) { job.causes.push(...causes); continue; }                       // already working on exactly this
    if (!job && cell && cell.fp === fp && cell.state === "settled") continue;                   // nothing it rests on changed
    const carried = job ? job.causes : []; if (job) { P.drop(job.key); }                        // a newer change: the run in progress is moot
    const g = ++gen, all = [...carried, ...causes];
    if (!all.length) all.push({ at: new Date().toISOString(), what: why || (cell ? "the inputs differ from the last forecast" : "the first forecast"), by: "", trace: null });
    jobs.set(pid, { gen: g, fp, key: `${pid}:${g}`, causes: all });
    markUpdating(pid);
    run(pid, input, fp, g).catch(e => { if (!e.cancelled) console.error("FMC", pid, e); });
  }
}
function markUpdating(pid) {
  let c = cellOf(pid); const p = db.projects.find(x => x.id === pid);
  if (!c) { c = { id: "forecast-" + pid, project: pid, title: `Forecast: ${p ? p.title : pid}`, state: "updating", moves: [], history: [] }; db.forecasts.push(c); }
  // the record keeps showing the last settled answer, marked as updating
  if (c.settled) Object.assign(c, c.settled);
  c.state = "updating"; c.updatingSince = new Date().toISOString(); notify(pid);
}
async function run(pid, input, fp, g) {
  const C = F.compile(input), key = `${pid}:${g}`, parts = [], live = () => jobs.get(pid) && jobs.get(pid).gen === g;
  let N = 0, step = settings.first;
  while (N < settings.target) {
    const upto = Math.min(settings.target, N + step), chunks = [];
    for (let a = N; a < upto; a += 500) chunks.push(P.batch(C, key, a, Math.min(upto, a + 500)));
    let got; try { got = await Promise.all(chunks); } catch (e) { if (e.cancelled || !live()) return; throw e; }
    if (!live()) return;                                                                         // cancelled: say nothing
    parts.push(...got); N = upto;
    const s = F.summarize(C, F.merge(C, parts)), done = F.settledEnough(s) || N >= settings.target;
    publish(pid, s, C, fp, done);
    if (done) break;
    step = N;   // double the runs each round
  }
}
function publish(pid, s, C, fp, done) {
  const c = cellOf(pid), job = jobs.get(pid), now = new Date().toISOString();
  const result = { fp, asOf: now, runs: s.runs, finish: s.finish, cost: s.cost, atoms: s.atoms, onTime: s.onTime, planned: s.planned,
    basis: { activities: C.n, assumed: C.assumed.length, weather: Array.from(C.mask).filter(Boolean).length, risks: C.risks.length, perDay: C.perDay, base: C.base, loops: C.loops, where: P.where() } };
  Object.assign(c, result, { state: done ? "settled" : "refining", target: settings.target }); delete c.updatingSince;
  if (done) {
    const prev = c.settled;
    if (prev && prev.fp !== fp) {
      const d = k => s.finish[k + "wd"] - prev.finish[k + "wd"], dc = s.cost.p80 - prev.cost.p80;
      if (d("p50") || d("p80") || dc) c.moves = [{ at: now, from: { p50: prev.finish.p50, p80: prev.finish.p80, cost80: prev.cost.p80, asOf: prev.asOf }, to: { p50: s.finish.p50, p80: s.finish.p80, cost80: s.cost.p80 },
        days50: d("p50"), days80: d("p80"), cost80: dc, causes: job.causes.slice(-40) }, ...(c.moves || [])].slice(0, 50);
    }
    c.settled = { ...result };
    const today = now.slice(0, 10), h = c.history || (c.history = []);
    if (!h.length || h[h.length - 1].date !== today) h.push({ date: today, dataDate: TODAY, p50: s.finish.p50, p80: s.finish.p80, cost50: s.cost.p50, cost80: s.cost.p80, runs: s.runs, fp });
    jobs.delete(pid); persist();
  } else if (s.runs === settings.first) persist();
  notify(pid);
}
// start: forecasts whose inputs changed while CORE was closed are worked out again; the rest stand as they were
export function start() { if (start.done) return; start.done = true; for (const c of db.forecasts) if (c.state !== "settled" && c.settled) Object.assign(c, c.settled, { state: "settled" }); kick(); }
// for tests: wait until nothing is running or waiting
export async function idle(ms = 30000) { const t0 = Date.now(); await new Promise(r => setTimeout(r, 20)); while ((timer || jobs.size) && Date.now() - t0 < ms) await new Promise(r => setTimeout(r, 40)); }
export const busy = () => !!(timer || jobs.size);

// ---------------------------------------------------------------- saying it: a value, its band, as of when, what moved it
const MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
export const fd = iso => { if (!iso) return "—"; const [y, m, d] = iso.slice(0, 10).split("-"); return `${d}${MON[+m - 1]}${y}`; };
const localDay = d => `${String(d.getDate()).padStart(2, "0")}${MON[d.getMonth()]}${d.getFullYear()}`;
// a time: HH:MM today, DDMMMYYYY HH:MM before today
export const stamp = iso => { if (!iso) return ""; const d = new Date(iso); return localDay(d) === localDay(new Date()) ? hhmm(d) : `${localDay(d)} ${hhmm(d)}`; };
export const band = (b, unit = "day") => b >= 0.5 ? ` ±${b % 1 ? b.toFixed(1) : b} ${unit}${b === 1 ? "" : "s"}` : " (±under half a day)";
export const money = v => (v < 0 ? "−$" : "$") + (Math.abs(v) >= 1e6 ? (Math.abs(v) / 1e6).toFixed(2) + "M" : Math.round(Math.abs(v) / 1000) + "k");
export const asOf = c => c.state === "updating" ? `as of ${stamp(c.asOf)}, updating` : c.state === "refining" ? `${c.runs.toLocaleString("en-CA")} runs so far, refining` : `as of ${stamp(c.asOf)}`;
export const causeText = x => `${x.what}${x.by ? `, ${x.by}` : ""}, ${hhmm(new Date(x.at))}${x.trace ? ` (TRACE ${x.trace})` : ""}`;
export const moveText = m => `${m.days80 > 0 ? "+" : ""}${m.days80} day${Math.abs(m.days80) === 1 ? "" : "s"} at P80: ${m.causes.length === 1 ? causeText(m.causes[0]) : `${m.causes.length} changes: ${m.causes.map(causeText).join("; ")}`}`;
export const titleFor = pid => titleOf((db.projects.find(p => p.id === pid)) || { id: pid });
