// The views that aren't plain registers: home (what needs attention), the metrics, the portfolio schedule, the WBS with
// its work packages, and the model in six dimensions. Each draws from the same records the registers keep, and every
// number and row opens what's behind it.
import * as D from "./data.js";
import * as C3 from "./chart3d.js";
import { planPanel } from "./schedule.js";
import { attentionInView, checksReady } from "./sop-engine.js";
const c3 = { set: "people", code: "" };   // the experimental 3D chart: which numbers, and the model last made
import { prefs, savePrefs } from "./core.js";
import { db, esc, money, short$, dshort, dlong, fmonth, chip, pill, header, tiles, inProject, ctx, rec, titleOf, appById, late, day, today, statusOf, showInModel, backlinks, linksOf, appOf, index, isPortfolio, portfolioOf, projectsIn, setScope } from "./core.js";

const P = () => db.projects.find(p => p.id === ctx.project);   // the project in view, if one is
const health = h => `<span class="pill ${h === "good" ? "open" : h === "bad" ? "bad" : "warn"}">${h === "good" ? "no known issues" : h === "bad" ? "at risk" : "watch"}</span>`;   // a project's health is a summary: never green
// the projects in view, and whether the standard compound's model is part of what's in view
const inView = () => { const c = ctx.project; return c === "ALL" ? db.projects : isPortfolio(c) ? db.projects.filter(p => p.portfolio === c) : db.projects.filter(p => p.id === c); };
// a site-office project is paid for out of its host's budget: when both are in view, count the money once
const countable = ps => ps.filter(p => !p.host || !ps.some(q => q.id === p.host));
export const modelInView = () => ctx.project === "ALL" || portfolioOf(ctx.project) === "project-office-construction";
const go = h => `href="#/${h}"`;
const idlink = id => { const x = index.get(id); return x ? `<a href="#/${x.app}/${encodeURIComponent(id)}" title="${esc(titleOf(x.r))}">${esc(id)}</a>` : esc(id); };   // an id in a sentence
const list = (rows, empty) => rows.length ? `<ul class="att">${rows.join("")}</ul>` : `<p class="mut small">${empty}</p>`;

