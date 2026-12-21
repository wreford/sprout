import {sourcePath,canonicalHref} from "./canonical-routes.js";
// The right-click menu (decision 144; the owner, 18DEC2026: "Where is my right click menu?"), one for every page: a
// right-click on a record (or a long press on a touch screen, or the keyboard's menu key, or Shift+F10) opens a small menu
// at the pointer with what can be done with it; on empty space, the page's own few. The page says what is under the
// pointer (targetOf) and what the menu holds (itemsFor, which may fill in more later); this draws it, in the kit's look:
// at the pointer at a desk, a sheet at the thumb on a phone. The browser's own menu stays on text fields, on selected text
// and with Ctrl or ⌘ held, so people can still copy and inspect. Plain JavaScript, no Sprout.
import {DATASETS,SNAPSHOT_DATASETS} from './project-cell-schema.js';
import {relatedRecordViews} from './record-destination.js';
import {activeWorkspace} from './project-workspace.js';
import {REGISTER_BY_ROUTE} from './core-directory.js';
let config = null, open = null, wired = false, press = null, heldUntil = 0, keyedAt = 0;
const PLAIN = 'input, textarea, select, [contenteditable=""], [contenteditable=true], .v-code-edit, .v-code-view, .v-blocks';
const OWN_HOLD = '.b-card, .gt-bar, .gt-ms, .wl-note, .m-item, .bk-grip, .bk-tree, canvas, .arranging > .t';   // their own hold gesture (a board's lift, a Gantt's drag, a wall's note, a month's item, blocks, the 3D, the home's tiles while arranging): right-click and the menu key still work there
const focusable = el => el?.matches?.('button, a[href], input, [tabindex]') ? el : el?.querySelector?.('button, a[href], [tabindex]') ?? document.activeElement;   // where focus goes back to
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// held: a long press just opened the menu, so its release isn't a tap (TODAY's swipe asks)
export const held = () => performance.now() < heldUntil;
// the page's menu: what is under the pointer and what the menu holds; a fallback (frame.js's links) never replaces a page's own
function ensureStyle(){if(!document.querySelector('link[data-context-menu-style],link[href$="tab.css"]')){const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('./context-menu.css',import.meta.url).href;css.dataset.contextMenuStyle='1';document.head.append(css)}}
export function attach(c, fallback = false) { ensureStyle();if (fallback && config) return; config = c; if (!wired) wire() }
export const isOpen = () => !!open;

