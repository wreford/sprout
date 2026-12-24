// The Lab's shared voxel base (decision 152): a block of ground as cells, the groundwater through it, something carried
// and spread by that water, totals over a threshold, and an isometric cutaway on a canvas. The plume simulator is the
// first user; dewatering, noise and heat can reuse it. Plain JavaScript and typed arrays, no library.
// Axes: i east (x), j north (y), k up (z). Metres, days, cubic metres per day.

// ---- the grid
export function grid({ nx, ny, nz, size: [dx, dy, dz], origin: [x0, y0, z0] = [0, 0, 0] }) {
  const n = nx * ny * nz;
  return { nx, ny, nz, dx, dy, dz, x0, y0, z0, n, layer: new Uint8Array(n), layers: [] };
}
export const index = (g, i, j, k) => i + g.nx * (j + g.ny * k);
export const place = (g, c) => [c % g.nx, Math.floor(c / g.nx) % g.ny, Math.floor(c / (g.nx * g.ny))];
export const centre = (g, i, j, k) => [g.x0 + (i + .5) * g.dx, g.y0 + (j + .5) * g.dy, g.z0 + (k + .5) * g.dz];
// the six neighbours, east, west, north, south, up, down: a cell's index, or -1 off the grid
export const SIDES = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
export function neighbour(g, c, side) {
  const [i, j, k] = place(g, c), [a, b, d] = SIDES[side], I = i + a, J = j + b, K = k + d;
  return I < 0 || J < 0 || K < 0 || I >= g.nx || J >= g.ny || K >= g.nz ? -1 : index(g, I, J, K);
}
// layers by depth, top first: { name, conductivity (m/day), porosity, colour: { stylized, blueprint }, bottom: z or (x, y) => z }.
// A cell takes the first layer whose bottom is below its centre; the last layer takes the rest.
export function setLayers(g, layers) {
  g.layers = layers;
  for (let j = 0; j < g.ny; j++) for (let i = 0; i < g.nx; i++) {
    const [x, y] = centre(g, i, j, 0), bottoms = layers.map(l => typeof l.bottom === 'function' ? l.bottom(x, y) : l.bottom);
    for (let k = 0; k < g.nz; k++) { const z = g.z0 + (k + .5) * g.dz, found = bottoms.findIndex(b => z > b); g.layer[index(g, i, j, k)] = found < 0 ? layers.length - 1 : found; }
  }
  return g;
}

// ---- groundwater: steady heads in plan (Dupuit: the flow is level and the head is the same down a column), then the
// flow across every cell face. conductivity: per cell (m/day; 0 for dry ground or a wall). fixed: per column, the head
// held there (NaN where it is free). pump: per column, m³/day taken out by a well.
export function flow(g, { conductivity, fixed, pump }) {
  const { nx, ny, nz, dx, dy, dz, n } = g, columns = nx * ny, T = new Float64Array(columns), head = new Float64Array(columns);
  for (let c = 0; c < n; c++) T[c % columns] += conductivity[c] * dz;
  const held = [...fixed].filter(v => !Number.isNaN(v)), start = held.reduce((s, v) => s + v, 0) / (held.length || 1);
  for (let c = 0; c < columns; c++) head[c] = Number.isNaN(fixed[c]) ? start : fixed[c];
  // each column's conductance to its east and north neighbours (a harmonic mean: none where either passes no water)
  const mean = (a, b) => a > 0 && b > 0 ? 2 * a * b / (a + b) : 0, east = new Float64Array(columns), north = new Float64Array(columns);
  for (let c = 0; c < columns; c++) { if (c % nx < nx - 1) east[c] = mean(T[c], T[c + 1]) * dy / dx; if (c < columns - nx) north[c] = mean(T[c], T[c + nx]) * dx / dy; }
  const omega = 2 / (1 + Math.sin(Math.PI / Math.max(nx, ny)));   // over-relaxed Gauss-Seidel, to a hundred-thousandth of a millimetre
  for (let sweep = 0, change = 1; sweep < 20000 && change > 1e-8; sweep++) {
    change = 0;
    for (let c = 0; c < columns; c++) {
      if (!Number.isNaN(fixed[c]) || !T[c]) continue;
      const i = c % nx, w = i ? east[c - 1] : 0, s = c >= nx ? north[c - nx] : 0, weight = east[c] + w + north[c] + s;
      if (!weight) continue;
      const sum = (east[c] ? east[c] * head[c + 1] : 0) + (w ? w * head[c - 1] : 0) + (north[c] ? north[c] * head[c + nx] : 0) + (s ? s * head[c - nx] : 0);
      const step = omega * ((sum - pump[c]) / weight - head[c]); head[c] += step; change = Math.max(change, Math.abs(step));
    }
  }
  // each column's flow across a face, shared among its layers by each layer's conductance across that face (none where
  // either cell holds no water); qx to the east, qy to the north
  const qx = new Float64Array(n), qy = new Float64Array(n), edge = new Float64Array(n), well = new Float64Array(n);
  const share = (q, c, e, axis) => { let total = 0; for (let k = 0; k < nz; k++) total += mean(conductivity[c + k * columns], conductivity[e + k * columns]);
    if (total) for (let k = 0; k < nz; k++) axis[c + k * columns] = q * mean(conductivity[c + k * columns], conductivity[e + k * columns]) / total; };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const c = i + nx * j;
    if (east[c]) share(east[c] * (head[c] - head[c + 1]), c, c + 1, qx);
    if (north[c]) share(north[c] * (head[c] - head[c + nx]), c, c + nx, qy);
    for (let k = 0; k < nz; k++) if (T[c]) well[c + k * columns] = pump[c] * conductivity[c + k * columns] * dz / T[c];
  }
  // a held column passes water to or from beyond the grid: what flows in and is not pumped leaves across the edge
  for (let c = 0; c < n; c++) { const i = c % nx, j = Math.floor(c / nx) % ny; if (Number.isNaN(fixed[c % columns])) continue;
    edge[c] = (i ? qx[c - 1] : 0) - qx[c] + (j ? qy[c - nx] : 0) - qy[c] - well[c]; }
  return { head, qx, qy, edge, well, transmissivity: T };
}

