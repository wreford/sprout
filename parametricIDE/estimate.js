// The estimate: each priced part's quantity measured off the model, times its rate; then the allowances and markups
// written at the top of the program, in the order written. A part with no price is listed as not priced: an estimate
// never counts something it was not told the price of as free. Nothing here touches the page.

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
    rows.push({ name: p.name, index: i, count, one, quantity, unit: p.price.unit, unitName: UNIT[p.price.unit] || p.price.unit, rate: p.price.rate, amount, line: p.price.line, each: one * p.price.rate });
  });
  let running = rows.reduce((s, r) => s + r.amount, 0); const drawn = running, lines = [];
  for (const l of (model.estimate && model.estimate.lines) || []) {
    const amount = l.kind === "allowance" ? l.amount : running * l.percent / 100;
    lines.push({ ...l, amount, on: running }); running += amount;
  }
  return { currency: (model.estimate && model.estimate.currency) || "", rows: rows.sort((a, b) => b.amount - a.amount), unpriced, drawn, lines, total: running, priced: rows.length };
}
// the drawn work grouped by what installs it: each package's priced components (and the work areas the packages are
// in); what no package installs is listed apart, so the groups still add up to the drawn work
export function byPackage(model) {
  const asm = model.assembly; if (!asm || !(asm.packages || []).length) return null;
  const comp = new Map(asm.comps.map(c => [c.name, c])), placed = new Set(), packages = [], areas = new Map();
  for (const p of asm.packages) {
    let sum = 0, none = 0; for (const n of p.installs) { const c = comp.get(n), v = c && componentCost(model, c); if (v) sum += v; else if (c && v === null) none++; placed.add(n); }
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
// money as people write it: whole units with thousands marked, pence only under a hundred
export const money = (v, currency = "") => `${v < 0 ? "−" : ""}${currency}${Math.abs(v) < 100 ? Math.abs(v).toFixed(2) : Math.round(Math.abs(v)).toLocaleString("en-US")}`;
const amountOf = q => q >= 100 ? Math.round(q).toLocaleString("en-US") : q >= 10 ? q.toFixed(1) : q.toFixed(2);
export const quantityText = (q, unit) => unit === "piece" ? `${Math.round(q)} piece${Math.round(q) === 1 ? "" : "s"}` : `${amountOf(q)} ${unit}`;

// the estimate as a CSV (for a spreadsheet) and as Sprout (the model's own language: one record per line)
export function estimateCSV(e) {
  const q = v => /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v), L = [["Item", "Count", "Quantity", "Unit", "Rate", "Amount"].join(",")];
  for (const r of e.rows) L.push([r.name, r.count, r.quantity.toFixed(3), r.unit, r.rate, r.amount.toFixed(2)].map(q).join(","));
  for (const u of e.unpriced) L.push([u.name, u.count, "", "", "not priced", ""].map(q).join(","));
  L.push(["Drawn work", "", "", "", "", e.drawn.toFixed(2)].join(","));
  for (const l of e.lines) L.push([l.what, "", "", l.kind === "markup" ? "%" : "", l.kind === "markup" ? l.percent : "", l.amount.toFixed(2)].map(q).join(","));
  L.push(["Total", "", "", "", "", e.total.toFixed(2)].join(","));
  return L.join("\n") + "\n";
}
export function estimateSprout(e, title) {
  const n = v => String(Math.round(v * 1000) / 1000), s = JSON.stringify;
  const L = [`-- ${title}: the estimate, as Xtrůd measured it`, ...(e.currency ? [`currency : ${s(e.currency)}`] : []), "items : ["];
  e.rows.forEach((r, i) => L.push(`  [item : ${s(r.name)}, count : ${r.count}, quantity : ${n(r.quantity)}, unit : ${s(r.unit)}, rate : ${n(r.rate)}, amount : ${n(r.amount)}]${i < e.rows.length - 1 ? "," : ""}`));
  L.push("]", `not-priced : [${e.unpriced.map(u => s(u.name)).join(", ")}]`, `drawn-work : ${n(e.drawn)}`);
  for (const l of e.lines) L.push(`${l.name} : ${n(l.amount)}   -- ${l.what}${l.kind === "markup" ? `, ${l.percent}%` : ""}`);
  L.push(`total : ${n(e.total)}`);
  return L.join("\n") + "\n";
}