function plain(el, e) {   // the browser's own menu: a text field, the code, Ctrl or ⌘ held, or a right-click on selected text (to copy it)
  if (e?.ctrlKey || e?.metaKey || !el?.closest || el.closest(PLAIN)) return true;
  const s = getSelection(); if (!s || s.isCollapsed || !s.rangeCount || !e || !('clientX' in e)) return false;
  for (let i = 0; i < s.rangeCount; i++) for (const r of s.getRangeAt(i).getClientRects()) if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) return true;
  return false;
}
function wire() {
  wired = true;
  addEventListener('contextmenu', e => {
    if (open?.m.contains(e.target)) return e.preventDefault();
    if ((open?.keyed && performance.now() - keyedAt < 600) || press?.opened) { keyedAt = 0; return e.preventDefault() }   // the menu key's own (once, while its menu is open), or a long press the menu already took (Android's)
    if (!config || config.off?.(e.target,e) || plain(e.target, e)) return;
    const t = config.targetOf(e.target, e) || {el:document.body,items:()=>({groups:[]})};
    e.preventDefault(); const touch = e.pointerType === 'touch' || !!press;
    if (press) { clearTimeout(press.timer); press.opened = true; heldUntil = Infinity }   // a phone's own long press: one opener per press
    show(t, { x: e.clientX, y: e.clientY, sheet: touch, from: focusable(t.el) });
  }, true);
  addEventListener('keydown', e => {
    if (!(e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) || open || !config || config.off?.(e.target,e)) return;
    const el = document.activeElement; if (!el || el === document.body || plain(el, e)) return;
    const t = config.targetOf(el, e) || {el:document.body,items:()=>({groups:[]})};
    e.preventDefault(); keyedAt = performance.now(); const r = (t.el ?? el).getBoundingClientRect(); show(t, { x: r.left + 8, y: Math.min(r.bottom, r.top + 40), from: el, keyed: true });
  }, true);
  // a long press: half a second with less than 10 px of movement, one finger on a touch screen
  addEventListener('pointerdown', e => {
    if (heldUntil !== Infinity) heldUntil = 0;   // a new press: the click it makes is its own
    if (open && !open.m.contains(e.target) && !open.scrim?.contains(e.target)) close(false);
    if (e.pointerType !== 'touch' || !e.isPrimary) { if (press) { clearTimeout(press.timer); press = null } return }
    if (!config || config.off?.(e.target,e) || (e.target.closest?.(OWN_HOLD) && !e.target._siteXrayTarget) || plain(e.target)) return;
    const p = press = { id: e.pointerId, x: e.clientX, y: e.clientY, el: e.target, opened: false };
    p.timer = setTimeout(() => { if (press !== p) return; const t = config.targetOf(p.el, e) || {el:document.body,items:()=>({groups:[]})};
      p.opened = true; heldUntil = Infinity; navigator.vibrate?.(10); show(t, { x: p.x, y: p.y, sheet: true, from: focusable(t.el) }) }, 500);
  }, true);
  addEventListener('pointermove', e => { if (press && e.pointerId === press.id && !press.opened && Math.hypot(e.clientX - press.x, e.clientY - press.y) >= 10) { clearTimeout(press.timer); press = null } }, true);
  const lift = e => { if (!press || e.pointerId !== press.id) return; clearTimeout(press.timer); if (press.opened) heldUntil = performance.now() + 450; press = null };
  addEventListener('pointerup', lift, true); addEventListener('pointercancel', lift, true);
  addEventListener('click', e => { if (held()) { e.preventDefault(); e.stopPropagation() } }, true);   // the click after a long press: neither the held button nor the item the sheet put under the finger is pressed
  addEventListener('scroll', e => { if (open && !(e.target instanceof Node && open.m.contains(e.target)) && (e.target === document || e.target.contains?.(open.target.el ?? document.body))) close(false) }, true);   // only a scroll that moves what it's for
  addEventListener('resize', () => open && !open.sheet && close(false));
  addEventListener('blur', () => open && close(false)); addEventListener('pagehide', () => open && close(false));
}

