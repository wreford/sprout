// Runnable procedures: a step can carry an action as well as its words, so more of CORE runs from the procedure that
// governs it, one step at a time. A step runs when someone presses Run, or, once the procedure's owner has approved the
// revision, on its own when something happens (its `when`: daily, opened:<app>, added:<app>, changed:<app>; see
// sop-engine.js). An action can carry a condition (`only`, a Sprout program about `it`, the record that set it off).
// Three kinds:
//   sprout: a short Sprout program run in this browser against the records in view (rfis, actions, risks, activities,
//           wbs and every other list, plus today, project and peak-crew); its named values are shown, `says` is the
//           headline and `ok` passes or fails the step.
//   core:   a CORE action: add a record to an app (its fields filled in, {{today}} and the like written in), or open an app.
//   hook:   a call to another system's API (a webhook in Teams or Slack, a document system, a form): the method, the
//           address and a body written from the run, with {{…}} filled in. It's shown and confirmed before it's sent.
import { db, esc, fdate, ctx, inProject, persist, reindex, index, APPS, appById } from "./core.js";
import { TODAY, ppc } from "./data.js";
import { day } from "./apps.js";
import { SOP_DOCS } from "./sop-docs.js";
import { emit } from "../engine/loop.js";
import { dayOf } from "../engine/time.js";

// ---- Sprout, loaded once: Sprout is SproutSQL (its copy of the language, and its store)
let ready = null;
export function loadSprout() {
  if (ready) return ready;
  const files = ["sprout3.js", "words.js", "parse.js", "stdlib.js", "sproutsql.js"], base = new URL("../sproutsql/", import.meta.url).href;
  ready = files.reduce((p, f) => p.then(() => new Promise((ok, no) => { const s = document.createElement("script"); s.src = base + f; s.onload = ok; s.onerror = () => no(new Error(`Sprout's ${f} didn't load`)); document.head.appendChild(s); })), Promise.resolve())
    .then(() => import("./cells.js")).then(C => { C.install(window.Sprout3); return C.prepare(); }).then(() => window.Sprout3).catch(e => { ready = null; throw e; });
  return ready;
}
// a procedure's Sprout, loaded with the record syntax (cells.js): its phrases joined (next mon), its values typed ('action-05, fri, 180mm)
const load = async (S, code, host) => { const C = await import("./cells.js"), src = C.phrases(String(code || "")); return S.load(src, { host: { ...host, ...C.wordsIn(src, host) } }); };
// the records in view as Sprout values: each list a list of records, each record a cell of its fields
function toSprout(S, v) {
  if (Array.isArray(v)) return S.valueCellOf(v.map(x => toSprout(S, x)), new Map());
  if (v && typeof v === "object") return S.valueCellOf([], new Map(Object.entries(v).filter(([, x]) => x != null && typeof x !== "function").map(([k, x]) => [k, toSprout(S, x)])));
  return v == null ? "" : v;
}
// scope: "ALL" to see every project (CORE's own checks, kept for every view), otherwise what's in view
export function hostFor(S, scope) { const was = ctx.project; if (scope) ctx.project = scope; try { return hostIn(S); } finally { ctx.project = was; } }
// days between two ISO dates, for checks: how late, how soon
const daysFrom = (a, b) => dayOf(b) - dayOf(a);
const derived = r => { const o = { ...r, log: undefined, doc: undefined, versions: undefined, auto: undefined, why: undefined };
  if (typeof r.due === "string" && /^\d{4}-/.test(r.due)) { o["days-late"] = Math.max(0, daysFrom(r.due, TODAY)); o["days-to-due"] = daysFrom(TODAY, r.due); }
  if (typeof r.need === "string" && /^\d{4}-/.test(r.need)) o["days-to-need"] = daysFrom(TODAY, r.need);
  if (r.p != null && r.i != null) o.score = (+r.p || 0) * (+r.i || 0);
  return o; };
