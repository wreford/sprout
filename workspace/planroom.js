// Plan it: TaskIAP hands a project's schedule to the planning room, straight from its own activities: each one's
// name, length in working days, what it waits for, its crew, crew size and owner. The room builds the schedule with
// the crews and saves it back here (schedule-store.js). Riverside Tower's site offices also carry what the model
// knows that a schedule alone doesn't: the gates (permits, deliveries), the crews' limits and rates, the picture.
import { activities, workdays } from "./schedule-store.js";
import { projects } from "./data.js";
const day = s => Math.floor(Date.parse(s + "T00:00:00Z") / 864e5);   // the day numbers Xtrůd and the room count in

export async function packetFor(projectId) {
  const acts = (await activities()).filter(a => a.project === projectId), p = projects.find(x => x.id === projectId) || { title: projectId };
  if (!acts.length) return null;
  const nameOf = new Map(acts.map(a => [a.id, a.xtrud || a.id])), ms = a => a.start === a.finish && !a.crew;
  let tmpl = null; if (projectId === "riverside-tower-site-offices") tmpl = (await import("../parametricIDE/demo-site-offices.js")).SITE_OFFICES;
  const fromT = n => tmpl && tmpl.acts.find(x => x.n === n), gatesOf = n => { const t = fromT(n); return t ? t.l.filter(([q]) => !acts.some(a => (a.xtrud || a.id) === q)) : []; };
  const start = Math.min(...acts.map(a => day(a.start)));
  const out = acts.filter(a => !(tmpl && !fromT(a.xtrud))).map((a, i) => { const t = fromT(a.xtrud) || {}, n = nameOf.get(a.id);
    return { ...t, n, tid: a.id, t: a.name, a: t.a || "Work", d: ms(a) ? 0 : Math.max(1, workdays(a.start, a.finish, (tmpl && tmpl.holidays) || [])), c: a.crew || t.c || "", k: a.size || t.k || 0, o: a.owner || t.o || "", m: ms(a), i,
      l: [...gatesOf(n), ...String(a.after || "").split(/,\s*/).filter(Boolean).filter(q => nameOf.has(q)).map(q => [nameOf.get(q), "FS", 0]), ...String(a.with || "").split(/,\s*/).filter(Boolean).filter(q => nameOf.has(q)).map(q => [nameOf.get(q), "SS", 0])],
      es: day(a.start), ef: day(a.finish), due: t.due != null ? t.due : null, done: a.pct >= 100, f: t.f ?? null, s: t.s ?? null }; });
  const known = new Set([...out.map(x => x.n), ...((tmpl && tmpl.gates) || []).map(g => g.n)]);   // a link only to work or gates the room has, each once
  for (const x of out) { const seen = new Set(); x.l = x.l.filter(([q]) => known.has(q) && q !== x.n && !seen.has(q) && seen.add(q)); }
  return { ...(tmpl || { v: 1, week: 5, holidays: [], gates: [], crews: {}, authorities: [], phase: "Construction" }), title: p.title, doc: tmpl ? "compound" : "taskiap", project: projectId, made: new Date().toISOString().slice(0, 10), start, acts: out, hash: null, image: tmpl ? tmpl.image : null };
}
// open the room (in its own tab, the one every app uses) on a project's schedule
export async function openRoom(projectId) {
  const w = window.open("", "taskiap-plan"), p = await packetFor(projectId);
  if (!p) { if (w) w.close(); return false; }
  const id = Date.now().toString(36); for (const k of Object.keys(localStorage)) if (k.startsWith("taskiap.packet.")) localStorage.removeItem(k);
  try { localStorage.setItem("taskiap.packet." + id, JSON.stringify(p)); } catch (e) { if (w) w.close(); return false; }
  const url = new URL("../parametricIDE/plan.html#pk=" + id, location.href).href; if (w) w.location.href = url; else location.href = url; return true;
}
