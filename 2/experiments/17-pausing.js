// 17: 17-pausing.sp run alone, then paused before every step and interleaved with 11-monte-carlo.sp, compiled and through
// the referee; the results must be the same. Also the longest stretch the compiled run went without a chance to pause.
import * as S from '../sprout/core.js'; import * as C from '../sprout/compile.js'; import { readFileSync } from 'node:fs'; import { library } from '../sprout/rings.js';
const rd = f => readFileSync(new URL(f, import.meta.url), 'utf8'), a = rd('17-pausing.sp'), b = rd('11-monte-carlo.sp');
const sup = library(S, f => rd('../sprout/' + f)).up, cup = library(C, f => rd('../sprout/' + f)).up;
const alone = (E, up, src) => E.show(E.exec(E.load(src), up).last, 1);
let t = performance.now(); const cA = alone(C, cup, a), cB = alone(C, cup, b), tAlone = performance.now() - t;
// compiled: a step of one, then a step of the other, to the end; the longest time between two chances to pause
t = performance.now(); const ra = C.openFile(C.load(a), cup), rb = C.openFile(C.load(b), cup); let da = false, db = false, longest = 0, steps = 0;
while (!da || !db) { for (const [r, k] of [[ra, 'a'], [rb, 'b']]) { if (k === 'a' ? da : db) continue; const t0 = performance.now(), d = C.advance(r, () => false); steps++; longest = Math.max(longest, performance.now() - t0); if (k === 'a') da = d; else db = d } }
const tC = performance.now() - t, pa = C.show(ra.s.last, 1), pb = C.show(rb.s.last, 1);
// the referee: paused before every step (inside calls too), the two runs interleaved
const [, ga] = S.start(S.load(a), sup), [, gb] = S.start(S.load(b), sup); let x = {}, y = {}, sPauses = 0; S.hooks.pause = () => true;
t = performance.now(); try { while (!x.done || !y.done) { if (!x.done) { x = ga.next(); sPauses++ } if (!y.done) { y = gb.next(); sPauses++ } } } finally { S.hooks.pause = null }
const tS = performance.now() - t, sa = S.show(x.value, 1), sb = S.show(y.value, 1);
console.log({ same: [pa === cA, pb === cB, sa === cA, sb === cB].join(), compiledAloneMs: Math.round(tAlone), compiledInterleavedMs: Math.round(tC), compiledSteps: steps, longestUnpausableMs: Math.round(longest), refereePauses: sPauses, refereeMs: Math.round(tS), result: pa });
