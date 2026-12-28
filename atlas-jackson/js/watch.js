// Atlas Jackson: watch mode. The nation in your seat is played the way a rival would play it, the camera follows the news, and a tap on the map gives you back control.
(function (AJ) {
  'use strict';
  const UI = AJ.UI, { ic, esc } = UI, D = AJ.D, SP = [[1, 1700, 3200], [3, 750, 900], [10, 450, 0]]; const RANK = { over: 10, war: 9, wonder: 8, age: 8, hero: 6, meet: 6, bad: 6, council: 4, era: 5, dip: 4, cat: 5, unit: 1, build: 1, good: 3, mil: 3, tech: 2, civic: 2, rel: 3 };
  const nap = ms => new Promise(r => { UI.wake = r; setTimeout(r, ms); });
  AJ.autoSeat = function (G, p) { // one whole turn for a person's nation, decided by the same code the rivals use
    p.decide = null; if (G.session && !G.session.done) { AJ.aiSit(G, p); G.session.done = 1; } G.offers = []; AJ.runAI(G, p); p.decide = null; p.newGov = 0; if (p.plan && !AJ.majors(G).some(o => o.id === p.plan.t)) p.plan = null; AJ.dirty(G, p.id); };
  const bar = () => { let e = UI.$('wat'); if (!e) { e = document.createElement('div'); e.id = 'wat'; UI.$('app').append(e); } const w = UI.wat; e.innerHTML = `<div id="wcap" role="status"></div><div class="wb"><div class="seg">${SP.map(([n], i) => `<button class="${w.sp === i ? 'on' : ''}" data-a="wsp" data-v="${i}" aria-label="Speed ${n}">${n}x</button>`).join('')}</div><button class="btn pri" data-a="unwatch">${ic('move')}Take over</button></div>`; };
  const cap = n => { const e = UI.$('wcap'); if (!e) return; e.innerHTML = n ? ic({ war: 'melee', wonder: 'wonder', bad: 'question', hero: 'hero', meet: 'hand', age: 'star', era: 'star', council: 'fav', mil: 'melee', unit: 'move', build: 'prod', tech: 'sci', civic: 'cul', dip: 'hand', rel: 'rel', cat: 'cat' }[n.k] || 'info') + '<span>' + esc(n.t) + '</span>' : ''; e.className = n ? 'in' : ''; };
  UI.watch = async function () {
    const G = UI.G, p = UI.p(); if (UI.busy || UI.wat || !p.alive || (G.over && !G.cont)) return; UI.closeAll(); const W = UI.wat = { sp: 1, n: 0 }; UI.busy = 1; document.body.classList.add('wt'); bar(); const g = UI.gfx; g.hl(null); g.route = null; if (g.t.d < 14) g.t.d = 17; g.dirty = 1;
    try {
      while (!W.off && !(G.over && !G.cont) && p.alive) {
        const [, hold, play] = SP[W.sp]; G._ev = []; UI.miniT = 0; AJ.autoSeat(G, p); let t0 = performance.now(); for (const _ of AJ.endTurnSteps(G)) { void _; if (performance.now() - t0 > 14) { await new Promise(r => setTimeout(r, 0)); t0 = performance.now(); } } const all = G._ev; G._ev = null; W.n++;
        const N = p.notes.filter(n => !n.pop); for (const n of p.notes) n.pop = 1; if (AJ.audio && W.n % 8 === 0) AJ.audio.setEra(AJ.era(p), AJ.majors(G).some(o => o.id !== p.id && AJ.atWar(G, p.id, o.id)));
        const L = N.map(n => [n, (RANK[n.k] || 0) + (n.at !== undefined && n.at !== null ? 0.5 : 0)]).sort((a, b) => b[1] - a[1]).slice(0, W.sp === 0 ? 3 : 1), at = L[0] && L[0][0].at; if (W.sp < 2 && at !== undefined && at !== null && L[0][1] >= 3) g.focus(at);
        await Promise.race([UI.handle(play ? all : all.filter(e => e.k !== 'move' && e.k !== 'fight'), true), nap(play || 30)]); g.q.length = 0; g.syncUnits(); UI.T = AJ.totals(G, p); UI.wtop(); UI.mini();
        for (const [n, r] of L) { if (W.off || r < (W.sp === 2 ? 6 : W.sp === 1 ? 2 : 1)) continue; cap(n); if (n.at !== undefined && n.at !== null && r >= 3) g.focus(n.at); await nap(hold); } if (!L.length) cap(null); if (W.sp < 2 || W.n % 5 === 0) await UI.auto(); await nap(W.sp === 0 ? 300 : 20);
      }
    } catch (e) { console.error('watch', e); UI.toast('Watching stopped. The game is yours again'); } finally { G._ev = null; }
    UI.wat = null; UI.busy = 0; document.body.classList.remove('wt'); const e = UI.$('wat'); if (e) e.remove(); for (const u of AJ.unitsOf(G, p.id)) if (u.sl === 'skip') u.sl = null; UI.seenT = G.turn; UI.pq = []; UI.refresh(); UI.auto(); if (UI.ended || G.over && !G.cont) { UI.ended = null; UI.pq.push(UI.over); UI.pump(); return; } UI.toast('Turn ' + G.turn + '. Over to you'); UI.next(true); };
  UI.wtop = () => { try { UI.hud(); } catch (e) { /* the top bar redraws on the next refresh */ } };
  UI.unwatch = () => { if (UI.wat) { UI.wat.off = 1; if (UI.wake) UI.wake(); } };
  Object.assign(UI.acts, { watch() { UI.ask('Watch your nation play itself?', 'It can start wars, make deals and spend gold. Tap the map to take over again.', 'Watch', () => { UI.shut(); UI.watch(); }); }, unwatch() { UI.unwatch(); }, wsp(v) { UI.wat.sp = +v; if (UI.wake) UI.wake(); bar(); } });
})(globalThis.AJ = globalThis.AJ || {});
