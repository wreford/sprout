// Bringing in a project saved by the schedule-based estimate (the earlier experiment, estimate.html): its activities,
// crews, resources, rates, risks and markups, written out as a Sprout program, so the project lives on as a model like
// any other. Nothing here touches the page.
//
// How the experiment's ideas map onto Xtrůd's:
//  - an activity's work costs its crew's hourly rates times the hours worked (with the labour burden), plus its
//    resources by the hour, the day or each, at low, likely and high: the package's own cost : [low, likely, high]
//  - a straight chain of short stages (one borehole's sampling, coring and grouting; the weeks of a split task) is one
//    package, as an installation work package would be
//  - its rest periods (the long weekends of a four-day week) are left out: Xtrůd's calendar already skips weekends
//  - a span (a vessel on hire from tow-out to off-hire) runs from where it starts to where the activity it waits for
//    finishes, and is charged for every calendar day of that
//  - milestones become gates; risks and opportunities stay risks and opportunities; drivers, which always act, become
//    risks that always fire; the cost markups become markups; escalation becomes a markup for the time elapsed
import { workdays, isoDay, dayISO } from "./schedule.js";

const RESERVED = new Set(["right", "left", "package", "risk", "opportunity", "gate", "permit", "access", "add", "assembly", "part", "starts-with", "finishes-with", "days-after", "currency", "allowance", "markup", "extrude", "rect", "fixed", "on", "cost", "crew", "after", "site", "job", "ground", "grounded", "money"]);
const workDayAt = n => { let d = Math.floor(n / 5) * 7 - 4; while (workdays(d) < n) d++; return d; };   // the day of the n-th working day
const round = v => Math.round(v);
const wrap = (text, width = 112, lead = "-- ") => { const out = []; let line = ""; for (const w of String(text).split(/\s+/)) { if ((line + " " + w).trim().length > width - lead.length) { out.push(lead + line.trim()); line = ""; } line += " " + w; } if (line.trim()) out.push(lead + line.trim()); return out; };

// text for a comment: on one line, so a newline in a name or note cannot end the comment and leave the rest as code
const oneLine = t => String(t ?? "").replace(/\s+/g, " ").trim();
export const isEstimateProject = j => !!(j && Array.isArray(j.activities) && Array.isArray(j.resources));

