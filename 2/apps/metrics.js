// Metrics and the control centre, in 2.0 (1.0's workspace/#/metrics and #/control): the numbers that say how the work
// is going, for a project, a portfolio or everything, each a tap from the records behind it. The figures are 1.0's
// (workspace/views.js's metrics, workspace/control.js's headline numbers), worked out the same way from 1.0's own records
// in the shared store; earned value, PPC and people on site by month are 1.0's demo tables (workspace/data.js), imported,
// so there is one of each. The big screen is the control centre's wall: dark, full screen, refreshed every minute.
// Read-only, as 1.0's screens are. No green for a summary: a figure that crosses no line is neutral and says
// "no known issues"; green is kept for a satisfied constraint (a requirement met). Never ranks people.
// Plain JavaScript: no Sprout runs here.
import * as St from "../../engine/store.js";
import { fdate, dayOf as day, isoOf } from "../../engine/time.js";
import { seedRows, past } from "../../workspace/demo.js";
import { TODAY, evm, ppc as PPC, headcount, headcountMonths } from "../../workspace/data.js";
import { late } from "../../workspace/apps.js";

const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const money = v => (v < 0 ? "−$" : "$") + Math.abs(Math.round(v)).toLocaleString("en-CA");
const short$ = v => v >= 1e9 ? "$" + (v / 1e9).toFixed(2) + "B" : v >= 1e6 ? "$" + (v / 1e6).toFixed(1) + "M" : v >= 1e3 ? "$" + Math.round(v / 1e3) + "k" : money(v);
const MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"], fmonth = m => MON[+m.slice(5, 7) - 1] + m.slice(0, 4);
// (the weekday from engine/time.js's isoOf: 1.0's control.js works it out a day early, so it calls 19APR2027 a Sunday)
const today = day(TODAY), dow = n => new Date(isoOf(n) + "T12:00:00Z").getUTCDay(), weekStart = () => today - ((dow(today) + 6) % 7);
const isMilestone = a => a.start === a.finish && !a.crew;   // (workspace/schedule.js's)
const siteReq = r => !/^(need|standard-requirement)-/.test(r.id), frame = c => /Master agreement|Standing offer/.test(c.kind || "");
const bodyOf = s => /213\/91/.test(s) ? "Construction regulation (OHSA)" : /1101/.test(s) ? "First aid (WSIA)" : /OBC/.test(s) ? "Building Code" : /AODA/.test(s) ? "Accessibility (AODA)" : /Fire Code/.test(s) ? "Fire Code" : /OESC/.test(s) ? "Electrical Safety Code" : /SS-04/.test(s) ? "Owner's site standard" : /[Gg]eotech/.test(s) ? "Geotechnical report" : /[Zz]oning/.test(s) ? "Zoning" : /green/i.test(s) ? "Green standard" : /security/i.test(s) ? "Owner's security standard" : s || "No source";

