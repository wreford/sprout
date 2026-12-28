// Atlas Jackson: how a religion travels. A Preacher walks to a city and moves in. The longer they live there the more people listen, and two faiths in one town settle it with a talk in the square.
(function (AJ) {
  'use strict';
  const D = AJ.D, U = u => D.unit[u.t];
  const at = (G, c) => c.pre || (c.pre = []);
  AJ.preachers = (G, p) => { const L = []; for (const id in G.cities) for (const x of G.cities[id].pre || []) if (x.o === p.id) L.push({ c: G.cities[id], x }); return L; };
  // one for each shrine, one more for each Bell Hall
  AJ.preachCap = (G, p) => { let n = p.relId !== null ? 1 : 0; for (const c of AJ.citiesOf(G, p.id)) { if (c.bl.shrine === 1) n++; if (c.bl.temple === 1) n++; } if (AJ.flag(G, p, 'spread1')) n += 2; return n; };
  AJ.preachN = (G, p) => AJ.preachers(G, p).length + AJ.unitsOf(G, p.id).filter(u => U(u).rel).length;
  AJ.stories = u => (u.sto || []).length;
  AJ.hear = function (G, u, id) { const L = u.sto = u.sto || []; if (L.includes(id) || L.length >= 6) return; L.push(id); if (u.o === G.human) AJ.note(G, u.o, 'good', 'Your Preacher has a new story, ' + L.length + ' now', u.p, u.id ? { u: u.id } : null); };
  AJ.storyTurn = function (G, p) { for (const u of AJ.unitsOf(G, p.id)) if (U(u).rel) for (const q of AJ.nwAt(G)) if (AJ.dist(G, q, u.p) <= 2) AJ.hear(G, u, 'm' + G.tiles[q].nw); };
  // the city a Preacher could move into from where they stand
  AJ.spreadTo = function (G, u) {
    if (!U(u).rel || u.mv <= 0) return null; let c = null; for (const q of AJ.within(G, u.p, 1)) { const t = G.tiles[q]; if (t.d && t.d.d === 'center') { c = G.cities[t.c]; break; } }
    if (!c || (c.pre || []).some(x => x.o === u.o) || AJ.atWar(G, u.o, c.o) || c.no && c.no[u.o] > G.turn) return null;
    return c.o !== u.o && (AJ.bothIn(G, 'pray', u.o, c.o) || AJ.promised(G, u.o, c.o, 'bells')) ? null : c;
  };
  AJ.moveInP = function (G, u) {
    const c = AJ.spreadTo(G, u); if (!c || u.rl === null || u.rl === undefined) return false; const p = G.players[u.o], o = G.players[c.o]; if (c.o !== u.o) AJ.hear(G, u, 'n' + c.o);
    at(G, c).push({ o: u.o, r: u.rl, s: G.turn, sto: u.sto || [] }); AJ.pressure(G, c, u.rl, 40); AJ.ev(G, { k: 'spread', p: c.p, r: u.rl }); AJ.kill(G, u);
    if (o.kind === 'major' && o !== p) { AJ.note(G, o.id, 'relig', 'A Preacher of ' + G.relig[u.rl].n + ' has moved into ' + c.name, c.p, { c: c.id }); if (o.relId !== null && o.relId !== u.rl && !AJ.flag(G, p, 'listening')) AJ.grieve(G, o.id, p.id, 6, 'preaching in our cities'); } return true;
  };
  AJ.stayP = (G, x) => Math.min(6, Math.floor((G.turn - x.s) / Math.max(3, 5 * Math.max(0.6, G.sp))));
  // how many ears one Preacher wins in a turn
  AJ.pull = function (G, c, x) {
    const p = G.players[x.o], o = G.players[c.o]; let n = 10 + 4 * AJ.stayP(G, x); n *= 1 + AJ.ps(G, p, 'sprd') / 100 + 0.12 * AJ.stories(x); if (AJ.flag(G, p, 'firstserm') && AJ.followers(G, c, x.r) < 1) n *= 2;
    if (o.kind === 'major' && o.relId !== null && o.relId !== x.r && c.bl.temple === 1) n *= 0.5; return n / Math.max(0.5, G.sp);
  };
  // what someone brings to a talk: how long they have lived there, their stories, and who in the crowd already agrees
  AJ.talkS = function (G, c, x) { const p = G.players[x.o], f = AJ.followers(G, c, x.r); let s = 20 + 5 * AJ.stayP(G, x) + 5 * AJ.stories(x) + 20 * f / Math.max(1, c.pop) + AJ.ps(G, p, 'rcs'); if (AJ.flag(G, p, 'stubborn') && f * 2 < c.pop) s += 14; if (c.o === x.o) s += 6; const A = c.o === x.o && AJ.cbag(G, c).rcs; if (A) for (const e of A) s += e.n; return s; };
  const goHome = function (G, c, x, why) { c.pre = c.pre.filter(z => z !== x); const p = G.players[x.o], k = G.cities[p.cap]; if (!p.alive || !k) return; const u = AJ.spawn(G, 'preacher', p.id, k.p, k); if (u) { u.rl = x.r; u.sto = x.sto; if (AJ.flag(G, p, 'relheal')) u.sto = u.sto.concat('w' + c.id).slice(0, 6); u.mv = 0; } if (why) AJ.note(G, p.id, 'bad', why, c.p); return u; };
  AJ.callHome = function (G, p, c) { const x = (c.pre || []).find(z => z.o === p.id); if (!x) return false; goHome(G, c, x); return true; };
  AJ.sendOff = function (G, p, c, o) { const x = c.o === p.id && (c.pre || []).find(z => z.o === o); if (!x || o === p.id) return false; (c.no = c.no || {})[o] = G.turn + AJ.T0(G, 20); goHome(G, c, x, 'Your Preacher was shown the road out of ' + c.name); if (G.players[o].kind === 'major') AJ.R(G, o, p.id).mods.push({ t: 'Sent our Preacher away', n: -6, u: G.turn + 25 }); return true; };
  AJ.preachTurn = function (G) {
    for (const id in G.cities) { const c = G.cities[id]; if (!c.pre || !c.pre.length) continue;
      for (const x of c.pre.slice()) { if (!G.players[x.o].alive) { c.pre = c.pre.filter(z => z !== x); continue; } if (AJ.atWar(G, x.o, c.o)) goHome(G, c, x, 'War sent your Preacher home from ' + c.name); else AJ.pressure(G, c, x.r, AJ.pull(G, c, x)); }
      const wait = Math.max(4, Math.round(9 * Math.max(0.6, G.sp))); if (G.turn - (c.talk || 0) < wait) continue; const L = c.pre.slice().sort((a, b) => AJ.talkS(G, c, b) - AJ.talkS(G, c, a)), a = L[0], b = a && L.find(x => x.r !== a.r); if (!b || G.turn - b.s < 3 || G.turn - a.s < 3) continue;
      c.talk = G.turn; const sa = AJ.talkS(G, c, a), sb = AJ.talkS(G, c, b), [w, l] = AJ.rnd(G) * (sa + sb) < sa + (sa - sb) ? [a, b] : [b, a]; AJ.pressure(G, c, w.r, 120); if (c.rp[l.r]) c.rp[l.r] *= 0.8; AJ.ev(G, { k: 'spread', p: c.p, r: w.r }); AJ.note(G, w.o, 'good', 'Your Preacher won the talk in ' + c.name, c.p, { c: c.id }); goHome(G, c, l, 'Your Preacher lost the talk in ' + c.name + ' and has gone home'); }
  };
  // faith feeds strangers: a city with room takes in a family from the road. Each one costs more than the last
  AJ.takeCost = (G, p) => Math.round((60 + 30 * (p.cnt.takein || 0)) * Math.max(0.6, G.sp) / 5) * 5;
  AJ.canTake = (G, p, c) => c.o === p.id && p.faith >= AJ.takeCost(G, p) && AJ.cc(G, c).housing - c.pop >= 1 && !(c.took && G.turn - c.took < 4);
  AJ.takeIn = function (G, p, c) { if (!AJ.canTake(G, p, c)) return false; p.faith -= AJ.takeCost(G, p); p.cnt.takein = (p.cnt.takein || 0) + 1; c.took = G.turn; c.pop++; AJ.dirty(G, p.id); AJ.ev(G, { k: 'grow', c: c.id }); return true; };
  // beliefs come with the crowd, not from anyone you train: a Reach belief at three cities, a House belief at six
  D.belAt = { enh: 3, wor: 6 };
  AJ.flockN = (G, p) => { let n = 0; if (p.relId !== null) for (const id in G.cities) if (AJ.cityRel(G, G.cities[id]) === p.relId) n++; return n; };
  AJ.belDue = function (G, p) { const R = G.relig[p.relId]; if (!R) return null; const n = AJ.flockN(G, p); return ['enh', 'wor'].find(k => n >= D.belAt[k] && !R.bel.some(b => D.belief[b].c === k) && Object.keys(D.belief).some(b => D.belief[b].c === k && !AJ.taken(G, b))) || null; };
})(globalThis.AJ = globalThis.AJ || {});
