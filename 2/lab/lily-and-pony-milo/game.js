// Lily and Pony Milo: the drawing, the touch and the sounds. Every rule (needs, how they drop, what care gives, moods,
// Jackson's whims) is milo.sp's, a page of Sprout 2.0; this only asks it and draws the answer. Kept in this browser.
import { sprout, text } from '../lab.js';

const $ = s => document.querySelector(s), svg = $('#scene'), NS = 'http://www.w3.org/2000/svg', KEY = 'lily-and-pony-milo';
const wait = ms => new Promise(r => setTimeout(r, ms));

// ---- the rules, from Sprout
let R;
try {
  const { C, up } = await sprout(), page = C.exec(C.load(await text('2/lab/lily-and-pony-milo/milo.sp'), 'milo.sp'), up).cell;
  const W = k => C.get(page, k, up), M = W('milo'), J = W('jackson'), S = s => C.fromJS(s);
  const call = (k, ...a) => C.toJS(C.call(W(k), C.list(a), up));
  R = { milo: M, jackson: J, fresh: w => C.toJS(C.get(w, 'fresh', up)), needs: w => C.toJS(C.get(w, 'needs', up)),
    waited: (w, s, h) => call('waited', w, S(s), h), cared: (w, s, c) => call('cared', w, S(s), c), along: (s, c) => call('along', S(s), c),
    mood: (w, s) => call('mood', w, S(s)), night: h => C.toJS(C.call(W('is-night'), h, up)), whim: (s, h, roll) => call('whim', S(s), h, roll) };
} catch (e) { $('#oops').style.display = 'grid'; $('#oops').textContent = 'The stable didn\'t open this time: ' + (e.msg ?? e.message); throw e }

// ---- kept in this browser (it may say no: a private window; the game still plays)
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null } };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(G)) } catch {} };
let G = load();
if (!G?.milo || !G?.jackson) G = { milo: R.fresh(R.milo), jackson: R.fresh(R.jackson), at: Date.now() };
function catchUp() {   // the hours since last time, worked out by the rules (open or closed)
  const h = Math.max(0, (Date.now() - G.at) / 36e5); G.at = Date.now();
  if (h > 0) { G.milo = R.waited(R.milo, G.milo, h); G.jackson = R.waited(R.jackson, G.jackson, h) }
}
catchUp(); save();

// ---- sounds: off until turned on; soft, made here (no files)
let ac = null;
const tone = (f, t0, d, o = {}) => { const o1 = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + t0; o1.type = o.type || 'sine';
  o1.frequency.setValueAtTime(f, t); if (o.to) o1.frequency.exponentialRampToValueAtTime(o.to, t + d);
  if (o.wob) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = o.wob; lg.gain.value = f * 0.06; l.connect(lg).connect(o1.frequency); l.start(t); l.stop(t + d) }
  const v = o.vol ?? 0.08; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(0.05, d / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  let out = g; if (o.type === 'sawtooth' || o.type === 'square') { const lp = ac.createBiquadFilter(); lp.frequency.value = 1400; g.connect(lp); out = lp }
  o1.connect(g); out.connect(ac.destination); o1.start(t); o1.stop(t + d + 0.05) };
