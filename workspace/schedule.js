// The schedule is the plan: everything else in CORE is something the plan waits on, pays for, or answers to.
// This module ties records to the activities they affect, finds what each activity is waiting on (its constraints:
// open RFIs, submittals not approved, permits not issued, materials not here, requirements not met…), measures the plan
// against its baseline, and draws the Gantt: bars, baseline, the logic between them, today, and drag to move.
import { db, esc, dshort, dlong, fmonth, rec, titleOf, index, linksOf, backlinks, inProject, ctx, isPortfolio, updateMany, toast } from "./core.js";
import { day, today, late } from "./apps.js";
import { TODAY } from "./data.js";

const dayOf = s => day(s), iso = d => new Date(d * 864e5).toISOString().slice(0, 10);
export const isMilestone = a => a.start === a.finish && !a.crew;
export const slip = a => a.bfinish ? dayOf(a.finish) - dayOf(a.bfinish) : 0;
export const status = a => a.pct >= 100 ? "Done" : a.pct > 0 ? "In progress" : dayOf(a.start) < today ? "Late start" : "Not started";

// what holds work is the law, not the engine: the open records the procedures' checks name as holding work (their
// `holds`, kept current on the procedure: procedure-07, "Log every constraint", as seeded). CORE only finds which
// activities each one bears on. Before any check has answered, nothing is said to hold work, and holdsKnown() says so.
let holdsOverride = null;   // a what-if (whatif.js): what holds work if a proposal were applied, for one synchronous calculation
export const setHoldsOverride = ids => { holdsOverride = ids ? new Set(ids) : null; };
// FMC's forecast for an activity, for the Gantt (set by fmc-view.js, which reads the forecast records)
let fmcAtom = () => null; export const setFmcAtom = f => { fmcAtom = f; };
const holdsOf = () => { if (holdsOverride) return { known: true, ids: holdsOverride }; let known = false; const ids = new Set(); for (const r of db.sops || []) for (const x of Object.values(r.auto || {})) if (x && x.always && Array.isArray(x.holds)) { known = true; for (const id of x.holds) ids.add(id); } return { known, ids }; };
export const holdsKnown = () => holdsOf().known;
const WHAT = { rfis: "an answer", submittals: "approval", permits: "a permit", inventory: "materials", packages: "design", requirements: "a requirement not met", issues: "an issue", commitments: "a contract", actions: "an action", assumptions: "an assumption to check", wbs: "a constrained work package" };

// the activities a record bears on: those it names, those installing the components it names, those inside the work
// packages it names, and one step further through what it names (an RFI names a requirement that names the stair)
let cache = null, cacheFor = null, cacheHolds = null;
function maps() {
  const H = holdsOf(), hk = [...H.ids].sort().join(","); if (cacheFor === index && cacheHolds === hk) return cache;
  const kids = new Map(); for (const w of db.wbs) if (w.parent) (kids.get(w.parent) || kids.set(w.parent, []).get(w.parent)).push(w.id);
  const byWbs = new Map(); for (const a of db.activities) (byWbs.get(a.wbs) || byWbs.set(a.wbs, []).get(a.wbs)).push(a.id);
  const step = id => { const x = index.get(id); if (!x) return []; if (x.data === "activities") return [id]; if (x.data === "components") return x.r.activity ? [x.r.activity] : [];
    if (x.data === "wbs") return byWbs.get(id) || []; return []; };   // a work package's own activities, not its whole branch
  const acts = r => { const out = new Set(), me = index.get(r.id);
    if (me && me.data === "wbs") return step(r.id);   // a work package: the activities that carry it out
    for (const id of [...linksOf(r), ...["wbs", "cwp", "pwp"].map(k => r[k]).filter(Boolean)]) { step(id).forEach(a => out.add(a)); const x = index.get(id);
      if (x && x.data === "requirements") for (const id2 of linksOf(x.r)) { const y = index.get(id2); if (y && y.data === "components") step(id2).forEach(a => out.add(a)); } }   // through a requirement to the parts it is about
    out.delete(r.id); return [...out]; };
  const waits = new Map(), related = new Map();
  for (const { data, r } of index.values()) { if (data === "activities") continue; const as = acts(r); related.set(r.id, as); if (H.ids.has(r.id)) for (const a of as) (waits.get(a) || waits.set(a, []).get(a)).push(r.id); }
  cache = { related, waits }; cacheFor = index; cacheHolds = hk; return cache;
}
export const activitiesFor = id => (maps().related.get(id) || []).map(a => rec(a).r).sort((a, b) => a.start.localeCompare(b.start));
export const waitingOn = id => (maps().waits.get(id) || []);
export const whatItIs = id => WHAT[(index.get(id) || {}).data] || "";
// the open items holding a project's work, whatever their kind: each with the activities it holds there
export function openItems(pid) {
  const by = new Map();
  for (const [aid, items] of maps().waits) { const a = (index.get(aid) || {}).r; if (!a || a.project !== pid) continue;
    for (const id of items) { const x = index.get(id); if (!x) continue; const e = by.get(id) || by.set(id, { id, data: x.data, r: x.r, holds: [] }).get(id); e.holds.push(aid); } }
  return [...by.values()].sort((a, b) => a.id < b.id ? -1 : 1);
}

