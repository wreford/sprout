// Bloom's world: two colonies in one arena, a turn at a time. The genes, each creature's life and the rival are Sprout
// (genes.sp); this is the host: the creatures' numbers in typed arrays, the turn (all or nothing, its events kept in
// SQLite), the waits' index, and the brains (a gene combination's pulls, as one Sprout run over its creatures,
// compiled to WebAssembly by 2/sprout/wasm.js when the combination becomes common).
import { sprout, text, sqlite, seeded } from '../lab.js';

export const W = 1600, H = 1000, MAX = 16000, FOODMAX = 6000, CELL = 64, GEN = 60, ROUND = 3600, FOUNDERS = 160, CAP = 6000;
export const PATTERNS = ['food-in-reach', 'carrion-in-reach', 'prey-in-reach', 'full', 'mate'];
const SLOTS = ['mouth', 'skin', 'tail', 'heart', 'gut'], COMMON = 80, THINK = 4, SLOWBUDGET = 40;

// ---- Sprout: the genes page, read once
export async function genes() {
  const { C, up } = await sprout(), src = await text('2/lab/bloom/genes.sp');
  await import('../../sprout/wasm.js');
  const page = C.exec(C.load(src, 'genes.sp'), up).cell, sc = C.scope(page, up), w = k => C.get(page, k, up);
  const call = (k, v) => C.call(w(k), C.fromJS(v), up);
  const names = C.toJS(w('genes')), notes = {};
  for (const n of names) notes[n] = String(C.toJS(C.get(page, '#' + n, up)) ?? '').replace(/ Example: .*$/, '');
  const pulls = new Set(names.filter(n => C.get(page, n + '-pull', up) !== undefined));
  return { C, up, page, sc, src, names, notes, pulls, call, w };
}

// ---- a gene combination: spliced in Sprout (a clash is Sprout's own error, kept as the reason), its life and its brain
export class Combos {
  constructor(S) { this.S = S; this.by = new Map(); this.list = []; this.log = [] }
  key(gs) { const o = this.S.names; return [...new Set(gs)].sort((a, b) => o.indexOf(a) - o.indexOf(b)).join('+') }
  get(gs) {
    const key = this.key(gs); let c = this.by.get(key); if (c) return c;
    const { C, up, call } = this.S, genes = key ? key.split('+') : [];
    c = { key, genes, id: this.list.length, n: [0, 0], fast: -1, born: 0 };
    try { const g = call('splice', genes); c.t = C.toJS(g); c.life = C.toJS(C.call(this.S.w('life'), g, up)).map(s => [PATTERNS.indexOf(s.wait), s.do]) }
    catch (e) { c.clash = (e.msg ?? e.message).replace(/^genes\.sp line \d+: /, ''); c.slot = SLOTS.find(s => c.clash.startsWith(s + ' ')) }
    if (!c.clash) this.brain(c);
    this.by.set(key, c); this.list.push(c); return c;
  }
  brain(c) {   // the pulls of its genes, added: one Sprout run over every creature it is asked about, along one axis
    const p = c.genes.filter(g => this.S.pulls.has(g)); if (!p.length) return;
    c.src = `think : [es | es each [e | 0${p.map(g => ` + (${g}-pull e)`).join('')}]]`;
    const { C, sc, up } = this.S; c.think = C.get(C.exec(C.load(c.src, c.key), sc).cell, 'think', sc);
  }
}

