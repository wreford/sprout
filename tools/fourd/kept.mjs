// node tools/fourd/kept.mjs: what the 4D page shows, worked out once when the site is published (tools/prerender/build.mjs
// runs it last). The 4D lab reads a fresh copy of the demonstration on every visit (2/lab/lab.js store()), so its records,
// what holds work, PATH's plan and PATH's settled runs are the same for every visitor until the code changes. Written to
// 2/lab/4d-kept.js, the page opens with them and loads no store and no Sprout; the facts worker starts for a what-if only.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const ROOT = new URL('../../', import.meta.url), OUT = new URL('2/lab/4d-kept.js', ROOT);
const { facts } = await import(new URL('2/lab/4d-facts.js', ROOT));
const t = performance.now(), out = {};
for await (const part of facts()) Object.assign(out, part);
if (!out.rows || !out.open || !out.plan || !out.forecast?.settled) throw new Error('4D facts: not all of them came (records, open items, plan, settled runs)');
const text = `// written by tools/fourd/kept.mjs when the site is published: what 2/lab/4d-facts.js works out from the lab's copy of the
// demonstration, the same on every visit, so 4D opens with no math. Don't edit it; run the tool again.
export default ${JSON.stringify(out)};
`;
if (!existsSync(OUT) || readFileSync(OUT, 'utf8') !== text) writeFileSync(OUT, text);
console.log(`4D facts kept: ${Math.round(text.length / 1024)} kB, worked out in ${((performance.now() - t) / 1000).toFixed(1)} s (P80 ${out.forecast.p80}, ${out.forecast.runs} runs)`);
