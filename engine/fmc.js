// FMC, Full Monte Carlo: the engine. Pure: no page, no records, no storage, so it runs the same on the page, in a
// worker, or (later) beside a GPU engine. CORE's forecast service (forecast.js) builds its input from the records
// and keeps its results as records; this file only rolls the dice and counts.
//
// Common random numbers. No random number is drawn from a running stream. Each one is a hash of four things: the
// model's seed, the record it belongs to (its id), the run, and what is being drawn (its length, whether a risk fires,
// the weather year). So the same inputs give bit-identical results on any machine and however the runs are split
// across workers, and adding or editing one activity leaves every other activity's draws exactly as they were. The
// weather year is drawn the same way for the run as a whole, so every outdoor activity in a run sees the same year.
//
// Time is counted in working days (Monday to Friday). An activity's length is drawn from its fastest, likely and
// slowest (a triangle); work already done is not drawn again; a risk that fires adds its days to the activity it bears
// on, and its cost; weather that stops an activity's kind of work adds a day for each day lost.
import { dayOf, isoOf, wdOf, dayOfWd } from "./time.js";
export { dayOf, isoOf, wdOf, dayOfWd };

// ---------------------------------------------------------------- the dice
const fmix = h => { h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return h >>> 0; };
export const hashId = s => { let h = 0x811c9dc5; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return fmix(h); };
// a uniform number in (0, 1): seed, record, run, slot
export const u = (seed, atom, run, slot) => { let h = fmix((seed + 0x9e3779b9) | 0); h = fmix(h ^ atom); h = fmix(h ^ Math.imul(run + 1, 0x27d4eb2d)); h = fmix(h ^ Math.imul(slot + 1, 0x165667b1)); return (h + 0.5) / 4294967296; };
export const SLOT = { length: 0, fires: 1, share: 2, year: 3 };
export const tri = (a, m, b, x) => { if (b <= a) return m; const c = (m - a) / (b - a); return x < c ? a + Math.sqrt(x * (b - a) * (m - a)) : b - Math.sqrt((1 - x) * (b - a) * (b - m)); };

// ---------------------------------------------------------------- the calendar: working days, Monday to Friday
// day numbers are days since 01JAN1970 (a Thursday); a weekend day counts as the Monday after it
const doyOf = d => { const t = new Date(d * 864e5), y = Date.UTC(t.getUTCFullYear(), 0, 1); return Math.round((t - y) / 864e5); };

// ---------------------------------------------------------------- weather history
// Illustrative, not measured: thirty years of daily flags for a southern Ontario site, made the same way every time
// (seasonal chances, and bad days that tend to come in runs). Bit 1 wind over a crane's limit, bit 2 rain that stops
// earthworks and outdoor concrete, bit 4 cold that stops pours and coatings. A run uses one whole year, so every
// outdoor activity in that run shares its weather, as on site.
export const WEATHER = { wind: 1, rain: 2, cold: 4 };
export const YEARS = 30;
let years = null;
export function weatherYears() {
  if (years) return years;
  years = []; const S = hashId("weather history");
  for (let y = 0; y < YEARS; y++) { const f = new Uint8Array(366); let prev = 0;
    for (let d = 0; d < 366; d++) { const a = 2 * Math.PI * d / 365;
      const pw = 0.09 + 0.06 * Math.cos(a - 0.5), pr = 0.10 + 0.05 * Math.sin(a - 1.2), pc = d < 60 || d > 340 ? 0.22 : d < 80 || d > 320 ? 0.06 : 0;
      let v = 0; if (u(S, y, d, 0) < pw * 0.6 + (prev & 1 ? 0.4 : 0)) v |= 1; if (u(S, y, d, 1) < pr * 0.6 + (prev & 2 ? 0.4 : 0)) v |= 2; if (u(S, y, d, 2) < pc * 0.6 + (prev & 4 ? 0.45 : 0)) v |= 4;
      f[d] = v; prev = v; }
    years.push(f); }
  return years;
}
export const maskOf = tags => String(tags || "").toLowerCase().split(/[\s,;]+/).reduce((m, t) => m | (WEATHER[t] || 0), 0);

