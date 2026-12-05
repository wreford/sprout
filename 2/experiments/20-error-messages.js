// 20: each mistake in 20-error-messages.sp (split at #---- lines), compiled and through the referee, with its message
import * as S from '../sprout/core.js'; import * as C from '../sprout/compile.js'; import { readFileSync } from 'node:fs';
const rd = f => readFileSync(new URL(f, import.meta.url), 'utf8'), lib = rd('../sprout/lib.sp');
const ups = new Map([[S, S.scope(S.exec(S.load(lib, 'lib')).cell)], [C, C.scope(C.exec(C.load(lib, 'lib')).cell)]]);
const run = (E, src) => { try { return '(no error) ' + E.show(E.exec(E.load(src), ups.get(E)).last, 1) } catch (e) { if (!(e instanceof E.Fail)) return 'crashed: ' + e.message; return e.message } };
const parts = rd('20-error-messages.sp').split(/\n(?=#----)/).slice(1);
parts.unshift(rd('20-error-messages.sp').split(/\n(?=#----)/)[0].split('\n').slice(1).join('\n'));
parts.forEach((p, k) => { const title = k ? p.split('\n')[0].slice(6) : 'a field name misspelt', src = k ? p.split('\n').slice(1).join('\n') : p;
  const c = run(C, src), s = run(S, src); console.log(`${k + 1}. ${title}\n   ${c}${c === s ? '' : '\n   referee: ' + s}`) });
