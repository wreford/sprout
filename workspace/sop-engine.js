// The procedures engine: CORE behaving as its procedures say. It listens to CORE's event loop (loop.js) and runs the
// steps whose `when` matches what happened, in procedures whose current revision the owner has approved to run on its
// own. What stays in CORE, not in a procedure: the loop itself, its depth limit and loop detection, TRACE, who may do
// what, and the approval (trust.js). What a step may do on its own:
//   a Sprout check runs and its answer is shown (on Home, in the app that set it off, on the procedure);
//   a CORE action (add a record) runs, if its condition holds; the record keeps the chain of why it exists, and TRACE
//     records it as automatic, naming the approval;
//   an API hook never sends on its own: it goes into Changes waiting, proposed by the procedure, for a person to send.
import { db, esc, fdate, persist, index, appById } from "./core.js";
import { TODAY } from "./data.js";
import { on, emit, guard, describe, stops } from "./loop.js";
import * as T from "./trust.js";
import * as AI from "./ai.js";
import * as FC from "./forecast.js";
import { runStep, docOf, only } from "./sop-run.js";

export const WHEN_KINDS = [["", "When someone runs it"], ["daily", "Every day, on its own"], ["opened", "When an app is opened"], ["added", "When a record is added to"], ["changed", "When a record is changed in"], ["costing", "When an open item starts costing (FMC), in"]];
const matches = (when, ev) => { if (!when) return false; const [t, app] = String(when).split(":"); return t === ev.type && (!app || app === ev.app); };
export const approved = r => !!(r && r.approved && r.approved.rev === r.rev);
export const whenText = w => { if (!w) return ""; const [t, app] = String(w).split(":"), a = app ? (appById[app] || {}).name || app : ""; return t === "daily" ? "every day" : t === "opened" ? `when ${a} opens` : t === "added" ? `when a record is added to ${a}` : t === "changed" ? `when a record in ${a} changes` : t === "costing" ? `when an open item${a ? ` in ${a}` : ""} starts costing` : w; };
const AUTO = "CORE, on its own";

// an API hook a procedure wants to call: a person sends it, from the queue
AI.kind("hook", {
  async apply(k, who) { const r = db.sops.find(s => s.id === k.target.id); if (!r) return { ok: false, said: `${k.target.id} no longer exists` };
    const res = await runStep(k.hook, { sop: r, step: { title: k.step }, who, why: k.chain }); return { ok: res.ok !== false, said: res.said }; },
  open: k => `#/sops/${k.target.id}`,
});

on(async ev => {
  for (const r of db.sops) {
    const d = docOf(r); if (!approved(r)) continue;
    for (const s of d.steps || []) {
      const run = s.run; if (!run || !matches(run.when, ev)) continue;
      const link = { sop: r.id, rev: r.rev, step: s.title }, g = guard(ev, link);
      if (!g.ok) { note(r, s, { ok: false, said: `Didn't run: ${g.said}.`, stopped: g.kind }, ev); continue; }
      const it = ev.id && index.get(ev.id) ? index.get(ev.id).r : null;
      if (run.only && !(it && await only(run.only, it))) continue;   // its condition doesn't hold for this record
      const why = ev.why.length ? ev.why : [{ at: new Date().toISOString(), what: describe(ev), id: ev.id }];
      // a CORE action marked "propose" never writes: it goes into Changes waiting, proposed by the procedure, for a person
      if (run.kind === "core" && run.propose && run.action !== "open") {
        const fill = t => String(t || "").replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (m, k) => ({ today: TODAY, id: ev.id || "", it: it ? it.title || it.name || it.id : "", sop: r.id, step: s.title, perday: ev.perDay ? FC.dollarRange(ev.perDay) : "" })[k] ?? m);
        const fields = Object.fromEntries(Object.entries(run.fields || {}).map(([k, v]) => [k, typeof v === "string" ? fill(v) : v])), app = appById[run.app];
        if (app) { if (it && it.project && !fields.project) fields.project = it.project; if (!fields.links && ev.id) fields.links = ev.id;
          AI.propose({ kind: "add", feature: "sops", target: { app: run.app }, title: `${r.id}: ${s.title}: new ${app.name}`, fields, why: `${describe(ev)}. ${r.id} rev ${r.rev} proposes this; a person decides.` },
            { by: "procedure", sop: r.id, rev: r.rev, step: s.title, label: `${r.id} rev ${r.rev}` });
          note(r, s, { ok: null, said: "Proposed in Changes waiting: a person applies it or turns it down." }, ev); }
        continue;
      }
      if (run.kind === "hook") {
        AI.propose({ kind: "hook", module: "./sop-engine.js", feature: "sops", target: { id: r.id, app: "sops" }, title: `${r.id}: ${s.title}`, step: s.title, hook: run, chain: why,
          fields: { send: `${(run.method || "POST").toUpperCase()} ${run.url}` }, why: `Set off by ${describe(ev)}. ${r.id} rev ${r.rev} says to call this; it's sent only when a person applies it.` },
          { by: "procedure", sop: r.id, rev: r.rev, step: s.title, label: `${r.id} rev ${r.rev}` });
        note(r, s, { ok: null, said: "Waiting in Changes waiting for a person to send it." }, ev); continue;
      }
      const res = await runStep(run, { sop: r, step: s, who: AUTO, why, it });
      if (run.kind === "core" && res.id) await T.record({ kind: "automatic", what: `${r.id} rev ${r.rev}, step “${s.title}”, added ${res.id} on its own, set off by ${describe(ev)}`, target: { id: res.id, app: res.app }, after: { id: res.id }, proposed: { by: "procedure", sop: r.id, rev: r.rev, step: s.title, label: `${r.id} rev ${r.rev}` }, applied: `${AUTO} (approved by ${r.approved.by}, ${fdate(r.approved.on)})` });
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
  const rows = []; for (const r of db.sops) if (approved(r) && r.auto) for (const [step, x] of Object.entries(r.auto)) rows.push({ r, step, x });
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
  r.approved = { rev: r.rev, by: who, on: TODAY }; r.log = [...(r.log || []), { at: fdate(TODAY), what: `Revision ${r.rev} approved by ${who} to run on its own` }]; persist();
  const steps = (docOf(r).steps || []).filter(s => s.run && s.run.when).map(s => `“${s.title}” ${whenText(s.run.when)}`);
  await T.record({ kind: "approved", what: `${r.id} rev ${r.rev} approved to run on its own: ${steps.join("; ") || "no step has a trigger"}`, target: { id: r.id, app: "sops" }, applied: who, proposed: { by: "person", label: who } });
  return { ok: true, said: `Revision ${r.rev} approved: its triggered steps run on their own` };
}
// once a day (a real day, on this computer), the daily steps run
setTimeout(() => { const k = "taskiap.loop.daily", d = new Date().toISOString().slice(0, 10); let last = null; try { last = localStorage.getItem(k); localStorage.setItem(k, d); } catch (e) {} if (last !== d) emit({ type: "daily", what: `the day's run, ${fdate(d)}` }); }, 400);
