// The lab's second twenty, five to a tier: more calculators, more questions the records can answer, odder ways of
// looking at the plan, and more of the project drawn so it moves. Each draws into its panel and stops when it leaves.
import { db, esc, fdate, inProject, index, backlinks, linksOf, titleOf, appOf, viewIds, ctx, isPortfolio } from "./core.js";
import { today, day } from "./apps.js";
import * as D from "./data.js";
import { css, f0, f1, f2, canvas, loop, calc, acts, DAY, dnum, iso, hash, rng } from "./lab.js";

const svgBars = (rows, { W = 560, fmt = String, max } = {}) => { const m = max || Math.max(1, ...rows.map(r => r[1])), H = rows.length * 24 + 8;
  return `<svg class="labsvg" viewBox="0 0 ${W} ${H}" role="img">${rows.map(([l, v, c], i) => `<text x="0" y="${i * 24 + 17}" class="tk">${esc(String(l).length > 34 ? String(l).slice(0, 33) + "…" : l)}</text><rect x="230" y="${i * 24 + 6}" width="${Math.max(2, v / m * (W - 300)).toFixed(1)}" height="14" rx="3" fill="${c || css("--hv")}"/><text x="${236 + Math.max(2, v / m * (W - 300))}" y="${i * 24 + 17}" class="tk">${esc(fmt(v))}</text>`).join("")}</svg>`; };
const OPEN = /^(Open|Not met|Constrained|On hold|In revision|Waiting on design|Waiting on agreement|To apply|Revise and resubmit|Late|Draft|Pending|In review|Under review)$/;

// ---------------------------------------------------------------- plain
function slope(el) {
  const s = { pct: 8.33 };
  calc(el, s, [{ k: "pct", label: "Slope (%)" }], s => { const r = s.pct / 100, deg = Math.atan(r) * 180 / Math.PI;
    return `<p class="labbig"><b>1 in ${r ? f1(1 / r) : "∞"}</b> <span class="mut">${f2(deg)}°, ${f0(r * 1000)} mm in every metre</span></p>
      <table class="reg small"><tbody>${[["Barrier-free ramp, outdoors (AODA)", 1 / 15], ["Ramp, 1 in 12", 1 / 12], ["Drainage on a granular pad", 0.005], ["Sewer pipe, often", 0.01], ["A road's crossfall", 0.02]].map(([l, v]) => `<tr${Math.abs(v - r) < 1e-4 ? ' class="on"' : ""}><td>${l}</td><td class="n">${f2(v * 100)}%</td><td class="n">1 in ${f1(1 / v)}</td><td class="n">${f2(Math.atan(v) * 180 / Math.PI)}°</td></tr>`).join("")}</tbody></table>`; });
}
function volumes(el) {
  const s = { shape: "slab", a: 12, b: 8, c: 0.2, n: 1, truck: 9 };
  calc(el, s, [{ k: "shape", label: "Shape", options: [["slab", "Slab or footing (length × width × depth)"], ["wall", "Wall (length × height × thickness)"], ["pier", "Round pier (diameter × depth)"]] }, { k: "a", label: "First (m)" }, { k: "b", label: "Second (m)" }, { k: "c", label: "Third (m, not used for a pier)" }, { k: "n", label: "How many" }, { k: "truck", label: "A truck carries (m³)" }], s => {
    const one = s.shape === "pier" ? Math.PI * (s.a / 2) ** 2 * s.b : s.a * s.b * s.c, all = one * Math.max(0, s.n);
    return `<p class="labbig"><b>${f2(all)} m³</b> <span class="mut">${f2(one)} m³ each; ${s.truck > 0 ? Math.ceil(all * 1.05 / s.truck) : "—"} trucks with 5% over</span></p><p class="small mut">${s.shape === "pier" ? "π × (diameter ÷ 2)² × depth." : "Length × width × depth."} Order to the nearest half metre with the plant.</p>`; });
}
function studs(el) {
  const s = { len: 12, h: 2.44, oc: 406, sides: 2 };
  calc(el, s, [{ k: "len", label: "Wall length (m)" }, { k: "h", label: "Wall height (m)" }, { k: "oc", label: "Stud spacing (mm)", options: [[305, "305 (12 in)"], [406, "406 (16 in)"], [610, "610 (24 in)"]] }, { k: "sides", label: "Sides sheathed" }], s => {
    const st = Math.ceil(s.len * 1000 / Math.max(100, +s.oc)) + 1, plates = s.len * 3, sheets = Math.ceil(s.len * s.h * Math.max(0, s.sides) / (1.22 * 2.44) * 1.1);
    return `<p class="labbig"><b>${st} studs</b> <span class="mut">at ${s.oc} mm, plus corners and openings</span></p><p>${f1(plates)} m of plate (a bottom plate and a double top), ${sheets} sheets of 1220 × 2440 for ${s.sides} side${s.sides == 1 ? "" : "s"} with 10% waste.</p><p class="small mut">Add two studs at each corner and a king, a jack and a header at each opening; the drawings decide.</p>`; });
}
function tonnes(el) {
  const s = { vol: 270, mat: 2.25 };
  calc(el, s, [{ k: "vol", label: "Volume in place (m³)" }, { k: "mat", label: "Material", options: [[2.25, "Granular A, compacted (about 2.25 t/m³)"], [2.2, "Granular B, compacted (about 2.2)"], [1.6, "Clear stone, 19 mm (about 1.6)"], [1.9, "Sand, loose (about 1.9)"], [1.4, "Topsoil, loose (about 1.4)"]] }], s => {
    const t = s.vol * s.mat; return `<p class="labbig"><b>${f0(t)} t</b> <span class="mut">${Math.ceil(t / 30)} tri-axle loads of about 30 t</span></p><p class="small mut">Densities are typical, not the supplier's: aggregates are sold by the tonne, so get theirs, and add for what compacts and what's lost.</p>`; });
}
function ladder(el) {
  const s = { h: 3.95 };
  calc(el, s, [{ k: "h", label: "Height to where it rests (m)" }], s => { const base = s.h / 4, len = Math.hypot(s.h, base);
    return `<p class="labbig"><b>${f2(base)} m</b> <span class="mut">out from the wall at the foot</span></p><p>A ladder of at least <b>${f1(len + 0.9)} m</b>: ${f2(len)} m to the rest, and about 900 mm above the landing to hold on to. That's about 75°.</p><p class="small mut">The four-to-one rule: a metre out for every four up. Tie it off, and keep three points of contact. 3.95 m is the upper office's floor.</p>`; });
}