// ---------------------------------------------------------------- compiling a network for the runs
// input: { seed, today (ISO), acts: [{ id, start, finish (ISO), pct, fastest?, slowest? (working days), after: [ids],
//   with: [ids] (start together), weather: "wind, rain", fixed (a set term), milestone }], risks: [{ id, chance, days, cost, on: activity id | null }],
//   cost: { base, perDay }, planned (ISO, the planned finish) }
// Opt-in visible milestone dates for the 2.0 reference tests; legacy forecasts keep their original convention.
export function compile(input) {
  const acts = input.acts, n0 = acts.length, byId = new Map(acts.map((a, i) => [a.id, i]));
  // the order to work them in: what an activity waits for comes first (a loop in the logic is broken, and counted)
  const preds = acts.map(a => [...(a.after || []).map(id => [byId.get(id), 0]), ...(a.with || []).map(id => [byId.get(id), 1])].filter(([j]) => j !== undefined));
  const order = [], state = new Uint8Array(n0); let loops = 0;
  const visit = i => { if (state[i] === 2) return; if (state[i] === 1) { loops++; return; } state[i] = 1; for (const [j] of preds[i]) visit(j); state[i] = 2; order.push(i); };
  for (let i = 0; i < n0; i++) visit(i);
  const pos = new Int32Array(n0); order.forEach((i, k) => { pos[i] = k; });
  const n = n0, seed = input.seed >>> 0, wT = wdOf(dayOf(input.today));
  const atom = new Uint32Array(n), A = new Float64Array(n), M = new Float64Array(n), B = new Float64Array(n), S0 = new Int32Array(n), F0 = new Int32Array(n), pct = new Float64Array(n), mask = new Uint8Array(n), assumed = [];
  order.forEach((i, k) => { const a = acts[i], s = wdOf(dayOf(a.start)), f = wdOf(dayOf(a.finish)), likely = a.start === a.finish && a.milestone ? 0 : Math.max(1, f - s + 1);
    atom[k] = hashId(a.id); M[k] = likely; S0[k] = s; F0[k] = f; pct[k] = Math.max(0, Math.min(100, +a.pct || 0)); mask[k] = maskOf(a.weather);
    const has = a.fixed || (a.fastest != null && a.slowest != null && a.fastest !== "" && a.slowest !== "");
    A[k] = a.fixed ? likely : has ? Math.min(+a.fastest, likely) : likely ? Math.max(1, Math.round(likely * 0.9)) : 0; B[k] = a.fixed ? likely : has ? Math.max(+a.slowest, likely) : likely ? Math.max(likely, Math.round(likely * 1.4)) : 0;
    if (!has && likely) assumed.push(a.id); });
  // links, in work order: for each activity, the ones before it (kind 0 finish to start, 1 start together)
  const linkFrom = new Int32Array(n + 1), lq = [], lk = [], succ = Array.from({ length: n }, () => []);
  order.forEach((i, k) => { linkFrom[k] = lq.length; for (const [j, kind] of preds[i]) { const q = pos[j]; if (q >= k) continue; lq.push(q); lk.push(kind); succ[q].push([k, kind]); } });
  linkFrom[n] = lq.length;
  const succFrom = new Int32Array(n + 1), sq = [], sk = []; for (let k = 0; k < n; k++) { succFrom[k] = sq.length; for (const [s, kind] of succ[k]) { sq.push(s); sk.push(kind); } } succFrom[n] = sq.length;
  // risks in id order, so a cost sum always adds in the same order
  const risks = (input.risks || []).slice().sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  const rAtom = new Uint32Array(risks.length), rChance = new Float64Array(risks.length), rDays = new Float64Array(risks.length), rCost = new Float64Array(risks.length), rOn = new Int32Array(risks.length);
  risks.forEach((r, x) => { rAtom[x] = hashId(r.id); rChance[x] = +r.chance || 0; rDays[x] = +r.days || 0; rCost[x] = +r.cost || 0; rOn[x] = r.on != null && byId.has(r.on) ? pos[byId.get(r.on)] : -1; });
  // the calendar days of the working days a run can reach, for the weather (three years from the earliest start)
  // open items that hold work (an RFI, a submittal, a permit, a delivery…): each is resolved at the end of its expected
  // day, and nothing it holds can start before the next working day. due: the day it was needed by (for what waiting
  // has already cost); a gate whose day is past and still open resolves today at the earliest.
  const gates = (input.gates || []).slice().sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0), G = gates.length, GW = new Float64Array(G), GD = new Float64Array(G), gl = Array.from({ length: n }, () => []);
  gates.forEach((g, x) => { GD[x] = wdOf(dayOf(g.due || g.date)); GW[x] = Math.max(wdOf(dayOf(g.date)), wT); for (const id of g.holds || []) { const i = byId.get(id); if (i !== undefined) gl[pos[i]].push(x); } });
  const gateFrom = new Int32Array(n + 1), gi = []; for (let k = 0; k < n; k++) { gateFrom[k] = gi.length; gi.push(...gl[k]); } gateFrom[n] = gi.length;
  const w0 = Math.min(wT, ...Array.from(S0)), span = 800, doy = new Uint16Array(span); for (let x = 0; x < span; x++) doy[x] = doyOf(dayOfWd(w0 + x));
  return { seed, n, milestoneDates: input.milestoneDates === true, ids: order.map(i => acts[i].id), atom, A, M, B, S0, F0, pct, mask, linkFrom, LQ: Int32Array.from(lq), LK: Uint8Array.from(lk), succFrom, SQ: Int32Array.from(sq), SK: Uint8Array.from(sk),
    gates: gates.map(g => g.id), GW, GD, gateFrom, GI: Int32Array.from(gi), trackGates: false,
    risks: risks.map(r => r.id), rAtom, rChance, rDays, rCost, rOn, wT, w0, doy, base: +((input.cost || {}).base) || 0, perDay: +((input.cost || {}).perDay) || 0,
    planned: input.planned ? wdOf(dayOf(input.planned)) : Math.max(wT, ...Array.from(F0)), assumed, loops, weather: Array.from(mask).some(Boolean) };
}

