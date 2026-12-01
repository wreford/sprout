// The lab's odd ones: simulations and other ways of looking at the plan. Each draws into its panel and stops when it
// leaves the page. They read the project in view: its activities, its records, the library.
import { db, esc, fdate, ctx, inProject, titleOf, appOf, index } from "./core.js";
import { css, f0, f1, canvas, loop, acts, DAY, dnum, iso, hash, rng } from "./lab.js";
import { item as libItem } from "./library.js";

// ---------------------------------------------------------------- 11. the finish, two thousand ways
function montecarlo(el) {
  const rs = acts().filter(a => a.start && a.finish); if (!rs.length) { el.innerHTML = `<p class="mut">No schedule in view.</p>`; return; }
  const wd = (a, b) => { let n = 0; for (let d = dnum(a); d <= dnum(b); d++) { const w = new Date(d * DAY).getUTCDay(); if (w && w < 6) n++; } return n; };
  const dur = new Map(rs.map(a => [a.id, a.start === a.finish && !a.crew ? 0 : Math.max(1, wd(a.start, a.finish))])), byId = new Map(rs.map(a => [a.id, a]));
  const pre = a => String(a.after || "").split(/,\s*/).filter(id => byId.has(id)), ss = a => String(a.with || "").split(/,\s*/).filter(id => byId.has(id));
  // in order of the logic: an activity after the ones it waits on (a loop, if any, is broken where it's found)
  const order = [], seen = new Set(), visit = (a, path = new Set()) => { if (seen.has(a.id) || path.has(a.id)) return; path.add(a.id); for (const p of [...pre(a), ...ss(a)]) visit(byId.get(p), path); seen.add(a.id); order.push(a); };
  rs.forEach(a => visit(a));
  const t0 = Math.min(...rs.map(a => dnum(a.start)));
  const addWork = (d, n) => { let k = 0; while (k < n) { d++; const w = new Date(d * DAY).getUTCDay(); if (w && w < 6) k++; } return d; };
  const s = { spread: 30, runs: 2000 };
  el.innerHTML = `<form class="cform labform"><label><span>How much longer things can take (%)</span><input type="number" data-k="spread" value="${s.spread}"></label></form><div class="labout"></div>`;
  const out = el.querySelector(".labout");
  const run = () => {
    const R = rng(hash(ctx.project) + s.spread), fin = [], late = Math.max(0, s.spread) / 100;
    for (let k = 0; k < s.runs; k++) { const ef = new Map(), es = new Map(); let end = 0;
      for (const a of order) { const d = dur.get(a.id), u = R(), v = R(), m = 0.9, h = 1 + late;   // triangular, from 90% to the spread above, likeliest as planned
        const x = d ? d * (u < (1 - m) / (h - m) ? m + Math.sqrt(u * (h - m) * (1 - m)) : h - Math.sqrt((1 - u) * (h - m) * (h - 1))) : 0; void v;
        const start = Math.max(0, ...pre(a).map(p => ef.get(p) || 0), ...ss(a).map(p => es.get(p) || 0)); es.set(a.id, start); ef.set(a.id, start + x); end = Math.max(end, start + x); }
      fin.push(end); }
    fin.sort((a, b) => a - b); const plan = Math.max(...order.map(a => dnum(a.finish))), P = q => addWork(t0 - 1, Math.ceil(fin[Math.floor(q * (fin.length - 1))]));
    const lo = fin[0], hi = fin[fin.length - 1], B = 30, bins = Array(B).fill(0); for (const f of fin) bins[Math.min(B - 1, Math.floor((f - lo) / (hi - lo || 1) * B))]++;
    const mx = Math.max(...bins), W = 560, H = 170;
    out.innerHTML = `<svg class="labsvg" viewBox="0 0 ${W} ${H + 24}" role="img" aria-label="How often each finish came up in ${s.runs} runs">${bins.map((n, i) => `<rect x="${(20 + i * (W - 40) / B).toFixed(1)}" y="${(H - n / mx * (H - 10)).toFixed(1)}" width="${((W - 40) / B - 2).toFixed(1)}" height="${(n / mx * (H - 10)).toFixed(1)}" rx="2" fill="${i / B < 0.5 ? css("--s1") : i / B < 0.8 ? css("--warn") : css("--s3")}"/>`).join("")}
      <text x="20" y="${H + 16}" class="tk">${fdate(iso(addWork(t0 - 1, Math.ceil(lo))))}</text><text x="${W - 20}" y="${H + 16}" class="tk" text-anchor="end">${fdate(iso(addWork(t0 - 1, Math.ceil(hi))))}</text></svg>
      <p class="labbig"><b>${fdate(iso(P(0.8)))}</b> <span class="mut">P80: four runs in five finish by then. P50 ${fdate(iso(P(0.5)))}; the plan says ${fdate(iso(plan))}.</span></p>
      <p class="small mut">${s.runs} runs of the ${rs.length} activities in view. Each takes from 90% of its planned length to ${100 + Math.max(0, s.spread)}%, most likely as planned, and waits for what it waits for. The plan's own date usually sits near the front: there are more ways to be late than early.</p>`;
  };
  el.querySelector("form").oninput = e => { s.spread = Math.min(300, Math.max(0, +e.target.value || 0)); run(); };
  run();
}

