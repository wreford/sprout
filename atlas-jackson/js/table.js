// Atlas Jackson: who runs the nation. Eight groups of people live in every nation and grow with what you build.
// A few of them sit at the table. Each brings its own gift and the only laws it will vote for. The first chair is the Head, and a custom says how the Head is chosen.
(function (AJ) {
  'use strict';
  const D = AJ.D, f = AJ.fx, long = (G, n) => Math.max(2, Math.round(n * Math.max(0.6, G.sp))), is = (y, n, t) => f.cy(y, n, { if: t }), on = (e, y, n) => ({ k: 'on', e, y, n });
  // each: what makes it strong, the two marks where it reaches level two and three, its gift for each level and the extra gift at level three
  D.grp = {
    house: { n: 'Households', ic: 'pop', col: '#b0602a', by: 'big cities', at: [6, 11], w: (G, p, c) => c.pop, one: l => [f.gr(4 * l)], top: [f.am(1)] },
    spear: { n: 'Spears', ic: 'gen', col: '#b3261e', by: 'troops and Garrisons', at: [2.2, 4], w: (G, p, c) => dist(c, 'garrison', 1, 0.7), all: (G, p) => AJ.unitsOf(G, p.id).filter(u => D.unit[u.t].mil).length, one: l => [f.pp('mil', 7 * l)], top: [f.cb(2)] },
    trade: { n: 'Traders', ic: 'gold', col: '#a67a00', by: 'Markets, Harbours and trade routes', at: [1.2, 2.8], w: (G, p, c) => dist(c, 'market') + dist(c, 'harbour'), all: (G, p) => G.routes.filter(r => r.o === p.id).length * 0.6, one: l => [f.tr('any', 'gold', l)], top: [f.tc(1)] },
    maker: { n: 'Makers', ic: 'prod', col: '#8a5a2b', by: 'Works, mines and quarries', at: [1.2, 2.8], w: (G, p, c) => dist(c, 'works') + AJ.cityTiles(G, c).filter(q => /^(mine|quarry)$/.test(G.tiles[q].i || '')).length * 0.3, one: l => [f.cp('prod', 2 * l)], top: [f.pp('dist', 10)] },
    faith: { n: 'The Faithful', ic: 'rel', col: '#6b5aa8', by: 'Sanctuaries and cities of your religion', at: [0.9, 2.2], w: (G, p, c) => dist(c, 'sanctuary') + (p.relId !== null && AJ.cityRel(G, c) === p.relId ? 0.4 : 0), one: l => [f.dy('sanctuary', 'fai', l)], top: [f.lo(1)] },
    book: { n: 'Scholars', ic: 'sci', col: '#1f6f9f', by: 'Academies and what stands in them', at: [0.9, 2.2], w: (G, p, c) => dist(c, 'academy'), one: l => [f.dy('academy', 'sci', l)], top: [on('spark', 'sci', 6)] },
    stage: { n: 'Performers', ic: 'cul', col: '#b0368a', by: 'Playhouses and masterworks', at: [0.9, 2.2], w: (G, p, c) => dist(c, 'playhouse') + c.gw.length * 0.25, one: l => [f.dy('playhouse', 'cul', l)], top: [f.tour(12)] },
    voice: { n: 'Envoys', ic: 'envoy', col: '#2e7d6b', by: 'friends, allies and free cities you lead', at: [2, 5], flat: 1, all: (G, p) => G.players.filter(m => m.kind === 'minor' && m.alive && m.suz === p.id).length + Object.values(p.rel).filter(r => r.ally || r.friend > G.turn).length * 1.5 + (AJ.citiesOf(G, p.id).some(c => AJ.hasD(c, 'envoyrow')) ? 1 : 0), one: l => [f.inf(l)], top: [f.fav(2)] }
  };
  D.grpN = Object.keys(D.grp); for (const g in D.grp) D.grp[g].id = g;
  function dist(c, d, a = 1, b = 0.5) { if (!AJ.hasD(c, d)) return 0; let n = a; for (const k in c.bl) if (c.bl[k] === 1 && D.bld[k].dist === d) n += b; return n; }

  // ---- how the table is led ---- each custom bends one rule of the table
  D.gov = {
    fire: { n: 'Around the fire', civic: 'fireside', t: 'Nobody left outside complains while you have four cities or fewer' },
    eldest: { n: 'The eldest speaks', civic: 'rule', t: 'The group that has sat longest is the Head. Long service counts after {20} turns, not {40}' },
    arm: { n: 'The strong arm', civic: 'rule', t: 'Laws change for free while you are at war, and Spears count one level higher' },
    turns: { n: 'Turn and turn about', civic: 'rule', t: 'The Head changes every {10} turns, in order. Each new Head brings gold, more for a higher level and a later era' },
    blood: { n: 'By birth', civic: 'crowned', t: 'The Head counts one level higher and holds one more law of any kind. It can change only on the turn an era begins' },
    purse: { n: 'The deepest purse', civic: 'fairs', t: 'A newcomer starts work at once, for gold' },
    oath: { n: 'By the book', civic: 'dissent', t: 'Laws are changed with faith at half the price, and The Faithful count one level higher' },
    ballot: { n: 'By ballot', civic: 'ballots', t: 'Nobody outside complains. Every {20} turns the strongest group outside takes the chair of the weakest one inside' },
    plan: { n: 'To a plan', civic: 'planned', fx: [f.cp('prod', 2, { per: 'settled' })] },
    iron: { n: 'One voice', civic: 'iron', t: 'One chair fewer, and every group at the table counts as level three' },
    open: { n: 'Open doors', civic: 'open', t: 'Groups outside still give half of their gift' },
    shares: { n: 'By shares', civic: 'platforms', t: '+1% gold for every level at the table' },
    sums: { n: 'By the numbers', civic: 'model', t: 'No group at the table counts below level two. +2% science for each filled chair' }
  };
  D.chairs = ['fireside', 'rule', 'crowned', 'ballots', 'open']; // the ideas that bring chairs: two with the first, one with each after
  AJ.govText = (G, k) => D.gov[k].fx ? AJ.fxText(D.gov[k].fx) : D.gov[k].t.replace(/\{(\d+)\}/g, (_, n) => Math.max(2, Math.round(n * Math.max(0.6, AJ.spd || 1))));

  // ---- rooms in the Capitol ---- one for each group. A room is open while its group is at the table
  D.room = {
    r_house: { n: 'Long Kitchen', g: 'house', fx: [is('food', 2, 'small'), f.am(1, { if: 'young' })] }, r_spear: { n: 'Roll Call Room', g: 'spear', fx: [f.flag('homefree')], t: 'Units cost nothing to keep inside your own land' },
    r_trade: { n: 'Counting Room', g: 'trade', fx: [{ k: 'ny', y: 'gold', n: 3, c: 'partners' }, f.tr('dom', 'food', 1)] }, r_maker: { n: 'Pattern Shop', g: 'maker', fx: [f.pp('half', 12), f.pp('space', 12)] },
    r_faith: { n: 'Side Chapel', g: 'faith', fx: [is('fai', 2, 'quiet'), f.lo(1, { if: 'quiet' })] }, r_book: { n: 'Letter Room', g: 'book', fx: [{ k: 'ny', y: 'sci', n: 5, c: 'met' }] },
    r_stage: { n: 'Rehearsal Room', g: 'stage', fx: [f.cy('cul', 1, { per: 'gw' }), f.tour(8)] }, r_voice: { n: 'Guest Wing', g: 'voice', fx: [f.inf(2, { c: 'friends' }), f.fav(1, { c: 'friends' })] }
  };
  for (const k in D.room) { const R = D.room[k], B = D.bld[k]; B.name = R.n; B.grp = R.g; B.note = ''; }

  // ---------- strength ----------
  AJ.countGroups = function (G, p, n) { // called with the other tallies at the start of a turn
    const C = AJ.citiesOf(G, p.id), k = Math.max(3, C.length); for (const g in D.grp) { const X = D.grp[g]; let s = X.w ? AJ.sum(C, c => X.w(G, p, c)) / (g === 'house' ? Math.max(1, C.length) : k) : 0; if (X.all) s += X.all(G, p) / (X.flat ? 1 : k); n['g_' + g] = s >= X.at[1] ? 3 : s >= X.at[0] ? 2 : 1; n['s_' + g] = Math.round(s * 10) / 10; }
  };
  const working = (G, s) => !!s && !!s.g && s.t <= G.turn;
  AJ.seatOf = (p, g) => (p.seat || []).findIndex(s => s.g === g);
  AJ.grpLv = function (G, p, g) { let l = AJ.ntal(G, p, 'g_' + g) || 1; const i = AJ.seatOf(p, g), K = p.gov; if (i >= 0) { if (K === 'iron') return 3; if (G.turn - p.seat[i].s >= long(G, K === 'eldest' ? 20 : 40)) l++; if (K === 'blood' && i === 0) l++; if (K === 'arm' && g === 'spear' || K === 'oath' && g === 'faith') l++; if (K === 'sums') l = Math.max(2, l); } return Math.min(3, l); };
  AJ.grpFx = (g, l) => D.grp[g].one(l).concat(l >= 3 ? D.grp[g].top : []);
  AJ.tableFx = function (G, p) { // everything the table gives, as [effects, name]
    const r = []; if (!p.gov || !p.seat) return r; let sum = 0, n = 0; for (const s of p.seat) if (working(G, s)) { const l = AJ.grpLv(G, p, s.g); sum += l; n++; r.push([AJ.grpFx(s.g, l), D.grp[s.g].n]); } const K = D.gov[p.gov]; if (K.fx) r.push([K.fx, K.n]);
    if (p.gov === 'open') for (const g of D.grpN) if (AJ.seatOf(p, g) < 0) r.push([D.grp[g].one(AJ.grpLv(G, p, g)).map(e => Object.assign({}, e, { n: e.n / 2 })), K.n]); if (p.gov === 'shares') r.push([[f.cp('gold', sum)], K.n]); if (p.gov === 'sums') r.push([[f.cp('sci', 2 * n)], K.n]);
    for (const c of AJ.citiesOf(G, p.id)) for (const k in D.room) if (c.bl[k] === 1 && working(G, p.seat[AJ.seatOf(p, D.room[k].g)])) r.push([D.room[k].fx, D.room[k].n]); return r;
  };
  AJ.roomMax = p => Math.max(0, (p.seat || []).length - 2);
  AJ.roomN = (G, p) => AJ.sum(AJ.citiesOf(G, p.id), c => Object.keys(D.room).filter(k => c.bl[k] === 1).length);

  // ---------- chairs ----------
  AJ.chairN = function (G, p) { if (!p.gov) return 0; let n = 1; for (const k of D.chairs) if (p.civics[k]) n++; if (p.gov === 'iron') n--; return Math.max(2, n); };
  AJ.fitTable = function (G, p) { // the right number of chairs, and the guest chair some nations keep
    if (!p.gov) return; const N = p.nation && D.nation[p.nation].guest, n = AJ.chairN(G, p) + (N ? 1 : 0); p.seat = p.seat || []; while (p.seat.length > n) { const i = p.seat.map((s, j) => j).filter(j => !(N && p.seat[j].g === N) && j > 0).pop(); p.seat.splice(i, 1); } while (p.seat.length < n) p.seat.push({ g: null, t: 0, s: G.turn });
    if (N && AJ.seatOf(p, N) < 0) { const i = p.seat.findIndex(s => !s.g); if (i >= 0) p.seat[i] = { g: N, t: G.turn, s: G.turn }; }
  };
  AJ.headFree = (G, p) => p.gov === 'eldest' || p.gov === 'turns' ? false : p.gov === 'blood' ? G.turn - G.eraT <= 1 || !(p.seat[0] || {}).g : G.turn - (p.headT || -99) >= long(G, 10);
  AJ.hurryCost = (G, p) => Math.round((60 + 45 * AJ.era(p)) * G.sp / 5) * 5;
  AJ.canSit = (G, p, i, g) => !!(p.seat && p.seat[i] && D.grp[g] && AJ.seatOf(p, g) < 0 && !(i === 0 && p.seat[0].g && !AJ.headFree(G, p)) && !(p.nation && D.nation[p.nation].guest === p.seat[i].g && p.seat[i].g));
  AJ.sit = function (G, p, i, g) { // a new group takes a chair. The one that leaves is sore about it for a while
    if (!AJ.canSit(G, p, i, g)) return false; const s = p.seat[i], out = s.g; p.sulk = p.sulk || {}; let t = G.turn; if (out) { p.sulk[out] = G.turn + long(G, 10); t += long(G, 4); if (p.gov === 'purse' && p.gold >= AJ.hurryCost(G, p) && !(p.ai && p.gold < 2 * AJ.hurryCost(G, p))) { p.gold -= AJ.hurryCost(G, p); t = G.turn; } if (i === 0) p.headT = G.turn; }
    p.seat[i] = { g, t, s: Math.max(t, G.turn) }; p.freeSwap = 1; AJ.dirty(G, p.id); AJ.syncPolicies(G, p); return true;
  };
  AJ.makeHead = function (G, p, i) { if (!p.seat[i] || !p.seat[i].g || i === 0 || !AJ.headFree(G, p)) return false; [p.seat[0], p.seat[i]] = [p.seat[i], p.seat[0]]; p.headT = G.turn; AJ.dirty(G, p.id); AJ.syncPolicies(G, p); return true; };
  AJ.sore = function (G, p) { // groups outside that complain, two at most
    if (!p.gov || !p.seat || p.age === 'dark' || p.gov === 'ballot' || p.gov === 'fire' && AJ.citiesOf(G, p.id).length <= 4) return []; return D.grpN.filter(g => AJ.seatOf(p, g) < 0 && ((p.sulk || {})[g] > G.turn || AJ.grpLv(G, p, g) >= 3)).slice(0, 2);
  };
  AJ.setGov = function (G, p, g) {
    if (!D.gov[g] || !p.civics[D.gov[g].civic] || p.gov === g) return false; const first = !p.gov; if (!first && G.turn - (p.govT || -99) < long(G, 15)) return false; p.gov = g; p.govT = G.turn; p.newGov = 0; p.freeSwap = 1; p.headT = -99; AJ.fitTable(G, p); AJ.dirty(G, p.id); AJ.syncPolicies(G, p); if (!first) AJ.moment(G, p, 1, 'A new custom at the table: ' + D.gov[g].n, null, 'gov' + g); return true;
  };
  AJ.tableTurn = function (G, p) {
    if (p.kind !== 'major') return; if (!p.gov && p.civics.fireside) { AJ.setGov(G, p, 'fire'); } if (!p.gov) return; AJ.fitTable(G, p); const L = p.seat, full = L.filter(s => s.g);
    if (p.gov === 'eldest' && full.length) { const o = AJ.maxBy(L, s => s.g ? G.turn - s.s : -1), i = L.indexOf(o); if (i > 0) { [L[0], L[i]] = [L[i], L[0]]; AJ.dirty(G, p.id); } }
    if (p.gov === 'turns' && full.length > 1 && G.turn - p.govT > 0 && (G.turn - p.govT) % long(G, 10) === 0) { L.push(L.shift()); while (!L[0].g) L.push(L.shift()); const n = Math.round(12 * AJ.grpLv(G, p, L[0].g) * (AJ.era(p) + 1) * Math.max(0.6, G.sp)); p.gold += n; AJ.note(G, p.id, 'good', D.grp[L[0].g].n + ' now lead the table and bring ' + n + ' gold', null); AJ.dirty(G, p.id); }
    if (p.gov === 'ballot' && G.turn - p.govT > 0 && (G.turn - p.govT) % long(G, 20) === 0) { const st = g => AJ.grpLv(G, p, g) * 10 + AJ.ntal(G, p, 's_' + g) / D.grp[g].at[1], N = p.nation && D.nation[p.nation].guest, out = AJ.maxBy(D.grpN.filter(g => AJ.seatOf(p, g) < 0), st), lo = full.filter(s => s.g !== N).sort((a, b) => st(a.g) - st(b.g))[0]; if (out && lo && st(out) > st(lo.g)) { const i = L.indexOf(lo), was = lo.g; L[i] = { g: out, t: G.turn, s: G.turn }; AJ.note(G, p.id, 'gov', D.grp[out].n + ' have voted ' + D.grp[was].n + ' out of a chair', null, { gov: 1 }); } }
    AJ.dirty(G, p.id); AJ.syncPolicies(G, p);
  };

  // ---------- laws ---------- a law belongs to a group. Each chair holds one law of its group, two at level three, and the Head holds one of any kind
  AJ.slotList = function (G, p) { const r = []; if (!p.gov || !p.seat) return r; for (const s of p.seat) if (working(G, s)) for (let i = AJ.grpLv(G, p, s.g) >= 3 ? 2 : 1; i > 0; i--) r.push(s.g); let n = working(G, p.seat[0]) ? 1 + (p.gov === 'blood' ? 1 : 0) : 0; const A = AJ.bag(G, p).slot; if (A) for (const e of A) n += e.n; if (p.age === 'golden' && n) n++; while (n-- > 0) r.push('any'); return r; };
  AJ.polOK = (G, p, id) => { const P = D.policy[id]; if (P.dark) return p.age === 'dark' && G.eraN >= P.dark[0] && G.eraN <= P.dark[1]; return !!p.civics[P.civic] && !(P.ob && p.civics[P.ob]); };
  AJ.syncPolicies = function (G, p) { if (!p || p.kind !== 'major' || !p.gov) return; const L = AJ.slotList(G, p), old = p.pol.filter(s => s.id && AJ.polOK(G, p, s.id)); const N = L.map(s => ({ s, id: null })); for (const o of old.filter(o => o.s === 'any').concat(old.filter(o => o.s !== 'any'))) { const P = D.policy[o.id], z = (o.s === 'any' ? N.find(x => !x.id && x.s === 'any') : null) || N.find(x => !x.id && x.s === P.s) || N.find(x => !x.id && x.s === 'any'); if (z) z.id = o.id; } const a = JSON.stringify(p.pol), b = JSON.stringify(N); if (a !== b) { p.pol = N; AJ.dirty(G, p.id); } };
  AJ.swapCur = p => p.gov === 'oath' ? 'faith' : 'gold';
  AJ.swapCost = (G, p) => p.freeSwap || p.gov === 'arm' && AJ.ntal(G, p, 'wars') > 0 ? 0 : Math.round((20 + 30 * AJ.era(p)) * (p.gov === 'oath' ? 0.5 : 1) * G.sp / 5) * 5;
  AJ.setPols = function (G, p, ids) { // full layout, one id or null for each place
    const c = AJ.swapCost(G, p), cur = AJ.swapCur(p), L = p.pol; if (ids.length !== L.length) return false; const seen = {}; for (let i = 0; i < ids.length; i++) { const id = ids[i]; if (!id) continue; const P = D.policy[id]; if (!P || seen[id] || !AJ.polOK(G, p, id)) return false; seen[id] = 1; if (P.s !== L[i].s && L[i].s !== 'any') return false; } if (JSON.stringify(ids) === JSON.stringify(L.map(x => x.id))) return true; if (p[cur] < c) return false; p[cur] -= c; p.freeSwap = 0; p.polT = G.turn; p.pol = L.map((x, i) => ({ s: x.s, id: ids[i] || null })); AJ.dirty(G, p.id); AJ.syncPolicies(G, p); return true; };

  // ---------- choosing for a nation ----------
  const AIM = { domination: ['spear', 'maker'], science: ['book', 'maker'], culture: ['stage', 'trade'], religion: ['faith', 'house'], diplomacy: ['voice', 'trade'] };
  AJ.grpVal = function (G, p, g) { const l = AJ.grpLv(G, p, g); let v = 3 * l; for (const e of AJ.grpFx(g, l)) v += AJ.fxVal(G, p, e); const laws = Object.keys(D.policy).filter(k => D.policy[k].s === g && AJ.polOK(G, p, k)).map(k => AJ.polVal(G, p, k)).sort((a, b) => b - a); for (let i = 0; i < (l >= 3 ? 2 : 1); i++) v += Math.max(0, laws[i] || 0); const A = AIM[p.goal] || []; if (g === A[0]) v += 5; if (g === A[1]) v += 3; if (g === 'spear' && (p.atw || p.plan)) v += 5; if (l >= 3) v += 2; return v; };
  AJ.bestSeats = (G, p) => D.grpN.map(g => [g, AJ.grpVal(G, p, g)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  AJ.fillSeats = function (G, p) { if (!p.seat) return false; let did = false; for (let i = 0; i < p.seat.length; i++) if (!p.seat[i].g) { const g = AJ.bestSeats(G, p).find(x => AJ.canSit(G, p, i, x)); if (g) did = AJ.sit(G, p, i, g) || did; } return did; };
  AJ.aiTable = function (G, p) {
    if (!p.gov) return; AJ.fillSeats(G, p);
    if ((p.newGov || G.turn % 40 === p.id * 3 % 40) && G.turn - (p.govT || 0) > long(G, 15)) { const n = AJ.citiesOf(G, p.id).length, sum = AJ.sum(p.seat.filter(s => s.g), s => AJ.grpLv(G, p, s.g)), w = p.atw || p.plan, sore = D.grpN.filter(g => AJ.seatOf(p, g) < 0 && AJ.grpLv(G, p, g) >= 3).length; const V = { fire: n <= 4 ? 4 : 0, eldest: 4, arm: w ? 7 : 1, turns: 4 + sum / 3, blood: 7, purse: 3, oath: p.goal === 'religion' ? 10 : 3, ballot: 4 + 4 * Math.min(2, sore), plan: 6 + AJ.ntal(G, p, 'settled'), iron: 3 * p.seat.length - sum - 1 + (w ? 5 : 0), open: 8 + p.seat.length, shares: 4 + sum / 2, sums: p.goal === 'science' ? 16 : 10 }; const b = AJ.maxBy(Object.keys(D.gov).filter(k => p.civics[D.gov[k].civic]), k => V[k] + (k === p.gov ? 2 : 0)); if (b && b !== p.gov) { AJ.setGov(G, p, b); AJ.fillSeats(G, p); } p.newGov = 0; }
    if (G.turn % 16 === p.id % 16) { const B = AJ.bestSeats(G, p), N = p.nation && D.nation[p.nation].guest, i = AJ.maxBy(p.seat.map((s, j) => j).filter(j => p.seat[j].g && p.seat[j].g !== N && (j || AJ.headFree(G, p))), j => B.indexOf(p.seat[j].g)), out = B.find(g => AJ.seatOf(p, g) < 0); if (i !== undefined && i !== null && out && AJ.grpVal(G, p, out) > AJ.grpVal(G, p, p.seat[i].g) * 1.25 + 4) AJ.sit(G, p, i, out); }
  };
})(globalThis.AJ = globalThis.AJ || {});
