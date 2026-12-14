// The Sprout IDE's play (decision 117): what a hand does in the IDE besides typing. The IDE itself is a Sprout page
// (ide.sp); this is the part of its host that only it uses. It reads what the page asks for from the bench's class (the
// zone to show, clean, fresh, kept and the page's name, the nudge and back counts) and says what happened as events (tell).
// - a number in the code slides: a thumb or the mouse dragged sideways from it changes it (a step the size of its last
//   place; ten times finer with the hand 48 px above or below the line), the page running again as it moves. The text
//   area keeps its own text until the hand lets go, then the number is typed in once: one step of Undo
// - on a phone the code, the result and the library sit side by side in one strip that scrolls by itself (the browser's
//   own snapping, so a swipe costs none of our work); the foot's three words and the page's zone follow it
// - at a desk the lines between the zones drag, and stay where they were put
// - Random change changes one number at random; Undo takes a slide or a random change back
// - the first time a page runs clean a shimmer crosses its result (not with reduced motion)
// - the page a person had last is kept by name, for the next visit
import { over, tell, charBox } from '../host/tab.js';
import { opens, numbers } from '../host/colour.js';

const LAST = 'sprout.ide.last', SPLIT = 'sprout.ide.split', de = document.documentElement;
const coarse = matchMedia('(pointer: coarse)'), calm = matchMedia('(prefers-reduced-motion: reduce)'), phone = matchMedia('(max-width: 899px)');
const kept = k => { try { return localStorage.getItem(k) } catch (e) { return null } }, keep = (k, v) => { try { localStorage.setItem(k, v) } catch (e) {} };
export const last = () => kept(LAST) || '';   // the page a returning person gets (index.html gives it to the page's begin event)

// ---- the code's letters. Lines fold at the zone's edge, so a point's line and column are asked of the browser (the
// colouring under the text area holds the same letters), and a letter's place of its own box (tab.js's charBox)
let read = { text: null };
const edit = () => document.querySelector('.bench .code .v-code-edit');
const linesOf = text => { if (read.text !== text) { const ls = text.split('\n'); read = { text, ls, open: opens(ls) } } return read };
const startOf = (ls, k) => { let at = 0; for (let j = 0; j < k; j++) at += ls[j].length + 1; return at };
function placeAt(el, x, y) { const ta = el.querySelector('.code-ta'), pre = el.querySelector('.code-hl'), { ls, open } = linesOf(ta.value), none = { ta, ls, open, k: -1, col: 0 };
  ta.style.pointerEvents = 'none'; const r = document.caretRangeFromPoint?.(x, y); ta.style.pointerEvents = ''; if (!r) return none;
  const row = (r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentElement)?.closest('.ln'), tx = row?.querySelector('.tx'); if (!tx || row.parentNode !== pre) return none;
  const k = [...pre.children].indexOf(row); let col = ls[k]?.length ?? 0;
  if (tx.contains(r.startContainer)) { const before = document.createRange(); before.setStart(tx, 0); before.setEnd(r.startContainer, r.startOffset); col = before.toString().length }
  return { ta, ls, open, k, col } }
function numberAt(el, x, y, reach) {   // the number under a point: { k: its line, at: its column, t: as written, start: where in the text }
  const { ls, open, k, col } = placeAt(el, x, y); if (k < 0 || k >= ls.length) return null;
  for (const [at, t] of numbers(ls[k], open[k])) if (col >= at - reach && col <= at + t.length + reach) return { k, at, t, start: startOf(ls, k) + at };
  return null }
function offsetAt(el, x, y) { const { ta, ls, k, col } = placeAt(el, x, y); return k < 0 ? ta.value.length : startOf(ls, k) + Math.min(ls[k].length, col) }
// the numbers worth a nudge: written at a cell's own level after a mark or a sum's sign (a value, not a place in a cell),
// outside the tests; the rest of the page's numbers when it has none
function knobs(text) { const { ls, open } = linesOf(text), first = [], rest = []; let at = 0, tests = false;
  ls.forEach((l, k) => { const top = /^\S/.test(l); if (top) tests = /^tests :/.test(l);
    if (!tests) for (const [c, t] of numbers(l, open[k])) { const before = l.slice(0, c).trimEnd().slice(-1); if (!before || ':,[(+-*/'.includes(before)) (top && !l.includes('|') ? first : rest).push({ k, at: c, t, start: at + c }) }
    at += l.length + 1 });
  return first.length ? first : rest }
