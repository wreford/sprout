// Lily and Pony Milo: the drawing, the touch and the sounds. Every rule (needs, how they drop, what care gives, moods,
// Jackson's whims, horseshoes and the shop) is milo.sp's, a page of Sprout 2.0; this only asks it and draws the answer.
// Kept in this browser.
import { sprout, text } from '../lab.js';

const $ = s => document.querySelector(s), svg = $('#scene'), NS = 'http://www.w3.org/2000/svg', KEY = 'lily-and-pony-milo';
const wait = ms => new Promise(r => setTimeout(r, ms));

// ---- the rules, from Sprout
let R;
try {
  const { C, up } = await sprout(), page = C.exec(C.load(await text('2/lab/lily-and-pony-milo/milo.sp'), 'milo.sp'), up).cell;
  const W = k => C.get(page, k, up), S = s => C.fromJS(s), raw = (k, ...a) => C.call(W(k), C.list(a), up), call = (k, ...a) => C.toJS(raw(k, ...a));
  const kinds = { milo: W('milo'), jackson: W('jackson') };
  R = { kinds, shop: C.toJS(W('shop')), fresh: k => C.toJS(C.get(kinds[k], 'fresh', up)), needs: k => C.toJS(C.get(kinds[k], 'needs', up)),
    tuned: (k, owned) => raw('tuned', kinds[k], k, S(owned)),
    waited: (w, s, h) => call('waited', w, S(s), h), cared: (w, s, c) => call('cared', w, S(s), c), along: (s, c) => call('along', S(s), c),
    mood: (w, s) => call('mood', w, S(s)), night: h => C.toJS(C.call(W('is-night'), h, up)), whim: (s, h, roll) => call('whim', S(s), h, roll),
    cheer: (a, b) => call('cheer', a, b), perMinute: (owned, ch) => call('per-minute', S(owned), ch), found: (rate, min) => call('found', rate, min),
    tapped: (owned, spot) => call('tapped', S(owned), spot), canBuy: (shoes, owned, id) => call('can-buy', shoes, S(owned), id) };
} catch (e) { $('#oops').style.display = 'grid'; $('#oops').textContent = 'The stable didn\'t open this time: ' + (e.msg ?? e.message); throw e }

// ---- kept in this browser (it may say no: a private window; the game still plays)
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null } };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(G)) } catch {} };
let G = load();
if (!G?.milo || !G?.jackson) G = { milo: R.fresh('milo'), jackson: R.fresh('jackson'), at: Date.now() };
G.shoes ??= 0; G.owned ??= [];
let M, J;   // Milo and Jackson as the rules see them, with the upgrades bought
const tune = () => { M = R.tuned('milo', G.owned); J = R.tuned('jackson', G.owned) };
tune();
const rate = () => R.perMinute(G.owned, R.cheer(R.mood(M, G.milo), R.mood(J, G.jackson)));
function catchUp() {   // the time since last time, worked out by the rules (open or closed); what was found while away
  const min = Math.max(0, (Date.now() - G.at) / 6e4); G.at = Date.now();
  const found = R.found(rate(), min); G.shoes += found;
  if (min > 0) { G.milo = R.waited(M, G.milo, min / 60); G.jackson = R.waited(J, G.jackson, min / 60) }
  return [min, found];
}
const [away, foundAway] = catchUp(); save();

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
  ting: () => tone(1180 + Math.random() * 200, 0, 0.25, { vol: 0.04 }),
  tada: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.1, 0.4, { vol: 0.05 })),
};
const play = k => { if (ac) try { SND[k]() } catch {} };
$('#sound').onclick = () => { const on = !ac; if (on) { ac = new (window.AudioContext || window.webkitAudioContext)(); SND.chime() } else { ac.close(); ac = null }
  $('#sound').textContent = on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', on); $('#sound').setAttribute('aria-label', on ? 'Sound is on; turn it off' : 'Sound is off; turn it on') };

// ---- drawing
const el = (tag, at, txt) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (txt) e.textContent = txt; return e };
const pop = (x, y, t, size = 24, cls = '') => { const e = el('text', { x, y, 'font-size': size, 'text-anchor': 'middle', class: 'pop ' + cls }, t); $('#fx').append(e); setTimeout(() => e.remove(), 1700) };
const ICON = { food: '🌾', water: '💧', clean: '🫧', fun: '🎾', rest: '🌙' }, CAT_ICON = { food: '🐟', love: '💗', fun: '🧶' };
const WISH = { hungry: '🥕', thirsty: '💧', dirty: '🪮', bored: '🎾', sleepy: '💤', happy: '' };
const SAY = { happy: 'is happy', hungry: 'would love a snack', thirsty: 'would like some water', dirty: 'is dusty and wants a brush', bored: 'wants to play', sleepy: 'is sleepy and a little sad', lonely: 'wants a cuddle' };
const SHOP_ICON = { patch: '🥕', lanterns: '🏮', tree: '🌳', brush: '🪮', post: '🪵', loft: '🌾', trough: '💧', plaque: '🪧', sugar: '🍬', basket: '🧺', feather: '🪶', ribbons: '🎀' };
function meters(id, kind, s, icons) { const row = $(id); row.querySelectorAll('.m').forEach(m => m.remove());
  for (const n of R.needs(kind)) { const m = document.createElement('span'); m.className = 'm'; m.title = n; m.innerHTML = `<span aria-hidden="true">${icons[n]}</span><i style="--v:${Math.round(s[n])}%"></i>`; m.setAttribute('aria-label', `${n} ${Math.round(s[n])} of 100`); row.append(m) } }
