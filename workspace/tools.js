// Experimental: field calculators. Small sums a site does every day, each with its rule written beside it: a crane
// lift against its chart, a concrete pour in trucks and hours, and the toilets a crew needs. Illustrative: the crane's
// chart, the supplier's truck and the edition of the regulation are what count on a real site.
const KEY = "taskiap.tools.v1";
const DEF = { load: 9800, rigging: 450, radius: 22, capacity: 14200, critical: 75, length: 30, width: 12, depth: 0.25, waste: 5, truck: 9, rate: 30, gap: 10, workers: 140, shifts: 1, have: 8 };
let S = (() => { try { return { ...DEF, ...(JSON.parse(localStorage.getItem(KEY) || "null") || {}) }; } catch (e) { return { ...DEF }; } })();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const f0 = v => Math.round(v).toLocaleString("en-CA"), f1 = v => (Math.round(v * 10) / 10).toLocaleString("en-CA");
const num = (k, label, step = "any") => `<label><span>${label}</span><input type="number" min="0" step="${step}" data-k="${k}" value="${S[k]}"></label>`;

export function calc(s = S) {
  const lift = s.load + s.rigging, pct = s.capacity > 0 ? lift / s.capacity * 100 : Infinity;
  const vol = s.length * s.width * s.depth, order = vol * (1 + s.waste / 100), trucks = s.truck > 0 ? Math.ceil(order / s.truck) : 0, hours = s.rate > 0 ? order / s.rate : 0;
  const toilets = Math.ceil(s.workers / 15);
  return { lift, pct, liftTone: pct > 100 ? "bad" : pct >= s.critical ? "warn" : "good", vol, order, trucks, hours, every: s.rate > 0 ? s.truck / s.rate * 60 : 0, toilets, short: Math.max(0, toilets - s.have) };
}

export function toolsApp(host, header) {
  const c = calc();
  host.innerHTML = header + `<div class="cols tools">
    <section class="panel"><h2>Crane lift</h2><form class="cform">${num("load", "The load (kg)", "50")}${num("rigging", "Rigging, hook block and spreader (kg)", "10")}${num("radius", "Radius (m)", "0.5")}${num("capacity", "Chart capacity at that radius (kg)", "50")}${num("critical", "A critical lift from (% of the chart)", "1")}</form>
      <p class="big ${c.liftTone}"><b>${Number.isFinite(c.pct) ? f1(c.pct) + "%" : "—"}</b> ${Number.isFinite(c.pct) ? "of the chart" : "enter the chart's capacity at this radius"}</p>
      <p>${f0(c.lift)} kg on the hook at ${S.radius} m. ${c.pct > 100 ? "<b>Over the chart: the lift can't be made like this.</b> Shorten the radius or use a bigger crane." : c.pct >= S.critical ? `A critical lift by the rule set here (${S.critical}% or more): it needs a written lift plan, an engineer's review where the company asks for one, and a pre-lift meeting.` : "Within the chart and below the critical-lift line: an ordinary lift, still planned."}</p>
      <p class="small mut">The capacity is read off the crane's own load chart for its configuration (boom, counterweight, outriggers). The critical-lift line is a company rule; 75% is a common one. The site offices' upper office is this kind of lift: Xtrůd checks its boom against the power line.</p></section>
    <section class="panel"><h2>Concrete pour</h2><form class="cform">${num("length", "Length (m)", "0.5")}${num("width", "Width (m)", "0.5")}${num("depth", "Depth (m)", "0.05")}${num("waste", "Waste and over-dig (%)", "1")}${num("truck", "A truck carries (m³)", "0.5")}${num("rate", "Placing rate (m³ an hour)", "1")}</form>
      <p class="big"><b>${f0(c.trucks)}</b> trucks</p>
      <p>${f1(c.vol)} m³ in place; order <b>${f1(c.order)} m³</b>. At ${S.rate} m³ an hour the pour takes about <b>${f1(c.hours)} hours</b>, a truck every ${f0(c.every)} minutes, so the plant's dispatcher and the pump crew plan to that.</p>
      <p class="small mut">Test cylinders, slump and air are taken as the specification and CSA A23.1/A23.2 call for. Cold weather adds heat and blankets; a pour like this goes in the look-ahead with its trucks.</p></section>
    <section class="panel"><h2>Toilets for a crew</h2><form class="cform">${num("workers", "Workers on site at once", "1")}${num("have", "Toilets on site now", "1")}</form>
      <p class="big ${c.short ? "warn" : "good"}"><b>${f0(c.toilets)}</b> toilets</p>
      <p>${f0(S.workers)} workers need ${f0(c.toilets)}: one for each 15 or fewer (O. Reg. 213/91 s.29.1). ${c.short ? `<b>${c.short} short</b> of the ${S.have} on site.` : `The ${S.have} on site are enough.`} Washroom trailers and portable toilets both count; hand-washing goes with them.</p>
      <p class="small mut">The regulation also says how they are kept, cleaned and lit: check the edition in force. The library's <a href="#/library">Washroom block</a> carries four toilets in the trailer and four portables.</p></section>
  </div>`;
  host.onchange = e => { const k = e.target.dataset.k; if (!k) return; S[k] = Math.max(0, +e.target.value || 0); save(); toolsApp(host, header); };
}
