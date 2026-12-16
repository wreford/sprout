// The lab's beautiful ones: the project's own records, drawn so they move. Every picture here is made from the data in
// view, each time, and stops drawing when it leaves the page.
import { db, ctx, inProject, viewIds, index, linksOf, titleOf, appOf, isPortfolio } from "./core.js";
import { css, f0, canvas, loop, rng, hash } from "./lab.js";
import { placed, item as libItem } from "./library.js";
import { earthworks, civilState } from "./civil.js";
import * as D from "./data.js";

const GROUP_COLOUR = { "Overview": "#3ad7ea", "Model": "#ff4fa8", "Shared by the portfolio": "#9b8cff", "Scope and plan": "#3ecf7a", "Design and engineering": "#f0b429", "Delivery": "#5bc0eb", "Commercial": "#ff7a59", "Safety and quality": "#ff6b66", "Knowledge": "#c3a6ff", "Relationships": "#a4abb6", "Experimental": "#e6e6e6" };

// ---------------------------------------------------------------- 16. the records as a constellation
function constellation(el) {
  const all = [...index.values()].filter(x => x.r.project && inProject(x.r)), deg = new Map(all.map(x => [x.r.id, linksOf(x.r).length]));
  const keep = all.sort((a, b) => deg.get(b.r.id) - deg.get(a.r.id)).slice(0, 260), ids = new Set(keep.map(x => x.r.id)), R = rng(hash(ctx.project) || 3);
  const { c, g, W, H } = canvas(el, Math.min(620, Math.max(420, el.clientWidth * 0.7)));
  const nodes = keep.map(x => ({ id: x.r.id, r: x.r, app: appOf(x.r.id), x: W / 2 + (R() - 0.5) * W * 0.8, y: H / 2 + (R() - 0.5) * H * 0.8, vx: 0, vy: 0 })), at = new Map(nodes.map(n => [n.id, n]));
  const edges = []; for (const n of nodes) for (const id of linksOf(n.r)) if (ids.has(id) && n.id < id) edges.push([n, at.get(id)]);
  let hover = null;
  c.onpointermove = e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height; hover = nodes.find(n => (n.x - x) ** 2 + (n.y - y) ** 2 < 64) || null; c.style.cursor = hover ? "pointer" : ""; };
  c.onclick = () => { if (hover && hover.app) location.hash = `#/${hover.app.id}/${hover.id}`; };
  loop(el, (t, dt) => {
    const K = Math.sqrt(W * H / Math.max(1, nodes.length)) * 0.55, heat = Math.max(0.15, 1 - t / 12);   // the natural spacing, and a calm that settles over ten seconds
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < nodes.length; i++) { const a = nodes[i]; for (let j = i + 1; j < nodes.length; j++) { const b = nodes[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy + 1; if (d2 > 9 * K * K) continue; const f = K * K / d2 * 0.05; a.vx += dx * f; a.vy += dy * f; b.vx -= dx * f; b.vy -= dy * f; } }
      for (const [a, b] of edges) { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, f = (d - K * 0.8) / d * 0.04; a.vx += dx * f; a.vy += dy * f; b.vx -= dx * f; b.vy -= dy * f; }
      for (const n of nodes) { n.vx += (W / 2 - n.x) * 0.004; n.vy += (H / 2 - n.y) * 0.004; n.vx *= 0.8; n.vy *= 0.8; const sp = Math.hypot(n.vx, n.vy), mx = 6 * heat; if (sp > mx) { n.vx *= mx / sp; n.vy *= mx / sp; }
        n.x = Math.max(8, Math.min(W - 8, n.x + n.vx)); n.y = Math.max(8, Math.min(H - 8, n.y + n.vy)); } }
    g.fillStyle = "#101216"; g.fillRect(0, 0, W, H);
    g.lineWidth = 1; for (const [a, b] of edges) { const lit = hover && (a === hover || b === hover); g.strokeStyle = lit ? "rgba(58,215,234,.9)" : "rgba(255,255,255,.07)"; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
    for (const n of nodes) { const col = GROUP_COLOUR[n.app ? n.app.group : ""] || "#888", r = 1.8 + Math.sqrt(deg.get(n.id)) * 1.1, tw = 0.75 + 0.25 * Math.sin(t * 2 + hash(n.id) % 7);
      g.fillStyle = col; g.globalAlpha = tw; g.beginPath(); g.arc(n.x, n.y, r, 0, Math.PI * 2); g.fill(); g.globalAlpha = 0.12; g.beginPath(); g.arc(n.x, n.y, r * 3, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; }
    if (hover) { g.font = "600 13px sans-serif"; const s = `${titleOf(hover.r)} · ${hover.app ? hover.app.name : ""}`, w = g.measureText(s).width + 14, x = Math.min(W - w - 4, hover.x + 10), y = Math.max(20, hover.y - 12);
      g.fillStyle = "rgba(16,18,22,.9)"; g.fillRect(x, y - 15, w, 22); g.fillStyle = "#fff"; g.fillText(s, x + 7, y); }
    void dt;
  });
  el.insertAdjacentHTML("beforeend", `<p class="labkey">${Object.entries(GROUP_COLOUR).filter(([g]) => nodes.some(n => n.app && n.app.group === g)).map(([g, col]) => `<span><i style="background:${col}"></i>${g}</span>`).join("")}</p><p class="small mut">The ${nodes.length} best-linked records in view, each pulled towards what it links to and pushed from everything else. Clusters are the work that hangs together; a lone star is a record nothing points at. Point at one to name it; click to open it.</p>`);
}