const mark = (el, cls, hit) => { const at = charBox(el, hit.k, hit.at) || { top: 0, left: 0 }, m = Object.assign(document.createElement('i'), { className: 'num-mark ' + cls }); m.style.cssText = `top:${at.top}px;left:${at.left}px;width:${hit.t.length}ch`; el.querySelector('.code-in').append(m); return m };

// ---- a number typed in for the hand: as typing does at a desk (so Undo is the text area's own); on a phone with the
// keyboard down the text is set and sent without waking the keyboard, and Undo is ours. Then the page is told what changed
let undo = null;
function put(el, hit, now, said) { const ta = el.querySelector('.code-ta'), typed = !coarse.matches || document.activeElement === ta; let native = false;
  if (typed) { ta.focus({ preventScroll: true }); ta.setSelectionRange(hit.start, hit.start + hit.t.length); native = document.execCommand('insertText', false, now) }
  if (!native) { ta.setRangeText(now, hit.start, hit.start + hit.t.length, 'end'); over(el, ta.value); over(el, null); if (el._n?.rest) tell(el, el._n.rest) }
  undo = { el, ta, native, start: hit.start, was: hit.t, now }; tell(el, { on: 'changed', said }) }
function back() { const u = undo; undo = null; if (!u || !u.ta.isConnected) return;
  if (u.native) { u.ta.focus({ preventScroll: true }); document.execCommand('undo') }
  else if (u.ta.value.slice(u.start, u.start + u.now.length) === u.now) { u.ta.setRangeText(u.was, u.start, u.start + u.now.length, 'end'); over(u.el, u.ta.value); over(u.el, null); if (u.el._n?.rest) tell(u.el, u.el._n.rest) } }
const written = (value, places, least) => { let s = value.toFixed(places); if (places > least && s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, ''); if ((s.split('.')[1] || '').length < least) s = value.toFixed(least); return +s === 0 ? s.replace('-', '') : s };
function surprise() { const el = edit(); if (!el) return; const all = knobs(el.querySelector('.code-ta').value); if (!all.length) return;
  const hit = all[Math.floor(Math.random() * all.length)], was = +hit.t, dec = (hit.t.split('.')[1] || '').length, unit = 10 ** -dec, reach = Math.max(2, Math.round(Math.abs(was) / unit / 2)); let by = 0;
  for (let tries = 0; tries < 50 && (!by || (was > 0 && was + by * unit <= 0)); tries++) by = Math.round((Math.random() * 2 - 1) * reach) || 1;
  slid = true; nudge(); put(el, hit, written(was + by * unit, dec, dec), `Line ${hit.k + 1}: ${hit.t} became ${written(was + by * unit, dec, dec)}.`);
  if (!phone.matches) el.querySelector('.code-hl').children[hit.k]?.scrollIntoView({ block: 'nearest' }) }

// ---- the slide. wait: a press on a number, not yet a slide; slide: the number following the hand
let wait = null, slide = null, slid = false, touched = 0, hover = null;
function begin(w, x, y) { const dec = (w.hit.t.split('.')[1] || '').length, size = Math.abs(+w.hit.t);
  slide = { ...w, x, y, dx: 0, dy: 0, frame: 0, notch: 0, value: +w.hit.t, dec, now: w.hit.t, sent: false, text: w.ta.value, step: dec ? 10 ** -dec : size >= 100 ? 10 ** (Math.floor(Math.log10(size)) - 1) : 1, mark: mark(w.el, 'slide' + (w.hit.k < 3 ? ' under' : ''), w.hit) };
  slide.mark.dataset.now = w.hit.t; document.body.classList.add('sliding'); hover?.remove(); hover = null; slid = true; nudge() }
function move(x, y) { slide.dx = x - slide.x; slide.dy = y - slide.y; slide.frame ||= requestAnimationFrame(step) }
function step() { const s = slide; if (!s) return; s.frame = 0; const t0 = performance.now(), fine = Math.abs(s.dy) > 48, notch = Math.round(s.dx / (coarse.matches ? 8 : 6)); if (notch === s.notch) return;
  const by = fine ? s.step / 10 : s.step; s.value = +(s.value + (notch - s.notch) * by).toFixed(8); s.notch = notch;
  s.now = written(s.value, Math.max(s.dec, by < 1 ? Math.round(-Math.log10(by)) : 0), s.dec); s.sent = true;
  over(s.el, s.text.slice(0, s.hit.start) + s.now + s.text.slice(s.hit.start + s.hit.t.length)); s.mark.dataset.now = s.now; s.mark.style.width = s.now.length + 'ch';
  document.body.dataset.slide = (performance.now() - t0).toFixed(2) }   // our own work for one frame of a slide, ms (the suite holds it)
