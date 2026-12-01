// Experimental: civil engineering for a site, in two tools. Quantities: the earthworks from a grid of existing and
// finished levels (cut, fill, what has to come in or go out, and the trucks), the topsoil, the granular pad, and the
// trenches for services. Water: the storm runoff before and after the work (the rational method), the storage that
// holds the difference back, the pipe that carries it, the dewatering a dig needs and what Ontario asks of it, and
// the sediment control. Every number is an input you can change; every rule is written beside the number it makes.
// Illustrative, for planning and for showing how the numbers connect: an engineer designs the real thing.
import { esc, money, ctx, toast } from "./core.js";

const KEY = "taskiap.civil.v1";
const DEF = {
  // a 40 × 40 m pad on a 10 m grid: existing ground (from the survey) and the finished level of the pad's subgrade
  spacing: 10,
  existing: [[101.20, 101.05, 100.90, 100.80, 100.70], [101.10, 100.95, 100.85, 100.70, 100.60], [101.00, 100.90, 100.75, 100.60, 100.50], [100.95, 100.80, 100.65, 100.55, 100.40], [100.85, 100.70, 100.60, 100.45, 100.30]],
  finished: 100.70, slope: 0.5,               // the subgrade level at the north-west corner, and its fall (%) to the south-east for drainage
  topsoil: 200, granular: 300, bulking: 25, shrink: 10, truck: 13, trucksDay: 30,
  rates: { cut: 9, fill: 14, haul: 18, topsoil: 6, granular: 42, geotextile: 3.5, trench: 38 },
  trenches: [{ what: "Water service, 50 mm", length: 45, depth: 1.8, width: 0.8, pipe: 50 }, { what: "Sanitary to the holding tank, 150 mm", length: 30, depth: 1.5, width: 0.9, pipe: 150 }, { what: "Electrical duct bank", length: 60, depth: 0.9, width: 0.6, pipe: 100 }],
  // water
  area: 0.16, before: { grass: 1 }, after: { roof: 0.08, gravel: 0.72, grass: 0.20 }, tc: 10, storm: 5, allow: "before", allowC: 0.5,
  head: 1.2, slopePipe: 1.0, pump: 3, hours: 12, days: 30, drain: 0.16,
};
const COEF = { roof: [0.90, "Roofs (trailers)"], asphalt: [0.90, "Asphalt, concrete"], gravel: [0.60, "Gravel, compacted granular"], grass: [0.25, "Grass, meadow"], bare: [0.45, "Bare earth"] };
// City of Toronto's design rainfall (i = A·T^−B, i in mm/h, T in hours), as its criteria give them: check the edition in force
const IDF = { 2: [21.8, 0.78], 5: [32.0, 0.79], 10: [38.7, 0.80], 25: [45.2, 0.80], 50: [53.5, 0.80], 100: [59.7, 0.80] };
const PIPES = [200, 250, 300, 375, 450, 525, 600, 675, 750, 900];
let S = (() => { try { const v = JSON.parse(localStorage.getItem(KEY) || "null"); return v ? { ...structuredClone(DEF), ...v } : structuredClone(DEF); } catch (e) { return structuredClone(DEF); } })();
export const civilState = () => S;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const f1 = v => (Math.round(v * 10) / 10).toLocaleString("en-CA"), f0 = v => Math.round(v).toLocaleString("en-CA"), f3 = v => (Math.round(v * 1000) / 1000).toLocaleString("en-CA");