const SND = {
  whinny: () => { tone(620, 0, 0.7, { to: 380, wob: 14, type: 'sawtooth', vol: 0.05 }); tone(520, 0.55, 0.35, { to: 300, wob: 10, type: 'sawtooth', vol: 0.03 }) },
  munch: () => [0, 0.18, 0.36].forEach(t => tone(180, t, 0.09, { to: 120, type: 'triangle', vol: 0.09 })),
  chime: () => { tone(880, 0, 0.5); tone(1320, 0.12, 0.6) },
  bloop: () => { tone(300, 0, 0.18, { to: 700 }); tone(420, 0.2, 0.18, { to: 900, vol: 0.05 }) },
  purr: () => tone(46, 0, 1.4, { type: 'sawtooth', wob: 24, vol: 0.07 }),
  meow: () => tone(560, 0, 0.5, { to: 820, wob: 5, type: 'triangle', vol: 0.06 }),
  hop: () => tone(400, 0, 0.15, { to: 800, vol: 0.05 }),
  lull: () => [523, 659, 784, 659].forEach((f, i) => tone(f, i * 0.35, 0.5, { vol: 0.05 })),
  clop: () => [0, 0.2, 0.45, 0.65].forEach(t => tone(260, t, 0.06, { type: 'triangle', vol: 0.07 })),
};
const play = k => { if (ac) try { SND[k]() } catch {} };
$('#sound').onclick = () => { const on = !ac; if (on) { ac = new (window.AudioContext || window.webkitAudioContext)(); SND.chime() } else { ac.close(); ac = null }
  $('#sound').textContent = on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', on); $('#sound').setAttribute('aria-label', on ? 'Sound is on; turn it off' : 'Sound is off; turn it on') };

// ---- drawing
const el = (tag, at, txt) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (txt) e.textContent = txt; return e };
const pop = (x, y, t, size = 24) => { const e = el('text', { x, y, 'font-size': size, 'text-anchor': 'middle', class: 'pop' }, t); $('#fx').append(e); setTimeout(() => e.remove(), 1700) };
const ICON = { food: '🌾', water: '💧', clean: '🫧', fun: '🎾', rest: '🌙', love: '💗' }, CAT_ICON = { food: '🐟', love: '💗', fun: '🧶' };
const WISH = { hungry: '🥕', thirsty: '💧', dirty: '🪮', bored: '🎾', sleepy: '💤', happy: '' };
const SAY = { happy: 'is happy', hungry: 'would love a snack', thirsty: 'would like some water', dirty: 'is dusty and wants a brush', bored: 'wants to play', sleepy: 'is sleepy and a little sad', lonely: 'wants a cuddle' };
function meters(id, who, s, icons) { const row = $(id); row.querySelectorAll('.m').forEach(m => m.remove());
  for (const n of R.needs(who)) { const m = document.createElement('span'); m.className = 'm'; m.title = n; m.innerHTML = `<span aria-hidden="true">${icons[n]}</span><i style="--v:${Math.round(s[n])}%"></i>`; m.setAttribute('aria-label', `${n} ${Math.round(s[n])} of 100`); row.append(m) } }
let mood = 'happy', catMood = 'happy', note = '';
function draw() {
  mood = R.mood(R.milo, G.milo); catMood = R.mood(R.jackson, G.jackson);
  const night = R.night(new Date().getHours());
  svg.classList.toggle('night', night);
  const milo = $('#milo'); milo.setAttribute('class', 'mood-' + mood); $('#wish').textContent = WISH[mood];
  meters('#milo-needs', R.milo, G.milo, ICON); meters('#cat-needs', R.jackson, G.jackson, CAT_ICON);
  $('#say').textContent = note || `Milo ${SAY[mood]}. Jackson ${catMood === 'happy' ? 'is content' : SAY[catMood] ?? 'is ' + catMood}.`;
}
const tell = (t, ms = 2600) => { note = t; draw(); clearTimeout(tell.t); tell.t = setTimeout(() => { note = ''; draw() }, ms) };

// ---- Jackson's places in the stable
const CAT = { home: [108, 300], back: [186, 150], shelf: [338, 44], curl: [100, 302], ride: [188, 148] };
let catAt = 'home', busy = false;
const catTo = (where, loaf = false) => { const [x, y] = CAT[where] || where; $('#jackson').setAttribute('transform', `translate(${x} ${y})`); $('#jackson').classList.toggle('loaf', loaf); catAt = where };
const catPlace = () => { if (busy) return; const night = R.night(new Date().getHours()); catTo(night ? 'curl' : 'home', night) };

