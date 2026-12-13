// Bloom's page: the splicer and its designers (you, a second player, the rival's plain strategy, the browser's own
// model, Claude with your key, or the mutagen), the arena, the turn loop's controls, the generations scrubber, evolution
// (mutation you tune, lineages, fitness) and the SQL side panel.
import { genes, store, World, check, adopt, W, H, GEN, ROUND, SLOTS } from './world.js';
import { renderer, drawTerrain } from './draw.js';
import { physics as worldPhysics } from './physics.js';
import * as D from './designers.js';
import { play } from './play.js';
import { colourBlock, libraryWords } from '../../host/colour.js';   // Sprout in colour, as the editor colours it
const $ = s => document.querySelector(s), el = (t, a = {}, ...kids) => { const e = Object.assign(document.createElement(t), a); e.append(...kids); return e };
const store1 = { get: k => { try { return localStorage.getItem(k) } catch { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch {} } };
const K = n => Math.round(n).toLocaleString('en-CA');
const HUE = ['you', 'player 2', 'the rival', 'Claude', "the browser's model", 'chance'];   // the designers; their colours are PAL's first six
const MARK = { you: 0, player: 1, rival: 2, claude: 3, device: 4, mutagen: 5 };
const PAL = ['#3ad7ea', '#ff4fa8', '#f2c94c', '#b48cff', '#7da4ff', '#a4abb6', '#7da4ff', '#d9d4c7', '#f2c94c', '#ff7a8a', '#7da4ff', '#d9d4c7', '#e58fd0'];

let R2 = null, R3 = null;
const S = await genes(), db = await store(), world = new World(S, db), P = await play(S, db); worldPhysics(world, W, H);   // one world: sea, shore, land and physics, whichever camera
let canvas = $('#arena'), R = await renderer(canvas, W, H, r => { if (R3 && R === R3) { R2 = r; $('#arena').hidden = true } else R = r; canvas = $('#arena'); canvas.onclick = e => tap(e); toast('WebGPU stopped here; drawing on the canvas instead.') });
const slotOf = n => { const t = S.C.toJS(S.cell(n)); return SLOTS.concat(['size', 'mind']).find(s => typeof t[s] === 'string') ?? '' };
const META = Object.fromEntries(S.names.map(n => [n, { slot: slotOf(n), family: S.family(n) }]));
// the colonies: who designs each one's founders
const sides = [{ who: 'you', picks: ['forages', 'swarms', 'courts'] }, { who: 'rival', picks: [] }, { who: 'off', picks: ['tiny', 'forages', 'splits-when-fed'] }];
let said = [];
const phone = () => matchMedia('(max-width: 860px)').matches;
let mode = {}, sandboxOn = false, armed = null, editing = 0, paused = false, speed = 1, acc = 0, playing = false, lastWin = [], fps = 60, frames = 0, fpsAt = performance.now(), ff = 0, wallAt = performance.now(), turnsAt = 0, tpm = 0;
const WHO = { you: 'you', player: 'a second player', rival: "the rival's plain strategy", device: "the browser's own model", claude: 'Claude, with your key', mutagen: 'the mutagen (chance)', off: 'nobody: no third group of founders' };
const label = () => '';
const sideLabel = k => sides[k].who === 'you' ? 'you' : sides[k].who === 'player' ? `player ${k + 1}` : sides[k].who === 'rival' ? 'the rival' : sides[k].who === 'device' ? "the browser's model" : sides[k].who === 'claude' ? 'Claude' : sides[k].who === 'mutagen' ? 'the mutagen' : '';
const live = () => sides.filter(s => s.who !== 'off');

// ---- the splicer: genes joined in Sprout as you tap; a clash is Sprout's own error, shown as the rule it is
function sprout(gs) { return gs.length ? '[] ' + gs.map(g => `<span class="w">..</span> ${g}`).join(' ') : '[]' }
function splicer() {
  const k = editing, s = sides[k];
  $('#sidetabs').replaceChildren(...sides.map((x, j) => el('button', { className: 'small', textContent: `Founders ${j + 1}${x.who === 'off' ? ' (off)' : ''}`, style: `border-color:${PAL[j]};${j === k ? `color:${PAL[j]};box-shadow:0 0 10px -3px ${PAL[j]}` : ''}`, onclick: () => { editing = j; splicer() } })));
  const who = $('#who'); who.replaceChildren(...Object.entries(WHO).filter(([w]) => w !== 'off' || k === 2).filter(([w]) => w !== 'you' || k === 0).map(([w, t]) => el('option', { value: w, textContent: t, selected: w === s.who })));
  who.onchange = () => { s.who = who.value; splicer() };
  $('#side').style.color = PAL[k];
  const box = $('#ga'); box.textContent = '';
  const groups = [['mouth', 'Mouths'], ['skin', 'Skins'], ['tail', 'Tails'], ['heart', 'Hearts'], ['gut', 'Guts'], ['size', 'Size'], ['', 'Any number'], ['mind', 'Wild minds']];
  for (const [slot, name] of groups) { const gs = S.names.filter(n => (META[n]?.slot ?? '') === slot); if (!gs.length) continue;
    box.append(el('div', { className: 'slotname', textContent: name + (slot && slot !== 'size' ? ': one each' : '') }));
    const row = el('div', { className: 'genes' });
    for (const g of gs) { const b = el('button', { className: 'gene' + (META[g]?.family === 'wild' ? ' wild' : ''), textContent: g, title: S.notes[g] });
      b.setAttribute('aria-pressed', s.picks.includes(g)); b.onclick = () => { s.picks = s.picks.includes(g) ? s.picks.filter(x => x !== g) : s.picks.length < 6 ? [...s.picks, g] : s.picks; splicer() };
      b.onmouseenter = b.onfocus = () => { $('#note').replaceChildren(`${g} (${META[g]?.family ?? 'steady'}): ${S.notes[g]} `, el('a', { href: '#', textContent: 'its Sprout', onclick: ev => { ev.preventDefault(); showCode(g) } })) };
      b.oncontextmenu = ev => { ev.preventDefault(); showCode(g) }; row.append(b) }
    box.append(row) }
  box.style.color = PAL[k];
  const c = world.combo(s.picks), at = $('#ca');
  $('#sa').innerHTML = `founder : ${sprout(s.picks)}`; at.innerHTML = '';
  if (c.clash) { const two = s.picks.filter(g => META[g]?.slot === c.slot);
    at.append(el('div', { className: 'clash' }, el('b', { textContent: 'Sprout refuses this founder' }), el('code', { textContent: c.clash }),
      el('div', { className: 'note', textContent: `${two.join(' and ')} both take the ${c.slot}: a creature has one. Leave one out.` }))) }
  else if (!s.picks.length) at.append(el('div', { className: 'note', textContent: 'No genes: it drifts, and nibbles what bumps into it.' }));
  else { at.append(el('div', { className: 'note', textContent: `Its life: ${c.life.map(([p, d]) => `wait for ${['food in reach', 'carrion in reach', 'prey in reach', 'full', 'a mate'][p]}, then ${d}`).join('; ')}.` }));
    if (c.broken) at.append(el('div', { className: 'note warn', textContent: `A wild gene here lacks its partner (${s.picks.filter(g => META[g]?.family === 'wild').map(g => `${g} needs ${S.C.toJS(S.cell(g))[g]?.needs}`).join('; ')}): it will cost its carrier dearly.` })) }
  $('#design').hidden = !['device', 'claude', 'mutagen'].includes(s.who);
  $('#models').hidden = !['device', 'claude'].includes(s.who);
  if (!$('#models').hidden) D.picker($('#models'), s.who);
  $('#release').disabled = live().some(x => x.who !== 'rival' && world.combo(x.picks).clash);
}
function rivalGenes() {   // genes.sp's rival, then any that clash with one before it dropped, as the splicer would refuse it
  const want = S.C.toJS(S.call('rival', lastWin.length ? lastWin : sides[0].picks)), out = [];
  for (const g of want) if (!world.combo([...out, g]).clash) out.push(g); return out;
}
// the default sea: more than one body plan from the start, so species split, rise and fall without anyone touching it
const MIX = [[['hunts', 'spines', 'splits-when-fed'], 2], [['tiny', 'forages', 'splits-when-fed', 'restless'], 5], [['giant', 'gulper', 'slow-heart', 'armoured'], 5],
  [['builds-reefs', 'forages', 'courts', 'fins'], 2], [['symbiont', 'drifts', 'forages', 'courts'], 5], [['hive-mind', 'swarms', 'forages', 'courts'], 5]];
const present = () => world.counts().map((n, d) => [n, d]).filter(([n]) => n > 0).map(([, d]) => d);
$('#release').onclick = () => release();
function release(quiet, o = {}) {
  for (const s of sides) if (s.who === 'rival') s.picks = rivalGenes();
  const on = sides.map((s, k) => [s, k]).filter(([s, k]) => s.who !== 'off' && !(o.sandbox && k > 0));
  world.mutation = { rate: +$('#rate').value / 100, families: $('#fams').value, tolerance: +$('#tol').value / 10 };
  world.foreverNext = !o.challenge && !o.sandbox && $('#length').value === 'forever';
  const natural = world.naturalNext = !o.sides && !o.challenge && !o.sandbox && !o.climb && world.foreverNext && sides.slice(1).every(s => s.who === 'rival' || s.who === 'off');
  const groups = o.sides ? o.sides.map((g, k) => [g, k === 0 ? 0 : 2]) : natural ? [[sides[0].picks, MARK[sides[0].who]], ...MIX] : on.map(([s]) => [s.picks, MARK[s.who] ?? 0]);
  world.climb = { won: null, shown: true };   // in any sea, the first lineage on the high ground is a moment; the Climb makes it the goal
  for (let g = groups.length - 1; g >= 0; g--) if (world.combo(groups[g][0]).clash) groups.splice(g, 1);   // a founder Sprout refuses can't be released
  world.start(groups.map(g => g[0]), o.seed ?? (Date.now() & 0xffff) + 1, groups.map(g => g[1])); playing = !quiet && !o.sandbox; pause(false); mode = o; sandboxOn = !!o.sandbox;
  if (o.drops) { world.dropsAt = new Map(); for (const [t, name, x, y] of o.drops) if (P.cells[name]) (world.dropsAt.get(t) ?? world.dropsAt.set(t, []).get(t)).push({ name, x, y, cell: P.cells[name] }) }
  if (o.sea && P.cells[o.sea]) world.drop(P.cells[o.sea], W / 2, H / 2, o.sea);
  $('#hud').replaceChildren();
  $('#cover').hidden = true; if (!quiet) { tab('watch'); sheet(false) } said = []; news.length = 0; $('#news').innerHTML = '<p class="note">None yet: a combination\'s brain is compiled once 80 of it are alive.</p>';
  wallAt = performance.now(); turnsAt = 0;
}

// ---- designers: a model or the mutagen proposes; Sprout checks; you accept, edit or reject (AI proposes, people apply)
$('#ask').onclick = async () => {
  const k = editing, s = sides[k], out = $('#proposal'); out.replaceChildren(el('p', { className: 'note', textContent: `Asking ${WHO[s.who]}…` }));
  const stats = D.stats(db, world.round);
  try { const p = await D.propose(s.who, { S, stats, picks: s.picks, check: src => check(S, src), splice: (names, made) => trial(names, made) });
    show(p, k) }
  catch (e) { out.replaceChildren(el('p', { className: 'err', textContent: e.message }), ...(s.who !== 'mutagen' ? [el('button', { className: 'small', textContent: 'Use the mutagen instead', onclick: () => { s.who = 'mutagen'; splicer(); $('#ask').click() } })] : [])) }
};
function trial(names, made) {   // would these genes splice? Sprout's join, with a new gene's cell in place of its name
  const { C, up, w } = S; try { C.call(w('join-genes'), C.list(names.map(n => made && n === made.name ? made.cell : S.cell(n))), up); return null } catch (e) { return e.msg ?? e.message }
}
function show(p, k) {
  const out = $('#proposal'), src = el('textarea', { value: p.gene ?? '', spellcheck: false, ariaLabel: 'the new gene, in Sprout' }), why = el('p', { textContent: p.why });
  out.replaceChildren(el('div', { className: 'card', style: `border-color:${PAL[k]}` },
    el('b', { style: `color:${PAL[k]}`, textContent: `${p.by} proposes` }), why,
    ...(p.gene ? [el('div', { className: 'slotname', textContent: 'A new gene, in Sprout (you can edit it)' }), src] : []),
    el('p', { className: 'note', textContent: `Founders: ${p.splice.join(' + ')}` }),
    el('p', { className: 'note', textContent: p.checks }),
    ...(p.tries > 1 ? [el('p', { className: 'note', textContent: `Its first try failed Sprout's check (${p.first}); it was given the error and tried once more.` })] : []),
    el('p', {}, el('button', { className: 'go', textContent: 'Accept', onclick: () => accept(p, src.value, k) }), ' ', el('button', { className: 'small', textContent: 'Reject', onclick: () => out.replaceChildren(el('p', { className: 'note', textContent: 'Rejected: nothing changed.' })) }))));
}
function accept(p, src, k) {
  let made = null;
  if (src.trim()) { try { made = check(S, src) } catch (e) { $('#proposal').prepend(el('div', { className: 'clash' }, el('b', { textContent: 'Sprout refuses this gene' }), el('code', { textContent: e.message }))); return }
    const clash = trial(p.splice.map(n => n === p.name ? made.name : n), made); if (clash) { $('#proposal').prepend(el('div', { className: 'clash' }, el('b', { textContent: 'Sprout refuses these founders' }), el('code', { textContent: clash }))); return }
    made.family = /family : "wild"/.test(src) ? 'wild' : 'steady'; adopt(S, made, `${p.why} (designed by ${p.by})`); META[made.name] = { slot: slotOf(made.name), family: made.family };
    db.exec({ sql: 'insert into designed values (?, ?, ?, ?, ?)', bind: [world.round, p.by, made.name, src, p.why] }) }
  sides[k].picks = p.splice.map(n => made && n === p.name ? made.name : n).filter(n => S.names.includes(n));
  $('#proposal').replaceChildren(el('p', { className: 'note', textContent: `Accepted: ${sides[k].picks.join(' + ')} are founders ${k + 1}, marked as ${WHO[sides[k].who]}'s.` })); splicer();
}
db.exec('create table designed (round integer, by text, gene text, source text, why text)');

// ---- tabs, controls
function tab(p) { if (p === 'code') { codePane(); if (!$('#newgene').children.length) newGene() } const top = ['splice', 'watch'].includes(p) ? p : 'more'; for (const b of document.querySelectorAll('.tabs button')) b.setAttribute('aria-selected', b.dataset.p === top); for (const s of document.querySelectorAll('.pane')) s.hidden = s.id !== 'p-' + p; if (p === 'watch') panel(); if (p === 'sandbox') tray(); if (p === 'play') playPane() }
for (const b of document.querySelectorAll('.tabs button')) b.onclick = () => tab(b.dataset.p);
for (const b of document.querySelectorAll('.morelist button[data-go]')) b.onclick = () => tab(b.dataset.go);
// the bar: one main action (Release, then Pause and Play), speed and 3D; Step, Fast-forward and the history bar one tap away on a phone
$('#tint').onchange = e => { world.tint = e.target.value; caption() };
$('#more').onclick = () => { const open = !$('#bar').classList.contains('open'); $('#bar').classList.toggle('open', open); $('.extra').hidden = !open; $('#more').setAttribute('aria-expanded', open) };
function pause(v) { paused = v; $('#play').textContent = paused ? 'Play' : 'Pause' }
$('#play').onclick = () => pause(!paused);
$('#step').onclick = () => { pause(true); turn() };
$('#speed').onchange = e => speed = +e.target.value;
$('#ff').onclick = () => { ff = world.turn + 10 * GEN; pause(false); toast('Fast-forward: ten generations, drawn now and then.') };
$('#rate').oninput = () => { $('#ratev').textContent = $('#rate').value + '%'; $('#tolv').textContent = (+$('#tol').value / 10).toFixed(1); if (world.mutation) world.mutation.rate = +$('#rate').value / 100 };
$('#tol').oninput = () => { $('#tolv').textContent = (+$('#tol').value / 10).toFixed(1); if (world.mutation) { world.mutation.tolerance = +$('#tol').value / 10; world.dists = null } };
$('#fams').onchange = () => { if (world.mutation) world.mutation.families = $('#fams').value };
canvas.onclick = e => tap(e);
addEventListener('keydown', e => { if (e.target.closest('textarea, input, select')) return; if (e.key === ' ') { e.preventDefault(); pause(!paused) } else if (e.key === '.') { pause(true); turn() } });
$('#scrub').oninput = e => { pause(true); world.back(+e.target.value); toast(`Back to generation ${e.target.value}: the world as SQLite kept it. Play to watch it again.`) };

// ---- sound: off until asked
// ---- sound: off until asked; a small calm palette, synthesized (no files), through one volume and a gentle limiter, so
// many events at once don't pile up: births a soft pluck on a pentatonic scale, a new species a rising pair, a takeover a
// low warm chord, an extinction a falling tone, a drop a soft thud, an unlock a little arpeggio
let audio = null, out = null, last = {};
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16];
$('#sound').onclick = () => { if (audio) { audio.close(); audio = null } else { audio = new AudioContext(); const lim = audio.createDynamicsCompressor(); lim.threshold.value = -24; lim.ratio.value = 8; out = audio.createGain(); out.gain.value = +$('#volume').value / 100; out.connect(lim).connect(audio.destination) }
  $('#sound').textContent = audio ? 'Sound on' : 'Sound off'; $('#sound').setAttribute('aria-pressed', !!audio); $('#volume').hidden = !audio };