export function projectToSprout(M) {
  const HRS = M.hoursPerDay || 8, rate = new Map(M.resources.map(r => [r.id, r])), crews = new Map((M.crews || []).map(c => [c.id, c]));
  const factors = M.factors || [], burden = factors.filter(f => f.type === "markup" && f.scope === "labour");
  const isMilestone = a => a.mode === "dur" && a.dur && a.dur[2] === 0;
  // ---- 1. the activities without their rest periods: whatever waited for a rest waits for what the rest followed
  const rests = new Map(M.activities.filter(a => a.weekend).map(a => [a.id, a]));
  // its working week: rests of three days mean four working days a week, which on Xtrůd's five-day calendar take
  // longer: lengths are stretched to match for the dates (the hours worked, and so the labour, stay as they were)
  const weekDays = [...rests.values()].some(r => r.dur && r.dur[1] === 3) ? 4 : [...rests.values()].some(r => r.dur && r.dur[1] === 2) ? 5 : 5, calendarStretch = 5 / weekDays;
  const through = id => { const seen = new Set(), out = []; const go = x => { if (seen.has(x)) return; seen.add(x); const r = rests.get(x); if (r) (r.preds || []).forEach(go); else out.push(x); }; go(id); return out; };
  const acts = M.activities.filter(a => !a.weekend).map(a => ({ ...a, preds: [...new Set((a.preds || []).flatMap(through))] })), byId = new Map(acts.map(a => [a.id, a]));
  const lengths = a => a.mode === "qty" ? [a.qty / (a.prod[2] || a.prod[1] || 1) / HRS, a.qty / (a.prod[1] || 1) / HRS, a.qty / (a.prod[0] || a.prod[1] || 1) / HRS] : a.mode === "span" ? [0, 0, 0] : (a.dur || [1, 1, 1]);
  // the cost of an activity's own work for a length of days, at low (0), likely (1) or high (2), labour burden included
  const costFor = (a, d, k, calendar = d) => {
    let labour = 0, other = 0;
    if (a.crew && crews.has(a.crew)) for (const [r, n] of crews.get(a.crew).members) { const x = rate.get(r); if (x) labour += d * HRS * n * x.rate[k]; }
    for (const [r, n] of a.res || []) { const x = rate.get(r); if (!x) continue; const v = x.unit === "day" ? calendar * n * x.rate[k] : x.unit === "hr" ? d * HRS * n * x.rate[k] : n * x.rate[k]; if (x.type === "labour") labour += v; else other += v; }
    for (const b of burden) labour *= b.mult[k];
    return labour + other;
  };
  // ---- 2. straight chains of stages, each one package: an activity joins the one before when it is that one's only
  // follower, waits for nothing else, and is in the same part of the breakdown with the same crew
  const followers = new Map(acts.map(a => [a.id, []])); for (const a of acts) for (const p of a.preds) if (followers.has(p)) followers.get(p).push(a.id);
  // what a stage belongs to: its split's parent, or the first word of its name when that names a thing ("OB-01 coring")
  const ownerOf = a => a.split ? a.split.of.split(/\s/)[0] : (/^[A-Z]{1,4}-?\d+/.exec(a.name || "") || [a.id])[0];
  const groupOf = new Map(), groups = [];
  const order = [], seen = new Set(), visit = a => { if (seen.has(a.id)) return; seen.add(a.id); for (const p of a.preds) if (byId.has(p)) visit(byId.get(p)); order.push(a); };
  for (const a of acts) visit(a);
  for (const a of order) {
    const p = a.preds.length === 1 ? byId.get(a.preds[0]) : null, g = p && groupOf.get(p.id);
    if (p && g && g.acts[g.acts.length - 1] === p && followers.get(p.id).length === 1 && p.wbs === a.wbs && (p.crew || "") === (a.crew || "") && ownerOf(p) === ownerOf(a) && a.mode !== "span" && p.mode !== "span" && !isMilestone(a) && !isMilestone(p)) { g.acts.push(a); groupOf.set(a.id, g); }
    else { const n = { acts: [a], id: a.id }; groups.push(n); groupOf.set(a.id, n); }
  }
  // ---- 3. names, lengths, the forward pass (in working days, on likely lengths) and spans
  const used = new Set(), word = new Map();
  for (const g of groups) { let w = String(g.id).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "activity"; if (/^[0-9]/.test(w)) w = "activity-" + w; if (RESERVED.has(w)) w += "-work"; let n = 2, base = w; while (used.has(w)) w = base + "-" + n++; used.add(w); g.word = w; }
  for (const g of groups) { g.work = [0, 1, 2].map(k => g.acts.reduce((s, a) => s + lengths(a)[k], 0)); g.len = g.work.map(x => x * calendarStretch); g.head = g.acts[0]; g.span = g.head.mode === "span"; g.milestone = isMilestone(g.head); g.preds = [...new Set(g.head.preds.map(p => groupOf.get(p)).filter(Boolean))]; }
  const first = workdays(isoDay(M.start || "2027-01-04") - 1) + 1;
  for (const g of groups) if (!g.span) {
    let s = first; for (const p of g.preds) if (!p.span && p.end !== undefined) s = Math.max(s, p.milestone ? p.end : p.end + 1);
    g.start = s; g.end = g.milestone ? s : s + Math.max(1, round(g.len[1])) - 1;
  }
  for (const g of groups) if (g.span) {
    const until = g.head.succ && groupOf.get(g.head.succ); let s = first; for (const p of g.preds) if (p.end !== undefined) s = Math.max(s, p.end + 1);
    g.start = s; g.end = Math.max(s, until && until.end !== undefined ? until.end : Math.max(...groups.filter(x => x.end !== undefined).map(x => x.end)));
  }
  // the cost of each package's own work, at low, likely and high
  for (const g of groups) {
    if (g.span) { const calendar = workDayAt(g.end) - workDayAt(g.start) + 1, days = g.end - g.start + 1; g.cost = [0, 1, 2].map(k => costFor(g.head, days, k, calendar)); }
    else g.cost = [0, 1, 2].map(k => g.acts.reduce((s, a) => s + costFor(a, lengths(a)[k], k), 0));
  }
  // ---- 4. the program
  const last = groups.length ? Math.max(...groups.map(g => g.end)) : first, crewSize = c => c ? c.members.reduce((s, [, n]) => s + n, 0) : 0;
  const L = [`-- ${oneLine(M.name) || "A saved project"}: brought in from the schedule-based estimate (a saved project).`, ...(M.scope ? wrap(M.scope) : []),
    `-- Each package's own cost is its crew's hourly rates times ${HRS}-hour days (with the labour burden), plus its resources by`,
    "-- the hour, the day or each, at low, likely and high. Straight chains of stages are one package each; rest days are",
    `-- left to the calendar; dates are worked forward from the start on likely lengths${weekDays === 4 ? ", stretched by 5/4 because it works four-day weeks" : ""}.`,
    `money : currency ${JSON.stringify(M.currency || "$")}`, "", "-- the site, so the work has somewhere to stand", 'site : part "Site"', "  body : extrude [rect [20000, 20000], 100]", "",
    `job : assembly ${JSON.stringify(M.name || "Estimate")}`, "  ground : add site", "  grounded : fixed ground"];
  let area = null;
  for (const g of groups.slice().sort((a, b) => a.start - b.start || groups.indexOf(a) - groups.indexOf(b))) {
    const a = g.head; if (a.wbs !== area) { area = a.wbs; L.push(`  -- ===== ${oneLine(area) || "work"}`); }
    const after = g.preds.filter(p => p.word && (groups.indexOf(p) < groups.indexOf(g) || p.start <= g.start)).map(p => p.word), what = g.acts.length > 1 ? `${a.split ? a.split.name : a.name} (${g.acts.length} stages)` : a.split ? a.split.name : a.name;
    if (g.milestone) { L.push(`  ${g.word} : gate [${JSON.stringify(a.name)}, ${dayISO(workDayAt(g.start))}]`); continue; }
    const crew = a.crew && crews.get(a.crew), fast = Math.max(1, round(g.len[0])), slow = Math.max(1, round(g.len[2]));
    L.push(`  ${g.word} : package [${JSON.stringify(a.wbs || "Work")}, ${dayISO(workDayAt(g.start))}, ${dayISO(workDayAt(g.end))}${after.length ? `, after : [${after.join(", ")}]` : ""}${g.span ? "" : `, fastest : ${fast}, slowest : ${Math.max(fast, slow)}`}${crew ? `, crew : ${JSON.stringify(crew.name)}, crew-size : ${crewSize(crew)}` : ""}, cost : [${g.cost.map(round).join(", ")}]]   -- ${oneLine(what)}${g.span ? ": on hire, by the calendar day" : ""}`);
  }
  // ---- 5. risks, drivers, markups
  const applies = (f, a) => f.applyMode === "acts" ? (f.acts || []).includes(a.id) : f.applyMode === "tags" ? (f.tags || []).some(t => (a.tags || []).includes(t)) : true;
  const out = [], tail = [], total = groups.reduce((s, g) => s + g.cost[1], 0);
  for (const f of factors) {
    // a name Sprout can take: letters first (a factor called "2" or "§" would not be one)
    const id = ((w => /^[a-z]/.test(w) ? w : "factor-" + w)(String(f.id || f.name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""))).replace(/-$/, "");
    if (f.type === "markup" && f.scope === "labour") continue;   // in each package's labour already
    const pct = x => +((x - 1) * 100).toFixed(2);
    // a markup or escalation with no likely multiplier says nothing to bring in
    if ((f.type === "markup" || f.type === "escalation") && !(Array.isArray(f.mult) && typeof f.mult[1] === "number")) continue;
    if (f.type === "markup") { tail.push(`${id}-markup : markup [${JSON.stringify(f.name)}, ${pct(f.mult[1])}, low : ${pct(f.mult[0] ?? f.mult[1])}, high : ${pct(f.mult[2] ?? f.mult[1])}]${f.note ? "   -- " + oneLine(f.note) : ""}`); continue; }
    // escalation: its low and high rates a year, where it has them, become the markup's range
    if (f.type === "escalation") { const years = (workDayAt(last) - workDayAt(first)) / 2 / 365, esc = r => +((Math.pow(1 + r, years) - 1) * 100).toFixed(2), lo = typeof f.mult[0] === "number" ? Math.min(esc(f.mult[0]), esc(f.mult[1])) : null, hi = typeof f.mult[2] === "number" ? Math.max(esc(f.mult[2]), esc(f.mult[1])) : null; tail.push(`${id}-markup : markup [${JSON.stringify(f.name)}, ${esc(f.mult[1])}${lo !== null && lo < esc(f.mult[1]) ? `, low : ${lo}` : ""}${hi !== null && hi > esc(f.mult[1]) ? `, high : ${hi}` : ""}]   -- ${(f.mult[1] * 100).toFixed(1)}% a year for the half of the job's length the average dollar waits`); continue; }
    if (!f.mult) continue;
    // what it stretches costs more (rentals on hire too); its days come from the work, not the hire
    const hit = groups.filter(g => !g.milestone && g.acts.some(a => applies(f, a))), work = hit.filter(g => !g.span), [lo, , hi] = f.mult;
    if (!hit.length || (f.scope === "duration" && !work.length)) continue;
    const cost = hit.reduce((s, g) => s + g.cost[1], 0), days = work.reduce((s, g) => s + g.len[1], 0), longest = (work.length ? work : hit).reduce((m, g) => g.len[1] > m.len[1] ? g : m, (work.length ? work : hit)[0]), pair = (x, y) => `[${round(Math.min(x, y))}, ${round(Math.max(x, y))}]`;
    // a driver acts on all it covers at once, one draw a run: on the work (and the rentals, which stay on hire as long)
    // a risk or opportunity on how long things take acts like a driver that may not come: it stretches all it touches
    if ((f.type === "risk" || f.type === "opportunity") && f.scope === "duration") { out.push(`  ${id}-${f.type} : driver [${JSON.stringify(f.name)}, stretch : [${f.mult.join(", ")}], on : [${hit.map(g => g.word).join(", ")}], chance : ${f.p ?? 0.5}]   -- a ${f.type}${f.note ? "; " + f.note.replace(/\s+/g, " ").slice(0, 80) : ""}`); continue; }
    if (f.type === "driver") { const on = f.applyMode === "all" ? "" : `, on : [${hit.map(g => g.word).join(", ")}]`; (f.applyMode === "all" ? tail : out).push(`${f.applyMode === "all" ? "" : "  "}${id}-driver : driver [${JSON.stringify(f.name)}, stretch : [${f.mult.join(", ")}]${on}]${f.note ? "   -- " + f.note.replace(/\s+/g, " ").slice(0, 90) : ""}`); continue; }
    const word = f.type === "opportunity" ? "opportunity" : "risk", sign = f.type === "opportunity" ? -1 : 1, chance = f.type === "driver" ? 1 : f.p ?? 0.5;
    const cd = pair(sign * (lo - 1) * cost, sign * (hi - 1) * cost), dd = f.scope === "duration" ? pair(sign * (lo - 1) * days, sign * (hi - 1) * days) : "[0, 0]";
    (f.scope === "cost" && f.applyMode === "all" ? tail : out).push(`${f.scope === "cost" && f.applyMode === "all" ? "" : "  "}${id}-${word} : ${word} [${JSON.stringify(f.name)}, chance : ${chance}, cost : ${cd}${f.scope === "duration" ? `, days : ${dd}, on : ${longest.word}` : ""}]   -- ${f.type === "driver" ? "a driver: it always acts" : f.type}${f.note ? "; " + f.note.replace(/\s+/g, " ").slice(0, 90) : ""}`);
  }
  if (out.length) L.push("  -- ===== risks, opportunities and drivers", ...out);
  if (tail.length) L.push("", "-- ===== on the whole job: what the market may do, and the markups, in the order applied", ...tail);
  return L.join("\n") + "\n";
}
