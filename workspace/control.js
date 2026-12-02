// The project control centre: a war room's wall, built from widgets. Each widget reads the same records as the rest of
// CORE (db, through what's in view), for the project or portfolio it is set to. Builder mode lays them out on a
// 12-column grid shaped like the screen (16:9); present mode puts the layout on the big screen, full screen and dark,
// sized in vmin so it reads from across the room on a 4K wall and still fits a 1080p one. Layouts are kept in this
// browser (localStorage); three presets come with it.
import "./lab.js";   // (first: lab.js and lab-art.js import each other, and lab.js must finish with ART in hand)
import { ART } from "./lab-art.js";
import { db, ctx, esc, fdate, short$, inProject, isPortfolio, rec, titleOf, late, day, today, toast } from "./core.js";
import { plan, slip, waitingOn, isMilestone } from "./schedule.js";
import * as D from "./data.js";
import * as AI from "./ai.js";
import * as FC from "./forecast.js";
import { icon } from "./icons.js";

const KEY = "taskiap.control.v1", COLS = 12, MAXROWS = 16, REFRESH = 60;
const num = (v, d) => v === "" || v == null || !isFinite(+v) ? d : +v;
const two = n => String(n).padStart(2, "0");
const hhmm = (d = new Date()) => two(d.getHours()) + ":" + two(d.getMinutes());
// a day number (apps.js's day()) back to its date, and its weekday (0 Sunday)
const dateOf = n => new Date((n - 0.5) * 864e5), isoOf = n => dateOf(n).toISOString().slice(0, 10), dow = n => dateOf(n).getUTCDay();
const weekStart = () => today - ((dow(today) + 6) % 7);
const WD = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// ---------------------------------------------------------------- what a widget looks at
// a widget may follow CORE's selector ("") or look at one project, one portfolio, or everything ("ALL")
const validScope = s => s === "ALL" || db.portfolios.some(p => p.id === s) || db.projects.some(p => p.id === s);
function withScope(scope, f) { const was = ctx.project; if (scope && validScope(scope)) ctx.project = scope; try { return f(); } finally { ctx.project = was; } }
const scopeName = s => { const id = s && validScope(s) ? s : ctx.project; if (id === "ALL") return "Every portfolio"; const x = rec(id); return x ? titleOf(x.r) : id; };
const scopeOptions = () => `<option value="">Follow CORE (now ${esc(scopeName(""))})</option><option value="ALL">Every portfolio</option>` +
  db.portfolios.map(pf => `<optgroup label="${esc(pf.title)}"><option value="${esc(pf.id)}">${esc(pf.title)}: the whole portfolio</option>${db.projects.filter(p => p.portfolio === pf.id).map(p => `<option value="${esc(p.id)}">${esc(p.title)}</option>`).join("")}</optgroup>`).join("");
const inView = () => { const c = ctx.project; return c === "ALL" ? db.projects : isPortfolio(c) ? db.projects.filter(p => p.portfolio === c) : db.projects.filter(p => p.id === c); };
const countable = ps => ps.filter(p => !p.host || !ps.some(q => q.id === p.host));
const mine = k => (db[k] || []).filter(inProject);
const siteReq = r => !/^(need|standard-requirement)-/.test(r.id);
const frame = c => /Master agreement|Standing offer/.test(c.kind || "");
const isLift = a => a.crew === "riggers" || /\b(set|lift|crane|erect|re-site)\b/i.test(a.name || "");
// people on site on a day: each activity's crew, every working day it runs
const working = n => mine("activities").filter(a => a.pct < 100 && a.size && day(a.start) <= n && day(a.finish) >= n);
const crewOn = n => dow(n) === 0 || dow(n) === 6 ? 0 : working(n).reduce((t, a) => t + a.size, 0);
function evmInView() { const by = {}; for (const p of countable(inView())) for (const [m, pv, ev, ac] of D.evm[p.id] || []) { const x = by[m] = by[m] || [m, 0, 0, 0]; x[1] += pv; x[2] += ev; x[3] += ac; } return Object.values(by).sort((a, b) => a[0].localeCompare(b[0])); }

// ---------------------------------------------------------------- small pieces every widget uses
// No green for a summary (the whitepaper, ch. 6, No Green Anywhere): a number that crosses no threshold is neutral and says "no
// known issues", never "on track". Green is kept for a satisfied constraint (a requirement met) and for an announcement
// a person marks as good news.
const TONE_WORD = { good: "On track", warn: "Watch", bad: "Act now", open: "" };
const tag = (t, word) => `<span class="cc-tag ${t}">${esc(word)}</span>`;
const empty = (text, t = "open") => `<p class="cc-empty ${t}">${esc(text)}</p>`;
const upTone = (v, th) => v >= th ? "bad" : v > 0 && v >= th / 2 ? "warn" : "open";
const spark = (vs, mark) => { if (vs.length < 2) return ""; const lo = Math.min(...vs, mark ?? Infinity), hi = Math.max(...vs, mark ?? -Infinity), y = v => 28 - (v - lo) / (hi - lo || 1) * 24, x = i => 2 + i * 96 / (vs.length - 1);
  return `<svg class="cc-spark" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">${mark != null ? `<line x1="0" x2="100" y1="${y(mark)}" y2="${y(mark)}" class="mk"/>` : ""}<polyline points="${vs.map((v, i) => `${x(i)},${y(v)}`).join(" ")}"/><circle cx="${x(vs.length - 1)}" cy="${y(vs[vs.length - 1])}" r="2.4"/></svg>`; };
// a horizontal bar row: label, a bar made of parts, the value
const hbar = (label, parts, max, value, note = "") => `<li class="cc-hb"><span class="cc-hb-l">${esc(label)}${note ? `<small>${esc(note)}</small>` : ""}</span><span class="cc-hb-t">${parts.map(([v, t]) => v ? `<i class="${t}" style="width:${v / Math.max(1, max) * 100}%"></i>` : "").join("")}</span><b class="cc-hb-v">${esc(value)}</b></li>`;

// ---------------------------------------------------------------- the headline numbers a tile can show
const METRICS = {
  rfis: { label: "Open RFIs", th: 5, thLabel: "Bad at this many open", up: true, get() { const rs = mine("rfis"), open = rs.filter(r => r.status === "Open"), od = rs.filter(late), avg = open.length ? Math.round(open.reduce((t, r) => t + (today - day(r.on)), 0) / open.length) : 0;
    return { v: open.length, sub: `${od.length} overdue · average age ${avg} days` }; } },
  actions: { label: "Overdue actions", th: 3, thLabel: "Bad at this many overdue", up: true, get() { const rs = mine("actions"), od = rs.filter(late);
    return { v: od.length, sub: od.length ? `${rs.filter(r => r.status === "Open").length} open · oldest ${Math.max(...od.map(r => today - day(r.due)))} days late` : `${rs.filter(r => r.status === "Open").length} open, none late` }; } },
  reqs: { label: "Reqs not met", th: 1, thLabel: "Bad at this many not met", up: true, get() { const rs = mine("requirements").filter(siteReq), c = s => rs.filter(r => r.status === s).length;
    return { v: c("Not met"), sub: `${c("Met")} of ${rs.length} met · ${c("Open")} still to verify` }; } },
  exposure: { label: "Risk exposure", th: 1000000, thLabel: "Bad at this exposure ($)", up: true, get() { const rs = mine("risks").filter(r => r.status !== "Closed"), e = rs.reduce((t, r) => t + r.cost * r.p / 5, 0);
    return { v: e, text: short$(e), sub: `${rs.length} open risks · ${rs.filter(r => r.p * r.i >= 15).length} high · cost × likelihood` }; } },
  milestone: { label: "Next milestone", th: 7, thLabel: "Watch when this close (days)", get(th) { const m = plan().ms[0]; if (!m) return { v: null, text: "—", sub: "No milestone ahead", tone: "open" };
    const d = day(m.date) - today; return { v: d, text: `${d} ${d === 1 ? "day" : "days"}`, sub: `${m.title} · ${fdate(m.date)}`, tone: d <= th ? "warn" : "open", word: d <= th ? "Close" : "" }; } },
  people: { label: "On site today", th: 0, thLabel: "Site capacity (0 for none)", get(th) { const ws = dow(today) % 6 ? working(today) : [], v = crewOn(today);
    return { v, sub: `${ws.length} crew${ws.length === 1 ? "" : "s"} working · ${fdate(isoOf(today))}`, tone: th && v > th ? "bad" : "open", word: th && v > th ? "Over capacity" : "" }; } },
  ppc: { label: "PPC last week", th: 80, thLabel: "The mark (%)", get(th) { const s = inView().flatMap(p => D.ppc[p.id] || []).sort((a, b) => a[0].localeCompare(b[0])); if (!s.length) return { v: null, text: "—", sub: "No pull plan in view", tone: "open" };
    const [w, f] = s[s.length - 1], v = Math.round(f * 100); return { v, text: v + "%", sub: `Week of ${fdate(w)} · the mark is ${th}%`, tone: v >= th ? "open" : v >= th - 10 ? "warn" : "bad", spark: spark(s.map(x => x[1] * 100), th) }; } },
  // FMC's forecast, read from its record: the P80 finish with its band and how current it is (a range, never green)
  forecast: { label: "Forecast finish (P80)", th: 0, thLabel: "Not used", get() { const cs = countable(inView()).map(p => FC.cellOf(p.id)).filter(c => c && c.finish);
    if (!cs.length) return { v: null, text: "—", sub: "No forecast in view yet", tone: "open" };
    const c = cs.sort((a, b) => b.finish.p80wd - a.finish.p80wd)[0], m = (c.moves || [])[0];
    return { v: c.finish.p80wd, text: FC.fd(c.finish.p80), sub: `${FC.band(c.finish.p80band).trim()} · P50 ${FC.fd(c.finish.p50)} · ${FC.asOf(c)}${m ? ` · last moved ${m.days80 > 0 ? "+" : ""}${m.days80} d` : ""}${cs.length > 1 ? ` · the latest of ${cs.length}` : ""}`, tone: c.state === "settled" ? "open" : "warn", word: c.state === "settled" ? "" : "Updating" }; } },
  // the cost of not acting, read from FMC's records: what waiting on the open items moving the finish costs a day
  chase: { label: "Waiting costs (a day)", th: 0, thLabel: "Not used", get() { const ws = countable(inView()).map(p => FC.waitingOf(p.id)).filter(Boolean);
    if (!ws.length) return { v: null, text: "—", sub: "Not worked out yet", tone: "open" };
    const its = ws.flatMap(w => w.items.filter(i => i.verdict === "chase" || i.verdict === "not yet")), p50 = its.reduce((t, i) => t + i.perDay.p50, 0), p80 = its.reduce((t, i) => t + i.perDay.p80, 0), top = its.sort((a, b) => b.net - a.net)[0];
    const short = v => v >= 1e6 ? "$" + (v / 1e6).toFixed(1) + "M" : "$" + Math.round(v / 1000) + "k", w0 = ws[0];
    return { v: p50, text: its.length ? `${short(p50)}–${short(p80)}` : "$0", sub: `${its.length} item${its.length === 1 ? "" : "s"} moving the finish${top ? ` · most worth chasing: ${top.id}` : ""} · ${FC.partsLabel(w0)} · ${w0.state === "settled" ? `as of ${FC.stamp(w0.asOf)}` : "updating"} · a forecast, not an invoice`, tone: its.length ? "warn" : "open", word: its.length ? "Chase" : "" }; } },
  cpispi: { label: "CPI and SPI", th: 1, thLabel: "The mark (1.00 is on plan)", get(th) { const ev = evmInView(), l = ev[ev.length - 1]; if (!l) return { v: null, text: "—", sub: "No earned value in view", tone: "open" };
    const cpi = l[2] / l[3], spi = l[2] / l[1], t = v => v >= th ? "open" : v >= th * 0.95 ? "warn" : "bad";
    return { dual: [["CPI", cpi.toFixed(2), t(cpi)], ["SPI", spi.toFixed(2), t(spi)]], sub: `Earned ${short$(l[2])} · spent ${short$(l[3])} · planned ${short$(l[1])}` }; } },
};
function kpiW(o) {
  const m = METRICS[o.metric] || METRICS.rfis, th = num(o.threshold, m.th), r = m.get(th);
  if (r.dual) return `<div class="cc-kpi cc-dual">${r.dual.map(([l, t, tn]) => `<div class="cc-kpin ${tn}"><b class="cc-num" data-fit-text="w">${t}</b><span class="cc-word"><small>${l}</small> ${TONE_WORD[tn]}</span></div>`).join("")}</div><p class="cc-sub">${esc(r.sub)}</p>${r.spark || ""}`;
  const tn = r.tone || (m.up ? upTone(r.v, th) : "open"), word = r.word ?? (tn === "open" && (m.up || o.metric === "ppc") ? "No known issues" : TONE_WORD[tn]);
  return `<div class="cc-kpi ${tn}"><b class="cc-num" data-fit-text="w">${esc(r.text ?? String(r.v))}</b></div><p class="cc-sub">${word ? `<span class="cc-word ${tn}">${esc(word)}</span> ` : ""}${esc(r.sub)}</p>${r.spark || ""}`;
}

