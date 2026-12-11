// Bloom's play: the sandbox's tray of drops (drops.sp), what unlocks them, challenges with stars judged by the game
// (never against another player), discoveries and an album, personal bests, and the daily sea with replay codes.
// What a person keeps (unlocks, discoveries, album, bests) is in this browser's own SQLite (the official build's
// localStorage store, kvvfs); nothing is sent anywhere.
import { text } from '../lab.js';
const FIELDS = ['radius', 'plankton', 'kill', 'feed', 'cook', 'push', 'heat', 'turns', 'mutate', 'founders', 'count', 'gives', 'young', 'unlock'];

export async function play(S, db) {
  const { C, up } = S, src = await text('2/lab/bloom/drops.sp');
  const page = C.exec(C.load(src, 'drops.sp'), up).cell, w = k => C.get(page, k, up);
  const names = C.toJS(w('drops')), cells = Object.fromEntries(names.map(n => [n, C.toJS(C.call(w('drop'), n, up))]));
  const notes = Object.fromEntries(names.map(n => [n, String(C.toJS(C.get(page, '#' + n, up)) ?? '').replace(/ Example: .*$/, '')]));
  const challenges = C.toJS(w('challenges'));
  // kept in this browser: the official SQLite build's localStorage store; in memory where that isn't allowed
  let keep; try { keep = new db.sqlite3.oo1.JsStorageDb('local') } catch { keep = new db.sqlite3.oo1.DB(':memory:') }
  keep.exec(`create table if not exists bloom_found (key text primary key, story text, at text);
    create table if not exists bloom_album (key text primary key, kind text, sprout text, note text, at text);
    create table if not exists bloom_best (what text primary key, value real, replay text, at text);
    create table if not exists bloom_stars (id text primary key, stars integer, value real, replay text)`);
  const today = () => { const d = new Date(); return `${String(d.getDate()).padStart(2, '0')}${'JANFEBMARAPRMAYJUNJULAUGSEPOCTNOVDEC'.substr(d.getMonth() * 3, 3)}${d.getFullYear()}` };
  const found = () => new Map(keep.selectArrays('select key, story from bloom_found'));
  const P = {
    names, cells, notes, challenges, keep,
    // a drop a person writes: checked as a gene is (reads, compiles, sends no effect), and only the fields drops have
    check(srcText) {
      const no = e => { throw Object.assign(new Error(`${e.effect} is an effect: a drop only describes`), { msg: `${e.effect} is an effect: a drop only describes` }) };
      let r; try { r = C.exec(C.load(srcText, 'your drop'), up, { effect: no }) } catch (e) { throw new Error(e.msg ?? e.message) }
      const ks = [...r.cell.f.keys()].filter(k => typeof k === 'string' && k[0] !== '#'); if (ks.length !== 1) throw new Error(`a drop is one named cell: this makes ${ks.join(', ') || 'nothing'}`);
      const d = C.toJS(C.get(r.cell, ks[0], up)); if (!d || typeof d !== 'object') throw new Error(`${ks[0]} should be a cell of fields, as [radius : 80, plankton : 200]`);
      const bad = Object.keys(d).filter(k => !FIELDS.includes(k)); if (bad.length) throw new Error(`a drop has no field ${bad[0]}: it can use ${FIELDS.join(', ')}`);
      if (d.founders && S.names && [].concat(d.founders).some(g => !S.names.includes(g))) throw new Error(`no such gene: ${[].concat(d.founders).find(g => !S.names.includes(g))}`);
      return { name: ks[0], cell: { unlock: 'none', ...d } };
    },
    unlocked(n) { const u = cells[n]?.unlock; return !u || u === 'none' || found().has('unlock:' + n) },
    // discoveries, checked each generation: a one-line story of what happened, kept; unlocks follow from them
    discover(world, say) {
      const f = found(), add = (key, story) => { if (f.has(key)) return; f.set(key, story); keep.exec({ sql: 'insert or ignore into bloom_found values (?, ?, ?)', bind: [key, story, today()] }); say(story) };
      const r = world.round, gen = world.turn / 60 | 0, q = (s, b = [r]) => db.selectArrays(s, b);
      for (const [key, peak] of q('select c.key, max(n) from census s join combos c on c.id = s.combo where s.round = ? and c.wild = 1 and c.broken = 0 group by c.id having max(n) >= 20')) {
        add('first-wild', `A wild combination worked: ${key} reached ${peak} alive.`); this.album(key, world) }
      if (q("select 1 from census s join combos c on c.id = s.combo where s.round = ? and c.key like '%symbiont%' and c.broken = 0 and n >= 20").length) add('first-symbiosis', 'Symbiosis: a colony learned to live off strangers peacefully.');
      for (const [key, g] of q('select c.key, max(s.gen) - min(s.gen) + 1 from census s join combos c on c.id = s.combo where s.round = ? group by c.id having max(s.gen) - min(s.gen) + 1 >= 30')) { add('lineage-30', `${key} lasted 30 generations.`); this.album(key, world) }
      for (const [key, g] of q('select c.key, max(s.gen) - min(s.gen) + 1 from census s join combos c on c.id = s.combo where s.round = ? group by c.id having max(s.gen) - min(s.gen) + 1 >= 100')) add('lineage-100', `${key} lasted 100 generations.`);
      for (const [key] of q('select c.key from census s join combos c on c.id = s.combo where s.round = ? group by c.id having count(distinct s.gen) < max(s.gen) - min(s.gen) + 1 and max(s.gen) = ?', [r, gen])) add('came-back', `${key} died out, and mutation brought it back.`);
      if (world.mutations >= 1000) add('mutations-1000', 'A thousand mutations seen in one sea.');
      const counts = world.counts(); if (world.heat < 0 && world.heatTurns < 30 && counts.some(n => n > 50)) add('survived-cold', 'A colony came through the cold.');
      for (const [col, wild, all] of q('select s.colony, sum(case when c.wild = 1 and c.broken = 0 then n else 0 end), sum(n) from census s join combos c on c.id = s.combo where s.round = ? and s.gen = ? group by s.colony', [r, gen])) if (all > 40 && wild * 2 > all) add('wild-takeover', `Generation ${gen}: a wild gene took over the lineages of one designer's founders.`);
      // unlocks: what each drop's note says
      const has = k => f.has(k), stars = keep.selectValue('select count(*) from bloom_stars where stars > 0') ?? 0;
      const rules = { 'a sea lives 50 generations': gen >= 50 && counts.some(n => n > 0), "a wild gene takes over a designer's lineages": has('wild-takeover'), '1,000 mutations seen': has('mutations-1000'), 'a lineage of 30 generations': has('lineage-30'),
        'a gene went extinct and came back': has('came-back'), 'lineages come through cold water': has('survived-cold'), 'a working wild combination': has('first-wild'), 'three challenges with a star': stars >= 3 };
      for (const n of names) if (!this.unlocked(n) && rules[cells[n].unlock]) add('unlock:' + n, `Unlocked for the sandbox: ${n} (${cells[n].unlock}).`);
    },
    album(key, world) { const c = world.combos.by.get(key); if (!c) return;
      keep.exec({ sql: 'insert or ignore into bloom_album values (?, ?, ?, ?, ?)', bind: [key, c.wild ? 'wild' : 'steady', `[] .. ${c.genes.join(' .. ')}`, c.genes.map(g => g.replace(/[+-]$/, '')).filter(g => S.made.has(g)).map(g => S.made.get(g).src).join('\n'), today()] }) },
    // a challenge's stars: the game's own measure against the challenge's own three numbers
    judge(ch, world, mine = 0) {
      const r = world.round, counts = world.counts(), me = counts[mine] ?? 0, others = Math.max(1, ...counts.filter((_, i) => i !== mine));
      let value;
      if (ch.measure === 'alive') value = me;
      else if (ch.measure === 'margin') { const s = world.shares().map(x => x.share); value = s[mine] / Math.max(0.001, ...s.filter((_, i) => i !== mine)) }   // credit follows genes
      else if (ch.measure === 'wild-takeover') value = db.selectValue('select min(gen) from (select s.gen, sum(case when c.wild = 1 and c.broken = 0 then n else 0 end) w, sum(n) a from census s join combos c on c.id = s.combo where s.round = ? and s.colony = ? group by s.gen) where a > 40 and w * 2 > a', [r, mine]) ?? Infinity;
      else if (ch.measure === 'unfound-wild') value = db.selectValue("select max(n) from census s join combos c on c.id = s.combo where s.round = ? and s.colony = ? and c.wild = 1 and c.broken = 0 and c.key not in (select key from combos where how != 'founder')", [r, mine]) ?? 0;
      const lower = ch.measure === 'wild-takeover', stars = ch.stars.filter(t => lower ? value <= t : value >= t).length;
      return { value, stars };
    },
    best(what, value, replay, higher = true) { const was = keep.selectValue('select value from bloom_best where what = ?', [what]);
      if (was == null || (higher ? value > was : value < was)) { keep.exec({ sql: 'insert or replace into bloom_best values (?, ?, ?, ?)', bind: [what, value, replay, today()] }); return true } return false },
    // the daily sea: one seed for the day, the same for everyone; a replay is the seed, the founders and the drops, as a short code
    dailySeed() { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate() },
    code(world, sides) { const drops = db.selectArrays('select turn, name, round(x), round(y) from drops where round = ?', [world.round]);
      return btoa(JSON.stringify({ s: world.seed, f: sides, d: drops })).replace(/=+$/, '') },
    decode(c) { try { const j = JSON.parse(atob(c)); return { seed: j.s, sides: j.f, drops: j.d } } catch { return null } },
    today,
  };
  return P;
}
