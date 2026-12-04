// The host's tab: it starts the worker, draws the views the worker sends (patching the page's elements in place, so a
// text box being typed into is never replaced), and sends back the `on` of what's pressed or typed into. No Sprout runs
// here. Code is typed into a native text area (the phone's own keyboard, selection and undo), over its colouring.
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const WORDS = new Set(['if', 'match', 'any', 'and', 'or', 'not', 'true', 'false', 'left', 'right', 'save', 'read', 'swap', 'check', 'guard', 'print']);
const TOKEN = /(#[^\s[\]():,|"~{}]*)|("(?:[^"\\]|\\.)*"?)|(-?\b\d+(?:\.\d+)?\b)|([^\s[\]():,|"~{}]+)|([[\]()|~])/g, OPS = /^(\+|-|\*|\/|<|>|<=|>=|=|!=|\.\.|@)$/;
export function colour(line) {   // one line of Sprout, in colour: the same characters, so the text area above lines up
  if (/^\s*#\S* :/.test(line)) return `<i class="c">${esc(line)}</i>`;   // a #name field: a note, by convention
  let out = '', at = 0, m; TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(line))) {
    const [t, com, str, num, word, punct] = m; out += esc(line.slice(at, m.index)); at = TOKEN.lastIndex;
    const name = word && /^\s*$/.test(line.slice(0, m.index)) && /^\s*:/.test(line.slice(at));   // a name being bound
    const c = com ? 'c' : str ? 's' : num ? 'n' : punct ? 'p' : OPS.test(t) ? 'o' : name ? 'm' : WORDS.has(t) ? 'k' : '';
    out += c ? `<i class="${c}">${str ? esc(t).replace(/\{[^}]*\}/g, b => `<b>${b}</b>`) : esc(t)}</i>` : esc(t);
  }
  return out + esc(line.slice(at));
}
const lines = (text, from, values, errors) => { const val = new Map(values || []), err = new Map((errors || []).map(e => [e.line, e.message]));
  return text.split('\n').map((l, k) => { const n = from + k, e = err.get(n), v = val.get(n);
    return `<div class="ln${e ? ' bad' : ''}" data-n="${n}">${colour(l)}${e ? `<span class="err">  ${esc(e.replace(/^line \d+: /, ''))}</span>` : v !== undefined ? `<span class="val">  ${esc(v)}</span>` : ''}</div>` }).join('') + '\n' };

// ---- the worker, and what's sent to it: an edit waits while another is being worked out; the newest one goes next
let worker, waiting = false, held = null, root, last = null;
function send(event) {
  if (waiting && event.text !== undefined) { held = event; return }
  waiting = true; worker.postMessage({ event });
}
const eventFor = (el, on) => { for (let p = el; p && p !== root; p = p.parentNode) if (p._frame) on = { ...p._frame, event: on }; return on };