// ---------------------------------------------------------------- 17. the risk landscape
function landscape(el) {
  const rs = db.risks.filter(inProject).filter(r => r.status !== "Closed"); if (!rs.length) { el.innerHTML = `<p class="mut">No open risks in view.</p>`; return; }
  const N = 44, hgt = Array.from({ length: N }, () => new Float32Array(N)), mx = Math.max(...rs.map(r => r.cost * r.p / 5)) || 1;
  for (const r of rs) { const cx = (r.p - 0.5) / 5 * N, cz = (r.i - 0.5) / 5 * N, a = r.cost * r.p / 5 / mx, s = 3.4 + (hash(r.id) % 10) / 8;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) hgt[i][j] += a * Math.exp(-((i - cx) ** 2 + (j - cz) ** 2) / (2 * s * s)); }
  const top = Math.max(...hgt.map(row => Math.max(...row))) || 1;
  const { g, W, H } = canvas(el, Math.min(560, Math.max(380, el.clientWidth * 0.62)));
  const cellSeen = new Set(), peaks = rs.map(r => ({ r, x: (r.p - 0.5) / 5 * N, z: (r.i - 0.5) / 5 * N, e: r.cost * r.p / 5 })).sort((a, b) => b.e - a.e).filter(p => { const k = p.r.p + "," + p.r.i; return !cellSeen.has(k) && cellSeen.add(k); }).slice(0, 4);
  loop(el, t => {
    const ang = t * 0.12, ca = Math.cos(ang), sa = Math.sin(ang), sc = Math.min(W, H) / N * 0.78, lift = H * 0.42 / top;
    const P = (i, j, h) => { const x = i - N / 2, z = j - N / 2, rx = x * ca - z * sa, rz = x * sa + z * ca; return [W / 2 + rx * sc, H * 0.62 + rz * sc * 0.45 - h * lift]; };
    const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, "#14161b"); sky.addColorStop(1, "#22262e"); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    const order = [...Array(N).keys()]; const back = sa > 0;
    for (const ii of (ca > 0 ? order : order.slice().reverse())) { const i = ii; g.beginPath();
      for (let jj = 0; jj < N; jj++) { const j = back ? jj : N - 1 - jj, [x, y] = P(i, j, hgt[i][j]); jj ? g.lineTo(x, y) : g.moveTo(x, y); }
      const k = Math.max(...hgt[i]) / top; g.strokeStyle = `rgba(${Math.round(58 + 197 * k)},${Math.round(215 - 136 * k)},${Math.round(234 - 66 * k)},${0.35 + 0.5 * k})`; g.lineWidth = 1.2; g.stroke(); }
    for (let j = 0; j < N; j += 2) { g.beginPath(); for (let i = 0; i < N; i++) { const [x, y] = P(i, j, hgt[i][j]); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.strokeStyle = "rgba(255,255,255,.05)"; g.stroke(); }
    g.font = "600 12px sans-serif"; g.textAlign = "center";
    for (const [n, p] of peaks.entries()) { const i = Math.max(0, Math.min(N - 1, Math.round(p.x))), j = Math.max(0, Math.min(N - 1, Math.round(p.z))), [x, y] = P(i, j, hgt[i][j]);
      g.strokeStyle = "rgba(255,255,255,.5)"; const up = 26 + n * 18; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - up); g.stroke(); g.fillStyle = "#fff"; const s = p.r.title.length > 28 ? p.r.title.slice(0, 27) + "…" : p.r.title; g.fillText(s, x, y - up - 6); }
    g.textAlign = "left"; g.fillStyle = "rgba(255,255,255,.5)"; g.font = "11px sans-serif"; g.fillText("likelihood and impact across the ground, exposure up", 12, H - 12);
  });
  el.insertAdjacentHTML("beforeend", `<p class="small mut">Each open risk in view is a hill where its likelihood and impact put it, as high as its exposure (cost × likelihood). Risks near each other merge into ranges. The tallest are named. It's the heat map on the Risks page, given a third dimension and a slow turn.</p>`);
}