// ---- the creatures, as columns
const F32 = n => new Float32Array(n), I32 = n => new Int32Array(n);
export function arrays() {
  return { x: F32(MAX), y: F32(MAX), vx: F32(MAX), vy: F32(MAX), e: F32(MAX), hp: F32(MAX), age: F32(MAX), sx: F32(MAX), sy: F32(MAX),
    col: I32(MAX), combo: I32(MAX), cd: I32(MAX), alive: new Uint8Array(MAX), n: 0,
    fx: F32(FOODMAX), fy: F32(FOODMAX), ft: new Uint8Array(FOODMAX), fn: 0 };
}
const COLS = ['x', 'y', 'vx', 'vy', 'e', 'hp', 'age', 'sx', 'sy', 'col', 'combo', 'cd', 'alive'], FCOLS = ['fx', 'fy', 'ft'];
export function snapshot(A, rng) {   // the whole world as bytes: kept a generation at a time, and the turn's undo
  const n = A.n, fn = A.fn, parts = [new Float64Array([n, fn, rng])];
  for (const k of COLS) parts.push(A[k].slice(0, n)); for (const k of FCOLS) parts.push(A[k].slice(0, fn));
  const size = parts.reduce((s, p) => s + p.byteLength + 7 & ~7, 0), out = new Uint8Array(size); let o = 0;
  for (const p of parts) { out.set(new Uint8Array(p.buffer, p.byteOffset, p.byteLength), o); o += p.byteLength + 7 & ~7 } return out;
}
export function restore(A, b) {
  const head = new Float64Array(b.buffer, b.byteOffset, 3), n = head[0], fn = head[1]; let o = 24;
  const take = (k, m) => { const T = A[k].constructor, bytes = m * T.BYTES_PER_ELEMENT, src = new T(b.slice(o, o + bytes).buffer); A[k].fill(0); A[k].set(src); o += bytes + 7 & ~7 };
  for (const k of COLS) take(k, n); for (const k of FCOLS) take(k, fn); A.n = n; A.fn = fn; return head[2];
}

// ---- SQLite: the turns' events, every generation's census and the world as it was
const SCHEMA = `
create table rounds (round integer primary key, player text, rival text, winner integer, turns integer);
create table combos (id integer primary key, key text, genes integer, clash text);
create table events (round integer, turn integer, kind text, colony integer, combo integer, cause text);
create table census (round integer, gen integer, turn integer, colony integer, combo integer, n integer, energy real);
create table snaps (round integer, gen integer, turn integer, world blob, fast text, primary key (round, gen));
create table compiled (round integer, turn integer, combo integer, ms real, js_us real, wasm_us real);
create index events_kind on events (round, kind);
create index census_gen on census (round, gen);`;
export async function store() {
  const S = await sqlite(), db = new S.oo1.DB(':memory:'); db.exec(SCHEMA); return db;
}

