// Atlas Jackson: kit and seasoning. A kind of troop gets better for two eras after it first appears. Any land unit can carry one piece of kit, and the kit, not the kind of unit, says what it is good against.
(function (AJ) {
  'use strict';
  const D = AJ.D, U = u => D.unit[u.t];
  D.grow = 5;
  AJ.growX = (G, p, X) => X.mil ? D.grow * AJ.clamp(AJ.era(p) - X.era, 0, 2) : 0;
  AJ.grow = (G, u) => AJ.growX(G, G.players[u.o], U(u));
  AJ.csOf = (G, u) => U(u).cs + (U(u).cs ? AJ.grow(G, u) : 0); AJ.rsOf = (G, u) => U(u).rs + (U(u).rs ? AJ.grow(G, u) : 0);
  // tech is the discovery that brings it. c: share of the usual price
  const K = D.kit = {
    boots: { n: 'Good boots', tech: 'geometry', c: .7, t: 'Crosses hills, woods, marsh and rivers at road pace' },
    pikes: { n: 'Long pikes', tech: 'cranes', c: .9, t: '+10 when fighting riders hand to hand' },
    ladders: { n: 'Ladders', tech: 'timber', c: 1, t: 'Foot get half their blow over a wall', cl: ['melee'] },
    mail: { n: 'Mail coats', tech: 'furnace', c: 1, t: '+5 when attacked', res: 'iron', rn: 6 },
    bags: { n: 'Sandbags', tech: 'angled', c: .9, t: '+8 when shot at while it holds still' },
    sights: { n: 'Long sights', tech: 'lenses', c: 1, t: '+6 when attacking someone in the open' },
    balloon: { n: 'Watch balloon', tech: 'gas', c: 1.1, t: 'Sees two tiles farther. Guns reach one tile farther' },
    kitchen: { n: 'Field kitchen', tech: 'water', c: 1.1, t: 'It and friends beside it heal 12 more a turn' },
    wireless: { n: 'Wireless', tech: 'wires', c: 1.2, t: 'Friends beside it fight at +3' },
    lights: { n: 'Searchlights', tech: 'flight', c: 1.2, t: 'Shoots at aircraft that attack it or a tile beside it' }
  };
  AJ.has1 = (u, k) => u.kit === k;
  AJ.kitCost = (G, p, k) => Math.round((18 + 24 * AJ.era(p)) * K[k].c * Math.max(0.5, G.sp) * (1 + AJ.ps(G, p, 'upg') / 200) / 5) * 5;
  AJ.kitOpts = function (G, u) { const X = U(u), p = G.players[u.o]; if (!X.mil || X.dom !== 'l') return []; return Object.keys(K).filter(k => u.kit !== k && AJ.has(p, K[k].tech) && !(K[k].cl && !K[k].cl.includes(X.cl))); };
  AJ.canKit = function (G, u, k) { const p = G.players[u.o]; return AJ.kitOpts(G, u).includes(k) && G.tiles[u.p].o === u.o && u.mv > 0 && p.gold >= AJ.kitCost(G, p, k) && !(K[k].res && (p.st[K[k].res] || 0) < K[k].rn); };
  AJ.giveKit = function (G, u, k) { if (!AJ.canKit(G, u, k)) return false; const p = G.players[u.o]; p.gold -= AJ.kitCost(G, p, k); if (K[k].res) p.st[K[k].res] -= K[k].rn; u.kit = k; u.mv = 0; p.cnt.kit = (p.cnt.kit || 0) + 1; AJ.ev(G, { k: 'up', u: u.id, p: u.p }); return true; };
  AJ.kitNear = (G, u, k) => AJ.within(G, u.p, 1).some(q => AJ.unitsAt(G, q).some(x => x.o === u.o && x !== u && x.kit === k));
  // what the kit adds in a fight
  AJ.kitStr = function (G, u, ctx, add) {
    const V = ctx.vs ? U(ctx.vs) : null; if (u.kit === 'pikes' && V && V.cl === 'rider' && !ctx.rng) add(10, K.pikes.n); if (u.kit === 'mail' && !ctx.atk) add(5, K.mail.n); if (u.kit === 'bags' && !ctx.atk && ctx.rng && !u.mvd) add(8, K.bags.n);
    if (u.kit === 'sights' && ctx.atk && ctx.vs) { const t = G.tiles[ctx.vs.p]; if (!t.h && !(t.f && D.feature[t.f].def)) add(6, K.sights.n); } if (AJ.kitNear(G, u, 'wireless')) add(3, 'Wireless beside it');
  };
  AJ.aiKit = function (G, p, keep) { // a nation with gold to spare fits out one unit a turn
    if (p.gold < keep * 2.2 + 40) return; const L = AJ.unitsOf(G, p.id).filter(u => !u.kit && U(u).mil && U(u).dom === 'l' && G.tiles[u.p].o === p.id && u.mv > 0); if (!L.length) return; const u = AJ.pick(G, L), foe = AJ.majors(G).find(o => AJ.atWar(G, p.id, o.id));
    const V = k => ({ boots: 1, pikes: 3, ladders: p.atw || p.plan ? 7 : 2, mail: 4, bags: 3, sights: U(u).rs ? 6 : 4, balloon: U(u).cl === 'siege' ? 8 : 1, kitchen: 4, wireless: 5, lights: foe && AJ.era(foe) >= 5 ? 7 : 2 })[k]; const o = AJ.kitOpts(G, u).filter(k => AJ.canKit(G, u, k)); const k = AJ.maxBy(o, k => V(k) + AJ.rnd(G) * 4); if (k) AJ.giveKit(G, u, k);
  };
})(globalThis.AJ = globalThis.AJ || {});
