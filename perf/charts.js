// The performance page's charts: small horizontal bars, one chart for each piece of work done more than one way,
// drawn as SVG from the table's own rows (the table stays, and is what "Copy as text" copies). A bar is the time for
// one item (or one batch, where the ways time different counts); shorter is faster. One colour: the bars are the ways,
// named beside them. Rows named "work: way" chart themselves; the page's older rows and Sprout's pairs are matched here.
const SAME = [
  ["Write 100,000 records, one transaction", [["JSON", /^JSON write, [\d,]+ in one transaction$/], ["Direct", /^Direct write, [\d,]+ in one transaction$/], ["JS API, JSON", /^JS API: JSON write/], ["Thin wrapper, JSON", /^Thin wrapper: JSON write/]]],
  ["Read 100,000 records", [["JSON", /^JSON read$/], ["Direct", /^Direct read$/], ["JS API, JSON", /^JS API: JSON read/], ["Thin wrapper, JSON", /^Thin wrapper: JSON read/]]],
  ["Write, a transaction each", [["JSON", /^JSON write, a transaction each/], ["Direct", /^Direct write, a transaction each/]]],
  ["Write 10,000 records on OPFS", [["JSON", /^JSON write, .*\(OPFS\)$/], ["Direct", /^Direct write, .*\(OPFS\)$/]]],
  ["Read 10,000 records on OPFS", [["JSON", /^JSON read \(OPFS\)$/], ["Direct", /^Direct read \(OPFS\)$/]]],
  ["The store, one small write", [["Opened per write", /^(Today's store|The store until)/], ["Opened once, kept open", /^The store now/], ["Kept open, plain write", /^The same write, database kept open/]]],
  ["100,000 records to a worker and back", [["Structured clone", /^Structured clone/, 1e5], ["Transfer, direct layout", /^Transfer, one ArrayBuffer/, 1]]],
  ["Monte Carlo, one iteration of the network", [["JS", /^(Monte Carlo in plain JS|Forward pass, .*: JS$)/], ["C, wasm", /^Forward pass, .*: C, wasm$/], ["C, wasm SIMD", /^Forward pass, .*: C, wasm SIMD$/], ["WebGPU", /^Monte Carlo on WebGPU/]]],
];
const svgNS = "http://www.w3.org/2000/svg", el = (tag, at, parent) => { const e = document.createElementNS(svgNS, tag); for (const k in at) e.setAttribute(k, at[k]); if (parent) parent.appendChild(e); return e; };
// a time in ms as words: whole ns, µs or ms
const each = ms => { const [v, u] = ms >= 1 ? [ms, "ms"] : ms >= 1e-3 ? [ms * 1e3, "µs"] : [ms * 1e6, "ns"]; return v.toLocaleString("en-CA", { maximumSignificantDigits: 3 }) + " " + u; };
// the charts' data: [title, unit, [[way, ms, row]]], from rows [what, ms, n, note, kind]
export function chartsOf(rows) {
  const t = rows.filter(r => r[4] === "time" && Number.isFinite(r[1]) && r[2] > 0), used = new Set(), out = [];
  for (const [title, ways] of SAME) { const bars = [];
    for (const [way, re, per] of ways) { const r = t.findLast(r => re.test(r[0])); if (r) bars.push([way, r[1] / r[2] * (per || 1), r]); }
    // the forward pass's size is the Monte Carlo's only when the network is the same
    const fwd = bars.find(b => /^Forward pass, ([\d,]+)/.test(b[2][0])), js = bars.find(b => b[0] === "JS");
    const ok = !fwd || !js || fwd[2][0].match(/^Forward pass, ([\d,]+)/)[1] === (js[2][0].match(/([\d,]+) constraints/) || [])[1];
    if (bars.length > 1 && ok) { out.push([title, ways.some(w => w[2] > 1) ? "a batch" : "each", bars]); bars.forEach(b => used.add(b[2])); } }
  // Sprout's benchmarks (perf/sprout-bench.js): each "Sprout: work" row with the plain JS row under it
  t.forEach((r, i) => { const m = /^Sprout: (.+)$/.exec(r[0]), j = t[i + 1]; if (m && j && /^\s*the same in plain JS/.test(j[0])) { out.push([m[1], "each", [["Sprout", r[1] / r[2], r], ["Plain JS", j[1] / j[2], j]]]); used.add(r).add(j); } });
  const by = new Map(); for (const r of t.filter(r => !used.has(r))) { const m = /^(.+): ([^:]+)$/.exec(r[0]); if (m && !/^(JS API|Thin wrapper|Sprout)$/.test(m[1])) (by.get(m[1]) || by.set(m[1], []).get(m[1])).push([m[2], r[1] / r[2], r]); }
  for (const [title, bars] of by) if (bars.length > 1) out.push([title, "each", bars]);
  return out;
}
// draws them into box (a div), as wide as it is now; again on a resize
export function drawCharts(box, rows) {
  box.textContent = ""; const charts = chartsOf(rows); if (!charts.length) return;
  const tip = box.appendChild(document.createElement("div")); tip.className = "tip"; tip.hidden = true;
  for (const [title, unit, bars] of charts) {
    const fig = box.appendChild(document.createElement("figure")), cap = fig.appendChild(document.createElement("figcaption"));
    cap.textContent = title; cap.appendChild(document.createElement("small")).textContent = `time for ${unit}; shorter is faster`;
    const W = Math.max(240, fig.clientWidth), L = 1, top = Math.max(...bars.map(b => b[1])), H = bars.length * 40;
    const svg = el("svg", { width: W, height: H, viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": `${title}: ${bars.map(b => `${b[0]} ${each(b[1])}`).join(", ")}` }, fig);
    el("line", { x1: L, x2: L, y1: 18, y2: H, class: "axis" }, svg);
    bars.forEach(([way, v, row], i) => {
      const y = i * 40, w = Math.max(4, (W - L - 72) * v / top), g = el("g", { tabindex: 0, class: "mark", "aria-label": `${way}: ${each(v)}` }, svg);
      el("rect", { x: 0, y, width: W, height: 40, fill: "transparent" }, g);   // the hit target: the name and the bar
      el("text", { x: L + 1, y: y + 14, class: "way" }, g).textContent = way;   // the name above its bar, so a phone has the width
      el("path", { d: `M${L},${y + 20}h${w - 4}a4,4 0 0 1 4,4v8a4,4 0 0 1 -4,4h${4 - w}z`, class: "bar" }, g);   // square at the axis, rounded at the end
      el("text", { x: L + w + 6, y: y + 32, class: "val" }, g).textContent = each(v);
      const show = e => { const b = box.getBoundingClientRect(), r = g.getBoundingClientRect(), x = bars[0][1] / v;
        tip.textContent = ""; tip.appendChild(document.createElement("b")).textContent = `${each(v)} ${unit === "each" ? "each" : "a batch"}`;
        tip.appendChild(document.createElement("span")).textContent = `${way}${i ? ` · ${x >= 1 ? x.toFixed(1) + "× as fast as" : (1 / x).toFixed(1) + "× as slow as"} ${bars[0][0]}` : ""}`;
        tip.appendChild(document.createElement("small")).textContent = row[0];
        tip.hidden = false; tip.style.top = `${r.bottom - b.top + 4}px`; tip.style.left = `${Math.min(Math.max(0, (e && e.clientX ? e.clientX : r.left) - b.left - 40), b.width - tip.offsetWidth)}px`; };
      g.addEventListener("pointermove", show); g.addEventListener("focus", () => show()); g.addEventListener("pointerleave", () => { tip.hidden = true; }); g.addEventListener("blur", () => { tip.hidden = true; });
    });
  }
}
