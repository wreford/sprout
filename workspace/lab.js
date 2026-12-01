// Experimental: the lab. Fifty small experiments, from plain calculators to moving pictures made from the project's
// own records. Each is one function that draws into its panel; the ones that move stop when their panel leaves the
// page. The whole site is an experiment; these more so.
import { db, esc, fdate, pdate, ctx, inProject, viewIds, toast } from "./core.js";
import { SIMS } from "./lab-sim.js";
import { ART } from "./lab-art.js";
import { MORE } from "./lab-more.js";
import { TEN } from "./lab-ten.js";

// ---------------------------------------------------------------- shared helpers, used by the other lab files too
export const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || "#888";
export const f0 = v => Math.round(v).toLocaleString("en-CA"), f1 = v => (Math.round(v * 10) / 10).toLocaleString("en-CA"), f2 = v => (Math.round(v * 100) / 100).toLocaleString("en-CA");
export function canvas(el, h = 420) {
  const c = document.createElement("canvas"), dpr = Math.min(2, devicePixelRatio || 1), W = Math.max(280, el.clientWidth || 600);
  c.width = W * dpr; c.height = h * dpr; c.style.width = "100%"; c.style.height = h + "px"; c.className = "labcanvas"; el.appendChild(c);
  const g = c.getContext("2d"); g.scale(dpr, dpr); return { c, g, W, H: h };
}
// an animation that runs while its canvas is on the page, and stops by itself when it isn't
export function loop(el, f) { const t0 = performance.now(); let last = t0; const step = t => { if (!el.isConnected) return; f((t - t0) / 1000, Math.min(0.05, (t - last) / 1000)); last = t; requestAnimationFrame(step); }; requestAnimationFrame(step); }
// a small form of numbers (and choices) whose answer redraws as you type, without losing your place
export function calc(el, state, fields, answer) {
  el.innerHTML = `<form class="cform labform">${fields.map(f => `<label><span>${esc(f.label)}</span>${f.options ? `<select data-k="${f.k}">${f.options.map(([v, l]) => `<option value="${esc(v)}"${String(state[f.k]) === String(v) ? " selected" : ""}>${esc(l)}</option>`).join("")}</select>` : `<input ${f.text ? "" : 'type="number" step="any"'} data-k="${f.k}" value="${esc(f.text ? state[f.k] : state[f.k])}">`}</label>`).join("")}</form><div class="labout"></div>`;
  const out = el.querySelector(".labout"), draw = () => { try { out.innerHTML = answer(state); } catch (e) { out.innerHTML = `<p class="mut">${esc(e.message)}</p>`; } };
  el.querySelector("form").oninput = e => { const k = e.target.dataset.k, f = fields.find(x => x.k === k); if (!f) return; state[k] = f.text || f.options && isNaN(+e.target.value) ? e.target.value : +e.target.value; draw(); };
  el.querySelector("form").onsubmit = e => e.preventDefault(); draw();
}
// the activities of the project in view (or the site offices when a portfolio is), with their logic
export function acts() {
  const ids = viewIds(), one = db.activities.filter(a => a.project === ctx.project);
  const rs = one.length ? one : db.activities.filter(a => a.project === "riverside-tower-site-offices");
  return rs.length ? rs : db.activities.filter(a => ids.has(a.project));
}
import { dayOf as dnum, isoOf as iso } from "../engine/time.js";
export const DAY = 864e5;
export { dnum, iso };
export function hash(s) { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
export function rng(seed) { let s = seed || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 1e9) / 1e9; }; }