// ---- the world
export class World {
  constructor(S, db) {
    this.S = S; this.db = db; this.A = arrays(); this.combos = new Combos(S); this.round = 0; this.turn = 0; this.rng = 1;
    this.waits = PATTERNS.map(() => []);   // the index: for each pattern, who waits for it
    this.grid = new Int32Array(Math.ceil(W / CELL) * Math.ceil(H / CELL) * 2); this.order = new Int32Array(MAX); this.forder = new Int32Array(FOODMAX); this.fgrid = new Int32Array(this.grid.length);
    this.near = { food: new Int32Array(MAX), kin: new Int32Array(MAX), foe: new Int32Array(MAX), carr: new Int32Array(MAX), fd: F32(MAX), kd: F32(MAX), td: F32(MAX), cdist: F32(MAX) };
    this.cursor = 0; this.stats = { brainMs: 0, slowN: 0, fastN: 0, turnMs: 0 }; this.news = []; this.fastAt = new Map();
    this.ins = { ev: db.prepare('insert into events values (?, ?, ?, ?, ?, ?)'), census: db.prepare('insert into census values (?, ?, ?, ?, ?, ?, ?)'), combo: db.prepare('insert into combos values (?, ?, ?, ?)') };
    this.kept = 0;
  }
  rand() { const r = seeded(this.rng)(); this.rng = (this.rng * 1103515245 + 12345) >>> 0 || 1; return r }
  combo(gs) { const n = this.combos.list.length, c = this.combos.get(gs);
    if (this.combos.list.length > n) this.ins.combo.bind([c.id, c.key, c.genes.length, c.clash ?? null]).stepReset(); return c }
  // a new round: each side's founders, from its genes
  start(player, rival, seed) {
    this.round++; this.turn = 0; this.rng = seed >>> 0 || 1; const A = this.A; A.n = 0; A.fn = 0; this.fastAt.clear();
    for (const c of this.combos.list) { c.fast = -1; c.n = [0, 0] }
    this.db.exec({ sql: 'insert into rounds values (?, ?, ?, null, null)', bind: [this.round, player.join('+'), rival.join('+')] });
    [player, rival].forEach((gs, col) => { const c = this.combo(gs);
      for (let i = 0; i < FOUNDERS; i++) { const a = this.rand() * 6.283, r = 60 + this.rand() * 90; this.add(col, c.id, (col ? W - 560 : 560) + Math.cos(a) * r, H / 2 + Math.sin(a) * r * 1.6, 0.55) } });
    for (let i = 0; i < 2500; i++) this.plankton(this.rand() * W, this.rand() * H);
    this.bloom = [W / 2, H / 2]; this.sense(); this.rewait(); this.census(); return this;
  }
  add(col, combo, x, y, e) {
    const A = this.A; if (A.n >= MAX) return -1; const i = A.n++;
    A.x[i] = x; A.y[i] = y; A.vx[i] = 0; A.vy[i] = 0; A.e[i] = e; A.hp[i] = 1; A.age[i] = 0; A.sx[i] = 0; A.sy[i] = 0; A.col[i] = col; A.combo[i] = combo; A.cd[i] = 0; A.alive[i] = 1;
    this.combos.list[combo].n[col]++; return i;
  }
  plankton(x, y, t = 0) { const A = this.A; if (A.fn >= FOODMAX) return; const k = A.fn++; A.fx[k] = Math.min(W - 1, Math.max(0, x)); A.fy[k] = Math.min(H - 1, Math.max(0, y)); A.ft[k] = t }
  rewait() { this.waits = PATTERNS.map(() => []); const A = this.A, L = this.combos.list;
    for (let i = 0; i < A.n; i++) if (A.alive[i]) for (const [p] of L[A.combo[i]].life) this.waits[p].push(i) }

  // a turn: all or nothing. The world is kept first; anything that throws puts it back and rolls the events back.
  step() {
    const t0 = performance.now(), undo = snapshot(this.A, this.rng), rng = this.rng, n0 = this.combos.list.length;
    this.db.exec('begin'); this.ev = { born: 0, died: 0, fights: 0, stillborn: 0 };
    try { this.tick(); this.turn++; if (this.turn % GEN === 0) this.census(); this.db.exec('commit') }
    catch (e) { this.db.exec('rollback'); restore(this.A, undo); this.rng = rng; this.combos.list.length = n0; this.rewait(); throw e }
    this.stats.turnMs = performance.now() - t0;
  }
  ending() { const [a, b] = this.counts(); return a === 0 || b === 0 || this.turn >= ROUND }
  counts() { const A = this.A, c = [0, 0]; for (let i = 0; i < A.n; i++) if (A.alive[i]) c[A.col[i]]++; return c }
  finish() { const [a, b] = this.counts(), win = a === b ? -1 : a > b ? 0 : 1; this.db.exec({ sql: 'update rounds set winner = ?, turns = ? where round = ?', bind: [win, this.turn, this.round] }); return win }

  log(kind, i, cause = null, combo) { this.ins.ev.bind([this.round, this.turn, kind, this.A.col[i], combo ?? this.A.combo[i], cause]).stepReset() }