// the menu: groups of items, a line between them. An item: { text, act (a function; may give false to stay open), href
// (opened as a link), copy (a text put on the clipboard), kids (items opened in place under it), note (a quiet line),
// off (shown, not to press), wait (a quiet line while more is found) }
export function show(target, { x = 0, y = 0, sheet = false, from = document.activeElement, keyed = false } = {}) {   // keyed: opened from the keyboard, so the first item takes focus (from a pointer, the menu itself: arrows go on from there)
  ensureStyle();close(false); if (!config && !target.items) return;
  sheet ||= matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches;
  const m = document.createElement('div'); m.className = `ctx${sheet ? ' sheet' : ''}`; m.setAttribute('role', 'menu'); m.tabIndex = -1;
  const scrim = sheet ? Object.assign(document.createElement('div'), { className: 'k-scrim open ctx-scrim' }) : null;
  if (scrim) { scrim.addEventListener('click', () => close()); document.body.append(scrim) }
  document.body.append(m);
  open = { m, scrim, target, sheet, x, y, from, keyed, opened: new Set(), done: false };
  const fill = got => { if (open?.m !== m) return; const path=(sourcePath(location.pathname).replace(/^\//,'').replace(/\/$/,'/index.html')||'index.html'); const sourceLink='/2/editor/site.html?file='+encodeURIComponent(path); open.got = {...got,groups:[...(got.groups||[]),[{text:'Edit site source',href:sourceLink}]]}; draw(); m.dataset.ready = got.ready === false ? '' : '1' };
  fill((target.items ?? config.itemsFor)(target, fill));
  m.addEventListener('keydown', key); m.addEventListener('click', clicked);
  requestAnimationFrame(() => { if (open?.m === m) ((keyed && items()[0]) || m).focus({ preventScroll: true }) });
}
export function close(back = true) {
  if (!open) return; const { m, scrim, from } = open; open = null; m.remove(); scrim?.remove();
  if (back && from?.isConnected && from.focus) from.focus({ preventScroll: true });
}
// the page drew again: a menu whose record went from the page closes
export function gone() { if (open && open.target.el && !open.target.el.isConnected) close(false) }

const items = () => open ? [...open.m.querySelectorAll('[role=menuitem]:not([aria-disabled=true])')].filter(b => b.getClientRects().length) : [];
function draw() {   // drawn again as more is found: focus stays on the item it was on, or on the first until a key moved it
  const { m, got, opened } = open, on = document.activeElement, had = on !== m && m.contains(on) ? on.textContent : null;
  const one = (it, at) => it.note !== undefined ? `<p class="ctx-note"${it.wait ? ' aria-live="polite"' : ''}>${esc(it.note)}</p>`
    : `<button type="button" role="menuitem" data-at="${at}"${it.off ? ' aria-disabled="true"' : ''}${it.kids ? ` aria-haspopup="true" aria-expanded="${opened.has(at)}"` : ''}>${esc(it.text)}${it.kids ? '<span class="ctx-more" aria-hidden="true">▸</span>' : it.key ? `<kbd>${esc(it.key)}</kbd>` : ''}</button>`
      + (it.kids && opened.has(at) ? `<div class="ctx-kids" role="group">${it.kids.map((k, j) => one(k, `${at}.${j}`)).join('')}</div>` : '');
  const groups = (got.groups || []).map(g => g.filter(Boolean)).filter(g => g.length);
  const head = got.head ? `<header><b>${esc(got.head.id)}</b>${got.head.title ? `<span>${esc(got.head.title)}</span>` : ''}</header>` : '';
  m.innerHTML = head + groups.map((g, i) => g.map((it, j) => one(it, `${i}.${j}`)).join('')).join('<hr>');
  m.setAttribute('aria-label', got.head ? `${got.head.id}${got.head.title ? ' ' + got.head.title : ''}` : 'Menu');
  open.flat = new Map(); groups.forEach((g, i) => g.forEach((it, j) => { open.flat.set(`${i}.${j}`, it); (it.kids || []).forEach((k, n) => open.flat.set(`${i}.${j}.${n}`, k)) }));
  if (had !== null) (open.moved && items().find(b => b.textContent === had) || items()[0])?.focus({ preventScroll: true });
  place();
}
function place() {   // at the pointer, flipped left or moved up just enough to stay 8 px inside what's in view (so it doesn't jump as a list under it opens), scrolling inside when taller; a sheet sits at the foot
  const { m, sheet, x, y } = open; if (sheet) return;
  const v = visualViewport, W = v?.width ?? innerWidth, H = v?.height ?? innerHeight, ox = v?.offsetLeft ?? 0, oy = v?.offsetTop ?? 0;
  m.style.maxHeight = `${H - 16}px`; m.style.left = '0px'; m.style.top = '0px'; const r = m.getBoundingClientRect();
  const left = x + r.width + 8 > ox + W ? Math.max(ox + 8, x - r.width) : x, top = y + r.height + 8 > oy + H ? Math.max(oy + 8, oy + H - 8 - r.height) : y;
  m.style.left = `${Math.round(left)}px`; m.style.top = `${Math.round(top)}px`;
}
function act(b) {
  const at = b.dataset.at, it = open.flat.get(at); if (!it || it.off) return;
  if (it.kids) { open.opened.has(at) ? open.opened.delete(at) : open.opened.add(at); draw(); const k = open.m.querySelector(`[data-at="${at}"] + .ctx-kids [role=menuitem]`); (k ?? b).focus({ preventScroll: true }); return }
  if (open.done) return; open.done = true; open.m.querySelectorAll('[role=menuitem]').forEach(x => x.setAttribute('aria-disabled', 'true'));   // the first activation only: a double-click is one step
  if (it.copy !== undefined) return void copy(it.copy).then(ok => { if (ok || !open) return close(); open.done = false; b.outerHTML = `<input class="ctx-copy" readonly value="${esc(it.copy)}" aria-label="Copy this">`; const i = open.m.querySelector('.ctx-copy'); i.focus(); i.select() });   // the clipboard refused: the text, selected, to copy by hand
  if (it.href) { const w = it.tab; close(false); w ? open_(it.href) : location.assign(it.href); return }
  const from = open.from; close(it.focus !== false); it.act?.(from);
}
const open_ = href => window.open(href, '_blank', 'noopener');
function clicked(e) { const b = e.target.closest('[role=menuitem]'); if (b) { e.preventDefault(); act(b) } }
function key(e) {
  const list = items(), k = list.indexOf(document.activeElement), b = list[k], move = to => list[(to + list.length) % list.length]?.focus({ preventScroll: true });
  if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return close() }   // the menu only: a finder under it stays open
  if (/^(Arrow|Home|End)/.test(e.key)) open.moved = true;
  if (e.key === 'Tab') return close(false);
  if (e.key === 'ArrowDown') { e.preventDefault(); return move(k + 1) } if (e.key === 'ArrowUp') { e.preventDefault(); return move(k < 0 ? -1 : k - 1) }
  if (e.key === 'Home') { e.preventDefault(); return move(0) } if (e.key === 'End') { e.preventDefault(); return move(-1) }
  if ((e.key === 'Enter' || e.key === ' ') && b) { e.preventDefault(); return act(b) }
  if (e.key === 'ArrowRight' && b?.getAttribute('aria-expanded') === 'false') { e.preventDefault(); return act(b) }
  if (e.key === 'ArrowLeft' && b) { const up = b.closest('.ctx-kids')?.previousElementSibling ?? (b.getAttribute('aria-expanded') === 'true' ? b : null); if (up) { e.preventDefault(); act(up) } }
}

// a text on the clipboard: the browser's own way, else the older one; false when neither would
export async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true } catch (e) {}
  const ta = Object.assign(document.createElement('textarea'), { value: text, readOnly: true }); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
  const was = document.activeElement; document.body.append(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy') } catch (e) {} ta.remove(); was?.focus?.({ preventScroll: true }); return ok;
}

// a day asked for with the browser's own calendar (the phone's on a phone), from min to max, opened under anchor; where
// there's no calendar to open, the same box shows in place to type a day into (DDMMMYYYY). pick gets the day, as 2027-03-01
const MONTHS = 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' '), dmy = d => /^\d{4}-\d\d-\d\d$/.test(d) ? d.slice(8) + MONTHS[+d.slice(5, 7) - 1] + d.slice(0, 4) : d;
const isoOf = t => { const s = String(t).trim(); if (/^\d{4}-\d\d-\d\d$/.test(s)) return s; const m = /^(\d{1,2})\s*([a-z]{3})[a-z]*\s*(\d{4})$/i.exec(s), k = m ? MONTHS.indexOf(m[2].toUpperCase()) : -1; return k < 0 ? null : `${m[3]}-${String(k + 1).padStart(2, '0')}-${m[1].padStart(2, '0')}` };
let box = null;
export function askDate(anchor, { min = '', max = '', value = '' }, pick) {
  if (!box) { box = Object.assign(document.createElement('input'), { type: 'date', className: 'v-text-box date-pick' }); box.setAttribute('aria-label', 'Look back to (DDMMMYYYY)'); document.body.append(box);
    const shut = () => { box.classList.remove('shown'); box.type = 'date' };
    box.addEventListener('change', () => { const day = isoOf(box.value); if (day) { shut(); box._pick?.(day) } });
    box.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); shut(); box._from?.focus?.() } });
    box.addEventListener('blur', () => setTimeout(() => box.classList.contains('shown') && document.activeElement !== box && shut(), 200)) }
  const r = anchor?.isConnected ? anchor.getBoundingClientRect() : null;
  Object.assign(box.style, { left: `${Math.max(8, Math.min(r?.left ?? 8, innerWidth - 200))}px`, top: `${Math.max(8, Math.min(r ? r.bottom + 4 : 8, innerHeight - 60))}px` });
  box._from = anchor; box._pick = pick; box.type = 'date'; Object.assign(box, { min, max, value: value || max });
  try { box.showPicker() } catch (x) { box.type = 'text'; box.value = dmy(value || max); box.placeholder = 'DDMMMYYYY'; box.classList.add('shown'); box.focus(); box.select() }
}

