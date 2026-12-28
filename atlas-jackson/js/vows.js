// Atlas Jackson: vows, ages, the covers agents work under and the stories a Teacher picks up.
(function (AJ) {
  'use strict';
  const D = AJ.D, f = AJ.fx, U = u => D.unit[u.t], T0 = (G, n) => Math.max(3, Math.round(n * G.sp)); const per = (y, n, t) => f.cy(y, n, { per: t }), is = (y, n, t) => f.cy(y, n, { if: t }), on = (e, y, n) => ({ k: 'on', e, y, n });

  // ---------- vows ---------- one promise at a time, made whenever you like and heard by everyone. You choose how big it is.
  // ev: what counts, n: how many for a small vow, grow: a wider nation promises more, g: the gift while it lasts
  D.vow = {
    miles: { n: 'Mile Stones', ev: 'imp', q: 5, grow: 1, t: '# jobs finished by Work Gangs', g: [per('gold', 1, 'road')] }, beams: { n: 'Roof Beams', ev: 'bld', q: 4, grow: 1, t: '# buildings finished', g: [f.pp('again', 20)] },
    threads: { n: 'Loose Threads', ev: 'gadget', q: 3, hero: 1, t: '# gadgets used by Atlas', g: [on('spark', 'cul', 8)] }, ideas: { n: 'Talk of the Town', ev: 'grow', q: 5, grow: 1, t: '# people born in your cities', g: [on('spark', 'sci', 8)] },
    doors: { n: 'New Neighbours', ev: 'found', q: 1, t: '# cities founded', g: [is('prod', 3, 'young'), f.lo(3, { if: 'young' })] }, stand: { n: 'Stand Together', ev: 'level', q: 2, t: '# levels gained by your units', g: [f.cb(3, { is: 'pair' })] },
    marks: { n: 'Ends of the Map', ev: 'mark', q: 1, t: '# landmarks found', g: [f.mv(1, { cl: ['recon'] }), { k: 'ny', y: 'cul', n: 1, c: 'marks', cap: 8 }] }, hands: { n: 'Half Done Is Not Done', ev: 'proj', q: 2, t: '# city projects finished', g: [f.pp('half', 20)] },
    house: { n: 'Open House', ev: 'guest', q: 2, t: '# foreign caravans welcomed', g: [per('cul', 1, 'gw'), per('gold', 1, 'gw')] }, eyes: { n: 'Eyes Up', ev: 'launch', q: 1, from: 6, t: '# launches', g: [{ k: 'ny', y: 'sci', n: 8, c: 'sats', cap: 5 }] }
  };
  // how big: how much of the measure, how long the gift lasts, renown, and what every city loses if the vow is broken
  D.vowSize = [{ n: 'Small', x: 1, d: 15, r: 3, l: 5 }, { n: 'Fair', x: 2, d: 25, r: 7, l: 10 }, { n: 'Bold', x: 3.5, d: 40, r: 13, l: 18 }];
  AJ.vowLen = G => T0(G, 30); AJ.vowFor = (G, z) => T0(G, D.vowSize[z].d);
  AJ.vowNeed = (G, p, k, z) => { const V = D.vow[k]; return Math.max(z + 1, Math.round(V.q * D.vowSize[z].x * (V.grow ? 0.7 + AJ.citiesOf(G, p.id).length * 0.13 : 1))); };
  const ONE = { jobs: 'job', buildings: 'building', gadgets: 'gadget', people: 'person', cities: 'city', levels: 'level', landmarks: 'landmark', projects: 'project', caravans: 'caravan', launches: 'launch' };
  AJ.vowText = (k, n) => { const s = D.vow[k].t.replace('#', n); return n === 1 ? s.replace(/[a-z]+/g, w => ONE[w] || w) : s; };
  AJ.vowOpts = (G, p) => Object.keys(D.vow).filter(k => G.eraN >= (D.vow[k].from || 0) && (!D.vow[k].hero || AJ.heroOf(G, p)) && !(p.vowed || []).includes(k) && (k !== 'marks' || AJ.nwAt(G).some(q => !p.ex[q])));
  AJ.didLately = (G, p, ev) => ((p.did || {})[ev] || []).filter(t => t > G.turn - AJ.vowLen(G)).length; // how often it happened in the last stretch of the same length
  AJ.makeVow = function (G, p, k, z) { if (p.vow || !D.vow[k] || !D.vowSize[z] || !AJ.vowOpts(G, p).includes(k) || !AJ.citiesOf(G, p.id).length) return false; p.vow = { k, z, n: AJ.vowNeed(G, p, k, z), h: 0, e: G.turn + AJ.vowLen(G) }; p.vowed = [k, ...(p.vowed || [])].slice(0, 2); for (const o of AJ.majors(G)) if (o !== p && o.met[p.id]) AJ.note(G, o.id, 'dip', p.name + ' vows: ' + AJ.vowText(k, p.vow.n) + ' by turn ' + p.vow.e, null, { o: p.id }); return true; };
  AJ.vow = function (G, p, ev) { const d = p.did = p.did || {}, L = d[ev] = d[ev] || []; L.push(G.turn); if (L.length > 40) L.shift(); const v = p.vow; if (!v || D.vow[v.k].ev !== ev || ++v.h < v.n) return; const S = D.vowSize[v.z], V = D.vow[v.k]; p.vow = null; p.kept = (p.kept || 0) + 1; p.gift = { k: v.k, u: G.turn + AJ.vowFor(G, v.z) }; AJ.dirty(G, p.id); AJ.moment(G, p, S.r, 'Kept a ' + S.n.toLowerCase() + ' vow: ' + V.n); for (const o of AJ.majors(G)) if (o !== p && o.met[p.id]) AJ.R(G, o.id, p.id).mods.push({ t: 'You keep your word', n: 1 + v.z, u: G.turn + AJ.vowLen(G) }); };
  AJ.vowTurn = function (G, p) { if (p.gift && p.gift.u <= G.turn) { p.gift = null; AJ.dirty(G, p.id); } const v = p.vow; if (!v || G.turn < v.e) return; const l = D.vowSize[v.z].l; p.vow = null; for (const c of AJ.citiesOf(G, p.id)) c.loy = Math.max(5, c.loy - l); AJ.note(G, p.id, 'bad', 'You broke your vow. Every city loses ' + l + ' loyalty', null, { ref2: 'era' }); for (const o of AJ.majors(G)) if (o !== p && o.met[p.id]) AJ.R(G, o.id, p.id).mods.push({ t: 'You broke your word', n: -2 - v.z, u: G.turn + AJ.vowLen(G) }); };
  AJ.aiVow = function (G, p) { if (p.vow || G.turn < 12 || G.turn % 5 !== p.id % 5) return; let b = null; for (const k of AJ.vowOpts(G, p)) for (let z = 0; z < 3; z++) { const n = AJ.vowNeed(G, p, k, z), h = AJ.didLately(G, p, D.vow[k].ev); if (h < n * 1.25) continue; let v = D.vowSize[z].r; for (const e of D.vow[k].g) v += AJ.fxVal(G, p, e) * (1 + z) / 3; if (!b || v > b[0]) b = [v, k, z]; } if (b) AJ.makeVow(G, p, b[1], b[2]); };

  // ---------- ages ---------- your renown is weighed against everybody else's when an era turns
  AJ.eraLen = G => Math.round(G.maxT / 8.6);
  AJ.eraGoal = function (G) { const M = AJ.majors(G), a = AJ.sum(M, p => p.es) / Math.max(1, M.length); return { a: Math.round(a), d: Math.floor(a * 0.65), g: Math.max(6, Math.ceil(a * 1.25)) }; };
  AJ.eraTurn = function (G) {
    const len = AJ.eraLen(G); if (G.eraN >= 7) return; const M = AJ.majors(G), need = G.eraN + 1, ahead = M.filter(p => AJ.era(p) >= need).length, t = G.turn - G.eraT; if (t < len * 0.8 || !(t >= len * 1.25 || ahead >= M.length / 2)) return; const g = AJ.eraGoal(G); G.eraN++; G.eraT = G.turn;
    for (const p of M) { p.age = p.es >= g.g ? 'golden' : p.es < g.d ? 'dark' : 'normal'; p.lastEs = p.es; p.es = p.age === 'dark' ? Math.round(g.a / 3) : 0; p.ageN = (p.ageN || 0) + 1; AJ.dirty(G, p.id); AJ.hap(G, p, 'era', G.cities[p.cap]); AJ.heroCharge(G, p, 1); AJ.syncPolicies(G, p); AJ.note(G, p.id, 'age', 'The ' + D.eras[G.eraN] + ' era begins. Your nation enters ' + (p.age === 'normal' ? 'an even age' : 'a ' + D.ageN[p.age] + ' age'), null, { age: p.age }); }
    AJ.ev(G, { k: 'era', n: G.eraN });
  };

  // ---------- agents ---------- an agent lives in a city under a cover. The cover pays a little every turn, and the longer they stay the better the one big job goes
  D.cover = {
    pedlar: { n: 'Pedlar', y: 'gold', t: 'Skims gold every turn', job: 'Empty the till', jt: 'Take gold worth many turns of the city\'s trade' }, student: { n: 'Student', y: 'sci', t: 'Sends science every turn', job: 'Copy the notes', jt: 'A spark for something they know and you do not', need: 'academy' },
    hand: { n: 'Stagehand', y: 'cul', t: 'Sends culture every turn', job: 'Carry it out the back', jt: 'Take a masterwork', gw: 1 }, cook: { n: 'Cook', t: 'The city loses 1.5 loyalty a turn', job: 'Stop the ovens', jt: 'The city loses 30 loyalty at once' },
    fitter: { n: 'Fitter', y: 'prod', t: 'Sends production to your capital every turn', job: 'Loosen every bolt', jt: 'Wreck the Works, or the Launch Yard if there is one', need: 'works' }, post: { n: 'Postman', t: 'Reads their mail: you see what the nation is doing. At home, finds other agents', job: 'Send the wrong letters', jt: 'Two nations that share a friendship or an alliance with this one fall out with it' }
  };
  const mine = (G, p) => AJ.unitsOf(G, p.id).filter(u => u.t === 'spy');
  AJ.spyCap = (G, p) => { let n = AJ.ps(G, p, 'spy'); for (const c in p.civics) if (/s/.test(D.civic[c].give || '')) n++; return n; }; AJ.spyCount = (G, p) => mine(G, p).length;
  AJ.spyIn = (G, u) => { const c = G.cities[u.city]; return c && !(u.trv > 0) && c.o !== u.o && G.players[c.o].kind === 'major' ? c : null; };
  AJ.stayed = (G, u) => u.trv > 0 ? 0 : Math.max(0, G.turn - (u.at || G.turn));
  AJ.hunters = (G, c) => AJ.unitsOf(G, c.o).filter(x => x.t === 'spy' && x.cov === 'post' && !(x.trv > 0) && G.cities[x.city] && G.cities[x.city].o === c.o && AJ.dist(G, G.cities[x.city].p, c.p) <= 6).length;
  AJ.jobOdds = function (G, u) { const c = AJ.spyIn(G, u); if (!c) return 0; return Math.round(AJ.clamp(22 + 4 * AJ.stayed(G, u) / Math.max(0.6, G.sp) + 8 * Math.min(4, (u.know || {})[c.o] || 0) - 25 * AJ.hunters(G, c) - (AJ.allied(G, u.o, c.o) ? 15 : 0), 5, 92)); };
  AJ.canJob = function (G, u) { const c = AJ.spyIn(G, u), C = D.cover[u.cov]; if (!c || !C) return false; if (C.need && !AJ.hasD(c, C.need) && !(u.cov === 'fitter' && AJ.hasD(c, 'launch'))) return false; if (C.gw) return c.gw.length > 0; if (u.cov === 'student') return Object.keys(G.players[c.o].techs).some(t => !G.players[u.o].techs[t] && !G.players[u.o].bs[t]); if (u.cov === 'post') return falling(G, u, c).length > 0; return true; };
  const falling = (G, u, c) => AJ.majors(G).filter(o => o.id !== c.o && o.id !== u.o && (AJ.allied(G, c.o, o.id) || AJ.friend(G, c.o, o.id))).slice(0, 2);
  AJ.setCover = function (G, u, k) { if (!D.cover[k] || u.t !== 'spy' || u.trv > 0 || AJ.spyIn(G, u)) return false; u.cov = k; return true; };
  AJ.spyGo = function (G, u, cid) { const c = G.cities[cid]; if (!c || u.t !== 'spy' || u.trv > 0) return false; const p = G.players[u.o]; if (c.o !== u.o && (!p.met[c.o] || !p.ex[c.p] || !u.cov)) return false; u.city = cid; u.trv = 3; u.at = G.turn + 3; const t = G.tiles[u.p]; if (t.u) { t.u = t.u.filter(i => i !== u.id); if (!t.u.length) t.u = null; } u.p = c.p; (G.tiles[c.p].u = G.tiles[c.p].u || []).push(u.id); return true; };
  AJ.trickle = (G, u) => { const C = D.cover[u.cov]; return C && C.y ? Math.round((2 + 2 * AJ.era(G.players[u.o])) * (1 + Math.min(1, AJ.stayed(G, u) / T0(G, 25)))) : 0; };
  AJ.doJob = function (G, u) { // the big job: it works, or it fails, and failing can end the agent
    if (!AJ.canJob(G, u)) return false; const c = AJ.spyIn(G, u), p = G.players[u.o], o = G.players[c.o], C = D.cover[u.cov], od = AJ.jobOdds(G, u), r = AJ.rnd(G) * 100; const home = () => { const k = G.cities[p.cap]; if (k) { AJ.spyGo(G, u, k.id); } };
    if (r < od) { let s = ''; p.cnt.spywin = (p.cnt.spywin || 0) + 1; (u.know = u.know || {})[o.id] = (u.know[o.id] || 0) + 1; u.at = G.turn; switch (u.cov) {
      case 'pedlar': { const n = Math.round(Math.min(Math.max(0, o.gold), AJ.cc(G, c).y.gold * 9 + 40)); o.gold -= n; p.gold += n; s = '+' + n + ' gold'; break; } case 'student': { const t = Object.keys(o.techs).filter(x => !p.techs[x] && !p.bs[x]).sort((a, b) => D.tech[a].cost - D.tech[b].cost)[0]; AJ.boost(G, p, 't', t); s = 'A spark for ' + D.tech[t].name; break; }
      case 'hand': { const g = AJ.pick(G, c.gw); c.gw.splice(c.gw.indexOf(g), 1); (p.wq = p.wq || []).push(g); AJ.fitWorks(G, p); s = g.n + ' is ours'; AJ.dirty(G, o.id); break; } case 'cook': c.loy = Math.max(1, c.loy - 30); s = 'The streets are full'; break;
      case 'fitter': { const d = AJ.hasD(c, 'launch') ? 'launch' : 'works', x = c.ds.find(z => z.d === d); if (x) x.pl = 1; for (const b in c.bl) if (D.bld[b].dist === d && c.bl[b] === 1) c.bl[b] = 2; s = D.dist[d].name + ' is wrecked'; AJ.dirty(G, o.id); break; } case 'post': { const L = falling(G, u, c); for (const q of L) { for (const [a, b] of [[c.o, q.id], [q.id, c.o]]) { const R = AJ.R(G, a, b); R.friend = 0; R.ally = null; R.mods.push({ t: 'Letters that should not have been sent', n: -10, u: G.turn + 30 }); } } s = o.name + ' has lost ' + L.map(q => q.name).join(' and '); break; } }
      AJ.note(G, p.id, 'spy', C.job + ' in ' + c.name + ' worked. ' + s, c.p, { u: u.id }); AJ.note(G, o.id, 'bad', 'Someone was busy in ' + c.name + ': ' + C.job.toLowerCase(), c.p);
    } else if (r > od + (100 - od) * 0.5) { AJ.note(G, p.id, 'bad', 'Your agent was caught in ' + c.name, c.p); AJ.note(G, o.id, 'spy', 'We caught a ' + p.adj + ' agent in ' + c.name, c.p); AJ.grieve(G, o.id, p.id, 15, 'spying on us'); AJ.R(G, o.id, p.id).spied = G.turn; if (AJ.flag(G, p, 'agenthome')) home(); else AJ.kill(G, u); } else { AJ.note(G, p.id, 'spy', C.job + ' in ' + c.name + ' failed, but your agent got away', c.p, { u: u.id }); home(); }
    return true;
  };
  AJ.spiesTurn = function (G, p) {
    for (const u of mine(G, p)) { if (u.trv > 0) { u.trv--; if (!u.trv) { u.at = G.turn; AJ.note(G, p.id, 'spy', 'Your agent has arrived in ' + ((G.cities[u.city] || {}).name || 'the field'), u.p, { u: u.id }); } continue; } if (!G.cities[u.city]) { const k = G.cities[p.cap]; if (k) AJ.spyGo(G, u, k.id); continue; }
      const c = AJ.spyIn(G, u), C = D.cover[u.cov]; if (!c || !C) continue; const n = AJ.trickle(G, u); if (C.y === 'gold') p.gold += n; else if (C.y === 'sci') AJ.research(G, p, 't', n); else if (C.y === 'cul') AJ.research(G, p, 'c', n); else if (C.y === 'prod') { const k = G.cities[p.cap]; if (k) k.ov += n * 0.6; } if (u.cov === 'cook') c.loy = Math.max(1, c.loy - 1.5); if (u.cov === 'post') AJ.R(G, p.id, c.o).ear = G.turn + 2;
      if (AJ.hunters(G, c) && AJ.rnd(G) < 0.04 * AJ.hunters(G, c)) { AJ.note(G, p.id, 'bad', 'Your agent was found out in ' + c.name, c.p); AJ.note(G, c.o, 'spy', 'We caught a ' + p.adj + ' agent in ' + c.name, c.p); AJ.grieve(G, c.o, p.id, 10, 'spying on us'); AJ.R(G, c.o, p.id).spied = G.turn; if (AJ.flag(G, p, 'agenthome') && G.cities[p.cap]) AJ.spyGo(G, u, p.cap); else AJ.kill(G, u); } }
    for (const i in p.rel) if (p.rel[i].ear && p.rel[i].ear < G.turn) p.rel[i].ear = 0;
  };
  AJ.aiSpy = function (G, p, u) {
    if (u.trv > 0) return; const c = AJ.spyIn(G, u); if (c) { if (AJ.canJob(G, u) && AJ.jobOdds(G, u) >= 70) AJ.doJob(G, u); return; } if (u.cov === 'post' && G.turn % 20 !== u.id % 20) return;
    const T = AJ.majors(G).filter(o => o !== p && p.met[o.id] && !AJ.allied(G, p.id, o.id)); const guard = mine(G, p).some(x => x !== u && x.cov === 'post' && !AJ.spyIn(G, x)); if (!T.length && guard) return; if (!T.length || !guard && AJ.rnd(G) < 0.4) { AJ.setCover(G, u, 'post'); return; } const o = AJ.maxBy(T, o => AJ.score(G, o) / 40 - AJ.opinion(G, p.id, o.id) + AJ.rnd(G) * 10), L = AJ.citiesOf(G, o.id).filter(k => p.ex[k.p]); if (!L.length) return; const k = AJ.maxBy(L, k => AJ.specN(k) + AJ.rnd(G) * 3);
    const V = { pedlar: 4, student: AJ.hasD(k, 'academy') ? (p.goal === 'science' ? 8 : 5) : 0, hand: k.gw.length ? (p.goal === 'culture' ? 9 : 4) : 0, cook: k.loy < 90 ? 6 : 2, fitter: AJ.hasD(k, 'launch') ? 9 : AJ.hasD(k, 'works') ? 3 : 0 }; AJ.setCover(G, u, AJ.maxBy(Object.keys(V), x => V[x] + AJ.rnd(G) * 3)); AJ.spyGo(G, u, k.id);
  };

  // ---------- stories ---------- a Teacher learns from the road: one story for each other nation they preach in and each landmark they pass
  AJ.stories = u => (u.sto || []).length;
  AJ.hear = function (G, u, id) { if (u.t !== 'teacher') return; const L = u.sto = u.sto || []; if (L.includes(id) || L.length >= 6) return; L.push(id); if (u.o === G.human) AJ.note(G, u.o, 'good', 'Your Teacher has a new story, ' + L.length + ' now', u.p, { u: u.id }); };
  AJ.storyTurn = function (G, p) { for (const u of AJ.unitsOf(G, p.id)) if (u.t === 'teacher') for (const q of AJ.nwAt(G)) if (AJ.dist(G, q, u.p) <= 2) AJ.hear(G, u, 'm' + G.tiles[q].nw); };
  AJ.lastWords = function (G, u) { const n = AJ.stories(u), p = G.players[u.o]; if (!n) return; const v = Math.round(12 * n * (AJ.era(p) + 1) * Math.max(0.6, G.sp)); AJ.research(G, p, 'c', v); AJ.note(G, p.id, 'good', 'A Teacher has told their last story. ' + v + ' culture for the ' + (n > 1 ? n + ' stories' : 'one story') + ' they left behind', u.p); };
})(globalThis.AJ = globalThis.AJ || {});
