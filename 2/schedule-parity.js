// The schedule's core in Sprout 2.0's ring 3 (2/sprout/batteries.sp) against 1.0's engine (engine/time.js, engine/fmc.js)
// on the same networks: the same working days, dates, floats and seeded percentiles. Then the time each takes on
// 2/perf-real.js's network. node 2/schedule-parity.js prints both; tests.js runs parity() at smaller sizes.
// 1.0's engine draws with a hash of bit operations, which Sprout hasn't got: for the seeded runs Sprout is handed 1.0's
// own numbers (a cell [run k | …] reading them), so the two roll the same dice and must count the same.
import * as F from '../engine/fmc.js';
import * as T from '../engine/time.js';
import * as C from './sprout/compile.js';
import * as H from './sprout/harness.js';
import * as W5 from './perf-real.js';
import { library } from './sprout/rings.js';

const rng = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
const list = v => String(v || '').split(/,\s*/).filter(Boolean);
const isMilestone = a => a.start === a.finish && !a.crew;   // workspace/schedule.js's
// Sprout run on values handed in by name; its last step, as JavaScript
function sprout(up, src, names = {}) { const sc = C.scope(C.fields(Object.fromEntries(Object.entries(names).map(([k, v]) => [k, v?.f ? v : C.fromJS(v)]))), up); return C.toJS(C.exec(C.load(src), sc).last) }

// 1.0's Ontario holidays (workspace/lab.js's, copied here on 13DEC2026 as the referee: decision 105)
const DAY = 864e5;
function easter(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = (h + l - 7 * m + 114) % 31 + 1; return Date.UTC(y, mo - 1, da); }
const nth = (y, m, wd, n) => { const d = new Date(Date.UTC(y, m, 1)); d.setUTCDate(1 + (7 + wd - d.getUTCDay()) % 7 + 7 * (n - 1)); return d.getTime(); };
const observed = t => { const d = new Date(t), w = d.getUTCDay(); return w === 6 ? t + 2 * DAY : w === 0 ? t + DAY : t; };
function holidays(y) {
  const vic = (() => { const d = new Date(Date.UTC(y, 4, 24)); while (d.getUTCDay() !== 1) d.setUTCDate(d.getUTCDate() - 1); return d.getTime(); })();
  const xmas = Date.UTC(y, 11, 25), xw = new Date(xmas).getUTCDay();
  return [["New Year's Day", observed(Date.UTC(y, 0, 1))], ["Family Day", nth(y, 1, 1, 3)], ["Good Friday", easter(y) - 2 * DAY], ["Victoria Day", vic], ["Canada Day", observed(Date.UTC(y, 6, 1))],
    ["Labour Day", nth(y, 8, 1, 1)], ["Thanksgiving", nth(y, 9, 1, 2)], ["Christmas Day", xw === 6 ? xmas + 2 * DAY : xw === 0 ? xmas + DAY : xmas], ["Boxing Day", xw === 5 || xw === 6 ? xmas + 3 * DAY : xw === 0 ? xmas + 2 * DAY : xmas + DAY]].map(([n, t]) => [n, Math.floor(t / DAY)]);
}