// ---------------------------------------------------------------- quantities
export function earthworks(s = S) {
  const E = s.existing, n = E.length, m = E[0].length, g = s.spacing, fall = s.slope / 100;
  const fin = (i, j) => s.finished - fall * (i + j) * g / Math.SQRT2;   // a plane, falling from the north-west corner to the south-east
  const d = E.map((row, i) => row.map((z, j) => (z - s.topsoil / 1000) - fin(i, j)));   // + is cut (after stripping), − is fill
  let cut = 0, fill = 0; const cells = [];
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < m - 1; j++) { const c = [d[i][j], d[i + 1][j], d[i][j + 1], d[i + 1][j + 1]], A = g * g;
    // a cell that is partly cut and partly fill: each part in proportion to its corners (the four-point method)
    const pos = c.filter(v => v > 0).reduce((t, v) => t + v, 0), neg = -c.filter(v => v < 0).reduce((t, v) => t + v, 0), tot = pos + neg;
    const vc = tot ? A * pos * pos / (4 * tot) : 0, vf = tot ? A * neg * neg / (4 * tot) : 0; cut += vc; fill += vf; cells.push({ i, j, net: vc - vf }); }
  const area = (n - 1) * (m - 1) * g * g, strip = area * s.topsoil / 1000, gran = area * s.granular / 1000;
  const cutUsable = cut * (1 - s.shrink / 100), net = fill - cutUsable;   // what's dug, once compacted, against what has to be filled
  const loose = v => v * (1 + s.bulking / 100), exportV = net < 0 ? loose(-net / (1 - s.shrink / 100)) : 0, importV = net > 0 ? net / (1 - s.shrink / 100) : 0;
  const loads = Math.ceil((exportV + loose(strip) + importV + gran * 1.3) / s.truck);
  return { d, cells, cut, fill, area, strip, gran, net, exportV, importV, loads, days: Math.ceil(loads / s.trucksDay), geotextile: area * 1.1, n, m, g, fin };
}
export function trenches(s = S) {
  return s.trenches.map(t => { const ex = t.length * t.depth * t.width, bed = t.length * t.width * 0.15, pipeV = t.length * Math.PI * (t.pipe / 2000) ** 2, back = Math.max(0, ex - bed - pipeV);
    return { ...t, ex, bed, back, haul: (pipeV + bed) * (1 + s.bulking / 100) }; });
}

// ---------------------------------------------------------------- water
const intensity = (yr, minutes) => { const [A, B] = IDF[yr]; return A * Math.pow(Math.max(minutes, 5) / 60, -B); };
const cOf = mix => { const t = Object.values(mix).reduce((a, b) => a + b, 0) || 1; return Object.entries(mix).reduce((a, [k, v]) => a + (COEF[k] ? COEF[k][0] : 0.5) * v, 0) / t; };
export function water(s = S) {
  const Cb = cOf(s.before), Ca = cOf(s.after), i = intensity(s.storm, s.tc);
  const q = (C, ii) => C * ii * s.area / 360;   // Q = CiA/360: m³/s, from i in mm/h and A in hectares
  const Qb = q(Cb, i), Qa = q(Ca, i), Qallow = s.allow === "before" ? Qb : q(Math.min(Ca, s.allowC), intensity(2, s.tc));
  // the storage that holds the difference back: the modified rational method, the duration that needs the most
  let V = 0, Td = s.tc; for (let t = s.tc; t <= Math.max(240, s.tc + 60); t += 5) { const v = (q(Ca, intensity(s.storm, t)) - Qallow) * t * 60; if (v > V) { V = v; Td = t; } }
  // the orifice that lets out only the allowed flow, under the head the storage gives it: Q = Cd·A·√(2gh), Cd 0.62
  const orifice = Qallow > 0 ? Math.sqrt(4 * (Qallow / (0.62 * Math.sqrt(2 * 9.81 * s.head))) / Math.PI) * 1000 : 0;
  // the pipe that carries the after-flow, flowing full: Manning, n 0.013
  const full = D => (1 / 0.013) * (Math.PI * (D / 1000) ** 2 / 4) * Math.pow(D / 4000, 2 / 3) * Math.sqrt(s.slopePipe / 100);
  const pipe = PIPES.find(D => full(D) >= Qa) || null;
  // dewatering: litres a day, against what Ontario asks (O. Reg. 63/16: register on the EASR from 50,000 L a day;
  // more than 400,000 L a day takes a Permit to Take Water)
  const Lday = s.pump * 3600 * s.hours, rule = Lday > 400000 ? ["bad", "More than 400,000 L a day: a Permit to Take Water from the ministry, before pumping starts"] : Lday >= 50000 ? ["warn", "50,000 to 400,000 L a day: register on the Environmental Activity and Sector Registry (O. Reg. 63/16), with a water-taking and discharge plan, before pumping starts"] : ["good", "Under 50,000 L a day: no registration for the taking, but the discharge still needs the municipality's say and sediment control"];
  // sediment: a trap of 125 m³ for each hectare draining to it (the rule of thumb used here), silt fence round the downslope sides
  const trap = s.drain * 125, silt = Math.ceil(Math.sqrt(s.area * 1e4) * 2 / 30) * 30;
  return { Cb, Ca, i, Qb, Qa, Qallow, V, Td, orifice, pipe, pipeFull: pipe ? full(pipe) : 0, Lday, total: Lday * s.days / 1000, rule, trap, silt };
}