$('#volume').oninput = e => { if (out) out.gain.value = +e.target.value / 100 };
function tone(f, at, len, v, type = 'sine') { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + at;
  o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.05); return o }
function sound(kind) {   // each kind at most every so often, so a busy sea stays calm
  if (!audio || ff) return; const now = performance.now(), gap = { born: 180, species: 1500, takeover: 3000, extinct: 1500, drop: 200, unlock: 1500 }[kind] ?? 500; if (now - (last[kind] ?? 0) < gap) return; last[kind] = now;
  const n = r => 220 * 2 ** (r / 12);
  if (kind === 'born') tone(n(12 + SCALE[Math.floor(Math.random() * SCALE.length)]), 0, 0.5, 0.025, 'triangle');
  else if (kind === 'species') { tone(n(19), 0, 0.7, 0.05); tone(n(26), 0.12, 0.9, 0.05) }
  else if (kind === 'takeover') for (const r of [0, 4, 7]) tone(n(r - 12), 0, 1.6, 0.04, 'triangle');
  else if (kind === 'extinct') { const o = tone(n(7), 0, 1.2, 0.04); o.frequency.exponentialRampToValueAtTime(n(-5), audio.currentTime + 1.1) }
  else if (kind === 'drop') { const o = tone(90, 0, 0.35, 0.08); o.frequency.exponentialRampToValueAtTime(45, audio.currentTime + 0.3) }
  else if (kind === 'unlock') [0, 4, 7, 12].forEach((r, k) => tone(n(24 + r), k * 0.09, 0.6, 0.035));
}
const ping = () => {};   // the old one-note sounds, replaced by the palette