// a network for both: 1.0's engine input (as workspace/forecast.js builds it, with risks, open items and cost; no weather)
// and the same activities as Sprout's network takes them (low and high as 1.0's engine works them out, ranges assumed
// included; held-until, the latest open item holding it)
function both(acts1, today, seed, fixed, hedge = {}) {
  // Compare independently with the reference's explicit visible-milestone convention.
  const input = { seed, today, milestoneDates: true, acts: acts1.map(a => ({ ...a, fixed })), ...hedge }, c = F.compile(input), k = new Map(c.ids.map((id, i) => [id, i]));
  const held = id => (hedge.gates || []).filter(g => g.holds.includes(id)).map(g => g.date).sort().pop() ?? '';
  const acts2 = acts1.map(a => { const i = k.get(a.id); return { id: a.id, start: a.start, days: c.M[i], low: c.A[i], high: c.B[i], done: a.pct, after: a.after, with: a.with, 'held-until': held(a.id) } });
  return { c, acts2 };
}
// what may go wrong, made up for a network: risks on some activities (one on the finish itself), open items holding some
// not started, and what a day costs
function hedgeFor(rand, acts1, today) {
  const pick = () => acts1[Math.floor(rand() * acts1.length)].id, t = T.dayOf(today);
  const risks = Array.from({ length: 1 + Math.floor(rand() * 4) }, (_, j) => ({ id: `risk-${j}${Math.floor(rand() * 9)}`, chance: [0.1, 0.3, 0.5, 0.7, 0.9][Math.floor(rand() * 5)], days: Math.floor(rand() * 9), cost: Math.floor(rand() * 50) * 1000, on: j || rand() < 0.5 ? pick() : null }));
  const gates = Array.from({ length: Math.floor(rand() * 3) }, (_, j) => ({ id: `rfi-${j}`, date: T.isoOf(t + Math.floor(rand() * 30) - 5), holds: [pick(), pick()] }));
  return { risks, gates, cost: { base: 500000, perDay: 1000 + Math.floor(rand() * 9) * 1000 }, planned: acts1.reduce((m, a) => a.finish > m ? a.finish : m, '') };
}
const NUMBERS = `net : network [acts, weekdays, today]
ds : (net acts each [a | length [a, a likely, 0]])
es : early-starts [net acts, ds]
end : finish-of [es, ds]
[ids : net ids, es : es, ds : ds, ls : late-starts [net acts, ds, end], end : end]`;
// one network both ways: dates and floats from one fixed run of 1.0's engine (its histograms read back: a float past 63
// working days, or a finish more than 16 before or 47 after its plan, is counted at the edge, so Sprout's is too)
function compare(up, acts1, today, seed, runs, hedge) {
  const det = both(acts1, today, seed, true, hedge && { ...hedge, risks: [] }), C1 = det.c, r1 = F.runRange(C1, 0, 1), s2 = sprout(up, NUMBERS, { acts: det.acts2, today });
  const at = new Map(s2.ids.map((id, i) => [id, i])), bad = []; let n = 0;
  if (r1.finish[0] !== s2.end) bad.push(`finish ${r1.finish[0]} · ${s2.end}`);
  for (let k = 0; k < C1.n; k++) { if (C1.pct[k] >= 100) continue; n++;
    const i = at.get(C1.ids[k]), bin = h => h.subarray(k * F.BINS, (k + 1) * F.BINS).findIndex(x => x > 0), clamp = x => Math.max(0, Math.min(F.BINS - 1, x));
    const fi = s2.es[i] + Math.max(0, s2.ds[i] - 1), fl = s2.ls[i] - s2.es[i];
    if (bin(r1.hist) !== clamp(Math.round(fl))) bad.push(`${C1.ids[k]} float ${bin(r1.hist)} · ${fl}`);
    if (bin(r1.fin) !== clamp(fi - C1.F0[k] + F.SLIP0)) bad.push(`${C1.ids[k]} finish ${bin(r1.fin) - F.SLIP0 + C1.F0[k]} · ${fi}`);
    if ((r1.crit[k] > 0) !== (fl <= 0)) bad.push(`${C1.ids[k]} critical`) }
  if (!runs) return { n, bad };
  // seeded runs: 1.0's draws handed to Sprout, run by run, activity by activity (in Sprout's order)
  // and with risks, open items and cost (hedge): every run's finish and cost, the P10 to P90 of both with the P80's band,
  // and each activity's criticality (where no risk is on the finish itself: 1.0 counts its days as float) and its P50 and P80 finish
  const mc = both(acts1, today, seed, false, hedge), C2 = mc.c, r2 = F.runRange(C2, 0, runs), s = F.summarize(C2, F.merge(C2, [r2]));
  const ids = s2.ids, risks = (hedge?.risks || []).slice().sort((a, b) => a.id < b.id ? -1 : 1), w = ids.length + risks.length, tab = new Float64Array(runs * w), atom = ids.map(F.hashId), ratom = risks.map(r => F.hashId(r.id));
  for (let r = 0; r < runs; r++) { for (let k = 0; k < ids.length; k++) tab[r * w + k] = F.u(C2.seed, atom[k], r, F.SLOT.length); for (let j = 0; j < risks.length; j++) tab[r * w + ids.length + j] = F.u(C2.seed, ratom[j], r, F.SLOT.fires) }
  const m2 = sprout(up, `net : hedge [network [acts, weekdays, today], risks, cost]\nw : (net acts count + (risks count))\ndraw : [r k | table (r - 1 * w + k)]\nfc : forecast [net, runs, draw]\nodds : odds-of [activity-odds [net acts, net risks, runs, draw], net acts, weekdays]
[fs : fc finishes, cs : fc costs, p : [fc p10, fc p50, fc p80, fc p90], band : fc band, cost : fc cost, ids : net ids, odds : odds]`,
    { acts: mc.acts2, today, runs, table: C.list(Array.from(tab)), risks: risks.map(r => ({ ...r, on: r.on ?? '' })), cost: { base: C2.base, 'per-day': C2.perDay, planned: hedge?.planned || acts1.reduce((m, a) => a.finish > m ? a.finish : m, '') } });
  if (m2.fs.some((x, r) => x !== r2.finish[r])) bad.push('a run\'s finish differs');
  if (m2.cs.some((x, r) => x !== r2.cost[r])) bad.push(`a run's cost differs: ${m2.cs[0]} · ${r2.cost[0]}`);
  const want = ['p10', 'p50', 'p80', 'p90'].map(k => s.finish[k]), cw = ['p10', 'p50', 'p80', 'p90'].map(k => s.cost[k]);
  if (JSON.stringify(m2.p) !== JSON.stringify(want) || m2.band !== s.finish.p80band) bad.push(`P10 to P90 ${want} · ${m2.p} (band ${s.finish.p80band} · ${m2.band})`);
  if (JSON.stringify(cw) !== JSON.stringify(['p10', 'p50', 'p80', 'p90'].map(k => m2.cost[k])) || Math.round(m2.cost.band) !== s.cost.p80band) bad.push(`cost ${cw} · ${JSON.stringify(m2.cost)}`);
  // an activity's finish spread is 1.0's against its recorded finish, Sprout's against its early finish: the same when those agree and neither is past the edge; the reference uses the opt-in inclusive milestone date convention
  m2.ids.forEach((id, i) => { const a = s.atoms[id], o = m2.odds[i], k = C2.ids.indexOf(id); if (!a) return;
    if (!risks.some(r => !r.on) && Math.abs(a.critical - Math.round(o.critical * 1000) / 1000) > 1e-9) bad.push(`${id} critical ${a.critical} · ${o.critical}`);
    const e = det.c.F0[k], early = s2.es[at.get(id)] + Math.max(0, s2.ds[at.get(id)] - 1);
    if (e === early && !a.beyond && !o.beyond && a.slip50 > -16 && (a.finish50 !== o.p50 || a.finish80 !== o.p80)) bad.push(`${id} finish ${a.finish50} ${a.finish80} · ${o.p50} ${o.p80}`) });
  return { n, bad, p50: s.finish.p50, p80: T.isoOf(T.dayOfWd(s.finish.p80wd)) };
}
// a random network: ids in no particular order, planned starts around today (weekends too), some done, some started,
// some milestones, each after up to three and with up to one of those made before it
export function randomActs(rand, n, today) {
  const t = T.dayOf(today), out = [];
  for (let i = 0; i < n; i++) { const s = t + Math.floor(rand() * 60) - 20, len = rand() < 0.15 ? 0 : 1 + Math.floor(rand() * 15), pct = [0, 0, 0, 0, 0, 0, 100, 100, 40, 75][Math.floor(rand() * 10)];
    const pick = m => [...new Set(Array.from({ length: Math.floor(rand() * (m + 1)) }, () => i && out[Math.floor(rand() * i)].id).filter(Boolean))];
    const likely = Math.max(1, len), wide = rand() < 0.7;
    out.push({ id: `act-${(i * 37) % 997}-${i}`, start: T.isoOf(s), finish: T.isoOf(s + len), pct, milestone: len === 0 && rand() < 0.8, crew: '', after: pick(3), with: rand() < 0.2 ? pick(1) : [],
      fastest: wide ? Math.max(1, likely - Math.floor(rand() * 3)) : null, slowest: wide ? likely + Math.floor(rand() * 8) : null }) }
  return out.map(a => ({ ...a, milestone: a.milestone && a.start === a.finish })).sort(() => rand() - 0.5);
}

