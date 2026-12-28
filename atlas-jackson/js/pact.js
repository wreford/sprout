// Atlas Jackson: the World Council. Nobody votes there. A nation brings an accord, and the others sign it or do not.
// An accord binds and pays only those who signed. The nation that brought it keeps it, and earns standing while it holds.
// Between sittings the world sometimes takes up one shared work that anyone may give to.
(function (AJ) {
  'use strict';
  const D = AJ.D, f = AJ.fx, T0 = AJ.T0 = (G, n) => Math.max(3, Math.round(n * G.sp));
  // cost: what signing asks of you, as effects or as a rule the game enforces. gain(n): what it gives with n other signers
  D.pact = {
    roads: { n: 'Open Roads Accord', ic: 'road', cost: [], c: 'Your borders stand open to everyone who signs', gain: n => [f.tr('intl', 'gold', Math.min(4, n))] },
    post: { n: 'Common Post', ic: 'envoy', cost: [f.cp('gold', -4)], gain: n => [f.inf(1.5 * Math.min(6, n))] },
    read: { n: 'Shared Reading', ic: 'sci', cost: [f.cp('gold', -6)], gain: n => [f.cp('sci', 2 * Math.min(6, n))] },
    small: { n: 'Small Armies', ic: 'gen', cost: [], c: 'Each military unit beyond three for every city costs 3 gold more a turn', gain: n => [f.cp('gold', 2 * Math.min(6, n)), f.lo(1)] },
    doors: { n: 'Room for Anyone', ic: 'pop', cost: [f.lo(-2)], gain: n => [f.gr(3 * Math.min(6, n))] },
    pray: { n: 'Let Them Pray', ic: 'rel', cost: [], c: 'You may not preach in cities of the others who sign', gain: n => [f.lo(1), f.cy('fai', 0.5 * Math.min(6, n))] },
    weigh: { n: 'Fair Weights', ic: 'gold', cost: [f.bc('gold', 8)], gain: n => [f.tc(1), f.tr('any', 'gold', n >= 3 ? 2 : 1)] },
    tools: { n: 'Same Screws', ic: 'prod', cost: [f.pp('first', -15)], gain: n => [f.pp('again', 5 * Math.min(6, n))] },
    guests: { n: 'Guest Year', ic: 'cul', cost: [], c: 'The others who sign draw a quarter more visitors from you', gain: () => [f.am(1), f.tour(5)] },
    purse: { n: 'Common Purse', ic: 'fav', from: 3, cost: [f.cp('gold', -5)], gain: n => [{ k: 'on', e: 'storm', y: 'gold', n: 25 + 10 * n }, { k: 'on', e: 'storm', y: 'prod', n: 6 * n }] },
    air: { n: 'Smoke Accord', ic: 'leaf', from: 4, cost: [], c: 'Coal and oil plants cost you 2 goodwill a turn each', gain: n => [f.am(1), f.cp('cul', Math.min(6, n))] },
    sky: { n: 'Quiet Sky', ic: 'launch', from: 6, cost: [], c: 'You may not shoot satellites down', gain: n => [{ k: 'ny', y: 'sci', n: 2 * Math.min(6, n), c: 'sats' }] }
  };
  D.standing = 30; // standing that wins the game
  D.work = {
    help: { n: 'Relief', t: 'Gold for a nation that was hit hard', done: 'The one you helped forgives you half of what they hold against you' },
    fever: { n: 'The Fever House', from: 3, t: 'A hospital every nation can send its sick to', fx: [f.gr(6)] },
    shelf: { n: 'The World\'s Shelf', from: 3, t: 'One copy of every book there is, in one building', fx: [f.cp('sci', 4)] },
    line: { n: 'The Long Line', from: 4, t: 'A wire from one end of the world to the other', fx: [f.tr('intl', 'gold', 2), f.inf(2)] },
    seawall: { n: 'The Great Breakwater', from: 5, t: 'Stone for every low coast in the world', fx: [f.cy('prod', 2, { if: 'coastal' })] },
    song: { n: 'The Winter Concert', from: 5, t: 'One evening, one stage, players from everywhere', fx: [f.tour(12)] }
  };

  // ---------- accords ----------
  AJ.pactOf = (G, k) => (G.pact || []).find(x => x.k === k);
  AJ.signedN = x => Object.keys(x.s).length;
  AJ.holds = (G, x) => AJ.signedN(x) >= Math.max(2, Math.ceil(AJ.majors(G).length / 2)); // in force with half the nations in it
  AJ.bound = (G, k, pid) => { const x = AJ.pactOf(G, k); return !!(x && x.s[pid] && AJ.holds(G, x)); };
  AJ.bothIn = (G, k, a, b) => AJ.bound(G, k, a) && AJ.bound(G, k, b);
  AJ.pactFx = function (G, p) { const r = []; if (p.kind === 'major') for (const x of G.pact || []) if (x.s[p.id] && AJ.holds(G, x)) { const P = D.pact[x.k]; r.push([P.gain(AJ.signedN(x) - 1).concat(P.cost), P.n]); } if (p.kind === 'major') for (const k of p.works || []) if (D.work[k] && D.work[k].fx) r.push([D.work[k].fx, D.work[k].n]); return r; };
  AJ.heldN = (G, p) => (G.pact || []).filter(x => x.by === p.id).length;
  AJ.heldMax = G => G.eraN >= 5 ? 2 : 1;
  AJ.bringCost = (G, p) => 20 + 20 * AJ.heldN(G, p);
  AJ.canBring = (G, p, k) => !!(D.pact[k] && G.session && !(G.session.by || {})[p.id] && !AJ.pactOf(G, k) && G.eraN >= (D.pact[k].from || 0) && AJ.heldN(G, p) < AJ.heldMax(G) && p.fav >= AJ.bringCost(G, p));
  const all = G => { for (const p of AJ.majors(G)) AJ.dirty(G, p.id); };
  // what an accord is worth to a nation, everything counted. Above zero it signs
  AJ.pactVal = function (G, p, k, n, by) {
    const P = D.pact[k]; let v = -1; for (const e of P.gain(Math.max(1, n)).concat(P.cost)) v += AJ.fxVal(G, p, e); const C = AJ.citiesOf(G, p.id), mil = AJ.unitsOf(G, p.id).filter(u => D.unit[u.t].mil).length;
    if (k === 'small') v -= 1.5 * Math.max(0, mil - 3 * C.length) + (p.atw || p.plan ? 12 : 0); if (k === 'pray') v -= p.goal === 'religion' ? 14 : 0; if (k === 'air') v -= 3 * C.filter(c => c.bl.coalplant === 1 || c.bl.oilplant === 1).length; if (k === 'guests') v -= p.goal === 'culture' ? -4 : 3; if (k === 'sky') v -= p.goal === 'domination' ? 6 : 0; if (k === 'purse') v += 2;
    if (by !== undefined && by !== p.id) { const o = G.players[by]; v += AJ.clamp(AJ.opinion(G, p.id, by) * 0.35, -9, 7); if (AJ.atWar(G, p.id, by)) v -= 25; if (G.opt.win.diplomacy) v -= Math.max(0, o.dvp - D.standing * 0.5) * (p.goal === 'diplomacy' ? 1.6 : 1); if (G.opt.diff >= 5 && by === G.human) v -= 2; }
    return v;
  };
  AJ.askPrice = function (G, a, x) { const v = AJ.pactVal(G, G.players[a], x.k, AJ.signedN(x), x.by) + ((x.paid || {})[a] || 0); return v > 0 ? 0 : v < -14 ? null : Math.ceil(-v * 3 / 5) * 5 + 5; }; // goodwill that would change their mind, or null
  AJ.sign = function (G, p, k) { const x = AJ.pactOf(G, k); if (!x || x.s[p.id]) return false; x.s[p.id] = G.turn; AJ.R && x.by !== p.id && AJ.R(G, x.by, p.id).mods.push({ t: 'Signed our accord', n: 3, u: G.turn + 30 }); all(G); return true; };
  AJ.bring = function (G, p, k) {
    if (!AJ.canBring(G, p, k)) return false; p.fav -= AJ.bringCost(G, p); (G.session.by = G.session.by || {})[p.id] = k; const x = { k, by: p.id, t: G.turn, s: { [p.id]: G.turn }, paid: {} }; (G.pact = G.pact || []).push(x); for (const o of AJ.majors(G)) if (o !== p && (AJ.promised(G, o.id, p.id, 'word') || o.ai && AJ.askPrice(G, o.id, x) === 0)) AJ.sign(G, o, k);
    AJ.moment(G, p, 1, 'Brought the ' + D.pact[k].n + ' to the Council', null, 'pact' + k); for (const o of AJ.majors(G)) if (o !== p) AJ.note(G, o.id, 'council', p.name + ' brings the ' + D.pact[k].n + ' to the Council', null, { council: 1 }); all(G); return true;
  };
  AJ.persuade = function (G, p, k, a) { const x = AJ.pactOf(G, k); if (!x || x.by !== p.id || x.s[a] || !G.session) return false; const c = AJ.askPrice(G, a, x); if (c === null || p.fav < c) return false; p.fav -= c; G.players[a].fav += Math.round(c / 2); x.paid[a] = (x.paid[a] || 0) + 40; return AJ.sign(G, G.players[a], k); };
  AJ.unsign = function (G, p, k, why) { // leaving costs a little standing and some blame. An accord whose keeper leaves passes to whoever signed first
    const x = AJ.pactOf(G, k); if (!x || !x.s[p.id] || !why && AJ.promised(G, p.id, x.by, 'word')) return false; delete x.s[p.id]; p.dvp = Math.max(0, p.dvp - 1); for (const i in x.s) if (+i !== p.id) AJ.grieve(G, +i, p.id, 6, why || 'left the ' + D.pact[k].n); heir(G, x, p.id); all(G); return true;
  };
  const heir = function (G, x, out) { const L = Object.keys(x.s).filter(i => G.players[i].alive); if (!L.length || L.length < 2 && x.by === out) { G.pact = G.pact.filter(z => z !== x); return; } if (x.by === out || !G.players[x.by].alive) { x.by = +L.sort((a, b) => x.s[a] - x.s[b])[0]; for (const o of AJ.majors(G)) AJ.note(G, o.id, 'council', G.players[x.by].name + ' now keeps the ' + D.pact[x.k].n, null, { council: 1 }); } };
  AJ.pactWar = function (G, a, b) { for (const x of (G.pact || []).slice()) if (x.s[a] && x.s[b]) AJ.unsign(G, G.players[a], x.k, 'attacked a nation that signed the same accord'); }; // attack a fellow signer and you are out of every accord you share
  AJ.pactClean = function (G) { for (const x of (G.pact || []).slice()) { let ch = 0; for (const i in x.s) if (!G.players[i].alive) { delete x.s[i]; ch = 1; } if (ch || !G.players[x.by].alive) heir(G, x, G.players[x.by].alive ? -1 : x.by); } };

  // ---------- sittings ----------
  AJ.councilLen = G => Math.max(10, Math.round(24 * Math.max(0.6, G.sp)));
  AJ.council = function (G) {
    if (G.eraN < 2 || G.turn < (G.nextC || 0)) return; if (!G.nextC) { G.nextC = G.turn + 3; return; } G.nextC = G.turn + AJ.councilLen(G); const M = AJ.majors(G); if (M.length < 2) return; G.pact = G.pact || []; AJ.pactClean(G); G.session = { t: G.turn, by: {} };
    for (const p of M) if (p.ai) for (const x of G.pact.slice()) { const v = AJ.pactVal(G, p, x.k, AJ.signedN(x), x.by) + (x.paid[p.id] || 0); if (x.s[p.id] && x.by !== p.id && v < -6 && !AJ.promised(G, p.id, x.by, 'word')) AJ.unsign(G, p, x.k); else if (!x.s[p.id] && v > 0) AJ.sign(G, p, x.k); }
    for (const p of M.slice().sort((a, b) => a.dvp - b.dvp)) if (p.ai) aiBring(G, p);
    if (G.human < 0 || !G.players[G.human].alive) AJ.closeCouncil(G); else AJ.note(G, G.human, 'council', 'The World Council sits this turn', null, { council: 1 });
  };
  const aiBring = function (G, p) { const L = Object.keys(D.pact).filter(k => AJ.canBring(G, p, k)); if (L.length) { const val = k => AJ.pactVal(G, p, k, AJ.majors(G).length / 2) + (p.goal === 'diplomacy' ? 6 : 0) + 0.5 * AJ.sum(AJ.majors(G).filter(o => o !== p), o => AJ.clamp(AJ.pactVal(G, o, k, 2, p.id), -4, 4)), b = AJ.maxBy(L, val); if (val(b) > 2) AJ.bring(G, p, b); } for (const x of G.pact.filter(z => z.by === p.id)) { let go = p.goal === 'diplomacy' ? 6 : AJ.holds(G, x) ? 0 : 3; for (const [o, c] of AJ.majors(G).filter(o => o.ai && !x.s[o.id]).map(o => [o, AJ.askPrice(G, o.id, x)]).filter(z => z[1] !== null).sort((a, b) => a[1] - b[1])) if (go-- > 0 && p.fav >= c * 1.5) AJ.persuade(G, p, x.k, o.id); } };
  AJ.pactPay = function (G, x) { const n = AJ.majors(G).length; return !AJ.holds(G, x) ? 0 : AJ.signedN(x) >= n && n > 2 ? 2 : 1; }; // standing the keeper earns at each sitting
  AJ.aiSit = function (G, p) { for (const x of (G.pact || []).slice()) if (!x.s[p.id] && AJ.pactVal(G, p, x.k, AJ.signedN(x), x.by) > 0) AJ.sign(G, p, x.k); aiBring(G, p); }; // for a nation that plays itself
  AJ.closeCouncil = function (G) {
    const S = G.session; if (!S) return; const got = {}; for (const x of G.pact || []) { const n = AJ.pactPay(G, x); if (n) got[x.by] = (got[x.by] || 0) + n; } const M = AJ.majors(G), c = p => (G.pact || []).filter(x => x.s[p.id] && AJ.holds(G, x)).length, top = AJ.maxBy(M, c); if (top && c(top) >= 2 && M.filter(p => c(p) === c(top)).length === 1) got[top.id] = (got[top.id] || 0) + 1;
    for (const i in got) G.players[i].dvp += got[i]; G.session = null; G.lastC = { t: G.turn, got }; all(G); if (G.human >= 0) { const s = Object.keys(got).filter(i => +i === G.human || G.players[G.human].met[i]).map(i => (+i === G.human ? 'You' : G.players[i].name) + ' +' + got[i]).join(', '); AJ.note(G, G.human, 'council', s ? 'The Council has risen. Standing: ' + s : 'The Council has risen', null, { council: 1 }); }
    if (G.eraN >= 3 && !G.work && AJ.rnd(G) < 0.7) { const L = Object.keys(D.work).filter(k => D.work[k].from && D.work[k].from <= G.eraN && !(G.wdone || {})[k]); if (L.length) AJ.openWork(G, AJ.pick(G, L)); }
  };

  // ---------- shared works ---------- one pot, one date. Everyone who gave a tenth of it keeps what it does
  AJ.openWork = function (G, k, to) { const n = AJ.majors(G).length, need = Math.round((k === 'help' ? 60 : 85) * (G.eraN + 1) * (k === 'help' ? 2 : n) * Math.max(0.6, G.sp) / 10) * 10; G.work = { k, need, got: {}, e: G.turn + T0(G, k === 'help' ? 14 : 26) }; if (to !== undefined) G.work.to = to; for (const p of AJ.majors(G)) if (p.id !== to) AJ.note(G, p.id, 'council', k === 'help' ? 'Relief for ' + G.players[to].name + '. The Council asks for ' + need + ' gold' : 'The nations take up a shared work: ' + D.work[k].n, null, { council: 1 }); };
  AJ.workSum = G => G.work ? AJ.sum(Object.values(G.work.got), x => x) : 0;
  AJ.workGive = function (G, p, n, free) { const W = G.work; if (!W || W.to === p.id) return false; n = Math.min(n, Math.ceil(W.need - AJ.workSum(G))); if (n <= 0 || !free && p.gold < n) return false; if (!free) p.gold -= n; W.got[p.id] = (W.got[p.id] || 0) + n; if (AJ.workSum(G) >= W.need) finish(G); return true; };
  const finish = function (G) {
    const W = G.work, L = Object.keys(W.got).map(i => [G.players[i], W.got[i]]).sort((a, b) => b[1] - a[1]), X = D.work[W.k]; G.work = null; (G.wdone = G.wdone || {})[W.k] = W.k === 'help' ? 0 : L[0][0].id; if (L[0]) { L[0][0].dvp += 2; if (L[1]) L[1][0].dvp += 1; }
    if (W.to !== undefined) { const o = G.players[W.to]; o.gold += W.need; for (const [p, n] of L) if (n >= W.need / 10) { const r = AJ.R(G, o.id, p.id); r.gr = r.gr / 2; r.mods.push({ t: 'Sent help when it counted', n: 8, u: G.turn + 40 }); p.fav += 15; } } else for (const [p, n] of L) if (n >= W.need / 10) { (p.works = p.works || []).push(W.k); p.fav += 10; }
    for (const p of AJ.majors(G)) { AJ.dirty(G, p.id); const i = L.findIndex(x => x[0] === p); AJ.note(G, p.id, 'council', X.n + ' is finished. ' + (i === 0 ? 'You gave the most and gain 2 standing' : L[0][0].name + ' gave the most' + (i === 1 ? '. You gain 1 standing' : '')), null, { council: 1 }); }
  };
  AJ.workTurn = function (G) { const W = G.work; if (!W) return; for (const p of AJ.majors(G)) if (p.ai && p.id !== W.to && p.gold > 90 && AJ.rnd(G) < (p.atw ? 0.1 : 0.3) && (W.to === undefined || AJ.opinion(G, p.id, W.to) > -6)) { const own = Math.ceil(W.need / 10) - (W.got[p.id] || 0), more = p.gold > 350 || p.goal === 'diplomacy'; if (own <= 0 && !more) continue; AJ.workGive(G, p, Math.round(own > 0 && !more ? Math.min(own, p.gold * 0.5) : Math.min(p.gold * 0.4, W.need * 0.35))); if (!G.work) return; } if (G.turn < W.e) return; for (const i in W.got) G.players[i].gold += Math.floor(W.got[i] / 2); G.work = null; for (const p of AJ.majors(G)) AJ.note(G, p.id, 'council', D.work[W.k].n + ' was never finished. Half of what was given goes home', null, { council: 1 }); };
})(globalThis.AJ = globalThis.AJ || {});
