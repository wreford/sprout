// The budget builder: a site-office budget built from its design, the way Xtrůd builds a model from its numbers. Change a
// choice (how many people, how long, where, when it starts, which office) and every line follows, each saying how it was
// worked out. Three ways to house the job are priced side by side: trailers (what the budget must carry), and the office
// building we want, made of factory modules or built on site. Every rate is adjusted by the portfolio's factors: weather
// at the start, the crew's proficiency, location, the learning curve on standard items, escalation, contingency, and the
// corrections closed jobs say our estimates need. The schedule is the plan, so each option also says when it is ready.
import { db, esc, money, short$, dshort, dlong, fdate, pdate, ctx, rec, toast, isPortfolio } from "./core.js";
import { TODAY } from "./data.js";

const F = id => (rec(id) || { r: { value: 1 } }).r.value;            // a factor's value, from the library (edits there flow here)
const S = id => (rec(id) || { r: {} }).r;                              // a standard item
const day = s => Math.round(Date.parse(s + "T12:00:00Z") / 864e5), iso = d => new Date(d * 864e5).toISOString().slice(0, 10);
const AREA = 67;                                                       // m² in a 3.66 × 18.3 m (12 × 60 ft) trailer or module
// each site-office project's starting point
const PRESET = {
  "riverside-tower-site-offices": { staff: 14, seats: 0, workers: 140, months: 18, start: "2027-04-01", place: "toronto", crew: "experienced", sewer: false, parking: 0, need: "2027-05-03" },
  "northshore-office-campus": { staff: 220, seats: 220, workers: 220, months: 84, start: "2027-07-12", place: "lake-shore", crew: "mixed", sewer: false, parking: 240, need: "2027-09-01" },
  "lakeview-site-office": { staff: 10, seats: 0, workers: 31, months: 7, start: "2027-03-22", place: "waterloo", crew: "experienced", sewer: false, parking: 0, need: "2027-04-01" },
  "lakeview-expansion-site-office": { staff: 10, seats: 0, workers: 30, months: 9, start: "2027-11-01", place: "waterloo", crew: "experienced", sewer: false, parking: 0, need: "2027-11-04" },
  "sunfield-site-trailer": { staff: 4, seats: 0, workers: 6, months: 3, start: "2027-02-22", place: "guelph", crew: "experienced", sewer: false, parking: 0, need: "2027-03-01" },
  "glenridge-site-offices": { staff: 20, seats: 40, workers: 60, months: 15, start: "2025-09-02", place: "hamilton", crew: "new", sewer: true, parking: 0, need: "2025-09-29" },
};
const PLACES = { toronto: "Toronto", "lake-shore": "the lake shore (remote)", waterloo: "Waterloo", guelph: "Guelph", hamilton: "Hamilton" };
const state = { project: null, want: "modular", standard: true, stage: "design", ...PRESET["northshore-office-campus"], project: "northshore-office-campus" };

const weatherAt = s => { const m = +s.slice(5, 7); return m === 12 || m <= 3 ? "winter" : m === 11 || m === 4 ? "shoulder" : "summer"; };
const winterMonths = (start, months) => { let n = 0; const m0 = +start.slice(5, 7) - 1; for (let i = 0; i < months; i++) { const m = (m0 + i) % 12 + 1; if (m === 12 || m <= 3) n++; } return n; };
// the average cost of units k+1..k+n of a standard item on a learning curve: only its labour share learns
function unitCost(std, n) { const s = S(std), b = Math.log2(F("factor-learning-curve")), first = s.first || 0, lab = s.labour || 0, built = s.built || 0;
  let sum = 0; for (let k = built + 1; k <= built + n; k++) sum += first * (1 - lab) + first * lab * Math.pow(k, b); return { avg: n ? sum / n : first, first, lab, built }; }