export function parity(read, { dates = 400, random = 12, runs = 200, size = 40 } = {}) {
  const up = library(C, f => read('sprout/' + f)).up, rand = rng(10), out = [];
  // 1. the calendar: working-day numbers both ways, n working days on, working days between; Ontario's holidays
  const ds = Array.from({ length: dates }, () => T.isoOf(T.dayOf('1995-01-01') + Math.floor(rand() * 25000))), ns = ds.map(() => Math.floor(rand() * 40)), to = i => T.isoOf(T.dayOf(ds[i]) + (i % 5 ? i * 37 % 400 : -9));
  const cal = sprout(up, 'xs each [x | d : x 1, [weekdays index d, weekdays add [d, x 2], weekdays working-days [d, x 3], weekdays date-at (weekdays index d)]]', { xs: ds.map((d, i) => [d, ns[i], to(i)]) });
  let calBad = 0;
  ds.forEach((d, i) => { const [w, add, between, back] = cal[i], want = [T.wdOf(T.dayOf(d)), T.isoOf(T.addWork(T.dayOf(d), ns[i])), T.workdays(d, to(i)), T.isoOf(T.dayOfWd(T.wdOf(T.dayOf(d))))];
    if (JSON.stringify([w, add, between, back]) !== JSON.stringify(want)) calBad++ });
  const hol = holidays, years = [2020, 2045], h2 = sprout(up, `(${years[1] - years[0] + 1}) times [i | ontario-holidays (${years[0]} + i - 1)]`);
  const holBad = h2.filter((hs, i) => JSON.stringify(hs) !== JSON.stringify(hol(years[0] + i).map(x => x[1]))).length;
  const off = hol(2026).concat(hol(2027)).map(x => x[1]), spans = Array.from({ length: 50 }, () => { const a = T.dayOf('2026-01-01') + Math.floor(rand() * 700); return [T.isoOf(a), T.isoOf(a + Math.floor(rand() * 90))] });
  const on2 = sprout(up, 'cal : ontario [2026, 2027]\nspans each [s | cal working-days [s 1, s 2]]', { spans }), onBad = spans.filter((s, i) => on2[i] !== T.workdays(s[0], s[1], off)).length;
  out.push(`calendar: ${dates - calBad} of ${dates} dates the same (index, add, between, back); Ontario's holidays ${years[0]}–${years[1]} ${holBad ? holBad + ' years differ' : 'the same'}; ${50 - onBad} of 50 spans the same with them`);
  return { text: out, ok: !calBad && !holBad && !onBad, up, rand, read, runs, random, size, more: () => networks(up, read, rand, { random, runs, size }) };
}
function networks(up, read, rand, { random, runs, size }) {
  const out = []; let ok = true;
  // 2. every project of 1.0's demo data: its schedule both ways, then seeded runs
  return import('./demo/data.js').then(D => {
    const pids = [...new Set(D.activities.map(a => a.project))]; let n = 0, bad = [];
    for (const pid of pids) { const acts = D.activities.filter(a => a.project === pid).slice().sort((a, b) => a.id < b.id ? -1 : 1), ids = new Set(acts.map(a => a.id));
      const acts1 = acts.map(a => ({ id: a.id, start: a.start, finish: a.finish, pct: +a.pct || 0, fastest: a.fastest ?? null, slowest: a.slowest ?? null, milestone: isMilestone(a), after: list(a.after).filter(x => ids.has(x)), with: list(a.with).filter(x => ids.has(x)) }));
      const r = compare(up, acts1, D.TODAY, F.hashId(pid), runs, hedgeFor(rand, acts1, D.TODAY)); n += r.n; bad.push(...r.bad.map(b => `${pid}: ${b}`)) }
    out.push(`the demo data: ${pids.length} projects, ${n} activities not done: ${bad.length ? bad.slice(0, 3).join('; ') : 'the same dates, floats and critical ones'}; ${runs} seeded runs each, with made-up risks, open items and cost: ${bad.length ? 'see above' : 'every run\'s finish and cost, the P10 to P90 of both, and each activity\'s criticality and P50 and P80 finish the same'}`);
    ok &&= !bad.length;
    // 3. random networks
    let m = 0; const rb = [];
    for (let t = 0; t < random; t++) { const acts1 = randomActs(rand, size, '2027-04-19'), r = compare(up, acts1, '2027-04-19', 1000 + t, runs, hedgeFor(rand, acts1, '2027-04-19')); m += r.n; rb.push(...r.bad.map(b => `network ${t}: ${b}`)) }
    out.push(`${random} random networks of ${size} (some done, started, milestones; finish to start and start to start): ${m} activities: ${rb.length ? rb.slice(0, 3).join('; ') : 'the same'}; ${runs} seeded runs each: ${rb.length ? 'see above' : 'the same'}`);
    ok &&= !rb.length;
    return { text: out, ok };
  });
}