// ---------------------------------------------------------------- 12. trucks at the gate
function gate(el) {
  const s = { rate: 8, service: 9, gates: 1 };
  el.innerHTML = `<form class="cform labform"><label><span>Trucks arriving an hour</span><input type="number" min="1" max="40" data-k="rate" value="${s.rate}"></label><label><span>Minutes each takes at the gate</span><input type="number" min="1" max="60" data-k="service" value="${s.service}"></label><label><span>Unloading spots</span><input type="number" min="1" max="4" data-k="gates" value="${s.gates}"></label></form><div class="labout"></div>`;
  const out = el.querySelector(".labout"), { g, W, H } = canvas(el, 220);
  let st; const reset = () => { st = { t: 0, next: 0, q: [], bays: Array(s.gates).fill(null), done: 0, waited: 0, maxq: 0, R: rng(7 + s.rate * 31 + s.service) }; };
  el.querySelector("form").oninput = e => { const k = e.target.dataset.k; s[k] = Math.max(1, Math.min(k === "gates" ? 4 : 60, +e.target.value || 1)); reset(); };
  reset();
  loop(el, (_, dt) => {
    const mins = dt * 60;   // a second is an hour
    for (let k = 0; k < 4; k++) { const step = mins / 4; st.t += step;
      while (st.t >= st.next) { st.q.push({ at: st.next, x: W + 40 }); st.next += -Math.log(1 - st.R()) * 60 / s.rate; }
      st.bays = st.bays.map(b => b && st.t >= b.until ? (st.done++, null) : b);
      for (let i = 0; i < st.bays.length; i++) if (!st.bays[i] && st.q.length) { const tr = st.q.shift(); st.waited += st.t - tr.at; st.bays[i] = { until: st.t + s.service * (0.6 + st.R() * 0.8), x: tr.x }; }
      st.maxq = Math.max(st.maxq, st.q.length); }
    g.clearRect(0, 0, W, H); g.fillStyle = css("--soft"); g.fillRect(0, 0, W, H);
    g.fillStyle = css("--line"); g.fillRect(0, 120, W, 44);   // the road
    g.fillStyle = css("--mut"); g.font = "12px sans-serif"; g.fillText("site", 18, 30); g.fillText("the road", W - 70, 186);
    g.strokeStyle = css("--hv"); g.lineWidth = 3; g.strokeRect(10, 40, 150, 70); g.lineWidth = 1;
    st.bays.forEach((b, i) => { if (!b) return; g.fillStyle = css("--hv"); g.fillRect(24 + i * 34, 56, 26, 40); });
    st.q.forEach((tr, i) => { const goal = 170 + i * 46; tr.x += (goal - tr.x) * Math.min(1, dt * 4); g.fillStyle = i > 6 ? css("--pk") : css("--ink"); g.fillRect(tr.x, 128, 38, 26); g.fillStyle = css("--soft"); g.fillRect(tr.x + 30, 131, 6, 8); });
    const avg = st.done ? st.waited / st.done : 0, load = s.rate * s.service / 60 / s.gates;
    out.innerHTML = `<p class="labbig ${load >= 1 ? "bad" : load > 0.8 ? "warn" : "good"}"><b>${f0(st.q.length)}</b> <span class="mut">trucks waiting on the road now; ${f0(avg)} minutes' wait on average, ${st.maxq} at most, hour ${f0(st.t / 60)}</span></p>
      <p class="small mut">Arrivals at random (a Poisson stream), each truck ${s.service} minutes at the gate, give or take. The gate is ${f0(load * 100)}% busy: ${load >= 1 ? "more trucks come than it can take, and the queue grows without end. Book delivery slots or add a spot." : load > 0.8 ? "past about 80%, waits climb steeply even though it keeps up." : "it keeps up, with the odd short queue."} One second here is an hour.</p>`;
  });
}