  census() {   // a generation: who's alive by combination, kept with the whole world, so it can be watched again
    const A = this.A, gen = this.turn / GEN | 0, m = new Map();
    for (let i = 0; i < A.n; i++) if (A.alive[i]) { const k = A.combo[i] * 2 + A.col[i], v = m.get(k) ?? [0, 0]; v[0]++; v[1] += A.e[i]; m.set(k, v) }
    for (const [k, [n, e]] of m) this.ins.census.bind([this.round, gen, this.turn, k & 1, k >> 1, n, e / n]).stepReset();
    // a combination that has become common gets its brain compiled (its creatures then think every few turns)
    for (const c of this.combos.list) if (c.fast < 0 && c.think && c.n[0] + c.n[1] >= COMMON) { c.fast = this.turn; this.compile(c) }
    const fast = this.combos.list.filter(c => c.fast >= 0).map(c => c.id).join(',');
    this.db.exec({ sql: 'insert or replace into snaps values (?, ?, ?, ?, ?)', bind: [this.round, gen, this.turn, this.compact(), fast] });
  }
  compact() { this.squeeze(); return snapshot(this.A, this.rng) }
  squeeze() {   // the dead dropped from the columns (their places reused), the waits made again
    const A = this.A; let j = 0;
    for (let i = 0; i < A.n; i++) if (A.alive[i]) { if (i !== j) for (const k of COLS) A[k][j] = A[k][i]; j++ }
    A.n = j; this.rewait();
  }
  back(gen) {   // the world as it was at a generation of this round: watched again from there, the same draws
    const r = this.db.selectObject('select turn, world, fast from snaps where round = ? and gen = ?', [this.round, gen]); if (!r) return false;
    this.rng = restore(this.A, r.world); this.turn = r.turn;
    const fast = new Set(r.fast ? r.fast.split(',').map(Number) : []);
    for (const c of this.combos.list) { c.fast = fast.has(c.id) ? 0 : -1; c.n = [0, 0] }
    const A = this.A; for (let i = 0; i < A.n; i++) if (A.alive[i]) this.combos.list[A.combo[i]].n[A.col[i]]++;
    this.db.exec({ sql: 'delete from snaps where round = ? and gen > ?', bind: [this.round, gen] });
    for (const t of ['events', 'census']) this.db.exec({ sql: `delete from ${t} where round = ? and ${t === 'events' ? 'turn' : 'gen'} > ?`, bind: [this.round, t === 'events' ? r.turn : gen] });
    this.db.exec({ sql: 'delete from compiled where round = ? and turn > ?', bind: [this.round, r.turn] });
    this.rewait(); return true;
  }