// ---------------------------------------------------------------- useful
function earned(el) {
  const s = { bac: 486000, pv: 210000, ev: 188000, ac: 204000 };
  calc(el, s, [{ k: "bac", label: "Budget at completion ($)" }, { k: "pv", label: "Planned value to date ($)" }, { k: "ev", label: "Earned value to date ($)" }, { k: "ac", label: "Actual cost to date ($)" }], s => {
    const cpi = s.ac ? s.ev / s.ac : NaN, spi = s.pv ? s.ev / s.pv : NaN, eac = cpi ? s.bac / cpi : NaN, tcpi = (s.bac - s.ev) / (s.bac - s.ac);
    const t = v => v >= 1 ? "good" : v >= 0.95 ? "warn" : "bad";
    return `<div class="tiles small"><div class="tile ${t(cpi)}"><small>CPI</small><b>${f2(cpi)}</b><span>earned for each dollar spent</span></div><div class="tile ${t(spi)}"><small>SPI</small><b>${f2(spi)}</b><span>earned of what was planned</span></div><div class="tile"><small>Estimate at completion</small><b>$${f0(eac)}</b><span>at this CPI; $${f0(s.bac - eac)} variance</span></div><div class="tile"><small>To-complete CPI</small><b>${f2(tcpi)}</b><span>what the rest must run at to hold the budget</span></div></div>
      <p class="small mut">CPI = EV ÷ AC, SPI = EV ÷ PV, EAC = BAC ÷ CPI, TCPI = (BAC − EV) ÷ (BAC − AC). The defaults are the site offices, part way through.</p>`; });
}
function floatChart(el) {
  const rs = acts().filter(a => a.float != null && a.pct < 100).sort((a, b) => a.float - b.float).slice(0, 18);
  if (!rs.length) { el.innerHTML = `<p class="mut">No float in the schedule in view.</p>`; return; }
  el.innerHTML = svgBars(rs.map(a => [a.name, Math.max(0.3, a.float), a.float <= 0 ? css("--pk") : a.float < 5 ? css("--warn") : css("--hv")]), { fmt: v => v <= 0.3 ? "critical" : f0(v) + " days" }) + `<p class="small mut">Total float, least first: how many working days each piece of work can slip before the finish does. Pink is the critical path. Float belongs to the project, not to whoever reaches it first.</p>`;
}
function lookahead(el) {
  const soon = db.activities.filter(inProject).filter(a => a.start && day(a.start) >= today - 7 && day(a.start) <= today + 21 && a.pct < 100).sort((a, b) => a.start.localeCompare(b.start));
  const cons = a => [...new Set([...linksOf(a), ...(backlinks.get(a.id) || [])])].map(id => index.get(id)).filter(x => x && x.data !== "activities" && OPEN.test(String(x.r.status || x.r.stage || "")));
  if (!soon.length) { el.innerHTML = `<p class="mut">Nothing starts in the next three weeks in view.</p>`; return; }
  const n = soon.filter(a => cons(a).length).length;
  el.innerHTML = `<p class="labbig ${n ? "warn" : "good"}"><b>${n} of ${soon.length}</b> <span class="mut">pieces of work starting in the next three weeks have something open against them</span></p>
    <div class="tablewrap"><table class="reg small"><thead><tr><th>Starts</th><th>Work</th><th>What's still open</th></tr></thead><tbody>${soon.map(a => { const c = cons(a); return `<tr><td>${fdate(a.start)}</td><td><a href="#/schedule/${esc(a.id)}">${esc(a.name)}</a></td><td>${c.length ? c.map(x => `<a href="#/${appOf(x.r.id) ? appOf(x.r.id).id : ""}/${esc(x.r.id)}" class="pill warn">${esc(x.r.id)}</a>`).join(" ") : `<span class="pill good">clear</span>`}</td></tr>`; }).join("")}</tbody></table></div>
    <p class="small mut">From the links: any RFI, submittal, permit, requirement, material or work package tied to the work and not yet closed. Clear them before the week the crew turns up.</p>`;
}
function takt(el) {
  const s = { areas: 6, trades: 5, takt: 3 };
  el.innerHTML = `<form class="cform labform"><label><span>Areas</span><input type="number" min="1" max="20" data-k="areas" value="${s.areas}"></label><label><span>Trades in the train</span><input type="number" min="1" max="10" data-k="trades" value="${s.trades}"></label><label><span>Takt time (days in each area)</span><input type="number" min="1" max="20" data-k="takt" value="${s.takt}"></label></form><div class="labout"></div>`;
  const out = el.querySelector(".labout"), draw = () => { const A = Math.max(1, Math.min(20, s.areas)), T = Math.max(1, Math.min(10, s.trades)), k = Math.max(1, Math.min(20, s.takt)), days = (A + T - 1) * k, W = 560, H = A * 22 + 30, cols = ["--s1", "--s3", "--s2", "--warn", "--bad", "--mut"].map(css);
    out.innerHTML = `<svg class="labsvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Takt train">${Array.from({ length: A }, (_, a) => `<text x="0" y="${a * 22 + 15}" class="tk">Area ${a + 1}</text>` + Array.from({ length: T }, (_, t) => `<rect x="${60 + (a + t) * k / days * (W - 70)}" y="${a * 22 + 3}" width="${k / days * (W - 70) - 1}" height="16" rx="3" fill="${cols[t % cols.length]}"/>`).join("")).join("")}<text x="60" y="${H - 6}" class="tk">day 1</text><text x="${W - 10}" y="${H - 6}" class="tk" text-anchor="end">day ${days}</text></svg>
      <p class="labbig"><b>${days} days</b> <span class="mut">for ${T} trades through ${A} areas, each ${k} days in an area, one after another</span></p><p class="small mut">(areas + trades − 1) × takt. Each trade moves to the next area as the one behind it arrives: no stacking, a steady crew. Shorten the takt by splitting areas, not by crowding them.</p>`; };
  el.querySelector("form").oninput = e => { s[e.target.dataset.k] = +e.target.value || 1; draw(); }; draw();
}
function rfiAge(el) {
  const rs = db.rfis.filter(inProject).filter(r => r.status === "Open").map(r => ({ r, age: today - day(r.on) })).sort((a, b) => b.age - a.age);
  if (!rs.length) { el.innerHTML = `<p class="mut">No open RFIs in view.</p>`; return; }
  const by = rs.reduce((o, x) => (o[x.r.court || "—"] = (o[x.r.court || "—"] || 0) + 1, o), {});
  el.innerHTML = `<p class="labbig"><b>${f0(rs.reduce((t, x) => t + x.age, 0) / rs.length)} days</b> <span class="mut">the average open RFI's age; ${Object.entries(by).map(([k, v]) => `${v} with the ${k.toLowerCase()}`).join(", ")}</span></p>` +
    svgBars(rs.map(x => [`${x.r.id} ${x.r.title}`, Math.max(0.5, x.age), x.r.due && day(x.r.due) < today ? css("--pk") : css("--hv")]), { fmt: v => f0(v) + " days" }) + `<p class="small mut">Pink is past the date the answer was needed. An RFI's age is a schedule risk with a name on it: whoever has the ball.</p>`;
}