// ---- carrying a tracer (mass per cell) with that flow: upwind advection and dispersion (along the flow, across it and
// up and down, each a dispersivity in metres), slowed by retardation and broken down at a half-life (days). A held store
// (mass that does not move, such as fuel caught in the soil) can feed it: a share of what is held is let go each day.
// The time step is ten days split in the fewest equal parts that no cell can give away more than it holds in: stable,
// never negative, the same answer however the run is split into tens of days. What leaves is kept in a ledger.
export function transport(g, f, { porosity, retardation = 1, along = 0, across = 0, vertical = 0, halfLife = Infinity, release = 0 }) {
  const { n, nx, ny, nz, dx, dy, dz } = g, columns = nx * ny, volume = dx * dy * dz;
  const store = new Float64Array(n), gx = new Float64Array(n), gy = new Float64Array(n), gz = new Float64Array(n), rate = new Float64Array(n);
  const speed = new Float64Array(n), vx = new Float64Array(n), vy = new Float64Array(n);
  for (let c = 0; c < n; c++) {
    const i = c % nx, j = Math.floor(c / nx) % ny, wet = porosity[c] || 1;
    store[c] = porosity[c] * volume * retardation;
    vx[c] = Math.abs(f.qx[c] + (i ? f.qx[c - 1] : 0)) / 2 / (dy * dz * wet);
    vy[c] = Math.abs(f.qy[c] + (j ? f.qy[c - nx] : 0)) / 2 / (dx * dz * wet);
    speed[c] = Math.hypot(vx[c], vy[c]);
  }
  // a face's dispersive conductance (m³/day): along x |flow| / distance, plus across x the slower cell's speed along the
  // face x the wet area / distance; up and down, vertical x the slower speed. None into dry ground or a wall.
  for (let c = 0; c < n; c++) {
    const i = c % nx, j = Math.floor(c / nx) % ny, k = Math.floor(c / columns), wet = e => (porosity[c] + porosity[e]) / 2;
    if (i < nx - 1) gx[c] = along * Math.abs(f.qx[c]) / dx + across * Math.min(vy[c], vy[c + 1]) * wet(c + 1) * dy * dz / dx;
    if (j < ny - 1) gy[c] = along * Math.abs(f.qy[c]) / dy + across * Math.min(vx[c], vx[c + nx]) * wet(c + nx) * dx * dz / dy;
    if (k < nz - 1) gz[c] = vertical * Math.min(speed[c], speed[c + columns]) * wet(c + columns) * dx * dy / dz;
  }
  // what each cell can give away in a day: its outflows, every face's dispersion, the edge and the wells
  for (let c = 0; c < n; c++) {
    const i = c % nx, j = Math.floor(c / nx) % ny, k = Math.floor(c / columns);
    rate[c] += Math.max(0, f.qx[c]) + Math.max(0, f.qy[c]) + gx[c] + gy[c] + gz[c] + Math.max(0, f.edge[c]) + f.well[c];
    if (i) rate[c] += Math.max(0, -f.qx[c - 1]) + gx[c - 1];
    if (j) rate[c] += Math.max(0, -f.qy[c - nx]) + gy[c - nx];
    if (k) rate[c] += gz[c - columns];
  }
  let limit = Infinity; for (let c = 0; c < n; c++) if (rate[c] > 0 && store[c] > 0) limit = Math.min(limit, store[c] / rate[c]);
  let parts = 2; while (10 / parts > .9 * limit) parts++;   // ten days in equal steps
  const dt = 10 / parts;
  const leaving = []; for (let c = 0; c < n; c++) if (f.edge[c] > 0 || f.well[c] > 0) leaving.push(c);
  // rows (a j and a k) that hold nothing are skipped: a row is worked when it, the row north of it or the row above holds mass
  const conc = new Float64Array(n), next = new Float64Array(n), rows = ny * nz, full = new Uint8Array(rows), work = new Uint8Array(rows);
  const mark = mass => { full.fill(0); for (let c = 0; c < n; c++) if (mass[c]) full[Math.floor(c / nx)] = 1 };
  function step(mass, held, t, ledger) {
    if (held && release) { const go = 1 - Math.exp(-release * t); for (const c of sources) { const m = held[c] * go; held[c] -= m; mass[c] += m; full[Math.floor(c / nx)] = 1 } }
    for (let r = 0; r < rows; r++) { const j = r % ny, k = Math.floor(r / ny); work[r] = full[r] || j < ny - 1 && full[r + 1] || k < nz - 1 && full[r + ny] ? 1 : 0;
      if (full[r]) for (let c = r * nx; c < r * nx + nx; c++) conc[c] = mass[c] / (store[c] || 1); }
    next.set(mass);
    for (let r = 0; r < rows; r++) { if (!work[r]) continue; const j = r % ny, k = Math.floor(r / ny);
      for (let i = 0; i < nx; i++) { const c = i + nx * r, a = conc[c];
        if (i < nx - 1) { const b = conc[c + 1]; if (a || b) { const q = f.qx[c], move = t * ((q > 0 ? q * a : q * b) + gx[c] * (a - b)); next[c] -= move; next[c + 1] += move; } }
        if (j < ny - 1) { const b = conc[c + nx]; if (a || b) { const q = f.qy[c], move = t * ((q > 0 ? q * a : q * b) + gy[c] * (a - b)); next[c] -= move; next[c + nx] += move; } }
        if (k < nz - 1) { const b = conc[c + columns]; if (a || b) { const move = t * gz[c] * (a - b); next[c] -= move; next[c + columns] += move; } }
      } }
    for (const c of leaving) { if (!conc[c]) continue; const out = t * Math.max(0, f.edge[c]) * conc[c], pumped = t * f.well[c] * conc[c];
      next[c] -= out + pumped; ledger.out += out; ledger.pumped += pumped; }
    const kept = halfLife === Infinity ? 1 : Math.pow(.5, t / halfLife);
    // the rows worked and the rows they pass mass to: keep (never below zero), break down, and note which hold mass now
    for (let r = 0; r < rows; r++) { const j = r % ny, k = Math.floor(r / ny);
      if (!(work[r] || j && work[r - 1] || k && work[r - ny])) continue;
      let any = 0;
      for (let c = r * nx; c < r * nx + nx; c++) { const m = Math.max(0, next[c]), gone = m * (1 - kept); mass[c] = m - gone; ledger.decayed += gone; if (mass[c]) any = 1 }
      if (full[r] && !any) conc.fill(0, r * nx, r * nx + nx); full[r] = any; }
    if (held && kept < 1) for (const c of sources) { const gone = held[c] * (1 - kept); held[c] -= gone; ledger.decayed += gone; }
  }
  let sources = [];
  // move mass (per cell, changed in place) on by some days, fed by held (or null); ledger: { out, pumped, decayed } added
  // to. steps pauses after each step (so a page can breathe between them); carry goes straight through.
  function* steps(mass, held, days, ledger) {
    mark(mass); conc.fill(0); sources = []; if (held) for (let c = 0; c < n; c++) if (held[c]) sources.push(c);
    for (let left = days; left > 1e-9; left -= dt) { step(mass, held, Math.min(dt, left), ledger); yield }
  }
  return { dt, limit, steps, carry(mass, held, days, ledger = { out: 0, pumped: 0, decayed: 0 }) { for (const _ of steps(mass, held, days, ledger)); return ledger } };
}

