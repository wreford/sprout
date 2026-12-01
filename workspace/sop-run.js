// Runnable procedures: a step can carry an action as well as its words, so more of CORE runs from the procedure that
// governs it, one step at a time. Three kinds:
//   sprout: a short Sprout program run in this browser against the records in view (rfis, actions, risks, activities,
//           wbs and every other list, plus today, project and peak-crew); its named values are shown, `says` is the
//           headline and `ok` passes or fails the step.
//   core:   a CORE action: add a record to an app (its fields filled in, {{today}} and the like written in), or open an app.
//   hook:   a call to another system's API (a webhook in Teams or Slack, a document system, a form): the method, the
//           address and a body written from the run, with {{…}} filled in. It's shown and confirmed before it's sent.
import { db, esc, fdate, ctx, inProject, persist, reindex, APPS, appById } from "./core.js";
import { TODAY } from "./data.js";
import { day } from "./apps.js";

// ---- Sprout, loaded once from the language's own folder
let ready = null;
export function loadSprout() {
  if (ready) return ready;
  const files = ["sprout3.js", "words.js", "parse.js", "stdlib.js"], base = new URL("../sprout3/", import.meta.url).href;
  ready = files.reduce((p, f) => p.then(() => new Promise((ok, no) => { const s = document.createElement("script"); s.src = base + f; s.onload = ok; s.onerror = () => no(new Error(`Sprout's ${f} didn't load`)); document.head.appendChild(s); })), Promise.resolve())
    .then(() => window.Sprout3).catch(e => { ready = null; throw e; });
  return ready;
}
// the records in view as Sprout values: each list a list of records, each record a cell of its fields
function toSprout(S, v) {
  if (Array.isArray(v)) return S.valueCellOf(v.map(x => toSprout(S, x)), new Map());
  if (v && typeof v === "object") return S.valueCellOf([], new Map(Object.entries(v).filter(([, x]) => x != null && typeof x !== "function").map(([k, x]) => [k, toSprout(S, x)])));
  return v == null ? "" : v;
}
export function hostFor(S) {
  const host = { today: TODAY, project: ctx.project };
  for (const [k, list] of Object.entries(db)) if (Array.isArray(list) && /^[a-z]+$/.test(k)) host[k] = toSprout(S, list.filter(r => r && inProject(r)).map(r => ({ ...r, log: undefined, doc: undefined, versions: undefined })));
  // the most people on site on any working day in view, from the schedule's crews (for the washroom and first-aid counts)
  const acts = db.activities.filter(a => inProject(a) && a.size > 0 && a.start && a.finish); let peak = 0;
  if (acts.length) for (let d = Math.min(...acts.map(a => day(a.start))); d <= Math.max(...acts.map(a => day(a.finish))); d++) peak = Math.max(peak, acts.filter(a => day(a.start) <= d && day(a.finish) >= d).reduce((t, a) => t + a.size, 0));
  host["peak-crew"] = peak; return host;
}
const fill = (t, vars) => String(t || "").replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (m, k) => vars[k] != null ? String(vars[k]) : m);

// run one step's action; the result says what happened, in words, and whether it passed
export async function runStep(run, { sop, step, who, confirmHook }) {
  const vars = { today: TODAY, date: fdate(TODAY), sop: sop.id, title: sop.title, rev: sop.rev, step: step.title, who, project: ctx.project };
  try {
    if (run.kind === "sprout") {
      const S = await loadSprout(); let printed = []; S.setOut && S.setOut(t => printed.push(String(t)));
      const cell = S.load(String(run.code || ""), { host: hostFor(S) }), values = {};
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
      r.log = [{ at: fdate(TODAY), what: `Added by ${sop.id}, step "${step.title}"${who ? `, run by ${who}` : ""}` }];
      list.push(r); persist(); reindex(); return { ok: true, said: `Added ${r.id}`, id: r.id, app: app.id };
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

// the first automations, written into five procedures; the rest of each procedure stays words until someone adds more
export const SEED = {
  "procedure-01": { "Chase and escalate": { kind: "sprout", code: `-- open RFIs past the date their answer was needed, and who has the ball
open : rfis keep [r | r status = "Open"]
late : open keep [r | r due < today]
ids : late collect [r | r id]
says : (late length) .. " of " .. (open length) .. " open RFIs are past their date"
ok : late length = 0` },
    "Write one question per RFI": { kind: "core", action: "add", app: "rfi", fields: { title: "New RFI from the procedure", status: "Draft", on: "{{today}}", question: "" } } },
  "procedure-04": { "Set the limit of approach": { kind: "sprout", code: `-- the line's voltage, from the utility's written confirmation (step 2)
volts : 27600
-- O. Reg. 213/91 s.188: 750 V to 150 kV, 3 m; over 150 kV to 250 kV, 4.5 m; over 250 kV, 6 m
distance : volts <= 750 [0] else [volts <= 150000 [3] else [volts <= 250000 [4.5] else [6]]]
says : "Keep every part of the equipment and load at least " .. distance .. " m from this " .. volts .. " V line"
ok : distance > 0` } },
  "procedure-07": { "Hold the release review": { kind: "sprout", code: `-- installation work packages, and the ones still held by a constraint
iwps : wbs keep [w | w type = "IWP"]
held : iwps keep [w | w status = "Constrained"]
ids : held collect [w | w id]
says : (held length) .. " of " .. (iwps length) .. " installation work packages are held by constraints"
ok : held length = 0` } },
  "procedure-14": { "Audit monthly": { kind: "sprout", code: `-- toilets against the peak crew: O. Reg. 213/91 s.29.1, one for each 15 workers or fewer
needed : peak-crew / 15 ceil
have : 8
says : "Peak crew " .. peak-crew .. ": " .. needed .. " toilets needed, " .. have .. " on site"
ok : have >= needed` } },
  "procedure-10": { "Hold a session at each milestone": { kind: "hook", method: "POST", url: "https://example.com/your-webhook", body: `{"text":"Lessons session due: {{title}} (rev {{rev}}), {{date}}, called by {{who}}"}` } },
};
export function seed(sopId, steps) { const s = SEED[sopId]; if (!s) return steps; return steps.map(st => st.run || !s[st.title] ? st : { ...st, run: structuredClone(s[st.title]) }); }
export const KINDS = [["sprout", "Sprout program"], ["core", "CORE action"], ["hook", "API hook"]];
export { APPS, esc };