function end() { const s = slide; if (!s) return; if (s.frame) { cancelAnimationFrame(s.frame); step() } slide = null; s.mark.remove(); document.body.classList.remove('sliding'); over(s.el, null);
  if (s.now !== s.hit.t) put(s.el, s.hit, s.now, `Line ${s.hit.k + 1}: ${s.hit.t} became ${s.now}.`); else if (s.sent) { over(s.el, s.text); over(s.el, null) } }
const codeOf = e => e.target.closest?.('.bench .code .code-ta')?.closest('.v-code-edit');
// the mouse: a press on a number waits; sideways it slides, up or down it selects as the text area would, let go where it
// was pressed it puts the caret there (twice: the number selected). With a key held the text area has it
addEventListener('mousedown', e => { const el = codeOf(e); if (!el || e.button || e.shiftKey || e.altKey || e.metaKey || e.ctrlKey || Date.now() - touched < 800) return;
  const hit = numberAt(el, e.clientX, e.clientY, 0); if (!hit) return;
  e.preventDefault(); wait = { el, ta: el.querySelector('.code-ta'), hit, x: e.clientX, y: e.clientY, from: offsetAt(el, e.clientX, e.clientY), mode: '' } }, true);
addEventListener('mousemove', e => { if (slide && !slide.touch) return move(e.clientX, e.clientY);
  if (wait && !wait.touch) { const dx = Math.abs(e.clientX - wait.x), dy = Math.abs(e.clientY - wait.y);
    if (!wait.mode && dx >= 3 && dx >= dy) { const w = wait; wait = null; begin(w, w.x, w.y); return move(e.clientX, e.clientY) }
    if (!wait.mode && dy >= 4) { wait.mode = 'select'; wait.ta.focus({ preventScroll: true }) }
    if (wait.mode) { const to = offsetAt(wait.el, e.clientX, e.clientY); wait.ta.setSelectionRange(Math.min(wait.from, to), Math.max(wait.from, to), to < wait.from ? 'backward' : 'forward') }
    return }
  const el = !coarse.matches && codeOf(e), hit = el && numberAt(el, e.clientX, e.clientY, 0);   // at a desk a number under the mouse shows it slides
  if (hover && (!hit || hover._at !== hit.start || hover._t !== hit.t)) { hover.remove(); hover = null }
  if (hit && !hover) { hover = mark(el, 'hover', hit); hover._at = hit.start; hover._t = hit.t }
  if (el) el.querySelector('.code-ta').style.cursor = hit ? 'ew-resize' : '' }, { passive: true });
addEventListener('mouseup', e => { if (slide && !slide.touch) return end(); const w = wait; wait = null; if (!w || w.touch || w.mode) return;
  w.ta.focus({ preventScroll: true }); if (e.detail > 1) w.ta.setSelectionRange(w.hit.start, w.hit.start + w.hit.t.length); else w.ta.setSelectionRange(w.from, w.from) });
// a thumb: the first move decides. Sideways from a number it slides (and the page keeps still); any other way the page
// scrolls or the panes swipe as they would. A long press still selects: the browser takes the touch back (touchcancel)
function thumbs(code) {
  code.addEventListener('touchstart', e => { touched = Date.now(); const el = e.touches.length === 1 && !slide && codeOf(e); wait = null; if (!el) return;
    const t = e.touches[0], hit = numberAt(el, t.clientX, t.clientY, 1); if (hit) wait = { el, ta: el.querySelector('.code-ta'), hit, x: t.clientX, y: t.clientY, touch: true } }, { passive: true });
  code.addEventListener('touchmove', e => { const t = e.touches[0];
    if (slide?.touch) { if (e.cancelable) e.preventDefault(); return move(t.clientX, t.clientY) }
    const w = wait; wait = null; if (!w?.touch || Math.abs(t.clientX - w.x) <= Math.abs(t.clientY - w.y) || !e.cancelable) return;
    e.preventDefault(); begin(w, w.x, w.y); move(t.clientX, t.clientY) }, { passive: false });
  for (const kind of ['touchend', 'touchcancel']) code.addEventListener(kind, () => { touched = Date.now(); wait = null; if (slide?.touch) end() }, { passive: true }) }