// ---------------------------------------------------------------- odd
function delay(el) {
  const rs = acts().filter(a => a.start && a.finish); if (!rs.length) { el.innerHTML = `<p class="mut">No schedule in view.</p>`; return; }
  const crews = [...new Set(rs.map(a => a.crew).filter(Boolean))], s = { crew: crews[0] || "", days: 3 };
  const byId = new Map(rs.map(a => [a.id, a])), pre = a => String(a.after || "").split(/,\s*/).filter(id => byId.has(id)), ss = a => String(a.with || "").split(/,\s*/).filter(id => byId.has(id));
  const order = [], seen = new Set(), visit = (a, path = new Set()) => { if (seen.has(a.id) || path.has(a.id)) return; path.add(a.id); for (const p of [...pre(a), ...ss(a)]) visit(byId.get(p), path); seen.add(a.id); order.push(a); }; rs.forEach(a => visit(a));
  const pass = extra => { const es = new Map(), ef = new Map(); for (const a of order) { const len = dnum(a.finish) - dnum(a.start), own = dnum(a.start), st = Math.max(own, ...pre(a).map(p => (ef.get(p) || 0) + 1), ...ss(a).map(p => es.get(p) || 0)); es.set(a.id, st); ef.set(a.id, st + len + (a.crew === s.crew ? extra : 0)); } return ef; };
  calc(el, s, [{ k: "crew", label: "The crew that's short", options: crews.map(c => [c, c]) }, { k: "days", label: "Days late on each of its jobs" }], () => {
    const a = pass(0), b = pass(Math.max(0, Math.min(60, s.days))), fa = Math.max(...a.values()), fb = Math.max(...b.values()), moved = order.filter(x => b.get(x.id) > a.get(x.id));
    return `<p class="labbig ${fb > fa ? "bad" : "good"}"><b>${fb > fa ? "+" + (fb - fa) : "0"} days</b> <span class="mut">on the finish: ${fdate(iso(fa))} → ${fdate(iso(fb))}</span></p><p>${moved.length} piece${moved.length === 1 ? "" : "s"} of work move${moved.length === 1 ? "s" : ""}: ${moved.slice(0, 10).map(x => esc(x.name)).join(", ")}${moved.length > 10 ? "…" : ""}.</p><p class="small mut">Calendar days, through the links in view. A crew short on work off the critical path costs nothing on the finish until its float runs out.</p>`; });
}
function meeting(el) {
  const s = { people: 9, rate: 95 }; let start = 0, run = false, total = 0;
  el.innerHTML = `<form class="cform labform"><label><span>People in the room</span><input type="number" min="1" data-k="people" value="${s.people}"></label><label><span>Their average cost an hour ($)</span><input type="number" min="0" data-k="rate" value="${s.rate}"></label></form><p class="row"><button class="btn main" data-go>Start the meeting</button><button class="btn" data-reset>Reset</button></p><div class="labout"></div>`;
  const out = el.querySelector(".labout"), go = el.querySelector("[data-go]");
  el.querySelector("form").oninput = e => { s[e.target.dataset.k] = Math.max(0, +e.target.value || 0); };
  go.onclick = () => { run = !run; if (run) start = performance.now() - total; go.textContent = run ? "End it" : "Carry on"; };
  el.querySelector("[data-reset]").onclick = () => { run = false; total = 0; go.textContent = "Start the meeting"; };
  loop(el, () => { if (run) total = performance.now() - start; const h = total / 3.6e6, cost = h * s.people * s.rate, mm = Math.floor(total / 60000), ss = Math.floor(total / 1000) % 60;
    out.innerHTML = `<p class="labbig"><b>$${f2(cost)}</b> <span class="mut">${mm}:${String(ss).padStart(2, "0")} so far · $${f0(s.people * s.rate)} an hour · $${f0(s.people * s.rate / 60)} a minute</span></p><p class="small mut">A weekly coordination meeting of ${s.people} for an hour costs $${f0(s.people * s.rate * 52)} a year. Worth it when it ends with decisions and actions with names on them.</p>`; });
}
function busFactor(el) {
  const open = [...index.values()].filter(x => x.r.project && inProject(x.r) && OPEN.test(String(x.r.status || x.r.stage || "")));
  const by = {}; for (const x of open) { const who = x.r.owner || x.r.raised || x.r.by; if (who) (by[who] = by[who] || []).push(x); }
  const rows = Object.entries(by).sort((a, b) => b[1].length - a[1].length).slice(0, 10); if (!rows.length) { el.innerHTML = `<p class="mut">Nothing open in view.</p>`; return; }
  const top = rows[0];
  el.innerHTML = `<p class="labbig ${top[1].length / open.length > 0.3 ? "warn" : ""}"><b>${esc(top[0])}</b> <span class="mut">holds ${top[1].length} of the ${open.length} open items in view (${f0(top[1].length / open.length * 100)}%)</span></p>` + svgBars(rows.map(([w, xs]) => [w, xs.length]), { fmt: v => f0(v) + " open" }) +
    `<p class="small mut">If ${esc(top[0].split(" ")[0])} were away for a week, these would wait: ${top[1].slice(0, 8).map(x => `<a href="#/${appOf(x.r.id) ? appOf(x.r.id).id : ""}/${esc(x.r.id)}">${esc(x.r.id)}</a>`).join(", ")}${top[1].length > 8 ? "…" : ""}. Spread the load, or name a back-up.</p>`;
}
const STOP = new Set("a an and the of to for in on at by with from is are be as it its this that or not no into over under after before each one two three their our we i you per than then so all any new up out off".split(" "));
function words(el) {
  const ws = {}; for (const x of index.values()) { if (!x.r.project || !inProject(x.r)) continue; const t = titleOf(x.r); if (t === x.r.id) continue;   // (a record with no title of its own, a time entry, says nothing)
    for (const w of String(t).toLowerCase().replace(/\b[a-z]+(?:-[a-z]+)*-[\d.]+\b/g, " ").match(/[a-z][a-z']*(?:-[a-z']+)*/g) || []) if (w.length > 2 && !STOP.has(w)) ws[w] = (ws[w] || 0) + 1; }
  const top = Object.entries(ws).sort((a, b) => b[1] - a[1]).slice(0, 70); if (!top.length) { el.innerHTML = `<p class="mut">No records in view.</p>`; return; }
  const { g, W, H } = canvas(el, 380), mx = top[0][1], placed = [], R = rng(hash(ctx.project)), cols = ["--hv", "--pk", "--ink", "--mut", "--s2"].map(css);
  g.fillStyle = css("--soft"); g.fillRect(0, 0, W, H); g.textBaseline = "middle"; g.textAlign = "center";
  top.forEach(([w, n], i) => { const size = 12 + 34 * Math.sqrt(n / mx); g.font = `${n === mx ? 800 : 600} ${size}px Barlow Condensed, sans-serif`; const tw = g.measureText(w).width, th = size * 0.9;
    for (let t = 0; t < 600; t++) { const a = t * 0.35, r = 2.2 * t * 0.6, x = W / 2 + Math.cos(a) * r * 1.6, y = H / 2 + Math.sin(a) * r * 0.8, box = [x - tw / 2, y - th / 2, x + tw / 2, y + th / 2];
      if (box[0] < 4 || box[2] > W - 4 || box[1] < 4 || box[3] > H - 4) continue;
      if (placed.some(b => !(box[2] < b[0] || box[0] > b[2] || box[3] < b[1] || box[1] > b[3]))) continue;
      placed.push(box); g.fillStyle = cols[i % cols.length]; g.globalAlpha = 0.6 + 0.4 * n / mx; g.fillText(w, x, y); g.globalAlpha = 1; break; } void R; });
  el.insertAdjacentHTML("beforeend", `<p class="small mut">The words in the titles of every record in view, as big as they're common. What a project talks about is what it's worried about.</p>`);
}
function subway(el) {
  const rs = acts().filter(a => a.start && a.finish).sort((a, b) => a.start.localeCompare(b.start)); if (!rs.length) { el.innerHTML = `<p class="mut">No schedule in view.</p>`; return; }
  const crews = [...new Set(rs.map(a => a.crew || "milestones"))], W = Math.max(640, rs.length * 64 + 160), H = crews.length * 58 + 70, rank = new Map(rs.map((a, i) => [a.id, i]));
  // stops in date order, evenly spaced (a transit map keeps the order, not the distances)
  const X = d => d, Y = c => 50 + crews.indexOf(c) * 58, cols = ["#00a3c4", "#e0007a", "#2e9e5b", "#f0a020", "#7a5cff", "#ff6b3d", "#5b6670"], at = new Map(rs.map(a => [a.id, [40 + rank.get(a.id) * 64, Y(a.crew || "milestones")]]));
  const lines = crews.map((c, i) => { const st = rs.filter(a => (a.crew || "milestones") === c); return `<polyline fill="none" stroke="${cols[i % cols.length]}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" points="${st.map(a => at.get(a.id).join(",")).join(" ")}"/>`; }).join("");
  const transfers = rs.flatMap(a => String(a.after || "").split(/,\s*/).filter(id => at.has(id) && (db.activities.find(x => x.id === id) || {}).crew !== a.crew).map(id => `<line x1="${at.get(id)[0]}" y1="${at.get(id)[1]}" x2="${at.get(a.id)[0]}" y2="${at.get(a.id)[1]}" stroke="${css("--mut")}" stroke-width="1.5" stroke-dasharray="3 3"/>`)).join("");
  const stops = rs.map((a, i) => { const [x, y] = at.get(a.id); return `<circle cx="${x}" cy="${y}" r="${a.critical ? 7 : 5}" fill="#fff" stroke="#1c1f24" stroke-width="2.5"><title>${esc(a.name)} · ${fdate(a.start)}</title></circle><text x="${x + 4}" y="${y - 12}" class="tk" transform="rotate(-28 ${x + 4} ${y - 12})">${esc(a.name.length > 22 ? a.name.slice(0, 21) + "…" : a.name)}</text>`; }).join("");
  void X; el.innerHTML = `<div class="tablewrap"><svg class="labsvg" style="min-width:${Math.min(W, 900)}px" viewBox="0 0 ${W} ${H}" role="img" aria-label="The schedule as a transit map">${transfers}${lines}${stops}${crews.map((c, i) => `<text x="${W - 8}" y="${Y(c) + 4}" class="tk" text-anchor="end" fill="${cols[i % cols.length]}" style="fill:${cols[i % cols.length]};font-weight:700">${esc(c)}</text>`).join("")}</svg></div><p class="small mut">Each crew a line, each piece of work a stop, in date order left to right; dashed lines are where one crew waits for another, the transfers. Big stops are on the critical path.</p>`;
}

