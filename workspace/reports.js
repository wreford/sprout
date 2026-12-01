// Reports: documents written from the records in view, the way a project manager would write them on a Friday: what
// stands, what needs a decision, what's coming. Each is worked out fresh from the data; print it, save it as a PDF from
// the print dialog, download it as a web page, or copy its text into an email.
import { db, esc, money, short$, dshort, dlong, fmonth, ctx, inProject, rec, titleOf, appById, late, day, today, statusOf, isPortfolio, people, linksOf, columnsOf, show, toast } from "./core.js";
import * as D from "./data.js";
import * as C3 from "./chart3d.js";
import { plan, slip, waitingOn } from "./schedule.js";
import * as FC from "./forecast.js";

const TYPES = {
  status: { label: "Status report", note: "where the project stands: the schedule first, then cost, what needs attention, risks, actions, decisions",
    sections: [["summary", "Summary"], ["schedule", "Schedule"], ["cost", "Cost"], ["attention", "Needs attention"], ["requirements", "Requirements not met"], ["risks", "Top risks"], ["actions", "Actions"], ["decisions", "Decisions and changes"], ["picture", "3D picture of people on site (experimental)"]] },
  portfolio: { label: "Portfolio summary", note: "every project in view on one page, and what the portfolio shares",
    sections: [["summary", "Summary"], ["projects", "Projects"], ["shared", "Shared by the portfolio"], ["risks", "Top risks"], ["attention", "Needs attention"]] },
  lookahead: { label: "Three-week look-ahead", note: "what starts, finishes and falls due in the next three weeks, week by week", sections: [["weeks", "Week by week"], ["constraints", "Constrained work packages"]] },
  requirements: { label: "Requirements compliance", note: "met, open and not met, by source, with what's being done about each", sections: [["summary", "Summary"], ["bysource", "By source"], ["notmet", "Not met"], ["open", "Still to verify"], ["library", "The standard requirements being revised"]] },
  risks: { label: "Risk report", note: "open risks by exposure, with their responses", sections: [["summary", "Summary"], ["register", "Open risks"], ["closed", "Closed lately"]] },
  actions: { label: "Actions by owner", note: "everyone's open actions, overdue first", sections: [["byowner", "By owner"], ["done", "Done lately"]] },
  forecast: { label: "Forecast and the cost of not acting", note: "each project's finish and cost as a range (FMC), what moved it, the work running hot, and what waiting on open items costs a day",
    sections: [["summary", "The forecast"], ["moves", "What moved it"], ["hot", "Running hot"], ["waiting", "The cost of not acting"], ["basis", "What it rests on"]] },
  register: { label: "Any list, as a table", note: "a register in view, with the columns its list shows", sections: [] },
};
const state = { type: "status", off: new Set(["picture"]), app: "rfi", title: "", by: "" };
const inScope = () => { const c = ctx.project; return c === "ALL" ? db.projects : isPortfolio(c) ? db.projects.filter(p => p.portfolio === c) : db.projects.filter(p => p.id === c); };
const scopeName = () => { const c = ctx.project; return c === "ALL" ? "Every portfolio" : isPortfolio(c) ? db.portfolios.find(p => p.id === c).title : db.projects.find(p => p.id === c).title; };
const mine = k => db[k].filter(inProject);
const link = id => { const x = rec(id); return x ? `<a href="#/${x.app}/${encodeURIComponent(id)}">${esc(id)}</a>` : esc(id); };
const table = (head, rows, num = []) => rows.length ? `<table><thead><tr>${head.map((h, i) => `<th${num.includes(i) ? ' class="n"' : ""}>${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${num.includes(i) ? ' class="n"' : ""}>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>` : `<p class="none">None.</p>`;
const plural = (n, w, ws = w + "s") => `${n} ${n === 1 ? w : ws}`;
const pct = (a, b) => (a >= b ? "+" : "−") + (Math.abs(a - b) / b * 100).toFixed(1) + "%";
const exposure = r => r.cost * r.p / 5;
const countable = ps => ps.filter(p => !p.host || !ps.some(q => q.id === p.host));

function attention() {
  return [
    ...mine("requirements").filter(r => r.status === "Not met" && !/^need-/.test(r.id)).map(r => [r, `not met: needs ${r.need}, the design has ${r.have}`]),
    ...mine("actions").filter(late).map(r => [r, `${r.owner}, ${today - day(r.due)} days late`]),
    ...mine("rfis").filter(late).map(r => [r, `answer was needed ${dshort(r.due)}`]),
    ...mine("risks").filter(r => r.status !== "Closed" && r.p * r.i >= 15).map(r => [r, `likelihood ${r.p} × impact ${r.i}`]),
    ...mine("wbs").filter(w => w.type === "IWP" && w.status === "Constrained").map(r => [r, r.notes || "constraints open"]),
  ];
}
function evm(ps) { const by = {}; for (const p of countable(ps)) for (const [m, pv, ev, ac] of D.evm[p.id] || []) { const x = by[m] = by[m] || [m, 0, 0, 0]; x[1] += pv; x[2] += ev; x[3] += ac; } const rows = Object.values(by).sort((a, b) => a[0].localeCompare(b[0])); return rows[rows.length - 1]; }

// each report, as HTML for the page
const WRITE = {
  async status(on) {
    const ps = inScope(), cs = countable(ps), budget = cs.reduce((t, p) => t + p.budget, 0), forecast = cs.reduce((t, p) => t + p.forecast, 0), att = attention(), last = evm(ps);
    const acts = mine("actions"), open = acts.filter(a => a.status === "Open"), overdue = open.filter(late), reqs = mine("requirements").filter(r => !/^(need|standard-requirement)-/.test(r.id)), notMet = reqs.filter(r => r.status === "Not met");
    const risks = mine("risks").filter(r => r.status !== "Closed").sort((a, b) => exposure(b) - exposure(a)), soon = mine("activities").filter(a => day(a.finish) >= today && day(a.start) <= today + 14).sort((a, b) => a.start.localeCompare(b.start));
    const ms = db.milestones.filter(m => ps.some(p => p.id === m.project) && !m.done && day(m.date) >= today).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 6);
    let h = "";
    if (on.has("summary")) h += `<h2>Summary</h2><p>${esc(ps.length === 1 ? ps[0].title : scopeName())} is forecast at ${money(forecast)} against a budget of ${money(budget)} (${pct(forecast, budget)}).${last ? ` Earned value to the end of ${fmonth(last[0])}: cost performance ${(last[2] / last[3]).toFixed(2)}, schedule performance ${(last[2] / last[1]).toFixed(2)}.` : ""} ${plural(att.length, "item needs", "items need")} attention${notMet.length ? `, including ${plural(notMet.length, "requirement")} not met as designed` : ""}${overdue.length ? ` and ${plural(overdue.length, "overdue action")}` : ""}.${ms[0] ? ` The next milestone is ${esc(ms[0].title.toLowerCase())} on ${dlong(ms[0].date)}.` : ""}</p>${ps.length === 1 && ps[0].summary ? `<p>${esc(ps[0].summary)}</p>` : ""}`;
    if (on.has("schedule")) { const P = plan(ps), fs = P.finishSlip;
      h += `<h2>Schedule</h2><p>The plan finishes on ${P.last ? dlong(P.last.finish) : "—"}, ${fs > 0 ? `<b class="late">${fs} days later than the baseline</b>` : fs < 0 ? `${-fs} days ahead of the baseline` : "on the baseline"}. ${P.slipping.length ? `${plural(P.slipping.length, "activity is", "activities are")} later than baselined` : "Nothing is later than baselined"}; ${P.held.length ? `<b class="late">${plural(P.held.length, "activity", "activities")} starting in the next three weeks ${P.held.length === 1 ? "is" : "are"} waiting on something</b>` : "nothing starting in the next three weeks is held up"}.</p>
        ${P.held.length ? `<h3>Held up</h3>${table(["Activity", "Starts", "Waiting on"], P.held.map(a => [`${link(a.id)} ${esc(a.name)}`, dshort(a.start), waitingOn(a.id).map(link).join(", ")]))}` : ""}
        ${P.slipping.length ? `<h3>Later than the baseline</h3>${table(["Activity", "Baseline finish", "Forecast finish", "Later by"], P.slipping.map(a => [`${link(a.id)} ${esc(a.name)}`, dshort(a.bfinish), dshort(a.finish), `${slip(a)} days`]), [3])}` : ""}`; }
    if (on.has("schedule")) h += `<h3>The next two weeks</h3>${table(["Activity", "Starts", "Finishes", "Owner", ""], soon.map(a => [`${link(a.id)} ${esc(a.name)}`, dshort(a.start), dshort(a.finish), esc(a.owner || ""), a.critical ? "critical" : ""]))}<h3>Milestones ahead</h3>${table(["Milestone", "Project", "Date"], ms.map(m => [esc(m.title), esc((db.projects.find(p => p.id === m.project) || {}).title || ""), dshort(m.date)]))}`;
    if (on.has("cost")) h += `<h2>Cost</h2>${table(["Project", "Budget", "Forecast", "Variance", "Committed"], ps.map(p => { const com = db.commitments.filter(c => c.project === p.id && !/Master agreement|Standing offer/.test(c.kind)).reduce((t, c) => t + (c.value || 0), 0); return [`${esc(p.title)}${p.host && ps.some(q => q.id === p.host) ? " <small>(in its host's budget)</small>" : ""}`, short$(p.budget), short$(p.forecast), pct(p.forecast, p.budget), short$(com)]; }), [1, 2, 3, 4])}`;
    if (on.has("attention")) h += `<h2>Needs attention</h2>${table(["Record", "Why"], att.map(([r, why]) => [`${link(r.id)} ${esc(titleOf(r))}`, esc(why)]))}`;
    if (on.has("requirements")) h += `<h2>Requirements not met</h2><p>${reqs.filter(r => r.status === "Met").length} of ${reqs.length} met; ${plural(notMet.length, "is", "are")} not met as designed. None is changed in the design without a decision.</p>${table(["Requirement", "Source", "Needs", "Has", "Being done"], notMet.map(r => [`${link(r.id)} ${esc(r.title)}`, esc(r.source), esc(r.need || ""), esc(r.have || ""), [...(linksOf(r))].filter(i => /^action-/.test(i)).map(link).join(", ") || "<b>no action yet</b>"]))}`;
    if (on.has("risks")) h += `<h2>Top risks</h2>${table(["Risk", "Owner", "Likelihood × impact", "Exposure", "Response"], risks.slice(0, 6).map(r => [`${link(r.id)} ${esc(r.title)}`, esc(r.owner), `${r.p} × ${r.i}`, short$(exposure(r)), esc(r.response || "")]), [3])}`;
    if (on.has("actions")) h += `<h2>Actions</h2><p>${plural(open.length, "open action")}, ${overdue.length} overdue.</p>${table(["Action", "Owner", "Due", ""], open.sort((a, b) => (a.due || "").localeCompare(b.due || "")).slice(0, 12).map(a => [`${link(a.id)} ${esc(a.title)}`, esc(a.owner), dshort(a.due), late(a) ? `<b class="late">${today - day(a.due)} days late</b>` : ""]))}`;
    if (on.has("decisions")) { const dec = mine("decisions").filter(d => day(d.on) >= today - 45).sort((a, b) => b.on.localeCompare(a.on)), chg = mine("changes").filter(c => /Pending|Draft/.test(c.status));
      h += `<h2>Decisions and changes</h2><h3>Decided in the last six weeks</h3>${table(["Decision", "By", "On", "Why"], dec.map(d => [`${link(d.id)} ${esc(d.title)}`, esc(d.by), dshort(d.on), esc(d.why || "")]))}<h3>Changes waiting</h3>${table(["Change", "Value", "Days", "Status"], chg.map(c => [`${link(c.id)} ${esc(c.title)}`, money(c.value), String(c.days || 0), esc(c.status)]), [1, 2])}`; }
    if (on.has("picture")) { const t = C3.DATASETS.people.make(); if (t.rows.length) { try { const cb = C3.chartBoxes(t), url = await C3.picture(C3.sprout(t), { boxes: cb.boxes, labels: cb.labels }); h += `<h2>People on site (experimental 3D picture, made in Xtrůd)</h2><img src="${url}" alt="3D bar chart of people on site by project and month"><p class="small">Rows, nearest first: ${t.rows.map(r => esc(r.label)).join(", ")}. Months from ${esc(t.cols[0])} to ${esc(t.cols[t.cols.length - 1])}.</p>`; } catch (e) { h += `<p class="none">The 3D picture couldn't be made: ${esc(e.message || e)}</p>`; } } }
    return h;
  },
  portfolio(on) {
    const ps = inScope(), cs = countable(ps), att = attention(), pfs = db.portfolios.filter(pf => ps.some(p => p.portfolio === pf.id));
    let h = "";
    if (on.has("summary")) h += `<h2>Summary</h2><p>${plural(ps.length, "project")}${pfs.length > 1 ? ` in ${pfs.length} portfolios` : ""}: ${plural(ps.filter(p => p.health === "good").length, "on track", "on track")}, ${ps.filter(p => p.health === "watch").length} to watch, ${ps.filter(p => p.health === "bad").length} at risk. Together they are forecast at ${short$(cs.reduce((t, p) => t + p.forecast, 0))} against ${short$(cs.reduce((t, p) => t + p.budget, 0))} approved${cs.length < ps.length ? " (site-office projects are counted in their hosts' budgets)" : ""}. ${plural(att.length, "item needs", "items need")} attention.</p>`;
    if (on.has("projects")) h += pfs.map(pf => `<h2>${esc(pf.title)}</h2>${table(["Project", "Phase", "Health", "Budget", "Forecast", "Variance", "Finish"], ps.filter(p => p.portfolio === pf.id).map(p => [`${link(p.id)}<br>${esc(p.title)}`, esc(p.phase), p.health === "good" ? "on track" : p.health === "bad" ? "<b class='late'>at risk</b>" : "watch", short$(p.budget), short$(p.forecast), pct(p.forecast, p.budget), dshort(p.finish)]), [3, 4, 5])}`).join("");
    if (on.has("shared")) for (const pf of pfs) { const sh = k => db[k].filter(r => r.project === pf.id); if (!["packages", "requirements", "fleet", "commitments", "sops", "risks"].some(k => sh(k).length)) continue;
      h += `<h2>Shared by ${esc(pf.title)}</h2><p>${esc(pf.shared)}</p>${table(["What", "How many", "Of note"], [["Standard design", sh("packages").length, sh("packages").filter(r => r.status !== "Issued for construction").map(r => `${link(r.id)} ${esc(r.status.toLowerCase())}`).join(", ")], ["Standard requirements", sh("requirements").length, `${sh("requirements").filter(r => r.status === "Revising").length} being revised`], ["Trailers in the fleet", sh("fleet").length, `${sh("fleet").filter(r => r.status === "On site").length} on site, ${sh("fleet").filter(r => r.status === "In the yard").length} spare, ${sh("fleet").filter(r => r.status === "In repair").length} in repair`], ["Agreements", sh("commitments").length, short$(sh("commitments").reduce((t, r) => t + (r.value || 0), 0)) + " committed"], ["Procedures", sh("sops").length, ""], ["Shared risks", sh("risks").filter(r => r.status !== "Closed").length, sh("risks").filter(r => r.status !== "Closed" && r.p * r.i >= 15).map(r => link(r.id)).join(", ")]].map(r => [r[0], String(r[1]), r[2]]), [1])}`; }
    if (on.has("risks")) h += `<h2>Top risks</h2>${table(["Risk", "Project", "Exposure", "Response"], mine("risks").filter(r => r.status !== "Closed").sort((a, b) => exposure(b) - exposure(a)).slice(0, 8).map(r => [`${link(r.id)} ${esc(r.title)}`, esc(r.project || ""), short$(exposure(r)), esc(r.response || "")]), [2])}`;
    if (on.has("attention")) h += `<h2>Needs attention</h2>${table(["Record", "Project", "Why"], att.slice(0, 20).map(([r, why]) => [`${link(r.id)} ${esc(titleOf(r))}`, esc(r.project || ""), esc(why)]))}${att.length > 20 ? `<p class="small">and ${att.length - 20} more in CORE.</p>` : ""}`;
    return h;
  },
  lookahead(on) {
    let h = "";
    if (on.has("weeks")) for (let w = 0; w < 3; w++) { const a = today + w * 7, b = a + 6, inW = s => s && day(s) >= a && day(s) <= b, d = n => new Date(n * 864e5).toISOString().slice(0, 10);
      const rows = [...mine("activities").flatMap(x => [inW(x.start) && [x.start, "starts", x], inW(x.finish) && x.finish !== x.start && [x.finish, "finishes", x]].filter(Boolean)), ...mine("actions").filter(x => x.status === "Open" && inW(x.due)).map(x => [x.due, "action due", x]), ...mine("rfis").filter(x => x.status === "Open" && inW(x.due)).map(x => [x.due, "answer needed", x]), ...mine("submittals").filter(x => inW(x.due)).map(x => [x.due, "submittal due", x]), ...mine("meetings").filter(x => inW(x.on)).map(x => [x.on, "meeting", x]), ...mine("inventory").filter(x => inW(x.need)).map(x => [x.need, "needed on site", x])].sort((p, q) => p[0].localeCompare(q[0]));
      h += `<h2>Week of ${dlong(d(a))}</h2>${table(["Day", "What", "Record", "Who"], rows.map(([s, what, x]) => [dshort(s), esc(what), `${link(x.id)} ${esc(titleOf(x))}`, esc(x.owner || x.chair || x.to || "")]))}`; }
    if (on.has("constraints")) h += `<h2>Constrained work packages</h2><p>Installation work packages are released to the field only when every constraint is cleared.</p>${table(["Package", "Owner", "What holds it"], mine("wbs").filter(w => w.type === "IWP" && /Constrained|Planned/.test(w.status) && w.status === "Constrained").map(w => [`${link(w.id)} ${esc(w.name)}`, esc(w.owner || ""), esc(w.notes || "")]))}`;
    return h;
  },
  requirements(on) {
    const all = mine("requirements"), reqs = all.filter(r => !/^(need|standard-requirement)-/.test(r.id)), by = {};
    for (const r of reqs) { const k = r.source.replace(/\s*s\.[\d.]+.*$/, "").replace(/\s+\d[\d.]*$/, ""); (by[k] = by[k] || []).push(r); }
    let h = "";
    if (on.has("summary")) h += `<h2>Summary</h2><p>${reqs.length} requirements: ${reqs.filter(r => r.status === "Met").length} met, ${reqs.filter(r => r.status === "Open").length} still to verify, ${reqs.filter(r => r.status === "Not met").length} not met as designed. Each is weighed against the design as it stands; none is changed to pass without a decision.</p>`;
    if (on.has("bysource")) h += `<h2>By source</h2>${table(["Source", "Met", "Open", "Not met"], Object.entries(by).sort().map(([k, rs]) => [esc(k), ...["Met", "Open", "Not met"].map(s => String(rs.filter(r => r.status === s).length))]), [1, 2, 3])}`;
    if (on.has("notmet")) h += `<h2>Not met</h2>${table(["Requirement", "Project", "Needs", "Has", "Action"], reqs.filter(r => r.status === "Not met").map(r => [`${link(r.id)} ${esc(r.title)}`, esc(r.project), esc(r.need || ""), esc(r.have || ""), linksOf(r).filter(i => /^action-/.test(i)).map(link).join(", ") || "<b>none yet</b>"]))}`;
    if (on.has("open")) h += `<h2>Still to verify</h2>${table(["Requirement", "Project", "Verified by", "Source"], reqs.filter(r => r.status === "Open").map(r => [`${link(r.id)} ${esc(r.title)}`, esc(r.project), esc(r.verify || ""), esc(r.source)]))}`;
    if (on.has("library")) { const lib = all.filter(r => /^standard-requirement-/.test(r.id) && r.status === "Revising"); if (lib.length) h += `<h2>The standard requirements being revised</h2>${table(["Standard requirement", "Source", "The standard has"], lib.map(r => [`${link(r.id)} ${esc(r.title)}`, esc(r.source), esc(r.have || "")]))}`; }
    return h;
  },
  risks(on) {
    const open = mine("risks").filter(r => r.status !== "Closed").sort((a, b) => exposure(b) - exposure(a)), closed = mine("risks").filter(r => r.status === "Closed");
    let h = "";
    if (on.has("summary")) h += `<h2>Summary</h2><p>${plural(open.length, "open risk")}, ${open.filter(r => r.p * r.i >= 15).length} high (likelihood × impact 15 or more), ${open.filter(r => r.trend === "up").length} rising. Exposure (cost × likelihood) totals ${short$(open.reduce((t, r) => t + exposure(r), 0))}.</p>`;
    if (on.has("register")) h += `<h2>Open risks</h2>${table(["Risk", "Cause → effect", "Owner", "L × I", "Exposure", "Response", "Trend"], open.map(r => [`${link(r.id)} ${esc(r.title)}`, `${esc(r.cause || "")} → ${esc(r.effect || "")}`, esc(r.owner), `${r.p} × ${r.i}`, short$(exposure(r)), esc(r.response || ""), esc(r.trend || "")]), [4])}`;
    if (on.has("closed")) h += `<h2>Closed lately</h2>${table(["Risk", "Owner", "Response"], closed.map(r => [`${link(r.id)} ${esc(r.title)}`, esc(r.owner), esc(r.response || "")]))}`;
    return h;
  },
  actions(on) {
    const open = mine("actions").filter(a => a.status === "Open"), owners = [...new Set(open.map(a => a.owner))].sort((a, b) => open.filter(x => x.owner === b && late(x)).length - open.filter(x => x.owner === a && late(x)).length || a.localeCompare(b));
    let h = "";
    if (on.has("byowner")) h += owners.map(o => { const as = open.filter(a => a.owner === o).sort((a, b) => (a.due || "").localeCompare(b.due || "")); return `<h2>${esc(o)} <small>${plural(as.length, "open action")}${as.filter(late).length ? `, ${as.filter(late).length} overdue` : ""}</small></h2>${table(["Action", "Due", "From"], as.map(a => [`${link(a.id)} ${esc(a.title)}`, `${dshort(a.due)}${late(a) ? ` <b class="late">(${today - day(a.due)} days late)</b>` : ""}`, a.from ? link(a.from) : ""]))}`; }).join("") || `<p class="none">No open actions.</p>`;
    if (on.has("done")) h += `<h2>Done lately</h2>${table(["Action", "Owner"], mine("actions").filter(a => a.status === "Done").map(a => [`${link(a.id)} ${esc(a.title)}`, esc(a.owner)]))}`;
    return h;
  },
  forecast(on) {
    const ps = inScope().flatMap(p => [p, ...db.projects.filter(q => q.host === p.id)]).filter((p, i, a) => a.indexOf(p) === i && FC.cellOf(p.id) && FC.cellOf(p.id).finish);
    if (!ps.length) return `<p class="none">No forecast in view yet: open the Forecast page and let it work them out.</p>`;
    const cells = ps.map(p => [p, FC.cellOf(p.id)]), $r = x => FC.dollarRange(x);
    let h = "";
    if (on.has("summary")) h += `<h2>The forecast <small>FMC: ${cells.map(([, c]) => `${c.runs.toLocaleString("en-CA")} runs`).join(", ")}; a range, not a date</small></h2>${table(["Project", "Finish P50", "Finish P80", "P10 to P90", "Planned", "Cost P80", "As of"], cells.map(([p, c]) => [esc(p.title), `${FC.fd(c.finish.p50)}${esc(FC.band(c.finish.p50band))}`, `<b>${FC.fd(c.finish.p80)}</b>${esc(FC.band(c.finish.p80band))}`, `${FC.fd(c.finish.p10)} to ${FC.fd(c.finish.p90)}`, FC.fd(c.planned), `${FC.money(c.cost.p80)} ±${FC.money(c.cost.p80band)}`, esc(FC.asOf(c))]))}<p class="small">P80 is the date each finishes by in four runs out of five; P50 in half of them. Each is worked out again whenever anything it rests on changes.</p>`;
    if (on.has("moves")) h += `<h2>What moved it</h2>${cells.map(([p, c]) => (c.moves || []).length ? `<h3>${esc(p.title)}</h3><ul>${c.moves.slice(0, 5).map(m => `<li>${m.days80 > 0 ? "+" : ""}${m.days80} working days at P80 (${FC.fd(m.from.p80)} → ${FC.fd(m.to.p80)}), settled ${esc(FC.stamp(m.at))}: ${m.causes.map(x => esc(FC.causeText(x))).join("; ")}</li>`).join("")}</ul>` : "").join("") || `<p class="none">Nothing has moved the forecasts since they were first worked out.</p>`}`;
    if (on.has("hot")) h += `<h2>Running hot</h2>${cells.map(([p, c]) => { const hot = Object.entries(c.atoms || {}).filter(([, a]) => a.critical >= 0.3).sort((a, b) => b[1].critical - a[1].critical).slice(0, 8); return hot.length ? `<h3>${esc(p.title)}</h3>${table(["Activity", "On the longest chain", "Finishes by (P80)", "Float P50"], hot.map(([id, a]) => [`${link(id)} ${esc(titleOf((rec(id) || { r: {} }).r))}`, `${Math.round(a.critical * 100)}% of runs`, FC.fd(a.finish80), `${a.float50} working days`]))}` : ""; }).join("")}`;
    if (on.has("waiting")) h += `<h2>The cost of not acting <small>a forecast, not an invoice</small></h2>${cells.map(([p, c]) => { const w = c.waiting; if (!w) return ""; const chase = w.items.filter(i => i.verdict === "chase").sort((a, b) => b.net - a.net), free = w.items.filter(i => i.verdict === "free"), dark = w.items.filter(i => i.verdict === "dark");
      return `<h3>${esc(p.title)} <small>counts ${esc(FC.partsLabel(w))}</small></h3>${chase.length ? table(["Worth chasing today", "A day of waiting (P50 to P80)", "So far", "Net over a week"], chase.map(i => [`${link(i.id)} ${esc(titleOf((rec(i.id) || { r: {} }).r))}`, $r(i.perDay), i.soFar ? `${$r(i.soFar)} since ${FC.fd(i.soFar.since)}` : "—", FC.money(i.net)])) : `<p class="none">Nothing open is moving the finish today.</p>`}${free.length ? `<p class="small">Free for now: ${free.map(i => `${link(i.id)} until ${FC.fd(i.freeUntil)}, then about ${$r(i.after)} a day`).join("; ")}.</p>` : ""}${dark.length ? `<p class="small">Can't be priced yet (no date): ${dark.map(i => link(i.id)).join(", ")}.</p>` : ""}`; }).join("")}<p class="small">Each figure: the finish's move per day of waiting, worked out with the same dice twice, times what a day of delay costs. Costs belong to items, never to people.</p>`;
    if (on.has("basis")) h += `<h2>What it rests on</h2><ul>${cells.map(([p, c]) => { const b = c.basis || {}; return `<li><b>${esc(p.title)}</b>: ${b.activities} activities (${b.assumed} with an assumed range), ${b.weather} stopped by weather, ${b.risks} open risks, ${b.gates || 0} open items holding work${b.dark ? `, ${b.dark} with no date (the forecast is conditional on them)` : ""}.</li>`; }).join("")}</ul>`;
    return h;
  },
  register() {
    const app = appById[state.app], rows = app.global ? db[app.data] : db[app.data].filter(inProject), cols = columnsOf(app).map(k => app.fields.find(f => f.k === k)).filter(Boolean);
    return `<h2>${esc(app.name)} <small>${plural(rows.length, "record")}</small></h2>${table(["Id", ...cols.map(f => f.label)], rows.map(r => [link(r.id), ...cols.map(f => f.type === "links" || f.type === "ref" ? esc(r[f.k] || "") : f.type === "status" ? esc(statusOf(app, r)) : show({ ...f, type: f.type === "pct" ? "num" : f.type }, r, true))]))}`;
  },
};

