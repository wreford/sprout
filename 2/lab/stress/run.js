// The stress kit (round 27): node 2/lab/stress/run.js [suite …] runs the suites named (all when none), each heavy case
// alone, one at a time, in its own child process with a time limit and a memory cap, gently (nice). Suites: data (records
// at scale through the real loop and store), code (big pages, deep cells, recursion, the editor), fuzz (random programs,
// compiled under every strategy set against the referee, disagreements shrunk), turns (pausing, queues, waits, effects,
// crashes mid-turn), memory (10,000 turns, 5,000 keys, 1,000 writes from another tab), hostile (odd input). Results go to
// results.json beside this file; docs/rounds/27-stress-test.md reads them. node run.js --case suite name json: one case.
import { keep, child, ms } from './kit.js';
const SUITES = ['data', 'code', 'fuzz', 'turns', 'memory', 'hostile', 'chromium'];
if (process.argv[2] === '--case') {
  const [, , , suite, name, json] = process.argv, m = await import(`./${suite}.js`);
  const result = await m.run(name, JSON.parse(json || '{}'));
  process.stdout.write('\n' + JSON.stringify({ result }) + '\n'); process.exit(0);
}
const pick = process.argv.slice(2).filter(a => SUITES.includes(a)), only = process.argv.slice(2).find(a => a.startsWith('--only='))?.slice(7);
for (const suite of pick.length ? pick : SUITES) {
  const m = await import(`./${suite}.js`), rows = [];
  console.log(`\n== ${suite}: ${m.about}`);
  if (m.inProcess) { rows.push(...await m.inProcess(console.log)) }
  else for (const [name, args = {}, o = {}] of m.plan) {
    if (only && !(m.plan.some(([n]) => only.split('|').includes(n)) ? only.split('|').includes(name) : name.includes(only))) continue;   // --only=a|b: those names exactly, else a part of a name
    const r = child(suite, name, args, o); rows.push({ name, ...r });
    console.log(`  ${name}: ${m.line ? m.line(r) : r.hang || r.crash ? r.error : JSON.stringify(r)}  (${ms(r.wall)} wall)`);
  }
  keep(suite, rows, !!only);
}
