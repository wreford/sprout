// The Gantt chart: the schedule's packages as bars on a calendar, in build order, with what each waits for drawn as an
// arrow, the critical path dark, gates as diamonds, weekends shaded, and what really happened (started, finished)
// as a thin bar under the plan. Drawn as SVG text; the page puts it on screen and handles the dragging.
// Also: the schedule written out for Primavera P6 (an XER file) and as a CSV with P6's column names, which other
// planning tools read too. Days are counted from 1 January 1970, as schedule.js counts them.
import { dayText, dayISO } from "./schedule.js";

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const weekday = d => (d + 4) % 7;   // 0 Sunday … 6 Saturday
export const ROW = 26, HEAD = 40;

// the rows in build order: by planned start, then finish; gates where they fall
// grouped as P6 groups by WBS: gates first, then each work area (in the order its work starts) with a summary row
// spanning its packages, and its packages in build order under it
export function byArea(pl) {
  const order = buildOrder(pl), gates = order.filter(r => r.kind === "gate"), areas = new Map();
  for (const r of order) if (r.kind === "package") { if (!areas.has(r.area)) areas.set(r.area, []); areas.get(r.area).push(r); }
  const out = [...gates];
  const span = (list, extra) => ({ start: Math.min(...list.map(p => p.start)), finish: Math.max(...list.map(p => p.finish)), critical: list.some(p => p.critical), count: list.length, ...extra });
  for (const [area, list] of areas) {
    out.push(span(list, { kind: "area", name: "area:" + area, label: area }));
    // within an area, its construction work packages (CWP), each over its own installation packages
    const cwps = new Map(); for (const p of list) { const k = p.cwp || ""; if (!cwps.has(k)) cwps.set(k, []); cwps.get(k).push(p); }
    for (const [cwp, ps] of cwps) { if (cwp) out.push(span(ps, { kind: "cwp", name: "cwp:" + area + ":" + cwp, label: cwp })); out.push(...ps); }
  }
  return out;
}
export function buildOrder(pl) {
  const rows = pl.rows.map(p => ({ kind: "package", ...p })), gates = pl.gates.map(g => ({ ...g, constraint: g.kind || "constraint", kind: "gate", start: g.by, finish: g.by }));   // a gate's own kind (permit, …) is kept as constraint
  return [...rows, ...gates].sort((a, b) => a.start - b.start || (a.kind === "gate" ? -1 : 1) || a.finish - b.finish || a.name.localeCompare(b.name));
}

