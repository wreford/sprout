// Bloom's page: the splicer, the arena, the turn loop's controls, the generations scrubber and the SQL side panel.
import { genes, store, World, W, H, GEN, ROUND } from './world.js';
import { renderer } from './draw.js';
const $ = s => document.querySelector(s), el = (t, a = {}, ...kids) => { const e = Object.assign(document.createElement(t), a); e.append(...kids); return e };
const store1 = { get: k => { try { return localStorage.getItem(k) } catch { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch {} } };
const K = n => Math.round(n).toLocaleString('en-CA');

const S = await genes(), db = await store(), world = new World(S, db);
let canvas = $('#arena'), R = await renderer(canvas, W, H, r => { R = r; canvas = $('#arena'); canvas.onclick = () => pause(!paused); toast('WebGPU stopped here; drawing on the canvas instead.') });
const SLOT = { forages: 'mouth', hunts: 'mouth', 'spits-acid': 'mouth', courts: 'heart', 'splits-when-fed': 'heart', armoured: 'skin', spines: 'skin', glows: 'skin', mimics: 'skin', sprints: 'tail', drifts: 'tail', scavenges: 'gut', poisonous: 'gut' };
let picks = [['forages', 'swarms', 'courts'], []], mode = 'rival', paused = false, speed = 1, acc = 0, playing = false, lastWin = [], fps = 60, frames = 0, fpsAt = performance.now(), fpsLog = [];

// ---- the splicer: genes joined in Sprout as you tap; a clash is Sprout's own error, shown as the rule it is
function sprout(gs) { return gs.length ? '[] ' + gs.map(g => `<span class="w">..</span> ${g}`).join(' ') : '[]' }
function side(k) {
  const box = $(k ? '#gb' : '#ga'); box.textContent = '';
  for (const g of S.names) { const b = el('button', { className: 'gene' + (SLOT[g] ? ' slot' : ''), textContent: g, title: S.notes[g] }); b.dataset.slot = SLOT[g] ?? '';
    b.setAttribute('aria-pressed', picks[k].includes(g)); b.onclick = () => { const p = picks[k]; picks[k] = p.includes(g) ? p.filter(x => x !== g) : p.length < 5 ? [...p, g] : p; side(k) };
    b.onmouseenter = b.onfocus = () => $('#note').textContent = `${g}: ${S.notes[g]}`; box.append(b) }
  const c = world.combo(picks[k]), at = $(k ? '#cb' : '#ca');
  $(k ? '#sb' : '#sa').innerHTML = `founder : ${sprout(picks[k])}`;
  at.innerHTML = '';
  if (c.clash) { const two = picks[k].filter(g => SLOT[g] === c.slot);
    at.append(el('div', { className: 'clash' }, el('b', { textContent: 'Sprout refuses this founder' }), el('code', { textContent: c.clash }),
      el('div', { className: 'note', textContent: `${two.join(' and ')} both take the ${c.slot}: a creature has one. Leave one out.` }))) }
  else if (!picks[k].length) at.append(el('div', { className: 'note', textContent: 'No genes: it drifts, and eats what bumps into it.' }));
  else at.append(el('div', { className: 'note', textContent: `Its life: ${c.life.map(([p, d]) => `wait for ${['food in reach', 'carrion in reach', 'prey in reach', 'full', 'a mate'][p]}, then ${d}`).join('; ')}.` }));
  $('#release').disabled = [0, 1].some(j => (j === 0 || mode === 'two') && world.combo(picks[j]).clash);
}
$('#mode').onchange = e => { mode = e.target.value; $('#sideb').hidden = mode !== 'two'; $('#wb').textContent = mode === 'two' ? 'player two' : 'the rival'; side(1) };
$('#sideb').hidden = true;
function rivalGenes() {   // genes.sp's rival, then any that clash with one before it dropped, as the splicer would refuse it
  const want = S.C.toJS(S.call('rival', lastWin.length ? lastWin : picks[0])), out = [];
  for (const g of want) if (!world.combo([...out, g]).clash) out.push(g); return out;
}
$('#release').onclick = () => release();
function release(quiet) {
  const b = mode === 'two' ? picks[1] : rivalGenes(); if (mode !== 'two') picks[1] = b;
  world.start(picks[0], b, (Date.now() & 0xffff) + 1); playing = !quiet; paused = false; $('#play').textContent = 'Pause';
  $('#wa').textContent = (mode === 'two' ? 'player one: ' : 'you: ') + (picks[0].join(' + ') || 'no genes'); $('#wb').textContent = (mode === 'two' ? 'player two: ' : 'the rival: ') + (b.join(' + ') || 'no genes');
  $('#cover').hidden = true; if (!quiet) tab('watch'); news.length = 0; $('#news').innerHTML = '<p class="note">None yet: a combination\'s brain is compiled once 80 of it are alive.</p>';
}

// ---- tabs, controls
function tab(p) { for (const b of document.querySelectorAll('.tabs button')) b.setAttribute('aria-selected', b.dataset.p === p); for (const s of document.querySelectorAll('.pane')) s.hidden = s.id !== 'p-' + p; if (p === 'watch') panel() }
for (const b of document.querySelectorAll('.tabs button')) b.onclick = () => tab(b.dataset.p);
const pause = v => { paused = v; $('#play').textContent = paused ? 'Play' : 'Pause' };
$('#play').onclick = () => pause(!paused);
$('#step').onclick = () => { pause(true); turn() };
$('#speed').onchange = e => speed = +e.target.value;
canvas.onclick = () => pause(!paused);
addEventListener('keydown', e => { if (e.target.closest('textarea, input, select')) return; if (e.key === ' ') { e.preventDefault(); pause(!paused) } else if (e.key === '.') { pause(true); turn() } });
$('#scrub').oninput = e => { pause(true); world.back(+e.target.value); toast(`Back to generation ${e.target.value}: the world as SQLite kept it. Play to watch it again.`) };

// ---- sound: off until asked; a soft note for a birth (higher for your colony), lower for a death
let audio = null, notes = 0;
$('#sound').onclick = () => { audio = audio ? (audio.close(), null) : new AudioContext(); $('#sound').textContent = audio ? 'Sound on' : 'Sound off'; $('#sound').setAttribute('aria-pressed', !!audio) };
function ping(f, v = 0.03) { if (!audio || notes > 6) return; notes++; const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
  o.frequency.value = f; o.type = 'sine'; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 0.65) }