  // measured on this device: the combination's brain, run in Sprout as written and then as WebAssembly, on its creatures
  compile(c) {
    const { C } = this.S, A = this.A, ids = []; for (let i = 0; i < A.n && ids.length < 400; i++) if (A.alive[i] && A.combo[i] === c.id) ids.push(i);
    const es = this.views(ids, 0), W8 = { ...C.use };
    let js, wa, ms;
    try {
      C.choose({ numbers: 'js' }); C.call(c.think, es, this.S.up); let t = performance.now(); C.call(c.think, es, this.S.up); js = (performance.now() - t) * 1000 / ids.length;
      C.choose({ numbers: 'wasm' }); const W0 = performance.now(); C.call(c.think, es, this.S.up); ms = performance.now() - W0;
      t = performance.now(); for (let k = 0; k < 5; k++) C.call(c.think, es, this.S.up); wa = (performance.now() - t) * 1000 / 5 / ids.length;
    } finally { C.choose(W8) }
    c.js = js; c.wasm = wa; c.ms = ms;
    this.db.exec({ sql: 'insert into compiled values (?, ?, ?, ?, ?, ?)', bind: [this.round, this.turn, c.id, ms, js, wa] });
    this.news.push({ kind: 'compiled', c });
  }
  views(ids, axis) {   // what each creature sees along one axis, as records Sprout reads (f food, k kin, t stranger, d its distance, n fullness)
    const A = this.A, N = this.near, out = new Array(ids.length);
    for (let j = 0; j < ids.length; j++) { const i = ids[j], P = axis ? A.y : A.x, p = P[i];
      const dir = (k, d) => k < 0 ? 0 : ((k >= 0 ? (axis ? (k >= 1e6 ? A.fy[k - 1e6] : A.y[k]) : (k >= 1e6 ? A.fx[k - 1e6] : A.x[k])) : p) - p) / Math.max(d, 1);
      const fk = N.food[i] >= 0 ? 1e6 + N.food[i] : N.carr[i] >= 0 ? 1e6 + N.carr[i] : -1, fd = N.food[i] >= 0 ? N.fd[i] : N.cdist[i];
      const far = (q, r) => { const d = Math.hypot(q[0] - A.x[i], q[1] - A.y[i]); return ((axis ? q[1] : q[0]) - p) / Math.max(d, 1) * r };   // scent: the bloom, the strangers' colony, faint
      out[j] = { f: fk < 0 ? far(this.bloom, 0.5) : dir(fk, fd), k: dir(N.kin[i], N.kd[i]), t: N.foe[i] < 0 ? far(this.scent[1 - A.col[i]], 0.6) : dir(N.foe[i], N.td[i]), d: N.foe[i] < 0 ? 1 : Math.min(1, N.td[i] / 90), n: Math.min(1, A.e[i]) } }
    return this.S.C.fromJS(out);
  }
  think() {   // brains: a compiled combination's creatures every THINK turns (a quarter each turn); the rest share a small budget, as Sprout runs them
    const { C, up } = this.S, A = this.A, L = this.combos.list, groups = new Map(), t0 = performance.now(); let slow = 0, fast = 0;
    for (let i = 0; i < A.n; i++) if (A.alive[i]) { const c = L[A.combo[i]]; if (!c.think) continue;
      if (c.fast >= 0) { if ((i + this.turn) % THINK === 0) { (groups.get(c) ?? groups.set(c, []).get(c)).push(i); fast++ } } }
    const slowOnes = []; for (let k = 0; k < A.n && slowOnes.length < SLOWBUDGET; k++) { const i = (this.cursor + k) % A.n; if (A.alive[i] && L[A.combo[i]].think && L[A.combo[i]].fast < 0) slowOnes.push(i) }
    this.cursor = (this.cursor + Math.max(1, slowOnes.length * 3)) % Math.max(1, A.n);
    for (const i of slowOnes) { const c = L[A.combo[i]]; (groups.get(c) ?? groups.set(c, []).get(c)).push(i); slow++ }
    const was = { ...C.use };
    try { for (const [c, ids] of groups) { C.choose({ numbers: c.fast >= 0 ? 'wasm' : 'js' });
      const gx = C.toJS(C.call(c.think, this.views(ids, 0), up)), gy = C.toJS(C.call(c.think, this.views(ids, 1), up));
      ids.forEach((i, j) => { A.sx[i] = gx[j]; A.sy[i] = gy[j] }) } } finally { C.choose(was) }
    this.stats.brainMs = performance.now() - t0; this.stats.slowN = slow; this.stats.fastN = fast;
  }