// ---------------------------------------------------------------- the three-week look-ahead
function lookaheadW(o) {
  const th = num(o.threshold, 2), s0 = weekStart(), N = 21, s1 = s0 + N - 1, at = n => (n - s0) / N * 100;
  const rows = mine("activities").filter(a => a.pct < 100 && day(a.start) <= s1 && day(a.finish) >= s0).sort((a, b) => day(a.start) - day(b.start) || b.critical - a.critical || day(a.finish) - day(b.finish));
  if (!rows.length) return empty("Nothing starts or runs in the next three weeks.", "open");
  const row = a => { const a0 = Math.max(s0, day(a.start)), a1 = Math.min(s1, day(a.finish)), cls = a.critical ? "crit" : (a.float || 0) <= th ? "tight" : "", lateStart = a.pct === 0 && day(a.start) < today, ms = isMilestone(a);
    const p0 = ms ? at(a0 + 0.5) : at(a0), p1 = ms ? at(a0 + 0.5) : at(a1 + 1);
    const label = [`${fdate(a.start)}${a.start !== a.finish ? ` to ${fdate(a.finish)}` : ""}`, a.critical ? "critical" : "", lateStart ? "late start" : ""].filter(Boolean).join(" · ");
    // the dates go after the bar, before it, or inside it, wherever there is room
    const after = 100 - p1, before = p0, inside = Math.max(after, before) < 28 && p1 - p0 > Math.max(after, before);
    const where = inside ? `left:calc(${p0}% + .4em);max-width:calc(${p1 - p0}% - .8em)` : after >= before ? `left:calc(${p1}% + .5em);max-width:calc(${after}% - .6em)` : `right:calc(${after + (p1 - p0)}% + .5em);max-width:calc(${before}% - .6em);text-align:right`;
    return `<li class="cc-la-r"><span class="cc-la-n"><b>${esc(a.name)}</b></span><span class="cc-la-t">${ms
      ? `<i class="cc-ms ${cls}" style="left:${p0}%" title="milestone"></i>`
      : `<i class="cc-gb ${cls}${lateStart ? " late" : ""}${day(a.start) >= s0 ? " s" : ""}${day(a.finish) <= s1 ? " f" : ""}" style="left:${p0}%;width:${p1 - p0}%">${a.pct ? `<em style="width:${a.pct}%"></em>` : ""}</i>`}<span class="cc-la-x${inside ? " in" : ""}" style="${where}">${esc(label)}</span></span></li>`; };
  return `<div class="cc-la" style="--today:${at(today + 0.5)}%"><div class="cc-la-h"><span class="cc-la-c">${rows.length} activities</span><span class="cc-la-w">${[0, 1, 2].map(k => `<span>Week of ${fdate(isoOf(s0 + 7 * k))}</span>`).join("")}</span></div>
    <ul class="cc-list cc-la-rows" data-fit-list>${rows.map(row).join("")}</ul>
    <p class="cc-key"><span><i class="crit"></i>Critical</span><span><i class="tight"></i>${th} days float or less</span><span><i></i>Other work</span><span><i class="ms"></i>Milestone</span><span><i class="now"></i>Today</span></p></div>`;
}

// ---------------------------------------------------------------- the critical path, still to do
function criticalW(o) {
  const th = num(o.threshold, 1), p = plan(), rs = p.critical.slice().sort((a, b) => day(a.start) - day(b.start));
  if (!rs.length) return empty("Nothing on the critical path is left to do.");
  const fs = p.finishSlip;
  return `<p class="cc-lead"><b>${rs.length}</b> to do · finish <b>${p.last ? fdate(p.last.finish) : "—"}</b> ${fs > 0 ? tag("bad", `${fs} days late`) : tag("open", fs < 0 ? `${-fs} days early` : "on the baseline")}</p>
    <ul class="cc-list" data-fit-list>${rs.map(a => { const s = slip(a), w = waitingOn(a.id).length; return `<li class="cc-row"><span class="cc-main"><b>${esc(a.name)}</b><small>${fdate(a.start)}${a.start !== a.finish ? ` to ${fdate(a.finish)}` : ""}${a.owner ? ` · ${esc(a.owner)}` : ""}</small></span>
      <span class="cc-tags">${s >= th && s > 0 ? tag("bad", `+${s} d`) : s > 0 ? tag("warn", `+${s} d`) : tag("open", "No slip")}${w ? tag("warn", `Waiting on ${w}`) : ""}</span></li>`; }).join("")}</ul>`;
}

// ---------------------------------------------------------------- the risk heat map
function heatW(o) {
  const th = num(o.threshold, 15), open = mine("risks").filter(r => r.status !== "Closed");
  if (!open.length) return empty("No open risks in view.");
  const exp = open.reduce((t, r) => t + r.cost * r.p / 5, 0), high = open.filter(r => r.p * r.i >= th).length;
  let g = "";
  for (let p = 5; p >= 1; p--) { g += `<span class="cc-hl">${p}</span>`; for (let i = 1; i <= 5; i++) { const n = open.filter(r => r.p === p && r.i === i).length, s = p * i; g += `<span class="cc-hc ${s >= th ? "bad" : s >= Math.min(8, th - 1) ? "warn" : "open"}${n ? "" : " z"}" title="likelihood ${p}, impact ${i}: ${n}">${n || ""}</span>`; } }
  return `<div class="cc-heat"><div class="cc-hm" role="img" aria-label="${open.length} open risks by likelihood and impact; ${high} scoring ${th} or more">${g}<span></span>${[1, 2, 3, 4, 5].map(i => `<span class="cc-hl">${i}</span>`).join("")}</div>
    <div class="cc-hs"><div><b class="cc-mid">${open.length}</b><small>open risks</small></div><div class="${high ? "bad" : "open"}"><b class="cc-mid">${high}</b><small>high (${th}+)</small></div><div><b class="cc-mid">${short$(exp)}</b><small>exposure</small></div></div></div><p class="cc-note">Likelihood ↑ · impact →</p>`;
}

// ---------------------------------------------------------------- open RFIs by age and ball in court
function rfisW(o) {
  const th = Math.max(8, num(o.threshold, 14)), open = mine("rfis").filter(r => r.status === "Open");
  if (!open.length) return empty("No open RFIs.");
  const age = r => today - day(r.on), courts = [...new Set(["Designer", "Owner", "Contractor", ...open.map(r => r.court || "—")])].filter(c => open.some(r => (r.court || "—") === c));
  const rows = courts.map(c => { const rs = open.filter(r => (r.court || "—") === c); return [c, rs.filter(r => age(r) <= 7).length, rs.filter(r => age(r) > 7 && age(r) <= th).length, rs.filter(r => age(r) > th).length, rs.length, Math.max(...rs.map(age))]; });
  const max = Math.max(...rows.map(r => r[4])), old = open.slice().sort((a, b) => age(b) - age(a))[0], od = open.filter(late).length;
  return `<p class="cc-lead"><b>${open.length}</b> open · ${od ? `<b class="bad">${od}</b> past the date needed` : "none past the date needed"}</p>
    <ul class="cc-list cc-hbs" data-fit-list>${rows.map(([c, a, b, d, n, mx]) => hbar(c === "—" ? "Nobody" : c, [[a, "open"], [b, "warn"], [d, "bad"]], max, n, `oldest ${mx} days`)).join("")}</ul>
    <p class="cc-note">Oldest: <b>${esc(old.id)}</b> ${esc(old.title)}, ${age(old)} days</p>
    <p class="cc-key"><span><i class="open"></i>7 days or less</span><span><i class="warn"></i>8 to ${th} days</span><span><i class="bad"></i>Over ${th} days</span></p>`;
}

// ---------------------------------------------------------------- overdue actions by owner
function actionsW(o) {
  const th = Math.max(1, num(o.threshold, 1)), od = mine("actions").filter(r => late(r) && today - day(r.due) >= th);
  if (!od.length) return empty(th > 1 ? `No action more than ${th - 1} days late.` : "No overdue actions.");
  const by = {}; for (const r of od) (by[r.owner || "Nobody"] = by[r.owner || "Nobody"] || []).push(r);
  const rows = Object.entries(by).map(([w, rs]) => [w, rs.length, Math.max(...rs.map(r => today - day(r.due)))]).sort((a, b) => b[1] - a[1] || b[2] - a[2]), max = Math.max(...rows.map(r => r[1]));
  return `<p class="cc-lead"><b class="bad">${od.length}</b> overdue across <b>${rows.length}</b> ${rows.length === 1 ? "person" : "people"}</p>
    <ul class="cc-list cc-hbs" data-fit-list>${rows.map(([w, n, d]) => hbar(w, [[n, d >= 7 ? "bad" : "warn"]], max, n, `oldest ${d} days late`)).join("")}</ul>`;
}

// ---------------------------------------------------------------- requirements: met, open, not met
function reqsW(o) {
  const th = num(o.threshold, 90), rs = mine("requirements").filter(siteReq);
  if (!rs.length) return empty("No site requirements in view.", "open");
  const segs = [["Met", "good"], ["Open", "warn"], ["Revising", "open"], ["Not met", "bad"]].map(([s, t]) => [s, t, rs.filter(r => r.status === s).length]).filter(x => x[2]);
  const met = rs.filter(r => r.status === "Met").length, pct = Math.round(met / rs.length * 100), tn = pct >= th ? "open" : pct >= th - 15 ? "warn" : "bad", C = 2 * Math.PI * 38;
  let off = 0; const arcs = segs.map(([, t, n]) => { const len = n / rs.length * C, a = `<circle r="38" cx="50" cy="50" class="${t}" stroke-dasharray="${Math.max(0, len - 1.2)} ${C}" stroke-dashoffset="${-off}"/>`; off += len; return a; }).join("");
  return `<div class="cc-donut"><div class="cc-ring"><svg viewBox="0 0 100 100" role="img" aria-label="${met} of ${rs.length} requirements met"><circle r="38" cx="50" cy="50" class="track"/><g transform="rotate(-90 50 50)">${arcs}</g></svg><span class="cc-ringc ${tn}"><b>${pct}%</b><small>met</small></span></div>
    <ul class="cc-legend">${segs.map(([s, t, n]) => `<li><i class="${t}"></i><span>${s}</span><b>${n}</b></li>`).join("")}<li class="cc-of"><span>All · aim ${th}% met</span><b>${rs.length}</b></li></ul></div>`;
}

// ---------------------------------------------------------------- safety: the leading indicators first
function safetyW(o) {
  const th = num(o.threshold, 10), rs = mine("safety").filter(r => !r.on || day(r.on) <= today), K = ["Observation", "Near miss", "First aid", "Medical aid", "Lost time"], c = k => rs.filter(r => r.kind === k).length;
  if (!rs.length) return empty("Nothing recorded in view to date.", "open");
  const lead = c("Observation") + c("Near miss"), lag = c("First aid") + c("Medical aid") + c("Lost time"), ratio = lag ? lead / lag : null;
  const open = rs.filter(r => r.status === "Open").length, last = rs.filter(r => !/Observation|Near miss/.test(r.kind) && day(r.on) <= today).sort((a, b) => day(b.on) - day(a.on))[0], since = last ? today - day(last.on) : null;
  return `<div class="cc-two"><div class="open"><b class="cc-mid">${lead}</b><small>leading indicators</small></div><div class="${lag ? "bad" : "open"}"><b class="cc-mid">${lag}</b><small>incidents</small></div>${since == null ? `<div class="${open ? "warn" : "good"}"><b class="cc-mid">${open}</b><small>open to close</small></div>` : `<div class="${since >= 30 ? "good" : "warn"}"><b class="cc-mid">${since}</b><small>days since one</small></div>`}</div>
    <div class="cc-kinds">${K.map(k => `<div class="${c(k) ? (/Observation|Near/.test(k) ? "open" : "bad") : ""}"><b>${c(k)}</b><small>${k}</small></div>`).join("")}</div>
    <p class="cc-note">${ratio == null ? `${lead} leading indicators and no incidents to date` : `<b>${ratio.toFixed(ratio < 10 ? 1 : 0)} to 1</b> leading to incidents, ${ratio >= th ? "at or above" : "below"} the ${th} to 1 aim`}${last ? ` · last: ${esc(last.kind.toLowerCase())}, ${fdate(last.on)} · ${open} open to close` : ""}</p>`;
}

// ---------------------------------------------------------------- commitments against budget
function commitW(o) {
  const th = num(o.threshold, 100), rs = mine("commitments").filter(c => !frame(c) && c.budget);
  if (!rs.length) return empty("No commitments in view.", "open");
  const B = rs.reduce((t, c) => t + c.budget, 0), C = rs.reduce((t, c) => t + (c.value || 0), 0), I = rs.reduce((t, c) => t + (c.invoiced || 0), 0), over = rs.filter(c => (c.value || 0) / c.budget * 100 > th);
  const lines = rs.filter(c => c.value).map(c => [c, c.value / c.budget * 100]).sort((a, b) => b[1] - a[1]);
  return `<div class="cc-two"><div><b class="cc-mid">${short$(B)}</b><small>budget</small></div><div class="${C > B ? "bad" : "open"}"><b class="cc-mid">${short$(C)}</b><small>committed, ${Math.round(C / B * 100)}%</small></div><div><b class="cc-mid">${short$(I)}</b><small>invoiced, ${Math.round(I / B * 100)}%</small></div><div class="${over.length ? "bad" : "good"}"><b class="cc-mid">${over.length}</b><small>over ${th}%</small></div></div>
    <div class="cc-bullet" role="img" aria-label="Committed ${Math.round(C / B * 100)}% and invoiced ${Math.round(I / B * 100)}% of budget"><i class="c" style="width:${Math.min(100, C / B * 100)}%"></i><i class="v" style="width:${Math.min(100, I / B * 100)}%"></i></div>
    <ul class="cc-list cc-hbs cc-pct" data-fit-list>${lines.map(([c, p]) => hbar(c.title, [[Math.min(p, 120), p > th ? "bad" : p > th - 5 ? "warn" : "open"]], 120, Math.round(p) + "%", `${short$(c.value)} of ${short$(c.budget)} · ${c.status}`)).join("")}</ul>`;
}

// ---------------------------------------------------------------- milestones, counting down
function milestonesW(o) {
  const th = num(o.threshold, 14), ms = plan().ms, multi = !db.projects.some(p => p.id === ctx.project);
  if (!ms.length) return empty("No milestones ahead in view.", "open");
  return `<ul class="cc-list cc-msl" data-fit-list>${ms.map(m => { const d = day(m.date) - today; return `<li class="cc-msr ${d <= th ? "warn" : ""}"><span class="cc-days"><b>${d}</b><small>${d === 1 ? "day" : "days"}</small></span><span class="cc-main"><b>${esc(m.title)}</b><small>${fdate(m.date)}${multi ? ` · ${esc(m.project)}` : ""}${d <= th ? " · close" : ""}</small></span></li>`; }).join("")}</ul>`;
}