const STYLE = `.report{font:14px/1.5 "Atkinson Hyperlegible",system-ui,sans-serif;color:#1c1f24;background:#fff;max-width:820px;margin:0 auto;padding:40px 48px}.report header{border-bottom:3px solid #2b2f36;padding-bottom:12px;margin-bottom:18px}.report .mark{font:800 20px "Barlow Condensed",sans-serif;letter-spacing:.02em}.report .mark b{color:#007a8f}.report h1{font:800 34px/1.1 "Barlow Condensed",sans-serif;margin:6px 0 4px}.report .meta{color:#5a6270;font-size:13px}.report .demo{background:#fbf3df;border-left:4px solid #9a6200;padding:6px 10px;font-size:12px;margin:12px 0 0}
.report h2{font:800 22px "Barlow Condensed",sans-serif;margin:26px 0 8px;border-bottom:1px solid #e3e6ea;padding-bottom:4px}.report h2 small{font:400 13px "Atkinson Hyperlegible",sans-serif;color:#5a6270}.report h3{font-size:14px;margin:14px 0 6px;color:#2b2f36}
.report table{width:100%;border-collapse:collapse;font-size:12.5px;margin:6px 0 10px}.report th{text-align:left;font-size:11px;letter-spacing:.04em;text-transform:uppercase;color:#5a6270;border-bottom:1px solid #c9ced6;padding:5px 6px}.report td{border-bottom:1px solid #eceef1;padding:5px 6px;vertical-align:top}.report .n{text-align:right;white-space:nowrap}
.report a{color:#007a8f;text-decoration:none;font-weight:700}.report .late{color:#c62828}.report .none{color:#5a6270;font-style:italic}.report img{max-width:100%;border:1px solid #e3e6ea;border-radius:6px}.report .small{font-size:12px;color:#5a6270}.report footer{margin-top:30px;border-top:1px solid #e3e6ea;padding-top:8px;font-size:11px;color:#5a6270}`;