// the plan for what's in view: its finish against the baseline, the next milestone, what's slipping and what's held up
const projectsInView = () => { const c = ctx.project; return c === "ALL" ? db.projects : isPortfolio(c) ? db.projects.filter(p => p.portfolio === c) : db.projects.filter(p => p.id === c); };
export function plan(ps = projectsInView()) {
  const ids = new Set(ps.map(p => p.id)), acts = db.activities.filter(a => ids.has(a.project)), open = acts.filter(a => a.pct < 100);
  const last = acts.reduce((m, a) => !m || a.finish > m.finish ? a : m, null), lastBase = acts.reduce((m, a) => !m || (a.bfinish || a.finish) > m ? (a.bfinish || a.finish) : m, null);
  const ms = [...acts.filter(isMilestone).map(a => ({ id: a.id, title: a.name, date: a.finish, base: a.bfinish, project: a.project })), ...db.milestones.filter(m => ids.has(m.project)).map(m => ({ id: m.id, title: m.title, date: m.date, project: m.project, done: m.done }))]
    .filter(m => !m.done && dayOf(m.date) >= today).sort((a, b) => a.date.localeCompare(b.date));
  const slipping = open.filter(a => slip(a) > 0).sort((a, b) => slip(b) - slip(a)), held = open.filter(a => dayOf(a.start) <= today + 21 && waitingOn(a.id).length).sort((a, b) => a.start.localeCompare(b.start));
  const now = open.filter(a => dayOf(a.start) <= today && dayOf(a.finish) >= today), lateStart = open.filter(a => a.pct === 0 && dayOf(a.start) < today);
  return { acts, last, finishSlip: last && lastBase ? dayOf(last.finish) - dayOf(lastBase) : 0, ms, slipping, held, now, lateStart, critical: open.filter(a => a.critical) };
}