// one activity's drawn length in a run: the dice for it alone (what the tests check stays put)
export const lengthDraw = (C, k, r) => tri(C.A[k], C.M[k], C.B[k], u(C.seed, C.atom[k], r, SLOT.length));
export const BINS = 64;   // float, in working days, 0 to 63 (more counts as 63)
export const SLIP0 = 16;  // an activity's finish against its plan, in working days: -16 to +47 in the same 64 bins

// ---------------------------------------------------------------- runs from..to-1
export function runRange(C, from, to) {
  const { n, A, M, B, S0, F0, pct, mask, linkFrom, LQ, LK, succFrom, SQ, SK, atom, seed, rAtom, rChance, rDays, rCost, rOn, wT, w0, doy } = C;
  const N = to - from, finish = new Float64Array(N), cost = new Float64Array(N), crit = new Uint32Array(n), hist = new Uint32Array(n * BINS), fin = new Uint32Array(n * BINS), G = C.GW.length, gfree = C.trackGates ? new Float64Array(N * G).fill(Infinity) : null;
  const st = new Float64Array(n), fi = new Float64Array(n), add = new Float64Array(n), ls = new Float64Array(n), lf = new Float64Array(n), fired = new Uint8Array(rAtom.length);
  const Y = C.weather ? weatherYears() : null;
  for (let r = from; r < to; r++) {
    add.fill(0); let loose = 0, c = C.base;
    for (let x = 0; x < rAtom.length; x++) { fired[x] = u(seed, rAtom[x], r, SLOT.fires) < rChance[x] ? 1 : 0; if (fired[x]) { if (rOn[x] >= 0) add[rOn[x]] += rDays[x]; else loose += rDays[x]; c += rCost[x]; } }
    const year = Y ? Y[Math.floor(u(seed, 0x5eed, r, SLOT.year) * Y.length)] : null;
    let end = -Infinity;
    for (let k = 0; k < n; k++) {
      if (pct[k] >= 100) { st[k] = S0[k]; fi[k] = C.milestoneDates && M[k] === 0 ? S0[k] - 1 : F0[k]; if (F0[k] > end) end = F0[k]; continue; }   // done: as recorded
      const total = M[k] ? tri(A[k], M[k], B[k], u(seed, atom[k], r, SLOT.length)) : 0;
      let len = Math.round(total * (1 - pct[k] / 100) + add[k]); if (M[k] && len < 1) len = 1;
      let s;
      if (pct[k] > 0) s = wT;   // started: the rest of it from today
      else { s = Math.max(S0[k], wT); for (let x = linkFrom[k], e = linkFrom[k + 1]; x < e; x++) { const q = LQ[x], v = LK[x] === 1 ? st[q] : fi[q] + 1; if (v > s) s = v; }
        for (let x = C.gateFrom[k], e = C.gateFrom[k + 1]; x < e; x++) { const v = C.GW[C.GI[x]] + 1; if (v > s) s = v; } }
      let w = s;
      if (year && mask[k] && len) { let left = len, lost = 0; while (left > 0) { const i = w - w0; if (i >= 0 && i < doy.length && (year[doy[i]] & mask[k]) && lost < 2 * len + 5) lost++; else left--; w++; } w -= 1; }
      else w = s + len - 1;
      st[k] = pct[k] > 0 ? Math.min(S0[k], s) : s; fi[k] = w;
      const visible = C.milestoneDates ? Math.max(w, st[k]) : w;
      if (visible > end) end = visible;
    }
    end += loose; finish[r - from] = end;
    // float: the latest each could finish without moving the end, worked backwards
    for (let k = n - 1; k >= 0; k--) {
      const d = fi[k] - st[k]; let L = C.milestoneDates && d < 0 ? end + d : end;
      for (let x = succFrom[k], e = succFrom[k + 1]; x < e; x++) { const s = SQ[x], v = SK[x] === 1 ? ls[s] + d : ls[s] - 1; if (v < L) L = v; }
      lf[k] = L; ls[k] = L - d;
      if (pct[k] < 100) { const fl = L - fi[k]; if (fl <= 0) crit[k]++; hist[k * BINS + Math.max(0, Math.min(BINS - 1, Math.round(fl)))]++; fin[k * BINS + Math.max(0, Math.min(BINS - 1, (C.milestoneDates ? Math.max(fi[k], st[k]) : fi[k]) - F0[k] + SLIP0))]++; }
    }
    cost[r - from] = c + C.perDay * (end - C.planned);
    // each gate's float in this run: how many working days later it could clear without moving the end
    if (gfree) for (let k = 0; k < n; k++) if (pct[k] === 0) for (let x = C.gateFrom[k], e = C.gateFrom[k + 1]; x < e; x++) { const g = C.GI[x], f = ls[k] - (C.GW[g] + 1), at = (r - from) * G + g; if (f < gfree[at]) gfree[at] = Math.max(0, f); }
  }
  return { from, to, finish, cost, crit, hist, fin, gfree };
}

