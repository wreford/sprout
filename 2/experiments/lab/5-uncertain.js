// Experiment 5 (idea 1): uncertain numbers, written in Sprout (5-uncertain.sp, read-only on today's engines): the
// example's days and cost, run by run, against ring 3's Monte Carlo on the same inputs and the same draws.
import { sprout, text, once, K, ms, cli } from './lab.js';

export const title = 'Uncertain numbers';
export const about = `A spread is written as Sprout reads it: 12 ± 3, or tri [8, 10, 15]. uncertain draws each spread 2,000 times (a triangle, at draws of its own, seeded), and +, -, * and max then work run by run, so a total's spread comes out of plain arithmetic and p80 reads it. The example is a small slab: dig, then forms and services side by side, then the pour, with a crew rate and the concrete uncertain too. Its days are checked against ring 3's Monte Carlo on the same network with the same draws.`;
const PCT = [0.1, 0.5, 0.8, 0.9];

export async function run(say) {
  const { C, up } = await sprout(), src = await text('2/experiments/lab/5-uncertain.sp');
  const [tl, page] = await once(() => C.exec(C.load(src, '5-uncertain.sp'), up).cell), w = k => C.get(page, k, up);
  say('The genes', `${src.split('\n').filter(l => l.trim() && !l.trim().startsWith('#')).length} lines of Sprout, read in ${ms(tl)}`);
  const [te, ex] = await once(() => C.toJS(C.call(w('example'), 1, up))), [tm, mc] = await once(() => C.toJS(C.call(w('ring-3'), 1, up)));
  const at = (xs, q) => { const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(q * s.length))] };
  const ps = xs => PCT.map(q => `P${q * 100} ${K(at(xs, q) * 10) / 10}`).join(', ');
  say('Days, uncertain numbers', `${ps(ex.days.samples)} (${K(ex.days.samples.length)} runs each)`);
  say('Cost, uncertain numbers', PCT.map(q => `P${q * 100} $${K(at(ex.cost.samples, q))}`).join(', '));
  say('Days, rounded to whole days as the schedule rounds', ps(ex.whole.samples));
  say('Days, ring 3\'s Monte Carlo', ps(mc));
  const same = ex.whole.samples.every((d, i) => d === mc[i]);
  say('Run by run', same ? `the same days in all ${K(mc.length)} runs` : `differ in ${K(ex.whole.samples.filter((d, i) => d !== mc[i]).length)} runs`);
  say('Time', `the example (six inputs drawn, days, cost and the whole days) ${ms(te)} · ring 3's Monte Carlo (four activities) ${ms(tm)}`);
  // as 2.0's worker runs Sprout: numbers in WebAssembly where the compiler can take them
  await import('../../sprout/wasm.js'); const was = { ...C.use }; C.choose({ numbers: 'wasm' });
  try { const [tw, w2] = await once(() => C.toJS(C.call(w('example'), 1, up))), [tw3, m2] = await once(() => C.toJS(C.call(w('ring-3'), 1, up)));
    say('Time, numbers in WebAssembly', `the example ${ms(tw)} · ring 3's Monte Carlo ${ms(tw3)}${w2.whole.samples.join() === ex.whole.samples.join() && m2.join() === mc.join() ? '' : ' (DIFFERENT answers)'}`) } finally { C.choose(was) }
}
await cli(import.meta.url, { title, run });