// ---------------------------------------------------------------- home: the few things that need someone today
// the ways in, first: the plan, the board, the dates
const viewStrip = () => `<nav class="viewstrip" aria-label="Views">${[["schedule", "▬", "Schedule", "the Gantt, three weeks ahead"], ["board", "▥", "Action board", "cards by status"], ["calendar", "☷", "Calendar", "everything dated"], ["reports", "⎙", "Reports", "written from the records"]].map(([h, i, l, n]) => `<a href="#/${h}"><i aria-hidden="true">${i}</i><b>${l}</b><small>${n}</small></a>`).join("")}</nav>`;
// what needs attention is what the procedures say (their checks kept current, sop-engine.js): each row says which
// procedure flagged it. Dates and dollars in a check's words are shown the CORE way.
const say = s => String(s).replace(/\b(\d{4})-(\d\d)-(\d\d)\b/g, m => dshort(m)).replace(/\$(\d{4,})\b/g, (m, n) => short$(+n));
function attentionOf() { return attentionInView().map(x => [x.weight, x.app, x.r, say(x.why), x.from]); }
const attentionPanel = attention => `<section class="panel wide"><h2>Needs attention</h2><p class="small mut">What the procedures say needs attention${attention.length ? "" : ""}. Each row opens the record; the procedure that flagged it is named beside it.</p>${checksReady() ? "" : `<p class="mut">Working it out…</p>`}${list(attention.slice(0, 7).map(([w, a, r, why, from]) => `<li class="w${w}"><span class="sr">${w === 3 ? "Most urgent: " : w === 2 ? "Urgent: " : ""}</span>${chip(r.id)} ${pill(appById[a], r)}${r.project && r.project !== ctx.project ? ` <span class="proj">${esc(r.project)}</span>` : ""}<small>${esc(why)}${from ? ` <span class="attfrom">· per <a href="#/sops/${esc(from[0].sop)}">${esc(from[0].sop)}</a></span>` : ""}</small></li>`), noIssues())}${attention.length > 7 ? `<details class="attmore"><summary>${attention.length - 7} more</summary>${list(attention.slice(7).map(([w, a, r, why, from]) => `<li class="w${w}"><span class="sr">${w === 3 ? "Most urgent: " : w === 2 ? "Urgent: " : ""}</span>${chip(r.id)} ${pill(appById[a], r)}${r.project && r.project !== ctx.project ? ` <span class="proj">${esc(r.project)}</span>` : ""}<small>${esc(why)}${from ? ` <span class="attfrom">· per <a href="#/sops/${esc(from[0].sop)}">${esc(from[0].sop)}</a></span>` : ""}</small></li>`), "")}</details>` : ""}</section>`;
const lastMeeting = () => { const m = db.meetings.filter(inProject).sort((a, b) => day(b.on) - day(a.on))[0]; return `<section class="panel"><h2>Last meeting</h2>${m ? `${chip(m.id)}<p class="small mut">${dshort(m.on)} · ${esc(m.chair)}</p><ol class="minis">${m.items.slice(0, 4).map(([k, t]) => `<li><span class="kind ${k.toLowerCase()}">${esc(k)}</span> ${esc(t)}</li>`).join("")}</ol>` : "<p class='mut'>None yet.</p>"}<a class="more" ${go("meetings")}>All meetings →</a></section>`; };
// what a portfolio's projects share, each a click from its records
function sharedPanel(pf) {
  const sh = k => db[k].filter(r => r.project === pf.id), rows = [["packages", "The standard design", sh("packages")], ["requirements", "The requirements library", sh("requirements")], ["fleet", "Trailers in the fleet", sh("fleet")], ["commitments", "Master agreements and standing offers", sh("commitments")], ["sops", "Procedures", sh("sops")], ["risks", "Risks every site shares", sh("risks")], ["standards", "Standard items, repeated", sh("standards")], ["factors", "Estimating factors", sh("factors")], ["actions", "Portfolio actions", sh("actions")], ["meetings", "Portfolio reviews", sh("meetings")]].filter(r => r[2].length);
  return `<section class="panel"><h2>Shared by ${esc(pf.title)}</h2><p class="small">${esc(pf.shared)}</p><div class="sharedlist">${rows.map(([app, label, rs]) => `<a ${go(app)}><b>${rs.length}</b><span>${esc(label)}</span><small>${rs.slice(0, 3).map(r => esc(r.id)).join(", ")}${rs.length > 3 ? "…" : ""}</small></a>`).join("")}</div></section>`;
}
const projectsPanel = (ps, title = "Projects") => `<section class="panel"><h2>${esc(title)}</h2>${ps.map(q => `<div class="lrow"><a href="#/home" data-scope="${esc(q.id)}"><b>${esc(q.id)}</b> ${esc(q.title)}</a> ${health(q.health)} <small class="mut">${esc(q.phase)}</small></div>`).join("")}<a class="more" ${go("portfolio")}>The portfolio schedule →</a></section>`;
// nothing flagged: say so the GIGA way (no known issues, never "all clear"), and how many checks looked
const noIssues = () => { const n = db.sops.reduce((t, s) => t + Object.values(s.auto || {}).filter(x => x.always && Array.isArray(x.attention)).length, 0); return n ? `No known issues: ${n} procedure check${n === 1 ? "" : "s"}, kept current, flag nothing here.` : "No procedure checks have answered yet."; };
// since you last looked: records changed, proposals applied or waiting, and forecast moves since the last visit (this
// browser); one line that opens to the list, and nothing on a first visit or when nothing changed
const seenBefore = (() => { const v = prefs.lastSeen || null; prefs.lastSeen = new Date().toISOString(); savePrefs(); return v; })();
const MONS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const whenOf = s => { const m = /^(\d\d)([A-Z]{3})(\d{4})(?: (\d\d):(\d\d))?/.exec(String(s || "")); if (!m) return 0; return new Date(+m[3], MONS.indexOf(m[2]), +m[1], +(m[4] || 0), +(m[5] || 0)).getTime(); };
function sinceLooked() {
  if (!seenBefore) return ""; const t0 = Date.parse(seenBefore), now = Date.now(), items = [];
  for (const { app, r } of index.values()) { if (!inProject(r)) continue; const l = (r.log || []).filter(x => { const t = whenOf(x.at); return t > t0 && t <= now; }); if (l.length) items.push(`<li>${chip(r.id)} <small>${esc(l[l.length - 1].what)}</small></li>`); }
  const moves = (db.forecasts || []).flatMap(c => (c.moves || []).filter(m => Date.parse(m.at) > t0).map(m => `<li><a href="#/forecast/${esc(c.id)}">${esc(c.title)}</a> <small>P80 ${m.days80 > 0 ? "+" : ""}${m.days80} working days</small></li>`));
  if (!items.length && !moves.length) return "";
  const d = new Date(t0), two = n => String(n).padStart(2, "0"), at = `${two(d.getDate())}${MONS[d.getMonth()]}${d.getFullYear()} ${two(d.getHours())}:${two(d.getMinutes())}`;
  return `<details class="panel sincelooked"><summary><b>Since you last looked</b> (${at}): ${items.length} record${items.length === 1 ? "" : "s"} changed${moves.length ? `, ${moves.length} forecast move${moves.length === 1 ? "" : "s"}` : ""}</summary><ul>${items.slice(0, 30).join("")}${moves.join("")}</ul>${items.length > 30 ? `<p class="small mut">and ${items.length - 30} more</p>` : ""}</details>`;
}
// the first visit: what CORE is, where to start, and that there's more when you want it (shown until dismissed)
const welcome = () => prefs.welcomed ? "" : `<section class="panel welcome" aria-label="Welcome"><h2>Welcome to CORE</h2>
  <p>One place for a construction project's records: the schedule, RFIs, requirements, risks and actions, all linked. The data is fictional; try anything, it stays in this browser.</p>
  <ol><li><b>Start with Needs attention</b>, below: what the procedures say needs doing now. Click any id to open it.</li><li><b>The forecast</b> says when the work is likely to finish, as a range, and updates as you change things.</li><li><b>You're in basic mode</b>: eight apps. Expert mode shows all of them, the control centre, procedures and the tools.</li></ol>
  <p class="row"><button class="btn main" data-welcome="ok">Start here</button><button class="btn" data-welcome="expert">Show me everything</button></p>
  <p class="firsttask small">Try it: <button class="linkish" data-firsttask>make the stair two days slower</button>, and watch the card at the foot of the screen say what that did to the finish. Its <b>Undo</b> takes it back.</p></section>`;