// ---------------------------------------------------------------- the screens
const num = (k, label, step = "any", note = "") => `<label><span>${label}</span><input type="number" step="${step}" data-k="${k}" value="${k.split(".").reduce((o, p) => o[p], S)}">${note ? `<small class="mut">${note}</small>` : ""}</label>`;
const reset = `<button class="btn" type="button" data-civil-reset>Put the demo's numbers back</button>`;
const sitePara = () => `<p class="small mut">The site: Riverside Tower's site offices, a 40 × 40 m pad on a 10 m survey grid, falling to the south-east. ${ctx.project !== "riverside-tower-site-offices" ? "(Shown whatever project is in view: the numbers are the demo's.)" : ""}</p>`;

export function quantitiesApp(host, header) {
  const e = earthworks(), t = trenches(), R = S.rates, maxAbs = Math.max(0.01, ...e.cells.map(c => Math.abs(c.net)));
  const costs = [["Strip topsoil", e.strip, "m³", R.topsoil], ["Cut", e.cut, "m³", R.cut], ["Fill, placed and compacted", e.fill, "m³", R.fill], ["Haul away (loose)", e.exportV, "m³", R.haul], ["Bring in fill (trucking; placing is in Fill)", e.importV, "m³", R.haul],
    ["Granular A pad", e.gran, "m³", R.granular], ["Geotextile", e.geotextile, "m²", R.geotextile], ["Trenches, dug and backfilled", t.reduce((a, x) => a + x.ex, 0), "m³", R.trench]];
  host.innerHTML = header + `<div class="bb civil"><form class="bform panel" aria-label="The inputs">
      <fieldset><legend>The pad</legend>${num("finished", "Subgrade at the north-west corner (m)", "0.05")}${num("slope", "Fall to the south-east (%)", "0.1")}${num("topsoil", "Topsoil to strip (mm)", "25")}${num("granular", "Granular A (mm)", "25")}</fieldset>
      <fieldset><legend>Soil and trucks</legend>${num("bulking", "Bulking, dug to loose (%)", "1")}${num("shrink", "Shrinkage, dug to compacted (%)", "1")}${num("truck", "A tri-axle carries (m³ loose)", "0.5")}${num("trucksDay", "Loads a day the gate takes", "1")}</fieldset>
      <details class="fx"><summary>Rates (${Object.keys(R).length})</summary>${Object.keys(R).map(k => num("rates." + k, { cut: "Cut ($/m³)", fill: "Fill ($/m³)", haul: "Haul ($/m³)", topsoil: "Topsoil ($/m³)", granular: "Granular ($/m³)", geotextile: "Geotextile ($/m²)", trench: "Trench ($/m³)" }[k], "0.5")).join("")}</details>
      ${reset}</form>
    <div class="bout">${sitePara()}
      <div class="tiles"><div class="tile"><small>Cut</small><b>${f0(e.cut)} m³</b><span>after the topsoil is off</span></div><div class="tile"><small>Fill</small><b>${f0(e.fill)} m³</b><span>placed and compacted</span></div>
        <div class="tile ${e.net < 0 ? "warn" : ""}"><small>${e.net < 0 ? "To haul away" : "To bring in"}</small><b>${f0(e.net < 0 ? e.exportV : e.importV)} m³</b><span>${e.net < 0 ? "loose, after the fill is made" : "bank measure"}</span></div>
        <div class="tile"><small>Truckloads</small><b>${f0(e.loads)}</b><span>${e.days} day${e.days === 1 ? "" : "s"} at ${S.trucksDay} a day</span></div></div>
      <section class="panel"><h2>Cut and fill, cell by cell</h2><p class="small mut">Each 10 m cell: cut is shaded pink, fill cyan, deeper for more. Type a survey level at any grid point to change it.</p>
        <div class="cfgrid" style="--n:${e.m}">${S.existing.map((row, i) => row.map((z, j) => `<label class="cfpt" title="Existing ${z.toFixed(2)} m, subgrade ${e.fin(i, j).toFixed(2)} m"><input type="number" step="0.05" value="${z.toFixed(2)}" data-grid="${i},${j}" aria-label="Existing level, row ${i + 1}, column ${j + 1}"><small class="${e.d[i][j] >= 0 ? "cut" : "fill"}">${e.d[i][j] >= 0 ? "cut " : "fill "}${Math.abs(e.d[i][j]).toFixed(2)}</small></label>`).join("")).join("")}</div>
        <div class="cfcells" style="--n:${e.m - 1}">${e.cells.map(c => `<i style="--a:${(Math.abs(c.net) / maxAbs * 0.75 + 0.1).toFixed(2)}" class="${c.net >= 0 ? "cut" : "fill"}" title="${c.net >= 0 ? "Cut" : "Fill"} ${f1(Math.abs(c.net))} m³"></i>`).join("")}</div></section>
      <section class="panel"><h2>Quantities and cost</h2><div class="tablewrap"><table class="reg"><thead><tr><th>What</th><th class="n">Quantity</th><th class="n">Rate</th><th class="n">Cost</th></tr></thead><tbody>
        ${costs.map(([w, qn, u, r]) => `<tr><td>${w}</td><td class="n">${f0(qn)} ${u}</td><td class="n">${money(r)}</td><td class="n">${money(qn * r)}</td></tr>`).join("")}
        <tr class="tot"><td><b>Total</b></td><td></td><td></td><td class="n"><b>${money(costs.reduce((a, [, qn, , r]) => a + qn * r, 0))}</b></td></tr></tbody></table></div>
        <p class="small mut">Volumes by the four-point grid method; a cell that is partly cut and partly fill is split in proportion to its corners. Haul is loose measure (bulked); fill is compacted (what's dug shrinks). The granular pad is the library's <a href="#/library">Granular pad</a>.</p></section>
      <details class="panel"><summary><b>Trenches for services</b> <small class="mut">${t.length} runs, ${f0(t.reduce((a, x) => a + x.ex, 0))} m³ dug</small></summary>
        <div class="tablewrap"><table class="reg"><thead><tr><th>Run</th><th class="n">Length (m)</th><th class="n">Depth (m)</th><th class="n">Width (m)</th><th class="n">Dug</th><th class="n">Bedding</th><th class="n">Backfill</th></tr></thead><tbody>
        ${t.map((x, k) => `<tr><td>${esc(x.what)}</td>${["length", "depth", "width"].map(f => `<td class="n"><input class="cellin" type="number" step="0.1" value="${x[f]}" data-tr="${k}.${f}" aria-label="${f} of ${esc(x.what)}"></td>`).join("")}<td class="n">${f1(x.ex)} m³</td><td class="n">${f1(x.bed)} m³</td><td class="n">${f1(x.back)} m³</td></tr>`).join("")}</tbody></table></div>
        <p class="small mut">Bedding 150 mm under the pipe; the rest backfilled with what came out. Trenches deeper than 1.2 m are sloped, benched or shored (O. Reg. 213/91, Part III), which this doesn't price.</p></details>
    </div></div>`;
  wire(host, () => quantitiesApp(host, header));
}