async function write() {
  const T = TYPES[state.type], on = new Set(T.sections.map(s => s[0]).filter(s => !state.off.has(s))), scope = scopeName(), title = state.title || `${T.label}: ${state.type === "register" ? appById[state.app].name + ", " : ""}${scope}`;
  const body = await WRITE[state.type](on);
  return `<article class="report" id="report"><header><div class="mark">Task<b>IAP</b></div><h1>${esc(title)}</h1><div class="meta">${esc(scope)} · as of ${dlong(D.TODAY)}${(state.by || (inScope().length === 1 ? inScope()[0].pm : "")) ? ` · prepared by ${esc(state.by || inScope()[0].pm)}` : ""}</div><p class="demo">Demonstration only. Written by the TaskIAP CORE from fictional data; not production software.</p></header>${body}<footer>Written from CORE's records as they stood on ${dlong(D.TODAY)}. Every id links to its record in CORE.</footer></article>`;
}

export function reportsApp(host, header) {
  const T = TYPES[state.type], pm = (inScope()[0] || {}).pm || "";
  host.innerHTML = header + `<div class="reports"><form class="rform panel" aria-label="The report">
      <label><span>Report</span><select name="type">${Object.entries(TYPES).map(([k, t]) => `<option value="${k}"${k === state.type ? " selected" : ""}>${esc(t.label)}</option>`).join("")}</select></label>
      <p class="small mut">${esc(T.note)}. For what's in view: <b>${esc(scopeName())}</b> (change it at the top).</p>
      ${state.type === "register" ? `<label><span>List</span><select name="app">${Object.values(appById).filter(a => a.data && !a.special).map(a => `<option value="${a.id}"${a.id === state.app ? " selected" : ""}>${esc(a.name)}</option>`).join("")}</select></label>` : ""}
      <label><span>Title</span><input name="title" value="${esc(state.title)}" placeholder="${esc(T.label)}: ${esc(scopeName())}"></label>
      <label><span>Prepared by</span><input name="by" value="${esc(state.by)}" placeholder="${esc(pm)}" list="rpeople"><datalist id="rpeople">${people().map(p => `<option value="${esc(p)}">`).join("")}</datalist></label>
      ${T.sections.length ? `<fieldset><legend>Sections</legend>${T.sections.map(([k, l]) => `<label class="opt"><input type="checkbox" name="sec" value="${k}"${state.off.has(k) ? "" : " checked"}> ${esc(l)}</label>`).join("")}</fieldset>` : ""}
      <div class="row"><button class="btn main" type="button" data-r="print">Print or save as PDF</button><button class="btn" type="button" data-r="html">Download</button><button class="btn" type="button" data-r="copy">Copy the text</button></div>
    </form><div class="rpaper"><p class="mut">Writing the report…</p></div></div>`;
  const paper = host.querySelector(".rpaper"), f = host.querySelector(".rform");
  let n = 0; const redo = async () => { const me = ++n; paper.innerHTML = `<p class="mut">Writing the report…</p>`; const html = await write(); if (me === n) paper.innerHTML = html; };
  f.onchange = e => { const t = e.target; if (t.name === "type") { state.type = t.value; state.title = ""; return reportsApp(host, header); } if (t.name === "app") state.app = t.value; if (t.name === "sec") t.checked ? state.off.delete(t.value) : state.off.add(t.value); redo(); };
  f.oninput = e => { const t = e.target; if (t.name === "title" || t.name === "by") { state[t.name] = t.value; clearTimeout(f._t); f._t = setTimeout(redo, 300); } };
  host.onclick = async e => { const b = e.target.closest("[data-r]"); if (!b) return; const rep = paper.querySelector(".report"); if (!rep) return;
    if (b.dataset.r === "print") { document.body.classList.add("printing-report"); window.print(); setTimeout(() => document.body.classList.remove("printing-report"), 500); }
    else if (b.dataset.r === "html") { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([`<!doctype html><html lang="en-CA"><meta charset="utf-8"><title>${esc(rep.querySelector("h1").textContent)}</title><base href="${location.href.split("#")[0]}"><style>body{margin:0;background:#f3f4f6}${STYLE}</style>${rep.outerHTML}</html>`], { type: "text/html" })); a.download = rep.querySelector("h1").textContent.replace(/[^\w]+/g, "-").toLowerCase() + ".html"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); }
    else if (b.dataset.r === "copy") { try { await navigator.clipboard.writeText(rep.innerText); toast("The report's text is copied"); } catch (er) { toast("Couldn't copy; select the report and copy it"); } } };
  if (!document.getElementById("reportstyle")) { const s = document.createElement("style"); s.id = "reportstyle"; s.textContent = STYLE + `@media print{body.printing-report *{visibility:hidden}body.printing-report .report,body.printing-report .report *{visibility:visible}body.printing-report .report{position:absolute;left:0;top:0;max-width:none;padding:0}@page{margin:16mm}}`; document.head.appendChild(s); }
  redo();
}