const n0 = x => Math.floor(x).toLocaleString('en-CA');
let mood = 'happy', catMood = 'happy', note = '';
function draw() {
  mood = R.mood(M, G.milo); catMood = R.mood(J, G.jackson);
  svg.classList.toggle('night', R.night(new Date().getHours()));
  for (const it of R.shop) svg.classList.toggle('has-' + it.id, G.owned.includes(it.id));
  $('#milo').setAttribute('class', 'mood-' + mood); $('#wish').textContent = WISH[mood];
  meters('#milo-needs', 'milo', G.milo, ICON); meters('#cat-needs', 'jackson', G.jackson, CAT_ICON);
  $('#say').textContent = note || `Milo ${SAY[mood]}. Jackson ${catMood === 'happy' ? 'is content' : SAY[catMood] ?? 'is ' + catMood}.`;
  shoes();
  document.querySelectorAll('[data-needs]').forEach(b => b.hidden = !G.owned.includes(b.dataset.needs));
  if (!$('#shop').hidden) shopList();
}
function shoes() { $('#shoes b').textContent = n0(G.shoes); const r = rate(); $('#shoes small').textContent = `${Number.isInteger(r) ? r : r.toFixed(1)} a minute`;
  $('#open-shop').classList.toggle('can', R.shop.some(it => R.canBuy(G.shoes, G.owned, it.id))) }
const tell = (t, ms = 2600) => { note = t; draw(); clearTimeout(tell.t); tell.t = setTimeout(() => { note = ''; draw() }, ms) };

// ---- Jackson's places in the stable
const CAT = { home: [108, 300], back: [186, 150], shelf: [338, 44], curl: [100, 302], ride: [188, 148], post: [34, 300] };
let catAt = 'home', busy = false;
const catTo = (where, loaf = false) => { const [x, y] = CAT[where] || where; $('#jackson').setAttribute('transform', `translate(${x} ${y})`); $('#jackson').classList.toggle('loaf', loaf); catAt = where };
const catPlace = () => { if (busy) return; const night = R.night(new Date().getHours()); catTo(night ? 'curl' : 'home', night) };