function hostIn(S) {
  const host = { today: TODAY, project: ctx.project };
  for (const [k, list] of Object.entries(db)) if (Array.isArray(list) && /^[a-z]+$/.test(k) && k !== "forecasts" && k !== "sops") host[k] = toSprout(S, list.filter(r => r && inProject(r)).map(derived));
  // the most people on site on any working day in view, from the schedule's crews (for the washroom and first-aid counts)
  const acts = db.activities.filter(a => inProject(a) && a.size > 0 && a.start && a.finish); let peak = 0;
  if (acts.length) for (let d = Math.min(...acts.map(a => day(a.start))); d <= Math.max(...acts.map(a => day(a.finish))); d++) peak = Math.max(peak, acts.filter(a => day(a.start) <= d && day(a.finish) >= d).reduce((t, a) => t + a.size, 0));
  host["peak-crew"] = peak;
  // FMC's cost of not acting, each open item in view with its status and what waiting costs a day (from the forecasts)
  host.waiting = toSprout(S, (db.forecasts || []).filter(f => f.waiting && inProject({ project: f.project })).flatMap(f => f.waiting.items.map(x => ({ id: x.id, project: f.project, status: x.status, verdict: x.verdict, "per-day": Math.round((x.perDay || {}).p50 || 0), "per-day-80": Math.round((x.perDay || {}).p80 || 0), "free-until": x.freeUntil || "", "so-far": Math.round((x.soFar || {}).p50 || 0) }))));
  // dates either side of today, as text that compares in order (2027-04-05 < 2027-04-19)
  const iso = n => new Date(Date.parse(TODAY + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);
  Object.assign(host, { "week-ago": iso(-7), "two-weeks-ago": iso(-14), "week-ahead": iso(7), "month-ahead": iso(30) });
  // the weekly plan's percent complete, a week a row, for the projects in view
  host.ppc = toSprout(S, Object.entries(ppc).filter(([p]) => inProject({ project: p })).flatMap(([project, ws]) => ws.map(([week, f]) => ({ project, week, ppc: Math.round(f * 100) }))));
  return host;
}
// a Sprout value back into plain data: a list, a record, or a value
export function plain(S, v, depth = 0) {
  if (v && typeof v === "object" && typeof v.fieldNames === "function" && depth < 6) { const parts = S.partsOf(v), names = v.fieldNames();
    if (parts.length && !names.length) return parts.map(x => plain(S, x, depth + 1));
    const o = {}; for (const n of names) o[n] = plain(S, v.field(n), depth + 1); if (parts.length) o.parts = parts.map(x => plain(S, x, depth + 1)); return o; }
  return v;
}
// many checks at once, with one host (the records as Sprout values are built once): CORE's own checks (kept current)
// run over every project and are filtered to what's in view where they're shown. Each result: ok, says, its values,
// and attention (the records it says need attention, each with why and a weight 1 to 3), when it names one.
export async function runChecks(checks, scope = "ALL") {
  const S = await loadSprout(), host = hostFor(S, scope), out = [];
  for (const c of checks) {
    try { const cell = await load(S, c.code, host), values = {}, names = cell.fieldNames();
      for (const n of names) { const v = cell.field(n); values[n] = v === true || v === false ? v : S.format(v); }
      const att = names.includes("attention") ? plain(S, cell.field("attention")) : null;
      out.push({ ok: "ok" in values ? values.ok === true : null, said: values.says != null ? String(values.says) : "Ran.", values: Object.fromEntries(Object.entries(values).filter(([k]) => k !== "attention").slice(0, 12)),
        holds: names.includes("holds") ? (x => Array.isArray(x) ? x.map(String) : null)(plain(S, cell.field("holds"))) : null,
        attention: Array.isArray(att) ? att.filter(x => x && x.id).slice(0, 200).map(x => ({ id: String(x.id), why: String(x.why ?? ""), weight: Math.max(1, Math.min(3, +x.weight || 1)) })) : null }); }
    catch (e) { out.push({ ok: false, said: `The program didn't run: ${e.message || e}`, values: {}, attention: null }); }
  }
  return out;
}
// a short Sprout condition about one record (it): true when its ok is true
export async function only(code, it) {
  const S = await loadSprout(), host = hostFor(S); host.it = toSprout(S, { ...it, log: undefined, doc: undefined, why: undefined });
  try { const cell = await load(S, code, host); return cell.fieldNames().includes("ok") && cell.field("ok") === true; } catch (e) { return false; }
}
const fill = (t, vars) => String(t || "").replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (m, k) => vars[k] != null ? String(vars[k]) : m);

