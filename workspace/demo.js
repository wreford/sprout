// The demonstration project as CORE's records: the lists the trackers own (apps.js) and the ones the special views own
// (projects, milestones, the WBS, activities, the model), from data.js. Written into the store once, in one
// transaction, by whichever opens it first, CORE or a 2.0 page (decision 80), so neither later lays its own copy over
// the other's changes.
import * as D from "./data.js";
import { APPS } from "./apps.js";
// each list and the app that owns it (the WBS comes first, so the project itself, not the WBS element of the same code,
// answers to "riverside-tower")
// the project in view until someone picks another (CORE and 2.0's pages keep the pick in taskiap.workspace.project)
export const PROJECT = "riverside-tower-site-offices";
export const SOURCES = { wbs: "wbs", ...Object.fromEntries(APPS.filter(a => a.data && a.data !== "wbs").map(a => [a.data, a.id])), portfolios: "portfolio", projects: "portfolio", milestones: "portfolio", components: "model" };
export const fresh = () => Object.fromEntries(Object.keys(SOURCES).map(k => [k, structuredClone(k === "field-reports" ? D.fieldReports : D[k])]));
// what's written the first time: every list, then meta (CORE's list of kinds) last, so a change after it is an edit;
// field reports PULSE kept before are kept, after the demonstration's
export function seedRows(stored) {
  const db = fresh(), had = (stored && stored["field-reports"]) || [];
  db["field-reports"].push(...had.filter(r => !db["field-reports"].some(d => d.id === r.id)));
  const lists = Object.keys(db).filter(k => Array.isArray(db[k]));
  return [...lists.flatMap(k => db[k].map((r, i) => [k, r.id, r, i])), ["meta", "kinds", { id: "kinds", list: lists }, 0]];
}
// The demonstration's past, for the change log (decision 94): each record's versions, oldest first, the last one the
// record as written, each [at, kind, id, json, who], dated 09:00 on a day of the demonstration's own calendar, so a page
// can be shown as it was on a date. A record of a project's is added on its earliest date (04JAN2027 at the soonest,
// today at the latest); the rest (the projects themselves, firms, people) and one with no date, on 04JAN2027; an RFI answered or closed was open first, answered by whom it was sent to on
// its due date and closed two days after; an activity was planned on 15FEB2027 (or when added), then made progress; the
// gravel pad slipped two working days on 08APR2027; a punch item closed was open until 15APR2027. Made up. Meta, CORE's
// list of kinds, comes last, so a change after it is an edit.
export function past(rows) {
  const FIRST = "2027-01-04", PLAN = "2027-02-15", at = d => { const [y, m, n] = d.split("-").map(Number); return new Date(y, m - 1, n, 9).getTime(); };
  const within = d => d < FIRST ? FIRST : d > D.TODAY ? D.TODAY : d, after = (d, n) => new Date(Date.UTC(...d.split("-").map((x, i) => +x - (i === 1))) + n * 864e5).toISOString().slice(0, 10);
  const out = [];
  for (const [k, id, r] of rows) {
    const born = r.project ? within(Object.values(r).filter(v => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v)).sort()[0] ?? FIRST) : FIRST;
    let vs = [[k === "meta" ? D.TODAY : born, r, r.raised || r.owner || null]];
    if (k === "rfis" && /Answered|Closed/.test(r.status)) { const said = within(r.due < born ? born : r.due);
      vs = [[born, { ...r, status: "Open", answer: "", court: "Designer" }, r.raised], [said, { ...r, status: "Answered", court: "Contractor" }, r.to]];
      if (r.status === "Closed") vs.push([within(after(said, 2)), r, r.raised]); }
    if (k === "activities") { const plan = born > PLAN ? PLAN : born, slip = id === "activity-pad";
      vs = [[plan, { ...r, pct: 0, ...(slip ? { finish: "2027-04-09" } : {}) }, r.owner]];
      if (slip) vs.push(["2027-04-08", { ...r, pct: 50 }, r.owner]);
      if (r.pct > 0 || slip) vs.push([within(r.finish < r.start ? r.start : r.finish), r, r.owner]); }
    if (k === "punch" && r.status === "Closed") vs = [[born, { ...r, status: "Open" }, null], ["2027-04-15", r, null]];
    for (const [d, v, who] of vs) out.push([at(d), k, id, JSON.stringify(v), who || null]);
  }
  return out.map((x, i) => [x, i]).sort((a, b) => a[0][0] - b[0][0] || a[1] - b[1]).map(([x]) => x);
}
