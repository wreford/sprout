// Atlas Jackson: what goes inside a district. No first, second and third step: each district has a few plots, and you choose which of its buildings get them. Some suit each other.
(function (AJ) {
  'use strict';
  const D = AJ.D;
  // two buildings of one district that help each other: [one, other, what, how much]
  D.pair = [['library', 'printshop', 'sci', 2], ['startower', 'lab', 'sci', 4], ['college', 'physic', 'sci', 3], ['stage', 'dancehall', 'cul', 2], ['gallery', 'museum', 'cul', 3], ['broadcast', 'dancehall', 'cul', 3], ['shrine', 'almshouse', 'fai', 2], ['temple', 'inn', 'fai', 3], ['hospice', 'almshouse', 'food', 2],
    ['bazaar', 'weighhouse', 'gold', 3], ['guildhall', 'bigstore', 'gold', 4], ['bank', 'exchange', 'gold', 5], ['lighthouse', 'customs', 'gold', 3], ['shipyard', 'fishhall', 'prod', 3], ['workshop', 'craftyard', 'prod', 2], ['factory', 'foundry', 'prod', 4], ['barracks', 'mess', 'prod', 2], ['stables', 'armoury', 'prod', 3],
    ['arena', 'pond', 'cul', 2], ['zoo', 'refuge', 'sci', 3], ['stadium', 'pond', 'gold', 4], ['bathhouse', 'cisternhouse', 'food', 2], ['foodhall', 'flats', 'food', 3], ['guesthouse', 'treatyhouse', 'cul', 3], ['planeshed', 'terminal', 'gold', 3]];
  D.pair.forEach(([a, b, y, n]) => { (D.bld[a].suits = D.bld[a].suits || []).push([b, y, n]); (D.bld[b].suits = D.bld[b].suits || []).push([a, y, n]); });
  AJ.pairsIn = (G, c) => D.pair.filter(([a, b]) => c.bl[a] === 1 && c.bl[b] === 1);
  // three plots, a fourth from the Steam era. The Capitol has five. The Town Square is not counted
  AJ.plots = (G, c, d) => d === 'center' ? 99 : d === 'capitol' ? 6 : AJ.era(G.players[c.o]) >= 4 ? 4 : 3;
  AJ.plotsUsed = (c, d) => { let n = 0; for (const b in c.bl) if (c.bl[b] && D.bld[b] && D.bld[b].dist === d) n++; return n; };
  AJ.plotFree = (G, c, d) => AJ.plotsUsed(c, d) < AJ.plots(G, c, d);
  AJ.inDist = (c, d) => Object.keys(c.bl).filter(b => c.bl[b] && D.bld[b] && D.bld[b].dist === d);
  // what a full district would let you build if something came down
  AJ.crowded = (G, c, d) => AJ.plotFree(G, c, d) ? [] : Object.keys(D.bld).filter(b => D.bld[b].dist === d && AJ.canBld(G, c, b, 1));
  AJ.canRaze = (G, c, b) => !!(c.bl[b] && D.bld[b] && D.bld[b].cost > 0 && D.bld[b].dist !== 'center' && !(b === 'launchtower' && c.q.some(i => i.k === 'p')));
  AJ.raze = function (G, c, b) {
    if (!AJ.canRaze(G, c, b)) return false; const p = G.players[c.o]; delete c.bl[b]; p.gold += Math.round(D.bld[b].cost * 0.3 * G.sp); const S = AJ.gwSlots(G, c), use = {}; let any = S.any || 0; const keep = [];
    for (const g of c.gw) { use[g.k] = (use[g.k] || 0) + 1; if (use[g.k] <= (S[g.k] || 0) || any-- > 0) keep.push(g); else (p.wq = p.wq || []).push(g); } c.gw = keep; AJ.fitWorks(G, p); AJ.dirty(G, p.id); return true;
  };
  // walls are built once and get thicker as the nation learns how
  AJ.wallLv = (G, c) => { if (c.bl.walls1 !== 1) return 0; const p = G.players[c.o]; return 1 + (AJ.has(p, 'timber') ? 1 : 0) + (AJ.has(p, 'angled') ? 1 : 0); };
})(globalThis.AJ = globalThis.AJ || {});