// ---------------------------------------------------------------- beautiful
function spiral(el) {
  const rs = acts().filter(a => a.start && a.finish); if (!rs.length) { el.innerHTML = `<p class="mut">No schedule in view.</p>`; return; }
  const t0 = Math.min(...rs.map(a => dnum(a.start))), t1 = Math.max(...rs.map(a => dnum(a.finish))) + 1, crews = [...new Set(rs.map(a => a.crew || ""))], cols = ["#3ad7ea", "#ff4fa8", "#3ecf7a", "#f0b429", "#9b8cff", "#ff7a59"];
  const { g, W, H } = canvas(el, Math.min(560, el.clientWidth || 560)), turn = Math.max(14, (t1 - t0) / 5), R0 = 30, step = (Math.min(W, H) / 2 - 40 - R0) / ((t1 - t0) / turn);
  const pt = (d, off = 0) => { const k = (d - t0) / turn, a = k * Math.PI * 2 - Math.PI / 2, r = R0 + k * step + off; return [W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r]; };
  loop(el, t => { g.fillStyle = "#101216"; g.fillRect(0, 0, W, H); const grow = Math.min(1, t / 4), end = t0 + (t1 - t0) * grow;
    g.strokeStyle = "rgba(255,255,255,.08)"; g.beginPath(); for (let d = t0; d <= t1; d += 0.5) { const [x, y] = pt(d); d === t0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
    rs.forEach(a => { const s = dnum(a.start), f = Math.min(end, dnum(a.finish) + 1); if (f <= s) return; const lane = crews.indexOf(a.crew || ""), off = (lane - crews.length / 2) * 3;
      g.strokeStyle = cols[lane % cols.length]; g.lineWidth = a.critical ? 5 : 3; g.lineCap = "round"; g.globalAlpha = 0.9; g.beginPath(); for (let d = s; d <= f; d += 0.25) { const [x, y] = pt(d, off); d === s ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); g.globalAlpha = 1; });
    const now = Math.max(t0, Math.min(t1, today)), [nx, ny] = pt(now); g.fillStyle = "#fff"; g.beginPath(); g.arc(nx, ny, 4 + Math.sin(t * 3), 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(255,255,255,.7)"; g.font = "12px sans-serif"; g.textAlign = "center"; g.fillText(fdate(iso(t0)), W / 2, H / 2 + 4); g.textAlign = "left"; });
  el.insertAdjacentHTML("beforeend", `<p class="small mut">The schedule wound into a spiral from the centre outward, about ${f0(turn)} days a turn, each crew its own colour, the critical path thicker. Work that lines up across turns repeats on the same rhythm. The white dot is the demo's today.</p>`);
}
function tower(el) {
  const tw = db.activities.find(a => a.id === "activity-tower"), pod = db.activities.find(a => a.id === "activity-podium"), fd = db.activities.find(a => a.id === "activity-found");
  if (!tw || !pod) { el.innerHTML = `<p class="mut">Riverside Tower's schedule isn't here.</p>`; return; }
  const floors = []; const span = (a, from, to) => { const s = dnum(a.start), f = dnum(a.finish), n = to - from + 1; for (let k = 0; k < n; k++) floors.push({ n: from + k, at: s + (f - s) * (k + 1) / n }); };
  if (fd) floors.push({ n: 0, at: dnum(fd.finish) }); span(pod, 1, 3); span(tw, 4, 24);
  const t0 = fd ? dnum(fd.start) : dnum(pod.start), t1 = dnum(tw.finish) + 20, { g, W, H } = canvas(el, Math.min(560, Math.max(420, (el.clientWidth || 560) * 0.75)));
  loop(el, t => { const k = (t % 16) / 13, now = t0 + (t1 - t0) * Math.min(1, k), cs = Math.cos(Math.PI / 6), sn = Math.sin(Math.PI / 6), u = Math.min(W, H) / 46;
    const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, "#cfe8f3"); sky.addColorStop(1, "#f4efe6"); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    const P = (x, y, z) => [W / 2 + (x - z) * cs * u, H * 0.86 + (x + z) * sn * u - y * u];
    const box = (x, y, z, w, h, d, c) => { const f = (pts, k2) => { g.fillStyle = `rgba(${c.map(v => Math.round(v * k2)).join(",")})`; g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.closePath(); g.fill(); };
      f([P(x + w, y, z), P(x + w, y, z + d), P(x + w, y + h, z + d), P(x + w, y + h, z)], 0.78); f([P(x, y, z + d), P(x + w, y, z + d), P(x + w, y + h, z + d), P(x, y + h, z + d)], 0.62); f([P(x, y + h, z), P(x + w, y + h, z), P(x + w, y + h, z + d), P(x, y + h, z + d)], 1); };
    box(-14, -0.4, -14, 28, 0.4, 28, [200, 190, 172]);
    let top = 0; for (const fl of floors) { if (fl.at > now) break; const podium = fl.n <= 3, w = podium ? 16 : 9, y = fl.n === 0 ? -0.2 : fl.n <= 3 ? (fl.n - 1) * 1.6 : 4.8 + (fl.n - 4) * 1.0, h = podium ? 1.6 : 1.0;
      if (fl.n > 0) box(-w / 2, y, -w / 2, w, h, w, podium ? [214, 220, 228] : [190, 222, 236]); top = Math.max(top, y + h); }
    g.strokeStyle = "#f0b429"; g.lineWidth = 3; const [cx, cy] = P(6, 0, -6), [tx, ty] = P(6, top + 6, -6), [jx, jy] = P(-4, top + 6, -6); g.beginPath(); g.moveTo(cx, cy); g.lineTo(tx, ty); g.lineTo(jx, jy); g.stroke();
    const built = floors.filter(f => f.at <= now && f.n > 0).length;
    g.fillStyle = "#1c1f24"; g.font = "600 14px sans-serif"; g.fillText(`${fdate(iso(Math.round(now)))} · ${built ? `level ${built}` : "foundations"}`, 14, 24); });
  el.insertAdjacentHTML("beforeend", `<p class="small mut">Riverside Tower from its schedule: foundations, the three podium levels, then the tower a floor at a time from ${fdate(tw.start)} to ${fdate(tw.finish)}, the crane climbing with it. Change the tower's dates in the Schedule and it goes up faster or slower.</p>`);
}
function flow(el) {
  const rs = acts().filter(a => a.start && a.finish); if (!rs.length) { el.innerHTML = `<p class="mut">No schedule in view.</p>`; return; }
  const crews = [...new Set(rs.map(a => a.crew || ""))], t0 = Math.min(...rs.map(a => dnum(a.start))), t1 = Math.max(...rs.map(a => dnum(a.finish))) + 1, byId = new Map(rs.map(a => [a.id, a]));
  const { g, W, H } = canvas(el, Math.min(460, Math.max(320, crews.length * 70))), X = d => 30 + (d - t0) / (t1 - t0) * (W - 60), Y = a => 30 + crews.indexOf(a.crew || "") * (H - 60) / Math.max(1, crews.length - 1);
  const links = rs.flatMap(a => [...String(a.after || "").split(/,\s*/), ...String(a.with || "").split(/,\s*/)].filter(id => byId.has(id)).map(id => { const p = byId.get(id); return { a: [X(dnum(p.finish) + 1), Y(p)], b: [X(dnum(a.start)), Y(a)], crit: p.critical && a.critical }; }));
  const R = rng(5), parts = Array.from({ length: Math.min(600, links.length * 30) }, () => ({ l: Math.floor(R() * links.length), t: R(), v: 0.15 + R() * 0.25 }));
  const at = (l, t) => { const mx = (l.a[0] + l.b[0]) / 2; const q = 1 - t; return [q * q * q * l.a[0] + 3 * q * q * t * mx + 3 * q * t * t * mx + t * t * t * l.b[0], q * q * q * l.a[1] + 3 * q * q * t * l.a[1] + 3 * q * t * t * l.b[1] + t * t * t * l.b[1]]; };
  loop(el, (t, dt) => { g.fillStyle = "rgba(16,18,22,.35)"; g.fillRect(0, 0, W, H);
    for (const a of rs) { g.fillStyle = a.critical ? "rgba(255,79,168,.55)" : "rgba(58,215,234,.35)"; g.fillRect(X(dnum(a.start)), Y(a) - 5, Math.max(3, X(dnum(a.finish) + 1) - X(dnum(a.start))), 10); }
    for (const p of parts) { const l = links[p.l]; if (!l) continue; p.t += p.v * dt; if (p.t > 1) p.t -= 1; const [x, y] = at(l, p.t); g.fillStyle = l.crit ? "#ff4fa8" : "#bff4ff"; g.fillRect(x - 1, y - 1, 2.4, 2.4); } });
  el.insertAdjacentHTML("beforeend", `<p class="small mut">Each piece of work a bar on its crew's line; each link a stream of light from the work that must finish to the work that waits for it. Pink streams run along the critical path. Where many streams meet is where one late finish stops the most.</p>`);
}
function daylight(el) {
  const lat = 43.65 * Math.PI / 180, rs = acts().filter(a => a.start && a.finish), y0 = rs.length ? +rs[0].start.slice(0, 4) : 2027;
  const { g, W, H } = canvas(el, 380), hr = h => 20 + (24 - h) / 24 * (H - 50), dx = d => 40 + d / 365 * (W - 50);
  const sun = doy => { const dec = 23.44 * Math.sin(2 * Math.PI * (284 + doy) / 365) * Math.PI / 180, c = (Math.sin(-0.833 * Math.PI / 180) - Math.sin(lat) * Math.sin(dec)) / (Math.cos(lat) * Math.cos(dec)), h0 = Math.acos(Math.max(-1, Math.min(1, c))) * 180 / Math.PI / 15; return [12 - h0, 12 + h0]; };
  loop(el, t => { const k = Math.min(1, t / 2);
    g.fillStyle = "#0e1424"; g.fillRect(0, 0, W, H);
    for (let d = 0; d < 365; d++) { const [r, s] = sun(d + 1), x = dx(d); const gr = g.createLinearGradient(0, hr(s), 0, hr(r)); gr.addColorStop(0, "#ff9a6b"); gr.addColorStop(0.15, "#ffd27a"); gr.addColorStop(0.5, "#bfe8ff"); gr.addColorStop(0.85, "#ffd27a"); gr.addColorStop(1, "#ff9a6b"); g.fillStyle = gr; g.globalAlpha = k; g.fillRect(x, hr(s), (W - 50) / 365 + 0.6, hr(r) - hr(s)); g.globalAlpha = 1; }
    g.fillStyle = "rgba(28,31,36,.35)"; g.fillRect(40, hr(15.5), W - 50, hr(7) - hr(15.5));
    rs.forEach((a, i) => { const s = dnum(a.start) - dnum(y0 + "-01-01"), f = dnum(a.finish) - dnum(y0 + "-01-01"); if (f < 0 || s > 364) return; g.fillStyle = a.critical ? "#ff4fa8" : "#1c1f24"; g.fillRect(dx(Math.max(0, s)), hr(7) - 3 - (i % 6) * 4, Math.max(2, dx(Math.min(364, f)) - dx(Math.max(0, s))), 3); });
    g.fillStyle = "rgba(255,255,255,.7)"; g.font = "11px sans-serif"; ["JAN", "APR", "JUL", "OCT"].forEach((m, i) => g.fillText(`${m}${y0}`, dx(i * 91), H - 8)); [6, 12, 18].forEach(h => g.fillText(String(h).padStart(2, "0") + ":00", 2, hr(h) + 4)); });
  const [wr, ws] = sun(355), [sr, ss] = sun(172);
  el.insertAdjacentHTML("beforeend", `<p class="small mut">Daylight over Toronto through ${y0}, in solar time: the coloured band is the sun up, the dark stripe a 07:00 to 15:30 shift, and the schedule's work along the bottom of it. In late December the sun is up about ${f1(ws - wr)} hours; in June about ${f1(ss - sr)}. A December shift starts and ends in the dark: plan the lights.</p>`);
}
function stream(el) {
  const ids = viewIds(), ps = db.projects.filter(p => (D.headcount[p.id] || []).some(v => v > 0) && (ids.has(p.id) || ctx.project === "ALL" || isPortfolio(ctx.project)));
  const list = ps.length > 1 ? ps : db.projects.filter(p => (D.headcount[p.id] || []).some(v => v > 0)), months = D.headcountMonths; if (!list.length) { el.innerHTML = `<p class="mut">No headcounts in view.</p>`; return; }
  const cols = ["#3ad7ea", "#ff4fa8", "#3ecf7a", "#f0b429", "#9b8cff", "#ff7a59", "#5bc0eb", "#c3a6ff"], { g, W, H } = canvas(el, 360), n = months.length;
  const tot = months.map((_, i) => list.reduce((t, p) => t + (D.headcount[p.id][i] || 0), 0)), mx = Math.max(...tot) || 1;
  loop(el, t => { g.fillStyle = "#101216"; g.fillRect(0, 0, W, H); const X = i => 20 + i / (n - 1) * (W - 40), sc = (H - 60) / mx;
    let base = months.map((_, i) => H / 2 - tot[i] * sc / 2 + Math.sin(t * 0.8 + i * 0.7) * 6);
    list.forEach((p, k) => { const v = months.map((_, i) => (D.headcount[p.id][i] || 0) * sc), topY = base, bot = base.map((b, i) => b + v[i]);
      g.fillStyle = cols[k % cols.length]; g.globalAlpha = 0.85; g.beginPath(); g.moveTo(X(0), topY[0]);
      for (let i = 1; i < n; i++) { const xm = (X(i - 1) + X(i)) / 2; g.bezierCurveTo(xm, topY[i - 1], xm, topY[i], X(i), topY[i]); }
      for (let i = n - 1; i > 0; i--) { const xm = (X(i - 1) + X(i)) / 2; if (i === n - 1) g.lineTo(X(i), bot[i]); g.bezierCurveTo(xm, bot[i], xm, bot[i - 1], X(i - 1), bot[i - 1]); }
      g.closePath(); g.fill(); g.globalAlpha = 1; base = bot; });
    g.fillStyle = "rgba(255,255,255,.6)"; g.font = "11px sans-serif"; g.fillText(fdate(months[0] + "-01").slice(2), 20, H - 8); g.textAlign = "right"; g.fillText(fdate(months[n - 1] + "-01").slice(2), W - 20, H - 8); g.textAlign = "left"; });
  el.insertAdjacentHTML("beforeend", `<p class="labkey">${list.map((p, k) => `<span><i style="background:${cols[k % cols.length]}"></i>${esc(p.title)}</span>`).join("")}</p><p class="small mut">People on site across the portfolio, month by month, each project a stream as wide as its crew, flowing round the middle. Peaks that pile up together are when washrooms, parking and supervisors run short everywhere at once. The peak is ${f0(mx)}.</p>`);
}

export const MORE = [
  { id: "slope", tier: "Plain", title: "Slopes", blurb: "Percent, degrees and one-in-so-many, side by side, with the slopes a site uses.", run: slope },
  { id: "volumes", tier: "Plain", title: "Concrete volumes", blurb: "Slabs, walls and round piers to cubic metres and trucks.", run: volumes },
  { id: "studs", tier: "Plain", title: "A wall's studs and sheets", blurb: "Length and height to studs, plates and sheathing.", run: studs },
  { id: "tonnes", tier: "Plain", title: "Aggregate by the tonne", blurb: "Cubic metres of gravel or sand to tonnes and loads.", run: tonnes },
  { id: "ladder", tier: "Plain", title: "Setting a ladder", blurb: "The four-to-one rule: how far out the foot goes, and how long a ladder.", run: ladder },
  { id: "earned", tier: "Useful", title: "Earned value", blurb: "Planned, earned and spent, to CPI, SPI and where the budget lands.", run: earned },
  { id: "float", tier: "Useful", title: "Where the float is", blurb: "Every unfinished piece of work by the days it can slip, critical first.", run: floatChart },
  { id: "lookahead", tier: "Useful", title: "Three weeks out", blurb: "Work starting soon, and every open record still standing in its way.", run: lookahead },
  { id: "takt", tier: "Useful", title: "A takt train", blurb: "Trades moving through areas one behind the other: how long, and how steady.", run: takt },
  { id: "rfiage", tier: "Useful", title: "How old the RFIs are", blurb: "Every open RFI by its age, and whose court the ball is in.", run: rfiAge },
  { id: "delay", tier: "Odd", title: "A crew comes up short", blurb: "Make one crew late on every job and see what it does to the finish.", run: delay },
  { id: "meeting", tier: "Odd", title: "What this meeting costs", blurb: "A meter that runs while the meeting does.", run: meeting },
  { id: "busfactor", tier: "Odd", title: "If they were away", blurb: "Who holds the most open items, and what waits if they're off for a week.", run: busFactor },
  { id: "words", tier: "Odd", title: "What the project talks about", blurb: "The words in every record's title, as big as they're common.", run: words },
  { id: "subway", tier: "Odd", title: "The schedule as a transit map", blurb: "Each crew a line, each piece of work a stop, each wait a transfer.", run: subway },
  { id: "spiral", tier: "Beautiful", title: "The schedule as a spiral", blurb: "The plan wound outward from its first day, a turn every few weeks.", run: spiral },
  { id: "tower", tier: "Beautiful", title: "The tower going up", blurb: "Riverside Tower rising floor by floor on its own schedule.", run: tower },
  { id: "flow", tier: "Beautiful", title: "Streams of work", blurb: "Light flowing along every link, from the work that finishes to the work that waits.", run: flow },
  { id: "daylight", tier: "Beautiful", title: "Daylight on the job", blurb: "The year's sunrises and sunsets over Toronto, with the shift and the work laid across them.", run: daylight },
  { id: "stream", tier: "Beautiful", title: "People, flowing", blurb: "The portfolio's crews month by month as one moving stream.", run: stream },
];
