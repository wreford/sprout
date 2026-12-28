// Atlas Jackson: alliances. There are no kinds and no levels. Each side promises the other one thing and keeps it,
// at a cost of its own. The longer both keep their word the more they trust each other, and trust leaves room for another promise each.
(function (AJ) {
  'use strict';
  const D = AJ.D, f = AJ.fx, T0 = AJ.T0; const T = s => s.replace(/\{(\d+)\}/g, (_, n) => Math.round(Math.max(4, n * Math.max(0.6, AJ.spd || 1))));
  // t: the promise in words, read as "They ...". cost: what keeping it takes. gain: what the other side gets, where it is a plain effect
  D.prom = {
    spears: { n: 'Come when called', ic: 'melee', t: 'Go to war with anyone who attacks the other' },
    door: { n: 'An open door', ic: 'gate', t: 'Let the other cross the land and see all of it' },
    shelf: { n: 'Open books', ic: 'sci', t: 'Give the other a spark every {20} turns, for something known here and not there', cost: [f.cp('sci', -3)] },
    hands: { n: 'Lent hands', ic: 'prod', t: 'Send people to help the other build', cost: [f.cp('prod', -3)], gain: [f.pp('wonder', 15), f.pp('dist', 10)] },
    pot: { n: 'A full pot', ic: 'food', t: 'Send food', cost: [f.cp('food', -4)], gain: [f.gr(10)] },
    roads: { n: 'Safe roads', ic: 'road', t: 'Look after the other\'s caravans, which bring home more gold from here', cost: [f.cp('gold', -3)] },
    rooms: { n: 'Rooms for guests', ic: 'tour', t: 'Send the other a quarter more visitors' },
    bells: { n: 'Quiet bells', ic: 'rel', t: 'Never preach in the other\'s cities', gain: [f.cp('fai', 8)] },
    purse: { n: 'A purse in bad times', ic: 'gold', t: 'Send gold every turn the other is nearly broke' },
    word: { n: 'Their name beside ours', ic: 'envoy', t: 'Sign every accord the other brings to the Council' }
  };
  AJ.promText = k => T(D.prom[k].t);
  AJ.promPay = (G, giver, taker, k) => k === 'roads' ? '+' + AJ.roadPay(taker) + ' gold a caravan' : k === 'purse' ? '+' + AJ.pursePay(G, giver) + ' gold a turn under ' + AJ.purseLow(G, taker) + ' gold' : ''; // the figure behind a promise, where it has one
  const other = (B, i) => B.a === i ? B.b : B.a;
  AJ.bondOf = (G, a, b) => (G.bonds || []).find(B => B.a === a && B.b === b || B.a === b && B.b === a) || null;
  AJ.gives = (G, a, b) => { const B = AJ.bondOf(G, a, b); return B ? B.g[a] : []; };
  AJ.promised = (G, a, b, k) => AJ.gives(G, a, b).includes(k); // has a promised this to b
  AJ.TRUST = [0, 30, 90]; AJ.promMax = B => AJ.TRUST.filter(t => B.tr >= t).length; // how many promises each side may hold
  AJ.setAlly = function (G, a, b, ga, gb) { // a promises ga, b promises gb. Also adds a promise each to a bond that has room
    if (!D.prom[ga] || !D.prom[gb]) return false; let B = AJ.bondOf(G, a, b); if (B) { if (B.end || B.g[a].length >= AJ.promMax(B) || B.g[a].includes(ga) || B.g[b].includes(gb)) return false; B.g[a].push(ga); B.g[b].push(gb); }
    else { B = { a, b, s: G.turn, tr: Math.round((AJ.R(G, a, b).tr || 0) / 2), end: 0, g: { [a]: [ga], [b]: [gb] } }; (G.bonds = G.bonds || []).push(B); AJ.R(G, a, b).ally = AJ.R(G, b, a).ally = 1; for (const x of [a, b]) AJ.moment(G, G.players[x], 1, 'First alliance', null, 'ally'); }
    for (const [x, y, g] of [[a, b, gb], [b, a, ga]]) { AJ.dirty(G, x); AJ.note(G, x, 'dip', G.players[y].name + ' has given you a promise: ' + D.prom[g].n.toLowerCase(), null, { o: y }); } return true;
  };
  AJ.giveNotice = function (G, a, b) { const B = AJ.bondOf(G, a, b); if (!B || B.end) return false; B.end = G.turn + T0(G, 12); AJ.R(G, b, a).mods.push({ t: 'Gave notice on our alliance', n: -5, u: G.turn + T0(G, 40) }); AJ.note(G, b, 'dip', G.players[a].name + ' has given notice. Your alliance ends on turn ' + B.end, null, { o: a }); return true; };
  AJ.endBond = function (G, B) { G.bonds = G.bonds.filter(x => x !== B); for (const [x, y] of [[B.a, B.b], [B.b, B.a]]) { const r = AJ.R(G, x, y); r.ally = null; r.tr = B.tr; if (G.players[x].alive && G.players[y].alive) AJ.note(G, x, 'dip', 'Your alliance with ' + G.players[y].name + ' has ended', null, { o: y }); AJ.dirty(G, x); } };
  AJ.answerCall = function (G, a, b) { const B = AJ.bondOf(G, a, b); if (B) B.tr += 15; }; // a went to war for b
  AJ.bondFx = function (G, p) { const r = []; if (p.kind === 'major') for (const B of G.bonds || []) if (B.a === p.id || B.b === p.id) { const o = other(B, p.id); for (const k of B.g[p.id]) if (D.prom[k].cost) r.push([D.prom[k].cost, D.prom[k].n + ', your promise to ' + G.players[o].name]); for (const k of B.g[o]) if (D.prom[k].gain) r.push([D.prom[k].gain, D.prom[k].n + ', from ' + G.players[o].name]); } return r; };
  AJ.roadPay = p => 2 + Math.floor(AJ.era(p) / 2); AJ.purseLow = (G, p) => 60 + 30 * AJ.era(p); AJ.pursePay = (G, p) => 4 + 4 * AJ.era(p);
  AJ.bondTurn = function (G) {
    for (const B of (G.bonds || []).slice()) {
      const A = G.players[B.a], O = G.players[B.b]; if (!A.alive || !O.alive || !AJ.R(G, B.a, B.b).ally || !AJ.R(G, B.b, B.a).ally || AJ.atWar(G, B.a, B.b) || B.end && G.turn >= B.end) { AJ.endBond(G, B); continue; }
      const m0 = AJ.promMax(B), call = G.routes.some(x => { const c = G.cities[x.to]; return c && (x.o === B.a && c.o === B.b || x.o === B.b && c.o === B.a); }); B.tr = AJ.r1(B.tr + (call ? 1.5 : 1) * (AJ.flag(G, A, 'fastAlly') || AJ.flag(G, O, 'fastAlly') ? 1.5 : 1) / Math.max(0.6, G.sp));
      if (AJ.promMax(B) > m0) for (const [x, y] of [[A, O], [O, A]]) AJ.note(G, x.id, 'dip', y.name + ' trusts you. There is room for one more promise each', null, { o: y.id });
      for (const [x, y] of [[A, O], [O, A]]) for (const k of B.g[x.id]) { // x keeps its word to y
        if (k === 'shelf' && (G.turn - B.s) % T0(G, 20) === T0(G, 20) - 1) { const L = Object.keys(x.techs).filter(t => !y.techs[t] && !y.bs[t]).sort((a, b) => D.tech[a].cost - D.tech[b].cost)[0]; if (L) { AJ.boost(G, y, 't', L); AJ.note(G, y.id, 'good', x.name + ' opened its books: ' + D.tech[L].name); } }
        if (k === 'purse' && y.gold < AJ.purseLow(G, y) && x.gold > AJ.purseLow(G, x)) { const n = AJ.pursePay(G, x); x.gold -= n; y.gold += n; }
      }
    }
  };
  // what a promise from o is worth to p a turn, and what the same promise costs whoever makes it
  AJ.promWorth = function (G, p, o, k) { const P = D.prom[k]; let v = 0; for (const e of P.gain || []) v += AJ.fxVal(G, p, e); const E = AJ.era(p), near = AJ.might(G, p); switch (k) {
    case 'spears': return 3 + (p.atw ? 4 : 0) + Math.min(5, 3 * AJ.might(G, o) / Math.max(1, near)); case 'door': return 2 + (p.goal === 'domination' ? 2 : 0); case 'shelf': return (Object.keys(o.techs).some(t => !p.techs[t]) ? 3 + E : 0.5) + (p.goal === 'science' ? 3 : 0); case 'roads': return 1 + AJ.roadPay(p) * G.routes.filter(r => r.o === p.id && G.cities[r.to] && G.cities[r.to].o === o.id).length;
    case 'rooms': return p.goal === 'culture' ? 7 : 1 + E / 3; case 'bells': return v + (p.goal === 'religion' ? 1 : AJ.R(G, p.id, o.id) && o.relId !== null && o.goal === 'religion' ? 5 : 0); case 'purse': return p.gold < 150 ? 5 : 2; case 'word': return G.eraN < 2 ? 1 : p.goal === 'diplomacy' ? 8 : 3; default: return v; } };
  AJ.promCost = function (G, p, o, k) { let v = 0; for (const e of D.prom[k].cost || []) v -= AJ.fxVal(G, p, e); switch (k) { case 'spears': return 2 + (o.atw ? 8 : 0) + (p.goal === 'domination' ? -1 : 0); case 'door': return 1 + (p.plan && p.plan.t === o.id ? 20 : 0); case 'shelf': return v + (Object.keys(p.techs).some(t => !o.techs[t]) ? 1 : 0); case 'rooms': return p.goal === 'culture' ? 5 : 1 + (o.goal === 'culture' && G.eraN >= 5 ? 8 : 0); case 'bells': return p.goal === 'religion' ? 12 : 0.5; case 'purse': return 1.5 + (o.gold < 150 ? AJ.pursePay(G, p) / 3 : 0); case 'word': return 1.5 + (o.goal === 'diplomacy' || o.dvp > D.standing * 0.5 ? 6 : 0); default: return v; } };
  AJ.bondVal = (G, p, o, gv, gt) => AJ.promWorth(G, p, o, gt) - AJ.promCost(G, p, o, gv) + 0.5 * (AJ.opinion(G, p.id, o.id) - (AJ.bondOf(G, p.id, o.id) ? 14 : 10)); // above zero and p would shake on it
  AJ.bestBond = function (G, p, o) { const a = AJ.gives(G, p.id, o.id), b = AJ.gives(G, o.id, p.id); let best = null; for (const x in D.prom) if (!a.includes(x)) for (const y in D.prom) if (!b.includes(y)) { const v = Math.min(AJ.bondVal(G, p, o, x, y), AJ.bondVal(G, o, p, y, x)); if (v > 0 && (!best || v > best[0])) best = [v, x, y]; } return best; };
  AJ.aiBond = function (G, p, o, hu, op) { // p looks at an alliance with o, or at the one it has
    const B = AJ.bondOf(G, p.id, o.id); if (B) { if (B.end) return; if (op < 1 && AJ.rnd(G) < 0.3) { AJ.giveNotice(G, p.id, o.id); return; } if (B.g[p.id].length >= AJ.promMax(B)) return; }
    const x = AJ.bestBond(G, p, o); if (!x) return; if (hu) AJ.offer(G, p.id, { k: 'ally', gv: x[1], gt: x[2] }); else AJ.setAlly(G, p.id, o.id, x[1], x[2]); };
})(globalThis.AJ = globalThis.AJ || {});
