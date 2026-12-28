// Atlas Jackson map maker: land, climate, rivers, resources, starting places.
(function (AJ) {
  'use strict';
  const D = AJ.D;
  AJ.WATER = { coast: 1, ocean: 1, lake: 1 };
  AJ.isW = t => t.t === 'coast' || t.t === 'ocean' || t.t === 'lake';

  // smooth noise that wraps east to west: sample a ring in 3D value noise
  function noise(seed) {
    const h = (x, y, z) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + seed | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
    const s = t => t * t * (3 - 2 * t), L = (a, b, t) => a + (b - a) * t;
    const n3 = (x, y, z) => {
      const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = s(x - X), v = s(y - Y), w = s(z - Z);
      return L(L(L(h(X, Y, Z), h(X + 1, Y, Z), u), L(h(X, Y + 1, Z), h(X + 1, Y + 1, Z), u), v), L(L(h(X, Y, Z + 1), h(X + 1, Y, Z + 1), u), L(h(X, Y + 1, Z + 1), h(X + 1, Y + 1, Z + 1), u), v), w);
    };
    return (x, y, z, o = 4) => { let a = 0, m = 1, t = 0; for (let i = 0; i < o; i++) { a += n3(x, y, z) * m; t += m; m *= 0.5; x = x * 2 + 17.3; y = y * 2 + 9.1; z = z * 2 + 4.7; } return a / t; };
  }

  AJ.makeMap = function (G) {
    const { W, H } = G, N = W * H, R = () => AJ.rnd(G);
    AJ.initGrid(G);
    const nz = noise(AJ.ri(G, 1e9)), nz2 = noise(AJ.ri(G, 1e9)), nz3 = noise(AJ.ri(G, 1e9));
    let type = G.opt.map; if (type === 'shuffle') type = AJ.pick(G, ['continents', 'pangaea', 'islands']);
    const F = W / (2 * Math.PI) / 7;
    const at = (n, x, y, f, o) => { const a = (x + (y & 1) * 0.5) / W * 2 * Math.PI; return n(Math.cos(a) * F * f + 50, Math.sin(a) * F * f + 50, y * 0.866 / 7 * f, o); };
    // continent centres
    const nC = type === 'pangaea' ? 1 : type === 'islands' ? Math.round(N / 190) : Math.max(2, Math.round(N / 900));
    const C = [];
    for (let i = 0; i < nC; i++) {
      let best = null, bd = -1;
      for (let k = 0; k < 24; k++) { const c = [R() * W, H * (0.2 + 0.6 * R())]; let d = 1e9; for (const o of C) { let dx = Math.abs(o[0] - c[0]); dx = Math.min(dx, W - dx); d = Math.min(d, Math.hypot(dx, (o[1] - c[1]) * 1.3)); } if (d > bd) { bd = d; best = c; } }
      best.push(0.75 + R() * 0.5); C.push(best);
    }
    const rad = type === 'pangaea' ? Math.min(W * 0.42, H * 0.62) : type === 'islands' ? 6.2 : Math.sqrt(N / nC) * 0.52;
    const el = new Float32Array(N);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const p = y * W + x; let m = 0;
      for (const c of C) { let dx = Math.abs(c[0] - x); dx = Math.min(dx, W - dx); const d = Math.hypot(dx * (type === 'pangaea' ? 0.72 : 1), y - c[1]) / (rad * c[2]); m = Math.max(m, 1 - d * d * 0.75); }
      const edge = Math.min(y, H - 1 - y) / H; const pole = edge < 0.07 ? (0.07 - edge) * 5 : 0;
      el[p] = m * 0.62 + (at(nz, x, y, 1.5, 5) - 0.5) * 1.35 - pole;
    }
    const land = type === 'pangaea' ? 0.36 : type === 'islands' ? 0.31 : 0.36;
    const sorted = Float32Array.from(el).sort(); const sea = sorted[Math.floor(N * (1 - land))];
    const T = G.tiles = new Array(N);
    const L = p => el[p] > sea;
    for (let p = 0; p < N; p++) T[p] = { t: 'ocean', h: 0, f: null, r: null, nw: null, rv: 0, o: -1, c: 0, i: null, d: null, pl: 0, rd: 0, cn: 0 };
    // drop one-tile specks, fill one-tile holes
    const lnd = new Uint8Array(N); for (let p = 0; p < N; p++) lnd[p] = L(p) ? 1 : 0;
    for (let k = 0; k < 2; k++) for (let p = 0; p < N; p++) { let c = 0, n = 0; for (const q of AJ.nbs(G, p)) { n++; c += lnd[q]; } if (lnd[p] && c === 0) lnd[p] = 0; else if (!lnd[p] && c === n) lnd[p] = R() < 0.35 ? 0 : 1; }
    // mountains and hills
    const ridge = new Float32Array(N), rough = new Float32Array(N);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = y * W + x; ridge[p] = 1 - Math.abs(at(nz2, x, y, 1.7, 4) * 2 - 1) + (at(nz3, x, y, 4, 2) - 0.5) * 0.35; rough[p] = at(nz3, x + 31, y, 3.4, 3); }
    const lp = []; for (let p = 0; p < N; p++) if (lnd[p]) lp.push(p);
    const rq = lp.map(p => ridge[p]).sort((a, b) => a - b), mth = rq[Math.floor(rq.length * 0.905)], hth = rq[Math.floor(rq.length * 0.78)];
    const ro = lp.map(p => rough[p]).sort((a, b) => a - b), rth = ro[Math.floor(ro.length * 0.78)];
    for (const p of lp) {
      const t = T[p]; const y = (p / W) | 0, x = p % W;
      const coastal = AJ.nbs(G, p).some(q => !lnd[q]);
      if (ridge[p] > mth && !(coastal && R() < 0.6)) t.h = 2; else if (ridge[p] > hth || rough[p] > rth) t.h = 1;
      const lat = Math.abs(y + 0.5 - H / 2) / (H / 2);
      const temp = 1 - lat * 1.08 + (at(nz, x + 13, y + 40, 3, 3) - 0.5) * 0.42 - (t.h === 2 ? 0.1 : 0);
      let wet = at(nz2, x + 7, y + 90, 2.2, 4) + (coastal ? 0.03 : -0.01);
      const dryBelt = Math.exp(-Math.pow((lat - 0.33) / 0.13, 2)) * 0.16; wet -= dryBelt; if (lat < 0.16) wet += 0.07;
      t._w = wet; t._te = temp;
      t.t = temp < 0.12 ? 'snow' : temp < 0.27 ? 'tundra' : wet < 0.385 && temp > 0.42 ? 'desert' : wet < 0.505 ? 'plains' : 'grass';
    }
    for (let k = 0; k < 2; k++) for (let p = 0; p < N; p++) if (lnd[p] && (T[p].t === 'snow' || T[p].t === 'desert')) { let n = 0; for (const q of AJ.nbs(G, p)) if (lnd[q] && T[q].t === T[p].t) n++; if (!n) T[p].t = T[p].t === 'snow' ? 'tundra' : 'plains'; } // no lone patches
    // water kinds: small enclosed water becomes lake
    const seen = new Uint8Array(N);
    for (let p = 0; p < N; p++) if (!lnd[p] && !seen[p]) {
      const st = [p], a = []; seen[p] = 1;
      while (st.length) { const q = st.pop(); a.push(q); for (const n of AJ.nbs(G, q)) if (!lnd[n] && !seen[n]) { seen[n] = 1; st.push(n); } }
      const lk = a.length <= 8; for (const q of a) T[q].t = lk ? 'lake' : 'ocean';
    }
    for (let p = 0; p < N; p++) if (T[p].t === 'ocean') { const n = AJ.nbs(G, p); if (n.some(q => lnd[q])) T[p].t = 'coast'; }
    for (let p = 0; p < N; p++) if (T[p].t === 'ocean') { const c = AJ.nbs(G, p).filter(q => T[q].t === 'coast').length; if (c >= 2 && R() < 0.3 || (c >= 1 && R() < 0.08)) T[p]._c = 1; }
    for (let p = 0; p < N; p++) if (T[p]._c) { T[p].t = 'coast'; delete T[p]._c; }
    rivers(G, el, lnd);
    // continents: named regions of land
    const K = Math.max(2, Math.round(lp.length / 190)), seeds = [];
    for (let i = 0; i < K; i++) { let b = lp[0], bd = -1; for (let k = 0; k < 20; k++) { const q = AJ.pick(G, lp); let d = 1e9; for (const s of seeds) d = Math.min(d, AJ.dist(G, s, q)); if (d > bd) { bd = d; b = q; } } seeds.push(b); }
    const mass = new Int32Array(N); let mi = 0;
    for (const p of lp) if (!mass[p]) { mi++; const st = [p]; mass[p] = mi; while (st.length) { const q = st.pop(); for (const n of AJ.nbs(G, q)) if (lnd[n] && !mass[n]) { mass[n] = mi; st.push(n); } } }
    G.mass = Array.from({ length: mi + 1 }, () => 0); for (const p of lp) G.mass[mass[p]]++;
    for (const p of lp) { let b = 0, bd = 1e9; seeds.forEach((s, i) => { const d = AJ.dist(G, s, p) + (mass[s] !== mass[p] ? 9 : 0); if (d < bd) { bd = d; b = i + 1; } }); T[p].cn = b; T[p].ms = mass[p]; }
    const NM = AJ.shuffle(G, ['Ostara', 'Velloria', 'Kesh', 'Marrowland', 'Tessmar', 'Ombre', 'Hathor', 'Quillia', 'Brannoch', 'Sund', 'Ithaque', 'Lorne', 'Caldera', 'Noth', 'Averil', 'Pomona']);
    G.conts = [null, ...seeds.map((s, i) => NM[i % NM.length])];
    // features
    for (const p of lp) {
      const t = T[p]; if (t.h === 2) continue; const w = t._w, lat = Math.abs(((p / W) | 0) + 0.5 - H / 2) / (H / 2), r = R();
      if (t.rv && !t.h && t._big && (t.t === 'desert' ? r < 0.8 : r < 0.4) && t.t !== 'snow' && t.t !== 'tundra') { t.f = 'flood'; continue; }
      if (t.t === 'desert') { if (!t.h && r < 0.035 && !AJ.nbs(G, p).some(q => !lnd[q] || T[q].f === 'oasis')) t.f = 'oasis'; continue; }
      if (t.t === 'snow') continue;
      if (lat < 0.26 && w > 0.5 && r < 0.72) { t.f = 'jungle'; if (t.t === 'grass') t.t = R() < 0.7 ? 'plains' : 'grass'; continue; }
      if (!t.h && t.t === 'grass' && w > 0.55 && r < 0.12) { t.f = 'marsh'; continue; }
      const fr = t.t === 'tundra' ? 0.34 : AJ.clamp((w - 0.40) * 3.1, 0.05, 0.62); if (R() < fr) t.f = 'forest';
    }
    for (let p = 0; p < N; p++) {
      const t = T[p], lat = Math.abs(((p / W) | 0) + 0.5 - H / 2) / (H / 2);
      if ((t.t === 'ocean' || t.t === 'coast') && lat > 0.9 && R() < (lat - 0.88) * 8) t.f = 'ice';
      else if (t.t === 'coast' && lat < 0.62 && R() < 0.055) t.f = 'reef';
      else if (lnd[p] && !t.f && !t.h && AJ.nbs(G, p).some(q => T[q].h === 2) && R() < 0.05) t.f = 'vent';
    }
    natWonders(G, lp);
    resources(G, lp);
    startSpots(G, lp, mass);
    for (const t of T) { delete t._w; delete t._te; delete t._big; }
    return G;
  };

  // Rivers run along tile edges. Every corner of the grid gets a downhill way to the sea, then the busiest paths become rivers.
  function rivers(G, el, lnd) {
    const { W, H, tiles: T } = G, N = W * H, nb = (p, d) => p < 0 ? -1 : AJ.nb(G, p, d);
    // vertex v = p*2 (north corner) or p*2+1 (south corner)
    const adj = v => {
      const p = v >> 1, s = v & 1, a = s ? 4 : 2, b = s ? 5 : 1, A = nb(p, a), B = nb(p, b), r = [];
      if (A >= 0) r.push([A * 2 + (1 - s), p, a]);
      if (B >= 0) r.push([B * 2 + (1 - s), p, b]);
      if (A >= 0 && B >= 0) { const C = nb(A, s ? 5 : 1); if (C >= 0) r.push([C * 2 + (1 - s), A, 0]); }
      return r;
    };
    const tl = v => { const p = v >> 1, s = v & 1; return [p, nb(p, s ? 4 : 2), nb(p, s ? 5 : 1)]; };
    const hv = new Float32Array(N * 2), to = new Int32Array(N * 2).fill(-2), via = new Array(N * 2);
    const heap = new AJ.Heap();
    for (let v = 0; v < N * 2; v++) {
      const t = tl(v); let h = 0, w = false, n = 0;
      for (const p of t) if (p >= 0) { n++; h += el[p] + T[p].h * 0.35; if (!lnd[p]) w = true; }
      hv[v] = h / n + AJ.rnd(G) * 0.05; if (t[1] < 0 || t[2] < 0) continue;
      if (w && t.some(p => lnd[p])) { to[v] = -1; heap.push(-9, v); }
    }
    const order = [];
    while (heap.size) { const v = heap.pop(); order.push(v); for (const [u, p, d] of adj(v)) if (to[u] === -2 && tl(u).every(q => q >= 0 && lnd[q])) { to[u] = v; via[u] = [p, d]; heap.push(Math.max(hv[u], hv[v]), u); } }
    const acc = new Float32Array(N * 2);
    for (let i = order.length - 1; i >= 0; i--) { const v = order[i]; let wet = 0; for (const p of tl(v)) if (p >= 0 && lnd[p]) wet += (T[p]._w > 0.42 ? 1 : 0.35) * (T[p].h === 2 ? 2 : 1); acc[v] += wet / 3; if (to[v] >= 0) acc[to[v]] += acc[v]; }
    G.riv = [];
    for (const v of order) if (to[v] >= 0 && acc[v] > 6.5) {
      const [p, d] = via[v], q = nb(p, d), sz = acc[v] > 34 ? 3 : acc[v] > 17 ? 2 : 1;
      T[p].rv |= 1 << d; T[q].rv |= 1 << ((d + 3) % 6); G.riv.push([v, to[v], sz]);
      if (sz >= 2) { T[p]._big = 1; T[q]._big = 1; }
    }
  }

  function natWonders(G, lp) {
    const T = G.tiles, n = Math.max(2, Math.round(G.W * G.H / 620)), ids = AJ.shuffle(G, Object.keys(D.nwonder)).slice(0, n + 1); const used = [];
    if (!ids.includes('jackrest')) ids[0] = 'jackrest';
    ids.slice(0, n + 1).forEach(id => {
      const w = D.nwonder[id];
      for (let k = 0; k < 400; k++) {
        const p = w.on === 'sea' ? AJ.ri(G, T.length) : AJ.pick(G, lp), t = T[p]; const y = (p / G.W) | 0; if (y < 4 || y > G.H - 5) continue;
        if (w.on === 'sea' ? t.t !== 'coast' || t.f : t.h === 2 || t.t === 'snow') continue;
        if (used.some(u => AJ.dist(G, u, p) < 9)) continue;
        t.nw = id; t.f = null; t.h = 0; used.push(p); break;
      }
    });
    G.nwAt = used;
  }

  AJ.fitsRes = function (t, on) {
    if (t.h === 2 || t.nw) return false;
    const key = t.h === 1 ? (t.f === 'jungle' ? 'junglehills' : t.t === 'desert' ? 'deserthills' : 'hills') : null;
    if (key) { if (t.f === 'forest' && on.includes('forest')) return true; if (t.f && t.f !== 'jungle') return false; return on.includes(key); }
    if (t.f) return on.includes(t.f) || (t.f === 'flood' && t.t === 'desert' && on.includes('desertflood'));
    return on.includes(t.t);
  };
  function resources(G, lp) {
    const T = G.tiles, R = D.res, N = T.length, near = (p, d, f) => AJ.within(G, p, d).some(q => T[q].r && f(T[q].r));
    const sea = []; for (let p = 0; p < N; p++) if (T[p].t === 'coast' && !T[p].f && !T[p].nw) sea.push(p);
    const all = lp.concat(sea);
    // luxuries: each region of land gets its own few kinds, so nations have reasons to trade
    const lux = AJ.shuffle(G, Object.keys(R).filter(k => R[k].cls === 'l'));
    const nc = G.conts.length - 1, byC = {}; for (let c = 1; c <= nc; c++) byC[c] = []; const seaLux = lux.filter(k => R[k].imp === 'boats'), landLux = lux.filter(k => R[k].imp !== 'boats');
    let li = 0; for (let c = 1; c <= nc; c++) for (let k = 0; k < 4; k++) byC[c].push(landLux[li++ % landLux.length]);
    const put = (list, id, n, d) => { const on = R[id].on.split(','); let c = 0; AJ.shuffle(G, list); for (const p of list) { if (c >= n) break; const t = T[p]; if (t.r || !AJ.fitsRes(t, on)) continue; if (near(p, d, r => r === id) || near(p, 1, () => true) && AJ.rnd(G) < 0.8) continue; t.r = id; c++; } return c; };
    for (let c = 1; c <= nc; c++) { const area = lp.filter(p => T[p].cn === c); const n = Math.max(2, Math.round(area.length / 48)); let extra = 0; for (const id of byC[c]) { const got = put(area.slice(), id, n, 3); extra += n - got; } for (let k = 0; k < 6 && extra > 0; k++) extra -= put(area.slice(), AJ.pick(G, landLux), Math.min(extra, 2), 3); }
    for (const id of seaLux) put(sea.slice(), id, Math.round(sea.length / 55), 4);
    const per = lp.length;
    for (const [id, k] of [['horses', 62], ['iron', 58], ['sulphur', 68], ['coal', 66], ['oil', 60], ['titanium', 66], ['lithium', 76]]) {
      const n = Math.max(4, Math.round(per / k)); const list = id === 'oil' ? all.slice() : lp.slice(); let g = put(list, id, n, 5); if (g < n * 0.7) for (const p of AJ.shuffle(G, lp.slice())) { if (g >= n) break; const t = T[p]; if (!t.r && !t.nw && t.h < 2 && !t.f && !near(p, 3, r => r === id)) { t.r = id; g++; } }
    }
    for (const id in R) if (R[id].cls === 'b') put(R[id].imp === 'boats' ? sea.slice() : lp.slice(), id, Math.round(R[id].imp === 'boats' ? sea.length / 26 : per / 58), 2);
  }

  AJ.tileGood = function (G, p) { // rough worth of a tile to a young city
    const t = G.tiles[p]; if (t.h === 2) return 0.3; let v = 0; const y = Object.assign({}, D.terrain[t.t].y);
    const add = o => { for (const k in o) y[k] = (y[k] || 0) + o[k]; };
    if (t.h === 1) add(D.hill); if (t.f) add(D.feature[t.f].y); if (t.r) { const r = D.res[t.r]; if (r.cls !== 's') add(r.y); v += r.cls === 'l' ? 2.4 : r.cls === 'b' ? 0.8 : 0.4; } if (t.nw) v += 3;
    if (t.f === 'flood') v += 1.6; if (t.t === 'ocean') v -= 1; if (t.f === 'ice') return 0;
    v += (y.food || 0) * 1.5 + (y.prod || 0) * 1.55 + (y.gold || 0) * 0.5 + ((y.sci || 0) + (y.cul || 0) + (y.fai || 0)) * 0.9;
    return Math.max(0, v);
  };
  AJ.freshAt = function (G, p) {
    const t = G.tiles[p]; if (t.rv) return true;
    for (const q of AJ.nbs(G, p)) { const n = G.tiles[q]; if (n.t === 'lake' || n.f === 'oasis' || n.nw === 'glasswater' || n.nw === 'kettle') return true; }
    return false;
  };
  AJ.coastAt = (G, p) => AJ.nbs(G, p).some(q => G.tiles[q].t === 'coast' || G.tiles[q].t === 'ocean');
  AJ.siteScore = function (G, p) {
    const T = G.tiles; let s = 0;
    const w = AJ.within(G, p, 3); w.forEach((q, i) => { s += AJ.tileGood(G, q) * (i < 7 ? 1.25 : i < 19 ? 0.8 : 0.3); });
    s *= AJ.freshAt(G, p) ? 1.32 : AJ.coastAt(G, p) ? 1.12 : 0.85; if (T[p].h === 1) s *= 1.04; let pr = T[p].h === 1 ? 2 : 1; w.forEach((q, i) => { if (!i || i > 18) return; const t = T[q]; if (t.h === 1) pr += 1; if (t.f === 'forest') pr += 1; if (t.t === 'plains' && t.h < 2) pr += 0.6; }); if (pr < 7) s *= 0.72 + pr * 0.04;
    return s;
  };
  function startSpots(G, lp, mass) {
    const T = G.tiles, H = G.H, nM = G.setup.nations.length, nC = G.setup.cs.length;
    const big = G.mass; const sc = new Map();
    for (const p of lp) { const t = T[p], y = (p / G.W) | 0; if (t.h === 2 || t.nw || t.f === 'oasis' || t.t === 'snow' || y < 3 || y > H - 4) continue; sc.set(p, AJ.siteScore(G, p)); }
    const c = [...sc.keys()], okM = c.filter(p => big[mass[p]] >= 26);
    const pool = okM.length > 60 ? okM : c;
    const vals = pool.map(p => sc.get(p)).sort((a, b) => b - a), good = vals[Math.floor(vals.length * 0.45)];
    const cand = pool.filter(p => sc.get(p) >= good);
    // spread majors: farthest-point picks, best of several tries
    let best = null, bv = -1;
    for (let k = 0; k < 14; k++) {
      const pts = [AJ.pick(G, cand)]; let mn = 1e9;
      while (pts.length < nM) { let b = -1, bd = -1; for (const p of cand) { let d = 1e9; for (const q of pts) { const e = AJ.dist(G, p, q); if (e < d) d = e; } const v = d + sc.get(p) / 40; if (v > bd) { bd = v; b = p; } } pts.push(b); mn = Math.min(mn, bd); }
      const cnt = {}; pts.forEach(p => { cnt[mass[p]] = (cnt[mass[p]] || 0) + 1; }); let crowd = 0; for (const m in cnt) crowd = Math.max(crowd, cnt[m] * 55 / big[m]);
      const v = mn - Math.max(0, crowd - 1) * 5 + pts.reduce((s, p) => s + sc.get(p), 0) / nM / 25; if (v > bv) { bv = v; best = pts; }
    }
    // shift each start to the best tile nearby, then match nations to the land they like
    best = best.map(p => AJ.maxBy(AJ.within(G, p, 3).filter(q => sc.has(q)), q => sc.get(q) - AJ.dist(G, p, q) * 2) || p);
    const like = (nid, p) => {
      const s = D.nation[nid].start; let v = 0; const w = AJ.within(G, p, 4); const n = f => w.filter(q => f(T[q])).length;
      if (s === 'coast') v = AJ.coastAt(G, p) ? 14 + n(t => t.t === 'coast') * 0.3 : -8; else if (s === 'desert') v = n(t => t.t === 'desert') * 1.4; else if (s === 'plains') v = n(t => t.t === 'plains' && !t.h) * 0.9 + n(t => t.r === 'horses') * 4;
      else if (s === 'mountain') v = n(t => t.h === 2) * 2.4; else if (s === 'forest') v = n(t => t.f === 'forest') * 1.2; else if (s === 'hills') v = n(t => t.h === 1) * 0.9; else if (s === 'tundra') v = n(t => t.t === 'tundra' || t.t === 'snow') * 1.8; else if (s === 'river') v = T[p].rv ? 12 : 0; else if (s === 'jungle') v = n(t => t.f === 'jungle') * 1.6; else v = 4;
      return v;
    };
    const left = best.slice(), at = {}; const order = G.setup.nations.map((n, i) => i).sort((a, b) => (D.nation[G.setup.nations[a]].start === 'any') - (D.nation[G.setup.nations[b]].start === 'any'));
    for (let round = 0; round < order.length; round++) { let bi = 0, bl = 0, b = -1e9; for (const i of order) if (at[i] === undefined) for (let j = 0; j < left.length; j++) { const v = like(G.setup.nations[i], left[j]) - (D.nation[G.setup.nations[i]].start === 'any' ? 50 : 0); if (v > b) { b = v; bi = i; bl = j; } } at[bi] = left[bl]; left.splice(bl, 1); }
    G.starts = G.setup.nations.map((n, i) => at[i]);
    // even out the starts: fresh water kept by choice of site; add food and production where a start is poor
    const avg = G.starts.reduce((s, p) => s + sc.get(p), 0) / nM;
    G.starts.forEach((p, i) => {
      const nid = G.setup.nations[i], s = D.nation[nid].start, ring = AJ.within(G, p, 3).slice(1); let t = 0;
      if (s === 'desert') ring.slice(0, 18).forEach(q => { const k = T[q]; if ((k.t === 'plains' || k.t === 'grass') && !k.r && AJ.rnd(G) < 0.45 && !k.f) k.t = 'desert'; });
      if (s === 'tundra') ring.forEach(q => { const k = T[q]; if ((k.t === 'plains' || k.t === 'grass') && !k.r && k.f !== 'jungle' && k.f !== 'marsh' && AJ.rnd(G) < 0.5) k.t = 'tundra'; });
      if (s === 'mountain' && ring.filter(q => T[q].h === 2).length < 2) { let c2 = 0; for (const q of ring.slice(6)) if (c2 < 3 && !T[q].r && !AJ.isW(T[q]) && !T[q].nw && !G.starts.includes(q)) { T[q].h = 2; T[q].f = null; c2++; } }
      if (s === 'jungle' && ring.filter(q => T[q].f === 'jungle').length < 4) { let c2 = 0; for (const q of ring) if (c2 < 5 && !AJ.isW(T[q]) && T[q].h < 2 && !T[q].r && !T[q].nw && (T[q].t === 'grass' || T[q].t === 'plains')) { T[q].f = 'jungle'; c2++; } }
      if (s === 'forest' && ring.filter(q => T[q].f === 'forest').length < 5) { let c2 = 0; for (const q of ring) if (c2 < 5 && !AJ.isW(T[q]) && T[q].h < 2 && !T[q].r && !T[q].nw && !T[q].f && T[q].t !== 'desert') { T[q].f = 'forest'; c2++; } }
      while (AJ.siteScore(G, p) < avg * 1.0 && t++ < 9) {
        const q = AJ.pick(G, ring.slice(0, 18)), k = T[q]; if (k.r || k.nw || k.h === 2) continue;
        if (AJ.isW(k)) { if (k.t === 'coast' && !k.f) k.r = AJ.pick(G, ['herring', 'crabs']); continue; }
        if (k.f === 'flood') k.r = 'barley'; else if (k.f === 'jungle') k.r = 'figs'; else if (k.f === 'forest') k.r = 'elk'; else if (k.f === 'marsh') k.r = 'rice'; else if (k.f) continue; else if (k.h) k.r = AJ.pick(G, k.t === 'desert' ? ['clay'] : ['goats', 'stone', 'clay']); else if (k.t === 'grass') k.r = AJ.pick(G, ['oxen', 'beans', 'rice', 'stone']); else if (k.t === 'plains') k.r = 'barley'; else if (k.t === 'tundra') k.r = 'elk'; else if (k.t === 'desert') { k.f = AJ.rnd(G) < 0.4 ? 'oasis' : null; }
      }
      // horses and iron somewhere near every start
      for (const id of ['horses', 'iron']) { const w = AJ.within(G, p, 6).slice(1); if (!w.some(q => T[q].r === id)) { const on = D.res[id].on.split(','); const o = w.slice(18).filter(q => !T[q].r && !T[q].nw && !T[q].f && !AJ.isW(T[q]) && AJ.fitsRes(T[q], on)); if (o.length) T[AJ.pick(G, o)].r = id; } }
      if (T[p].r) T[p].r = null; if (T[p].f && T[p].f !== 'flood') T[p].f = null;
      if (!T[p].rv && !AJ.freshAt(G, p) && !AJ.coastAt(G, p)) { const q = ring.slice(0, 6).find(q => !G.starts.includes(q) && T[q].h < 2 && !T[q].nw && !T[q].r); if (q !== undefined) { T[q].t = 'lake'; T[q].h = 0; T[q].f = null; T[q].cn = 0; } }
    });
    // free cities take good land away from everyone
    G.csAt = []; const taken = G.starts.slice();
    for (let i = 0; i < nC; i++) { let b = -1, bv2 = -1; for (let k = 0; k < 160; k++) { const p = AJ.pick(G, c); if (T[p].h === 2 || AJ.isW(T[p]) || T[p].nw) continue; let d = 1e9; for (const q of taken) d = Math.min(d, AJ.dist(G, p, q)); if (d < 6) continue; const v = Math.min(d, 9) * 4 + sc.get(p) * 0.3 + (AJ.coastAt(G, p) ? 4 : 0); if (v > bv2) { bv2 = v; b = p; } } if (b >= 0) { taken.push(b); G.csAt.push(b); if (T[b].r) T[b].r = null; if (T[b].f !== 'flood') T[b].f = null; } }
  }
})(globalThis.AJ = globalThis.AJ || {});