// one option, priced: lines of [category, what, how it was worked out, amount]
export function price(kind, p = state) {
  const L = [], add = (cat, what, how, amount) => L.push({ cat, what, how, amount: Math.round(amount) });
  const wx = F(`factor-weather-${weatherAt(p.start)}`), crew = F(`factor-crew-${p.crew}`), loc = F(`factor-location-${p.place}`), estL = F("factor-estimator-labour");
  const labourF = wx * crew * loc * estL, lf = `weather ${wx} × crew ${crew} × location ${loc} × labour correction ${estL}`;
  const floor = p.staff * 9.3, lunch = (p.seats || 0) * 1.1, toilets = Math.ceil(p.workers / 15), years = p.months / 12;
  // the rooms
  if (kind === "trailers") {
    const offices = Math.ceil(floor / AREA), lunchT = lunch ? Math.ceil(lunch / AREA) : 0, wash = Math.ceil(toilets / 4), units = offices + lunchT + wash, set = unitCost("standard-office-trailer-setup", units);
    add("Rooms", `${offices} office trailer${offices === 1 ? "" : "s"}${lunchT ? ` and ${lunchT} lunchroom trailer${lunchT === 1 ? "" : "s"}` : ""}`, `${offices + lunchT} × $1,150 a month × ${p.months} months × rentals correction ${F("factor-estimator-rentals")}`, (offices + lunchT) * 1150 * p.months * F("factor-estimator-rentals"));
    add("Washrooms", `${wash} washroom trailer${wash === 1 ? "" : "s"}: ${toilets} toilets for ${p.workers} workers`, `one toilet for each 15 workers (O. Reg. 213/91 s.29.1); 4 to a trailer × $2,400 a month × ${p.months} months`, wash * 2400 * p.months * F("factor-estimator-rentals"));
    add("Setting", `Set and remove ${units} trailers`, `standard item at ${money(set.avg)} each after ${set.built} built (90% curve on its ${Math.round(set.lab * 100)}% labour); labour × ${lf}`, units * (set.avg * (1 - set.lab) + set.avg * set.lab * labourF));
    p._units = units; p._foot = (offices / 2 + lunchT + wash) * AREA; p._days = 10 + Math.ceil(units / 2) + 5;
  } else if (kind === "modular") {
    let offices = Math.ceil((floor + lunch) / AREA); if (offices % 2) offices++;   // two storeys, so pairs
    const wash = Math.ceil(toilets / 4), om = unitCost("standard-office-module", offices), wm = unitCost("standard-washroom-module", wash), setU = unitCost("standard-module-setting", offices + wash), estM = F("factor-estimator-modules");
    const buy = offices * om.avg + wash * wm.avg, keep = Math.max(0.2, 0.7 - 0.06 * years);
    add("Rooms", `${offices} factory-built office and lunchroom modules`, `standard item at ${money(om.avg)} each on average after ${om.built} built (90% curve on labour) × modules correction ${estM}`, offices * om.avg * estM);
    add("Washrooms", `${wash} washroom module${wash === 1 ? "" : "s"}: ${toilets} toilets for ${p.workers} workers`, `one toilet for each 15 workers (s.29.1), 4 a module, a women-only room in each; ${money(wm.avg)} each × ${estM}`, wash * wm.avg * estM);
    add("Rooms", `Kept at the end: modules go on to the next site`, `${Math.round(keep * 100)}% of their price back after ${years.toFixed(1)} years (70% less 6% a year, at least 20%)`, -buy * keep);
    add("Setting", `Set, join and seal ${offices + wash} modules; foundations`, `${money(setU.avg)} a module on the curve, labour × ${lf}; foundations $3,000 a module × location ${loc}`, (offices + wash) * (setU.avg * (1 - setU.lab) + setU.avg * setU.lab * labourF + 3000 * loc));
    add("Setting", `Two stair towers`, `$38,000 each`, 76000);
    p._units = offices + wash; p._foot = (offices / 2 + wash / 2) * AREA; p._days = 15 + Math.ceil((offices + wash) / 3) + 15;
  } else {
    const area = floor + lunch + toilets * 4, build = 2900, lab = 0.45;
    add("Rooms", `A two-storey office building built on site, ${Math.round(area).toLocaleString("en-CA")} m²`, `offices 9.3 m² a person + lunchroom 1.1 m² + 4 m² a toilet; $2,900 a m², labour (45%) × ${lf}`, area * build * (1 - lab) + area * build * lab * labourF);
    add("Washrooms", `${toilets} toilets with basins in the building`, `one for each 15 (s.29.1); in the building's price`, 0);
    add("Rooms", `Taken down at the end`, `$160 a m²`, area * 160);
    p._units = 0; p._foot = area / 2; p._days = 15 + 150;
  }
  // the site, its services and running it
  const pad = p._foot * 2.2, estSW = F("factor-estimator-site-works");
  add("Site", `Granular pad, ${Math.round(pad).toLocaleString("en-CA")} m²`, `footprint × 2.2 for access and clearances × $38 a m² × site works correction ${estSW} × location ${loc}`, pad * 38 * estSW * loc);
  if (p.parking) add("Site", `Parking for ${p.parking}`, `28 m² a space × $32 a m² × ${estSW} × ${loc}`, p.parking * 28 * 32 * estSW * loc);
  const hoard = kind === "trailers" ? Math.ceil(Math.sqrt(pad) * 4 / 2.4) : 0;
  if (hoard) { const h = unitCost("standard-hoarding-panel", hoard); add("Site", `Hoarding, ${hoard} panels`, `standard item at ${money(h.avg)} a panel after ${h.built} built`, hoard * h.avg); }
  if (kind === "trailers") { const k = unitCost("standard-stair-ramp-kit", 1); add("Site", "Stair, landing and ramp", `the rev C kit at ${money(k.avg)}`, k.avg); }
  const m2 = kind === "site-built" ? floor + lunch + toilets * 4 : (p._units || 1) * AREA;
  add("Services", "Power: service and use", `$18,000 + $25 a m² to connect; $2 a m² a month × ${p.months} months`, 18000 + m2 * 25 + m2 * 2 * p.months);
  const wm = winterMonths(p.start, p.months), pr = F("factor-estimator-propane");
  add("Services", `Heating: ${wm} winter months`, `$2.40 a m² a winter month × ${Math.round(m2).toLocaleString("en-CA")} m² × propane correction ${pr}${kind === "site-built" ? " × 0.6 (a building holds heat)" : ""}`, m2 * 2.4 * wm * pr * (kind === "site-built" ? 0.6 : 1));
  if (p.sewer) add("Services", "Sewer connection", "a main within reach", 45000);
  else { const tanks = Math.ceil(toilets / 5); add("Services", `${tanks} holding tank${tanks === 1 ? "" : "s"} and pump-outs`, `$14,000 a tank (a Class 5 sewage system) + twice a week × $395 × ${p.months} months`, tanks * 14000 + tanks * 2 * 52 / 12 * p.months * 395); }
  add("Running it", "Cleaning, consumables, menstrual products", `$220 a toilet a month × ${toilets} × ${p.months} months (the servicing standing offer)`, toilets * 220 * p.months);
  // design, contingency, escalation
  add("Design", p.standard && kind !== "site-built" ? "The standard compound, adapted to this site" : "A new design", p.standard && kind !== "site-built" ? "reusing the standard design: $12,000 instead of $85,000" : kind === "site-built" ? "a building of its own: $85,000 + 4% of its construction" : "$85,000", p.standard && kind !== "site-built" ? 12000 : 85000 + (kind === "site-built" ? L[0].amount * 0.04 : 0));
  const sub = L.reduce((t, l) => t + l.amount, 0), yrs = Math.max(0, (day(p.start) - day("2027-01-01")) / 365), esc$ = Math.pow(F("factor-escalation"), yrs), cont = F(p.stage === "concept" ? "factor-contingency-concept" : "factor-contingency-design");
  if (yrs > 0.05) add("Allowances", "Escalation to the year of the work", `${((esc$ - 1) * 100).toFixed(1)}% (3% a year from 2027)`, sub * (esc$ - 1));
  add("Allowances", `Contingency (${p.stage === "concept" ? "concept" : "standard adapted"})`, `${Math.round(cont * 100)}% of the lines above`, L.reduce((t, l) => t + l.amount, 0) * cont);
  const total = L.reduce((t, l) => t + l.amount, 0), days = Math.ceil(p._days * wx * crew * (p.place === "lake-shore" ? 1.05 : 1)), ready = iso(day(p.start) + Math.ceil(days * 7 / 5));
  return { kind, lines: L, total, days, ready, perPersonMonth: total / p.staff / p.months };
}
const NAMES = { trailers: "Trailers", modular: "An office building of factory modules", "site-built": "An office building built on site" };