// ---- totals: the cells over a threshold, their volume and what they hold
export function totals(g, values, threshold, only = () => true) {
  let cells = 0, held = 0;
  for (let c = 0; c < g.n; c++) if (values[c] > threshold && only(c)) { cells++; held += values[c]; }
  return { cells, volume: cells * g.dx * g.dy * g.dz, held };
}

// ---- the look: the site's model look (taskiap.look, decision 151: stylized or blueprint here) and the page's theme
export const LOOKS = ['stylized', 'blueprint'];
export function savedLook() { try { const l = localStorage.getItem('taskiap.look'); return l === 'blueprint' ? l : 'stylized' } catch (e) { return 'stylized' } }
export function saveLook(look) { try { localStorage.setItem('taskiap.look', look) } catch (e) {} }
const BLUEPRINT = { ground: '#0c3157', line: '#d6e8ff', soft: 'rgba(214,232,255,.38)', water: '#8fd3ff' };
const STYLIZED = { soft: 'rgba(38,32,24,.26)', edge: 'rgba(24,22,20,.62)', water: '#2b7bd3' };
// the kit's tokens a drawing needs, read from the page (so dark and light follow the theme)
export function kit(el) {
  const s = getComputedStyle(el), v = name => s.getPropertyValue(name).trim();
  return { ink: v('--ink'), mut: v('--mut'), line: v('--line'), panel: v('--panel'), act: v('--act'), small: v('--fs-1') + ' ' + v('--sans'), text: v('--fs-2') + ' ' + v('--sans') };
}
export const lookColours = look => look === 'blueprint' ? BLUEPRINT : STYLIZED;

