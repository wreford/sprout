// Bloom 3D's physics: a small solver of our own (no engine). Each creature is a ball with a height above the terrain:
// gravity pulls it down out of the water, water holds a swimmer at its depth and drags it, creatures that touch push
// each other apart, a walker stands on its legs and walks slower uphill, and the ground stops whatever falls on it.
// Heights are in the world's units (the sea surface is 0, the floor below, the land above). It runs after each turn.
export const shoreOf = (W, H) => y => W * (0.74 + 0.05 * Math.sin(y * 0.006) + 0.03 * Math.sin(y * 0.017 + 1));
export const heightAt = (W, H) => { const shore = shoreOf(W, H); return (x, y) => { const d = (x - shore(y)) / 120; return d < 0 ? -6 + 5 * Math.exp(d) + 0.6 * Math.sin(x * 0.02) * Math.cos(y * 0.025) : 1 + Math.min(6, d * 2.2) + 0.8 * Math.sin(x * 0.03 + y * 0.02) } };
export const HIGH = 6;   // the high ground: where the climb is won

export function physics(world, W, H) {
  const h = heightAt(W, H), G = 0.06, R = 5;   // gravity a turn, a body's radius at size 1 (world units across)
  world.shore = shoreOf(W, H); world.ground = h;   // one world: the sea, the shore and the land are always there, whichever camera looks
  world.physics = () => {
    if (world.turn % 4 === 0) for (let q = 0; q < 3; q++) { const y = world.rand() * H, x0 = world.shore(y), x = x0 + Math.sqrt(world.rand()) * (W - x0); world.plankton(x, y, 9, true) }   // moss on the land, thicker up the hill: food only walkers reach
    const A = world.A, L = world.combos.list, gw = Math.ceil(W / 64), O = world.order, GR = world.grid;
    for (let i = 0; i < A.n; i++) { if (!A.alive[i]) continue; const x = L[A.combo[i]].fx, g = h(A.x[i], A.y[i]), legs = x.walk ? 0.9 * Math.sqrt(x.size) : 0.25;
      if (x.walk && g > -0.5) { const ahead = h(A.x[i] + A.vx[i] * 4, A.y[i] + A.vy[i] * 4) - g; if (ahead > 0) { A.vx[i] *= 1 - Math.min(0.6, ahead * 0.5); A.vy[i] *= 1 - Math.min(0.6, ahead * 0.5) } }   // uphill is slow
      if (A.z[i] < 0 && g < -0.5) { const depth = Math.max(g + 0.8, -1 - (i % 9) * 0.5); A.vz[i] += (depth - A.z[i]) * 0.04; A.vz[i] *= 0.85 }   // in water: held at its depth, dragged
      else A.vz[i] -= G;   // out of the water: it falls
      A.z[i] += A.vz[i];
      if (A.z[i] < g + legs) { A.z[i] = g + legs; if (A.vz[i] < 0) A.vz[i] = 0 }   // the ground (or the sea floor) stops it
      if (!x.walk && g > 0.3 && A.z[i] <= g + legs + 0.01) { A.vx[i] *= 0.3; A.vy[i] *= 0.3 }   // a swimmer stranded on land can barely move
    }
    // touching bodies push each other apart (the turn's spatial index, a few neighbours a cell)
    for (let c = 0; c < GR.length / 2; c++) for (let p = GR[c * 2], e = Math.min(GR[c * 2 + 1], p + 8); p < e; p++) for (let q = p + 1; q < e; q++) {
      const i = O[p], j = O[q]; if (!A.alive[i] || !A.alive[j]) continue;
      const ri = R * Math.sqrt(L[A.combo[i]].fx.size), rj = R * Math.sqrt(L[A.combo[j]].fx.size), dx = A.x[j] - A.x[i], dy = A.y[j] - A.y[i], dz = (A.z[j] - A.z[i]) * 8, d = Math.hypot(dx, dy, dz) || 0.01, over = ri + rj - d;
      if (over > 0) { const k = over / d * 0.25, mi = rj / (ri + rj), mj = ri / (ri + rj); A.x[i] -= dx * k * mi; A.y[i] -= dy * k * mi; A.x[j] += dx * k * mj; A.y[j] += dy * k * mj; A.vz[i] -= dz * 0.002; A.vz[j] += dz * 0.002 } }
    // the climb: the first lineage to stand on the high ground
    if (world.climb && !world.climb.won) for (let i = 0; i < A.n; i++) if (A.alive[i] && h(A.x[i], A.y[i]) > HIGH && A.z[i] > HIGH) {
      const sp = world.species?.[A.sp[i]]; world.climb.won = { gen: world.turn / 60 | 0, name: sp?.name ?? 'a lineage', col: A.col[i] };
      world.moment(`${world.climb.won.name} reached the high ground`); break }
  };
}
export function stopPhysics(world) { world.shore = null; world.lite = false; world.physics = null; world.ground = null }
