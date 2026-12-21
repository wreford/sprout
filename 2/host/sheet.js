import {compareCanadianNumber} from './collation.js';
// The grid and the board (view.sp's grid and board): records as a spreadsheet, and as cards in columns by a field. Both
// are drawn from one sheet (columns and rows, worked out in Sprout); what's done here is only looking (sort, choose,
// flip a card) until a change is made, which goes back as the app's own event (its rules apply; it's saved and
// logged). A change to several records at once (a paste, a fill down) is shown first, to apply or cancel.
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const M = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
// a date typed or pasted (28APR2027, 28 apr 2027, Apr 28, 2027, 2027-04-28) as it's kept (2027-04-28); nothing as nothing, and null for what isn't a date
export const iso = t => { const s = String(t).trim(), w = s.toLowerCase().match(/\d+|[a-z]+/g) || [], k = M.indexOf(w.find(x => /[a-z]/.test(x))?.slice(0, 3).toUpperCase());
  const y = w.find(x => /^\d{4}$/.test(x)), d = w.find(x => /^\d\d?$/.test(x)), two = n => String(n).padStart(2, '0'), date = new Date(Date.UTC(+y, k, +d));
  return !s || /^\d{4}-\d\d-\d\d$/.test(s) ? s : w.length !== 3 || k < 0 || !y || !d || date.getUTCDate() !== +d ? null : `${y}-${two(k + 1)}-${two(d)}` };
export const dmy = t => String(t).replace(/\b(\d{4})-(\d\d)-(\d\d)\b/g, (d, y, m, n) => M[+m - 1] ? n + M[+m - 1] + y : d);   // dates, as they're shown (DDMMMYYYY)
const coarse = () => matchMedia('(pointer: coarse)').matches;
const cmp = (a, b) => typeof a === 'number' && typeof b === 'number' ? a - b : compareCanadianNumber(String(a),String(b));

export function sheet(el, n, tag, emit) {
  const st = el._s ||= { sort: null, at: [0, 0], to: null, plan: null, menu: -1, flip: new Set(), wait: new Map() };
  el._n = n; el._emit = emit; st.wait.clear();   // the app's answer: what was sent and not yet answered is shown no longer
  if (!el._made) { el._made = true; (tag === 'grid' ? gridMake : boardMake)(el) }
  if (st.busy) return;   // being typed into or dragged: drawn again, newest, once that's over
  (tag === 'grid' ? gridDraw : boardDraw)(el);
}
const again = el => { el._s.busy = false; (el._tag === 'grid' ? gridDraw : boardDraw)(el) };
const send = (el, id, c, text) => { el._s.wait.set(id + '/' + c, text); el._emit({ ...el._n.on, id, part: el._n.cols[c].field, text }) };   // shown at once, until the app answers

// ---- view.sp's csv-export: the sheet saved as a file, each cell as shown (a comma, a quote or a line in one: quoted)
export function saveCsv(n) { const q = v => /[",\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
  const text = [n.cols.map(c => c.label), ...n.rows.map(r => r.cells.map(x => x.s))].map(l => l.map(v => q(String(v))).join(',')).join('\r\n');
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob(['\ufeff' + text], { type: 'text/csv' })), download: n.file }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000) }

// ---- a cell changed in place: a text box (a date's or a number's keys), or a choice; Enter or leaving it sends it
function editIn(el, box, row, c, typed) {
  const col = el._n.cols[c], v = row.cells[c].v, st = el._s; if (col.lock) return false;
  st.busy = true; box.classList.add('editing');
  const opts = col.options.includes(v) || v === '' ? col.options : [v, ...col.options];
  const f = col.options.length ? Object.assign(document.createElement('select'), { innerHTML: opts.map(o => `<option${o === v ? ' selected' : ''}>${esc(o)}</option>`).join('') })
    : Object.assign(document.createElement('input'), { type: 'text', value: typed ?? (col.kind === 'date' ? dmy(v) : String(v)), placeholder: col.kind === 'date' ? 'DDMMMYYYY' : '', inputMode: col.kind === 'number' ? 'decimal' : 'text' });
  f.className = 'g-in'; f.setAttribute('aria-label', col.label); box.replaceChildren(f); f.focus();
  let done = false;
  const end = (keep, move) => { if (done) return; done = true; const t = col.kind === 'date' ? iso(f.value) : f.value;
    if (keep && t !== null && t !== String(v)) send(el, row.id, c, t); again(el); if (move && el._tag === 'grid') go(el, ...move); el.querySelector('.g-wrap, .b-lanes')?.focus({ preventScroll: true }) };
  f.addEventListener('keydown', e => { e.stopPropagation();
    if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); end(true, [1, 0]) } if (e.key === 'Tab') { e.preventDefault(); end(true, [0, e.shiftKey ? -1 : 1]) } if (e.key === 'Escape') end(false) });
  f.addEventListener('paste', e => { const t = e.clipboardData.getData('text/plain'); if (!/[\t\n]/.test(t.trim())) return; e.preventDefault(); done = true; again(el); paste(el, t) });   // a block, pasted on a phone into the cell
  if (f.tagName === 'SELECT') f.addEventListener('change', () => end(true));
  f.addEventListener('blur', () => end(true));
  return true;
}