// ---- a canvas that sizes itself to its box, redraws only when told something changed, and not while off screen
export function painter(canvas, draw) {
  let dirty = true, seen = true, queued = false;
  const frame = () => { queued = false; if (!dirty || !seen) return; dirty = false;
    const ratio = Math.min(devicePixelRatio || 1, 2), w = Math.max(1, Math.round(canvas.clientWidth * ratio)), h = Math.max(1, Math.round(canvas.clientHeight * ratio));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
    draw(canvas.getContext('2d'), w, h, ratio); };
  const ask = () => { dirty = true; if (seen && !queued) { queued = true; requestAnimationFrame(frame) } };
  new ResizeObserver(ask).observe(canvas);
  new IntersectionObserver(e => { seen = e.some(x => x.isIntersecting); if (seen && dirty) { dirty = false; ask() } }).observe(canvas);
  return ask;
}

// ---- drawing: an isometric block seen from the south-east, its front corner cut away to the column cut.i and the row
// cut.j (cells i >= cut.i and j < cut.j are lifted out). Only faces that show are drawn: the top, the two outer sides,
// the two faces of the cut and, inside the cut, the blocks options.block names (each block's top, south and east face
// where no other block covers it). Faces of one colour along a row are drawn as one.
// options: look, cut {i, j}, exaggerate (vertical), face(c), top(c) and block(c) a colour or null, level (a z to draw as the
// water table), pins [{ i, j, colour, height, from }], arrows [{ from, to, text }], labels [{ i, j, k, text, align }], compass
// (a north arrow in the top left). Returns the projection.
const C30 = Math.cos(Math.PI / 6);
export function drawCutaway(ctx, w, h, ratio, g, o = {}) {
  const look = o.look === 'blueprint' ? 'blueprint' : 'stylized', paint = lookColours(look), tokens = o.kit, ve = o.exaggerate || 1;
  const ci = o.cut ? o.cut.i : g.nx, cj = o.cut ? o.cut.j : 0, { nx, ny, nz } = g;
  // fitted to what is left of the block (the cut corner takes the lowest point away), with room for words round it
  const raw = (i, j, k) => { const x = i * g.dx, y = j * g.dy, z = k * g.dz * ve; return [(x + y) * C30, (x - y) / 2 - z] };
  const loop = k => [[0, ny, k], [0, 0, k], [ci, 0, k], [ci, cj, k], [nx, cj, k], [nx, ny, k]];
  const corners = [...loop(nz), ...loop(0)].map(p => raw(...p)), xs = corners.map(p => p[0]), ys = corners.map(p => p[1]);
  const pad = (o.pad ?? 24) * ratio, left = Math.min(...xs), upper = Math.min(...ys), width = Math.max(...xs) - left, height = Math.max(...ys) - upper;
  const s = Math.min((w - 2 * pad) / width, (h - 2 * pad) / height), ox = (w - width * s) / 2 - left * s, oy = (h - height * s) / 2 - upper * s;
  const P = (i, j, k) => { const [x, y] = raw(i, j, k); return [ox + x * s, oy + y * s] };
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h);
  if (look === 'blueprint') { ctx.fillStyle = paint.ground; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(214,232,255,.08)'; ctx.lineWidth = 1; ctx.beginPath(); const step = 24 * ratio;
    for (let x = step; x < w; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, h) } for (let y = step; y < h; y += step) { ctx.moveTo(0, y); ctx.lineTo(w, y) } ctx.stroke(); }
  const layerColour = c => g.layers[g.layer[c]].colour[look];
  let colourOf = c => (o.face && o.face(c)) || layerColour(c);
  // a face: its colour, darker the more it faces away from the light; a soft outline (a block's) or the same colour a
  // device pixel or more wide (the ground's, so runs meet without a seam at any pixel ratio)
  const quad = (a, b, c, d, fill, shade, outline) => {
    ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c); ctx.lineTo(...d); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
    if (shade) { ctx.globalAlpha = look === 'blueprint' ? shade * .7 : shade; ctx.fillStyle = '#000'; ctx.fill(); ctx.globalAlpha = 1; }
    if (outline) { ctx.strokeStyle = paint.soft; ctx.lineWidth = Math.max(1, ratio * .8); ctx.stroke(); }
    else if (!shade) { ctx.strokeStyle = fill; ctx.lineWidth = Math.max(1, ratio); ctx.stroke(); }
  };
  // a face as rows of runs: cell(u, v) gives the cell, corners(u0, u1, v) the four points of a run
  // (the shade laid over the whole face at once, so runs meet without a darker seam)
  const face = (uCount, vCount, cell, corners, shade) => {
    if (!uCount) return;
    for (let v = 0; v < vCount; v++) for (let u = 0; u < uCount;) {
      const colour = colourOf(cell(u, v)); let end = u + 1;
      while (end < uCount && colourOf(cell(end, v)) === colour) end++;
      quad(...corners(u, end, v), colour, 0); u = end;
    }
    if (!shade) return;
    const [a, b] = corners(0, uCount, 0), [, , c, d] = corners(0, uCount, vCount - 1);
    ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c); ctx.lineTo(...d); ctx.closePath();
    ctx.globalAlpha = look === 'blueprint' ? shade * .7 : shade; ctx.fillStyle = '#000'; ctx.fill(); ctx.globalAlpha = 1;
  };
  // the top, outside the cut, row by row from the north
  const sides = colourOf; if (o.top) colourOf = c => o.top(c) || layerColour(c);
  for (let j = ny - 1; j >= 0; j--) face(j < cj ? ci : nx, 1, u => index(g, u, j, nz - 1), (a, b) => [P(a, j, nz), P(b, j, nz), P(b, j + 1, nz), P(a, j + 1, nz)], 0);
  colourOf = sides;
  // the outer south face (west of the cut) and east face (north of the cut), then the cut's two faces
  face(ci, nz, (u, v) => index(g, u, 0, v), (a, b, v) => [P(a, 0, v), P(b, 0, v), P(b, 0, v + 1), P(a, 0, v + 1)], .2);
  face(ny - cj, nz, (u, v) => index(g, nx - 1, cj + u, v), (a, b, v) => [P(nx, cj + a, v), P(nx, cj + b, v), P(nx, cj + b, v + 1), P(nx, cj + a, v + 1)], .1);
  if (ci < nx && cj > 0) {
    face(cj, nz, (u, v) => index(g, ci - 1, u, v), (a, b, v) => [P(ci, a, v), P(ci, b, v), P(ci, b, v + 1), P(ci, a, v + 1)], .1);
    face(nx - ci, nz, (u, v) => index(g, ci + u, cj, v), (a, b, v) => [P(ci + a, cj, v), P(ci + b, cj, v), P(ci + b, cj, v + 1), P(ci + a, cj, v + 1)], .2);
  }
  // the water table on every side that shows
  if (o.level !== undefined) { const k = (o.level - g.z0) / g.dz; ctx.setLineDash([5 * ratio, 4 * ratio]); ctx.strokeStyle = paint.water; ctx.lineWidth = 2 * ratio; ctx.beginPath();
    for (const [a, b] of [[P(0, 0, k), P(ci, 0, k)], [P(ci, 0, k), P(ci, cj, k)], [P(ci, cj, k), P(nx, cj, k)], [P(nx, cj, k), P(nx, ny, k)]]) { ctx.moveTo(...a); ctx.lineTo(...b) }
    ctx.stroke(); ctx.setLineDash([]); }
  // the block's edges
  ctx.strokeStyle = look === 'blueprint' ? paint.line : paint.edge; ctx.lineWidth = 1.5 * ratio; ctx.beginPath();
  const top = loop(nz).map(p => P(...p)), bottom = loop(0).map(p => P(...p)); ctx.moveTo(...top[0]); for (const p of top.slice(1)) ctx.lineTo(...p); ctx.closePath();
  ctx.moveTo(...bottom[1]); for (const p of bottom.slice(2)) ctx.lineTo(...p);
  for (let e = 1; e < 6; e++) { ctx.moveTo(...top[e]); ctx.lineTo(...bottom[e]) } ctx.stroke();
  // a pin: a post from the top (or, inside the cut, from its k) to height cells over the top, and a knob
  const post = (pin, from) => { const [x, y] = P(pin.i + .5, pin.j + .5, from), [, up] = P(pin.i + .5, pin.j + .5, nz + (pin.height || 3));
    ctx.strokeStyle = pin.colour; ctx.lineWidth = 3 * ratio; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, up); ctx.stroke();
    ctx.fillStyle = pin.colour; ctx.beginPath(); ctx.arc(x, up, 3.5 * ratio, 0, 7); ctx.fill(); };
  const inCut = pin => pin.i >= ci && pin.j < cj, sunk = (o.pins || []).filter(inCut);
  // inside the cut: blocks, back to front (east and south are nearer), low to high; a pin there just before its own
  // diagonal, so the blocks round it and nearer the eye hide what they should
  if (o.block || sunk.length) {
    const block = o.block || (() => null), shows = (i, j, k) => i >= ci && j < cj && i < nx && j >= 0 && k < nz && !!block(index(g, i, j, k));
    for (let d = ci - cj + 1; d <= nx - 1; d++) {
      for (const pin of sunk) if (pin.i - pin.j === d) post(pin, pin.from ?? 0);
      for (let k = 0; k < nz; k++) for (let i = Math.max(ci, d); i < nx; i++) {
        const j = i - d; if (j < 0 || j >= cj) continue; const colour = block(index(g, i, j, k)); if (!colour) continue;
        if (!shows(i, j, k + 1)) quad(P(i, j, k + 1), P(i + 1, j, k + 1), P(i + 1, j + 1, k + 1), P(i, j + 1, k + 1), colour, 0, true);
        if (j === 0 || !shows(i, j - 1, k)) quad(P(i, j, k), P(i + 1, j, k), P(i + 1, j, k + 1), P(i, j, k + 1), colour, .22, true);
        if (!shows(i + 1, j, k)) quad(P(i + 1, j, k), P(i + 1, j + 1, k), P(i + 1, j + 1, k + 1), P(i + 1, j, k + 1), colour, .1, true);
      }
    }
  }
  for (const pin of o.pins || []) if (!inCut(pin)) post(pin, nz);
  // arrows on the top ([i, j] to [i, j], a word at the tail) and words at points
  // (each over a halo of the ground's colour, so it reads on the block and off it, light or dark)
  const text = look === 'blueprint' ? paint.line : tokens ? tokens.ink : paint.edge, halo = look === 'blueprint' ? paint.ground : tokens ? tokens.panel : '#fff';
  const arrow = (x0, y0, x1, y1) => { const turn = Math.atan2(y1 - y0, x1 - x0), head = 7 * ratio, tip = [[x1, y1], [x1 - head * Math.cos(turn - .45), y1 - head * Math.sin(turn - .45)], [x1 - head * Math.cos(turn + .45), y1 - head * Math.sin(turn + .45)]];
    for (const [colour, width] of [[halo, 5], [text, 2]]) { ctx.strokeStyle = colour; ctx.fillStyle = colour; ctx.lineWidth = width * ratio; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.beginPath(); ctx.moveTo(...tip[0]); ctx.lineTo(...tip[1]); ctx.lineTo(...tip[2]); ctx.closePath(); if (width > 2) ctx.stroke(); ctx.fill(); } };
  const word = (t, x, y, align) => { ctx.textAlign = align; ctx.lineJoin = 'round'; ctx.strokeStyle = halo; ctx.lineWidth = 4 * ratio; ctx.strokeText(t, x, y); ctx.fillStyle = text; ctx.fillText(t, x, y) };
  for (const a of o.arrows || []) arrow(...P(...a.from, nz), ...P(...a.to, nz));
  const [north, northY] = P(0, 1, 0), [here, hereY] = P(0, 0, 0), unit = 22 * ratio / Math.hypot(north - here, northY - hereY), [cx, cy] = [pad * .8, pad * 1.6];
  if (o.compass) arrow(cx, cy, cx + (north - here) * unit, cy + (northY - hereY) * unit);
  if (tokens) { ctx.font = tokens.small.replace(/^(\d+)px/, (m, n) => n * ratio + 'px');
    if (o.compass) word('N', cx + (north - here) * unit + 5 * ratio, cy + (northY - hereY) * unit + 4 * ratio, 'left');
    for (const a of o.arrows || []) if (a.text) { const [x, y] = P(...a.from, nz); word(a.text, x + (a.dx || 0) * ratio, y + (a.dy || 0) * ratio, 'center') }
    for (const l of o.labels || []) { const [x, y] = P(l.i, l.j, l.k ?? nz); word(l.text, x + (l.dx || 0) * ratio, y + (l.dy || 0) * ratio, l.align || 'center') } }
  return P;
}