// ---- care
const MILO_FX = { hay: ['🌾', 'munch'], apple: ['🍎', 'whinny'], carrot: ['🥕', 'munch'], water: ['💧', 'bloop'], brush: ['💗', 'chime'], play: ['🎾', 'hop'] };
async function careMilo(c) {
  if (busy) return;
  G.milo = R.cared(R.milo, G.milo, c); G.jackson = R.along(G.jackson, c); save();
  if (c === 'ride') return ride();
  if (c === 'sleep') return nap();
  const [icon, snd] = MILO_FX[c]; play(snd);
  pop(318, 140, icon, 26);
  if (c === 'brush') { pop(200, 150, '✨', 20); setTimeout(() => pop(250, 120, '💗', 26), 300) }
  if (c === 'apple') { setTimeout(() => pop(330, 96, '♪', 22), 400); tell('Milo whinnies happily. Apples are his favourite.') }
  if (c === 'play') { svg.classList.add('prance'); setTimeout(() => svg.classList.remove('prance'), 2000) }
  draw();
}
async function careCat(c) {
  if (busy) return;
  G.jackson = R.cared(R.jackson, G.jackson, c); save();
  const [x, y] = CAT[catAt] || [108, 300];
  if (c === 'feed') { play('meow'); pop(x, y - 70, '🐟') }
  if (c === 'pet') { play('purr'); pop(x, y - 74, '💗'); tell('Jackson purrs.', 2000); if (catAt === 'home' && Math.random() < 0.5) nuzzle() }
  if (c === 'string') { play('hop'); pop(x - 20, y - 40, '🧶'); const j = $('#jackson'); j.classList.add('pounce'); setTimeout(() => j.classList.remove('pounce'), 1400) }
  draw();
}
function nuzzle() { svg.classList.add('nuzzle'); setTimeout(() => pop(250, 240, '💗', 26), 500); setTimeout(() => svg.classList.remove('nuzzle'), 1800) }
async function ride() {
  busy = true; svg.classList.add('riding'); catTo('ride'); play('clop'); const clop = setInterval(() => play('clop'), 1000);
  tell('Off for a ride! Jackson rides along.', 5200); await wait(5200);
  clearInterval(clop); svg.classList.remove('riding'); busy = false; catPlace(); play('whinny'); draw();
}
async function nap() {
  busy = true; svg.classList.add('asleep'); $('#shade').style.opacity = 0.4; catTo('curl', true); play('lull'); tell('Milo naps. Jackson curls up with him.', 4800);
  await wait(4800); svg.classList.remove('asleep'); $('#shade').style.opacity = ''; busy = false; catPlace(); draw();
}
document.querySelectorAll('[data-milo]').forEach(b => b.onclick = () => careMilo(b.dataset.milo));
document.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => careCat(b.dataset.cat));
$('#jackson').onclick = () => careCat('pet');
$('#milo').onclick = () => { if (busy) return; play('whinny'); pop(330, 90, mood === 'happy' ? '💗' : '♪'); $('#ears').style.animation = 'twitch 0.6s'; setTimeout(() => $('#ears').style.animation = '', 700) };

// ---- Jackson's whims, now and then (the rules pick which)
async function whim() {
  if (busy || document.hidden) return;
  const w = R.whim(G.jackson, new Date().getHours(), 1 + Math.floor(Math.random() * 100));
  if (w === 'curl') return catPlace();
  busy = true;
  if (w === 'nap') { catTo('back', true); tell('Jackson naps on Milo\'s back.', 6000); await wait(7000) }
  else if (w === 'butterfly' || w === 'mouse') {
    const t = el('text', { x: 0, y: 0, 'font-size': 22, 'text-anchor': 'middle' }, w === 'mouse' ? '🐭' : '🦋'); $('#fx').append(t);
    const y = w === 'mouse' ? 302 : 230; t.setAttribute('transform', `translate(-30 ${y})`); t.style.transition = 'transform 2.6s linear';
    tell(`Jackson chases a ${w}!`, 3800); $('#jackson').classList.add('run');
    await wait(30); t.setAttribute('transform', `translate(440 ${w === 'mouse' ? y : 150})`); await wait(500); catTo([420, 300]); await wait(2400);
    t.remove(); $('#jackson').classList.remove('run'); $('#jackson').style.transition = 'none'; catTo([-30, 300]); await wait(50); $('#jackson').style.transition = ''; await wait(30); catTo('home'); await wait(800);
  }
  else if (w === 'apple') {
    catTo('shelf'); tell('Oh no, Jackson! He knocks the apple off the shelf…', 3000); await wait(1000);
    const a = $('#apple'); a.style.transform = 'translate(-30px, 254px)'; await wait(1000);
    catTo('home'); play('whinny'); G.milo = R.cared(R.milo, G.milo, 'apple'); save(); pop(320, 140, '🍎'); tell('…and Milo eats it. Thank you, Jackson.', 2600);
    a.style.opacity = 0; await wait(1400); a.style.transition = 'none'; a.style.transform = ''; await wait(50); a.style.transition = ''; await wait(9000); a.style.opacity = '';
  }
  else if (w === 'nuzzle') { nuzzle(); tell('Milo nuzzles Jackson.', 2400); await wait(2000) }
  else if (w === 'meow') { play('meow'); const [x, y] = CAT[catAt]; pop(x, y - 70, CAT_ICON[Object.entries(G.jackson).sort((a, b) => a[1] - b[1])[0][0]] ?? '🐟'); await wait(800) }
  busy = false; catPlace(); draw();
}

// ---- time goes on: once a minute, and on coming back to the page
setInterval(() => { catchUp(); save(); draw() }, 60e3);
setInterval(whim, 22e3);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { catchUp(); save(); draw(); catPlace() } });
catPlace(); draw();
window.stable = { G, careMilo, careCat, whim: async w => { const o = R.whim; R.whim = () => w; try { await whim() } finally { R.whim = o } }, draw, R };   // for the page's own checks
document.documentElement.dataset.ready = '1';
