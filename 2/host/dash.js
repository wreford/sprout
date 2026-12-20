// The project home's tiles (home.sp's dash): while arranging, a tile dragged by its body goes to the place of the tile it
// is dropped on (on a touch screen after a long press, so the page still scrolls), its corner dragged resizes it on the
// grid, a tap picks it; in focus, the arrows move it, shift and the arrows resize it, Delete takes it off, Enter picks it.
// Only what the hand did is sent: home.sp's rules place and size the tiles and keep the layout.
const HOLD = 450, SLOP = 8, ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
export function dash(el, emit) {
  const on = el.classList.contains('arranging');
  for (const t of el.children) { if (t.firstElementChild) t.firstElementChild.inert = on;   // arranging: only the tile and its cross take focus, never its links
    if (on) { t.tabIndex = 0; t.setAttribute('role', 'group'); t.setAttribute('aria-label', `${t.querySelector('.v-label')?.textContent || 'A tile'}: the arrows move it, shift and the arrows resize it, Delete takes it off`);
    const x = t.querySelector(':scope > .off'); x?.setAttribute('aria-label', x.title) } else { t.removeAttribute('tabindex'); t.removeAttribute('role'); t.removeAttribute('aria-label') } }   // the cross is read as its hint
  const f = document.activeElement;   // the tile moved keeps the focus, wherever it went (until another is used)
  if (!on) el._want = ''; else if (el._want && (el.contains(f) || f === document.body) && f._n?.name !== el._want) [...el.children].find(t => t._n?.name === el._want)?.focus();
  if (el._dash) return; el._dash = true;
  const send = (t, what, want = t._n.name) => { el._want = want; emit({ ...what, name: t._n.name }) };   // want: the tile to hold the focus after
  const grid = () => { const s = getComputedStyle(el), cols = s.gridTemplateColumns.split(' ').length, gap = parseFloat(s.columnGap) || 0;
    return { cols, gap, col: (el.clientWidth - gap * (cols - 1)) / cols, row: parseFloat(s.gridAutoRows) || 96, rgap: parseFloat(s.rowGap) || 0 } };
  let d = null;
  const end = () => { if (!d) return; clearTimeout(d.timer); d.t.classList.remove('lifted'); d.t.style.transform = d.t.style.gridColumn = d.t.style.gridRow = ''; d.over?.classList.remove('over'); d = null };
  const lift = id => { d.live = true; d.t.classList.add('lifted'); try { el.setPointerCapture(id) } catch (e) {} };
  el.addEventListener('pointerdown', e => {
    if (!el.classList.contains('arranging') || e.button > 0 || d) return;
    const t = e.target.closest('.t'); if (t?.parentElement !== el || e.target.closest('button')) return;
    d = { t, x: e.clientX, y: e.clientY, grip: !!e.target.closest('.grip'), live: false, touch: e.pointerType === 'touch' };
    if (d.grip) { d.g = grid(); d.box = t.getBoundingClientRect(); lift(e.pointerId) }
    else if (d.touch) d.timer = setTimeout(() => d && lift(e.pointerId), HOLD) });
  el.addEventListener('pointermove', e => {
    if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.live) { if (Math.hypot(dx, dy) < SLOP) return; if (d.touch) return end(); lift(e.pointerId) }   // a touch that moves before the long press is a scroll
    if (d.grip) { const { col, gap, row, rgap, cols } = d.g;   // the corner: the nearest whole columns and rows, drawn as it goes
      d.w = Math.max(cols > 2 ? 2 : 1, Math.min(cols, Math.round((e.clientX - d.box.left + gap) / (col + gap)))); d.h = Math.max(1, Math.min(4, Math.round((e.clientY - d.box.top + rgap) / (row + rgap))));
      d.t.style.gridColumn = `span ${d.w}`; d.t.style.gridRow = `span ${d.h}`; return }
    d.t.style.transform = `translate(${dx}px, ${dy}px)`;
    const over = document.elementFromPoint(e.clientX, e.clientY)?.closest('.t'), to = over?.parentElement === el && over !== d.t ? over : null;
    if (to !== d.over) { d.over?.classList.remove('over'); d.over = to; to?.classList.add('over') } });
  el.addEventListener('pointerup', () => {
    if (!d) return; const { t, live, grip, over, w, h, g } = d; end();
    if (!live) send(t, { on: 'pick' }, '');
    else if (grip && w) send(t, { on: 'size', w: g.cols === 12 ? w : w > g.cols / 2 ? 12 : g.cols === 2 ? 3 : w, h });   // on two columns the whole width or half, on six (a tablet) a third, half or the whole width: 4 wide and more take it all
    else if (over) send(t, { on: 'place', to: [...el.children].indexOf(over) + 1 }) });
  el.addEventListener('pointercancel', end);
  el.addEventListener('touchmove', e => { if (d?.live) e.preventDefault() }, { passive: false });   // lifted: the finger moves the tile, not the page
  el.addEventListener('keydown', e => {
    const t = e.target, k = ARROWS[e.key]; if (!el.classList.contains('arranging') || t.parentElement !== el) return;
    if (k && e.shiftKey) send(t, { on: 'grow', w: k[0], h: k[1] });
    else if (k) send(t, { on: k[0] + k[1] < 0 ? 'earlier' : 'later' });
    else if (e.key === 'Delete' || e.key === 'Backspace') send(t, { on: 'remove' }, (t.nextElementSibling || t.previousElementSibling)?._n?.name || '');   // the focus goes on to the next tile
    else if (e.key === 'Enter' || e.key === ' ') send(t, { on: 'pick' });
    else return;
    e.preventDefault() });
}