// ---- the turn loop
const toasts = $('#toast'); function toast(s) { const d = el('div', { textContent: s }); toasts.append(d); setTimeout(() => d.remove(), 5000); while (toasts.children.length > 3) toasts.firstChild.remove() }
const news = [];
function turn() {
  try { world.step() } catch (e) { pause(true); toast('This turn was undone: ' + e.message); console.error(e); return false }
  const ev = world.ev; if (ev.born) sound('born');
  for (const n of world.news.splice(0)) { news.unshift(n); const c = n.c, x = c.js / c.wasm;
    say(`${c.key} became common: its creatures now think every few turns.`); void x; }
  if (world.turn % GEN === 0) P.discover(world, t => { say(t); world.moment(t.replace(/\.$/, '')); sound(/^Unlocked/.test(t) ? 'unlock' : /took over/.test(t) ? 'takeover' : 'species'); burst(); ping(1175, 0.05) });
  if (playing && world.ending()) { end(); return false } return true;
}
function end() {
  playing = false; ff = 0; pause(true); const win = world.finish(), counts = world.counts(), on = sides.map((s, k) => k).filter(k => sides[k].who !== 'off');
  lastWin = sides[0].picks;
  const best = db.selectArrays(`select c.key, max(s.gen) - min(s.gen) + 1 from census s join combos c on c.id = s.combo where s.round = ? group by s.combo order by 2 desc, sum(n) desc limit 3`, [world.round]);
  const code = P.code(world, on.map(k => sides[k].picks)), link = `${location.origin}${location.pathname}#replay=${code}`;
  const story = [];
  if (mode.challenge) { const ch = mode.challenge, j = P.judge(ch, world, 0), was = P.keep.selectValue('select stars from bloom_stars where id = ?', [ch.id]) ?? 0;
    if (j.stars >= was) P.keep.exec({ sql: 'insert or replace into bloom_stars values (?, ?, ?, ?)', bind: [ch.id, j.stars, isFinite(j.value) ? j.value : null, code] });
    story.push(`${ch.goal}: ${'★'.repeat(j.stars)}${'☆'.repeat(3 - j.stars)} (${isFinite(j.value) ? +j.value.toFixed(2) : 'not reached'}; stars at ${ch.stars.join(', ')})`); if (j.stars) ping(1568, 0.05) }
  const longest = db.selectValue('select max(g) from (select max(s.gen) - min(s.gen) + 1 g from census s where s.round = ? and s.colony = 0 group by s.combo)', [world.round]) ?? 0;
  if (P.best('longest lineage (generations)', longest, code)) story.push(`Your longest lineage yet: ${longest} generations.`);
  $('#card').innerHTML = ''; $('#card').append(
    el('h2', { textContent: win < 0 ? 'A draw' : `${HUE[win][0].toUpperCase() + HUE[win].slice(1)} ${win === 0 ? 'hold' : 'holds'} the most of the sea's genes` }),
    ...story.map(t => el('p', { textContent: t })),
    el('p', { className: 'note' }, 'Replay this sea: ', el('a', { href: link, textContent: 'a link with the seed, the founders and the drops' })),
    el('p', { textContent: world.shares().map((s, d) => [s, d]).filter(([s]) => s.share > 0.005).map(([s, d]) => `${HUE[d]}: ${Math.round(s.share * 100)}%`).join(', ') + ` of the living genes after ${K(world.turn)} turns.` }),
    el('p', { className: 'note', textContent: 'Lived longest: ' + best.map(([k, g]) => `${k || 'no genes'} (${g} generations)`).join('; ') }),
    el('p', {}, el('button', { className: 'go', textContent: 'Splice again', onclick: () => { $('#cover').hidden = true; tab('splice'); splicer() } }), ' ', el('button', { className: 'small', textContent: 'Ask SQLite what worked', onclick: () => { $('#cover').hidden = true; tab('ask') } })));
  $('#cover').hidden = false;
}
function view() {
  const dpr = bloomDPR(), cw = Math.round(canvas.clientWidth * dpr), ch = Math.round(canvas.clientHeight * dpr);
  if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch }
  const rot = ch > cw * 1.15, w = rot ? H : W, h = rot ? W : H;   // a tall screen: the sea turned a quarter, to fill it
  const s = Math.min(cw / w, ch / h) * 0.98; return { rot, sx: 2 * s / cw, ox: -w * s / cw, sy: -2 * s / ch, oy: h * s / ch };
}
let t0 = 0, drawn = 0;
// max speed: turns as fast as they go, about 45 ms of turns a frame so the page still answers; drawn once a second, or not at all
let maxOn = false, noScreen = false, maxAt = 0, maxTurns = 0, gps = 0;
$('#max').onclick = () => { maxOn = !maxOn; $('#max').setAttribute('aria-pressed', maxOn); $('#max').textContent = maxOn ? 'Max: on' : 'Max'; $('#maxread').hidden = !maxOn; if (maxOn) { pause(false); maxAt = performance.now(); maxTurns = world.turn } else { noScreen = false; $('#stage').classList.remove('dark') } };
$('#noscreen').onclick = () => { noScreen = !noScreen; $('#noscreen').textContent = noScreen ? 'Show the sea' : 'No screen'; $('#stage').classList.toggle('dark', noScreen) };
// pixel density: the screen's own up to 2 on a desk, 1.5 on a phone; lowered while frames run long, raised again when they don't
const base = () => matchMedia('(max-width: 860px)').matches ? 1.5 : 2; let dprCap = base(), slow = 0, quick = 0, lastFrame = 0;
const bloomDPR = globalThis.bloomDPR = () => screensaverOn ? Math.min(devicePixelRatio || 1, Math.sqrt(3840 * 2160 / (canvas.clientWidth * canvas.clientHeight || 1))) : Math.min(dprCap, devicePixelRatio || 1);   // the screensaver: the screen's own pixels, up to 4K
function adapt(now) { const dt = now - lastFrame; lastFrame = now; if (dt > 2000 || maxOn || screensaverOn) return;   // two seconds of long frames lower it, eight of quick ones raise it
  if (dt > 34) { slow += dt; quick = 0 } else if (dt < 20) { quick += dt; slow = 0 }
  if (slow > 2000 && dprCap > 1) { dprCap = Math.max(1, dprCap - 0.5); slow = 0 } else if (quick > 8000 && dprCap < base()) { dprCap = Math.min(base(), dprCap + 0.5); quick = 0 } }
function frame(now) {
  adapt(now);
  if (!paused) { acc += ff || maxOn ? 1e9 : speed; const t = performance.now(), budget = maxOn ? 45 : ff ? 60 : 14; let k = 0;
    while (acc >= 1 && (k === 0 || performance.now() - t < budget)) { if (!turn()) break; acc--; k++; if (ff && world.turn >= ff) { ff = 0; acc = 0; toast('Ten generations later.'); break } } acc = Math.min(acc, 1) }
  if (maxOn && now - maxAt > 500) { gps = (world.turn - maxTurns) / GEN * 1000 / (now - maxAt); maxAt = now; maxTurns = world.turn; const sp = new Set(); for (let i = 0; i < world.A.n; i++) if (world.A.alive[i]) sp.add(world.A.sp[i]);
    $('#maxread').firstElementChild.textContent = `${gps.toFixed(1)} generations a second · generation ${world.turn / GEN | 0} · ${sp.size} species alive · ${said.at(-1)?.[1] ?? $('#caption').textContent}` }
  if (maxOn ? !noScreen && now - drawn > 1000 : (!ff || now - drawn > 250)) { const v = view(); if (R !== R3) { const t = $('#terrain'); if (t.width !== canvas.width || t.height !== canvas.height) { t.width = canvas.width; t.height = canvas.height; t.key = null } drawTerrain(t, v, W, H) } R.draw(world, v, now / 16); drawn = now } frames++;
  if (now - fpsAt > 500) { fps = frames * 1000 / (now - fpsAt); frames = 0; fpsAt = now; hud() }
  if (now - wallAt > 5000) { tpm = (world.turn - turnsAt) * 60000 / (now - wallAt); wallAt = now; turnsAt = world.turn }
  if (now - t0 > (maxOn ? 400 : 1500) && !$('#p-watch').hidden) { t0 = now; panel() }
  requestAnimationFrame(frame);
}
// the screensaver (the owner, 13DEC2026, for an 82-inch 4K screen): full screen, no controls and no cursor, a fresh sea
// that goes on forever and is seeded again if it dies out; any key, click or touch leaves
let screensaverOn = false, screensaverAt = 0, wake = null;
function screensaver(on) {
  if (on === screensaverOn) return; screensaverOn = on; screensaverAt = performance.now(); document.body.classList.toggle('screensaver', on);
  if (on) { if (maxOn) $('#max').click(); ff = 0; speed = 1; $('#speed').value = '1'; $('#length').value = 'forever'; release(true); sheet(false);
    document.documentElement.requestFullscreen?.()?.catch(() => {}); navigator.wakeLock?.request('screen').then(w => wake = w, () => {}) }   // full screen where allowed, else the window
  else { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); wake?.release().catch(() => {}); wake = null }
}
$('#screensaver').onclick = () => screensaver(true);
const swallow = e => e.stopPropagation();   // the click after the touch that leaves: not a tap on the sea
for (const kind of ['keydown', 'pointerdown']) addEventListener(kind, e => { if (!screensaverOn || performance.now() - screensaverAt < 400) return;
  e.preventDefault(); e.stopImmediatePropagation(); screensaver(false); addEventListener('click', swallow, true); setTimeout(() => removeEventListener('click', swallow, true), 600) }, true);
document.addEventListener('fullscreenchange', () => { if (screensaverOn && !document.fullscreenElement && performance.now() - screensaverAt > 400) screensaver(false) });   // Escape
setInterval(() => { if (screensaverOn && !world.alive()) release(true) }, 2000);
function hud() {
  const sh = world.shares();   // credit follows genes: each designer's share of the living sea's genes
  const designed = sh.filter((s, d) => d !== 5 && s.share >= 0.01).length + (sh[5].share >= 0.01 ? 1 : 0);
  if (designed < 2) { const A = world.A, sp = new Set(); for (let i = 0; i < A.n; i++) if (A.alive[i]) sp.add(A.sp[i]);
    $('#hud').replaceChildren(el('div', {}, el('div', { className: 'n', textContent: K(sp.size) }), el('div', { className: 'who', textContent: 'species alive' })), el('div', {}, el('div', { className: 'n', textContent: K(world.alive()) }), el('div', { className: 'who', textContent: 'creatures' }))) }
  else $('#hud').replaceChildren(...sh.map((s, d) => [s, d]).filter(([s]) => s.share >= 0.005).map(([s, d]) => el('div', { style: `color:${PAL[d]}` }, el('div', { className: 'n', textContent: Math.round(s.share * 100) + '%' }), el('div', { className: 'who', textContent: `of the genes: ${HUE[d]}` }))));
  if (R3) { $('#film').setAttribute('aria-pressed', R3.o.film); $('#film').textContent = R3.o.film ? 'Filming' : 'Film' }
  const gen = world.turn / GEN | 0, left = Math.max(0, ROUND - world.turn), secs = tpm > 0 ? left / (tpm / 60) : NaN;
  const goal = mode.climb && world.climb && !world.climb.won ? 'The climb: first to walk out of the sea and reach the high ground' : sandboxOn ? 'Sandbox: no win or lose' : world.forever ? 'Forever: one sea, species rise and fall, no end' : mode.challenge ? mode.challenge.goal : 'Goal: the most alive when time runs out';
  const time = sandboxOn || world.forever ? `generation ${gen}` : `${isFinite(secs) ? `about ${Math.floor(secs / 60)}:${String(Math.floor(secs % 60)).padStart(2, '0')} left` : `${K(left)} turns left`} · generation ${gen}`;
  $('#clock').innerHTML = `<span class="g">${goal}<br></span>${time}${ff ? ' · fast-forward' : ''}`; $('#goal').textContent = goal;
  const sc = $('#scrub'); sc.max = gen; if (!paused || document.activeElement !== sc) sc.value = gen; $('#gen').textContent = `gen ${gen}`;
}