// ---------------------------------------------------------------- Ontario's statutory holidays (Employment Standards Act)
function easter(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = (h + l - 7 * m + 114) % 31 + 1; return Date.UTC(y, mo - 1, da); }
const nth = (y, m, wd, n) => { const d = new Date(Date.UTC(y, m, 1)); d.setUTCDate(1 + (7 + wd - d.getUTCDay()) % 7 + 7 * (n - 1)); return d.getTime(); };
const observed = t => { const d = new Date(t), w = d.getUTCDay(); return w === 6 ? t + 2 * DAY : w === 0 ? t + DAY : t; };
export function holidays(y) {
  const vic = (() => { const d = new Date(Date.UTC(y, 4, 24)); while (d.getUTCDay() !== 1) d.setUTCDate(d.getUTCDate() - 1); return d.getTime(); })();
  const xmas = Date.UTC(y, 11, 25), xw = new Date(xmas).getUTCDay();
  return [["New Year's Day", observed(Date.UTC(y, 0, 1))], ["Family Day", nth(y, 1, 1, 3)], ["Good Friday", easter(y) - 2 * DAY], ["Victoria Day", vic], ["Canada Day", observed(Date.UTC(y, 6, 1))],
    ["Labour Day", nth(y, 8, 1, 1)], ["Thanksgiving", nth(y, 9, 1, 2)], ["Christmas Day", xw === 6 ? xmas + 2 * DAY : xw === 0 ? xmas + DAY : xmas], ["Boxing Day", xw === 5 || xw === 6 ? xmas + 3 * DAY : xw === 0 ? xmas + 2 * DAY : xmas + DAY]].map(([n, t]) => [n, Math.floor(t / DAY)]);
}

// ---------------------------------------------------------------- the plain ones
const CONV = [["ft", "Feet to metres", 0.3048, "m"], ["in", "Inches to millimetres", 25.4, "mm"], ["sf", "Square feet to square metres", 0.09290304, "m²"], ["cy", "Cubic yards to cubic metres", 0.764554858, "m³"],
  ["lb", "Pounds to kilograms", 0.45359237, "kg"], ["ton", "Short tons to tonnes", 0.90718474, "t"], ["psi", "psi to kilopascals", 6.894757, "kPa"], ["gal", "US gallons to litres", 3.785411784, "L"], ["bf", "Board feet to cubic metres", 0.002359737, "m³"]];
