// Atlas Jackson: wonders. No discovery hands you one. Each opens to a nation that has done a certain thing, stands on ground of its own kind,
// and goes up in three courses that already pay while the work goes on. If someone else finishes first, what you built stays as a ruin and keeps paying its part.
(function (AJ) {
  'use strict';
  const D = AJ.D, f = AJ.fx, isW = t => AJ.isW(t), wood = t => t.f === 'forest' || t.f === 'jungle';
  const per = (y, n, t) => f.cy(y, n, { per: t }), is = (y, n, t) => f.cy(y, n, { if: t }), each = (y, n, c, cap) => ({ k: 'ny', y, n, c, cap }), on = (e, y, n) => ({ k: 'on', e, y, n });
  const L = {}; D.wonder = L; D.wonderC = [150, 260, 460, 740, 1080, 1480, 1950, 2450];
  const w = (id, name, era, y, deed, dt, place, fx, o) => { const [k, a, n] = deed.split(':'); L[id] = Object.assign({ id, name, era, y: AJ.Y(y), deed: { k, a, n: +n, t: dt }, place, fx, cfx: null, gp: {}, sl: {}, cost: D.wonderC[era] }, o || {}); };
  w('chairs', 'The Sitting Stones', 0, '2r', 'c:cache:2', 'Open two survey caches', 'lonely', [each('fai', 2, 'marks', 6), on('mark', 'fai', 20)], { gp: { pro: 1 } });
  w('reedhall', 'The Reed Palace', 0, '2f', 'own:water:5', 'Own five water tiles', 'bank', [], { cfx: [f.ho(2), per('food', 1, 'sea')] });
  w('paintwall', 'The Painted Wall', 0, '2c', 'own:hills:5', 'Own five hill tiles', 'under', [is('cul', 2, 'high')]);
  w('names', 'House of First Names', 0, '1c1f', 'cities::3', 'Have three cities', 'fields', [on('grow', 'cul', 3)]);
  w('hull', 'The Upside-Down Boat', 0, '1f2g', 'sea::45', 'Chart 45 tiles of sea', 'shore', [per('gold', 1, 'sea'), f.mv(1, { w: 'embark' })]);
  w('ninewells', 'Nine Wells', 1, '2f', 'imp:farm:4', 'Have four farms', 'dry', [f.ho(1)], { cfx: [f.gr(20)] });
  w('tollbridge', 'The Toll Bridge', 1, '3g', 'own:road:8', 'Own eight road tiles', 'bend', [per('gold', 1, 'road')], { gp: { mer: 1 } });
  w('masks', 'The Hall of Masks', 1, '2c', 'tal:met:2', 'Meet two nations', 'square', [each('cul', 2, 'met', 8)], { sl: { wri: 1 } });
  w('kites', 'The Kite Field', 1, '3s', 'ynat:sci:12', 'Make 12 science a turn', 'high', [is('sci', 2, 'high')], { gp: { sci: 1 } });
  w('orchard', 'The Bone Orchard', 1, '1r2c', 'c:lost:4', 'Lose four units', 'woods', [f.cb(4, { is: 'hurt' }), on('lost', 'fai', 10)], { gp: { gen: 1 } });
  w('saltstair', 'The Salt Stair', 1, '3g', 'lux::2', 'Own two kinds of fine goods', 'inlet', [each('gold', 3, 'stores', 6)]);
  w('bigbell', 'The Bell Nobody Rings', 2, '4r', 'onefaith::3', 'Have three cities share one religion', 'river', [f.sprd(30), is('fai', 1, 'quiet')], { gp: { pro: 1 } });
  w('cliffroad', 'The Hanging Road', 2, '2p2g', 'own:hills:12', 'Own twelve hill tiles', 'under', [f.tc(1), f.mv(1, { is: 'road' })]);
  w('weavers', 'Weavers\' Steps', 2, '3g1c', 'rnat::2', 'Trade with two nations at once', 'between', [per('gold', 1, 'routes'), per('cul', 1, 'routes')], { gp: { mer: 1 } });
  w('locked', 'The Locked Garden', 2, '2c2f', 'tal:peace:3', 'Keep the peace for {30} turns', 'pretty', [f.am(1, { if: 'quiet' })], { sl: { relic: 1 } });
  w('causeway', 'Lantern Causeway', 2, '3g1c', 'dist:harbour:2', 'Have two Harbours', 'inlet', [f.dy('harbour', 'cul', 2)], { gp: { adm: 2 } });
  w('maproom', 'The Map Room', 3, '4s', 'pct::40', 'Chart two fifths of the world', 'by:academy', [each('sci', 1, 'chart', 20)], { gp: { adm: 1, sci: 1 } });
  w('kilns', 'The Hundred Kilns', 3, '5p', 'dist:works:2', 'Have two Works', 'pit', [f.pp('again', 15)], { gp: { eng: 2 } });
  w('papertheatre', 'The Paper Theatre', 3, '4c', 'works::3', 'Hold three masterworks', 'between', [each('cul', 2, 'lands', 5), on('guest', 'cul', 4)], { gp: { art: 1 }, sl: { art: 2 } });
  w('captains', 'Captains\' Rest', 3, '4g', 'farcity::1', 'Have a city across the water', 'shore', [f.mv(1, { dom: 's' }), is('gold', 4, 'far')], { gp: { adm: 2 } });
  w('slowclock', 'The Slow Clock', 4, '3s3c', 'tal:settled:4', 'Go {40} turns without changing a law', 'square', [each('sci', 3, 'settled', 6), each('cul', 3, 'settled', 6)], { gp: { sci: 1 } });
  w('greatstair', 'The Great Stair', 4, '4c2g', 'cityat:hill:3', 'Have three cities on hills', 'high', [is('prod', 4, 'high'), is('cul', 2, 'high')], { sl: { art: 2 } });
  w('smokehall', 'The Smoke House', 4, '6p', 'strat::3', 'Work three sources of materials', 'drab', [f.strat(1), f.pp('half', 12)], { gp: { eng: 2 } });
  w('openledger', 'The Open Ledger', 4, '6g', 'rnat::3', 'Trade with three nations at once', 'by:market', [each('gold', 5, 'partners', 6), each('sci', 3, 'partners', 6)], { gp: { mer: 2 } });
  w('glasshouse', 'Glasshouse Station', 5, '4g4p', 'own:road:24', 'Own 24 road tiles', 'road', [f.tr('any', 'gold', 1, { len: 1 }), per('prod', 1, 'road')], { gp: { eng: 1 } });
  w('standing', 'The Standing Ground', 5, '5c3g', 'happy::5', 'Have five cities in good spirits', 'by:fairground', [f.lo(3), f.dy('fairground', 'cul', 4)], { sl: { mus: 1 } });
  w('wiretree', 'The Wire Tree', 5, '4s4c', 'pow::3', 'Have power in three cities', 'high', [is('cul', 3, 'powered'), f.tour(10)], { gp: { mus: 1 } });
  w('mole', 'The Long Mole', 5, '4f4p', 'c:storm:3', 'Come through three disasters', 'open', [f.cy('prod', 3, { if: 'coastal' }), on('storm', 'prod', 15)]);
  w('winterschool', 'The Winter School', 6, '8s', 'bld:lab:2', 'Have two Research Halls', 'cold', [is('sci', 6, 'far')], { gp: { sci: 3 } });
  w('nightstation', 'The Night Station', 6, '8c', 'bld:broadcast:2', 'Have two Radio Houses', 'lonely', [f.tour(15), each('cul', 3, 'met', 8)], { gp: { mus: 3 }, sl: { mus: 2 } });
  w('borrowed', 'The Borrowed Island', 6, '6g4c', 'port:9:3', 'Have three coastal cities of size 9', 'open', [f.ho(2, { if: 'coastal' }), f.cy('gold', 4, { if: 'coastal' })]);
  w('ears', 'The Quiet Array', 7, '8s', 'sats::2', 'Have two satellites up', 'dry', [each('sci', 7, 'sats', 6)]);
  w('seeds', 'The Seed House', 7, '5f5s', 'own:woods:12', 'Own twelve forest or rainforest tiles', 'woods', [per('food', 1, 'wild'), per('sci', 1, 'wild')]);
  w('longtable', 'The Table Outside', 7, '6c6g', 'friends::2', 'Have two friends or allies', 'square', [each('cul', 6, 'friends', 6), f.fav(3)]);
  AJ.wonText = id => { const W = L[id]; return [W.cfx ? AJ.fxText(W.cfx, null, 1) : '', W.fx.length ? AJ.fxText(W.fx) : ''].filter(Boolean).join('. '); };
  Object.keys(L).forEach(id => { Object.defineProperty(L[id], 'text', { get: () => AJ.wonText(id) }); });

  // ---- the deed that opens it ----
  AJ.deedText = id => L[id].deed.t.replace(/\{(\d+)\}/g, (_, n) => Math.round(Math.max(4, n * Math.max(0.6, AJ.spd || 1))));
  AJ.deedN = function (G, p, id) { const d = L[id].deed; const C = AJ.citiesOf(G, p.id); let n = 0; if (d.k === 'tal') n = AJ.ntal(G, p, d.a); if (d.a === 'settled') { const w = Math.round(Math.max(4, 10 * Math.max(0.6, G.sp))); return [Math.min(d.n, n) * w, d.n * w]; } if (d.k === 'tal') void 0; else if (d.k === 'imp') { for (const c of C) for (const q of AJ.cityTiles(G, c)) if (G.tiles[q].i === d.a) n++; } else n = AJ.boostN(G, p, d); return [Math.min(d.n, Math.floor(n)), d.k === 'sea' ? AJ.boostNeed(G, d) : d.n]; };
  AJ.deedDone = function (G, p, id) { const o = p.open = p.open || {}; if (o[id]) return true; if (AJ.era(p) < L[id].era) return false; const [a, b] = AJ.deedN(G, p, id); if (a >= b) { o[id] = G.turn; return true; } return false; }; // once open, it stays open
  AJ.deedTurn = function (G, p) { if (!AJ.citiesOf(G, p.id).length) return; for (const id in L) if (!G.won[id] && !(p.open || {})[id] && AJ.deedDone(G, p, id)) AJ.note(G, p.id, 'wonder', AJ.deedText(id) + ': done. You may build ' + L[id].name, null, { ref: 'wonder:' + id }); };

  // ---- the ground it needs ----
  const land = t => !isW(t);
  const P = AJ.places = {
    lonely: ['Land with no district and no work beside it', (G, c, q, t, N) => land(t) && !N.some(n => n.d || n.i && n.i !== 'road')], bank: ['Beside a river, a lake or an oasis', (G, c, q, t, N) => land(t) && (!!t.rv || N.some(n => n.t === 'lake' || n.f === 'oasis'))],
    under: ['Beside a mountain, or between two hills', (G, c, q, t, N) => land(t) && (N.some(n => n.h === 2) || N.filter(n => n.h === 1).length >= 2)], fields: ['Beside two farms, paddocks or orchards', (G, c, q, t, N) => land(t) && N.filter(n => /^(farm|pasture|plantation)$/.test(n.i || '')).length >= 2],
    shore: ['Land on the coast', (G, c, q, t, N) => land(t) && N.some(n => n.t === 'coast')], dry: ['Land with no river and no water beside it', (G, c, q, t, N) => land(t) && !t.rv && !N.some(isW)], bend: ['Land with a river on two sides or more', (G, c, q, t) => { if (!land(t)) return false; let n = 0; for (let b = t.rv; b; b &= b - 1) n++; return n >= 2; }],
    square: ['Beside the Town Square', (G, c, q, t) => land(t) && AJ.dist(G, c.p, q) === 1], high: ['A hill with another hill beside it', (G, c, q, t, N) => t.h === 1 && N.some(n => n.h === 1)], woods: ['Beside two tiles of forest or rainforest', (G, c, q, t, N) => land(t) && N.filter(n => wood(n) && !n.d).length >= 2],
    inlet: ['Coast with land on two sides or more', (G, c, q, t, N) => t.t === 'coast' && !t.r && N.filter(land).length >= 2], river: ['Beside a river', (G, c, q, t) => land(t) && !!t.rv], between: ['Between two different districts', (G, c, q, t, N) => land(t) && new Set(N.filter(n => n.d && n.d.done && n.d.d).map(n => n.d.d)).size >= 2],
    pretty: ['Pretty land, with nothing drab near it', (G, c, q, t) => land(t) && AJ.appeal(G, q) >= AJ.PRETTY], pit: ['On a mine or a quarry, which it replaces', (G, c, q, t) => /^(mine|quarry)$/.test(t.i || '')], drab: ['Plain or drab land, where nobody goes for the view', (G, c, q, t) => land(t) && AJ.appeal(G, q) < AJ.PRETTY],
    road: ['On a road', (G, c, q, t) => land(t) && !!t.rd], open: ['Coast with water on three sides or more', (G, c, q, t, N) => t.t === 'coast' && !t.r && N.filter(isW).length >= 3], cold: ['Tundra, ice field or a hill', (G, c, q, t) => land(t) && (t.t === 'tundra' || t.t === 'snow' || t.h === 1)],
    by: ['', (G, c, q, t, N, a) => land(t) && N.some(n => n.d && n.d.d === a && n.d.done && n.c === c.id)]
  };
  AJ.whereText = w0 => { const [k, a] = w0.split(':'); return k === 'by' ? 'Beside this city\'s ' + D.dist[a].name : P[k][0]; };
  AJ.wonderOK = function (G, c, id, q) {
    const t = G.tiles[q], p = G.players[c.o], [k, a] = L[id].place.split(':'); if (t.c !== c.id || t.d || t.h === 2 || t.nw || t.gate || AJ.dist(G, c.p, q) > 3 || t.f === 'oasis' || t.f === 'ice' || t.f === 'reef') return false;
    if (t.r && k !== 'pit' && AJ.seesRes(p, t.r) && D.res[t.r].cls !== 'b') return false; if (t.f && D.feature[t.f].clear && !p.techs[D.feature[t.f].clear]) return false; if (AJ.enemyOn(G, q, p.id)) return false;
    return P[k][1](G, c, q, t, AJ.nbs(G, q).map(n => G.tiles[n]), a);
  };
  AJ.wonderSpots = (G, c, id) => AJ.within(G, c.p, 3).filter(q => AJ.wonderOK(G, c, id, q));
  AJ.canWonder = function (G, c, id) { const p = G.players[c.o]; if (p.kind !== 'major' || G.won[id] || !AJ.deedDone(G, p, id)) return false; for (const o of AJ.citiesOf(G, p.id)) if (o.q.some(i => i.k === 'w' && i.id === id) || o.pr['w:' + id] && o !== c && o.ws && o.ws[id] !== undefined) return false; return AJ.wonderSpots(G, c, id).length > 0; };

  // ---- courses and ruins ----
  AJ.course = (G, c, id) => Math.min(2, Math.floor(3 * (c.pr['w:' + id] || 0) / Math.max(1, AJ.itemCost(G, c, { k: 'w', id }))));
  AJ.coursesTurn = function (G, c) { for (const id in c.ws || {}) { const t = G.tiles[c.ws[id]], n = AJ.course(G, c, id); if (t.d && (t.d.st || 0) !== n) { t.d.st = n; AJ.dirtyC(c); AJ.ev(G, { k: 'tile', p: c.ws[id] }); if (n && G.players[c.o].id === G.human) AJ.note(G, c.o, 'good', L[id].name + ' in ' + c.name + ': course ' + n + ' of 3 is laid', c.ws[id]); } } };
  AJ.coursePay = function (G, c, give) { const part = (id, n) => { const y = {}; for (const k in L[id].y) if (L[id].y[k]) y[k] = Math.round(L[id].y[k] * n / 3 * 10) / 10; return y; }; for (const id in c.ws || {}) { const d = G.tiles[c.ws[id]].d; if (d && d.st) give(L[id].name + ', being built', part(id, d.st)); } for (const r of c.ruin || []) give(L[r.id].name + ', a ruin', part(r.id, r.n)); };
  AJ.loseWonder = function (G, c, id) { // someone else finished first
    const q = c.ws[id], t = G.tiles[q], n = AJ.course(G, c, id), inv = c.pr['w:' + id] || 0; delete c.ws[id]; delete c.pr['w:' + id]; c.q = c.q.filter(i => !(i.k === 'w' && i.id === id)); if (n) { (c.ruin = c.ruin || []).push({ id, p: q, n }); t.d = { w: id, done: 1, ru: n }; } else { t.d = null; c.ov += inv * 0.5; }
    AJ.ev(G, { k: 'tile', p: q }); AJ.note(G, c.o, 'bad', 'You lost the race for ' + L[id].name + '. ' + (n ? 'What you built stands as a ruin and still pays its part' : 'Half the work was saved'), c.p, { c: c.id }); AJ.dirty(G, c.o);
  };
})(globalThis.AJ = globalThis.AJ || {});
