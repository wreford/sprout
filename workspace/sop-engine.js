// The procedures engine: CORE behaving as its procedures say. It listens to CORE's event loop (loop.js) and runs the
// steps whose `when` matches what happened, in procedures whose current revision the owner has approved to run on its
// own. What stays in CORE, not in a procedure: the loop itself, its depth limit and loop detection, TRACE, who may do
// what, and the approval (trust.js). What a step may do on its own:
//   a Sprout check runs and its answer is shown (on Home, in the app that set it off, on the procedure);
//   a CORE action (add a record) runs, if its condition holds; the record keeps the chain of why it exists, and TRACE
//     records it as automatic, naming the approval;
//   an API hook never sends on its own: it goes into Changes waiting, proposed by the procedure, for a person to send.
import { db, esc, fdate, persist, reindex, index, appById, appOf, inProject } from "./core.js";
import { TODAY, sops as SHIPPED } from "./data.js";
import { on, emit, guard, describe, stops } from "../engine/loop.js";
import * as T from "../engine/trust.js";
import * as AI from "./ai.js";
import * as FC from "./forecast.js";
import { runStep, docOf, only, runChecks } from "./sop-run.js";

export const WHEN_KINDS = [["", "When someone runs it"], ["always", "Kept current: after every change (CORE's own checks)"], ["daily", "Every day, on its own"], ["opened", "When an app is opened"], ["added", "When a record is added to"], ["changed", "When a record is changed in"], ["costing", "When an open item starts costing (FMC), in"]];
const matches = (when, ev) => { if (!when) return false; const [t, app] = String(when).split(":"); return t === ev.type && (!app || app === ev.app); };
export const approved = r => !!(r && r.approved && r.approved.rev === r.rev);
// the steps in force: the current revision's once approved; while a newer revision waits for approval, the last
// approved revision's (as document control has it: a revision takes effect when it's approved); none if never approved
export function lawOf(r) {
  if (!r) return null; const d = docOf(r); if (!r.approved) return null;   // (the seeds, and the demo's approval, go in first)
  if (r.approved.rev === r.rev) return { rev: r.rev, steps: d.steps || [] };
  const v = (r.versions || []).find(x => x.rev === r.approved.rev); return v && v.doc ? { rev: v.rev, steps: v.doc.steps || [] } : null;
}
export const whenText = w => { if (!w) return ""; const [t, app] = String(w).split(":"), a = app ? (appById[app] || {}).name || app : ""; return t === "always" ? "kept current, after every change" : t === "daily" ? "every day" : t === "opened" ? `when ${a} opens` : t === "added" ? `when a record is added to ${a}` : t === "changed" ? `when a record in ${a} changes` : t === "costing" ? `when an open item${a ? ` in ${a}` : ""} starts costing` : w; };
const AUTO = "CORE, on its own";

// an API hook a procedure wants to call: a person sends it, from the queue
AI.kind("hook", {
  async apply(k, who) { const r = db.sops.find(s => s.id === k.target.id); if (!r) return { ok: false, said: `${k.target.id} no longer exists` };
    const res = await runStep(k.hook, { sop: r, step: { title: k.step }, who, why: k.chain }); return { ok: res.ok !== false, said: res.said }; },
  open: k => `#/sops/${k.target.id}`,
});