// ---- a flat slice, north on the left: the plan at layer o.at (axis 'plan', east at the top) or the section down column
// o.at (axis 'section', up at the top). Each cell a rectangle in its colour. Returns at(u, v), where a cell corner falls
// (u across from the north, v down), for marks drawn over it.
export function drawSlice(ctx, w, h, ratio, g, o) {
  const look = o.look === 'blueprint' ? 'blueprint' : 'stylized', paint = lookColours(look), plan = o.axis === 'plan';
  const across = g.ny, down = plan ? g.nx : g.nz, cellW = g.dy, cellH = plan ? g.dx : g.dz * (o.exaggerate || 1);
  const pad = (o.pad ?? 6) * ratio, s = Math.min((w - 2 * pad) / (across * cellW), (h - 2 * pad) / (down * cellH));
  const ox = (w - across * cellW * s) / 2, oy = (h - down * cellH * s) / 2, at = (u, v) => [ox + u * cellW * s, oy + v * cellH * s];
  const cell = (u, v) => plan ? index(g, g.nx - 1 - v, g.ny - 1 - u, o.at) : index(g, o.at, g.ny - 1 - u, g.nz - 1 - v);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h);
  if (look === 'blueprint') { ctx.fillStyle = paint.ground; ctx.fillRect(0, 0, w, h) }
  for (let v = 0; v < down; v++) for (let u = 0; u < across; u++) {
    const c = cell(u, v), [x, y] = at(u, v);
    ctx.fillStyle = (o.face && o.face(c)) || g.layers[g.layer[c]].colour[look];
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.ceil(cellW * s) + 1, Math.ceil(cellH * s) + 1);
  }
  ctx.strokeStyle = look === 'blueprint' ? paint.line : paint.edge; ctx.lineWidth = ratio; ctx.strokeRect(...at(0, 0), across * cellW * s, down * cellH * s);
  return { at, size: [cellW * s, cellH * s], paint };
}
