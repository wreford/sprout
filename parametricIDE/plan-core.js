// TaskIAP planning room, the core: what travels from Xtrůd to the room (a plan packet), the critical path worked on
// working days, pulled back from the milestone, and what comes back (the changes, written into the Sprout file).
// No DOM here: the room (plan.js) and Xtrůd (app.js) both use it, and the tests run it.

// ---- packets: JSON, deflated, base64url (short enough for a link or a QR code)
const b64 = bytes => { let s = ""; for (const b of bytes) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const unb64 = s => { const t = atob(s.replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from(t, c => c.charCodeAt(0)); };
export async function pack(obj) {
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  if (typeof CompressionStream !== "undefined") { const out = await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer(); return "z" + b64(new Uint8Array(out)); }
  return "j" + b64(bytes);
}
export async function unpack(s) {
  let bytes = unb64(s.slice(1));
  if (s[0] === "z") bytes = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
  return JSON.parse(new TextDecoder().decode(bytes));
}

// ---- from Xtrůd: the schedule as the room needs it. Day numbers are days since 1970-01-01 (UTC), as in schedule.js
export function packetOf(sched, { title, doc, code }) {
  const acts = sched.rows.map(r => ({ n: r.name, a: r.area || "", d: r.milestone ? 0 : r.days, f: r.fastest ?? null, s: r.slowest ?? null, c: r.crew || "", k: r.crewSize || 0,
    l: (r.links || []).map(x => [x.name, x.type || "FS", x.lag || 0]), m: !!r.milestone, due: r.due ?? null, es: r.start, ef: r.finish, nb: r.notBefore ?? null, done: r.finished != null, line: r.line }));
  const gates = (sched.gates || []).map(g => ({ n: g.name, what: g.what, by: g.by, passed: !!g.passed, kind: g.kind || "constraint" }));
  return { v: 1, title, doc, made: new Date().toISOString().slice(0, 10), start: sched.first, week: sched.week || 5, holidays: [...(sched.holidays || [])], acts, gates, code: code || null };
}

// ---- the calendar: working days (Monday to Friday, or six or seven days) less the holidays
export function calendar(week = 5, holidays = []) {
  const off = new Set(holidays), dow = d => (((d % 7) + 7) % 7 + 3) % 7;   // 0 Monday … 6 Sunday (day 0, 1970-01-01, was a Thursday)
  const works = d => dow(d) < week && !off.has(d);
  const next = d => { while (!works(d)) d++; return d; }, prev = d => { while (!works(d)) d--; return d; };
  const add = (d, n) => { d = next(d); while (n > 0) { d++; if (works(d)) n--; } while (n < 0) { d--; if (works(d)) n++; } return d; };   // n working days on
  const between = (a, b) => { let n = 0; if (a <= b) { for (let d = a; d < b; d++) if (works(d)) n++; } else for (let d = b; d < a; d++) if (works(d)) n--; return n; };
  return { works, next, prev, add, between };
}
export const dayISO = d => new Date(d * 864e5).toISOString().slice(0, 10);
export const dayShort = d => new Date(d * 864e5).toLocaleDateString("en-CA", { month: "short", day: "numeric", timeZone: "UTC" });
export const isoDay = s => Math.round(Date.parse(s + "T00:00:00Z") / 864e5);

// ---- the critical path on working days. acts: [{ n, d, l: [[pred, type, lag]], m, nb }]; gates fix a day; returns
// for each: es and ef (calendar days), late start and finish against the target (the latest due of a milestone, or the
// finish), float in working days, and whether it is critical; the finish, and the milestones met or missed
export function cpm(acts, gates, start, cal, { target = null } = {}) {
  const by = new Map(acts.map(a => [a.n, a])), gate = new Map((gates || []).map(g => [g.n, g])), out = new Map(), order = [], seen = new Set(), busy = new Set();
  const visit = a => { if (seen.has(a.n)) return; if (busy.has(a.n)) throw new Error(`${a.n} waits for itself (a loop through ${[...busy].join(" → ")})`); busy.add(a.n); for (const [p] of a.l || []) if (by.has(p)) visit(by.get(p)); busy.delete(a.n); seen.add(a.n); order.push(a); };
  for (const a of acts) visit(a);
  const s0 = cal.next(start);
  for (const a of order) {
    const d = a.m ? 0 : Math.max(1, Math.round(a.d)); let es = cal.next(a.nb != null ? Math.max(a.nb, s0) : s0);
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
  const finish = Math.max(...[...out.values()].map(r => r.ef));
  const tgt = target ?? finish;   // float against the plan's own finish: the critical path; each milestone's due is checked on its own
  // backward: each finishes in time for what follows (FS), the last by the target
  const succ = new Map(acts.map(a => [a.n, []])); for (const a of acts) for (const [p, type, lag] of a.l || []) if (succ.has(p)) succ.get(p).push([a.n, type || "FS", lag || 0]);
  for (const a of [...order].reverse()) {
    const r = out.get(a.n); let lf = cal.prev(tgt);
    for (const [s, type, lag] of succ.get(a.n)) { const q = out.get(s); if (!q) continue;
      if (type === "SS") lf = Math.min(lf, cal.add(cal.add(q.ls, -lag), Math.max(0, r.d - 1)));
      else if (type === "FF") lf = Math.min(lf, cal.add(q.lf, -lag));
      else if (type === "FS") lf = Math.min(lf, cal.add(q.ls, -lag - 1)); }
    r.lf = lf; r.ls = r.d === 0 ? lf : cal.add(lf, -(r.d - 1)); r.float = cal.between(r.es, r.ls); r.critical = r.float <= 0;
  }
  const milestones = acts.filter(a => a.m).map(a => { const r = out.get(a.n); return { n: a.n, at: r.ef, due: a.due, late: a.due != null ? Math.max(0, cal.between(a.due, r.ef)) : 0 }; });
  return { rows: out, finish, target: tgt, late: Math.max(0, ...milestones.map(m => m.late)), milestones, order: order.map(a => a.n) };
}

// ---- a session's activities from the packet, with what the room changed laid over them
export function sessionActs(packet, state) {
  return packet.acts.map(a => { const s = (state && state.acts && state.acts[a.n]) || {}; const needs = s.needs;
    return { ...a, d: s.days ?? a.d, k: s.crewSize ?? a.k, l: needs ? needs.map(n => (a.l.find(x => x[0] === n) || [n, "FS", 0])) : a.l }; });
}

// ---- back to Xtrůd: each change the room made, as a line of Sprout changed. Activities are found by name
// (name : activity ["area", days, …]); a duration, the plain names in its after list, its crew size; constraints and
// promises not kept become comments above it. Returns { code, changes: [{ name, what, from, to }] }
function bracketEnd(s, i) { let depth = 0; for (let k = i; k < s.length; k++) { if (s[k] === "[") depth++; else if (s[k] === "]") { depth--; if (depth === 0) return k; } else if (s[k] === '"') { k++; while (k < s.length && s[k] !== '"') k++; } } return -1; }
function splitTop(s) { const out = []; let depth = 0, cur = "", q = false; for (const c of s) { if (c === '"') q = !q; if (!q && c === "[") depth++; if (!q && c === "]") depth--; if (!q && depth === 0 && c === ",") { out.push(cur.trim()); cur = ""; } else cur += c; } if (cur.trim()) out.push(cur.trim()); return out; }
export function applyBack(code, result, packet) {
  const lines = code.split("\n"), changes = [], orig = new Map(packet.acts.map(a => [a.n, a])), stamp = result.when || new Date().toISOString().slice(0, 10);
  const inserts = [];
  for (const [name, s] of Object.entries(result.acts || {})) {
    const o = orig.get(name); if (!o) continue;
    const at = lines.findIndex(l => new RegExp(`^\\s*${name.replace(/[-]/g, "\\-")}\\s*:\\s*(activity|milestone)\\s*\\[`).test(l)); if (at < 0) continue;
    let line = lines[at]; const open = line.indexOf("["), close = bracketEnd(line, open); if (close < 0) continue;
    const parts = splitTop(line.slice(open + 1, close)), isAct = /:\s*activity\s*\[/.test(line);
    if (isAct && s.days != null && s.days !== o.d && /^\d+(\.\d+)?$/.test(parts[1] || "")) { changes.push({ name, what: "days", from: o.d, to: s.days }); parts[1] = String(s.days);
      if (o.f != null && s.days < o.f) { const i = parts.findIndex(p => /^fastest\s*:/.test(p)); if (i >= 0) parts[i] = `fastest : ${s.days}`; } }
    if (isAct && s.crewSize != null && s.crewSize !== o.k) { const i = parts.findIndex(p => /^crew-size\s*:/.test(p)); if (i >= 0) { changes.push({ name, what: "crew size", from: o.k, to: s.crewSize }); parts[i] = `crew-size : ${s.crewSize}`; } }
    if (s.needs) { const was = new Set(o.l.filter(x => (x[1] || "FS") === "FS" && !x[2]).map(x => x[0])), now = new Set(s.needs), i = parts.findIndex(p => /^after\s*:/.test(p));
      const same = was.size === now.size && [...was].every(x => now.has(x));
      if (!same) { const kept = i >= 0 ? splitTop(parts[i].replace(/^after\s*:\s*\[/, "").replace(/\]$/, "")).filter(t => /\[/.test(t)) : [];
        const list = `after : [${[...kept, ...now].join(", ")}]`; if (i >= 0) parts[i] = list; else parts.splice(isAct ? 2 : 1, 0, list);
        changes.push({ name, what: "waits for", from: [...was].join(", ") || "nothing", to: [...now].join(", ") || "nothing" }); } }
    lines[at] = line.slice(0, open + 1) + parts.join(", ") + line.slice(close);
    const indent = (/^(\s*)/.exec(lines[at]) || ["", ""])[1], notes = [];
    for (const c of s.constraints || []) if (!c.cleared) notes.push(`${indent}-- constraint from planning ${stamp}: ${c.what}${c.kind ? ` (${c.kind})` : ""}${c.owner ? `, ${c.owner} to clear it` : ""}${c.by != null ? ` by ${dayISO(c.by)}` : ""}`);
    if (s.promise === false) notes.push(`${indent}-- not promised in planning ${stamp}${s.why ? ": " + s.why : ""}`);
    if (s.promise === true) notes.push(`${indent}-- promised in planning ${stamp}${s.by ? " by " + s.by : ""}`);
    if (notes.length) { inserts.push([at, notes]); changes.push({ name, what: "notes", from: "", to: notes.map(n => n.trim().replace(/^-- /, "")).join("; ") }); }
  }
  for (const [at, notes] of inserts.sort((a, b) => b[0] - a[0])) lines.splice(at, 0, ...notes);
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