// ---------------------------------------------------------------- CORE's own checks, kept current
// A Sprout check whose `when` is always is part of how CORE works: what needs attention on Home, the counts beside
// the apps in the menu, the notes at the top of an app. It runs over every project after any change (a quarter of a
// second after the last), every day, and when CORE opens; its answer is kept on the procedure, and the pages read that.
// It only runs while its procedure's current revision is approved, so changing what CORE flags is a revision of a
// procedure, approved by its owner, like any other.
const listeners = new Set(); export const onChecks = f => { listeners.add(f); return () => listeners.delete(f); };
let checkTimer = null, checking = null, again = false;
export function refreshChecks(why = "a change") { clearTimeout(checkTimer); checkTimer = setTimeout(() => { checkTimer = null; runAlways(why); }, 250); }
FC.holdsFrom(() => !!(checkTimer || checking));   // FMC waits for the checks' answer on what holds work
async function runAlways(why) {
  if (checking) { again = true; return; } checking = true;
  try {
    const steps = []; for (const r of db.sops) { const law = lawOf(r), keep = new Set();
      if (law) for (const s of law.steps) if (s.run && s.run.kind === "sprout" && s.run.when === "always") { steps.push({ r, s, rev: law.rev }); keep.add(s.title); }
      // a check no longer in force says nothing: its last answer goes
      for (const [t, x] of Object.entries(r.auto || {})) if (x.always && !keep.has(t)) { delete r.auto[t]; } }
    const res = await runChecks(steps.map(x => ({ code: x.s.run.code }))), at = new Date().toISOString(); let changed = false;
    steps.forEach(({ r, s, rev }, k) => { const x = res[k], was = (r.auto || {})[s.title], next = { at, ok: x.ok, said: x.said, values: x.values, attention: x.attention, holds: x.holds, rev, trigger: why, always: true };
      if (!was || JSON.stringify([was.ok, was.said, was.attention, was.holds, was.rev]) !== JSON.stringify([next.ok, next.said, next.attention, next.holds, next.rev])) changed = true; r.auto = { ...(r.auto || {}), [s.title]: next }; });
    persist(); checksRan = true; if (changed || !shownOnce) { shownOnce = true; for (const f of [...listeners]) { try { f(); } catch (e) {} } }
  } finally { checking = null; if (again) { again = false; refreshChecks(why); } }
}
let checksRan = false, shownOnce = false;
export const checksReady = () => checksRan || db.sops.some(r => Object.values(r.auto || {}).some(x => x.always));
// what needs attention in view, as the procedures say: each record once, at its highest weight, with every procedure
// step that flagged it (so Home can say who says so)
export function attentionInView() {
  const by = new Map();
  for (const r of db.sops) { if (!lawOf(r)) continue; for (const [step, x] of Object.entries(r.auto || {})) { if (!x.always || !Array.isArray(x.attention)) continue;
    for (const a of x.attention) { const rec = index.get(a.id); if (!rec || !inProject(rec.r)) continue; const e = by.get(a.id);
      if (!e) by.set(a.id, { id: a.id, why: a.why, weight: a.weight, r: rec.r, app: rec.app, from: [{ sop: r.id, step }], at: x.at, order: by.size });
      else { e.from.push({ sop: r.id, step }); if (a.weight > e.weight) { e.weight = a.weight; e.why = a.why; } } } } }
  return [...by.values()].sort((a, b) => b.weight - a.weight || a.order - b.order);   // equal weight: in the order the procedures list them
}
// the count beside an app in the menu: the records in it that a procedure says need attention
export const attentionCount = appId => attentionInView().filter(x => x.app === appId).length;
// a procedure the company has issued since this browser saved its copy of the records comes in, as issued
{ let n = 0; for (const s of SHIPPED) if (!db.sops.some(x => x.id === s.id)) { db.sops.push(structuredClone(s)); n++; } if (n) { reindex(); persist(); } }
setTimeout(() => refreshChecks("CORE opened"), 300);