// ---------------------------------------------------------------- 18. rain on the pad
function rain(el) {
  const s = { after: false };
  el.innerHTML = `<p class="row"><button class="btn" data-sw>Show the finished pad</button><span class="small mut">The ground from Civil: quantities' survey grid. Rain falls, runs downhill, and pools where the ground is lowest.</span></p>`;
  const S = civilState(), e = earthworks(), n = S.existing.length, m = S.existing[0].length, N = 90;
  const ground = after => { const h = Array.from({ length: N }, () => new Float32Array(N));
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const u = i / (N - 1) * (n - 1), v = j / (N - 1) * (m - 1), i0 = Math.min(n - 2, Math.floor(u)), j0 = Math.min(m - 2, Math.floor(v)), fu = u - i0, fv = v - j0;
      const z = (a, b) => after ? e.fin(a, b) : S.existing[a][b];
      h[i][j] = z(i0, j0) * (1 - fu) * (1 - fv) + z(i0 + 1, j0) * fu * (1 - fv) + z(i0, j0 + 1) * (1 - fu) * fv + z(i0 + 1, j0 + 1) * fu * fv + (after ? 0 : (Math.sin(i * 0.23 + 1) * Math.cos(j * 0.19) + Math.sin((i + j) * 0.11)) * 0.015); }
    return h; };
  let h = ground(false), water = Array.from({ length: N }, () => new Float32Array(N)), drops = [];
  const { g, W, H } = canvas(el, Math.min(480, Math.round((el.clientWidth || 480) * 0.75))), sz = Math.min(W, H), cs = sz / N, ox = (W - sz) / 2;
  let lo = 0, hi = 1, img = null;
  const shade = () => { lo = Math.min(...h.map(r => Math.min(...r))); hi = Math.max(...h.map(r => Math.max(...r))); const off = document.createElement("canvas"); off.width = N; off.height = N; const o = off.getContext("2d"), d = o.createImageData(N, N);
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const k = (h[i][j] - lo) / (hi - lo || 1), sx = i < N - 1 ? h[i + 1][j] - h[i][j] : 0, sy = j < N - 1 ? h[i][j + 1] - h[i][j] : 0, l = Math.max(0, Math.min(1, 0.6 - (sx + sy) * 40)), p = (j * N + i) * 4;
      const band = 1;
      d.data[p] = (70 + 150 * k) * (0.55 + l * 0.7) * band; d.data[p + 1] = (78 + 120 * k) * (0.55 + l * 0.7) * band; d.data[p + 2] = (70 + 70 * k) * (0.55 + l * 0.7) * band; d.data[p + 3] = 255; }
    o.putImageData(d, 0, 0); img = off; };
  shade();
  el.querySelector("[data-sw]").onclick = ev => { s.after = !s.after; h = ground(s.after); water = Array.from({ length: N }, () => new Float32Array(N)); drops = []; shade(); ev.target.textContent = s.after ? "Show the ground as it is" : "Show the finished pad"; };
  const R = rng(11);
  loop(el, () => {
    for (let k = 0; k < 14; k++) drops.push({ x: R() * (N - 1), y: R() * (N - 1), vx: 0, vy: 0, life: 0 });
    for (const d of drops) { const i = Math.max(1, Math.min(N - 2, Math.round(d.x))), j = Math.max(1, Math.min(N - 2, Math.round(d.y)));
      const gx = (h[i + 1][j] + water[i + 1][j]) - (h[i - 1][j] + water[i - 1][j]), gy = (h[i][j + 1] + water[i][j + 1]) - (h[i][j - 1] + water[i][j - 1]);
      d.vx = d.vx * 0.9 - gx * 60; d.vy = d.vy * 0.9 - gy * 60; const sp = Math.hypot(d.vx, d.vy); if (sp > 0.9) { d.vx *= 0.9 / sp; d.vy *= 0.9 / sp; }
      d.x += d.vx; d.y += d.vy; d.life++;
      // the hoarding holds it in: water that reaches the edge stops there and pools against it
      if (d.x < 1 || d.y < 1 || d.x > N - 2 || d.y > N - 2) { d.x = Math.max(1, Math.min(N - 2, d.x)); d.y = Math.max(1, Math.min(N - 2, d.y)); d.vx *= 0.2; d.vy *= 0.2; d.edge = (d.edge || 0) + 1; }
      if (sp < 0.02 && d.life > 6 || d.edge > 3 || d.life > 400) { d.dead = true; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) water[i + a][j + b] += 0.0022 * (a || b ? 0.5 : 1); } }
    drops = drops.filter(d => !d.dead).slice(-2500);
    for (let i = 1; i < N - 1; i++) for (let j = 1; j < N - 1; j++) water[i][j] *= 0.9995;
    g.fillStyle = css("--soft"); g.fillRect(0, 0, W, H); g.imageSmoothingEnabled = true; g.save(); g.translate(ox + sz, 0); g.rotate(Math.PI / 2); g.drawImage(img, 0, 0, sz, sz); g.restore();
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const w = water[i][j]; if (w < 0.0005) continue; g.fillStyle = `rgba(40,190,225,${Math.min(0.9, 0.25 + w * 120)})`; g.fillRect(ox + (N - 1 - j) * cs, i * cs, cs + 0.5, cs + 0.5); }
    g.fillStyle = "rgba(200,240,255,.85)"; for (const d of drops) g.fillRect(ox + (N - 1 - d.y) * cs, d.x * cs, 1.4, 1.4);
  });
  el.insertAdjacentHTML("beforeend", `<p class="small mut">Change a survey level in Civil: quantities and the ground here changes with it. The finished pad falls ${civilState().slope}% to one corner on purpose: that's where the water is meant to go, and where Civil: water puts the sediment trap.</p>`);
}