// a link's menu, for any page (frame.js's plain pages, the lab's 4D, an app's tiles): a link to a record (?show=) is the
// record, any other is the page it opens; Open, Open in a new tab (at a desk), Copy link, and a record's id
export function linkTarget(el) {
  const a = el.closest?.('a[href]'); if (!a || a.closest('.top, #side, footer, nav') || !/^https?:/.test(a.href)) return null;
  const u=new URL(a.href), route=sourcePath(u.pathname).split('/').at(-1)?.replace(/\.html$/,'');
  let id=u.searchParams.get('show'),kind=REGISTER_BY_ROUTE.get(route)?.kind||({pulse:'field-reports',schedule:'activities',path:'activities',wbs:'wbs',pack:'wbs',rounds:'round-plans','requirements-workspace':'requirements','risk-workspace':'risks','commitment-workspace':'commitments'})[route]||'';
  if(route==='knowledge-workspace')kind=u.searchParams.get('view')==='lessons'?'lessons':'assumptions';
  if(route==='document-workspace'){const k=u.searchParams.get('kind');kind=['submittals','deliverables','packages','documents'].includes(k)?k:'packages'}
  if(route==='core-record'){kind=u.searchParams.get('kind')||'';id=u.searchParams.get('id')||id;}
  if(u.origin!==location.origin){id=null;kind='';}
  if(route==='rounds'&&u.searchParams.get('kind')){const k=u.searchParams.get('kind');kind=k==='package'?'wbs':Object.hasOwn(SNAPSHOT_DATASETS,k)?k:kind;}
  if(route==='atlas'){const m=/^#rec=([^/]+)\/(.+)$/.exec(u.hash);if(m)try{kind=decodeURIComponent(m[1]);id=decodeURIComponent(m[2])}catch{}}
  return { el:a,link:new URL(canonicalHref(a.href,location.href),location.href).href,id:id||undefined,kind,project:u.searchParams.get('project')||'',title:a.textContent.trim() };
}
export const deskOnly = () => !matchMedia('(pointer: coarse)').matches;
// App Creator receives record identifiers only. It resolves the exact project cells in its own read-only store query.
export function creatorLink(id,kind='',project=''){
  if(kind&&!Object.hasOwn(DATASETS,kind))return '';
  if(typeof id!=='string'||!id||id.length>240)return '';
  const u=new URL('../lab/app-creator.html',import.meta.url);
  u.searchParams.set('id',id);if(kind)u.searchParams.set('kind',kind);
  if(project&&project!=='ALL'&&project!=='@shared')u.searchParams.set('project',project);
  return u.href;
}
// Reused by native and standalone menus. A click authorizes exactly one
// local read-only handoff, not record mutation, network, or a model call.
export function sproutItem(t){
  if(!t?.id||(t.kind&&!Object.hasOwn(SNAPSHOT_DATASETS,t.kind)))return null;
  if(t.link){const u=new URL(t.link,location.href);if(u.origin!==location.origin||!sourcePath(u.pathname).startsWith('/2/'))return null}
  return {text:'Open in Sprout',focus:false,act:()=>import('./sprout-context.js').then(m=>t.native?m.queueSnapshot({mode:'record',id:t.id,kind:t.kind,project:t.project}):m.openRecord({id:t.id,kind:t.kind,project:t.project})).catch(e=>displaySproutError(e))};
}
export function sproutTableItem({kind,project,ids,total=ids.length,label='Displayed records'}){
  if(!Object.hasOwn(SNAPSHOT_DATASETS,kind)||!project||project==='ALL'||project==='@shared'||!ids.length)return null;
  const bounded=ids.slice(0,100);
  return {text:label+' in Sprout ('+bounded.length+(total>bounded.length?' of '+total:'')+')',focus:false,act:()=>import('./sprout-context.js').then(m=>m.queueSnapshot({mode:'records',kind,project,ids:bounded,total,note:label})).catch(e=>displaySproutError(e))};
}
function displaySproutError(e){import('./sprout-context.js').then(m=>m.reportError(e))}

// The same raw editor is available for actual source records, not a new
// record store or a replacement for their specialist actions.
export function coreEditorItem(t){
 if(!t?.id||typeof t.kind!=='string'||!t.kind||['meta','schedule-baselines'].includes(t.kind))return null;
 if(t.link&&new URL(t.link,location.href).origin!==location.origin)return null;
 return {text:'Edit all fields in CORE',href:'/2/apps/core-record.html?'+new URLSearchParams({kind:t.kind,id:t.id,project:t.project||activeWorkspace()})};
}
export const groupItems=(text,kids)=>{const list=kids.filter(Boolean);return list.length?{text,kids:list}:null};
export const advancedItems=kids=>groupItems('Advanced / Lab tools',kids);
export const relatedItems=t=>groupItems('Related views',relatedRecordViews(t));
export function linkItems(t) {
  const u=t.link?new URL(t.link,location.href):null, creator=t.id&&u?.origin===location.origin&&sourcePath(u.pathname).startsWith('/2/')&&creatorLink(t.id,'',u.searchParams.get('project')||'');
  return { head: t.id ? { id: t.id, title: t.title !== t.id ? t.title : '' } : null,
    groups: [[{ text: 'Open', href: t.link }, deskOnly() && { text: 'Open in a new tab', href: t.link, tab: true }], [relatedItems({...t,project:t.project||activeWorkspace()}),coreEditorItem(t),advancedItems([sproutItem(t),creator && { text: 'Build view with blocks', href: creator }])], [{ text: 'Copy link', copy: t.link }, t.id && { text: 'Copy id', copy: t.id }]] };
}

// Standard fallback for standalone workbenches, without stealing CAD/4D or
// data editors' custom gestures. An actual unambiguous record link is reused.
export function attachPageMenu(){
 attach({off:el=>!!el?.closest?.('canvas:not([data-context-menu]),[data-node],.theater,.taskiap-app-welcome,.sprout-highlight'),
   targetOf(el){
     const link=linkTarget(el);if(link)return link;
     const record=el.closest?.('[data-record-kind][data-record-id]');
     if(record?.dataset.recordKind&&record.dataset.recordId){
       const {recordKind:kind,recordId:id}=record.dataset;
       return {el:record,kind,id,title:record.getAttribute('aria-label')||id,link:new URL('/2/apps/core-record.html?'+new URLSearchParams({kind,id}),location.origin).href};
     }
     const card=el.closest?.('[data-id],.card,.trace-row,.record,.b-card');
     if(card){const a=[...card.querySelectorAll('a[href]')].map(linkTarget).filter(t=>t?.id);
       if(a.length&&new Set(a.map(t=>t.kind+' '+t.id)).size===1)return {...a[0],el:card}}
     return {el:document.body,page:true};
   },
   itemsFor(t){return t.page?{groups:[[{text:'Copy page link',copy:location.href}]]}:linkItems(t)}
 },true);
}
