// TaskIAP Interactive Planning's analysis, as pure functions: how the plan moved against where it started, what is near the
// critical path, loose ends, crews over their limit and what could move, constraints by the week they are needed,
// the week's work, takt, free float, and a calendar file of a trade's commitments.
import { cpm, calendar, crewLoad, dayISO } from "./plan-core.js";

const crewOf = a => a.c || "General contractor";
// against the baseline (the dates the room opened with): each piece's move in working days, the finish's, by trade
export function variance(packet, w, cal) {
  const per = {}, byTrade = {};
  for (const a of packet.acts) { const r = w.rows.get(a.n); if (!r || a.es == null) continue; const d = cal.between(a.ef, r.ef); per[a.n] = d; if (!a.m) byTrade[crewOf(a)] = Math.max(byTrade[crewOf(a)] ?? -1e9, d); }
  // with no baseline dates at all there is no move to measure (and no calendar of a billion days to build looking for one)
  const ends = packet.acts.map(a => a.ef).filter(Number.isFinite), finish = ends.length && Number.isFinite(w.finish) ? cal.between(Math.max(...ends), w.finish) : 0;
  return { per, byTrade, finish };
}
export const nearCritical = (w, k = 5) => new Set([...w.rows.values()].filter(r => !r.critical && r.float <= k).map(r => r.n));
// loose ends: work nothing waits for (that isn't a milestone, or the last thing), and work that waits for nothing
export function openEnds(acts) {
  const waited = new Set(acts.flatMap(a => (a.l || []).map(x => x[0]))), out = [];
  for (const a of acts) { if (a.m) continue; if (!waited.has(a.n)) out.push({ n: a.n, why: "nothing waits for it" }); if (!(a.l || []).length && a.nb == null) out.push({ n: a.n, why: "it waits for nothing" }); }
  return out;
}
// crews over their limit: the days it happens, and the non-critical work of that crew that could move (by its float)
export function overLimit(acts, w, cal, limits) {
  const load = crewLoad(acts, w.rows, cal), out = [];
  for (const [crew, lim] of Object.entries(limits || {})) { if (!lim || !lim.limit) continue; const days = [...load].filter(([, m]) => (m[crew] || 0) > lim.limit).map(([d, m]) => [d, m[crew]]); if (!days.length) continue;
    const peak = Math.max(...days.map(x => x[1])), movers = acts.filter(a => crewOf(a) === crew && !a.m && w.rows.get(a.n) && !w.rows.get(a.n).critical && w.rows.get(a.n).float > 0 && days.some(([d]) => d >= w.rows.get(a.n).es && d <= w.rows.get(a.n).ef)).map(a => ({ n: a.n, float: w.rows.get(a.n).float }));
    out.push({ crew, limit: lim.limit, peak, days: days.length, from: Math.min(...days.map(x => x[0])), movers }); }
  return out;
}
// constraints by the week they must be cleared, for the next six weeks from a day (Last Planner's make-ready)
export function makeReady(state, rows, from, weeks = 6) {
  const out = Array.from({ length: weeks }, (_, i) => ({ week: from + i * 7, open: 0, cleared: 0, items: [] }));
  for (const [n, s] of Object.entries(state.acts || {})) for (const c of s.constraints || []) { const by = c.by != null ? c.by : rows.get(n) ? rows.get(n).es - 1 : null; if (by == null) continue; const i = Math.floor((by - from) / 7); if (i < 0 || i >= weeks) continue; out[i][c.cleared ? "cleared" : "open"]++; out[i].items.push({ n, ...c, by }); }
  return out;
}
// the work on in a week (the weekly work plan), with whether it is committed
export const weekWork = (acts, rows, state, from) => acts.filter(a => !a.m && rows.get(a.n) && rows.get(a.n).es <= from + 6 && rows.get(a.n).ef >= from).map(a => ({ n: a.n, c: crewOf(a), committed: ((state.acts || {})[a.n] || {}).promise === true, es: rows.get(a.n).es, ef: rows.get(a.n).ef }));
// free float: how far a piece can slip before anything that follows it moves (working days)
export function freeFloat(acts, rows, cal, n) {
  const r = rows.get(n); if (!r) return null; let f = Infinity;
  // each kind of link measured between the ends it ties: start to start, finish to finish, start to the follower's finish
  for (const a of acts) for (const [p, type, lag] of a.l || []) if (p === n) { const q = rows.get(a.n); if (!q) continue; const t = type || "FS", lg = lag || 0;
    const v = t === "SS" ? cal.between(r.es, q.es) - lg : t === "FF" ? cal.between(r.ef, q.ef) - lg : t === "SF" ? cal.between(r.es, q.ef) - lg : cal.between(r.ef, q.es) - 1 - lg; f = Math.min(f, v); }
  return Number.isFinite(f) ? Math.max(0, f) : r.float;
}
// takt: each trade's work by area, and the pace that would even it out (the median), with what each would need
export function takt(acts, state) {
  const by = new Map(); for (const a of acts) { if (a.m || !a.c) continue; if (!by.has(a.c)) by.set(a.c, []); by.get(a.c).push(a); }
  const out = [];
  for (const [c, list] of by) { if (list.length < 2) continue; const ds = list.map(a => ((state.acts || {})[a.n] || {}).days ?? a.d).sort((x, y) => x - y), T = ds[Math.floor((ds.length - 1) / 2)];
    out.push({ crew: c, takt: T, items: list.map(a => { const d = ((state.acts || {})[a.n] || {}).days ?? a.d, k = ((state.acts || {})[a.n] || {}).crewSize ?? a.k; return { n: a.n, area: a.a, d, k, needs: d > T && k ? Math.ceil(k * d / T) : null }; }) }); }
  return out;
}
// a calendar file of commitments, for a phone's calendar (all-day events, one per piece of work)
export function ics(title, items) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z"), d = day => dayISO(day).replace(/-/g, ""), esc = t => String(t).replace(/[\\,;]/g, m => "\\" + m).replace(/\r?\n/g, "\\n");
  // the same work in the same plan keeps its UID when its dates move, so adding the file again updates the event
  // instead of putting a second copy beside the first
  const slug = t => String(t).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "work", plan = slug(title || "plan").slice(0, 40);
  // lines over 75 bytes are folded (a break and a space), as the calendar format asks; Outlook and some phones refuse
  // or cut long ones otherwise. Folds fall between characters, never inside one
  const fold = line => { const out = []; let cur = "", n = 0; for (const ch of line) { const b = new TextEncoder().encode(ch).length; if (n + b > (out.length ? 74 : 75)) { out.push(cur); cur = ""; n = 0; } cur += ch; n += b; } out.push(cur); return out.join("\r\n "); };
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//TaskIAP//Planning room//EN", "CALSCALE:GREGORIAN", ...items.flatMap(it => ["BEGIN:VEVENT", `UID:${slug(it.n)}.${plan}@taskiap`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${d(it.es)}`, `DTEND;VALUE=DATE:${d(it.ef + 1)}`, `SUMMARY:${esc(it.n)}${it.c ? " (" + esc(it.c) + ")" : ""}`, `DESCRIPTION:${esc(title)}${it.note ? "\\n" + esc(it.note) : ""}`, "END:VEVENT"]), "END:VCALENDAR"].map(fold).join("\r\n") + "\r\n";
}
// a small histogram of finish days as SVG
export function histogram(days, { w = 320, h = 90, marks = [] } = {}) {
  // the ends are found, not assumed from the order, and a mark's label is text, not markup
  if (!days || !days.length) return ""; const lo = Math.min(...days), hi = Math.max(...days), lab = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]), bins = Math.min(30, Math.max(6, hi - lo + 1)), step = Math.max(1, (hi - lo + 1) / bins), cnt = new Array(bins).fill(0);
  for (const d of days) cnt[Math.min(bins - 1, Math.floor((d - lo) / step))]++; const top = Math.max(...cnt), bw = w / bins, X = d => (d - lo) / (hi - lo + 1) * w;
  // marks close together put their labels on rows of their own, so they don't run into each other
  // (the left one of two close marks puts its label to the left of its line)
  const shown = marks.filter(m => m.at >= lo && m.at <= hi).sort((a, b) => a.at - b.at).map(m => ({ ...m, wd: 7 * String(m.label).length + 6 })), ends = [];
  shown.forEach((m, i) => { const x = X(m.at), nx = shown[i + 1] && X(shown[i + 1].at); m.end = nx != null && nx - x < m.wd + 4 && x - m.wd - 3 >= 0; const x0 = m.end ? x - m.wd - 3 : x, x1 = m.end ? x : x + m.wd; let row = ends.findIndex(e => e <= x0); if (row < 0) { row = ends.length; ends.push(0); } ends[row] = x1; m.row = row; });
  return `<svg class="hist" viewBox="0 0 ${w} ${h + 16 + 12 * Math.max(0, ends.length - 1)}" role="img" aria-label="How the finish dates spread">${cnt.map((c, i) => `<rect x="${(i * bw + 1).toFixed(1)}" y="${(h - c / top * h).toFixed(1)}" width="${Math.max(1, bw - 2).toFixed(1)}" height="${(c / top * h).toFixed(1)}" rx="2"/>`).join("")}${shown.map(m => `<line x1="${X(m.at)}" x2="${X(m.at)}" y1="0" y2="${h + 12 * m.row}" class="${lab(m.cls || "")}"/><text x="${X(m.at) + (m.end ? -3 : 3)}" y="${h + 12 + 12 * m.row}"${m.end ? ' text-anchor="end"' : ""}>${lab(m.label)}</text>`).join("")}</svg>`;
}