// ---- the records, and what's in view (1.0's core.js inProject, on the same records)
const db = {}, KINDS = ["projects", "portfolios", "rfis", "actions", "requirements", "risks", "safety", "commitments", "wbs", "milestones", "activities"];
const APP = { rfis: "rfi", actions: "actions", requirements: "requirements", risks: "risks", safety: "safety", commitments: "commitments", activities: "schedule", projects: "home" };
const kindOf = new Map();
const link = id => { const k = kindOf.get(id), a = APP[k]; return a ? `app.html?name=${a}&show=${encodeURIComponent(id)}` : `/workspace/#/${k === "milestones" || k === "projects" ? "portfolio" : k}/${encodeURIComponent(id)}`; };
let scope = ""; try { scope = localStorage.getItem("taskiap.workspace.project") || ""; } catch (e) {}
const isPortfolio = id => db.portfolios.some(p => p.id === id), portfolioOf = id => isPortfolio(id) ? id : ((db.projects.find(p => p.id === id) || {}).portfolio || "");
const inProject = r => { const c = scope; if (c === "ALL" || !r.project || r.project === c) return true; if (isPortfolio(c)) return db.projects.some(p => p.portfolio === c && p.id === r.project); return r.project === portfolioOf(c); };
const inView = () => scope === "ALL" ? db.projects : isPortfolio(scope) ? db.projects.filter(p => p.portfolio === scope) : db.projects.filter(p => p.id === scope);
const countable = ps => ps.filter(p => !p.host || !ps.some(q => q.id === p.host));   // a site office is paid from its host's budget: count it once
const mine = k => (db[k] || []).filter(inProject);
const scopeName = () => scope === "ALL" ? "every project" : (db.projects.find(p => p.id === scope) || db.portfolios.find(p => p.id === scope) || {}).title || scope;
function evmInView() { const by = {}; for (const p of countable(inView())) for (const [m, pv, ev, ac] of evm[p.id] || []) { const x = by[m] = by[m] || [m, 0, 0, 0]; x[1] += pv; x[2] += ev; x[3] += ac; } return Object.values(by).sort((a, b) => a[0].localeCompare(b[0])); }
const working = n => mine("activities").filter(a => a.pct < 100 && a.size && day(a.start) <= n && day(a.finish) >= n);
const crewOn = n => dow(n) === 0 || dow(n) === 6 ? 0 : working(n).reduce((t, a) => t + a.size, 0);
const nextMilestones = () => { const ids = new Set(inView().map(p => p.id)), acts = db.activities.filter(a => ids.has(a.project));
  return [...acts.filter(isMilestone).map(a => ({ id: a.id, title: a.name, date: a.finish, project: a.project })), ...db.milestones.filter(m => ids.has(m.project)).map(m => ({ id: m.id, title: m.title, date: m.date, project: m.project, done: m.done }))]
    .filter(m => !m.done && day(m.date) >= today).sort((a, b) => a.date.localeCompare(b.date)); };

// ---- small pieces: a trend line, a bar row
const spark = (vs, mark) => { if (vs.length < 2) return ""; const lo = Math.min(...vs, mark ?? Infinity), hi = Math.max(...vs, mark ?? -Infinity), y = v => 28 - (v - lo) / (hi - lo || 1) * 24, x = i => 2 + i * 96 / (vs.length - 1);
  return `<svg class="m-spark" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">${mark != null ? `<line x1="0" x2="100" y1="${y(mark)}" y2="${y(mark)}" class="mk"/>` : ""}<polyline points="${vs.map((v, i) => `${x(i)},${y(v)}`).join(" ")}"/><circle cx="${x(vs.length - 1)}" cy="${y(vs[vs.length - 1])}" r="2.4"/></svg>`; };
const bars = (rows, { fmt = v => v, max } = {}) => { const m = max || Math.max(1, ...rows.map(r => r[1])); return rows.length ? `<div class="m-bars">${rows.map(([l, v, cls, href, said]) => `<a class="m-bar"${href ? ` href="${esc(href)}"` : ""}><span>${esc(l)}</span><i class="${cls || ""}" style="width:${Math.max(1, Math.min(100, v / m * 100))}%"></i><b>${esc(said ?? fmt(v))}</b></a>`).join("")}</div>` : `<p class="m-mut">Nothing in view.</p>`; };
const svgLine = (series, labels, yfmt) => { const w = 640, h = 220, all = series.flatMap(s => s.pts), max = Math.max(...all) * 1.08, n = series[0].pts.length, x = i => 46 + i * (w - 180) / Math.max(1, n - 1), y = v => h - 24 - v / max * (h - 40);
  const ends = series.map((s, k) => [k, y(s.pts[n - 1])]).sort((a, b) => a[1] - b[1]); for (let j = 1; j < ends.length; j++) ends[j][1] = Math.max(ends[j][1], ends[j - 1][1] + 15); const at = Object.fromEntries(ends);
  return `<svg viewBox="0 0 ${w} ${h}" class="m-chart" role="img" aria-label="${esc(series.map(s => `${s.name} ${yfmt(s.pts[n - 1])}`).join(", "))}">${[0, 0.5, 1].map(f => `<line x1="40" x2="${w - 10}" y1="${y(max * f / 1.08)}" y2="${y(max * f / 1.08)}" class="grid"/><text x="34" y="${y(max * f / 1.08) + 4}" class="ax" text-anchor="end">${yfmt(max * f / 1.08)}</text>`).join("")}
    ${series.map((s, k) => `<polyline class="ln ${s.cls}" points="${s.pts.map((v, i) => `${x(i)},${y(v)}`).join(" ")}"/>${s.pts.map((v, i) => `<circle class="dot ${s.cls}" cx="${x(i)}" cy="${y(v)}" r="3.5"><title>${esc(s.name)} ${esc(labels[i])}: ${yfmt(v)}</title></circle>`).join("")}<text class="lab ${s.cls}" x="${x(n - 1) + 8}" y="${at[k] + 4}">${esc(s.name)} ${yfmt(s.pts[n - 1])}</text>`).join("")}
    ${labels.map((l, i) => `<text x="${x(i)}" y="${h - 6}" class="ax" text-anchor="middle">${esc(l)}</text>`).join("")}</svg>`; };

