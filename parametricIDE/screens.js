// Whole screens, one subject each: Monte Carlo, Risk, Estimate, Crews, Clashes. Each takes plain data the page has
// already worked out and gives back HTML with SVG charts and the table behind them (every chart can be read as a
// table). Charts follow one style: thin marks, a 2px gap between bars, a quiet grid, a legend for two series or
// more, the categorical colours in a fixed order (validated for colour-blind separation), hover titles on every mark.
// Every chart also says in words what it shows (its accessible name), for a screen reader and for a search of the page.
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
export const SERIES = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#6a4ce2", "#ec4647"];
const INK = "#191919", INK2 = "#666666", GRID = "#e3e6ea", BAD = "#ec4647", OTHER = "#9aa1ad";
const dayText = (d, y = true) => new Date(d * 864e5).toLocaleDateString("en-CA", { day: "numeric", month: "short", ...(y ? { year: "numeric" } : {}), timeZone: "UTC" });
const nice = (lo, hi, n = 5) => { const span = hi - lo || 1, step0 = span / n, mag = 10 ** Math.floor(Math.log10(step0)), step = [1, 2, 2.5, 5, 10].map(k => k * mag).find(k => span / k <= n) || mag * 10; const out = []; for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(+v.toFixed(10)); return out; };
// the top of a count axis: the first round tick at or above the tallest bar, so the tallest bar has a gridline over it
// and a number to read it against (a peak of 36 gets an axis to 40, not one that stops at 20)
const niceAxis = (top, n = 5) => { const t = nice(0, top, n), step = t.length > 1 ? t[1] - t[0] : top || 1, end = Math.max(top, Math.ceil(top / step - 1e-9) * step) || 1, ticks = []; for (let v = 0; v <= end + 1e-9; v += step) ticks.push(+v.toFixed(10)); return { top: end, ticks }; };
// a name cut to fit a label column about px wide (11.5px type is about 6.4px a character)
const fit = (name, px) => { const s = String(name), n = Math.max(4, Math.floor(px / 6.4)); return s.length > n ? s.slice(0, n - 1) + "…" : s; };
const textW = (s, k = 6.2) => String(s).length * k;
// the opening of a chart: its size, and in words what it shows
const svg = (W, H, label, body, cls = "chart") => `<svg class="${cls}" viewBox="0 0 ${W} ${H}" role="img"${label ? ` aria-label="${esc(label)}"` : ""}>${label ? `<title>${esc(label)}</title>` : ""}${body}</svg>`;
const sortNum = a => Float64Array.from(a).sort();
const pct = (s, q) => s[Math.min(s.length - 1, Math.floor(q * s.length))];

// days on an axis: the first of each month (or every two, three, six or twelve), named with the year when the axis
// runs past one year, so "Jan 21" is never mistaken for a day in the wrong year
export function dateAxis(lo, hi, n = 6) {
  const d = x => new Date(x * 864e5), months = (d(hi).getUTCFullYear() - d(lo).getUTCFullYear()) * 12 + d(hi).getUTCMonth() - d(lo).getUTCMonth();
  const step = [1, 2, 3, 6, 12, 24, 60].find(k => months / k <= n) || 120, ticks = [];
  if (months < 2) { for (const v of nice(lo, hi, n)) if (!ticks.includes(Math.round(v))) ticks.push(Math.round(v)); return { ticks: ticks.filter(v => v >= lo && v <= hi), fmt: v => dayText(v, false) }; }
  const a = d(lo); let y = a.getUTCFullYear(), m = a.getUTCMonth() + 1; if (m > 11) { m = 0; y++; }
  m = Math.ceil(m / step) * step; while (m > 11) { m -= 12; y++; }
  for (;;) { const t = Date.UTC(y, m, 1) / 864e5; if (t > hi) break; if (t >= lo) ticks.push(t); m += step; while (m > 11) { m -= 12; y++; } }
  const long = hi - lo > 330;
  return { ticks, fmt: v => d(v).toLocaleDateString("en-CA", { month: "short", ...(long ? { year: "numeric" } : { day: "numeric" }), timeZone: "UTC" }) };
}

