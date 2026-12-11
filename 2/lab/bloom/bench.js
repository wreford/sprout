// Bloom's genes as a benchmark for compiled Sprout (the owner, 12DEC2026: "Improve Sprout using Bloom. Speed."): each
// gene's pull run over a turn's worth of creatures' views, as world.js runs a brain (think : [es | es each [e | 0 +
// (gene-pull e)]], the views made with fromJS and the answers read back with toJS), against the same logic written by
// hand in JavaScript; then a whole turn of brains (the combinations of a round, each over its creatures, both axes).
// Numbers in JavaScript (numbers js) and in WebAssembly (numbers wasm), as the world chooses. node 2/lab/bloom/bench.js [n]
import { genes } from './world.js';
import { seeded } from '../lab.js';
const S = await genes(), { C, up, sc } = S, N = +(process.argv[2] ?? 400), rng = seeded(12122026);
const JS = {   // each pull by hand, read strictly left to right as Sprout reads it
  forages: e => e.f * (2.2 - e.n), sieves: e => e.f * 1.2, gulper: e => e.f * 2.4, fans: e => e.f * 1.4, suckers: e => e.f * 1.3,
  hunts: e => e.t * (1.4 - e.n) * 1.6, 'spits-acid': e => e.t * (e.d - 0.35) * 3, beak: e => e.t * 1.1 + e.f * 0.6, stinger: e => e.t * 1.3, fangs: e => e.t * 2.2,
  'mirror-skin': e => 0 - e.t, courts: e => e.k * e.n * 1.6, 'quick-breeder': e => e.k * 0.8, twins: e => e.k * e.n, scavenges: e => e.f * 0.6,
  ambushes: e => e.d < 0.3 ? e.t * 3 : 0, wanders: e => e.f * 0.4 - e.k * 0.5, 'hungry-schooler': e => e.k * e.n + e.f * (1 - e.n), swarms: e => e.k * 0.7,
  flees: e => 0 - e.t * (1 - e.d) * 2.4, schools: e => e.k * 0.45, 'keen-eyes': e => e.f * 0.6 + e.t * 0.2, homebody: e => e.k * 0.3, shy: e => 0 - e.t * 0.8,
  bold: e => e.t * 0.6, clingy: e => e.k * 0.9, loner: e => 0 - e.k * 0.4, 'hive-mind': e => e.k * 1.2, symbiont: e => e.t * 0.5, parasite: e => e.t * 0.9,
  queen: e => e.k * 0.5, berserker: e => e.t * 2.5,
};
const views = Array.from({ length: N }, () => ({ f: rng() * 2 - 1, k: rng() * 2 - 1, t: rng() * 2 - 1, d: rng(), n: rng() }));
const made = new Map(), think = gs => made.get(gs.join()) ?? made.set(gs.join(), C.get(C.exec(C.load(`think : [es | es each [e | 0${gs.map(g => ` + (${g}-pull e)`).join('')}]]`, 'bench'), sc).cell, 'think', sc)).get(gs.join());
const hand = gs => { const fs = gs.map(g => JS[g]); return es => es.map(e => { let s = 0; for (const f of fs) s += f(e); return s }) };
const time = (f, k) => { f(); const t = []; for (let i = 0; i < k; i++) { const s = performance.now(); f(); t.push(performance.now() - s) } return t.sort((a, b) => a - b)[k >> 1] };
export function run(numbers = 'js', k = 15) {
  const was = { ...C.use }; C.choose({ numbers }); const rows = [];
  try {
    for (const g of Object.keys(JS)) { const fn = think([g]), h = hand([g]);
      const sp = C.toJS(C.call(fn, C.fromJS(views), up)), js = h(views); if (sp.some((x, i) => x !== js[i])) throw new Error(`${g}: Sprout and JavaScript differ`);
      rows.push([g, time(() => C.toJS(C.call(fn, C.fromJS(views), up)), k), time(() => C.call(fn, C.fromJS(views), up), k), time(() => h(views), k)]) }
    // a turn: 40 combinations of 1 to 4 pulling genes (as a round makes them), each over N creatures, both axes
    const names = Object.keys(JS), pick = seeded(7), combos = Array.from({ length: 40 }, () => [...new Set(Array.from({ length: 1 + Math.floor(pick() * 4) }, () => names[Math.floor(pick() * names.length)]))]);
    const fns = combos.map(think), hs = combos.map(hand);
    const turn = time(() => { for (const fn of fns) for (let a = 0; a < 2; a++) C.toJS(C.call(fn, C.fromJS(views), up)) }, 5), turnJS = time(() => { for (const h of hs) for (let a = 0; a < 2; a++) h(views) }, 5);
    return { numbers, n: N, rows, turn, turnJS };
  } finally { C.choose(was) }
}
if (import.meta.url === 'file://' + process.argv[1]) for (const numbers of ['js', 'wasm']) { const r = run(numbers), us = ms => (ms * 1000 / r.n).toFixed(3);
  console.log(`numbers ${numbers}, ${r.n} creatures: µs a creature (Sprout with fromJS/toJS, Sprout's run alone, JavaScript)`);
  for (const [g, a, b, c] of r.rows) console.log(`  ${g.padEnd(16)} ${us(a).padStart(8)} ${us(b).padStart(8)} ${us(c).padStart(8)}   ${(a / c).toFixed(0)}×`);
  const sum = r.rows.reduce((s, x) => s + x[1], 0), sumJ = r.rows.reduce((s, x) => s + x[3], 0);
  console.log(`  all genes        ${(sum).toFixed(2)} ms against ${sumJ.toFixed(2)} ms (${(sum / sumJ).toFixed(0)}×)\n  a turn of 40 combinations, both axes: ${r.turn.toFixed(2)} ms against ${r.turnJS.toFixed(2)} ms (${(r.turn / r.turnJS).toFixed(0)}×)`) }