// ---- the figures: 1.0's headline numbers (control.js METRICS, views.js tiles), each with the records behind it
// tone: bad (act now), warn (watch), open (no known issues); never good: a summary is never green
const TONE = { bad: "Act now", warn: "Watch", open: "No known issues" };
const behind = (rs, say) => rs.map(r => ({ id: r.id, title: r.title || r.name || "", say: say ? say(r) : "" }));
function figures() {
  const F = [], ev = evmInView(), l = ev[ev.length - 1], idx = (v, th = 1) => v >= th ? "open" : v >= th * 0.95 ? "warn" : "bad";
  const evNote = { note: "From 1.0's earned-value table (workspace/data.js), month by month, cumulative", src: `/workspace/#/metrics` };
  if (l) { const cpi = l[2] / l[3], spi = l[2] / l[1];
    F.push({ id: "cpi", label: "CPI", v: cpi.toFixed(2), sub: `earned ${short$(l[2])} for ${short$(l[3])} spent`, tone: idx(cpi), spark: spark(ev.map(e => e[2] / e[3]), 1), rows: behind(countable(inView()).filter(p => evm[p.id]), p => { const e = evm[p.id].at(-1); return `CPI ${(e[2] / e[3]).toFixed(2)} · ${fmonth(e[0])}`; }), ...evNote });
    F.push({ id: "spi", label: "SPI", v: spi.toFixed(2), sub: `earned ${short$(l[2])} of ${short$(l[1])} planned`, tone: idx(spi), spark: spark(ev.map(e => e[2] / e[1]), 1), rows: behind(countable(inView()).filter(p => evm[p.id]), p => { const e = evm[p.id].at(-1); return `SPI ${(e[2] / e[1]).toFixed(2)} · ${fmonth(e[0])}`; }), ...evNote }); }
  else F.push({ id: "cpi", label: "CPI and SPI", v: "—", sub: "no earned value in view", tone: "open", rows: [] });
  const pp = inView().flatMap(p => PPC[p.id] || []).sort((a, b) => a[0].localeCompare(b[0]));
  if (pp.length) { const v = Math.round(pp.at(-1)[1] * 100); F.push({ id: "ppc", label: "PPC last week", v: v + "%", sub: `week of ${fdate(pp.at(-1)[0])} · the mark is 80%`, tone: v >= 80 ? "open" : v >= 70 ? "warn" : "bad", spark: spark(pp.map(x => x[1] * 100), 80), rows: pp.map(([w, f]) => ({ id: "", title: `Week of ${fdate(w)}`, say: Math.round(f * 100) + "% of the commitments kept" })), note: "From TaskIAP Interactive Planning's weekly commitments (1.0's PPC table)" }); }
  else F.push({ id: "ppc", label: "PPC last week", v: "—", sub: "no pull plan in view", tone: "open", rows: [] });
  const rf = mine("rfis"), open = rf.filter(r => r.status === "Open"), od = rf.filter(late), avg = open.length ? Math.round(open.reduce((t, r) => t + (today - day(r.on)), 0) / open.length) : 0;
  F.push({ id: "rfis", label: "Open RFIs", v: String(open.length), sub: `${od.length} late · average age ${avg} days`, tone: open.length >= 5 ? "bad" : open.length >= 3 ? "warn" : "open", rows: behind(open.sort((a, b) => day(a.on) - day(b.on)), r => `${today - day(r.on)} days open${late(r) ? " · late" : ""}${r.court ? ` · with ${r.court}` : ""}`) });
  const ac = mine("actions"), lateA = ac.filter(late);
  F.push({ id: "actions", label: "Late actions", v: String(lateA.length), sub: `${ac.filter(r => r.status === "Open").length} open${lateA.length ? ` · oldest ${Math.max(...lateA.map(r => today - day(r.due)))} days late` : ", none late"}`, tone: lateA.length >= 3 ? "bad" : lateA.length ? "warn" : "open", rows: behind(lateA.sort((a, b) => day(a.due) - day(b.due)), r => `due ${fdate(r.due)} · ${r.owner || "nobody"}`) });
  const rq = mine("requirements").filter(siteReq), met = rq.filter(r => r.status === "Met").length, notMet = rq.filter(r => r.status === "Not met");
  F.push({ id: "reqs", label: "Requirements met", v: `${met} of ${rq.length}`, sub: `${notMet.length} not met · ${rq.filter(r => r.status === "Open").length} still to verify`, tone: notMet.length ? "bad" : met < rq.length ? "warn" : "open", rows: behind(rq.filter(r => r.status !== "Met").sort((a, b) => (a.status === "Not met" ? 0 : 1) - (b.status === "Not met" ? 0 : 1)), r => `${r.status} · ${r.source || ""}`) });
  const iw = mine("wbs").filter(w => w.type === "IWP"), con = iw.filter(w => /Constrained|Planned/.test(w.status));
  F.push({ id: "iwps", label: "IWPs ready", v: `${iw.length - con.length} of ${iw.length}`, sub: "installation packages with their constraints cleared", tone: !iw.length || (iw.length - con.length) / iw.length >= 0.7 ? "open" : "warn", rows: behind(con, w => w.status), src: "/workspace/#/wbs", note: "Not ready yet; each opens in 1.0's WBS" });
  const rk = mine("risks").filter(r => r.status !== "Closed"), exp = rk.reduce((t, r) => t + r.cost * r.p / 5, 0);
  F.push({ id: "exposure", label: "Risk exposure", v: short$(exp), sub: `${rk.length} open risks · ${rk.filter(r => r.p * r.i >= 15).length} high · cost × likelihood`, tone: exp >= 1e6 ? "bad" : exp >= 5e5 ? "warn" : "open", rows: behind(rk.sort((a, b) => b.cost * b.p - a.cost * a.p), r => `${short$(r.cost * r.p / 5)} · likelihood ${r.p}, impact ${r.i}`) });
  const ms = nextMilestones(), m = ms[0];
  F.push({ id: "milestone", label: "Next milestone", v: m ? `${day(m.date) - today} days` : "—", sub: m ? `${m.title} · ${fdate(m.date)}` : "no milestone ahead", tone: m && day(m.date) - today <= 7 ? "warn" : "open", rows: behind(ms.slice(0, 12), x => `${fdate(x.date)} · in ${day(x.date) - today} days · ${x.project}`) });
  const ws = working(today);
  F.push({ id: "people", label: "On site today", v: String(crewOn(today)), sub: `${ws.length} crew${ws.length === 1 ? "" : "s"} working · ${fdate(TODAY)}`, tone: "open", rows: behind(ws, a => `${a.crew || "crew"}, ${a.size} · ${fdate(a.start)} to ${fdate(a.finish)}`) });
  const cm = mine("commitments").filter(c => !frame(c) && c.budget), B = cm.reduce((t, c) => t + c.budget, 0), C = cm.reduce((t, c) => t + (c.value || 0), 0), over = cm.filter(c => (c.value || 0) > c.budget);
  F.push({ id: "commit", label: "Committed", v: B ? Math.round(C / B * 100) + "%" : "—", sub: B ? `${short$(C)} of ${short$(B)} · ${over.length} over budget` : "no commitments in view", tone: over.length ? "bad" : "open", rows: behind(cm.filter(c => c.value).sort((a, b) => b.value / b.budget - a.value / a.budget), c => `${Math.round(c.value / c.budget * 100)}% · ${short$(c.value)} of ${short$(c.budget)} · ${c.status}`) });
  const sf = mine("safety").filter(r => !r.on || day(r.on) <= today), lead = sf.filter(r => /Observation|Near miss/.test(r.kind)), lag = sf.filter(r => /First aid|Medical aid|Lost time/.test(r.kind));
  F.push({ id: "safety", label: "Safety", v: `${lead.length} to ${lag.length}`, sub: lag.length ? `leading indicators to incidents · the aim is 10 to 1` : "leading indicators, no incidents to date", tone: lag.some(r => r.kind === "Lost time") ? "bad" : lag.length && lead.length / lag.length < 10 ? "warn" : "open", rows: behind(sf.sort((a, b) => day(b.on || TODAY) - day(a.on || TODAY)), r => `${r.kind} · ${fdate(r.on)} · ${r.status}`) });
  return F;
}

