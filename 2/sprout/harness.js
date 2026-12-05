// The strategy harness: which ways of compiling to try, and a run of any workload under a chosen set. Not loaded at start
// (tests.js and 2/perf.html bring it in). The referee judges: every set must give the answers it gives.
import * as C from './compile.js';
export const DEFAULT = { ...C.use };
export const label = set => Object.entries(set).filter(([k, v]) => DEFAULT[k] !== v).map(([k, v]) => `${k}: ${v}`).join(', ') || 'as shipped';
// every combination of every construct's strategies; or (alone) the shipped set and each strategy changed on its own
export function sets(alone = true) {
  if (alone) return [{ ...DEFAULT }, ...Object.entries(C.STRATEGIES).flatMap(([k, ways]) => Object.keys(ways).filter(w => w !== DEFAULT[k]).map(w => ({ ...DEFAULT, [k]: w })))];
  return Object.entries(C.STRATEGIES).reduce((all, [k, ways]) => all.flatMap(s => Object.keys(ways).map(w => ({ ...s, [k]: w }))), [{}]);
}
export function under(set, f) { const was = { ...C.use }; C.choose(set); try { return f() } finally { C.choose(was) } }   // f's work done with set's strategies
export async function underAsync(set, f) { if (set.numbers === 'wasm') await import('./wasm.js'); const was = { ...C.use }; C.choose(set); try { return await f() } finally { C.choose(was) } }