export function waterApp(host, header) {
  const w = water(), mix = (k, label) => `<fieldset><legend>${label}</legend>${Object.keys(COEF).map(c => `<label><span>${COEF[c][1]} (C ${COEF[c][0]}), share</span><input type="number" min="0" max="1" step="0.01" data-mix="${k}.${c}" value="${S[k][c] || 0}"></label>`).join("")}<small class="mut">Runoff coefficient ${w[k === "before" ? "Cb" : "Ca"].toFixed(2)}</small></fieldset>`;
  host.innerHTML = header + `<div class="bb civil"><form class="bform panel" aria-label="The inputs">
      <fieldset><legend>The catchment</legend>${num("area", "Area draining off the site (ha)", "0.01")}${num("tc", "Time of concentration (minutes)", "1")}
        <label><span>Design storm</span><select data-k="storm">${Object.keys(IDF).map(y => `<option value="${y}"${+S.storm === +y ? " selected" : ""}>${y}-year</option>`).join("")}</select></label>
        <label><span>Allowed to leave</span><select data-k="allow"><option value="before"${S.allow === "before" ? " selected" : ""}>No more than before the work</option><option value="c"${S.allow === "c" ? " selected" : ""}>The 2-year flow at a set coefficient</option></select></label>${S.allow === "c" ? num("allowC", "That coefficient", "0.05") : ""}</fieldset>
      ${mix("before", "Before the work")}${mix("after", "After: the compound")}
      <fieldset><legend>Outlet and pipe</legend>${num("head", "Head over the orifice (m)", "0.1")}${num("slopePipe", "Pipe slope (%)", "0.1")}</fieldset>
      <fieldset><legend>Dewatering</legend>${num("pump", "Pumping (L/s)", "0.5")}${num("hours", "Hours a day", "1")}${num("days", "For how many days", "1")}${num("drain", "Area draining to the sediment trap (ha)", "0.01")}</fieldset>
      ${reset}</form>
    <div class="bout">${sitePara()}
      <div class="tiles"><div class="tile"><small>Peak flow before</small><b>${f0(w.Qb * 1000)} L/s</b><span>C ${w.Cb.toFixed(2)}, ${S.storm}-year, ${f1(w.i)} mm/h</span></div><div class="tile ${w.Qa > w.Qallow ? "warn" : "good"}"><small>Peak flow after</small><b>${f0(w.Qa * 1000)} L/s</b><span>C ${w.Ca.toFixed(2)}: ${w.Qb ? (w.Qa >= w.Qb ? "+" : "−") + f0(Math.abs(w.Qa / w.Qb - 1) * 100) + "%" : ""}</span></div>
        <div class="tile"><small>Storage to hold it back</small><b>${f0(w.V)} m³</b><span>the ${w.Td}-minute storm needs the most</span></div><div class="tile ${w.rule[0]}"><small>Dewatering</small><b>${f0(w.Lday / 1000)} m³/day</b><span>${f0(w.Lday)} L a day</span></div></div>
      <section class="panel"><h2>Stormwater</h2><table class="reg"><tbody>
        <tr><td>Rainfall, ${S.storm}-year, ${S.tc} minutes</td><td class="n">${f1(w.i)} mm/h</td><td class="small mut">i = A·T<sup>−B</sup>, A ${IDF[S.storm][0]}, B ${IDF[S.storm][1]} (City of Toronto's design rainfall; check the edition in force)</td></tr>
        <tr><td>Peak flow before, Q = CiA/360</td><td class="n">${f0(w.Qb * 1000)} L/s</td><td class="small mut">C ${w.Cb.toFixed(2)}, A ${S.area} ha</td></tr>
        <tr><td>Peak flow after</td><td class="n">${f0(w.Qa * 1000)} L/s</td><td class="small mut">C ${w.Ca.toFixed(2)}: the gravel and the trailers' roofs shed more than the grass did</td></tr>
        <tr><td>Allowed to leave the site</td><td class="n">${f0(w.Qallow * 1000)} L/s</td><td class="small mut">${S.allow === "before" ? "no more than before the work" : `the 2-year flow at C ${S.allowC}`}</td></tr>
        <tr><td>Storage needed</td><td class="n"><b>${f0(w.V)} m³</b></td><td class="small mut">modified rational method, storms from ${S.tc} to 240 minutes; about ${f1(w.V / (S.area * 1e4) * 1000)} mm deep across the site, or ${f0(w.V / 0.4)} m³ of clear stone at 40% voids: a ${f1(Math.sqrt(w.V / 0.4 / 0.6))} m square, 600 mm deep</td></tr>
        <tr><td>Orifice to let out only that</td><td class="n">${f0(w.orifice)} mm</td><td class="small mut">Q = Cd·A·√(2gh), Cd 0.62, ${S.head} m of head</td></tr>
        <tr><td>Pipe for the flow after</td><td class="n">${w.pipe ? w.pipe + " mm" : "over 900 mm"}</td><td class="small mut">${w.pipe ? `carries ${f0(w.pipeFull * 1000)} L/s full at ${S.slopePipe}% (Manning, n 0.013), the smallest standard size that does` : `no standard size to 900 mm carries ${f0(w.Qa * 1000)} L/s at ${S.slopePipe}%: a bigger pipe, a steeper one, or more storage`}</td></tr></tbody></table>
        <div class="flowbar" role="img" aria-label="Peak flows: before ${f0(w.Qb * 1000)}, after ${f0(w.Qa * 1000)}, allowed ${f0(w.Qallow * 1000)} litres a second">${[["Before", w.Qb, "s1"], ["After", w.Qa, "s3"], ["Allowed", w.Qallow, "s2"]].map(([l, v, c]) => `<div><span>${l}</span><i class="${c}" style="width:${(v / Math.max(w.Qa, w.Qb, w.Qallow) * 100).toFixed(1)}%"></i><b>${f0(v * 1000)} L/s</b></div>`).join("")}</div></section>
      <section class="panel"><h2>Dewatering</h2><p class="pill ${w.rule[0]}">${esc(w.rule[1])}</p>
        <p>${S.pump} L/s for ${S.hours} hours a day is <b>${f0(w.Lday)} L a day</b>, ${f0(w.total)} m³ over ${S.days} days. Discharge to a storm or sanitary sewer needs the municipality's permit under its sewer use by-law, and goes through sediment control first.</p>
        <p class="small mut">O. Reg. 63/16 covers construction dewatering on the Environmental Activity and Sector Registry; the thresholds are as the regulation sets them at the time of writing. Check them, and whether the site's water is contaminated, before relying on this. <a href="#/permits">Permits</a> holds the registration once it's applied for.</p></section>
      <section class="panel"><h2>Sediment and erosion</h2><table class="reg"><tbody>
        <tr><td>Sediment trap</td><td class="n">${f0(w.trap)} m³</td><td class="small mut">125 m³ for each hectare draining to it, the rule of thumb used here; check the Erosion and Sediment Control Guide for Urban Construction</td></tr>
        <tr><td>Silt fence</td><td class="n">${f0(w.silt)} m</td><td class="small mut">round the two downslope sides, in 30 m runs: the library's <a href="#/library">Silt fence</a></td></tr>
        <tr><td>Catch basins protected</td><td class="n">2</td><td class="small mut">the ones the site drains to</td></tr></tbody></table></section>
    </div></div>`;
  wire(host, () => waterApp(host, header));
}