// ---- the time each takes: 2/perf-real.js's network (1,000 activities, 4,985 finish-to-start links), all starting today,
// ranges as 1.0's engine assumes them (0.9 and 1.4 of likely)
export function perfNetwork(n = 1000) {
  const a5 = W5.activities(n), today = '2027-04-19', w0 = T.wdOf(T.dayOf(today));
  const acts1 = a5.map((a, i) => ({ id: `a-${i + 1}`, start: today, finish: T.isoOf(T.dayOfWd(w0 + a.d - 1)), pct: 0, after: [...new Set(a.preds)].map(p => `a-${p}`), with: [] }));
  const c = F.compile({ seed: 7, today, acts: acts1 }), at = new Map(c.ids.map((id, i) => [id, i])), succ = a5.map(() => []);
  a5.forEach((a, i) => [...new Set(a.preds)].forEach(p => succ[p - 1].push(i + 1)));
  const acts2 = a5.map((a, i) => { const k = at.get(`a-${i + 1}`), ps = [...new Set(a.preds)];
    return { start: w0, low: c.A[k], likely: c.M[k], high: c.B[k], shape: [], left: 1, begun: 0, risks: [], pred: ps, 'pred-fs': ps.map(() => 1), 'pred-lag': ps.map(() => 0), succ: succ[i], 'succ-fs': succ[i].map(() => 1), 'succ-lag': succ[i].map(() => 0) } });
  return { c, acts2, fixed: F.compile({ seed: 7, today, acts: acts1.map(a => ({ ...a, fixed: true })) }) };
}
const median = (f, k = 5) => { f(); const ms = []; let v; for (let i = 0; i < k; i++) { const t = performance.now(); v = f(); ms.push(performance.now() - t) } return [ms.sort((a, b) => a - b)[k >> 1], v] };
export async function measure(read, { runs = 10000, compiledRuns = 20 } = {}) {
  await import('./sprout/wasm.js');
  const up = library(C, f => read('sprout/' + f)).up, net = perfNetwork(), acts = C.fromJS(net.acts2), rows = [];
  const draw = C.exec(C.load('draws 7'), up).last, early = C.exec(C.load('early-starts'), up).last, monte = C.exec(C.load('monte-carlo'), up).last, ds = C.list(net.acts2.map(a => a.likely));
  const fw = set => H.under(set, () => median(() => C.toJS(C.call(early, C.list([acts, ds]), up))));
  const [mC, vC] = fw(H.DEFAULT), [mW, vW] = fw({ ...H.DEFAULT, numbers: 'wasm' });
  const [m1] = median(() => F.runRange(net.fixed, 0, 1)), want = F.runRange(net.fixed, 0, 1).finish[0], end2 = Math.max(...vC.map((s, i) => s + net.acts2[i].likely - 1));
  rows.push(['the forward pass, 1,000 activities, 4,985 links', { compiled: mC, wasm: mW, '1.0': m1 }, JSON.stringify(vC) === JSON.stringify(vW) && end2 === want ? 'the same finish' : `differ: ${end2} · ${want}`]);
  const mcm = (set, n) => H.under(set, () => { const t = performance.now(), v = C.toJS(C.call(monte, C.list([acts, C.list([]), n, draw]), up)); return [performance.now() - t, v] });
  const [tC, fC] = mcm(H.DEFAULT, compiledRuns), [tW0] = mcm({ ...H.DEFAULT, numbers: 'wasm' }, runs), [tW, fW] = mcm({ ...H.DEFAULT, numbers: 'wasm' }, runs);
  const t1 = performance.now(); F.runRange(net.c, 0, runs); const r1 = performance.now() - t1;
  rows.push([`Monte Carlo, ${runs.toLocaleString('en-CA')} runs`, { compiled: tC * runs / compiledRuns, wasm: tW, '1.0': r1 }, `compiled: ${compiledRuns} runs timed, times ${runs / compiledRuns}; wasm's first call ${tW0.toFixed(0)} ms; its first ${compiledRuns} runs the compiled ones: ${fW.slice(0, compiledRuns).every((x, i) => x === fC[i]) ? 'yes' : 'NO'}; 1.0's runs also work out each one's float`]);
  return rows;
}

if (typeof process !== 'undefined' && process.argv[1]?.endsWith('schedule-parity.js')) {
  const { readFileSync } = await import('node:fs'), read = f => readFileSync(new URL(f, import.meta.url), 'utf8');
  await import('./sprout/wasm.js'); C.choose({ numbers: 'wasm' });   // the runs and each activity's odds in WebAssembly (in JavaScript, 2,000 runs of 60 take minutes a network)
  const p = parity(read, { dates: 2000, random: 40, runs: 2000, size: 60 }), q = await p.more();
  console.log([...p.text, ...q.text].join('\n'), '\n', p.ok && q.ok ? 'parity: all the same' : 'parity: DIFFERENCES');
  for (const [what, ms, note] of await measure(read)) console.log(`${what}: ${Object.entries(ms).map(([k, v]) => `${k} ${v.toFixed(1)} ms`).join(' · ')} (${note})`);
}