// ---- chart pieces
function frame(W, H, m) { return { W, H, m, iw: W - m.l - m.r, ih: H - m.t - m.b }; }
function axes(f, x, y, xt, yt, xfmt, yfmt) {
  let g = "";
  for (const v of yt) { const py = y(v); g += `<line x1="${f.m.l}" x2="${f.W - f.m.r}" y1="${py}" y2="${py}" stroke="${GRID}"/><text x="${f.m.l - 6}" y="${py + 4}" text-anchor="end" class="tk">${esc(yfmt(v))}</text>`; }
  // x labels kept inside the chart (the first and last anchored to their edge) and dropped where they would overlap
  let right = -Infinity;
  for (const v of xt) {
    const px = x(v), t = String(xfmt(v)), w = textW(t); let anchor = "middle", a = px - w / 2;
    if (a < 2) { anchor = "start"; a = px; } else if (px + w / 2 > f.W - 2) { anchor = "end"; a = px - w; }
    if (a < right + 8) continue; right = a + w;
    g += `<text x="${px}" y="${f.H - f.m.b + 16}" text-anchor="${anchor}" class="tk">${esc(t)}</text>`;
  }
  return g + `<line x1="${f.m.l}" x2="${f.W - f.m.r}" y1="${f.H - f.m.b}" y2="${f.H - f.m.b}" stroke="#b8bec8"/>`;
}
const vline = (f, px, label, colour = INK, dash = "4 3", row = 0, anchor = "start") => `<line x1="${px}" x2="${px}" y1="${f.m.t}" y2="${f.H - f.m.b}" stroke="${colour}" stroke-width="1.5" stroke-dasharray="${dash}"><title>${esc(label)}</title></line><text x="${anchor === "end" ? px - 4 : px + 4}" y="${f.m.t - 5 - row * 11}" text-anchor="${anchor}" class="ann">${esc(label)}</text>`;
// marked lines whose labels never sit on each other: a label that would run into the one before goes to the left of
// its line, and failing that up a row
function markLines(f, x, marks, lo, hi) {
  const placed = []; let g = "";
  for (const mk of marks.filter(m => m.at >= lo && m.at <= hi).map(m => ({ ...m, px: x(m.at) })).sort((a, b) => a.px - b.px)) {
    const w = textW(mk.label, 6) + 8, tries = [[mk.px + 4, mk.px + 4 + w, "start", 0], [mk.px - 4 - w, mk.px - 4, "end", 0], [mk.px + 4, mk.px + 4 + w, "start", 1], [mk.px - 4 - w, mk.px - 4, "end", 1]];
    const ok = tries.find(([a, b, , row]) => b <= f.W && a >= 0 && !placed.some(p => p.row === row && a < p.b && b > p.a)) || tries[2];
    placed.push({ a: ok[0], b: ok[1], row: ok[3] }); g += vline(f, mk.px, mk.label, mk.colour || INK, mk.dash, ok[3], ok[2]);
  }
  return g;
}
// what lies beyond the marks: the domain grown so a marked line (the plan, the likely total) is always on the chart
const span = (values, marks) => { let lo = Infinity, hi = -Infinity; for (const v of values) { if (v < lo) lo = v; if (v > hi) hi = v; } for (const m of marks) if (Number.isFinite(m.at)) { lo = Math.min(lo, m.at); hi = Math.max(hi, m.at); } return [lo, hi]; };