// ---- views to elements, patched in place: same tag in the same place keeps its element
const TAGS = { column: 'div', row: 'div', split: 'div', pane: 'section', heading: 'h2', para: 'div', label: 'span', chip: 'span', button: 'button', 'code-edit': 'div', 'code-view': 'pre', frame: 'div', nothing: 'span' };
function patch(el, n) {
  if (n === null || typeof n !== 'object' || Array.isArray(n)) n = { tag: 'label', text: Array.isArray(n) ? '' : String(n) };
  const tag = TAGS[n.tag] ? n.tag : 'nothing';
  if (!el || el._tag !== tag) { const fresh = document.createElement(TAGS[tag]); fresh._tag = tag; fresh.className = 'v-' + tag; if (el) el.replaceWith(fresh); el = fresh; make(el, tag) }
  el.classList.toggle('on', n.active === true); if (n.class) el.classList.add(n.class);
  el.title = n.hint || ''; el._on = n.on; if (tag === 'frame') el._frame = n.on;
  if (tag === 'pane') el.dataset.name = n.name;
  if (['heading', 'label', 'chip', 'button'].includes(tag) && el.textContent !== String(n.text ?? '')) el.textContent = n.text ?? '';
  if (tag === 'para') { const h = String(n.text ?? '').split(/\n\s*\n/).map(p => `<p>${esc(p)}</p>`).join(''); if (el.innerHTML !== h) el.innerHTML = h }
  if (tag === 'code-view') { const h = lines(String(n.text ?? ''), n.line || 1, n.values, n.errors).slice(0, -1); if (el._h !== h) el.innerHTML = el._h = h }
  if (tag === 'code-edit') edit(el, n);
  if (['column', 'row', 'split', 'pane', 'frame'].includes(tag)) { const kids = n.$ || [], have = [...el.children];
    kids.forEach((k, i) => { const c = have[i]; const m = patch(c, k); if (!c) el.appendChild(m) });
    for (let i = kids.length; i < have.length; i++) have[i].remove() }
  return el;
}
function make(el, tag) {
  if (tag === 'button') el.onclick = () => send(eventFor(el, el._on));
  if (tag !== 'code-edit') return;
  el.innerHTML = '<div class="code-in"><pre class="code-hl"></pre><textarea class="code-ta" wrap="off" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Code"></textarea></div><div class="code-errs" role="status"></div>';
  const ta = el.querySelector('textarea'), paint = () => { const h = lines(ta.value, 1, el._n.values, el._n.errors); if (el._h !== h) el.querySelector('pre').innerHTML = el._h = h;
    el.querySelector('.code-errs').innerHTML = [...new Set((el._n.errors || []).map(e => `<p>Line ${e.line}: ${esc(String(e.message).replace(/^line \d+: /, ''))}</p>`))].join('') };
  el._paint = paint;
  ta.addEventListener('input', () => { paint(); send(eventFor(el, { ...el._n.on, text: ta.value })) });
  ta.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key === 's') { e.preventDefault(); if (el._n.save) send(eventFor(el, el._n.save)) }
    const indent = e.key === 'Tab' ? '  ' : e.key === 'Enter' && !e.isComposing ? '\n' + ta.value.slice(ta.value.lastIndexOf('\n', ta.selectionStart - 1) + 1).match(/^ */)[0] : null;
    if (indent === null || e.shiftKey || e.altKey) return;
    e.preventDefault(); ta.setRangeText(indent, ta.selectionStart, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input'));
  });
}
function edit(el, n) {   // the text area keeps what's typed; the worker's copy replaces it only when another page (key) opens
  const ta = el.querySelector('textarea'); el._n = n;
  if (el._key !== n.key) { el._key = n.key; ta.value = String(n.text ?? ''); }
  el._paint();
}

export function start(boot, place = document.querySelector('#app')) {
  root = place;
  worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
  worker.onmessage = ({ data }) => {
    if (data.broken) console.error(data.broken);
    if (data.failed) { root.textContent = 'This page could not start: ' + data.failed; return }
    if (data.view) { last = patch(root.firstElementChild, data.view); if (!root.firstElementChild) root.appendChild(last) }
    const notes = document.querySelector('#notes'); if (notes) notes.innerHTML = (data.notes || []).map(m => `<p>${esc(m)}</p>`).join('');
    const banner = document.querySelector('#banner'); if (banner) { banner.hidden = data.where !== 'memory'; banner.title = data.why || '' }
    document.body.dataset.running = data.running ? `${data.running.name} ${data.running.version}` : '';
    document.body.dataset.views = (+document.body.dataset.views || 0) + 1; if (data.ms !== undefined) document.body.dataset.ms = Math.round(data.ms);
    waiting = false; if (held) { const h = held; held = null; send(h) }
  };
  const p = new URLSearchParams(location.search);
  worker.postMessage({ boot: { ...boot, shipped: p.has('shipped'), pages: Object.fromEntries(Object.entries(boot.pages).map(([k, u]) => [k, new URL(u, location.href).href])) } });
}
