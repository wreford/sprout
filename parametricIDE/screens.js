// Whole screens, one subject each: Monte Carlo, Risk, Estimate, Crews, Clashes. Each takes plain data the page has
// already worked out and gives back HTML with SVG charts and the table behind them (every chart can be read as a
// table). Charts follow one style: thin marks, a 2px gap between bars, a quiet grid, a legend for two series or
// more, the categorical colours in a fixed order (validated for colour-blind separation), hover titles on every mark.
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
export const SERIES = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#6a4ce2", "#ec4647"];
const INK = "#191919", INK2 = "#666666", GRID = "#e6e1d6", BAD = "#ec4647";
const dayText = (d, y = true) => new Date(d * 864e5).toLocaleDateString("en-CA", { day: "numeric", month: "short", ...(y ? { year: "numeric" } : {}), timeZone: "UTC" });
const nice = (lo, hi, n = 5) => { const span = hi - lo || 1, step0 = span / n, mag = 10 ** Math.floor(Math.log10(step0)), step = [1, 2, 2.5, 5, 10].map(k => k * mag).find(k => span / k <= n) || mag * 10; const out = []; for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(+v.toFixed(10)); return out; };

// ---- chart pieces
function frame(W, H, m) { return { W, H, m, iw: W - m.l - m.r, ih: H - m.t - m.b }; }
function axes(f, x, y, xt, yt, xfmt, yfmt) {
  let g = "";
  for (const v of yt) { const py = y(v); g += `<line x1="${f.m.l}" x2="${f.W - f.m.r}" y1="${py}" y2="${py}" stroke="${GRID}"/><text x="${f.m.l - 6}" y="${py + 4}" text-anchor="end" class="tk">${esc(yfmt(v))}</text>`; }
  for (const v of xt) { const px = x(v); g += `<text x="${px}" y="${f.H - f.m.b + 16}" text-anchor="middle" class="tk">${esc(xfmt(v))}</text>`; }
  return g + `<line x1="${f.m.l}" x2="${f.W - f.m.r}" y1="${f.H - f.m.b}" y2="${f.H - f.m.b}" stroke="#bdb6a8"/>`;
}
const vline = (f, px, label, colour = INK, dash = "4 3") => `<line x1="${px}" x2="${px}" y1="${f.m.t}" y2="${f.H - f.m.b}" stroke="${colour}" stroke-width="1.5" stroke-dasharray="${dash}"/><text x="${px + 4}" y="${f.m.t - 5}" class="ann">${esc(label)}</text>`;
// a histogram of values, binned, with marked lines (P50, P80, plan)
export function histogram(values, { W = 560, H = 240, bins = 30, fmt = v => String(Math.round(v)), marks = [], colour = SERIES[0], unit = "" } = {}) {
  if (!values || !values.length) return "";
  const lo = Math.min(...values), hi = Math.max(...values), w = (hi - lo) / bins || 1, counts = new Array(bins).fill(0);
  for (const v of values) counts[Math.min(bins - 1, Math.floor((v - lo) / w))]++;
  const f = frame(W, H, { l: 44, r: 12, t: 24, b: 28 }), top = Math.max(...counts), x = v => f.m.l + (v - lo) / (hi - lo || 1) * f.iw, y = c => f.m.t + f.ih - c / top * f.ih;
  let g = axes(f, x, y, nice(lo, hi, 5).filter(v => v >= lo && v <= hi), nice(0, top, 4), fmt, c => c);
  counts.forEach((c, i) => { if (!c) return; const x0 = x(lo + i * w) + 1, x1 = x(lo + (i + 1) * w) - 1, py = y(c); g += `<path d="M${x0} ${f.H - f.m.b}V${py + 2}q0 -2 2 -2h${Math.max(0, x1 - x0 - 4)}q2 0 2 2V${f.H - f.m.b}z" fill="${colour}"><title>${esc(fmt(lo + i * w))} to ${esc(fmt(lo + (i + 1) * w))}${unit}: ${c} runs (${(c / values.length * 100).toFixed(1)}%)</title></path>`; });
  for (const mk of marks) if (mk.at >= lo && mk.at <= hi) g += vline(f, x(mk.at), mk.label, mk.colour || INK, mk.dash);
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img">${g}</svg>`;
}
// the share of runs at or under each value (an S-curve)
export function cdf(values, { W = 560, H = 240, fmt = v => String(Math.round(v)), marks = [], colour = SERIES[0] } = {}) {
  if (!values || !values.length) return "";
  const s = values.slice().sort((a, b) => a - b), lo = s[0], hi = s[s.length - 1], f = frame(W, H, { l: 44, r: 12, t: 24, b: 28 });
  const x = v => f.m.l + (v - lo) / (hi - lo || 1) * f.iw, y = q => f.m.t + f.ih - q * f.ih;
  let g = axes(f, x, y, nice(lo, hi, 5).filter(v => v >= lo && v <= hi), [0, 0.25, 0.5, 0.75, 1], fmt, q => Math.round(q * 100) + "%");
  const step = Math.max(1, Math.floor(s.length / 200)); let d = "";
  for (let i = 0; i < s.length; i += step) d += `${i ? "L" : "M"}${x(s[i]).toFixed(1)} ${y((i + 1) / s.length).toFixed(1)}`;
  d += `L${x(hi).toFixed(1)} ${y(1)}`;
  g += `<path d="${d}" fill="none" stroke="${colour}" stroke-width="2"/>`;
  for (const mk of marks) if (mk.at >= lo && mk.at <= hi) g += vline(f, x(mk.at), mk.label, mk.colour || INK, mk.dash);
  // the hover: a dot at each 5% with what it says
  for (let q = 0.05; q < 1; q += 0.05) { const v = s[Math.min(s.length - 1, Math.floor(q * s.length))]; g += `<circle cx="${x(v)}" cy="${y(q)}" r="7" fill="transparent"><title>${Math.round(q * 100)}% of runs at or under ${esc(fmt(v))}</title></circle>`; }
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img">${g}</svg>`;
}
// each run a dot, finish against cost, with the two P80 lines: the runs in the lower left are within both
export function scatter(xs, ys, { W = 560, H = 300, xfmt = String, yfmt = String, px = null, py = null } = {}) {
  if (!xs || !ys || !xs.length) return "";
  const f = frame(W, H, { l: 70, r: 12, t: 18, b: 28 }), xl = Math.min(...xs), xh = Math.max(...xs), yl = Math.min(...ys), yh = Math.max(...ys);
  const x = v => f.m.l + (v - xl) / (xh - xl || 1) * f.iw, y = v => f.m.t + f.ih - (v - yl) / (yh - yl || 1) * f.ih;
  let g = axes(f, x, y, nice(xl, xh, 5).filter(v => v >= xl && v <= xh), nice(yl, yh, 4).filter(v => v >= yl && v <= yh), xfmt, yfmt);
  if (px !== null && py !== null) g += `<rect x="${f.m.l}" y="${y(py)}" width="${Math.max(0, x(px) - f.m.l)}" height="${Math.max(0, f.H - f.m.b - y(py))}" fill="${SERIES[2]}" opacity=".08"/>` + vline(f, x(px), "P80 finish", INK) + `<line x1="${f.m.l}" x2="${f.W - f.m.r}" y1="${y(py)}" y2="${y(py)}" stroke="${INK}" stroke-width="1.5" stroke-dasharray="4 3"/><text x="${f.W - f.m.r - 4}" y="${y(py) - 5}" text-anchor="end" class="ann">P80 cost</text>`;
  const n = xs.length, step = Math.max(1, Math.floor(n / 1500));
  for (let i = 0; i < n; i += step) g += `<circle cx="${x(xs[i]).toFixed(1)}" cy="${y(ys[i]).toFixed(1)}" r="2.2" fill="${SERIES[0]}" opacity=".45"/>`;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img">${g}</svg>`;
}
// horizontal bars, labelled, largest first (or as given)
export function hbars(rows, { W = 560, fmt = String, colour = SERIES[0], max = null } = {}) {
  if (!rows.length) return "";
  const lab = 190, rowH = 22, H = rows.length * rowH + 8, top = max || Math.max(...rows.map(r => Math.abs(r[1]))) || 1, iw = W - lab - 90;
  let g = "";
  rows.forEach(([name, v, note], i) => { const y0 = 4 + i * rowH, w = Math.max(1, Math.abs(v) / top * iw); g += `<text x="${lab - 8}" y="${y0 + 14}" text-anchor="end" class="lb">${esc(String(name).length > 30 ? String(name).slice(0, 29) + "…" : name)}</text><path d="M${lab} ${y0 + 3}h${Math.max(0, w - 4)}q4 0 4 4v6q0 4 -4 4h${-Math.max(0, w - 4)}z" fill="${v < 0 ? SERIES[2] : colour}"><title>${esc(name)}: ${esc(fmt(v))}${note ? " · " + esc(note) : ""}</title></path><text x="${lab + w + 6}" y="${y0 + 14}" class="vl">${esc(fmt(v))}</text>`; });
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img">${g}</svg>`;
}
// the tornado: each range's low and high around the likely total
export function tornado(swings, base, { W = 560, fmt = String } = {}) {
  if (!swings.length) return "";
  const lab = 190, rowH = 22, H = swings.length * rowH + 30, lo = Math.min(...swings.map(s => s.low)), hi = Math.max(...swings.map(s => s.high)), iw = W - lab - 20, x = v => lab + (v - lo) / (hi - lo || 1) * iw;
  let g = `<line x1="${x(base)}" x2="${x(base)}" y1="0" y2="${H - 20}" stroke="${INK}" stroke-width="1"/><text x="${x(base)}" y="${H - 6}" text-anchor="middle" class="tk">likely ${esc(fmt(base))}</text>`;
  swings.forEach((s, i) => { const y0 = 4 + i * rowH; g += `<text x="${lab - 8}" y="${y0 + 14}" text-anchor="end" class="lb">${esc(s.name.length > 30 ? s.name.slice(0, 29) + "…" : s.name)}</text><rect x="${x(s.low)}" y="${y0 + 3}" width="${Math.max(1, x(base) - x(s.low) - 1)}" height="14" rx="3" fill="${SERIES[2]}"><title>${esc(s.name)} at its low: ${esc(fmt(s.low))}</title></rect><rect x="${x(base) + 1}" y="${y0 + 3}" width="${Math.max(1, x(s.high) - x(base) - 1)}" height="14" rx="3" fill="${SERIES[1]}"><title>${esc(s.name)} at its high: ${esc(fmt(s.high))}</title></rect>`; });
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img">${g}</svg><p class="legend"><i style="background:${SERIES[2]}"></i>at its low <i style="background:${SERIES[1]}"></i>at its high</p>`;
}
// stacked bars over time (crews on site, by week), one colour per crew in a fixed order, a line for a limit
export function stacked(periods, keys, { W = 900, H = 260, fmt = String, limits = {}, periodLabel = String } = {}) {
  if (!periods.length) return "";
  const f = frame(W, H, { l: 40, r: 12, t: 18, b: 34 }), top = Math.max(1, ...periods.map(p => keys.reduce((s, k) => s + (p.v[k] || 0), 0)), ...Object.values(limits).map(Number).filter(Boolean)), bw = f.iw / periods.length;
  const y = v => f.m.t + f.ih - v / top * f.ih;
  let g = axes(f, i => f.m.l + i * bw + bw / 2, y, [], nice(0, top, 4), () => "", v => v);
  periods.forEach((p, i) => { let base = 0; const x0 = f.m.l + i * bw + 1, w = Math.max(1, bw - 2);
    keys.forEach((k, j) => { const v = p.v[k] || 0; if (!v) return; const y1 = y(base + v), y0 = y(base); g += `<rect x="${x0}" y="${y1 + 1}" width="${w}" height="${Math.max(0, y0 - y1 - 2)}" fill="${SERIES[j % SERIES.length]}"><title>${esc(periodLabel(p.at))}: ${esc(k)} ${fmt(v)}</title></rect>`; base += v; });
    if (i % Math.ceil(periods.length / 10) === 0) g += `<text x="${x0 + w / 2}" y="${f.H - f.m.b + 16}" text-anchor="middle" class="tk">${esc(periodLabel(p.at))}</text>`; });
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img">${g}</svg>` + `<p class="legend">${keys.map((k, j) => `<i style="background:${SERIES[j % SERIES.length]}"></i>${esc(k)}`).join(" ")}</p>`;
}
// one crew over time against its limit, the days over it marked
export function crewLine(days, { W = 900, H = 120, limit = null, name = "" } = {}) {
  if (!days.length) return "";
  const f = frame(W, H, { l: 40, r: 12, t: 14, b: 22 }), lo = days[0][0], hi = days[days.length - 1][0], top = Math.max(1, limit || 0, ...days.map(d => d[1]));
  const x = d => f.m.l + (d - lo) / (hi - lo || 1) * f.iw, y = v => f.m.t + f.ih - v / top * f.ih, bw = Math.max(1, f.iw / (hi - lo + 1) - 0.5);
  let g = axes(f, x, y, [], nice(0, top, 3), () => "", v => v);
  for (const [d, v] of days) if (v) g += `<rect x="${x(d)}" y="${y(v)}" width="${bw}" height="${f.H - f.m.b - y(v)}" fill="${limit && v > limit ? BAD : SERIES[0]}"><title>${esc(dayText(d))}: ${v} on site${limit && v > limit ? `, ${v - limit} over the ${limit} there are` : ""}</title></rect>`;
  if (limit) g += `<line x1="${f.m.l}" x2="${f.W - f.m.r}" y1="${y(limit)}" y2="${y(limit)}" stroke="${INK}" stroke-width="1.5" stroke-dasharray="4 3"/><text x="${f.W - f.m.r - 4}" y="${y(limit) - 4}" text-anchor="end" class="ann">limit ${limit}</text>`;
  g += `<text x="${f.m.l}" y="${f.H - 4}" class="tk">${esc(dayText(lo))}</text><text x="${f.W - f.m.r}" y="${f.H - 4}" text-anchor="end" class="tk">${esc(dayText(hi))}</text>`;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img">${g}</svg>`;
}
// several lines over one x axis, each labelled at its end (and in a legend): [{ name, colour, points: [[x, y]] }]
export function lines(series, { W = 560, H = 260, xfmt = String, yfmt = String, xlo = null, xhi = null, ylo = null, yhi = null, xticks = null } = {}) {
  const all = series.flatMap(s => s.points); if (!all.length) return "";
  const X0 = xlo ?? Math.min(...all.map(p => p[0])), X1 = xhi ?? Math.max(...all.map(p => p[0])), Y0 = ylo ?? Math.min(0, ...all.map(p => p[1])), Y1 = yhi ?? Math.max(...all.map(p => p[1]));
  const f = frame(W, H, { l: 44, r: 16, t: 22, b: 28 }), x = v => f.m.l + (v - X0) / (X1 - X0 || 1) * f.iw, y = v => f.m.t + f.ih - (v - Y0) / (Y1 - Y0 || 1) * f.ih;
  let g = axes(f, x, y, xticks || nice(X0, X1, 6).filter(v => v >= X0 && v <= X1), nice(Y0, Y1, 4).filter(v => v >= Y0 && v <= Y1), xfmt, yfmt);
  for (const s of series) { if (!s.points.length) continue; g += `<path d="${s.points.map((p, i) => `${i ? "L" : "M"}${x(p[0]).toFixed(1)} ${y(p[1]).toFixed(1)}`).join("")}" fill="none" stroke="${s.colour}" stroke-width="2"${s.dash ? ` stroke-dasharray="${s.dash}"` : ""}/>`;
    const top = s.points.reduce((a, b) => b[1] > a[1] ? b : a); g += `<circle cx="${x(top[0])}" cy="${y(top[1])}" r="3.5" fill="${s.colour}" stroke="#fff" stroke-width="2"><title>${esc(s.name)}: highest ${esc(yfmt(top[1]))} at ${esc(xfmt(top[0]))}</title></circle>`;
    g += `<text x="${x(top[0]) + 8}" y="${y(top[1]) - 6}" class="lb">${esc(s.name)}</text>`; }
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img">${g}</svg>` + legend(series.map(s => [s.name, s.colour]));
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
export const table = (head, rows, cls = "") => `<table class="stable ${cls}"><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${typeof c === "number" || /^[−\-$\d]/.test(String(c)) && i ? ' class="n"' : ""}>${c && c.html ? c.html : esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
export const tile = (label, value, note = "") => `<div class="tile"><span>${esc(label)}</span><b>${esc(value)}</b>${note ? `<small>${esc(note)}</small>` : ""}</div>`;
export const section = (title, body, note = "") => `<section class="scard"><h3>${esc(title)}</h3>${note ? `<p class="snote">${esc(note)}</p>` : ""}${body}</section>`;
export { dayText };