// run one step's action; the result says what happened, in words, and whether it passed
// why: the chain of what set this run off (loop.js); a record it adds keeps that chain, and so does the event it raises
export async function runStep(run, { sop, step, who, confirmHook, why, it }) {
  const vars = { today: TODAY, date: fdate(TODAY), sop: sop.id, title: sop.title, rev: sop.rev, step: step.title, who, project: ctx.project, id: it ? it.id : "", it: it ? it.title || it.id : "" };
  const link = { at: new Date().toISOString(), sop: sop.id, rev: sop.rev, step: step.title, what: `${sop.id} rev ${sop.rev}, step “${step.title}”${who ? `, run by ${who}` : ""}` };
  const chain = [...(why && why.length ? why : [{ at: link.at, what: `run by ${who || "someone"}` }]), link];
  try {
    if (run.kind === "sprout") {
      const S = await loadSprout(); let printed = []; S.setOut && S.setOut(t => printed.push(String(t)));
      const cell = await load(S, run.code, hostFor(S)), values = {};
      for (const n of cell.fieldNames()) { const v = cell.field(n); values[n] = S.format(v); if (v === true || v === false) values[n] = v; }
      const ok = "ok" in values ? values.ok === true : null, says = values.says != null ? String(values.says) : printed.join(" ") || "Ran.";
      return { ok, said: says, values };
    }
    if (run.kind === "core") {
      if (run.action === "open") { location.hash = "#/" + (run.app || "home"); return { ok: true, said: `Opened ${(appById[run.app] || {}).name || run.app}` }; }
      const app = appById[run.app]; if (!app || !app.data) return { ok: false, said: `${run.app} isn't an app records can be added to` };
      const list = db[app.data], prefix = (list.find(r => /-\d+$/.test(r.id)) || { id: app.id + "-0" }).id.replace(/-[\d.]+$/, ""), n = Math.max(0, ...list.map(r => +(/-(\d+)$/.exec(r.id) || [0, 0])[1])) + 1;
      const r = { id: `${prefix}-${String(n).padStart(3, "0")}`, project: ctx.project === "ALL" ? "" : ctx.project };
      for (const [k, v] of Object.entries(run.fields || {})) r[k] = typeof v === "string" ? fill(v, vars) : v;
      r.log = [{ at: fdate(TODAY), what: `Added by ${sop.id}, step "${step.title}"${who ? `, run by ${who}` : ""}` }]; r.why = chain;
      if (it && it.project && !r.project) r.project = it.project;
      list.push(r); persist(); reindex();
      emit({ type: "added", app: app.id, id: r.id, by: who, why: [...chain, { at: link.at, what: `${r.id} added`, id: r.id }] });
      return { ok: true, said: `Added ${r.id}`, id: r.id, app: app.id };
    }
    if (run.kind === "hook") {
      const url = fill(run.url, vars), body = run.body ? fill(run.body, vars) : undefined, method = (run.method || "POST").toUpperCase();
      if (!/^https:\/\//.test(url)) return { ok: false, said: "A hook's address must start with https://" };
      if (/example\.(com|org)/.test(url)) return { ok: false, said: `This hook still points at ${new URL(url).host}, a placeholder. Edit the step's automation and put in your own webhook address.` };
      if (confirmHook && !(await confirmHook({ method, url, body }))) return { ok: null, said: "Not sent." };
      const res = await fetch(url, { method, headers: run.headers || { "Content-Type": "application/json" }, body: method === "GET" ? undefined : body });
      const text = (await res.text().catch(() => "")).slice(0, 400);
      return { ok: res.ok, said: `${method} ${new URL(url).host}: ${res.status} ${res.statusText}${text ? ` · ${text}` : ""}` };
    }
    return { ok: false, said: `Unknown kind of action: ${run.kind}` };
  } catch (e) {
    const m = e && e.message || String(e);
    if (run.kind === "hook" && /fetch|network|cors/i.test(m)) return { ok: false, said: "The other system didn't answer, or doesn't let a browser call it (CORS). Webhooks for Teams, Slack and most forms accept calls; others need a small relay." };
    return { ok: false, said: run.kind === "sprout" ? `The program didn't run: ${m}` : m };
  }
}

// the first automations, written into the procedures; the rest of each procedure stays words until someone adds more.
// `when` makes a step run on its own once the owner approves the revision; without it, a step runs when someone asks.
// the seeds these replace, word for word: a step still running one of them gets the new one
const PREV01 = `-- open RFIs past the date their answer was needed, and who has the ball
open : rfis keep [r | r status = "Open"]
late : open keep [r | r due < today]
ids : late collect [r | r id]
says : (late length) .. " of " .. (open length) .. " open RFIs are past their date"
ok : late length = 0`;
const PREV07 = `-- installation work packages, and the ones still held by a constraint
iwps : wbs keep [w | w type = "IWP"]
held : iwps keep [w | w status = "Constrained"]
ids : held collect [w | w id]
says : (held length) .. " of " .. (iwps length) .. " installation work packages are held by constraints"
ok : held length = 0`;
export const SEED_VERSION = 5;
export const SEED = {
  "procedure-01": { "Set the needed-by date from the schedule": { kind: "core", action: "add", app: "actions", when: "costing:rfi", propose: true,
      fields: { title: "Escalate {{id}}: it now moves the finish, about {{perday}} a day", status: "Open", due: "{{today}}" } },
    "Chase and escalate": { kind: "sprout", when: "always", prev: [PREV01], code: `-- open RFIs past the date their answer was needed (chased on the due date, escalated at three working days, on the
-- OAC agenda at ten): each one CORE lists as needing attention, and the count beside RFIs
open : rfis keep [r | r status = "Open"]
late : open keep [r | r days-late > 0]
attention : late collect [r | [id : r id, why : "with " .. (r court) .. " since " .. (r on) .. ", needed " .. (r due) .. ": " .. (r days-late) .. " days late", weight : 2]]
says : (late length) .. " of " .. (open length) .. " open RFIs are past their date"
ok : late length = 0` },
    "Write one question per RFI": { kind: "core", action: "add", app: "rfi", fields: { title: "New RFI from the procedure", status: "Draft", on: "{{today}}", question: "" } } },
  "procedure-02": { "Raise the potential change": { kind: "core", action: "add", app: "changes", when: "changed:rfi", only: `-- an answer that moves cost: raise the potential change (it starts as a draft)
answered : it status = "Answered"
costs : it cost = "Yes"
ok : answered [costs] else [false]`, fields: { title: "Potential change from {{id}}: {{it}}", kind: "Potential change", reason: "The answer to {{id}} moves cost", status: "Draft", raised: "{{today}}", links: "{{id}}" } },
    "Submit and track": { kind: "sprout", when: "daily", code: `-- potential changes still pending two weeks after they were raised
pending : changes keep [c | c status = "Pending"]
stale : pending keep [c | c raised < two-weeks-ago]
ids : stale collect [c | c id]
value : stale collect [c | c value] sum
says : (stale length) .. " potential changes pending more than 14 days, $" .. value
ok : stale length = 0` } },
  "procedure-03": { "Set the window and watch the weather": { kind: "sprout", when: "daily", code: `-- lifts in the next seven days: each needs its window, its plan accepted and the wind forecast
lifts : activities keep [a | a crew = "riggers"]
coming : lifts keep [a | a start >= today]
soon : coming keep [a | a start <= week-ahead]
names : soon collect [a | a name .. " " .. a start]
says : (soon length) .. " lifts in the next seven days"` } },
  "procedure-04": { "Set the limit of approach": { kind: "sprout", code: `-- the line's voltage, from the utility's written confirmation (step 2)
volts : 27600
-- O. Reg. 213/91 s.188: 750 V to 150 kV, 3 m; over 150 kV to 250 kV, 4.5 m; over 250 kV, 6 m
distance : volts <= 750 [0] else [volts <= 150000 [3] else [volts <= 250000 [4.5] else [6]]]
says : "Keep every part of the equipment and load at least " .. distance .. " m from this " .. volts .. " V line"
ok : distance > 0` } },
  "procedure-06": { "Measure PPC and the reasons": { kind: "sprout", when: "daily", code: `-- the weeks the plan's percent complete fell under the mark
mark : 80
low : ppc keep [w | w ppc < mark]
weeks : low collect [w | w week .. " " .. w ppc .. "%"]
says : (low length) .. " of " .. (ppc length) .. " weeks under " .. mark .. "%"
ok : low length = 0` } },
  "procedure-07": { "Log every constraint": { kind: "sprout", when: "always", code: `-- what holds work: an open record of these kinds holds the activities it bears on (CORE finds which, through its
-- links). The forecast (FMC) gates those activities on each one, and the schedule shows them as waiting.
st : [r | (r has-field "status") [r status] else [""]]
rfi : rfis keep [r | ((st r) has "Open") or ((st r) has "Draft")]
sub : submittals keep [r | ((st r) = "Approved") not]
per : permits keep [r | ((st r) = "Issued") not]
mat : inventory keep [r | ((r has-field "ordered") and ((r has-field "received") not)) or (((r has-field "received") and (r has-field "ordered")) and (r received < (r ordered)))]
mat2 : inventory keep [r | (((st r) has "On hold") or ((st r) has "Late")) or ((st r) has "Not ordered")]
des : packages keep [r | (((st r) has "Issued for construction") or ((st r) has "Issued for tender")) not]
req1 : requirements keep [r | (st r) has "Not met"]
req : req1 keep [r | (r id starts-with "need-") not]
iss : issues keep [r | (st r) = "Open"]
com : commitments keep [r | ((((st r) has "On hold") or ((st r) has "Late")) or ((st r) has "In tender")) or ((st r) has "Pending")]
iwp1 : wbs keep [w | (w has-field "type") and (w type = "IWP")]
iwp : iwp1 keep [w | (st w) = "Constrained"]
holds : (((((((((rfi .. sub) .. per) .. mat) .. mat2) .. des) .. req) .. iss) .. com) .. iwp) collect [r | r id] distinct
says : (holds length) .. " open records hold work"` },
    "Chase the constraints": { kind: "sprout", when: "always", code: `-- materials short and needed within a week, and design packages forecast later than planned: constraints to chase
short : inventory keep [r | r received < (r ordered)]
soon : short keep [r | r days-to-need <= 7]
late : packages keep [p | p forecast > (p planned)]
attention : (soon collect [r | [id : r id, why : "needed " .. (r need) .. ", " .. (r received) .. " of " .. (r ordered) .. " " .. (r unit) .. " here", weight : 1]]) .. (late collect [p | [id : p id, why : "forecast " .. (p forecast) .. ", planned " .. (p planned), weight : 1]])
says : (soon length) .. " materials short this week, " .. (late length) .. " design packages late"
ok : (soon length) + (late length) = 0` },
    "Hold the release review": { kind: "sprout", when: "always", prev: [PREV07], code: `-- installation work packages still held by a constraint: not released to the field, and listed as needing attention
iwps : wbs keep [w | w type = "IWP"]
held : iwps keep [w | w status = "Constrained"]
attention : held collect [w | [id : w id, why : (w has-field "notes") [w notes] else ["constraints still open"], weight : 2]]
says : (held length) .. " of " .. (iwps length) .. " installation work packages are held by constraints"
ok : held length = 0` } },
  "procedure-05": { "Review the flags weekly": { kind: "sprout", when: "always", code: `-- the site's requirements the design doesn't meet yet (a standard's own "need-" lines aside): each needs a decision
flags : requirements keep [r | r status = "Not met"]
site : flags keep [r | (r id starts-with "need-") not]
attention : site collect [r | [id : r id, why : (r source) .. ": needs " .. (r need) .. ", the design has " .. (r have), weight : 3]]
says : (site length) .. " requirements not met"
ok : site length = 0` } },
  "procedure-16": { "Follow up on the due date": { kind: "sprout", when: "always", code: `-- open actions past their due date: each followed up with its owner, and listed as needing attention
open : actions keep [a | a status = "Open"]
late : open keep [a | a days-late > 0]
attention : late collect [a | [id : a id, why : (a owner) .. ", due " .. (a due) .. ": " .. (a days-late) .. " days late", weight : 3]]
says : (late length) .. " of " .. (open length) .. " open actions are past their date"
ok : late length = 0` } },
  "procedure-17": { "Review the register": { kind: "sprout", when: "always", code: `-- open risks scoring 15 or more (likelihood times impact, each 1 to 5): each needs its response reviewed now
open : risks keep [r | (r status = "Closed") not]
high : open keep [r | r score >= 15]
attention : high collect [r | [id : r id, why : "likelihood " .. (r p) .. " × impact " .. (r i) .. ", $" .. (r cost) .. " if it happens", weight : 2]]
says : (high length) .. " of " .. (open length) .. " open risks score 15 or more"
ok : high length = 0` } },
  "procedure-09": { "Track it": { kind: "sprout", when: "daily", code: `-- commitments whose value has gone past their budget line
over : commitments keep [c | c value > (c budget)]
ids : over collect [c | c id]
by : over collect [c | c value - (c budget)] sum
says : (over length) .. " commitments over their budget, by $" .. by
ok : over length = 0` } },
  "procedure-10": { "Hold a session at each milestone": { kind: "hook", when: "changed:schedule", only: `-- a milestone (no duration) just reached 100%
done : it pct = 100
milestone : it start = (it finish)
ok : done [milestone] else [false]`, method: "POST", url: "https://example.com/your-webhook", body: `{"text":"Lessons session due: {{title}} (rev {{rev}}), {{date}}, called by {{who}}"}` } },
  "procedure-11": { "Walk it before occupancy": { kind: "sprout", when: "opened:requirements", code: `-- the site's requirements not met yet: the compound isn't ready to occupy while any is
site : requirements keep [r | r project = project]
notmet : site keep [r | r status = "Not met"]
ids : notmet collect [r | r id]
says : (notmet length) .. " of " .. (site length) .. " requirements for this site not met"
ok : notmet length = 0` } },
  "procedure-13": { "Plan the off-hire": { kind: "sprout", when: "daily", code: `-- trailers due back within 30 days: plan the off-hire now
on : fleet keep [t | t until >= today]
due : on keep [t | t until <= month-ahead]
ids : due collect [t | t id .. " " .. t until]
says : (due length) .. " trailers due back in the next 30 days"` } },
  "procedure-14": { "Audit monthly": { kind: "sprout", code: `-- toilets against the peak crew: O. Reg. 213/91 s.29.1, one for each 15 workers or fewer
needed : peak-crew / 15 ceil
have : 8
says : "Peak crew " .. peak-crew .. ". Toilets needed: " .. needed .. ". On site: " .. have
ok : have >= needed` } },
};
// put the seeds in: a step with no automation gets its seed; one seeded before gets the seed's trigger if it has none
export function seed(sopId, steps) { const s = SEED[sopId]; if (!s) return steps;
  return steps.map(st => { const sd = s[st.title]; if (!sd) return st; const fresh = () => { const r = structuredClone(sd); delete r.prev; return r; };
    if (!st.run || (sd.prev && sd.prev.includes(st.run.code))) return { ...st, run: fresh() };
    if (sd.when && !("when" in st.run) && st.run.kind === sd.kind && !sd.prev) return { ...st, run: { ...st.run, when: sd.when, ...(sd.only ? { only: sd.only } : {}) } }; return st; }); }
// a procedure's document, with its seeds; a procedure seeded with triggers starts approved by its owner, as the demo was set up
export const docOf = r => {
  if (!r.doc && SOP_DOCS[r.id]) r.doc = structuredClone(SOP_DOCS[r.id]);
  if (r.doc && (r.seeded || (r.seededRuns ? 1 : 0)) < SEED_VERSION) { r.doc.steps = seed(r.id, r.doc.steps || []); r.seeded = SEED_VERSION; delete r.seededRuns;
    if (!r.approved && r.doc.steps.some(s => s.run && s.run.when)) r.approved = { rev: r.rev, by: r.owner, on: TODAY, demo: true }; }
  return r.doc || { purpose: "", scope: "", roles: [], steps: [], checks: [], records: [], references: [], changes: [] }; };
export const KINDS = [["sprout", "Sprout program"], ["core", "CORE action"], ["hook", "API hook"]];
export { APPS, esc };