setInterval(() => notes = 0, 250);

// ---- the turn loop
const toasts = $('#toast'); function toast(s) { const d = el('div', { textContent: s }); toasts.append(d); setTimeout(() => d.remove(), 5000); while (toasts.children.length > 3) toasts.firstChild.remove() }
const news = [];
function turn() {
  try { world.step() } catch (e) { pause(true); toast('This turn was undone: ' + e.message); console.error(e); return }
  const ev = world.ev; if (ev.born) ping(world.turn % 2 ? 660 : 880, 0.02); if (ev.died > 2) ping(196, 0.02);
  for (const n of world.news.splice(0)) { news.unshift(n); const c = n.c, x = c.js / c.wasm;
    toast(`${c.key} compiled to WebAssembly in ${c.ms.toFixed(1)} ms: ${x.toFixed(0)}x faster`); ping(1320, 0.04) }
  if (playing && world.ending()) end();
}
function end() {
  playing = false; pause(true); const win = world.finish(), [a, b] = world.counts(), who = mode === 'two' ? ['Player one', 'Player two'] : ['You', 'The rival'];
  lastWin = win === 1 ? picks[1] : picks[0];
  const best = db.selectArrays(`select c.key, max(gen) - min(gen) + 1 from census s join combos c on c.id = s.combo where round = ? group by s.combo order by 2 desc, sum(n) desc limit 3`, [world.round]);
  $('#card').innerHTML = ''; $('#card').append(
    el('h2', { textContent: win < 0 ? 'A draw' : `${who[win]} ${win === 0 && mode !== 'two' ? 'win' : 'wins'} the round` }),
    el('p', { textContent: `${K(a)} against ${K(b)} alive after ${K(world.turn)} turns, ${world.turn / GEN | 0} generations.` }),
    el('p', { className: 'note', textContent: 'Lived longest: ' + best.map(([k, g]) => `${k || 'no genes'} (${g} generations)`).join('; ') }),
    el('p', {}, el('button', { className: 'go', textContent: 'Splice again', onclick: () => { $('#cover').hidden = true; tab('splice'); side(0); side(1) } }), ' ', el('button', { className: 'small', textContent: 'Ask SQLite what worked', onclick: () => { $('#cover').hidden = true; tab('ask') } })));
  $('#cover').hidden = false;
}
function view() {
  const dpr = Math.min(2, devicePixelRatio || 1), cw = Math.round(canvas.clientWidth * dpr), ch = Math.round(canvas.clientHeight * dpr);
  if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch }
  const s = Math.min(cw / W, ch / H) * 0.98; return { sx: 2 * s / cw, ox: -W * s / cw, sy: -2 * s / ch, oy: H * s / ch };
}
let t0 = 0;
function frame(now) {
  if (!paused) { acc += speed; const t = performance.now(); let k = 0; while (acc >= 1 && (k === 0 || performance.now() - t < 14)) { turn(); acc--; k++ } acc = Math.min(acc, 1) }
  R.draw(world, view(), now / 16); frames++;
  if (now - fpsAt > 500) { fps = frames * 1000 / (now - fpsAt); frames = 0; fpsAt = now; fpsLog.push([world.turn, fps]); if (fpsLog.length > 120) fpsLog.shift(); hud() }
  if (now - t0 > 1500 && !$('#p-watch').hidden) { t0 = now; panel() }
  requestAnimationFrame(frame);
}
function hud() {
  const [a, b] = world.counts(); $('#na').textContent = K(a); $('#nb').textContent = K(b);
  const gen = world.turn / GEN | 0; $('#clock').innerHTML = `turn ${K(world.turn)} of ${K(ROUND)} · gen ${gen}<br>${fps.toFixed(0)} fps · ${R.kind}`;
  const sc = $('#scrub'); sc.max = gen; if (!paused || document.activeElement !== sc) sc.value = gen; $('#gen').textContent = `gen ${gen}`;
}