// the chart: `pl` from schedule.plan, `day` the day shown in the model, `dayWidth` pixels a day, `table` pixels for the
// columns on the left. Gives { svg, width, height, x(day), rows } so the page can find what is under the pointer.
// `costs`: what each package costs (from the estimate); with it, the chart ends in the money spent by each day, an S-curve
export function costCurve(pl, costs) {
  const per = new Map(), weekdayOf = d => (d + 4) % 7, work = d => weekdayOf(d) >= 1 && weekdayOf(d) <= 5;
  for (const p of pl.rows) {
    const c = costs.get(p.name); if (!c) continue; const days = []; for (let d = p.start; d <= p.finish; d++) if (work(d)) days.push(d);
    const list = days.length ? days : [p.start]; for (const d of list) per.set(d, (per.get(d) || 0) + c / list.length);
  }
  const by = new Map(); let sum = 0; for (let d = pl.first; d <= pl.last; d++) { sum += per.get(d) || 0; by.set(d, sum); }
  return { by, total: sum, at: d => d < pl.first ? 0 : d > pl.last ? sum : by.get(d) };
}
export const CURVE = 100;
export function chart(pl, { day = null, dayWidth = 18, table = 360, real = false, standing = null, shown = "", costs = null, money = v => String(Math.round(v)), grouped = false, forecast = null, earned = null, colourOf = null, view = null } = {}) {
  // view: [first, last] row numbers on screen; only those rows (and the links that touch them) are drawn, the chart
  // keeping its full height, so a plan of thousands of packages draws as fast as one of dozens
  const inView = i => !view || (i >= view[0] && i <= view[1]);
  // people on site: each working day, the crews of the packages under way, stacked crew by crew
  const crewed = pl.rows.filter(p => p.crew), crewNames = [...new Set(crewed.map(p => p.crew))], CREW_COLOURS = ["#2f8fd8", "#ef7f73", "#f2c14e", "#3fb8a6", "#9b82d6", "#f29a52", "#5aa9e6", "#e86f9a"];
  const rows = grouped ? byArea(pl) : buildOrder(pl), from = pl.first - 2, to = Math.max(pl.last, forecast ? forecast.p90 : pl.last) + 3, x = d => table + (d - from) * dayWidth, curve = costs && costs.size ? costCurve(pl, costs) : null;
  const width = Math.ceil(x(to + 1)) + 1, body = HEAD + rows.length * ROW + 8, band = forecast ? 70 : 0, crewBand = crewed.length ? 90 : 0, height = body + (curve && curve.total > 0 ? CURVE : 0) + band + crewBand, out = [], y = i => HEAD + i * ROW;
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" class="gantt">`);
  out.push(`<defs><marker id="ga" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" fill="#555"/></marker>` +
    `<pattern id="gh" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2" height="5" fill="#0002"/></pattern></defs>`);
  // the calendar: weekends shaded, a line each Monday, months and Monday dates along the top
  for (let d = from; d <= to; d++) {
    const wd = weekday(d);
    if (wd === 0 || wd === 6) out.push(`<rect x="${x(d)}" y="${HEAD - 14}" width="${dayWidth}" height="${height - HEAD + 14}" class="weekend"/>`);
    if (wd === 1) out.push(`<line x1="${x(d)}" x2="${x(d)}" y1="${HEAD - 14}" y2="${height}" class="week"/><text x="${x(d) + 3}" y="${HEAD - 4}" class="date">${new Date(d * 86400000).getUTCDate()}</text>`);
    const date = new Date(d * 86400000).getUTCDate(), monthDays = new Date(Date.UTC(new Date(d * 86400000).getUTCFullYear(), new Date(d * 86400000).getUTCMonth() + 1, 0)).getUTCDate();
    if (date === 1 || (d === from && monthDays - date >= 7)) out.push(`<text x="${x(d) + 3}" y="14" class="month">${new Date(d * 86400000).toLocaleDateString("en-CA", { month: "long", year: "numeric", timeZone: "UTC" })}</text>`);
  }
  out.push(`<line x1="0" x2="${width}" y1="${HEAD}" y2="${HEAD}" class="rule"/>`);
  // the table on the left: drawn last, in a layer the page keeps pinned while the calendar scrolls
  const pinned = [`<g class="pinned"><rect x="0" y="0" width="${table}" height="${height}" class="table"/><line x1="${table}" x2="${table}" y1="0" y2="${height}" class="rule"/>`];
  const wide = table >= 300, cols = wide ? [[8, "Activity"], [table - 186, "Days"], [table - 150, "Start"], [table - 96, "Finish"], [table - 42, "Float"]] : [[8, "Activity"]];
  pinned.push(`<clipPath id="gn"><rect x="0" y="0" width="${wide ? table - 192 : table - 6}" height="${height}"/></clipPath>`);
  for (const [cx, t] of cols) pinned.push(`<text x="${cx}" y="${HEAD - 6}" class="colhead">${t}</text>`);
  rows.forEach((r, i) => {
    if (!inView(i)) return;
    const top = y(i), mid = top + ROW / 2, stand = standing ? standing(r.name) : "";
    out.push(`<g class="row${r.critical ? " critical" : ""}${r.kind === "gate" ? " gate" : ""}${shown === r.name ? " on" : ""}" data-name="${esc(r.name)}">`);
    out.push(`<rect x="0" y="${top}" width="${width}" height="${ROW}" class="band"/>`);
    if (r.kind === "area" || r.kind === "cwp") {
      // a work area: its name, how long it spans, and a summary bar from its first start to its last finish
      pinned.push(`<g class="row ${r.kind}"><rect x="0" y="${top}" width="${table}" height="${ROW}" class="band"/><text x="${r.kind === "cwp" ? 20 : 8}" y="${mid + 4}" class="name" clip-path="url(#gn)">${esc(r.label)}<tspan class="area"> ${r.count} package${r.count === 1 ? "" : "s"}</tspan></text>` +
        (wide ? `<text x="${table - 150}" y="${mid + 4}" class="num">${dayText(r.start, false)}</text><text x="${table - 96}" y="${mid + 4}" class="num">${dayText(r.finish, false)}</text>` : "") + `</g>`);
      const ax = x(r.start), aw = x(r.finish + 1) - ax;
      out.push(`<path d="M${ax} ${top + 8}h${aw}v${r.kind === "cwp" ? 5 : 8}l-5 -4h${-(aw - 10)}l-5 4z" class="summary ${r.kind}${r.critical ? " critical" : ""}"/>`);
      out.push(`</g>`); return;
    }
    pinned.push(`<g class="row${r.critical ? " critical" : ""}${shown === r.name ? " on" : ""}" data-name="${esc(r.name)}"><rect x="0" y="${top}" width="${table}" height="${ROW}" class="band"/><text x="8" y="${mid + 4}" class="name" clip-path="url(#gn)">${esc(r.name)}${r.promised === true ? `<tspan class="prom"> ✓</tspan>` : r.promised === false ? `<tspan class="noprom"> ✕</tspan>` : ""}<tspan class="area"> ${esc(r.kind === "gate" ? r.what : r.area)}</tspan></text>` +
      (!wide ? "" : r.kind === "package" ? `<text x="${table - 186}" y="${mid + 4}" class="num">${r.days}</text><text x="${table - 150}" y="${mid + 4}" class="num">${dayText(r.start, false)}</text><text x="${table - 96}" y="${mid + 4}" class="num">${dayText(r.finish, false)}</text><text x="${table - 42}" y="${mid + 4}" class="num${r.slack <= 0 ? " zero" : ""}">${r.slack}</text>` : `<text x="${table - 150}" y="${mid + 4}" class="num">${dayText(r.by, false)}</text>`) + `</g>`);
    if (r.kind === "package" && r.milestone) { const gx = x(r.start) + dayWidth / 2; out.push(`<path d="M${gx} ${top + 5}l8 8-8 8-8-8z" class="diamond milestone${r.critical ? " critical" : ""}" data-bar="${esc(r.name)}"><title>${esc(`${r.name}: a milestone, ${dayText(r.start)}${r.slack !== undefined ? `, float ${r.slack}` : ""}`)}</title></path>`); }
    else if (r.kind === "package") {
      const bx = x(r.start), bw = Math.max(dayWidth * 0.6, x(r.finish + 1) - bx);
      // hovering a bar says what it is: its dates, length, float and what it costs
      const tip = `${r.name} · ${r.area}\n${dayText(r.start)} to ${dayText(r.finish)} · ${r.days} working days (${r.finish - r.start + 1} calendar)\nfloat ${r.slack}${r.free !== undefined ? `, free ${r.free}` : ""}${r.critical ? " · critical" : ""}${costs && costs.get(r.name) ? `\n${money(costs.get(r.name))}` : ""}${r.crew ? `\n${r.crew}${r.crewSize ? ` × ${r.crewSize}` : ""}` : ""}`;
      out.push(`<rect x="${bx}" y="${top + 5}" width="${bw}" height="${ROW - 12}" rx="3" class="bar${!r.critical && r.slack !== undefined && r.slack <= 5 ? " near" : ""}" data-bar="${esc(r.name)}"${colourOf ? ` style="fill:${colourOf(r.area)}"` : ""}><title>${esc(tip)}</title></rect>`);
      out.push(`<rect x="${bx + bw - 6}" y="${top + 5}" width="6" height="${ROW - 12}" class="grip" data-grip="${esc(r.name)}"/>`);
      const spend = costs && costs.get(r.name), none = costs && costs.unpriced && costs.unpriced.get(r.name);
      if (stand || spend || none) out.push(`<text x="${bx + bw + 6}" y="${mid + 4}" class="stand">${[spend ? esc(money(spend)) + (none ? ` + ${none} not priced` : "") : none ? `${none} not priced` : "", esc(stand)].filter(Boolean).join(" · ")}</text>`);
      // as recorded: a thin bar from when it started to when it finished (or to the day shown, if it is still going)
      if (real && r.started !== null) { const end = r.finished !== null ? r.finished : Math.max(r.started, day ?? r.started); out.push(`<rect x="${x(r.started)}" y="${top + ROW - 6}" width="${Math.max(3, x(end + 1) - x(r.started))}" height="4" class="actual${r.finished !== null ? "" : " going"}"/>`); }
    } else {
      const gx = x(r.by) + dayWidth / 2; out.push(`<path d="M${gx} ${top + 5}l8 8-8 8-8-8z" class="diamond${r.passed ? " passed" : ""}"/>`);
    }
    out.push(`</g>`);
  });
  // what waits for what: finish to start, from the end of one bar to the start of the next
  const at = new Map(rows.map((r, i) => [r.name, i]));
  for (const r of rows) if (r.kind === "package") for (const { name: a, type, lag } of (r.links || r.after.map(name => ({ name, type: "FS", lag: 0 })))) {
    const i = at.get(a), j = at.get(r.name); if (i === undefined || (!inView(i) && !inView(j))) continue; const p = rows[i], y1 = y(i) + ROW / 2, y2 = y(j) + ROW / 2, cls = `link${r.critical && (p.critical || p.kind === "gate") ? " critical" : ""}`;
    if (type === "SS" && p.kind !== "gate") { const x1 = x(p.start), x2 = x(r.start), left = Math.min(x1, x2) - 8; out.push(`<path d="M${x1} ${y1}H${left}V${y2}H${x2 - 1}" class="${cls}${x2 < x1 ? " late" : ""}" marker-end="url(#ga)"/>`); }
    else if (type === "FF" && p.kind !== "gate") { const x1 = x(p.finish + 1), x2 = x(r.finish + 1), right = Math.max(x1, x2) + 8; out.push(`<path d="M${x1} ${y1}H${right}V${y2}H${x2 + 1}" class="${cls}${x2 < x1 ? " late" : ""}" marker-end="url(#ga)"/>`); }
    else { const x1 = p.kind === "gate" ? x(p.by) + dayWidth / 2 + 8 : x(p.finish + 1), x2 = x(r.start), bend = Math.max(x1 + 6, Math.min(x2 - 6, x1 + 10)); out.push(`<path d="M${x1} ${y1}H${bend}V${y2}H${x2 - 1}" class="${cls}${x2 < x1 ? " late" : ""}" marker-end="url(#ga)"/>`); }
    if (lag) out.push(`<text x="${x(r.start) - 4}" y="${y2 - 6}" class="lag" text-anchor="end">+${lag}d</text>`);
  }
  // the money: spent by each day as planned, rising as the packages that install priced parts are worked
  if (curve && curve.total > 0) {
    const top = body + 14, h = CURVE - 26, yv = v => top + h - v / curve.total * h;
    out.push(`<line x1="${table}" x2="${width}" y1="${body}" y2="${body}" class="rule"/><line x1="${table}" x2="${width}" y1="${top + h}" y2="${top + h}" class="axis"/><line x1="${table}" x2="${width}" y1="${top}" y2="${top}" class="axis faint"/>`);
    const pts = []; for (let d = from; d <= to; d++) pts.push(`${(x(d + 1)).toFixed(1)},${yv(curve.at(d)).toFixed(1)}`);
    out.push(`<path d="M${x(from)},${yv(0)}L${pts.join("L")}L${x(to + 1)},${top + h}L${x(from)},${top + h}z" class="spentfill"/><polyline points="${x(from)},${yv(0)} ${pts.join(" ")}" class="spent"/>`);
    if (day !== null) { const v = curve.at(day); out.push(`<circle cx="${x(day) + dayWidth / 2}" cy="${yv(v)}" r="3.5" class="spentdot"/><text x="${x(day) + dayWidth / 2 + 6}" y="${yv(v) - 5}" class="spenttext">${esc(money(v))}</text>`); }
    // earned value: the budget of the work recorded as done, day by day up to the day shown, against what was planned
    if (earned && day !== null) {
      const upto = Math.min(day, pl.last), ev = []; for (let d = pl.first; d <= upto; d++) ev.push(`${x(d + 1).toFixed(1)},${yv(earned(d)).toFixed(1)}`);
      if (ev.length) out.push(`<polyline points="${x(pl.first)},${yv(0)} ${ev.join(" ")}" class="earned"/>`);
      const e = earned(Math.min(day, pl.last)), pv = curve.at(Math.min(day, pl.last)), spi = pv > 0 ? e / pv : null;
      pinned.push(`<text x="8" y="${body + 62 + 16}" class="num"><tspan class="evkey">━</tspan> earned ${esc(money(e))}${spi !== null ? ` · SPI ${spi.toFixed(2)}${spi < 0.95 ? " behind" : spi > 1.05 ? " ahead" : " on plan"}` : ""}</text>`);
    }
    const left = costs.unpriced ? [...costs.unpriced.values()].reduce((a, b) => a + b, 0) : 0;
    pinned.push(`<text x="8" y="${body + 26}" class="name">Spent, as planned<tspan class="area"> drawn work only${left ? `, ${left} not priced` : ""}</tspan></text>`+ `<text x="8" y="${body + 44}" class="area">${esc(money(curve.total))} by ${dayText(pl.last, false)}</text>` + (day !== null ? `<text x="8" y="${body + 62}" class="num">${esc(money(curve.at(day)))} by ${dayText(day, false)} (${Math.round(curve.at(day) / curve.total * 100)}%)</text>` : ""));
  }
  if (crewed.length) {
    const top0 = height - band - crewBand, top = top0 + 16, h = crewBand - 26, perDay = new Map();
    for (let d = pl.first; d <= pl.last; d++) { const wd = (d + 4) % 7; if (wd === 0 || wd === 6) continue; const on = crewed.filter(p => d >= p.start && d <= p.finish); if (on.length) perDay.set(d, on); }
    const peak = Math.max(1, ...[...perDay.values()].map(on => on.reduce((s, p) => s + p.crewSize, 0)));
    out.push(`<line x1="${table}" x2="${width}" y1="${top0}" y2="${top0}" class="rule"/>`);
    for (const [d, on] of perDay) { let y0 = top + h; for (const name of crewNames) { const n = on.filter(p => p.crew === name).reduce((s, p) => s + p.crewSize, 0); if (!n) continue; const hh = n / peak * h; y0 -= hh; out.push(`<rect x="${x(d) + 1}" y="${y0}" width="${Math.max(1, dayWidth - 2)}" height="${hh}" style="fill:${CREW_COLOURS[crewNames.indexOf(name) % CREW_COLOURS.length]}" class="crewbar"><title>${esc(name)}: ${n} on ${dayText(d, false)}</title></rect>`); } }
    if (day !== null && perDay.has(day)) { const n = perDay.get(day).reduce((s, p) => s + p.crewSize, 0); out.push(`<text x="${x(day) + dayWidth / 2 + 4}" y="${top + 8}" class="spenttext">${n} on site</text>`); }
    pinned.push(`<text x="8" y="${top0 + 18}" class="name">People on site<tspan class="area"> at most ${peak}</tspan></text>` + crewNames.map((n, i) => `<text x="${8 + (i % 3) * 112}" y="${top0 + 36 + Math.floor(i / 3) * 15}" class="area"><tspan style="fill:${CREW_COLOURS[i % CREW_COLOURS.length]}">■</tspan> ${esc(n)}</text>`).join(""));
  }
  // the finish as a spread: how many of the runs finished on each day, and P50 and P80 drawn through the chart
  if (forecast) {
    const top = height - band + 14, h = band - 26, most = Math.max(...forecast.spread.map(s => s[1]));
    out.push(`<line x1="${table}" x2="${width}" y1="${height - band}" y2="${height - band}" class="rule"/>`);
    for (const [d, n] of forecast.spread) out.push(`<rect x="${x(d) + 1}" y="${top + h - n / most * h}" width="${Math.max(1, dayWidth - 2)}" height="${n / most * h}" class="spread${d <= forecast.planned ? " ontime" : ""}"/>`);
    for (const [k, d] of [["P50", forecast.p50], ["P80", forecast.p80]]) out.push(`<line x1="${x(d) + dayWidth / 2}" x2="${x(d) + dayWidth / 2}" y1="${HEAD}" y2="${height}" class="pline ${k}"/><text x="${x(d) + dayWidth / 2 + 3}" y="${HEAD + 11}" class="ptext">${k} ${dayText(d, false)}</text>`);
    pinned.push(`<text x="8" y="${height - band + 26}" class="name">Finish, as a spread<tspan class="area"> ${forecast.runs.toLocaleString("en-US")} runs</tspan></text><text x="8" y="${height - band + 44}" class="area">P50 ${dayText(forecast.p50, false)} · P80 ${dayText(forecast.p80, false)} · on time in ${Math.round(forecast.onTime * 100)}%</text>` + (forecast.assumed ? `<text x="8" y="${height - band + 60}" class="area">${forecast.assumed} without fastest and slowest: spread assumed</text>` : ""));
  }
  if (day !== null) out.push(`<line x1="${x(day) + dayWidth / 2}" x2="${x(day) + dayWidth / 2}" y1="${HEAD - 14}" y2="${height}" class="today"/><text x="${x(day) + dayWidth / 2 + 3}" y="${HEAD - 18}" class="todaytext">${dayText(day, false)}</text>`);
  out.push(...pinned, `</g></svg>`);
  return { svg: out.join(""), width, height, from, x, rows, curve, dayAt: px => Math.floor((px - table) / dayWidth) + from };
}