// ---- drawing
let open = "", wall = /(^|[?&])wall\b/.test(location.search) || location.hash === "#wall";
const tile = f => `<button type="button" class="m-tile ${f.tone}${open === f.id ? " on" : ""}" data-fig="${f.id}" aria-expanded="${open === f.id}"><span class="m-lab">${esc(f.label)}</span><b class="m-num">${esc(f.v)}</b><span class="m-sub"><span class="m-word ${f.tone}">${TONE[f.tone]}</span> · ${esc(f.sub)}</span>${f.spark || ""}</button>`;
const drawer = f => `<section class="m-behind" aria-live="polite"><h2>Behind ${esc(f.label)}: ${esc(f.v)}</h2>${f.note ? `<p class="m-mut">${esc(f.note)}.</p>` : ""}${f.rows.length ? `<ul>${f.rows.map(r => `<li>${r.id ? `<a href="${esc(f.src && !APP[kindOf.get(r.id)] ? f.src + "/" + encodeURIComponent(r.id) : link(r.id))}"><b>${esc(r.id)}</b> ${esc(r.title)}</a>` : `<b>${esc(r.title)}</b>`}<small>${esc(r.say)}</small></li>`).join("")}</ul>` : `<p class="m-mut">No records behind this figure in view.</p>`}</section>`;
function draw() {
  const F = figures(), f = F.find(x => x.id === open), ev = evmInView(), pp = inView().flatMap(p => PPC[p.id] || []).sort((a, b) => a[0].localeCompare(b[0]));
  const rf = mine("rfis").filter(r => r.status === "Open"), rq = mine("requirements").filter(siteReq), sf = mine("safety"), ac = mine("actions");
  const hc = Object.entries(headcount).filter(([k]) => inView().some(p => p.id === k)), s0 = weekStart(), days = Array.from({ length: 21 }, (_, k) => s0 + k), crew = days.map(crewOn), peak = Math.max(1, ...crew);
  const opts = `<option value="ALL"${scope === "ALL" ? " selected" : ""}>Every portfolio</option>` + db.portfolios.map(pf => `<optgroup label="${esc(pf.title)}"><option value="${esc(pf.id)}"${scope === pf.id ? " selected" : ""}>${esc(pf.title)}: the whole portfolio</option>${db.projects.filter(p => p.portfolio === pf.id).map(p => `<option value="${esc(p.id)}"${scope === p.id ? " selected" : ""}>${esc(p.title)}</option>`).join("")}</optgroup>`).join("");
  document.body.classList.toggle("m-wall", wall);
  $("#app").innerHTML = `<div class="m-head"><h1>${wall ? "Control centre" : "Metrics"}</h1><label class="m-scope"><span>For</span><select class="v-pick" name="scope">${opts}</select></label>
      <button type="button" class="v-button" data-wall>${wall ? "Leave the big screen" : "Big screen"}</button><span class="m-asof">As of ${fdate(TODAY)}, the demo's own date${wall ? ` · refreshed ${new Date().toTimeString().slice(0, 5)}` : ""}</span></div>
    <p class="m-lede">How the work is going for ${esc(scopeName())}. Tap a figure for the records behind it. A figure that crosses no line says no known issues; it never says all is well.</p>
    <div class="m-tiles">${F.map(tile).join("")}</div>${f ? drawer(f) : ""}
    <div class="m-cols">
      <section class="m-panel m-wide"><h2>Earned value</h2><p class="m-mut">Cumulative. Earned below planned is behind; actual above earned is over cost.</p>${ev.length > 1 ? svgLine([{ name: "Planned", cls: "s1", pts: ev.map(e => e[1]) }, { name: "Earned", cls: "s2", pts: ev.map(e => e[2]) }, { name: "Actual", cls: "s3", pts: ev.map(e => e[3]) }], ev.map(e => fmonth(e[0])), short$) : `<p class="m-mut">Not enough months of earned value in view yet.</p>`}</section>
      <section class="m-panel"><h2>PPC, week by week</h2><p class="m-mut">Percent plan complete. 80% is the mark.</p>${pp.length ? bars(pp.map(([w, v]) => ["Week of " + fdate(w), Math.round(v * 100), v >= 0.8 ? "" : "warn"]), { fmt: v => v + "%", max: 100 }) : `<p class="m-mut">No pull plan for what's in view. Riverside Tower's site offices have one.</p>`}</section>
      <section class="m-panel"><h2>RFIs by age</h2><p class="m-mut">Open, days since raised.</p>${bars(rf.sort((a, b) => day(a.on) - day(b.on)).map(r => [`${r.id} ${r.title}`, today - day(r.on), late(r) ? "bad" : "", link(r.id)]), { fmt: v => v + " d" })}</section>
      <section class="m-panel"><h2>Requirements by source</h2><p class="m-mut">Share met; green is a requirement satisfied.</p>${bars(Object.entries(rq.reduce((o, r) => { const k = bodyOf(r.source); (o[k] = o[k] || [0, 0])[0]++; if (r.status === "Met") o[k][1]++; return o; }, {})).map(([k, [n, m]]) => [k, m / n * 100, m === n ? "met" : "warn", "app.html?name=requirements", `${m} of ${n}`]), { fmt: v => Math.round(v) + "%", max: 100 })}</section>
      <section class="m-panel"><h2>Safety: the leading indicators first</h2>${bars(["Observation", "Near miss", "First aid", "Medical aid", "Lost time"].map(k => [k, sf.filter(s => s.kind === k).length, /Observation|Near/.test(k) ? "" : "bad", "app.html?name=safety"]))}<p class="m-mut">Many observations and few injuries is the shape you want.</p></section>
      <section class="m-panel"><h2>Actions</h2>${bars([["Open, on time", ac.filter(a => a.status === "Open" && !late(a)).length, ""], ["Open, late", ac.filter(late).length, "bad"], ["Done", ac.filter(a => a.status === "Done").length, ""]].map(r => [...r, "app.html?name=actions"]))}</section>
      <section class="m-panel"><h2>Commitments against budget</h2>${bars(mine("commitments").filter(c => c.budget < 1e6 && c.value).map(c => [`${c.id} ${c.title}`, c.value / c.budget * 100, c.value > c.budget ? "bad" : "", link(c.id)]), { fmt: v => Math.round(v) + "%", max: 120 })}<p class="m-mut">Committed as a share of each budget line (the smaller ones).</p></section>
      <section class="m-panel"><h2>Risk exposure by project</h2>${bars(inView().map(p => [`${p.id} ${p.title}`, db.risks.filter(r => r.project === p.id && r.status !== "Closed").reduce((t, r) => t + r.cost * r.p / 5, 0), "", "app.html?name=risks"]).concat(db.portfolios.filter(x => scope === "ALL" || x.id === portfolioOf(scope)).map(x => [`${x.title}: shared`, db.risks.filter(r => r.project === x.id && r.status !== "Closed").reduce((t, r) => t + r.cost * r.p / 5, 0), "", "app.html?name=risks"])).filter(r => r[1] > 0), { fmt: short$ })}</section>
      <section class="m-panel"><h2>People on site, three weeks</h2><p class="m-mut">Each activity's crew, every working day it runs. Today ${crewOn(today)}, peak ${Math.max(...crew)}.</p><div class="m-hist" role="img" aria-label="People on site each day for three weeks, peak ${Math.max(...crew)}">${days.map((n, k) => `<span class="${dow(n) % 6 ? "" : "wk"}${n === today ? " now" : ""}" title="${fdate(isoOf(n))}: ${crew[k]}"><i style="height:${crew[k] / peak * 100}%"></i></span>`).join("")}</div><div class="m-hx">${[0, 1, 2].map(k => `<span>${fdate(isoOf(s0 + 7 * k))}</span>`).join("")}</div></section>
      ${hc.length ? `<section class="m-panel"><h2>Headcount by month</h2><p class="m-mut">Two-monthly peaks; where they stack highest, projects compete for crews.</p><div class="m-tablewrap"><table class="m-table"><thead><tr><th>Project</th>${headcountMonths.map(m => `<th class="n">${fmonth(m)}</th>`).join("")}</tr></thead><tbody>${hc.map(([k, vs]) => `<tr><td><a href="${esc(link(k))}">${esc(k)}</a></td>${vs.map(v => `<td class="n">${v || ""}</td>`).join("")}</tr>`).join("")}<tr class="tot"><td>All</td>${headcountMonths.map((_, i) => `<td class="n">${hc.reduce((t, [, vs]) => t + vs[i], 0)}</td>`).join("")}</tr></tbody></table></div></section>` : ""}
    </div>`;
  $("#app").dataset.figures = F.map(x => `${x.id}=${x.v}`).join(";");
}