// ---- care
const MILO_FX = { hay: ['🌾', 'munch'], apple: ['🍎', 'whinny'], carrot: ['🥕', 'munch'], water: ['💧', 'bloop'], brush: ['💗', 'chime'], play: ['🎾', 'hop'], sugar: ['🍬', 'whinny'] };
async function careMilo(c) {
  if (busy) return;
  G.milo = R.cared(M, G.milo, c); G.jackson = R.along(G.jackson, c); save();
  if (c === 'ride') return ride();
  if (c === 'sleep') return nap();
  const [icon, snd] = MILO_FX[c]; play(snd);
  pop(318, 140, icon, 26);
  if (c === 'brush') { pop(200, 150, '✨', 20); setTimeout(() => pop(250, 120, '💗', 26), 300) }
  if (c === 'apple') { setTimeout(() => pop(330, 96, '♪', 22), 400); tell('Milo whinnies happily. Apples are his favourite.') }
  if (c === 'play') { svg.classList.add('prance'); setTimeout(() => svg.classList.remove('prance'), 2000) }
  if (c === 'sugar') { svg.classList.add('twirl'); [0, 250, 500, 750].forEach((t, i) => setTimeout(() => pop(200 + i * 30, 140 - (i % 2) * 20, i % 2 ? '💗' : '✨', 22), t)); setTimeout(() => svg.classList.remove('twirl'), 1600); tell('Sugar cube! Milo does a happy little dance.') }
  draw();
}
async function careCat(c) {
  if (busy) return;
  G.jackson = R.cared(J, G.jackson, c); save();
  const [x, y] = CAT[catAt] || [108, 300], j = $('#jackson');
  if (c === 'feed') { play('meow'); pop(x, y - 70, '🐟') }
  if (c === 'pet') { play('purr'); pop(x, y - 74, '💗'); tell('Jackson purrs.', 2000); if (catAt === 'home' && Math.random() < 0.5) nuzzle() }
  if (c === 'string') { play('hop'); pop(x - 20, y - 40, '🧶'); j.classList.add('pounce'); setTimeout(() => j.classList.remove('pounce'), 1400) }
  if (c === 'feather') { play('hop'); pop(x, y - 110, '🪶', 26); j.classList.add('leap'); setTimeout(() => j.classList.remove('leap'), 1900); tell('Jackson leaps for the feather!', 2200) }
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

// ---- finding horseshoes: tap the carrot patch, the hay or the apple tree
const SPOT = { carrots: [48, 278, '🥕'], hay: [360, 252, '🌾'], apples: [70, 70, '🍎'] };
function tap(spot) {
  const n = R.tapped(G.owned, spot); if (!n) return;
  G.shoes += n; save(); play('ting'); const [x, y, icon] = SPOT[spot];
  pop(x - 10, y, icon, 20); pop(x + 14, y - 8, '+' + n, 18, 'gain');
  const g = $('#spot-' + spot); g.classList.remove('wiggle'); void g.getBBox(); g.classList.add('wiggle'); shoes();
}
for (const s in SPOT) $('#spot-' + s).onclick = e => { e.stopPropagation(); tap(s) };

// ---- the shop: small upgrades bought with horseshoes (never with money)
function shopList() {
  $('#shop ul').replaceChildren(...R.shop.map(it => { const li = document.createElement('li'), have = G.owned.includes(it.id), b = document.createElement('button');
    li.innerHTML = `<span class="ic" aria-hidden="true">${SHOP_ICON[it.id]}</span><span><b></b><br><small></small></span>`;
    li.querySelector('b').textContent = it.name; li.querySelector('small').textContent = it.says;
    b.innerHTML = have ? 'Yours' : `<svg class="shoe" viewBox="0 0 20 20" aria-hidden="true"><use href="#shoe"/></svg> ${it.cost}`;
    b.disabled = have || !R.canBuy(G.shoes, G.owned, it.id); b.setAttribute('aria-label', have ? `${it.name}: yours` : `Buy ${it.name} for ${it.cost} horseshoes`);
    b.onclick = () => buy(it); li.append(b); return li }));
}
function buy(it) {
  if (!R.canBuy(G.shoes, G.owned, it.id)) return;
  G.shoes -= it.cost; G.owned = [...G.owned, it.id]; tune(); save(); play('tada'); closeShop();
  tell(`New: ${it.name.toLowerCase()}! ${it.says}.`, 3200); pop(300, 210, SHOP_ICON[it.id], 40); draw();
}
const closeShop = () => { $('#shop').hidden = true };
$('#open-shop').onclick = () => { shopList(); $('#shop').hidden = false; $('#shop .close').focus() };
$('#shop .close').onclick = closeShop;
$('#shop').onclick = e => { if (e.target.id === 'shop') closeShop() };

// ---- coming back: a gentle card, never a scolding
function welcome(min, found) {
  if (min < 5) return;
  const t = min < 60 ? `${Math.round(min)} minutes` : min < 48 * 60 ? `${Math.round(min / 60)} hour${Math.round(min / 60) === 1 ? '' : 's'}` : 'a few days';
  $('#away p').textContent = `While you were away (${t}), Milo and Jackson napped and waited for you. You found ${n0(found)} horseshoe${Math.floor(found) === 1 ? '' : 's'}.`;
  $('#away').hidden = false; $('#away button').focus();
}
$('#away button').onclick = () => { $('#away').hidden = true; play('whinny') };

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
    catTo('home'); play('whinny'); G.milo = R.cared(M, G.milo, 'apple'); save(); pop(320, 140, '🍎'); tell('…and Milo eats it. Thank you, Jackson.', 2600);
    a.style.opacity = 0; await wait(1400); a.style.transition = 'none'; a.style.transform = ''; await wait(50); a.style.transition = ''; await wait(9000); a.style.opacity = '';
  }
  else if (w === 'nuzzle') { nuzzle(); tell('Milo nuzzles Jackson.', 2400); await wait(2000) }
  else if (w === 'meow') { play('meow'); const [x, y] = CAT[catAt]; pop(x, y - 70, CAT_ICON[Object.entries(G.jackson).sort((a, b) => a[1] - b[1])[0][0]] ?? '🐟'); await wait(800) }
  if (G.owned.includes('post') && Math.random() < 0.3) { catTo('post'); $('#jackson').classList.add('scratch'); tell('Jackson scratches his post.', 2400); await wait(2400); $('#jackson').classList.remove('scratch') }
  busy = false; catPlace(); draw();
}

// ---- time goes on: every few seconds, and on coming back to the page
setInterval(() => { catchUp(); save(); draw() }, 5e3);
setInterval(whim, 22e3);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { const [m, f] = catchUp(); save(); draw(); catPlace(); welcome(m, f) } });
catPlace(); draw(); welcome(away, foundAway);
window.stable = { G, careMilo, careCat, tap, buy: id => buy(R.shop.find(x => x.id === id)), welcome, draw, R, whim: async w => { const o = R.whim; R.whim = () => w; try { await whim() } finally { R.whim = o } } };   // for the page's own checks
document.documentElement.dataset.ready = '1';
