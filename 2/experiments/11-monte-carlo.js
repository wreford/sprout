// 11-monte-carlo.sp in plain JavaScript, number for number, to compare the time: node 2/experiments/11-monte-carlo.js
const next = s => s * 16807 % 2147483647, draw = (run, k) => next(next(next(run * 7919 + k * 104729 + 1))) / 2147483647;
const sqrt = x => { if (x <= 0) return 0; let g = x / 2 + 0.5; for (let i = 0; i < 30; i++) g = (g + x / g) / 2; return g };
const tri = (lo, mode, hi, u) => { const c = (mode - lo) / (hi - lo); return u < c ? lo + sqrt(u * (hi - lo) * (mode - lo)) : hi - sqrt((1 - u) * (hi - lo) * (hi - mode)) };
const net = [[8, 10, 16, []], [15, 20, 32, [1]], [10, 12, 20, [1]], [20, 25, 40, [2]], [18, 22, 30, [2, 3]], [5, 6, 10, [3]], [30, 35, 50, [4, 5]], [12, 15, 25, [5, 6]], [4, 5, 8, [7, 8]]];
const t0 = performance.now(), runs = 1000, fin = [];
for (let run = 1; run <= runs; run++) { const ef = []; net.forEach(([lo, mode, hi, preds], i) => ef.push(Math.max(0, ...preds.map(p => ef[p - 1])) + tri(lo, mode, hi, draw(run, i + 1)))); fin.push(ef.at(-1)) }
fin.sort((a, b) => a - b); const r2 = x => Math.floor(x * 100 + 0.5) / 100, p = q => fin[Math.floor(q * runs / 100) - 1];
console.log({ mean: r2(fin.reduce((a, b) => a + b) / runs), p10: r2(p(10)), p50: r2(p(50)), p80: r2(p(80)), p90: r2(p(90)), ms: +(performance.now() - t0).toFixed(1) });