// the plan in a panel, for home: the finish, the next milestone, what's happening, slipping and held up, and six weeks
export function planPanel(ps) {
  const p = plan(ps), next = p.ms[0];
  if (!p.acts.length) return `<section class="panel wide plan"><h2>The plan</h2><p class="mut">No activities scheduled for what's in view yet.</p></section>`;
  const fin = p.last, fs = p.finishSlip;
  return `<section class="panel wide plan"><div class="planhead"><h2>The plan</h2><a class="more" href="#/schedule">The schedule →</a></div>
    ${ps.filter(q => db.activities.some(a => a.project === q.id)).slice(0, 4).map(q => `<p class="fmcline" data-fmc-line="${esc(q.id)}"></p>`).join("")}
    <div class="planfacts"><div><small>Planned finish</small><b>${dshort(fin.finish)}</b><span class="${fs > 0 ? "late" : "ok"}">${fs > 0 ? `${fs} days later than the baseline` : fs < 0 ? `${-fs} days ahead of the baseline` : "on the baseline"}</span></div>
      <div><small>Next milestone</small><b>${next ? esc(next.title) : "none ahead"}</b><span>${next ? `${dshort(next.date)} · in ${dayOf(next.date) - today} days` : ""}</span></div>
      <div><small>Under way</small><b>${p.now.length} activit${p.now.length === 1 ? "y" : "ies"}</b><span>${p.lateStart.length ? `<span class="late">${p.lateStart.length} should have started</span>` : "none late to start"}</span></div>
      <div><small>Held up, next three weeks</small><b class="${p.held.length ? "late" : ""}">${p.held.length}</b><span>waiting on answers, approvals, materials…</span></div></div>
    ${gantt(p.acts.filter(a => dayOf(a.finish) >= today - 7 && dayOf(a.start) <= today + 35), { from: today - 7, to: today + 35, mini: true })}
    ${p.held.length ? `<h3>Held up</h3><ul class="att">${p.held.slice(0, 3).map(a => `<li><a class="chip" href="#/schedule/${encodeURIComponent(a.id)}"><b>${esc(a.id)}</b><span>${esc(a.name)}</span></a><small>starts ${dshort(a.start)}; waiting on ${waitingOn(a.id).slice(0, 4).map(id => `<a href="#/${index.get(id).app}/${encodeURIComponent(id)}">${esc(id)}</a>`).join(", ")}${waitingOn(a.id).length > 4 ? "…" : ""}</small></li>`).join("")}</ul>${p.held.length > 3 ? `<a class="more" href="#/schedule">${p.held.length - 3} more held up →</a>` : ""}` : ""}</section>`;
}

