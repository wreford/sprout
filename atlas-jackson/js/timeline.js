// Atlas Jackson: the timeline. The world as it stood on past turns, kept beside the saves, so a game can be picked up from any of them.
// Nothing is ever overwritten: going back starts another history and the present stays where it was.
(function (AJ) {
  'use strict';
  const S = AJ.store, KEEP = 10, STEP = 10, MAXB = 6; const K = g => 'tl_' + g, key = (g, b, t) => 'ts_' + g + '_' + b + '_' + t;
  const zip = async s => { if (typeof CompressionStream === 'undefined') return s; return new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer(); };
  const unzip = async v => typeof v === 'string' ? v : new Response(new Blob([v]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  const T = AJ.time = { MAXB };
  T.on = G => G.human >= 0 && !!G.gid && !(G.opt && G.opt.one);
  T.get = async g => (g && await S.get(K(g))) || null;
  T.br = (R, id) => R && R.b.find(x => x.id === id);
  T.size = R => R ? R.b.reduce((a, b) => a + b.s.reduce((c, x) => c + x.z, 0), 0) : 0;
  const known = p => ({ t: Object.keys(p.techs), c: Object.keys(p.civics) });
  // which turns are worth keeping: the last ten, every tenth, the first of each era, and where another history left
  const worth = (R, b) => { const tip = b.s.length ? b.s[b.s.length - 1].t : 0, off = new Set(R.b.filter(x => x.from === b.id).map(x => x.at)); let era = -1; return b.s.filter(x => { const e = x.e !== era; era = x.e; return e || x.t > tip - KEEP || x.t % STEP === 0 || off.has(x.t); }); };
  let last = Promise.resolve(); const line = f => (last = last.then(f, f)); // one write at a time
  // a save from an earlier turn that is played on becomes a history of its own, so nothing later is lost
  T.snap = (G, str, sure) => { if (!T.on(G)) return Promise.resolve(false); const s = str || AJ.freeze(G), g = G.gid, p = G.players[G.human], x = { t: G.turn, e: G.eraN, sc: AJ.score(G, p), c: AJ.citiesOf(G, p.id).length, d: Date.now(), o: G.over ? 1 : 0 }, k = known(p); return line(async () => {
    const R = (await T.get(g)) || { v: 1, b: [] }; let id = G.br || 0, b = T.br(R, id); const tip = b && b.s.length ? b.s[b.s.length - 1].t : 0; if (tip > x.t) { if (!sure && G._lt === x.t) return true; if (R.b.length < MAXB) { const at = G._lt && G._lt < x.t ? G._lt : x.t; id = G.br = Math.max(...R.b.map(q => q.id)) + 1; b = { id, from: b.id, at, s: [] }; R.b.push(b); } }
    const z = await zip(s); x.z = z.byteLength || z.length; if (!await S.raw(key(g, id, x.t), z)) return false; if (!b) { b = { id, from: null, at: null, s: [] }; R.b.push(b); } b.s = b.s.filter(y => y.t < x.t); b.s.push(x); b.k = k; const w = worth(R, b), dead = b.s.filter(y => !w.includes(y)); b.s = w; if (!await S.put(K(g), R)) return false; for (const y of dead) await S.del(key(g, id, y.t)); return true; }); };
  T.load = async (g, id, t) => { const v = await S.get(key(g, id, t)); if (!v) return null; const G = AJ.thaw(await unzip(v)); G.gid = g; G.br = id; return G; };
  // go to a kept turn. At the end of a history you simply carry on with it, anywhere else a new one begins
  T.go = async (G, id, t) => { await T.snap(G, null, 1); const R = await T.get(G.gid), b = T.br(R, id); if (!b) return null; const H = await T.load(G.gid, id, t); if (!H) return null; const tip = b.s[b.s.length - 1].t; if (t === tip && !H.over) return H; if (R.b.length >= MAXB) return null; const n = Math.max(...R.b.map(x => x.id)) + 1; R.b.push({ id: n, from: id, at: t, s: [], k: known(H.players[H.human]) }); H.br = n; if (!await S.put(K(G.gid), R)) return null; await T.snap(H); return H; };
  T.full = R => !!R && R.b.length >= MAXB;
  T.drop = (g, id) => line(async () => { const R = await T.get(g), b = T.br(R, id); if (!b) return; R.b = R.b.filter(x => x !== b); for (const x of R.b) if (x.from === id) x.from = null; await S.put(K(g), R); for (const y of b.s) await S.del(key(g, id, y.t)); });
  T.sweep = live => line(async () => { for (const k of await S.keys()) { const m = /^t[ls]_([^_]+)/.exec(k); if (m && !live.includes(m[1])) await S.del(k); } }); // timelines of games whose saves are gone
  // ---------- Echo: Atlas carries over one thing another history learned, once an era ----------
  AJ.ECHO = 3;
  AJ.echoList = function (G, p, R) { const b = G.br || 0, out = []; if (!R) return out; for (const [k, S1, can] of [['t', 't', AJ.canTech], ['c', 'c', AJ.canCivic]]) { const seen = new Set(); for (const x of R.b) if (x.id !== b && x.k) for (const i of x.k[S1]) if (!seen.has(i) && AJ.D[k === 't' ? 'tech' : 'civic'][i] && can(p, i)) { seen.add(i); out.push({ k, id: i, from: x.id }); } } const D = AJ.D; return out.sort((a, c) => (c.k === 't' ? D.tech : D.civic)[c.id].cost - (a.k === 't' ? D.tech : D.civic)[a.id].cost); };
  AJ.echoWhy = function (G, p) { const h = p.hero, u = AJ.heroOf(G, p); if (!u) return 'Atlas is not with you'; if (h.echo === G.eraN) return 'Used this era'; if (h.rest) return 'Atlas is resting'; if (h.ch < AJ.ECHO) return 'Needs ' + AJ.ECHO + ' charges, she has ' + h.ch; return ''; };
  AJ.echo = function (G, p, R, k, id) { if (AJ.echoWhy(G, p) || !AJ.echoList(G, p, R).some(x => x.k === k && x.id === id)) return false; const h = p.hero, u = AJ.heroOf(G, p); h.ch -= AJ.ECHO; h.echo = G.eraN; AJ.learn(G, p, k, id); AJ.ev(G, { k: 'gadget', g: 'echo', p: u.p, s: (k === 't' ? AJ.D.tech : AJ.D.civic)[id].name }); return true; };
})(globalThis.AJ = globalThis.AJ || {});
