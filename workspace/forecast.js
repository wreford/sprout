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
import { on, emit } from "../engine/loop.js";
import { activitiesFor, isMilestone, openItems, holdsKnown } from "./schedule.js";
import * as F from "../engine/fmc.js";
import * as P from "../engine/fmc-pool.js";
import { fdate, ftime, workdays } from "../engine/time.js";

const CKEY = "taskiap.fmc";
export const settings = (() => { let s = {}; try { s = JSON.parse(localStorage.getItem(CKEY) || "{}") || {}; } catch (e) {} return { target: P.PHONE ? 4000 : 10000, first: 500, debounce: 300, horizon: 7, waitRuns: P.PHONE ? 1000 : 2000, ...s }; })();
export function setTarget(n) { settings.target = Math.max(1000, Math.min(100000, Math.round(+n) || 10000)); try { localStorage.setItem(CKEY, JSON.stringify({ target: settings.target })); } catch (e) {} kick("the target number of runs changed"); }
// a risk's likelihood (1 to 5) as a chance a run: the middle of each fifth
export const CHANCE = { 1: 0.1, 2: 0.3, 3: 0.5, 4: 0.7, 5: 0.9 };
const list = v => String(v || "").split(/,\s*/).filter(Boolean);
// the day an open item is needed by, by its kind (any item can also say when it's expected to clear)
const DUE = { rfis: "due", submittals: "due", inventory: "need", packages: "forecast", issues: "due", permits: "expected" };
// what a day of delay costs, in parts (each a range with its basis); time-related costs are always counted
export const DELAY_PARTS = { time: "site time-related costs", ld: "liquidated damages", revenue: "lost revenue or generation" };
// Unless someone has given the time-related cost, it's worked out by rule from the project's own records, and says so:
// the share of its budget that runs with time, spread evenly over its working days (its own start to finish).
//   building or plant: its general conditions (supervision, site offices, equipment on hire), 6%, 9% and 12%
//   temporary facilities serving another project (it has a host): mostly rental, which runs by the day, 50%, 65% and 80%
// A standard assumption, written out in the figure's basis, to be replaced by the project's own.
export const TIME_SHARE = { works: [0.06, 0.09, 0.12], temporary: [0.5, 0.65, 0.8] };
export function autoTime(p) {
  const acts = db.activities.filter(a => a.project === p.id), base = +p.forecast || +p.budget || 0; if (!base || !acts.length) return null;
  const s = p.start || acts.reduce((m, a) => a.start < m ? a.start : m, acts[0].start), f = p.finish || acts.reduce((m, a) => a.finish > m ? a.finish : m, acts[0].finish), wd = workdays(s, f); if (!wd) return null;
  const temp = !!p.host, sh = TIME_SHARE[temp ? "temporary" : "works"], r = x => Math.max(10, Math.round(base * x / wd / 10) * 10), pc = sh.map(x => Math.round(x * 100) + "%");
  return { on: true, auto: true, low: r(sh[0]), likely: r(sh[1]), high: r(sh[2]), per: "working day",
    basis: `Worked out: ${temp ? "temporary facilities, mostly rental that runs by the day, taken as" : "general conditions (supervision, site offices, equipment on hire) taken as"} ${pc[0]}, ${pc[1]} and ${pc[2]} of the budget ($${Math.round(base).toLocaleString("en-CA")}), spread over ${wd} working days (${fdate(s)} to ${fdate(f)}). A standard assumption, not this project's figure.` };
}
const given = t => t && !t.auto && (+t.low || +t.likely || +t.high);   // a figure someone gave (zeros with no figure count as not given)
export function delayOf(p) { const d = JSON.parse(JSON.stringify(p.delay || {}));
  if (!given(d.time)) d.time = +p.indirect ? { on: true, low: +p.indirect, likely: +p.indirect, high: +p.indirect, per: "working day", basis: "The project's indirect rate" }
    : autoTime(p) || { on: true, low: 0, likely: 0, high: 0, per: "working day", basis: "Not set: no budget or schedule to work it out from" };
  d.time.on = true; return d; }

