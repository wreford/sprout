// TaskIAP Interactive Planning, the core: what travels from Xtrůd to the room (a plan packet), the critical path worked on
// working days, pulled back from the milestone, and what comes back (the changes, written into the Sprout file).
// No DOM here: the room (plan.js) and Xtrůd (app.js) both use it, and the tests run it.
import { fdate } from "./dates.js";

// ---- packets: JSON, deflated, base64url (short enough for a link or a QR code)
const b64 = bytes => { let s = ""; for (const b of bytes) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const unb64 = s => { const t = atob(s.replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from(t, c => c.charCodeAt(0)); };
export async function pack(obj) {
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  if (typeof CompressionStream !== "undefined") { const out = await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer(); return "z" + b64(new Uint8Array(out)); }
  return "j" + b64(bytes);
}
// inflate, but stop at a size no honest packet reaches: a link can't be made to fill the memory
export async function inflateCapped(bytes, max) {
  const rd = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader(), parts = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; n += value.length; if (n > max) { rd.cancel(); throw new Error("too big to open"); } parts.push(value); }
  const out = new Uint8Array(n); let at = 0; for (const p of parts) { out.set(p, at); at += p.length; } return out;
}
export async function unpack(s) {
  let bytes = unb64(s.slice(1));
  if (s[0] === "z") bytes = await inflateCapped(bytes, 8 << 20);
  return JSON.parse(new TextDecoder().decode(bytes));
}

// ---- from Xtrůd: the schedule as the room needs it. Day numbers are days since 1970-01-01 (UTC), as in schedule.js
export const hashOf = text => { let h = 2166136261; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
export function packetOf(sched, { title, doc, code, rates, authorities }) {
  const acts = sched.rows.map(r => ({ n: r.name, a: r.area || "", d: r.milestone ? 0 : r.days, f: r.fastest ?? null, s: r.slowest ?? null, c: r.crew || "", k: r.crewSize || 0,
    l: (r.links || []).map(x => [x.name, x.type || "FS", x.lag || 0]), m: !!r.milestone, due: r.due ?? null, es: r.start, ef: r.finish, nb: r.notBefore ?? null, done: r.finished != null, line: r.line, i: (r.installs || []).length, o: r.owner || null, cm: r.committed === true ? "" : r.committed || null }));
  const gates = (sched.gates || []).map(g => ({ n: g.name, what: g.what, by: g.by, passed: !!g.passed, kind: g.kind || "constraint" }));
  const crews = {}; for (const [k, v] of Object.entries(rates || {})) crews[k] = { rate: v.rate ?? null, limit: v.limit ?? (sched.limits || {})[k] ?? null };
  for (const [k, v] of Object.entries(sched.limits || {})) crews[k] = crews[k] || { rate: null, limit: v };
  return { v: 1, title, doc, made: new Date().toISOString().slice(0, 10), start: sched.first, week: sched.week || 5, holidays: [...(sched.holidays || [])], acts, gates, crews, hash: code ? hashOf(code) : null, authorities: authorities || [] };
}

// ---- the calendar: working days (Monday to Friday, or six or seven days) less the holidays
export function calendar(week = 5, holidays = []) {
  // a week of no working days would leave no day to work on: anything but one to seven is taken as five
  week = Math.round(+week); if (!(week >= 1 && week <= 7)) week = 5;
  const off = new Set(holidays || []), dow = d => (((d % 7) + 7) % 7 + 3) % 7;   // 0 Monday … 6 Sunday (day 0, 1970-01-01, was a Thursday)
  const works = d => dow(d) < week && !off.has(d);
  // a table over a window of days: how many working days come before each day, and the working days in order, so
  // "n working days on" and "working days between" are a lookup, not a walk. It grows when asked outside the window.
  let lo = 0, hi = -1, before = new Int32Array(0), W = new Int32Array(0);
  // the margin grows with the window, so a long plan walked day by day rebuilds the table a few times, not once per 400 days
  const ensure = (a, b) => { if (a >= lo && b <= hi) return; const pad = Math.max(400, hi - lo), nlo = Math.min(a, hi < lo ? a : lo) - (a < lo || hi < lo ? pad : 0), nhi = Math.max(b, hi) + (b > hi || hi < lo ? pad : 0), n = nhi - nlo + 2; before = new Int32Array(n); const w = [];
    for (let d = nlo, k = 0; d <= nhi + 1; d++) { before[d - nlo] = k; if (works(d) && d <= nhi) { w.push(d); k++; } } W = Int32Array.from(w); lo = nlo; hi = nhi; };
  const index = d => { ensure(d, d); return before[d - lo]; };   // working days before d (in the window)
  // a long run of holidays (a winter shutdown, a strike) can outlast the window: it grows, up to ten years, until a
  // working day turns up
  const next = d => { ensure(d, d + 30); let i = before[d - lo]; for (let span = 400; i >= W.length && span <= 3700; span *= 3) { ensure(d, d + span); i = before[d - lo]; } return W[i]; };
  const prev = d => { ensure(d - 30, d); let i = before[d + 1 - lo] - 1; for (let span = 400; i < 0 && span <= 3700; span *= 3) { ensure(d - span, d); i = before[d + 1 - lo] - 1; } return W[i]; };
  const add = (d, n) => { d = next(d); let i = before[d - lo] + n; if (i < 0 || i >= W.length) { ensure(Math.min(d, d + n * 2) - 30, Math.max(d, d + n * 2) + 30); i = before[d - lo] + n; } return W[i]; };   // n working days on
  const between = (a, b) => { ensure(Math.min(a, b), Math.max(a, b)); return before[b - lo] - before[a - lo]; };
  const at = i => W[i];   // the i-th working day of the window (after index())
  return { works, next, prev, add, between, index, at };
}
export const dayISO = d => new Date(d * 864e5).toISOString().slice(0, 10);
export const dayShort = d => fdate(d);   // always DDMMMYYYY
export const isoDay = s => Math.round(Date.parse(s + "T00:00:00Z") / 864e5);

// ---- the critical path on working days. acts: [{ n, d, l: [[pred, type, lag]], m, nb }]; gates fix a day; returns
// for each: es and ef (calendar days), late start and finish against the target (the latest due of a milestone, or the
// finish), float in working days, and whether it is critical; the finish, and the milestones met or missed
export function cpm(acts, gates, start, cal, { target = null } = {}) {
  const by = new Map(acts.map(a => [a.n, a])), gate = new Map((gates || []).map(g => [g.n, g])), out = new Map(), order = [], seen = new Set();
  // predecessors first, walked with a stack of our own rather than recursion, so a chain of thousands of activities
  // (a big P6 import) can't run the browser out of stack; a loop is named by the work in it, not all the work walked
  // on the way there
  for (const root of acts) { if (seen.has(root.n)) continue; const path = [root], at = [0], on = new Set([root.n]);
    while (path.length) { const a = path[path.length - 1], ls = a.l || [];
      if (at[at.length - 1] < ls.length) { const p = ls[at[at.length - 1]++][0]; if (!by.has(p) || seen.has(p)) continue;
        if (on.has(p)) { const names = path.map(x => x.n); throw new Error(`${p} waits for itself (a loop through ${[...names.slice(names.indexOf(p)), p].join(" → ")})`); }
        const q = by.get(p); path.push(q); at.push(0); on.add(p); continue; }
      path.pop(); at.pop(); on.delete(a.n); if (!seen.has(a.n)) { seen.add(a.n); order.push(a); } } }
  const s0 = cal.next(start);
  for (const a of order) {
    // a duration that isn't a number (a blank cell in an import) is a day, not a date of NaN that spreads to everything after it
    const d = a.m ? 0 : Number.isFinite(+a.d) ? Math.max(1, Math.round(+a.d)) : 1; let es = cal.next(a.nb != null ? Math.max(a.nb, s0) : s0);
    for (const [p, type, lag] of a.l || []) {
      if (gate.has(p)) { es = Math.max(es, cal.next(gate.get(p).by + 1)); continue; }   // work waits for the day after a gate's date (passed or not, as Xtrůd has it)
      const q = out.get(p); if (!q) continue;
      const t = type || "FS", lg = lag || 0;
      if (t === "SS") es = Math.max(es, cal.add(q.es, lg));
      else if (t === "FF") es = Math.max(es, cal.add(q.ef, lg - d + 1));
      else if (t === "SF") es = Math.max(es, cal.add(q.es, lg - d + 1));
      else es = Math.max(es, cal.add(q.ef, lg + 1));   // a milestone too is dated the working day after its last work ends, as in Xtrůd
    }
    es = cal.next(es); const ef = d === 0 ? es : cal.add(es, d - 1);
    out.set(a.n, { n: a.n, d, es, ef, m: !!a.m });
  }
  const finish = out.size ? Math.max(...[...out.values()].map(r => r.ef)) : s0;   // no work at all finishes the day it starts
  const tgt = target ?? finish;   // float against the plan's own finish: the critical path; each milestone's due is checked on its own
  // backward: each finishes in time for what follows (FS), the last by the target
  const succ = new Map(acts.map(a => [a.n, []])); for (const a of acts) for (const [p, type, lag] of a.l || []) if (succ.has(p)) succ.get(p).push([a.n, type || "FS", lag || 0]);
  for (const a of [...order].reverse()) {
    const r = out.get(a.n); let lf = cal.prev(tgt);
    for (const [s, type, lag] of succ.get(a.n)) { const q = out.get(s); if (!q) continue;
      if (type === "SS") lf = Math.min(lf, cal.add(cal.add(q.ls, -lag), Math.max(0, r.d - 1)));
      else if (type === "FF") lf = Math.min(lf, cal.add(q.lf, -lag));
      else if (type === "SF") lf = Math.min(lf, cal.add(cal.add(q.lf, -lag), Math.max(0, r.d - 1)));   // it must start by the day the follower may finish
      else lf = Math.min(lf, cal.add(q.ls, -lag - 1)); }
    r.lf = lf; r.ls = r.d === 0 ? lf : cal.add(lf, -(r.d - 1)); r.float = cal.between(r.es, r.ls); r.critical = r.float <= 0;
  }
  const milestones = acts.filter(a => a.m).map(a => { const r = out.get(a.n); return { n: a.n, at: r.ef, due: a.due, late: a.due != null && r.ef > a.due ? Math.max(1, cal.between(a.due, r.ef)) : 0 }; });   // a due date on a weekend, met on the Monday after, is still missed
  return { rows: out, finish, target: tgt, late: Math.max(0, ...milestones.map(m => m.late)), milestones, order: order.map(a => a.n) };
}

// ---- a session's activities from the packet, with what the room changed laid over them
export function sessionActs(packet, state) {
  return packet.acts.map(a => { const s = (state && state.acts && state.acts[a.n]) || {}, needs = s.needs, ov = s.overlap || {};
    const l = needs ? needs.map(n => ov[n] != null ? [n, "SS", ov[n]] : (a.l.find(x => x[0] === n) || [n, "FS", 0])) : a.l.map(x => ov[x[0]] != null ? [x[0], "SS", ov[x[0]]] : x);
    const held = (s.constraints || []).filter(c => !c.cleared && c.by != null).map(c => c.by + 1);   // an open constraint holds the work until the day after it is cleared
    // a piece moved later on the wall (a sticky note dragged a week on) starts no sooner than the day it was moved to;
    // moved back to where nothing holds it, it is null again and starts when its work before it lets it
    const nb0 = s.notBefore != null ? s.notBefore : a.nb;
    return { ...a, d: s.days ?? a.d, f: s.fast ?? a.f, s: s.slow ?? a.s, k: s.crewSize ?? a.k, l, nb: held.length ? Math.max(nb0 ?? -Infinity, ...held) : nb0 }; });
}
// every piece of work has a range: its short (fastest) and long (slowest) days. Where the plan gives none, the room
// assumes one (four fifths to half again, the forecast's own default) and says it's assumed, so no card goes without
export function rangeOf(a) {
  if (!a || a.m) return null; const d = Math.max(1, a.d || 1), has = a.f != null && a.s != null;
  return { short: a.f != null ? a.f : Math.max(1, Math.round(d * 0.8)), long: a.s != null ? a.s : Math.max(d, Math.round(d * 1.5)), assumed: !has };
}
// a Monte Carlo of the room's plan: each piece of work drawn between its fastest and slowest (triangular; without
// them, a little faster to rather slower), the critical path worked out each run. Returns each milestone's chance of
// making its due date, and the P50 and P80 finish
export function chances(acts, gates, start, cal, runs = 400, seed = 7) {
  runs = Math.max(1, Math.round(runs) || 1);
  let x = seed >>> 0 || 1; const rnd = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
  // fastest above the likely, or slowest below it (as a hand-typed estimate can be), is read in order, not as NaN
  const tri = (a, m, b) => { if (a > b) [a, b] = [b, a]; a = Math.min(a, m); b = Math.max(b, m); /* a length set outside the short–long range widens it */ if (b <= a) return m; const u = rnd(), c = (m - a) / (b - a); return u < c ? a + Math.sqrt(u * (b - a) * (m - a)) : b - Math.sqrt((1 - u) * (b - a) * (b - m)); };
  // compiled once: the order, each link as (predecessor, kind, lag), each earliest start, all in working-day numbers
  const order = cpm(acts, gates, start, cal).order, by = new Map(acts.map(a => [a.n, a])), ix = new Map(order.map((n, i) => [n, i])), n = order.length;
  const gate = new Map((gates || []).map(g => [g.n, g])), s0 = cal.next(start), base = cal.index(s0);
  const D0 = new Float64Array(n), F = new Float64Array(n), S = new Float64Array(n), M = new Uint8Array(n), E0 = new Int32Array(n), from = [0], LP = [], LT = [], LL = [];
  order.forEach((name, i) => { const a = by.get(name); M[i] = a.m ? 1 : 0; D0[i] = Number.isFinite(+a.d) ? +a.d : 1; F[i] = a.f ?? Math.max(1, D0[i] * 0.9); S[i] = a.s ?? D0[i] * 1.3;
    let e = cal.index(cal.next(a.nb != null ? Math.max(a.nb, s0) : s0)) - base;
    for (const [p, type, lag] of a.l || []) { if (gate.has(p)) { e = Math.max(e, cal.index(cal.next(gate.get(p).by + 1)) - base); continue; } if (!ix.has(p)) continue; LP.push(ix.get(p)); LT.push({ SS: 1, FF: 2, SF: 3 }[type] || 0); LL.push(lag || 0); }
    E0[i] = e; from.push(LP.length); });
  const ms = order.map((nm, i) => [nm, i]).filter(([nm]) => by.get(nm).m && by.get(nm).due != null), made = new Map(ms.map(([nm]) => [nm, 0])), fin = new Float64Array(runs), ES = new Int32Array(n), EF = new Int32Array(n);
  const DRV = new Int32Array(n), CRIT = new Float64Array(n);   // which predecessor set each start, and how often each piece drove the finish
  for (let r = 0; r < runs; r++) {
    let last = 0;
    for (let i = 0; i < n; i++) {
      const d = M[i] ? 0 : Math.max(1, Math.round(tri(F[i], D0[i], S[i]))); let es = E0[i];
      DRV[i] = -1; for (let k = from[i]; k < from[i + 1]; k++) { const q = LP[k], t = LT[k], lg = LL[k]; const v = t === 1 ? ES[q] + lg : t === 2 ? EF[q] + lg - d + 1 : t === 3 ? ES[q] + lg - d + 1 : EF[q] + lg + 1; if (v > es || (v === es && DRV[i] < 0 && v > E0[i])) { es = v; DRV[i] = q; } }
      ES[i] = es; EF[i] = d === 0 ? es : es + d - 1; if (EF[i] > last) last = EF[i];
    }
    { let at = -1; for (let i = 0; i < n; i++) if (EF[i] === last && (at < 0 || !M[i])) at = i; for (let k = 0; at >= 0 && k < n; k++) { CRIT[at]++; at = DRV[at]; } }
    fin[r] = cal.at(base + last); for (const [nm, i] of ms) if (cal.at(base + EF[i]) <= by.get(nm).due) made.set(nm, made.get(nm) + 1);
  }
  fin.sort();
  const crit = {}; order.forEach((nm, i) => { if (CRIT[i]) crit[nm] = CRIT[i] / runs; });
  return { runs, p50: fin[Math.floor(runs * 0.5)], p80: fin[Math.floor(runs * 0.8)], made: Object.fromEntries([...made].map(([k, v]) => [k, v / runs])), crit, finishes: Array.from(fin) };
}
// where one more person takes the most off the finish: critical work only, the days it would save, per person added
export function bestBuy(acts, rows) {
  let best = null;
  for (const a of acts) { const r = rows.get(a.n); if (!r || !r.critical || a.m || !a.k) continue; const now = r.d, then = Math.max(a.f ?? 1, Math.ceil(a.k * now / (a.k + 1))), gain = now - then;
    if (gain > 0 && (!best || gain > best.gain || (gain === best.gain && a.k < best.k))) best = { n: a.n, gain, k: a.k, then }; }
  return best;
}
// what it would take to make a due date: one person at a time on the critical piece where it saves the most, until the
// milestone is on time or nothing more helps. Returns the steps (each piece's new crew and days) and the finish it gives
export function autoPull(packet, state, start, cal, milestone, { maxSteps = 30 } = {}) {
  const acts = JSON.parse(JSON.stringify(state.acts || {})), steps = new Map(), ms = packet.acts.find(a => a.n === milestone); if (!ms || ms.due == null) return null;
  let w = cpm(sessionActs(packet, { acts }), packet.gates, start, cal);
  for (let k = 0; k < maxSteps; k++) {
    const m = w.milestones.find(x => x.n === milestone); if (!m || m.at <= ms.due) break;
    const b = bestBuy(sessionActs(packet, { acts }), w.rows); if (!b) break;
    const a = acts[b.n] = acts[b.n] || {}; a.crewSize = b.k + 1; a.days = b.then; steps.set(b.n, { n: b.n, k: b.k + 1, d: b.then });
    w = cpm(sessionActs(packet, { acts }), packet.gates, start, cal);
  }
  const m = w.milestones.find(x => x.n === milestone);
  return { steps: [...steps.values()], at: m && m.at, due: ms.due, made: !!m && m.at <= ms.due, acts };
}
// people on site each working day, by trade, from the crew sizes
export function crewLoad(acts, rows, cal) {
  const by = new Map(); for (const a of acts) { const r = rows.get(a.n); if (!r || a.m || !a.k) continue; const c = a.c || "General contractor";
    for (let d = r.es; d <= r.ef; d++) if (cal.works(d)) { const m = by.get(d) || {}; m[c] = (m[c] || 0) + a.k; by.set(d, m); } }
  return by;
}

// ---- back to Xtrůd: each change the room made, as a line of Sprout changed. Activities are found by name
// (name : activity ["area", days, …]); a duration, the plain names in its after list, its crew size; constraints and
// promises not kept become comments above it. Returns { code, changes: [{ name, what, from, to }] }
// the kinds of constraint the room knows, as the Sprout gate each becomes
const GATE_WORD = { Drawings: "engineering-package", Information: "engineering-package", Materials: "procurement-package", Equipment: "procurement-package", Permit: "permit", Inspection: "permit", Access: "access" };
function bracketEnd(s, i) { let depth = 0; for (let k = i; k < s.length; k++) { if (s[k] === "[") depth++; else if (s[k] === "]") { depth--; if (depth === 0) return k; } else if (s[k] === '"') { k++; while (k < s.length && s[k] !== '"') k++; } } return -1; }
function splitTop(s) { const out = []; let depth = 0, cur = "", q = false; for (const c of s) { if (c === '"') q = !q; if (!q && c === "[") depth++; if (!q && c === "]") depth--; if (!q && depth === 0 && c === ",") { out.push(cur.trim()); cur = ""; } else cur += c; } if (cur.trim()) out.push(cur.trim()); return out; }
export function applyBack(code, result, packet) {
  const lines = code.split("\n"), changes = [], orig = new Map(packet.acts.map(a => [a.n, a])), stamp = result.when || new Date().toISOString().slice(0, 10);
  const taken = new Set(lines.map(l => (/^\s*([\w-]+)\s*:/.exec(l) || [])[1]).filter(Boolean));
  const inserts = [];
  for (const [name, s] of Object.entries(result.acts || {})) {
    const o = orig.get(name); if (!o) continue;
    const at = lines.findIndex(l => new RegExp(`^\\s*${name.replace(/[-]/g, "\\-")}\\s*:\\s*(activity|milestone)\\s*\\[`).test(l)); if (at < 0) continue;
    let line = lines[at]; const open = line.indexOf("["), close = bracketEnd(line, open); if (close < 0) continue;
    const parts = splitTop(line.slice(open + 1, close)), isAct = /:\s*activity\s*\[/.test(line);
    if (isAct && s.days != null && s.days !== o.d && /^\d+(\.\d+)?$/.test(parts[1] || "")) { changes.push({ name, what: "days", from: o.d, to: s.days }); parts[1] = String(s.days);
      if (o.f != null && s.days < o.f) { const i = parts.findIndex(p => /^fastest\s*:/.test(p)); if (i >= 0) parts[i] = `fastest : ${s.days}`; } }
    // a range set in the room: fastest and slowest on the activity's line, put in where it had none
    for (const [k, word, was] of [["fast", "fastest", o.f], ["slow", "slowest", o.s]]) if (isAct && s[k] != null && s[k] !== was) { const i = parts.findIndex(p => new RegExp(`^${word}\\s*:`).test(p)), v = `${word} : ${s[k]}`; if (i >= 0) parts[i] = v; else parts.push(v); changes.push({ name, what: word, from: was ?? "none", to: s[k] }); }
    if (isAct && s.crewSize != null && s.crewSize !== o.k) { const i = parts.findIndex(p => /^crew-size\s*:/.test(p)); if (i >= 0) { changes.push({ name, what: "crew size", from: o.k, to: s.crewSize }); parts[i] = `crew-size : ${s.crewSize}`; } }
    if (s.due !== undefined && s.due !== o.due && !isAct) { const i = parts.findIndex(p => /^due\s*:/.test(p)); const v = s.due == null ? null : `due : ${dayISO(s.due)}`;
      if (i >= 0) { if (v) parts[i] = v; else parts.splice(i, 1); } else if (v) parts.push(v); changes.push({ name, what: "due", from: o.due != null ? dayISO(o.due) : "none", to: s.due != null ? dayISO(s.due) : "none" }); }
    const gatesHere = [], indentHere = (/^(\s*)/.exec(line) || ["", ""])[1];
    for (const c of s.constraints || []) { if (c.cleared) continue;
      const word = GATE_WORD[c.kind] || "gate", by = c.by != null ? c.by : (o.es != null ? o.es - 1 : null); if (by == null) continue;
      let g = (name + "-" + String(c.what).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")).slice(0, 40).replace(/-+$/, ""), k = 2; while (taken.has(g)) g = g.replace(/-\d+$/, "") + "-" + k++; taken.add(g);
      gatesHere.push({ g, text: `${indentHere}${g} : ${word} [${JSON.stringify(String(c.what))}, ${dayISO(by)}]`, owner: c.owner, kind: c.kind }); }
    const ov = s.overlap || {}, i = parts.findIndex(p => /^after\s*:/.test(p)), oldTokens = i >= 0 ? splitTop(parts[i].replace(/^after\s*:\s*\[/, "").replace(/\]$/, "")) : [];
    const tokenName = t => /^[\w-]+$/.test(t) ? t : (/\[\s*([\w-]+)/.exec(t) || [])[1];
    const needs = s.needs || o.l.map(x => x[0]), was = oldTokens.join(", ");
    const tokens = needs.map(n => ov[n] != null ? `starts-with [${n}, ${ov[n]}]` : (oldTokens.find(t => tokenName(t) === n) || n)).concat(gatesHere.map(x => x.g));
    if (tokens.join(", ") !== was && (s.needs || Object.keys(ov).length || gatesHere.length)) {
      const list = `after : [${tokens.join(", ")}]`; if (i >= 0) parts[i] = list; else parts.splice(isAct ? 2 : 1, 0, list);
      changes.push({ name, what: "waits for", from: was || "nothing", to: tokens.join(", ") }); }
    for (const x of gatesHere) changes.push({ name, what: "new gate", from: "", to: `${x.g}${x.owner ? ` (${x.owner} clears it)` : ""}` });
    if (s.promise === true || s.promise === false || s.recommit === false) {
      for (const k of ["committed", "not-committed"]) { const i2 = parts.findIndex(p => new RegExp(`^${k}\\s*:`).test(p)); if (i2 >= 0) parts.splice(i2, 1); }
      if (s.promise === true) parts.push(`committed : ${JSON.stringify(s.by || "yes")}`); else if (s.promise === false) parts.push(`not-committed : ${JSON.stringify(s.why || "not yet")}`);
      changes.push({ name, what: s.promise === true ? "committed" : s.promise === false ? "not committed" : "commitment done", from: "", to: s.promise === true ? (s.by || "yes") : s.promise === false ? (s.why || "not yet") : "cleared" }); }
    lines[at] = line.slice(0, open + 1) + parts.join(", ") + line.slice(close);
    const indent = (/^(\s*)/.exec(lines[at]) || ["", ""])[1], notes = [];
    for (const x of gatesHere) notes.push(`${indent}-- constraint from planning ${stamp}${x.kind ? ` (${x.kind.toLowerCase()})` : ""}${x.owner ? `, owner: ${x.owner}` : ""}`, x.text);
    if (s.daysWhy && s.days != null && s.days !== o.d) notes.push(`${indent}-- ${o.d} → ${s.days} days in planning ${stamp}: ${s.daysWhy}`);
    if (s.note) notes.push(...String(s.note).split(/\n+/).filter(Boolean).slice(0, 4).map(t => `${indent}-- note from planning ${stamp}: ${t.slice(0, 160)}`));
    // a commitment is part of the work's own line: committed : "Sam", or not-committed : "the reason"
    if (notes.length) { inserts.push([at, notes]); const said = notes.filter(n => /^\s*-- (note from|\d+ → \d+ days)/.test(n)); if (said.length) changes.push({ name, what: "notes", from: "", to: said.map(n => n.trim().replace(/^-- /, "")).join("; ") }); }
  }
  for (const [at, notes] of inserts.sort((a, b) => b[0] - a[0])) lines.splice(at, 0, ...notes);
  if (result.session) { const x = result.session; let nm = "session-" + String(x.code || "room").toLowerCase(), k = 2; while (taken.has(nm)) nm = "session-" + String(x.code || "room").toLowerCase() + "-" + k++;
    while (lines.length && lines[lines.length - 1] === "") lines.pop();
    lines.push(`${nm} : planning-session [${JSON.stringify(x.room)}, ${x.day}, people : ${x.people || 0}, changes : ${x.changes || 0}, committed : ${x.committed || 0}${x.ppc != null ? `, ppc : ${Math.round(x.ppc * 100) / 100}` : ""}]`, "");
    changes.push({ name: nm, what: "session recorded", from: "", to: `${x.room}, ${x.people || 0} people` }); }
  return { code: lines.join("\n"), changes };
}

// ---- the room's awards: a little fun at the end, each for something worth doing in a real pull plan
export function awards(packet, state, players) {
  const out = [], acts = state.acts || {}, by = (f, who = s => s.by && players[s.by] && players[s.by].name) => { const m = new Map(); for (const [n, s] of Object.entries(acts)) { const name = who(s); if (name) m.set(name, (m.get(name) || 0) + f(n, s)); } return [...m].sort((a, b) => b[1] - a[1])[0]; };
  const orig = new Map(packet.acts.map(a => [a.n, a]));
  const hunter = (() => { const m = new Map(); for (const s of Object.values(acts)) for (const c of s.constraints || []) if (c.from) m.set(c.from, (m.get(c.from) || 0) + 1); return [...m].sort((a, b) => b[1] - a[1])[0]; })(); if (hunter && hunter[1]) out.push(["Constraint hunter", hunter[0], `${hunter[1]} constraint${hunter[1] === 1 ? "" : "s"} found before they bit`]);
  const cutter = by((n, s) => Math.max(0, (orig.get(n).d || 0) - (s.days ?? orig.get(n).d))); if (cutter && cutter[1]) out.push(["Critical-path hero", cutter[0], `${cutter[1]} working day${cutter[1] === 1 ? "" : "s"} taken out`]);
  const honest = by((n, s) => Math.max(0, (s.days ?? orig.get(n).d) - (orig.get(n).d || 0))); if (honest && honest[1]) out.push(["The realist", honest[0], `added ${honest[1]} day${honest[1] === 1 ? "" : "s"} the plan was missing`]);
  const promiser = by((n, s) => s.promise === true ? 1 : 0, s => s.promisedBy); if (promiser && promiser[1]) out.push(["Hand on heart", promiser[0], `${promiser[1]} promise${promiser[1] === 1 ? "" : "s"} made`]);
  const linker = by((n, s) => s.needs ? Math.abs(s.needs.length - orig.get(n).l.length) : 0); if (linker && linker[1]) out.push(["The connector", linker[0], `${linker[1]} hand-off${linker[1] === 1 ? "" : "s"} redrawn`]);
  return out;
}
