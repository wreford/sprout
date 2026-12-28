// Atlas Jackson: notable people. They are on the road, a handful at a time, and each wants three things of a home.
// Every nation that offers one of them pulls that person a little each turn, and more for two or three. Whoever they have heard enough from, they join.
(function (AJ) {
  'use strict';
  const D = AJ.D, T0 = AJ.T0; const T = s => s.replace(/\{(\d+)\}/g, (_, n) => Math.round(Math.max(4, n * Math.max(0.6, AJ.spd || 1))));
  const C = (G, p) => AJ.citiesOf(G, p.id), some = (G, p, g) => C(G, p).filter(g).length, tal = k => (G, p) => AJ.ntal(G, p, k), bo = (k, a) => (G, p) => AJ.boostN(G, p, { k, a, n: 1 }), top = k => (G, p) => Math.max(0, ...C(G, p).map(c => AJ.ctal(G, c, k)));
  const up = (...L) => e => L[Math.min(L.length - 1, e)];
  // v: what the nation has. n(era): how much of it they want. t: said in a few words. of: the callings that ask for it, or anybody
  D.want = {
    barracks: { t: '# Garrison|# Garrisons', of: ['gen'], v: bo('dist', 'garrison'), n: up(1, 1, 1, 2, 2, 3) }, troops: { t: '# units at full health', of: ['gen'], v: bo('fit'), n: up(3, 4, 5, 6, 7, 8) }, vets: { t: 'A unit of level three|# units of level three', of: ['gen'], v: tal('old'), n: up(1, 1, 1, 2, 2, 3) },
    port: { t: 'A Harbour|# Harbours', of: ['adm'], v: bo('dist', 'harbour'), n: up(1, 1, 1, 2, 2) }, ships: { t: 'A ship|# ships', of: ['adm'], v: bo('ships'), n: up(1, 1, 2, 3, 3, 4) }, coast: { t: 'A house by the water', of: ['adm', 'wri', 'art'], v: top('sea'), n: () => 2 },
    works: { t: 'A Works|# Works', of: ['eng'], v: bo('dist', 'works'), n: up(1, 1, 1, 2, 2, 3) }, building: { t: 'A wonder going up, or one to look at', of: ['eng', 'art'], v: (G, p) => some(G, p, c => c.wo.length || c.q[0] && c.q[0].k === 'w'), n: () => 1 }, paved: { t: 'Good roads around the cities', of: ['eng', 'mer'], v: tal('roads'), n: up(1, 1, 1, 2, 2, 3) },
    stalls: { t: 'A Market|# Markets', of: ['mer'], v: bo('dist', 'market'), n: up(1, 1, 1, 2, 2, 3) }, partners: { t: 'Caravans to another nation|Caravans to # other nations', of: ['mer'], v: tal('partners'), n: up(1, 1, 1, 2, 2) }, purse: { t: '# gold in the treasury', of: ['mer', 'mus'], v: (G, p) => Math.floor(p.gold), n: e => 80 + 60 * e },
    altar: { t: 'A Sanctuary', of: ['pro'], v: bo('dist', 'sanctuary'), n: () => 1 }, wild: { t: 'Woods nobody has cut, near a city', of: ['pro', 'wri'], v: top('wild'), n: up(1, 1, 2) }, creed: { t: 'A folk belief', of: ['pro'], v: (G, p) => p.panth ? 1 : 0, n: () => 1 },
    desk: { t: 'An Academy|# Academies', of: ['sci'], v: bo('dist', 'academy'), n: up(1, 1, 1, 2, 2, 3) }, sky: { t: 'A city on a hill', of: ['sci', 'pro'], v: (G, p) => some(G, p, c => AJ.ctal(G, c, 'high')), n: () => 1 }, kinds: { t: 'A city with many kinds of country around it', of: ['sci'], v: top('kinds'), n: () => 2 },
    stage: { t: 'A Playhouse|# Playhouses', of: ['wri', 'art', 'mus'], v: bo('dist', 'playhouse'), n: up(1, 1, 1, 2, 2, 3) }, shown: { t: 'A masterwork on show|# masterworks on show', of: ['wri', 'art', 'mus'], v: tal('works'), n: up(1, 1, 1, 2, 4, 6) }, view: { t: 'A city in pretty country', of: ['art', 'mus'], v: top('scen'), n: up(1, 1, 1, 2) },
    calm: { t: '{20} turns of peace', v: tal('peace'), n: () => 2 }, same: { t: 'The same laws for {20} turns', v: tal('settled'), n: () => 2 }, friend: { t: 'A friend among the nations', v: tal('friends'), n: () => 1 }, guests: { t: 'Foreign caravans coming in', v: tal('guests'), n: up(1, 1, 1, 2, 2) },
    glad: { t: 'Two cities in good spirits|# cities in good spirits', v: bo('happy'), n: up(1, 1, 2, 2, 3, 3) }, big: { t: 'A city of # people', v: (G, p) => Math.max(0, ...C(G, p).map(c => c.pop)), n: e => 5 + 2 * e }, room: { t: 'A city with three empty rooms', v: top('room'), n: () => 3 }, mark: { t: 'A landmark close to a city', v: (G, p) => some(G, p, c => AJ.ctal(G, c, 'mark')), n: () => 1 },
    mixed: { t: 'Two religions side by side', v: tal('faiths'), n: () => 2 }, young: { t: 'A city younger than {30} turns', v: tal('young'), n: () => 1 }, others: { t: 'Another notable person there already', v: (G, p) => p.cnt.gpany || 0, n: () => 1 }, cat: { t: 'The city where the cat sleeps', v: (G, p) => some(G, p, c => G.jcat === c.id), n: () => 1 }, loyal: { t: 'A fully loyal city|# fully loyal cities', v: tal('calm'), n: up(1, 1, 2, 2, 3) }
  };
  for (const k in D.want) { const W = D.want[k]; const a = W.t.split('|'); W.t1 = a[0]; W.tn = a[1] || a[0]; }
  AJ.wantText = w => { const W = D.want[w.k]; return T((w.n === 1 ? W.t1 : W.tn).replace('#', w.n === 1 && /^#/.test(W.t1) ? 'One' : w.n)); };
  AJ.wantMet = (G, p, w) => D.want[w.k].v(G, p) >= w.n; AJ.wantsMet = (G, p, x) => x.w.filter(w => AJ.wantMet(G, p, w)).length;
  const FIT = Object.keys(D.want).filter(k => !D.want[k].of), ASK = [0, 3, 7, 12];
  AJ.roadN = G => 5 + Math.floor(AJ.majors(G).length / 3);
  AJ.folkE = [60, 90, 160, 270, 400, 560, 740, 920]; AJ.lateGP = G => { let n = 0; for (const id in G.gpDone) if (D.great[id] && D.great[id].era === 7) n++; return n; };
  AJ.folkNeed = (G, id) => { const g = D.great[id]; return Math.round((g.cls === 'pro' ? 200 : AJ.folkE[g.era] * (g.era === 7 ? 1 + 0.06 * AJ.lateGP(G) : 1)) * Math.max(0.6, G.sp)); };
  AJ.onRoad = (G, id) => (G.road || []).find(x => x.id === id);
  const late = (G, x) => G.turn - x.t >= T0(G, 70);
  const faithRoom = G => G.relig.length + G.players.filter(p => p.prophet).length < AJ.maxRel(G) || AJ.majors(G).some(p => AJ.flag(G, p, 'prophet') && AJ.canProphet(G, p));
  AJ.joins = (G, p, id) => D.great[id].cls !== 'pro' || AJ.canProphet(G, p); // a second Visionary is no use to anybody
  // someone new sets out: of the time, and of a calling the road is short of
  AJ.setOut = function (G, id) {
    if (!id) { const on = {}; for (const x of G.road) on[D.great[x.id].cls] = (on[D.great[x.id].cls] || 0) + 1; const e = G.eraN, L = Object.keys(D.great).filter(k => { const g = D.great[k]; if (G.gpDone[k] !== undefined || AJ.onRoad(G, k) || (G.gone || {})[k]) return false; return g.cls === 'pro' ? !on.pro && faithRoom(G) : g.era <= e + 1 && g.era >= e - 1; }); if (!L.length) return null; const min = Math.min(...L.map(k => on[D.great[k].cls] || 0)); id = AJ.pick(G, L.filter(k => (on[D.great[k].cls] || 0) === min && (D.great[k].cls === 'pro' || !L.some(z => D.great[z].cls === 'pro')))); }
    const g = D.great[id], own = AJ.shuffle(G, Object.keys(D.want).filter(k => D.want[k].of && D.want[k].of.includes(g.cls))), any = AJ.shuffle(G, FIT.slice()); const w = [own[0], own[1], any[0]].map(k => ({ k, n: D.want[k].n(g.era) })); const x = { id, t: G.turn, w, pl: {}, in: {} };
    for (const p of AJ.majors(G)) if (p.gpp[g.cls] > 0) { x.pl[p.id] = Math.min(AJ.folkNeed(G, id) * 0.6, p.gpp[g.cls]); p.gpp[g.cls] = 0; } G.road.push(x); return x;
  };
  AJ.initGreats = function (G) { G.road = []; G.gone = {}; for (let i = AJ.roadN(G); i > 0; i--) AJ.setOut(G); };
  AJ.roadTurn = function (G) { // the world's part: people give up waiting, and others set out
    if (!G.road) AJ.initGreats(G); for (const x of G.road.slice()) { const g = D.great[x.id], best = Math.max(0, ...Object.values(x.pl)); if (g.cls === 'pro' ? !faithRoom(G) : late(G, x) && best < AJ.folkNeed(G, x.id) * 0.5 || g.era < G.eraN - 2) { G.road = G.road.filter(z => z !== x); if (g.cls !== 'pro') G.gone[x.id] = 1; for (const i in x.pl) G.players[i].gpp[g.cls] = (G.players[i].gpp[g.cls] || 0) + x.pl[i] / 2; } }
    for (let i = 0; i < 2 && G.road.length < AJ.roadN(G); i++) AJ.setOut(G);
  };
  // what your own schools, stages and yards add to the pull, by calling
  AJ.gppTurn = function (G, p) { const r = {}; const add = (g, m = 1) => { for (const k in g) if (k !== 'any') r[k] = (r[k] || 0) + g[k] * m; }; const A = AJ.bag(G, p).gp || []; for (const c of C(G, p)) { for (const x of c.ds) if (x.done && !x.pl) add(D.dist[x.d].gp); for (const b in c.bl) if (c.bl[b] === 1) add(D.bld[b].gp); for (const w of c.wo) add(D.wonder[w.id].gp); for (const e of A) if ((e.hasd || e.hasb) && AJ.cond(G, p, c, e)) add({ [e.g]: e.n }); } for (const e of A) if (!e.hasd && !e.hasb) add({ [e.g]: e.n }); for (const k in r) r[k] *= 1 + AJ.ps(G, p, 'gpp', e => e.g === 'any' || e.g === k) / 100; return r; };
  AJ.pullOn = function (G, p, x, r) { const c = D.great[x.id].cls, m = AJ.wantsMet(G, p, x); if (!m || !AJ.joins(G, p, x.id)) return 0; return AJ.r1(ASK[m] * (1 + 0.25 * D.great[x.id].era) + ((r || AJ.gppTurn(G, p))[c] || 0)); };
  AJ.hearOf = function (G, p, c, n) { const L = (G.road || []).filter(x => D.great[x.id].cls === c && AJ.joins(G, p, x.id)); if (!L.length) { p.gpp[c] = (p.gpp[c] || 0) + n; return; } for (const x of L) x.pl[p.id] = AJ.r1((x.pl[p.id] || 0) + n / L.length); }; // a project makes you talked about
  AJ.inviteCost = (G, p, id) => Math.round((AJ.folkNeed(G, id) * 1.2 + 25) * (1 + ((AJ.onRoad(G, id) || { in: {} }).in[p.id] || 0)) / 5) * 5; // each letter costs more than the last
  AJ.canInvite = (G, p, id) => { const x = AJ.onRoad(G, id); return !!(x && AJ.joins(G, p, id) && AJ.wantsMet(G, p, x) > 0 && p.gold >= AJ.inviteCost(G, p, id)); };
  AJ.invite = function (G, p, id) { if (!AJ.canInvite(G, p, id)) return false; const x = AJ.onRoad(G, id); p.gold -= AJ.inviteCost(G, p, id); x.in[p.id] = (x.in[p.id] || 0) + 1; x.pl[p.id] = AJ.r1((x.pl[p.id] || 0) + AJ.folkNeed(G, id) * 0.35); if (x.pl[p.id] >= AJ.folkNeed(G, id)) AJ.moveIn(G, p, x); return true; };
  AJ.moveIn = function (G, p, x) {
    const id = x.id, g = D.great[id], c = g.cls; if (!AJ.joins(G, p, id)) return false; G.road = G.road.filter(z => z !== x); G.gpDone[id] = p.id; for (const i in x.pl) if (+i !== p.id) { const o = G.players[i]; o.gpp[c] = (o.gpp[c] || 0) + x.pl[i] / 2; }
    if (c === 'pro') p.prophet = 1; else (p.gpq = p.gpq || []).push(id); p.cnt['gp_' + c] = (p.cnt['gp_' + c] || 0) + 1; p.cnt.gpany = (p.cnt.gpany || 0) + 1; if (g.era >= 5) p.cnt['gpe_' + c] = 5; if (AJ.flag(G, p, 'sciGift') && c === 'sci') AJ.research(G, p, 't', 110 * (1 + g.era) * G.sp);
    AJ.note(G, p.id, 'gp', g.name + (c === 'pro' ? ' has come. You can found a religion' : ' has settled with you'), null, { gp: id }); for (const o of AJ.majors(G)) if (o !== p) AJ.note(G, o.id, 'gpo', g.name + ' has settled in ' + (o.met[p.id] ? p.name : 'a distant nation')); AJ.moment(G, p, 1, g.name + ' arrives', null, 'gp' + c); AJ.ev(G, { k: 'gp', o: p.id, id }); return id;
  };
  AJ.gpTurn = function (G, p) { if (!C(G, p).length) return; const r = AJ.gppTurn(G, p); for (const x of (G.road || []).slice()) { const n = AJ.pullOn(G, p, x, r); if (n) x.pl[p.id] = AJ.r1((x.pl[p.id] || 0) + n); if ((x.pl[p.id] || 0) >= AJ.folkNeed(G, x.id) && AJ.wantsMet(G, p, x)) AJ.moveIn(G, p, x); } };
})(globalThis.AJ = globalThis.AJ || {});
