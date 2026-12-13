// Field calculators, in 2.0: 1.0's three calculator screens on one page, a tab each. Field (1.0's workspace/#/tools: a
// crane lift, a concrete pour, toilets for a crew), Quantities (#/quantities: earthworks from a survey grid, the pad,
// trenches and their cost) and Water (#/water: runoff before and after, storage, orifice, pipe, dewatering, sediment).
// The field sums are 1.0's calc() (workspace/tools.js) and the civil sums 1.0's workspace/civil.js (earthworks, trenches,
// water), copied here; 2.0's own from then (decision 105). The inputs are kept where 1.0 keeps them (taskiap.tools.v1, taskiap.civil.v1
// in this browser), so a number typed here shows in 1.0 and back. Nothing writes a record: 1.0's screens don't either.
// Plain JavaScript: no Sprout runs here.
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const f0 = v => Math.round(v).toLocaleString("en-CA"), f1 = v => (Math.round(v * 10) / 10).toLocaleString("en-CA");
const money = v => v == null || v === "" ? "—" : (v < 0 ? "−$" : "$") + Math.abs(Math.round(v)).toLocaleString("en-CA");   // workspace/core.js
const load = (key, def) => { try { const v = JSON.parse(localStorage.getItem(key) || "null"); return v ? { ...structuredClone(def), ...v } : structuredClone(def); } catch (e) { return structuredClone(def); } };
const keep = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} };

// ---------------------------------------------------------------- field (copied from workspace/tools.js: its defaults and calc())
const TKEY = "taskiap.tools.v1";
const TDEF = { load: 9800, rigging: 450, radius: 22, capacity: 14200, critical: 75, length: 30, width: 12, depth: 0.25, waste: 5, truck: 9, rate: 30, gap: 10, workers: 140, shifts: 1, have: 8 };
let T = load(TKEY, TDEF);
function calc(s) {
  const lift = s.load + s.rigging, pct = s.capacity > 0 ? lift / s.capacity * 100 : Infinity;
  const vol = s.length * s.width * s.depth, order = vol * (1 + s.waste / 100), trucks = s.truck > 0 ? Math.ceil(order / s.truck) : 0, hours = s.rate > 0 ? order / s.rate : 0;
  const toilets = Math.ceil(s.workers / 15);
  return { lift, pct, liftTone: pct > 100 ? "bad" : pct >= s.critical ? "warn" : "good", vol, order, trucks, hours, every: s.rate > 0 ? s.truck / s.rate * 60 : 0, toilets, short: Math.max(0, toilets - s.have) };
}

// ---------------------------------------------------------------- civil (copied from workspace/civil.js, lines 9 to 72 and 141 to 143)
const CKEY = "taskiap.civil.v1";
const CDEF = {
  spacing: 10,
  existing: [[101.20, 101.05, 100.90, 100.80, 100.70], [101.10, 100.95, 100.85, 100.70, 100.60], [101.00, 100.90, 100.75, 100.60, 100.50], [100.95, 100.80, 100.65, 100.55, 100.40], [100.85, 100.70, 100.60, 100.45, 100.30]],
  finished: 100.70, slope: 0.5,
  topsoil: 200, granular: 300, bulking: 25, shrink: 10, truck: 13, trucksDay: 30,
  rates: { cut: 9, fill: 14, haul: 18, topsoil: 6, granular: 42, geotextile: 3.5, trench: 38 },
  trenches: [{ what: "Water service, 50 mm", length: 45, depth: 1.8, width: 0.8, pipe: 50 }, { what: "Sanitary to the holding tank, 150 mm", length: 30, depth: 1.5, width: 0.9, pipe: 150 }, { what: "Electrical duct bank", length: 60, depth: 0.9, width: 0.6, pipe: 100 }],
  area: 0.16, before: { grass: 1 }, after: { roof: 0.08, gravel: 0.72, grass: 0.20 }, tc: 10, storm: 5, allow: "before", allowC: 0.5,
  head: 1.2, slopePipe: 1.0, pump: 3, hours: 12, days: 30, drain: 0.16,
};
const COEF = { roof: [0.90, "Roofs (trailers)"], asphalt: [0.90, "Asphalt, concrete"], gravel: [0.60, "Gravel, compacted granular"], grass: [0.25, "Grass, meadow"], bare: [0.45, "Bare earth"] };
const IDF = { 2: [21.8, 0.78], 5: [32.0, 0.79], 10: [38.7, 0.80], 25: [45.2, 0.80], 50: [53.5, 0.80], 100: [59.7, 0.80] };
const PIPES = [200, 250, 300, 375, 450, 525, 600, 675, 750, 900];
let C = load(CKEY, CDEF);