// ---------------------------------------------------------------- 13. fitting the compound on its pad
function layout(el) {
  const P = 40, pick = ["component-office-trailer", "component-office-trailer", "component-washroom-trailer", "component-lunchroom-trailer", "component-propane-tank", "component-stair-tower"];
  const pieces = pick.map((id, i) => { const c = libItem(id) || { title: id, size: [6000, 3000, 3000], colour: "#999" }; return { id, title: c.title, w: c.size[0] / 1000, d: c.size[2] / 1000, colour: c.colour, x: 2 + (i % 2) * 18, y: 2 + Math.floor(i / 2) * 9, rot: false }; });
  const s = { gap: 3 };
  el.innerHTML = `<form class="cform labform"><label><span>Clear space between them (m)</span><input type="number" min="0" step="0.5" data-k="gap" value="${s.gap}"></label></form><div class="labout"></div>`;
  const out = el.querySelector(".labout"), { c, g, W, H } = canvas(el, Math.min(560, (el.clientWidth || 560)));
  const sc = Math.min(W, H) / (P + 2), O = sc, box = p => { const w = p.rot ? p.d : p.w, d = p.rot ? p.w : p.d; return { x: p.x, y: p.y, w, d }; };
  const clash = (a, b) => { const A = box(a), B = box(b), gp = s.gap; return A.x < B.x + B.w + gp && B.x < A.x + A.w + gp && A.y < B.y + B.d + gp && B.y < A.y + A.d + gp; };
  let drag = null, moved = false; const at = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * (W / r.width) / sc - 1, (e.clientY - r.top) * (H / r.height) / sc - 1]; };
  c.style.touchAction = "none";
  c.onpointerdown = e => { const [x, y] = at(e); const p = [...pieces].reverse().find(p => { const b = box(p); return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.d; }); if (p) { drag = { p, dx: x - p.x, dy: y - p.y }; moved = false; c.setPointerCapture(e.pointerId); } };
  c.onpointermove = e => { if (!drag) return; const [x, y] = at(e), b = box(drag.p); moved = true; drag.p.x = Math.max(0, Math.min(P - b.w, Math.round((x - drag.dx) * 2) / 2)); drag.p.y = Math.max(0, Math.min(P - b.d, Math.round((y - drag.dy) * 2) / 2)); };
  c.onpointerup = () => { if (drag && !moved) { drag.p.rot = !drag.p.rot; const b = box(drag.p); drag.p.x = Math.min(drag.p.x, P - b.w); drag.p.y = Math.min(drag.p.y, P - b.d); } drag = null; };
  el.querySelector("form").oninput = e => { s.gap = Math.max(0, +e.target.value || 0); };
  loop(el, () => {
    g.clearRect(0, 0, W, H); g.fillStyle = css("--soft"); g.fillRect(0, 0, W, H); g.fillStyle = "#cfc8b8"; g.fillRect(O, O, P * sc, P * sc);
    g.strokeStyle = "rgba(0,0,0,.08)"; for (let i = 0; i <= P; i += 5) { g.beginPath(); g.moveTo(O + i * sc, O); g.lineTo(O + i * sc, O + P * sc); g.moveTo(O, O + i * sc); g.lineTo(O + P * sc, O + i * sc); g.stroke(); }
    let bad = 0; pieces.forEach((p, i) => { const b = box(p), hit = pieces.some((q, j) => j !== i && clash(p, q)); if (hit) bad++;
      if (s.gap) { g.strokeStyle = hit ? css("--pk") : "rgba(0,0,0,.18)"; g.setLineDash([4, 4]); g.strokeRect(O + (b.x - s.gap / 2) * sc, O + (b.y - s.gap / 2) * sc, (b.w + s.gap) * sc, (b.d + s.gap) * sc); g.setLineDash([]); }
      g.fillStyle = p.colour; g.fillRect(O + b.x * sc, O + b.y * sc, b.w * sc, b.d * sc); g.strokeStyle = hit ? css("--pk") : "#0004"; g.lineWidth = hit ? 3 : 1; g.strokeRect(O + b.x * sc, O + b.y * sc, b.w * sc, b.d * sc); g.lineWidth = 1;
      g.fillStyle = "#1c1f24"; g.font = `${Math.max(9, sc * 0.9)}px sans-serif`; g.textAlign = "center"; g.fillText(p.title.split(",")[0], O + (b.x + b.w / 2) * sc, O + (b.y + b.d / 2) * sc + 4); });
    g.textAlign = "left";
    out.innerHTML = `<p class="labbig ${bad ? "bad" : "good"}"><b>${bad ? bad + " too close" : "It fits"}</b> <span class="mut">on a ${P} × ${P} m pad with ${s.gap} m between everything</span></p><p class="small mut">Drag a piece to move it; tap it to turn it. Sizes come from the component library. The clear space is yours to set: the Fire Code, the propane supplier and the crane's swing all have a say on a real site.</p>`;
  });
}

