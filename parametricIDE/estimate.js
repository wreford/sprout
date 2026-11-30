// The estimate: each priced part's quantity measured off the model, times its rate; then the allowances and markups
// written at the top of the program, in the order written. A part with no price is listed as not priced: an estimate
// never counts something it was not told the price of as free. Nothing here touches the page.

import { workdays } from "./schedule.js";
// a package's own work, as one number and a range: what it says it costs, or its crew's hours at the crew's rate
// (crew size × hours a day × working days). null when it says neither. The one place the two are worked out, for the
// estimate, the Gantt's cost and earned value, and every forecast run.
export function workOf(model, p) {
  if (p.cost) return { likely: p.cost.likely, low: p.cost.low, high: p.cost.high, labour: false };
  const cr = p.crew && model.estimate && model.estimate.crewRates && model.estimate.crewRates[p.crew]; if (!cr) return null;
  const days = Math.max(1, workdays(p.finish) - workdays(p.start - 1)), hours = p.crewSize * (p.hours || 8) * days;
  return { likely: hours * cr.rate, low: hours * cr.low, high: hours * cr.high, labour: true, hours, rate: cr.rate, rateLow: cr.low, rateHigh: cr.high, source: cr.source, days };
}
const UNIT = { "m³": "cubic metres", "m²": "square metres", m: "metres", kg: "kilograms", piece: "pieces" };