// the Gantt. Rows by project (grouped when there are several), bars from start to finish with the work done filled in,
// the baseline as a line under each bar, the logic as arrows, milestones as diamonds, today as a line.
const ZOOM = { weeks: 26, months: 7, quarters: 2.4, years: 0.7 }, LA = 21, LAW = 1260;
export const gstate = { zoom: "lookahead", group: true };
// where a day sits across the chart. Linear zooms: a fixed width a day. The look-ahead: three equal thirds, everything
// before today (on a log scale: the nearer today, the wider), the next three weeks (day by day), everything after (log)
export function scaleOf(mode, t0, t1, ppd) {
  if (mode !== "lookahead") return { X: d => (d - t0) * ppd, W: Math.round((t1 - t0) * ppd) };
  const main = typeof document !== "undefined" && document.querySelector("#main"), fit = main ? main.clientWidth - (main.clientWidth < 700 ? 120 : main.clientWidth < 1100 ? 200 : 260) - 64 : LAW, LW = Math.max(570, Math.min(1800, fit));   // the thirds fill the width there is
  const third = LW / 3, T = today, A = T + LA, lp = Math.log(1 + Math.max(1, T - t0)), lf = Math.log(1 + Math.max(1, t1 - A));
  return { W: Math.round(LW), third, X: d => d <= T ? third * (1 - Math.log(1 + Math.max(0, T - d)) / lp) : d <= A ? third + (d - T) / LA * third : 2 * third + third * Math.min(1, Math.log(1 + (d - A)) / lf) };
}
export function gantt(acts, { from, to, mini = false, zoom } = {}) {
  if (!acts.length) return `<p class="mut">No activities.</p>`;
  const t0 = from != null ? from : Math.min(...acts.map(a => dayOf(a.bstart || a.start), today)) - 7, t1 = to != null ? to : Math.max(...acts.map(a => dayOf(a.finish)), today + LA) + 14;
  const near = acts.filter(a => a.pct < 100 && dayOf(a.start) <= today + 60 && dayOf(a.finish) >= today - 30 && dayOf(a.finish) - dayOf(a.start) < 90).length >= 3;
  const span = t1 - t0, z = mini ? null : (zoom || gstate.zoom || (span < 120 || near ? "weeks" : span < 500 ? "months" : span < 1500 ? "quarters" : "years")), ppd = mini ? null : ZOOM[z] || null, la = z === "lookahead";
  const sc = mini ? null : scaleOf(z, t0, t1, ppd), W = mini ? 1000 : sc.W, X = d => mini ? (d - t0) / span * 100 : Math.round(sc.X(d));
  const x = d => mini ? X(d) + "%" : X(d) + "px", w = (a, b) => mini ? Math.max(0.4, (b - a + 1) / span * 100) + "%" : Math.max(3, X(b + 1) - X(a)) + "px";
  const projs = [...new Set(acts.map(a => a.project))], grouped = !mini && gstate.group && projs.length > 1, rows = [];
  for (const p of projs) { if (grouped) rows.push({ head: p }); for (const a of acts.filter(q => q.project === p).sort((a, b) => a.start.localeCompare(b.start) || a.finish.localeCompare(b.finish))) rows.push({ a }); }
  const RH = mini ? 26 : 32;
  // the ticks: month starts (years when zoomed far out); in the look-ahead, every Monday of the three weeks and the
  // months and years either side, labelled only where there's room
  let ticks = []; { const d0 = new Date(t0 * 864e5); let m = Date.UTC(d0.getUTCFullYear(), d0.getUTCMonth(), 1) / 864e5; while (m <= t1) { const dt = new Date(m * 864e5); if (m >= t0) ticks.push([m, fmonth(dt), "m"]); m = Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth() + (z === "years" ? 12 : z === "quarters" ? 3 : 1), 1) / 864e5; } }
  if (la) { const mon = today + ((8 - new Date(today * 864e5).getUTCDay()) % 7); ticks = [...ticks.filter(([d]) => d < today || d > today + LA), [today, "today", "t"], ...[0, 7, 14, 21].map(k => mon + k).filter(d => d > today && d <= today + LA).map(d => [d, dshort(iso(d)), "w"])].sort((p, q) => p[0] - q[0]); }
  let lastX = -1e9; const labelled = mini ? [] : ticks.filter(([d, , k]) => { const px = X(d); if (k === "t" || px - lastX >= 72) { lastX = px; return true; } return false; });
  const weekTicks = !mini && z === "weeks" ? Array.from({ length: Math.ceil(span / 7) + 1 }, (_, i) => t0 + ((8 - new Date(t0 * 864e5).getUTCDay()) % 7) + i * 7).filter(d => d <= t1) : [];
  const yOf = new Map(); rows.forEach((r, i) => r.a && yOf.set(r.a.id, i * RH + RH / 2));
  const preds = a => [...String(a.after || "").split(/,\s*/).filter(Boolean).map(p => [p, "fs"]), ...String(a.with || "").split(/,\s*/).filter(Boolean).map(p => [p, "ss"])];
  const arrows = mini ? "" : acts.flatMap(a => preds(a).map(([pid, kind]) => { const p = acts.find(q => q.id === pid); if (!p || !yOf.has(pid)) return "";
    const px1 = X(kind === "ss" ? dayOf(p.start) : dayOf(p.finish) + 1), px2 = X(dayOf(a.start)), y1 = yOf.get(pid), y2 = yOf.get(a.id), mid = Math.max(px1 + 6, Math.min(px2 - 6, px1 + 10));
    return `<path d="M${px1} ${y1} H${mid} V${y2} H${px2 - 2}" class="${a.critical && p.critical ? "crit" : ""}${kind === "ss" ? " ss" : ""}" marker-end="url(#ga)"/>`; })).join("");
  const zones = la ? `<i class="gzone past" style="left:0;width:${sc.third}px"></i><i class="gzone ahead" style="left:${sc.third}px;width:${sc.third}px"></i><i class="gzone after" style="left:${2 * sc.third}px;width:${sc.third}px"></i>` : "";
  return `<div class="gantt2${mini ? " mini" : ""}${la ? " la" : ""}"><div class="glabels">${mini ? "" : `<div class="gh">Activity</div>${la ? `<div class="gh zl">&nbsp;</div>` : ""}`}${rows.map(r => r.head ? `<div class="grow head">${esc((db.projects.find(p => p.id === r.head) || {}).title || r.head)}</div>` : `<div class="grow${r.a.critical ? " crit" : ""}"><a href="#/schedule/${encodeURIComponent(r.a.id)}" title="${esc(r.a.id)}">${esc(r.a.name)}</a>${!mini && waitingOn(r.a.id).length && r.a.pct < 100 ? `<span class="held" title="Waiting on ${waitingOn(r.a.id).length}">⚠ ${waitingOn(r.a.id).length}</span>` : ""}</div>`).join("")}</div>
    <div class="gscroll"${mini || la ? "" : ` data-today="${Math.max(0, X(today - 14))}"`}><div class="gcanvas" style="width:${mini ? "100%" : W + "px"}" data-mode="${z || ""}" data-t0="${t0}" data-t1="${t1}" data-ppd="${ppd || ""}">
      ${mini ? "" : `<div class="gh">${labelled.map(([d, l, k]) => `<span class="${k}" style="left:${x(d)}">${esc(l)}</span>`).join("")}${weekTicks.map(d => `<i style="left:${x(d)}" class="wk"></i>`).join("")}</div>`}
      ${la ? `<div class="gh zl"><span style="left:0;width:${sc.third}px">Everything before today <small>(log scale)</small></span><span class="ahead" style="left:${sc.third}px;width:${sc.third}px">The next three weeks</span><span style="left:${2 * sc.third}px;width:${sc.third}px">Everything after <small>(log scale)</small></span></div>` : ""}
      <div class="gbody" style="height:${rows.length * RH}px">${zones}${ticks.map(([d]) => `<i class="vl" style="left:${x(d)}"></i>`).join("")}
        ${today >= t0 && today <= t1 ? `<i class="now" style="left:${x(today)}" title="Today, ${dlong(TODAY)}"></i>` : ""}
        ${mini ? "" : `<svg class="glinks" width="${W}" height="${rows.length * RH}"><defs><marker id="ga" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L8 4 L0 8z"/></marker></defs>${arrows}</svg>`}
        ${rows.map((r, i) => { if (r.head) return `<div class="gband" style="top:${i * RH}px;height:${RH}px"></div>`; const a = r.a, s = dayOf(a.start), f = dayOf(a.finish), bs = dayOf(a.bstart || a.start), bf = dayOf(a.bfinish || a.finish), sl = slip(a), held = a.pct < 100 && waitingOn(a.id).length, top = i * RH;
          const cls = `${a.critical ? " crit" : ""}${a.pct >= 100 ? " done" : ""}${a.pct < 100 && (f < today || (a.pct === 0 && s < today)) ? " late" : ""}${held ? " held" : ""}`;
          const tip = `${a.name}: ${dshort(a.start)} to ${dshort(a.finish)}${a.pct ? `, ${a.pct}% done` : ""}${a.critical ? ", critical" : `, ${a.float || 0} days of float`}${sl ? `, ${sl > 0 ? sl + " days later than" : -sl + " days ahead of"} the baseline` : ""}${held ? `; waiting on ${waitingOn(a.id).join(", ")}` : ""}`;
          const fa = !mini && a.pct < 100 ? fmcAtom(a) : null, f5 = fa ? dayOf(fa.finish50) : 0, f8 = fa ? dayOf(fa.finish80) : 0;
          return (fa ? `<i class="gfmc${fa.critical >= 0.5 ? " hot" : ""}" style="left:${x(f5 + 1)};width:${f8 > f5 ? w(f5 + 1, f8) : "2px"};top:${top + RH / 2 - 2}px" title="Forecast (FMC): finishes by ${dshort(fa.finish50)} at P50, by ${dshort(fa.finish80)} at P80${fa.beyond ? " or later" : ""}; critical in ${Math.round(fa.critical * 100)}% of runs"></i>` : "") + (!mini && (bs !== s || bf !== f) ? `<i class="gbase" style="left:${x(bs)};width:${w(bs, bf)};top:${top + RH - 7}px" title="Baseline: ${dshort(a.bstart)} to ${dshort(a.bfinish)}"></i>` : "") +
            (isMilestone(a) ? `<a class="gms${cls}" draggable="false" href="#/schedule/${encodeURIComponent(a.id)}" data-bar="${esc(a.id)}" style="left:${x(s)};top:${top + RH / 2 - 7}px" title="${esc(tip)}"></a>` :
            `<a class="gbar${cls}" draggable="false" href="#/schedule/${encodeURIComponent(a.id)}" data-bar="${esc(a.id)}" style="left:${x(s)};width:${w(s, f)};top:${top + (mini ? 5 : 7)}px;height:${RH - (mini ? 10 : 16)}px" title="${esc(tip)}"><i style="width:${Math.min(100, a.pct || 0)}%"></i>${mini ? "" : `<span>${esc(a.name)}</span>`}</a>`) +
            (!mini && sl > 0 ? `<small class="gslip" style="left:${isMilestone(a) ? X(s) + 12 : X(f + 1) + 4}px;top:${top + 8}px">+${sl}d</small>` : ""); }).join("")}</div></div></div></div>`;
}
// dragging a bar moves the activity (both dates, the same length), by the days under the pointer on whichever scale
// is showing; a click opens it
export function wireGantt(host) {
  const g = host.querySelector(".gantt2:not(.mini) .gcanvas"); if (!g) return; let d = null;
  const t0 = +g.dataset.t0, t1 = +g.dataset.t1, sc = scaleOf(g.dataset.mode, t0, t1, +g.dataset.ppd), dayAt = px => { let best = t0, bd = Infinity; for (let k = t0; k <= t1; k++) { const e = Math.abs(sc.X(k) - px); if (e < bd) { bd = e; best = k; } } return best; };
  const scr = g.parentElement; if (scr.dataset.today && scr.scrollWidth > scr.clientWidth) scr.scrollLeft = +scr.dataset.today;   // open on today: the plan from here
  g.addEventListener("pointerdown", e => { const b = e.target.closest("[data-bar]"); if (!b || e.button !== 0) return; const a = rec(b.dataset.bar).r; d = { b, id: b.dataset.bar, x: e.clientX, left: parseFloat(b.style.left), s: dayOf(a.start), moved: 0 }; b.setPointerCapture(e.pointerId); });
  g.addEventListener("pointermove", e => { if (!d) return; const dx = e.clientX - d.x; if (Math.abs(dx) < 4) return; const days = dayAt(sc.X(d.s) + dx) - d.s; d.moved = 1; d.days = days; d.b.style.left = Math.round(sc.X(d.s + days)) + "px"; d.b.classList.add("dragging"); });
  g.addEventListener("pointerup", e => { if (!d) return; const { id, days, moved } = d; d.b.classList.remove("dragging"); d = null; if (!moved) return; e.preventDefault();
    const a = rec(id).r;
    if (days) updateMany(id, { start: iso(dayOf(a.start) + days), finish: iso(dayOf(a.finish) + days) }, `Moved ${days > 0 ? "later" : "earlier"} by ${Math.abs(days)} day${Math.abs(days) === 1 ? "" : "s"} on the Gantt: ${dshort(a.start)}–${dshort(a.finish)} → ${dshort(iso(dayOf(a.start) + days))}–${dshort(iso(dayOf(a.finish) + days))}`); else window.dispatchEvent(new Event("hashchange"));
    host.dataset.justDragged = "1"; setTimeout(() => delete host.dataset.justDragged, 50); });
  g.addEventListener("click", e => { if (host.dataset.justDragged && e.target.closest("[data-bar]")) e.preventDefault(); }, true);
}
// the Schedule's toolbar and chart
export function ganttView(rows) {
  const z = gstate.zoom || "auto";
  return `<div class="gtools"><span class="seg" role="group" aria-label="Scale">${[["lookahead", "Look-ahead"], ["auto", "Fit"], ["weeks", "Weeks"], ["months", "Months"], ["quarters", "Quarters"], ["years", "Years"]].map(([k, l]) => `<button data-gz="${k}" class="${z === k ? "on" : ""}" aria-pressed="${z === k}"${k === "lookahead" ? ' title="The next three weeks take a third of the width; everything before and after share the rest, on a log scale"' : ""}>${l}</button>`).join("")}</span>
    <label class="opt"><input type="checkbox" data-gg${gstate.group ? " checked" : ""}> By project</label>
    <span class="key"><i class="kb crit"></i>critical</span><span class="key"><i class="kb"></i>has float</span><span class="key"><i class="kb base"></i>baseline</span><span class="key"><b class="late">+3d</b> later than the baseline</span><span class="key">⚠ waiting on something</span><span class="key glegend"><i></i>forecast finish, P50 to P80 (FMC)</span><span class="key glegend"><i class="hot"></i>on the longest chain in most runs</span></div>
    ${gantt(rows)}<p class="small mut">Drag a bar to move its dates (the logic is not re-run: arrows show what it waits for). Click a bar or a name to open the activity.</p>`;
}