// ---------------------------------------------------------------- 14. the schedule, played
function music(el) {
  const rs = acts().filter(a => a.start && a.finish).sort((a, b) => a.start.localeCompare(b.start)); if (!rs.length) { el.innerHTML = `<p class="mut">No schedule in view.</p>`; return; }
  const t0 = Math.min(...rs.map(a => dnum(a.start))), t1 = Math.max(...rs.map(a => dnum(a.finish))) + 1, crews = [...new Set(rs.map(a => a.crew || "milestone"))];
  const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21], note = a => 57 + SCALE[(crews.indexOf(a.crew || "milestone") * 3) % SCALE.length] - (a.critical ? 12 : 0), PER = 0.22;   // a day is 0.22 s
  el.innerHTML = `<p class="row"><button class="btn main" data-play>Play the schedule</button><span class="small mut">${rs.length} activities, ${t1 - t0} days, about ${f0((t1 - t0) * PER)} seconds. Each crew has its note; the critical path is an octave down.</span></p>`;
  const { g, W, H } = canvas(el, 260); let ac = null, start = 0, nodes = [];
  const lane = a => crews.indexOf(a.crew || "milestone"), rowH = (H - 30) / Math.max(1, crews.length);
  const draw = now => { g.clearRect(0, 0, W, H); g.fillStyle = css("--soft"); g.fillRect(0, 0, W, H); const X = d => 10 + (d - t0) / (t1 - t0) * (W - 20);
    crews.forEach((c, i) => { g.fillStyle = css("--mut"); g.font = "11px sans-serif"; g.fillText(c, 12, 22 + i * rowH + rowH / 2); });
    rs.forEach(a => { const x0 = X(dnum(a.start)), x1 = X(dnum(a.finish) + 1), y = 14 + lane(a) * rowH, on = now != null && now >= dnum(a.start) && now <= dnum(a.finish) + 1;
      g.fillStyle = a.critical ? css("--pk") : css("--hv"); g.globalAlpha = on ? 1 : 0.35; g.fillRect(x0, y + rowH * 0.25, Math.max(3, x1 - x0 - 2), rowH * 0.5); g.globalAlpha = 1; });
    if (now != null) { g.strokeStyle = css("--ink"); g.beginPath(); g.moveTo(X(now), 0); g.lineTo(X(now), H); g.stroke(); } };
  draw(null);
  el.querySelector("[data-play]").onclick = e => {
    if (ac) { ac.close(); ac = null; e.target.textContent = "Play the schedule"; draw(null); return; }
    ac = new (window.AudioContext || window.webkitAudioContext)(); start = ac.currentTime + 0.1; e.target.textContent = "Stop"; const out = ac.createGain(); out.gain.value = 0.18; out.connect(ac.destination);
    nodes = rs.map(a => { const o = ac.createOscillator(), v = ac.createGain(), at = start + (dnum(a.start) - t0) * PER, len = Math.max(0.15, (dnum(a.finish) - dnum(a.start) + 1) * PER);
      o.type = a.critical ? "triangle" : "sine"; o.frequency.value = 440 * Math.pow(2, (note(a) - 69) / 12);
      v.gain.setValueAtTime(0, at); v.gain.linearRampToValueAtTime(0.5, at + 0.03); v.gain.setTargetAtTime(0.2, at + 0.05, 0.2); v.gain.setTargetAtTime(0, at + len - 0.05, 0.05);
      o.connect(v); v.connect(out); o.start(at); o.stop(at + len + 0.3); return o; });
    const me = ac; loop(el, () => { if (ac !== me) return; const now = t0 + (me.currentTime - start) / PER; draw(now); if (now > t1 + 1) { me.close(); ac = null; e.target.textContent = "Play the schedule"; draw(null); } });
  };
}