// ---- the watch panel: SQLite's census as charts, the lineages, the combinations alive, what was compiled, this device
function lines(series, { xLabel = 'generation', yLabel = '', mark } = {}) {   // one y axis; colour is each series' identity; a legend
  const all = series.flatMap(s => s.pts); if (!all.length) return el('p', { className: 'note', textContent: 'Nothing yet.' });
  const w = 340, h = 150, l = 36, b = 20, xs = all.map(p => p[0]), ys = all.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs, x0 + 1), y1 = Math.max(...ys, 1) * 1.05;
  const X = x => l + (x - x0) / (x1 - x0) * (w - l - 6), Y = y => h - b - y / y1 * (h - b - 6);
  let svg = `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${yLabel} by ${xLabel}">`;
  for (const f of [0, 0.5, 1]) { const y = y1 * f; svg += `<line x1="${l}" x2="${w - 6}" y1="${Y(y)}" y2="${Y(y)}" stroke="var(--line)"/><text x="${l - 4}" y="${Y(y) + 3}" text-anchor="end">${y >= 100 ? K(y) : +y.toFixed(1)}</text>` }
  svg += `<text x="${l}" y="${h - 4}">${x0}</text><text x="${w - 6}" y="${h - 4}" text-anchor="end">${x1} ${xLabel}</text>`;
  if (mark != null && mark >= x0 && mark <= x1) svg += `<line x1="${X(mark)}" x2="${X(mark)}" y1="4" y2="${h - b}" stroke="#8592ad" stroke-dasharray="3 3"/>`;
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
function tree(at) {   // the family tree: each combination joined to the one it came from, placed by the generation it first appeared; filled and sized by how many were alive at the generation the bar is on
  const rows = db.selectArrays('select c.id, c.key, c.parent, min(s.gen), c.wild, c.broken from combos c join census s on s.combo = c.id where s.round = ? group by c.id', [world.round]); if (!rows.length) return el('p', { className: 'note', textContent: 'No lineages yet.' });
  const alive = new Map(db.selectArrays('select combo, sum(n) from census where round = ? and gen = ? group by combo', [world.round, at]));
  const peak = new Map(db.selectArrays('select combo, max(n) from census where round = ? group by combo', [world.round]));
  const by = new Map(rows.map(x => [x[0], x])), keep = rows.filter(r => (peak.get(r[0]) ?? 0) >= 5 || r[2] == null).slice(0, 80), ids = new Set(keep.map(r => r[0]));
  const root = r => { let p = r; while (p && p[2] != null && by.get(p[2])) p = by.get(p[2]); return p[0] };
  const colOf = new Map(db.selectArrays('select combo, colony from census where round = ? group by combo', [world.round]));
  const w = 340, h = Math.max(120, keep.length * 9 + 20), maxg = Math.max(1, ...keep.map(r => r[3]), at), X = g => 10 + g / maxg * (w - 20);
  keep.sort((a, b) => root(a) - root(b) || a[3] - b[3]); const Y = new Map(keep.map((r, i) => [r[0], 12 + i * (h - 24) / Math.max(1, keep.length - 1)]));
  let svg = `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="lineages">`;
  for (const r of keep) if (r[2] != null && ids.has(r[2])) svg += `<path d="M${X(by.get(r[2])[3])},${Y.get(r[2])} H${X(r[3])} V${Y.get(r[0])}" fill="none" stroke="var(--line)"/>`;
  svg += `<line x1="${X(at)}" x2="${X(at)}" y1="0" y2="${h}" stroke="#8592ad" stroke-dasharray="3 3"/>`;
  for (const r of keep) { const n = alive.get(r[0]) ?? 0, c = PAL[colOf.get(r[0]) ?? 0];
    svg += `<circle cx="${X(r[3])}" cy="${Y.get(r[0])}" r="${n ? 2 + Math.sqrt(n) / 3 : 1.5}" fill="${n ? c : 'none'}" stroke="${c}" ${r[4] && !r[5] ? 'stroke-width="2"' : ''}><title>${r[1]}: ${n} alive at generation ${at}</title></circle>` }
  const born = new Map((world.species ?? []).filter(s => s.parent != null).map(s => [s.combo, s.name]));
  for (const r of keep) if (born.has(r[0])) svg += `<text x="${Math.min(w - 120, X(r[3]) + 6)}" y="${Y.get(r[0]) + 3}" style="fill:#f2c94c">${born.get(r[0]).replace(/^the /, '')}</text>`;
  const d = el('div'); d.innerHTML = svg + '</svg>'; d.append(el('div', { className: 'legend', textContent: 'Each dot a gene combination, placed by the generation it first appeared and joined to the one it came from; filled and sized by how many were alive at the generation the bar is on. Named in yellow where a new species split off.' })); return d;
}
function panel() {
  const on = present(), gen = +$('#scrub').value;
  const rows = db.selectArrays('select gen, colony, sum(n) from census where round = ? group by gen, colony order by gen', [world.round]), shr = db.selectArrays('select gen, designer, share from shares where round = ? order by gen', [world.round]);
  const ds = [...new Set(shr.map(r => r[1]))];
  $('#chart').replaceChildren(lines(ds.map(d => ({ name: HUE[d], colour: PAL[d], pts: shr.filter(r => r[1] === d).map(r => [r[0], r[2] * 100]) })), { yLabel: '% of the genes', mark: gen }));
  // fitness: each leading combination's share of the creatures its designer's lineages hold
  const top = db.selectArrays('select combo, c.key from census s join combos c on c.id = s.combo where s.round = ? group by combo order by sum(n) desc limit 5', [world.round]);
  const tot = new Map(); for (const r of rows) tot.set(r[0], (tot.get(r[0]) ?? 0) + r[2]);   // the whole sea, each generation
  const fit = top.map(([id, key], i) => ({ name: key || 'no genes', colour: PAL[(i + 3) % PAL.length], pts: db.selectArrays('select gen, sum(n) from census where round = ? and combo = ? group by gen order by gen', [world.round, id]).map(([g, n]) => [g, 100 * n / (tot.get(g) || 1)]) }));
  $('#fitness').replaceChildren(lines(fit, { yLabel: '% of the sea', mark: gen }));
  $('#tree').replaceChildren(tree(gen));
  { const en = db.selectArrays('select kind, name, sum(amount) from energy where round = ? and gen >= ? group by kind, name', [world.round, gen - 5]);   // the last five generations
    $('#energyin').replaceChildren(bars(en.filter(r => r[0] === 'food').sort((p, q) => q[2] - p[2]).map(r => [r[1], r[2]])));
    $('#energyout').replaceChildren(bars(en.filter(r => r[0] === 'gene').sort((p, q) => q[2] - p[2]).slice(0, 8).map(r => [r[1], r[2] / 5]))) }
  // the gene's-eye view: copies of each gene alive, generation by generation (genes, not creatures)
  { const keys = new Map(db.selectArrays('select id, key from combos')), per = new Map();
    for (const [g, combo, n] of db.selectArrays('select gen, combo, sum(n) from census where round = ? group by gen, combo', [world.round]))
      for (const t of world.combos.split(keys.get(combo) ?? '')) { const b = t.replace(/[+-]$/, ''), m = per.get(b) ?? per.set(b, new Map()).get(b); m.set(g, (m.get(g) ?? 0) + n) }
    const top = [...per].sort((x, y) => Math.max(...y[1].values()) - Math.max(...x[1].values())).slice(0, 6);
    $('#geneseye').replaceChildren(lines(top.map(([g, m], i) => ({ name: g, colour: PAL[(i + 2) % PAL.length], pts: [...m].sort((p, q) => p[0] - q[0]) })), { yLabel: 'copies alive', mark: gen })) }
  const tr = db.selectArrays('select gen, colony, attack, defence, hawks, meme from traits where round = ? order by gen', [world.round]);
  $('#arms').replaceChildren(lines(on.flatMap((k) => [{ name: `${HUE[k]} hunters' attack`, colour: PAL[k], pts: tr.filter(r => r[1] === k && r[2] != null).map(r => [r[0], r[2]]) }, { name: `${HUE[k]} defence`, colour: PAL[(k + 3) % PAL.length], pts: tr.filter(r => r[1] === k).map(r => [r[0], r[3]]) }]).filter(s => s.pts.length), { yLabel: 'strength', mark: gen }));
  $('#hawks').replaceChildren(lines(on.map((k) => ({ name: `${HUE[k]}: share of hawks among hawks and doves`, colour: PAL[k], pts: tr.filter(r => r[1] === k && r[4] != null).map(r => [r[0], r[4] * 100]) })).filter(s => s.pts.length), { yLabel: '% hawks', mark: gen }));
  $('#memes').replaceChildren(lines(on.map((k) => ({ name: `${HUE[k]}: share carrying the bloom habit`, colour: PAL[k], pts: tr.filter(r => r[1] === k).map(r => [r[0], r[5] * 100]) })), { yLabel: '% with the meme', mark: gen }));
  const sp = new Map(); { const A = world.A; for (let i = 0; i < A.n; i++) if (A.alive[i]) sp.set(A.sp[i], (sp.get(A.sp[i]) ?? 0) + 1) }
  $('#species').replaceChildren(...(world.species ?? []).filter(s => sp.has(s.id) || s.parent != null).slice(-14).map(s => el('li', {}, Object.assign(el('span', { className: 'dot' }), { style: `background:${PAL[s.col]}` }),
    el('span', { className: 'k', textContent: `${s.name}${s.parent != null ? `, from ${world.species[s.parent].name}, generation ${s.gen}` : ', a founder'}` }), el('span', { className: 'c', textContent: sp.has(s.id) ? K(sp.get(s.id)) : 'gone' }))));
  const L = world.combos.list, alive = L.flatMap(c => [0, 1, 2].filter(k => c.n[k] > 0).map(k => [c, k])).sort((a, b) => b[0].n[b[1]] - a[0].n[a[1]]).slice(0, 12);
  $('#combos').replaceChildren(...alive.map(([c, k]) => el('li', {}, Object.assign(el('span', { className: 'dot' }), { style: `background:${PAL[on[k]] ?? PAL[k]}` }), el('span', { className: 'k', textContent: c.key || 'no genes' }),
    ...(c.wild && !c.broken ? [el('span', { className: 'badge wildb', textContent: 'wild, working' })] : []),
    ...(c.fast >= 0 && c.wasm ? [el('span', { className: 'badge', title: 'its brain runs as WebAssembly', textContent: `wasm ${(c.js / c.wasm).toFixed(0)}x` })] : []), el('span', { className: 'c', textContent: K(c.n[k]) }))));
  if (news.length) $('#news').replaceChildren(...news.slice(0, 8).map(({ c }) => el('p', { textContent: `${c.key}: compiled in ${c.ms.toFixed(1)} ms; ${c.wasm.toFixed(2)} µs a creature as WebAssembly against ${c.js.toFixed(1)} µs in Sprout as written, ${(c.js / c.wasm).toFixed(0)}x faster.` })));
  // evolution: how fast each designer's lineages turn over (size sets a generation's length), and who found the wild combinations that worked
  const genTurns = j => { const A = world.A; let s = 0, n = 0; for (let i = 0; i < A.n; i++) if (A.alive[i] && A.col[i] === j) { const c = world.combos.list[A.combo[i]]; s += c.mature + 30 * c.fx.size * c.fx.size; n++ } return n ? s / n : 0 };
  const wild = db.selectArrays("select case when how = 'founder' then 'designed' else 'random (' || how || ')' end, count(*) from combos c where wild = 1 and broken = 0 and clash is null and (select max(n) from census where combo = c.id) >= 20 group by 1");
  const tries = db.selectArrays("select case when how = 'founder' then 'designed' else 'random' end, count(*) from combos where wild = 1 group by 1");
  const st = world.stats, A = world.A;
  const rowsS = [...(R.meshes ? [['3D', `${K(world.counts().reduce((a, b) => a + b, 0))} creatures at ${fps.toFixed(0)} fps (software WebGL on this machine); ${R.built} bodies built by Xtrůd's kernel in ${R.buildMs.toFixed(0)} ms, one mesh a gene combination, drawn as instances`]] : []), ['Renderer', `${R.kind}${R.kind === 'WebGPU' ? ` (software WebGPU on this machine), ${K(R.snow)} specks of marine snow moved by a compute pass` : ''}`], ['Frame rate', `${fps.toFixed(0)} fps`], ['Turns a minute', K(tpm)],
    ...on.map((k) => [`Generations a minute, ${HUE[k]}'s lineages`, `${(tpm / Math.max(1, genTurns(k))).toFixed(1)} (a generation is about ${K(genTurns(k))} turns)`]),
    ['Wild combinations that worked (20 alive at once)', wild.length ? wild.map(([h, n]) => `${h}: ${n}`).join('; ') : 'none yet'], ['Wild combinations tried', tries.map(([h, n]) => `${h}: ${n}`).join('; ') || 'none yet'],
    ['A turn', `${st.turnMs.toFixed(1)} ms, all or nothing in one SQLite transaction`],
    ['Brains this turn', `${st.brainMs.toFixed(1)} ms: ${K(st.fastN)} creatures of common combinations, ${K(st.slowN)} of rare ones on a small budget; as WebAssembly once 20 of a combination are alive`], ['Creatures, plankton', `${K(world.counts().reduce((a, b) => a + b, 0))}, ${K(A.fn)}`],
    ['Kept in SQLite', `${(world.bytes() / 1048576).toFixed(1)} MB: ${K(db.selectValue('select count(*) from events'))} recent events, ${K(db.selectValue('select count(*) from snaps'))} generations whole, older ones summarized`]];
  $('#stats').replaceChildren(...rowsS.flatMap(([k, v]) => [el('dt', { textContent: k }), el('dd', { textContent: v })]));
}