export function budgetApp(host, header) {
  const proj = db.projects.find(p => p.id === ctx.project && PRESET[p.id]);
  // a project's own numbers come in when the project in view changes, not on every redraw (so another can be picked here)
  if (proj && state.seen !== ctx.project) Object.assign(state, PRESET[proj.id], { project: proj.id });
  state.seen = ctx.project;
  const p = state, opts = { trailers: price("trailers", { ...p }), modular: price("modular", { ...p }), "site-built": price("site-built", { ...p }) }, base = opts.trailers, want = opts[p.want], pr = db.projects.find(x => x.id === p.project) || {};
  const num = (k, label, step = 1) => `<label><span>${label}</span><input type="number" min="1" step="${step}" name="${k}" value="${p[k]}"></label>`;
  const fx = [["Weather at the start", `factor-weather-${weatherAt(p.start)}`], ["Crew", `factor-crew-${p.crew}`], ["Location", `factor-location-${p.place}`], ["Learning curve", "factor-learning-curve"], ["Labour correction", "factor-estimator-labour"], ["Propane correction", "factor-estimator-propane"], ["Site works correction", "factor-estimator-site-works"], ["Modules correction", "factor-estimator-modules"]];
  host.innerHTML = header + `<div class="bb"><form class="bform panel" aria-label="The design">
      <label><span>Site offices for</span><select name="project">${Object.keys(PRESET).map(id => `<option value="${id}"${id === p.project ? " selected" : ""}>${esc((db.projects.find(x => x.id === id) || {}).title || id)}</option>`).join("")}<option value=""${!p.project ? " selected" : ""}>A new site (start from these numbers)</option></select></label>
      <fieldset><legend>The job</legend>${num("staff", "People in the offices")}<label><span>Lunchroom seats</span><input type="number" min="0" step="1" name="seats" value="${p.seats || 0}"></label>${num("workers", "People on site at the peak")}${num("months", "Months on site")}${num("parking", "Parking spaces")}
        <label><span>Set-up starts</span><input type="text" name="start" value="${fdate(p.start)}" placeholder="19APR2027"></label><label><span>Needed by</span><input type="text" name="need" value="${fdate(p.need)}" placeholder="19APR2027"></label>
        <label><span>Where</span><select name="place">${Object.entries(PLACES).map(([k, v]) => `<option value="${k}"${p.place === k ? " selected" : ""}>${esc(v)}</option>`).join("")}</select></label>
        <label><span>Crew</span><select name="crew">${[["experienced", "Has set the standard before"], ["mixed", "Mixed"], ["new", "New to the standard"]].map(([k, v]) => `<option value="${k}"${p.crew === k ? " selected" : ""}>${v}</option>`).join("")}</select></label>
        <label class="opt"><input type="checkbox" name="sewer"${p.sewer ? " checked" : ""}> A sewer main within reach</label></fieldset>
      <fieldset><legend>The design</legend><label><span>The office building we want</span><select name="want"><option value="modular"${p.want === "modular" ? " selected" : ""}>Factory modules</option><option value="site-built"${p.want === "site-built" ? " selected" : ""}>Built on site</option></select></label>
        <label class="opt"><input type="checkbox" name="standard"${p.standard ? " checked" : ""}> Reuse the standard compound design</label>
        <label><span>Design stage</span><select name="stage"><option value="concept"${p.stage === "concept" ? " selected" : ""}>Concept (10% contingency)</option><option value="design"${p.stage === "design" ? " selected" : ""}>Standard adapted (5%)</option></select></label></fieldset>
      <details class="fx"><summary>The factors (${fx.length}) <small>from the portfolio's library</small></summary>${fx.map(([l, id]) => `<div class="lrow"><a href="#/factors/${id}">${esc(l)}</a><b>× ${F(id)}</b></div>`).join("")}<p class="small mut">Change a factor in Estimating factors and every estimate follows.</p></details>
    </form>
    <div class="bout">
      <div class="bcompare">${["trailers", p.want].map(k => { const o = opts[k], inB = k === "trailers", d = o.total - base.total, late = day(o.ready) > day(p.need);
        return `<section class="panel bopt${inB ? " inbudget" : " wanted"}"><small>${inB ? "What the budget carries" : "What we want"}</small><h2>${esc(NAMES[k])}</h2><b class="big">${money(o.total)}</b>
          <p>${inB ? (pr.budget ? (o.total <= pr.budget ? `Within the approved ${short$(pr.budget)}.` : `<b class="late">Over the approved ${short$(pr.budget)} by ${short$(o.total - pr.budget)}.</b>`) : "The funded option.") : `<b class="${d > 0 ? "late" : "ok"}">${d > 0 ? "+" : "−"}${money(Math.abs(d))}</b> against trailers (${d > 0 ? "+" : ""}${(d / base.total * 100).toFixed(0)}%): ${d > 0 ? "a change to approve, or savings to find" : "cheaper than trailers over this stay"}.`}</p>
          <p class="small">${money(o.perPersonMonth)} a person a month · ready ${dshort(o.ready)} <span class="${late ? "late" : "ok"}">(${late ? `${day(o.ready) - day(p.need)} days after it's needed` : `${day(p.need) - day(o.ready)} days to spare`})</span></p></section>`; }).join("")}</div>
      <section class="panel"><h2>All three, side by side</h2><div class="tablewrap"><table class="reg"><thead><tr><th></th>${Object.keys(opts).map(k => `<th class="n">${esc(NAMES[k])}${k === "trailers" ? " <small>(in the budget)</small>" : ""}</th>`).join("")}</tr></thead><tbody>
        ${[...new Set(Object.values(opts).flatMap(o => o.lines.map(l => l.cat)))].map(cat => `<tr><td>${esc(cat)}</td>${Object.values(opts).map(o => `<td class="n">${money(o.lines.filter(l => l.cat === cat).reduce((t, l) => t + l.amount, 0))}</td>`).join("")}</tr>`).join("")}
        <tr class="tot"><td><b>Total</b></td>${Object.values(opts).map(o => `<td class="n"><b>${money(o.total)}</b></td>`).join("")}</tr><tr><td>Ready</td>${Object.values(opts).map(o => `<td class="n ${day(o.ready) > day(p.need) ? "late" : ""}">${dshort(o.ready)}</td>`).join("")}</tr></tbody></table></section>
      ${["trailers", p.want].map(k => `<section class="panel"><h2>${esc(NAMES[k])}: how it's worked out</h2><div class="tablewrap"><table class="reg blines"><thead><tr><th>What</th><th>How</th><th class="n">Amount</th></tr></thead><tbody>${opts[k].lines.map(l => `<tr><td><small class="mut">${esc(l.cat)}</small><br>${esc(l.what)}</td><td class="small">${esc(l.how)}</td><td class="n">${money(l.amount)}</td></tr>`).join("")}<tr class="tot"><td colspan="2"><b>Total</b></td><td class="n"><b>${money(opts[k].total)}</b></td></tr></tbody></table></div></section>`).join("")}
      <p class="row"><button class="btn" data-b="csv">Download as CSV</button><button class="btn" data-b="print">Print or save as PDF</button></p>
      <p class="small mut">Rates are the demo's, set as a site-office estimator would; the toilet count is O. Reg. 213/91 s.29.1 (one for each 15), office space 9.3 m² a person (the Building Code's occupant load for offices, used here as a sizing rule). The schedule is the plan: each option's ready date comes from its set-up days, adjusted for the weather at the start and the crew.</p></div></div>`;
  const f = host.querySelector(".bform");
  f.onchange = e => { const t = e.target; if (t.name === "project") { if (t.value) Object.assign(state, PRESET[t.value], { project: t.value }); else state.project = null; }
    else if (t.type === "checkbox") state[t.name] = t.checked; else if (t.type === "number") state[t.name] = t.name === "seats" || t.name === "parking" ? Math.max(0, +t.value || 0) : Math.max(1, +t.value || 1); else if (t.name === "start" || t.name === "need") { const iso = pdate(t.value); if (!iso) { toast("Write the date as DDMMMYYYY, like 19APR2027"); return; } state[t.name] = iso; } else if (t.name) state[t.name] = t.value; budgetApp(host, header); };
  host.onclick = e => { const b = e.target.closest("[data-b]"); if (!b) return; if (b.dataset.b === "print") { document.body.classList.add("printing-budget"); window.print(); setTimeout(() => document.body.classList.remove("printing-budget"), 500); return; }
    const q = v => `"${String(v).replace(/"/g, '""')}"`, rows = [["option", "category", "what", "how", "amount"], ...Object.values(opts).flatMap(o => o.lines.map(l => [NAMES[o.kind], l.cat, l.what, l.how, l.amount])), ...Object.values(opts).map(o => [NAMES[o.kind], "Total", "", "", o.total])];
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([rows.map(r => r.map(q).join(",")).join("\n")], { type: "text/csv" })); a.download = `taskiap-demo-budget-${state.project || "new-site"}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); toast("The budget is saved as CSV"); };
}