// ---------------------------------------------------------------- crew histogram: people on site each day
function crewW(o) {
  const th = num(o.threshold, 0), s0 = weekStart(), ns = Array.from({ length: 21 }, (_, k) => s0 + k), vs = ns.map(crewOn), max = Math.max(1, th, ...vs), peak = Math.max(...vs), pk = ns[vs.indexOf(peak)];
  if (!peak) return empty("No crews scheduled in the next three weeks.", "open");
  return `<p class="cc-lead"><b>${crewOn(today)}</b> today · peak <b class="${th && peak > th ? "bad" : ""}">${peak}</b>, ${fdate(isoOf(pk))}</p>
    <div class="cc-hist" role="img" aria-label="People on site each day for three weeks; peak ${peak}">${th ? `<span class="cc-cap" style="bottom:${th / max * 100}%"><small>${th} max</small></span>` : ""}
      ${ns.map((n, k) => `<span class="cc-col${dow(n) % 6 ? "" : " wk"}${n === today ? " now" : ""}${th && vs[k] > th ? " over" : ""}"><i style="height:${vs[k] / max * 100}%">${n === today || n === pk ? `<small>${vs[k]}</small>` : ""}</i></span>`).join("")}</div>
    <div class="cc-hx">${[0, 1, 2].map(k => `<span>${fdate(isoOf(s0 + 7 * k))}</span>`).join("")}</div>`;
}

// ---------------------------------------------------------------- weather and the lift window (sample data, labelled)
const WIND = [12, 14, 15, 18, 22, 27, 33, 38, 36, 31, 26, 21, 17];   // km/h, 06:00 to 18:00: a spring front through the afternoon
function weatherW(o) {
  const th = num(o.threshold, 30), hrs = WIND.map((v, k) => [6 + k, v]), ok = hrs.map(([, v]) => v < th);
  const runs = []; let s = null; ok.forEach((g, k) => { if (g && s == null) s = k; if ((!g || k === ok.length - 1) && s != null) { runs.push([s, g ? k + 1 : k]); s = null; } });
  const best = runs.sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]))[0], max = Math.max(th, ...WIND) * 1.1;
  return `<p class="cc-sample" role="note" title="Sample data, not a forecast: no weather feed is connected">Sample data</p>
    <div class="cc-wx"><div class="${best ? "open" : "bad"}"><small>Lift window</small><b class="cc-mid" data-fit-text="w">${best ? `${two(6 + best[0])}:00 to ${two(6 + best[1])}:00` : "None today"}</b><span>wind under ${th} km/h, not a forecast</span></div><div class="cc-wx2"><small>Today</small><b class="cc-mid">4 to 11 °C</b><span>Showers after 15:00</span></div></div>
    <div class="cc-hist cc-wind" role="img" aria-label="Sample hourly wind speeds against the ${th} km/h lift limit"><span class="cc-cap" style="bottom:${th / max * 100}%"><small>${th} km/h</small></span>${hrs.map(([h, v]) => `<span class="cc-col${v >= th ? " over" : ""}"><i style="height:${v / max * 100}%"></i></span>`).join("")}</div>
    <div class="cc-hx cc-hx5"><span>06:00</span><span>12:00</span><span>18:00</span></div>`;
}

// ---------------------------------------------------------------- an announcement
function textW(o) {
  const t = String(o.text || "").trim() || "Write the announcement in the widget's options.";
  return `<div class="cc-text ${["warn", "bad", "good"].includes(o.tone) ? o.tone : "open"}" data-fit-text>${esc(t).split(/\n+/).map(p => `<p>${p}</p>`).join("")}</div>`;
}

// ---------------------------------------------------------------- today's lifts and deliveries (and the days either side)
function liftsW(o) {
  const k = Math.max(0, Math.min(7, Math.round(num(o.threshold, 1)))), acts = mine("activities"), inv = mine("inventory"), out = [];
  const name = n => n === today ? "Today" : n === today - 1 ? "Yesterday" : n === today + 1 ? "Tomorrow" : WD[dow(n)];
  let any = 0, lifts = 0;
  for (let n = today - k; n <= today + k; n++) {
    const items = [];
    for (const a of acts) { const s = day(a.start), f = day(a.finish);
      if (isLift(a) && s <= n && f >= n) { items.push(["Lift", "pk", a.name, `${a.crew || "crew"}${a.size ? `, ${a.size}` : ""} · ${a.owner || ""}`]); lifts++; }
      else if (s === n) items.push(["Starts", "open", a.name, `${a.crew || "no crew"}${a.size ? `, ${a.size}` : ""} · ${a.owner || ""}`]);
      else if (f === n && a.start !== a.finish) items.push(["Finishes", "open", a.name, `${a.pct || 0}% done · ${a.owner || ""}`]); }
    for (const r of inv) if (r.need && day(r.need) === n && (r.received || 0) < (r.ordered || 0)) items.push(["Delivery", "warn", r.title, `${r.ordered - (r.received || 0)} ${r.unit} · ${r.status}`]);
    any += items.length;
    out.push(`<li class="cc-dh${n === today ? " now" : ""}"><b>${name(n)}</b> ${fdate(isoOf(n))}</li>` + (items.length ? items.map(([w, t, a, b]) => `<li class="cc-row cc-lift"><span class="cc-tag ${t}">${w}</span><span class="cc-main"><b>${esc(a)}</b><small>${esc(b)}</small></span></li>`).join("") : `<li class="cc-row cc-none"><small>Nothing booked</small></li>`));
  }
  const next = acts.filter(a => isLift(a) && a.pct < 100 && day(a.start) > today + k).sort((a, b) => day(a.start) - day(b.start))[0];
  return `<ul class="cc-list" data-fit-list>${out.join("")}</ul>${!lifts && next ? `<p class="cc-note">Next lift: <b>${esc(next.name)}</b>, ${fdate(next.start)}</p>` : ""}${!any && !next ? empty("No lifts or deliveries booked.", "open") : ""}`;
}

// ---------------------------------------------------------------- a link and its QR code
const workspaceUrl = () => location.origin + location.pathname;
function qrW(o) {
  const url = String(o.url || "").trim() || workspaceUrl(); let svg;
  try { svg = qrSvg(url); } catch (e) { svg = `<p class="cc-empty warn">${esc(e.message)}</p>`; }
  return `<div class="cc-qr"><div class="cc-qrc" role="img" aria-label="QR code for ${esc(url)}">${svg}</div><div class="cc-qrt"><b>Scan to open it</b><small>${esc(url.replace(/^https?:\/\//, ""))}</small></div></div>`;
}

// ---------------------------------------------------------------- the lab's drawings, in a widget
const DRAWINGS = { city: ["The portfolio as a city", "Each project a building: as tall as its budget, pinker the more at risk, lit by its people."], constellation: ["The records as a constellation", "The best-linked records in view; each colour is an app."], landscape: ["The risk landscape", "Open risks as hills: likelihood and impact across, exposure up."] };
const drawingW = o => `<div class="cc-art"></div><p class="cc-artcap">${esc((DRAWINGS[o.drawing] || DRAWINGS.city)[1])}</p>`;
function drawingMount(body, o) {
  const a = ART.find(x => x.id === (DRAWINGS[o.drawing] ? o.drawing : "city")), el = body.querySelector(".cc-art"); if (!a || !el) return;
  const at = document.createElement("div"); at.className = "cc-arthost"; at.style.width = Math.max(300, Math.min(el.clientWidth || 600, 760)) + "px"; el.appendChild(at);
  a.run(at); at.style.width = "";
}

// ---------------------------------------------------------------- the widgets
const TYPES = {
  kpi: { name: "Headline number", icon: "metrics", size: [2, 2], min: [2, 1], render: kpiW },
  lookahead: { name: "Three-week look-ahead", icon: "schedule", size: [6, 4], min: [4, 2], render: lookaheadW, th: ["Days of float that count as tight", 2] },
  critical: { name: "Critical path", icon: "critical", size: [4, 3], min: [3, 2], render: criticalW, th: ["Days of slip that count as bad", 1] },
  heat: { name: "Risk heat map", icon: "risks", size: [3, 3], min: [2, 2], render: heatW, th: ["Score that counts as high (likelihood × impact)", 15] },
  rfis: { name: "Open RFIs by age", icon: "rfi", size: [4, 3], min: [3, 2], render: rfisW, th: ["Days after which an RFI is old", 14] },
  actions: { name: "Overdue by owner", icon: "actions", size: [4, 3], min: [3, 2], render: actionsW, th: ["Days late before it counts", 1] },
  reqs: { name: "Requirements", icon: "requirements", size: [3, 3], min: [2, 2], render: reqsW, th: ["Target, percent met", 90] },
  safety: { name: "Safety", icon: "safety", size: [4, 3], min: [3, 2], render: safetyW, th: ["Target ratio, leading indicators to incidents", 10] },
  commitments: { name: "Commitments", icon: "commitments", size: [5, 3], min: [3, 2], render: commitW, th: ["Percent of budget that counts as over", 100] },
  milestones: { name: "Milestones", icon: "milestone", size: [3, 3], min: [2, 2], render: milestonesW, th: ["Days ahead that count as close", 14] },
  crew: { name: "Crew histogram", icon: "crew", size: [4, 2], min: [3, 2], render: crewW, th: ["Site capacity, people (0 for none)", 0] },
  weather: { name: "Weather and lifts", icon: "weather", size: [2, 4], min: [2, 2], free: true, render: weatherW, th: ["Wind limit for lifts, km/h", 30] },
  drawing: { name: "Drawing", icon: "drawing", size: [4, 4], min: [2, 2], render: drawingW, mount: drawingMount, art: true },
  text: { name: "Announcement", icon: "announce", size: [4, 2], min: [2, 1], free: true, render: textW },
  lifts: { name: "Lifts and deliveries", icon: "lifts", size: [3, 4], min: [2, 2], render: liftsW, th: ["Days either side of today", 1] },
  qr: { name: "Scan for CORE", icon: "qr", size: [2, 2], min: [2, 2], free: true, render: qrW },
};
// what the palette offers (the drawings are one widget with three pictures)
const PALETTE = [["kpi", {}], ["lookahead", {}], ["critical", {}], ["heat", {}], ["rfis", {}], ["actions", {}], ["reqs", {}], ["safety", {}], ["commitments", {}], ["milestones", {}], ["crew", {}], ["weather", {}], ["lifts", {}],
  ["drawing", { drawing: "city" }], ["drawing", { drawing: "constellation" }], ["drawing", { drawing: "landscape" }], ["text", {}], ["qr", {}]];
const paletteName = (t, o) => t === "drawing" ? `Drawing: ${DRAWINGS[o.drawing][0].replace(/^The /, "the ")}` : TYPES[t].name;
const defTitle = w => w.type === "kpi" ? (METRICS[w.o.metric] || METRICS.rfis).label : w.type === "drawing" ? (DRAWINGS[w.o.drawing] || DRAWINGS.city)[0] : w.type === "text" ? "Announcement" : TYPES[w.type].name;
const titleOfW = w => String(w.o.title || "").trim() || defTitle(w);
const thOf = w => w.type === "kpi" ? [(METRICS[w.o.metric] || METRICS.rfis).thLabel, (METRICS[w.o.metric] || METRICS.rfis).th] : TYPES[w.type].th;

// ---------------------------------------------------------------- the three layouts it comes with
const W_ = (type, x, y, w, h, o = {}) => ({ type, x, y, w, h, o });
function PRESETS() {
  const site = "riverside-tower-site-offices";
  const ls = [
    { id: "site-offices-look-ahead", name: "Site offices look-ahead", rows: 8, widgets: [
      W_("kpi", 0, 0, 2, 2, { metric: "milestone", scope: site }), W_("kpi", 2, 0, 2, 2, { metric: "people", scope: site, threshold: 12 }), W_("kpi", 4, 0, 2, 2, { metric: "rfis", scope: site }),
      W_("kpi", 6, 0, 2, 2, { metric: "actions", scope: site }), W_("kpi", 8, 0, 2, 2, { metric: "ppc", scope: site }), W_("weather", 10, 0, 2, 4),
      W_("lookahead", 0, 2, 7, 4, { scope: site }), W_("lifts", 7, 2, 3, 4, { scope: site }),
      W_("critical", 0, 6, 4, 2, { scope: site }), W_("milestones", 4, 6, 3, 2, { scope: site }), W_("crew", 7, 6, 3, 2, { scope: site, threshold: 12 }),
      W_("text", 10, 4, 2, 2, { text: "Upper office lift Thursday 22APR2027. Exclusion zone on the north edge from 06:30.", tone: "warn" }), W_("qr", 10, 6, 2, 2)] },
    { id: "portfolio-overview", name: "Portfolio overview", rows: 8, widgets: [
      W_("kpi", 0, 0, 2, 2, { metric: "cpispi", scope: "ALL" }), W_("kpi", 2, 0, 2, 2, { metric: "exposure", scope: "ALL", threshold: 5000000 }), W_("kpi", 4, 0, 2, 2, { metric: "reqs", scope: "ALL" }), W_("kpi", 6, 0, 2, 2, { metric: "rfis", scope: "ALL", threshold: 10 }),
      W_("drawing", 8, 0, 4, 4, { drawing: "city", scope: "ALL" }), W_("heat", 0, 2, 3, 3, { scope: "ALL" }), W_("commitments", 3, 2, 5, 3, { scope: "ALL" }),
      W_("milestones", 0, 5, 4, 3, { scope: "ALL", threshold: 30 }), W_("drawing", 4, 5, 4, 3, { drawing: "constellation", scope: "ALL" }), W_("drawing", 8, 4, 4, 4, { drawing: "landscape", scope: "ALL" })] },
    { id: "safety-and-quality", name: "Safety and quality", rows: 8, widgets: [
      W_("text", 0, 0, 8, 2, { title: "Safety notice", text: "Safety stand-down Thursday 22APR2027, 07:00 at the site offices.\nGoal posts and a spotter on the north edge, under the line, every lift.", tone: "bad" }),
      W_("kpi", 8, 0, 2, 2, { metric: "actions", scope: "ALL" }), W_("kpi", 10, 0, 2, 2, { metric: "reqs", scope: site }),
      W_("safety", 0, 2, 5, 3, { scope: "ALL" }), W_("reqs", 5, 2, 3, 3, { scope: site }), W_("actions", 8, 2, 4, 3, { scope: "ALL" }),
      W_("rfis", 0, 5, 4, 3, { scope: "ALL" }), W_("heat", 4, 5, 3, 3, { scope: "ALL" }), W_("lifts", 7, 5, 3, 3, { scope: site }), W_("weather", 10, 5, 2, 3)] },
  ];
  for (const l of ls) { const n = {}; for (const w of l.widgets) { n[w.type] = (n[w.type] || 0) + 1; w.id = `${w.type}-${n[w.type]}`; } }
  return ls;
}