// ---- Ask SQLite: presets, any query, the answer drawn
const PRESETS = [
  ['Gene share by designer', 'select gen, designer, round(100 * share, 1) as share\nfrom shares where round = (select max(round) from rounds)\ngroup by gen, designer order by gen'],
  ['Alive by designer', 'select gen, colony as designer, sum(n) as alive\nfrom census where round = (select max(round) from rounds)\ngroup by gen, colony order by gen'],
  ['Which combination lived longest', "select c.key, max(s.gen) - min(s.gen) + 1 as generations\nfrom census s join combos c on c.id = s.combo\ngroup by s.combo order by generations desc, sum(n) desc limit 10"],
  ['When did acid-spitters take over', "select s.gen, round(100.0 * sum(case when c.key like '%spits-acid%' then n else 0 end) / sum(n), 1) as acid_share\nfrom census s join combos c on c.id = s.combo\nwhere s.round = (select max(round) from rounds) group by s.gen order by s.gen"],
  ['Small against large', "select s.gen, case when c.key like '%tiny%' or c.key like '%small%' then 'small' when c.key like '%large%' or c.key like '%giant%' then 'large' else 'middling' end as size, sum(n) as alive\nfrom census s join combos c on c.id = s.combo\nwhere s.round = (select max(round) from rounds) group by s.gen, size order by s.gen"],
  ['How they died', "select cause, count(*) as deaths from events\nwhere kind = 'died' group by cause order by deaths desc"],
  ['How they were born', "select cause, count(*) as births from events\nwhere kind = 'born' group by cause order by births desc"],
  ['Why the stillborn', "select cause, count(*) as stillborn from events\nwhere kind = 'stillborn' group by cause order by stillborn desc"],
  ['Wild: chance against design', "select case when how = 'founder' then 'designed' else 'random' end as found_by, sum(broken = 0) as working, count(*) as tried\nfrom combos where wild = 1 group by found_by"],
  ['Compiled', 'select c.key, round(ms, 1) as compile_ms, round(js_us, 1) as sprout_us, round(wasm_us, 2) as wasm_us, round(js_us / wasm_us) as times\nfrom compiled join combos c on c.id = compiled.combo order by turn'],
  ['Designed genes', 'select round, by, gene, why from designed'],
  ['Rounds', 'select round, player, rival, winner, turns from rounds'],
];
for (const [name, q] of PRESETS) $('#presets').append(el('button', { className: 'small', textContent: name, onclick: () => { $('#sql').value = q; ask() } }));
$('#run').onclick = ask; $('#sql').value = PRESETS[0][1];
function ask() {
  const out = $('#answer'); out.textContent = ''; let cols = [], rows;
  try { const t = performance.now(); rows = db.selectArrays($('#sql').value); cols = rows.length ? Object.keys(db.selectObject($('#sql').value) ?? {}) : []; $('#took').textContent = `${rows.length} rows in ${(performance.now() - t).toFixed(1)} ms` }
  catch (e) { out.append(el('p', { className: 'err', textContent: String(e.message).replace(/^SQLITE_\w+: sqlite3 result code \d+: /, '') })); return }
  const num = j => rows.length && rows.every(r => typeof r[j] === 'number');
  if (cols.length === 3 && num(0) && num(2)) { const keys = [...new Set(rows.map(r => r[1]))].slice(0, 8), colony = cols[1] === 'colony' || cols[1] === 'designer';
    out.append(lines(keys.map((k, i) => ({ name: colony ? HUE[k] : String(k), colour: PAL[colony ? k : i], pts: rows.filter(r => r[1] === k).map(r => [r[0], r[2]]) })), { xLabel: cols[0], yLabel: cols[2] })) }
  else if (cols.length >= 2 && num(0) && num(1)) out.append(lines([{ name: cols[1], colour: PAL[3], pts: rows.map(r => [r[0], r[1]]) }], { xLabel: cols[0], yLabel: cols[1] }));
  else if (cols.length >= 2 && num(1)) out.append(bars(rows.slice(0, 14)));
  const tb = el('table', { className: 'rows' }); tb.append(el('tr', {}, ...cols.map(c => el('th', { textContent: c }))));
  for (const r of rows.slice(0, 40)) tb.append(el('tr', {}, ...r.map(v => el('td', { textContent: typeof v === 'number' ? +v.toFixed(3) : String(v ?? '') }))));
  out.append(tb);
}