// how many times the assembly places each part (once each, when there is no assembly)
export function placements(model) {
  const uses = new Map();
  if (model.assembly) for (const c of model.assembly.comps) { const i = model.partOf.get(c.part); uses.set(i, (uses.get(i) || 0) + 1); }
  else model.parts.forEach((p, i) => uses.set(i, 1));
  return uses;
}
// how much of one part there is, in the unit its price is per
export function quantityOf(part, unit, density = 7850, thickness = null, count = 1) {
  const sides = part.bbox ? part.bbox.max.map((v, i) => v - part.bbox.min[i]) : [0, 0, 0], longest = Math.max(...sides), thinnest = Math.min(...sides);
  if (unit === "m³") return part.volume / 1e9;
  if (unit === "m²") {
    // one face, as of a sheet: given a thickness, the volume over it; else, for one flat sheet, the volume over its thinnest
    // side; for anything else (four walls in one part, slabs at two levels, a sloping roof, separate panes) half the surface
    if (thickness) return part.volume / thickness / 1e6;
    const flat = thinnest > 0 ? part.volume / thinnest : 0, half = part.area / 2;
    return (flat > 0 && half / flat < 1.25 ? flat : half) / 1e6;
  }
  if (unit === "m") return longest / 1000;
  if (unit === "kg") return part.volume / 1e9 * density;
  return count || 1;
}
export function estimateOf(model) {
  const uses = placements(model), rows = [], unpriced = [];
  model.parts.forEach((p, i) => {
    const count = uses.get(i) || 0; if (!count) return;
    if (!p.price) { unpriced.push({ name: p.name, count, index: i }); return; }
    const one = quantityOf(p, p.price.unit, p.price.density || 7850, p.price.thickness, p.price.count), quantity = one * count, amount = quantity * p.price.rate;
    rows.push({ name: p.name, index: i, count, one, quantity, unit: p.price.unit, unitName: UNIT[p.price.unit] || p.price.unit, rate: p.price.rate, low: p.price.low ?? p.price.rate, high: p.price.high ?? p.price.rate, source: p.price.source || null, amount, line: p.price.line, each: one * p.price.rate });
  });
  // the work of each package that carries a cost of its own (crews, equipment, by the day), as a line beside the parts
  for (const p of (model.assembly && model.assembly.packages) || []) { const w = !p.cost && workOf(model, p); if (w) rows.push({ name: `${p.name} (crew)`, pkg: p.name, kind: "work", labour: true, index: -1, count: 1, one: w.hours, quantity: w.hours, unit: "person-hour", unitName: "person-hours", rate: w.rate, low: w.rateLow, high: w.rateHigh, source: w.source, amount: w.likely, line: p.line, days: w.days }); }
  // what treating each risk costs (its mitigation's spend), as a line of its own: decided on, so certain
  for (const r of (model.estimate && model.estimate.risks) || []) if (r.mitigation && r.mitigation.spend && r.status !== "closed") rows.push({ name: `${r.name}: ${r.mitigation.action}`, kind: "mitigation", index: -1, count: 1, one: 1, quantity: 1, unit: "sum", unitName: "sum", rate: r.mitigation.spend, low: r.mitigation.spend, high: r.mitigation.spend, source: "risk register", amount: r.mitigation.spend, line: r.line });
  for (const p of (model.assembly && model.assembly.packages) || []) if (p.cost) rows.push({ name: p.name, kind: "work", index: -1, count: 1, one: 1, quantity: 1, unit: "work", unitName: "work", rate: p.cost.likely, low: p.cost.low, high: p.cost.high, source: p.costSource || "schedule", amount: p.cost.likely, line: p.line, each: p.cost.likely });
  let running = rows.reduce((s, r) => s + r.amount, 0); const drawn = running, lines = [];
  for (const l of (model.estimate && model.estimate.lines) || []) {
    const amount = l.kind === "allowance" ? l.amount : running * l.percent / 100;
    lines.push({ ...l, amount, on: running }); running += amount;
  }
  return { crewRates: (model.estimate && model.estimate.crewRates) || {}, drivers: (model.estimate && model.estimate.drivers) || [], risks: (model.estimate && model.estimate.risks) || [], currency: (model.estimate && model.estimate.currency) || "", rows: rows.sort((a, b) => b.amount - a.amount || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0)), unpriced, drawn, lines, total: running, priced: rows.length };
}
// the drawn work grouped by what installs it: each package's priced components (and the work areas the packages are
// in); what no package installs is listed apart, so the groups still add up to the drawn work
export function byPackage(model) {
  const asm = model.assembly; if (!asm || !(asm.packages || []).length) return null;
  const comp = new Map(asm.comps.map(c => [c.name, c])), placed = new Set(), packages = [], areas = new Map();
  for (const p of asm.packages) {
    let sum = 0, none = 0; for (const n of p.installs) { const c = comp.get(n), v = c && componentCost(model, c); if (v) sum += v; else if (c && v === null) none++; placed.add(n); }
    const w = workOf(model, p); if (w) sum += w.likely;
    packages.push({ name: p.name, area: p.area, amount: sum, line: p.line, unpriced: none }); areas.set(p.area, (areas.get(p.area) || 0) + sum);
  }
  let rest = 0; for (const c of asm.comps) if (!placed.has(c.name)) { const v = componentCost(model, c); if (v) rest += v; }
  return { packages, areas: [...areas].map(([area, amount]) => ({ area, amount })), rest };
}
// what one placed component costs (its part's price for one), for spreading the cost over the schedule
export function componentCost(model, comp) {
  const p = model.parts[model.partOf.get(comp.part)]; if (!p || !p.price) return null;
  return quantityOf(p, p.price.unit, p.price.density || 7850, p.price.thickness, p.price.count) * p.price.rate;
}
// money as people write it (en-CA): whole units with thousands marked, cents only under a hundred. A sum that rounds
// to nothing is never shown as "−$0.00", and a number that is not one says so rather than printing NaN
export const money = (v, currency = "") => {
  if (!Number.isFinite(v)) return "—";
  const a = Math.abs(v), shown = a < 99.995 ? a.toFixed(2) : Math.round(a).toLocaleString("en-CA");
  return `${v < 0 && +shown.replace(/,/g, "") !== 0 ? "−" : ""}${currency}${shown}`;
};
// money short, for axes and tiles where a long number would not fit: $85k, $12.7M, $1.64B (the full figure goes in
// the hover). Three figures each, so neighbouring ticks read apart and tiles agree
export const moneyShort = (v, currency = "") => {
  if (!Number.isFinite(v)) return "—";
  const a = Math.abs(v), sign = v < 0 && a >= 0.5 ? "−" : "", fig = x => x >= 100 ? Math.round(x).toString() : x >= 10 ? x.toFixed(1) : x.toFixed(2);
  return sign + currency + (a >= 9995e5 ? fig(a / 1e9) + "B" : a >= 9995e2 ? fig(a / 1e6) + "M" : a >= 1e4 ? fig(a / 1e3) + "k" : Math.round(a).toLocaleString("en-CA"));
};
const amountOf = q => q >= 100 ? Math.round(q).toLocaleString("en-CA") : q >= 10 ? q.toFixed(1) : q > 0 && q < 0.005 ? "<0.01" : q.toFixed(2);
// a quantity in its unit, as a person would say it: pieces and person-hours counted whole and made plural, a package's
// own work or a mitigation's spend a lump sum
export const quantityText = (q, unit) => {
  const whole = n => `${Math.round(n).toLocaleString("en-CA")} ${unit}${Math.round(n) === 1 ? "" : "s"}`;
  if (unit === "piece" || unit === "person-hour") return whole(q);
  if (unit === "work" || unit === "sum") return q === 1 ? "lump sum" : `${amountOf(q)} × lump sum`;
  return `${amountOf(q)} ${unit}`;
};
// a share of the total as a percentage, never "0.0%" for a line that is there but small
export const shareText = (part, whole) => !whole ? "" : part && Math.abs(part / whole) < 0.0005 ? "<0.1%" : (part / whole * 100).toFixed(1) + "%";