// ---------------------------------------------------------------- kept in this browser, with an undo
const slug = s => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "layout";
const clampW = (w, rows) => { const t = TYPES[w.type]; w.w = Math.max(t.min[0], Math.min(COLS, Math.round(w.w) || t.size[0])); w.h = Math.max(t.min[1], Math.min(rows, Math.round(w.h) || t.size[1])); w.x = Math.max(0, Math.min(COLS - w.w, Math.round(w.x) || 0)); w.y = Math.max(0, Math.min(rows - w.h, Math.round(w.y) || 0)); return w; };
function fresh() { const ls = PRESETS(); return { v: 1, layouts: ls, current: ls[0].id, show: { theme: "dark", rotate: false, secs: 45, list: ls.map(l => l.id) } }; }
function load() {
  let s = null; try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
  if (!s || s.v !== 1 || !Array.isArray(s.layouts) || !s.layouts.length) return fresh();
  s.layouts = s.layouts.filter(l => l && typeof l.id === "string" && Array.isArray(l.widgets)).map(l => { const rows = Math.max(4, Math.min(MAXROWS, Math.round(l.rows) || 8));
    return { id: slug(l.id), name: String(l.name || l.id).slice(0, 80), rows, widgets: l.widgets.filter(w => w && TYPES[w.type] && typeof w.id === "string").map(w => clampW({ id: slug(w.id), type: w.type, x: +w.x, y: +w.y, w: +w.w, h: +w.h, o: w.o && typeof w.o === "object" ? w.o : {} }, rows)) }; });
  if (!s.layouts.length) return fresh();
  if (!s.layouts.some(l => l.id === s.current)) s.current = s.layouts[0].id;
  const sh = s.show && typeof s.show === "object" ? s.show : {};
  s.show = { theme: sh.theme === "light" ? "light" : "dark", rotate: !!sh.rotate, secs: Math.max(10, Math.min(3600, Math.round(sh.secs) || 45)), list: Array.isArray(sh.list) ? sh.list.filter(id => s.layouts.some(l => l.id === id)) : s.layouts.map(l => l.id) };
  return s;
}
let S = load();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const undoStack = [];
const L = () => S.layouts.find(l => l.id === S.current) || S.layouts[0];
function change(f) { undoStack.push(JSON.stringify(S)); if (undoStack.length > 50) undoStack.shift(); f(); save(); }

// ---------------------------------------------------------------- placing widgets on the grid
const overlaps = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const inBounds = (r, rows) => r.x >= 0 && r.y >= 0 && r.x + r.w <= COLS && r.y + r.h <= rows;
const free = (l, r, except = []) => inBounds(r, l.rows) && !l.widgets.some(o => !except.includes(o.id) && overlaps(o, r));
// where a widget could go if it's dropped on another: the two swap places, when both fit
function swapFor(l, w, cand) {
  const hit = l.widgets.filter(o => o.id !== w.id && overlaps(o, cand)); if (hit.length !== 1) return null;
  const b = hit[0], a2 = { x: b.x, y: b.y, w: w.w, h: w.h }, b2 = { x: w.x, y: w.y, w: b.w, h: b.h };
  return inBounds(a2, l.rows) && inBounds(b2, l.rows) && !overlaps(a2, b2) && free(l, a2, [w.id, b.id]) && free(l, b2, [w.id, b.id]) ? { b, a2, b2 } : null;
}
function spotFor(l, w, h) { for (let y = 0; y + h <= l.rows; y++) for (let x = 0; x + w <= COLS; x++) if (free(l, { x, y, w, h })) return { x, y }; return null; }

// ---------------------------------------------------------------- drawing a widget
// the scope most of a layout's widgets look at: named once in the top bar, and on a widget only when it differs
const domScope = l => { const n = {}; for (const w of l.widgets) if (!TYPES[w.type].free) { const k = validScope(w.o.scope) ? w.o.scope : ""; n[k] = (n[k] || 0) + 1; } return Object.entries(n).sort((a, b) => b[1] - a[1])[0]?.[0] ?? ""; };
function widgetEl(w, mode, dom = "") {
  const el = document.createElement("section"), hid = `cc-${mode}-${w.id}`, title = titleOfW(w), sc = validScope(w.o.scope) ? w.o.scope : "", own = !TYPES[w.type].free && sc !== dom;
  el.className = `cc-w cc-t-${w.type}`; el.dataset.id = w.id; el.setAttribute("aria-labelledby", hid);
  el.style.gridArea = `${w.y + 1} / ${w.x + 1} / span ${w.h} / span ${w.w}`;
  el.innerHTML = `<header class="cc-wh"><h2 id="${hid}">${esc(title)}</h2>${own ? `<span class="cc-scope">${esc(scopeName(sc))}</span>` : ""}${mode === "build" ? `<span class="cc-tools"><button type="button" class="cc-tb" data-wact="ask" aria-label="Ask about ${esc(title)}" title="Ask about this tile">?</button><button type="button" class="cc-tb" data-wact="opts" aria-label="Options for ${esc(title)}" title="Options">⚙</button><button type="button" class="cc-tb" data-wact="remove" aria-label="Remove ${esc(title)}" title="Remove (Delete)">×</button></span>` : ""}</header><div class="cc-body"></div>${mode === "build" ? `<span class="cc-rz" title="Drag to resize" aria-hidden="true"></span>` : ""}`;
  if (mode === "build") { el.tabIndex = 0; el.setAttribute("aria-roledescription", "widget"); el.setAttribute("aria-describedby", "cc-kbhelp"); }
  return el;
}
function fill(el, w) {
  const body = el.querySelector(".cc-body"), t = TYPES[w.type];
  try { body.innerHTML = withScope(w.o.scope, () => t.render(w.o, w)); if (t.mount) withScope(w.o.scope, () => t.mount(body, w.o)); fitIn(body); }
  catch (e) { console.error("Control centre widget", w.id, e); body.innerHTML = `<p class="cc-empty bad">This widget couldn't draw: ${esc(e.message)}</p>`; }
}
// make it fit: big numbers and announcements shrink until they fit their box; long lists show what fits and say how many more
function fitIn(root) {
  for (const el of root.querySelectorAll("[data-fit-text]")) { el.style.fontSize = ""; let fs = parseFloat(getComputedStyle(el).fontSize) || 16;
    const wOnly = el.dataset.fitText === "w";   // (a number's height is set by its box; only its width can spill)
    const box = el.parentElement;
    for (let k = 0; k < 40 && fs > 9 && (el.scrollWidth > el.clientWidth + 1 || (wOnly ? box.scrollHeight > box.clientHeight + 1 : el.scrollHeight > el.clientHeight + 1)); k++) { fs *= 0.92; el.style.fontSize = fs + "px"; } }
  for (const ul of root.querySelectorAll("[data-fit-list]")) {
    const items = [...ul.children]; let more = null, hidden = 0;
    const over = () => ul.scrollHeight > ul.clientHeight + 1;
    for (let i = items.length - 1; i >= 0 && over(); i--) { items[i].hidden = true; hidden++;
      if (!more) { more = document.createElement("li"); more.className = "cc-more"; ul.appendChild(more); }
      more.textContent = `+ ${hidden} more`; }
    // a day heading left alone at the foot says nothing: hide it too
    const vis = items.filter(i => !i.hidden); if (hidden && vis.length && vis[vis.length - 1].classList.contains("cc-dh")) { vis[vis.length - 1].hidden = true; }
  }
}
// the screen's top bar, the same in the preview and on the wall
const clockText = () => `${fdate(D.TODAY)} ${hhmm()}`;
const topBar = (l, mode) => `<header class="cc-ptop"><div class="cc-ptitle">${mode === "show" ? `<h1>${esc(l.name)}</h1>` : `<p class="cc-h1">${esc(l.name)}</p>`}<p class="cc-psub">${esc(scopeName(domScope(l)))}${mode === "show" ? "" : " · preview of the big screen"}</p></div>
  ${mode === "show" ? `<div class="cc-dots" aria-hidden="true"></div>` : ""}<div class="cc-clock"><b class="cc-time">${clockText()}</b><small>demo date · ${mode === "show" ? `refreshed ${hhmm()}` : "time now"}</small></div>
  <span class="cc-demo" title="Not production software. All data is fictional.">Demo · fictional data</span>${mode === "show" ? `<button type="button" class="cc-exit" aria-label="Exit the big screen (Esc)">Exit <kbd>Esc</kbd></button>` : ""}</header>`;
function drawStage(stage, l, mode, keepArt) {
  const old = keepArt ? new Map([...stage.querySelectorAll(".cc-w")].map(e => [e.dataset.id, e])) : new Map();
  stage.style.gridTemplateRows = `repeat(${l.rows}, minmax(0, 1fr))`;
  const cells = mode === "build" ? Array.from({ length: l.rows * COLS }, (_, i) => `<span class="cc-cell" style="grid-area:${Math.floor(i / COLS) + 1} / ${i % COLS + 1}"></span>`).join("") : "";
  const kept = [], dom = domScope(l);
  for (const [id, e] of old) { const w = l.widgets.find(x => x.id === id); if (w && TYPES[w.type].art) { e.remove(); kept.push([w, e]); } }
  stage.innerHTML = cells;
  for (const w of l.widgets) { const k = kept.find(([x]) => x === w); if (k) { k[1].style.gridArea = `${w.y + 1} / ${w.x + 1} / span ${w.h} / span ${w.w}`; stage.appendChild(k[1]); continue; } const el = widgetEl(w, mode, dom); stage.appendChild(el); fill(el, w); }
}

// ---------------------------------------------------------------- builder mode
let B = null;   // the builder on the page now: { root, frame, stage, side, sel }
let kbBound = false;
export function controlApp(host, header) {
  S = load();
  host.innerHTML = (header || "") + `<div class="cc" data-cc>
    <div class="cc-bar" role="toolbar" aria-label="Layouts">
      <label class="cc-lsel"><span>Layout</span><select data-k="layout"></select></label>
      <button type="button" class="btn small" data-act="new">New</button><button type="button" class="btn small" data-act="dup">Duplicate</button><button type="button" class="btn small" data-act="del">Delete</button><button type="button" class="btn small" data-act="presets">Restore the presets</button>
      <button type="button" class="btn small" data-act="undo" aria-keyshortcuts="Control+Z">↶ Undo</button>
      <span class="cc-sp"></span><button type="button" class="btn small cc-askbtn" data-act="ai" aria-expanded="false" aria-controls="cc-ai">✳ Ask</button><button type="button" class="btn main cc-go" data-act="show">▶ Put it on the big screen</button></div>
    <div class="cc-pal" role="group" aria-label="Add a widget"><span class="cc-pal-h">Add</span>${PALETTE.map(([t, o], i) => `<button type="button" class="cc-pi" data-add="${i}">${icon(TYPES[t].icon)}${esc(paletteName(t, o))}</button>`).join("")}</div>
    <div class="cc-work"><div class="cc-framewrap"><div class="cc-frame cc-${S.show.theme}"></div></div><aside class="cc-side" aria-label="Options"></aside><aside class="cc-ai" id="cc-ai" hidden></aside></div>
    <p class="cc-help" id="cc-kbhelp">Drag a widget by its title bar to move it, or drag its corner to resize it; drop it on another to swap them. With the keyboard: Tab to a widget, arrows move it, Shift and arrows resize it, Delete removes it, Enter opens its options. Ctrl+Z undoes the last change.</p>
    <p class="sr" aria-live="polite" data-live></p></div>`;
  const root = host.querySelector("[data-cc]");
  B = { root, frame: root.querySelector(".cc-frame"), side: root.querySelector(".cc-side"), sel: null, ai: null };
  if (aiOpen) toggleAi(true);
  wireBuilder(B);
  drawAll();
  if (!kbBound) { kbBound = true; document.addEventListener("keydown", globalKeys); }
  // the preview's text is sized from the preview's height, as the wall's is from the screen's
  const ro = new ResizeObserver(() => { if (!root.isConnected) { ro.disconnect(); return; } sizeFrame(); clearTimeout(B.rt); B.rt = setTimeout(() => B && B.root === root && restage(), 160); });
  ro.observe(B.frame);
  // a forecast tile follows its record as soon as FMC settles or starts updating
  const offF = FC.onChange(() => { if (!root.isConnected) return offF(); clearTimeout(B.ft); B.ft = setTimeout(() => B && B.root === root && L().widgets.some(w => w.o.metric === "forecast") && restage(), 300); });
  const clock = setInterval(() => { if (!root.isConnected) { clearInterval(clock); return; } const t = B.frame.querySelector(".cc-time"); if (t) t.textContent = clockText(); }, 5000);
}
const say = t => { const el = B && B.root.querySelector("[data-live]"); if (el) { el.textContent = ""; setTimeout(() => { el.textContent = t; }, 30); } };
function sizeFrame() { const r = B.frame.getBoundingClientRect(); B.frame.style.setProperty("--u", Math.max(3, Math.min(r.width, r.height) / 100) + "px"); }
function drawAll() {
  const l = L(), r = B.root;
  r.querySelector('[data-k="layout"]').innerHTML = S.layouts.map(x => `<option value="${esc(x.id)}"${x.id === l.id ? " selected" : ""}>${esc(x.name)}</option>`).join("");
  r.querySelector('[data-act="undo"]').disabled = !undoStack.length; r.querySelector('[data-act="del"]').disabled = S.layouts.length < 2;
  B.frame.className = `cc-frame cc-${S.show.theme}`;
  B.frame.innerHTML = topBar(l, "build") + `<div class="cc-stage" aria-label="${esc(l.name)}: ${l.widgets.length} widgets on a ${COLS} by ${l.rows} grid"></div>`;
  B.stage = B.frame.querySelector(".cc-stage"); B.dom = domScope(l); sizeFrame();
  if (B.sel && !l.widgets.some(w => w.id === B.sel)) B.sel = null;
  drawStage(B.stage, l, "build"); markSel(); drawSide();
}
function restage() { const f = document.activeElement, id = f && f.classList.contains("cc-w") && B.stage.contains(f) ? f.dataset.id : null; drawStage(B.stage, L(), "build", true); markSel(); if (id) focusW(id); }
function redrawWidget(w) { const el = B.stage.querySelector(`.cc-w[data-id="${CSS.escape(w.id)}"]`); if (!el) return drawAll(); const l = L(); if (domScope(l) !== B.dom) return drawAll(); const n = widgetEl(w, "build", B.dom); el.replaceWith(n); fill(n, w); markSel(); B.root.querySelector('[data-act="undo"]').disabled = !undoStack.length; }
function markSel() { for (const e of B.stage.querySelectorAll(".cc-w")) { const on = e.dataset.id === B.sel; e.classList.toggle("cc-sel", on); e.setAttribute("aria-current", on ? "true" : "false"); } }
function select(id, focusOpts) { if (B.sel !== id) { B.sel = id; markSel(); drawSide(); } if (focusOpts) { const f = B.side.querySelector("input, select, textarea"); if (f) { f.focus(); if (matchMedia("(max-width: 1279px)").matches) B.side.scrollIntoView({ block: "nearest", behavior: "smooth" }); } } }
const focusW = id => { const e = B.stage.querySelector(`.cc-w[data-id="${CSS.escape(id)}"]`); if (e) e.focus({ preventScroll: true }); };

