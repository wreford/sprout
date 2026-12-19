// Writes the table at the end of 2/apps/register.sp from 2.0's own app table (2/demo/apps.js; decision 138): for each plain
// register not yet a 2.0 app of its own, its name, the kind of record, the blurb, the fields, the list's columns and the
// statuses that count as open (not started too), done and bad. The register page runs any of them. Run: node tools/registers/build.mjs
import { APPS } from '../../2/demo/apps.js';
import { writeFileSync, readFileSync } from 'node:fs';
const OWN = new Set(['schedule', 'rfi', 'submittals', 'punch', 'meetings', 'changes', 'reports', 'home']);   // 2.0 apps of their own already
const q = s => JSON.stringify(String(s ?? '')).replace(/\\n/g, ' ');
const TYPES = { text: 'text', long: 'long', date: 'date', num: 'number', money: 'money', pct1: 'percent', select: 'choice', status: 'status', ref: 'text', person: 'text', links: 'links', stamp: 'text', place: 'skip' };
const TONES = ['muted', 'open', 'warn', 'bad', 'good'];
const groups = a => { const s = a.statuses || {}, of = re => Object.entries(s).filter(([, t]) => re.test(t)).map(([k]) => k); return { open: of(/open|warn|muted/), done: of(/good/), bad: of(/bad/) } };
const lines = ['#registers : "the plain registers, generated from 2.0\'s own app table (2/demo/apps.js; decision 138) by tools/registers/build.mjs: change that table, run the build. Each: name (the app), kind (the records), title, about, fields [key, label, type, options], columns (the list\'s), statuses (open, done, bad), due (the date that can be late)"', 'registers :'];
for (const a of APPS) {
  if (!a.data || a.special || OWN.has(a.id) || !a.fields) continue;
  const fields = a.fields.filter(f => f.k && TYPES[f.type] !== 'skip' && f.type !== 'links').map(f => `[${q(f.k)}, ${q(f.label)}, ${q(TYPES[f.type] || 'text')}, [${(f.options || []).map(q).join(', ')}]]`);
  const g = groups(a), st = Object.entries(a.statuses || {}).sort((x, y) => TONES.indexOf(x[1]) - TONES.indexOf(y[1])).map(([k]) => k);   // the board's lanes: not started, open, then trouble, done last
  lines.push(`  [name : ${q(a.id)}, kind : ${q(a.data)}, title : ${q(a.name)}, about : ${q(a.blurb)}, fields : [${fields.join(', ')}], columns : [${(a.columns || []).map(q).join(', ')}], statuses : [${st.map(q).join(', ')}], open : [${g.open.map(q).join(', ')}], done : [${g.done.map(q).join(', ')}], bad : [${g.bad.map(q).join(', ')}], due : ${q(a.due || (a.fields.some(f => f.k === 'due') ? 'due' : ''))}]`);
}
const page = new URL('../../2/apps/register.sp', import.meta.url), was = readFileSync(page, 'utf8'), cut = was.indexOf('#registers :');
writeFileSync(page, (cut < 0 ? was.trimEnd() + '\n\n' : was.slice(0, cut)) + lines.join('\n') + '\n');
console.log(lines.length - 2, 'registers');