// ---- the sandbox: a tray of drops; arm one, tap the water, watch it change. Locked ones say what unlocks them.
function toWorld(e) { const b = canvas.getBoundingClientRect(), v = view(), nx = (e.clientX - b.left) / b.width * 2 - 1, ny = 1 - (e.clientY - b.top) / b.height * 2, u = (nx - v.ox) / v.sx, w = (ny - v.oy) / v.sy; return v.rot ? [W - w, u] : [u, w] }
function tap(e) {
  if (!armed) return explain(e);
  const [x, y] = toWorld(e); if (x < 0 || y < 0 || x > W || y > H) return;
  const cell = armed.name === 'founders' ? { ...armed.cell, founders: sides[editing].picks.length ? sides[editing].picks : armed.cell.founders } : armed.cell;
  world.drop(cell, x, y, armed.name); sound('drop'); burst(e.clientX, e.clientY, armed.cell.kill ? '#ff7a8a' : armed.cell.heat < 0 ? '#9fd8ff' : '#f2c94c'); ping(armed.cell.kill ? 110 : 523, 0.05);
  say(`${armed.name} dropped, generation ${world.turn / GEN | 0}.`); tray();
}
function burst(cx, cy, colour = '#c79bff') {   // a ring where something happened (the middle of the sea when it isn't a place)
  const b = $('#stage').getBoundingClientRect(), d = el('div', { className: 'burst' }); d.style.left = ((cx ?? b.left + b.width / 2) - b.left) + 'px'; d.style.top = ((cy ?? b.top + b.height / 2) - b.top) + 'px'; d.style.borderColor = colour;
  $('#stage').append(d); setTimeout(() => d.remove(), 900);
}
const mine = [];
function tray() {
  const box = $('#tray'); box.textContent = '';
  for (const n of [...P.names, ...mine.map(m => m.name)]) { const cell = P.cells[n] ?? mine.find(m => m.name === n).cell, open = P.cells[n] ? P.unlocked(n) : true;
    const b = el('button', { className: 'gene' + (armed?.name === n ? ' armed' : ''), textContent: n, disabled: !open, title: open ? P.notes[n] ?? 'your own drop' : `Locked: unlocks when ${cell.unlock}` });
    b.onclick = () => { armed = armed?.name === n ? null : { name: n, cell }; if (armed) sheet(false); $('#armed').textContent = armed ? `${n} is ready: tap the water.` : 'Pick a drop, then tap the water.'; tray() };
    box.append(b) }
  $('#locks').textContent = P.names.filter(n => !P.unlocked(n)).map(n => `${n}: ${P.cells[n].unlock}`).join('; ');
}
$('#sandbox').onclick = () => { release(false, { sandbox: true }); tab('sandbox'); toast('A sandbox sea: no win, no lose. Drop things in.') };
$('#mydrop').value = 'sunbeam : [radius : 160, plankton : 300, feed : 0.1]';
$('#adddrop').onclick = () => { try { const d = P.check($('#mydrop').value); mine.push(d); $('#droperr').textContent = `${d.name} is in the tray.`; tray() } catch (e) { $('#droperr').textContent = 'Sprout refuses this drop: ' + e.message } };

// ---- play: the daily sea, challenges, discoveries and the album, personal bests
function playPane() {
  const stars = new Map(P.keep.selectArrays('select id, stars from bloom_stars'));
  $('#challenges').replaceChildren(...P.challenges.map(ch => el('li', {}, el('b', { textContent: ch.goal }), ' ', el('span', { className: 'stars', textContent: '★'.repeat(stars.get(ch.id) ?? 0) + '☆'.repeat(3 - (stars.get(ch.id) ?? 0)) }),
    el('div', { className: 'note', textContent: `${ch.banned.length ? `Not allowed: ${ch.banned.join(', ')}. ` : ''}${ch.need.length ? `Use one of: ${ch.need.join(', ')}. ` : ''}Against: ${ch.rival.join(' + ')}.` }),
    el('button', { className: 'small', textContent: 'Try it', onclick: () => challenge(ch) }))));
  $('#found').replaceChildren(...P.keep.selectArrays('select story, at from bloom_found order by rowid desc').map(([s, at]) => el('li', { textContent: `${at}: ${s}` })));
  if (!$('#found').children.length) $('#found').append(el('li', { className: 'note', textContent: 'Nothing yet: discoveries are things that happen in your seas, like a wild gene that works.' }));
  $('#album').replaceChildren(...P.keep.selectArrays('select key, kind, sprout, note from bloom_album').map(([k, kind, sp, note]) => el('li', {}, el('b', { textContent: k }), ` (${kind})`, el('pre', { className: 'sp', textContent: `founder : ${sp}${note ? '\n' + note : ''}` }))));
  $('#bests').replaceChildren(...P.keep.selectArrays('select what, value, replay, at from bloom_best').map(([w, v, r, at]) => el('li', {}, `${w}: ${+(+v).toFixed(2)} (${at}) `, el('a', { href: `#replay=${r}`, textContent: 'replay', onclick: () => setTimeout(fromHash, 0) }))));
}
function challenge(ch) {
  const banned = g => ch.banned.includes(g) || (ch.banned.includes('wild') && S.family(g) === 'wild'), p = sides[0].picks;
  if (p.some(banned)) return toast(`Not allowed in this challenge: ${p.filter(banned).join(', ')}.`);
  if (ch.need.length && !p.some(g => ch.need.includes(g))) return toast(`This challenge needs one of: ${ch.need.join(', ')}.`);
  release(false, { challenge: ch, sides: [p, ch.rival], sea: ch.sea !== 'none' ? ch.sea : null, seed: P.dailySeed() }); toast(ch.goal);
}
$('#hawkdove').onclick = () => { world.oneColony = true; release(false, { sides: [['forages', 'courts', 'hawk'], ['forages', 'courts', 'dove']] }); tab('watch'); toast('One colony, half hawks and half doves. Watch the share of hawks in Watch.') };
// cumulative selection: you pick which child breeds, by eye (Dawkins's biomorphs, here with Bloom's genes)
let bioParent = ['forages', 'courts'], bioGen = 0;
function biomorph(genes) {   // a creature drawn from what its genes do: body, shell, spines, tail, legs, lure, size
  const c = world.combo(genes); if (c.clash || !c.fx) return '<svg viewBox="-30 -30 60 60"><text x="0" y="4" text-anchor="middle" style="fill:#ff7a8a;font:7px system-ui">stillborn</text></svg>';
  const x = c.fx, s = Math.sqrt(x.size) * 9, col = c.hunter ? '#ff8c52' : '#4dd1ff'; let g = '';
  if (x.speed > 0 || x.current) g += `<path d="M${-s * 1.3},0 L${-s * 2.6},${-s * 0.6} L${-s * 2.4},0 L${-s * 2.6},${s * 0.6}Z" fill="${col}" opacity="0.6"/>`;
  if (x.walk) for (const t of [-0.8, 0, 0.8]) g += `<line x1="${t * s}" y1="${s * 0.5}" x2="${t * s - 3}" y2="${s * 1.3}" stroke="${col}" stroke-width="1.6"/><line x1="${t * s}" y1="${-s * 0.5}" x2="${t * s - 3}" y2="${-s * 1.3}" stroke="${col}" stroke-width="1.6"/>`;
  g += `<ellipse rx="${s * 1.4}" ry="${s * 0.75}" fill="${col}" opacity="0.85"/>`;
  if (x.armour > 0) g += `<ellipse rx="${s * 1.1}" ry="${s * 0.55}" fill="none" stroke="#e8e0c8" stroke-width="${1 + x.armour * 3}"/>`;
  if (x.prick > 0) for (let t = -1; t <= 1; t += 0.5) g += `<line x1="${t * s}" y1="${-s * 0.7}" x2="${t * s}" y2="${-s * 1.3}" stroke="#fff" stroke-width="1.2"/>`;
  if (x.lure > 0) g += `<line x1="${s}" y1="${-s * 0.6}" x2="${s * 1.2}" y2="${-s * 1.6}" stroke="${col}"/><circle cx="${s * 1.2}" cy="${-s * 1.7}" r="2.5" fill="#f2c94c"/>`;
  if (c.hunter) g += `<path d="M${s * 1.3},-3 L${s * 1.9},0 L${s * 1.3},3Z" fill="#fff"/>`;
  for (const t of c.genes) { const b = t.replace(/[+-]$/, ''); let h = 7; for (const ch of b) h = (h * 31 + ch.charCodeAt(0)) % 9973;   // every gene its own mark, so each step shows
    const ang = (h % 360) * Math.PI / 180, len = s * (0.8 + (h % 7) / 6) * (t.endsWith('+') ? 1.4 : t.endsWith('-') ? 0.6 : 1), x0 = Math.cos(ang) * s * 1.2, y0 = Math.sin(ang) * s * 0.65;
    g += `<path d="M${x0.toFixed(1)},${y0.toFixed(1)} q${(Math.cos(ang + 0.6) * len * 0.6).toFixed(1)},${(Math.sin(ang + 0.6) * len * 0.6).toFixed(1)} ${(Math.cos(ang) * len).toFixed(1)},${(Math.sin(ang) * len).toFixed(1)}" fill="none" stroke="${PAL[h % PAL.length]}" stroke-width="1.4"/><circle cx="${(x0 + Math.cos(ang) * len).toFixed(1)}" cy="${(y0 + Math.sin(ang) * len).toFixed(1)}" r="1.6" fill="${PAL[h % PAL.length]}"/>` }
  return `<svg viewBox="-30 -30 60 60" role="img" aria-label="${c.key}">${g}</svg>`;
}
function bio() {
  const kids = Array.from({ length: 9 }, (_, k) => k === 4 ? bioParent : world.mutate(bioParent));
  $('#bio').replaceChildren(...kids.map((g, k) => { const b = el('button', { className: 'biokid' + (k === 4 ? ' parent' : ''), title: g.join(' + ') }); b.innerHTML = biomorph(g) + `<span>${k === 4 ? 'the parent' : g.join(' + ')}</span>`;
    b.onclick = () => { if (k === 4 || world.combo(g).clash) return; bioParent = g; bioGen++; bio() }; return b }));
  $('#biogen').textContent = `Generation ${bioGen} of your choosing: ${bioParent.join(' + ')}`;
}
$('#bioopen').onclick = () => { $('#biobox').hidden = !$('#biobox').hidden; if (!$('#biobox').hidden) bio() };
$('#biorelease').onclick = () => { sides[0].picks = bioParent.slice(); splicer(); release(false); toast('Your bred creature is your founder now.') };
$('#daily').onclick = () => { release(false, { seed: P.dailySeed(), sides: [sides[0].picks, ['forages', 'swarms', 'courts']] }); toast(`The daily sea for ${P.today()}: the same draws for everyone today.`) };
function fromHash() { const m = location.hash.match(/replay=([\w+/]+)/); if (!m) return; const r = P.decode(m[1]); if (!r) return toast("That replay code didn't read.");
  release(false, { seed: r.seed, sides: r.sides, drops: r.drops }); toast('A replay: the same seed, founders and drops.') }
addEventListener('hashchange', fromHash);