function drawSide() {
  const l = L(), w = l.widgets.find(x => x.id === B.sel), sh = S.show;
  const wpart = w ? (() => { const th = thOf(w), t = TYPES[w.type];
    return `<section class="cc-sec"><h2>${esc(titleOfW(w))} <small>${esc(t.name.toLowerCase())} · ${esc(w.id)}</small></h2>
      <label><span>Title</span><input data-o="title" value="${esc(w.o.title || "")}" placeholder="${esc(defTitle(w))}"></label>
      ${t.free ? "" : `<label><span>Shows</span><select data-o="scope">${scopeOptions()}</select></label>`}
      ${w.type === "kpi" ? `<label><span>Number</span><select data-o="metric">${Object.entries(METRICS).map(([k, m]) => `<option value="${k}"${(w.o.metric || "rfis") === k ? " selected" : ""}>${esc(m.label)}</option>`).join("")}</select></label>` : ""}
      ${w.type === "drawing" ? `<label><span>Picture</span><select data-o="drawing">${Object.entries(DRAWINGS).map(([k, [n]]) => `<option value="${k}"${(w.o.drawing || "city") === k ? " selected" : ""}>${esc(n)}</option>`).join("")}</select></label>` : ""}
      ${w.type === "text" ? `<label><span>Text</span><textarea data-o="text" rows="4">${esc(w.o.text || "")}</textarea></label><label><span>Tone</span><select data-o="tone">${[["open", "Information"], ["good", "Good news"], ["warn", "Caution"], ["bad", "Danger"]].map(([v, n]) => `<option value="${v}"${(w.o.tone || "open") === v ? " selected" : ""}>${n}</option>`).join("")}</select></label>` : ""}
      ${w.type === "qr" ? `<label><span>Link</span><input data-o="url" value="${esc(w.o.url || "")}" placeholder="${esc(workspaceUrl())}"></label>` : ""}
      ${th ? `<label><span>${esc(th[0])}</span><input data-o="threshold" type="number" step="any" value="${esc(w.o.threshold ?? "")}" placeholder="${th[1]}"></label>` : ""}
      <p class="cc-pos">Column ${w.x + 1}, row ${w.y + 1} · ${w.w} × ${w.h}</p>
      <div class="cc-row2"><button type="button" class="btn small" data-act="remove">Remove</button><button type="button" class="btn small" data-act="deselect">Done</button></div></section>`; })()
    : `<section class="cc-sec cc-hint"><h2>Widget options</h2><p>Select a widget to set its title, what it shows (a project, a portfolio or everything) and its threshold.</p></section>`;
  B.side.innerHTML = wpart + `<section class="cc-sec"><h2>This layout</h2><label><span>Name</span><input data-l="name" value="${esc(l.name)}"></label><label><span>Rows</span><input data-l="rows" type="number" min="4" max="${MAXROWS}" value="${l.rows}"></label></section>
    <section class="cc-sec"><h2>On the big screen</h2><fieldset class="cc-seg"><legend>Look</legend>${[["dark", "Dark"], ["light", "Light"]].map(([v, n]) => `<label><input type="radio" name="cc-theme" data-s="theme" value="${v}"${sh.theme === v ? " checked" : ""}> ${n}</label>`).join("")}</fieldset>
      <label class="cc-chk"><input type="checkbox" data-s="rotate"${sh.rotate ? " checked" : ""}> Rotate through layouts</label>
      <label><span>Every (seconds)</span><input type="number" min="10" max="3600" data-s="secs" value="${sh.secs}"${sh.rotate ? "" : " disabled"}></label>
      <fieldset class="cc-list2"${sh.rotate ? "" : " disabled"}><legend>Layouts in the rotation</legend>${S.layouts.map(x => `<label class="cc-chk"><input type="checkbox" data-s="list" value="${esc(x.id)}"${sh.list.includes(x.id) ? " checked" : ""}> ${esc(x.name)}</label>`).join("")}</fieldset>
      <p class="cc-note2">Full screen, CORE's menus hidden, refreshed from the records every ${REFRESH} seconds. Esc or Exit comes back here.</p></section>`;
  const sc = B.side.querySelector('[data-o="scope"]'); if (sc && w) sc.value = validScope(w.o.scope) ? w.o.scope : "";
}

function wireBuilder(b) {
  const r = b.root;
  r.addEventListener("click", e => {
    const a = e.target.closest("[data-act]"), add = e.target.closest("[data-add]"), wa = e.target.closest("[data-wact]");
    if (add) { const [t, o] = PALETTE[+add.dataset.add]; addWidget(t, o); return; }
    if (wa) { const id = wa.closest(".cc-w").dataset.id; if (wa.dataset.wact === "remove") removeWidget(id); else if (wa.dataset.wact === "ask") askAbout(id); else select(id, true); return; }
    if (!a) return; const act = a.dataset.act, l = L();
    if (act === "ai") toggleAi();
    else if (act === "show") present(a);
    else if (act === "undo") doUndo();
    else if (act === "new") { const name = prompt("Name the new layout", "New layout"); if (!name) return; change(() => { const id = uniqueLayoutId(name); S.layouts.push({ id, name: name.trim().slice(0, 80), rows: 8, widgets: [] }); S.current = id; S.show.list.push(id); }); B.sel = null; drawAll(); say(`New layout ${name}. Add widgets from the list above it.`); }
    else if (act === "dup") { change(() => { const c = JSON.parse(JSON.stringify(l)); c.name = l.name + " (copy)"; c.id = uniqueLayoutId(c.name); S.layouts.push(c); S.current = c.id; }); drawAll(); say(`Duplicated as ${l.name} (copy)`); }
    else if (act === "del") { if (S.layouts.length < 2) return; change(() => { S.layouts = S.layouts.filter(x => x.id !== l.id); S.show.list = S.show.list.filter(id => id !== l.id); S.current = S.layouts[0].id; }); B.sel = null; drawAll(); toast(`${l.name} deleted`, ["Undo", doUndo]); }
    else if (act === "presets") { change(() => { for (const p of PRESETS()) { const at = S.layouts.findIndex(x => x.id === p.id); if (at >= 0) S.layouts[at] = p; else S.layouts.push(p); if (!S.show.list.includes(p.id)) S.show.list.push(p.id); } }); B.sel = null; drawAll(); toast("The three presets are back as they came", ["Undo", doUndo]); }
    else if (act === "remove" && b.sel) removeWidget(b.sel);
    else if (act === "deselect") { const id = b.sel; b.sel = null; markSel(); drawSide(); if (id) focusW(id); }
  });
  r.addEventListener("change", e => {
    const t = e.target;
    if (t.dataset.k === "layout") { S.current = t.value; save(); B.sel = null; drawAll(); return; }
    if (t.dataset.s) { change(() => { const sh = S.show; if (t.dataset.s === "theme") sh.theme = t.value === "light" ? "light" : "dark"; else if (t.dataset.s === "rotate") sh.rotate = t.checked; else if (t.dataset.s === "secs") sh.secs = Math.max(10, Math.min(3600, Math.round(+t.value) || 45)); else if (t.dataset.s === "list") sh.list = [...B.side.querySelectorAll('[data-s="list"]:checked')].map(x => x.value); });
      if (t.dataset.s === "theme") B.frame.className = `cc-frame cc-${S.show.theme}`; if (t.dataset.s === "rotate") drawSide(); B.root.querySelector('[data-act="undo"]').disabled = false; return; }
    if (t.dataset.l === "rows") { const l = L(), n = Math.max(4, Math.min(MAXROWS, Math.round(+t.value) || l.rows)), low = Math.max(0, ...l.widgets.map(w => w.y + w.h));
      if (n < low) { toast(`A widget reaches row ${low}: move it up first`); t.value = l.rows; return; } if (n !== l.rows) { change(() => { l.rows = n; }); drawAll(); } return; }
    if (t.dataset.o && (t.tagName === "SELECT")) setOpt(t.dataset.o, t.value, true);
  });
  // typing in a field changes the widget as you type; one undo for the whole edit
  let editing = null;
  r.addEventListener("input", e => { const t = e.target;
    if (t.dataset.o && t.tagName !== "SELECT") { setOpt(t.dataset.o, t.value, editing !== t); editing = t; }
    else if (t.dataset.l === "name") { const l = L(); if (editing !== t) { change(() => {}); editing = t; } l.name = t.value.slice(0, 80) || l.name; save(); const o = r.querySelector(`[data-k="layout"] option[value="${CSS.escape(l.id)}"]`); if (o) o.textContent = l.name; const h = B.frame.querySelector(".cc-h1"); if (h) h.textContent = l.name; } });
  r.addEventListener("focusout", e => { if (e.target === editing) editing = null; });
  // drag to move, drag the corner to resize (mouse, pen and touch alike)
  let drag = null;
  r.addEventListener("pointerdown", e => {
    const el = e.target.closest(".cc-stage .cc-w"); if (!el || e.button > 0) return;
    select(el.dataset.id);
    const rz = e.target.closest(".cc-rz"), hd = e.target.closest(".cc-wh"); if (!rz && (!hd || e.target.closest("button"))) return;
    e.preventDefault(); el.focus({ preventScroll: true });
    const l = L(), w = l.widgets.find(x => x.id === el.dataset.id), sr = B.stage.getBoundingClientRect(), cs = getComputedStyle(B.stage), gap = parseFloat(cs.columnGap) || 0, pad = parseFloat(cs.paddingLeft) || 0, padT = parseFloat(cs.paddingTop) || 0;
    const px = (sr.width - 2 * pad + gap) / COLS, py = (sr.height - 2 * padT + gap) / l.rows;
    const ghost = document.createElement("div"); ghost.className = "cc-ghost"; B.stage.appendChild(ghost);
    drag = { el, w, mode: rz ? "size" : "move", sx: e.clientX, sy: e.clientY, px, py, cand: { x: w.x, y: w.y, w: w.w, h: w.h }, ghost, id: e.pointerId };
    try { el.setPointerCapture(e.pointerId); } catch (err) {}
    el.classList.add("cc-dragging"); place(ghost, drag.cand, "ok");
  });
  r.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return; const d = drag, l = L(), t = TYPES[d.w.type], dx = e.clientX - d.sx, dy = e.clientY - d.sy, cx = Math.round(dx / d.px), cy = Math.round(dy / d.py);
    d.cand = d.mode === "move" ? { x: Math.max(0, Math.min(COLS - d.w.w, d.w.x + cx)), y: Math.max(0, Math.min(l.rows - d.w.h, d.w.y + cy)), w: d.w.w, h: d.w.h }
      : { x: d.w.x, y: d.w.y, w: Math.max(t.min[0], Math.min(COLS - d.w.x, d.w.w + cx)), h: Math.max(t.min[1], Math.min(l.rows - d.w.y, d.w.h + cy)) };
    if (d.mode === "move") d.el.style.transform = `translate(${dx}px, ${dy}px)`;
    const ok = free(l, d.cand, [d.w.id]), sw = !ok && d.mode === "move" && swapFor(l, d.w, d.cand);
    place(d.ghost, sw ? sw.a2 : d.cand, ok ? "ok" : sw ? "swap" : "bad"); d.ghost.dataset.say = ok ? "" : sw ? `Swap with ${titleOfW(sw.b)}` : "No room here";
  });
  const end = e => {
    if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; d.el.style.transform = ""; d.el.classList.remove("cc-dragging"); d.ghost.remove();
    if (e.type === "pointercancel") return;
    const c = d.cand, same = c.x === d.w.x && c.y === d.w.y && c.w === d.w.w && c.h === d.w.h; if (same) return;
    tryPlace(d.w, c, d.mode, false);
  };
  r.addEventListener("pointerup", end); r.addEventListener("pointercancel", end);
  // the keyboard: arrows move, Shift and arrows resize, Delete removes, Enter opens the options
  r.addEventListener("keydown", e => {
    const el = e.target.closest && e.target.closest(".cc-stage .cc-w"); if (!el || e.target !== el) return;
    const l = L(), w = l.widgets.find(x => x.id === el.dataset.id); if (!w) return;
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (d) { e.preventDefault(); select(w.id); tryPlace(w, e.shiftKey ? { x: w.x, y: w.y, w: w.w + d[0], h: w.h + d[1] } : { x: w.x + d[0], y: w.y + d[1], w: w.w, h: w.h }, e.shiftKey ? "size" : "move", true); }
    else if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); removeWidget(w.id); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(w.id, true); }
    else if (e.key === "Escape" && B.sel) { B.sel = null; markSel(); drawSide(); }
  });
  r.addEventListener("focusin", e => { const el = e.target.classList && e.target.classList.contains("cc-w") && e.target.closest(".cc-stage") ? e.target : null; if (el && B.sel !== el.dataset.id) select(el.dataset.id); });
}
const place = (g, c, cls) => { g.style.gridArea = `${c.y + 1} / ${c.x + 1} / span ${c.h} / span ${c.w}`; g.className = "cc-ghost " + cls; };
function uniqueLayoutId(name) { let id = slug(name), k = 2; while (S.layouts.some(l => l.id === id)) id = `${slug(name)}-${k++}`; return id; }
function setOpt(k, v, newUndo) {
  const l = L(), w = l.widgets.find(x => x.id === B.sel); if (!w) return;
  const apply = () => { if (v === "" || v == null) delete w.o[k]; else w.o[k] = k === "threshold" ? +v : v; };
  if (newUndo) change(apply); else { apply(); save(); }
  redrawWidget(w);
  if (k === "metric" || k === "drawing" || k === "scope") { const keep = document.activeElement && document.activeElement.dataset.o; drawSide(); const f = keep && B.side.querySelector(`[data-o="${keep}"]`); if (f) f.focus(); }
}
function tryPlace(w, c, mode, kb) {
  const l = L(), t = TYPES[w.type];
  if (mode === "size" && (c.w < t.min[0] || c.h < t.min[1])) { say(`${titleOfW(w)} is as small as it goes`); return; }
  if (!inBounds(c, l.rows)) { say(mode === "size" ? "It reaches the edge of the screen" : "It's at the edge of the screen"); return; }
  if (free(l, c, [w.id])) { change(() => Object.assign(w, c)); }
  else { const sw = mode === "move" && swapFor(l, w, c); if (!sw) { say(kb ? "Something is in the way" : "No room there: make room first, or drop it on a widget to swap them"); if (!kb) toast("No room there: drop it on a widget to swap them, or make room first"); return; }
    change(() => { Object.assign(w, sw.a2); Object.assign(sw.b, sw.b2); }); say(`Swapped with ${titleOfW(sw.b)}`); }
  restage(); drawSide(); B.root.querySelector('[data-act="undo"]').disabled = false;
  focusW(w.id);
  if (mode === "size") say(`${titleOfW(w)}: ${w.w} columns by ${w.h} rows`); else if (free(l, w, [w.id])) say(`${titleOfW(w)} at column ${w.x + 1}, row ${w.y + 1}`);
}
function addWidget(type, o0) {
  const l = L(), t = TYPES[type], o = { ...o0 };
  if (type === "kpi") o.metric = o.metric || "rfis";
  let sz = t.size, at = spotFor(l, ...sz);
  if (!at) { sz = t.min; at = spotFor(l, ...sz); }
  let grow = 0; if (!at) { if (l.rows + sz[1] > MAXROWS) { toast("The screen is full: remove or shrink a widget first"); say("The screen is full"); return; } grow = sz[1]; at = { x: 0, y: l.rows }; }
  const n = Math.max(0, ...l.widgets.filter(w => w.type === type).map(w => +(/-(\d+)$/.exec(w.id) || [0, 0])[1])) + 1;
  const w = { id: `${type}-${n}`, type, x: at.x, y: at.y, w: sz[0], h: sz[1], o };
  change(() => { l.rows += grow; l.widgets.push(w); }); B.sel = w.id; drawAll(); focusW(w.id);
  say(`${titleOfW(w)} added at column ${w.x + 1}, row ${w.y + 1}${grow ? `; the screen grew to ${l.rows} rows` : ""}`);
}
function removeWidget(id) {
  const l = L(), w = l.widgets.find(x => x.id === id); if (!w) return;
  change(() => { l.widgets = l.widgets.filter(x => x.id !== id); }); if (B.sel === id) B.sel = null; drawAll();
  const next = B.stage.querySelector(".cc-w"); if (next) next.focus({ preventScroll: true });
  toast(`${titleOfW(w)} removed`, ["Undo", doUndo]); say(`${titleOfW(w)} removed. Ctrl+Z puts it back.`);
}
function doUndo() {
  const s = undoStack.pop(); if (!s) { say("Nothing to undo"); return; }
  S = JSON.parse(s); save(); if (B && B.root.isConnected) { drawAll(); say("Undone"); }
}
function globalKeys(e) {
  if (P) return presentKeys(e);
  if (!B || !B.root.isConnected) return;
  if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "z" && !/INPUT|TEXTAREA|SELECT/.test((e.target.tagName || ""))) { e.preventDefault(); doUndo(); }
}

