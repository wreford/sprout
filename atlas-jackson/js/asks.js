// Atlas Jackson: what free cities ask for. Each asks for something its own people would notice, and each answer earns an envoy.
(function (AJ) {
  'use strict';
  const D = AJ.D, isW = AJ.isW, len = (G, n) => Math.max(4, Math.round(n * Math.max(0.6, G.sp)));
  const home = (G, m) => AJ.citiesOf(G, m.id)[0];
  // are two cities joined by road? Walks the road from one Town Square
  AJ.byRoad = function (G, a, pid) { const goal = new Set(AJ.citiesOf(G, pid).map(c => c.p)); if (goal.has(a)) return true; const seen = new Set([a]), L = [a]; while (L.length) { const q = L.pop(); for (const n of AJ.nbs(G, q)) { if (seen.has(n)) continue; if (goal.has(n)) return true; if (G.tiles[n].rd) { seen.add(n); L.push(n); } } } return false; };
  const fullest = (G, p) => AJ.maxBy(AJ.citiesOf(G, p.id), c => c.food);
  const spare = (G, p, m) => { const L = AJ.luxes(G, p), M = AJ.luxes(G, m); return Object.keys(L).filter(r => D.res[r] && L[r] > 0 && !(M[r] > 0)).sort((a, b) => L[b] - L[a]); };
  // ok(G,p,m,c): can it be asked. t: the words. n: how much is wanted. now: how far along. act: a button that does it at once
  const A = D.ask = {
    guard: { i: 'garrison', ok: (G, p, m, c) => 1, t: (G, q) => 'Post troops beside their city for ' + q.n + ' turns', n: G => len(G, 8), tick: (G, p, m, c, q) => { if (AJ.unitsOf(G, p.id).some(u => D.unit[u.t].mil && D.unit[u.t].dom !== 'a' && AJ.dist(G, u.p, c.p) <= 2)) q.v++; } },
    kin: { i: 'pop', ok: (G, p) => G.cities[p.cap] && G.cities[p.cap].pop >= 4, t: () => 'Send them a family from your capital', n: () => 1, act: 'Send a family, 1 person', can: (G, p) => G.cities[p.cap] && G.cities[p.cap].pop >= 3, go: (G, p, m, c) => { G.cities[p.cap].pop--; c.pop++; } },
    larder: { i: 'food', ok: (G, p) => AJ.era(p) >= 1, t: (G, q) => 'Send them ' + q.n + ' food from one city\'s stores', n: (G, p) => 5 * Math.round((14 + 9 * AJ.era(p)) * Math.max(0.6, G.sp) / 5), act: 'Send the food', can: (G, p, m, c, q) => { const f = fullest(G, p); return f && f.food >= q.n; }, go: (G, p, m, c, q) => { fullest(G, p).food -= q.n; c.food += q.n; } },
    goods: { i: 'amen', ok: (G, p, m) => spare(G, p, m).length > 0, t: G => 'Share a kind of fine goods they lack for ' + len(G, 20) + ' turns', n: () => 1, act: 'Share the goods', can: (G, p, m) => spare(G, p, m).length > 0, go: (G, p, m) => { G.deals.push({ a: p.id, b: m.id, u: G.turn + len(G, 20), items: [{ k: 'lux', r: spare(G, p, m)[0], f: p.id, to: m.id }] }); } },
    road: { i: 'road', ok: (G, p, m, c) => !AJ.byRoad(G, c.p, p.id) && AJ.citiesOf(G, p.id).some(k => G.tiles[k.p].cn === G.tiles[c.p].cn && AJ.dist(G, k.p, c.p) <= 10), t: () => 'Join their city to one of yours by road', n: () => 1, tick: (G, p, m, c, q) => { if (AJ.byRoad(G, c.p, p.id)) q.v = 1; } },
    chart: { i: 'eye', ok: (G, p, m, c) => AJ.within(G, c.p, 6).filter(q => !p.ex[q]).length >= 8, t: () => 'Chart all the country within six tiles of them', n: (G, p, m, c) => AJ.within(G, c.p, 6).length, tick: (G, p, m, c, q) => { q.v = AJ.within(G, c.p, 6).filter(x => p.ex[x]).length; } },
    calm: { i: 'leaf', ok: (G, p) => !AJ.majors(G).some(o => o !== p && AJ.atWar(G, p.id, o.id)), t: (G, q) => 'Keep out of every war for ' + q.n + ' turns', n: G => len(G, 15), tick: (G, p, m, c, q) => { q.v = AJ.majors(G).some(o => o !== p && AJ.atWar(G, p.id, o.id)) ? 0 : q.v + 1; } },
    ship: { i: 'harbour', ok: (G, p, m, c) => AJ.coastAt(G, c.p) && AJ.unitsOf(G, p.id).some(u => D.unit[u.t].dom === 's'), t: (G, q) => 'Keep a ship in sight of their harbour for ' + q.n + ' turns', n: G => len(G, 4), tick: (G, p, m, c, q) => { if (AJ.unitsOf(G, p.id).some(u => D.unit[u.t].dom === 's' && isW(G.tiles[u.p]) && AJ.dist(G, u.p, c.p) <= 3)) q.v++; } },
    atlas: { i: 'hero', ok: (G, p) => !!AJ.heroOf(G, p), t: () => 'Have Atlas call on them in person', n: () => 1, tick: (G, p, m, c, q) => { const h = AJ.heroOf(G, p); if (h && AJ.dist(G, h.p, c.p) <= 1) q.v = 1; } },
    school: { i: 'sci', ok: (G, p, m) => Object.keys(p.techs).filter(t => !m.techs[t]).length >= 3, t: () => 'Teach them something you know', n: () => 1, act: 'Teach them, 60 goodwill', can: (G, p) => p.fav >= 60, go: (G, p, m) => { p.fav -= 60; const t = Object.keys(p.techs).filter(t => !m.techs[t]).sort((a, b) => D.tech[a].cost - D.tech[b].cost)[0]; if (t) { m.techs[t] = G.turn; m._tc = (m._tc || 0) + 1; AJ.dirty(G, m.id); } } }
  };
  AJ.askText = (G, q) => A[q.k].t(G, q);
  AJ.newAsk = function (G, m, p) { const c = home(G, m); if (!c) return; const L = Object.keys(A).filter(k => k !== (m.ql || {})[p.id] && A[k].ok(G, p, m, c)); if (!L.length) return; const k = AJ.pick(G, L); (m.ql = m.ql || {})[p.id] = k; m.quest[p.id] = { k, v: 0, n: A[k].n(G, p, m, c), s: G.turn }; };
  AJ.askCan = (G, p, m) => { const q = m.quest && m.quest[p.id], c = home(G, m); return !!(q && c && A[q.k] && A[q.k].act && !AJ.atWar(G, p.id, m.id) && A[q.k].can(G, p, m, c, q)); };
  AJ.askDo = function (G, p, m) { if (!AJ.askCan(G, p, m)) return false; const q = m.quest[p.id], c = home(G, m); A[q.k].go(G, p, m, c, q); AJ.dirty(G, p.id); AJ.dirty(G, m.id); done(G, m, p); return true; };
  const done = function (G, m, p) { const q = m.quest[p.id], t = AJ.askText(G, q); delete m.quest[p.id]; m.envs[p.id] = (m.envs[p.id] || 0) + 1; p.cnt.asked = (p.cnt.asked || 0) + 1; AJ.suz(G, m); AJ.dirty(G, p.id); AJ.note(G, p.id, 'envoy', m.name + ' thanks you: ' + t.charAt(0).toLowerCase() + t.slice(1) + '. +1 envoy', (home(G, m) || {}).p); (m.qn = m.qn || {})[p.id] = G.turn + AJ.T0(G, 18); };
  AJ.asksTurn = function (G, m, c) {
    for (const p of AJ.majors(G)) { if (!p.met[m.id] || AJ.atWar(G, p.id, m.id)) continue; const q = m.quest[p.id]; if (!q) { if (!(m.qn && m.qn[p.id] > G.turn)) AJ.newAsk(G, m, p); continue; }
      const X = A[q.k]; if (!X || G.turn - q.s > len(G, 45)) { delete m.quest[p.id]; continue; } if (X.tick) { X.tick(G, p, m, c, q); if (q.v >= q.n) done(G, m, p); } else if (p.ai && AJ.rnd(G) < 0.12) AJ.askDo(G, p, m); }
  };
})(globalThis.AJ = globalThis.AJ || {});