  sense() {   // the turn's spatial index: creatures and food bucketed by cell; each creature's nearest food, kin and stranger
    const A = this.A, N = this.near, L = this.combos.list, gw = Math.ceil(W / CELL), gh = Math.ceil(H / CELL), cells = gw * gh;
    const bucket = (n, X, Y, ok, grid, order) => { const cnt = new Int32Array(cells + 1);
      for (let i = 0; i < n; i++) if (ok(i)) cnt[1 + ((Y[i] / CELL | 0) * gw + (X[i] / CELL | 0))]++;
      for (let c = 0; c < cells; c++) cnt[c + 1] += cnt[c];
      for (let c = 0; c < cells; c++) { grid[c * 2] = cnt[c]; grid[c * 2 + 1] = cnt[c] }
      for (let i = 0; i < n; i++) if (ok(i)) { const c = (Y[i] / CELL | 0) * gw + (X[i] / CELL | 0); order[grid[c * 2 + 1]++] = i } };
    bucket(A.n, A.x, A.y, i => A.alive[i], this.grid, this.order); bucket(A.fn, A.fx, A.fy, () => true, this.fgrid, this.forder);
    const G = this.grid, O = this.order, FG = this.fgrid, FO = this.forder, cen = [[0, 0, 0], [0, 0, 0]];
    for (let i = 0; i < A.n; i++) if (A.alive[i]) { const c = cen[A.col[i]]; c[0] += A.x[i]; c[1] += A.y[i]; c[2]++ }
    this.scent = cen.map(c => c[2] ? [c[0] / c[2], c[1] / c[2]] : [W / 2, H / 2]);
    const flag = new Uint8Array(L.length); L.forEach((c, k) => { const t = c.t ?? {}; flag[k] = (t.mouth === 'jaws' || t.mouth === 'acid' ? 1 : 0) | (t.disguise ? 2 : 0) | (t.lure ? 4 : 0) });
    const AX = A.x, AY = A.y, AC = A.col, AK = A.combo, FX = A.fx, FY = A.fy, FT = A.ft;
    for (let i = 0; i < A.n; i++) { if (!A.alive[i]) continue;
      const x = AX[i], y = AY[i], cx = x / CELL | 0, cy = y / CELL | 0, col = AC[i], hunter = flag[AK[i]] & 1;
      let bf = 1e9, f = -1, bc = 1e9, cr = -1, bk = 1e9, k = -1, bt = 1e9, t = -1;
      for (let yy = cy - 1; yy <= cy + 1; yy++) { if (yy < 0 || yy >= gh) continue; for (let xx = cx - 1; xx <= cx + 1; xx++) { if (xx < 0 || xx >= gw) continue; const c = yy * gw + xx;
        for (let q = FG[c * 2], e = Math.min(FG[c * 2 + 1], q + 10); q < e; q++) { const j = FO[q], dx = FX[j] - x, dy = FY[j] - y, d = dx * dx + dy * dy; if (FT[j]) { if (d < bc) { bc = d; cr = j } } else if (d < bf) { bf = d; f = j } }
        for (let q = G[c * 2], e = Math.min(G[c * 2 + 1], q + 14); q < e; q++) { const j = O[q]; if (j === i) continue; const dx = AX[j] - x, dy = AY[j] - y, d = dx * dx + dy * dy;
          if (AC[j] === col) { if (d < bk) { bk = d; k = j } } else { const fl = flag[AK[j]]; if (hunter && fl & 2) continue; const dd = hunter && fl & 4 ? d * 0.45 : d; if (dd < bt) { bt = dd; t = j } } } } }
      N.food[i] = f; N.fd[i] = Math.sqrt(bf); N.carr[i] = cr; N.cdist[i] = Math.sqrt(bc); N.kin[i] = k; N.kd[i] = Math.sqrt(bk); N.foe[i] = t; N.td[i] = Math.sqrt(bt);
    }
  }