// ---- Drag to change: on an example not yet the person's own, the first number worth sliding is marked, until one is slid
let nudged = null;
function nudge() { nudged?.remove(); nudged = null; const el = edit(), bench = document.querySelector('#app > .bench'); if (slid || !el || !bench?.classList.contains('fresh')) return;
  const ta = el.querySelector('.code-ta'), hit = knobs(ta.value)[0]; if (!hit) return; const { ls } = linesOf(ta.value), room = l => l === undefined || l.length < hit.at - 1;
  nudged = mark(el, 'nudge' + (room(ls[hit.k - 1]) && hit.k ? ' over' : room(ls[hit.k + 1]) ? ' below' : ''), hit) }
addEventListener('input', e => { if (nudged && e.target.classList?.contains('code-ta')) requestAnimationFrame(nudge) }, true);

// ---- a phone's three panes: one strip that snaps (ide.css), the foot and the page's zone following where it rests
let zones = null, lefts = null, told = [], settle = 0, tick = 0, shownZone = '';
const ORDER = ['code', 'live', 'library'], zoneOf = bench => /(?:^| )zone-(\w+)/.exec(bench.className)?.[1] || 'code';
const leftOf = z => (lefts ||= Object.fromEntries(ORDER.map(k => [k, Math.min(zones.querySelector(':scope > .' + k).offsetLeft, zones.scrollWidth - zones.clientWidth)])))[z];
const here = () => { let best = 'code', least = Infinity; for (const z of ORDER) { const d = Math.abs(leftOf(z) - zones.scrollLeft); if (d < least - .5 || (d < least + .5 && zones.scrollLeft > 1)) { least = d; best = z } } return best };   // the zone the strip rests nearest (held sideways two share the end: the later one)
function show(z, smooth) { if (!phone.matches) return; const pane = zones.querySelector(':scope > .' + z), at = zones.scrollLeft;
  if (pane.offsetLeft < at - 1 || pane.offsetLeft + pane.offsetWidth > at + zones.clientWidth + 1) zones.scrollTo({ left: leftOf(z), behavior: smooth && !calm.matches ? 'smooth' : 'instant' });   // (held sideways the result may be in view already)
  if (!smooth) document.body.dataset.zone = here() }
function strip(bench) { zones = bench.querySelector(':scope > .zones'); lefts = null;
  zones.addEventListener('scroll', () => { if (!phone.matches) return;
    tick ||= requestAnimationFrame(() => { tick = 0; const z = here(); if (document.body.dataset.zone !== z) document.body.dataset.zone = z });
    clearTimeout(settle); settle = setTimeout(() => { const z = here(), b = document.querySelector('#app > .bench'); if (b && z !== zoneOf(b) && told.at(-1) !== z) { told.push(z); tell(b, { on: 'zone', is: z }) } }, 140) }, { passive: true });
  addEventListener('resize', () => { lefts = null; show(document.body.dataset.zone || zoneOf(bench), false) });
  show(shownZone = zoneOf(bench), false) }
addEventListener('click', e => { const b = e.target.closest?.('.bench > .dock .segments > .v-button'); if (b && zones) show(ORDER[[...b.parentNode.children].indexOf(b)], true) }, true);   // the foot's word: the strip moves at the tap, the page's answer after

// ---- at a desk: the lines between the zones drag (their widths kept in this browser); twice on one puts it back
function splits(page) { let sizes = {}; try { sizes = JSON.parse(kept(SPLIT)) || {} } catch (e) {}
  const set = () => { for (const k of ['library', 'live']) de.style.setProperty(`--${k}-wide`, sizes[k] ? sizes[k] + 'px' : '') }; set();
  for (const k of ['library', 'live']) { const h = Object.assign(document.createElement('i'), { className: `split split-${k}`, title: 'Drag to make room' }); page.append(h);
    h.addEventListener('pointerdown', e => { e.preventDefault(); h.setPointerCapture(e.pointerId); h.classList.add('on');
      const drag = e => { sizes[k] = Math.round(k === 'library' ? Math.max(180, Math.min(520, e.clientX)) : Math.max(260, Math.min(innerWidth * .7, innerWidth - e.clientX))); set() };
      h.addEventListener('pointermove', drag); h.addEventListener('pointerup', () => { h.removeEventListener('pointermove', drag); h.classList.remove('on'); keep(SPLIT, JSON.stringify(sizes)) }, { once: true }) });
    h.addEventListener('dblclick', () => { delete sizes[k]; set(); keep(SPLIT, JSON.stringify(sizes)) }) } }