// ---------------------------------------------------------------- 19. the portfolio as a city
function city(el) {
  const ids = viewIds(), ps = db.projects.filter(p => ids.has(p.id) || ctx.project === "ALL" || isPortfolio(ctx.project) && p.portfolio === ctx.project);
  const list = (ps.length > 1 ? ps : db.projects.filter(p => p.portfolio === (db.projects.find(x => x.id === ctx.project) || {}).portfolio)).slice(0, 30);
  if (!list.length) { el.innerHTML = `<p class="mut">No projects in view.</p>`; return; }
  const { c, g, W, H } = canvas(el, Math.min(560, Math.max(400, el.clientWidth * 0.65))), cols = Math.ceil(Math.sqrt(list.length)), mxB = Math.max(...list.map(p => p.budget || 1));
  const blds = list.map((p, k) => ({ p, gx: k % cols, gz: Math.floor(k / cols), h: 0.25 + 0.75 * Math.sqrt((p.budget || 1) / mxB), risk: db.risks.filter(r => r.project === p.id && r.status !== "Closed").reduce((t, r) => t + r.cost * r.p / 5, 0) / Math.max(1, p.budget), win: (D.headcount[p.id] || []).reduce((a, b) => Math.max(a, b), 0), seed: hash(p.id) }));
  let hover = null; const at = []; c.onpointermove = e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height; hover = at.find(b => x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1) || null; };
  c.onclick = () => { if (hover) location.hash = "#/portfolio"; };
  loop(el, t => {
    const day = (Math.sin(t * 0.15) + 1) / 2, sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, `rgb(${Math.round(16 + 120 * day)},${Math.round(18 + 150 * day)},${Math.round(28 + 190 * day)})`); sky.addColorStop(1, `rgb(${Math.round(40 + 190 * day)},${Math.round(30 + 160 * day)},${Math.round(60 + 150 * day)})`);
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    const cell = Math.min(W / (cols + 1.5), H / (cols + 2.5)) * 0.9, cx = W / 2, cy = H * 0.42, cs = Math.cos(Math.PI / 6), sn = Math.sin(Math.PI / 6);
    const iso = (x, z, y) => [cx + (x - z) * cs * cell, cy + (x + z) * sn * cell - y * cell];
    g.fillStyle = `rgba(0,0,0,${0.25 - 0.15 * day})`; const q = [iso(-0.6, -0.6, 0), iso(cols + 0.1, -0.6, 0), iso(cols + 0.1, cols + 0.1, 0), iso(-0.6, cols + 0.1, 0)]; g.beginPath(); q.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill();
    at.length = 0;
    for (const b of blds.slice().sort((a, c2) => (a.gx + a.gz) - (c2.gx + c2.gz))) { const x = b.gx, z = b.gz, w = 0.62, hh = b.h * 3.2 * Math.min(1, t / 1.6);
      const hot = Math.min(1, b.risk * 40), base = [80 + 150 * hot, 200 - 120 * hot, 220 - 60 * hot].map(Math.round);
      const face = (pts, k) => { g.fillStyle = `rgb(${base.map(v => Math.round(v * k)).join(",")})`; g.beginPath(); pts.forEach(([px, py], i) => i ? g.lineTo(px, py) : g.moveTo(px, py)); g.closePath(); g.fill(); };
      const A = iso(x, z, 0), B = iso(x + w, z, 0), C = iso(x + w, z + w, 0), Dd = iso(x, z + w, 0), A2 = iso(x, z, hh), B2 = iso(x + w, z, hh), C2 = iso(x + w, z + w, hh), D2 = iso(x, z + w, hh);
      face([B, C, C2, B2], 0.62 + 0.25 * day); face([Dd, C, C2, D2], 0.45 + 0.25 * day); face([A2, B2, C2, D2], 0.9 + 0.1 * day);
      const R = rng(b.seed), lit = Math.min(0.9, b.win / 300 + 0.15);
      for (let fl = 0.25; fl < hh - 0.1; fl += 0.22) for (let k = 0.08; k < w - 0.05; k += 0.14) { if (R() > lit + (1 - day) * 0.2) continue; const flick = Math.sin(t * 3 + R() * 50) > -0.9 ? 1 : 0.3;
        const [wx, wy] = iso(x + w, z + k + 0.03, fl); g.fillStyle = `rgba(255,${Math.round(220 - 60 * day)},140,${(0.25 + 0.7 * (1 - day)) * flick})`; g.fillRect(wx - 1, wy - 3, 3, 4); }
      const top = iso(x + w / 2, z + w / 2, hh); at.push({ b, x0: Math.min(A[0], Dd[0]) - 4, x1: Math.max(B[0], C[0]) + 4, y0: top[1] - 10, y1: C[1] });
      if (hover && hover.b === b) { g.fillStyle = "#fff"; g.font = "600 12px sans-serif"; g.textAlign = "center"; g.fillText(b.p.title, top[0], top[1] - 12); g.font = "11px sans-serif"; g.fillText(`$${f0(b.p.budget / 1e6)}M · ${b.win} people at the peak`, top[0], top[1] + 2); g.textAlign = "left"; } }
  });
  el.insertAdjacentHTML("beforeend", `<p class="small mut">Each project in view is a building: as tall as its budget allows (square-rooted, or the biggest job would leave the page), pinker the more of its budget is at risk, its windows lit by the most people it will have on site. Day turns to night and back. Point at one to name it.</p>`);
}

