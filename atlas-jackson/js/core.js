// Atlas Jackson: shared helpers. No drawing in here, so the game can run in Node.
(function (AJ) {
  'use strict';
  AJ.VERSION = '0.1';
  AJ.SAVE_V = 10;
  AJ.YK = ['food', 'prod', 'gold', 'sci', 'cul', 'fai'];
  AJ.YN = { food: 'Food', prod: 'Production', gold: 'Gold', sci: 'Science', cul: 'Culture', fai: 'Faith', tour: 'Tourism' };

  // ---- random numbers (mulberry32, state lives in the save) ----
  AJ.rnd = function (G) {
    let t = (G.rng = (G.rng + 0x6D2B79F5) | 0);
    t = Math.imul(t ^ (t >>> 15), 1 | t);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  AJ.ri = (G, n) => Math.floor(AJ.rnd(G) * n);
  AJ.pick = (G, a) => a[AJ.ri(G, a.length)];
  AJ.shuffle = function (G, a) {
    for (let i = a.length - 1; i > 0; i--) { const j = AJ.ri(G, i + 1); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  };
  AJ.hash = function (s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h | 0; };

  // ---- hex grid: pointy top, odd rows shifted right, wraps east to west ----
  // directions: 0 E, 1 NE, 2 NW, 3 W, 4 SW, 5 SE
  const DE = [[1, 0], [0, -1], [-1, -1], [-1, 0], [-1, 1], [0, 1]];
  const DO = [[1, 0], [1, -1], [0, -1], [-1, 0], [0, 1], [1, 1]];
  AJ.initGrid = function (G) {
    const W = G.W, H = G.H, N = W * H;
    const nb = new Int32Array(N * 6);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const D = y & 1 ? DO : DE;
      for (let d = 0; d < 6; d++) {
        let nx = x + D[d][0]; const ny = y + D[d][1];
        if (ny < 0 || ny >= H) { nb[(y * W + x) * 6 + d] = -1; continue; }
        if (nx < 0) nx += W; else if (nx >= W) nx -= W;
        nb[(y * W + x) * 6 + d] = ny * W + nx;
      }
    }
    G._nb = nb;
    G._ring = [new Map(), new Map(), new Map(), new Map(), new Map(), new Map(), new Map()];
    G._mark = new Int32Array(N); G._mk = 0;
  };
  AJ.nb = (G, p, d) => G._nb[p * 6 + d];
  AJ.nbs = function (G, p) { const r = []; for (let d = 0; d < 6; d++) { const n = G._nb[p * 6 + d]; if (n >= 0) r.push(n); } return r; };
  AJ.dist = function (G, a, b) {
    const W = G.W, ay = (a / W) | 0, by = (b / W) | 0, ax = a - ay * W, bx = b - by * W;
    const aq = ax - ((ay - (ay & 1)) >> 1), bq = bx - ((by - (by & 1)) >> 1);
    const dr = by - ay; let best = 1e9;
    for (let k = -1; k <= 1; k++) {
      const dq = bq + k * W - aq;
      const v = Math.max(Math.abs(dq), Math.abs(dr), Math.abs(dq + dr));
      if (v < best) best = v;
    }
    return best;
  };
  AJ.dirTo = function (G, a, b) { for (let d = 0; d < 6; d++) if (G._nb[a * 6 + d] === b) return d; return -1; };
  // every tile within r, centre first, near to far; cached for r <= 6
  AJ.within = function (G, p, r) {
    if (r <= 6) { const c = G._ring[r].get(p); if (c) return c; }
    const out = [p]; const mk = ++G._mk, M = G._mark; M[p] = mk;
    let s = 0;
    for (let k = 0; k < r; k++) {
      const e = out.length;
      for (; s < e; s++) for (let d = 0; d < 6; d++) {
        const n = G._nb[out[s] * 6 + d];
        if (n >= 0 && M[n] !== mk) { M[n] = mk; out.push(n); }
      }
    }
    if (r <= 6) G._ring[r].set(p, out);
    return out;
  };
  // tiles on the straight line between two tiles (for line of sight)
  AJ.line = function (G, a, b) {
    const W = G.W, ay = (a / W) | 0, by = (b / W) | 0, ax = a - ay * W; let bx = b - by * W;
    if (bx - ax > W / 2) bx -= W; else if (ax - bx > W / 2) bx += W;
    const aq = ax - ((ay - (ay & 1)) >> 1), bq = bx - ((by - (by & 1)) >> 1);
    const n = AJ.dist(G, a, b), out = [];
    for (let i = 1; i < n; i++) {
      const t = i / n, q = aq + (bq - aq) * t + 1e-6, r = ay + (by - ay) * t + 1e-6, s = -q - r;
      let rq = Math.round(q), rr = Math.round(r); const rs = Math.round(s);
      const dq = Math.abs(rq - q), dr = Math.abs(rr - r), ds = Math.abs(rs - s);
      if (dq > dr && dq > ds) rq = -rr - rs; else if (dr > ds) rr = -rq - rs;
      let x = rq + ((rr - (rr & 1)) >> 1); x = ((x % W) + W) % W;
      if (rr >= 0 && rr < G.H) out.push(rr * W + x);
    }
    return out;
  };

  // ---- small binary heap for path finding ----
  AJ.Heap = class {
    constructor() { this.k = []; this.v = []; }
    get size() { return this.k.length; }
    push(k, v) {
      const K = this.k, V = this.v; let i = K.length; K.push(k); V.push(v);
      while (i) { const p = (i - 1) >> 1; if (K[p] <= k) break; K[i] = K[p]; V[i] = V[p]; i = p; }
      K[i] = k; V[i] = v;
    }
    pop() {
      const K = this.k, V = this.v, r = V[0], k = K.pop(), v = V.pop(), n = K.length;
      if (n) {
        let i = 0;
        for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && K[c + 1] < K[c]) c++; if (K[c] >= k) break; K[i] = K[c]; V[i] = V[c]; i = c; }
        K[i] = k; V[i] = v;
      }
      return r;
    }
  };
  AJ.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  AJ.r1 = v => Math.round(v * 10) / 10;
  AJ.sum = (a, f) => { let s = 0; for (const x of a) s += f(x); return s; };
  AJ.maxBy = function (a, f) { let b = null, bv = -Infinity; for (const x of a) { const v = f(x); if (v > bv) { bv = v; b = x; } } return b; };
  AJ.cap = s => s.charAt(0).toUpperCase() + s.slice(1);
})(globalThis.AJ = globalThis.AJ || {});
