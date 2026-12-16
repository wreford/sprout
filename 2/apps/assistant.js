// The assistant's rules, in 2.0: what looks over the project and proposes changes (AI proposes, people apply; decision 59).
// No model: written rules anyone can check, each with the why it gives. A proposal is a record of the kind proposals in
// the one store, so Changes waiting lists it and a person applies it there; applying it writes the change through the
// store, logged with who applied it, and TRACE keeps who proposed it beside who applied it.
// The rules (add one here, with its why):
//   answered-open   an RFI with an answer recorded and not closed: close it. An answered RFI left open keeps holding
//                   the work it links to, and the cost of waiting on it keeps counting.
import * as St from "../host/store.js";
import { seedRows, past } from "../demo/demo.js";

export const BY = { label: "The assistant's rules", by: "rules" };
const RULES = [
  { name: "answered-open", kind: "rfis", app: "rfi", when: r => r.answer && r.status !== "Closed",
    propose: r => ({ title: `Close ${r.id}`, fields: { status: "Closed" }, before: { status: r.status },
      why: `${r.id} has its answer recorded${r.to ? ` (from ${r.to})` : ""} and is still ${r.status}. An answered RFI left open keeps holding the work it links to${r.links ? ` (${r.links})` : ""}, and the cost of waiting on it keeps counting.` }) },
];
// in the project in view ("" or ALL: every project; a portfolio: it and its projects): the proposals the rules make now, each once (one waiting already for the same record and fields is not made again)
export async function lookOver(project) {
  if (!(await St.query("select 1 from records where kind = 'meta' limit 1")).length) { const rows = seedRows({}); St.seed(rows, past(rows)); await St.idle(); }
  const have = (await St.list("proposals")) || [], n0 = have.length, out = [];
  const ids = new Set([project, ...((await St.list("projects")) || []).filter(p => p.portfolio === project).map(p => p.id)]);   // a portfolio in view: its projects too
  const dup = (id, fields) => have.some(k => k.state === "waiting" && k.target.id === id && JSON.stringify(k.fields) === JSON.stringify(fields));
  for (const rule of RULES) for (const r of (await St.list(rule.kind)) || []) {
    if (project && project !== "ALL" && !ids.has(r.project)) continue;
    if (!rule.when(r)) continue;
    const p = rule.propose(r); if (dup(r.id, p.fields)) continue;
    out.push({ id: `proposal-${String(n0 + out.length + 1).padStart(3, "0")}`, kind: "update", target: { app: rule.app, id: r.id }, project: r.project, ...p,
      by: { ...BY, rule: rule.name }, at: new Date().toISOString(), state: "waiting" });
  }
  if (out.length) { St.write(out.map((k, i) => ["proposals", k.id, k, n0 + i]), [], false, [], null); await St.idle(); }
  return out;
}
