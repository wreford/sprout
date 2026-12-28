// Atlas Jackson: deputies. They run what the player hands over, through the same calls the player's own taps make.
// They never spend gold, declare war, sign a deal, end the turn, or touch a queue or an order the player gave.
(function (AJ) {
  'use strict';
  const D = AJ.D, U = u => D.unit[u.t], A = AJ._ai;
  AJ.DEP = { cities: { n: 'Cities', i: 'center', t: 'Fill empty queues' }, research: { n: 'Study', i: 'sci', t: 'Pick what to learn' }, workers: { n: 'Workers', i: 'builder', t: 'Improve land, trade' }, scouts: { n: 'Scouts', i: 'compass', t: 'Explore, then wait', two: 1 }, army: { n: 'Army', i: 'melee', t: 'Guard, clear camps' } };
  AJ.AIM = { bal: { n: 'Balanced', i: 'gear' }, grow: { n: 'Growth', i: 'food', g: null }, make: { n: 'Industry', i: 'prod', g: null }, sci: { n: 'Science', i: 'sci', g: 'science' }, cul: { n: 'Culture', i: 'cul', g: 'culture' }, fai: { n: 'Faith', i: 'fai', g: 'religion' }, war: { n: 'War', i: 'melee', g: 'domination' } };
  AJ.depOf = p => p.auto || (p.auto = { aim: 'bal', log: [] });
  AJ.depMode = (p, k) => (p.auto && p.auto[k]) || 'off';
  AJ.depKind = u => { const X = U(u); return u.t === 'builder' || u.t === 'trader' ? 'workers' : X.cl === 'recon' ? 'scouts' : X.mil || X.cl === 'support' ? 'army' : null; };
  AJ.depRuns = (p, u) => { const k = AJ.depKind(u); return !!k && AJ.depMode(p, k) === 'run' && !u.man; };
  AJ.depCityOn = (p, c) => c.auto === undefined || c.auto === null ? AJ.depMode(p, 'cities') === 'run' : !!c.auto;
  const ready = (G, p) => { const a = AJ.AIM[(p.auto && p.auto.aim) || 'bal']; p.goal = a.g || undefined; p._wt = -1; p._w = null; p._st = 0; p.atw = AJ.majors(G).some(o => o !== p && AJ.atWar(G, p.id, o.id)) ? 1 : 0; AJ.dangers(G, p); };
  const log = (G, p, t, o) => { const a = AJ.depOf(p); a.log = a.log.filter(x => x.turn >= G.turn - 1); if (a.log.length < 40) a.log.push(Object.assign({ turn: G.turn, t }, o)); };
  // a unit is the deputy's when nobody has given it an order since the deputy last did
  const mine = (p, u) => { if (!AJ.depRuns(p, u)) return false; if (u.sl === 'trade') return false; if (u.dep && (u.sl || null) !== (u.dsl || null)) u.dep = 0; if (u.dest !== null && u.dest !== undefined) { u.dep = 0; return false; } return !!u.dep || !u.sl; };
  const mark = (G, L) => { for (const u of L) if (G.units[u.id]) { u.dest = null; if (!u.sl) u.sl = 'auto'; u.dep = 1; u.dsl = u.sl; } };

  AJ.itemWhy = function (G, c, k, id) { // why this is the pick, in a few words
    const p = G.players[c.o], r = AJ.cc(G, c); if (k === 'u') { const X = D.unit[id]; if (id === 'settler') return 'There is open land for another city'; if (id === 'builder') return 'Land here waits to be worked'; if (id === 'trader') return 'You can run one more trade route'; if (X.cl === 'recon') return 'Little of the world is known yet'; if (X.mil) return c.danger ? 'Enemies are close' : AJ.majors(G).some(o => o !== p && AJ.atWar(G, p.id, o.id)) ? 'You are at war' : 'Your army is thin for a nation this size'; return ''; }
    if (k === 'b') { const B = D.bld[id]; if (/^walls/.test(id)) return c.danger ? 'Enemies are close' : 'The city has little to hide behind'; if (B.ho && r.housing - c.pop < 1.5) return 'People here need room'; if (B.am && r.am < r.amNeed) return 'People here want comfort'; const s = AJ.yText ? AJ.yText(B.y) : ''; return s ? 'Quick for what it gives' : ''; }
    if (k === 'd') { const x = c.ds.find(z => z.d === id); if (x && !x.done) return 'Work on it has begun'; if (id === 'aqueduct') return 'People here need room'; return D.distY[id] ? 'A strong place for it here' : 'This city has the space for it'; } if (k === 'w') return 'Nobody has built it yet'; return 'Nothing here is more pressing';
  };
  AJ.techWhy = function (G, p, k, id) { const n = AJ.unlocks(id).length; return p.bs[id] ? 'Its spark is found, so it comes cheaper' : n ? 'It opens the most for you now' : 'It leads to something worth having'; };

  // ---------- the work ----------
  AJ.depCity = function (G, c, rank) { // fills an empty queue, never a full one
    const p = G.players[c.o]; if (c.q.length || p.ai || !AJ.depCityOn(p, c)) return false; ready(G, p); const X = A.planX(G, p); X.rank = rank === undefined ? 1 : rank; const keep = G.rng; A.cityPlan(G, p, c, X); G.rng = keep; const it = c.q[0]; if (!it) return false; it.dep = 1; log(G, p, c.name + ' starts ' + AJ.itemName(G, p, it.k, it.id), { c: c.id, s: AJ.itemWhy(G, c, it.k, it.id), i: it.k + ':' + it.id }); return true;
  };
  const cities = (G, p) => { AJ.citiesOf(G, p.id).slice().sort((a, b) => AJ.cc(G, b).y.prod - AJ.cc(G, a).y.prod).forEach((c, i) => AJ.depCity(G, c, i)); };
  function research(G, p) { for (const k of ['t', 'c']) { const f = k === 't' ? 'ct' : 'cc'; if (p[f]) continue; ready(G, p); const b = AJ.pickNext(G, p, k); if (!b) continue; p[f] = b; const s = k === 't' ? 'sbank' : 'cbank'; if (p[s]) { const n = p[s]; p[s] = 0; AJ.research(G, p, k, n); } log(G, p, 'Study turns to ' + (k === 't' ? D.tech : D.civic)[b].name, { s: AJ.techWhy(G, p, k, b), i: k + ':' + b }); } }
  function worker(G, p, u) {
    if (u.t === 'trader') { if (AJ.traderAct(G, p, u) || u.sl === 'trade') return; if (!G.routes.some(r => r.u === u.id)) u.sl = 'sleep'; return; }
    if (AJ.threat(G, u)) { const c = AJ.maxBy(AJ.citiesOf(G, p.id), c => -AJ.dist(G, c.p, u.p)); if (c && c.p !== u.p && AJ.stopOK(G, u, c.p)) AJ.move(G, u, c.p); return; } AJ.autoBuild(G, u); if (G.units[u.id]) u.idle = 0;
  }
  AJ.depUnits = function (G, p, kinds, only) {
    const L = AJ.unitsOf(G, p.id).filter(u => (!only || u === only) && kinds.includes(AJ.depKind(u)) && (only || mine(p, u))); if (!L.length) return; ready(G, p); for (const u of L) u.sl = null;
    for (const u of L) { if (!G.units[u.id]) continue; const k = AJ.depKind(u); if (k === 'workers' && u.mv > 0) { const i0 = G.tiles[u.p].i, at = u.p; worker(G, p, u); if (G.tiles[at].i !== i0 && G.tiles[at].i) log(G, p, D.unit[u.t].name + ' finishes ' + AJ.an(D.imp[G.tiles[at].i].name.toLowerCase()), { at }); } else if (k === 'scouts' && u.mv > 0) { if (AJ.threat(G, u) && u.hp < 60) { u.sl = 'heal'; continue; } if (!AJ.explore(G, u) && G.units[u.id]) u.sl = 'sleep'; } }
    const S = new Set(L.filter(u => G.units[u.id] && AJ.depKind(u) === 'army')); if (S.size) A.army(G, p, u => S.has(u)); mark(G, L);
  };
  AJ.depTurn = function (G, p) { // start of the player's turn, or the moment something is handed over
    if (p.ai || p.kind !== 'major' || !p.alive) return; const a = p.auto; if (a && a.research === 'run') research(G, p); if (AJ.citiesOf(G, p.id).some(c => !c.q.length && AJ.depCityOn(p, c))) cities(G, p); if (!a) return; const K = ['workers', 'scouts', 'army'].filter(k => a[k] === 'run'); if (K.length) AJ.depUnits(G, p, K);
  };

  // ---------- advice: try it on a copy of the world, then say what happened there ----------
  AJ.advice = function (G, p) {
    const a = p.auto || {}, out = []; if (a.research === 'advise') for (const k of ['t', 'c']) if (!p[k === 't' ? 'ct' : 'cc']) { ready(G, p); const b = AJ.pickNext(G, p, k); if (b) out.push({ k: 'study', v: k + ':' + b, t: (k === 't' ? D.tech : D.civic)[b].name, s: AJ.techWhy(G, p, k, b) }); }
    if (a.cities === 'advise') { ready(G, p); AJ.citiesOf(G, p.id).slice().sort((x, y) => AJ.cc(G, y).y.prod - AJ.cc(G, x).y.prod).forEach((c, i) => { if (c.q.length || c.auto) return; const it = AJ.suggest(G, c, i)[0]; if (it) out.push({ k: 'city', c: c.id, it, t: c.name + ': ' + AJ.itemName(G, p, it.k, it.id), s: AJ.itemWhy(G, c, it.k, it.id) }); }); }
    const K = ['workers', 'army'].filter(k => a[k] === 'advise'); if (!K.length) return out; const L = AJ.unitsOf(G, p.id).filter(u => K.includes(AJ.depKind(u)) && u.mv > 0 && !u.sl && (u.dest === null || u.dest === undefined)); if (!L.length) return out;
    const H = AJ.thaw(AJ.freeze(G)), q = H.players[p.id]; for (const u of L) { const v = H.units[u.id]; if (!v) continue; const at = v.p, ev = H._ev = []; try { AJ.depUnits(H, q, [AJ.depKind(u)], v); } catch (e) { continue; } H._ev = null; const f = ev.find(e => e.k === 'fight' && e.u === v.id), n = U(u).name; let t = '', s = '', to = v.p; 
      if (u.t === 'trader') { const r = H.routes.find(r => r.u === v.id); if (!r) continue; t = 'trade with ' + H.cities[r.to].name; to = H.cities[r.to].p; s = 'The best route open to it'; } else if (u.t === 'builder') { const i = H.tiles[v.p] && H.tiles[at].i !== G.tiles[at].i ? H.tiles[at].i : null; if (i) { t = 'build ' + AJ.an(D.imp[i].name.toLowerCase()) + ' here'; s = 'The most useful work on this land'; to = at; } else if (v.job !== null && v.job !== undefined) { to = v.job; const b = AJ.bestImp(G, p, v.job); t = b ? 'go and build ' + AJ.an(D.imp[b.i].name.toLowerCase()) : 'go and repair'; s = 'The land that needs it most'; } else continue; }
      else if (f) { t = 'attack'; to = f.b; s = 'The odds favour it'; } else if (v.sl === 'heal') { t = 'fall back and heal'; s = 'It is badly hurt'; } else if (v.p !== at) { const c = AJ.maxBy(AJ.citiesOf(H, p.id), c => -AJ.dist(H, c.p, v.p)); t = c && AJ.dist(H, c.p, v.p) <= 3 ? 'cover ' + c.name : 'move up'; s = c && c.danger ? 'Enemies are close to the city' : 'It guards nothing where it stands'; } else { t = 'dig in here'; s = 'It is in the right place'; }
      out.push({ k: 'unit', u: u.id, t: n + ': ' + t, s, to }); }
    return out;
  };
  AJ.adviceN = function (G, p) { const a = p.auto; if (!a) return 0; let n = 0; if (a.research === 'advise') n += (p.ct ? 0 : 1) + (p.cc || !Object.keys(D.civic).some(i => AJ.canCivic(p, i)) ? 0 : 1); if (a.cities === 'advise') n += AJ.citiesOf(G, p.id).filter(c => !c.q.length && !c.auto).length; for (const u of AJ.unitsOf(G, p.id)) if (u.mv > 0 && !u.sl && (u.dest === null || u.dest === undefined)) { const k = AJ.depKind(u); if ((k === 'workers' || k === 'army') && a[k] === 'advise') n++; } return n; };
  AJ.takeAdvice = function (G, p, x) { if (x.k === 'study') return AJ.setResearch(G, p, x.v[0], x.v.slice(2)); if (x.k === 'city') { const c = G.cities[x.c]; return !!c && c.o === p.id && !c.q.length && AJ.enqueue(G, c, x.it.k, x.it.id, x.it.at); } const u = G.units[x.u]; if (!u || u.o !== p.id) return false; AJ.depUnits(G, p, [AJ.depKind(u)], u); if (G.units[u.id]) { u.dep = 0; if (u.sl === 'auto') u.sl = u.t === 'builder' ? 'skip' : null; if (!u.sl && u.mv > 0) u.sl = 'skip'; } return true; };
})(globalThis.AJ = globalThis.AJ || {});
