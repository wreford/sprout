// Bloom's world: two or three colonies in one arena, a turn at a time. The genes, each creature's life and the rival are Sprout
// (genes.sp); this is the host: the creatures' numbers in typed arrays, the turn (all or nothing, its events kept in
// SQLite), the waits' index, and the brains (a gene combination's pulls, as one Sprout run over its creatures,
// compiled to WebAssembly by 2/sprout/wasm.js when the combination becomes common).
import { sprout, text, sqlite, seeded } from '../lab.js';

export const W = 1600, H = 1000, MAX = 24000, FOODMAX = 6000, CELL = 64, GEN = 60, ROUND = 3600, FOUNDERS = 160, CAP = 6000;
export const PATTERNS = ['food-in-reach', 'carrion-in-reach', 'prey-in-reach', 'full', 'mate'];
// designers, not teams: every creature carries its founder's designer's mark (col) and a credit for each designer, the
// share of its genes that came from that designer's work; a hybrid splits it by the genes it got from each parent
export const DESIGNERS = ['you', 'a second player', 'the rival strategy', 'Claude', "the browser's model", 'chance'], ND = 6, CHANCE = 5;
// foods: each has a value, and each gut digests some well and the rest poorly
const NOEFF = new Float32Array(11);
export const PLANKTON = 0, CARRION = 1, ALGAE = 8, MOSS = 9, DETRITUS = 10, FOODS = ['plankton', 'carrion', '', '', '', '', '', '', 'algae', 'moss', 'detritus'], VALUE = [0.12, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.15, 0.15, 0.06];
export const CONTEST = 0.2, SPLIT = 0.1, NCOL = 3, SLOTS = ['mouth', 'skin', 'tail', 'heart', 'gut', 'temper'];
const COMMON = 80, THINK = 4, SLOWBUDGET = 40, DOSE = { '': 1, '+': 1.35, '-': 0.7 };

// ---- Sprout: the genes page, read once
export async function genes() {
  const { C, up } = await sprout(), src = await text('2/lab/bloom/genes.sp');
  await import('../../sprout/wasm.js');
  const page = C.exec(C.load(src, 'genes.sp'), up).cell, sc = C.scope(page, up), w = k => C.get(page, k, up);
  const call = (k, v) => C.call(w(k), C.fromJS(v), up);
  const names = C.toJS(w('genes')), notes = {};
  for (const n of names) notes[n] = String(C.toJS(C.get(page, '#' + n, up)) ?? '').replace(/ Example: .*$/, '');
  const pulls = new Set(names.filter(n => C.get(page, n + '-pull', up) !== undefined));
  const S = { C, up, page, sc, src, names, notes, pulls, call, w, made: new Map() };
  S.family = name => S.made.get(name)?.family ?? (C.toJS(C.get(page, name, up)?.f?.get(name)?.v ?? null)?.family ?? 'steady');
  S.cell = name => S.made.get(name)?.cell ?? C.call(w('gene'), name, up);
  return S;
}

// ---- a gene made during the game (by a person, a model or the mutagen): it must read, compile, send no effect, make
// one gene (and, if it likes, its -pull), take a name not taken, splice on its own and pull with numbers. Sprout's own
// error is the reason when it doesn't. Checked first (check), then added (adopt).
export function check(S, src) {
  const { C, up } = S, no = e => { throw Object.assign(new Error(`${e.effect} is an effect: a gene only describes, it never acts`), { msg: `${e.effect} is an effect: a gene only describes, it never acts` }) };
  let r; try { r = C.exec(C.load(src, 'new gene'), S.sc, { effect: no }) } catch (e) { throw new Error(e.msg ?? e.message) }
  const keys = [...r.cell.f.keys()].filter(k => typeof k === 'string' && k[0] !== '#'), name = keys.find(k => !k.endsWith('-pull'));
  if (!name || keys.length > 2 || keys.some(k => k !== name && k !== name + '-pull')) throw new Error(`a new gene is one cell, named, and if it pulls, a name-pull beside it: this makes ${keys.join(', ') || 'nothing'}`);
  if (!/^[a-z][a-z0-9-]*$/.test(name)) throw new Error(`${name}: a gene's name is lowercase words (and numbers) joined by -`);
  if (S.names.includes(name)) throw new Error(`${name} is a gene already: give the new one a name of its own`);
  const cell = C.get(r.cell, name, S.sc); if (!C.inside.isCell(cell) || cell.fn) throw new Error(`${name} should be a cell of fields, as [mouth : "sieve", sieve : 1]`);
  let life; try { const g = C.call(S.w('join-genes'), C.list([cell]), up); life = C.toJS(C.call(S.w('life'), g, up)); C.toJS(g) } catch (e) { throw new Error(e.msg ?? e.message) }
  const pull = C.get(r.cell, name + '-pull', S.sc);
  if (pull !== undefined) { const views = C.fromJS(Array.from({ length: 24 }, (_, i) => ({ f: Math.sin(i), k: Math.cos(i), t: Math.sin(i * 3) / 2, d: (i % 5) / 4, n: (i % 7) / 6 })));
    let out; try { out = C.toJS(C.call(C.get(C.exec(C.load(`trial : [es | es each [e | 0 + (${name}-pull e)]]`, 'trial'), C.scope(r.cell, S.sc)).cell, 'trial', S.sc), views, up)) } catch (e) { throw new Error(e.msg ?? e.message) }
    if (!out.every(x => typeof x === 'number' && isFinite(x))) throw new Error(`${name}-pull gave ${JSON.stringify(out.find(x => typeof x !== 'number' || !isFinite(x)))}: a pull gives a number for each creature`) }
  return { name, cell, scope: r.cell, pull: pull !== undefined, life, src };
}
export function adopt(S, g, note) {
  const { C } = S; S.sc = C.scope(g.scope, S.sc); S.names.push(g.name); S.notes[g.name] = note; if (g.pull) S.pulls.add(g.name); S.made.set(g.name, g);
}

// ---- a gene combination: spliced in Sprout (a clash is Sprout's own error, kept as the reason), its life and its brain
export class Combos {
  constructor(S) { this.S = S; this.by = new Map(); this.list = []; this.log = [] }
  key(gs) {   // a gene twice is one gene at a stronger dose (name+); a tuned one keeps its + or -
    const o = this.S.names, m = new Map();
    for (const t of gs) { const b = t.replace(/[+-]$/, ''), d = t.slice(b.length); m.set(b, m.has(b) ? '+' : d) }
    return [...m].sort((a, b) => o.indexOf(a[0]) - o.indexOf(b[0])).map(([b, d]) => b + d).join('+').replace(/\+\+/g, '+@').split('+').filter(Boolean).join(' ').replace(/@/g, '+').split(' ').join('+') }
  get(gs) {
    const key = this.key(gs); let c = this.by.get(key); if (c) return c;
    const { C, up } = this.S, genes = this.split(key);
    c = { key, genes, id: this.list.length, n: [0, 0, 0, 0, 0, 0], fast: -1, born: 0 };
    try { const g = C.call(this.S.w('join-genes'), C.list(genes.map(t => { const b = this.base(t), cell = this.S.cell(b), k = DOSE[t.slice(b.length)]; return k === 1 ? cell : C.call(this.S.w('dosed'), C.list([cell, k]), up) })), up); c.t = C.toJS(g); c.life = C.toJS(C.call(this.S.w('life'), g, up)).map(s => [PATTERNS.indexOf(s.wait), s.do]) }
    catch (e) { c.clash = (e.msg ?? e.message).replace(/^genes\.sp line \d+: /, ''); c.slot = SLOTS.find(s => c.clash.startsWith(s + ' ')) }
    if (!c.clash) { this.traits(c); this.brain(c) }
    this.by.set(key, c); this.list.push(c); return c;
  }
  traits(c) {   // what the host reads of the joined genes: each gene's own cell of strengths, added up; size multiplies
    const x = { graze: 0, carrion: 0, bite: 0, acid: 0, armour: 0, prick: 0, toxin: 0, flock: 0, lure: 0, disguise: 0, speed: 0, cost: 0, life: 0, fertile: 0, litter: 0, regen: 0, size: 1, current: 0 }, have = new Set(c.genes.map(g => this.base(g)));
    c.wild = false; c.broken = false;
    for (const g of have) { const e = c.t[g]; if (!e || typeof e !== 'object') continue;
      if (e.family === 'wild') c.wild = true;
      for (const [k, v] of Object.entries(e)) { if (k === 'family') continue;
        if (k === 'needs') { if (![].concat(v).every(n => have.has(n))) { c.broken = true; x.cost += 3 } }
        else if (k === 'size') x.size *= v; else if (typeof v === 'number') x[k] = (x[k] ?? 0) + v; else if (v === true) x[k] = 1 } }
    c.fx = x; c.hunter = c.t.eats === 'prey'; c.graze = c.hunter ? x.graze : x.graze || 0.5;
    c.eff = new Float32Array(11); c.eff[PLANKTON] = c.graze; c.eff[ALGAE] = x.algae || c.graze * 0.15; c.eff[MOSS] = x.moss || c.graze * 0.1; c.eff[DETRITUS] = x.detritus || c.graze * 0.1;   // the wrong gut gets little
    c.lifespan = 2600 * Math.max(0.3, 1 + x.life) * x.size; c.mature = 200 * x.size;
  }
  base(t) { return t.replace(/[+-]$/, '') }
  split(key) { return key ? key.match(/[a-z-]+?[+-]?(?=\+[a-z]|$)/g) : [] }   // forages++swarms → forages+, swarms
  brain(c) {   // the pulls of its genes, added (at a dose, scaled): one Sprout run over every creature it is asked about, along one axis
    const p = c.genes.filter(g => this.S.pulls.has(this.base(g))); if (!p.length) return;
    c.src = `think : [es | es each [e | 0${p.map(g => { const k = DOSE[g.slice(this.base(g).length)]; return k === 1 ? ` + (${this.base(g)}-pull e)` : ` + (${this.base(g)}-pull e * ${k})` }).join('')}]]`;
    const { C, sc, up } = this.S; c.think = C.get(C.exec(C.load(c.src, c.key), sc).cell, 'think', sc);
  }
}