// ---- a model's WebAssembly for a hot gene: checked against the Sprout gene on 5,000 random views, kept only if faster
$('#wgene').replaceChildren(...[...S.pulls].map(g => el('option', { value: g, textContent: g })));
$('#wasmask').onclick = async () => {
  const g = $('#wgene').value, who = $('#wwho').value, out = $('#wasmout'), { C, up, sc } = S;
  const src = (S.made.get(g)?.src.match(new RegExp(`^${g}-pull : (.*)$`, 'm')) ?? S.src.match(new RegExp(`^${g}-pull : (.*)$`, 'm')))?.[1];
  const fn = C.get(C.exec(C.load(`t : [es | es each [e | ${g}-pull e]]`, 'check'), S.sc).cell, 't', S.sc);
  const sprout = v => { const was = { ...C.use }; C.choose({ numbers: 'wasm' }); try { return C.toJS(C.call(fn, C.fromJS(v), up)) } finally { C.choose(was) } };
  out.textContent = `Asking ${who === 'claude' ? 'Claude' : "the browser's model"} for WebAssembly of ${g}…`;
  let err = null;
  for (let tries = 1; tries <= 2; tries++) {
    try { const r = await D.wasmFor(who, g, src, sprout, err), x = r.compilerMs / r.ms;
      out.textContent = `${r.by}'s WebAssembly for ${g}: matched ${r.matched.toLocaleString('en-CA')} of ${r.matched.toLocaleString('en-CA')}; ${x.toFixed(1)}x the compiler's own path (${r.ms.toFixed(2)} ms against ${r.compilerMs.toFixed(2)} ms for 5,000, records in and out included there). ${x > 1 ? 'Kept for this session.' : 'Not faster, so the compiler\'s own version stays.'}`;
      return }
    catch (e) { err = e.message; if (tries === 2 || !e.by) { out.textContent = `${e.by ? e.by + "'s WebAssembly" : 'It'} failed the check${tries === 2 ? ' twice' : ''}: ${e.message.replace(/\.$/, '')}. The compiler's own version stays.`; return } }
  }
};

// ---- start: an idle round behind the splicer, and the first-run lines
$('#ratev').textContent = $('#rate').value + '%';
splicer(); release(true); pause(false);
// ---- the Code tab: every gene and drop as its Sprout, a plain line above each, coloured as the editor colours it
let words = []; libraryWords(p => fetch('../../' + p).then(r => r.text())).then(w => { words = w });   // the library's words, for the colouring
function sourceOf(name, src) { return src.split('\n').filter(l => l.startsWith(name + ' : ') || l.startsWith(name + '-pull : ')).join('\n') }
let dropsSrc = '';
fetch('drops.sp').then(r => r.text()).then(t => dropsSrc = t);
function codePane(focus) {
  const box = $('#code'); box.textContent = '';
  const item = (name, note, src, wild) => { const d = el('div', { className: 'codeitem', id: 'code-' + name });
    d.append(el('p', { className: 'note', textContent: `${name}${wild ? ' (wild)' : ''}: ${note}` })); const pre = el('pre', { className: 'sp' }); pre.innerHTML = colourBlock(src, words); d.append(pre); return d };
  box.append(el('h2', { textContent: 'Genes' }));
  for (const n of S.names) box.append(item(n, S.notes[n], S.made.get(n)?.src ?? sourceOf(n, S.src), META[n]?.family === 'wild'));
  box.append(el('h2', { textContent: 'Drops' }));
  for (const n of P.names) box.append(item(n, P.notes[n], sourceOf(n, dropsSrc), false));
  if (focus) setTimeout(() => { const t = $('#code-' + CSS.escape(focus)); t?.scrollIntoView({ block: 'start' }); t?.classList.add('focus') }, 50);
}
$('#newgenebtn').onclick = () => newGene();
// a new gene, from a plain template: checked by Sprout as you type, dropped into the splicer when it reads
const TEMPLATE = n => `#${n} : "one plain line: what it does"
${n} : [${n} : [family : "steady", upkeep : 0.08, build : 0.02, graze : 0.3, speed : 0.1]]
${n}-pull : [e | e f * 0.5 + (e k * 0.2)]`;
let gene0 = 1;
function newGene() {
  const box = $('#newgene'); while (S.names.includes('my-gene-' + gene0)) gene0++;
  const ta = el('textarea', { value: TEMPLATE('my-gene-' + gene0), spellcheck: false, ariaLabel: 'Your gene, in Sprout' }), said = el('p', { className: 'note' }), go = el('button', { className: 'go small', textContent: 'Drop it in', disabled: true });
  let made = null, t = 0;
  const live = () => { made = null; go.disabled = true; try { made = check(S, ta.value.split('\n').filter(l => !l.startsWith('#')).join('\n')); said.className = 'note'; said.textContent = `It reads: ${made.name}${made.pull ? ', with a pull' : ''}. Its life: ${made.life.map(s => `wait for ${s.wait.replace(/-/g, ' ')}, then ${s.do}`).join('; ')}.`; go.disabled = false }
    catch (e) { said.className = 'err'; said.textContent = 'Sprout says: ' + e.message } };
  ta.oninput = () => { clearTimeout(t); t = setTimeout(live, 250) };
  go.onclick = () => { if (!made) return; const note = (ta.value.match(/^#[\w-]+ : "(.*)"$/m)?.[1]) ?? 'a gene you wrote'; made.family = /family : "wild"/.test(ta.value) ? 'wild' : 'steady';
    adopt(S, made, note); META[made.name] = { slot: slotOf(made.name), family: made.family }; db.exec({ sql: 'insert into designed values (?, ?, ?, ?, ?)', bind: [world.round, 'you', made.name, ta.value, note] });
    said.className = 'note'; said.textContent = `${made.name} is in the splicer now, under ${META[made.name].slot || 'any number'}.`; go.disabled = true; splicer(); codePane(made.name) };
  box.replaceChildren(el('p', { className: 'note', textContent: 'A gene is three lines: a plain note, its cell (a body slot if it takes one, and its strengths), and a pull that steers it (e f toward food, e k toward kin, e t toward a stranger, e d how far, e n how full). Change the name and the numbers; it is checked as you type.' }), ta, said, go); live();
}
function showCode(name) { tab('code'); sheet(true, true); codePane(name) }

// ---- 3D, sponsored by Xtrůd: the same world and genes, bodies built with Xtrůd's geometry kernel, on land and in water
$('#dim').onclick = async () => {
  const on = !R3 || R !== R3, stage = $('#stage');
  if (on) { $('#dim').textContent = 'Building in 3D…';
    try { const { renderer3d } = await import('./bloom3d.js'); const c3 = el('canvas', { id: 'arena3d', ariaLabel: 'The sea in 3D: drag to turn, pinch or scroll to zoom, tap a creature' }); stage.prepend(c3);
      R3 = await renderer3d(c3, world, W, H); R2 = R; R = R3; $('#arena').hidden = true; $('#terrain').hidden = true; $('#sponsor').hidden = false; $('#film').hidden = false; $('#climb').hidden = false; world.cap3d = phone() ? 400 : 1500;
      c3.addEventListener('click', e => { const d = R3.o.down; if (d && Math.hypot(e.clientX - d[0], e.clientY - d[1]) > 6) return; const i = R3.pick(e.clientX, e.clientY); explain(e, i) }); }
    catch (e) { console.error(e); toast("3D couldn't start here: " + e.message); $('#dim').textContent = '3D'; return }
    $('#dim').textContent = '2D' }
  else { const { stop3d } = await import('./bloom3d.js'); stop3d(world); $('#arena3d')?.remove(); R3 = null; R = R2; $('#arena').hidden = false; $('#terrain').hidden = false; $('#sponsor').hidden = true; $('#sponsortip').hidden = true; $('#film').hidden = true; $('#climb').hidden = true; $('#dim').textContent = '3D' }
};

// ---- the climb, a game of the 3D sea: no walkers at the start; the first lineage to grow legs, walk out of the sea and stand on the high ground wins
$('#film').onclick = () => { if (!R3) return; R3.o.film = !R3.o.film; R3.o.cut = 0; if (!R3.o.film) { R3.o.follow = -1; R3.o.dist = 60 } };
$('#sponsor').onclick = () => $('#sponsortip').hidden = !$('#sponsortip').hidden;
$('#keybtn').onclick = () => { const k = $('#key'); k.hidden = !k.hidden; $('#keybtn').setAttribute('aria-expanded', !k.hidden) };
// a phone: one row at the bottom (Pause, speed, 2D/3D, Panels); the rest of the controls live at the top of Panels
function placeControls() { const into = phone() ? $('#sheetctl') : $('#bar'); for (const id of ['ctl']) { const e = $('#' + id); if (e.parentElement !== into) phone() ? into.append(e, $('.extra'), $('.scrubber')) : (into.insertBefore(e, $('#dim')), into.append($('.extra'), $('.scrubber'))) } }
placeControls(); addEventListener('resize', placeControls);
$('#climb').onclick = async () => {
  if (!R3 || R !== R3) await $('#dim').onclick();
  if (!R3) return;
  for (const s of sides) s.picks = s.picks.filter(g => g !== 'walks');
  world.climb = { won: null, shown: false }; release(false, { climb: true }); world.climb = { won: null, shown: false };
  toast('The climb: no one has legs yet. The first lineage to evolve them, walk out of the sea and reach the high ground wins.');
};
function climbed() {
  const w = world.climb?.won; if (!w || world.climb.shown) return; world.climb.shown = true; pause(true); burst(undefined, undefined, '#f2c94c'); ping(1568, 0.05);
  $('#card').replaceChildren(el('h2', { textContent: `${w.name[0].toUpperCase() + w.name.slice(1)} reached the high ground` }),
    el('p', { textContent: `A lineage first founded by ${HUE[w.col]}, at generation ${w.gen}. Legs came from mutation; the climb from selection: moss grows thicker up the hill, and only walkers reach it.` }),
    el('p', {}, el('button', { className: 'go', textContent: 'Keep watching', onclick: () => { $('#cover').hidden = true; pause(false) } })));
  $('#cover').hidden = false;
}
setInterval(climbed, 1000);
// ---- a phone: the panels are a bottom sheet over the sea, opened by its tabs or Panels, half or full height
function sheet(open, full) { const s = $('#sheet'); if (!phone()) return; s.classList.toggle('open', open); if (full !== undefined) s.classList.toggle('full', full); $('#sheetsize').textContent = s.classList.contains('full') ? 'Shorter' : 'Taller'; $('#sheetbtn').textContent = open ? 'Sea' : 'Panels' }
$('#sheetbtn').onclick = () => sheet(!$('#sheet').classList.contains('open'));
$('#sheetclose').onclick = () => sheet(false);
$('#sheetsize').onclick = () => sheet(true, !$('#sheet').classList.contains('full'));
for (const b of document.querySelectorAll('.tabs button')) b.addEventListener('click', () => sheet(true));

// ---- what's happening, in one plain line over the sea, from the turns' events in SQLite
const nameOf = k => `${HUE[k]}'s lineages`;
function say(t) { said.push([performance.now(), t]) }
let momentAt = 0;
setInterval(() => { const m = db.selectArrays('select rowid, gen, what from moments where rowid > ? order by rowid', [momentAt]); for (const [id, g, w] of m) { momentAt = id; say(`Generation ${g}: ${w}.`); sound(/new species/.test(w) ? 'species' : /died out/.test(w) ? 'extinct' : /took over/.test(w) ? 'takeover' : 'drop') } }, 2000);
function caption() {
  const now = performance.now(); said = said.filter(([t]) => now - t < 7000);
  let line = said.at(-1)?.[1];
  if (!line) {
    const c = world.counts(), since = world.turn - 240, q = (s, b) => db.selectArrays(s, b);
    const bites = q("select colony, count(*) from events where round = ? and turn > ? and kind = 'fight' group by colony order by 2 desc limit 1", [world.round, since])[0];
    const died = q("select colony, cause, count(*) from events where round = ? and turn > ? and kind = 'died' group by colony, cause order by 3 desc limit 1", [world.round, since])[0];
    const born = q("select colony, count(*) from events where round = ? and turn > ? and kind = 'born' group by colony order by 2 desc limit 1", [world.round, since])[0];
    const low = c.map((n, k) => [n, k]).filter(([n]) => n > 0 && n < 25)[0];
    if (!playing && !sandboxOn && !world.forever) line = 'Splice your founders, then release them.';
    else if (low) line = `${nameOf(low[1])} are down to ${low[0]} creatures.`;
    else if (c.filter(n => n > 0).length === 1 && present().length > 1) line = `Only ${nameOf(c.findIndex(n => n > 0))} are left.`;
    else if (bites && bites[1] > 20) line = `${nameOf(bites[0])} are attacking: ${bites[1]} bites lately.`;
    else if (died && died[2] > 15 && died[1] === 'starved') line = `${nameOf(died[0])} are going hungry: ${died[2]} starved lately.`;
    else if (died && died[2] > 15) line = `${nameOf(died[0])} are losing creatures to ${died[1]}: ${died[2]} lately.`;
    else if (born && born[1] > 15) line = `${nameOf(born[0])} are breeding: ${born[1]} born lately.`;
    else if (world.A.fn < 400) line = 'Food is running short across the sea.';
    else line = `${(world.species ?? []).filter(s => s.parent != null).length ? 'Species are grazing, splitting and spreading.' : 'The sea is grazing and spreading.'}`;
  }
  line = line[0].toUpperCase() + line.slice(1);
  if (line !== $('#caption').textContent) $('#caption').textContent = line;
  $('#key').innerHTML = `${world.tint === 'designer' ? `<span class="row">${present().map(d => `<span><i style="background:${PAL[d]}"></i>${HUE[d]}</span>`).join('')}</span><span>colour: who designed the founders · brighter: better fed</span>` : world.tint === 'species' ? `<span>each colour a species · brighter: better fed</span>` : `<span>colour from the genes: alike genes, alike colours · brighter: better fed</span>`}<span class="row"><span><i style="background:#8cd9cc"></i>plankton</span><span><i style="background:#d94d59"></i>the dead</span></span><span>${matchMedia('(hover: hover)').matches ? 'point at' : 'tap'} a creature for its genes</span>`;
}
setInterval(caption, 2500);

// ---- point at a creature: its species and genes, in a word
let hoverAt = 0;
$('#stage').addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || performance.now() - hoverAt < 80) return; hoverAt = performance.now();
  const box = $('#hover'), A = world.A; let best = -1;
  if (R3 && R === R3) best = R3.pick(e.clientX, e.clientY); else { const [x, y] = toWorld(e); let bd = 18; for (let i = 0; i < A.n; i++) if (A.alive[i]) { const d = Math.hypot(A.x[i] - x, A.y[i] - y); if (d < bd) { bd = d; best = i } } }
  if (best < 0) { box.hidden = true; return }
  const c = world.combos.list[A.combo[best]], sp = world.species?.[A.sp[best]], b = $('#stage').getBoundingClientRect();
  box.textContent = `${sp ? sp.name[0].toUpperCase() + sp.name.slice(1) : 'A creature'}, from founders by ${HUE[A.col[best]]}: ${c.genes.join(', ') || 'no genes'}`;
  box.style.left = Math.min(b.width - 250, e.clientX - b.left + 14) + 'px'; box.style.top = (e.clientY - b.top + 14) + 'px'; box.hidden = false });