function earthworks(s) {
  const E = s.existing, n = E.length, m = E[0].length, g = s.spacing, fall = s.slope / 100;
  const fin = (i, j) => s.finished - fall * (i + j) * g / Math.SQRT2;
  const d = E.map((row, i) => row.map((z, j) => (z - s.topsoil / 1000) - fin(i, j)));
  let cut = 0, fill = 0; const cells = [];
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < m - 1; j++) { const c = [d[i][j], d[i + 1][j], d[i][j + 1], d[i + 1][j + 1]], A = g * g;
    const pos = c.filter(v => v > 0).reduce((t, v) => t + v, 0), neg = -c.filter(v => v < 0).reduce((t, v) => t + v, 0), tot = pos + neg;
    const vc = tot ? A * pos * pos / (4 * tot) : 0, vf = tot ? A * neg * neg / (4 * tot) : 0; cut += vc; fill += vf; cells.push({ i, j, net: vc - vf }); }
  const area = (n - 1) * (m - 1) * g * g, strip = area * s.topsoil / 1000, gran = area * s.granular / 1000;
  const cutUsable = cut * (1 - s.shrink / 100), net = fill - cutUsable;
  const loose = v => v * (1 + s.bulking / 100), exportV = net < 0 ? loose(-net / (1 - s.shrink / 100)) : 0, importV = net > 0 ? net / (1 - s.shrink / 100) : 0;
  const loads = Math.ceil((exportV + loose(strip) + importV + gran * 1.3) / s.truck);
  return { d, cells, cut, fill, area, strip, gran, net, exportV, importV, loads, days: Math.ceil(loads / s.trucksDay), geotextile: area * 1.1, n, m, g, fin };
}
function trenches(s) {
  return s.trenches.map(t => { const ex = t.length * t.depth * t.width, bed = t.length * t.width * 0.15, pipeV = t.length * Math.PI * (t.pipe / 2000) ** 2, back = Math.max(0, ex - bed - pipeV);
    return { ...t, ex, bed, back, haul: (pipeV + bed) * (1 + s.bulking / 100) }; });
}
const intensity = (yr, minutes) => { const [A, B] = IDF[yr]; return A * Math.pow(Math.max(minutes, 5) / 60, -B); };
const cOf = mix => { const t = Object.values(mix).reduce((a, b) => a + b, 0) || 1; return Object.entries(mix).reduce((a, [k, v]) => a + (COEF[k] ? COEF[k][0] : 0.5) * v, 0) / t; };
function water(s) {
  const Cb = cOf(s.before), Ca = cOf(s.after), i = intensity(s.storm, s.tc);
  const q = (C, ii) => C * ii * s.area / 360;
  const Qb = q(Cb, i), Qa = q(Ca, i), Qallow = s.allow === "before" ? Qb : q(Math.min(Ca, s.allowC), intensity(2, s.tc));
  let V = 0, Td = s.tc; for (let t = s.tc; t <= Math.max(240, s.tc + 60); t += 5) { const v = (q(Ca, intensity(s.storm, t)) - Qallow) * t * 60; if (v > V) { V = v; Td = t; } }
  const orifice = Qallow > 0 ? Math.sqrt(4 * (Qallow / (0.62 * Math.sqrt(2 * 9.81 * s.head))) / Math.PI) * 1000 : 0;
  const full = D => (1 / 0.013) * (Math.PI * (D / 1000) ** 2 / 4) * Math.pow(D / 4000, 2 / 3) * Math.sqrt(s.slopePipe / 100);
  const pipe = PIPES.find(D => full(D) >= Qa) || null;
  const Lday = s.pump * 3600 * s.hours, rule = Lday > 400000 ? ["bad", "More than 400,000 L a day: a Permit to Take Water from the ministry, before pumping starts"] : Lday >= 50000 ? ["warn", "50,000 to 400,000 L a day: register on the Environmental Activity and Sector Registry (O. Reg. 63/16), with a water-taking and discharge plan, before pumping starts"] : ["good", "Under 50,000 L a day: no registration for the taking, but the discharge still needs the municipality's say and sediment control"];
  const trap = s.drain * 125, silt = Math.ceil(Math.sqrt(s.area * 1e4) * 2 / 30) * 30;
  return { Cb, Ca, i, Qb, Qa, Qallow, V, Td, orifice, pipe, pipeFull: pipe ? full(pipe) : 0, Lday, total: Lday * s.days / 1000, rule, trap, silt };
}
const LIMITS = { finished: [0, 9000], slope: [0, 10], topsoil: [0, 1000], granular: [0, 2000], bulking: [0, 100], shrink: [0, 60], truck: [1, 40], trucksDay: [1, 500], rates: [0, 1e5],
  area: [0.001, 1000], tc: [5, 240], allowC: [0.05, 1], head: [0.05, 20], slopePipe: [0.05, 20], pump: [0, 1000], hours: [0, 24], days: [0, 3650], drain: [0.001, 1000] };
