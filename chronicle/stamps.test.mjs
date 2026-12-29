// One address per file. Two addresses for the same module load it twice, and a
// second copy keeps its own maps and caches.
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,readdirSync} from 'node:fs';
test('every script, style and rule file is asked for at one address only',()=>{
 const seen=new Map(),dir=new URL('.',import.meta.url);
 for(const f of readdirSync(dir).filter(f=>/\.(js|html)$/.test(f)))for(const [,file,stamp] of readFileSync(new URL(f,dir),'utf8').matchAll(/["'(](?:\.\/)?(?:releases\/[a-z0-9.-]+\/)?([\w-]+\.(?:js|css|sp))\?v=([\w.-]+)/g))seen.set(file,(seen.get(file)||new Map()).set(stamp,f));
 for(const file of ['game-model.js','support-ui.js','game-report.js','game.sp','style.css'])assert(seen.has(file),file);
 for(const [file,stamps] of seen)assert.equal(stamps.size,1,file+': '+[...stamps].map(q=>q.join(' in ')).join(', '));
});