// ---- the watch panel: SQLite's census as a chart, the combinations alive, what was compiled, this device
const PAL = ['#4dd1ff', '#ff8c52', '#b9a6e0', '#f2c94c', '#ff7a8a', '#7da4ff', '#d9d4c7', '#e58fd0'];
function lines(series, { xLabel = 'generation', yLabel = '' } = {}) {   // one y axis; colour is each series' identity; a legend
  const all = series.flatMap(s => s.pts); if (!all.length) return el('p', { className: 'note', textContent: 'Nothing yet.' });
  const w = 340, h = 150, l = 36, b = 20, xs = all.map(p => p[0]), ys = all.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs, x0 + 1), y1 = Math.max(...ys, 1) * 1.05;
  const X = x => l + (x - x0) / (x1 - x0) * (w - l - 6), Y = y => h - b - y / y1 * (h - b - 6), ns = 'http://www.w3.org/2000/svg';
  let svg = `<svg class="chart" viewBox="0 0 ${w} ${h}" xmlns="${ns}" role="img" aria-label="${yLabel} by ${xLabel}">`;
  for (const f of [0, 0.5, 1]) { const y = y1 * f; svg += `<line x1="${l}" x2="${w - 6}" y1="${Y(y)}" y2="${Y(y)}" stroke="#1d2740"/><text x="${l - 4}" y="${Y(y) + 3}" text-anchor="end">${y >= 100 ? K(y) : +y.toFixed(1)}</text>` }
  svg += `<text x="${l}" y="${h - 4}">${x0}</text><text x="${w - 6}" y="${h - 4}" text-anchor="end">${x1} ${xLabel}</text>`;
  for (const s of series) svg += `<polyline fill="none" stroke="${s.colour}" stroke-width="1.8" stroke-linejoin="round" points="${s.pts.map(p => `${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(' ')}"/>`;
  const d = el('div'); d.innerHTML = svg + '</svg>';
  d.append(el('div', { className: 'legend' }, ...series.map(s => { const sp = el('span'); sp.innerHTML = `<i style="background:${s.colour}"></i>`; sp.append(s.name); return sp })));
  return d;
}
function bars(rows) {
  const w = 340, rh = 18, max = Math.max(...rows.map(r => r[1]), 1), h = rows.length * rh + 4;
  const d = el('div'); d.innerHTML = `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="bars">` + rows.map((r, i) => { const bw = r[1] / max * (w - 170);
    const name = String(r[0] ?? '—').replace(/[<&]/g, c => c === '<' ? '&lt;' : '&amp;');
    return `<text x="164" y="${i * rh + 13}" text-anchor="end">${name.length > 30 ? name.slice(0, 29) + '…' : name}</text><rect x="168" y="${i * rh + 3}" width="${Math.max(1, bw)}" height="12" rx="2" fill="#7da4ff"/><text x="${172 + bw}" y="${i * rh + 13}">${+(+r[1]).toFixed(2)}</text>` }).join('') + '</svg>';
  return d;
}
function panel() {
  const rows = db.selectArrays('select gen, colony, sum(n) from census where round = ? group by gen, colony order by gen', [world.round]);
  const who = mode === 'two' ? ['player one', 'player two'] : ['you', 'the rival'];
  $('#chart').replaceChildren(lines([0, 1].map(c => ({ name: who[c], colour: PAL[c], pts: rows.filter(r => r[1] === c).map(r => [r[0], r[2]]) })), { yLabel: 'alive' }));
  const live = world.combos.list.flatMap(c => [0, 1].filter(k => c.n[k] > 0).map(k => [c, k])).sort((a, b) => b[0].n[b[1]] - a[0].n[a[1]]).slice(0, 12);
  $('#combos').replaceChildren(...live.map(([c, k]) => el('li', {}, Object.assign(el('span', { className: 'dot' }), { style: `background:${PAL[k]}` }), el('span', { className: 'k', textContent: c.key || 'no genes' }),
    ...(c.fast >= 0 && c.wasm ? [el('span', { className: 'badge', title: 'its brain runs as WebAssembly', textContent: `wasm ${(c.js / c.wasm).toFixed(0)}x` })] : []), el('span', { className: 'c', textContent: K(c.n[k]) }))));
  if (news.length) $('#news').replaceChildren(...news.slice(0, 8).map(({ c }) => el('p', { textContent: `${c.key}: compiled in ${c.ms.toFixed(1)} ms; ${c.wasm.toFixed(2)} µs a creature as WebAssembly against ${c.js.toFixed(1)} µs in Sprout as written, ${(c.js / c.wasm).toFixed(0)}x faster.` })));
  const st = world.stats, A = world.A;
  const rowsS = [['Renderer', `${R.kind}${R.kind === 'WebGPU' ? `, ${K(R.snow)} specks of marine snow moved by a compute pass` : ''}`], ['Frame rate', `${fps.toFixed(0)} fps`], ['A turn', `${st.turnMs.toFixed(1)} ms, all or nothing in one SQLite transaction`],
    ['Brains this turn', `${st.brainMs.toFixed(1)} ms: ${K(st.fastN)} creatures as WebAssembly, ${K(st.slowN)} in Sprout as written`], ['Creatures, plankton', `${K(world.counts().reduce((a, b) => a + b))}, ${K(A.fn)}`],
    ['Kept in SQLite', `${K(db.selectValue('select count(*) from events'))} events, ${K(db.selectValue('select count(*) from snaps'))} generations whole`]];
  $('#stats').replaceChildren(...rowsS.flatMap(([k, v]) => [el('dt', { textContent: k }), el('dd', { textContent: v })]));
}

