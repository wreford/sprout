// Atlas Jackson herself: a time traveller with a pack and a wrist device that holds a few charges. Rules only, no screen.
(function (AJ) {
  'use strict';
  const D = AJ.D, U = u => D.unit[u.t];
  // what her device can do: name, charges, icon, words
  D.gadget = {
    look: { n: 'Look far', c: 1, i: 'eye', t: 'Shows everything within five tiles, over hills and woods' },
    know: { n: 'Remember', c: 2, i: 'book', t: 'She has seen how this turns out. A quarter of your current discovery, at once' },
    mend: { n: 'Mend', c: 1, i: 'heal', t: 'Your units beside her regain 40 health, and wrecked land around her is put right' }
  };
  AJ.HERO = { max: 6, rest: 5, share: 1 / 4, heal: 40, see: 5 };
  AJ.heroOf = (G, p) => p && p.hero ? G.units[p.hero.u] || null : null;
  AJ.addHero = function (G, p, at) { // she walks with one people from the first turn
    if (!p || p.hero || !G.opt || G.opt.hero === 0) return null; const c = G.cities[p.cap], f = AJ.unitsOf(G, p.id)[0], q = at !== undefined ? at : c ? c.p : f ? f.p : null; if (q === null) return null;
    const u = AJ.spawn(G, 'atlas', p.id, q); if (!u) return null; p.hero = { u: u.id, ch: AJ.HERO.max, max: AJ.HERO.max, rest: 0 }; return u; };
  AJ.heroCharge = function (G, p, n, why) { const h = p.hero; if (!h || !AJ.heroOf(G, p) || h.ch >= h.max) return; h.ch = Math.min(h.max, h.ch + n); if (why) AJ.note(G, p.id, 'hero', 'Atlas: ' + why + '. ' + h.ch + ' of ' + h.max + ' charges', null, { u: h.u }); };
  // beaten or caught, she slips away home and needs a rest. True if she did
  AJ.heroDown = function (G, u) {
    const p = G.players[u.o], h = p.hero; if (!h || !p.alive) return false; const C = AJ.citiesOf(G, p.id); if (!C.length && !AJ.unitsOf(G, p.id).some(x => x.t === 'settler')) return false; const to = G.cities[p.cap] ? G.cities[p.cap].p : C.length ? C[0].p : AJ.unitsOf(G, p.id).find(x => x.t === 'settler').p;
    const a = u.p, q = AJ.within(G, to, 5).find(z => z !== a && AJ.canEnter(G, u, z, true) && !AJ.isW(G.tiles[z]) && AJ.stopOK(G, u, z) || (z === to && G.cities[p.cap] && z !== a && AJ.stopOK(G, u, z))); if (q === undefined) return false;
    AJ.put(G, u, q); u.hp = 100; u.mv = 0; u.dest = null; u.sl = null; h.rest = Math.max(3, Math.round(AJ.HERO.rest * Math.max(0.7, G.sp))); p._vd = 1; AJ.ev(G, { k: 'home', u: u.id, p: q, a }); AJ.note(G, p.id, 'bad', 'Atlas had to jump home. She needs ' + h.rest + ' turns to recover', q, { u: u.id }); return true; };
  AJ.heroTurn = function (G, p) { const h = p.hero, u = AJ.heroOf(G, p); if (u && !h.rest && AJ.flag(G, p, 'winterq')) { const t = G.tiles[u.p]; if (t.d && t.d.d === 'center' && t.o === p.id) { h.wq = (h.wq || 0) + 1; if (h.wq >= 6) { h.wq = 0; AJ.heroCharge(G, p, 1, 'a quiet week indoors'); } } } if (!u || !h.rest) return; h.rest--; if (h.rest) u.mv = 0; else AJ.note(G, p.id, 'hero', 'Atlas is back on her feet', u.p, { u: u.id }); };
  AJ.gadgetWhy = function (G, u, k) { // empty when it can be used, otherwise the reason
    const p = G.players[u.o], h = p.hero, g = D.gadget[k]; if (!h || h.u !== u.id) return 'Not hers'; if (h.rest) return 'Resting for ' + h.rest + (h.rest === 1 ? ' more turn' : ' more turns'); if (h.ch < g.c) return 'Needs ' + g.c + (g.c === 1 ? ' charge' : ' charges'); if (u.mv <= 0) return 'Done for this turn';
    if (k === 'know' && !p.ct) return 'Choose a discovery first'; if (k === 'mend' && !AJ.within(G, u.p, 1).some(q => mendable(G, u, q))) return 'Nothing beside her needs it'; if (k === 'look' && !AJ.within(G, u.p, AJ.HERO.see).some(q => !p.ex[q])) return 'Everything around here is on the chart'; return ''; };
  const mendable = (G, u, q) => { const t = G.tiles[q]; return AJ.unitsAt(G, q).some(x => x.o === u.o && x.hp < 100) || (t.o === u.o && t.pl && t.i); };
  AJ.gadget = function (G, u, k) {
    if (AJ.gadgetWhy(G, u, k)) return false; const p = G.players[u.o], h = p.hero; h.ch -= D.gadget[k].c; AJ.hap(G, p, 'gadget', G.cities[p.cap]); u.mv = 0; u.sl = null; let s = '';
    if (k === 'look') { const n = p._newEx || 0; AJ.reveal(G, p, u.p, AJ.HERO.see, true); s = ((p._newEx || 0) - n) + ' tiles'; p._vd = 1; }
    else if (k === 'know') { const c = AJ.techCost(G, p.ct) * AJ.HERO.share; s = '+' + Math.round(c) + ' science'; AJ.research(G, p, 't', c); }
    else for (const q of AJ.within(G, u.p, 1)) { const t = G.tiles[q]; for (const x of AJ.unitsAt(G, q)) if (x.o === u.o) x.hp = Math.min(100, x.hp + AJ.HERO.heal); if (t.o === u.o && t.pl && t.i) { t.pl = 0; t._yk = 0; AJ.dirty(G, p.id); AJ.ev(G, { k: 'tile', p: q }); } s = 'Mended'; }
    p.cnt.gadget = (p.cnt.gadget || 0) + 1; AJ.ev(G, { k: 'gadget', g: k, p: u.p, s }); return s || true; };
  // on her own: look for blank paper. A computer player also spends charges
  AJ.heroAuto = function (G, u, spend) { const p = G.players[u.o], h = p.hero; if (!h || h.rest || u.mv <= 0) return true;
    if (spend) { const g = AJ.gateBy(G, u); if (g && !AJ.gateWhy(G, u, g)) { const w = AJ.worldOf(g), i = h.ch >= 3 && !AJ.gateWhy(G, u, g, w.o[1]) ? 1 : 0; if (AJ.gateGo(G, u, g, i)) return true; } const hurt = AJ.sum(AJ.within(G, u.p, 1).flatMap(q => AJ.unitsAt(G, q)).filter(x => x.o === u.o && x.hp < 60), () => 1); if (hurt > 1 && AJ.gadget(G, u, 'mend')) return true; if ((h.ch >= 4 || G.turn > G.maxT * 0.6) && p.ct && AJ.gadget(G, u, 'know')) return true; if (h.ch >= 6 && AJ.sum(AJ.within(G, u.p, 5), q => p.ex[q] ? 0 : 1) > 25 && AJ.gadget(G, u, 'look')) return true; }
    return AJ.explore(G, u); };
})(globalThis.AJ = globalThis.AJ || {});
