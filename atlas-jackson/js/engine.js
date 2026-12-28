// Atlas Jackson engine, part 1: game state, effects, cities, production, research, turns.
(function (AJ) {
  'use strict';
  const D = AJ.D, YK = AJ.YK;
  const isW = t => t.t === 'coast' || t.t === 'ocean' || t.t === 'lake';
  const zero = () => ({ food: 0, prod: 0, gold: 0, sci: 0, cul: 0, fai: 0 });
  AJ.zero = zero;
  const add = (a, b, m = 1) => { for (const k in b) a[k] = (a[k] || 0) + b[k] * m; return a; };
  AJ.addY = add;

  // ---------- new game ----------
  AJ.newGame = function (o) {
    const size = D.sizes[o.size || 'small'], sp = D.speeds[o.speed || 'std'];
    const G = { v: AJ.SAVE_V, seed: o.seed || 1, rng: (o.seed || 1) | 0, turn: 1, W: size.W, H: size.H, nid: 1,
      opt: Object.assign({ map: 'continents', size: 'small', speed: 'std', diff: 2, barbs: 1, disasters: 1, win: { science: 1, culture: 1, religion: 1, domination: 1, diplomacy: 1, score: 1 } }, o),
      cities: {}, units: {}, relig: [], won: {}, gpDone: {}, camps: [], log: [], hist: [], eraN: 0, eraT: 0, co2: 0, sea: 0, moments: [], nwSeen: {}, firsts: {}, routes: [], deals: [], pact: [], bonds: [], offers: [], ban: [] };
    delete G.opt.nations; delete G.opt.seed;
    const nc = o.civs || size.civs; let nats = (o.nations || []).slice(); const pool = AJ.shuffle(G, Object.keys(D.nation).filter(n => !nats.includes(n)));
    if (o.nation && !nats.length) nats = [o.nation], pool.splice(pool.indexOf(o.nation), 1);
    while (nats.length < nc && pool.length) nats.push(pool.pop());
    const csN = o.cs === undefined ? size.cs : o.cs; const csIds = AJ.shuffle(G, Object.keys(D.cs)).slice(0, csN);
    G.setup = { nations: nats, cs: csIds };
    G.sp = sp.m; G.maxT = o.turns || sp.turns; G.orb = Array.from({ length: D.orbit.slots(nc) }, () => null);
    AJ.makeMap(G);
    G.players = [];
    const mk = (x) => { const p = Object.assign({ id: G.players.length, kind: 'major', ai: true, alive: true, gold: 0, faith: 0, techs: {}, civics: {}, tp: {}, cp: {}, ct: null, cc: null, qt: [], qc: [], bs: {}, gov: null, pol: [], env: 0, infl: 0, fav: 0, met: {}, rel: {}, st: {}, es: 0, age: 'normal', gpp: {}, cap: 0, cnt: {}, stew: {}, titles: 0, titleN: 0, dvp: 0, ww: 0, lastWar: -99, sci0: 0, notes: [], perm: [], hist: [], ex: new Uint8Array(G.W * G.H), icpt: 0, relId: null, panth: null, tour: {}, lifeC: 0, spyLv: {}, own: {} }, x); G.players.push(p); return p; };
    nats.forEach((n, i) => { const N = D.nation[n]; mk({ nation: n, name: N.name, adj: N.adj, c1: N.c1, c2: N.c2, ai: !(o.human !== false && i === 0) }); });
    csIds.forEach((c, i) => { if (G.csAt[i] === undefined) return; const C = D.cs[c]; mk({ kind: 'minor', cs: c, name: C.name, adj: C.name, c1: D.csType[C.type].c, c2: '#ffffff', envs: {}, suz: -1, quest: {} }); });
    G.bar = mk({ kind: 'barb', name: 'Raiders', adj: 'Raider', c1: '#5b2320', c2: '#f0c9a0' }).id;
    G.free = mk({ kind: 'free', name: 'Free Cities', adj: 'Free', c1: '#8b8f94', c2: '#22262b' }).id;
    G.human = o.human === false ? -1 : 0; G.opt.hero = o.hero === undefined ? 1 : o.hero; if (o.one) G.opt.one = 1;
    const df = D.diffs[G.opt.diff];
    for (const p of G.players) {
      if (p.kind === 'major') {
        const s = G.starts[p.id]; AJ.spawn(G, 'settler', p.id, s); AJ.spawn(G, 'warrior', p.id, s);
        p.gold = 10;
        if (p.ai) { for (let i = 0; i < (df.su || 0); i++) AJ.spawn(G, 'warrior', p.id, s); for (let i = 0; i < (df.st || 0); i++) AJ.spawn(G, 'settler', p.id, s); for (let i = 0; i < (df.bu || 0); i++) AJ.spawn(G, 'builder', p.id, s); }
        AJ.titles(G, p, 0);
      } else if (p.kind === 'minor') { const q = G.csAt[G.players.filter(z => z.kind === 'minor').indexOf(p)]; const c = AJ.found(G, p.id, q, p.name); c.pop = 3; AJ.spawn(G, 'warrior', p.id, q); AJ.spawn(G, 'archer', p.id, q); p.gold = 50; }
      else if (p.kind === 'barb' || p.kind === 'free') p.techs = {};
    }
    AJ.placeCaches(G); if (o.gates !== 0) AJ.placeGates(G); AJ.initGreats(G);
    { const s = o.heroSeat === undefined ? G.human : o.heroSeat; if (s >= 0 && AJ.addHero(G, G.players[s])) for (const p of G.players) if (p.kind === 'major' && p.id !== s) AJ.spawn(G, 'scout', p.id, G.starts[p.id]); }
    for (const p of G.players) if (p.kind !== 'barb') AJ.seeAll(G, p);
    for (const p of G.players) if (p.kind === 'major') AJ.startTurn(G, p, true);
    return G;
  };

  // events for the screen, notes for the player
  AJ.ev = function (G, e) { if (G._ev) G._ev.push(e); };
  AJ.note = function (G, pid, k, text, at, x) { const p = G.players[pid]; if (!p || p.ai) return; const n = { k, t: text, turn: G.turn }; if (at !== undefined && at !== null) n.at = at; if (x) Object.assign(n, x); p.notes.push(n); if (p.notes.length > 80) p.notes.shift(); if (G._ev) G._ev.push({ k: 'note', n }); };
  AJ.P = (G, i) => G.players[i];
  AJ.majors = G => G.players.filter(p => p.kind === 'major' && p.alive);
  AJ.citiesOf = function (G, pid) { const p = G.players[pid]; if (p._cl && p._clv === G._cv) return p._cl; const r = []; for (const id in G.cities) if (G.cities[id].o === pid) r.push(G.cities[id]); p._cl = r; p._clv = G._cv; return r; };
  AJ.unitsOf = function (G, pid) { const p = G.players[pid]; if (p._ul && p._ulv === G._uv) return p._ul; const r = []; for (const id in G.units) if (G.units[id].o === pid) r.push(G.units[id]); p._ul = r; p._ulv = G._uv; return r; };
  AJ.has = (p, u) => !u || (u[1] === ':' ? u[0] === 'c' ? !!p.civics[u.slice(2)] : false : !!(p.techs[u] || p.civics[u]));
  AJ.era = p => { if (p._er !== undefined && p._erk === p._tc) return p._er; let e = 0, n = {}; for (const t in p.techs) { const x = D.tech[t].era; n[x] = (n[x] || 0) + 1; } for (const t in p.civics) { const x = D.civic[t].era; n[x] = (n[x] || 0) + 1; } for (let i = 1; i < 8; i++) if ((n[i] || 0) >= 1) e = i; p._er = e; p._erk = p._tc; return e; };

  // ---------- effects ----------
  AJ.dirty = function (G, pid) { const p = G.players[pid]; if (!p) return; p._bag = null; p._ep = (p._ep || 0) + 1; p._am = null; p._lux = null; for (const c of AJ.citiesOf(G, pid)) { c._y = null; c._bag = null; } };
  AJ.dirtyC = function (c) { c._y = null; };
  const push = (b, list, src) => { if (list) for (const e of list) (b[e.k] = b[e.k] || []).push(e.src ? e : Object.assign({ src }, e)); };
  AJ.bag = function (G, p) {
    if (p._bag) return p._bag; const b = p._bag = {}; const K = G.opt.pack && D.pack[G.opt.pack]; if (K && p.kind === 'major') push(b, K.fx, K.n);
    if (p.nation) { const N = D.nation[p.nation]; push(b, N.fx && N.fx.filter(e => !e.need || AJ.has(p, e.need)), N.ab); push(b, N.lfx, N.lb); if (N.ud) push(b, N.ud.fx, N.ud.name); if (N.ub) push(b, N.ub.fx, N.ub.name); }
    for (const [L, n] of AJ.tableFx(G, p)) push(b, L, n); for (const [L, n] of AJ.pactFx(G, p).concat(AJ.bondFx(G, p))) push(b, L, n);
    for (const s of p.pol) if (s.id) push(b, D.policy[s.id].fx, D.policy[s.id].n);
    for (const c of AJ.citiesOf(G, p.id)) for (const w of c.wo) push(b, D.wonder[w.id].fx, D.wonder[w.id].name);
    if (p.panth) push(b, D.belief[p.panth].fx, D.belief[p.panth].n);
    if (p.relId !== null) { const r = G.relig[p.relId]; for (const x of r.bel) if (D.belief[x].c === 'fou' || D.belief[x].c === 'enh') push(b, D.belief[x].fx, D.belief[x].n); }
    if (p.kind === 'major') for (const m of G.players) if (m.kind === 'minor' && m.alive && m.suz === p.id) push(b, D.csSuz[m.cs], m.name);
    if (p.gift && D.vow[p.gift.k]) push(b, D.vow[p.gift.k].g, D.vow[p.gift.k].n);
    push(b, p.perm, 'Notable people');
    for (const id in p.stew) { const s = p.stew[id]; if (s.city && !(s.wait > 0)) { const S = D.steward[id]; for (const pr of S.pr) if (s.pr.includes(pr.id)) push(b, (pr.fx || []).filter(AJ.wideFx), S.n); } }
    b._f = {}; if (b.flag) for (const e of b.flag) b._f[e.f] = 1;
    return b;
  };
  AJ.cbag = function (G, c) { // bonuses that only touch one city
    if (c._bag) return c._bag; const b = c._bag = {}; const p = G.players[c.o];
    for (const w of c.wo) push(b, D.wonder[w.id].cfx, D.wonder[w.id].name);
    const s = AJ.stewardAt(G, c); if (s) { const S = D.steward[s.id]; push(b, S.base, S.n); for (const pr of S.pr) if (s.s.pr.includes(pr.id)) push(b, (pr.fx || []).filter(e => !AJ.wideFx(e)), S.n); }
    const r = AJ.cityRel(G, c); if (r !== null) { const R = G.relig[r]; for (const x of R.bel) if (D.belief[x].c === 'fol') push(b, D.belief[x].fx, D.belief[x].n); } for (const k in c.bl) if (c.bl[k] === 1 && k[1] === '_' && k[0] === 'w') push(b, D.belief['wo_' + k.slice(2)].fx, D.bld[k].name);
    push(b, c.perm, 'Notable people');
    b._f = {}; if (b.flag) for (const e of b.flag) b._f[e.f] = 1;
    return b;
  };
  AJ.flag = (G, p, f) => !!AJ.bag(G, p)._f[f];
  AJ.cflag = (G, c, f) => !!(AJ.cbag(G, c)._f[f] || AJ.bag(G, G.players[c.o])._f[f]);
  AJ.wideFx = e => e.k === 'fav' || e.k === 'inf' || e.f === 'forgive' || e.k === 'ny' || e.k === 'on' && e.e !== 'bld' && e.e !== 'grow' && e.e !== 'dist'; // a steward's work that reaches past the city
  AJ.stewardAt = function (G, c) { const p = G.players[c.o]; if (!p.stew) return null; for (const id in p.stew) { const s = p.stew[id]; if (s.city === c.id && s.wait <= 0) return { id, s }; } return null; };
  const hasD = (c, d) => d === '*' ? c.ds.some(x => x.done && D.dist[x.d] && D.dist[x.d].spec) : c.ds.some(x => x.d === d && x.done);
  AJ.hasD = hasD;
  AJ.hasB = (c, b) => c.bl[b] === 1;
  AJ.specN = c => { let n = 0; for (const x of c.ds) if (x.done && D.dist[x.d].spec) n++; return n; };
  AJ.cond = function (G, p, c, e) {
    if (e.need && !AJ.has(p, e.need)) return false;
    if (e.if) switch (e.if) {
      case 'capital': if (p.cap !== c.id) return false; break;
      case 'coastal': if (!AJ.coastAt(G, c.p)) return false; break;
      case 'river': if (!G.tiles[c.p].rv) return false; break;
      case 'foreign': { const k = G.cities[p.cap]; if (!k || G.tiles[k.p].cn === G.tiles[c.p].cn) return false; break; }
      case 'steward': if (!AJ.stewardAt(G, c)) return false; break;
      case 'garrison': if (!AJ.milAt(G, c.p)) return false; break;
      case 'happy': if (AJ.citiesOf(G, p.id).some(k => (k.hp0 || 0) < 0)) return false; break;
      case 'peace': if (AJ.majors(G).some(o => AJ.atWar(G, p.id, o.id))) return false; break;
      case 'myrel': if (p.relId === null || AJ.cityRel(G, c) !== p.relId) return false; break;
      default: if (AJ.cityIs[e.if] && !AJ.cityIs[e.if](G, p, c)) return false;
    }
    if (e.hasd && !hasD(c, e.hasd)) return false; if (e.hasb && !AJ.hasB(c, e.hasb)) return false;
    if (e.minpop && c.pop < e.minpop) return false; if (e.spec && AJ.specN(c) < e.spec) return false;
    return true;
  };
  AJ.per = function (G, p, c, e) { switch (e.per) { case undefined: return 1; case 'pop': return c.pop; case 'spec': return AJ.specN(c); case 'wonder': return c.wo.length; case 'follow': return AJ.followers(G, c, AJ.cityRel(G, c)); case 'follow2': return Math.floor(AJ.followers(G, c, AJ.cityRel(G, c)) / 2); case 'follow4': return Math.floor(AJ.followers(G, c, AJ.cityRel(G, c)) / 4); default: return AJ.cityPer(G, p, c, e.per); } };
  // sum of an effect over one city
  AJ.cs = function (G, c, k, f) { const p = G.players[c.o]; let s = 0; const A = AJ.bag(G, p)[k], B = AJ.cbag(G, c)[k]; if (A) for (const e of A) if ((!f || f(e)) && AJ.cond(G, p, c, e)) s += e.n * AJ.per(G, p, c, e) * (e.c && k !== 'pp' ? AJ.many(G, p, e) : 1); if (B) for (const e of B) if ((!f || f(e)) && AJ.cond(G, p, c, e)) s += e.n * AJ.per(G, p, c, e) * (e.c && k !== 'pp' ? AJ.many(G, p, e) : 1); return s; };
  AJ.ps = function (G, p, k, f) { let s = 0; const A = AJ.bag(G, p)[k]; if (A) for (const e of A) if ((!f || f(e)) && (!e.need || AJ.has(p, e.need))) s += e.n * (e.c ? AJ.many(G, p, e) : 1); return s; };

  // ---------- tiles ----------
  AJ.seesRes = (p, r) => !r || !D.res[r].tech || D.res[r].cls !== 's' || !!p.techs[D.res[r].tech];
  AJ.improved = function (G, t) { if (!t.r || t.pl) return false; if (t.i) return t.i === D.res[t.r].imp || (t.r === 'oil' && t.i === 'well'); return !!(t.d && t.d.done && (t.d.d === 'center')); };
  // scenery: how good a place looks. 5 and up is lovely, 2 and up pretty, below 0 drab
  AJ.LOVELY = 5; AJ.PRETTY = 2;
  AJ.appeal = function (G, p) {
    const t = G.tiles[p]; let a = 0;
    for (const q of AJ.nbs(G, p)) {
      const n = G.tiles[q];
      if (n.nw) a += 3; if (n.h === 2) a += 2; if (n.f === 'forest' || n.f === 'jungle' || n.f === 'reef') a += 1; if (n.f === 'oasis' || n.t === 'lake') a += 2; if (n.f === 'marsh') a -= 1;
      if (n.t === 'coast') a += 0.5; if (n.d) { const k = n.d.d; if (n.d.w) a += 1; else if (k === 'works' || k === 'garrison' || k === 'airfield') a -= 2; else if (k === 'sanctuary' || k === 'playhouse') a += 1; }
      if (n.i === 'mine' || n.i === 'quarry' || n.i === 'well') a -= 1; if (n.pl) a -= 1;
    }
    for (const q of AJ.within(G, p, 2)) { const d = G.tiles[q].d; if (d && d.d === 'green' && d.done && q !== p) a += 2; }
    if (t.rv) a += 1;
    return Math.floor(a);
  };
  AJ.appealN = a => a >= 5 ? 'Lovely' : a >= 2 ? 'Pretty' : a >= 0 ? 'Plain' : a >= -3 ? 'Drab' : 'Blighted';
  const wild = f => f === 'forest' || f === 'jungle';
  AJ.tileY = function (G, idx, p) {
    const t = G.tiles[idx], key = p.id * 1e7 + (p._ep || 0);
    if (t._yk === key) return t._yv;
    const y = zero(); const B = AJ.bag(G, p), F = B._f;
    if (t.h === 2) { t._yk = key; return (t._yv = y); }
    if (t.nw) add(y, D.nwonder[t.nw].y); else { add(y, D.terrain[t.t].y); if (t.h === 1) add(y, D.hill); }
    if (t.f) add(y, D.feature[t.f].y);
    if (t.fert) y.food += t.fert;
    if (t.r && AJ.seesRes(p, t.r)) add(y, D.res[t.r].y);
    if (t.i && !t.pl) {
      const I = D.imp[t.i]; add(y, I.y); const N = AJ.nbs(G, idx), num = f => { let n = 0; for (const q of N) if (f(G.tiles[q])) n++; return n; };
      const up = D.impUp[t.i]; if (up) for (const u of up) if (p.techs[u[0]] || p.civics[u[0]]) { if (!u._y) u._y = AJ.Y(u[1]); add(y, u._y); if (u[2] === 'water' && (t.rv || AJ.freshAt(G, idx))) y.food += 1; }
      if (t.i === 'spoil') { const n = num(n => n.i === 'mine' || n.i === 'quarry'); y.food += Math.min(3, n); if (n >= 2) y.cul += 1; }
      else if (t.i === 'lodge') { const n = Math.floor(num(n => wild(n.f)) / 2); y.food += n; y.sci += n; }
      else if (t.i === 'smokehouse') y.gold += 2 * num(n => n.r && (D.res[n.r].imp === 'boats' || D.res[n.r].imp === 'camp'));
      else if (t.i === 'chinampa') y.food += num(n => !!n.d);
      else if (t.i === 'cistern') { if (num(n => n.f === 'oasis' || (n.d && n.d.d === 'market'))) y.gold += 2; }
      else if (t.i === 'mill' && t.rv) y.prod += 1; else if (t.i === 'boardwalk') { const [d, w] = AJ.walkN(G, idx); y.gold += 2 * d + w; }
    }
    for (const q of AJ.nbs(G, idx)) { const n = G.tiles[q].nw; if (n) add(y, D.nwonder[n].give); }
    if (wild(t.f) && !t.i && !t.d && F.wildWoods) y.cul += AJ.kn(p, 'woods') ? 2 : 1;
    if (y.food < 0) y.food = 0; if (y.prod < 0) y.prod = 0;
    if (B.ty) for (const e of B.ty) if (AJ.tyM(t, e.m)) y[e.y] += e.n;
    t._yk = key; return (t._yv = y);
  };
  AJ.tyM = function (t, m) { if (m === 'wild') return wild(t.f) && !t.i && !t.d; if (m === 'strat') return !!(t.r && t.i && !t.pl && D.res[t.r].cls === 's'); const i = m.indexOf(':'), k = m.slice(0, i), v = m.slice(i + 1); return k === 'imp' ? t.i === v && !t.pl : k === 't' ? t.t === v && t.h < 2 : k === 'f' ? t.f === v : false; };

  // what a district gains from the land and streets beside it
  AJ.adj = function (G, d, idx, p, why) {
    const rules = D.distAdj[d]; let s = 0; if (!rules) return 0; const me = G.tiles[idx];
    const N = AJ.nbs(G, idx).map(q => G.tiles[q]), F = AJ.bag(G, p)._f, num = f => { let n = 0; for (const t of N) if (f(t)) n++; return n; };
    for (const [w, n, once] of rules) {
      let c = 0;
      switch (w) {
        case 'river': c = me.rv ? 1 : 0; break;
        case 'kinds': { const k = {}; for (const t of N) k[t.nw ? 'nw' : t.h === 2 ? 'mount' : t.f || (isW(t) ? 'water' : t.t) + (t.h ? 'h' : '')] = 1; c = Math.max(0, Object.keys(k).length - 1); break; }
        case 'mount': c = num(t => t.h === 2); break; case 'hill': c = num(t => t.h === 1); break; case 'nw': c = num(t => !!t.nw); break; case 'reef': case 'vent': c = num(t => t.f === w); break;
        case 'quiet': c = num(t => !t.i && !t.d && !t.nw && t.h < 2); break; case 'crowd': { const k = me.c && G.cities[me.c]; c = k ? Math.floor(k.pop / 5) : 0; break; }
        case 'wonder': c = num(t => t.d && t.d.w && t.d.done); break; case 'seares': c = num(t => t.r && isW(t)); break; case 'shelter': c = num(t => !isW(t)); break;
        case 'road': c = num(t => t.rd > 0 && !(t.d && t.d.d === 'center')); break; case 'fine': c = num(t => t.r && D.res[t.r].cls === 'l'); break; case 'quarry': c = num(t => t.i === 'quarry' && !t.pl); break;
        case 'strat': c = num(t => t.r && D.res[t.r].cls === 's' && AJ.seesRes(p, t.r)); break;
        default: c = num(t => t.d && t.d.d === w && t.d.done);
      }
      if (once) c = Math.min(1, c); const v = Math.floor(c * n); if (v && why) why.push([w, v]); s += v;
    }
    if (d === 'academy' && F.openStacks) { const v = num(t => t.d && t.d.done && !t.d.w && t.d.d !== 'center'); if (v && why) why.push(['openStacks', v]); s += v; }
    return s;
  };

  // ---------- cities ----------
  AJ.logOwn = (G, c, o) => { (G.own = G.own || []).push([G.turn, c.id, o === undefined ? c.o : o, c.p]); }; // who held which city, for the replay at the end
  AJ.found = function (G, pid, idx, name) {
    const p = G.players[pid], id = G.nid++, t = G.tiles[idx];
    const c = { id, o: pid, oo: pid, p: idx, name: name || AJ.cityName(G, p), pop: 1, food: 0, cul: 0, q: [], pr: {}, ov: 0, bl: {}, ds: [], wo: [], lk: [], fo: 'auto', loy: 100, hp: 200, wall: 0, rp: {}, sp: {}, born: G.turn, perm: [], gw: [] }; AJ.logOwn(G, c);
    G.cities[id] = c; G._cv = (G._cv || 0) + 1;
    if (p.kind === 'major' && !p.cap) { p.cap = id; p.cap0 = id; c.cap0 = pid; c.bl.palace = 1; } else if (p.kind === 'major') { }
    t.f = t.f === 'flood' ? 'flood' : null; t.i = null; t.pl = 0; t.rd = 1; t.d = { d: 'center', done: 1 };
    c.ds.push({ d: 'center', p: idx, done: 1 });
    const camp = G.camps.findIndex(k => k.p === idx); if (camp >= 0) G.camps.splice(camp, 1);
    for (const q of AJ.within(G, idx, 1)) if (G.tiles[q].o < 0 || q === idx) AJ.claim(G, c, q);
    if (p.kind === 'major') {
      if (AJ.flag(G, p, 'farHarbours') && G.cities[p.cap] && G.tiles[G.cities[p.cap].p].cn !== t.cn) c.pop = 2;
      p.cnt.founded = (p.cnt.founded || 0) + 1; AJ.hap(G, p, 'found', c); AJ.nwMeet(G, p, idx);
      if (AJ.citiesOf(G, pid).length === 2) AJ.titles(G, p, 0);
      const k = G.cities[p.cap]; if (k && k !== c && t.cn !== G.tiles[k.p].cn && !(p.cnt['cont' + t.cn])) AJ.moment(G, p, 2, 'First city on ' + (G.conts[t.cn] || 'a new shore'), idx, 'newcont');
      p.cnt['cont' + t.cn] = 1; if (t.t === 'snow' || t.t === 'tundra' || t.t === 'desert') AJ.moment(G, p, 1, c.name + ' stands where nobody wanted to live', idx, 'harsh' + t.t);
      if (AJ.flag(G, p, 'desertWater')) c.dw = 1;
    }
    AJ.dirty(G, pid); AJ.reveal(G, p, idx, 3); AJ.ev(G, { k: 'found', c: id, p: idx, o: pid });
    return c;
  };
  AJ.cityName = function (G, p) { const L = p.nation ? D.nation[p.nation].cities : ['Hold']; for (const n of L) if (!p.own[n]) { p.own[n] = 1; return n; } return 'New ' + L[(p.cnt.founded || 0) % L.length]; };
  AJ.claim = function (G, c, q) { const t = G.tiles[q]; if (t.o >= 0 && t.o !== c.o) AJ.dirty(G, t.o); t.o = c.o; t.c = c.id; c._tl = null; AJ.dirty(G, c.o); AJ.ev(G, { k: 'land' }); };
  AJ.cityTiles = function (G, c) { if (c._tl) return c._tl; const r = []; for (const q of AJ.within(G, c.p, 5)) if (G.tiles[q].c === c.id) r.push(q); return (c._tl = r); };
  AJ.canFound = function (G, p, idx) { const t = G.tiles[idx]; if (AJ.isW(t) || t.h === 2 || t.nw || t.gate || t.f === 'oasis' || t.d) return false; if (t.o >= 0 && t.o !== p.id) return false; for (const id in G.cities) if (AJ.dist(G, G.cities[id].p, idx) < 4) return false; return true; };

  AJ.luxes = function (G, p) { // luxury id -> number of copies the nation can use
    if (p._lux) return p._lux; const L = {};
    for (const c of AJ.citiesOf(G, p.id)) for (const q of AJ.cityTiles(G, c)) { const t = G.tiles[q]; if (t.r && D.res[t.r].cls === 'l' && AJ.improved(G, t)) L[t.r] = (L[t.r] || 0) + 1; }
    for (const x in p.xlux || {}) L[x] = (L[x] || 0) + p.xlux[x];
    if (p.kind === 'major') for (const m of G.players) if (m.kind === 'minor' && m.suz === p.id && m.alive) { const l = AJ.luxes(G, m); for (const k in l) L[k] = (L[k] || 0) + l[k]; }
    for (const d of G.deals) { for (const it of d.items) if (it.k === 'lux') { if (it.f === p.id) L[it.r] = (L[it.r] || 0) - 1; else if (it.to === p.id) L[it.r] = (L[it.r] || 0) + 1; } }
    return (p._lux = L);
  };
  AJ.resName = r => D.res[r] ? D.res[r].name : AJ.cap(r);
  AJ.amNeed = c => Math.floor(c.pop / 3);
  AJ.amenities = function (G, p) { // comfort: fine goods go first to the cities that need them most
    if (p._am) return p._am; const A = p._am = {}, cs = AJ.citiesOf(G, p.id), base = {};
    const minorN = p.kind === 'minor' ? 2 : 0;
    for (const c of cs) {
      let a = AJ.cs(G, c, 'am') + minorN;
      for (const b in c.bl) if (c.bl[b] === 1 && D.bld[b].am) a += D.bld[b].am;
      if (AJ.flag(G, p, 'oldQuiet')) { let n = 0; for (const q of AJ.cityTiles(G, c)) if (wild(G.tiles[q].f)) n++; if (n >= 5) a++; }
      if (cs.some(o => o.bl.stadium === 1 && o.pw && AJ.dist(G, o.p, c.p) <= 6)) a++;
      if (AJ.specN(c) >= 3 && AJ.empireHas(G, p, 'elders')) a += 1;
      if (c.party > G.turn) a += 2; if (c.id === G.jcat) a += 1; if (AJ.cityTiles(G, c).some(q => G.tiles[q].nw === 'jackrest')) a += 1;
      if (c.pw === 2 && AJ.flag(G, p, 'cleangrid')) a += 1;
      a -= Math.floor(AJ.warAm(p) * (c.oo !== p.id && c.occ ? 2 : 1)); if (p.gold < 0 && p.debt) a -= p.debt;
      base[c.id] = a;
    }
    const L = AJ.luxes(G, p), ex = AJ.flag(G, p, 'luxReach') ? 2 : 0;
    for (const r in L) if (L[r] > 0) {
      const cap = 2 + L[r] + ex;
      const o = cs.slice().sort((x, y) => (base[x.id] - AJ.amNeed(x)) - (base[y.id] - AJ.amNeed(y))).slice(0, cap); for (const c of o) base[c.id] += 1;
    }
    for (const c of cs) A[c.id] = base[c.id];
    return A;
  };
  AJ.empireHas = (G, p, b) => AJ.citiesOf(G, p.id).some(c => c.bl[b] === 1);
  AJ.mood = d => d >= 4 ? { n: 'Delighted', y: 8, g: 25, l: 5 } : d >= 1 ? { n: 'Cheerful', y: 4, g: 10, l: 2 } : d >= 0 ? { n: 'Settled', y: 0, g: 0, l: 0 } : d >= -2 ? { n: 'Restless', y: -8, g: -20, l: -2 } : d >= -4 ? { n: 'Angry', y: -18, g: -50, l: -5 } : { n: 'In uproar', y: -30, g: -100, l: -7 };

  AJ.housing = function (G, c) {
    const p = G.players[c.o], t = G.tiles[c.p]; let fresh = AJ.freshAt(G, c.p);
    if (!fresh && AJ.flag(G, p, 'desertWater') && AJ.within(G, c.p, 1).some(q => G.tiles[q].t === 'desert')) fresh = true;
    if (!fresh && AJ.flag(G, p, 'woodWater') && AJ.nbs(G, c.p).some(q => wild(G.tiles[q].f))) fresh = true;
    let h = fresh ? 7 : AJ.coastAt(G, c.p) ? 5 : 4;
    for (const b in c.bl) if (c.bl[b] === 1) h += D.bld[b].ho;
    let im = 0; for (const q of AJ.cityTiles(G, c)) { const x = G.tiles[q]; if (x.pl) continue; if (x.i === 'farm' || x.i === 'pasture' || x.i === 'plantation' || x.i === 'boats' || x.i === 'camp' || x.i === 'chinampa' || x.i === 'smokehouse') im++; else if (x.i === 'cistern' || x.i === 'spoil' || x.i === 'lodge') im += 2; }
    h += Math.floor(im / 3); for (const x of c.ds) if (x.done && !x.pl && x.d === 'quarter') h += AJ.quarterRoom(G, x.p) + (fresh ? 0 : 2);
    h += AJ.cs(G, c, 'ho');
    if (p.kind === 'minor') h += 3;
    return h;
  };
  AJ.quarterRoom = (G, q) => 2 + Math.min(4, AJ.nbs(G, q).filter(n => { const d = G.tiles[n].d; return d && d.done; }).length); // people like to live near where they work
  AJ.walkN = (G, q) => { let d = 0, w = 0; for (const n of AJ.nbs(G, q)) { const t = G.tiles[n]; if (t.d && t.d.done) d++; else if (isW(t)) w++; } return [d, w]; };
  const FW = { auto: { food: 1.05, prod: 1.3, gold: 0.5, sci: 0.85, cul: 0.85, fai: 0.5 }, food: { food: 3 }, prod: { prod: 3 }, gold: { gold: 2.4 }, sci: { sci: 3 }, cul: { cul: 3 }, fai: { fai: 2.6 } };
  AJ.focusN = { auto: 'Balanced', food: 'Food', prod: 'Production', gold: 'Gold', sci: 'Science', cul: 'Culture', fai: 'Faith' };
  // Work out everything a city makes. Cached until something changes.
  AJ.cc = function (G, c) {
    if (c._y) return c._y;
    const p = G.players[c.o], r = { y: zero(), src: {} }, F = AJ.bag(G, p)._f, CF = AJ.cbag(G, c), P = AJ.bag(G, p);
    const flat = zero(), log = (k, y, n) => { if (!n) return; (r.src[y] = r.src[y] || []).push([k, n]); };
    const give = (k, o, m = 1) => { for (const y in o) if (o[y]) { flat[y] += o[y] * m; log(k, y, o[y] * m); } };
    // centre tile
    const cy = Object.assign({}, AJ.tileY(G, c.p, p)); cy.food = Math.max(4, cy.food); cy.prod = Math.max(2, cy.prod); cy.gold = Math.max(1, cy.gold); give('Town Square', cy);
    // districts, buildings
    const adjs = {}; let mktP = 0;
    for (const x of c.ds) if (x.done && !x.pl) {
      const yk = D.distY[x.d]; if (!yk) continue; let a = AJ.adj(G, x.d, x.p, p); adjs[x.d] = a; let pc = 0;
      if (P.da) for (const e of P.da) if (e.d === x.d) pc += e.n; if (CF.da) for (const e of CF.da) if (e.d === x.d) pc += e.n;
      const v = a * (1 + pc / 100); if (v) give(D.dist[x.d].name, { [yk]: v });
    }
    for (const A of [P.dy, CF.dy]) if (A) for (const e of A) if (hasD(c, e.d)) give(e.src, { [e.y]: e.n });
    r.adj = adjs; const T = AJ.cityTiles(G, c), untouched = q => { const t = G.tiles[q]; return wild(t.f) && !t.i && !t.d && t.o === p.id; };
    const rsv = c.ds.find(x => x.d === 'green' && x.done && !x.pl), rn = rsv ? AJ.nbs(G, rsv.p) : []; if (rsv) give(D.dist.green.name, { cul: rn.filter(untouched).length });
    const capo = p.kind === 'major' ? AJ.citiesOf(G, p.id).find(o => hasD(o, 'capitol')) : null; if (capo) { let n = 0; for (const b in capo.bl) if (capo.bl[b] === 1 && D.bld[b].dist === 'capitol') n++; if (n) give('Capitol', { prod: n }); }
    
    if (AJ.hasSat(G, p, 'harvest')) give('Harvest satellite', { food: 4 });
    for (const b in c.bl) if (c.bl[b] === 1) {
      const B = D.bld[b]; let y = B.y;
      if (B.pw && c.pw) y = add(Object.assign({}, y), B.pw);
      const o = Object.assign({}, y), plus = (k, n) => { if (n) o[k] = (o[k] || 0) + n; };
      if (b === 'monument') plus('cul', Math.floor(c.pop / 4));
      else if (b === 'watermill') { let n = 0; for (const q of T) if (G.tiles[q].i === 'farm') n++; plus('prod', Math.floor(n / 2)); }
      else if (b === 'startower') { const a = c.ds.find(x => x.d === 'academy'); if (a) plus('sci', AJ.nbs(G, a.p).filter(q => G.tiles[q].h).length); }
      else if (b === 'oldgrove') { const n = rn.filter(untouched).length; plus('fai', n); plus('food', n); }
      else if (b === 'refuge') plus('sci', 2 * rn.filter(q => G.tiles[q].nw || AJ.appeal(G, q) >= AJ.LOVELY).length);
      else if (b === 'stables' && F.corral) { let n = 0; for (const q of T) if (G.tiles[q].i === 'pasture') n++; plus('cul', n); plus('prod', n); }
      else if (b === 'physic') { const k = new Set(); for (const q of T) if (!AJ.isW(G.tiles[q])) k.add(G.tiles[q].t + G.tiles[q].h); plus('sci', k.size >> 1); }
      else if (b === 'dancehall' || b === 'weighhouse') { let n = 0; for (const x of G.routes) if (x.from === c.id || x.to === c.id) n++; plus(b === 'dancehall' ? 'cul' : 'gold', Math.min(8, n) * (b === 'dancehall' ? 1 : 2)); }
      else if (b === 'inn') { const z = AJ.cityRel(G, c); if (z !== null) { let n = 0; for (const i in G.cities) if (AJ.cityRel(G, G.cities[i]) === z) n++; plus('gold', Math.min(10, n)); } }
      else if (b === 'foundry') plus('prod', 2 * T.filter(q => { const t = G.tiles[q]; return t.r && D.res[t.r].cls === 's' && AJ.seesRes(p, t.r) && AJ.improved(G, t); }).length);
      if (D.plants.includes(b)) { if (F.plant5) plus('prod', 5); }
      give(AJ.bName(p, b), o); if (P.by) for (const e of P.by) if (e.b === b) give(e.src, { [e.y]: e.n });
    }
    for (const [a, b, y, n] of AJ.pairsIn(G, c)) give(D.bld[a].name + ' and ' + D.bld[b].name, { [y]: n });
    // a big mill works helps the towns around it
    if (c.bl.factory !== 1) for (const o of AJ.citiesOf(G, p.id)) if (o !== c && o.bl.factory === 1 && AJ.dist(G, o.p, c.p) <= 6) { give('Mill Works nearby', { prod: 2 }); break; }
    for (const w of c.wo) give(D.wonder[w.id].name, D.wonder[w.id].y); AJ.coursePay(G, c, give);
    for (const A of [P.cy, CF.cy]) if (A) for (const e of A) if (AJ.cond(G, p, c, e)) give(e.src, { [e.y]: e.n * AJ.per(G, p, c, e) });
    const ec = AJ.envoyC(G, p, c); if (ec) give('Envoys', ec);
    // masterworks
    for (const g of c.gw) { let v = D.gwY[g.k]; give('Masterworks', v); if (P.gw) for (const e of P.gw) if (e.w === 'any' || e.w === g.k) give(e.src, { [e.y]: e.n }); }
    // trade
    const tr = AJ.tradeY(G, c); if (tr) give('Trade routes', tr);
    // people
    give('Citizens', { sci: c.pop * 0.4, cul: c.pop * 0.25, gold: c.pop * 0.15 });
    // citizens at work
    const am = AJ.amenities(G, p)[c.id] || 0, nd = AJ.amNeed(c); r.am = am; r.amNeed = nd; const mood = r.mood = AJ.mood(am - nd); r.housing = AJ.housing(G, c);
    let slots = []; for (const x of c.ds) if (x.done && !x.pl && D.specY[x.d]) { let n = 0; for (const b in c.bl) if (c.bl[b] === 1 && D.bld[b].dist === x.d) n += D.bld[b].sp; for (let i = 0; i < n; i++) slots.push(x.d); }
    const cand = []; for (const q of AJ.within(G, c.p, 3)) { const t = G.tiles[q]; if (q === c.p || t.c !== c.id || t.d || t.f === 'ice') continue; if (t.h === 2) continue; if (AJ.enemyOn(G, q, p.id)) continue; let y = AJ.tileY(G, q, p); const E = CF.ty; if (E) { let y2 = null; for (const e of E) if (AJ.tyM(t, e.m)) { y2 = y2 || Object.assign({}, y); y2[e.y] += e.n; } if (y2) y = y2; } cand.push({ q, y }); }
    const w0 = Object.assign({}, FW.auto), fo = FW[c.fo]; if (fo && c.fo !== 'auto') Object.assign(w0, fo); if (r.housing - c.pop < 1 && c.fo === 'auto') { w0.food = 0.6; w0.prod = 1.3; }
    const eat = c.pop * D.EAT; let best = null;
    for (let k = 0; k < 4; k++) {
      const w = Object.assign({}, w0); w.food += k * 1.1; const val = y => y.food * w.food + y.prod * w.prod + y.gold * w.gold + y.sci * w.sci + y.cul * w.cul + y.fai * w.fai;
      const L = cand.map(x => ({ q: x.q, y: x.y, v: val(x.y) + (c.lk.includes(x.q) ? 1000 : 0) })); const cnt = {}; for (const s of slots) cnt[s] = (cnt[s] || 0) + 1;
      for (const s in cnt) for (let i = 0; i < cnt[s] && !(c.sp[s] !== undefined && i >= c.sp[s]); i++) L.push({ s, y: Object.assign(zero(), D.specY[s]), v: val(Object.assign(zero(), D.specY[s])) + (i < (c.sp[s] || 0) ? 900 : 0) });
      L.sort((a, b) => b.v - a.v); const pick = L.slice(0, c.pop); let f = flat.food; for (const x of pick) f += x.y.food;
      best = pick; if (f - eat >= (c.pop < 4 ? 2 : 0) || c.fo === 'food') break;
    }
    r.work = best.filter(x => x.q !== undefined).map(x => x.q); r.spec = {}; for (const x of best) if (x.s) r.spec[x.s] = (r.spec[x.s] || 0) + 1;
    const wk = zero(); for (const x of best) add(wk, x.y); for (const k of YK) { flat[k] += wk[k]; log('Citizens at work', k, wk[k]); }
    if (c.bl.shipyard === 1) { const n = Math.min(6, r.work.filter(q => isW(G.tiles[q])).length); if (n) { flat.prod += n; log(D.bld.shipyard.name, 'prod', n); } }
    // percent bonuses
    const pct = zero(); for (const A of [P.cp, CF.cp]) if (A) for (const e of A) if (AJ.cond(G, p, c, e)) { const v = e.n * AJ.per(G, p, c, e); pct[e.y] += v; }
    for (const k of YK) if (k !== 'food') pct[k] += mood.y;
    if (F.joint) { let n = 0; for (const i in p.rel) if (p.rel[i].ally || p.rel[i].friend > G.turn) n++; pct.sci += 4 * n; } if (AJ.hasSat(G, p, 'relay')) pct.sci += 8; if (c.dk > G.turn) pct.prod -= 25;
    if (p.kind === 'major' && p.ai) { const d = D.diffs[G.opt.diff]; for (const k of ['sci', 'cul', 'fai']) pct[k] += d.y; pct.prod += d.y * 1.6; pct.gold += d.y * 1.6; }
    if (p.anarchy) for (const k of ['sci', 'cul', 'prod', 'gold', 'fai']) pct[k] -= 30;
    if (c.occ) { for (const k of ['sci', 'cul', 'prod', 'gold', 'fai']) pct[k] -= 50; }
    if (c.loy < 50) { const m = c.loy < 25 ? -50 : -25; for (const k of ['sci', 'cul', 'prod', 'gold', 'fai']) pct[k] += m; }
    
    for (const k of YK) { r.y[k] = Math.max(0, flat[k] * (1 + pct[k] / 100)); if (pct[k]) log('Bonuses', k, pct[k] + '%'); }
    r.pct = pct;
    // growth
    let gr = AJ.cs(G, c, 'gr') + mood.g;
    const room = r.housing - c.pop; const hf = room >= 2 ? 1 : room >= 1 ? 0.6 : room >= 0 ? 0.3 : room >= -3 ? 0.1 : 0; r.hf = hf;
    r.net = r.y.food - eat; r.grow = r.net > 0 ? r.net * Math.max(0, 1 + gr / 100) * hf : r.net; r.gpct = gr;
    r.need = AJ.growNeed(G, c.pop);
    let mt = 0; for (const b in c.bl) if (c.bl[b] === 1) mt += D.bld[b].mt; for (const x of c.ds) if (x.done) mt += D.dist[x.d].mt; r.mt = mt;
    return (c._y = r);
  };
  AJ.growNeed = (G, n) => Math.round((16 + 9 * (n - 1) + 1.5 * Math.pow(n - 1, 1.7)) * G.sp);

  // ---------- costs ----------
  AJ.prog = p => { if (p._pgk === p._tc && p._pg !== undefined) return p._pg; const a = Object.keys(p.techs).length / 64, b = Object.keys(p.civics).length / 48; p._pgk = p._tc; return (p._pg = Math.max(a, b)); };
  const fxTag = (e, tags) => tags.includes(e.c);
  AJ.itemTags = function (k, id) {
    if (k === 'u') { const u = D.unit[id], t = [u.cl]; if (u.mil) { t.push('mil'); } if (u.dom === 's') t.push('naval'); if (u.dom === 'a') t.push('air'); if (u.cl === 'rider') t.push('cav'); if (u.cl === 'melee' || u.cl === 'ranged') t.push('inf'); return { t, era: u.era }; }
    if (k === 'b') { const b = D.bld[id]; const t = ['building', 'bld:' + b.dist]; if (/^walls/.test(id)) t.push('walls'); return { t, era: 0 }; }
    if (k === 'd') return { t: ['dist', 'dist:' + id], era: 0 }; if (k === 'w') return { t: ['wonder'], era: D.wonder[id].era };
    return { t: ['proj'].concat(D.isSpace(id) ? ['space'] : []), era: 0 };
  };
  AJ.ownTags = function (G, c, k, id) { // what this thing would be for this nation: the first of its kind, one more of the same, or already half done
    const L = [], p = G.players[c.o]; if (p.kind !== 'major') return L; if (k === 'b' || k === 'd') { let n = 0; for (const o of AJ.citiesOf(G, p.id)) if (k === 'b' ? o.bl[id] : o.ds.some(x => x.d === id && x.done)) n++; if (!n) L.push('first'); if (n > 1) L.push('again'); } else if (k === 'u' && !p.cnt[id]) L.push('first'); const got = c.pr[k + ':' + id] || 0; if (got > 0 && got * 2 >= AJ.itemCost(G, c, { k, id })) L.push('half'); return L; };
  AJ.prodPct = function (G, c, k, id) {
    const T0 = AJ.itemTags(k, id), T = { era: T0.era, t: T0.t.concat(AJ.ownTags(G, c, k, id)) }; let s = AJ.cs(G, c, 'pp', e => fxTag(e, T.t) && (e.era === undefined || T.era <= e.era));
    const p = G.players[c.o]; 
    return s;
  };
  AJ.uniqD = (p, d) => { const N = p.nation && D.nation[p.nation]; return N && N.ud && N.ud.base === d ? N.ud : null; };
  AJ.uniqB = (p, b) => { const N = p.nation && D.nation[p.nation]; return N && N.ub && N.ub.base === b ? N.ub : null; };
  AJ.dName = (p, d) => { const u = p && AJ.uniqD(p, d); return u ? u.name : D.dist[d].name; };
  AJ.bName = (p, b) => { const u = p && AJ.uniqB(p, b); return u ? u.name : D.bld[b].name; };
  // Districts get dearer with everything the nation knows. The first of each kind costs a quarter less
  AJ.distCost = function (G, p, d) {
    const X = D.dist[d]; let nt = 0, nc = 0; for (const _ in p.techs) nt++; for (const _ in p.civics) nc++;
    let c = X.cost * (1 + 0.065 * nt + 0.03 * nc);
    if (X.spec && !AJ.citiesOf(G, p.id).some(o => o.ds.some(q => q.done && q.d === d))) c *= 0.75; if (AJ.uniqD(p, d)) c *= 0.5;
    return Math.round(c * G.sp);
  };
  AJ.cost = function (G, c, k, id) {
    const p = G.players[c ? c.o : 0];
    if (k === 'u') { const u = D.unit[id]; let v = u.cost; if (id === 'settler') v *= 1 + 0.2 * (p.cnt.settler || 0); else if (id === 'builder') v += 3 * (p.cnt.builder || 0); else if (id === 'trader') v *= 1 + 5 * AJ.prog(p); else if (id === 'spy') v *= AJ.flag(G, p, 'spyFast') ? 0.66 : 1; return Math.round(v * G.sp); }
    if (k === 'b') { let v = D.bld[id].cost; const u = AJ.uniqB(p, id); if (u && u.half) v *= 0.5; if (c && c.bl[id] === 2) v *= 0.25; return Math.round(v * G.sp); }
    if (k === 'd') return AJ.distCost(G, p, id); if (k === 'w') return Math.round(D.wonder[id].cost * G.sp);
    const P = D.proj[id]; if (id[1] === '_' && id[0] === 'p' && id !== 'p_clean') return Math.round(P.cost * (1 + 7 * AJ.prog(p)) * G.sp); return Math.round(P.cost * G.sp);
  };
  // ---------- what a city can build ----------
  AJ.unitFor = function (p, id) { const u = D.unit[id]; if (u.uniq) return u.uniq === p.nation; const N = p.nation && D.nation[p.nation]; if (N && N.uu && D.unit[N.uu].replaces === id) return false; return true; };
  AJ.obsolete = function (G, p, id) { const u = D.unit[id]; if (!u.up) return false; let n = u.up; while (n) { const U = D.unit[n]; if (U.tech && AJ.has(p, U.tech) && (!U.res || AJ.strat(G, p, U.res) >= U.rn || true)) { const rep = Object.keys(D.unit).find(x => D.unit[x].uniq === p.nation && D.unit[x].replaces === n); const Z = rep ? D.unit[rep] : U; if (!Z.res || (p.st[Z.res] || 0) >= Z.rn) return true; } n = U.up; } return false; };
  AJ.strat = (G, p, r) => p.st[r] || 0;
  AJ.canUnit = function (G, c, id, buy) {
    if (D.unit[id].cl === 'hero') return false;
    const p = G.players[c.o], u = D.unit[id]; if (!AJ.unitFor(p, id)) return false; if (u.rel || id === 'barbwar') return false;
    if (u.tech && u.tech[1] !== ':' && !p.techs[u.tech]) return false; if (u.tech && u.tech[0] === 'c' && u.tech[1] === ':' && !p.civics[u.tech.slice(2)]) return false;
    if (u.dom === 's' && !AJ.coastAt(G, c.p) && !hasD(c, 'harbour')) return false; if (u.dom === 'a') { const a = c.ds.find(x => x.d === 'airfield' && x.done); if (!a || AJ.airRoom(G, c) === null) return false; }
    if (id === 'settler' && (c.pop < 2 || AJ.flag(G, p, 'noSettle'))) return false; if (u.res && (p.st[u.res] || 0) < u.rn) return false;
    if (id === 'trader' && AJ.traderCount(G, p) + AJ.citiesOf(G, p.id).filter(o => o !== c && o.q.some(q => q.id === 'trader')).length >= AJ.tradeCap(G, p)) return false; if (id === 'spy' && AJ.spyCount(G, p) + AJ.citiesOf(G, p.id).filter(o => o !== c && o.q.some(q => q.id === 'spy')).length >= AJ.spyCap(G, p)) return false;
    if (id === 'digger' && c.bl.museum !== 1) return false; if (id === 'band') return false; if (AJ.obsolete(G, p, id)) return false;
    if (p.kind === 'minor' && (id === 'settler' || id === 'trader' || id === 'spy')) return false;
    return true;
  };
  AJ.maxSpec = function (G, c) { return D.distAt.filter(n => c.pop >= n).length; };
  AJ.canDist = function (G, c, d) {
    const p = G.players[c.o], X = D.dist[d]; if (d === 'center' || !AJ.has(p, X.tech)) return false; if (p.kind === 'minor' && d === 'capitol') return false;
    if (d !== 'quarter' && c.ds.some(x => x.d === d)) return false; if (d === 'capitol' && AJ.citiesOf(G, p.id).some(o => o.ds.some(x => x.d === d))) return false;
    if (d === 'quarter' && c.ds.filter(x => x.d === d).length >= (AJ.era(p) >= 6 ? 3 : AJ.era(p) >= 4 ? 2 : 1)) return false;
    if (X.spec) { let n = 0; for (const x of c.ds) if (D.dist[x.d].spec) n++; if (n >= AJ.maxSpec(G, c)) return false; }
    return true;
  };
  const flatT = t => t.h === 0 && !AJ.isW(t);
  AJ.distOK = function (G, c, d, q) {
    const t = G.tiles[q], p = G.players[c.o]; if (t.c !== c.id || t.d || t.h === 2 || t.nw || AJ.dist(G, c.p, q) > 3 || t.f === 'oasis' || t.f === 'ice') return false;
    if (t.r && D.res[t.r].cls !== 'b' && AJ.seesRes(p, t.r)) return false; if (t.f && D.feature[t.f].clear && !p.techs[D.feature[t.f].clear]) return false; if (AJ.enemyOn(G, q, p.id)) return false;
    const N = AJ.nbs(G, q);
    if (d === 'harbour') return (t.t === 'coast' || t.t === 'lake') && t.f !== 'reef' && N.some(n => !AJ.isW(G.tiles[n])); if (AJ.isW(t)) return false; if (t.f === 'flood' && !AJ.kn(p, 'drain')) return false;
    const byC = N.includes(c.p); if (d === 'garrison' && byC) return false; if (d === 'airfield') return flatT(t) && !byC;
    return true;
  };
  AJ.distSpots = (G, c, d) => AJ.within(G, c.p, 3).filter(q => !G.tiles[q].gate && AJ.distOK(G, c, d, q));
  AJ.canBld = function (G, c, b, full) {
    const p = G.players[c.o], B = D.bld[b]; if (c.bl[b] === 1 || B.cost === 0) return false; if (!hasD(c, B.dist)) return false; const x = c.ds.find(z => z.d === B.dist); if (x && x.pl) return false;
    const T = B.tech; if (T && T[1] === ':') { if (T[0] === 'c' && !p.civics[T.slice(2)]) return false; if (T[0] === 'w') { const r = AJ.cityRel(G, c); if (r === null || !G.relig[r].bel.includes('wo_' + T.slice(2))) return false; } } else if (T && !p.techs[T]) return false;
    if (B.grp && !(p.seat && AJ.seatOf(p, B.grp) >= 0 && AJ.roomN(G, p) < AJ.roomMax(p))) return false; if (!full && c.bl[b] !== 2 && !AJ.plotFree(G, c, B.dist)) return false; if (B.not && B.not.some(r => c.bl[r])) return false; if (b === 'watermill' && !G.tiles[c.p].rv) return false; if (b === 'heatplant' && !AJ.deepHeat(G, c)) return false; if (b === 'seabank' && !AJ.coastAt(G, c.p)) return false;
    return true;
  };
  AJ.deepHeat = (G, c) => { let h = 0; for (const q of AJ.cityTiles(G, c)) { const t = G.tiles[q]; if (t.f === 'vent' || t.nw === 'kettle' || t.nw === 'sleeper') return true; if (t.h === 1) h++; } return h >= 3; };
  // orbits
  AJ.hasSat = (G, p, k) => !!(G.orb && G.orb.some(s => s && s.o === p.id && s.k === k));
  AJ.satsOf = (G, p) => (G.orb || []).filter(s => s && s.o === p.id);
  AJ.orbFree = G => (G.orb || []).findIndex(s => !s);
  AJ.canProj = function (G, c, id) {
    const p = G.players[c.o], P = D.proj[id]; if (p.kind !== 'major' || !AJ.has(p, P.tech)) return false; if (P.need === 'walls') return c.bl.walls1 === 1 && c.wall < AJ.wallMax(G, c); if (P.need && !(P.need[0] === 'b' ? c.bl[P.need.slice(2)] === 1 : hasD(c, P.need.slice(2)))) return false;
    const S = p.space || {}, win = G.opt.win.science;
    if (D.sat[id]) return AJ.orbFree(G) >= 0 && !AJ.hasSat(G, p, D.sat[id]);
    if (id === 'p_lend') return !!G.work && G.work.to !== p.id; if (id === 'downer') return (p.icpt || 0) < 3;
    if (id === 'probe1') return !!win && !S.probe1; if (id === 'probe2') return !!S.probe1 && !S.probe2; if (id === 'probe3') return !!S.probe2 && !S.probe3; if (D.shipParts.includes(id)) return !!S.probe3 && !S[id];
    return true;
  };
  AJ.options = function (G, c) { // full build list
    const r = { u: [], d: [], b: [], w: [], p: [] };
    for (const k in D.unit) if (AJ.canUnit(G, c, k)) r.u.push(k); const half = k => c.ds.some(x => x.d === k && !x.done) && !c.q.some(q => q.k === 'd' && q.id === k); for (const k in D.dist) if (half(k) || AJ.canDist(G, c, k) && AJ.distSpots(G, c, k).length) r.d.push(k); for (const k in D.bld) if (AJ.canBld(G, c, k)) r.b.push(k);
    for (const k in D.wonder) if (!G.won[k] && c.ws && c.ws[k] !== undefined && !c.q.some(q => q.k === 'w' && q.id === k) || AJ.canWonder(G, c, k)) r.w.push(k); for (const k in D.proj) if (AJ.canProj(G, c, k)) r.p.push(k);
    return r;
  };
  AJ.itemName = function (G, p, k, id) { return k === 'u' ? D.unit[id].name : k === 'd' ? AJ.dName(p, id) : k === 'b' ? AJ.bName(p, id) : k === 'w' ? D.wonder[id].name : D.proj[id].name; };
  // put something at the front (now) or back of the queue; districts and wonders claim their tile at once
  AJ.enqueue = function (G, c, k, id, at, front) {
    const p = G.players[c.o], key = k + ':' + id;
    if ((k === 'd' || k === 'w')) {
      const have = k === 'd' ? c.ds.find(x => x.d === id && !x.done) : (c.ws && c.ws[id] !== undefined ? { p: c.ws[id] } : null);
      if (have) at = have.p; else {
        if (at === undefined || at === null || !(k === 'd' ? AJ.canDist(G, c, id) && AJ.distOK(G, c, id, at) : AJ.canWonder(G, c, id) && AJ.wonderOK(G, c, id, at))) return false;
        const t = G.tiles[at], was = [t.r || null, t.i || null, t.f || null, t.pl || 0]; if (t.f && t.f !== 'flood' && t.f !== 'reef') t.f = null; if (t.f === 'reef' && k === 'd') t.f = null; t.i = null; t.pl = 0; if (t.r) t.r = null;
        if (k === 'd') { t.d = { d: id, done: 0 }; c.ds.push({ d: id, p: at, done: 0, cost: AJ.distCost(G, p, id), was }); } else { (c.ww0 = c.ww0 || {})[id] = was; t.d = { w: id, done: 0 }; (c.ws = c.ws || {})[id] = at; } AJ.dirty(G, c.o); AJ.ev(G, { k: 'tile', p: at });
      }
    } else if (k === 'u' ? !AJ.canUnit(G, c, id) : k === 'b' ? !(AJ.canBld(G, c, id) || bldLater(G, c, id)) : !AJ.canProj(G, c, id)) return false;
    if (k !== 'u' && k !== 'p') c.q = c.q.filter(i => !(i.k === k && i.id === id));
    const it = { k, id }; if (at !== undefined && at !== null) it.p = at; if (front) c.q.unshift(it); else c.q.push(it); return true;
  };
  function bldLater(G, c, b) { const B = D.bld[b]; return c.q.some(i => i.k === 'd' && i.id === B.dist) && c.bl[b] !== 1 && AJ.has(G.players[c.o], B.tech && B.tech[1] === ':' && B.tech[0] !== 'c' ? null : B.tech); }
  AJ.itemCost = (G, c, it) => { if (it.k === 'd') { const x = c.ds.find(z => z.d === it.id && !z.done); return x && x.cost || AJ.cost(G, c, 'd', it.id); } return AJ.cost(G, c, it.k, it.id); };
  AJ.turnsLeft = function (G, c, k, id) { const it = { k, id }, cost = AJ.itemCost(G, c, it), pr = AJ.cc(G, c).y.prod * (1 + AJ.prodPct(G, c, k, id) / 100); const left = cost - (c.pr[k + ':' + id] || 0) - (c.q[0] && c.q[0].k === k && c.q[0].id === id ? c.ov : 0); return Math.max(1, Math.ceil(left / Math.max(0.1, pr))); };

  AJ.warAm = p => Math.min(5, p.ww / 400); // amenities lost to a long war
  // a city with every way in held by the enemy cannot recover
  AJ.besieged = function (G, c) { const foe = q => AJ.unitsAt(G, q).some(u => D.unit[u.t].mil && D.unit[u.t].dom !== 'a' && AJ.atWar(G, u.o, c.o)); if (!AJ.nbs(G, c.p).some(foe)) return false; return AJ.nbs(G, c.p).every(q => { const t = G.tiles[q]; return t.h === 2 || foe(q) || !AJ.unitsAt(G, q).some(u => u.o === c.o && D.unit[u.t].mil) && AJ.nbs(G, q).filter(foe).length > (AJ.isW(t) ? 1 : 0); }); };
  AJ.finish = function (G, c, it) { // an item is complete
    const p = G.players[c.o]; if (it.k !== 'u' && it.k !== 'p' && AJ.flag(G, p, 'offcuts')) c.ov += AJ.itemCost(G, c, it) * 0.1;
    if (it.k === 'u') {
      const u = D.unit[it.id]; if (it.id === 'settler') { if (c.pop < 2) return false; c.pop--; } if (u.res) { if ((p.st[u.res] || 0) < u.rn) return false; p.st[u.res] = (p.st[u.res] || 0) - u.rn; }
      const at = u.dom === 's' && !AJ.coastAt(G, c.p) || (u.dom === 's' && hasD(c, 'harbour')) ? (c.ds.find(x => x.d === 'harbour') || { p: c.p }).p : u.dom === 'a' ? c.ds.find(x => x.d === 'airfield').p : c.p;
      const x = AJ.spawn(G, it.id, p.id, at, c); if (!x) { if (u.res) p.st[u.res] = (p.st[u.res] || 0) + u.rn; if (it.id === 'settler') c.pop++; return false; }
      p.cnt[it.id] = (p.cnt[it.id] || 0) + 1; if (p.uuDone !== 1 && u.uniq) { p.uuDone = 1; AJ.moment(G, p, 3, 'The first ' + u.name + ' reports for duty', c.p, 'uu'); }
      if (it.id === 'settler' || it.id === 'builder') { /* counts raise the next one's cost */ } AJ.note(G, p.id, 'unit', u.name + ' ready in ' + c.name, x.p, { u: x.id });
    } else if (it.k === 'b') { c.bl[it.id] = 1; AJ.onBuilding(G, c, it.id); AJ.hap(G, p, 'bld', c); AJ.note(G, p.id, 'build', AJ.bName(p, it.id) + ' finished in ' + c.name, c.p, { c: c.id }); }
    else if (it.k === 'd') { const x = c.ds.find(z => z.d === it.id && !z.done); if (!x) return true; x.done = 1; delete x.cost; G.tiles[x.p].d.done = 1; AJ.onDistrict(G, c, x); AJ.hap(G, p, 'dist', c); AJ.note(G, p.id, 'build', AJ.dName(p, it.id) + ' finished in ' + c.name, x.p, { c: c.id }); AJ.ev(G, { k: 'tile', p: x.p }); }
    else if (it.k === 'w') { if (G.won[it.id]) return true; const at = c.ws[it.id]; delete c.ws[it.id]; G.won[it.id] = { c: c.id, o: p.id, t: G.turn }; c.wo.push({ id: it.id, p: at }); G.tiles[at].d.done = 1; delete G.tiles[at].d.st; AJ.onWonder(G, c, it.id, at); }
    else AJ.onProject(G, c, it.id);
    AJ.dirty(G, c.o); return true;
  };
  AJ.onBuilding = function (G, c, b) {
    const p = G.players[c.o], B = D.bld[b]; if (/^walls/.test(b)) c.wall = AJ.wallMax(G, c); if (B.grp) AJ.titles(G, p, 1); if (p.kind !== 'major') return; 
    if (AJ.uniqB(p, b) && !p.cnt.ub1) { p.cnt.ub1 = 1; AJ.moment(G, p, 3, 'First ' + AJ.bName(p, b), c.p, 'ub'); }
  };
  AJ.onDistrict = function (G, c, x) {
    const p = G.players[c.o]; if (p.kind !== 'major') return;
    if (AJ.adj(G, x.d, x.p, p) >= 5) AJ.moment(G, p, 2, (/^[AEIOU]/.test(AJ.dName(p, x.d)) ? 'An ' : 'A ') + AJ.dName(p, x.d) + ' in the perfect spot at ' + c.name, x.p, 'adj' + x.d); if (AJ.uniqD(p, x.d) && !p.cnt.ud1) { p.cnt.ud1 = 1; AJ.moment(G, p, 3, 'First ' + AJ.dName(p, x.d), x.p, 'ud'); }
    if (x.d === 'quarter' && !p.cnt.q1) { p.cnt.q1 = 1; AJ.moment(G, p, 1, 'First Lodging Quarter', x.p, 'q'); }
  };
  AJ.wallMax = (G, c) => [0, 90, 180, 280][AJ.wallLv(G, c)] + (G.players[c.o].kind === 'minor' && G.turn > 40 ? 50 : 0);
  AJ.onWonder = function (G, c, w, at) {
    const p = G.players[c.o], W = D.wonder[w]; AJ.dirty(G, p.id); AJ.ev(G, { k: 'wonder', w, c: c.id, p: at, o: p.id }); AJ.moment(G, p, W.era >= AJ.era(p) ? 4 : 3, W.name + ' completed in ' + c.name, at, 'w' + w);
    for (const o of AJ.majors(G)) if (o !== p) { AJ.hap(G, o, 'theirs', G.cities[o.cap]); AJ.note(G, o.id, 'wonder', (o.met[p.id] ? p.name : 'Someone far away') + ' completed ' + W.name, o.ex[at] ? at : null); for (const k of AJ.citiesOf(G, o.id)) if (k.ws && k.ws[w] !== undefined) AJ.loseWonder(G, k, w); }
    AJ.note(G, p.id, 'wonder', W.name + ' is finished', at, { c: c.id, w });
    if (AJ.flag(G, p, 'wonderSpark')) AJ.randBoost(G, p, 't', 7);
    AJ.fitWorks(G, p); AJ.syncPolicies(G, p);
  };

  // ---------- turn work for one nation ----------
  AJ.produce = function (G, c) {
    const p = G.players[c.o], y = AJ.cc(G, c); let guard = 0; let pr = y.y.prod;
    if (!c.q.length) { c.ov = Math.max(c.ov, Math.min(c.ov + pr * 0.5, 60 * G.sp)); return; } const ready = i => i.k !== 'b' || AJ.canBld(G, c, i.id), sort = () => { for (let n = c.q.length; n > 1 && !ready(c.q[0]); n--) c.q.push(c.q.shift()); }; sort();
    pr += 0; let it = c.q[0]; const key = i => i.k + ':' + i.id;
    if (!AJ.stillOK(G, c, it)) { c.q.shift(); AJ.note(G, p.id, 'bad', c.name + ' can no longer build ' + AJ.itemName(G, p, it.k, it.id), c.p, { c: c.id }); it = c.q[0]; if (!it) return; }
    if (!ready(it)) { c.ov = Math.max(c.ov, Math.min(c.ov + pr * 0.5, 60 * G.sp)); return; }
    let amt = pr * (1 + AJ.prodPct(G, c, it.k, it.id) / 100) + c.ov; c.ov = 0;
    while (it && guard++ < 4) {
      const k = key(it), need = AJ.itemCost(G, c, it); c.pr[k] = (c.pr[k] || 0) + amt; amt = 0; if (it.k === 'w') AJ.coursesTurn(G, c);
      if (c.pr[k] < need) break;
      if (!AJ.finish(G, c, it)) { c.ov = Math.min(c.ov + Math.max(0, c.pr[k] - need), 60 * G.sp); c.pr[k] = need; const X = it.k === 'u' && D.unit[it.id]; if (c.stuck !== k) AJ.note(G, p.id, 'bad', X && X.res && (p.st[X.res] || 0) < X.rn ? c.name + ' needs ' + X.rn + ' ' + D.res[X.res].name.toLowerCase() + ' to finish ' + AJ.itemName(G, p, it.k, it.id) : it.id === 'settler' ? c.name + ' needs 2 people before the settlers can leave' : c.name + ' has no room for ' + AJ.itemName(G, p, it.k, it.id), c.p, { c: c.id }); c.stuck = k; break; } c.stuck = null;
      amt = Math.min(c.pr[k] - need, pr); delete c.pr[k]; c.q.shift(); sort(); it = c.q[0]; if (it && !ready(it)) { c.ov = amt; break; }
      if (!it) { c.ov = amt; c.idle = 1; }
    }
  };
  AJ.stillOK = function (G, c, it) { if (it.k === 'u') { const u = D.unit[it.id]; if (u.res && (G.players[c.o].st[u.res] || 0) < u.rn && (c.pr['u:' + it.id] || 0) < 1) return false; return AJ.canUnit(G, c, it.id) || (it.id === 'settler' && c.pop < 2) || (u.res && !AJ.obsolete(G, G.players[c.o], it.id) && AJ.unitFor(G.players[c.o], it.id)); } if (it.k === 'b') return AJ.canBld(G, c, it.id) || bldLater(G, c, it.id); if (it.k === 'd') return c.ds.some(x => x.d === it.id && !x.done); if (it.k === 'w') return !G.won[it.id] && c.ws && c.ws[it.id] !== undefined; return AJ.canProj(G, c, it.id); };
  AJ.tileCost = function (G, c, q) { const p = G.players[c.o], d = AJ.dist(G, c.p, q); let v = 38 * (1 + 6 * AJ.prog(p)) * (d >= 3 ? 1.6 : d === 2 ? 1 : 0.7) * Math.max(0.55, G.sp); if (AJ.flag(G, p, 'tilehalf')) v *= 0.5; return Math.round(v / 5) * 5; };
  AJ.buyable = function (G, c) { return AJ.within(G, c.p, 3).filter(q => { const t = G.tiles[q]; return t.o < 0 && AJ.nbs(G, q).some(n => G.tiles[n].c === c.id); }); };
  AJ.bordNext = function (G, c) { // next tile the city's culture will claim
    let b = -1, bv = -1e9; for (const q of AJ.within(G, c.p, 5)) { const t = G.tiles[q]; if (t.o >= 0 || !AJ.nbs(G, q).some(n => G.tiles[n].c === c.id)) continue; const d = AJ.dist(G, c.p, q); let v = AJ.tileGood(G, q) - d * d * 1.7; if (t.r && AJ.seesRes(G.players[c.o], t.r)) v += d <= 3 ? 5 : 3; if (t.nw) v += 4; if (d > 3) v -= 4; if (v > bv) { bv = v; b = q; } } return b; };
  AJ.bordCost = (G, c) => { const n = Math.max(0, AJ.cityTiles(G, c).length - 7); return Math.round((10 + 6 * n + 0.4 * n * n) * G.sp); };
  AJ.cityTurn = function (G, c) {
    const p = G.players[c.o], r = AJ.cc(G, c); c.hp0 = r.am - r.amNeed; c.idle = 0;
    if (G.turn - (c.hitT || -9) > 1 && (c.hp >= 200 || !AJ.besieged(G, c))) c.hp = Math.min(200, c.hp + 15);
    c.shot = 0; if (c.occ && !AJ.atWar(G, c.o, c.oo)) c.occ = 0;
    // growth
    c.food += r.grow;
    if (c.food >= r.need) { const keep = AJ.flag(G, p, 'winterStores') && /tundra|snow/.test(G.tiles[c.p].t) ? 0.5 : 0; c.food = (c.food - r.need) + r.need * keep; c.food = Math.min(c.food, AJ.growNeed(G, c.pop + 1) * 0.8); c.pop++; AJ.dirty(G, c.o); if (p.kind === 'major') AJ.hap(G, p, 'grow', c); if (p.kind === 'major') AJ.popMoment(G, p, c); AJ.ev(G, { k: 'grow', c: c.id }); }
    else if (c.food < 0) { if (c.pop > 1) { c.pop--; c.food = AJ.growNeed(G, c.pop) * 0.5; AJ.dirty(G, c.o); AJ.note(G, p.id, 'bad', c.name + ' is starving', c.p, { c: c.id }); } else c.food = 0; }
    // borders
    c.cul += r.y.cul * (1 + AJ.cs(G, c, 'bord') / 100) + 1;
    const bc = AJ.bordCost(G, c); if (c.cul >= bc) { const q = AJ.bordNext(G, c); if (q >= 0) { c.cul -= bc; AJ.claim(G, c, q); } else c.cul = bc; }
    AJ.produce(G, c); AJ.loyaltyTurn(G, c);
  };
  AJ.netGold = function (G, p) { // income after upkeep
    let g = 0, mt = 0; for (const c of AJ.citiesOf(G, p.id)) { const r = AJ.cc(G, c); g += r.y.gold; mt += r.mt; }
    const um = AJ.unitUpkeep(G, p); let x = AJ.ps(G, p, 'gold'); for (const d of G.deals) for (const it of d.items) if (it.k === 'gpt') { if (it.f === p.id) x -= it.n; else if (it.to === p.id) x += it.n; }
    x += AJ.nationY(G, p).gold; const f = p.kind === 'minor' ? 0.4 : 1; return { inc: g, bld: mt, units: um, other: x, net: g + x - mt - um * f };
  };
  AJ.unitUpkeep = function (G, p) { let s = 0; const A = AJ.bag(G, p).mt || [], home = AJ.flag(G, p, 'homefree'), abroad = AJ.flag(G, p, 'abroadfree'); for (const u of AJ.unitsOf(G, p.id)) { const U = D.unit[u.t]; let m = U.mt; if (!m) { if (A.some(e => e.n > 0 && !U.civ)) m = 0; else continue; } if (home && !U.civ && G.tiles[u.p].o === p.id) continue; if (abroad && !U.civ && G.tiles[u.p].o !== p.id) continue; for (const e of A) m += e.n; if (u.f > 1) m *= u.f === 2 ? 1.5 : 2; s += Math.max(0, m); } if (AJ.bound(G, 'small', p.id)) s += 3 * Math.max(0, AJ.unitsOf(G, p.id).filter(u => D.unit[u.t].mil).length - 3 * AJ.citiesOf(G, p.id).length); return s; };
  AJ.nationY = function (G, p) { // yields paid to the nation and not to a city
    const y = zero(), F = AJ.bag(G, p)._f; if (p.kind !== 'major') return y; let suz = 0, env = 0;
    for (const m of G.players) if (m.kind === 'minor' && m.alive) { const n = m.envs[p.id] || 0; env += n; if (m.suz === p.id) suz++; }
    const each = n => { y.sci += n * suz; y.cul += n * suz; y.gold += n * suz; }; if (F.goodCompany) each(2); const NY = AJ.bag(G, p).ny; if (NY) for (const e of NY) y[e.y] += e.n * AJ.many(G, p, e);
    if (F.luxFaith || F.luxGold) { const L = AJ.luxes(G, p); let n = 0; for (const k in L) if (L[k] > 0) n++; if (F.luxFaith) { y.fai += n; y.gold += n; } if (F.luxGold) y.gold += 2 * n; }
    if (p.relId !== null) AJ.relY(G, p, y, F);
    return y;
  };
  AJ.totals = function (G, p) { const t = zero(); for (const c of AJ.citiesOf(G, p.id)) add(t, AJ.cc(G, c).y); add(t, AJ.nationY(G, p)); t.net = AJ.netGold(G, p).net; return t; };

  // ---------- research ----------
  AJ.techCost = (G, id) => Math.round(D.tech[id].cost * G.sp * (G.opt.techX || 1));
  AJ.civCost = (G, id) => Math.round(D.civic[id].cost * G.sp * (G.opt.techX || 1));
  AJ.canTech = (p, id) => !p.techs[id] && D.tech[id].req.every(r => p.techs[r]);
  AJ.canCivic = (p, id) => !p.civics[id] && D.civic[id].req.every(r => p.civics[r]);
  AJ.boostPct = (G, p) => 33 + AJ.ps(G, p, 'boost');
  AJ.boost = function (G, p, k, id) { const S = k === 't' ? D.tech : D.civic, have = k === 't' ? p.techs : p.civics; if (have[id] || p.bs[id] || !S[id]) return false; p.bs[id] = 1; AJ.hap(G, p, 'spark', G.cities[p.cap]); const pr = k === 't' ? p.tp : p.cp; pr[id] = (pr[id] || 0) + (k === 't' ? AJ.techCost(G, id) : AJ.civCost(G, id)) * AJ.boostPct(G, p) / 100; AJ.note(G, p.id, k === 't' ? 'sci' : 'cul', 'Spark: ' + S[id].name + (S[id].boost && S[id].boost.t ? '. ' + AJ.boostText(G, S[id].boost) : '')); if (k === 't' && p.ct && p.ct !== id && AJ.flag(G, p, 'sparkShare')) p.tp[p.ct] = (p.tp[p.ct] || 0) + AJ.techCost(G, p.ct) / 8; return true; };
  AJ.randBoost = function (G, p, k, maxEra, minEra = 0) { const S = k === 't' ? D.tech : D.civic, have = k === 't' ? p.techs : p.civics; let o = Object.keys(S).filter(i => !have[i] && !p.bs[i] && S[i].era <= maxEra && S[i].era >= minEra); if (!o.length) o = Object.keys(S).filter(i => !have[i] && !p.bs[i]); if (!o.length) return null; const m = Math.min(...o.map(i => S[i].cost)); const id = AJ.pick(G, o.filter(i => S[i].cost <= m * 1.8)); AJ.boost(G, p, k, id); return id; };
  AJ.freeTech = function (G, p, n) { for (let i = 0; i < n; i++) { const o = Object.keys(D.tech).filter(t => AJ.canTech(p, t)); if (!o.length) return; AJ.learn(G, p, 't', p.ct && o.includes(p.ct) ? p.ct : AJ.maxBy(o, t => D.tech[t].cost)); } };
  AJ.freeCivic = function (G, p, n) { for (let i = 0; i < n; i++) { const o = Object.keys(D.civic).filter(t => AJ.canCivic(p, t)); if (!o.length) return; AJ.learn(G, p, 'c', p.cc && o.includes(p.cc) ? p.cc : AJ.maxBy(o, t => D.civic[t].cost)); } };
  AJ.learn = function (G, p, k, id) {
    const S = k === 't' ? D.tech : D.civic, was = AJ.era(p); (k === 't' ? p.techs : p.civics)[id] = G.turn; p._tc = (p._tc || 0) + 1; delete (k === 't' ? p.tp : p.cp)[id];
    if (k === 't') { if (p.ct === id) p.ct = null; p.qt = p.qt.filter(x => x !== id); } else { if (p.cc === id) p.cc = null; p.qc = p.qc.filter(x => x !== id); }
    AJ.dirty(G, p.id); AJ.note(G, p.id, k === 't' ? 'tech' : 'civic', S[id].name + (k === 't' ? ' researched' : ' adopted'), null, { id, tc: k }); AJ.ev(G, { k: 'learn', o: p.id, tc: k, id });
    if (p.kind === 'major') {
      if (!G.firsts[k + id] && S[id].era > 0) { G.firsts[k + id] = p.id; } const now = AJ.era(p); if (now > was) { if (!G.firsts['era' + now]) { G.firsts['era' + now] = p.id; AJ.moment(G, p, 3, 'First in the world to reach the ' + D.eras[now] + ' era', null, 'era' + now); } else AJ.moment(G, p, 1, 'Reached the ' + D.eras[now] + ' era', null, 'era' + now); if (AJ.flag(G, p, 'eraSpark')) AJ.randBoost(G, p, 't', now, now); }
      if (k === 'c') { const L = S[id].give || ''; if (/t/.test(L)) AJ.titles(G, p, 1); const e = /e(\d)/.exec(L); if (e) { p.env += +e[1]; AJ.note(G, p.id, 'envoy', 'You have an envoy to send'); } if (id === 'fireside') AJ.setGov(G, p, 'fire'); else if (Object.keys(D.gov).some(g => D.gov[g].civic === id)) p.newGov = 1; AJ.fitTable(G, p); p.freeSwap = 1; AJ.syncPolicies(G, p); }
    }
  };
  AJ.research = function (G, p, k, amt) {
    const cur = () => k === 't' ? p.ct : p.cc, pr = k === 't' ? p.tp : p.cp; let g = 0;
    while (amt > 0 && g++ < 5) {
      if (!cur()) { const q = k === 't' ? p.qt : p.qc; const S = k === 't' ? D.tech : D.civic, have = k === 't' ? p.techs : p.civics; if (!Object.keys(S).some(i => !have[i])) { AJ.refine(G, p, k, amt); return; } const n = q.find(i => (k === 't' ? AJ.canTech(p, i) : AJ.canCivic(p, i))); if (n) { if (k === 't') p.ct = n; else p.cc = n; } else { const pool = k === 't' ? 'sbank' : 'cbank'; p[pool] = Math.min((p[pool] || 0) + amt, 5000); return; } }
      const id = cur(), c = k === 't' ? AJ.techCost(G, id) : AJ.civCost(G, id); const need = c - (pr[id] || 0); if (amt >= need) { amt -= Math.max(0, need); AJ.learn(G, p, k, id); if (!cur()) { const q = k === 't' ? p.qt : p.qc; if (!q.length && !p.ai) { const pool = k === 't' ? 'sbank' : 'cbank'; p[pool] = (p[pool] || 0) + Math.min(amt, c * 0.3); return; } } } else { pr[id] = (pr[id] || 0) + amt; amt = 0; }
    }
  };
  // once everything is known, study goes on: each round is dearer and gives a small lasting gain
  AJ.refN = { t: [['Production', 'prod'], ['Science', 'sci'], ['Food', 'food']], c: [['Culture', 'cul'], ['Gold', 'gold'], ['Tourism', 'tour']] };
  AJ.refCost = (G, p, k) => Math.round((k === 't' ? 2200 : 1600) * (1 + 0.15 * ((p.rep || {})[k] || 0)) * G.sp * (G.opt.techX || 1));
  AJ.refNext = (p, k) => AJ.refN[k][((p.rep || {})[k] || 0) % 3];
  AJ.refine = function (G, p, k, amt) { p.rep = p.rep || { t: 0, c: 0 }; p.rp = p.rp || { t: 0, c: 0 }; p.rp[k] += amt; let g = 0; while (p.rp[k] >= AJ.refCost(G, p, k) && g++ < 3) { p.rp[k] -= AJ.refCost(G, p, k); const [n, y] = AJ.refNext(p, k), s = k === 't' ? 'Further study' : 'Refined customs', v = y === 'tour' ? 6 : 3; p.rep[k]++; const e = p.perm.find(x => x.src === s && (y === 'tour' ? x.k === 'tour' : x.y === y)); if (e) e.n += v; else p.perm.push(y === 'tour' ? { k: 'tour', n: v, src: s } : { k: 'cp', y, n: v, src: s }); if (k === 'c') { p.env++; } AJ.dirty(G, p.id); AJ.note(G, p.id, k === 't' ? 'sci' : 'cul', s + ': +' + v + '% ' + n.toLowerCase() + (k === 'c' ? ' and an envoy' : '')); } };
  AJ.setResearch = function (G, p, k, id) { // choose a target; prerequisites queue up on their own
    const S = k === 't' ? D.tech : D.civic, have = k === 't' ? p.techs : p.civics; if (have[id]) return false; const q = []; const go = i => { if (have[i] || q.includes(i)) return; S[i].req.slice().sort((a, b) => S[a].cost - S[b].cost).forEach(go); q.push(i); }; go(id);
    if (k === 't') { p.qt = q; p.ct = q[0]; const b = p.sbank || 0; p.sbank = 0; if (b) AJ.research(G, p, 't', b); } else { p.qc = q; p.cc = q[0]; const b = p.cbank || 0; p.cbank = 0; if (b) AJ.research(G, p, 'c', b); } return true;
  };

  // sparks are checked against the state of the nation
  AJ.boostN = function (G, p, b) {
    const C = AJ.citiesOf(G, p.id), a = b.a, N = b.n || 1; const cnt = f => { let n = 0; for (const c of C) n += +f(c); return n; }, top = f => { let n = 0; for (const c of C) n = Math.max(n, f(c)); return n; };
    const tiles = f => cnt(c => { let n = 0; for (const q of AJ.cityTiles(G, c)) if (f(G.tiles[q], q)) n++; return n; }), us = f => { let n = 0; for (const u of AJ.unitsOf(G, p.id)) if (f(u, D.unit[u.t])) n++; return n; };
    const routes = () => G.routes.filter(r => r.o === p.id && G.cities[r.to]), seen = f => { let n = 0; const T = G.tiles; for (let i = 0; i < T.length; i++) if (p.ex[i] && f(T[i])) n++; return n; };
    switch (b.k) {
      case 'c': return p.cnt[a] || 0;
      case 'own': return a === 'water' ? tiles(t => isW(t)) : a === 'river' ? tiles(t => !!t.rv) : a === 'hills' ? tiles(t => t.h === 1) : a === 'woods' ? tiles(t => wild(t.f)) : tiles(t => t.rd > 0);
      case 'chart': return seen(t => !isW(t)); case 'sea': return seen(isW); case 'pct': return 100 * seen(() => true) / G.tiles.length; case 'land': return tiles(t => !isW(t));
      case 'stand': return us(u => G.tiles[u.p].h === 1); case 'home': return us((u, U) => U.mil && G.tiles[u.p].o === p.id); case 'fit': return us((u, U) => U.mil && u.hp >= 100); case 'vet': return us(u => u.pr.length >= +a);
      case 'unit': return us(u => u.t === a || D.unit[u.t].replaces === a); case 'air': return us((u, U) => U.dom === 'a'); case 'ships': return us((u, U) => U.dom === 's'); case 'shipk': { const s = {}; for (const u of AJ.unitsOf(G, p.id)) if (D.unit[u.t].dom === 's') s[u.t] = 1; return Object.keys(s).length; }
      case 'promos': return AJ.sum(AJ.unitsOf(G, p.id), u => u.pr.length); case 'garr': return cnt(c => !!AJ.milAt(G, c.p)); case 'spyout': return us(u => u.t === 'spy' && G.cities[u.city] && G.cities[u.city].o !== p.id && G.players[G.cities[u.city].o].kind === 'major');
      case 'far': { const k = G.cities[p.cap]; if (!k) return 0; let n = 0; for (const u of AJ.unitsOf(G, p.id)) n = Math.max(n, AJ.dist(G, u.p, k.p)); return n; } case 'reach': { const k = G.cities[p.cap]; return k ? top(c => AJ.dist(G, c.p, k.p)) : 0; }
      case 'stock': return a === 'gold' ? p.gold / Math.max(0.5, G.sp) : a === 'fai' ? p.faith / Math.max(0.5, G.sp) : p.st[a] || 0;
      case 'cities': return C.length; case 'cityat': return cnt(c => a === 'river' ? !!G.tiles[c.p].rv : G.tiles[c.p].h === 1); case 'farcity': { const k = G.cities[p.cap]; return k ? cnt(c => G.tiles[c.p].cn !== G.tiles[k.p].cn) : 0; } case 'port': return cnt(c => c.pop >= +a && AJ.coastAt(G, c.p)); case 'people': return cnt(c => c.pop);
      case 'full': return cnt(c => AJ.cc(G, c).housing - c.pop < 1); case 'happy': return cnt(c => (c.hp0 || 0) >= 1); case 'unhappy': return cnt(c => (c.hp0 || 0) < 0); case 'crew': return cnt(c => AJ.sum(Object.values(AJ.cc(G, c).spec), x => x));
      case 'adj': { let n = 0; for (const c of C) for (const x of c.ds) if (x.done) n = Math.max(n, AJ.adj(G, x.d, x.p, p)); return n; } case 'dcity': return top(c => AJ.specN(c)); case 'dist': return cnt(c => c.ds.filter(x => x.done && x.d === a).length);
      case 'blds': return top(c => { let n = 0; for (const k in c.bl) if (c.bl[k] && k !== 'palace') n++; return n; }); case 'bld': return cnt(c => !!c.bl[a]); case 'impres': return tiles(t => t.r === a && AJ.improved(G, t)); case 'strat': return tiles(t => t.r && D.res[t.r].cls === 's' && AJ.seesRes(p, t.r) && AJ.improved(G, t));
      case 'lux': { const L = AJ.luxes(G, p); let n = 0; for (const k in L) if (L[k] > 0) n++; return n; } case 'ynat': return a === 'gold' ? AJ.netGold(G, p).net : a === 'sci' ? p.sciT || 0 : p.culT || 0; case 'ycity': return top(c => AJ.cc(G, c).y[a]); case 'ycn': { const y = a.replace(/\d+/, ''), v = +a.replace(/\D+/, ''); return cnt(c => AJ.cc(G, c).y[y] >= v); }
      case 'works': return cnt(c => c.gw.length); case 'workk': { const s = {}; for (const c of C) for (const g of c.gw) s[g.k] = 1; return Object.keys(s).length; } case 'wera': { const s = {}; for (const c of C) for (const w of c.wo) s[D.wonder[w.id].era] = 1; return Object.keys(s).length; }
      case 'onefaith': { const s = {}; for (const c of C) { const r = AJ.cityRel(G, c); if (r !== null) s[r] = (s[r] || 0) + 1; } return Math.max(0, ...Object.values(s)); } case 'twofaith': return cnt(c => Object.keys(c.rp).filter(r => AJ.followers(G, c, +r) >= 1).length >= 2);
      case 'rhome': return routes().filter(r => G.cities[r.to].o === p.id).length; case 'rnat': { const s = {}; for (const r of routes()) { const o = G.cities[r.to].o; if (o !== p.id) s[o] = 1; } return Object.keys(s).length; } case 'routes': return routes().length;
      case 'suz': return G.players.filter(m => m.kind === 'minor' && m.alive && m.suz === p.id).length; case 'friends': return Object.values(p.rel).filter(r => r.ally || r.friend > G.turn).length; case 'metall': return AJ.majors(G).every(o => o === p || p.met[o.id]) ? N : 0; case 'warlong': { let n = 0; for (const o of AJ.majors(G)) { const r = p.rel[o.id]; if (r && r.war) n = Math.max(n, G.turn - r.war); } return n / Math.max(0.6, G.sp); }
      case 'visitors': { const k = AJ.visitK(G); return AJ.majors(G).filter(o => o !== p && (p.tour[o.id] || 0) >= k).length; } case 'known': return Object.keys(a === 't' ? p.techs : p.civics).length; case 'pow': return cnt(c => !!c.pw); case 'clean': return cnt(c => c.pw === 2); case 'sats': return AJ.satsOf(G, p).length; case 'proj': return p.space && p.space[a] ? 1 : 0;
    } return 0;
  };
  AJ.boostText = (G, b) => { const n = AJ.boostNeed(G, b) * (b.k === 'stock' && (b.a === 'gold' || b.a === 'fai') ? Math.max(0.5, G.sp) : b.k === 'warlong' ? Math.max(0.6, G.sp) : 1); return Math.round(n) === b.n ? b.t : b.t.replace(/\d+/, Math.round(n)).replace(/\bten\b/, Math.round(n)); };
  AJ.boostNeed = (G, b) => b.k === 'chart' || b.k === 'sea' ? Math.round(b.n * Math.min(1, Math.sqrt(G.W * G.H / 1700))) : b.n; // smaller worlds ask for less charting
  AJ.checkBoosts = function (G, p) { const e = AJ.era(p) + 1; for (const S of [D.tech, D.civic]) { const have = S === D.tech ? p.techs : p.civics; for (const id in S) { const n = S[id]; if (have[id] || p.bs[id] || !n.boost || n.era > e + 1) continue; if (AJ.boostN(G, p, n.boost) >= AJ.boostNeed(G, n.boost)) AJ.boost(G, p, S === D.tech ? 't' : 'c', id); } } };

  // ---------- strategic stock and power ----------
  AJ.stratInc = function (G, p) { const r = {}, x = AJ.ps(G, p, 'strat'); for (const c of AJ.citiesOf(G, p.id)) for (const q of AJ.cityTiles(G, c)) { const t = G.tiles[q]; if (t.r && D.res[t.r].cls === 's' && AJ.seesRes(p, t.r) && AJ.improved(G, t)) r[t.r] = (r[t.r] || 0) + 3 + x; } if (p.kind === 'major') for (const m of G.players) if (m.kind === 'minor' && m.suz === p.id && m.alive) { const s = AJ.stratInc(G, m); for (const k in s) r[k] = (r[k] || 0) + s[k]; } return r; };
  AJ.stratCap = function (G, p) { let n = 60; for (const c of AJ.citiesOf(G, p.id)) if (c.bl.armoury === 1) n += 20; return n; };
  AJ.power = function (G, p) { // each building that wants power needs one share: from clean sources first, then from a plant that burns something
    const C = AJ.citiesOf(G, p.id); const base = (p.cleanP || 0) + (AJ.hasSat(G, p, 'lantern') ? 1 : 0), half = AJ.flag(G, p, 'cleangrid');
    for (const c of C) {
      let nd = 0; for (const b in c.bl) if (c.bl[b] === 1 && (D.bld[b].pw || b === 'stadium')) nd++; c.pn = nd; const was = c.pw; c.pw = 0;
      if (nd && !(c.dk > G.turn)) {
        let own = base; for (const q of AJ.cityTiles(G, c)) { const t = G.tiles[q]; if (!t.pl && (t.i === 'solar' || t.i === 'turbine')) own++; }
        const near = b => C.some(o => o.bl[b] === 1 && !(o.dk > G.turn) && AJ.dist(G, o.p, c.p) <= 6);
        if (own >= nd || near('heatplant')) c.pw = 2; else for (const b of ['oilplant', 'coalplant']) if (near(b)) { const f = D.bld[b].fuel, use = Math.ceil((nd - own) / 2); if ((p.st[f] || 0) >= use) { p.st[f] -= use; c.pw = 1; G.co2 += use * (f === 'coal' ? 2.4 : 1.6) * (half ? 0.5 : 1); break; } }
      }
      if (was !== c.pw) AJ.dirtyC(c);
    }
    p._am = null;
  };

  AJ.startTurn = function (G, p, first) {
    if (!p.alive) return; AJ.dirty(G, p.id); AJ.tally(G, p); const C = AJ.citiesOf(G, p.id); for (const c of C) for (const x of c.ds) if (x.d !== 'center' && x.done && (x.pl || Object.keys(c.bl).some(b => c.bl[b] === 2 && D.bld[b].dist === x.d))) { G.tiles[x.p].pl = 1; if (AJ.within(G, x.p, 2).some(q => AJ.enemyOn(G, q, p.id))) x.pt = 0; else if ((x.pt = (x.pt || 0) + 1) > 12) { AJ.mend(G, c, x.p); G.tiles[x.p].pl = 0; x.pt = 0; AJ.ev(G, { k: 'tile', p: x.p }); } } // builders mend it at once, time does it slowly
    if (!first) {
      const inc = AJ.stratInc(G, p), cap = AJ.stratCap(G, p); for (const r in inc) p.st[r] = Math.min(cap, (p.st[r] || 0) + inc[r]);
      for (const d of G.deals) for (const it of d.items) if (it.k === 'stratpt') { if (it.f === p.id) p.st[it.r] = Math.max(0, (p.st[it.r] || 0) - it.n); else if (it.to === p.id) p.st[it.r] = (p.st[it.r] || 0) + it.n; }
      for (const u of AJ.unitsOf(G, p.id)) { const U = D.unit[u.t]; if (U.fuel) { if ((p.st[U.res] || 0) >= U.fuel) { p.st[U.res] -= U.fuel; u.nf = 0; G.co2 += U.fuel * 0.25; } else u.nf = 1; } }
      if (p.kind === 'major') AJ.power(G, p);
      const T = AJ.totals(G, p); p.gold += T.net; p.faith += T.fai; p.sciT = T.sci; p.culT = T.cul; p.lifeC += T.cul;
      if (p.gold < 0) { p.debt = Math.min(6, (p.debt || 0) + 1); if (p.debt > 3) { const u = AJ.unitsOf(G, p.id).filter(x => D.unit[x.t].mt > 0).sort((a, b) => D.unit[a.t].cost - D.unit[b.t].cost)[0]; if (u) { AJ.note(G, p.id, 'bad', 'You cannot pay your troops. A ' + D.unit[u.t].name + ' has gone home', u.p); AJ.kill(G, u); } p.gold = Math.max(p.gold, -50); } AJ.dirty(G, p.id); } else if (p.debt) { p.debt = 0; AJ.dirty(G, p.id); }
      if (p.kind === 'major') { AJ.research(G, p, 't', T.sci); AJ.research(G, p, 'c', T.cul); }
      for (const c of C.slice()) if (G.cities[c.id] && c.o === p.id) AJ.cityTurn(G, c);
      if (p.kind === 'major') { AJ.checkBoosts(G, p); AJ.nationTurn(G, p); }
      else if (p.kind === 'minor') AJ.minorTurn(G, p);
    } else if (p.kind === 'major') AJ.checkBoosts(G, p);
    AJ.unitsTurn(G, p); AJ.heroTurn(G, p); AJ.gateTurn(G, p); AJ.seeAll(G, p); if (p.id === G.human) AJ.depTurn(G, p);
  };

  // run every other player, then the world, then hand back to the human. Yields between players so the screen can breathe.
  AJ.endTurnSteps = function* (G) {
    const h = G.human;
    for (const p of G.players) { if (p.id === h || !p.alive || G.over && G.human >= 0 && !G.cont) continue; if (G.turn > 1 || true) AJ.startTurn(G, p); AJ.runAI(G, p); yield p; }
    AJ.worldTurn(G); yield null;
    if (h >= 0 && G.players[h].alive) AJ.startTurn(G, G.players[h]);
  };
  AJ.endTurn = function (G) { for (const _ of AJ.endTurnSteps(G)); };
})(globalThis.AJ = globalThis.AJ || {});