// ---- out to other planning tools
const xerDate = d => d === null || d === undefined ? "" : dayISO(d) + " 08:00";
// a P6 XER: the project, its activities with planned and actual dates, and finish-to-start relationships
export function toXER(pl, project = "XTRUD", costs = null) {
  const rows = buildOrder(pl), id = new Map(rows.map((r, i) => [r.name, 1000 + i])), L = [];
  L.push(["ERMHDR", "19.12", dayISO(pl.first), "Project", "admin", "Xtrud", "dbxDatabaseNoName", "Project Management", "USD"].join("\t"));
  L.push("%T\tPROJECT", "%F\tproj_id\tproj_short_name\tplan_start_date\tscd_end_date", `%R\t1\t${project}\t${xerDate(pl.first)}\t${xerDate(pl.last)}`);
  // the work areas as WBS nodes under the project, so P6 groups the activities as the Gantt's By area does
  const areas = [...new Set(rows.filter(r => r.kind === "package").map(r => r.area))], wbs = new Map(areas.map((a, i) => [a, 100 + i]));
  L.push("%T\tPROJWBS", "%F\twbs_id\tproj_id\tproj_node_flag\tseq_num\twbs_short_name\twbs_name\tparent_wbs_id", ["%R", 99, 1, "Y", 0, project, project, ""].join("\t"));
  areas.forEach((a, i) => L.push(["%R", wbs.get(a), 1, "N", i + 1, a.split(" ")[0].slice(0, 20), a, 99].join("\t")));
  const cwpNode = new Map(); let next = 500;
  for (const r of rows) if (r.kind === "package" && r.cwp && !cwpNode.has(r.area + "|" + r.cwp)) { const id2 = next++; cwpNode.set(r.area + "|" + r.cwp, id2); L.push(["%R", id2, 1, "N", id2 - 499, r.cwp.split(" ")[0].slice(0, 20), r.cwp, wbs.get(r.area)].join("\t")); }
  L.push("%T\tTASK", "%F\ttask_id\tproj_id\twbs_id\ttask_code\ttask_name\ttask_type\tstatus_code\ttarget_drtn_hr_cnt\ttarget_start_date\ttarget_end_date\tact_start_date\tact_end_date\ttotal_float_hr_cnt\tfree_float_hr_cnt");
  for (const r of rows) {
    const gate = r.kind === "gate", status = gate ? (r.passed ? "TK_Complete" : "TK_NotStart") : r.finished !== null ? "TK_Complete" : r.started !== null ? "TK_Active" : "TK_NotStart";
    L.push(["%R", id.get(r.name), 1, gate ? 99 : (r.cwp && cwpNode.get(r.area + "|" + r.cwp)) || wbs.get(r.area), r.name, gate ? r.what : r.area, gate || r.milestone ? "TT_FinMile" : "TT_Task", status, gate ? 0 : r.days * 8, xerDate(r.start), xerDate(r.finish), gate ? "" : xerDate(r.started), gate ? (r.passed ? xerDate(r.by) : "") : xerDate(r.finished), gate ? "" : r.slack * 8, gate || r.free === undefined ? "" : r.free * 8].join("\t"));
  }
  L.push("%T\tTASKPRED", "%F\ttask_pred_id\ttask_id\tpred_task_id\tproj_id\tpred_type\tlag_hr_cnt");
  let n = 1; for (const r of rows) if (r.kind === "package") for (const l of (r.links || r.after.map(name => ({ name, type: "FS", lag: 0 })))) if (id.has(l.name)) L.push(["%R", n++, id.get(r.name), id.get(l.name), 1, "PR_" + l.type, l.lag * 8].join("\t"));
  // each priced package's cost as a P6 expense on its activity, spread evenly over it
  if (costs && costs.size) {
    L.push("%T\tPROJCOST", "%F\tcost_item_id\tproj_id\ttask_id\tcost_name\ttarget_cost\tremain_cost\tcost_load_type");
    let k = 1; for (const r of rows) { const c = costs.get(r.name); if (c) L.push(["%R", k++, 1, id.get(r.name), `${r.name} (drawn work)`, c.toFixed(2), (r.finished != null ? 0 : c).toFixed(2), "CL_Uniform"].join("\t")); }
  }
  L.push("%E");
  return L.join("\r\n") + "\r\n";
}
// the same as a CSV with P6's column names (and what each comes after), which spreadsheets and other tools read
export function toCSV(pl, costs = null) {
  const q = v => /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v);
  const L = [["Activity ID", "Activity Name", "Type", "Original Duration", "Start", "Finish", "Actual Start", "Actual Finish", "Total Float", "Predecessors", ...(costs && costs.size ? ["Budgeted Total Cost"] : [])].join(",")];
  for (const r of buildOrder(pl)) {
    const gate = r.kind === "gate";
    L.push([r.name, gate ? r.what : r.area, gate ? "Milestone" : "Task", gate ? 0 : r.days, dayISO(r.start), dayISO(r.finish), gate || r.started === null ? "" : dayISO(r.started), gate ? (r.passed ? dayISO(r.by) : "") : r.finished === null ? "" : dayISO(r.finished), gate ? "" : r.slack, gate ? "" : (r.links || r.after.map(name => ({ name, type: "FS", lag: 0 }))).map(l => l.name + (l.type !== "FS" || l.lag ? ` ${l.type}${l.lag ? "+" + l.lag : ""}` : "")).join(" "), ...(costs && costs.size ? [costs.get(r.name) ? costs.get(r.name).toFixed(2) : ""] : [])].map(q).join(","));
  }
  return L.join("\n") + "\n";
}