// what each number may be: a blank or a number out of range keeps the last good value (or is held to the range)
const LIMITS = { finished: [0, 9000], slope: [0, 10], topsoil: [0, 1000], granular: [0, 2000], bulking: [0, 100], shrink: [0, 60], truck: [1, 40], trucksDay: [1, 500], rates: [0, 1e5],
  area: [0.001, 1000], tc: [5, 240], allowC: [0.05, 1], head: [0.05, 20], slopePipe: [0.05, 20], pump: [0, 1000], hours: [0, 24], days: [0, 3650], drain: [0.001, 1000] };
const within = (v, [lo, hi], was) => v === "" || !Number.isFinite(+v) ? was : Math.min(hi, Math.max(lo, +v));
function wire(host, redraw) {
  host.onchange = e => { const t = e.target;
    if (t.dataset.k) { const path = t.dataset.k.split("."), last = path.pop(), o = path.reduce((a, p) => a[p], S), lim = LIMITS[path[0] || last] || [-1e9, 1e9];
      o[last] = t.tagName === "SELECT" && isNaN(+t.value) ? t.value : within(t.value, lim, o[last]); }
    else if (t.dataset.grid) { const [i, j] = t.dataset.grid.split(",").map(Number); S.existing[i][j] = within(t.value, [0, 9000], S.existing[i][j]); }
    else if (t.dataset.tr) { const [k, f] = t.dataset.tr.split("."); S.trenches[+k][f] = within(t.value, [0, f === "length" ? 10000 : 20], S.trenches[+k][f]); }
    else if (t.dataset.mix) { const [k, c] = t.dataset.mix.split("."); S[k][c] = within(t.value, [0, 1], S[k][c]); }
    else return;
    save(); redraw(); };
  host.onclick = e => { if (e.target.closest("[data-civil-reset]")) { S = structuredClone(DEF); save(); redraw(); toast("The demo's numbers are back"); } };
}