const within = (v, [lo, hi], was) => v === "" || !Number.isFinite(+v) ? was : Math.min(hi, Math.max(lo, +v));

// ---------------------------------------------------------------- inputs: a big box, its unit beside it
const at = (o, path) => path.split(".").reduce((a, p) => a[p], o);
const box = (attr, value, label, unit, step = "any", extra = "") => `<label class="c-in"><span>${label}</span><span class="c-box"><input type="number" inputmode="decimal" step="${step}" ${attr} value="${value}"${extra}>${unit ? `<i>${unit}</i>` : ""}</span></label>`;
const tin = (k, label, unit, step) => box(`data-t="${k}" min="0"`, T[k], label, unit, step);
const cin = (k, label, unit, step) => box(`data-c="${k}"`, at(C, k), label, unit, step);
const fset = (legend, body) => `<fieldset><legend>${legend}</legend>${body}</fieldset>`;
const tile = (small, big, note, tone = "") => `<div class="c-tile ${tone}"><small>${small}</small><b>${big}</b><span>${note}</span></div>`;
const row = (what, value, why) => `<tr><td>${what}</td><td class="n">${value}</td><td class="c-why">${why}</td></tr>`;
const ONE = p => `/workspace/#/${p}`;

// ---------------------------------------------------------------- the three tabs: their inputs (drawn once) and their results (drawn on each change)
const TABS = {
  field: { name: "Field", one: "tools",
    inputs: () => fset("Crane lift", tin("load", "The load", "kg", "50") + tin("rigging", "Rigging, hook block and spreader", "kg", "10") + tin("radius", "Radius", "m", "0.5") + tin("capacity", "Chart capacity at that radius", "kg", "50") + tin("critical", "A critical lift from", "% of the chart", "1"))
      + fset("Concrete pour", tin("length", "Length", "m", "0.5") + tin("width", "Width", "m", "0.5") + tin("depth", "Depth", "m", "0.05") + tin("waste", "Waste and over-dig", "%", "1") + tin("truck", "A truck carries", "m³", "0.5") + tin("rate", "Placing rate", "m³ an hour", "1"))
      + fset("Toilets for a crew", tin("workers", "Workers on site at once", "people", "1") + tin("have", "Toilets on site now", "toilets", "1")),
    results: () => { const c = calc(T), ok = Number.isFinite(c.pct);
      return `<section class="c-card" data-out="crane"><h2>Crane lift</h2>
        <p class="c-big ${c.liftTone}"><b>${ok ? f1(c.pct) + "%" : "—"}</b> ${ok ? "of the chart" : "enter the chart's capacity at this radius"}</p>
        <p>${f0(c.lift)} kg on the hook at ${T.radius} m. ${c.pct > 100 ? "<b>Over the chart: the lift can't be made like this.</b> Shorten the radius or use a bigger crane." : c.pct >= T.critical ? `A critical lift by the rule set here (${T.critical}% or more): it needs a written lift plan, an engineer's review where the company asks for one, and a pre-lift meeting.` : "Within the chart and below the critical-lift line: an ordinary lift, still planned."}</p>
        <p class="c-note">The capacity is read off the crane's own load chart for its configuration (boom, counterweight, outriggers). The critical-lift line is a company rule; 75% is a common one.</p></section>
      <section class="c-card" data-out="pour"><h2>Concrete pour</h2>
        <p class="c-big"><b>${f0(c.trucks)}</b> trucks</p>
        <p>${f1(c.vol)} m³ in place; order <b>${f1(c.order)} m³</b>. At ${T.rate} m³ an hour the pour takes about <b>${f1(c.hours)} hours</b>, a truck every ${f0(c.every)} minutes, so the plant's dispatcher and the pump crew plan to that.</p>
        <p class="c-note">Test cylinders, slump and air are taken as the specification and CSA A23.1/A23.2 call for. Cold weather adds heat and blankets; a pour like this goes in the look-ahead with its trucks.</p></section>
      <section class="c-card" data-out="toilets"><h2>Toilets for a crew</h2>
        <p class="c-big ${c.short ? "warn" : "good"}"><b>${f0(c.toilets)}</b> toilets</p>
        <p>${f0(T.workers)} workers need ${f0(c.toilets)}: one for each 15 or fewer (O. Reg. 213/91 s.29.1). ${c.short ? `<b>${c.short} short</b> of the ${T.have} on site.` : `The ${T.have} on site are enough.`} Washroom trailers and portable toilets both count; hand-washing goes with them.</p>
        <p class="c-note">The regulation also says how they are kept, cleaned and lit: check the edition in force.</p></section>`; } },

  quantities: { name: "Quantities", one: "quantities",
    inputs: () => { const e = earthworks(C);
      return fset("The pad", cin("finished", "Subgrade at the north-west corner", "m", "0.05") + cin("slope", "Fall to the south-east", "%", "0.1") + cin("topsoil", "Topsoil to strip", "mm", "25") + cin("granular", "Granular A", "mm", "25"))
      + fset("Soil and trucks", cin("bulking", "Bulking, dug to loose", "%", "1") + cin("shrink", "Shrinkage, dug to compacted", "%", "1") + cin("truck", "A tri-axle carries", "m³ loose", "0.5") + cin("trucksDay", "Loads a day the gate takes", "loads", "1"))
      + `<details class="c-more"><summary>Survey levels (${e.n} × ${e.m} points, ${e.g} m apart)</summary><p class="c-note">Existing ground at each grid point, north-west at the top left; under each, the cut or fill to the subgrade once the topsoil is off.</p>
        <div class="c-grid" style="--n:${e.m}">${C.existing.map((r, i) => r.map((z, j) => `<label><input type="number" inputmode="decimal" step="0.05" value="${z.toFixed(2)}" data-grid="${i},${j}" aria-label="Existing level, row ${i + 1}, column ${j + 1} (m)"><small data-d="${i},${j}"></small></label>`).join("")).join("")}</div></details>
      <details class="c-more"><summary>Trenches for services (${C.trenches.length})</summary>${C.trenches.map((t, k) => fset(esc(t.what), ["length", "depth", "width"].map(f => box(`data-tr="${k}.${f}"`, t[f], f[0].toUpperCase() + f.slice(1), "m", "0.1")).join(""))).join("")}</details>
      <details class="c-more"><summary>Rates (${Object.keys(C.rates).length})</summary>${Object.entries({ cut: "Cut", fill: "Fill", haul: "Haul", topsoil: "Topsoil", granular: "Granular", geotextile: "Geotextile", trench: "Trench" }).map(([k, l]) => cin("rates." + k, l, k === "geotextile" ? "$/m²" : "$/m³", "0.5")).join("")}</details>`; },
    results: () => { const e = earthworks(C), t = trenches(C), R = C.rates, dug = t.reduce((a, x) => a + x.ex, 0);
      const costs = [["Strip topsoil", e.strip, "m³", R.topsoil], ["Cut", e.cut, "m³", R.cut], ["Fill, placed and compacted", e.fill, "m³", R.fill], ["Haul away (loose)", e.exportV, "m³", R.haul], ["Bring in fill (trucking; placing is in Fill)", e.importV, "m³", R.haul],
        ["Granular A pad", e.gran, "m³", R.granular], ["Geotextile", e.geotextile, "m²", R.geotextile], ["Trenches, dug and backfilled", dug, "m³", R.trench]];
      return `<p class="c-note">The site: Riverside Tower's site offices, a 40 × 40 m pad on a 10 m survey grid, falling to the south-east (the demo's numbers until you change them).</p>
      <div class="c-tiles" data-out="earth">${tile("Cut", f0(e.cut) + " m³", "after the topsoil is off")}${tile("Fill", f0(e.fill) + " m³", "placed and compacted")}
        ${tile(e.net < 0 ? "To haul away" : "To bring in", f0(e.net < 0 ? e.exportV : e.importV) + " m³", e.net < 0 ? "loose, after the fill is made" : "bank measure", e.net < 0 ? "warn" : "")}
        ${tile("Truckloads", f0(e.loads), `${e.days} day${e.days === 1 ? "" : "s"} at ${C.trucksDay} a day`)}</div>
      <section class="c-card"><h2>Quantities and cost</h2><div class="c-wrap"><table class="c-table" data-out="costs"><thead><tr><th>What</th><th class="n">Quantity</th><th class="n">Rate</th><th class="n">Cost</th></tr></thead><tbody>
        ${costs.map(([w, qn, u, r]) => `<tr><td>${w}</td><td class="n">${f0(qn)} ${u}</td><td class="n">${money(r)}</td><td class="n">${money(qn * r)}</td></tr>`).join("")}
        <tr class="tot"><td><b>Total</b></td><td></td><td></td><td class="n"><b>${money(costs.reduce((a, [, qn, , r]) => a + qn * r, 0))}</b></td></tr></tbody></table></div>
        <p class="c-note">Volumes by the four-point grid method; a cell that is partly cut and partly fill is split in proportion to its corners. Haul is loose measure (bulked); fill is compacted (what's dug shrinks).</p></section>
      <section class="c-card"><h2>Trenches for services</h2><div class="c-wrap"><table class="c-table"><thead><tr><th>Run</th><th class="n">Dug</th><th class="n">Bedding</th><th class="n">Backfill</th></tr></thead><tbody>
        ${t.map(x => `<tr><td>${esc(x.what)}<br><small>${x.length} × ${x.depth} × ${x.width} m</small></td><td class="n">${f1(x.ex)} m³</td><td class="n">${f1(x.bed)} m³</td><td class="n">${f1(x.back)} m³</td></tr>`).join("")}
        <tr class="tot"><td><b>${t.length} runs</b></td><td class="n"><b>${f0(dug)} m³</b></td><td></td><td></td></tr></tbody></table></div>
        <p class="c-note">Bedding 150 mm under the pipe; the rest backfilled with what came out. Trenches deeper than 1.2 m are sloped, benched or shored (O. Reg. 213/91, Part III), which this doesn't price.</p></section>`; },
    after: () => { const e = earthworks(C); document.querySelectorAll("[data-d]").forEach(el => { const [i, j] = el.dataset.d.split(",").map(Number), v = e.d[i][j];
      el.className = v >= 0 ? "cut" : "fill"; el.textContent = (v >= 0 ? "cut " : "fill ") + Math.abs(v).toFixed(2); el.parentNode.title = `Existing ${C.existing[i][j].toFixed(2)} m, subgrade ${e.fin(i, j).toFixed(2)} m`; }); } },

  water: { name: "Water", one: "water",
    inputs: () => { const mix = (k, label) => fset(label, Object.keys(COEF).map(c => box(`data-mix="${k}.${c}" min="0" max="1"`, C[k][c] || 0, `${COEF[c][1]} (C ${COEF[c][0]})`, "share", "0.01")).join("") + `<p class="c-note" data-c-of="${k}"></p>`);
      return fset("The catchment", cin("area", "Area draining off the site", "ha", "0.01") + cin("tc", "Time of concentration", "minutes", "1")
        + `<label class="c-in"><span>Design storm</span><select data-c="storm">${Object.keys(IDF).map(y => `<option value="${y}"${+C.storm === +y ? " selected" : ""}>${y}-year</option>`).join("")}</select></label>`
        + `<label class="c-in"><span>Allowed to leave</span><select data-c="allow"><option value="before"${C.allow === "before" ? " selected" : ""}>No more than before the work</option><option value="c"${C.allow === "c" ? " selected" : ""}>The 2-year flow at a set coefficient</option></select></label>`
        + (C.allow === "c" ? cin("allowC", "That coefficient", "C", "0.05") : ""))
      + mix("before", "Before the work") + mix("after", "After: the compound")
      + fset("Outlet and pipe", cin("head", "Head over the orifice", "m", "0.1") + cin("slopePipe", "Pipe slope", "%", "0.1"))
      + fset("Dewatering", cin("pump", "Pumping", "L/s", "0.5") + cin("hours", "Hours a day", "hours", "1") + cin("days", "For how many days", "days", "1") + cin("drain", "Area draining to the sediment trap", "ha", "0.01")); },
    results: () => { const w = water(C), top = Math.max(w.Qa, w.Qb, w.Qallow) || 1;
      return `<div class="c-tiles" data-out="flows">${tile("Peak flow before", f0(w.Qb * 1000) + " L/s", `C ${w.Cb.toFixed(2)}, ${C.storm}-year, ${f1(w.i)} mm/h`)}
        ${tile("Peak flow after", f0(w.Qa * 1000) + " L/s", `C ${w.Ca.toFixed(2)}: ${w.Qb ? (w.Qa >= w.Qb ? "+" : "−") + f0(Math.abs(w.Qa / w.Qb - 1) * 100) + "%" : ""}`, w.Qa > w.Qallow ? "warn" : "good")}
        ${tile("Storage to hold it back", f0(w.V) + " m³", `the ${w.Td}-minute storm needs the most`)}${tile("Dewatering", f0(w.Lday / 1000) + " m³/day", f0(w.Lday) + " L a day", w.rule[0])}</div>
      <section class="c-card"><h2>Stormwater</h2><div class="c-wrap"><table class="c-table" data-out="storm"><tbody>
        ${row(`Rainfall, ${C.storm}-year, ${C.tc} minutes`, f1(w.i) + " mm/h", `i = A·T<sup>−B</sup>, A ${IDF[C.storm][0]}, B ${IDF[C.storm][1]} (City of Toronto's design rainfall; check the edition in force)`)}
        ${row("Peak flow before, Q = CiA/360", f0(w.Qb * 1000) + " L/s", `C ${w.Cb.toFixed(2)}, A ${C.area} ha`)}
        ${row("Peak flow after", f0(w.Qa * 1000) + " L/s", `C ${w.Ca.toFixed(2)}: the gravel and the trailers' roofs shed more than the grass did`)}
        ${row("Allowed to leave the site", f0(w.Qallow * 1000) + " L/s", C.allow === "before" ? "no more than before the work" : `the 2-year flow at C ${C.allowC}`)}
        ${row("Storage needed", `<b>${f0(w.V)} m³</b>`, `modified rational method, storms from ${C.tc} to 240 minutes; about ${f1(w.V / (C.area * 1e4) * 1000)} mm deep across the site, or ${f0(w.V / 0.4)} m³ of clear stone at 40% voids: a ${f1(Math.sqrt(w.V / 0.4 / 0.6))} m square, 600 mm deep`)}
        ${row("Orifice to let out only that", f0(w.orifice) + " mm", `Q = Cd·A·√(2gh), Cd 0.62, ${C.head} m of head`)}
        ${row("Pipe for the flow after", w.pipe ? w.pipe + " mm" : "over 900 mm", w.pipe ? `carries ${f0(w.pipeFull * 1000)} L/s full at ${C.slopePipe}% (Manning, n 0.013), the smallest standard size that does` : `no standard size to 900 mm carries ${f0(w.Qa * 1000)} L/s at ${C.slopePipe}%: a bigger pipe, a steeper one, or more storage`)}</tbody></table></div>
        <div class="c-flow" role="img" aria-label="Peak flows: before ${f0(w.Qb * 1000)}, after ${f0(w.Qa * 1000)}, allowed ${f0(w.Qallow * 1000)} litres a second">${[["Before", w.Qb, "s1"], ["After", w.Qa, "s3"], ["Allowed", w.Qallow, "s2"]].map(([l, v, c]) => `<div><span>${l}</span><i class="${c}" style="width:${(v / top * 100).toFixed(1)}%"></i><b>${f0(v * 1000)} L/s</b></div>`).join("")}</div></section>
      <section class="c-card"><h2>Dewatering</h2><p class="c-pill ${w.rule[0]}">${esc(w.rule[1])}</p>
        <p>${C.pump} L/s for ${C.hours} hours a day is <b>${f0(w.Lday)} L a day</b>, ${f0(w.total)} m³ over ${C.days} days. Discharge to a storm or sanitary sewer needs the municipality's permit under its sewer use by-law, and goes through sediment control first.</p>
        <p class="c-note">O. Reg. 63/16 covers construction dewatering on the Environmental Activity and Sector Registry; the thresholds are as the regulation sets them at the time of writing. Check them, and whether the site's water is contaminated, before relying on this. 1.0's <a href="${ONE("permits")}">Permits</a> holds the registration once it's applied for.</p></section>
      <section class="c-card"><h2>Sediment and erosion</h2><div class="c-wrap"><table class="c-table" data-out="sediment"><tbody>
        ${row("Sediment trap", f0(w.trap) + " m³", "125 m³ for each hectare draining to it, the rule of thumb used here; check the Erosion and Sediment Control Guide for Urban Construction")}
        ${row("Silt fence", f0(w.silt) + " m", "round the two downslope sides, in 30 m runs")}
        ${row("Catch basins protected", "2", "the ones the site drains to")}</tbody></table></div></section>`; },
    after: () => { document.querySelectorAll("[data-c-of]").forEach(el => { el.textContent = "Runoff coefficient " + cOf(C[el.dataset.cOf]).toFixed(2); }); } },
};

// ---------------------------------------------------------------- the page
let tab = TABS[location.hash.slice(1)] ? location.hash.slice(1) : "field", said = "";
function draw() {
  const t = TABS[tab];
  $("#app").innerHTML = `<div class="c-tabs" role="tablist">${Object.entries(TABS).map(([k, x]) => `<a role="tab" href="#${k}" aria-selected="${k === tab}" class="${k === tab ? "on" : ""}">${x.name}</a>`).join("")}</div>
    <div class="c-cols"><form class="c-form" aria-label="The inputs" onsubmit="return false">${t.inputs()}
      <p class="c-acts"><button type="button" class="c-btn" data-reset>Put the demo's numbers back</button> <span class="c-said" role="status">${esc(said)}</span></p>
      <p class="c-note">Kept in this browser, the same numbers as 1.0's <a href="${ONE(t.one)}">${t.name === "Field" ? "Field calculators" : "Civil: " + t.name.toLowerCase()}</a>. Nothing here is saved to a record.</p></form>
    <div class="c-out" id="out"></div></div>`;
  said = ""; results();
}
function results() { const t = TABS[tab]; $("#out").innerHTML = t.results(); if (t.after) t.after(); document.body.dataset.idle = "1"; }

// a typed number: field sums take any number from 0 (as 1.0's tools.js); civil ones are held to 1.0's limits
function take(el) {
  const d = el.dataset;
  if (d.t) { T[d.t] = Math.max(0, +el.value || 0); keep(TKEY, T); return String(T[d.t]); }
  if (d.c) { const path = d.c.split("."), last = path.pop(), o = path.reduce((a, p) => a[p], C), lim = LIMITS[path[0] || last] || [-1e9, 1e9];
    o[last] = el.tagName === "SELECT" && isNaN(+el.value) ? el.value : within(el.value, lim, o[last]); keep(CKEY, C); return String(o[last]); }
  if (d.grid) { const [i, j] = d.grid.split(",").map(Number); C.existing[i][j] = within(el.value, [0, 9000], C.existing[i][j]); keep(CKEY, C); return C.existing[i][j].toFixed(2); }
  if (d.tr) { const [k, f] = d.tr.split("."); C.trenches[+k][f] = within(el.value, [0, f === "length" ? 10000 : 20], C.trenches[+k][f]); keep(CKEY, C); return String(C.trenches[+k][f]); }
  if (d.mix) { const [k, c] = d.mix.split("."); C[k][c] = within(el.value, [0, 1], C[k][c]); keep(CKEY, C); return String(C[k][c]); }
  return null;
}
const app = $("#app");
app.addEventListener("input", e => { if (e.target.tagName === "INPUT" && take(e.target) != null) results(); });
app.addEventListener("change", e => { const el = e.target, v = take(el); if (v == null) return;
  if (el.tagName === "SELECT") draw(); else { if (el.value !== "" && +el.value !== +v) el.value = v; else if (el.value === "") el.value = v; results(); } });
app.addEventListener("click", e => { if (!e.target.closest("[data-reset]")) return;
  if (tab === "field") { T = structuredClone(TDEF); keep(TKEY, T); } else { C = structuredClone(CDEF); keep(CKEY, C); }
  said = "The demo's numbers are back"; draw(); });
addEventListener("hashchange", () => { if (TABS[location.hash.slice(1)]) { tab = location.hash.slice(1); draw(); } });
// another tab (1.0's, or this page) changed the numbers: take them
addEventListener("storage", e => { if (e.key === TKEY) T = load(TKEY, TDEF); else if (e.key === CKEY) C = load(CKEY, CDEF); else return; draw(); });
draw();
