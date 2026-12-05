// Runs the experiments: each NN-name.sp compiled (compile.js) and through the referee (core.js), with what each printed,
// its last value, the time taken, and whether the two agree. Run: node 2/experiments/run.js [NN …]
// 20 is run by 20-error-messages.js (one mistake a program); 11 and 17 have .js companions.
// Each engine runs in its own process with a time limit, so a slow referee run is reported, not waited on.
import { readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const here = fileURLToPath(new URL('.', import.meta.url)), me = fileURLToPath(import.meta.url);
if (process.argv[2] === '--one') {   // a child: node run.js --one S|C file
  const E = await import(process.argv[3] === 'S' ? '../sprout/core.js' : '../sprout/compile.js'), out = [];
  E.hooks.log = s => out.push(s);
  const { library } = await import('../sprout/rings.js'), up = library(E, f => readFileSync(new URL('../sprout/' + f, import.meta.url), 'utf8')).up;
  const src = readFileSync(process.argv[4], 'utf8'); let last, ms;
  const t0 = performance.now();
  try { last = E.show(E.exec(E.load(src), up).last, 1) } catch (e) { if (!(e instanceof E.Fail)) throw e; last = 'stopped: ' + e.message }
  ms = performance.now() - t0;
  console.log(JSON.stringify({ out, last, ms: Math.round(ms) }));
} else {
  const pick = process.argv.slice(2), limit = +(process.env.LIMIT_MS || 60000);
  const files = readdirSync(here).filter(f => /^\d\d-.*\.sp$/.test(f) && !f.startsWith('20-') && (!pick.length || pick.includes(f.slice(0, 2)))).sort();
  for (const f of files) {
    const lines = readFileSync(here + f, 'utf8').split('\n').filter(l => l.trim()).length;
    const one = k => { const r = spawnSync(process.execPath, [me, '--one', k, here + f], { encoding: 'utf8', timeout: limit, maxBuffer: 64e6 });
      if (r.error || r.status) return { last: r.error ? `(no result in ${limit / 1000} s)` : 'crashed: ' + r.stderr.split('\n').slice(0, 6).join(' '), ms: NaN, out: [] };
      return JSON.parse(r.stdout) };
    const c = one('C'), s = process.env.NO_REF ? { last: '(not run)', out: [], ms: NaN } : one('S');
    const agree = c.last === s.last && c.out.join('\n') === s.out.join('\n');
    console.log(`\n== ${f}  (${lines} lines)  compiled ${c.ms} ms, referee ${s.ms} ms, ${agree ? 'agree' : 'DIFFER'}`);
    for (const l of c.out) console.log('  ' + l);
    console.log('  => ' + c.last);
    if (!agree) console.log('  referee: ' + [...s.out, '=> ' + s.last].join('\n    '));
  }
}
