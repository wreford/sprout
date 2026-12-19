// The ground of a site (decision 146): a surface is a record (kind surfaces) holding heights on a square grid in the
// site's own metres from the model's anchor (x east, y north, z up; 0 the water's datum), in decimetres, null where the
// surface has no height (a design grade only covers what is built). From those records alone the engine works out a
// height at any point, contour lines at any interval, and the cut and fill between two surfaces. Plain JavaScript,
// the same in a page, a worker and Node; nothing here reads or writes the store.

// a surface's height in metres at (x, y): between its four nearest grid points, null outside it or where one is missing
export function heightAt(s, x, y) {
  const gx = (x - s.origin[0]) / s.step, gy = (y - s.origin[1]) / s.step, i = Math.floor(gx), j = Math.floor(gy);
  if (i < 0 || j < 0 || i >= s.nx - 1 || j >= s.ny - 1) return null;
  const z = (a, b) => s.z[b * s.nx + a], q = [z(i, j), z(i + 1, j), z(i, j + 1), z(i + 1, j + 1)];
  if (q.some(v => v == null)) return null;
  const fx = gx - i, fy = gy - j;
  return ((q[0] * (1 - fx) + q[1] * fx) * (1 - fy) + (q[2] * (1 - fx) + q[3] * fx) * fy) / 10;
}

// the surface's lowest and highest heights, in metres
export function range(s) { let lo = Infinity, hi = -Infinity; for (const v of s.z) if (v != null) { lo = Math.min(lo, v); hi = Math.max(hi, v) } return [lo / 10, hi / 10] }

// contour lines every `every` metres: for each level, its pieces as flat lists [x0, y0, x1, y1, ...] of segments, by
// marching squares over the grid (each cell's crossing points joined; a saddle split by its middle)
export function contours(s, every = 1) {
  const [lo, hi] = range(s), out = [];
  for (let level = Math.ceil(lo / every) * every; level <= hi; level = Math.round((level + every) * 1000) / 1000) {
    const t = level * 10, seg = [];
    for (let j = 0; j < s.ny - 1; j++) for (let i = 0; i < s.nx - 1; i++) {
      const v = [s.z[j * s.nx + i], s.z[j * s.nx + i + 1], s.z[(j + 1) * s.nx + i + 1], s.z[(j + 1) * s.nx + i]];
      if (v.some(x => x == null)) continue;
      const x0 = s.origin[0] + i * s.step, y0 = s.origin[1] + j * s.step, c = [[x0, y0], [x0 + s.step, y0], [x0 + s.step, y0 + s.step], [x0, y0 + s.step]];
      const cross = []; for (let k = 0; k < 4; k++) { const a = v[k], b = v[(k + 1) % 4]; if ((a < t) !== (b < t)) { const f = (t - a) / (b - a); cross.push([c[k][0] + (c[(k + 1) % 4][0] - c[k][0]) * f, c[k][1] + (c[(k + 1) % 4][1] - c[k][1]) * f]) } }
      if (cross.length === 2) seg.push(...cross[0], ...cross[1]);
      else if (cross.length === 4) { const mid = (v[0] + v[1] + v[2] + v[3]) / 4, [p, q, r, w] = cross; if ((mid < t) === (v[0] < t)) seg.push(...p, ...q, ...r, ...w); else seg.push(...w, ...p, ...q, ...r) }   // the middle on corner 0's side: corners 1 and 3 cut off, else 0 and 2
    }
    if (seg.length) out.push({ level, seg });
  }
  return out;
}

// cut and fill from `from` (the ground as it is) to `to` (the ground as designed), over the grid points where `to` has
// a height, each standing for the square of its step round it (and only those inside box [min x, max x, min y, max y],
// or those a test (x, y) => true or false keeps, when given): fill where the design is above the ground, cut where it is below, in cubic metres, with the plan area in
// square metres
export function cutFill(from, to, box = null) {
  let fill = 0, cut = 0, area = 0; const a = to.step * to.step;
  for (let j = 0; j < to.ny; j++) for (let i = 0; i < to.nx; i++) {
    const v = to.z[j * to.nx + i], x = to.origin[0] + i * to.step, y = to.origin[1] + j * to.step; if (v == null) continue;
    if (box && (typeof box === 'function' ? !box(x, y) : x < box[0] || x > box[1] || y < box[2] || y > box[3])) continue;
    const bottom = heightAt(from, x, y); if (bottom == null) continue;
    area += a; if (v / 10 > bottom) fill += (v / 10 - bottom) * a; else cut += (bottom - v / 10) * a;
  }
  return { fill: Math.round(fill), cut: Math.round(cut), area: Math.round(area) };
}
