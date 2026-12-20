import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {REGISTER_APPS,appSourceURL} from '../app-sources.js';
const root=new URL('../../apps/',import.meta.url), html=readFileSync(new URL('index.html',root),'utf8');
const names=[...html.matchAll(/<a href="([a-z][a-z0-9-]*)\.html" data-sprout>/g)].map(m=>m[1]);
assert.deepEqual(new Set(names.filter(n=>!existsSync(new URL(n+'.sp',root)))),REGISTER_APPS);
for(const n of names){const target=appSourceURL(new URL(n+'.sp',root));assert(existsSync(new URL(target)));assert(target.endsWith(REGISTER_APPS.has(n)?'/register.sp':'/'+n+'.sp'))}
console.log('Stock app sources resolve without failed register fetches:',REGISTER_APPS.size);
