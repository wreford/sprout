// Owners: one owner for each piece of work, risk and action; approval limits and who approves above them; phase gates
// checked against the model, with each decision recorded. Pure functions for Xtrůd's Owners screen.

export const STAGES = [{ id: "Concept" }, { id: "Design" }, { id: "Planning" }, { id: "Construction" }, { id: "Closeout" }];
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
// who signs for an amount, climbing the chain of authority from someone: { who, known } (known false: the chain
// reaches someone with no limit on record), with loop set when the chain comes back on itself before anyone's limit
// reaches the amount (a record to put right, not "no one")
export function signer(model, owner, amount) {
  const by = new Map((model.authorities || []).map(a => [a.role, a])); let who = owner, seen = new Set(), path = [];
  while (who && !seen.has(who)) { seen.add(who); path.push(who); const a = by.get(who); if (!a) return { who, known: false, path }; if (amount <= a.limit) return { who, known: true, path }; who = a.above; }
  return { who: null, known: true, loop: !!who, path };   // nobody's limit reaches it, or the chain goes round
}
// the action items about a requirement: those whose words name its id (requirement-201: redesign the stair…)
export function actionsFor(id, actions) { const re = new RegExp(`(^|[^\\w-])${String(id).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w-])`); return (actions || []).filter(a => re.test(a.what)); }
// what a decision on the record should be asked: was it made by someone with a limit on record, and was a go given
// with the stage's criteria not all met
export function decisionFlags(model, decision, stage) {
  const out = [], roles = (model.authorities || []).map(a => a.role);
  if (decision.by && roles.length && !roles.includes(decision.by)) out.push(`${decision.by} has no approval limit on record`);
  if (stage && /^go$/i.test(decision.verdict)) { const miss = stage.criteria.filter(c => !c.ok).length; if (miss) out.push(`go given with ${miss} of ${stage.criteria.length} criteria not met`); }
  return out;
}
// the stage gates: each criterion checked against the model; the stage it stands at is the first not yet decided "go"
export function readiness(ctx) {
  const { model, sched, estimate, spread, planned, ppc, today, checks, bim, reqs } = ctx, own = ownership(model, sched), dec = new Map();
  for (const d of model.decisions || []) dec.set(d.stage.toLowerCase(), d);
  const risks = (model.estimate && model.estimate.risks) || [], rows = (sched && sched.rows) || [], work = rows.filter(r => !r.milestone);
  const lines = estimate ? estimate.rows.length + estimate.lines.length : 0, ranged = estimate ? estimate.rows.filter(r => r.high > r.low).length + estimate.lines.filter(l => l.high > l.low).length : 0;
  const top = (model.authorities || []).filter(a => !a.above), owners = [...new Set(work.map(r => r.owner).filter(Boolean))], limited = owners.filter(o => (model.authorities || []).some(a => a.role === o));
  const overdue = (model.actions || []).filter(a => !a.done && a.due != null && a.due < today), crewOver = sched ? sched.problems.filter(p => p.kind === "crew") : [];
  const failed = (checks || []).filter(c => /failed/.test(c.status)), notChecked = (checks || []).filter(c => c.status === "not checked");
  const decided = id => { const d = dec.get(id.toLowerCase()); return d && /^go$/i.test(d.verdict); };
  // each requirement the design doesn't meet should have someone acting on it: an action item that names its id
  const notMet = (reqs || []).filter(r => !r.parent && r.status === "not met"), acted = notMet.filter(r => actionsFor(r.id, model.actions).length);
  const C = (ok, text, why = "") => ({ ok: !!ok, text, why });
  const crit = {
    Concept: [C(model.anchor || model.boundary, "Site located", "location : anchor [lat, lon]"), C(estimate && estimate.total > 0, "First estimate"), C(risks.length, "Risks listed"), C(top.length, "A sponsor with final approval", "sponsor : authority [\"sponsor\", 5000000]")],
    Design: [C(decided("Concept"), "Concept approved"), C(lines && pct(ranged, lines) >= 0.75, `Estimate ranges (${Math.round(pct(ranged, lines) * 100)}% of lines)`, "low : and high : on prices"), C(risks.length && risks.every(k => k.owner), `Risk owners (${risks.filter(k => k.owner).length} of ${risks.length})`), C(spread && spread.p80, "P80 cost")],
    Planning: [C(decided("Design"), "Design approved"), C(sched && work.length, "Schedule"), C(work.length && work.every(r => r.owner), `Work owners (${work.filter(r => r.owner).length} of ${work.length})`, "owner : \"site lead\" on each activity"),
      C(rows.some(r => r.milestone && r.due != null), "Milestone due dates"), C(!failed.length, failed.length ? `${failed.length} failed check${failed.length === 1 ? "" : "s"}` : "No failed checks"), C(owners.length && limited.length === owners.length, `Approval limits (${limited.length} of ${owners.length} owners)`, "authority [\"role\", limit, above : \"…\"]"),
      ...(notMet.length ? [C(acted.length === notMet.length, `An action for each requirement not met (${acted.length} of ${notMet.length})`, "action-item [\"requirement-…: what will be done\", owner : \"…\", due : …]")] : [])],
    Construction: [C(decided("Planning"), "Planning approved"), C(planned, "Planned with the crews"), C(ppc == null || ppc >= 0.7, ppc == null ? "No commitments to review yet" : `Commitments met: ${Math.round(ppc * 100)}%`),
      C(!overdue.length, overdue.length ? `${overdue.length} overdue action${overdue.length === 1 ? "" : "s"}` : "No overdue actions"), C(!crewOver.length, crewOver.length ? `${crewOver.length} crew${crewOver.length === 1 ? "" : "s"} over limit` : "Crews within limits")],
    Closeout: [C(decided("Construction"), "Construction approved"), C(work.length && work.every(r => r.finished != null), `Work finished (${work.filter(r => r.finished != null).length} of ${work.length})`, "finished : on each activity"),
      C(!failed.length && !notChecked.length, notChecked.length ? `${notChecked.length} check${notChecked.length === 1 ? "" : "s"} not done` : "Checks complete"), C(!bim || !bim.untagged, bim && bim.untagged ? `${bim.untagged} untagged equipment` : "Equipment tagged")],
  };
  const stages = STAGES.map(s => { const c = crit[s.id], d = dec.get(s.id.toLowerCase()) || null; return { ...s, criteria: c, ready: c.filter(x => x.ok).length / c.length, decision: d }; });
  const at = stages.findIndex(s => !(s.decision && /^go$/i.test(s.decision.verdict)));
  return { stages, at: at < 0 ? stages.length : at, own, overdue };
}
// how reliable each person's promises have been, across the planning sessions for a model
export function reliability(record) { return Object.entries(record || {}).map(([who, [kept, made]]) => ({ who, kept, made, rate: made ? kept / made : null })).sort((a, b) => (b.rate ?? -1) - (a.rate ?? -1) || b.made - a.made); }
