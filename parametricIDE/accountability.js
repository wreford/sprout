// Accountability: one owner for every piece of work, risk and action; limits on what each may approve, and who signs
// above them; stage gates passed on evidence the model itself holds, each decision on the record with who made it
// and why; who owns, does, is asked and is told about each piece of work; and whether promises were kept. Pure
// functions: Xtrůd's Accountability screen and the planning room both use them.

export const STAGES = [
  { id: "Frame", ask: "Is it worth doing, and where?" },
  { id: "Choose", ask: "Is the way to do it chosen, and is the money honest?" },
  { id: "Shape", ask: "Is the plan to build it real, and does everything have an owner?" },
  { id: "Build", ask: "Are we building to promises that are kept?" },
  { id: "Hand over", ask: "Is it finished, checked and handed over?" },
];
const pct = (a, b) => b ? a / b : 1;

// everything that should have one owner, and whether it has
export function ownership(model, sched) {
  const items = [];
  for (const r of (sched && sched.rows) || []) items.push({ kind: r.milestone ? "milestone" : "work", name: r.name, owner: r.owner || null, line: r.line });
  for (const k of (model.estimate && model.estimate.risks) || []) items.push({ kind: "risk", name: k.what || k.name, owner: k.owner || null, line: k.line });
  for (const a of model.actions || []) items.push({ kind: "action", name: a.what, owner: a.owner, line: a.line });
  return { items, missing: items.filter(i => !i.owner) };
}
// owns, does, asked, told: for each piece of work, who is accountable for it (its owner), who does it (its crew),
// who is asked (the owners of the risks on it), and who is told (the owners of the work that waits for it)
export function whoDoesWhat(model, sched) {
  if (!sched) return { people: [], rows: [] };
  const rows = sched.rows, risks = (model.estimate && model.estimate.risks) || [], waits = new Map();
  for (const r of rows) for (const l of r.links || []) { if (!waits.has(l.name)) waits.set(l.name, []); waits.get(l.name).push(r); }
  const out = rows.map(r => { const cells = {}, put = (who, what) => { if (who && !cells[who]) cells[who] = what; };
    put(r.owner, "Owns"); put(r.crew, "Does"); for (const k of risks) if (k.on === r.name) put(k.owner, "Asked"); for (const q of waits.get(r.name) || []) put(q.owner, "Told");
    return { work: r.name, milestone: !!r.milestone, cells }; });
  const people = [...new Set(out.flatMap(r => Object.keys(r.cells)))].sort((a, b) => out.filter(r => r.cells[b] === "Owns").length - out.filter(r => r.cells[a] === "Owns").length || a.localeCompare(b));
  return { people, rows: out };
}
// money against authority: each piece of work's cost, and each mitigation's spend, beside its owner's limit
export function authorityChecks(model, sched, costOf) {
  const limits = new Map((model.authorities || []).map(a => [a.role, a])), out = [];
  const check = (kind, name, owner, amount, line) => { if (!amount) return; const a = owner && limits.get(owner);
    out.push({ kind, name, owner, amount, limit: a ? a.limit : null, above: a ? a.above : null, over: a ? amount > a.limit : null, line }); };
  for (const r of (sched && sched.rows) || []) check("work", r.name, r.owner, costOf(r.name), r.line);
  for (const k of (model.estimate && model.estimate.risks) || []) if (k.mitigation && k.mitigation.spend) check("mitigation", k.what, k.owner, k.mitigation.spend, k.line);
  return out;
}
// who signs for an amount, climbing the chain of authority from someone
export function signer(model, owner, amount) {
  const by = new Map((model.authorities || []).map(a => [a.role, a])); let who = owner, seen = new Set();
  while (who && !seen.has(who)) { seen.add(who); const a = by.get(who); if (!a) return { who, known: false }; if (amount <= a.limit) return { who, known: true }; who = a.above; }
  return { who: null, known: true };   // nobody's limit reaches it
}
// the stage gates: each criterion checked against the model; the stage it stands at is the first not yet decided "go"
export function readiness(ctx) {
  const { model, sched, estimate, spread, planned, ppc, today, checks, bim } = ctx, own = ownership(model, sched), dec = new Map();
  for (const d of model.decisions || []) dec.set(d.stage.toLowerCase(), d);
  const risks = (model.estimate && model.estimate.risks) || [], rows = (sched && sched.rows) || [], work = rows.filter(r => !r.milestone);
  const lines = estimate ? estimate.rows.length + estimate.lines.length : 0, ranged = estimate ? estimate.rows.filter(r => r.high > r.low).length + estimate.lines.filter(l => l.high > l.low).length : 0;
  const top = (model.authorities || []).filter(a => !a.above), owners = [...new Set(work.map(r => r.owner).filter(Boolean))], limited = owners.filter(o => (model.authorities || []).some(a => a.role === o));
  const overdue = (model.actions || []).filter(a => !a.done && a.due != null && a.due < today), crewOver = sched ? sched.problems.filter(p => p.kind === "crew") : [];
  const failed = (checks || []).filter(c => /failed/.test(c.status)), notChecked = (checks || []).filter(c => c.status === "not checked");
  const decided = id => { const d = dec.get(id.toLowerCase()); return d && /^go$/i.test(d.verdict); };
  const C = (ok, text, why = "") => ({ ok: !!ok, text, why });
  const crit = {
    Frame: [C(model.anchor || model.boundary, "It has a place: anchored on the Earth, or a lot", "location : anchor [lat, lon]"), C(estimate && estimate.total > 0, "A first estimate", "a price on a part, or a crew rate"),
      C(risks.length, "The risks are written down", "risk [\"…\", chance : 0.3]"), C(top.length, "Someone owns the whole of it: an authority with nobody above", "sponsor : authority [\"sponsor\", 5000000]")],
    Choose: [C(decided("Frame"), "Frame was decided go"), C(lines && pct(ranged, lines) >= 0.75, `Most estimate lines have a range (${Math.round(pct(ranged, lines) * 100)}%)`, "low : and high : on prices"),
      C(risks.length && risks.every(k => k.owner), `Every risk has an owner (${risks.filter(k => k.owner).length} of ${risks.length})`), C(spread && spread.p80, "The cost has a P80", "ranges give the Monte Carlo something to draw")],
    Shape: [C(decided("Choose"), "Choose was decided go"), C(sched && work.length, "A schedule with a critical path"), C(work.length && work.every(r => r.owner), `Every piece of work has one owner (${work.filter(r => r.owner).length} of ${work.length})`, "owner : \"site lead\" on each activity"),
      C(rows.some(r => r.milestone && r.due != null), "The milestones have due dates"), C(!failed.length, failed.length ? `${failed.length} check${failed.length === 1 ? "" : "s"} failed` : "No check has failed"), C(owners.length && limited.length === owners.length, `The owners have authority limits (${limited.length} of ${owners.length})`, "authority [\"role\", limit, above : \"…\"]")],
    Build: [C(decided("Shape"), "Shape was decided go"), C(planned, "Planned together at least once (the planning room)"), C(ppc == null || ppc >= 0.7, ppc == null ? "No promises to hold to account yet" : `Promises kept last time: ${Math.round(ppc * 100)}% (70% or better)`),
      C(!overdue.length, overdue.length ? `${overdue.length} action${overdue.length === 1 ? "" : "s"} overdue` : "No action is overdue"), C(!crewOver.length, crewOver.length ? `${crewOver.length} crew${crewOver.length === 1 ? " is" : "s are"} over their limit` : "Crews within their limits")],
    "Hand over": [C(decided("Build"), "Build was decided go"), C(work.length && work.every(r => r.finished != null), `All the work is finished (${work.filter(r => r.finished != null).length} of ${work.length})`, "finished : on each activity"),
      C(!failed.length && !notChecked.length, notChecked.length ? `${notChecked.length} check${notChecked.length === 1 ? "" : "s"} not checked` : "Every check passed"), C(!bim || !bim.untagged, bim && bim.untagged ? `${bim.untagged} piece${bim.untagged === 1 ? "" : "s"} of equipment without a tag` : "Equipment tagged for the handover")],
  };
  const stages = STAGES.map(s => { const c = crit[s.id], d = dec.get(s.id.toLowerCase()) || null; return { ...s, criteria: c, ready: c.filter(x => x.ok).length / c.length, decision: d }; });
  const at = stages.findIndex(s => !(s.decision && /^go$/i.test(s.decision.verdict)));
  // a decision taken by whoever owns most of the work is marked: a second pair of eyes is better
  const most = owners.map(o => [o, work.filter(r => r.owner === o).length]).sort((a, b) => b[1] - a[1])[0];
  for (const s of stages) if (s.decision && most && s.decision.by && s.decision.by === most[0]) s.selfDecided = true;
  return { stages, at: at < 0 ? stages.length : at, own, overdue };
}
// how reliable each person's promises have been, across the planning sessions for a model
export function reliability(record) { return Object.entries(record || {}).map(([who, [kept, made]]) => ({ who, kept, made, rate: made ? kept / made : null })).sort((a, b) => (b.rate ?? -1) - (a.rate ?? -1) || b.made - a.made); }