// ---- Ask SQLite: presets, any query, the answer drawn
const PRESETS = [
  ['Alive by colony', 'select gen, colony, sum(n) as alive\nfrom census where round = (select max(round) from rounds)\ngroup by gen, colony order by gen'],
  ['Which combination lived longest', "select c.key, max(gen) - min(gen) + 1 as generations\nfrom census s join combos c on c.id = s.combo\ngroup by s.combo order by generations desc, sum(n) desc limit 10"],
  ['When did acid-spitters take over', "select gen, round(100.0 * sum(case when c.key like '%spits-acid%' then n else 0 end) / sum(n), 1) as acid_share\nfrom census s join combos c on c.id = s.combo\nwhere round = (select max(round) from rounds) group by gen order by gen"],
  ['How they died', "select cause, count(*) as deaths from events\nwhere kind = 'died' group by cause order by deaths desc"],
  ['Why the stillborn', "select cause, count(*) as stillborn from events\nwhere kind = 'stillborn' group by cause order by stillborn desc"],
  ['Each gene, by generation', "select gen, g.value as gene, sum(n) as alive\nfrom census s join combos c on c.id = s.combo, json_each('[\"' || replace(c.key, '+', '\",\"') || '\"]') g\nwhere round = (select max(round) from rounds) and c.key != ''\ngroup by gen, gene order by gen"],
  ['Compiled', 'select c.key, round(ms, 1) as compile_ms, round(js_us, 1) as sprout_us, round(wasm_us, 2) as wasm_us, round(js_us / wasm_us) as times\nfrom compiled join combos c on c.id = compiled.combo order by turn'],
  ['Rounds', 'select round, player, rival, winner, turns from rounds'],
];
for (const [name, q] of PRESETS) $('#presets').append(el('button', { className: 'small', textContent: name, onclick: () => { $('#sql').value = q; ask() } }));
$('#run').onclick = ask; $('#sql').value = PRESETS[0][1];
function ask() {
  const out = $('#answer'); out.textContent = ''; let cols = [], rows;
  try { const t = performance.now(); rows = db.selectArrays($('#sql').value); cols = rows.length ? Object.keys(db.selectObject($('#sql').value) ?? {}) : []; $('#took').textContent = `${rows.length} rows in ${(performance.now() - t).toFixed(1)} ms` }
  catch (e) { out.append(el('p', { className: 'err', textContent: String(e.message).replace(/^SQLITE_\w+: sqlite3 result code \d+: /, '') })); return }
  const num = j => rows.length && rows.every(r => typeof r[j] === 'number');
  if (cols.length === 3 && num(0) && num(2)) { const keys = [...new Set(rows.map(r => r[1]))].slice(0, 8), colony = cols[1] === 'colony';
    out.append(lines(keys.map((k, i) => ({ name: colony ? (k ? 'the other colony' : 'yours') : String(k), colour: PAL[colony ? k : i], pts: rows.filter(r => r[1] === k).map(r => [r[0], r[2]]) })), { xLabel: cols[0], yLabel: cols[2] })) }
  else if (cols.length >= 2 && num(0) && num(1)) out.append(lines([{ name: cols[1], colour: PAL[2], pts: rows.map(r => [r[0], r[1]]) }], { xLabel: cols[0], yLabel: cols[1] }));
  else if (cols.length >= 2 && num(1)) out.append(bars(rows.slice(0, 14)));
  const tb = el('table', { className: 'rows' }); tb.append(el('tr', {}, ...cols.map(c => el('th', { textContent: c }))));
  for (const r of rows.slice(0, 40)) tb.append(el('tr', {}, ...r.map(v => el('td', { textContent: typeof v === 'number' ? +v.toFixed(3) : String(v ?? '') }))));
  out.append(tb);
}

// ---- start: an idle round behind the splicer, and the first-run lines
side(0); side(1); release(true); pause(false);
if (!store1.get('bloom-seen')) {
  $('#card').append(el('h2', { textContent: 'Bloom' }),
    el('p', { textContent: 'Two colonies of glowing creatures share one sea. You do not steer them.' }),
    el('p', { textContent: 'You splice genes into your founders, release them, and watch: they eat, breed, mix their genes, mutate and fight. The colony with more alive at the end wins.' }),
    el('p', { textContent: 'Genes are Sprout. Two that take the same body slot clash, and Sprout refuses them; a child born with a clash is stillborn.' }),
    el('p', { className: 'note', textContent: 'Space or a tap pauses. Every generation is kept in SQLite: drag the bar to go back.' }),
    el('p', {}, el('button', { className: 'go', textContent: 'Splice', onclick: () => { store1.set('bloom-seen', '1'); $('#cover').hidden = true } })));
  $('#cover').hidden = false;
}
requestAnimationFrame(frame);
window.bloom = { world, db, S, R };