// ---------------------------------------------------------------- present mode: the big screen
let P = null;
function present(from) {
  if (P) return;
  const sh = S.show, list = sh.rotate ? sh.list.filter(id => S.layouts.some(l => l.id === id)) : [];
  const order = list.length > 1 ? list : [S.current], at = Math.max(0, order.indexOf(S.current));
  const el = document.createElement("div"); el.className = `cc-screen cc-${sh.theme}`; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Control centre on the big screen");
  document.body.appendChild(el); document.body.classList.add("cc-presenting");
  P = { el, order, at, from, paused: false, timers: [], full: false };
  showLayout();
  const fs = el.requestFullscreen || el.webkitRequestFullscreen;
  if (fs) { try { const p = fs.call(el, { navigationUI: "hide" }); if (p && p.then) p.then(() => { if (P) P.full = true; }, () => {}); } catch (e) {} }
  P.onfs = () => { if (!P) return; const now = document.fullscreenElement || document.webkitFullscreenElement; if (now === P.el) P.full = true; else if (P.full) exitPresent(); };
  document.addEventListener("fullscreenchange", P.onfs); document.addEventListener("webkitfullscreenchange", P.onfs);
  // the clock each second, the records each minute, the next layout every N seconds
  P.timers.push(setInterval(() => { const t = el.querySelector(".cc-time"); if (t) t.textContent = clockText(); }, 1000));
  P.timers.push(setInterval(() => refresh(), REFRESH * 1000));
  // the pointer hides when it's still
  el.addEventListener("pointermove", () => { el.classList.remove("cc-idle"); clearTimeout(P.idle); P.idle = setTimeout(() => P && el.classList.add("cc-idle"), 3000); });
  el.addEventListener("click", e => { if (e.target.closest(".cc-exit")) exitPresent(); const d = e.target.closest("[data-go]"); if (d) { P.at = +d.dataset.go; showLayout(); } });
  P.size = ""; P.ro = new ResizeObserver(() => { const k = el.clientWidth + "x" + el.clientHeight; if (k === P.size) return; const first = !P.size; P.size = k; if (first) return; clearTimeout(P.rt); P.rt = setTimeout(() => { if (P) drawStage(P.stage, P.layout, "show", false); }, 250); });
  P.ro.observe(el);
  el.querySelector(".cc-exit").focus({ preventScroll: true });
}
function showLayout() {
  const l = S.layouts.find(x => x.id === P.order[P.at]) || L(); P.layout = l;
  P.el.innerHTML = topBar(l, "show") + `<div class="cc-stage" role="region" aria-label="${esc(l.name)}"></div>${P.order.length > 1 ? `<div class="cc-prog" aria-hidden="true"><i style="animation-duration:${S.show.secs}s"></i></div>` : ""}`;
  P.stage = P.el.querySelector(".cc-stage");
  const dots = P.el.querySelector(".cc-dots"); if (dots && P.order.length > 1) dots.innerHTML = P.order.map((id, k) => `<button type="button" data-go="${k}" class="${k === P.at ? "on" : ""}" title="${esc((S.layouts.find(x => x.id === id) || {}).name || id)}" tabindex="-1"></button>`).join("");
  const sub = P.el.querySelector(".cc-psub"); if (sub) sub.textContent = `${scopeName(domScope(l))} · ` + (P.order.length > 1 ? `${P.at + 1} of ${P.order.length}, next in ${S.show.secs} s` : `refreshed every ${REFRESH} s`);
  drawStage(P.stage, l, "show", false);
  P.el.classList.toggle("cc-paused", P.paused); schedule();
}
// the next layout, N seconds after this one came up (paused: not until Space again)
function schedule() { clearTimeout(P.rot); if (P.order.length > 1 && !P.paused) P.rot = setTimeout(() => P && step(1), S.show.secs * 1000); }
function step(d) { P.at = (P.at + d + P.order.length) % P.order.length; showLayout(); }
function refresh() {
  if (!P) return; drawStage(P.stage, P.layout, "show", true);
  const s = P.el.querySelector(".cc-clock small"); if (s) s.textContent = `demo date · refreshed ${hhmm()}`;
}
function presentKeys(e) {
  if (e.key === "Escape") { e.preventDefault(); exitPresent(); }
  else if (P.order.length > 1 && (e.key === "ArrowRight" || e.key === "PageDown")) { e.preventDefault(); step(1); }
  else if (P.order.length > 1 && (e.key === "ArrowLeft" || e.key === "PageUp")) { e.preventDefault(); step(-1); }
  else if (e.key === " " && P.order.length > 1) { e.preventDefault(); P.paused = !P.paused; if (P.paused) { P.el.classList.add("cc-paused"); clearTimeout(P.rot); const s = P.el.querySelector(".cc-psub"); if (s) s.textContent = `${scopeName(domScope(P.layout))} · rotation paused, Space to go on`; } else showLayout(); }
}
function exitPresent() {
  if (!P) return; const p = P; P = null;
  for (const t of p.timers) clearInterval(t); clearTimeout(p.rt); clearTimeout(p.rot); clearTimeout(p.idle); p.ro.disconnect();
  document.removeEventListener("fullscreenchange", p.onfs); document.removeEventListener("webkitfullscreenchange", p.onfs);
  if (document.fullscreenElement === p.el) { try { const r = document.exitFullscreen(); if (r && r.catch) r.catch(() => {}); } catch (e) {} }
  p.el.remove(); document.body.classList.remove("cc-presenting");
  if (p.from && p.from.isConnected) p.from.focus();
}