// ---- the first time a page runs clean: a shimmer across its result
const shimmered = new Set(); let shine = null;
function shimmer(bench, name) { if (shimmered.has(name)) return; shimmered.add(name); document.body.dataset.shimmered = name; if (calm.matches) return;
  const r = (phone.matches ? bench.querySelector('.zones') : bench.querySelector('.zones > .live')).getBoundingClientRect(); if (!r.width) return;
  shine ||= document.querySelector('.page').appendChild(Object.assign(document.createElement('i'), { className: 'shimmer' })); shine.addEventListener('animationend', () => { shine.hidden = true }, { once: true });
  shine.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`; shine.hidden = false; shine.classList.remove('go'); void shine.offsetWidth; shine.classList.add('go') }

// ---- what the bench's class says, each time it changes
let counts = null;
function heard(bench) { const cls = bench.className, zone = zoneOf(bench), name = / page-(\S+)/.exec(cls)?.[1] || '', count = k => +(new RegExp(` ${k}-(\\d+)`).exec(cls)?.[1] || 0), now = { nudge: count('nudge'), back: count('back') };
  if (zone !== shownZone) { shownZone = zone;   // the page's zone changed: our own swipe coming back (then the strip is right, and the page is told if it has moved on since), or the page's wish (a line gone to: the strip follows)
    if (told[0] !== zone) { told = []; if (zones && here() !== zone) show(zone, true) }
    else { told.shift(); if (!told.length && phone.matches && here() !== zone) { told.push(here()); tell(bench, { on: 'zone', is: here() }) } } }
  if (name && / kept( |$)/.test(cls) && name !== 'ide') keep(LAST, name);
  if (/ clean( |$)/.test(cls) && name) shimmer(bench, name);
  if (counts && now.nudge > counts.nudge) surprise(); if (counts && now.back > counts.back) back(); counts = now;
  if (!!nudged !== (/ fresh( |$)/.test(cls) && !slid)) requestAnimationFrame(nudge) }

// ---- a phone typing: the bars step aside (ide.css, body.typing), the page as tall as what the keyboard leaves
function typing() { const vv = self.visualViewport;
  const fit = () => { const short = vv && innerHeight - vv.height > 120; de.style.setProperty('--tall', short ? vv.height + 'px' : ''); if (short) scrollTo(0, 0) };
  vv?.addEventListener('resize', fit); vv?.addEventListener('scroll', fit);
  const keys = new ResizeObserver(([e]) => de.style.setProperty('--keys', e.target.hidden ? '0px' : Math.ceil(e.borderBoxSize?.[0]?.blockSize ?? e.target.offsetHeight) + 'px'));
  addEventListener('focusin', e => { if (!coarse.matches || !e.target.classList?.contains('code-ta')) return; document.body.classList.add('typing'); const bar = document.querySelector('.keybar'); if (bar && !bar._seen) { bar._seen = 1; keys.observe(bar) } });
  addEventListener('pointerdown', e => { if (e.target.closest?.('.keybar button[data-k=Done]')) { e.preventDefault(); e.stopPropagation(); document.querySelector('.bench .code-ta')?.blur() } }, true);   // Done on the key row: the keyboard put away
  addEventListener('focusout', e => { if (e.target.classList?.contains('code-ta')) document.body.classList.remove('typing') }) }

export function play(root = document.querySelector('#app')) { let bench = null; typing(); splits(document.querySelector('.page'));
  const found = () => { const b = root.querySelector(':scope > .bench'); if (!b || b === bench) return; bench = b; document.body.dataset.ready = Math.round(performance.now());   // the first view drawn: ms since the page began to load
    strip(b); thumbs(b.querySelector('.zones > .code')); const pre = b.querySelector('.code-hl'); if (pre) new ResizeObserver(() => { if (nudged) nudge(); hover?.remove(); hover = null }).observe(pre);   // lines fold anew as the zone's width changes: the mark follows its number
 new MutationObserver(() => heard(b)).observe(b, { attributes: true, attributeFilter: ['class'] }); heard(b) };
  new MutationObserver(found).observe(root, { childList: true }); found() }