// ---- the creatures, as columns
const F32 = n => new Float32Array(n), I32 = n => new Int32Array(n);
export function arrays() {
  return { x: F32(MAX), y: F32(MAX), vx: F32(MAX), vy: F32(MAX), e: F32(MAX), hp: F32(MAX), age: F32(MAX), sx: F32(MAX), sy: F32(MAX),
    col: I32(MAX), combo: I32(MAX), sp: I32(MAX), meme: F32(MAX), z: F32(MAX), vz: F32(MAX), cr0: F32(MAX), cr1: F32(MAX), cr2: F32(MAX), cr3: F32(MAX), cr4: F32(MAX), cr5: F32(MAX), cd: I32(MAX), alive: new Uint8Array(MAX), n: 0,
    fx: F32(FOODMAX), fy: F32(FOODMAX), ft: new Uint8Array(FOODMAX), fn: 0 };
}
const COLS = ['x', 'y', 'vx', 'vy', 'e', 'hp', 'age', 'sx', 'sy', 'col', 'combo', 'sp', 'meme', 'z', 'vz', 'cr0', 'cr1', 'cr2', 'cr3', 'cr4', 'cr5', 'cd', 'alive'], FCOLS = ['fx', 'fy', 'ft'];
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
create table combos (id integer primary key, key text, genes integer, clash text, parent integer, round integer, gen integer, how text, wild integer, broken integer);
create table events (round integer, turn integer, kind text, colony integer, combo integer, cause text);
create table census (round integer, gen integer, turn integer, colony integer, combo integer, n integer, energy real);
create table snaps (round integer, gen integer, turn integer, world blob, fast text, primary key (round, gen));
create table compiled (round integer, turn integer, combo integer, ms real, js_us real, wasm_us real);
create table drops (round integer, turn integer, name text, x real, y real, cell text);
create table summary (round integer, gen integer, kind text, colony integer, cause text, n integer);
create table moments (round integer, gen integer, what text);
create table traits (round integer, gen integer, colony integer, attack real, defence real, hawks real, meme real);
create table shares (round integer, gen integer, designer integer, share real, genes integer);
create table energy (round integer, gen integer, kind text, name text, amount real);
create table species (id integer primary key, round integer, name text, colony integer, combo integer, gen integer, parent integer);
create index events_kind on events (round, kind);
create index census_gen on census (round, gen);`;
export async function store() {
  const S = await sqlite(), db = new S.oo1.DB(':memory:'); db.exec(SCHEMA); db.sqlite3 = S; return db;
}

// ---- the world
export class World {
  constructor(S, db) {
    this.S = S; this.db = db; this.A = arrays(); this.combos = new Combos(S); this.round = 0; this.turn = 0; this.rng = 1;
    this.waits = PATTERNS.map(() => []);   // the index: for each pattern, who waits for it
    this.grid = new Int32Array(Math.ceil(W / CELL) * Math.ceil(H / CELL) * 2); this.order = new Int32Array(MAX); this.forder = new Int32Array(FOODMAX); this.fgrid = new Int32Array(this.grid.length);
    this.near = { food: new Int32Array(MAX), kin: new Int32Array(MAX), foe: new Int32Array(MAX), carr: new Int32Array(MAX), crowd: F32(MAX), fd: F32(MAX), kd: F32(MAX), td: F32(MAX), cdist: F32(MAX) };
    this.cursor = 0; this.stats = { brainMs: 0, slowN: 0, fastN: 0, turnMs: 0 }; this.news = []; this.fastAt = new Map();
    this.ins = { ev: db.prepare('insert into events values (?, ?, ?, ?, ?, ?)'), census: db.prepare('insert into census values (?, ?, ?, ?, ?, ?, ?)'), combo: db.prepare('insert into combos values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)') };
    this.kept = 0; this.heat = 0; this.heatTurns = 0; this.mutations = 0;
  }
  rand() { let t = this.rng = this.rng + 0x6d2b79f5 | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296 }   // mulberry32, its state kept with the world
  combo(gs, parent = null, how = 'founder') { const n = this.combos.list.length, c = this.combos.get(gs);
    if (this.combos.list.length > n) { c.how = how; c.parent = parent; this.ins.combo.bind([c.id, c.key, c.genes.length, c.clash ?? null, parent, this.round, this.turn / GEN | 0, how, c.wild ? 1 : 0, c.broken ? 1 : 0]).stepReset() } return c }
  // a new round: each side's founders, from its genes
  start(sides, seed, marks = sides.map((_, k) => k)) {   // sides: each group of founders' genes; marks: each group's designer
    this.natural = !!this.naturalNext; this.forever = !!this.foreverNext; this.structures = []; this.flow = { food: new Float64Array(12), burn: 0, build: 0 }; this.learned = new Set(); this.seed = seed >>> 0 || 1; this.round++; this.turn = 0; this.heat = 0; this.heatTurns = 0; this.dropsAt = null; this.rng = seed >>> 0 || 1; const A = this.A; A.n = 0; A.fn = 0; this.fastAt.clear(); this.ncol = sides.length;
    for (const c of this.combos.list) { c.fast = -1; c.n = [0, 0, 0, 0, 0, 0] }
    this.db.exec({ sql: 'insert into rounds values (?, ?, ?, null, null)', bind: [this.round, sides[0].join('+'), sides.slice(1).map(s => s.join('+')).join(' / ')] });
    const at = sides.length === 3 ? [[430, 330], [W - 430, 330], [W / 2, H - 230]] : sides.length === 2 ? [[560, H / 2], [W - 560, H / 2]] : sides.map((_, g) => [W / 2 + Math.cos(g / sides.length * 6.283) * 520, H / 2 + Math.sin(g / sides.length * 6.283) * 330]);
    const per = sides.length > 3 ? Math.max(50, Math.round(560 / sides.length)) : FOUNDERS;
    this.rootOf = [];
    sides.forEach((gs, g) => { const col = marks[g], c = this.combo(gs); this.rootOf[col] = this.newSpecies(c, col, null);
      for (let i = 0; i < per; i++) { const a = this.rand() * 6.283, r = 40 + this.rand() * 60; { const y = at[g][1] + Math.sin(a) * r * 1.3, x = Math.min(at[g][0] + Math.cos(a) * r, this.shore ? this.shore(y) - 50 - this.rand() * 60 : W); this.add(col, c.id, x, y, 0.55) } } });
    this.ncol = ND; if (this.oneColony) { const A = this.A; for (let i = 0; i < A.n; i++) if (A.col[i] !== marks[0]) { this.combos.list[A.combo[i]].n[A.col[i]]--; A.col[i] = marks[0]; A.sp[i] = this.rootOf[marks[0]]; for (let d = 0; d < ND; d++) A['cr' + d][i] = d === marks[0] ? 1 : 0; this.combos.list[A.combo[i]].n[0]++; A.x[i] = 560 + (this.rand() - 0.5) * 300; A.y[i] = H / 2 + (this.rand() - 0.5) * 300 } this.oneColony = false }   // founders of two mixes, one colony (hawks and doves)
    for (let i = 0; i < 2500; i++) this.plankton(this.rand() * W, this.rand() * H);
    this.bloom = [W / 2, H / 2]; this.sense(); this.rewait(); this.census(); return this;
  }
  add(col, combo, x, y, e, sp = this.rootOf?.[col] ?? 0, credit = null) {
    const A = this.A; if (A.n >= MAX) return -1; const i = A.n++; A.sp[i] = sp; for (let d = 0; d < ND; d++) A['cr' + d][i] = credit ? credit[d] : d === col ? 1 : 0;
    A.x[i] = x; A.y[i] = y; A.vx[i] = 0; A.vy[i] = 0; A.e[i] = e; A.hp[i] = 1; A.age[i] = 0; A.sx[i] = 0; A.sy[i] = 0; A.col[i] = col; A.combo[i] = combo; A.cd[i] = 0; A.alive[i] = 1; A.meme[i] = 0; A.z[i] = this.ground ? Math.min(-1, this.ground(x, y) + 1) : 0; A.vz[i] = 0;   // a meme is never inherited
    this.combos.list[combo].n[col]++; return i;
  }
  plankton(x, y, t = 0, land = false) { const A = this.A; if (A.fn >= FOODMAX || (this.shore && (!t || t === ALGAE) && !land && x > this.shore(y))) return; const k = A.fn++; A.fx[k] = Math.min(W - 1, Math.max(0, x)); A.fy[k] = Math.min(H - 1, Math.max(0, y)); A.ft[k] = t }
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
  ending() { const c = this.counts(); return this.forever ? c.every(n => n === 0) : c.every(n => n === 0) || this.turn >= ROUND }   // a round ends on time; the sea is one, so no side is wiped out   // forever ends only if the sea empties
  counts() { const A = this.A, c = Array(this.ncol ?? 2).fill(0); for (let i = 0; i < A.n; i++) if (A.alive[i]) c[A.col[i]]++; return c }
  shares() {   // each designer's share of the living sea's genes
    const A = this.A, L = this.combos.list, g = new Float64Array(ND); let all = 0;
    for (let i = 0; i < A.n; i++) if (A.alive[i]) { const n = Math.max(1, L[A.combo[i]].genes.length); all += n; for (let d = 0; d < ND; d++) g[d] += A['cr' + d][i] * n }
    return Array.from(g, v => ({ genes: v, share: all ? v / all : 0 }));
  }
  finish() { const c = this.shares().map(s => s.share), top = Math.max(...c), win = c.filter(x => x === top).length > 1 ? -1 : c.indexOf(top); this.db.exec({ sql: 'update rounds set winner = ?, turns = ? where round = ?', bind: [win, this.turn, this.round] }); return win }

  log(kind, i, cause = null, combo) { this.ins.ev.bind([this.round, this.turn, kind, this.A.col[i], combo ?? this.A.combo[i], cause]).stepReset() }

  census() {   // a generation: who's alive by combination, kept with the whole world, so it can be watched again
    const A = this.A, gen = this.turn / GEN | 0, m = new Map();
    for (let i = 0; i < A.n; i++) if (A.alive[i]) { const k = A.combo[i] * 4 + A.col[i], v = m.get(k) ?? [0, 0]; v[0]++; v[1] += A.e[i]; m.set(k, v) }
    // a species splits: a combination of at least 20 alive, so far from its species' first form that they would
    // hardly breed, becomes a species of its own (one at a time per generation, the biggest first)
    const groups = new Map(); for (let i = 0; i < A.n; i++) if (A.alive[i]) { const k = A.sp[i] * 1e5 + A.combo[i]; groups.set(k, (groups.get(k) ?? 0) + 1) }
    const far = [...groups].filter(([k, n]) => n >= 20 && this.species?.[Math.floor(k / 1e5)] && this.odds(k % 1e5, this.species[Math.floor(k / 1e5)].combo) < SPLIT).sort((a, b) => b[1] - a[1])[0];
    if (far) { const sp = Math.floor(far[0] / 1e5), combo = far[0] % 1e5, c = this.combos.list[combo], id = this.newSpecies(c, this.species[sp].col, sp);
      for (let i = 0; i < A.n; i++) if (A.alive[i] && A.sp[i] === sp && A.combo[i] === combo) A.sp[i] = id }
    { const t = Array.from({ length: ND }, () => [0, 0, 0, 0, 0, 0, 0]);   // attack sum, hunters, defence sum, all, hawks, tempered, meme
      for (let i = 0; i < A.n; i++) if (A.alive[i]) { const c = this.combos.list[A.combo[i]], x = c.fx, r = t[A.col[i]]; if (c.hunter) { r[0] += x.bite + x.acid; r[1]++ } r[2] += x.armour + Math.max(0, x.speed) + x.prick * 0.2; r[3]++; if (c.t.temper) { r[5]++; if (c.t.temper === 'hawk') r[4]++ } if (A.meme[i] > 0.3) r[6]++ }
      t.forEach((r, col) => { if (r[3]) this.db.exec({ sql: 'insert into traits values (?, ?, ?, ?, ?, ?, ?)', bind: [this.round, gen, col, r[1] ? r[0] / r[1] : null, r[2] / r[3], r[5] ? r[4] / r[5] : null, r[6] / r[3]] }) }) }
    { const sh = this.shares(); sh.forEach((v, d) => { if (v.genes) this.db.exec({ sql: 'insert into shares values (?, ?, ?, ?, ?)', bind: [this.round, gen, d, v.share, Math.round(v.genes)] }) }) }
    { const F = this.flow; for (let t = 0; t < 12; t++) if (F.food[t] > 0) this.db.exec({ sql: 'insert into energy values (?, ?, ?, ?, ?)', bind: [this.round, gen, 'food', t === 11 ? 'light' : t >= 2 && t < ALGAE ? 'carrion' : FOODS[t], F.food[t]] });
      const L = this.combos.list, byGene = new Map(); for (let i = 0; i < A.n; i++) if (A.alive[i]) { const c = L[A.combo[i]]; for (const g of c.genes) { const b = g.replace(/[+-]$/, ''), u = c.t?.[b]?.upkeep ?? 0; byGene.set(b, (byGene.get(b) ?? 0) + u) } }
      for (const [g, u] of [...byGene].sort((a, b) => b[1] - a[1]).slice(0, 12)) this.db.exec({ sql: 'insert into energy values (?, ?, ?, ?, ?)', bind: [this.round, gen, 'gene', g, u] });
      this.db.exec({ sql: 'insert into energy values (?, ?, ?, ?, ?)', bind: [this.round, gen, 'spent', 'living', F.burn] }); this.db.exec({ sql: 'insert into energy values (?, ?, ?, ?, ?)', bind: [this.round, gen, 'spent', 'building the young', F.build] });
      this.flow = { food: new Float64Array(12), burn: 0, build: 0 } }
    for (const [k, [n, e]] of m) this.ins.census.bind([this.round, gen, this.turn, k & 3, k >> 2, n, e / n]).stepReset();
    // a combination that has become common gets its brain compiled (its creatures then think every few turns)
    for (const c of this.combos.list) if (c.fast < 0 && c.think && c.n[0] + c.n[1] >= COMMON) { c.fast = this.turn; this.compile(c) }
    const fast = this.combos.list.filter(c => c.fast >= 0).map(c => c.id).join(',');
    this.db.exec({ sql: 'insert or replace into snaps values (?, ?, ?, ?, ?)', bind: [this.round, gen, this.turn, this.compact(), fast] });
    // extinctions worth telling: a combination that had 20 alive at once, now gone
    const was = new Map(this.db.selectArrays('select combo, max(n) from census where round = ? and gen = ? group by combo', [this.round, gen - 1]));
    for (const [id, n] of was) if (n >= 20 && !m.has(id * 4) && !m.has(id * 4 + 1) && !m.has(id * 4 + 2)) this.moment(`${this.combos.list[id].key || 'no genes'} died out (it had ${n})`);
    if (gen % 10 === 0) this.forget(gen);
  }
  moment(what) { this.db.exec({ sql: 'insert into moments values (?, ?, ?)', bind: [this.round, this.turn / GEN | 0, what] }) }
  // running forever, the history stays small: the last 30 generations' events and census whole, the last 10 worlds whole; older ones summarized, coarser the older
  // they are (a census every 5th generation back to 300, every 25th beyond; the world whole every 10th, then every
  // 50th); events older than 30 generations become counts by kind, colony and cause for each generation. Moments stay.
  forget(gen) {
    const r = this.round, q = (sql, bind) => this.db.exec({ sql, bind }), old = gen - 30, older = gen - 300;
    if (old <= 0) return;
    q(`insert into summary select round, turn / ${GEN}, kind, colony, case when kind = 'fight' then null else cause end, count(*) from events where round = ? and turn < ? group by 1, 2, 3, 4, 5`, [r, old * GEN]);
    q('delete from events where round = ? and turn < ?', [r, old * GEN]);
    q('delete from census where round = ? and gen < ? and gen % 5 != 0', [r, old]);
    q('delete from census where round = ? and gen < ? and gen % 25 != 0', [r, older]);
    q('delete from snaps where round = ? and gen < ? and gen % 10 != 0', [r, gen - 10]);
    q('delete from snaps where round = ? and gen < ? and gen % 50 != 0', [r, older]);
  }
  bytes() { return this.db.selectValue('select (page_count - freelist_count) * page_size from pragma_page_count(), pragma_freelist_count(), pragma_page_size()') }   // in use (freed pages are reused)
  compact() { this.squeeze(); return snapshot(this.A, this.rng) }
  squeeze() {   // the dead dropped from the columns (their places reused), the waits made again
    const A = this.A; let j = 0;
    for (let i = 0; i < A.n; i++) if (A.alive[i]) { if (i !== j) for (const k of COLS) A[k][j] = A[k][i]; j++ }
    A.n = j; this.rewait();
  }
  back(gen) {   // the world as it was at a generation of this round: watched again from there, the same draws
    const r = this.db.selectObject('select turn, world, fast from snaps where round = ? and gen <= ? order by gen desc limit 1', [this.round, gen]); if (!r) return false; gen = r.turn / GEN | 0;
    this.rng = restore(this.A, r.world); this.turn = r.turn;
    const fast = new Set(r.fast ? r.fast.split(',').map(Number) : []);
    for (const c of this.combos.list) { c.fast = fast.has(c.id) ? 0 : -1; c.n = [0, 0, 0, 0, 0, 0] }
    const A = this.A; for (let i = 0; i < A.n; i++) if (A.alive[i]) this.combos.list[A.combo[i]].n[A.col[i]]++;
    this.db.exec({ sql: 'delete from snaps where round = ? and gen > ?', bind: [this.round, gen] });
    for (const t of ['events', 'census']) this.db.exec({ sql: `delete from ${t} where round = ? and ${t === 'events' ? 'turn' : 'gen'} > ?`, bind: [this.round, t === 'events' ? r.turn : gen] });
    this.db.exec({ sql: 'delete from compiled where round = ? and turn > ?', bind: [this.round, r.turn] });
    this.dropsAt = new Map(); for (const [t, name, x, y, cell] of this.db.selectArrays('select turn, name, x, y, cell from drops where round = ? and turn >= ?', [this.round, r.turn])) (this.dropsAt.get(t) ?? this.dropsAt.set(t, []).get(t)).push({ name, x, y, cell: JSON.parse(cell) });
    this.rewait(); return true;
  }

  // measured on this device: the combination's brain, run in Sprout as written and then as WebAssembly, on its creatures
  compile(c) {
    const { C } = this.S, A = this.A, ids = []; for (let i = 0; i < A.n && ids.length < 400; i++) if (A.alive[i] && A.combo[i] === c.id) ids.push(i);
    const es = this.views(ids, 0), W8 = { ...C.use };
    let js, wa, ms;
    try {
      C.choose({ numbers: 'js' }); C.call(c.think, es, this.S.up); let t = performance.now(); for (let k = 0; k < 3; k++) C.call(c.think, es, this.S.up); js = (performance.now() - t) * 1000 / 3 / ids.length;
      C.choose({ numbers: 'wasm' }); const W0 = performance.now(); C.call(c.think, es, this.S.up); ms = performance.now() - W0;
      t = performance.now(); for (let k = 0; k < 10; k++) C.call(c.think, es, this.S.up); wa = (performance.now() - t) * 1000 / 10 / ids.length;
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
      out[j] = { f: fk < 0 ? far(this.bloom, 0.5) : dir(fk, fd), k: dir(N.kin[i], N.kd[i]), t: N.foe[i] < 0 ? far(this.scent[A.col[i]], 0.6) : dir(N.foe[i], N.td[i]), d: N.foe[i] < 0 ? 1 : Math.min(1, N.td[i] / 90), n: Math.min(1, A.e[i]) } }
    return this.S.C.fromJS(out);
  }
  think() {   // brains: a compiled combination's creatures every THINK turns (a quarter each turn); the rest share a small budget, as Sprout runs them
    const { C, up } = this.S, A = this.A, L = this.combos.list, groups = new Map(), t0 = performance.now(); let slow = 0, fast = 0;
    for (let i = 0; i < A.n; i++) if (A.alive[i]) { const c = L[A.combo[i]]; if (!c.think) continue;
      if (c.fast >= 0 || c.fx?.brain) { if (c.fx?.brain || (i + this.turn) % (this.lite ? 8 : THINK) === 0) { (groups.get(c) ?? groups.set(c, []).get(c)).push(i); fast++ } } }
    const slowOnes = []; for (let k = 0; k < A.n && slowOnes.length < SLOWBUDGET; k++) { const i = (this.cursor + k) % A.n; if (A.alive[i] && L[A.combo[i]].think && L[A.combo[i]].fast < 0) slowOnes.push(i) }
    this.cursor = (this.cursor + Math.max(1, slowOnes.length * 3)) % Math.max(1, A.n);
    for (const i of slowOnes) { const c = L[A.combo[i]]; (groups.get(c) ?? groups.set(c, []).get(c)).push(i); slow++ }
    const was = { ...C.use };
    try { for (const [c, ids] of groups) { const wasm = this.wasmSet ??= new Set(); if (!wasm.has(c.id) && wasm.size < 64 && (c.fast >= 0 || c.n[0] + c.n[1] + c.n[2] >= 20)) wasm.add(c.id);
      C.choose({ numbers: wasm.has(c.id) ? 'wasm' : 'js' });   // brains of combinations with 20 alive run as WebAssembly (the same numbers as Sprout's own), 64 at most (each is a module of its own); which creatures think when is unchanged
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
    const G = this.grid, O = this.order, FG = this.fgrid, FO = this.forder, cen = Array.from({ length: ND }, () => [0, 0, 0]);
    for (let i = 0; i < A.n; i++) if (A.alive[i]) { const c = cen[A.col[i]]; c[0] += A.x[i]; c[1] += A.y[i]; c[2]++ }
    const at = cen.map(c => c[2] ? [c[0] / c[2], c[1] / c[2]] : null);
    this.scent = cen.map((_, k) => { let best = null, bn = 0; for (let j = 0; j < ND; j++) if (j !== k && at[j] && cen[j][2] > bn) { bn = cen[j][2]; best = at[j] } return best ?? [W / 2, H / 2] });   // the strangers' smell: the biggest other colony
    const flag = new Uint8Array(L.length); L.forEach((c, k) => { const x = c.fx ?? {}; flag[k] = (c.hunter ? 1 : 0) | (x.disguise > 0 ? 2 : 0) | (x.lure > 0 ? 4 : 0) | (x.lure < 0 ? 8 : 0) | (x.symbiosis ? 16 : 0) });
    const AX = A.x, AY = A.y, AC = A.col, ASP = A.sp, AK = A.combo, FX = A.fx, FY = A.fy, FT = A.ft, cap = this.lite ? 6 : 14;
    // cell by cell: the 3×3 neighbourhood's candidates (the same ones, in the same order) gathered once into flat arrays,
    // then every creature in the cell checked against them; the answers are exactly those of checking each creature alone
    const cand = this.cand ??= { x: new Float32Array(9 * 14), y: new Float32Array(9 * 14), id: new Int32Array(9 * 14), col: new Int32Array(9 * 14), fl: new Uint8Array(9 * 14), fx: new Float32Array(90), fy: new Float32Array(90), fid: new Int32Array(90), ft: new Uint8Array(90) };
    for (let cy = 0; cy < gh; cy++) for (let cx = 0; cx < gw; cx++) { const home = cy * gw + cx, h0 = G[home * 2], h1 = G[home * 2 + 1]; if (h0 === h1) continue;
      let nc = 0, nf = 0;
      for (let yy = cy - 1; yy <= cy + 1; yy++) { if (yy < 0 || yy >= gh) continue; for (let xx = cx - 1; xx <= cx + 1; xx++) { if (xx < 0 || xx >= gw) continue; const c = yy * gw + xx;
        for (let q = FG[c * 2], e = Math.min(FG[c * 2 + 1], q + 10); q < e; q++) { const j = FO[q]; cand.fx[nf] = FX[j]; cand.fy[nf] = FY[j]; cand.fid[nf] = j; cand.ft[nf++] = FT[j] }
        for (let q = G[c * 2], e = Math.min(G[c * 2 + 1], q + cap); q < e; q++) { const j = O[q]; cand.x[nc] = AX[j]; cand.y[nc] = AY[j]; cand.id[nc] = j; cand.col[nc] = ASP[j]; cand.fl[nc++] = flag[AK[j]] } } }
      for (let p = h0; p < h1; p++) { const i = O[p], x = AX[i], y = AY[i], col = ASP[i], mark = AC[i], hunter = flag[AK[i]] & 1;
        let bf = 1e9, f = -1, fdist = 1e9, bc = 1e9, cr = -1, bk = 1e9, k = -1, bt = 1e9, t = -1; const eff = L[AK[i]].eff ?? NOEFF, learned = hunter && this.learned;   // learned: a hunter poisoned once by a species leaves it alone
        for (let q = 0; q < nf; q++) { const dx = cand.fx[q] - x, dy = cand.fy[q] - y, d = dx * dx + dy * dy, ty = cand.ft[q];
          if (ty === 0 || ty >= ALGAE) { const ef = eff[ty]; if (ef > 0.02) { const dd = d / (ef * ef); if (dd < bf) { bf = dd; f = cand.fid[q]; fdist = d } } } else if ((ty === 1 || ty === 2 + mark) && d < bc) { bc = d; cr = cand.fid[q] } }
        for (let q = 0; q < nc; q++) { const j = cand.id[q]; if (j === i) continue; const dx = cand.x[q] - x, dy = cand.y[q] - y, d = dx * dx + dy * dy;
          if (cand.col[q] === col) { if (d < bk) { bk = d; k = j } } else { const fl = cand.fl[q]; if (hunter && fl & 2) continue; if (learned && learned.has(col * 1e5 + cand.col[q])) continue; const dd = hunter && fl & 4 ? d * 0.45 : hunter && fl & 8 ? d * 2.5 : d; if (dd < bt) { bt = dd; t = j } } }
        N.crowd[i] = h1 - h0;
        N.food[i] = f; N.fd[i] = Math.sqrt(fdist); N.carr[i] = cr; N.cdist[i] = Math.sqrt(bc); N.kin[i] = k; N.kd[i] = Math.sqrt(bk); N.foe[i] = t; N.td[i] = Math.sqrt(bt) } }
  }

  tick() {
    const A = this.A, L = this.combos.list, N = this.near, T = this.turn;
    this.nAlive = this.alive();
    for (const d of this.dropsAt?.get(T) ?? []) this.drop(d.cell, d.x, d.y, d.name, true);   // drops logged for this turn: watched again
    if (this.heatTurns > 0 && --this.heatTurns === 0) this.heat = 0;
    if (this.natural) this.weather();
    this.sense(); this.think();
    // the current, and plankton: drifting, blooming in patches, drawn to lanterns and tide-callers
    const fu = (x, y) => Math.sin(y * 0.004 + T * 0.003) * 0.25 + Math.cos(x * 0.0021 - T * 0.002) * 0.12, fv = x => Math.cos(x * 0.0035 + T * 0.0025) * 0.22;
    for (let k = 0; k < A.fn; k++) { if (A.ft[k] >= ALGAE) continue; const u = fu(A.fx[k], A.fy[k]), v = fv(A.fx[k]); A.fx[k] = (A.fx[k] + u * 0.6 + W) % W; A.fy[k] = (A.fy[k] + v * 0.6 + H) % H }
    const bx = W * (0.5 + 0.42 * Math.sin(T * 0.0021)), by = H * (0.5 + 0.38 * Math.sin(T * 0.0033 + 1)); this.bloom = [bx, by];
    if (T % 3 === 0) {
      for (let q = 0; q < 24; q++) { const a = this.rand() * 6.283, r = this.rand() * 120; this.plankton(bx + Math.cos(a) * r, by + Math.sin(a) * r) }
      for (let q = 0; q < 10; q++) this.plankton(this.rand() * W, this.rand() * H) }
    const hive = new Map();   // hive-minds: their lineage's food, shared
    // moving and living: size trades speed, appetite and lifespan; crowding costs; a wild gene without its partner costs dearly
    for (let i = 0; i < A.n; i++) { if (!A.alive[i]) continue; const c = L[A.combo[i]], x = c.fx, size = x.size;
      const heat = this.heat + (this.natural ? this.patch(A.x[i], A.y[i]) : 0), sp = Math.max(0.25, 1.15 * (1 + x.speed) / Math.sqrt(size) * Math.max(0.3, 1 + heat * 0.25) * (x.hibernate && heat < -0.3 ? 0.25 : 1) / (1 + (x.fat ?? 0) * 0.5)), u = fu(A.x[i], A.y[i]), v = fv(A.x[i]), drift = x.current ? 0.12 : 0.05;
      let sx = A.sx[i], sy = A.sy[i]; const m = Math.hypot(sx, sy); if (m > 1) { sx /= m; sy /= m }
      if (x.lure > 0 || x.tide) { const f = N.food[i], r = x.tide ? 120 : 50; if (f >= 0 && N.fd[i] < r) { A.fx[f] += (A.x[i] - A.fx[f]) * 0.05; A.fy[f] += (A.y[i] - A.fy[f]) * 0.05 } }
      if (A.meme[i] > 0) { const bx = this.bloom[0] - A.x[i], by = this.bloom[1] - A.y[i], bd = Math.hypot(bx, by) || 1; sx += bx / bd * A.meme[i] * 0.6; sy += by / bd * A.meme[i] * 0.6 }   // a meme: the habit of heading for the bloom
      if (this.rand() < 0.001) A.meme[i] = this.rand();   // a habit invented
      else { const k = N.kin[i]; if (k >= 0 && A.meme[k] > 0 && N.kd[i] < 20 && A.e[k] > A.e[i] + 0.1 && this.rand() < 0.08) A.meme[i] = Math.min(1, Math.max(0, A.meme[k] + (this.rand() - 0.5) * 0.1)) }   // copied from a better-fed neighbour, with errors
      A.vx[i] = A.vx[i] * 0.9 + sx * 0.12 * sp + u * drift + (this.rand() - 0.5) * 0.05;
      A.vy[i] = A.vy[i] * 0.9 + sy * 0.12 * sp + v * drift + (this.rand() - 0.5) * 0.05;
      const s = Math.hypot(A.vx[i], A.vy[i]), cap = sp * 1.3 + (x.current ? 0.4 : 0); if (s > cap) { A.vx[i] *= cap / s; A.vy[i] *= cap / s }
      A.x[i] += A.vx[i]; A.y[i] += A.vy[i];
      if (this.shore && !x.walk && A.x[i] > this.shore(A.y[i])) { A.x[i] = this.shore(A.y[i]); A.vx[i] = -Math.abs(A.vx[i]) * 0.5 }   // swimmers stop at the shore
      if (A.x[i] < 2) { A.x[i] = 2; A.vx[i] *= -0.5 } if (A.x[i] > W - 2) { A.x[i] = W - 2; A.vx[i] *= -0.5 }
      if (A.y[i] < 2) { A.y[i] = 2; A.vy[i] *= -0.5 } if (A.y[i] > H - 2) { A.y[i] = H - 2; A.vy[i] *= -0.5 }
      // metabolism: a base, plus every gene's upkeep (written in genes.sp); Kleiber's rule: a body's upkeep grows as its mass to the 3/4,
      // so as a share of what it holds a giant runs cheaper; warm water burns faster, cold slower; a hibernator in the cold nearly stops
      const sleeping = x.hibernate && heat < -0.3, temp = Math.max(0.4, 1 + 0.35 * heat) * (sleeping ? 0.35 : 1), cost = Math.max(0.15, 0.85 + x.cost + x.upkeep);
      const burn = 0.0008 * cost * temp * Math.pow(size, 0.75) / size * (1 + N.crowd[i] / 45); A.e[i] -= burn; this.flow.burn += burn;
      if (x.light) { const shallow = this.ground ? A.z[i] > -2 : Math.min(A.x[i], A.y[i], W - A.x[i], H - A.y[i]) < 160; if (shallow) { const got = 0.0011 * x.light / size; A.e[i] = Math.min(this.capOf(i), A.e[i] + got); this.flow.food[11] += got } }   // light, in the shallows
      if (x.prick && N.crowd[i] > 10) { const k = N.kin[i]; if (k >= 0 && N.kd[i] < 8) A.e[k] -= 0.0004 * x.prick * (N.crowd[i] - 10) / 10 }   // spines prick their own kin when crowded
      if (x.regen) A.hp[i] = Math.min(1, A.hp[i] + 0.002 * x.regen); if (A.hp[i] <= 0) { this.die(i, 'tore itself apart'); continue }
      if (x.symbiosis && N.foe[i] >= 0 && N.td[i] < 20) { A.e[i] += 0.002; A.e[N.foe[i]] += 0.001 }
      if (x.parasite && N.foe[i] >= 0 && N.td[i] < 10) { A.e[i] += 0.004; A.e[N.foe[i]] -= 0.004 }
      if (x.hive) { const h = hive.get(c.id) ?? hive.set(c.id, [0, 0]).get(c.id); h[0] += A.e[i]; h[1]++ }
      A.age[i]++; if (A.cd[i] > 0) A.cd[i]--;
      if (A.e[i] <= 0) this.die(i, c.broken ? 'a wild gene without its partner' : 'starved'); else if (A.age[i] > c.lifespan + (i * 7919 % 400)) this.die(i, 'old age');
    }
    // the extended phenotype: builders leave reefs (plankton grows on them) and traps (strangers near them weaken) that outlast them
    const ST = this.structures ??= [];
    for (let i = 0; i < A.n; i++) if (A.alive[i] && A.e[i] > 0.8 && A.cd[i] === 0) { const x = L[A.combo[i]].fx; if ((x.reefs || x.traps) && this.rand() < 0.01) { ST.push({ x: A.x[i], y: A.y[i], kind: x.reefs ? 0 : 1, col: A.col[i], age: 0 }); A.e[i] -= 0.3; A.cd[i] = 60; this.log('built', i, x.reefs ? 'reef' : 'trap') } }
    for (const s of ST) { s.age++; if (s.kind === 0 && T % 15 === 0) this.plankton(s.x + (this.rand() - 0.5) * 50, s.y + (this.rand() - 0.5) * 50, ALGAE) }
    if (T % 5 === 0 && ST.some(s => s.kind === 1)) for (let i = 0; i < A.n; i++) if (A.alive[i]) for (const s of ST) if (s.kind === 1 && s.col !== A.col[i] && Math.abs(A.x[i] - s.x) < 14 && Math.abs(A.y[i] - s.y) < 14) A.e[i] -= 0.02;
    if (T % 50 === 0) this.structures = ST.filter(s => s.age < 3000);
    if (hive.size && T % 10 === 0) for (let i = 0; i < A.n; i++) if (A.alive[i]) { const h = hive.get(A.combo[i]); if (h) A.e[i] += (h[0] / h[1] - A.e[i]) * 0.5 }
    // the waits: for each pattern, only those waiting for it are asked; the first that comes wakes them, and they act
    const eaten = new Uint8Array(A.fn), acted = new Uint8Array(A.n);
    for (let p = 0; p < PATTERNS.length; p++) { const list = this.waits[p], keep = [];
      for (const i of list) { if (!A.alive[i]) continue; keep.push(i); if (acted[i]) continue;
        const c = L[A.combo[i]], x = c.fx, size = x.size, act = (c.acts ??= Object.fromEntries(c.life))[p];
        if (p === 0) { const f = N.food[i]; if (f >= 0 && N.fd[i] < 10 + 3 * size && !eaten[f] && c.eff[A.ft[f]] > 0.02) { eaten[f] = 1; acted[i] = 1; const V = VALUE[A.ft[f]] * c.eff[A.ft[f]] / size; this.flow.food[A.ft[f]] += V;
            const ti = c.t.temper; let j = N.kin[i], tj = null;
            if (ti) for (let q = 0; q < 8; q++) { const r = Math.floor(this.rand() * A.n); if (r !== i && A.alive[r] && A.col[r] === A.col[i] && L[A.combo[r]].t.temper) { j = r; tj = L[A.combo[r]].t.temper; break } }   // the contest is with a random member of the colony, well mixed as in the model
            if (ti && tj) {   // a contest over the food (hawks and doves): hawk takes it from dove, doves share, two hawks fight and the loser pays
              const pay = (k, v) => A.e[k] = Math.min(2, A.e[k] + v);   // a contest's food isn't lost to a full belly, so the payoffs are the model's
              if (ti === 'hawk' && tj === 'hawk') { const win = this.rand() < 0.5 ? i : j; pay(win, V); pay(win === i ? j : i, -CONTEST) }
              else if (ti === 'hawk') pay(i, V); else if (tj === 'hawk') pay(j, V);
              else { pay(i, V / 2); pay(j, V / 2) } }
            else A.e[i] = Math.min(this.capOf(i), A.e[i] + V);
            { const k = N.kin[i]; if (x.altruism && k >= 0 && N.kd[i] < 15) { const give = 0.05 * x.altruism * this.related(A.combo[i], A.combo[k]); A.e[i] -= give; A.e[k] = Math.min(this.capOf(k), A.e[k] + give) } }   // kin selection: help in proportion to relatedness
            if (x.seeds) for (let q = 0; q < 2; q++) this.plankton(A.x[i] + (this.rand() - 0.5) * 30, A.y[i] + (this.rand() - 0.5) * 30) } }
        else if (p === 1) { const f = N.carr[i]; if (f >= 0 && N.cdist[i] < 10 + 3 * size && !eaten[f]) { eaten[f] = 1; const v = 0.3 * x.carrion / size; A.e[i] = Math.min(this.capOf(i), A.e[i] + v); this.flow.food[CARRION] += v; acted[i] = 1 } }
        else if (p === 2) { const j = N.foe[i]; if (j >= 0 && A.alive[j] && A.cd[i] === 0 && N.td[i] < (x.acid > 0 ? 46 : 6 + 3 * size) && !(x.symbiosis)) { this.attack(i, j, c); acted[i] = 1 } }
        else if (A.age[i] < c.mature || A.cd[i] > 0) continue;
        else if (p === 3) { if (A.e[i] > 0.7 - x.fertile * 0.3 && act === 'split') { this.split(i); acted[i] = 1 } }
        else if (p === 4) { const j = N.kin[i]; if (j >= 0 && A.cd[i] === 0 && this.rand() > this.odds(A.combo[i], A.combo[j])) { A.cd[i] = 15; continue }   // too far apart to breed, this time
          if (A.e[i] > 0.6 - x.fertile * 0.3 && j >= 0 && A.alive[j] && A.e[j] > 0.4 && N.kd[i] < 12 + 3 * size + 6 * Math.max(0, x.lure) && A.cd[j] === 0) { this.breed(i, j); acted[i] = 1 } } }
      this.waits[p] = keep }
    if (eaten.some(Boolean)) { let j = 0; for (let k = 0; k < A.fn; k++) if (!eaten[k]) { A.fx[j] = A.fx[k]; A.fy[j] = A.fy[k]; A.ft[j] = A.ft[k]; j++ } A.fn = j }
    // carrion rots, plankton thins
    if (T % 30 === 0) { let j = 0; for (let k = 0; k < A.fn; k++) { const t = A.ft[k], gone = this.rand() < (t === DETRITUS ? 0.03 : t ? 0.08 : 0.04); if (gone && t !== DETRITUS && t !== MOSS && this.rand() < 0.5) A.ft[k] = DETRITUS;   // what rots settles on the floor
      else if (gone) continue; A.fx[j] = A.fx[k]; A.fy[j] = A.fy[k]; A.ft[j] = A.ft[k]; j++ } A.fn = j }
    this.physics?.();   // in 3D: heights, falling, water and bodies pushing apart
    if (A.n > MAX - 600) this.squeeze();
  }
  attack(i, j, c) {
    const A = this.A, L = this.combos.list, x = c.fx, them = L[A.combo[j]].fx, N = this.near, acid = x.acid > 0;
    let dmg = (acid ? 0.09 * x.acid : 0.12 * Math.max(0.5, x.bite)) * Math.sqrt(x.size / them.size);
    if (!acid) dmg *= 1 - Math.min(0.8, them.armour);
    if (them.flock && N.kin[j] >= 0 && N.kd[j] < 16) dmg *= 1 - Math.min(0.6, them.flock * 0.4);
    A.cd[i] = acid ? 16 : 9; A.hp[j] -= dmg; this.ev.fights++; this.log('fight', i, acid ? 'acid' : 'bite');
    if (acid) A.e[i] = Math.min(this.capOf(i), A.e[i] + dmg * 0.55 / x.size);
    if (!acid && them.prick) { A.hp[i] -= 0.08 * them.prick / x.size; if (A.hp[i] <= 0) return this.die(i, 'spines') }
    if (A.hp[j] <= 0) { this.die(j, acid ? 'acid' : 'bitten'); if (!acid) A.e[i] = Math.min(this.capOf(i), A.e[i] + 0.45 * them.size / x.size);
      if (them.toxin && !acid) { A.hp[i] -= 0.4 * them.toxin / x.size; (this.learned ??= new Set()).add(A.sp[i] * 1e5 + A.sp[j]); if (A.hp[i] <= 0) this.die(i, 'poisoned') } }
  }
  die(i, cause) {
    const A = this.A, L = this.combos.list, c = L[A.combo[i]], x = c.fx, col = A.col[i]; if (!A.alive[i]) return;
    A.alive[i] = 0; c.n[col]--; this.ev.died++; this.log('died', i, cause);
    const ty = x['kin-carrion'] ? 2 + col : 1; this.plankton(A.x[i], A.y[i], ty); if (x.size > 1.2 || A.e[i] > 0.5) this.plankton(A.x[i] + 3, A.y[i] + 2, ty);
    if (x.martyr || x.sterilise) { const N = this.near; for (let j = 0; j < A.n; j++) if (A.alive[j]) { const d = Math.hypot(A.x[j] - A.x[i], A.y[j] - A.y[i]); if (d > 40) continue;
      if (x.martyr && A.col[j] === col) A.e[j] = Math.min(this.capOf(j), A.e[j] + 0.3); if (x.sterilise && A.col[j] !== col) A.cd[j] = Math.max(A.cd[j], 400) } }
    if (x.phoenix && A.e[i] > 0.3 && cause !== 'old age') { const k = this.add(col, c.id, A.x[i], A.y[i], 0.35, A.sp[i]); if (k >= 0) { for (const [p] of c.life) this.waits[p].push(k); this.ev.born++; this.log('born', k, 'phoenix') } }
  }
  child(i, genes, e, j = -1) {   // a birth: the genes checked by Sprout's splice; a clash is stillborn, with Sprout's reason
    const A = this.A, col = A.col[i], L = this.combos.list, p = L[A.combo[i]], mode = this.mutation ?? { rate: 0.08 };
    if (this.nAlive >= (this.lite ? (this.cap3d ?? 16000) : 2 * CAP)) return -1;   // one sea, one limit (the 3D camera's lower: a few hundred on a phone)
    let how = j >= 0 ? 'crossover' : 'copy';
    if (p.fx.copycat && this.near.foe[i] >= 0) { const them = L[A.combo[this.near.foe[i]]].genes; genes = [...genes, them[Math.floor(this.rand() * them.length)]]; how = 'copycat' }
    if (p.fx['self-tune'] && genes.length) { const at = Math.floor(this.rand() * genes.length), b = genes[at].replace(/[+-]$/, ''); genes = genes.slice(); genes[at] = b + (this.rand() < 0.5 ? '+' : '-'); how = 'self-tune' }
    if (this.rand() < mode.rate) { genes = this.mutate(genes); how = 'mutation'; this.mutations++ }
    const c = this.combo(genes.slice(0, 6), A.combo[i], how);
    if (c.clash) { this.ev.stillborn++; this.log('stillborn', i, c.clash, c.id); return -1 }
    { const pay = (c.fx.build ?? 0) * Math.pow(c.fx.size, 0.75); if (j >= 0) { A.e[i] -= pay / 2; A.e[j] -= pay / 2 } else A.e[i] -= pay; this.flow.build += pay }   // the young's genes cost their parents to build
    const litter = 1 + (this.rand() < c.fx.litter ? 1 : 0) + (this.rand() < c.fx.litter - 1 ? 1 : 0);
    const sp = A.sp[i], credit = new Float32Array(ND), base = t => t.replace(/[+-]$/, ''), from = k => new Set(L[A.combo[k]].genes.map(base)), fi = from(i), fj = j >= 0 ? from(j) : null, gs = c.genes.map(base);
    for (const g of gs) for (let d = 0; d < ND; d++) { const a = A['cr' + d][i], b = fj ? A['cr' + d][j] : 0;
      credit[d] += fi.has(g) && fj?.has(g) ? (a + b) / 2 : fi.has(g) ? a : fj?.has(g) ? b : d === CHANCE ? 1 : 0 }   // a gene neither parent had came by chance
    for (let d = 0; d < ND; d++) credit[d] /= Math.max(1, gs.length); if (!gs.length) credit.set(Array.from({ length: ND }, (_, d) => A['cr' + d][i]));
    let k = -1; for (let q = 0; q < litter; q++) { k = this.add(col, c.id, A.x[i] + (this.rand() - 0.5) * 6, A.y[i] + (this.rand() - 0.5) * 6, e, sp, credit); if (k < 0) break;
      for (const [pp] of c.life) this.waits[pp].push(k); this.ev.born++; this.nAlive++; this.log('born', k, how) }
    return k;
  }
  // a drop (drops.sp): what it does where it lands, for everything in reach; logged with the turn, so going back plays it again
  drop(d, x, y, name, again = false) {
    const A = this.A, r = d.radius ?? 0, near = i => A.alive[i] && (!r || Math.hypot(A.x[i] - x, A.y[i] - y) < r), L = this.combos.list;
    if (!again) this.db.exec({ sql: 'insert into drops values (?, ?, ?, ?, ?, ?)', bind: [this.round, this.turn, name, x, y, JSON.stringify(d)] });
    for (let q = 0; q < (d.plankton ?? 0); q++) { const a = this.rand() * 6.283, rr = Math.sqrt(this.rand()) * (r || 200); this.plankton(x + Math.cos(a) * rr, y + Math.sin(a) * rr) }
    if (d.heat) { this.heat = d.heat; this.heatTurns = d.turns ?? 600 }
    for (let i = 0, n = A.n; i < n; i++) { if (!near(i)) continue;
      if (d.kill && this.rand() < d.kill) { this.die(i, name); continue }
      if (d.push) { const dx = A.x[i] - x, dy = A.y[i] - y, m = Math.hypot(dx, dy) || 1; A.vx[i] += dx / m * d.push; A.vy[i] += dy / m * d.push }
      if (d.feed) A.e[i] = Math.min(this.capOf(i), A.e[i] + d.feed);
      if (d.cook && Math.hypot(A.x[i] - x, A.y[i] - y) < r * 0.35) { A.e[i] -= d.cook; if (A.e[i] <= 0) { this.die(i, name); continue } }
      if (d.young) A.age[i] = 0;
      if ((d.mutate && this.rand() < d.mutate) || d.gives) { const c = L[A.combo[i]], g = d.gives ? [...c.genes, d.gives] : this.mutate(c.genes), m = this.combo(g, c.id, d.gives ? 'virus' : 'mutation');
        if (!m.clash) { c.n[A.col[i]]--; A.combo[i] = m.id; m.n[A.col[i]]++; this.mutations++ } } }
    if (d.founders) { const c = this.combo(d.founders, null, 'founder'); if (!c.clash) { const col = 0;   // a founders drop is yours
      const sp = this.newSpecies(c, col, null); for (let q = 0; q < (d.count ?? 24); q++) { const k = this.add(col, c.id, x + (this.rand() - 0.5) * (r || 30), y + (this.rand() - 0.5) * (r || 30), 0.7, sp); if (k >= 0) for (const [p] of c.life) this.waits[p].push(k) } } }
    this.ev && this.log('drop', 0, name);
    this.rewait();
  }
  // species: the odds two creatures can breed fall with their genetic distance (each gene one has and the other hasn't
  // counts 1; the same gene at another strength counts 0.5); tolerance sets how fast. Far enough from its species'
  // first form that the odds fall below SPLIT, a line becomes a species of its own, named from what its genes do.
  distance(a, b) {
    if (a === b) return 0; const k = a < b ? a * 1e5 + b : b * 1e5 + a, m = this.dists ??= new Map(); let d = m.get(k); if (d !== undefined) return d;
    const L = this.combos.list, base = g => g.replace(/[+-]$/, ''), A = new Map(L[a].genes.map(g => [base(g), g])), B = new Map(L[b].genes.map(g => [base(g), g]));
    d = 0; for (const [n, g] of A) d += !B.has(n) ? 1 : B.get(n) !== g ? 0.5 : 0; for (const n of B.keys()) if (!A.has(n)) d += 1;
    m.set(k, d); return d;
  }
  related(a, b) { const g = c => new Set(this.combos.list[c].genes.map(n => n.replace(/[+-]$/, ''))), A = g(a), B = g(b); let s = 0; for (const n of A) if (B.has(n)) s++; return s / Math.max(1, new Set([...A, ...B]).size) }   // the share of genes two creatures have in common
  odds(a, b) { return Math.exp(-this.distance(a, b) / (this.mutation?.tolerance ?? 1.2)) }
  newSpecies(c, col, parent) {
    const x = c.fx ?? {}, g = new Set(c.genes.map(n => n.replace(/[+-]$/, ''))), pick = (pairs, d) => pairs.find(([k]) => g.has(k))?.[1] ?? d;
    const adj = x.walk ? 'walking' : x.size < 0.6 ? 'tiny' : x.size > 1.5 ? 'great' : x.speed > 0.5 ? 'long-finned' : x.armour > 0.3 ? 'shelled' : x.prick > 0 ? 'spiny' : x.lure > 0 ? 'glowing' : x.flock > 0.5 ? 'schooling' : x.current ? 'drifting' : x.cost < -0.2 ? 'frugal' : 'plain';
    const noun = c.hunter ? pick([['spits-acid', 'spitters'], ['stinger', 'stingers'], ['beak', 'pickers']], 'hunters') : pick([['scavenges', 'scavengers'], ['iron-gut', 'scavengers'], ['sieves', 'sifters'], ['gulper', 'gulpers'], ['fans', 'fanners'], ['suckers', 'suckers']], x.graze > 0 ? 'grazers' : 'drifters');
    this.species ??= []; let name = `the ${adj} ${noun}`; const same = this.species.filter(s => s.name.startsWith(name)).length; if (same) name += ` ${['II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'][same - 1] ?? same + 1}`;
    const id = this.species.length; this.species.push({ id, name, col, combo: c.id, gen: this.turn / GEN | 0, parent });
    this.db.exec({ sql: 'insert into species values (?, ?, ?, ?, ?, ?, ?)', bind: [id, this.round, name, col, c.id, this.turn / GEN | 0, parent] });
    if (parent != null) this.moment(`A new species split off: ${name}`);
    return id;
  }
  // the default sea: a cold patch in the north-west, a warm one in the south-east, reefs, and now and then weather of its own
  patch(x, y) { const c = Math.hypot(x - 260, y - 220), w = Math.hypot(x - W + 300, y - H + 240); return (c < 260 ? -1.2 * (1 - c / 260) : 0) + (w < 240 ? 1 * (1 - w / 240) : 0) }
  weather() {
    if (this.turn === 1) for (const [x, y] of [[W * 0.45, H * 0.25], [W * 0.7, H * 0.7]]) this.structures.push({ x, y, kind: 0, col: -1, age: -1e9 });   // two old reefs
    if (this.turn % 900 !== 450) return; const r = this.rand(), x = 200 + this.rand() * (W - 400), y = 150 + this.rand() * (H - 300);
    if (r < 0.35) { this.drop({ radius: 220, push: 4, kill: 0.15 }, x, y, 'a storm'); this.moment('A storm passed over the sea') }
    else if (r < 0.7) { this.drop({ radius: 160, plankton: 500 }, x, y, 'a bloom'); this.moment('A bloom of plankton came up') }
    else { this.drop({ radius: 0, heat: -1, turns: 500 }, x, y, 'a cold snap'); this.moment('A cold snap chilled the sea') }
  }
  mutate(genes) {   // one change: a gene swapped for another, dropped, duplicated (a stronger dose) or tuned up or down; new genes come from the families allowed
    const fam = this.mutation?.families ?? 'steady', pool = this.S.names.filter(n => fam === 'both' || this.S.family(n) === fam);
    const r = this.rand(), at = Math.floor(this.rand() * genes.length), any = pool[Math.floor(this.rand() * pool.length)], g = genes.slice(), b = g[at]?.replace(/[+-]$/, '');
    if (!g.length || r < 0.35) { if (g.length) g[at] = any; else g.push(any) }
    else if (r < 0.5) g.splice(at, 1);
    else if (r < 0.65) g.push(b);
    else if (r < 0.85) g[at] = b + (this.rand() < 0.5 ? '+' : '-');
    else g.push(any);
    return g;
  }
  capOf(i) { return 1.2 + (this.combos.list[this.A.combo[i]].fx.fat ?? 0) }   // fat holds more
  alive() { const A = this.A; let n = 0; for (let i = 0; i < A.n; i++) n += A.alive[i]; return n }
  counts1(col) { const L = this.combos.list; let s = 0; for (const c of L) s += c.n[col]; return s }
  split(i) { const A = this.A, c = this.combos.list[A.combo[i]]; A.e[i] *= 0.48; A.cd[i] = 30 * c.fx.size; this.child(i, c.genes, A.e[i]) }
  breed(i, j) {
    const A = this.A, L = this.combos.list, a = L[A.combo[i]].genes, b = L[A.combo[j]].genes, base = g => g.replace(/[+-]$/, '');
    let genes = [...new Set([...a, ...b])].filter(g => (a.includes(g) && b.includes(g)) || this.rand() < 0.5);   // crossover: shared genes kept, the rest half the time
    if (!genes.length) genes = a; const seen = new Set(); genes = genes.filter(g => !seen.has(base(g)) && seen.add(base(g)));
    const s = L[A.combo[i]].fx.size; A.e[i] -= 0.25; A.e[j] -= 0.12; A.cd[i] = 30 * s * s; A.cd[j] = 20 * s; this.child(i, genes, 0.42, j);
  }
}