// ---------------------------------------------------------------- a QR code (byte mode, error correction M, versions 1 to 10)
// After Nayuki's reference: the data and its Reed-Solomon codewords, laid in the zigzag around the finder, timing and
// alignment patterns, masked by whichever of the eight masks leaves the fewest look-alike patterns.
const ECC_M = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26], BLOCKS_M = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
const rawModules = v => { let r = (16 * v + 128) * v + 64; if (v >= 2) { const n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; } return r; };
const dataCw = v => Math.floor(rawModules(v) / 8) - ECC_M[v] * BLOCKS_M[v];
const gmul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((y >>> i) & 1) * x; } return z & 255; };
function rsDiv(deg) { const r = new Array(deg).fill(0); r[deg - 1] = 1; let root = 1; for (let i = 0; i < deg; i++) { for (let j = 0; j < deg; j++) { r[j] = gmul(r[j], root); if (j + 1 < deg) r[j] ^= r[j + 1]; } root = gmul(root, 2); } return r; }
function rsRem(data, div) { const r = div.map(() => 0); for (const b of data) { const f = b ^ r.shift(); r.push(0); div.forEach((c, i) => { r[i] ^= gmul(c, f); }); } return r; }
export function qrMatrix(text) {
  const bytes = [...new TextEncoder().encode(text)];
  let v = 1; while (v <= 10 && 4 + (v < 10 ? 8 : 16) + bytes.length * 8 > dataCw(v) * 8) v++;
  if (v > 10) throw new Error("That link is too long for the QR code");
  const bits = [], put = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  put(4, 4); put(bytes.length, v < 10 ? 8 : 16); bytes.forEach(b => put(b, 8));
  const cap = dataCw(v) * 8; put(0, Math.min(4, cap - bits.length)); put(0, (8 - bits.length % 8) % 8);
  for (let p = 0xec; bits.length < cap; p ^= 0xec ^ 0x11) put(p, 8);
  const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(""), 2));
  // split into blocks, add error correction, interleave
  const nb = BLOCKS_M[v], ecl = ECC_M[v], raw = Math.floor(rawModules(v) / 8), nShort = nb - raw % nb, shortLen = Math.floor(raw / nb), div = rsDiv(ecl), blocks = [];
  for (let i = 0, k = 0; i < nb; i++) { const d = data.slice(k, k + shortLen - ecl + (i < nShort ? 0 : 1)); k += d.length; const ec = rsRem(d, div); if (i < nShort) d.push(0); blocks.push(d.concat(ec)); }
  const cw = []; for (let i = 0; i < blocks[0].length; i++) blocks.forEach((b, j) => { if (i !== shortLen - ecl || j >= nShort) cw.push(b[i]); });
  // the function patterns
  const N = v * 4 + 17, M = Array.from({ length: N }, () => new Array(N).fill(false)), F = Array.from({ length: N }, () => new Array(N).fill(false));
  const set = (x, y, d) => { M[y][x] = d; F[y][x] = true; };
  for (let i = 0; i < N; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  const finder = (cx, cy) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const x = cx + dx, y = cy + dy, d = Math.max(Math.abs(dx), Math.abs(dy)); if (x >= 0 && x < N && y >= 0 && y < N) set(x, y, d !== 2 && d !== 4); } };
  finder(3, 3); finder(N - 4, 3); finder(3, N - 4);
  const al = []; if (v > 1) { const n = Math.floor(v / 7) + 2, stepA = Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2; al.push(6); for (let p = N - 7; al.length < n; p -= stepA) al.splice(1, 0, p); }
  al.forEach((ax, i) => al.forEach((ay, j) => { if ((i === 0 && j === 0) || (i === 0 && j === al.length - 1) || (i === al.length - 1 && j === 0)) return; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(ax + dx, ay + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }));
  const format = mask => { const d = (0 << 3) | mask; let r = d; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); const b = ((d << 10) | r) ^ 0x5412, g = i => ((b >>> i) & 1) === 1;
    for (let i = 0; i <= 5; i++) set(8, i, g(i)); set(8, 7, g(6)); set(8, 8, g(7)); set(7, 8, g(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, g(i));
    for (let i = 0; i < 8; i++) set(N - 1 - i, 8, g(i)); for (let i = 8; i < 15; i++) set(8, N - 15 + i, g(i)); set(8, N - 8, true); };
  format(0);
  if (v >= 7) { let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25); const b = (v << 12) | r; for (let i = 0; i < 18; i++) { const bit = ((b >>> i) & 1) === 1, a = N - 11 + i % 3, c = Math.floor(i / 3); set(a, c, bit); set(c, a, bit); } }
  // the codewords, two columns at a time, up and down
  let i = 0; for (let right = N - 1; right >= 1; right -= 2) { if (right === 6) right = 5; for (let vert = 0; vert < N; vert++) for (let j = 0; j < 2; j++) { const x = right - j, up = ((right + 1) & 2) === 0, y = up ? N - 1 - vert : vert;
    if (!F[y][x] && i < cw.length * 8) { M[y][x] = ((cw[i >>> 3] >>> (7 - (i & 7))) & 1) === 1; i++; } } }
  const MASKS = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, x => x % 3 === 0, (x, y) => (x + y) % 3 === 0, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => x * y % 2 + x * y % 3 === 0, (x, y) => (x * y % 2 + x * y % 3) % 2 === 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0];
  const apply = m => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!F[y][x] && MASKS[m](x, y)) M[y][x] = !M[y][x]; };
  const penalty = () => { let p = 0, dark = 0;
    for (let a = 0; a < N; a++) for (const row of [true, false]) { let run = 1; for (let b = 1; b <= N; b++) { const same = b < N && (row ? M[a][b] === M[a][b - 1] : M[b][a] === M[b - 1][a]); if (same) run++; else { if (run >= 5) p += run - 2; run = 1; } } }
    for (let y = 0; y < N - 1; y++) for (let x = 0; x < N - 1; x++) { const c = M[y][x]; if (c === M[y][x + 1] && c === M[y + 1][x] && c === M[y + 1][x + 1]) p += 3; }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { if (M[y][x]) dark++; const rowP = x + 6 < N && [1, 0, 1, 1, 1, 0, 1].every((b, k) => M[y][x + k] === !!b), colP = y + 6 < N && [1, 0, 1, 1, 1, 0, 1].every((b, k) => M[y + k][x] === !!b); if (rowP) p += 40 / 2; if (colP) p += 40 / 2; }
    return p + Math.floor(Math.abs(dark * 20 - N * N * 10) / (N * N)) * 10; };
  let best = 0, low = Infinity; for (let m = 0; m < 8; m++) { apply(m); format(m); const p = penalty(); if (p < low) { low = p; best = m; } apply(m); }
  apply(best); format(best);
  return M;
}
function qrSvg(text) {
  const M = qrMatrix(text), N = M.length, q = 4; let d = "";
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (M[y][x]) d += `M${x + q} ${y + q}h1v1h-1z`;
  return `<svg viewBox="0 0 ${N + 2 * q} ${N + 2 * q}" shape-rendering="crispEdges" aria-hidden="true"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}

// ---------------------------------------------------------------- the control centre's assistant (ai.js does the asking)
let aiOpen = false;
function toggleAi(open = !aiOpen) {
  aiOpen = open; const el = B.root.querySelector(".cc-ai"), btn = B.root.querySelector('[data-act="ai"]');
  el.hidden = !open; btn.setAttribute("aria-expanded", String(open)); B.root.querySelector(".cc-work").classList.toggle("with-ai", open);
  if (open && !B.ai) B.ai = AI.mountPanel(el, controlAdapter, { title: "✳ Ask about the wall", intro: "It reads the tiles, says why one is red, explains a trend, and proposes tiles. A tile it makes waits for you to apply it." });
  if (open) el.querySelector("textarea").focus({ preventScroll: true });
}
// the ? on a tile: why it's red, what its trend says, or what it shows
function askAbout(id) {
  const w = L().widgets.find(x => x.id === id); if (!w) return; toggleAi(true);
  const t = readTile(w), q = t.colour === "red" || t.colour === "amber" ? `Why is the tile “${t.title}” (${id}) ${t.colour}?` : trendOf(w) ? `Explain the trend on “${t.title}” (${id}).` : `What does “${t.title}” (${id}) show, and what should we take from it?`;
  B.ai.ask(q);
}
// What it sees: the layout on screen, each tile's readout and colour, and, for one tile, why it's that colour, its trend
// and the records behind it. What it may propose: a new tile, a change to a tile, a whole new layout. Each arrives as
// a proposed change with a preview, and waits for a person to apply it; applying it is one step on the builder's undo.
const COLOUR = { bad: "red", warn: "amber", good: "green", open: "neutral" };
const textOf = html => { const d = document.createElement("div"); d.innerHTML = html; for (const s of d.querySelectorAll("svg, .cc-key")) s.remove(); return d.textContent.replace(/\s+/g, " ").trim(); };
function readTile(w) {
  const t = TYPES[w.type], sc = validScope(w.o.scope) ? w.o.scope : "", base = { id: w.id, type: w.type, kind: t.name, title: titleOfW(w), shows: t.free ? null : scopeName(sc), at: `column ${w.x + 1}, row ${w.y + 1}, ${w.w} × ${w.h}` };
  if (w.type === "drawing") return { ...base, colour: "neutral", readout: (DRAWINGS[w.o.drawing] || DRAWINGS.city)[1] };
  if (w.type === "kpi") { const m = METRICS[w.o.metric] || METRICS.rfis, th = num(w.o.threshold, m.th), r = withScope(w.o.scope, () => m.get(th));
    const tones = r.dual ? r.dual.map(x => x[2]) : [r.tone || (m.up ? upTone(r.v, th) : "open")], tone = tones.includes("bad") ? "bad" : tones.includes("warn") ? "warn" : tones[0];
    return { ...base, metric: w.o.metric || "rfis", value: r.dual ? r.dual.map(([l, v]) => `${l} ${v}`).join(", ") : r.text ?? r.v, threshold: th, thresholdMeans: m.thLabel, colour: COLOUR[tone] || "neutral", readout: r.sub,
      rule: m.up ? `Red at ${th} or more; amber from half of that; green below` : w.o.metric === "ppc" ? `Green at ${th}% or more; amber within 10 points; red below` : w.o.metric === "cpispi" ? `Green at ${th} or more; amber within 5%; red below` : w.o.metric === "milestone" ? `Amber when ${th} days away or closer` : w.o.metric === "people" ? (th ? `Red over ${th} people` : "No capacity set: never red") : "" }; }
  let html = ""; try { html = withScope(w.o.scope, () => t.render(w.o, w)); } catch (e) { return { ...base, colour: "neutral", readout: `It can't draw: ${e.message}` }; }
  const d = document.createElement("div"); d.innerHTML = html; const bad = d.querySelectorAll(".bad").length, warn = d.querySelectorAll(".warn, .late").length;
  const th = thOf(w);
  return { ...base, colour: bad ? "red" : warn ? "amber" : "neutral", marks: { red: bad, amber: warn }, threshold: th ? num(w.o.threshold, th[1]) : null, thresholdMeans: th ? th[0] : null, readout: textOf(html).slice(0, 1200) };
}
// the records behind a tile, and its trend where it has one
function behind(w) {
  const k = w.type === "kpi" ? w.o.metric || "rfis" : w.type, r0 = r => ({ id: r.id, title: titleOf(r) });
  return withScope(w.o.scope, () => {
    if (k === "rfis") return mine("rfis").filter(r => r.status === "Open").map(r => ({ ...r0(r), raised: r.on, needed: r.due, late: !!late(r), court: r.court || "", ageDays: today - day(r.on) }));
    if (k === "actions") return mine("actions").filter(r => r.status !== "Done").map(r => ({ ...r0(r), owner: r.owner, due: r.due, daysLate: late(r) ? today - day(r.due) : 0 })).sort((a, b) => b.daysLate - a.daysLate);
    if (k === "reqs") return mine("requirements").filter(siteReq).filter(r => r.status !== "Met").map(r => ({ ...r0(r), status: r.status, need: r.need, have: r.have }));
    if (k === "exposure" || k === "heat") return mine("risks").filter(r => r.status !== "Closed").sort((a, b) => b.p * b.i - a.p * a.i).slice(0, 20).map(r => ({ ...r0(r), likelihood: r.p, impact: r.i, score: r.p * r.i, cost: r.cost, trend: r.trend || "" }));
    if (k === "milestone" || k === "milestones") return plan().ms.slice(0, 10).map(m => ({ id: m.id, title: m.title, date: m.date, daysAway: day(m.date) - today }));
    if (k === "critical") return plan().critical.map(a => ({ id: a.id, title: a.name, start: a.start, finish: a.finish, slipDays: slip(a), waitingOn: waitingOn(a.id).length }));
    if (k === "commitments") return mine("commitments").filter(c => !frame(c)).map(c => ({ ...r0(c), budget: c.budget, value: c.value, invoiced: c.invoiced, overBy: Math.max(0, c.value - c.budget), status: c.status })).sort((a, b) => b.overBy - a.overBy).slice(0, 20);
    if (k === "people" || k === "crew") return working(today).map(a => ({ id: a.id, title: a.name, crew: a.crew, size: a.size }));
    if (k === "lookahead") return mine("activities").filter(a => a.pct < 100 && day(a.start) <= today + 21 && day(a.finish) >= today - 7).map(a => ({ id: a.id, title: a.name, start: a.start, finish: a.finish, pct: a.pct, float: a.float, critical: !!a.critical, lateStart: a.pct === 0 && day(a.start) < today }));
    if (k === "safety") return mine("safety").map(r => ({ ...r0(r), kind: r.kind, on: r.on, status: r.status }));
    if (k === "lifts") return mine("activities").filter(isLift).map(a => ({ id: a.id, title: a.name, start: a.start, finish: a.finish, pct: a.pct }));
    return [];
  });
}
function trendOf(w) {
  const k = w.type === "kpi" ? w.o.metric : w.type;
  return withScope(w.o.scope, () => {
    if (k === "ppc") return inView().flatMap(p => (D.ppc[p.id] || []).map(([week, f]) => ({ project: p.id, week, ppc: Math.round(f * 100) })));
    if (k === "cpispi") return evmInView().map(([m, pv, ev, ac]) => ({ month: m, cpi: +(ev / ac).toFixed(2), spi: +(ev / pv).toFixed(2), planned: pv, earned: ev, spent: ac }));
    if (k === "exposure" || k === "heat") return mine("risks").filter(r => r.status !== "Closed" && r.trend).map(r => ({ id: r.id, trend: r.trend }));
    return null;
  });
}
const findTile = (id, lid) => { const ls = lid ? S.layouts.filter(l => l.id === lid) : [L(), ...S.layouts.filter(l => l !== L())]; for (const l of ls) { const w = l.widgets.find(x => x.id === id); if (w) return { l, w }; } return null; };
// a tile as asked for, checked: the type, the number, what it shows, its threshold and size
function specOf(i, problems) {
  const type = String(i.type || ""); if (!TYPES[type]) return { error: `There's no tile of type ${type}. The types: ${Object.keys(TYPES).join(", ")}.` };
  const o = {}, t = TYPES[type];
  if (type === "kpi") { if (i.metric && !METRICS[i.metric]) return { error: `There's no headline number ${i.metric}. The numbers: ${Object.keys(METRICS).join(", ")}.` }; o.metric = i.metric || "rfis"; }
  if (type === "drawing") o.drawing = DRAWINGS[i.drawing] ? i.drawing : "city";
  if (i.scope) { if (validScope(i.scope)) o.scope = i.scope; else problems.push(`${i.scope} isn't a project or portfolio: it follows CORE's selector`); }
  if (i.threshold != null && i.threshold !== "" && isFinite(+i.threshold)) o.threshold = +i.threshold;
  if (i.title) o.title = String(i.title).slice(0, 80);
  if (type === "text") { o.text = String(i.text || "").slice(0, 600); o.tone = ["open", "good", "warn", "bad"].includes(i.tone) ? i.tone : "open"; }
  const w = Math.max(t.min[0], Math.min(COLS, Math.round(+i.w) || t.size[0])), h = Math.max(t.min[1], Math.min(MAXROWS, Math.round(+i.h) || t.size[1]));
  return { type, o, w, h };
}
const describeSpec = s => ({ tile: TYPES[s.type].name + (s.type === "kpi" ? `: ${METRICS[s.o.metric].label}` : ""), shows: TYPES[s.type].free ? "" : scopeName(s.o.scope || ""), size: `${s.w} × ${s.h}`, ...(s.o.threshold != null ? { threshold: s.o.threshold } : {}), ...(s.o.title ? { title: s.o.title } : {}), ...(s.o.text ? { text: s.o.text } : {}) });
// where it goes: the first free spot, or new rows at the foot while the screen has room
function placeFor(l, w, h) { const at = spotFor(l, w, h); if (at) return { ...at, rows: l.rows }; return l.rows + h <= MAXROWS ? { x: 0, y: l.rows, rows: l.rows + h } : null; }
const newId = (l, type) => `${type}-${Math.max(0, ...l.widgets.filter(w => w.type === type).map(w => +(/-(\d+)$/.exec(w.id) || [0, 0])[1])) + 1}`;
const fresh0 = () => { if (!(B && B.root.isConnected)) S = load(); };
const redrawIfOpen = () => { if (B && B.root.isConnected) drawAll(); };
const ensureCss = () => { if (!document.querySelector('link[href="control.css"]')) document.head.insertAdjacentHTML("beforeend", `<link rel="stylesheet" href="control.css">`); };
const mini = (specs, rows, style = "") => { ensureCss(); return `<div class="cc-frame cc-dark cc-mini" style="--u:3px;${style}"><div class="cc-stage" style="grid-template-rows:repeat(${rows},minmax(0,1fr))">${specs.map(s => { const w = { id: "preview", ...s }; let body = ""; try { body = withScope(s.o.scope, () => TYPES[s.type].render(s.o, w)); } catch (e) { body = ""; }
  return `<section class="cc-w cc-t-${s.type}" style="grid-area:${s.y + 1} / ${s.x + 1} / span ${s.h} / span ${s.w}"><header class="cc-wh"><h2>${esc(titleOfW(w))}</h2></header><div class="cc-body">${TYPES[s.type].art ? `<p class="cc-note">${esc((DRAWINGS[s.o.drawing] || DRAWINGS.city)[0])}</p>` : body}</div></section>`; }).join("")}</div></div>`; };