// ---------------------------------------------------------------- putting runs together, and what they say
// parts: runRange results covering 0..N-1 (any split, any order)
export function merge(C, parts) {
  const N = parts.reduce((t, p) => t + (p.to - p.from), 0), finish = new Float64Array(N), cost = new Float64Array(N), crit = new Uint32Array(C.n), hist = new Uint32Array(C.n * BINS), fin = new Uint32Array(C.n * BINS);
  for (const p of parts) { finish.set(p.finish, p.from); cost.set(p.cost, p.from); for (let k = 0; k < C.n; k++) crit[k] += p.crit[k]; for (let x = 0; x < hist.length; x++) { hist[x] += p.hist[x]; if (p.fin) fin[x] += p.fin[x]; } }
  return { N, finish, cost, crit, hist, fin };
}
const Q = [0.1, 0.5, 0.8, 0.9];
// a quantile and how sure of it these many runs are: the 95% interval of the order statistic, as plus or minus
function quant(sorted, q) {
  const N = sorted.length, at = x => sorted[Math.max(0, Math.min(N - 1, x))], half = 1.96 * Math.sqrt(N * q * (1 - q));
  return { v: at(Math.floor(q * N)), band: (at(Math.ceil(q * N + half)) - at(Math.floor(q * N - half))) / 2 };
}
export function summarize(C, m) {
  const sf = Float64Array.from(m.finish).sort(), sc = Float64Array.from(m.cost).sort(), f = {}, c = {};
  for (const q of Q) { const k = "p" + Math.round(q * 100), a = quant(sf, q), b = quant(sc, q); f[k] = isoOf(dayOfWd(a.v)); f[k + "wd"] = a.v; f[k + "band"] = Math.round(a.band * 2) / 2; c[k] = Math.round(b.v); c[k + "band"] = Math.round(b.band); }
  const atoms = {};
  for (let k = 0; k < C.n; k++) { if (C.pct[k] >= 100) continue; const h = m.hist.subarray(k * BINS, (k + 1) * BINS), tot = h.reduce((t, x) => t + x, 0); if (!tot) continue;
    const fq = q => { let acc = 0; for (let b = 0; b < BINS; b++) { acc += h[b]; if (acc >= q * tot) return b; } return BINS - 1; };
    const fh = m.fin.subarray(k * BINS, (k + 1) * BINS), fqq = q => { let acc = 0; for (let b = 0; b < BINS; b++) { acc += fh[b]; if (acc >= q * tot) return b; } return BINS - 1; }, at = b => isoOf(dayOfWd(C.F0[k] + b - SLIP0));
    atoms[C.ids[k]] = { critical: Math.round(m.crit[k] / m.N * 1000) / 1000, float10: fq(0.1), float50: fq(0.5), float90: fq(0.9), finish50: at(fqq(0.5)), finish80: at(fqq(0.8)), slip50: fqq(0.5) - SLIP0, slip80: fqq(0.8) - SLIP0, beyond: fqq(0.8) === BINS - 1 }; }
  return { runs: m.N, finish: f, cost: c, atoms, onTime: Math.round(sf.filter(x => x <= C.planned).length / m.N * 1000) / 1000, planned: isoOf(dayOfWd(C.planned)) };
}
// enough runs: the P80 finish known to within a working day either way, and its cost to within half a per cent
export const settledEnough = (s, minRuns = 2000) => s.runs >= minRuns && s.finish.p80band <= 1 && s.cost.p80band <= Math.max(1, Math.abs(s.cost.p80) * 0.005);

