// Plan it: TaskIAP hands a project's schedule to TaskIAP Interactive Planning, straight from its own activities: each one's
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
export async function openRoom(projectId, kind = "schedule") {
  const w = window.open("", "taskiap-plan"), p = await (kind === "awp" ? awpPacket : kind === "project" ? projectPacket : packetFor)(projectId);
  if (!p) { if (w) w.close(); return false; }
  const id = Date.now().toString(36); for (const k of Object.keys(localStorage)) if (k.startsWith("taskiap.packet.")) localStorage.removeItem(k);
  try { localStorage.setItem("taskiap.packet." + id, JSON.stringify(p)); } catch (e) { if (w) w.close(); return false; }
  const url = new URL("../parametricIDE/plan.html#pk=" + id, location.href).href; if (w) w.location.href = url; else location.href = url; return true;
}

// ---------------------------------------------------------------- the two jobs the room is for
// The whole project: every activity in it, in lanes by phase (the WBS element under the project each belongs to).
// The work packages (Advanced Work Packaging): each construction work area a lane, each installation work package a
// note (a construction work package with none yet stands in for its own), in the path of construction; the
// engineering and procurement packages that feed a package are its gates, passed when they're issued or delivered.
const savedList = name => { try { const s = JSON.parse(localStorage.getItem("taskiap.workspace.v1") || "null"); if (s && s.v === 4 && s.db && Array.isArray(s.db[name])) return s.db[name]; } catch (e) {} return null; };
const addWork = (d, n) => { let k = 0; while (k < n) { d++; const w = new Date(d * 864e5).getUTCDay(); if (w && w < 6) k++; } return d; };
const nextWork = d => { while ([0, 6].includes(new Date(d * 864e5).getUTCDay())) d++; return d; };
async function wbsNow() { return savedList("wbs") || (await import("./data.js")).wbs; }
// the project a WBS element belongs to, and the phase under the project it sits in
function climb(byId, id) { let x = byId.get(id), prev = null, n = 0; while (x && x.parent && n++ < 20) { prev = x; x = byId.get(x.parent); } return { project: x ? x.id : null, phase: prev }; }
export async function plannable() {
  const W = await wbsNow(), byId = new Map(W.map(x => [x.id, x])), acts = await activities();
  const awp = [...new Set(W.filter(x => x.type === "CWA").map(x => climb(byId, x.id).project).filter(Boolean))];
  const whole = [...new Set(acts.map(a => a.project))];
  const title = id => (projects.find(p => p.id === id) || { title: id }).title;
  return { awp: awp.map(id => [id, title(id)]), whole: whole.map(id => [id, title(id)]) };
}
export async function projectPacket(projectId) {
  const p = await packetFor(projectId); if (!p) return null;
  const W = await wbsNow(), byId = new Map(W.map(x => [x.id, x])), acts = (await activities()).filter(a => a.project === projectId), phaseOf = new Map(acts.map(a => [a.xtrud || a.id, a.wbs ? (climb(byId, a.wbs).phase || {}).name : null]));
  for (const x of p.acts) { const ph = phaseOf.get(x.n); if (ph) x.a = ph; }
  return { ...p, mode: "project", group: "area", title: p.title + ": the whole project" };
}
export async function awpPacket(projectId) {
  const W = await wbsNow(), byId = new Map(W.map(x => [x.id, x])), acts = await activities(), pr = projects.find(x => x.id === projectId) || { title: projectId };
  const mine = W.filter(x => climb(byId, x.id).project === projectId), kids = id => mine.filter(x => x.parent === id).sort((a, b) => (a.seq || 99) - (b.seq || 99) || a.id.localeCompare(b.id));
  const cwas = mine.filter(x => x.type === "CWA").sort((a, b) => (a.seq || 99) - (b.seq || 99)); if (!cwas.length) return null;
  const dated = acts.filter(a => a.project === projectId && a.start), first = dated.length ? Math.min(...dated.map(a => day(a.start))) : day(pr.start || new Date().toISOString().slice(0, 10));
  const DONE = /Complete|Issued for construction|Delivered|Booked/, out = [], gates = [];
  let last = null, at = nextWork(first);
  for (const cwa of cwas) for (const cwp of kids(cwa.id).filter(x => x.type === "CWP")) {
    const iwps = kids(cwp.id).filter(x => x.type === "IWP"), feeds = kids(cwp.id).filter(x => x.type === "EWP" || x.type === "PWP");
    for (const f of feeds) if (!gates.some(g => g.n === f.id)) gates.push({ n: f.id, what: f.name, by: at, passed: DONE.test(f.status || ""), kind: f.type === "EWP" ? "design" : "procurement" });
    const notes = iwps.length ? iwps : [cwp];
    notes.forEach((x, i) => {
      const on = dated.filter(a => a.wbs === x.id), span = on.length ? [Math.min(...on.map(a => day(a.start))), Math.max(...on.map(a => day(a.finish)))] : null;
      const d = span ? Math.max(1, workdays(new Date(span[0] * 864e5).toISOString().slice(0, 10), new Date(span[1] * 864e5).toISOString().slice(0, 10))) : Math.max(1, Math.min(x.type === "IWP" ? 30 : 120, Math.round((x.budget || 30000) / 3040)));
      const l = []; if (last) l.push([last, "FS", 0]); if (i === 0) for (const f of feeds) l.push([f.id, "FS", 0]);
      const es = span ? span[0] : at, ef = addWork(es, d - 1);
      out.push({ n: x.id, tid: x.id, t: x.name, a: cwa.name, d, c: x.discipline || cwp.discipline || "crew", k: 4, o: x.owner || "", m: false, i: out.length, l, es, ef, due: null, done: /Complete/.test(x.status || ""), f: Math.max(1, Math.round(d * 0.8)), s: Math.round(d * 1.4) + 1, note: x.status === "Constrained" ? x.notes || "Constrained" : "" });
      last = x.id; at = addWork(ef, 1); });
  }
  return { v: 1, week: 5, holidays: [], gates, crews: {}, authorities: [], phase: "Construction", title: `${pr.title}: work packages`, doc: "taskiap", mode: "awp", group: "area", project: projectId, made: new Date().toISOString().slice(0, 10), start: nextWork(first), acts: out, hash: null, image: null };
}