// ---------------------------------------------------------------- what a project's forecast rests on
export function inputFor(pid) {
  const p = db.projects.find(x => x.id === pid); if (!p) return null;
  const acts = db.activities.filter(a => a.project === pid).slice().sort((a, b) => a.id < b.id ? -1 : 1), ids = new Set(acts.map(a => a.id));
  if (!acts.length) return null;
  const firstOpen = rid => activitiesFor(rid).filter(a => ids.has(a.id) && a.pct < 100).sort((a, b) => a.start.localeCompare(b.start))[0];
  const risks = db.risks.filter(r => r.project === pid && r.status !== "Closed" && (r.days || r.cost)).sort((a, b) => a.id < b.id ? -1 : 1)
    .map(r => ({ id: r.id, chance: CHANCE[r.p] || 0, days: +r.days || 0, cost: +r.cost || 0, on: (firstOpen(r.id) || {}).id || null }));
  // the open items holding this project's work: each clears on its expected day (its own Expected to clear, or the
  // day it's needed by); one with neither is dark: it isn't given a date, and the forecast says it's conditional on it
  const items = openItems(pid), gates = [], dark = [], answers = [];
  for (const it of items) { const r = it.r, needed = r[DUE[it.data]] || null, date = r.expected || needed;
    answers.push({ id: it.id, hours: +r.answerHours || 0, cost: +r.answerCost || 0 });
    if (date) gates.push({ id: it.id, date, due: needed || date, holds: it.holds.slice().sort() }); else dark.push({ id: it.id, holds: it.holds.slice().sort() }); }
  const delay = delayOf(p);
  return { seed: F.hashId(pid), today: TODAY, planned: acts.reduce((m, a) => a.finish > m ? a.finish : m, ""), cost: { base: +p.forecast || +p.budget || 0, perDay: delay.time ? +delay.time.likely : +p.indirect || 0 }, risks,
    gates, dark, answers, delay, hourRate: +p.hourRate || 0, horizon: settings.horizon,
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
  const cause = { at: ev.at || new Date().toISOString(), what: ev.what || `${ev.id} ${ev.type}${ev.fields ? ` (${ev.fields.join(", ")})` : ""}`, by: ev.by || "", trace: ev.trace || null, undo: ev.undo || null };
  const pid = ev.project || projectOf(ev.id);
  receiptOpen(cause);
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
// what holds work comes from the procedures' checks (sop-engine.js says when one is due or running): a change waits for
// their answer (6 seconds at most), so a forecast never settles on what held work before it
let holdsBusy = () => false, heldSince = 0;
export const holdsFrom = f => { holdsBusy = f; };
export function kick(why) { clearTimeout(timer); timer = setTimeout(function go() {
  if (holdsBusy() && Date.now() - (heldSince ||= Date.now()) < 6000) { timer = setTimeout(go, 50); return; }
  heldSince = 0; timer = null; check(why); }, settings.debounce); }
// which projects' inputs changed since their forecast: those start again; a change that touched nothing they rest on is dropped
function check(why) {
  try { checkAll(why); } finally { receiptChecked(); }
}
function checkAll(why) {
  for (const pid of projects()) {
    const input = inputFor(pid), fp = fingerprint(input), cell = cellOf(pid), job = jobs.get(pid), causes = pending.get(pid) || []; pending.delete(pid);
    if (job && job.fp === fp) { job.causes.push(...causes); if (causes.length) receiptWaitFor(pid); continue; }                       // already working on exactly this
    if (!job && cell && cell.fp === fp && cell.state === "settled") continue;                   // nothing it rests on changed
    const carried = job ? job.causes : []; if (job) { P.drop(job.key); }                        // a newer change: the run in progress is moot
    const g = ++gen, all = [...carried, ...causes];
    if (!all.length) all.push({ at: new Date().toISOString(), what: why || (cell ? "the inputs differ from the last forecast" : "the first forecast"), by: "", trace: null });
    receiptWaitFor(pid);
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
  if (c.waiting) c.waiting.state = "updating";
  c.state = "updating"; c.updatingSince = new Date().toISOString(); notify(pid);
}
async function run(pid, input, fp, g) {
  const C = F.compile(input), key = `${pid}:${g}`, parts = [];
  C.darkN = input.dark.length; const live = () => jobs.get(pid) && jobs.get(pid).gen === g;
  let N = 0, step = settings.first;
  while (N < settings.target) {
    const upto = Math.min(settings.target, N + step), chunks = [];
    for (let a = N; a < upto; a += 500) chunks.push(P.batch(C, key, a, Math.min(upto, a + 500)));
    let got; try { got = await Promise.all(chunks); } catch (e) { if (e.cancelled || !live()) return; throw e; }
    if (!live()) return;                                                                         // cancelled: say nothing
    parts.push(...got); N = upto;
    const s = F.summarize(C, F.merge(C, parts)), done = F.settledEnough(s) || N >= settings.target;
    publish(pid, s, C, fp, done);
    if (done) { await priceWaiting(pid, C, input, fp, s, live); if (live()) { jobs.delete(pid); receiptDone(pid); } break; }
    step = N;   // double the runs each round
  }
}
function publish(pid, s, C, fp, done) {
  const c = cellOf(pid), job = jobs.get(pid), now = new Date().toISOString();
  const result = { fp, asOf: now, runs: s.runs, finish: s.finish, cost: s.cost, atoms: s.atoms, onTime: s.onTime, planned: s.planned,
    basis: { dark: C.darkN || 0, gates: C.gates.length, activities: C.n, assumed: C.assumed.length, weather: Array.from(C.mask).filter(Boolean).length, risks: C.risks.length, perDay: C.perDay, base: C.base, loops: C.loops, where: P.where() } };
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
    persist();
  } else if (s.runs === settings.first) persist();
  notify(pid);
}
// ---------------------------------------------------------------- receipts: what a change did to the forecasts
// Every change (made here, applied from a proposal, taken in from PULSE, made by a procedure) gets a receipt: at once,
// "working it out"; then, project by project as each forecast settles, what it did: the P80 and P50 finish, the cost,
// and what waiting on open items costs a day, each against where it stood before. A change that touches nothing a
// forecast rests on says so. Changes that come within a moment of each other share one receipt.
const rListeners = new Set(); export const onReceipt = f => { rListeners.add(f); return () => rListeners.delete(f); };
let receipt = null, rid = 0;
const rNotify = () => { for (const f of [...rListeners]) { try { f(receipt); } catch (e) {} } };
const waitSum = w => w ? w.items.filter(i => i.status === "costing").reduce((t, i) => ({ p50: t.p50 + i.perDay.p50, p80: t.p80 + i.perDay.p80 }), { p50: 0, p80: 0 }) : null;
const snap = c => c && c.settled ? { p50: c.settled.finish.p50, p80: c.settled.finish.p80, p50wd: c.settled.finish.p50wd, p80wd: c.settled.finish.p80wd, cost50: c.settled.cost.p50, cost80: c.settled.cost.p80, band: c.settled.finish.p80band, waiting: waitSum(c.waiting), parts: c.waiting ? partsLabel(c.waiting) : "" } : null;
function receiptOpen(cause) {
  if (!receipt || receipt.state === "done") receipt = { id: ++rid, at: Date.now(), causes: [], waiting: new Set(), before: new Map(), results: new Map(), state: "working", checked: false };
  receipt.causes.push(cause); receipt.checked = false; rNotify();
}
function receiptWaitFor(pid) { if (!receipt || receipt.state === "done") return; if (!receipt.before.has(pid)) receipt.before.set(pid, snap(cellOf(pid))); receipt.waiting.add(pid); }
function receiptChecked() { if (!receipt || receipt.checked) return; receipt.checked = true; if (!receipt.waiting.size) finishReceipt(); else rNotify(); }
function receiptDone(pid) { if (!receipt || !receipt.waiting.has(pid)) return; receipt.waiting.delete(pid); receipt.results.set(pid, { before: receipt.before.get(pid), after: snap(cellOf(pid)) }); if (!receipt.waiting.size && receipt.checked) finishReceipt(); else rNotify(); }
function finishReceipt() { receipt.state = "done"; receipt.doneAt = Date.now(); rNotify(); }
export const currentReceipt = () => receipt;
// the last receipts (this browser, this visit): each change and what it did
export const receipts = [];
onReceipt(r => { if (r && r.state === "done" && !receipts.includes(r)) { receipts.unshift(r); receipts.length = Math.min(receipts.length, 10); } });

// ---------------------------------------------------------------- the cost of not acting
// For each open item holding the project's work: with the same dice, the forecast with it cleared on its expected day
// against cleared a week later (the horizon), so the finish's move is the item's doing alone; that move per day of
// waiting, times what a day of delay costs (the parts switched on), is what waiting costs a day, as a P50 and a P80.
// With float left it costs nothing yet: until when, and what it costs after. Past the day it was needed: what it has
// cost so far, and since when. Less what clearing it takes: worth chasing today, or not yet, and why. Kept in the
// forecast record (waiting), never ranked by person, company or discipline: costs belong to items.
async function priceWaiting(pid, C0, input, fp, s, live) {
  const c = cellOf(pid), R = settings.waitRuns, C = { ...C0, trackGates: true }, comps = Object.entries(input.delay).filter(([, x]) => x.on).map(([id, x]) => ({ id, ...x }));
  let priced; try { priced = await P.price(C0, comps, R, input.horizon, `${pid}:price:${fp}`); } catch (e) { if (e.cancelled || !live()) return; throw e; }
  const prev = new Map(((c.waiting || {}).items || []).map(x => [x.id, x])), items = [];
  const succ = new Map(); for (const a of input.acts) for (const p of [...a.after, ...a.with]) (succ.get(p) || succ.set(p, []).get(p)).push(a.id);
  // the path from what it holds to the finish: from each step, the next activity that is most often critical
  const pathFrom = id => { const out = [id], seen = new Set(out); let at = id; for (let k = 0; k < 40; k++) { const nx = (succ.get(at) || []).filter(x => !seen.has(x)).sort((a, b) => ((s.atoms[b] || {}).critical || 0) - ((s.atoms[a] || {}).critical || 0))[0]; if (!nx) break; out.push(nx); seen.add(nx); at = nx; } return out; };
  for (let g = 0; g < C.gates.length; g++) {
    if (!live()) return;
    const id = C.gates[g], gate = input.gates.find(x => x.id === id), w = priced[g], a = input.answers.find(x => x.id === id) || {};
    const clear = a.cost || a.hours * input.hourRate, week = w.status === "costing" ? w.perDay.p50 * input.horizon : 0, net = week - clear;
    const held = gate.holds.filter(h => s.atoms[h]), lead = held.sort((x, y) => (s.atoms[y].critical || 0) - (s.atoms[x].critical || 0))[0] || gate.holds[0];
    const verdict = w.status === "costing" ? (net > 0 ? "chase" : "not yet") : w.status;
    items.push({ id, ...w, holds: gate.holds, path: lead ? pathFrom(lead) : [], clear: { hours: a.hours || 0, cost: a.cost || 0, dollars: clear }, week, net, verdict,
      reason: verdict === "not yet" ? `Clearing it takes about $${Math.round(clear).toLocaleString("en-CA")}; a week of waiting costs about $${Math.round(week).toLocaleString("en-CA")} (P50)` : "" });
  }
  for (const d of input.dark) items.push({ id: d.id, status: "dark", verdict: "dark", holds: d.holds, reason: "It has no expected date and no date it's needed by: it can't be priced, and no date is invented for it" });
  if (!live()) return;
  c.waiting = { asOf: new Date().toISOString(), fp, runs: R, n: input.horizon, state: "settled", components: comps.map(x => ({ id: x.id, label: DELAY_PARTS[x.id] || x.id, per: x.per, low: x.low, likely: x.likely, high: x.high, basis: x.basis || "" })),
    off: Object.entries(input.delay).filter(([, x]) => !x.on).map(([id]) => DELAY_PARTS[id] || id), hourRate: input.hourRate, items };
  persist(); notify(pid);
  // an item that has just started costing: CORE's loop says so, and a procedure can propose a reminder or escalation
  for (const it of items) if (it.status === "costing" && (prev.size ? (prev.get(it.id) || {}).status !== "costing" : it.soFar && it.soFar.since === TODAY)) {
    const x = index.get(it.id); emit({ type: "costing", app: x ? x.app : "", id: it.id, project: pid, by: "FMC", what: `${it.id} started costing about ${dollarRange(it.perDay)} a day`, perDay: it.perDay }); }
}
// a range in dollars, to the nearest $100 (these are forecasts); one figure when both ends agree
export const dollarRange = x => { const f = v => "$" + (Math.round(v / 100) * 100).toLocaleString("en-CA"), a = f(x.p50), b = f(x.p80); return a === b ? a : `${a} to ${b}`; };
export const waitingOf = pid => (cellOf(pid) || {}).waiting || null;
export const partsLabel = w => w ? w.components.map(x => x.label).join(" + ") : "";
// start: forecasts whose inputs changed while CORE was closed are worked out again; the rest stand as they were
export function start() { if (start.done) return; start.done = true; for (const c of db.forecasts) if (c.state !== "settled" && c.settled) Object.assign(c, c.settled, { state: "settled" });
  // what holds work comes from the procedures' checks: wait for their first answer (a few seconds at most) before forecasting
  const t0 = Date.now(), go = () => holdsKnown() || Date.now() - t0 > 6000 ? kick() : setTimeout(go, 100); go(); }
// for tests: wait until nothing is running or waiting
export async function idle(ms = 30000) { const t0 = Date.now(); await new Promise(r => setTimeout(r, 20)); while ((timer || jobs.size) && Date.now() - t0 < ms) await new Promise(r => setTimeout(r, 40)); }
export const busy = () => !!(timer || jobs.size);

// ---------------------------------------------------------------- saying it: a value, its band, as of when, what moved it
export const fd = iso => fdate(iso ? iso.slice(0, 10) : iso);
const localDay = d => ftime(d).slice(0, 9);
// a time: HH:MM today, DDMMMYYYY HH:MM before today
export const stamp = iso => { if (!iso) return ""; const d = new Date(iso); return localDay(d) === localDay(new Date()) ? hhmm(d) : `${localDay(d)} ${hhmm(d)}`; };
export const band = (b, unit = "day") => b >= 0.5 ? ` ±${b % 1 ? b.toFixed(1) : b} ${unit}${b === 1 ? "" : "s"}` : " ± under half a day";
export const money = v => (v < 0 ? "−$" : "$") + (Math.abs(v) >= 1e6 ? (Math.abs(v) / 1e6).toFixed(2) + "M" : Math.round(Math.abs(v) / 1000) + "k");
export const asOf = c => c.state === "updating" ? `as of ${stamp(c.asOf)}, updating` : c.state === "refining" ? `${c.runs.toLocaleString("en-CA")} runs so far, refining` : `as of ${stamp(c.asOf)}`;
export const causeText = x => `${x.what}${x.by ? `, ${x.by}` : ""}, ${hhmm(new Date(x.at))}${x.trace ? ` (TRACE ${x.trace})` : ""}`;
export const moveText = m => `${m.days80 > 0 ? "+" : ""}${m.days80} day${Math.abs(m.days80) === 1 ? "" : "s"} at P80: ${m.causes.length === 1 ? causeText(m.causes[0]) : `${m.causes.length} changes: ${m.causes.map(causeText).join("; ")}`}`;
export const titleFor = pid => titleOf((db.projects.find(p => p.id === pid)) || { id: pid });
