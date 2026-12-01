// What if: what a proposed change would do to the forecasts, before anyone applies it. The change is made to the
// records for a moment (synchronously: nothing else sees it), what holds work is worked out again by the procedures in
// force (their own checks, on the changed records), each affected project's forecast inputs are read, and the change
// is taken back. Then FMC runs both, with the same dice, so the difference is the change's alone.
import { db, index, reindex, appById } from "./core.js";
import { loadSprout, hostFor } from "./sop-run.js";
import { lawOf } from "./sop-engine.js";
import { setHoldsOverride } from "./schedule.js";
import * as FC from "./forecast.js";
import * as F from "../engine/fmc.js";
import * as P from "../engine/fmc-pool.js";

const RUNS = 2000;
// which projects a record bears on: its own, or (shared by a portfolio, or the company's) every one with a schedule
function projectsOf(r) {
  const withActs = id => db.activities.some(a => a.project === id);
  if (r.project && db.projects.some(p => p.id === r.project)) return withActs(r.project) ? [r.project] : db.projects.filter(p => p.host === r.project && withActs(p.id)).map(p => p.id);
  return db.projects.filter(p => (!r.project || p.portfolio === r.project) && withActs(p.id)).map(p => p.id).slice(0, 8);
}
// the holds the procedures in force would name on the records as they are now (inside the synchronous block)
function holdsNow(S) {
  const host = hostFor(S, "ALL"), ids = []; let any = false;
  for (const r of db.sops) { const law = lawOf(r); if (!law) continue;
    for (const s of law.steps) { if (!(s.run && s.run.kind === "sprout" && s.run.when === "always" && /\bholds\s*:/.test(s.run.code || ""))) continue;
      try { const cell = S.load(String(s.run.code), { host }); if (cell.fieldNames().includes("holds")) { any = true; for (const p of S.partsOf(cell.field("holds"))) ids.push(String(p)); } } catch (e) {} } }
  return any ? ids : null;
}
// change: { kind: "update", id, fields } or { kind: "add", app, fields }
export async function whatIf(change) {
  const S = await loadSprout();
  // ---- synchronous: change, read, take back
  let pids = [], base = new Map(), next = new Map(), what = "";
  if (change.kind === "update") {
    const x = index.get(change.id); if (!x) return { said: `${change.id} isn't there.` }; const r = x.r; pids = projectsOf(r); what = change.id;
    for (const p of pids) base.set(p, FC.inputFor(p));
    const was = {}; for (const k of Object.keys(change.fields)) was[k] = Object.hasOwn(r, k) ? r[k] : undefined;
    try { for (const [k, v] of Object.entries(change.fields)) { if (v === "" || v == null) delete r[k]; else r[k] = v; } reindex(); setHoldsOverride(holdsNow(S)); for (const p of pids) next.set(p, FC.inputFor(p)); }
    finally { for (const [k, v] of Object.entries(was)) { if (v === undefined) delete r[k]; else r[k] = v; } setHoldsOverride(null); reindex(); }
  } else if (change.kind === "add") {
    const app = appById[change.app]; if (!app || !app.data) return { said: "Not something the forecast reads." };
    const r = { id: "what-if-new", project: change.project || "", ...change.fields }; pids = projectsOf(r); what = `a new ${app.name.toLowerCase()}`;
    for (const p of pids) base.set(p, FC.inputFor(p));
    try { db[app.data].push(r); reindex(); setHoldsOverride(holdsNow(S)); for (const p of pids) next.set(p, FC.inputFor(p)); }
    finally { const i = db[app.data].indexOf(r); if (i >= 0) db[app.data].splice(i, 1); setHoldsOverride(null); reindex(); }
  } else return { said: "Not something the forecast reads." };
  // ---- the runs, both ways, the same dice
  const out = [];
  for (const p of pids) {
    const a = base.get(p), b = next.get(p); if (!a || !b) continue;
    if (FC.fingerprint(a) === FC.fingerprint(b)) { out.push({ pid: p, same: true }); continue; }
    const run = async (input, tag) => { const C = F.compile(input), parts = await Promise.all(Array.from({ length: RUNS / 500 }, (_, k) => P.batch(C, `whatif:${p}:${tag}:${Date.now()}`, k * 500, k * 500 + 500))); return F.summarize(C, F.merge(C, parts)); };
    const [s0, s1] = await Promise.all([run(a, "a"), run(b, "b")]);
    out.push({ pid: p, before: s0, after: s1, days80: s1.finish.p80wd - s0.finish.p80wd, days50: s1.finish.p50wd - s0.finish.p50wd, cost80: s1.cost.p80 - s0.cost.p80 });
  }
  return { what, projects: out };
}