// ---------------------------------------------------------------- 20. the compound going up
const ORDER = ["Site", "Water", "Foundations", "Trailers", "Washrooms", "Access", "Services", "Safety"];
function timelapse(el) {
  const choices = [["assembly-standard-compound", "The standard site compound"], ["assembly-two-tower-campus", "Campus for a two-tower job"], ["assembly-office-stack", "Office stack, two storeys"]].filter(([id]) => libItem(id));
  if (!choices.length) { el.innerHTML = `<p class="mut">The library has no assemblies to build.</p>`; return; }
  let pick = choices[0][0];
  el.innerHTML = `<form class="cform labform"><label><span>Build</span><select data-k="a">${choices.map(([id, t]) => `<option value="${id}">${t}</option>`).join("")}</select></label></form>`;
  const { g, W, H } = canvas(el, Math.min(560, Math.max(380, el.clientWidth * 0.62)));
  let pieces = [], t0 = 0, bounds;
  const setup = (now = 0) => { const all = placed(pick).map((p, k) => ({ ...p, c: libItem(p.id), k }));
    const rank = p => ORDER.indexOf((p.c && p.c.category) || "Site"); pieces = all.sort((a, b) => rank(a) - rank(b) || a.at[1] - b.at[1] || a.k - b.k);
    const xs = pieces.flatMap(p => [p.at[0], p.at[0] + p.size[0]]), zs = pieces.flatMap(p => [p.at[2], p.at[2] + p.size[2]]); bounds = { x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) }; t0 = now; };
  setup();
  el.querySelector("select").onchange = e => { pick = e.target.value; setup(performance.now() / 1000); };
  const shadeHex = (hex, k) => { const n = parseInt(String(hex || "#999").slice(1), 16); return `rgb(${Math.round(((n >> 16) & 255) * k)},${Math.round(((n >> 8) & 255) * k)},${Math.round((n & 255) * k)})`; };
  loop(el, now => {
    const span = Math.max(bounds.x1 - bounds.x0, bounds.z1 - bounds.z0), sc = Math.min(W / (1.85 * span), 0.62 * H / span), cs = Math.cos(Math.PI / 6), sn = Math.sin(Math.PI / 6), mx = (bounds.x0 + bounds.x1) / 2, mz = (bounds.z0 + bounds.z1) / 2;
    const iso = (x, y, z) => [W / 2 + ((x - mx) - (z - mz)) * cs * sc, H * 0.5 + ((x - mx) + (z - mz)) * sn * sc - y * sc];
    const el_ = (performance.now() / 1000 - t0), per = 9 / pieces.length, shown = el_ / per, cycle = pieces.length + 25;
    if (shown > cycle) t0 = performance.now() / 1000;
    const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, "#eef3f7"); sky.addColorStop(1, "#d6dde4"); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    const flat = p => p.at[1] <= 0 && p.size[1] <= 400 && p.size[0] * p.size[2] > 5e7;   // the pad: under everything, drawn first
    const order = pieces.map((p, k) => ({ p, k })).filter(o => o.k < shown).sort((a, b) => flat(b.p) - flat(a.p) || (a.p.at[0] + a.p.size[0] / 2 + a.p.at[2] + a.p.size[2] / 2) - (b.p.at[0] + b.p.size[0] / 2 + b.p.at[2] + b.p.size[2] / 2) || a.p.at[1] - b.p.at[1]);
    for (const { p, k } of order) { const age = Math.min(1, (shown - k) / 3), drop = (1 - age) ** 3 * 9000, [x, y0, z] = p.at, y = y0 + drop, [w, h, d] = p.size, col = p.c && p.c.colour;
      const face = (pts, kk) => { g.fillStyle = shadeHex(col, kk); g.globalAlpha = Math.min(1, age * 1.5); g.beginPath(); pts.forEach(([px, py], i) => i ? g.lineTo(px, py) : g.moveTo(px, py)); g.closePath(); g.fill(); g.globalAlpha = 1; };
      face([iso(x + w, y, z), iso(x + w, y, z + d), iso(x + w, y + h, z + d), iso(x + w, y + h, z)], 0.78);
      face([iso(x, y, z + d), iso(x + w, y, z + d), iso(x + w, y + h, z + d), iso(x, y + h, z + d)], 0.62);
      face([iso(x, y + h, z), iso(x + w, y + h, z), iso(x + w, y + h, z + d), iso(x, y + h, z + d)], 1); }
    const k = Math.min(pieces.length, Math.floor(shown)), last = pieces[Math.max(0, k - 1)];
    g.fillStyle = "#1c1f24"; g.font = "600 13px sans-serif"; g.fillText(k >= pieces.length ? `Built: ${pieces.length} pieces` : `${k} of ${pieces.length}: ${last && last.c ? last.c.title : ""}`, 14, 22);
  });
  el.insertAdjacentHTML("beforeend", `<p class="small mut">The component library's assembly, set piece by piece in the order a site goes: the pad and the silt fence, the cribbing, the trailers, the washrooms, the stairs and ramp, the services. Change a quantity in the library and this builds what you changed.</p>`);
}

export const ART = [
  { id: "constellation", tier: "Beautiful", title: "The records as a constellation", blurb: "Every record in view a star, every link a line, pulled into the shape the project really has.", run: constellation },
  { id: "landscape", tier: "Beautiful", title: "The risk landscape", blurb: "Open risks as hills on a slowly turning ground: likelihood and impact across, exposure up.", run: landscape },
  { id: "rain", tier: "Beautiful", title: "Rain on the pad", blurb: "Rain on the surveyed ground, running downhill and pooling, then on the finished pad.", run: rain },
  { id: "city", tier: "Beautiful", title: "The portfolio as a city", blurb: "Each project a building, its budget its height, its risk its colour, its people its lights, from day to night.", run: city },
  { id: "timelapse", tier: "Beautiful", title: "The compound going up", blurb: "The standard site compound from the library, built piece by piece in the order a site goes up.", run: timelapse },
];