// ---- the grid
const shown = el => { const { rows } = el._n, { sort } = el._s;   // the app's own filter is the one filter: the grid only sorts
  return sort ? [...rows].sort((a, b) => sort.dir * cmp(a.cells[sort.c].v, b.cells[sort.c].v)) : rows };
const sel = el => { const [r, c] = el._s.at, [r2, c2] = el._s.to || el._s.at; return [Math.min(r, r2), Math.min(c, c2), Math.max(r, r2), Math.max(c, c2)] };
function go(el, dr, dc, extend) {
  const st = el._s, rows = shown(el), [r, c] = extend ? st.to || st.at : st.at, to = [Math.max(0, Math.min(rows.length - 1, r + dr)), Math.max(0, Math.min(el._n.cols.length - 1, c + dc))];
  if (extend) st.to = to; else { st.at = to; st.to = null } gridDraw(el);
  el.querySelector('td.sel')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
function propose(el, plan, said, made = []) { el._s.plan = plan.length || made.length ? { plan, made, said } : { plan: [], made, said: 'Nothing to change: the values are the same already.' }; gridDraw(el) }
const heading = t => String(t).toLowerCase().replace(/[^a-z0-9]/g, '');   // a label as a pasted heading matches it: case and punctuation ignored
function paste(el, text) {   // a block copied from a spreadsheet: tab between cells, a line a row; into the records shown, from the chosen cell down.
  // Where the app adds records (adds), lines below the last record shown become new ones, and a first line of the columns' labels is read as headings: every line under it a new record, its columns matched by them
  const { cols, what, adds } = el._n, rows = shown(el), [r0, c0] = sel(el), lines = text.replace(/\r/g, '').replace(/\n$/, '').split('\n').map(l => l.split('\t'));
  const value = (c, t) => cols[c].kind === 'date' ? iso(t) : t.trim(), many = n => n === 1 ? what[0] : what[1];
  const heads = lines[0].map(t => heading(t) ? cols.findIndex(c => c.field && !c.lock && heading(c.label) === heading(t)) : -1);
  const headed = !!adds && lines.length > 1 && heads.some(c => c >= 0) && lines[0].every((t, j) => !heading(t) || heads[j] >= 0);
  const record = (l, at) => Object.fromEntries(l.map((t, j) => [at(j), t]).filter(([c]) => c >= 0 && c < cols.length && cols[c].field && !cols[c].lock).map(([c, t]) => [cols[c].field, value(c, t)]).filter(([, v]) => v));
  const plan = [], made = []; let locked = 0;
  if (headed) for (const l of lines.slice(1)) { const r = record(l, j => heads[j]); if (Object.keys(r).length) made.push(r) }
  else lines.forEach((l, i) => { const row = rows[r0 + i]; if (!row) { const r = adds ? record(l, j => c0 + j) : {}; if (Object.keys(r).length) made.push(r); return }
    l.forEach((t, j) => { const c = c0 + j; if (c >= cols.length) return; if (cols[c].lock) return void locked++;
      const v = value(c, t); if (v !== null && v !== String(row.cells[c].v)) plan.push({ id: row.id, c, text: v }) }) });
  const into = new Set(plan.map(p => p.id)).size, fit = Math.min(lines.length, rows.length - r0), adding = made.length ? `add ${made.length} new ${many(made.length)}` : '';
  propose(el, plan, headed ? `Paste ${lines.length - 1} ${lines.length === 2 ? 'row' : 'rows'}, matched by their headings: ${adding}`
    : (fit > 0 ? `Paste ${lines.length} ${lines.length === 1 ? 'row' : 'rows'} into ${into} ${many(into)}${adding ? ', and ' + adding : ''}` : `Paste ${lines.length} ${lines.length === 1 ? 'row' : 'rows'}: ${adding || 'nothing to add'}`)
    + (!adds && fit < lines.length ? `; ${lines.length - fit} more than there are ${what[1]} below, left out` : '') + (locked ? `; ${locked} read-only ${locked === 1 ? 'cell' : 'cells'} left as ${locked === 1 ? 'it is' : 'they are'}` : ''), made);
}
function fill(el) {   // the top cell of the cells chosen, down them (one cell chosen: down to the last shown)
  const rows = shown(el), [r0, c, r1] = sel(el), col = el._n.cols[c], last = el._s.to ? r1 : rows.length - 1, v = String(rows[r0]?.cells[c].v ?? '');
  if (col.lock) { el._s.plan = { plan: [], said: `${col.label} is worked out or kept as it is, so it can't be filled.` }; return gridDraw(el) }
  const plan = rows.slice(r0 + 1, last + 1).filter(r => String(r.cells[c].v) !== v).map(r => ({ id: r.id, c, text: v })), what = el._n.what;
  propose(el, plan, `Fill ${col.label} with ${rows[r0]?.cells[c].s || 'nothing'} in ${plan.length} ${plan.length === 1 ? what[0] : what[1]}`);
}
const tsv = (el, all) => { const rows = shown(el), [r0, c0, r1, c1] = all ? [0, 0, rows.length - 1, el._n.cols.length - 1] : sel(el), cs = el._n.cols.slice(c0, c1 + 1);
  return [...(all ? [cs.map(c => c.label)] : []), ...rows.slice(r0, r1 + 1).map(r => r.cells.slice(c0, c1 + 1).map(x => x.s))].map(l => l.join('\t')).join('\n') };

function gridMake(el) {
  el.innerHTML = '<div class="g-bar"><span class="g-said" role="status"></span><button class="v-button g-fill" title="Fill the chosen cell\'s value down (Ctrl D)">Fill down</button><button class="v-button g-copy" title="Copy what\'s shown, to paste into a spreadsheet">Copy</button></div>'
    + '<div class="g-plan" role="alert" hidden></div><div class="g-wrap" tabindex="0" role="grid"><table class="g"></table></div><div class="g-menu" hidden></div>';
  const wrap = el.querySelector('.g-wrap'), st = el._s;
  el.querySelector('.g-fill').onclick = () => fill(el);
  el.querySelector('.g-copy').onclick = () => navigator.clipboard?.writeText(tsv(el, true)).then(() => { el.querySelector('.g-said').textContent = `Copied ${shown(el).length} rows` }, () => {});
  el.querySelector('.g-plan').onclick = e => { const b = e.target.closest('button'); if (!b) return; const p = st.plan; st.plan = null;
    if (b.dataset.do === 'apply') { for (const x of p.plan) send(el, x.id, x.c, x.text); if (p.made?.length) el._emit({ ...el._n.adds, rows: p.made }) } gridDraw(el) };
  el.querySelector('.g-menu').onclick = e => { const b = e.target.closest('button'); if (!b) return; const c = st.menu;
    if (b.dataset.sort) st.sort = +b.dataset.sort ? { c, dir: +b.dataset.sort } : null;
    st.menu = -1; st.at = [0, st.at[1]]; st.to = null; gridDraw(el) };
  wrap.addEventListener('click', e => { const th = e.target.closest('th'), td = e.target.closest('td');
    if (th) { st.menu = st.menu === +th.dataset.c ? -1 : +th.dataset.c; return gridDraw(el) }
    if (!td || td.classList.contains('editing')) return; const r = +td.parentNode.dataset.r, c = +td.dataset.c, was = st.at[0] === r && st.at[1] === c && !st.to;
    if (e.shiftKey) st.to = [r, c]; else { st.at = [r, c]; st.to = null } st.menu = -1; gridDraw(el);
    if (!e.shiftKey && (was || coarse())) editIn(el, wrap.querySelector('td.sel'), shown(el)[r], c) });
  wrap.addEventListener('dblclick', e => { const td = e.target.closest('td'); if (td && !td.classList.contains('editing')) editIn(el, td, shown(el)[+td.parentNode.dataset.r], +td.dataset.c) });
  wrap.addEventListener('keydown', e => { const k = e.key, mod = e.ctrlKey || e.metaKey, rows = shown(el), [r, c] = st.at;
    const arrows = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    if (arrows[k]) { e.preventDefault(); return go(el, ...arrows[k], e.shiftKey) }
    if (k === 'Tab') { e.preventDefault(); return go(el, 0, e.shiftKey ? -1 : 1) }
    if (mod && k.toLowerCase() === 'd') { e.preventDefault(); return fill(el) }
    if (k === 'Escape') { st.plan = null; st.to = null; st.menu = -1; return gridDraw(el) }
    const td = wrap.querySelector('td.sel'); if (!td || !rows[r]) return;
    if (k === 'Enter' || k === 'F2') { e.preventDefault(); if (st.plan && k === 'Enter') return el.querySelector('.g-plan [data-do=apply]')?.click(); return void editIn(el, td, rows[r], c) }
    if ((k === 'Delete' || k === 'Backspace') && !el._n.cols[c].lock && !el._n.cols[c].options.length) { e.preventDefault(); return send(el, rows[r].id, c, '') }
    if (k.length === 1 && !mod && !e.altKey && editIn(el, td, rows[r], c, k)) e.preventDefault() });   // typing replaces, as a spreadsheet's does
  wrap.addEventListener('copy', e => { e.preventDefault(); e.clipboardData.setData('text/plain', tsv(el)) });
  wrap.addEventListener('paste', e => { e.preventDefault(); paste(el, e.clipboardData.getData('text/plain')) });
}
function gridDraw(el) {
  const { cols, what } = el._n, st = el._s, rows = shown(el), [r0, c0, r1, c1] = sel(el), plan = new Map((st.plan?.plan || []).map(p => [p.id + '/' + p.c, p.text])), wait = st.wait;
  if (st.at[0] >= rows.length) st.at = [Math.max(0, rows.length - 1), st.at[1]];
  const num = c => cols[c].kind === 'number' || (cols[c].kind !== 'date' && rows.length && rows.every(r => typeof r.cells[c].v === 'number' || r.cells[c].v === ''));   // numbers right-aligned
  const mark = c => st.sort?.c === c ? (st.sort.dir > 0 ? ' ▲' : ' ▼') : '';
  const head = `<thead><tr>${cols.map((k, c) => `<th data-c="${c}" class="${num(c) ? 'num' : ''}${st.menu === c ? ' open' : ''}" aria-sort="${st.sort?.c === c ? (st.sort.dir > 0 ? 'ascending' : 'descending') : 'none'}" title="${k.lock ? 'Sort (this column can\'t be changed here)' : 'Sort'}">${esc(k.label)}${mark(c)}</th>`).join('')}</tr></thead>`;
  const body = rows.map((r, i) => `<tr data-r="${i}" data-id="${esc(r.id)}">${r.cells.map((x, c) => { const p = plan.get(r.id + '/' + c), w = wait.get(r.id + '/' + c), on = i >= r0 && i <= r1 && c >= c0 && c <= c1;
    return `<td data-c="${c}" class="${num(c) ? 'num' : ''}${cols[c].lock ? ' lock' : ''}${on ? ' in' : ''}${i === st.at[0] && c === st.at[1] ? ' sel' : ''}${p !== undefined ? ' planned' : ''}${x.s === 'late' ? ' late' : ''}">${(p ?? w) !== undefined ? esc(dmy(p ?? w)) : esc(x.s)}</td>` }).join('')}</tr>`).join('');
  el.querySelector('.g').innerHTML = head + `<tbody>${body || `<tr><td class="none" colspan="${cols.length}">No ${esc(what[1])} to show.</td></tr>`}</tbody>`;
  const said = `${rows.length} ${rows.length === 1 ? what[0] : what[1]}`;
  el.querySelector('.g-said').textContent = said + (st.sort ? `, by ${cols[st.sort.c].label}` : '');
  const pl = el.querySelector('.g-plan'); pl.hidden = !st.plan;
  if (st.plan) pl.innerHTML = `<span>${esc(st.plan.said)}</span>` + (st.plan.plan.length || st.plan.made?.length ? '<button class="v-button on" data-do="apply">Apply</button><button class="v-button" data-do="cancel">Cancel</button>' : '<button class="v-button" data-do="cancel">OK</button>');
  const menu = el.querySelector('.g-menu'); menu.hidden = st.menu < 0;
  if (st.menu >= 0) { const c = st.menu, k = cols[c];
    const [up, down] = k.kind === 'date' ? ['Earliest first', 'Latest first'] : num(c) ? ['Smallest first', 'Largest first'] : ['A to Z', 'Z to A'];
    menu.innerHTML = `<b>${esc(k.label)}</b><div class="v-row"><button class="v-button${st.sort?.c === c && st.sort.dir > 0 ? ' on' : ''}" data-sort="1">${up}</button><button class="v-button${st.sort?.c === c && st.sort.dir < 0 ? ' on' : ''}" data-sort="-1">${down}</button>${st.sort?.c === c ? '<button class="v-button" data-sort="0">As the app puts them</button>' : ''}</div>`
      + '<div class="v-row"><button class="v-button" data-close="1">Done</button></div>' }
}

// ---- the board: a column for each option of the field; a card lifts when held (at once with a mouse), and drops
// into the column under it; tapped, it turns over to its back: every field, changed in place
const lanesOf = el => { const { cols, rows, field } = el._n, c = cols.findIndex(k => k.field === field), names = [...cols[c].options];
  for (const r of rows) if (!names.includes(r.cells[c].v)) names.push(r.cells[c].v);
  return { c, lanes: names.map(name => ({ name, rows: rows.filter(r => r.cells[c].v === name) })) } };
function boardDraw(el) {
  const { cols, what } = el._n, st = el._s, { c: fc, lanes } = lanesOf(el), box = el.querySelector('.b-lanes'), x = box.scrollLeft;
  const before = new Map([...box.querySelectorAll('.b-card')].map(k => [k.dataset.id, k.getBoundingClientRect()]));
  const face = r => cols.map((k, c) => [k, r.cells[c], c]).filter(([k, x, c]) => c > 1 && c !== fc && x.s !== '' && (k.kind === 'date' || k.lock || k.face));   // a card's front: its dates, what's locked, and what the page put there (face: an owner)
  const card = r => `<div class="b-card${st.flip.has(r.id) ? ' flipped' : ''}" data-id="${esc(r.id)}" tabindex="0" role="button" aria-label="${esc(r.cells[0].s)}: tap to turn over; hold and drag to move (Alt and an arrow on a keyboard)">`
    + `<div class="b-front"><small>${esc(r.cells[0].s)}</small><span class="b-title">${esc(r.cells[1]?.s ?? '')}</span><div class="b-chips">${face(r).map(([k, x]) => `<span class="v-chip${x.s === 'late' ? ' late' : ''}" title="${esc(k.label)}">${esc(k.kind === 'date' ? x.s :k.lock && !/\D/.test(x.s) ? `${x.s} ${k.label.toLowerCase()}` : x.s)}</span>`).join('')}</div></div>`
    + (st.flip.has(r.id) ? `<dl class="b-back">${cols.map((k, c) => `<div data-c="${c}" class="${k.lock ? 'lock' : ''}"><dt>${esc(k.label)}</dt><dd>${esc(r.cells[c].s) || '—'}</dd></div>`).join('')}</dl>` : '') + '</div>';
  box.innerHTML = lanes.map(l => `<section class="b-lane" data-lane="${esc(l.name)}"><h3>${esc(l.name || '(none)')}<span class="b-n">${l.rows.length}</span></h3><div class="b-list">${l.rows.map(card).join('') || `<p class="b-empty">None</p>`}</div></section>`).join('');
  box.scrollLeft = x;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (const k of box.querySelectorAll('.b-card')) { const b = before.get(k.dataset.id), a = k.getBoundingClientRect(); if (!b || (b.left === a.left && b.top === a.top)) continue;   // smooth reflow: from where it was
    k.animate([{ transform: `translate(${b.left - a.left}px, ${b.top - a.top}px)` }, { transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' }) }
}
function boardMake(el) {
  el.innerHTML = '<div class="b-lanes" tabindex="-1"></div>'; const box = el.querySelector('.b-lanes'), st = el._s;
  const row = id => el._n.rows.find(r => r.id === id), move = (k, lane) => { const id = k.dataset.id, { c } = lanesOf(el); if (lane !== undefined && lane !== row(id).cells[c].v) el._emit({ ...el._n.on, id, part: el._n.field, text: lane }) };
  box.addEventListener('click', e => { const k = e.target.closest('.b-card'); if (!k || el._dragged) return; const f = e.target.closest('.b-back > div');
    if (f) return void editIn(el, f.querySelector('dd'), row(k.dataset.id), +f.dataset.c);
    if (e.target.closest('.b-back')) return; st.flip.has(k.dataset.id) ? st.flip.delete(k.dataset.id) : st.flip.add(k.dataset.id); boardDraw(el); box.querySelector(`.b-card[data-id="${CSS.escape(k.dataset.id)}"]`)?.focus({ preventScroll: true }) });
  box.addEventListener('keydown', e => { const k = e.target.closest('.b-card'); if (!k || e.target !== k) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); k.click() }
    if (e.altKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); const lanes = [...box.children], i = lanes.indexOf(k.closest('.b-lane')) + (e.key === 'ArrowLeft' ? -1 : 1); if (lanes[i]) move(k, lanes[i].dataset.lane) } });
  box.addEventListener('pointerdown', e => {   // a mouse lifts a card once it moves; a finger holds it a quarter of a second first (a move before that scrolls)
    const k = e.target.closest('.b-card'); if (!k || e.button || e.target.closest('.b-back')) return; el._dragged = false;
    const x0 = e.clientX, y0 = e.clientY, mouse = e.pointerType === 'mouse'; let lifted = false, over = null, slot = null;
    const still = t => lifted && t.preventDefault();   // a lifted card stops the finger scrolling the page
    const lift = () => { lifted = el._dragged = st.busy = true; k.classList.add('lifted'); box.classList.add('dragging'); k.setPointerCapture?.(e.pointerId); navigator.vibrate?.(10);
      slot = Object.assign(document.createElement('div'), { className: 'b-slot' }); slot.style.height = k.offsetHeight + 'px' };
    const hold = mouse ? 0 : setTimeout(() => { lift(); roll() }, 250);
    let px = x0, py = y0, edge = 0; const home = k.closest('.b-lane'), sl0 = box.scrollLeft, most = box.scrollWidth - box.clientWidth;   // most: the card carried past the last column never widens it
    const place = () => { k.style.transform = `translate(${px - x0 + box.scrollLeft - sl0}px, ${py - y0}px) rotate(2deg)`;
      k.style.pointerEvents = 'none'; const r = box.getBoundingClientRect(), lane = document.elementFromPoint(Math.min(Math.max(px, r.left + 12), r.right - 12), py)?.closest('.b-lane'); k.style.pointerEvents = '';   // past the edge: the column at it
      const to = lane === home ? null : lane;   // its own column is no landing
      if (to !== over) { over?.classList.remove('over'); over = to; if (to) { to.classList.add('over'); to.querySelector('.b-list').appendChild(slot) } else slot.remove() } };
    const roll = () => { const r = box.getBoundingClientRect(), d = px > r.right - 48 ? 1 : px < r.left + 48 ? -1 : 0;   // held near an edge, the columns roll that way
      if (d) { box.scrollLeft = Math.max(0, Math.min(most, box.scrollLeft + d * 10)); place() } edge = requestAnimationFrame(roll) };
    const drag = m => { const far = Math.hypot(m.clientX - x0, m.clientY - y0) > 6;
      if (!lifted) { if (far && mouse) { lift(); roll() } else if (far) return end(); else return }
      m.preventDefault(); px = m.clientX; py = m.clientY; place() };
    const end = () => { clearTimeout(hold); cancelAnimationFrame(edge); removeEventListener('touchmove', still); removeEventListener('pointermove', drag); removeEventListener('pointerup', up); removeEventListener('pointercancel', end);
      over?.classList.remove('over'); slot?.remove(); k.classList.remove('lifted'); box.classList.remove('dragging'); k.style.transform = ''; if (lifted) setTimeout(() => { el._dragged = false }) };
    const up = () => { const to = over?.dataset.lane, was = lifted; end(); if (!was) return;
      if (over) { over.querySelector('.b-list').appendChild(k); k.classList.add('landed'); st.busy = false; return move(k, to) }   // it lands at once; the app's answer draws the board again
      again(el) };
    addEventListener('touchmove', still, { passive: false }); addEventListener('pointermove', drag, { passive: false }); addEventListener('pointerup', up); addEventListener('pointercancel', end) });
}