// a histogram of values, binned, with marked lines (P50, P80, plan). fmt is for the hover; tfmt (if given) for the axis
// ticks, which have less room; xticks, the ticks to use (days, say, on month starts)
export function histogram(values, { W = 560, H = 240, bins = 30, fmt = v => String(Math.round(v)), tfmt = null, xticks = null, marks = [], colour = SERIES[0], unit = "", label = null } = {}) {
  if (!values || !values.length) return "";
  let [lo, hi] = span(values, marks); const whole = values.every(Number.isInteger);
  // every run the same: room either side, so the one bar reads as one value and not as the whole axis
  if (hi === lo) { const pad = whole ? 3 : Math.abs(lo) * 0.02 || 1; lo -= pad; hi += pad; }
  // whole numbers (days) get bins a whole number wide: bins of 1.3 days would alternate one value and two
  if (whole) bins = Math.max(1, Math.min(bins, Math.ceil((hi - lo + 1) / Math.max(1, Math.ceil((hi - lo + 1) / bins)))));
  const w = whole ? Math.max(1, Math.ceil((hi - lo + 1) / bins)) : (hi - lo) / bins || 1, end = whole ? lo + w * bins : hi, counts = new Array(bins).fill(0);
  for (const v of values) counts[Math.min(bins - 1, Math.floor((v - lo) / w))]++;
  const f = frame(W, H, { l: 44, r: 12, t: 30, b: 28 }), ya = niceAxis(Math.max(...counts)), top = ya.top, x = v => f.m.l + (v - lo) / (end - lo || 1) * f.iw, y = c => f.m.t + f.ih - c / top * f.ih;
  // a whole number (a day) is a bar of its own: its tick and any line marking it sit in the bar's middle, not on its edge
  const xm = whole ? v => x(v + 0.5) : x;
  let g = axes(f, xm, y, (xticks || nice(lo, hi, 5)).filter(v => v >= lo && v < end), ya.ticks, tfmt || fmt, c => c);
  counts.forEach((c, i) => { if (!c) return; const x0 = x(lo + i * w) + 1, x1 = x(lo + (i + 1) * w) - 1, py = y(c), r = Math.min(2, Math.max(0, (x1 - x0) / 2)); g += `<path d="M${x0} ${f.H - f.m.b}V${py + r}q0 -${r} ${r} -${r}h${Math.max(0, x1 - x0 - 2 * r)}q${r} 0 ${r} ${r}V${f.H - f.m.b}z" fill="${colour}"><title>${esc(fmt(lo + i * w))}${whole && w === 1 ? "" : ` to ${esc(fmt(Math.min(end, lo + (i + 1) * w) - (whole ? 1 : 0)))}`}${unit}: ${c} run${c === 1 ? "" : "s"} (${(c / values.length * 100).toFixed(1)}%)</title></path>`; });
  g += markLines(f, xm, marks, lo, end);
  const s = sortNum(values);
  return svg(W, H, label || `Histogram of ${values.length.toLocaleString("en-CA")} runs, from ${fmt(s[0])} to ${fmt(s[s.length - 1])}; middle run ${fmt(pct(s, 0.5))}${marks.length ? "; marked: " + marks.map(m => `${m.label} ${fmt(m.at)}`).join(", ") : ""}`, g);
}
// the share of runs at or under each value (an S-curve)
export function cdf(values, { W = 560, H = 240, fmt = v => String(Math.round(v)), tfmt = null, xticks = null, marks = [], colour = SERIES[0], label = null } = {}) {
  if (!values || !values.length) return "";
  const s = sortNum(values), f = frame(W, H, { l: 44, r: 12, t: 30, b: 28 }); let [lo, hi] = span([s[0], s[s.length - 1]], marks);
  if (hi === lo) { const pad = Math.abs(lo) * 0.02 || 1; lo -= pad; hi += pad; }   // every run the same: a step in the middle, not a wall at the edge
  const x = v => f.m.l + (v - lo) / (hi - lo || 1) * f.iw, y = q => f.m.t + f.ih - q * f.ih;
  let g = axes(f, x, y, (xticks || nice(lo, hi, 5)).filter(v => v >= lo && v <= hi), [0, 0.25, 0.5, 0.75, 1], tfmt || fmt, q => Math.round(q * 100) + "%");
  const step = Math.max(1, Math.floor(s.length / 200)); let d = "";
  for (let i = 0; i < s.length; i += step) d += `${i ? "L" : "M"}${x(s[i]).toFixed(1)} ${y((i + 1) / s.length).toFixed(1)}`;
  d += `L${x(s[s.length - 1]).toFixed(1)} ${y(1)}`;
  g += `<path d="${d}" fill="none" stroke="${colour}" stroke-width="2"/>`;
  g += markLines(f, x, marks, lo, hi);
  // the hover: a dot at each 5% with what it says
  for (let k = 1; k < 20; k++) { const q = k / 20, v = s[Math.min(s.length - 1, Math.floor(q * s.length))]; g += `<circle cx="${x(v)}" cy="${y(q)}" r="7" fill="transparent"><title>${k * 5}% of runs at or under ${esc(fmt(v))}</title></circle>`; }
  return svg(W, H, label || `S-curve of ${values.length.toLocaleString("en-CA")} runs: half at or under ${fmt(pct(s, 0.5))}, four in five at or under ${fmt(pct(s, 0.8))}`, g);
}
// each run a dot, finish against cost, with the two P80 lines: the runs in the lower left are within both
export function scatter(xs, ys, { W = 560, H = 300, xfmt = String, yfmt = String, xtfmt = null, ytfmt = null, xticks = null, px = null, py = null, xlabel = "", ylabel = "", label = null } = {}) {
  if (!xs || !ys || !xs.length) return "";
  const f = frame(W, H, { l: ytfmt ? 52 : 70, r: 12, t: 18, b: ylabel || xlabel ? 40 : 28 }); let xl = Infinity, xh = -Infinity, yl = Infinity, yh = -Infinity;
  for (let i = 0; i < xs.length; i++) { if (xs[i] < xl) xl = xs[i]; if (xs[i] > xh) xh = xs[i]; if (ys[i] < yl) yl = ys[i]; if (ys[i] > yh) yh = ys[i]; }
  const x = v => f.m.l + (v - xl) / (xh - xl || 1) * f.iw, y = v => f.m.t + f.ih - (v - yl) / (yh - yl || 1) * f.ih;
  let g = axes(f, x, y, (xticks || nice(xl, xh, 5)).filter(v => v >= xl && v <= xh), nice(yl, yh, 4).filter(v => v >= yl && v <= yh), xtfmt || xfmt, ytfmt || yfmt);
  if (xlabel) g += `<text x="${f.m.l + f.iw / 2}" y="${H - 4}" text-anchor="middle" class="tk">${esc(xlabel)} →</text>`;
  if (ylabel) g += `<text x="${f.m.l + 4}" y="${f.m.t + 10}" class="tk">↑ ${esc(ylabel)}</text>`;
  const n = xs.length, step = Math.max(1, Math.floor(n / 1500)), both = px !== null && py !== null;
  // the shaded corner under the dots, the P80 lines over them, so a dense patch never hides a line
  if (both) { const inside = xs.reduce((k, v, i) => k + (v <= px && ys[i] <= py ? 1 : 0), 0); g += `<rect x="${f.m.l}" y="${y(py)}" width="${Math.max(0, x(px) - f.m.l)}" height="${Math.max(0, f.H - f.m.b - y(py))}" fill="${SERIES[2]}" opacity=".08"><title>${Math.round(inside / n * 100)}% of runs within both P80s</title></rect>`; }
  for (let i = 0; i < n; i += step) g += `<circle cx="${x(xs[i]).toFixed(1)}" cy="${y(ys[i]).toFixed(1)}" r="2.2" fill="${SERIES[0]}" opacity=".45"/>`;
  if (both) g += vline(f, x(px), "P80 finish", INK) + `<line x1="${f.m.l}" x2="${f.W - f.m.r}" y1="${y(py)}" y2="${y(py)}" stroke="${INK}" stroke-width="1.5" stroke-dasharray="4 3"/><text x="${f.W - f.m.r - 4}" y="${y(py) - 5}" text-anchor="end" class="ann">P80 cost</text>`;
  return svg(W, H, label || `Scatter of ${n.toLocaleString("en-CA")} runs${xlabel ? `, ${xlabel} across` : ""}${ylabel ? `, ${ylabel} up` : ""}`, g);
}
// horizontal bars, labelled, largest first (or as given). Below zero (an opportunity, a saving) the bar runs left from
// a zero line, so a negative never reads as a positive of the same size
// drill: a kind of thing each bar opens (its key the row's fourth item, else its name): the bar, its label and its
// value become one button, by click or Enter, for the page to open what is behind it
export function hbars(rows, { W = 560, fmt = String, colour = SERIES[0], max = null, label = null, drill = null } = {}) {
  if (!rows.length) return "";
  const lab = 190, rowH = 22, H = rows.length * rowH + 8, vw = Math.max(54, ...rows.map(r => textW(fmt(r[1]), 6.6))) + 10, iw = Math.max(60, W - lab - vw - 6);
  const neg = max ? 0 : Math.max(0, ...rows.map(r => -r[1])), pos = Math.max(0, ...rows.map(r => Math.abs(r[1]))), top = max || (neg + Math.max(0, ...rows.map(r => r[1]))) || pos || 1, k = iw / top, zero = lab + neg * k;
  let g = neg ? `<line x1="${zero}" x2="${zero}" y1="0" y2="${H}" stroke="#b8bec8"/>` : "";
  rows.forEach(([name, v, note, key], i) => {
    const y0 = 4 + i * rowH, w = Math.max(1, Math.abs(v) * k), left = v < 0 ? zero - w : zero, tip = `${esc(name)}: ${esc(fmt(v))}${note ? " · " + esc(note) : ""}`;
    if (drill) g += `<g class="drill" data-drill="${esc(drill)}" data-key="${esc(key ?? name)}" tabindex="0" role="button" aria-label="${tip}: open it"><rect x="0" y="${y0}" width="${W}" height="${rowH}" fill="transparent"/>`;
    g += `<text x="${lab - 8}" y="${y0 + 14}" text-anchor="end" class="lb"><title>${esc(name)}</title>${esc(fit(name, lab - 12))}</text>`;
    g += `<path d="M${left} ${y0 + 3}h${Math.max(0, w - 4)}q4 0 4 4v6q0 4 -4 4h${-Math.max(0, w - 4)}z" fill="${v < 0 ? SERIES[2] : colour}"><title>${tip}</title></path>`;
    g += v < 0 && left - lab > textW(fmt(v), 6.6) + 6 ? `<text x="${left - 6}" y="${y0 + 14}" text-anchor="end" class="vl">${esc(fmt(v))}</text>` : `<text x="${(v < 0 ? zero : left + w) + 6}" y="${y0 + 14}" class="vl">${esc(fmt(v))}</text>`;
    if (drill) g += `</g>`;
  });
  return svg(W, H, label || rows.map(r => `${r[0]} ${fmt(r[1])}`).slice(0, 12).join("; ") + (rows.length > 12 ? `; and ${rows.length - 12} more` : ""), g);
}
// the tornado: each range's low and high around the likely total, with the scale under it
export function tornado(swings, base, { W = 560, fmt = String, tfmt = null, label = null } = {}) {
  if (!swings.length) return "";
  const lab = 190, rowH = 22, H = swings.length * rowH + 34, lo = Math.min(base, ...swings.map(s => s.low)), hi = Math.max(base, ...swings.map(s => s.high)), iw = W - lab - 20, x = v => lab + (v - lo) / (hi - lo || 1) * iw, axisY = swings.length * rowH + 8;
  const bx = x(base), bt = `likely ${(tfmt || fmt)(base)}`, bw = textW(bt);
  let g = `<line x1="${bx}" x2="${bx}" y1="0" y2="${axisY}" stroke="${INK}" stroke-width="1"/><line x1="${lab}" x2="${W - 20}" y1="${axisY}" y2="${axisY}" stroke="#b8bec8"/>`;
  // the scale: its two ends and the likely total, kept apart
  g += `<text x="${Math.min(W - 2 - bw / 2, Math.max(lab + bw / 2, bx))}" y="${H - 4}" text-anchor="middle" class="tk">${esc(bt)}</text>`;
  if (bx - lab > bw / 2 + textW((tfmt || fmt)(lo)) + 8) g += `<text x="${lab}" y="${H - 4}" class="tk">${esc((tfmt || fmt)(lo))}</text>`;
  if (W - 20 - bx > bw / 2 + textW((tfmt || fmt)(hi)) + 8) g += `<text x="${W - 20}" y="${H - 4}" text-anchor="end" class="tk">${esc((tfmt || fmt)(hi))}</text>`;
  swings.forEach((s, i) => { const y0 = 4 + i * rowH; g += `<text x="${lab - 8}" y="${y0 + 14}" text-anchor="end" class="lb"><title>${esc(s.name)}</title>${esc(fit(s.name, lab - 12))}</text>`;
    if (s.low < base) g += `<rect x="${x(s.low)}" y="${y0 + 3}" width="${Math.max(1, bx - x(s.low) - 1)}" height="14" rx="3" fill="${SERIES[2]}"><title>${esc(s.name)} at its low: ${esc(fmt(s.low))} (−${esc(fmt(base - s.low))})</title></rect>`;
    if (s.high > base) g += `<rect x="${bx + 1}" y="${y0 + 3}" width="${Math.max(1, x(s.high) - bx - 1)}" height="14" rx="3" fill="${SERIES[1]}"><title>${esc(s.name)} at its high: ${esc(fmt(s.high))} (+${esc(fmt(s.high - base))})</title></rect>`; });
  return svg(W, H, label || `What moves the total most, around the likely ${fmt(base)}: ` + swings.slice(0, 6).map(s => `${s.name} ${fmt(s.low)} to ${fmt(s.high)}`).join("; "), g) + legend([["at its low", SERIES[2]], ["at its high", SERIES[1]]]);
}
// stacked bars over time (crews on site, by week), one colour per crew in a fixed order. Past eight keys the colours
// would repeat (two crews in one blue), so the largest seven keep theirs and the rest are one grey "others"
export function stacked(periods, keys, { W = 900, H = 260, fmt = String, limits = {}, periodLabel = String, label = null } = {}) {
  if (!periods.length) return "";
  if (keys.length > SERIES.length) {
    const total = k => periods.reduce((s, p) => s + (p.v[k] || 0), 0), keep = keys.slice().sort((a, b) => total(b) - total(a)).slice(0, SERIES.length - 1), rest = keys.filter(k => !keep.includes(k)), other = `${rest.length} others`;
    periods = periods.map(p => ({ ...p, v: { ...Object.fromEntries(keep.map(k => [k, p.v[k] || 0])), [other]: rest.reduce((s, k) => s + (p.v[k] || 0), 0) }, parts: rest.filter(k => p.v[k]).map(k => `${k} ${fmt(p.v[k])}`) }));
    keys = keys.filter(k => keep.includes(k)).concat(other);
  }
  const colourOf = j => j < SERIES.length && !/^\d+ others$/.test(keys[j]) ? SERIES[j] : OTHER;
  const f = frame(W, H, { l: 40, r: 12, t: 18, b: 34 }), ya = niceAxis(Math.max(1, ...periods.map(p => keys.reduce((s, k) => s + (p.v[k] || 0), 0)))), top = ya.top, bw = f.iw / periods.length;
  const y = v => f.m.t + f.ih - v / top * f.ih;
  let g = axes(f, i => f.m.l + i * bw + bw / 2, y, [], ya.ticks, () => "", v => v), right = -Infinity;
  periods.forEach((p, i) => { let base = 0; const x0 = f.m.l + i * bw + 1, w = Math.max(1, bw - 2);
    keys.forEach((k, j) => { const v = p.v[k] || 0; if (!v) return; const y1 = y(base + v), y0 = y(base); g += `<rect x="${x0}" y="${y1 + 1}" width="${w}" height="${Math.max(0, y0 - y1 - 2)}" fill="${colourOf(j)}"><title>${esc(periodLabel(p.at))}: ${esc(k)} ${fmt(v)}${colourOf(j) === OTHER && p.parts ? ` (${esc(p.parts.join(", "))})` : ""}</title></rect>`; base += v; });
    const t = String(periodLabel(p.at)), cx = x0 + w / 2, tw = textW(t);
    if (i % Math.ceil(periods.length / 10) === 0 && cx - tw / 2 > right + 6 && cx + tw / 2 < W) { g += `<text x="${cx}" y="${f.H - f.m.b + 16}" text-anchor="middle" class="tk">${esc(t)}</text>`; right = cx + tw / 2; } });
  const peak = periods.reduce((m, p) => { const s = keys.reduce((t, k) => t + (p.v[k] || 0), 0); return s > m.s ? { s, at: p.at } : m; }, { s: 0, at: null });
  return svg(W, H, label || `${keys.length} series stacked over ${periods.length} periods; the highest ${fmt(peak.s)} in ${periodLabel(peak.at)}`, g) + legend(keys.map((k, j) => [k, colourOf(j)]));
}
// one crew over time against its limit, the days over it marked (the one place red is used: over is a status)
export function crewLine(days, { W = 900, H = 120, limit = null, name = "", label = null } = {}) {
  if (!days.length) return "";
  const f = frame(W, H, { l: 40, r: 12, t: 14, b: 22 }), lo = days[0][0], hi = days[days.length - 1][0] + 1, ya = niceAxis(Math.max(1, limit || 0, ...days.map(d => d[1])), 3), top = ya.top;
  // each day a bar a day wide: the last day ends at the right edge, not past it
  const x = d => f.m.l + (d - lo) / (hi - lo || 1) * f.iw, y = v => f.m.t + f.ih - v / top * f.ih, bw = Math.max(1, f.iw / (hi - lo) - (f.iw / (hi - lo) > 3 ? 1 : 0));
  let g = axes(f, x, y, [], ya.ticks, () => "", v => v), over = 0;
  for (const [d, v] of days) if (v) { const bad = limit && v > limit; if (bad) over++; g += `<rect x="${x(d)}" y="${y(v)}" width="${bw}" height="${f.H - f.m.b - y(v)}" fill="${bad ? BAD : SERIES[0]}"><title>${esc(dayText(d))}: ${v} on site${bad ? `, ${v - limit} over the limit of ${limit}` : ""}</title></rect>`; }
  if (limit) g += `<line x1="${f.m.l}" x2="${f.W - f.m.r}" y1="${y(limit)}" y2="${y(limit)}" stroke="${INK}" stroke-width="1.5" stroke-dasharray="4 3"/><text x="${f.W - f.m.r - 4}" y="${y(limit) - 4}" text-anchor="end" class="ann">limit ${limit}</text>`;
  // the first and last day, and the months between where there is room
  const ends = [dayText(lo), dayText(hi - 1)], ax = dateAxis(lo, hi - 1, 6);
  g += `<text x="${f.m.l}" y="${f.H - 4}" class="tk">${esc(ends[0])}</text><text x="${f.W - f.m.r}" y="${f.H - 4}" text-anchor="end" class="tk">${esc(ends[1])}</text>`;
  for (const t of ax.ticks) { const px = x(t), w = textW(ax.fmt(t)); if (px - w / 2 > f.m.l + textW(ends[0]) + 10 && px + w / 2 < f.W - f.m.r - textW(ends[1]) - 10) g += `<line x1="${px}" x2="${px}" y1="${f.H - f.m.b}" y2="${f.H - f.m.b + 4}" stroke="#b8bec8"/><text x="${px}" y="${f.H - 4}" text-anchor="middle" class="tk">${esc(ax.fmt(t))}</text>`; }
  const peak = Math.max(...days.map(d => d[1]));
  return svg(W, H, label || `${name || "Crew"} on site from ${ends[0]} to ${ends[1]}: at most ${peak}${limit ? `, limit ${limit}, ${over} day${over === 1 ? "" : "s"} over it` : ""}`, g);
}
// columns over time (money month by month): one bar per period, left to right, the value over each where it fits
export function columns(rows, { W = 560, H = 220, fmt = String, tfmt = null, colour = SERIES[0], label = null } = {}) {
  if (!rows.length) return "";
  const f = frame(W, H, { l: 52, r: 8, t: 12, b: 28 }), ya = niceAxis(Math.max(0, ...rows.map(r => r[1])) || 1, 4), top = ya.top, bw = f.iw / rows.length, y = v => f.m.t + f.ih - Math.max(0, v) / top * f.ih;
  let g = axes(f, i => f.m.l + i * bw + bw / 2, y, [], ya.ticks, () => "", tfmt || fmt), right = -Infinity;
  rows.forEach(([name, v, note], i) => { const w = Math.max(1, Math.min(56, bw - 2)), x0 = f.m.l + i * bw + (bw - w) / 2, py = y(v), r = Math.min(2, w / 2);
    if (v > 0) g += `<path d="M${x0} ${f.H - f.m.b}V${py + r}q0 -${r} ${r} -${r}h${Math.max(0, w - 2 * r)}q${r} 0 ${r} ${r}V${f.H - f.m.b}z" fill="${colour}"><title>${esc(name)}: ${esc(fmt(v))}${note ? " · " + esc(note) : ""}</title></path>`;
    const t = String(name), cx = x0 + w / 2, tw = textW(t); if (cx - tw / 2 > right + 6 && cx + tw / 2 <= W) { g += `<text x="${cx}" y="${f.H - f.m.b + 16}" text-anchor="middle" class="tk">${esc(t)}</text>`; right = cx + tw / 2; } });
  return svg(W, H, label || rows.map(r => `${r[0]} ${fmt(r[1])}`).slice(0, 24).join("; "), g);
}
// several lines over one x axis, each labelled at its end (and in a legend): [{ name, colour, points: [[x, y]] }]
export function lines(series, { W = 560, H = 260, xfmt = String, yfmt = String, xlo = null, xhi = null, ylo = null, yhi = null, xticks = null, label = null } = {}) {
  const all = series.flatMap(s => s.points); if (!all.length) return "";
  const X0 = xlo ?? Math.min(...all.map(p => p[0])), X1 = xhi ?? Math.max(...all.map(p => p[0])), Y0 = ylo ?? Math.min(0, ...all.map(p => p[1])), Y1 = yhi ?? Math.max(...all.map(p => p[1]));
  const f = frame(W, H, { l: 44, r: 16, t: 22, b: 28 }), x = v => f.m.l + (v - X0) / (X1 - X0 || 1) * f.iw, y = v => f.m.t + f.ih - (v - Y0) / (Y1 - Y0 || 1) * f.ih;
  let g = axes(f, x, y, xticks || nice(X0, X1, 6).filter(v => v >= X0 && v <= X1), nice(Y0, Y1, 4).filter(v => v >= Y0 && v <= Y1), xfmt, yfmt);
  for (const s of series) { if (!s.points.length) continue; g += `<path d="${s.points.map((p, i) => `${i ? "L" : "M"}${x(p[0]).toFixed(1)} ${y(p[1]).toFixed(1)}`).join("")}" fill="none" stroke="${s.colour}" stroke-width="2"${s.dash ? ` stroke-dasharray="${s.dash}"` : ""}/>`;
    const top = s.points.reduce((a, b) => b[1] > a[1] ? b : a); g += `<circle cx="${x(top[0])}" cy="${y(top[1])}" r="3.5" fill="${s.colour}" stroke="#fff" stroke-width="2"><title>${esc(s.name)}: highest ${esc(yfmt(top[1]))} at ${esc(xfmt(top[0]))}</title></circle>`;
    // the name beside its highest point, turned to the left where it would run off the right edge
    const lx = x(top[0]), lw = textW(s.name, 6.4), lend = lx + 8 + lw > W - 2; g += `<text x="${lend ? lx - 8 : lx + 8}" y="${Math.max(12, y(top[1]) - 6)}"${lend ? ' text-anchor="end"' : ""} class="lb">${esc(s.name)}</text>`; }
  return svg(W, H, label || series.map(s => { const top = s.points.reduce((a, b) => b[1] > a[1] ? b : a, s.points[0] || [0, 0]); return `${s.name}: highest ${yfmt(top[1])} at ${xfmt(top[0])}`; }).join("; "), g) + legend(series.map(s => [s.name, s.colour]));
}
const legend = items => `<div class="legend">${items.map(([n, c]) => `<span><i style="background:${c}"></i>${esc(n)}</span>`).join("")}</div>`;
// a plan, true north up, in metres: polygons [{ pts: [[east, north]], fill, stroke, dash, title }], points
// [{ at, label }], with a north arrow and a scale bar
export function plan(shapes, { W = 640, H = 440, marks = [] } = {}) {
  const all = shapes.flatMap(s => s.pts).concat(marks.map(m => m.at)); if (!all.length) return "";
  const x0 = Math.min(...all.map(p => p[0])), x1 = Math.max(...all.map(p => p[0])), y0 = Math.min(...all.map(p => p[1])), y1 = Math.max(...all.map(p => p[1]));
  const pad = 36, k = Math.min((W - 2 * pad) / (x1 - x0 || 1), (H - 2 * pad - 20) / (y1 - y0 || 1)), ox = (W - (x1 - x0) * k) / 2, oy = (H - 20 - (y1 - y0) * k) / 2;
  const X = e => ox + (e - x0) * k, Y = n => H - 20 - oy - (n - y0) * k;
  let g = shapes.map(s => `<polygon points="${s.pts.map(p => `${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(" ")}" fill="${s.fill || "none"}" stroke="${s.stroke || INK2}" stroke-width="${s.width || 1}"${s.dash ? ` stroke-dasharray="${s.dash}"` : ""}>${s.title ? `<title>${esc(s.title)}</title>` : ""}</polygon>`).join("");
  for (const m of marks) g += `<circle cx="${X(m.at[0])}" cy="${Y(m.at[1])}" r="4" fill="${INK}" stroke="#fff" stroke-width="2"/><text x="${X(m.at[0]) + 7}" y="${Y(m.at[1]) - 6}" class="lb">${esc(m.label)}</text>`;
  const span = (W - 2 * pad) / k / 4, mag = 10 ** Math.floor(Math.log10(span)), len = [5, 2, 1].map(t => t * mag).find(t => t <= span) || mag;
  g += `<g transform="translate(${pad},${H - 14})"><rect width="${len * k / 2}" height="5" fill="${INK}"/><rect x="${len * k / 2}" width="${len * k / 2}" height="5" fill="#fff" stroke="${INK}"/><text x="0" y="-4" class="tk">0</text><text x="${len * k}" y="-4" class="tk" text-anchor="middle">${len >= 1000 ? len / 1000 + " km" : len + " m"}</text></g>`;
  g += `<g transform="translate(${W - 28},34)"><path d="M0 -18 L7 6 L0 1 L-7 6 Z" fill="${INK}"/><text y="20" text-anchor="middle" class="lb">N</text></g>`;
  return `<svg class="chart plan" viewBox="0 0 ${W} ${H}" role="img">${g}</svg>`;
}
// a table. With "sortable" in cls, a click on a heading sorts by that column (numbers as numbers, money and percentages
// included, then back the other way); each cell keeps the value it sorts by
const sortKey = c => {
  if (typeof c === "number") return c; if (c && c.sort !== undefined) return c.sort;
  const t = (c && c.html !== undefined ? c.html.replace(/<[^>]*>/g, "") : String(c ?? "")).trim(), m = /^[<>~]?\s*([−-]?)\s*(?:[A-Z]{0,2}[$€£¥])?\s*(\d[\d,]*(?:\.\d+)?)\s*([kMB](?![a-z]))?/.exec(t);
  return m ? (m[1] ? -1 : 1) * +m[2].replace(/,/g, "") * ({ k: 1e3, M: 1e6, B: 1e9 }[m[3]] || 1) : t.toLowerCase();
};
export const table = (head, rows, cls = "") => { const sortable = /\bsortable\b/.test(cls);
  return `<table class="stable ${cls}"><thead><tr>${head.map((h, i) => `<th${sortable ? ` tabindex="0" data-col="${i}" aria-sort="none" title="Sort by ${esc(String(h).toLowerCase() || "this column")}"` : ""}>${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr${r.attrs ? " " + r.attrs : ""}>${r.map((c, i) => { const k = sortable ? sortKey(c) : null; return `<td${typeof c === "number" || /^[−\-<$\d]/.test(String(c ?? "")) && i ? ' class="n"' : ""}${sortable ? ` data-v="${esc(k)}"` : ""}>${c && c.html !== undefined ? c.html : esc(c ?? "")}</td>`; }).join("")}</tr>`).join("")}</tbody></table>`; };
export const tile = (label, value, note = "", title = "") => `<div class="tile"${title ? ` title="${esc(title)}"` : ""}><span>${esc(label)}</span><b>${esc(value)}</b>${note ? `<small>${esc(note)}</small>` : ""}</div>`;
// a section folded away until asked for: the screen opens on what matters, the long tables and the second charts one
// click deeper. id lets the page open it from elsewhere (a click on a tile or a dot)
export const fold = (title, body, note = "", { open = false, id = "" } = {}) => `<details class="scard fold"${id ? ` id="${esc(id)}"` : ""}${open ? " open" : ""}><summary><h3>${esc(title)}</h3>${note ? `<p class="snote">${esc(note)}</p>` : ""}</summary>${body}</details>`;
export const section = (title, body, note = "") => `<section class="scard"><h3>${esc(title)}</h3>${note ? `<p class="snote">${esc(note)}</p>` : ""}${body}</section>`;
export { dayText };

// ---- sorting a sortable table in place: by its heading, click or Enter, numbers before words, again to reverse
function sortBy(th) {
  const t = th.closest("table"), col = +th.dataset.col, body = t.tBodies[0], dir = th.getAttribute("aria-sort") === "descending" ? 1 : -1;
  for (const h of t.tHead.rows[0].cells) h.setAttribute("aria-sort", "none");
  th.setAttribute("aria-sort", dir > 0 ? "ascending" : "descending");
  const key = tr => { const v = tr.cells[col] ? tr.cells[col].dataset.v : ""; return v !== "" && !isNaN(+v) ? +v : v; };
  const rows = [...body.rows].sort((a, b) => { const x = key(a), y = key(b); if (typeof x === typeof y) return (x < y ? -1 : x > y ? 1 : 0) * dir; return typeof x === "number" ? -1 : 1; });
  body.append(...rows);
}
if (typeof document !== "undefined" && !document.getElementById("screens-css")) {
  document.addEventListener("click", e => { const th = e.target.closest && e.target.closest("table.sortable th[data-col]"); if (th) sortBy(th); });
  document.addEventListener("keydown", e => { if (e.key !== "Enter" && e.key !== " ") return; const th = e.target.closest && e.target.closest("table.sortable th[data-col]"); if (th) { e.preventDefault(); sortBy(th); } });
  const st = document.createElement("style"); st.id = "screens-css";
  st.textContent = `#screenPane details.fold>summary{cursor:pointer;list-style:none;position:relative;padding-left:16px}#screenPane details.fold>summary::-webkit-details-marker{display:none}#screenPane details.fold>summary::before{content:"▸";position:absolute;left:0;top:0;font-size:12px;color:#666;transition:transform .15s}#screenPane details.fold[open]>summary::before{transform:rotate(90deg)}#screenPane details.fold:not([open])>summary .snote{margin-bottom:0}#screenPane details.fold:not([open]){padding-bottom:8px}#screenPane .keychart{max-width:880px}#screenPane .tile.go{cursor:pointer}#screenPane .tile.go:hover,#screenPane .tile.go:focus-visible{box-shadow:0 0 0 2px #007a8f55}#screenPane svg g.drill{cursor:pointer}#screenPane svg g.drill:hover path,#screenPane svg g.drill:focus path{opacity:.8}#screenPane svg g.drill:focus{outline:none}#screenPane svg g.drill:focus rect{fill:#007a8f14}#screenPane .stable tr.hit td{background:#fff4d6}#screenPane .drillcard{border:2px solid #007a8f55}#screenPane .drillcard .x{float:right;border:0;background:none;font-size:18px;cursor:pointer;color:#666}table.sortable th[data-col]{cursor:pointer;user-select:none;white-space:nowrap}table.sortable th[data-col]:hover{color:#191919}table.sortable th[aria-sort=ascending]::after{content:" ▲";font-size:9px}table.sortable th[aria-sort=descending]::after{content:" ▼";font-size:9px}table.sortable th[data-col]:focus-visible{outline:2px solid #007a8f;outline-offset:-2px}`;
  document.head.appendChild(st);
}