$("#app").addEventListener("change", e => { if (e.target.name === "scope") { scope = e.target.value; open = ""; try { localStorage.setItem("taskiap.workspace.project", scope); } catch (er) {} draw(); } });
$("#app").addEventListener("click", e => {
  const t = e.target.closest("[data-fig]"); if (t) { open = open === t.dataset.fig ? "" : t.dataset.fig; draw(); const b = $(".m-behind"); if (b && !wall) b.scrollIntoView({ block: "nearest" }); return; }
  if (e.target.closest("[data-wall]")) { wall = !wall; try { if (wall) document.documentElement.requestFullscreen?.().catch(() => {}); else if (document.fullscreenElement) document.exitFullscreen(); } catch (er) {} draw(); } });
document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && wall) { wall = false; draw(); } });
setInterval(() => { if (wall) read().then(draw); }, 60000);   // the wall refreshes itself, as 1.0's does

// 1.0's records, read from the shared store (the demonstration seeded once, as 2.0's host does, where nothing is kept yet)
async function read() {
  if (!(await St.query("select 1 from records where kind = 'meta' limit 1")).length) { const rows = seedRows({}); St.seed(rows, past(rows)); await St.idle(); }
  const rows = await St.query(`select kind, data from records where kind in (${KINDS.map(k => `'${k}'`).join(", ")})`);
  for (const k of KINDS) db[k] = []; kindOf.clear();
  for (const r of rows) { const x = JSON.parse(r.data); db[r.kind].push(x); if (!kindOf.has(x.id) || r.kind === "projects") kindOf.set(x.id, r.kind); }
  if (!(scope === "ALL" || isPortfolio(scope) || db.projects.some(p => p.id === scope))) scope = "riverside-tower-site-offices";
}
St.heard(kinds => { if (kinds.some(k => KINDS.includes(k))) read().then(draw); });   // a record changed in another tab
read().then(draw, e => { $("#app").innerHTML = `<h1>Metrics</h1><p class="m-bad">The store didn't open: ${esc(e.message || e)}</p>`; });
