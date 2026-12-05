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