// ---------------------------------------------------------------- 15. the project's fingerprint
function fingerprint(el) {
  const recs = [...index.values()].filter(x => x.r.project && inProject(x.r));
  const apps = [...new Set(recs.map(x => x.app))].sort(), R = rng(hash(ctx.project)), size = Math.min(560, el.clientWidth || 560);
  el.innerHTML = `<p class="row"><button class="btn" data-png>Save it</button><span class="small mut">${recs.length} records in ${apps.length} apps. The same records always make the same picture; change one and it changes.</span></p>`;
  const { c, g, W, H } = canvas(el, size), cx = W / 2, cy = H / 2, rMax = Math.min(W, H) / 2 - 14;
  const tone = r => { const s = String(r.status || r.stage || ""); return /Closed|Done|Met|Approved|Issued|Answered|Validated|Set|Resolved/.test(s) ? css("--s2") : /Open|Not met|Late|Overdue/.test(s) ? css("--pk") : css("--hv"); };
  const where = new Map();
  loop(el, t => { const k = Math.min(1, t / 2.5);
    g.clearRect(0, 0, W, H); g.fillStyle = "#15171c"; g.fillRect(0, 0, W, H);
    apps.forEach((a, i) => { const ring = rMax * (0.25 + 0.75 * (i + 1) / apps.length), rs = recs.filter(x => x.app === a);
      g.strokeStyle = "rgba(255,255,255,.06)"; g.beginPath(); g.arc(cx, cy, ring, 0, Math.PI * 2); g.stroke();
      rs.forEach((x, j) => { const ang = (hash(x.r.id) % 3600) / 3600 * Math.PI * 2 + t * 0.02 * (i % 2 ? 1 : -1), px = cx + Math.cos(ang) * ring * k, py = cy + Math.sin(ang) * ring * k; where.set(x.r.id, [px, py]);
        g.fillStyle = tone(x.r); g.globalAlpha = 0.9; g.beginPath(); g.arc(px, py, 1.6 + (hash(x.r.id) % 3), 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; }); });
    g.globalAlpha = 0.16 * k; g.strokeStyle = css("--hv");
    for (const x of recs) { const a = where.get(x.r.id); if (!a) continue; for (const id of [].concat(x.r.links ? String(x.r.links).split(/,\s*/) : [])) { const b = where.get(id); if (!b) continue; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(cx, cy, b[0], b[1]); g.stroke(); } }
    g.globalAlpha = 1; g.fillStyle = "#fff"; g.font = "600 13px sans-serif"; g.textAlign = "center"; g.fillText((db.projects.find(p => p.id === ctx.project) || { title: ctx.project === "ALL" ? "Every portfolio" : (db.portfolios.find(p => p.id === ctx.project) || {}).title || "" }).title, cx, cy + 4); g.textAlign = "left";
  });
  void R;
  el.querySelector("[data-png]").onclick = () => { const a = document.createElement("a"); a.href = c.toDataURL("image/png"); a.download = `taskiap-fingerprint-${ctx.project}.png`; a.click(); };
}

export const SIMS = [
  { id: "montecarlo", tier: "Odd", title: "The finish, two thousand ways", blurb: "Every activity a little longer or shorter, two thousand times over: the dates the job really finishes on.", run: montecarlo },
  { id: "gate", tier: "Odd", title: "Trucks at the gate", blurb: "Deliveries arriving at random and one gate to take them: watch the queue grow on the road.", run: gate },
  { id: "layout", tier: "Odd", title: "Fit it on the pad", blurb: "Drag the trailers, the tank and the stair around the pad until everything clears everything else.", run: layout },
  { id: "music", tier: "Odd", title: "The schedule, played", blurb: "Each activity a note for as long as it runs: listen to the build.", run: music },
  { id: "fingerprint", tier: "Odd", title: "The project's fingerprint", blurb: "Every record in view as a point on a ring, every link a thread: a picture only this project makes.", run: fingerprint },
];
export { esc, f1, titleOf, appOf };