// ---------------------------------------------------------------- the cost of not acting
// What a day of delay costs, run by run: each component a range (low, likely, high), drawn with its own dice (the same
// for every item and every comparison), per working day or per calendar day of the finish moving.
export function delayRates(seed, comps, runs) {
  const wd = new Float64Array(runs), cal = new Float64Array(runs);
  for (const c of comps) { const a = hashId("delay:" + c.id); for (let r = 0; r < runs; r++) { const v = tri(+c.low, +c.likely, +c.high, u(seed, a, r, SLOT.share)); if (c.per === "calendar day") cal[r] += v; else wd[r] += v; } }
  return { wd, cal };
}
// every gate of a network priced in one go (what a worker is given): the shared base runs, then each gate
export function priceGates(C, comps, runs, N) { const Ct = { ...C, trackGates: true }, base = runRange(Ct, 0, runs), rates = delayRates(C.seed, comps, runs); return C.gates.map((id, g) => costOfWaiting(Ct, g, base, rates, N)); }
export const withGate = (C, g, w) => { const GW = Float64Array.from(C.GW); GW[g] = w; return { ...C, GW }; };
const qOf = (arr, q) => { const s = Float64Array.from(arr).sort(); return s[Math.max(0, Math.min(s.length - 1, Math.floor(q * s.length)))]; };
const costRun = (C, a, b, rates, r) => { const wds = a.finish[r] - b.finish[r], cal = dayOfWd(a.finish[r]) - dayOfWd(b.finish[r]); return wds * rates.wd[r] + cal * rates.cal[r]; };
// one gate (an open item): with the same dice, the forecast with it cleared on its expected day against cleared N
// working days later; how much float it has; when it starts costing and what it costs then; what waiting past the
// day it was needed has cost so far. base: runRange(C with trackGates, 0, runs), shared by every gate.
export function costOfWaiting(C, g, base, rates, N = 7) {
  const runs = base.finish.length, G = C.GW.length, exp = C.GW[g], per = (a, b, n) => { const out = new Float64Array(runs); for (let r = 0; r < runs; r++) out[r] = costRun(C, a, b, rates, r) / n; return out; };
  const slipPer = (a, b, n) => { const out = new Float64Array(runs); for (let r = 0; r < runs; r++) out[r] = (a.finish[r] - b.finish[r]) / n; return out; };
  const later = runRange(withGate(C, g, exp + N), 0, runs), now = per(later, base, N), slipNow = slipPer(later, base, N);
  const free = new Float64Array(runs); for (let r = 0; r < runs; r++) free[r] = base.gfree[r * G + g];
  const free50 = qOf(free, 0.5), out = { expected: isoOf(dayOfWd(exp)), n: N, perDay: { p50: qOf(now, 0.5), p80: qOf(now, 0.8) }, slipPerDay: { p50: qOf(slipNow, 0.5), p80: qOf(slipNow, 0.8) },
    free: { p10: qOf(free, 0.1), p50: free50, p90: qOf(free, 0.9) } };
  if (!isFinite(free50) || free50 > 1000) { out.status = "never"; return out; }
  // costing now: one more day of waiting moves the finish in at least half the runs (worked out, not read off the float:
  // a later start can also move work into or out of a season, which the float alone doesn't see)
  const one = runRange(withGate(C, g, exp + 1), 0, runs); let moved = 0; for (let r = 0; r < runs; r++) if (one.finish[r] > base.finish[r]) moved++;
  out.movesNow = moved / runs;
  if (free50 <= 0 || moved * 2 >= runs) { out.status = "costing"; if (!(out.perDay.p50 > 0)) { const d1 = per(one, base, 1); out.perDay = { p50: qOf(d1, 0.5), p80: qOf(d1, 0.8) }; } }
  else {
    // free for now: it costs nothing until its float runs out, then this much a day
    out.status = "free"; out.freeUntil = isoOf(dayOfWd(exp + free50)); out.perDay = { p50: 0, p80: 0 };
    const A = runRange(withGate(C, g, exp + free50), 0, runs), B = runRange(withGate(C, g, exp + free50 + N), 0, runs), after = per(B, A, N);
    out.after = { p50: qOf(after, 0.5), p80: qOf(after, 0.8) };
    if (!(out.after.p80 > 0)) out.status = "never";
  }
  // past the day it was needed and still open: what the wait has cost so far, against clearing it on that day
  const due = C.GD[g];
  if (due < exp) {
    const onTime = runRange({ ...withGate(C, g, due), trackGates: true }, 0, runs), so = new Float64Array(runs), fd = new Float64Array(runs);
    for (let r = 0; r < runs; r++) { so[r] = costRun(C, base, onTime, rates, r); fd[r] = onTime.gfree[r * G + g]; }
    const f = qOf(fd, 0.5), p50 = qOf(so, 0.5), p80 = qOf(so, 0.8);
    out.due = isoOf(dayOfWd(due));
    if (p80 > 0 && isFinite(f)) out.soFar = { p50, p80, since: isoOf(dayOfWd(due + f + 1)) };
  }
  return out;
}
