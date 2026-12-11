// Runs every Example in genes.sp's and drops.sp's notes, as the library's suite does for its own: node 2/lab/bloom/check.js
import { genes } from './world.js';
import { readFileSync } from 'node:fs';
const S = await genes(), { C } = S; let bad = 0, n = 0;
const drops = readFileSync(new URL('drops.sp', import.meta.url), 'utf8'), dsc = C.scope(C.exec(C.load(drops, 'drops.sp'), S.up).cell, S.up);
for (const [src, sc] of [[S.src, S.sc], [drops, dsc]]) for (const m of src.matchAll(/^#[\w-]+ : ".* Example: (.*) gives (.*)"$/gm)) { n++;
  const un = s => s.replace(/\\"/g, '"'), r = C.exec(C.load('x : ' + un(m[1]), 'example'), sc), got = C.show(C.get(r.cell, 'x', sc), true);
  if (got !== un(m[2])) { bad++; console.log(`${m[1]}\n  gives ${got}, not ${un(m[2])}`) } }
console.log(bad ? `${bad} of ${n} failed` : `all ${n} passed`); process.exit(bad ? 1 : 0);