// the estimate as a CSV (for a spreadsheet) and as Sprout (the model's own language: one record per line)
// For a spreadsheet to open it cleanly: a byte-order mark so Excel reads m³ and accents as UTF-8, CRLF line ends (RFC
// 4180), numbers as plain numbers (no float noise such as 6.000000000001), and a name that starts with = + - or @
// led by an apostrophe so the spreadsheet shows it rather than running it as a formula
const csvCell = v => { let t = v === null || v === undefined ? "" : String(v); if (/^[=+\-@\t\r]/.test(t) && !/^-?\d/.test(t)) t = "'" + t; return /[",\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
const csvNum = (v, dp = 2) => Number.isFinite(v) ? String(+v.toFixed(dp)) : "";
export function estimateCSV(e, groups = null) {
  const row = cells => cells.map(csvCell).join(","), share = v => e.total ? csvNum(v / e.total * 100, 2) + "%" : "";
  const L = [row(["Item", "Count", "Quantity", "Unit", "Rate", "Amount", "Low", "High", "Share of total", "Source"])];
  for (const r of e.rows) L.push(row([r.name, r.count, csvNum(r.quantity, 3), r.unit, csvNum(r.rate, 4), csvNum(r.amount), csvNum(r.quantity * r.low), csvNum(r.quantity * r.high), share(r.amount), r.source || ""]));
  for (const u of e.unpriced) L.push(row([u.name, u.count, "", "", "", "", "", "", "", "not priced: left out of the total"]));
  L.push(row(["Drawn work", "", "", "", "", csvNum(e.drawn), "", "", share(e.drawn), ""]));
  // an allowance's range is its own; a markup's is its low and high percent of what came before it
  for (const l of e.lines) L.push(row([l.what, "", "", l.kind === "markup" ? "%" : "", l.kind === "markup" ? csvNum(l.percent, 4) : "", csvNum(l.amount), l.kind === "allowance" ? csvNum(l.low ?? l.amount) : csvNum(l.on * (l.low ?? l.percent) / 100), l.kind === "allowance" ? csvNum(l.high ?? l.amount) : csvNum(l.on * (l.high ?? l.percent) / 100), share(l.amount), l.source || l.kind]));
  L.push(row(["Total", "", "", "", "", csvNum(e.total), "", "", e.total ? "100%" : "", e.currency ? `in ${e.currency}` : ""]));
  if (groups && groups.packages && groups.packages.length) {
    L.push("", row(["Package", "Area", "", "", "", "Amount"]));
    for (const p of groups.packages) L.push(row([p.name, p.area, "", "", "", csvNum(p.amount)]));
    if (groups.rest) L.push(row(["installed by no package", "", "", "", "", csvNum(groups.rest)]));
  }
  return "\ufeff" + L.join("\r\n") + "\r\n";
}
// E2: the total if every line came in at its low, or at its high (markups on top): the widest it can be, before the
// odds of everything going one way at once (the spread's P10 to P90) are weighed
// A driver that stretches a package's work counts too, at its least (or not at all, when it may not come) and its most
export function totalRange(e) {
  const drivers = (e.drivers || []).filter(d => d.stretch && d.stretch[0] <= d.stretch[2]), sure = d => (d.chance ?? 1) >= 1;
  const stretch = pick => name => drivers.reduce((m, d) => m * (!d.on || d.on.includes(name) ? (pick === "low" ? (sure(d) ? d.stretch[0] : Math.min(1, d.stretch[0])) : (sure(d) ? d.stretch[2] : Math.max(1, d.stretch[2]))) : 1), 1);
  const at = pick => totalWith(e, (kind, i, x) => kind === "row" ? x[pick] : (x[pick] ?? x.amount), stretch(pick), l => l[pick] ?? l.percent);
  return { low: at("low"), high: at("high") };
}
export function estimateSprout(e, title) {
  const n = v => String(Math.round(v * 1000) / 1000 || 0), s = JSON.stringify;   // || 0: never "-0"
  // a name or note on one line, so a newline in it cannot end the comment early and leave the rest as code
  const one = t => String(t).replace(/\s+/g, " ");
  const L = [`-- ${one(title)}: the estimate, as Xtrůd measured it`, ...(e.currency ? [`currency : ${s(e.currency)}`] : []), "items : ["];
  e.rows.forEach((r, i) => L.push(`  [item : ${s(r.name)}, count : ${r.count}, quantity : ${n(r.quantity)}, unit : ${s(r.unit)}, rate : ${n(r.rate)}, amount : ${n(r.amount)}]${i < e.rows.length - 1 ? "," : ""}`));
  L.push("]", `not-priced : [${e.unpriced.map(u => s(u.name)).join(", ")}]`, `drawn-work : ${n(e.drawn)}`);
  for (const l of e.lines) L.push(`${l.name} : ${n(l.amount)}   -- ${one(l.what)}${l.kind === "markup" ? `, ${l.percent}%` : ""}`);
  L.push(`total : ${n(e.total)}`);
  const crews = e.crewRates ? Object.entries(e.crewRates) : [];
  if (crews.length) L.push("", "-- the crews' hourly rates", ...crews.map(([c, r]) => `${r.name} : crew-rate [${s(c)}, ${n(r.rate)}${r.low < r.rate ? `, low : ${n(r.low)}` : ""}${r.high > r.rate ? `, high : ${n(r.high)}` : ""}${r.source ? `, source : ${s(r.source)}` : ""}]`));
  if ((e.risks || []).length) L.push("", "-- the risk register: what each could cost, its chance as it stands, its owner and status", "risks : [", ...e.risks.map((r, i) => `  [risk : ${s(r.what)}, chance : ${n(r.chance)}, cost : [${r.cost.map(n).join(", ")}], days : [${(r.days || [0, 0]).map(n).join(", ")}]${r.owner ? `, owner : ${s(r.owner)}` : ""}, status : ${s(r.status || "open")}${r.mitigation ? `, mitigation : ${s(r.mitigation.action)}${r.mitigation.spend ? `, spend : ${n(r.mitigation.spend)}` : ""}` : ""}]${i < e.risks.length - 1 ? "," : ""}`), "]");
  return L.join("\n") + "\n";
}

// ---- the estimate as a spread: each rate and allowance with a range is drawn from low, likely and high (a triangle),
// many times over, markups applied in their order each time. P50 and P80 are the totals that half and four in five
// of the runs stay within; the contingency is P80 less P50. One at a time, each range taken to its low and its high
// with the rest at likely shows what moves the total most.
// pick gives each row's rate and each allowance; stretch, a package's work's multiplier; percent, each markup's percent
export function totalWith(e, pick, stretch = () => 1, percent = l => l.percent) {
  let running = e.rows.reduce((s, r, i) => s + r.quantity * pick("row", i, r) * (r.kind === "work" ? stretch(r.pkg || r.name, r) : 1), 0);
  for (const [i, l] of e.lines.entries()) running += l.kind === "allowance" ? pick("line", i, l) : running * percent(l) / 100;
  return running;
}
// keep: every run's total too (sorted), for charts of the spread
export function costSpread(e, runs = 5000, seed = 7, keep = false) {
  runs = Math.max(100, Math.floor(runs) || 0);   // fewer runs than this and P80 is a guess, not a percentile
  let s = seed >>> 0; const random = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const tri = (a, m, b) => { if (!(b > a)) return m; const u = random(), c = (m - a) / (b - a); return u < c ? a + Math.sqrt(u * (b - a) * (m - a)) : b - Math.sqrt((1 - u) * (b - a) * (b - m)); };
  const likely = (kind, i, x) => kind === "row" ? x.rate : x.amount, lo = (kind, i, x) => kind === "row" ? x.low : x.low ?? x.amount, hi = (kind, i, x) => kind === "row" ? x.high : x.high ?? x.amount;
  const ranged = [...e.rows.map((r, i) => ["row", i, r]), ...e.lines.map((l, i) => ["line", i, l]).filter(([, , l]) => l.kind === "allowance")].filter(([k, i, x]) => lo(k, i, x) < hi(k, i, x));
  const risks = (e.risks || []).filter(r => r.chance > 0 && (r.cost[0] || r.cost[1])), drivers = (e.drivers || []).filter(d => d.stretch[0] < d.stretch[2]), markups = e.lines.filter(l => l.kind === "markup" && l.low < l.high);
  if (!ranged.length && !risks.length && !drivers.length && !markups.length) return null;
  const stretchOf = ms => name => drivers.reduce((m, d, i) => m * (!d.on || d.on.includes(name) ? ms[i] : 1), 1);
  // a risk that fires adds its cost after the markups (an opportunity takes it off), drawn evenly between low and high
  const fired = () => risks.reduce((s, r) => s + (random() < r.chance ? (r.saves ? -1 : 1) * (r.cost[0] + random() * (r.cost[1] - r.cost[0])) : 0), 0);
  // compiled once: the rows as typed arrays, and for each work row the drivers that stretch it, so a run is one pass
  const n = e.rows.length, Q = new Float64Array(n), RATE = new Float64Array(n), LO = new Float64Array(n), HI = new Float64Array(n), val = new Float64Array(n);
  e.rows.forEach((x, i) => { Q[i] = x.quantity; RATE[i] = x.rate; LO[i] = x.low; HI[i] = x.high; });
  const RANGED = Int32Array.from(e.rows.map((x, i) => x.low < x.high ? i : -1).filter(i => i >= 0));
  const workDrivers = e.rows.map(x => x.kind === "work" ? drivers.map((d, k) => !d.on || d.on.includes(x.pkg || x.name) ? k : -1).filter(k => k >= 0) : null);
  const totals = new Float64Array(runs), ms = new Float64Array(drivers.length);
  for (let r = 0; r < runs; r++) {
    for (let k = 0; k < drivers.length; k++) { const d = drivers[k]; ms[k] = (d.chance ?? 1) >= 1 || random() < d.chance ? tri(d.stretch[0], d.stretch[1], d.stretch[2]) : 1; }   // drawn once a run, for everything it acts on (if it acts at all)
    val.set(RATE); for (let x = 0; x < RANGED.length; x++) { const i = RANGED[x]; val[i] = tri(LO[i], RATE[i], HI[i]); }
    let running = 0;
    for (let i = 0; i < n; i++) { let v = Q[i] * val[i]; const wd = workDrivers[i]; if (wd) for (let k = 0; k < wd.length; k++) v *= ms[wd[k]]; running += v; }
    for (const l of e.lines) running += l.kind === "allowance" ? (l.low < l.high ? tri(l.low, l.amount, l.high) : l.amount) : running * (l.low < l.high ? tri(l.low, l.percent, l.high) : l.percent) / 100;
    totals[r] = running + fired();
  }
  totals.sort(); const at = q => totals[Math.min(totals.length - 1, Math.floor(q * totals.length))];
  // what each range moves the total by, the others at their likely values. A row's change is carried up by every
  // markup (they all come after the rows); an allowance's by the markups after it. Worked out directly, not re-totalled.
  const base = totalWith(e, likely), after = e.lines.map((l, j) => e.lines.slice(j + 1).reduce((m, x) => x.kind === "markup" ? m * (1 + x.percent / 100) : m, 1)), all = e.lines.reduce((m, x) => x.kind === "markup" ? m * (1 + x.percent / 100) : m, 1);
  const likelyStretch = e.rows.map((x, i) => workDrivers[i] ? workDrivers[i].reduce((m, k) => m * drivers[k].stretch[1], 1) : 1);
  const swings = ranged.map(([k, i, x]) => {
    const carry = k === "row" ? x.quantity * likelyStretch[i] * all : after[i], low = base + (lo(k, i, x) - likely(k, i, x)) * carry, high = base + (hi(k, i, x) - likely(k, i, x)) * carry;
    return { name: k === "row" ? x.name : x.what, low, high, swing: high - low };
  });
  for (const [j, d] of drivers.entries()) { const at = v => totalWith(e, likely, stretchOf(drivers.map((x, i) => i === j ? v : x.stretch[1]))); swings.push({ name: d.what, low: at(d.stretch[0]), high: at(d.stretch[2]), swing: at(d.stretch[2]) - at(d.stretch[0]) }); }
  for (const l of markups) { const at = v => totalWith(e, likely, () => 1, x => x === l ? v : x.percent); swings.push({ name: l.what, low: at(l.low), high: at(l.high), swing: at(l.high) - at(l.low) }); }
  // each risk too: at its low it does not fire; at its high it fires at its dearest (an opportunity, at its best saving).
  // A risk's cost comes after the markups, so it moves the total by exactly that much
  for (const r of risks) { const most = Math.max(r.cost[0], r.cost[1]); swings.push(r.saves ? { name: `${r.what} (opportunity)`, low: base - most, high: base, swing: most, risk: true } : { name: `${r.what} (risk)`, low: base, high: base + most, swing: most, risk: true }); }
  swings.sort((a, b) => b.swing - a.swing);
  // what each risk does when it fires, and what it is worth on average (its chance times its middle cost)
  const riskRows = risks.map(r => ({ name: r.what, chance: r.chance, low: r.cost[0], high: r.cost[1], saves: r.saves, expected: (r.saves ? -1 : 1) * r.chance * (r.cost[0] + r.cost[1]) / 2, days: r.days, on: r.on })).sort((a, b) => Math.abs(b.expected) - Math.abs(a.expected));
  return { risks: riskRows, runs, seed, base, p10: at(0.1), p50: at(0.5), p80: at(0.8), p90: at(0.9), mean: totals.reduce((a, b) => a + b, 0) / runs, contingency: at(0.8) - at(0.5), swings, ranged: ranged.length + drivers.length + markups.length, ...(keep ? { totals: Array.from(totals) } : {}) };
}

// what the number rests on: the drawn work and the allowances, grouped by where each rate or sum came from, as shares
// of the cost they carry ("not said" where the model does not say)
export function restsOn(e) {
  const by = new Map(), add = (k, v) => { k = !k ? "not said" : /^library/.test(k) ? "library" : k; by.set(k, (by.get(k) || 0) + v); };
  for (const r of e.rows) add(r.source, r.amount); for (const l of e.lines) if (l.kind === "allowance") add(l.source, l.amount);
  const total = [...by.values()].reduce((a, b) => a + b, 0) || 1;
  return [...by].map(([source, amount]) => ({ source, amount, share: amount / total })).sort((a, b) => b.amount - a.amount);
}

// the risk register as a probability-impact matrix (5 × 5, as Active Risk Manager draws it): each risk's chance band
// and impact band, before and after its mitigation. Impact is the larger of its cost against the total and its days
// against the plan's length. Bands: chance under 10%, 30%, 50%, 70%, above; impact under 0.5%, 1%, 2.5%, 5%, above.
export function riskMatrix(e, planDays) {
  const band = (x, cuts) => cuts.findIndex(c => x < c) < 0 ? cuts.length : cuts.findIndex(c => x < c);
  const impact = (cost, days) => Math.max(e.total ? cost[1] / e.total : 0, planDays ? days[1] / planDays : 0);
  const place = (chance, cost, days) => ({ p: band(chance, [0.1, 0.3, 0.5, 0.7]), i: band(impact(cost, days), [0.005, 0.01, 0.025, 0.05]) });
  return (e.risks || []).map((r, k) => {
    const b = r.before || r, was = place(b.chance, b.cost, b.days), now = r.status === "closed" ? null : place(r.chance, r.cost, r.days);
    const score = now ? (now.p + 1) * (now.i + 1) : 0;
    return { name: r.name, what: r.what, owner: r.owner, status: r.status, saves: r.saves, was, now, score, level: score >= 15 ? "high" : score >= 6 ? "medium" : "low", mitigation: r.mitigation, chance: r.chance, before: b.chance, line: r.line, n: k + 1, expected: (r.saves ? -1 : 1) * r.chance * (r.cost[0] + r.cost[1]) / 2 };
  }).sort((a, b) => b.score - a.score || Math.abs(b.expected) - Math.abs(a.expected));
}