function units(el) {
  const s = { v: 12, c: "ft", fi: `12' 6 1/2"` };
  calc(el, s, [{ k: "v", label: "How much" }, { k: "c", label: "From", options: CONV.map(c => [c[0], c[1]]) }, { k: "fi", label: "Or feet, inches and fractions", text: true }], s => {
    const c = CONV.find(x => x[0] === s.c), m = /^\s*(?:(\d+(?:\.\d+)?)\s*(?:'|ft))?\s*(?:(\d+(?:\.\d+)?)?\s*(?:(\d+)\s*\/\s*(\d+))?\s*(?:"|in)?)?\s*$/.exec(s.fi || "");
    const mm = m ? ((+m[1] || 0) * 12 + (+m[2] || 0) + (m[3] ? +m[3] / +m[4] : 0)) * 25.4 : NaN;
    return `<p class="labbig"><b>${f2(s.v * c[2])} ${c[3]}</b> <span class="mut">and back: ${f2(s.v)} ${esc(c[1].split(" to ")[0].toLowerCase())} is ${f2(s.v * c[2])} ${c[3]}; 1 ${c[3]} is ${(1 / c[2]).toPrecision(4)}</span></p>
      <p>${esc(s.fi)} is <b>${isNaN(mm) ? "not something I can read: try 12' 6 1/2\"" : f0(mm) + " mm (" + f2(mm / 1000) + " m)"}</b></p>`; });
}
function workdays(el) {
  const s = { from: fdate("2027-04-19"), n: 20 };
  calc(el, s, [{ k: "from", label: "Starting on", text: true }, { k: "n", label: "Working days" }], s => {
    const d0 = pdate(s.from); if (!d0) return `<p class="mut">Type a date like 19APR2027.</p>`;
    let d = dnum(d0), left = Math.max(0, Math.round(s.n)); const off = new Map(), hit = [];
    for (let y = +d0.slice(0, 4); y <= +d0.slice(0, 4) + 3; y++) for (const [n, t] of holidays(y)) off.set(t, n);
    const work = t => { const w = new Date(t * DAY).getUTCDay(); return w > 0 && w < 6 && !off.has(t); };
    while (!work(d)) d++;
    for (let k = 1; k < left; ) { d++; if (off.has(d)) hit.push([d, off.get(d)]); if (work(d)) k++; }
    const yr = +d0.slice(0, 4);
    return `<p class="labbig">Day ${left || 1} is <b>${fdate(iso(d))}</b></p>${hit.length ? `<p>Skipping ${hit.map(([t, n]) => `${esc(n)} (${fdate(iso(t))})`).join(", ")}.</p>` : `<p>No holidays on the way.</p>`}
      <details><summary>Ontario's statutory holidays, ${yr}</summary><ul>${holidays(yr).map(([n, t]) => `<li>${fdate(iso(t))} · ${esc(n)}</li>`).join("")}</ul></details>
      <p class="small mut">Counting the start as day 1, Monday to Friday, without the nine holidays the Employment Standards Act names (moved to the Monday or Tuesday when they fall on a weekend). Collective agreements in construction add their own days, such as the Civic Holiday: add them to the plan.</p>`; });
}
const BARS = [["10M", 0.785], ["15M", 1.57], ["20M", 2.355], ["25M", 3.925], ["30M", 5.495], ["35M", 7.85], ["45M", 11.775], ["55M", 19.625]];
function rebar(el) {
  const s = { bar: "15M", length: 6, count: 120, lap: 10 };
  calc(el, s, [{ k: "bar", label: "Bar", options: BARS.map(b => [b[0], b[0]]) }, { k: "length", label: "Length of each (m)" }, { k: "count", label: "How many" }, { k: "lap", label: "Laps and waste (%)" }], s => {
    const kg = (BARS.find(b => b[0] === s.bar) || BARS[1])[1], m = s.length * s.count * (1 + s.lap / 100), t = m * kg / 1000;
    return `<p class="labbig"><b>${f2(t)} t</b> <span class="mut">${f0(m)} m of ${s.bar} at ${kg} kg/m</span></p>
      <table class="reg small"><thead><tr><th>Bar</th><th class="n">kg/m</th><th class="n">This order</th></tr></thead><tbody>${BARS.map(([b, k]) => `<tr${b === s.bar ? ' class="on"' : ""}><td>${b}</td><td class="n">${k}</td><td class="n">${f2(m * k / 1000)} t</td></tr>`).join("")}</tbody></table>
      <p class="small mut">Masses are the nominal ones for Canadian metric bars (CSA G30.18). The schedule on the drawings decides the laps.</p>`; });
}
function windchill(el) {
  const s = { t: -15, v: 30 };
  calc(el, s, [{ k: "t", label: "Air temperature (°C)" }, { k: "v", label: "Wind at 10 m (km/h)" }], s => {
    if (s.t > 10 || s.v < 5) return `<p class="labbig"><b>${f0(s.t)}</b></p><p class="mut">Wind chill is worked out for 10 °C and colder, with wind of 5 km/h or more.</p>`;
    const p = Math.pow(s.v, 0.16), w = 13.12 + 0.6215 * s.t - 11.37 * p + 0.3965 * s.t * p;
    const r = w > -10 ? ["good", "Low risk of frostbite"] : w > -28 ? ["warn", "Moderate risk: dress in layers, cover up, stay dry"] : w > -40 ? ["bad", "High risk: exposed skin can freeze in 10 to 30 minutes"] : w > -48 ? ["bad", "Very high risk: skin can freeze in 5 to 10 minutes"] : w > -55 ? ["bad", "Severe risk: skin can freeze in 2 to 5 minutes"] : ["bad", "Extreme risk: skin can freeze in under 2 minutes"];
    return `<p class="labbig ${r[0]}"><b>${f0(w)}</b> <span class="mut">feels like, in °C</span></p><p>${r[1]}.</p><p class="small mut">Environment and Climate Change Canada's wind chill index and its risk bands. The site's cold-stress plan sets the warm-up breaks.</p>`; });
}
function humidex(el) {
  const s = { t: 31, rh: 60 };
  calc(el, s, [{ k: "t", label: "Air temperature (°C)" }, { k: "rh", label: "Relative humidity (%)" }], s => {
    const a = 17.27, b = 237.7, g = a * s.t / (b + s.t) + Math.log(Math.max(1, s.rh) / 100), td = b * g / (a - g);
    const e = 6.11 * Math.exp(5417.753 * (1 / 273.16 - 1 / (273.15 + td))), h = s.t + 0.5555 * (e - 10);
    const r = h < 30 ? ["good", "Little discomfort"] : h < 40 ? ["warn", "Some discomfort"] : h < 46 ? ["bad", "Great discomfort: avoid exertion"] : h < 54 ? ["bad", "Dangerous"] : ["bad", "Heat stroke likely"];
    return `<p class="labbig ${r[0]}"><b>${f0(h)}</b> <span class="mut">humidex, dew point ${f1(td)} °C</span></p><p>${r[1]}.</p><p class="small mut">Environment and Climate Change Canada's humidex, from the dew point. Work and rest on a hot site follow its heat stress plan, not this number alone.</p>`; });
}
// ---------------------------------------------------------------- the useful ones
const svgLine = (pts, W = 560, H = 180, label = "") => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y1 = Math.max(...ys) * 1.08 || 1;
  const X = x => 40 + (x - x0) / (x1 - x0 || 1) * (W - 50), Y = y => H - 22 - y / y1 * (H - 34);
  return `<svg class="labsvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}"><line x1="40" y1="${H - 22}" x2="${W - 10}" y2="${H - 22}" class="ax"/><text x="36" y="16" class="tk" text-anchor="end">${f0(y1)}</text><text x="36" y="${H - 22}" class="tk" text-anchor="end">0</text><text x="40" y="${H - 6}" class="tk">${f0(x0)}</text><text x="${W - 10}" y="${H - 6}" class="tk" text-anchor="end">${f0(x1)}</text><polyline class="ln" points="${pts.map(p => X(p[0]).toFixed(1) + "," + Y(p[1]).toFixed(1)).join(" ")}"/></svg>`; };
function learning(el) {
  const s = { first: 180000, rate: 90, n: 12 };
  calc(el, s, [{ k: "first", label: "The first one costs ($)" }, { k: "rate", label: "Learning rate (%)" }, { k: "n", label: "How many" }], s => {
    const b = Math.log2(Math.min(100, Math.max(50, s.rate)) / 100), n = Math.min(200, Math.max(1, Math.round(s.n))), each = k => s.first * Math.pow(k, b), all = Array.from({ length: n }, (_, k) => each(k + 1)), tot = all.reduce((a, v) => a + v, 0);
    return `<p class="labbig"><b>$${f0(each(n))}</b> <span class="mut">the ${n}th; $${f0(tot)} for all ${n}, against $${f0(s.first * n)} if none got cheaper</span></p>${n > 1 ? svgLine(all.map((v, k) => [k + 1, v]), 560, 180, "Cost of each repeat") : ""}
      <p class="small mut">Wright's curve: each time the count doubles, a unit costs ${s.rate}% of what it did. It's what Standard items leans on, and why repeating a design saves money.</p>`; });
}
const NOISE = [["excavator", "Excavator", 81], ["pump", "Concrete pump truck", 81], ["crane", "Mobile crane", 81], ["generator", "Generator", 81], ["dump", "Dump truck", 76], ["jackhammer", "Jackhammer", 89], ["saw", "Concrete saw", 90], ["compactor", "Plate compactor", 83]];
function noise(el) {
  const s = { d: 60, excavator: 1, pump: 0, crane: 1, generator: 1, dump: 2, jackhammer: 0, saw: 0, compactor: 0 };
  calc(el, s, [{ k: "d", label: "Distance to the neighbour (m)" }, ...NOISE.map(([k, l, db]) => ({ k, label: `${l} (${db} dBA at 15 m)` }))], s => {
    const d = Math.max(1, s.d), at = db => db - 20 * Math.log10(d / 15), on = NOISE.filter(([k]) => s[k] > 0), sum = on.reduce((a, [k, , db]) => a + s[k] * Math.pow(10, at(db) / 10), 0), L = sum ? 10 * Math.log10(sum) : 0;
    return `<p class="labbig ${L > 85 ? "bad" : L > 70 ? "warn" : "good"}"><b>${f0(L)} dBA</b> <span class="mut">at ${f0(d)} m, everything running at once</span></p>
      <p>${on.map(([k, l, db]) => `${s[k]} × ${esc(l.toLowerCase())}: ${f0(at(db) + 10 * Math.log10(s[k]))}`).join(" · ") || "Nothing running."}</p>
      <p class="small mut">Levels at 15 m are typical maximums from the US FHWA's construction noise model. Each doubling of distance takes off 6 dB; sources add as energy, so two the same are 3 dB louder, not twice as loud. A barrier, the ground and the municipality's noise by-law hours all count on a real site.</p>`; });
}
function maturity(el) {
  const s = { fc: 32, d1: 12, d2: 10, d3: 8, d4: 8, d5: 6, d6: 6, d7: 5 };
  calc(el, s, [{ k: "fc", label: "Specified strength (MPa)" }, ...[1, 2, 3, 4, 5, 6, 7].map(i => ({ k: "d" + i, label: `Day ${i}, average in the concrete (°C)` }))], s => {
    let M = 0; const pts = [[0, 0]], f = m => 1.15 * s.fc * m / (2600 + m);   // an illustrative curve; a real one comes from the mix's own lab calibration
    for (let i = 1; i <= 7; i++) { M += Math.max(0, s["d" + i] + 10) * 24; pts.push([i, f(M)]); }
    const strip = pts.find(p => p[1] >= 0.75 * s.fc);
    return `<p class="labbig"><b>${f1(f(M))} MPa</b> <span class="mut">at day 7, maturity ${f0(M)} °C·h</span></p>${svgLine(pts, 560, 170, "Estimated strength by day")}
      <p>${strip ? `75% of ${s.fc} MPa by about day ${strip[0]}: the formwork engineer decides if that's enough to strip.` : `Not at 75% of ${s.fc} MPa in a week at these temperatures. Heat and blankets, or wait.`}</p>
      <p class="small mut">Maturity by Nurse and Saul: the hours times the degrees above −10 °C (ASTM C1074's usual datum). The strength curve here is made up for illustration; a real one comes from testing the mix.</p>`; });
}
function sun(el) {
  const s = { date: fdate("2027-04-19"), height: 50, lat: 43.65 };
  el.innerHTML = `<form class="cform labform"><label><span>Date</span><input data-k="date" value="${s.date}"></label><label><span>Height of what casts it (m)</span><input type="number" data-k="height" value="${s.height}"></label><label><span>Latitude (°N)</span><input type="number" step="0.01" data-k="lat" value="${s.lat}"></label></form><div class="labout"></div>`;
  const out = el.querySelector(".labout"), { g, W, H } = canvas(el, 340);
  el.querySelector("form").oninput = e => { const k = e.target.dataset.k; s[k] = k === "date" ? e.target.value : +e.target.value; };
  const pos = (doy, hr) => { const dec = 23.44 * Math.sin(2 * Math.PI * (284 + doy) / 365) * Math.PI / 180, H_ = (hr - 12) * 15 * Math.PI / 180, la = s.lat * Math.PI / 180;
    const alt = Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(H_)), az = Math.atan2(Math.sin(H_), Math.cos(H_) * Math.sin(la) - Math.tan(dec) * Math.cos(la)) + Math.PI; return { alt, az }; };
  loop(el, t => {
    const d = pdate(s.date) || "2027-04-19", doy = (dnum(d) - dnum(d.slice(0, 4) + "-01-01")) + 1, hr = 5 + (t * 0.9) % 15, p = pos(doy, hr), cx = W / 2, cy = H / 2 + 20;
    g.clearRect(0, 0, W, H); g.fillStyle = css("--soft"); g.fillRect(0, 0, W, H);
    g.strokeStyle = css("--line"); g.beginPath(); g.arc(cx, cy, 130, 0, Math.PI * 2); g.stroke(); g.fillStyle = css("--mut"); g.font = "12px sans-serif"; g.textAlign = "center"; g.fillText("N", cx, cy - 136); g.fillText("S", cx, cy + 146);
    g.beginPath(); for (let h = 4; h <= 20; h += 0.25) { const q = pos(doy, h); if (q.alt < 0) continue; const r = 130 * (1 - q.alt / (Math.PI / 2)); g.lineTo(cx + r * Math.sin(q.az), cy - r * Math.cos(q.az)); } g.strokeStyle = css("--pk"); g.stroke();
    g.fillStyle = css("--ink"); g.fillRect(cx - 4, cy - 4, 8, 8);
    if (p.alt > 0) { const len = s.height / Math.tan(p.alt), sl = Math.min(400, len) * 2.2, r = 130 * (1 - p.alt / (Math.PI / 2));
      g.strokeStyle = css("--ink"); g.globalAlpha = 0.35; g.lineWidth = 6; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx - sl * Math.sin(p.az) / 2.2 * Math.min(1, 130 / (sl / 2.2 || 1)) * 2.2, cy + sl * Math.cos(p.az) / 2.2 * Math.min(1, 130 / (sl / 2.2 || 1)) * 2.2); g.stroke(); g.globalAlpha = 1; g.lineWidth = 1;
      g.fillStyle = css("--warn"); g.beginPath(); g.arc(cx + r * Math.sin(p.az), cy - r * Math.cos(p.az), 9, 0, Math.PI * 2); g.fill();
      out.innerHTML = `<p class="labbig"><b>${String(Math.floor(hr)).padStart(2, "0")}:${String(Math.floor(hr % 1 * 60)).padStart(2, "0")}</b> <span class="mut">solar time, ${fdate(d)}: the sun ${f0(p.alt * 180 / Math.PI)}° up, the shadow of ${s.height} m is ${len > 999 ? "very long" : f0(len) + " m"}</span></p>`; }
    else out.innerHTML = `<p class="labbig"><b>${String(Math.floor(hr)).padStart(2, "0")}:00</b> <span class="mut">solar time: the sun is down</span></p>`;
  });
  el.insertAdjacentHTML("beforeend", `<p class="small mut">The sun's path across the sky (pink, the centre straight up, the edge the horizon) and the shadow cast by a ${"crane or a tower"}, hour by hour in solar time. Where the shadow falls is where ice stays on a winter morning, and where the office's windows need blinds.</p>`);
}
function histogram(el) {
  const rs = acts().filter(a => a.size > 0 && a.start && a.finish), crews = [...new Set(rs.map(a => a.crew || "crew"))], t0 = Math.min(...rs.map(a => dnum(a.start))), t1 = Math.max(...rs.map(a => dnum(a.finish)));
  if (!rs.length) { el.innerHTML = `<p class="mut">No crewed activities in view.</p>`; return; }
  const days = []; for (let d = t0; d <= t1; d++) { const w = new Date(d * DAY).getUTCDay(); if (w === 0 || w === 6) continue; days.push([d, crews.map(c => rs.filter(a => (a.crew || "crew") === c && dnum(a.start) <= d && dnum(a.finish) >= d).reduce((t, a) => t + a.size, 0))]); }
  const max = Math.max(1, ...days.map(([, v]) => v.reduce((a, b) => a + b, 0))), W = 560, H = 200, bw = (W - 40) / days.length, cols = ["--s1", "--s3", "--s2", "--warn", "--mut", "--bad"].map(css);
  el.innerHTML = `<svg class="labsvg" viewBox="0 0 ${W} ${H + 30}" role="img" aria-label="People on site each working day, by crew">${days.map(([d, v], i) => { let y = H; return v.map((n, k) => { if (!n) return ""; const h = n / max * (H - 20); y -= h; return `<rect x="${(30 + i * bw).toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(1, bw - 2).toFixed(1)}" height="${h.toFixed(1)}" fill="${cols[k % cols.length]}" rx="2"><title>${fdate(iso(d))}: ${n} ${esc(crews[k])}</title></rect>`; }).join(""); }).join("")}
    <text x="26" y="20" class="tk" text-anchor="end">${max}</text><text x="30" y="${H + 16}" class="tk">${fdate(iso(t0))}</text><text x="${W - 10}" y="${H + 16}" class="tk" text-anchor="end">${fdate(iso(t1))}</text></svg>
    <p class="labkey">${crews.map((c, k) => `<span><i style="background:${cols[k % cols.length]}"></i>${esc(c)}</span>`).join("")}</p>
    <p><b>${max}</b> people at the peak. <span class="small mut">From the schedule in view, each activity's crew size on each working day it runs. A sharp peak is a washroom, parking and supervision problem as much as a labour one.</span></p>`;
}

// ---------------------------------------------------------------- the list, plain first
const TIER_ORDER = ["Plain", "Useful", "Odd", "Beautiful"];
export const EXPERIMENTS = [
  { id: "units", tier: "Plain", title: "Unit converter", blurb: "Imperial to metric for the things a site measures, and feet, inches and fractions read as typed.", run: units },
  { id: "workdays", tier: "Plain", title: "Working days", blurb: "Count working days forward from a date, skipping weekends and Ontario's statutory holidays.", run: workdays },
  { id: "rebar", tier: "Plain", title: "Rebar by the tonne", blurb: "Bars, lengths and counts to tonnes, with the laps.", run: rebar },
  { id: "windchill", tier: "Plain", title: "Wind chill", blurb: "What −15 and a 30 km/h wind feel like, and how fast skin freezes.", run: windchill },
  { id: "humidex", tier: "Plain", title: "Humidex", blurb: "The summer side: temperature and humidity to how hot it feels.", run: humidex },
  { id: "learning", tier: "Useful", title: "The learning curve", blurb: "How much cheaper each repeat of a standard design gets.", run: learning },
  { id: "noise", tier: "Useful", title: "Noise at the neighbour's", blurb: "Machines on site, the distance to the fence, and the decibels that arrive.", run: noise },
  { id: "maturity", tier: "Useful", title: "Concrete maturity", blurb: "A week of temperatures in the concrete, to the strength it has reached.", run: maturity },
  { id: "sun", tier: "Useful", title: "Sun and shadow", blurb: "The sun's path over the site on any day, and the shadow it throws, hour by hour.", run: sun },
  { id: "histogram", tier: "Useful", title: "People on site", blurb: "The schedule in view as a crew histogram: who is on site each working day.", run: histogram },
  ...SIMS, ...ART, ...MORE, ...TEN,
].map((x, i) => [x, i]).sort((a, b) => TIER_ORDER.indexOf(a[0].tier) - TIER_ORDER.indexOf(b[0].tier) || a[1] - b[1]).map(([x]) => x);   // plain first, beautiful last
const TIERS = [["Plain", "Calculators. Boring, and used every day."], ["Useful", "Small tools that answer a planning question."], ["Odd", "Simulations and other ways of looking at the plan."], ["Beautiful", "The project's own records, drawn so they move."]];

export function labApp(host, header, open) {
  const x = EXPERIMENTS.find(e => e.id === open);
  if (!x) { host.innerHTML = header + `<p class="labnote"><b>The whole site is an experiment.</b> These are more so: they work, but they're half-finished ideas, kept because they're interesting. ${EXPERIMENTS.length} of them, plain first.</p>` +
    TIERS.map(([t, d]) => `<section class="labtier"><h2>${t}</h2><p class="small mut">${d}</p><div class="labgrid">${EXPERIMENTS.filter(e => e.tier === t).map((e, i) => `<a class="labcard" href="#/lab/${e.id}"><small>${String(EXPERIMENTS.indexOf(e) + 1).padStart(2, "0")}</small><b>${esc(e.title)}</b><span>${esc(e.blurb)}</span></a>`).join("")}</div></section>`).join("");
    return; }
  const i = EXPERIMENTS.indexOf(x), prev = EXPERIMENTS[i - 1], next = EXPERIMENTS[i + 1];
  host.innerHTML = header + `<nav class="labnav"><a href="#/lab">← The lab</a><span>${String(i + 1).padStart(2, "0")} of ${EXPERIMENTS.length} · ${x.tier}</span><span>${prev ? `<a href="#/lab/${prev.id}">‹ ${esc(prev.title)}</a>` : ""}${next ? `<a href="#/lab/${next.id}">${esc(next.title)} ›</a>` : ""}</span></nav>
    <section class="panel labpanel"><h2>${esc(x.title)}</h2><p class="mut">${esc(x.blurb)}</p><div class="labbody"></div></section>`;
  const body = host.querySelector(".labbody");
  const broke = e => { body.innerHTML = `<p class="mut">This one broke: ${esc(e.message)}</p>`; };   // (the ones that wait for something break later, if they do)
  try { const p = x.run(body); if (p && p.catch) p.catch(broke); } catch (e) { broke(e); }
}
export { toast, inProject };