$('#stage').addEventListener('pointerleave', () => $('#hover').hidden = true);
// ---- tap a creature: its genes in words
function explain(e, picked) {
  const box = $('#explain'), A = world.A; let best = picked ?? -1, bd = 30;
  if (picked === undefined) { const [x, y] = toWorld(e); for (let i = 0; i < A.n; i++) if (A.alive[i]) { const d = Math.hypot(A.x[i] - x, A.y[i] - y); if (d < bd) { bd = d; best = i } } }
  if (best < 0) { box.hidden = true; return }
  const c = world.combos.list[A.combo[best]], k = A.col[best], b = $('#stage').getBoundingClientRect();
  box.replaceChildren(el('b', { style: `color:${PAL[k]}`, textContent: `${world.species?.[A.sp[best]]?.name.replace(/^the /, 'One of the ') ?? 'A creature'}, from founders by ${HUE[k]}` }),
    (() => { const cap = world.capOf(best), e = Math.max(0, A.e[best]), d = el('div', { className: 'energy', title: 'energy: what it holds of what it can hold' }); d.innerHTML = `<i style="width:${Math.round(100 * Math.min(1, e / cap))}%"></i>`; return d })(),
    el('div', { className: 'note', textContent: `Energy ${Math.round(100 * Math.max(0, A.e[best]) / world.capOf(best))}% of what it can hold. Its costs a turn: ${c.genes.map(g => g.replace(/[+-]$/, '')).map(g => [g, c.t?.[g]?.upkeep ?? 0]).sort((p, q) => q[1] - p[1]).slice(0, 3).map(([g, u]) => `${g} ${u}`).join(', ') || 'none'} (each gene's upkeep), and more as it grows (${c.fx.size >= 1.5 ? 'a big body costs more, but less for its size' : c.fx.size <= 0.7 ? 'a small body costs little, but more for its size' : 'a middling body'}).` }),
    el('div', { className: 'note', textContent: `${Math.round(A.age[best])} turns old${c.wild && !c.broken ? ', a working wild combination' : c.broken ? ', a wild gene without its partner' : ''}` }),
    el('ul', {}, ...(c.genes.length ? c.genes : ['no genes']).map(g => { const base = g.replace(/[+-]$/, ''), dose = g.endsWith('+') ? ' (stronger)' : g.endsWith('-') ? ' (weaker)' : '';
      return el('li', {}, el('a', { href: '#', textContent: base + dose, onclick: ev => { ev.preventDefault(); showCode(base) } }), `: ${S.notes[base] ?? 'drifts and nibbles'}`) })));
  if (R.o) box.append(el('button', { className: 'small', textContent: R.o.follow === best ? 'Stop following' : 'Follow it', onclick: () => { R.o.follow = R.o.follow === best ? -1 : best; if (R.o.follow >= 0) R.o.dist = 22; box.hidden = true } }));
  box.hidden = false; const left = Math.min(b.width - 270, Math.max(8, e.clientX - b.left + 12)), top = Math.min(b.height - box.offsetHeight - 8, Math.max(8, e.clientY - b.top + 12));
  box.style.left = left + 'px'; box.style.top = top + 'px'; clearTimeout(explain.t); explain.t = setTimeout(() => box.hidden = true, 9000);
}

// ---- first run: three steps of coaching that point at the real controls, skippable, shown once
const STEPS = [
  { at: '#ga', tab: 'splice', step: '1 of 3: splice', text: 'Tap genes to build your founders. Each body part takes one gene; if two clash, Sprout says why.' },
  { at: '#release', tab: 'splice', step: '2 of 3: release', text: 'Release them into the sea. From then on you only watch: they eat, breed, mutate and fight on their own.' },
  { at: '#caption', step: '3 of 3: watch', text: 'This line says what is happening. Tap a creature to read its genes. Pause and Fast-forward are at the bottom.' }];
function coach(i = 0) {
  const c = $('#coach'), s = STEPS[i]; if (!s) { c.hidden = true; store1.set('bloom-coach', '1'); sheet(false); return }
  if (s.tab) { tab(s.tab); sheet(true, false) } else sheet(false);
  const go = () => { const t = $(s.at); t.scrollIntoView?.({ block: 'nearest' }); const r = t.getBoundingClientRect(), ring = c.querySelector('.ring'), tip = c.querySelector('.tip');
    Object.assign(ring.style, { left: r.left - 6 + 'px', top: r.top - 6 + 'px', width: r.width + 12 + 'px', height: Math.min(r.height, innerHeight * 0.45) + 12 + 'px' });
    c.querySelector('.step').textContent = s.step; c.querySelector('p').textContent = s.text; $('#coachnext').textContent = i === STEPS.length - 1 ? 'Done' : 'Next';
    const below = r.top < innerHeight / 2; tip.style.top = below ? Math.min(innerHeight - 170, r.top + Math.min(r.height, innerHeight * 0.45) + 20) + 'px' : ''; tip.style.bottom = below ? '' : innerHeight - r.top + 20 + 'px' };
  c.hidden = false; setTimeout(go, 260); $('#coachnext').onclick = () => coach(i + 1); $('#coachskip').onclick = () => coach(99);
}
if (!store1.get('bloom-coach')) coach();
fromHash(); if (/[?&]screensaver/.test(location.search)) screensaver(true);
requestAnimationFrame(frame);
window.bloom = { world, db, S, R: () => R, sides };