  tick() {
    const A = this.A, L = this.combos.list, N = this.near, T = this.turn;
    this.sense(); this.think();
    // the current, and plankton: drifting, blooming in patches, drawn to lanterns
    const fu = (x, y) => Math.sin(y * 0.004 + T * 0.003) * 0.25 + Math.cos(x * 0.0021 - T * 0.002) * 0.12, fv = x => Math.cos(x * 0.0035 + T * 0.0025) * 0.22;
    for (let k = 0; k < A.fn; k++) { const u = fu(A.fx[k], A.fy[k]), v = fv(A.fx[k]); A.fx[k] = Math.min(W - 1, Math.max(0, A.fx[k] + u * 0.6)); A.fy[k] = Math.min(H - 1, Math.max(0, A.fy[k] + v * 0.6)) }
    const bx = W * (0.5 + 0.42 * Math.sin(T * 0.0021)), by = H * (0.5 + 0.38 * Math.sin(T * 0.0033 + 1)); this.bloom = [bx, by];
    if (T % 3 === 0) {
      for (let q = 0; q < 24; q++) { const a = this.rand() * 6.283, r = this.rand() * 120; this.plankton(bx + Math.cos(a) * r, by + Math.sin(a) * r) }
      for (let q = 0; q < 10; q++) this.plankton(this.rand() * W, this.rand() * H) }
    // moving
    for (let i = 0; i < A.n; i++) { if (!A.alive[i]) continue; const t = L[A.combo[i]].t;
      const sp = 1.15 * (t.burst ?? 1) * (t.plates ? 0.6 : 1) * (t.thrift ? 0.5 : 1), u = fu(A.x[i], A.y[i]), v = fv(A.x[i]);
      let sx = A.sx[i], sy = A.sy[i]; const m = Math.hypot(sx, sy); if (m > 1) { sx /= m; sy /= m }
      if (t.lure) { const f = N.food[i]; if (f >= 0 && N.fd[i] < 50) { A.fx[f] += (A.x[i] - A.fx[f]) * 0.04; A.fy[f] += (A.y[i] - A.fy[f]) * 0.04 } }
      A.vx[i] = A.vx[i] * 0.9 + sx * 0.12 * sp + u * (t.thrift ? 0.12 : 0.05) + (this.rand() - 0.5) * 0.05;
      A.vy[i] = A.vy[i] * 0.9 + sy * 0.12 * sp + v * (t.thrift ? 0.12 : 0.05) + (this.rand() - 0.5) * 0.05;
      const s = Math.hypot(A.vx[i], A.vy[i]), cap = sp * 1.3 + (t.thrift ? 0.4 : 0); if (s > cap) { A.vx[i] *= cap / s; A.vy[i] *= cap / s }
      A.x[i] += A.vx[i]; A.y[i] += A.vy[i];
      if (A.x[i] < 2) { A.x[i] = 2; A.vx[i] *= -0.5 } if (A.x[i] > W - 2) { A.x[i] = W - 2; A.vx[i] *= -0.5 }
      if (A.y[i] < 2) { A.y[i] = 2; A.vy[i] *= -0.5 } if (A.y[i] > H - 2) { A.y[i] = H - 2; A.vy[i] *= -0.5 }
      const cost = 1 + ((t.burst ?? 1) - 1) * 0.9 + (t.plates ? 0.35 : 0) + (t.lure ? 0.15 : 0) + (t.acid ? 0.3 : 0) + (t.bite ? 0.25 : 0) + (t.prick ? 0.15 : 0) + (t.flock ? 0.05 : 0);
      A.e[i] -= 0.0008 * cost * (t.thrift ?? 1); A.age[i]++; if (A.cd[i] > 0) A.cd[i]--;
      if (A.e[i] <= 0) this.die(i, 'starved'); else if (A.age[i] > 2600 + (i * 7919 % 900)) this.die(i, 'old age');
    }
    // the waits: for each pattern, only those waiting for it are asked; the first that comes wakes them, and they act
    const eaten = new Uint8Array(A.fn), acted = new Uint8Array(A.n);
    for (let p = 0; p < PATTERNS.length; p++) { const list = this.waits[p], keep = [];
      for (const i of list) { if (!A.alive[i]) continue; keep.push(i); if (acted[i]) continue;
        const c = L[A.combo[i]], t = c.t, act = c.life.find(s => s[0] === p)?.[1];
        if (p === 0) { const f = N.food[i]; if (f >= 0 && N.fd[i] < 12 && !eaten[f]) { eaten[f] = 1; A.e[i] = Math.min(1.2, A.e[i] + (t.grazes ? 0.14 : 0.07)); acted[i] = 1 } }
        else if (p === 1) { const f = N.carr[i]; if (f >= 0 && N.cdist[i] < 12 && !eaten[f]) { eaten[f] = 1; A.e[i] = Math.min(1.2, A.e[i] + 0.3); acted[i] = 1 } }
        else if (p === 2) { const j = N.foe[i]; if (j >= 0 && A.alive[j] && A.cd[i] === 0 && N.td[i] < (t.acid ? 46 : 8)) { this.attack(i, j, t); acted[i] = 1 } }
        else if (p === 3) { if (A.e[i] > 0.7 && act === 'split') { this.split(i); acted[i] = 1 } }
        else if (p === 4) { const j = N.kin[i]; if (A.e[i] > 0.6 && j >= 0 && A.alive[j] && A.e[j] > 0.4 && N.kd[i] < 12 && A.cd[i] === 0) { this.breed(i, j); acted[i] = 1 } } }
      this.waits[p] = keep }
    if (eaten.some(Boolean)) { let j = 0; for (let k = 0; k < A.fn; k++) if (!eaten[k]) { A.fx[j] = A.fx[k]; A.fy[j] = A.fy[k]; A.ft[j] = A.ft[k]; j++ } A.fn = j }
    // carrion rots away slowly
    if (T % 30 === 0) { let j = 0; for (let k = 0; k < A.fn; k++) if (this.rand() > (A.ft[k] ? 0.08 : 0.04)) { A.fx[j] = A.fx[k]; A.fy[j] = A.fy[k]; A.ft[j] = A.ft[k]; j++ } A.fn = j }
    if (A.n > MAX - 600) this.squeeze();
  }
  attack(i, j, t) {
    const A = this.A, L = this.combos.list, them = L[A.combo[j]].t, N = this.near;
    let dmg = t.acid ? 0.09 * t.acid : 0.12 * (t.bite ?? 1);
    if (!t.acid && them.plates) dmg *= them.plates;
    if (them.flock && N.kin[j] >= 0 && N.kd[j] < 16) dmg *= 0.55;
    A.cd[i] = t.acid ? 16 : 9; A.hp[j] -= dmg; this.ev.fights++; this.log('fight', i, t.acid ? 'acid' : 'bite');
    if (t.acid) A.e[i] = Math.min(1.2, A.e[i] + dmg * 0.55);
    if (!t.acid && them.prick) { A.hp[i] -= 0.08 * them.prick; if (A.hp[i] <= 0) return this.die(i, 'spines') }
    if (A.hp[j] <= 0) { this.die(j, t.acid ? 'acid' : 'bitten'); if (!t.acid) A.e[i] = Math.min(1.2, A.e[i] + 0.45);
      if (them.toxin && !t.acid) { A.hp[i] -= 0.4 * them.toxin; if (A.hp[i] <= 0) this.die(i, 'poisoned') } }
  }
  die(i, cause) { const A = this.A; if (!A.alive[i]) return; A.alive[i] = 0; this.combos.list[A.combo[i]].n[A.col[i]]--; this.ev.died++; this.log('died', i, cause);
    this.plankton(A.x[i], A.y[i], 1); if (A.e[i] > 0.5) this.plankton(A.x[i] + 3, A.y[i] + 2, 1) }
  child(i, genes, e) {   // a birth: the genes checked by Sprout's splice; a clash is stillborn, with Sprout's reason
    const A = this.A, col = A.col[i]; if (this.counts1(col) >= CAP) return -1;
    if (this.rand() < 0.07) { const pool = this.S.names, out = Math.floor(this.rand() * genes.length), g = pool[Math.floor(this.rand() * pool.length)]; genes = genes.slice(); if (genes.length && this.rand() < 0.6) genes[out] = g; else genes.push(g) }
    const c = this.combo(genes.slice(0, 5));
    if (c.clash) { this.ev.stillborn++; this.log('stillborn', i, c.clash, c.id); return -1 }
    const k = this.add(col, c.id, A.x[i] + (this.rand() - 0.5) * 6, A.y[i] + (this.rand() - 0.5) * 6, e); if (k < 0) return -1;
    for (const [p] of c.life) this.waits[p].push(k); this.ev.born++; this.log('born', k); return k;
  }
  counts1(col) { const L = this.combos.list; let s = 0; for (const c of L) s += c.n[col]; return s }
  split(i) { const A = this.A; A.e[i] *= 0.48; A.cd[i] = 30; this.child(i, this.combos.list[A.combo[i]].genes, A.e[i]) }
  breed(i, j) {
    const A = this.A, L = this.combos.list, a = L[A.combo[i]].genes, b = L[A.combo[j]].genes;
    let genes = [...new Set([...a, ...b])].filter(g => (a.includes(g) && b.includes(g)) || this.rand() < 0.5); if (!genes.length) genes = a;
    A.e[i] -= 0.25; A.e[j] -= 0.12; A.cd[i] = 30; A.cd[j] = 20; this.child(i, genes, 0.42);
  }
}