let homeMore = false;   // More about… stays open once opened
const scopeOn = host => { const d = host.querySelector(".homemore"); if (d) d.ontoggle = () => { homeMore = d.open; }; host.onclick = e => { const s = e.target.closest("[data-scope]"); if (s) { e.preventDefault(); setScope(s.dataset.scope, "#/home"); } }; };
export function home(host) {
  const p = P(); if (!p) return portfolioHome(host);
  const attention = attentionOf(), pf = db.portfolios.find(x => x.id === p.portfolio), soon = db.activities.filter(inProject).filter(a => day(a.finish) >= today && day(a.start) <= today + 14).sort((a, b) => day(a.start) - day(b.start));
  const comps = db.components, cost = comps.reduce((t, c) => t + c.cost, 0), own = p.id === "riverside-tower-site-offices", host2 = p.host && rec(p.host);
  const scope = p.portfolio === "project-office-construction" ? `<section class="panel"><h2>The scope</h2>${scopeFigure()}${own ? `<p class="small">The site offices as Xtrůd models them: ${comps.length} components (3D), installed by ${new Set(comps.map(c => c.activity).filter(Boolean)).size} activities (4D), ${money(cost)} by the model's estimate (5D), and ${new Set(comps.flatMap(c => sixD(c.id))).size} records across the project about them (6D).</p><a class="more" ${go("model")}>Every component →</a> <a class="more" href="../parametricIDE/#compound" target="xtrud">Xtrůd →</a>` : `<p class="small">${esc(p.kind)}. Built from the portfolio's standard compound (${idlink("design-package-standard-compound")}), shown here as Xtrůd models it for Riverside Tower.</p><a class="more" href="../parametricIDE/#compound" target="xtrud">The standard in Xtrůd →</a>`}</section>` : "";
  host.innerHTML = welcome() + sinceLooked() + header({ name: p.title, blurb: `${p.kind}. ${p.city}. ${p.phase}. ${p.summary}` }, `<div class="asof">As of ${dlong(D.TODAY)}<small>the demo's own date</small></div>`) +
    `<p class="crumbs">${pf ? `<a href="#/home" data-scope="${esc(pf.id)}">${esc(pf.title)}</a> › ` : ""}<b>${esc(p.id)}</b>${host2 ? ` · serves <a href="#/home" data-scope="${esc(host2.r.id)}">${esc(host2.r.id)} ${esc(host2.r.title)}</a>` : ""}</p>` +
    tiles([["Budget", short$(p.budget), "approved"], ["Forecast", short$(p.forecast), `${p.forecast > p.budget ? "+" : ""}${short$(p.forecast - p.budget).replace("$-", "−$")} against budget`, null, p.forecast > p.budget ? "warn" : "good"], ["Needs attention", String(attention.length), "below, most urgent first", null, attention.length ? "bad" : "good"]]) +
    viewStrip() + `<div class="cols">${planPanel([p, ...db.projects.filter(q => q.host === p.id)])}</div><div class="cols">${attentionPanel(attention)}</div>
    <details class="homemore"${homeMore ? " open" : ""}><summary>More about ${esc(p.title)} <small>the scope, the next two weeks, the last meeting, the rest of the portfolio</small></summary>
    <div class="cols">${scope}<section class="panel"><h2>Next two weeks</h2>${list(soon.map(a => `<li>${chip(a.id)}<small>${dshort(a.start)}${a.start !== a.finish ? " to " + dshort(a.finish) : ""} · ${esc(a.owner)}${a.critical ? " · <b>critical</b>" : ""}</small></li>`), "Nothing starts.")}<a class="more" ${go("schedule")}>The schedule →</a>${own ? ` <a class="more" href="#" data-planit="">Plan it →</a>` : ""}</section>
      ${lastMeeting()}${db.projects.some(q => q.host === p.id) ? projectsPanel(db.projects.filter(q => q.host === p.id), "Its site offices") : ""}${pf ? projectsPanel(db.projects.filter(q => q.portfolio === pf.id && q.id !== p.id), `The rest of ${pf.title}`) : ""}</div>${pf && pf.id === "project-office-construction" ? `<div class="cols">${sharedPanel(pf)}</div>` : ""}</details>`;
  scopeOn(host);
}
// a portfolio, or everything: its projects, what they share, and what needs attention across them
function portfolioHome(host) {
  const all = ctx.project === "ALL", pf = all ? null : db.portfolios.find(x => x.id === ctx.project), ps = inView(), attention = attentionOf();
  const cs = countable(ps), budget = cs.reduce((t, p) => t + p.budget, 0), forecast = cs.reduce((t, p) => t + p.forecast, 0), twice = ps.length - cs.length;
  host.innerHTML = welcome() + sinceLooked() + header({ name: all ? "Every portfolio" : pf.title, blurb: all ? "The company's two portfolios: its construction contracts, and the site offices they work from." : `${pf.purpose} Portfolio manager: ${pf.owner}.` }, `<div class="asof">As of ${dlong(D.TODAY)}<small>the demo's own date</small></div>`) +
    tiles([["Projects", String(ps.length), `${ps.filter(p => p.phase !== "Closed").length} open`], ["Budget", short$(budget), twice ? `approved; ${twice} site-office projects counted in their hosts'` : "approved"], ["Forecast", short$(forecast), `${forecast > budget ? "+" : ""}${short$(forecast - budget).replace("$-", "−$")} against budget`, null, forecast > budget ? "warn" : "good"], ["Needs attention", String(attention.length), "across the projects", null, attention.length ? "bad" : "good"]]) +
    viewStrip() + `<div class="cols">${planPanel(ps)}</div><div class="cols">${attentionPanel(attention)}</div>
    <details class="homemore"${homeMore ? " open" : ""}><summary>More about ${esc(all ? "every portfolio" : pf.title)} <small>${all ? "the projects" : "the standard, the projects, what they share"}, the last meeting</small></summary><div class="cols">${!all && pf.id === "project-office-construction" ? `<section class="panel"><h2>The standard</h2>${scopeFigure()}<p class="small">Every compound starts from one model in Xtrůd (${idlink("design-package-standard-compound")}), set to each site's crew, lot and lines. A requirement it fails at one site is fixed in the standard (${idlink("decision-05")}).</p><a class="more" href="../parametricIDE/#compound" target="xtrud">The standard in Xtrůd →</a></section>` : ""}</div>
    <div class="cols">${(all ? db.portfolios : [pf]).map(x => projectsPanel(db.projects.filter(p => p.portfolio === x.id), all ? x.title : "Projects")).join("")}${!all ? sharedPanel(pf) : ""}${lastMeeting()}</div></details>`;
  scopeOn(host);
}

// ---------------------------------------------------------------- metrics: each number says where it comes from
// the body a requirement's source belongs to, for grouping
const bodyOf = s => /213\/91/.test(s) ? "Construction regulation (OHSA)" : /1101/.test(s) ? "First aid (WSIA)" : /OBC/.test(s) ? "Building Code" : /AODA/.test(s) ? "Accessibility (AODA)" : /Fire Code/.test(s) ? "Fire Code" : /OESC/.test(s) ? "Electrical Safety Code" : /SS-04/.test(s) ? "Owner's site standard" : /[Gg]eotech/.test(s) ? "Geotechnical report" : /[Zz]oning/.test(s) ? "Zoning" : /green/i.test(s) ? "Green standard" : /SS-04/.test(s) ? "Company site standard" : /security/i.test(s) ? "Owner's security standard" : s;
const svgLine = (series, { w = 520, h = 170, yfmt = v => v, labels = [] } = {}) => {
  const all = series.flatMap(s => s.pts.map(p => p[1])), max = Math.max(...all) * 1.08, n = series[0].pts.length, x = i => 46 + i * (w - 180) / Math.max(1, n - 1), y = v => h - 24 - v / max * (h - 40);
  return `<svg viewBox="0 0 ${w} ${h}" class="chart" role="img" aria-label="${esc(series.map(s => s.name).join(", "))}">${[0, 0.5, 1].map(f => `<line x1="40" x2="${w - 10}" y1="${y(max * f / 1.08)}" y2="${y(max * f / 1.08)}" class="grid"/><text x="34" y="${y(max * f / 1.08) + 4}" class="ax" text-anchor="end">${yfmt(max * f / 1.08)}</text>`).join("")}
    ${(() => { const ends = series.map((s, k) => [k, y(s.pts[n - 1][1])]).sort((a, b) => a[1] - b[1]); for (let j = 1; j < ends.length; j++) ends[j][1] = Math.max(ends[j][1], ends[j - 1][1] + 15); const at = Object.fromEntries(ends);   // end labels, spaced so they never sit on each other
      return series.map((s, k) => `<polyline class="ln ${s.cls}" points="${s.pts.map((p, i) => `${x(i)},${y(p[1])}`).join(" ")}"/>${s.pts.map((p, i) => `<circle class="dot ${s.cls}" cx="${x(i)}" cy="${y(p[1])}" r="3.5"><title>${esc(s.name)} ${esc(p[0])}: ${yfmt(p[1])}</title></circle>`).join("")}<text class="lab ${s.cls}" x="${x(n - 1) + 8}" y="${at[k] + 4}">${esc(s.name)} ${yfmt(s.pts[n - 1][1])}</text>`).join(""); })()}
    ${series[0].pts.map((p, i) => `<text x="${x(i)}" y="${h - 6}" class="ax" text-anchor="middle">${esc(labels[i] || p[0])}</text>`).join("")}</svg>`;
};
const bars = (rows, { fmt = v => v, max } = {}) => { const m = max || Math.max(1, ...rows.map(r => r[1])); return `<div class="hbars">${rows.map(([l, v, cls, href, said]) => `<a class="hb" ${href ? `href="${href}"` : ""} title="${esc(l)}"><span>${esc(l)}</span><i class="${String(cls || "").replace(/\bgood\b/, "")}" style="width:${Math.max(1, v / m * 100)}%"></i><b>${esc(said != null ? said : fmt(v))}</b></a>`).join("")}</div>`; };
// earned value for what's in view: the project's own, or its projects' added month by month
function evmInView() {
  const by = {}; for (const p of countable(inView())) for (const [m, pv, ev, ac] of D.evm[p.id] || []) { const x = by[m] = by[m] || [m, 0, 0, 0]; x[1] += pv; x[2] += ev; x[3] += ac; }
  return Object.values(by).sort((a, b) => a[0].localeCompare(b[0]));
}
export function metrics(host) {
  const ev = evmInView(), last = ev[ev.length - 1], cpi = last ? last[2] / last[3] : null, spi = last ? last[2] / last[1] : null;
  const ppc = inView().flatMap(p => D.ppc[p.id] || []), rfis = db.rfis.filter(inProject), openR = rfis.filter(r => r.status === "Open");
  const reqs = db.requirements.filter(inProject).filter(r => !/^need-/.test(r.id) && !/^standard-requirement-/.test(r.id)), met = reqs.filter(r => r.status === "Met").length;
  const iwps = db.wbs.filter(inProject).filter(w => w.type === "IWP"), ready = iwps.filter(w => !/Constrained|Planned/.test(w.status)).length;
  const saf = db.safety.filter(inProject), act = db.actions.filter(inProject), done = act.filter(a => a.status === "Done").length, name = P() ? P().title : ctx.project === "ALL" ? "every project" : db.portfolios.find(x => x.id === ctx.project).title;
  host.innerHTML = header(appById.metrics) + tiles([
    ["Cost performance (CPI)", cpi ? cpi.toFixed(2) : "—", last ? `earned ${short$(last[2])} for ${short$(last[3])} spent` : "no earned value yet", null, !cpi ? "" : cpi < 0.95 ? "bad" : cpi < 1 ? "warn" : "good"],
    ["Schedule performance (SPI)", spi ? spi.toFixed(2) : "—", last ? `earned ${short$(last[2])} of ${short$(last[1])} planned` : "", null, !spi ? "" : spi < 0.95 ? "bad" : spi < 1 ? "warn" : "good"],
    ["Plan kept (PPC)", ppc.length ? Math.round(ppc[ppc.length - 1][1] * 100) + "%" : "—", ppc.length ? "last week's commitments done" : "no pull plan in view", null, !ppc.length ? "" : ppc[ppc.length - 1][1] >= 0.8 ? "good" : "warn"],
    ["Requirements met", `${met} of ${reqs.length}`, `${reqs.filter(r => r.status === "Not met").length} not met`, null, met === reqs.length ? "good" : "warn"],
    ["Work packages ready", `${ready} of ${iwps.length}`, "installation packages with constraints cleared", null, !iwps.length ? "" : ready / iwps.length >= 0.7 ? "good" : "warn"]]) +
    `<div class="cols"><section class="panel wide"><h2>Earned value, ${esc(name)}</h2><p class="small mut">Cumulative. Earned below planned is behind; actual above earned is over cost.</p>${ev.length > 1 ? svgLine([{ name: "Planned", cls: "s1", pts: ev.map(e => [e[0], e[1]]) }, { name: "Earned", cls: "s2", pts: ev.map(e => [e[0], e[2]]) }, { name: "Actual", cls: "s3", pts: ev.map(e => [e[0], e[3]]) }], { w: 640, h: 220, yfmt: short$, labels: ev.map(e => fmonth(e[0])) }) : `<p class="mut">Not enough months of earned value in view yet.</p>`}</section>
      <section class="panel"><h2>Plan kept, week by week</h2><p class="small mut">Percent plan complete from TaskIAP Interactive Planning. 80% is the mark.</p>${ppc.length ? bars(ppc.map(([w, v]) => ["Week of " + dshort(w), Math.round(v * 100), v >= 0.8 ? "good" : "warn"]), { fmt: v => v + "%", max: 100 }) : `<p class="mut">No pull plan for what's in view. Riverside Tower's site offices have one.</p>`}</section></div>
    <div class="cols"><section class="panel"><h2>RFIs by age</h2><p class="small mut">Open, days since raised.</p>${openR.length ? bars(openR.sort((a, b) => day(a.on) - day(b.on)).map(r => [r.id + " " + r.title, today - day(r.on), late(r) ? "bad" : "", "#/rfi/" + r.id]), { fmt: v => v + " d" }) : `<p class="mut">No open RFIs.</p>`}<a class="more" href="#/rfi">The RFIs →</a></section>
      <section class="panel"><h2>Requirements by source</h2>${bars(Object.entries(reqs.reduce((o, r) => { const k = bodyOf(r.source); (o[k] = o[k] || [0, 0])[0]++; if (r.status === "Met") o[k][1]++; return o; }, {})).map(([k, [n, m]]) => [k, m / n * 100, m === n ? "good" : "warn", "#/requirements", `${m} of ${n}`]), { fmt: v => Math.round(v) + "%", max: 100 })}<a class="more" href="#/requirements">The requirements →</a></section>
      <section class="panel"><h2>Safety: the leading indicators first</h2>${bars(["Observation", "Near miss", "First aid", "Medical aid", "Lost time"].map(k => [k, saf.filter(s => s.kind === k).length, /Observation|Near/.test(k) ? "good" : "bad", "#/safety"]))}<p class="small mut">Many observations and few injuries is the shape you want.</p></section></div>
    <div class="cols"><section class="panel"><h2>Actions</h2>${bars([["Open, on time", act.filter(a => a.status === "Open" && !late(a)).length, ""], ["Open, overdue", act.filter(late).length, "bad"], ["Done", done, "good"]].map(r => [...r, "#/actions"]))}</section>
      <section class="panel"><h2>Commitments against budget</h2>${bars(db.commitments.filter(inProject).filter(c => c.budget < 1e6 && c.value).map(c => [c.id + " " + c.title, c.value / c.budget * 100, c.value > c.budget ? "bad" : "", "#/commitments/" + c.id]), { fmt: v => Math.round(v) + "%", max: 120 })}<p class="small mut">Committed as a share of each budget line (the smaller ones; the big ones are on the Commitments page).</p></section>
      <section class="panel"><h2>Risk exposure by project</h2>${bars(inView().map(p => [p.id + " " + p.title, db.risks.filter(r => r.project === p.id && r.status !== "Closed").reduce((t, r) => t + r.cost * r.p / 5, 0), "", "#/risks"]).concat(db.portfolios.filter(x => ctx.project === "ALL" || x.id === portfolioOf(ctx.project)).map(x => [`${x.id}: shared by the portfolio`, db.risks.filter(r => r.project === x.id && r.status !== "Closed").reduce((t, r) => t + r.cost * r.p / 5, 0), "", "#/risks"])).filter(r => r[1] > 0), { fmt: short$ })}</section></div>`;
}
// experimental: a 3D chart of numbers in view, made in Xtrůd
export function charts3d(host) {
  host.innerHTML = header(appById.charts3d) + `<section class="panel wide c3"><h2>Make a chart</h2>
      <p class="small mut">Pick some numbers from what's in view. Xtrůd builds them as a model, one part for each bar, and renders a picture of it. The table under the picture is the exact data; the picture is for looking, not for reading values off.</p>
      <div class="toolbar"><select data-c3="set" aria-label="Numbers to chart">${Object.entries(C3.DATASETS).map(([k, d]) => `<option value="${k}"${k === c3.set ? " selected" : ""}>${esc(d.label)}</option>`).join("")}</select><button class="btn main" data-c3="make">Make the picture</button><span class="count" data-c3="said"></span></div>
      <div data-c3="out"></div></section>`;
  host.onclick = async e => { const b = e.target.closest('[data-c3="make"]'), o = e.target.closest('[data-c3="open"]'); if (o) { C3.openInXtrud(c3.code); return; } if (!b) return;
    c3.set = host.querySelector('[data-c3="set"]').value; const t = C3.DATASETS[c3.set].make(), said = host.querySelector('[data-c3="said"]'), out = host.querySelector('[data-c3="out"]');
    if (!t.rows.length || !t.cols.length) { out.innerHTML = `<p class="mut">Nothing to chart for what's in view.</p>`; return; }
    c3.code = C3.sprout(t); b.disabled = true; out.innerHTML = "";
    const dark = document.documentElement.dataset.theme === "dark" || (!document.documentElement.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches);
    try { const cb = C3.chartBoxes(t), url = await C3.picture(c3.code, { dark, said: s => { said.textContent = s; }, boxes: cb.boxes, labels: cb.labels }); said.textContent = "";
      const fmt = v => t.money ? short$(v) : String(v);
      out.innerHTML = `<figure class="c3fig"><img src="${url}" alt="3D bar chart of ${esc(t.title.toLowerCase())}: ${esc(t.rows.map(r => r.label).join(", "))} across ${esc(t.cols.join(", "))}. The exact values are in the table below."><figcaption><b>${esc(t.title)}</b> · ${t.cols.length > 1 ? `each row runs from ${esc(t.cols[0])} at the back left to ${esc(t.cols[t.cols.length - 1])} at the front right` : esc(t.cols[0])} · ${t.rows.length > 1 ? "rows, nearest first:" : ""} ${t.rows.map(r => `<span class="key"><i style="background:${r.colour}"></i>${esc(r.label)}</span>`).join(" ")}</figcaption></figure>
        <p class="row"><a class="btn" href="${url}" download="taskiap-3d-${c3.set}.png">Save the picture</a> <button class="btn" data-c3="open">Open the chart's model in Xtrůd</button></p>
        <div class="tablewrap"><table class="reg"><thead><tr><th></th>${t.cols.map(c => `<th class="n">${esc(c)}</th>`).join("")}</tr></thead><tbody>${t.rows.map(r => `<tr><td><span class="key"><i style="background:${r.colour}"></i>${esc(r.label)}</span></td>${r.values.map(v => `<td class="n">${fmt(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    } catch (er) { said.textContent = ""; out.innerHTML = `<p class="mut">${esc(er.message || er)}</p>`; }
    b.disabled = false; };
}

// ---------------------------------------------------------------- the portfolio schedule: every project, one timeline
const PCOL = ["#5b6cff", "#7c3aed", "#0d9488", "#d97706", "#db2777", "#0891b2", "#65a30d", "#9333ea", "#e11d48", "#475569", "#a16207"];   // a project's colour in the crew chart
export function portfolio(host, openId) {
  const cur = P(), ps = cur ? db.projects.filter(p => p.portfolio === cur.portfolio) : inView(), t0 = day("2025-07-01"), t1 = day("2035-01-01"), W = 1000, x = d => (day(d) - t0) / (t1 - t0) * W, years = Array.from({ length: 9 }, (_, i) => 2026 + i);
  const groups = db.portfolios.map(pf => [pf, ps.filter(p => p.portfolio === pf.id)]).filter(g => g[1].length), rows = groups.flatMap(([pf, list]) => [{ pf }, ...list.map(p => ({ p }))]), H = rows.length * 40 + 34;
  const hc = Object.fromEntries(Object.entries(D.headcount).filter(([k]) => ps.some(p => p.id === k))), months = D.headcountMonths, top = Math.max(1, ...months.map((_, i) => Object.values(hc).reduce((t, a) => t + a[i], 0))), col = k => PCOL[db.projects.findIndex(p => p.id === k) % PCOL.length];
  host.innerHTML = header(appById.portfolio) +
    tiles([["Projects", String(ps.length), groups.map(([pf, l]) => `${l.length} in ${pf.title}`).join(", ")], ["Budget", short$(countable(ps).reduce((t, p) => t + p.budget, 0)), "approved"], ["Forecast", short$(countable(ps).reduce((t, p) => t + p.forecast, 0)), "at completion"], ["At risk", String(ps.filter(p => p.health === "bad").length), ps.filter(p => p.health === "bad").map(p => p.title).join(", ") || "none", null, ps.some(p => p.health === "bad") ? "bad" : "good"]]) +
    `<section class="panel wide"><h2>The timeline</h2><p class="small mut">Bars from start to finish, grouped by portfolio; diamonds are milestones (filled when done). The line is today. Click a project for its record.</p>
    <div class="gantt"><svg viewBox="-285 0 ${W + 295} ${H}" role="img" aria-label="Portfolio schedule">
      ${years.map(y => `<line x1="${x(y + "-01-01")}" x2="${x(y + "-01-01")}" y1="18" y2="${H - 8}" class="grid"/><text x="${x(y + "-01-01") + 4}" y="12" class="ax">${y}</text>`).join("")}
      <line x1="${x(D.TODAY)}" x2="${x(D.TODAY)}" y1="14" y2="${H - 4}" class="today"/>
      ${rows.map((row, i) => { const yy = 24 + i * 40; if (row.pf) return `<a href="#/portfolio/${row.pf.id}"><text x="-278" y="${yy + 16}" class="pg">${esc(row.pf.title)}</text></a>`; const p = row.p; return `<a href="#/portfolio/${p.id}"><text x="-8" y="${yy + 14}" text-anchor="end" class="pl${cur && cur.id === p.id ? " cur" : ""}"><tspan font-weight="700">${esc(p.id)}</tspan> ${esc(p.title.length > 34 ? p.title.slice(0, 33) + "…" : p.title)}</text>
        <rect x="${x(p.start)}" y="${yy}" width="${Math.max(3, x(p.finish) - x(p.start))}" height="20" rx="5" class="pb ${p.health}${cur && cur.id === p.id ? " cur" : ""}"><title>${esc(p.title)}: ${dshort(p.start)} to ${dshort(p.finish)}</title></rect></a>
        ${db.milestones.filter(m => m.project === p.id).map(m => `<a href="#/portfolio/${m.id}"><path d="M${x(m.date)} ${yy + 2} l8 8 l-8 8 l-8 -8z" class="ms${m.done ? " done" : ""}"><title>${esc(m.title)}: ${dlong(m.date)}</title></path></a>`).join("")}`; }).join("")}
    </svg></div></section>
    <div class="cols"><section class="panel wide"><h2>People on site</h2><p class="small mut">Two-monthly peaks by project. Where the bars stack highest, the projects compete for crews.</p>
      <div class="stack">${months.map((m, i) => `<div class="sc"><div class="scb">${Object.keys(hc).map(k => hc[k][i] ? `<i style="background:${col(k)};height:${hc[k][i] / top * 150}px" title="${k}: ${hc[k][i]}"></i>` : "").join("")}</div><small>${fmonth(m)}</small></div>`).join("")}</div>
      <p class="legend">${Object.keys(hc).map(k => `<span><i style="background:${col(k)}"></i>${esc(k)}</span>`).join("")}</p></section>
      <section class="panel"><h2>Projects</h2><table class="reg"><thead><tr><th>Project</th><th class="n">Forecast vs budget</th><th>Phase</th></tr></thead><tbody>${ps.map(p => `<tr><td><a href="#/portfolio/${p.id}"><b>${esc(p.id)}</b> ${esc(p.title)}</a></td><td class="n ${p.forecast > p.budget ? "late" : ""}">${p.forecast > p.budget ? "+" : "−"}${((Math.abs(p.forecast - p.budget)) / p.budget * 100).toFixed(1)}%</td><td>${esc(p.phase)}</td></tr>`).join("")}</tbody></table>
      <p class="small mut">Look at one portfolio or project with the selector at the top.</p></section></div>`;
}

// ---------------------------------------------------------------- the WBS, down through Advanced Work Packaging
const LEVEL_NOTE = { Project: "the whole job", WBS: "an element of the work", CWA: "construction work area: a piece of the site", CWP: "construction work package: one discipline's scope in one area", EWP: "engineering work package: the design a CWP needs", PWP: "procurement work package: the materials a CWP needs", IWP: "installation work package: one crew's week or two, released when its constraints are clear" };
const LEVEL_NAME = { Project: "Project", WBS: "Element", CWA: "Work area", CWP: "Construction package", EWP: "Engineering package", PWP: "Procurement package", IWP: "Installation package" };
const openNodes = new Set(["riverside-tower-site-offices", "riverside-tower-site-offices.1", "construction-work-area-00", "northshore-office-campus", "riverside-tower"]);
export function wbsView(host) {
  const nodes = db.wbs.filter(inProject), kids = id => nodes.filter(n => n.parent === id).sort((a, b) => (a.seq || 99) - (b.seq || 99) || a.id.localeCompare(b.id));
  const iwps = nodes.filter(n => n.type === "IWP"), app = appById.wbs;
  const row = (n, depth) => { const k = kids(n.id), open = openNodes.has(n.id), acts = db.activities.filter(a => a.wbs === n.id);
    return `<tr data-id="${esc(n.id)}" class="lv-${n.type}"><td style="padding-left:${10 + depth * 20}px">${k.length ? `<button class="tw" data-tw="${esc(n.id)}" aria-expanded="${open}" aria-label="${open ? "Fold" : "Open"} ${esc(n.id)}">${open ? "▾" : "▸"}</button>` : `<span class="tw"></span>`}<span class="lvl t-${n.type}" title="${esc(LEVEL_NOTE[n.type] || "")}">${esc(LEVEL_NAME[n.type] || n.type)}</span> <b>${esc(n.name)}</b> <small class="mut">${esc(n.id)}</small></td><td>${esc(n.discipline || "")}</td><td>${esc(n.owner || "")}</td><td class="n">${n.budget ? short$(n.budget) : ""}</td><td>${pill(app, n)}</td><td>${acts.map(a => chip(a.id, { title: false })).join(" ")}</td></tr>` + (open ? k.map(c => row(c, depth + 1)).join("") : ""); };
  host.innerHTML = header(app, `<div class="headbtns"><button class="btn" data-planit="" data-kind="awp">Plan the packages with the crews</button></div>`) + tiles([["Work areas", String(nodes.filter(n => n.type === "CWA").length), "in path-of-construction order"], ["Construction packages", String(nodes.filter(n => n.type === "CWP").length), ""], ["Installation packages", String(iwps.length), `${iwps.filter(n => n.status === "Constrained").length} constrained`, null, iwps.some(n => n.status === "Constrained") ? "warn" : "good"], ["Budget", short$(nodes.filter(n => n.type === "Project").reduce((t, n) => t + (n.budget || 0), 0)), "at level 1"]]) +
    `<details class="panel howto"><summary><b>How this breakdown works</b> <span class="small mut">the WBS, and Advanced Work Packaging under it</span></summary><p>Level 1 is the project; level 2 its elements of work, grouped as UniFormat II groups the building. Under them, Advanced Work Packaging splits the site into <b>construction work areas</b> (CWA), built in the order the <b>path of construction</b> sets. Each area holds <b>construction work packages</b> (CWP), one discipline's scope there, fed by <b>engineering</b> (EWP) and <b>procurement</b> (PWP) work packages. Crews build from <b>installation work packages</b> (IWP), a week or two each, released to the field only when every constraint (design, materials, permits, access) is cleared.</p></details>
    <div class="toolbar"><button class="btn" data-all="open">Open all</button><button class="btn" data-all="fold">Fold all</button><span class="count">${nodes.length} elements</span></div>
    <div class="tablewrap"><table class="reg tree"><thead><tr><th>Element</th><th>Discipline</th><th>Owner</th><th class="n">Budget</th><th>Status</th><th>Activities</th></tr></thead><tbody>${nodes.filter(n => !n.parent || !nodes.some(m => m.id === n.parent)).map(n => row(n, 0)).join("")}</tbody></table></div>`;
  host.onclick = e => { const t = e.target.closest("[data-tw]"); if (t) { const id = t.dataset.tw; openNodes.has(id) ? openNodes.delete(id) : openNodes.add(id); wbsView(host); return; }
    const a = e.target.closest("[data-all]"); if (a) { if (a.dataset.all === "open") nodes.forEach(n => openNodes.add(n.id)); else openNodes.clear(); wbsView(host); return; }
    const r = e.target.closest("tr[data-id]"); if (r && !e.target.closest("a")) location.hash = "#/wbs/" + encodeURIComponent(r.dataset.id); };
}

// ---------------------------------------------------------------- the model in six dimensions
// 3D the component, 4D the work that installs it, 5D what it costs, and 6D everything else the project knows about it:
// its requirements, RFIs, risks, actions, commitments, changes. Xtrůd is the model; this is the rest of the project.
const SIXD = ["requirements", "rfi", "risks", "actions", "commitments", "changes", "submittals", "issues", "inventory"];
export const sixD = id => [...(backlinks.get(id) || [])].filter(l => SIXD.includes((index.get(l) || {}).app));
const flagged = l => { const x = rec(l); return x && /Not met|Open|Late|On hold|Pending/.test(statusOf(appOf(l), x.r)); };
export function scopeFigure(big) { return `<a class="scope${big ? " big" : ""}" href="#/model" title="The scope: the site offices as Xtrůd models them"><img src="scope.jpg" alt="The site offices for Riverside Tower, as Xtrůd models them: two stacked office trailers, a washroom trailer, toilets, a stair and ramp, hoarding, a crane and the overhead line"></a>`; }
// what kind of thing a component is, in words (IFC's class names are for software)
const IFC_WORDS = { IfcSlab: "Slab", IfcFooting: "Footing", IfcStair: "Stair", IfcRamp: "Ramp", IfcRailing: "Railing", IfcDoor: "Door", IfcWindow: "Window", IfcTank: "Tank", IfcSanitaryTerminal: "Toilet fixture", IfcBuildingElementProxy: "Building element" };
export const ifcName = s => IFC_WORDS[s] || String(s || "").replace(/^Ifc/, "").replace(/([a-z])([A-Z])/g, "$1 $2");
export function model(host) {
  const ids = new Set(inView().flatMap(p => [p.id, ...db.projects.filter(q => q.host === p.id).map(q => q.id)])), cs = db.components.filter(c => ids.has(c.project)), total = cs.reduce((t, c) => t + c.cost, 0), all = cs.flatMap(c => sixD(c.id)), open = new Set(all.filter(flagged));
  if (!cs.length) { host.innerHTML = header(appById.model) + `<section class="panel"><h2>No model for what's in view</h2><p>The demo's model is Riverside Tower's site offices, the first compound built to the standard. Other projects are planned from the same standard but aren't modelled yet.</p><p class="row"><button class="btn main" data-scope="riverside-tower-site-offices">Look at riverside-tower-site-offices</button> <a class="btn" href="../parametricIDE/#compound" target="xtrud">The standard in Xtrůd</a></p></section>`; scopeOn(host); return; }
  host.innerHTML = header(appById.model, `<div class="headbtns"><a class="btn main" href="../parametricIDE/#compound" target="xtrud">Open the model in Xtrůd</a><a class="btn" href="#" data-planit="">Plan it in TaskIAP Interactive Planning</a><a class="btn" href="../6d.html" target="_blank">What 6D means</a></div>`) +
    `<div class="scoperow">${scopeFigure(true)}${tiles([["3D: the model", `${cs.length} components`, "the site offices, in Xtrůd"], ["4D: time", `${new Set(cs.map(c => c.activity).filter(Boolean)).size} activities`, "that install them"], ["5D: cost", money(total), "measured off the model"], ["6D: the rest of the project", `${new Set(all).size} records`, `${open.size} need attention`, null, open.size ? "warn" : "good"]])}</div>
    <div class="tablewrap"><table class="reg six"><thead><tr><th>Component</th><th>3D</th><th>4D: installed by</th><th class="n">5D: cost</th><th>6D: requirements, RFIs, risks, actions…</th><th></th></tr></thead><tbody>
    ${cs.map(c => { const a = c.activity && rec(c.activity), links = sixD(c.id); return `<tr data-id="${esc(c.id)}"><td><b>${esc(c.part)}</b></td><td>${esc(ifcName(c.ifc))}</td><td>${a ? `${chip(c.activity, { title: false })} <small>${dshort(a.r.start)}</small>` : "—"}</td><td class="n">${c.cost ? money(c.cost) : "—"}</td>
      <td>${links.map(l => `<a class="mini${flagged(l) ? " bad" : ""}" href="#/${appOf(l).id}/${encodeURIComponent(l)}" title="${esc(l)}: ${esc(titleOf(rec(l).r))}">${esc(l)}</a>`).join("") || `<span class="mut small">nothing yet</span>`}</td><td><button class="btn small" data-show="${esc(c.name)}">Show</button></td></tr>`; }).join("")}</tbody></table></div>`;
  host.onclick = e => { const s = e.target.closest("[data-show]"); if (s) { showInModel([s.dataset.show]); return; }
    const r = e.target.closest("tr[data-id]"); if (r && !e.target.closest("a, button")) location.hash = "#/model/" + encodeURIComponent(r.dataset.id); };
}