AI.kind("tile", {
  apply(k) { fresh0(); const l = S.layouts.find(x => x.id === k.target.id); if (!l) return { ok: false, said: `The layout ${k.target.id} is gone.` };
    const at = placeFor(l, k.spec.w, k.spec.h); if (!at) return { ok: false, said: `${l.name} is full: remove or shrink a tile first.` };
    const w = { id: newId(l, k.spec.type), type: k.spec.type, x: at.x, y: at.y, w: k.spec.w, h: k.spec.h, o: { ...k.spec.o } };
    change(() => { l.rows = at.rows; l.widgets.push(w); }); redrawIfOpen(); return { ok: true, said: `${titleOfW(w)} added to ${l.name} at column ${w.x + 1}, row ${w.y + 1}`, undo: { layout: l.id, id: w.id } }; },
  undo(k, u) { fresh0(); const l = S.layouts.find(x => x.id === u.layout); if (l) change(() => { l.widgets = l.widgets.filter(x => x.id !== u.id); }); redrawIfOpen(); return { ok: true }; },
  open: () => "#/control", preview: k => mini([{ ...k.spec, x: 0, y: 0, w: 1 }], k.spec.h, `--cols:1;aspect-ratio:${k.spec.w}/${k.spec.h * 0.75};max-width:${Math.min(100, k.spec.w * 12)}%`),
});
AI.kind("tile-change", {
  apply(k) { fresh0(); const l = S.layouts.find(x => x.id === k.target.id), w = l && l.widgets.find(x => x.id === k.tile); if (!w) return { ok: false, said: `${k.tile} isn't on that layout any more.` };
    const was = JSON.parse(JSON.stringify(w.o)); change(() => { for (const [f, v] of Object.entries(k.set)) { if (v === "" || v == null) delete w.o[f]; else w.o[f] = v; } }); redrawIfOpen(); return { ok: true, said: `${titleOfW(w)} changed`, undo: { layout: l.id, id: w.id, o: was } }; },
  undo(k, u) { fresh0(); const l = S.layouts.find(x => x.id === u.layout), w = l && l.widgets.find(x => x.id === u.id); if (w) change(() => { w.o = u.o; }); redrawIfOpen(); return { ok: true }; },
  open: () => "#/control",
});
AI.kind("layout", {
  apply(k) { fresh0(); const id = uniqueLayoutId(k.name); const l = { id, name: k.name, rows: k.rows, widgets: k.specs.map(s => ({ id: "", type: s.type, x: s.x, y: s.y, w: s.w, h: s.h, o: { ...s.o } })) };
    const n = {}; for (const w of l.widgets) { n[w.type] = (n[w.type] || 0) + 1; w.id = `${w.type}-${n[w.type]}`; }
    change(() => { S.layouts.push(l); S.show.list.push(id); S.current = id; }); redrawIfOpen(); return { ok: true, said: `Layout ${k.name} added, with ${l.widgets.length} tiles`, undo: { id } }; },
  undo(k, u) { fresh0(); change(() => { S.layouts = S.layouts.filter(x => x.id !== u.id); S.show.list = S.show.list.filter(x => x !== u.id); if (!S.layouts.some(x => x.id === S.current)) S.current = S.layouts[0].id; }); redrawIfOpen(); return { ok: true }; },
  open: () => "#/control", preview: k => mini(k.specs, k.rows),
});
const TILE_PROPS = { type: { type: "string", enum: Object.keys(TYPES) }, metric: { type: "string", enum: Object.keys(METRICS), description: "for a kpi (headline number) tile" }, scope: { type: "string", description: "a project or portfolio id, or ALL; leave out to follow CORE's selector" }, threshold: { type: "number" }, title: { type: "string" }, text: { type: "string", description: "for an announcement (text) tile" }, tone: { type: "string", enum: ["open", "good", "warn", "bad"], description: "for an announcement" }, drawing: { type: "string", enum: Object.keys(DRAWINGS) }, w: { type: "integer", description: `columns, of ${COLS}` }, h: { type: "integer", description: "rows" } };
export const controlAdapter = {
  feature: "control", name: "the control centre", records: true,
  context: () => { const l = L(); return `You're the control centre's assistant: war-room dashboards for a big screen, built from tiles on a ${COLS}-column grid. The layout on screen now is "${l.name}" (${l.id}, ${l.rows} rows); the others: ${S.layouts.filter(x => x !== l).map(x => `"${x.name}" (${x.id})`).join(", ") || "none"}.
Its tiles now (id, kind, title, what it shows, colour, readout):
${l.widgets.map(w => { const t = readTile(w); return `- ${t.id} · ${t.kind} · "${t.title}"${t.shows ? ` · ${t.shows}` : ""} · ${t.colour}${t.value != null ? ` · ${t.value}` : ""} · ${String(t.readout || "").slice(0, 160)}`; }).join("\n")}
Red means act now, amber watch; neutral means no known issues. Nothing is green for a summary (green is kept for a satisfied constraint, such as a requirement met), so never call a tile "on track". To say why a tile is its colour, read it with tile_detail: its threshold and rule, the records behind it, its trend; then name the records (ids) that make it so and what would turn it back. To explain a trend, read the trend from tile_detail and say what moved and the likely reason from the records. To make a tile, check tile_catalogue, then propose_tile (it waits for a person, with a preview); to change one, propose_tile_change; a whole wall, propose_layout. Keep tiles few and big: it's read from across a room.`; },
  tools: [
    { name: "tile_detail", description: "Everything about one tile: its readout, colour and the rule that sets it, its threshold, the records behind it (ids) and its trend where it has one.", input_schema: { type: "object", properties: { tile: { type: "string" }, layout: { type: "string" } }, required: ["tile"] },
      doing: i => `read ${i.tile}`, run: i => { const f = findTile(String(i.tile || ""), i.layout); if (!f) return { error: `No tile ${i.tile}. The tiles: ${L().widgets.map(w => w.id).join(", ")}` }; return JSON.stringify({ layout: f.l.name, ...readTile(f.w), behind: behind(f.w).slice(0, 30), trend: trendOf(f.w) }); } },
    { name: "wall_read", description: "Read every tile of a layout (the one on screen if none is named): id, kind, title, what it shows, colour and readout.", input_schema: { type: "object", properties: { layout: { type: "string" } } },
      doing: i => `read the ${i.layout || "current"} layout`, run: i => { const l = S.layouts.find(x => x.id === i.layout) || L(); return JSON.stringify({ layout: l.name, id: l.id, rows: l.rows, tiles: l.widgets.map(readTile) }); } },
    { name: "tile_catalogue", description: "The kinds of tile there are (with default sizes and what their threshold means), the headline numbers a kpi tile can show, and the projects and portfolios a tile can show.", input_schema: { type: "object", properties: {} },
      doing: () => "read the catalogue", run: () => JSON.stringify({ columns: COLS, maxRows: MAXROWS, types: Object.fromEntries(Object.entries(TYPES).map(([k, t]) => [k, { name: t.name, size: t.size, min: t.min, threshold: t.th || null, followsSelector: !t.free }])), metrics: Object.fromEntries(Object.entries(METRICS).map(([k, m]) => [k, { label: m.label, threshold: [m.thLabel, m.th] }])), drawings: Object.fromEntries(Object.entries(DRAWINGS).map(([k, [n]]) => [k, n])), scopes: [{ id: "ALL", title: "Every portfolio" }, ...db.portfolios.map(p => ({ id: p.id, title: p.title, kind: "portfolio" })), ...db.projects.map(p => ({ id: p.id, title: p.title, portfolio: p.portfolio }))] }) },
    { name: "propose_tile", proposes: true, description: "Propose a new tile on a layout (the one on screen if none is named). It arrives as a proposed change with a preview; a person applies it, and it goes in the first free spot.", input_schema: { type: "object", properties: { layout: { type: "string" }, ...TILE_PROPS, why: { type: "string" } }, required: ["type", "why"] },
      doing: i => `proposed a ${(TYPES[i.type] || {}).name || "tile"}`, run: i => { const l = S.layouts.find(x => x.id === i.layout) || L(), problems = [], s = specOf(i, problems); if (s.error) return s;
        if (!placeFor(l, s.w, s.h)) problems.push(`${l.name} has no room for ${s.w} × ${s.h} now`);
        return { card: { kind: "tile", module: "./control.js", target: { id: l.id, app: "control" }, title: `New tile on ${l.name}: ${titleOfW({ type: s.type, o: s.o })}`, spec: s, fields: describeSpec(s), why: String(i.why || "").slice(0, 400), problems } }; } },
    { name: "propose_tile_change", proposes: true, description: "Propose changing one tile: its title, the number it shows, what it shows, its threshold, or an announcement's text and tone. Only what's given changes.", input_schema: { type: "object", properties: { tile: { type: "string" }, layout: { type: "string" }, title: { type: "string" }, metric: { type: "string", enum: Object.keys(METRICS) }, scope: { type: "string" }, threshold: { type: "number" }, text: { type: "string" }, tone: { type: "string", enum: ["open", "good", "warn", "bad"] }, why: { type: "string" } }, required: ["tile", "why"] },
      doing: i => `proposed a change to ${i.tile}`, run: i => { const f = findTile(String(i.tile || ""), i.layout); if (!f) return { error: `No tile ${i.tile}.` }; const set = {}, problems = [];
        for (const k of ["title", "metric", "scope", "threshold", "text", "tone"]) if (i[k] != null) { if (k === "metric" && (f.w.type !== "kpi" || !METRICS[i[k]])) { problems.push("only a headline number tile has a metric"); continue; } if (k === "scope" && i[k] && !validScope(i[k])) { problems.push(`${i[k]} isn't a project or portfolio`); continue; } set[k] = k === "threshold" ? +i[k] : String(i[k]).slice(0, 600); }
        if (!Object.keys(set).length) return { error: problems.join("; ") || "Nothing to change." };
        return { card: { kind: "tile-change", module: "./control.js", target: { id: f.l.id, app: "control" }, tile: f.w.id, title: `${f.l.name}: ${titleOfW(f.w)} (${f.w.id})`, set, fields: set, before: Object.fromEntries(Object.keys(set).map(k => [k, f.w.o[k] ?? (k === "threshold" && thOf(f.w) ? thOf(f.w)[1] : k === "title" ? titleOfW(f.w) : k === "metric" && f.w.type === "kpi" ? "rfis" : null)])), why: String(i.why || "").slice(0, 400), problems } }; } },
    { name: "propose_layout", proposes: true, description: "Propose a whole new layout (a wall) with its tiles, placed in order on the grid (or where x and y say). It arrives as one proposed change with a preview.", input_schema: { type: "object", properties: { name: { type: "string" }, tiles: { type: "array", items: { type: "object", properties: { ...TILE_PROPS, x: { type: "integer" }, y: { type: "integer" } }, required: ["type"] } }, why: { type: "string" } }, required: ["name", "tiles", "why"] },
      doing: i => `proposed the layout ${i.name}`, run: i => { const problems = [], l = { rows: 8, widgets: [] }, specs = [];
        for (const t of (i.tiles || []).slice(0, 24)) { const s = specOf(t, problems); if (s.error) { problems.push(s.error); continue; }
          let at = Number.isInteger(t.x) && Number.isInteger(t.y) && free(l, { x: t.x, y: t.y, w: s.w, h: s.h }) ? { x: t.x, y: t.y, rows: l.rows } : placeFor(l, s.w, s.h);
          if (!at && l.rows < MAXROWS) { l.rows = MAXROWS; at = placeFor(l, s.w, s.h); } if (!at) { problems.push(`no room left for ${TYPES[s.type].name}`); continue; }
          l.rows = Math.max(l.rows, at.rows); const sp = { ...s, x: at.x, y: at.y }; l.widgets.push({ id: "x" + specs.length, ...sp }); specs.push(sp); }
        if (!specs.length) return { error: problems.join("; ") || "No tiles." };
        const name = String(i.name || "New layout").slice(0, 80);
        return { card: { kind: "layout", module: "./control.js", target: { id: name, app: "control" }, title: `New layout: ${name}`, name, rows: l.rows, specs, fields: { tiles: specs.map(s => titleOfW({ type: s.type, o: s.o })).join(", "), rows: l.rows }, why: String(i.why || "").slice(0, 400), problems } }; } },
  ],
  quick: [["What should we look at today?", "Read the wall on screen. What should the morning meeting look at today, most urgent first? Name the tiles, and the records behind them."],
    ["Why is anything red?", "For each red or amber tile on the screen, say why it's that colour (read it with tile_detail), name the records that make it so, and what would turn it green."],
    ["Explain a trend", () => ({ fill: "Explain the trend on " })],
    ["Make me a tile that shows…", () => ({ fill: "Make me a tile that shows " })],
    ["Build a wall for Thursday's safety stand-down", "Propose a new layout for Thursday's safety stand-down at the site offices: the notice, safety, actions overdue, requirements not met, lifts and the weather. Big tiles, readable across a room."]],
  placeholder: "Ask about the wall: “why is Open RFIs red?”, “make me a tile that shows PPC for Riverside”",
};