on(async ev => {
  if (/^(added|changed|deleted|daily)$/.test(ev.type)) refreshChecks(describe(ev));
  // an app opening shows what CORE's own checks say about the records in it
  if (ev.type === "opened") { const here = attentionInView().filter(x => x.app === ev.app), by = new Map(); for (const x of here) for (const f of x.from) (by.get(f.sop + "|" + f.step) || by.set(f.sop + "|" + f.step, { ...f, n: 0 }).get(f.sop + "|" + f.step)).n++;
    for (const f of by.values()) { const r = db.sops.find(s => s.id === f.sop), x = r && r.auto[f.step]; if (x) banner(r, { title: f.step }, { ok: x.ok, said: `${x.said} (${f.n} here)` }, ev.app); } }
  for (const r of db.sops) {
    const law = lawOf(r); if (!law) continue;
    for (const s of law.steps) {
      const run = s.run; if (!run || !matches(run.when, ev)) continue;
      const link = { sop: r.id, rev: law.rev, step: s.title }, g = guard(ev, link);
      if (!g.ok) { note(r, s, { ok: false, said: `Didn't run: ${g.said}.`, stopped: g.kind }, ev); continue; }
      const it = ev.id && index.get(ev.id) ? index.get(ev.id).r : null;
      if (run.only && !(it && await only(run.only, it))) continue;   // its condition doesn't hold for this record
      const why = ev.why.length ? ev.why : [{ at: new Date().toISOString(), what: describe(ev), id: ev.id }];
      // a CORE action marked "propose" never writes: it goes into Changes waiting, proposed by the procedure, for a person
      if (run.kind === "core" && run.propose && run.action !== "open") {
        const fill = t => String(t || "").replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (m, k) => ({ today: TODAY, id: ev.id || "", it: it ? it.title || it.name || it.id : "", sop: r.id, step: s.title, perday: ev.perDay ? FC.dollarRange(ev.perDay) : "" })[k] ?? m);
        const fields = Object.fromEntries(Object.entries(run.fields || {}).map(([k, v]) => [k, typeof v === "string" ? fill(v) : v])), app = appById[run.app];
        if (app) { if (it && it.project && !fields.project) fields.project = it.project; if (!fields.links && ev.id) fields.links = ev.id;
          AI.propose({ kind: "add", feature: "sops", target: { app: run.app }, title: `${r.id}: ${s.title}: new ${app.name}`, fields, why: `${describe(ev)}. ${r.id} rev ${law.rev} proposes this; a person decides.` },
            { by: "procedure", sop: r.id, rev: law.rev, step: s.title, label: `${r.id} rev ${law.rev}` });
          note(r, s, { ok: null, said: "Proposed in Changes waiting: a person applies it or turns it down." }, ev); }
        continue;
      }
      if (run.kind === "hook") {
        AI.propose({ kind: "hook", module: "./sop-engine.js", feature: "sops", target: { id: r.id, app: "sops" }, title: `${r.id}: ${s.title}`, step: s.title, hook: run, chain: why,
          fields: { send: `${(run.method || "POST").toUpperCase()} ${run.url}` }, why: `Set off by ${describe(ev)}. ${r.id} rev ${law.rev} says to call this; it's sent only when a person applies it.` },
          { by: "procedure", sop: r.id, rev: law.rev, step: s.title, label: `${r.id} rev ${law.rev}` });
        note(r, s, { ok: null, said: "Waiting in Changes waiting for a person to send it." }, ev); continue;
      }
      const res = await runStep(run, { sop: r, step: s, who: AUTO, why, it });
      if (run.kind === "core" && res.id) await T.record({ kind: "automatic", what: `${r.id} rev ${law.rev}, step “${s.title}”, added ${res.id} on its own, set off by ${describe(ev)}`, target: { id: res.id, app: res.app }, after: { id: res.id }, proposed: { by: "procedure", sop: r.id, rev: law.rev, step: s.title, label: `${r.id} rev ${law.rev}` }, applied: `${AUTO} (approved by ${r.approved.by}, ${fdate(r.approved.on)})` });
      note(r, s, res, ev);
    }
  }
  if (ev.type === "daily") mountHome();   // the day's answers, on Home once they're in
});
// what a step did on its own: kept on the procedure (the latest for each step; a run in Used for anything but opening)
function note(r, s, res, ev) {
  const at = new Date().toISOString(), x = { at, ok: res.ok, said: res.said, id: res.id || null, app: res.app || null, trigger: describe(ev), stopped: res.stopped || null, values: res.values ? Object.fromEntries(Object.entries(res.values).slice(0, 12)) : null };
  r.auto = { ...(r.auto || {}), [s.title]: x };
  if (ev.type !== "opened") { r.runs = [...(r.runs || []), { who: AUTO, on: fdate(TODAY), rev: r.rev, trigger: x.trigger, done: res.ok === false ? 0 : 1, of: 1, steps: [{ step: s.title, ok: res.ok, said: res.said }] }].slice(-40); }
  persist();
  if (ev.type === "opened") banner(r, s, x, ev.app);
}
// a check that runs when an app opens shows its answer at the top of that app
function banner(r, s, x, app) {
  const main = document.querySelector("#main"); if (!main || (location.hash.split("/")[1] || "home") !== app) return;
  let box = main.querySelector(".sopnotes"); if (!box) { box = document.createElement("div"); box.className = "sopnotes"; const h = main.querySelector(".demo"); if (h && h.parentElement === main) h.after(box); else main.prepend(box); }
  box.insertAdjacentHTML("beforeend", `<p class="sopnote ${x.ok === false ? "bad" : x.ok === true ? "good" : ""}" role="status"><span aria-hidden="true">≡</span> <a href="#/sops/${esc(r.id)}">${esc(r.id)}</a>, “${esc(s.title)}”: ${esc(x.said)}</p>`);
}
// what the procedures found on their own, for Home: what needs attention first
export function homePanel() {
  const rows = []; for (const r of db.sops) if (lawOf(r) && r.auto) for (const [step, x] of Object.entries(r.auto)) rows.push({ r, step, x });
  if (!rows.length && !stops.length) return "";
  rows.sort((a, b) => (a.x.ok === false ? 0 : 1) - (b.x.ok === false ? 0 : 1) || b.x.at.localeCompare(a.x.at));
  const bad = rows.filter(y => y.x.ok === false).length;
  return `<section class="panel sophome"><h2>Procedures, on their own <small class="mut">${bad ? `${bad} need attention` : "no known issues"}</small></h2>
    <ul class="small">${rows.slice(0, 8).map(({ r, step, x }) => `<li><span class="pill ${x.ok === false ? "bad" : x.ok === true ? "good" : "open"}">${x.ok === false ? "Needs attention" : x.ok === true ? "Check met" : "Noted"}</span> <a href="#/sops/${esc(r.id)}">${esc(r.id)}</a>, “${esc(step)}”: ${esc(x.said)}${x.id ? ` <a href="#/${esc(x.app)}/${esc(x.id)}">${esc(x.id)}</a>` : ""} <span class="mut">(${esc(x.trigger)})</span></li>`).join("")}</ul>
    ${stops.length ? `<p class="small warnline">${stops.length} chain${stops.length === 1 ? "" : "s"} stopped by CORE's loop rules; the last: ${esc(stops[stops.length - 1].said)}. <a href="#/sops/${esc(stops[stops.length - 1].sop)}">See it</a></p>` : ""}
    <p class="small mut">Steps run on their own only in procedures whose owner approved the current revision. <a href="#/sops">The procedures</a> · <a href="#/proposals">Changes waiting</a></p></section>`;
}
// Home shows it (and again after the day's run, if Home is open)
export function mountHome(host = document.querySelector("#main")) {
  if (!host || (location.hash.split("/")[1] || "home") !== "home") return;
  const old = host.querySelector(".sophomewrap"); if (old) old.remove();
  const p = homePanel(); if (!p) return; const t = document.createElement("div"); t.className = "cols sophomewrap"; t.innerHTML = p;
  const m = host.querySelector(".homemore"); if (m) m.before(t); else host.append(t);
}
// approve the current revision to run on its own: its owner only, recorded in TRACE
export async function approve(r, who) {
  const p = T.can(who, "approve", r); if (!p.ok) return p;
  refreshChecks("an approval"); r.approved = { rev: r.rev, by: who, on: TODAY }; r.log = [...(r.log || []), { at: fdate(TODAY), what: `Revision ${r.rev} approved by ${who} to run on its own` }]; persist();
  const steps = (docOf(r).steps || []).filter(s => s.run && s.run.when).map(s => `“${s.title}” ${whenText(s.run.when)}`);
  await T.record({ kind: "approved", what: `${r.id} rev ${r.rev} approved to run on its own: ${steps.join("; ") || "no step has a trigger"}`, target: { id: r.id, app: "sops" }, applied: who, proposed: { by: "person", label: who } });
  return { ok: true, said: `Revision ${r.rev} approved: its triggered steps run on their own` };
}
// once a day (a real day, on this computer), the daily steps run
setTimeout(() => { const k = "taskiap.loop.daily", d = new Date().toISOString().slice(0, 10); let last = null; try { last = localStorage.getItem(k); localStorage.setItem(k, d); } catch (e) {} if (last !== d) emit({ type: "daily", what: `the day's run, ${fdate(d)}` }); }, 400);
