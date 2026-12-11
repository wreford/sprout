// Runs Milo's rules' tests (milo.sp's tests cell): node 2/lab/lily-and-pony-milo/check.js
import { sprout, text } from '../lab.js';
const { C, up } = await sprout(), src = await text('2/lab/lily-and-pony-milo/milo.sp');
const page = C.exec(C.load(src, 'milo.sp'), up).cell, tests = C.toJS(C.get(page, 'tests', up));
const lines = src.slice(src.indexOf('tests : [')).split('\n').slice(1).filter(l => /^  \S/.test(l)).map(l => l.trim());
tests.forEach((t, i) => { if (t !== true) console.log('FAILS: ' + lines[i]) });
const bad = tests.filter(t => t !== true).length;
console.log(bad ? `${bad} of ${tests.length} failed` : `all ${tests.length} passed`); process.exit(bad ? 1 : 0);
