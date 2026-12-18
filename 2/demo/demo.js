// The demonstration project as CORE's records: the lists the trackers own (apps.js) and the ones the special views own
// (projects, milestones, the WBS, activities, the model), from data.js. Written into 2.0's own store once, in one
// transaction, by whichever 2.0 page opens it first, so none later lays its own copy over another's changes. Copied
// from 1.0's (workspace/demo.js) on 13DEC2026, with data.js and apps.js beside it; 2.0's own from then (decision 105).
import * as D from "./data.js";
import { APPS } from "./apps.js";
import { MODEL } from "./harbour-island.js";
// each list and the app that owns it (the WBS comes first, so the project itself, not the WBS element of the same code,
// answers to "riverside-tower")
// the project in view until someone picks another (CORE and 2.0's pages keep the pick in taskiap.workspace.project)
export const PROJECT = "harbour-island";   // the headline: Harbour Island, one project made of areas (the owner, 18DEC2026; decision 142)
// The demonstration's version, kept on its meta row: bump it whenever the seed changes. A store an older version wrote
// is written again when nothing in its log is a person's (BY_A_PERSON: a change after the seed's meta, of a kind other than
// the read marks and what pages keep for themselves as they open); else its records are kept and its pages say so,
// with Start again under the apps (worker.js seedDemo, tab.js, frame.js)
export const DEMO_VERSION = 4;
export const BY_A_PERSON = "select 1 from changes where n > (select min(n) from changes where kind = 'meta') and kind not in ('seen', 'meta', 'layouts', 'announcements', 'model-sites', 'model-elements', 'surfaces', 'laydown', 'daily', 'toolbox-talks') limit 1";
export const SOURCES = { wbs: "wbs", ...Object.fromEntries(APPS.filter(a => a.data && a.data !== "wbs").map(a => [a.data, a.id])), portfolios: "portfolio", projects: "portfolio", milestones: "portfolio", components: "model", "model-sites": "site", "model-elements": "site", surfaces: "site", laydown: "site" };
export const fresh = () => Object.fromEntries(Object.keys(SOURCES).map(k => [k, structuredClone(k === "field-reports" ? D.fieldReports : MODEL[k] || D[k])]));
// what's written the first time: every list, then meta (CORE's list of kinds, and the version) last, so a change after it is an edit;
// field reports PULSE kept before are kept, after the demonstration's
export function seedRows(stored) {
  const db = fresh(), had = (stored && stored["field-reports"]) || [];
  db["field-reports"].push(...had.filter(r => !db["field-reports"].some(d => d.id === r.id)));
  const lists = Object.keys(db).filter(k => Array.isArray(db[k]));
  return [...lists.flatMap(k => db[k].map((r, i) => [k, r.id, r, i])), ...orgRows().filter(([k]) => k !== "contacts"), ["meta", "kinds", { id: "kinds", list: lists, version: DEMO_VERSION }, 0]];
}
// The org chart (decision 103), kinds 2.0 added after stores were first written: positions and grants, and the company's
// own people among the contacts (the ones whose ids are words), each [kind, id, record, place]. A new store gets them
// with the rest (seedRows); orgMissing gives the ones a store written before them lacks, to add once without touching
// anything it holds: have is that store's [kind, id] of these three kinds. A store with any position is left alone.
export const orgRows = () => [...D.contacts.map((r, i) => ["contacts", r.id, r, i]).filter(([, id]) => !/\d$/.test(id)), ...D.positions.map((r, i) => ["positions", r.id, r, i]), ...D.grants.map((r, i) => ["grants", r.id, r, i])].map(x => structuredClone(x));
export const orgMissing = have => have.some(([k]) => k === "positions") ? [] : orgRows().filter(([k, id]) => !have.some(h => h[0] === k && h[1] === id));
// Expected to clear, for the open items holding work that had none when stores were first written (data.js
// EXPECT_LATER): expectMissing gives a store from before those records with the fields added, to write once as nobody's.
// rows is what EXPECT_SQL finds, [kind, id, json, place]: only the ones nobody has changed since the demonstration was
// written (no change after meta's), and only where no date is there; nothing else on a record is touched.
export const EXPECT_SQL = `select kind, id, data, pos from records r where id in (${Object.keys(D.EXPECT_LATER).map(id => `'${id}'`).join(", ")}) and not exists (select 1 from changes c where c.kind = r.kind and c.id = r.id and c.n > (select min(n) from changes where kind = 'meta'))`;
export const expectMissing = rows => rows.flatMap(([k, id, json, pos]) => { const r = JSON.parse(json), { note, ...x } = D.EXPECT_LATER[id] || {}; return x.expected && !r.expected ? [[k, id, { ...r, ...x }, pos]] : []; });
// The demonstration's past, for the change log (decision 94): each record's versions, oldest first, the last one the
// record as written, each [at, kind, id, json, who], dated 09:00 on a day of the demonstration's own calendar, so a page
// can be shown as it was on a date. A record of a project's is added on its earliest date (04JAN2027 at the soonest,
// today at the latest); the rest (the projects themselves, firms, people) and one with no date, on 04JAN2027; an RFI answered or closed was open first, answered by whom it was sent to on
// its due date and closed two days after; an activity was planned on 15FEB2027 (or when added), then made progress; the
// gravel pad slipped two working days on 08APR2027; a punch item closed was open until 15APR2027. Who made a version:
// the person who raised it or owns it, else its project's manager (raised can be a date, never a who). Made up. Meta,
// CORE's list of kinds, comes last, so a change after it is an edit.
export function past(rows) {
  const FIRST = "2027-01-04", PLAN = "2027-02-15", at = d => { const [y, m, n] = d.split("-").map(Number); return new Date(y, m - 1, n, 9).getTime(); };
  const within = d => d < FIRST ? FIRST : d > D.TODAY ? D.TODAY : d, after = (d, n) => new Date(Date.UTC(...d.split("-").map((x, i) => +x - (i === 1))) + n * 864e5).toISOString().slice(0, 10);
  const out = [], pm = Object.fromEntries(rows.filter(([k]) => k === "projects").map(([, id, r]) => [id, r.pm])), person = v => typeof v === "string" && !/^\d{4}-\d\d-\d\d$/.test(v) ? v : null;
  for (const [k, id, r] of rows) {
    const born = r.project ? within(Object.values(r).filter(v => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v)).sort()[0] ?? FIRST) : FIRST;
    let vs = [[k === "meta" ? D.TODAY : born, r, person(r.raised) || person(r.owner) || pm[r.project] || null]];
    if (k === "rfis" && /Answered|Closed/.test(r.status)) { const said = within(r.due < born ? born : r.due);
      vs = [[born, { ...r, status: "Open", answer: "", court: "Designer" }, r.raised], [said, { ...r, status: "Answered", court: "Contractor" }, r.to]];
      if (r.status === "Closed") vs.push([within(after(said, 2)), r, r.raised]); }
    if (k === "activities") { const plan = born > PLAN ? PLAN : born, slip = id === "activity-pad";
      vs = [[plan, { ...r, pct: 0, ...(slip ? { finish: "2027-04-09" } : {}) }, r.owner]];
      if (slip) vs.push(["2027-04-08", { ...r, pct: 50 }, r.owner]);
      if (r.pct > 0 || slip) vs.push([within(r.finish < r.start ? r.start : r.finish), r, r.owner]); }
    if (k === "punch" && r.status === "Closed") vs = [[born, { ...r, status: "Open" }, null], ["2027-04-15", r, null]];
    if (k === "positions") { const was = D.positionsPast.filter(p => p[0] === id);   // who held it before, then its holder now, on the day they took it
      vs = [...was.map(([, c, from, to, by]) => [within(from), { ...r, "held-by": c, "held-from": from, "held-to": to }, by]), [within(r["held-from"] || FIRST), r, was.length ? was.at(-1)[4] : null]]; }
    for (const [d, v, who] of vs) out.push([at(d), k, id, JSON.stringify(v), who || null]);
  }
  return out.map((x, i) => [x, i]).sort((a, b) => a[0][0] - b[0][0] || a[1] - b[1]).map(([x]) => x);
}
