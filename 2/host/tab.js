import {startupRecovery} from './startup-recovery.js';
import {readVisibility} from './workspace-visibility.js';
import {visibleToolRows} from './workspace-navigation.js';
import {activeWorkspace,workerURL,storeName,MINING,TRAIL,miningNative,miningHome,trailHome} from './project-workspace.js';
import {canonicalHref} from "./canonical-routes.js";
const canonicalNavigation=typeof window!=="undefined"&&window.parent===window&&!new URLSearchParams(location.search).has("embed");
import "./ui-standard.js";
// The host's tab: it starts the worker, draws the views the worker sends (patching the page's elements in place, so a
// text box being typed into is never replaced), and sends back the `on` of what's pressed or typed into. No Sprout runs
// here. Code is typed into a native text area (the phone's own keyboard, selection and undo), over its colouring.
import { me, setMe } from '../../engine/trust.js';   // who is using it: the name CORE asks for, kept with each change (TRACE)
import { sheet, dmy, iso, saveCsv } from './sheet.js';   // the grid and the board; dates as DDMMMYYYY, and typed back; a sheet saved as CSV
import {storageNotice} from './storage-notice.js';
import { month } from './month.js';   // a month's calendar of an app's dated records
import { gantt, wall } from './gantt.js';   // the Gantt to drag and the pull-planning wall
import { dash } from './dash.js';   // the project home's tiles, moved and resized while arranging
import { site, openXray, disposeSiteTree } from './site.js';   // the Site app's map and scene (1.0's GIS and model views)
import * as F from './capture.js';   // PULSE's field capture: the camera, the fix and the compass, a map pin, the signal, completion, the home-screen hint
import { colour, know, wordClass, matching, opens, noted, knowing } from './colour.js';   // Sprout in colour, by meaning: one line at a time, the same on every page
import { library, pageMap } from './library.js';   // the IDE's library browser and the page's map
import * as Menu from './menu.js';   // the right-click menu (decision 144): drawn there, filled here from the views and the worker
const COLUMNS = 'taskiap.columns.';   // the columns hidden in an app's list, in this browser
let columnsKey = COLUMNS;   // COLUMNS and this app's name, once it starts
const SHOWN_AS = 'taskiap.as.';   // the way an app's list was last shown (List, Sheet, Board, Calendar), in this browser
let asKey = SHOWN_AS;   // SHOWN_AS and this app's name, once it starts
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// ---- a mistake's spot and its one-tap fix, from the message's own words (did you mean…; write a - 1, with spaces; write
// 40, without quotes): the text the message names on its line, and what to put there. Until the error catalogue
// (docs/SPROUT-IMPROVEMENTS.md) gives them as fields, the sentences are the contract (tests.js holds them).
const plainOf = m => String(m).replace(/^(\S+ )?line \d+: /, '');
const errsOf = n => (n.errors || []).map(e => Array.isArray(e) ? { line: e[0], message: plainOf(e[1]) } : { ...e, message: plainOf(e.message) });   // (the IDE's carry what it was asked of, seen, and why; a test's, expected and got)
const EDGE = '[\\s[\\]():,|"~{}]', SPOTS = [/("[^"]*") has no field \S+: "[^"]*" is a text/, /unknown name (\S+?)(?=:|$)/, /has no field (\S+?)(?=:|$)/, /^(\S+) isn't a name of this cell/],
  FIXES = [/did you mean (\S+?)\?/, /so write (.+), with spaces/, /; write (\S+), without quotes/];
export function spotOf(message, line) {   // { at, end, put }: where on the line it is, and the fix ('' when there's none)
  const put = FIXES.map(re => re.exec(message)?.[1]).find(Boolean) || '';
  for (const re of SPOTS) { const m = re.exec(message); if (!m) continue;
    const at = new RegExp(`(^|${EDGE})(${m[1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})(?=$|${EDGE})`).exec(line);
    if (at) return { at: at.index + at[1].length, end: at.index + at[1].length + m[1].length, put } }
  const at = line.search(/\S/); return { at: Math.max(0, at), end: at < 0 ? 0 : line.trimEnd().length, put: '' };   // no word named: the line, and no fix (it would replace the wrong text)
}
// a line of code: its colours, then its value quiet at its end, or its mistake: what it was asked of and why, when the
// checker says (the whole message in the strip), else its words; the mistake's spot underlined
const seenOf = e => e.got !== undefined ? `got ${e.got}` : e.seen ?? '';
const RANGE = /^-?[\d.]+ to -?[\d.]+ \(P50 to P80\)$/;   // an uncertain number's value: its range, marked as one
// wrap (a code-edit's wrap, the IDE's): lines fold at the zone's edge, and a note (#name : "…") is drawn as prose over
// its own letters: its name and quotes small and quiet, its text in the body face; a one-word note (#puzzle) a quiet tag.
// The letters stay under it (hidden), so the line is as tall as the text area's and the caret's line shows them again
const proseHTML = (l, open) => { const m = open ? null : /^\s*(#\S*) :\s?(.*)$/.exec(l), body = m ? m[2] : l.trim(), starts = !open && body[0] === '"', ends = body.length > (starts ? 1 : 0) && /(^|[^\\])"$/.test(body), q = '<small>"</small>';
  return `<span class="prose${m && /^"[\w.-]+"$/.test(body) ? ' tag' : ''}">${m ? `<small>${esc(m[1])} :</small> ` : ''}${starts ? q : ''}<span>${esc(body.slice(starts ? 1 : 0, ends ? -1 : undefined).replace(/\\(["{])/g, '$1'))}</span>${ends ? q : ''}</span>` };
// wrap shows less: no value beside a line that already says it, and a long cell as how many it holds (the whole in the inspector)
const flat = s => s.replace(/\s/g, '');
const calm = (l, v) => { if (v === undefined || flat(l).endsWith(flat(v))) return undefined; if (v.length <= 28 || v[0] !== '[') return v; let deep = 0, text = false, from = 1; const parts = [];
  for (let i = 0; i < v.length; i++) { const c = v[i]; if (c === '"' && v[i - 1] !== '\\') text = !text; else if (!text) { if (c === '[') deep++; else if (c === ']') { if (--deep === 0) parts.push(v.slice(from, i)) } else if (c === ',' && deep === 1) { parts.push(v.slice(from, i)); from = i + 1 } } }
  if (deep > 0) parts.push(v.slice(from));   // (cut short by the host: the last part isn't whole)
  const plain = parts.map(p => p.trim()).filter(p => / : /.test(p) && !/[[\]…]/.test(p)).map(p => p.replace(' : ', ' ')).join(', ');   // a cell's plain fields say it (cookies 5); else how many it holds
  return plain && plain.length <= 28 ? plain + (plain.split(', ').length < parts.length ? ', …' : '') : `a cell of ${parts.length}${deep > 0 ? ' or more' : ''}` };
const drawn = new Map(); let drawnFor = -1;   // lines drawn before, by all that goes into one (a keystroke draws only its own), while what the colouring knows stays
const lineHTML = (l, v, e, open, wrap) => { if (e) return lineDrawn(l, v, e, open, wrap); if (drawnFor !== knowing()) { drawnFor = knowing(); drawn.clear() } const key = `${wrap ? 1 : 0}${open}\0${v ?? ''}\0${l}`; let h = drawn.get(key); if (h === undefined) { if (drawn.size > 20000) drawn.clear(); drawn.set(key, h = lineDrawn(l, v, e, open, wrap)) } return h };
const lineDrawn = (l, v, e, open, wrap) => { if (wrap) v = calm(l, v); const sq = e && spotOf(e.message, l), seen = e && seenOf(e), note = wrap && noted(l, open);
  return `<div class="ln${e ? ' bad' : ''}${note ? ' note' : ''}"><span class="tx">${colour(l, open)}</span>${note ? proseHTML(l, open) : ''}${e ? `<span class="gh err"${seen ? ` title="${esc(e.message)}"><span class="seen">${esc(dmy(seen))}</span> ${esc(e.why ?? (e.got !== undefined ? `expected ${e.expected}` : ''))}` : `>${esc(e.message)}`}</span>` : v !== undefined ? `<span class="gh${RANGE.test(v) ? ' unsure' : ''}">${esc(dmy(v))}</span>` : ''}${!sq || sq.end <= sq.at ? '' : wrap ? `<i class="sq flow">${esc(l.slice(0, sq.at))}<u>${esc(l.slice(sq.at, sq.end))}</u></i>` : `<i class="sq" style="left:${sq.at}ch">${' '.repeat(sq.end - sq.at)}</i>`}</div>` };
const lines = (text, from, values, errors) => { const val = new Map(values || []), err = new Map(errsOf({ errors }).map(e => [e.line, e]));
  const ls = text.split('\n'), open = opens(ls); return ls.map((l, k) => lineHTML(l, val.get(from + k), err.get(from + k), open[k])).join('') };

// Site's main model (the owner, 18DEC2026: 4D folded into Site): the one 4D page in a frame, without its own head and notes, as tall as
// what it draws (the same address, so its height is read). Until the frame's own picture of the island is up, the one drawn at publish holds
// its place (tab.css, .v-four-d::before; in the page as built too): no grey box, no jump; the frame's stage as tall as that picture
function fourD(el, preview = false) {
  const f = Object.assign(document.createElement('iframe'), { title: preview ? 'Harbour Island demonstration preview' : 'Harbour Island in 4D' });
  let bound = !preview, ready = false, sourceKey, fitted, generation=0;
  function navigate() {
    const placement = appName === "site" && el._n.model === "harbour-island" && Array.isArray(el._n.placements) && el._n.placements.length ? JSON.stringify(el._n.placements) : "";
    if (sourceKey === placement) return false; sourceKey = placement; ready = false; fitted?.disconnect(); delete f.dataset.up;
    const q = new URLSearchParams({embed:"",h:String(Math.round(el.getBoundingClientRect().height || Math.min(760, Math.max(360, innerHeight * .62))))});
    if (!bound) q.set("preview","");
    if(generation++)q.set("reload",String(generation));
    f.src = "../lab/4d.html?" + q + (placement && placement!=="[]"?"#"+new URLSearchParams({placements:placement}):""); return true;
  }
  el._activateFourD = () => { if (bound) return; bound = true; f.title = 'Harbour Island in 4D'; f.contentWindow?.dispatchEvent(new Event('taskiap-site-active')); if (ready) sync(true) };
  const up = () => { const d = f.contentDocument; if (!d?.body || 'up' in f.dataset) return; const fit = () => { f.style.height = Math.ceil(d.body.getBoundingClientRect().height) + 'px' }; fitted = new ResizeObserver(fit); fitted.observe(d.body); fit(); f.dataset.up = '' };
  const sync = (initial = false) => { if(navigate())return; if(bound && ready)f.contentWindow?.dispatchEvent(new CustomEvent('taskiap-site-sync', { detail: { day: initial ? el._n.day : undefined, chosen: el._n.chosen } })) };
  const changed = e => {
    if (!bound) return;
    if (e.detail.day !== undefined && e.detail.day !== el._n.day) send(eventFor(el, { on: 'day', text: e.detail.day }));
    if (e.detail.chosen !== undefined && e.detail.chosen !== el._n.chosen) send(eventFor(el, { on: 'select', is: e.detail.chosen }));
  };
  f.addEventListener('taskiap-site-change', changed);
  f.addEventListener('taskiap-site-xray', e => {
    if (!bound || appName!=='site')return;
    const {id,label}=e.detail||{};
    if(typeof id==='string' && id.length<=200)openXray({model:el._n.model||'harbour-island',project:el._n.project,date:el._n.day,id,label,type:'element'},f)
  });
  f.addEventListener('taskiap-site-ready', () => { ready = true; if(bound&&preview)f.contentWindow?.dispatchEvent(new Event('taskiap-site-active')); sync(true) });
  el._syncFourD = sync;
  el._sizeFourD = () => f.contentDocument?.documentElement?.style.setProperty('--stage-h', Math.round(innerWidth <= 599 ? 330 : el._n.compact ? 390 : Math.min(680, Math.max(420, innerHeight * .57))) + 'px');
  f.addEventListener('load', el._sizeFourD);
  const size = new ResizeObserver(el._sizeFourD);
  size.observe(el);
  f.addEventListener('picture', up); f.addEventListener('load', up);   // picture: the 4D page's own copy is ready to show (4d.html)
  queueMicrotask(() => { navigate(); el.append(f) });   // once in the page, so its height is known
}

// ---- what an ask button asks the phone for: a photo (a picture, or with camera the phone's camera; made at most 1024 px,
// as a JPEG data address, with its file's name), the place (latitude, longitude and how sure), or a fix (capture.js: the
// place, how sure, the compass and the rest, as fields); "" or null when it gives none; copy: the node's copy text put on the clipboard ("copied")
function ask(what, n) {
  if (what === 'print') { print(); return Promise.resolve('') }   // the browser's print: a printer, or Save as PDF
  if (what === 'copy') return Menu.copy(String(n?.copy ?? '')).then(ok => ok ? 'copied' : '');   // the browser's print: a printer, or Save as PDF
  if (what === 'photo' || what === 'camera') return F.photo(what === 'camera');
  if (what === 'fix') return F.fix();
  if (what === 'place') return new Promise(ok => navigator.geolocation ? navigator.geolocation.getCurrentPosition(p => ok(`${p.coords.latitude.toFixed(5)}, ${p.coords.longitude.toFixed(5)} ±${Math.round(p.coords.accuracy)} m`), () => ok(''), { enableHighAccuracy: true, timeout: 15000 }) : ok(''));
  return Promise.resolve('');
}
// ---- the worker, and what's sent to it: an edit waits while another is being worked out; the newest one goes next
let startupStopped=false, worker, waiting = false, held = [], root, last = null, resting = 0, stale = false;   // resting: typing paused, its rest event not sent yet
const same = (a, b) => a?.text !== undefined && b?.text !== undefined && JSON.stringify({ ...a, text: 0 }) === JSON.stringify({ ...b, text: 0 });
let finderQuery='';
export function send(event) {   // events go in the order made; while one is worked out, a newer text for the same box replaces the one held
  if (startupStopped||!worker)return;
  if (event?.switch) {finderQuery=String(event.text??'');return worker.postMessage({find:finderQuery})}   // the quick switcher's box: found by the worker, apart from the page's turns
  if (event?.host === 'time' && event.event?.on === 'open') return openPicker(document.activeElement);   // PULSE's Look back in time (its menu): the calendar, as the date at the top opens it
  if (event?.me === true && String(event.text ?? '').trim()) worker.postMessage({ who: setMe(event.text) });   // a page's box for the person's name (PULSE's first send): kept as CORE keeps it, and the worker told
  document.body.dataset.idle = '';   // nothing sent and not yet answered, nothing held: what a test waits for
  if (waiting) { if (same(held.at(-1), event)) held[held.length - 1] = event; else held.push(event); return }
  if (event?.on === 'columns' && Array.isArray(event.is)) try { localStorage.setItem(columnsKey, JSON.stringify(event.is)) } catch (e) {}   // the same columns next time
  if (event?.on === 'as' && typeof event.is === 'string') try { localStorage.setItem(asKey, event.is) } catch (e) {}   // shown the same way next time
  waiting = true; worker.postMessage({ event });
}
const eventFor = (el, on) => { for (let p = el; p && p !== root; p = p.parentNode) if (p._frame) on = { ...p._frame, event: on }; return on };

// ---- where a page's link may go and its picture come from (decision 119). A page draws what it likes, so a link never
// runs script (http, https, mailto, tel or this site) and a picture never tells another site what the page read (this
// site, a data or blob address, the map's tiles: the shells' img-src policy says the same, and holds where this isn't asked)
const TILES = 'https://tile.openstreetmap.org';   // the one other host pictures come from (site.js, gis.js, capture.js)
export const allowed = (address, picture) => { let u, here; try { here = new URL(document.baseURI); u = new URL(String(address ?? ''), here) } catch (e) { return false }
  return u.protocol === here.protocol && u.host === here.host || (picture ? u.protocol === 'data:' || u.protocol === 'blob:' || u.origin === TILES : ['http:', 'https:', 'mailto:', 'tel:'].includes(u.protocol)) };
// ---- views to elements, patched in place: same tag in the same place keeps its element
const TAGS = { 'home-site': 'div', 'site-xr': 'div', 'site-related': 'div', intro: 'div', 'four-d': 'div', pin: 'a', write: 'div', signal: 'span', 'home-hint': 'aside', slider: 'input', link: 'a', image: 'img', ask: 'button', pick: 'select', 'text-box': 'input', 'text-area': 'textarea', 'prose-box': 'textarea', output: 'div', column: 'div', row: 'div', split: 'div', heading: 'h2', para: 'div', label: 'span', chip: 'span', button: 'button', 'code-edit': 'div', 'code-view': 'pre', blocks: 'div', frame: 'div', nothing: 'span', grid: 'div', board: 'div', map: 'div', scene: 'div', gantt: 'div', wall: 'div', dash: 'div', fits: 'div', month: 'div', csv: 'button', library: 'div', 'page-map': 'div' };
function patch(el, n) {
  if (n?.same === 1 && el) return el;   // the worker drew it last time at this place: kept as it is
  if (n === null || typeof n !== 'object' || Array.isArray(n)) n = { tag: 'label', text: Array.isArray(n) ? '' : String(n) };
  if (n.tag === 'image' && !allowed(n.src, true)) n = { tag: 'label', text: 'A picture from another site is not shown here.', class: 'quiet' };
  const tag = TAGS[n.tag] ? n.tag : 'nothing';
  if (!el || el._tag !== tag) { const fresh = document.createElement(TAGS[tag]); fresh._tag = tag; fresh.className = 'v-' + tag; if (el) { if(self.appName==="site")disposeSiteTree(el);el.replaceWith(fresh) } el = fresh; make(el, tag) }
  el.className = `v-${tag}${n.active === true ? ' on' : ''}${n.class ? ' ' + n.class : ''}`;
  el.title = n.hint || ''; el._on = n.on; el._n = n; if (tag === 'frame') el._frame = n.on;
  if (tag === 'link') { if (allowed(n.go)) el.href = canonicalNavigation?canonicalHref(n.go ?? '',document.baseURI):n.go ?? ''; else el.removeAttribute('href') }   // an address not allowed: its kids as plain text
  if (n.anchor || el.id) el.id = n.anchor || '';   // what a pill jumps to
  if (/^pop( |$)/.test(n.class ?? '') && !el._shown) { el._shown = 1; if (!matchMedia('(pointer: coarse)').matches) requestAnimationFrame(() => el.querySelector('input')?.focus()) }   // a menu just opened (⌃P), or the IDE's palette: its box takes the keys
  if (tag === 'label') { const today = /(^| )today( |$)/.test(n.class ?? '') || !!(self.appName==='wbs' && n.formula); if (today !== el.hasAttribute('tabindex')) { if (today) { el.tabIndex = 0; if(!n.formula) el.setAttribute('role', 'button'); else el.setAttribute('aria-keyshortcuts','Shift+F10') } else { el.removeAttribute('tabindex'); el.removeAttribute('role'); el.removeAttribute('aria-keyshortcuts') } } }   // the date at the top: the way into the past, by keyboard too
  if (n.key) { el.dataset.key = n.key; el.dataset.show = keyShown(n.key) } else if (el.dataset.key) { delete el.dataset.key; delete el.dataset.show }   // a button's key: pressed by it, shown beside it
  if (n.unsaved !== undefined) document.body.dataset.unsaved = n.unsaved ? '1' : '';   // the editor has edits not saved: leaving the page asks first
  if (['heading', 'label', 'chip', 'button', 'csv'].includes(tag) && el.textContent !== String(n.text ?? '')) el.textContent = n.text ?? '';
  if (tag === 'para') { const h = prose(n); if (el._h !== h) el.innerHTML = el._h = h }
  if (tag === 'code-view') { const k = JSON.stringify([n.text, n.line, n.values, n.errors]); if (el._k !== k) { el._k = k; el.innerHTML = lines(String(n.text ?? ''), n.line || 1, n.values, n.errors); requestAnimationFrame(() => edge(el)) } }   // coloured again only when it changed
  if (tag === 'code-edit') edit(el, n);
  if (tag === 'grid' || tag === 'board') sheet(el, n, tag, on => send(eventFor(el, on)));
  if (tag === 'month') month(el, n, on => send(eventFor(el, on)));
  if (tag === 'library' || tag === 'page-map') (tag === 'library' ? library : pageMap)(el, n, on => send(eventFor(el, on)));
  if (tag === 'gantt' || tag === 'wall') (tag === 'gantt' ? gantt : wall)(el, n, on => send(eventFor(el, on)));
  if (tag === 'blocks') redraw(el);
  if (tag === 'map' || tag === 'scene') site(el, n, tag, on => send(eventFor(el, on)));
  if (tag === 'home-site') (el._homeSiteModule ||= import('./home-site.js')).then(m => m.mountHomeSite(el));
  if (tag === 'site-xr' && !el._xr) el._xr = import('./site-xr.js').then(m => m.mountXR(el));
  if(tag==='site-related'&&!el._related){const b=Object.assign(document.createElement('button'),{className:'v-button',type:'button',textContent:'Related',title:'Open the selected component’s project connections'});b.setAttribute('aria-haspopup','dialog');b.onclick=()=>openXray({...el._n,type:'element'},b);el._related=1;el.append(b)}
  if (tag === 'four-d') { if (!el._syncFourD) fourD(el); else { el._activateFourD?.(); el._syncFourD(); el._sizeFourD() } }
  if (tag === 'intro' && !el._intro) el._intro = import('./intro.js').then(m => m.intro(el));   // the owner's animation, the home's first tile, made once
  if (tag === 'fits') (el._fits ||= import('./fits.js')).then(m => m.fits(el));   // the home's loop of how it fits together, loaded with its first tile, drawn afresh when PATH's figures on it change
  if (tag === 'pin') F.pin(el, n);
  if (tag === 'write') F.write(el, n, on => send(eventFor(el, on)));
  if (tag === 'home-hint') F.homeHint(el);
  // kind signed (a temperature, a credit): no inputmode keyboard has a minus key on every phone (iPhone's decimal and
  // numeric pads have none), so it's the plain keyboard; the page reads the text with number
  if (tag === 'text-box' || tag === 'text-area' || tag === 'prose-box') { if (tag === 'text-box') el.type = n.kind === 'number' ? n.kind : 'text'; el.placeholder = n.kind === 'date' ? `${n.hint || 'Date'} (DDMMMYYYY)` : n.hint || ''; el.setAttribute('aria-label', n.hint || ''); el.autocapitalize = n.kind === 'name' ? 'off' : '';   // a name (a page's) is a lowercase word: no capital from the phone
    const shown = n.kind === 'date' ? dmy(n.text ?? '') : String(n.text ?? '');   // a date as DDMMMYYYY, not the phone's own picker (which shows mm/dd/yyyy)
    if ((document.activeElement !== el || el._take) && el.value !== shown) { el.value = shown; grow(el); if (el._take) { el._take = false; el.setSelectionRange(el.value.length, el.value.length) } } }   // what's being typed is never replaced (but by what its own Tab or arrow asked for)
  if (tag === 'pick') { const h = (n.options || []).map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join(''); if (el._h !== h) el.innerHTML = el._h = h;
    el.setAttribute('aria-label', n.hint || ''); if (el.value !== String(n.chosen ?? '')) el.value = n.chosen ?? '' }
  if (tag === 'slider') { el.type = 'range'; el.min = n.min ?? 0; el.max = n.max ?? 100; el.setAttribute('aria-label', n.hint || ''); if (document.activeElement !== el) el.value = n.value ?? 0 }
  if (tag === 'image' && el.getAttribute('src') !== String(n.src ?? '')) { el.src = n.src ?? ''; el.alt = n.hint || '' }
  if (tag === 'ask') { el.textContent = n.text ?? ''; el._ask = n.ask }
  if (tag === 'output') { const h = output(n.out); if (el._h !== h) { el.innerHTML = el._h = h; if (n.class === 'open') el.querySelector('details')?.setAttribute('open', '') } }   // open: its fields shown at once (the console's inspector)
  if (['column', 'row', 'split', 'frame', 'link', 'dash'].includes(tag)) { const kids = n.$ || [], have = [...el.children];
    kids.forEach((k, i) => { const c = have[i]; const m = patch(c, k); if (!c) el.appendChild(m) });
    for (let i = kids.length; i < have.length; i++) {if(self.appName==="site")disposeSiteTree(have[i]);have[i].remove()}
    if (n.follow !== undefined) { let p = el; while ((p = p.parentElement) && !/auto|scroll/.test(getComputedStyle(p).overflowY)); p ||= document.scrollingElement;   // the newest kept in view: what scrolls it goes to its end (and stays there as what's under the newest grows: a card that comes, a receipt)
      if (el._follow !== n.follow || kids.length > el._count || p.scrollHeight - p.scrollTop - p.clientHeight < 160) requestAnimationFrame(() => { p.scrollTop = 1e9 }) }
    el._follow = n.follow; el._count = kids.length }
  if (tag === 'dash') dash(el, on => send(eventFor(el, on)));
  return el;
}
function make(el, tag) {
  if (tag === 'csv') el.onclick = () => saveCsv(el._n);
  if (tag === 'button') el.onclick = () => el._n.jump ? document.getElementById(el._n.jump)?.scrollIntoView({ behavior: 'smooth', block: 'center' }) : send(eventFor(el, el._on));
  if (tag === 'para') el.onclick = e => { const b = e.target.closest('.cite'); if (b) send(eventFor(el, el._n.links[+b.dataset.k][1])) };   // an id in the text: its record
  if (tag === 'text-area') { el.rows = 1; el.addEventListener('input', () => grow(el)) }
  if (tag === 'text-box' || tag === 'text-area' || tag === 'prose-box') { el.onchange = () => { const t = el._n?.kind === 'date' ? iso(el.value) : el.value; el.setCustomValidity(t === null ? 'Type a date as 28APR2027' : '');   // not a date: said, and not sent
      if (t === null) el.reportValidity(); else send(eventFor(el, { ...el._on, text: t })) };   // live: each keystroke sent too (completion as you type); enter: Enter sends it
    el.oninput = () => el._n?.live && send(eventFor(el, { ...el._on, text: el.value }));
    el.onkeydown = e => { const k = e.key === 'Tab' && !e.shiftKey && el.value.trim() ? el._n?.tab : (e.key === 'ArrowUp' || e.key === 'ArrowDown') && !el.value.includes('\n') ? el._n?.up : null;   // tab: Tab completes; up: the arrows go back and forward through what was sent (a command line's history)
      if (k && !e.isComposing) { e.preventDefault(); el._take = true; return send(eventFor(el, { ...k, text: el.value, back: e.key === 'ArrowDown' ? -1 : 1 })) }
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && el._n?.enter) { e.preventDefault(); send(eventFor(el, { ...el._on, text: el.value })); send(eventFor(el, el._n.enter)); el.value = ''; grow(el); document.body.dataset.working = '1' } } }   // sent: the box empties, as a chat's does, and the page shows it's working until it's answered
  if (tag === 'ask') el.onclick = () => { if (el._n.first) send(eventFor(el, el._n.first));   // first: sent at the tap, before what's asked for comes (a kind picked, then its fix)
    ask(el._ask, el._n).then(got => got && send(eventFor(el, { ...el._on, ...(typeof got === 'string' ? { text: got } : got) }))) };
  if (tag === 'signal') F.signal(el, on => send(eventFor(el, on)));
  if (tag === 'pick') el.onchange = () => send(eventFor(el, { ...el._on, is: el.value }));
  if (tag === 'slider') el.onchange = () => send(eventFor(el, { ...el._on, is: +el.value }));   // sent when let go
  if (tag === 'column') swiping(el);
  if (tag === 'code-view') el.addEventListener('scroll', () => edge(el), { passive: true });
  if (tag === 'split') return splitting(el);
  if (tag === 'blocks') return blocking(el);
  if (tag === 'code-edit') coding(el);
}
// a swipe column (TODAY's card): dragged sideways it follows the finger, and let go past a quarter of its width it sends
// left or right (else it springs back); a tap that isn't on a button or a box sends tap
function swiping(el) { let x0 = null, y0 = 0, dx = 0;
  el.addEventListener('pointerdown', e => { if (!el._n?.left || e.target.closest('button, input, select, textarea, a')) return; x0 = e.clientX; y0 = e.clientY; dx = 0; el.setPointerCapture?.(e.pointerId) });
  el.addEventListener('pointermove', e => { if (x0 === null) return; dx = e.clientX - x0; if (Math.abs(dx) > Math.abs(e.clientY - y0)) el.style.transform = `translateX(${dx}px) rotate(${dx / 40}deg)` });
  el.addEventListener('pointercancel', () => { x0 = null; el.style.transform = '' });
  el.addEventListener('pointerup', () => { if (x0 === null) return; x0 = null; el.style.transform = ''; if (Menu.held()) return;   // a long press opened the menu: not a tap
    const on = Math.abs(dx) > el.offsetWidth / 4 ? (dx < 0 ? el._n.left : el._n.right) : Math.abs(dx) < 8 ? el._n.tap : null; if (on?.on) send(eventFor(el, on)) }) }
const edge = el => el.classList.toggle('more', el.scrollWidth - el.scrollLeft - el.clientWidth > 2);   // more of a line past the right edge
// ---- a button's key (view word button's key): pressed by it anywhere on the page, shown beside its words at a desk
const MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || '');
const keyShown = k => k.split('-').map(p => p === 'Mod' ? (MAC ? '⌘' : 'Ctrl') : p === 'Shift' ? (MAC ? '⇧' : 'Shift') : p === 'Enter' ? '↵' : p === 'Escape' ? 'Esc' : p.toUpperCase()).join(MAC ? '' : '-');
const keyOf = e => { const k = e.key === 'Enter' || e.key === 'Escape' ? e.key : e.key?.length === 1 ? e.key.toLowerCase() : '';
  return !k || e.altKey ? '' : e.metaKey || e.ctrlKey ? `Mod-${e.shiftKey ? 'Shift-' : ''}${k}` : k === 'Escape' && !e.shiftKey ? k : '' };   // Mod-Shift-p: the IDE's commands
// ---- the code surface (code-edit): a gutter of line numbers (a dot on a line with a mistake); the code typed into a
// native text area over its colouring (the phone's own keyboard, selection and undo); each line's value, or its mistake,
// quiet at its end, the mistake's spot underlined; under it one strip with the caret's mistake (or the first) and its
// fix. A keystroke paints only the lines that changed.
function coding(el) {
  el.innerHTML = '<div class="code-gut" aria-hidden="true"></div><div class="code-scroll"><div class="code-in"><pre class="code-hl"></pre><div class="code-match" aria-hidden="true"><i hidden></i><i hidden></i></div><textarea writingsuggestions="false" class="code-ta" wrap="off" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Code"></textarea><div class="code-hints"></div></div></div><div class="code-errs" role="status"></div>';
  const ta = el.querySelector('textarea'), scroll = el.querySelector('.code-scroll'); el._rows = [];
  scroll.addEventListener('scroll', () => edge(scroll), { passive: true });
  ta.addEventListener('input', () => { el.classList.add('waiting'); paint(el); bar(ta); hints(el); brackets(el); send(eventFor(el, { ...el._n.on, text: ta.value }));   // waiting: the values shown are the last answer's until the next comes
    clearTimeout(el._rest); resting = 0; if (el._n.rest) { resting = el._rest = setTimeout(() => { resting = 0; send(eventFor(el, el._n.rest)) }, 1500) } });   // rest: typing paused a second and a half (until it's sent, the page isn't idle)
  for (const e of ['focus', 'blur', 'select', 'keyup', 'mouseup', 'touchend']) ta.addEventListener(e, () => caretRows(el)); new ResizeObserver(() => el._n?.wrap && rowed(el)).observe(el.querySelector('pre'));
  for (const e of ['focus', 'click', 'keyup']) ta.addEventListener(e, k => { if (k.key === 'Escape' || (el._got?.moved && /^Arrow(Up|Down)$/.test(k.key))) return; moved(el); bar(ta); hints(el); brackets(el) });
  ta.addEventListener('blur', () => setTimeout(() => { bar(null); el.querySelector('.code-hints').innerHTML = ''; el.querySelectorAll('.code-match i').forEach(x => { x.hidden = true }) }, 150));
  el.querySelector('.code-hints').addEventListener('mousedown', e => { const b = e.target.closest('[data-i]'); e.preventDefault(); if (b) take(ta, el._got, el._got.list[+b.dataset.i]) });
  el.querySelector('.code-errs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) b.dataset.go ? goLine(el, +b.dataset.go) : fix(el, b.dataset) });
  ta.addEventListener('keydown', e => {
    const got = el._got, x = got?.list[got.sel], live = x && !e.altKey && !e.metaKey && !e.ctrlKey && !e.isComposing;   // the suggestions open: arrows choose, Tab takes (after part of a word, or once chosen), Enter takes one chosen, Escape shuts them
    if (live && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); got.sel = (got.sel + (e.key === 'ArrowDown' ? 1 : -1) + Math.min(8, got.list.length)) % Math.min(8, got.list.length); got.moved = true; return hints(el) }
    if (live && !e.shiftKey && ((e.key === 'Tab' && (got.word || got.moved)) || (e.key === 'Enter' && got.moved))) { e.preventDefault(); return take(ta, got, x) }
    if (live && e.key === 'Escape') { e.preventDefault(); el._shut = got.key; return hints(el) }
    if (e.key === 'Tab' && !e.shiftKey && ta._stops?.length) { e.preventDefault(); if (blank(ta, ta._stops.shift())) return }   // a snippet's next blank
    if (e.key === 'Escape') ta._stops = null;
    const b = ta.selectionStart, from = ta.value.lastIndexOf('\n', b - 1) + 1;   // Backspace in a line's leading spaces takes one indent (two spaces) back
    if (e.key === 'Backspace' && b === ta.selectionEnd && b - from >= 2 && /^ +$/.test(ta.value.slice(from, b))) { e.preventDefault(); ta.setRangeText('', b - 2 + (b - from) % 2, b, 'end'); return ta.dispatchEvent(new Event('input')) }
    const indent = e.key === 'Tab' ? '  ' : e.key === 'Enter' && !e.isComposing ? '\n' + ta.value.slice(from).match(/^ */)[0] : null;   // Enter keeps the line's indent
    if (indent === null || e.shiftKey || e.altKey || e.metaKey || e.ctrlKey) return;
    e.preventDefault(); ta.setRangeText(indent, ta.selectionStart, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input'));
  });
}
const lineStart = (t, k) => { let i = 0; for (let j = 0; j < k; j++) { const n = t.indexOf('\n', i); if (n < 0) return t.length; i = n + 1 } return i };
const caretLine = el => { const ta = el.querySelector('textarea'); let n = el._n.line || 1; for (let i = ta.value.indexOf('\n'); i >= 0 && i < ta.selectionStart; i = ta.value.indexOf('\n', i + 1)) n++; return n };
function brackets(el) {   // the bracket beside the caret and the one that matches it, lit
  const ta = el.querySelector('textarea'), t = ta.value, m = ta.selectionStart === ta.selectionEnd && matching(t, ta.selectionStart);
  el.querySelectorAll('.code-match i').forEach((x, k) => { x.hidden = !m; if (!m) return; const at = m[k], from = t.lastIndexOf('\n', at - 1) + 1;
    if (el._n.wrap) { const b = charBox(el, t.slice(0, from).split('\n').length - 1, at - from); x.style.top = (b?.top ?? 0) + 'px'; x.style.left = (b?.left ?? 0) + 'px'; return }
    x.style.top = `calc(8px + ${t.slice(0, from).split('\n').length - 1} * var(--lh))`; x.style.left = `calc(4px + ${at - from}ch)` });
}
function moved(el) {   // the caret on another line: the strip says that line's mistake, and the page is told (its inspector, its blocks)
  const l = caretLine(el); if (l === el._caret) return; el._caret = l; strip(el);
  if (el._n.caret) send(eventFor(el, { ...el._n.caret, line: l }));
}
// a text shown and sent as if typed while the text area keeps its own (a number being slid: the IDE's play.js): painted and
// sent as a keystroke is; null: the text area's own again (what's let go is then typed in once, so Undo takes it back in
// one step). tell: what such a part of the host has to say to the page, as an event
export function over(el, text) { el._over = text; if (text === null) return; el.classList.add('waiting'); paint(el); send(eventFor(el, { ...el._n.on, text })) }
export const tell = (el, event) => send(eventFor(el, event));
function paint(el) {
  const n = el._n, ta = el.querySelector('textarea'), from = n.line || 1, ls = (el._over ?? ta.value).split('\n'), open = opens(ls), val = new Map(n.values || []), err = new Map();
  for (const e of errsOf(n)) if (!err.has(e.line)) err.set(e.line, e);
  const rows = ls.map((l, k) => lineHTML(l, val.get(from + k), err.get(from + k), open[k], n.wrap)), pre = el.querySelector('pre'), old = el._rows;
  if (rows.length !== old.length) pre.innerHTML = rows.join('');
  else for (let k = 0; k < rows.length; k++) if (rows[k] !== old[k]) pre.children[k].outerHTML = rows[k];
  el._rows = rows;
  const pure = new Map(n.pure || []), gut = ls.length + ' ' + [...err.keys()].join(' ') + ' ' + [...pure.keys()].join(' ');   // the gutter drawn again only when the lines, the mistakes' lines or the pure words' lines change
  const mark = l => err.has(l) ? ' class="bad"' : pure.has(l) ? ` class="pure" title="${esc(pure.get(l))} is pure: it sends no effect and reads nothing that changes during a turn, so its answer for the same message is remembered (and it could run in parallel)"` : '';   // decision 99
  if (el._gut !== gut) { el._gut = gut; el.querySelector('.code-gut').innerHTML = ls.map((_, k) => `<div${mark(from + k)}>${from + k}</div>`).join('') }
  el.classList.toggle('stale', !!n.stale); strip(el); if (n.wrap) { el._at = null; caretRows(el); el._rowed ||= requestAnimationFrame(() => { el._rowed = 0; rowed(el) }) } else requestAnimationFrame(() => edge(el.querySelector('.code-scroll')));
}
// wrap: each line number as tall as its line, folded; the rows the caret or the selection is on marked (a note there shows
// its letters); and where a letter is drawn, within the code (lines fold, so a place isn't a row and a column times a size)
function rowed(el) { const pre = el.querySelector('pre').children, gut = el.querySelector('.code-gut').children, high = []; for (let k = 0; k < pre.length; k++) high.push(pre[k].offsetHeight);
  for (let k = 0; k < high.length; k++) if (gut[k] && gut[k]._h !== high[k]) { gut[k]._h = high[k]; gut[k].style.height = high[k] + 'px' } }
// (the caret at the page's very start, as it opens, marks nothing)
function caretRows(el) { if (!el._n?.wrap) return; const ta = el.querySelector('textarea'), pre = el.querySelector('pre').children, on = document.activeElement === ta, t = ta.value;
  const lineOf = i => { let n = 0; for (let j = t.indexOf('\n'); j >= 0 && j < i; j = t.indexOf('\n', j + 1)) n++; return n }, a = on && ta.selectionEnd ? lineOf(ta.selectionStart) : 1, b = on && ta.selectionEnd ? (ta.selectionEnd === ta.selectionStart ? a : lineOf(ta.selectionEnd)) : 0, was = el._at;
  if (was && was[0] === a && was[1] === b) return; if (was) for (let k = was[0]; k <= was[1]; k++) pre[k]?.classList.remove('at'); for (let k = a; k <= b; k++) pre[k]?.classList.add('at'); el._at = [a, b] }
export function charBox(el, k, col) { const row = el.querySelector('pre').children[k]?.querySelector('.tx'), inside = el.querySelector('.code-in').getBoundingClientRect(); if (!row) return null;
  const walk = document.createTreeWalker(row, NodeFilter.SHOW_TEXT), r = document.createRange(); let n, last = null, at = col; while ((n = walk.nextNode())) { last = n; if (at < n.length) break; at -= n.length }
  if (n) { r.setStart(n, at); r.setEnd(n, at + 1) } else if (last) { r.setStart(last, last.length); r.collapse(true) } else { r.selectNodeContents(row); r.collapse(true) }
  const b = r.getClientRects()[0] || r.getBoundingClientRect(), box = b.height ? b : row.getBoundingClientRect(); return { top: box.top - inside.top, left: (b.height ? b.left : box.left) - inside.left } }
function strip(el) {   // the caret's line's mistake, else the first: its words, its fix (Use …), and the other lines with one
  const errs = errsOf(el._n), box = el.querySelector('.code-errs'), here = errs.find(e => e.line === el._caret) || errs[0];
  const text = here ? el.querySelector('textarea').value.split('\n')[here.line - (el._n.line || 1)] ?? '' : '', sp = here && spotOf(here.message, text), others = [...new Set(errs.map(e => e.line))].filter(l => l !== here?.line);
  const h = !here ? '' : `<p title="${esc(here.message)}"><b>Line ${here.line}</b> ${esc(dmy(here.why ?? folded(here.message)))}</p>${toldHTML(here)}${sp.put ? `<button class="v-button fix" data-line="${here.line}" data-at="${sp.at}" data-end="${sp.end}" data-put="${esc(sp.put)}">Use ${esc(sp.put)}</button>` : ''}`
    + `${here.line !== el._caret ? `<button class="v-button" data-go="${here.line}">Go to line ${here.line}</button>` : ''}${others.slice(0, 3).map(l => `<button class="v-button quiet" data-go="${l}">Line ${l}</button>`).join('')}`;
  if (el._strip !== h) box.innerHTML = el._strip = h;
}
// the strip leads with the plain sentence (why, when the checker says); then what it was asked of, on one short line, or a
// failed test's expected beside what it got. A message that starts with a long value has the value folded (the whole on hover)
const toldHTML = e => e.got !== undefined ? `<div class="vs"><div><small>expected</small><code>${esc(dmy(e.expected))}</code></div><div><small>got</small><code>${esc(dmy(e.got))}</code></div></div>`
  : e.seen ? `<p class="seen"><small>got</small> <code>${esc(dmy(e.seen))}</code></p>` : '';
const folded = m => { if (!/^[["]/.test(m)) return m; let depth = 0, quoted = false, at = 0;
  for (; at < m.length; at++) { const c = m[at]; if (c === '"' && m[at - 1] !== '\\') quoted = !quoted; if (!quoted) depth += c === '[' ? 1 : c === ']' ? -1 : 0; if (at && !quoted && depth === 0) break }
  return at > 40 ? m.slice(0, 32) + '…' + m.slice(at) : m };
function fix(el, d) {   // a one-tap fix: the spot replaced, as typing it would (so Undo takes it back)
  const ta = el.querySelector('textarea'), at = lineStart(ta.value, +d.line - (el._n.line || 1));
  ta.focus({ preventScroll: true }); ta.setSelectionRange(at + +d.at, at + +d.end); put(ta, d.put);
}
function goLine(el, line) {   // the caret to a line's start, the line in view (the keyboard opened only by a tap on the code)
  const ta = el.querySelector('textarea'), k = line - (el._n.line || 1), at = lineStart(ta.value, k);
  if (!matchMedia('(pointer: coarse)').matches) ta.focus({ preventScroll: true }); ta.setSelectionRange(at, at);
  el.querySelector('pre').children[k]?.scrollIntoView({ block: 'center' }); moved(el);
}
function edit(el, n) {   // the text area keeps what's typed; the worker's copy replaces it only when the key changes (another page, an edit made with blocks)
  const ta = el.querySelector('textarea'); el._n = n; el.classList.remove('waiting'); el.classList.toggle('wrap', !!n.wrap); if (ta.wrap !== (n.wrap ? 'soft' : 'off')) ta.wrap = n.wrap ? 'soft' : 'off';
  if (el._key !== n.key) el._live = null; if (n.live) el._live = n.live; else n.live = el._live;   // live: the preview's state, kept while a half-typed line stops it
  if (el._key !== n.key) { const first = el._key === undefined, at = ta.selectionStart; el._key = n.key; ta.value = String(n.text ?? ''); ta.setSelectionRange(Math.min(at, ta.value.length), Math.min(at, ta.value.length)); el._caret = 0;
    if (first && !matchMedia('(pointer: coarse)').matches) setTimeout(() => { if (ta.isConnected && document.activeElement === document.body) ta.focus({ preventScroll: true }) }) }   // at a desk the code takes the keys at once
  const j = JSON.stringify(n.jump ?? null); if (el._jump !== j) { const first = el._jump === undefined; el._jump = j; if (!first && n.jump?.[0] > 0) requestAnimationFrame(() => goLine(el, n.jump[0])) }
  n.uses = usesOf(ta.value); know({ words: n.words, names: n.names }); paint(el); if (document.activeElement === ta) bar(ta);   // the page's answer (a mistake, values) reaches the key bar too
}
function splitting(el) {   // at a desk the line between the first pane and the next, dragged, shares the width (kept in this browser)
  try { const w = localStorage.getItem('taskiap.split'); if (w) el.style.setProperty('--left', w) } catch (e) {}
  el.addEventListener('pointerdown', e => { if (e.target !== el || innerWidth < 900) return; e.preventDefault(); const x0 = el.getBoundingClientRect().left;
    const move = m => el.style.setProperty('--left', Math.round(Math.max(280, Math.min(m.clientX - x0, el.clientWidth - 280))) + 'px');
    const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); try { localStorage.setItem('taskiap.split', el.style.getPropertyValue('--left')) } catch (e) {} };
    addEventListener('pointermove', move); addEventListener('pointerup', up) });
}

// ---- a cell as blocks (blocks.js gives the tree, from the reader's). A row a step: its value now beside it, its mistake
// under it in plain words, a grip to tap (its tools) or hold and drag (a move); a chip a leaf to tap (its palette, and
// what its path's steps give); a path one joined group; [ ] a mouth, ( ) a rounded reporter; match's pairs key → result;
// a bind reads "is", a rebind "becomes". In a tall cell, long rows fold to one line (tap to open); a row holding a body
// (a cell of more than two steps) stays open, its own rows fold. No colour for kinds of
// block: shape and a small label; a word and a text in the code's colours (colour.js); blue only for what's chosen, red only for a mistake. Dates show as DDMMMYYYY.
const field = (o, k) => o.fields?.find(f => f[0] === k)?.[1]?.s;
const gist = o => !o ? '' : o.t === 'num' || o.t === 'fn' ? o.s : o.t === 'text' ? `"${o.s.length > 40 ? o.s.slice(0, 39) + '…' : o.s}"` : o.t === 'table' ? `${o.rows.length + (o.more || 0)} records`
  : field(o, 'tag') ? `a ${field(o, 'tag')}${field(o, 'text') !== undefined ? ` "${field(o, 'text').slice(0, 30)}"` : ''}`   // a view: what it draws
  : [o.fields?.length && `${o.fields.length} fields`, o.parts?.length && `${o.parts.length + (o.more || 0)} parts`].filter(Boolean).join(', ') || '[ ]';
const data = r => !r.val && r.chips.every(c => ['n', 's', 'kw', 'op'].includes(c.t) || (c.t === 'held' && c.rows.every(data)));   // a row of values only: drawn compact
function blocksHTML(n, ui) {
  const vals = new Map(n.values || []), errs = new Map((n.errors || []).map(e => [e[0], e[1]])), said = new Set();
  let count = 0; const all = rs => rs.forEach(r => { count++; [...r.chips, ...(r.val || [])].forEach(c => c.rows && all(c.rows)) }); all(n.tree.rows);
  const tall = count > 24;   // a cell taller than a phone screen as blocks: its long rows fold
  const leaf = (l, before, k) => `<button class="bk-c t-${l.t}${l.t === 'w' ? ' ' + wordClass(l.s) : ''}" data-at="${l.at}" data-end="${l.end}"${before ? ` data-before="${esc(before)}"` : ''}${k !== undefined ? ` data-k="${k}"` : ''}>${esc(l.t === 's' || l.t === 'n' ? dmy(l.s) : l.s)}</button>`;
  const chip = (c, prev) => c.t === 'path' ? `<span class="bk-path" role="group" aria-label="a path: ${esc(c.$.map(l => l.s).join(' '))}" data-at="${c.$[0].at}" data-end="${c.$.at(-1).end}" data-s="${esc(c.$.map((l, k) => (k ? l.glue : '') + l.s).join(''))}">${c.$.map((l, k) => leaf(l, k ? c.$[k - 1].s : '', k)).join('')}</span>`
    : c.t === 'bang' ? `<span class="bk-bang">${chips(c.$)}<small>!</small></span>`
    : c.t === 'held' || c.t === 'run' ? mouth(c) : leaf(c, prev?.t === 'w' ? prev.s : prev?.t === 'path' ? prev.$.at(-1).s : '');
  const chips = cs => cs.map((c, k) => chip(c, cs[k - 1])).join('');
  const flat = c => c.rows.every(r => r.chips.every(x => x.t !== 'held' && x.t !== 'run') && !r.val);
  const short = c => !c.ins && flat(c) && (!c.rows.length || c.rows.at(-1).end - c.rows[0].at < 60);
  const label = c => c.ins || !c.rows.length ? `<button class="bk-l bk-hold" data-at="${c.at}" data-end="${c.end}">${esc(c.rows.length ? `takes ${c.ins}` : c.needs)}</button>` : '';
  const mouth = c => c.t === 'run' ? `<span class="bk-run${c.rows.length > 1 ? ' tall' : ''}" role="group" aria-label="worked out now" data-at="${c.at}" data-end="${c.end}">${rows(c.rows, true)}</span>`
    : `<div class="bk-mouth${short(c) ? ' short' : ''}${c.rows.length && c.rows.every(data) ? ' data' : ''}" role="group" aria-label="held${c.ins ? ', takes ' + esc(c.ins) : ''}">${label(c)}${c.rows.length ? rows(c.rows, true) : ''}</div>`;
  const row = (r, grip, deep) => { const v = !said.has(r.line) && vals.get(r.line), e = !said.has(r.line) && errs.get(r.line); said.add(r.line);
    const fold = tall && deep && r.end - r.at > 48 && !e && ![...r.chips, ...(r.val || [])].some(c => c.rows?.length > 2), shut = fold && !ui.open.has(r.src), v_ = v ? `<span class="bk-val" title="what this row gives now">${esc(dmy(v))}</span>` : '';
    const head = `<div class="bk-row k-${r.k}${e ? ' bad' : ''}${shut ? ' folded' : ''}" data-at="${r.at}" data-end="${r.end}" data-s="${esc(r.src)}" role="group" aria-label="${esc(`${r.src.split('\n')[0].trim().slice(0, 60)}${v ? `, gives ${dmy(v)}` : ''}`)}">${grip ? '<span class="bk-grip" role="button" tabindex="0" aria-label="This row: tap for its tools, hold and drag to move it (Alt and an arrow key on a keyboard)">⋮⋮</span>' : ''}`;
    if (shut) return head + `<button class="bk-fold" aria-expanded="false" title="open this row">${esc(dmy(r.src.replace(/\s+/g, ' ')))}</button>${v_}</div>`;
    return head + (r.k === 'note' ? `<small class="bk-l">note</small>` : '') + (r.target ? `<span class="bk-target">${chips(r.target)}<small>${r.k === 'rebind' ? 'becomes' : 'is'}</small></span>` : '')
      + chips(r.chips) + (r.val ? `<small class="bk-arrow">→</small>${chips(r.val)}` : '') + v_ + (fold ? '<button class="bk-fold shut" aria-expanded="true" aria-label="fold this row">fold</button>' : '')
      + (e ? `<p class="bk-err" role="alert">${esc(dmy(e))}</p>` : '') + '</div>' };
  let depth = 0; const rows = (rs, grip) => { depth++; const h = `<div class="bk-rows">${rs.map(r => row(r, grip && rs.length > 1, depth > 1)).join('')}</div>`; depth--; return h };
  return rows(n.tree.rows, false);
}
// what's in reach, the thing in hand first: after a name whose value is known (prev), its fields and its kind's words;
// else the cell's own names, then the page's cells and the rings' words, then the kinds' words (typing and blocks alike)
function reachOf(reach, prev, own) {
  const of = prev && reach.find(x => x.w === prev && x.kind), kinds = reach.filter(x => x.of).map(x => ({ ...x, hint: `${x.of}: ${x.hint}` }));
  return of ? [...of.fields.map(w => ({ w, hint: `a field of ${prev}` })), ...kinds.filter(x => x.of === of.kind)]
    : [...own.filter(w => w && !/^-?\d/.test(w)).map(w => reach.find(x => x.w === w && !x.of) || { w, hint: 'a name in this cell' }), ...reach.filter(x => !x.of), ...kinds];
}
// the palette: what can fill the slot in hand, drawn here at once (no turn of the page's loop), found by a few letters;
// beside each word its example or value, and, once the page has run them, what it would give here; above them, what
// each step of the tapped path gives now, the last one open with its fields (Smalltalk's inspect). A row's grip, tapped:
// its tools and what it gives now. A word's grip, held, drags it onto any slot.
const TEMPLATES = [{ w: '[x | x]', hint: 'a cell that takes x and gives it: tap x to change it' }, { w: '[]', hint: 'an empty cell, to fill later' }];
function palette(el) {
  const n = el._n, u = el._ui, p = u.pick, pal = el._pal, find = pal.querySelector('.bk-find');
  el._note.textContent = !p && n.note ? n.note : ''; if (!p) { pal.hidden = true; return }
  for (const [t, o] of n.peeked || []) el._seen.set(t, o);   // what steps gave, kept until the cell changes: a second tap is instant
  const peek = t => el._seen.get(bound(el, t)), shown = t => { const o = peek(t); return !o ? '' : o.ok ? gist(o.out) : o.error };
  const close = '<button class="v-button" data-do="close">Close</button>', top = pal.firstChild, list = pal.lastChild;
  pal.hidden = false; find.hidden = p.row !== undefined; if (document.activeElement !== find) find.value = u.find;
  if (p.row !== undefined) { const o = peek(p.text);
    top.innerHTML = `<div class="bk-head"><span class="v-label">Row ${p.row + 1}</span><button class="v-button" data-do="delete">Delete row</button><button class="v-button" data-do="copy">Copy row</button>${close}</div>`
      + `<div class="bk-inspect" aria-live="polite"><span class="v-label">Gives now</span>${!o ? '<p class="quiet">working it out…</p>' : o.ok ? `<div class="v-output">${output(o.out)}</div>` : `<p class="quiet">Run on its own: ${esc(o.error)}</p>`}</div>`;
    list.innerHTML = ''; return top.querySelectorAll('details').forEach(d => d.setAttribute('open', '')) }
  const reach = n.words || [], kind = reach.find(y => y.w === p.before && y.kind)?.kind, fits = w => !u.find || w.startsWith(u.find), seen = new Set(), own = n.tree.names || [];
  const was = !kind && reach.find(x => x.w === p.word && !x.of && x.from !== undefined), kin = was ? reach.filter(x => !x.of && x.from === was.from) : [];   // a word's family first (heading: the view's words)
  const pv = p.steps?.length > 1 && peek(p.steps.at(-2)), of = pv?.ok && { table: 'cell', tree: 'cell', text: 'text', num: 'number' }[pv.out.t];   // in a path, what the step before gives: its fields, then its kind's words
  const hand = of ? [...(pv.out.t === 'table' ? pv.out.cols : (pv.out.fields || []).map(f => f[0])).map(w => ({ w, hint: `a field of ${p.before}` })), ...reach.filter(x => x.of === of).map(x => ({ ...x, hint: `${x.of}: ${x.hint}` }))] : [];
  const all = [...(p.held ? TEMPLATES : []), ...hand, ...kin, ...reachOf(reach, p.before, own), ...(kind ? reachOf(reach, '', own) : [])]
    .filter(x => (!p.held || x.w[0] === '[' || u.find) && (u.find || !x.of || x.of === kind) && fits(x.w) && !seen.has(x.w) && seen.add(x.w));
  const words = all.slice(0, 30); u.words = words; u.sel = Math.min(u.sel ?? -1, words.length - 1);
  if (p.previews && words.slice(0, 8).some(x => x.w[0] !== '[' && !(x.w in p.previews))) setTimeout(() => u.pick === p && peekFor(el));   // new words on top (the step before answered): their previews too
  const steps = (p.steps || []).map((s, k, all) => { const o = peek(s), last = k === all.length - 1;
    return `<li${last ? ' class="here"' : ''}><code>${esc(s.split(/\s+/).at(-1))}</code> <span class="quiet">${esc(dmy(shown(s) || (o ? '' : '…')))}</span>${last && o?.ok && !['num', 'text', 'fn'].includes(o.out.t) ? `<div class="v-output">${output(o.out)}</div>` : ''}</li>` }).join('');
  top.innerHTML = `<div class="bk-head"><span class="v-label">In place of <code>${esc(p.word)}</code></span>${p.whole ? '<button class="v-button" data-do="whole">the whole path</button>' : ''}${close}</div>`
    + (steps ? `<ol class="bk-steps" aria-label="what each step of the path gives now" aria-live="polite">${steps}</ol>` : '');
  list.innerHTML = (n.note && u.noted ? `<p class="fault">${esc(n.note)}</p>` : '')
    + `<div class="bk-words" role="listbox" aria-label="what fits here">${words.map((x, i) => { const t = p.previews?.[x.w], g = t !== undefined && peek(t)?.ok && shown(t);
      return `<div class="word${i === u.sel ? ' sel' : ''}" role="option" aria-selected="${i === u.sel}"><span class="bk-grip" aria-hidden="true">⋮⋮</span><button class="v-button" data-w="${esc(x.w)}" aria-label="${esc(`${x.w}: ${x.hint || ''}${g ? `, gives here ${g}` : ''}`)}">${esc(x.w)}</button><span class="hint">${esc(dmy(x.hint || ''))}</span>${g ? `<span class="bk-val">${esc(dmy(g))}</span>` : ''}</div>` }).join('')}</div>`
    + (all.length > 30 ? `<p class="quiet">and ${all.length - 30} more: type a few letters to find them</p>` : '');
  top.querySelectorAll('details').forEach(d => d.setAttribute('open', ''));
}
const bound = (el, t) => el._bind ? `${el._bind} : state, ${t}` : t;   // a step of a draw or helper cell: its first input is the page's state
// what the palette asks the page: each step of the path, and each of the first eight words in place (in a path, after its
// steps before; else in its row)
function peekFor(el) {
  const u = el._ui, p = u.pick; if (!p) return;
  if (p.row === undefined) { p.previews = {}; for (const x of (u.words || []).slice(0, 8)) if (x.w[0] !== '[' && p.rowText !== undefined) p.previews[x.w] = p.prefix !== undefined ? `${p.prefix} ${x.w}` : p.rowText.slice(0, p.from - p.rowAt) + x.w + p.rowText.slice(p.to - p.rowAt) }
  const texts = p.row !== undefined ? [p.text] : [...(p.steps || []), ...Object.values(p.previews)];
  if (texts.length) send(eventFor(el, { ...el._n.on, act: 'peek', texts: [...new Set(texts.map(t => bound(el, t)))] }));
}
function blocking(el) {   // a tap on a chip picks it; a row's grip is tapped (its tools) or held and dragged (a move); keys too
  el.innerHTML = '<div class="bk-tree" role="group" aria-label="the cell as blocks"></div><p class="fault bk-note" role="status"></p><div class="palette bk-pal" role="dialog" aria-label="the palette" hidden>'
    + '<div></div><input class="v-text-box bk-find" placeholder="find a word, or type a value" aria-label="find a word, or type a value and press Enter" autocapitalize="off" autocomplete="off" spellcheck="false"><div></div></div>';
  [el._tree, el._note, el._pal] = el.children; el._ui = { pick: null, find: '', open: new Set() }; el._seen = new Map();
  const u = el._ui, spans = r => [...r.parentNode.children].map(x => [+x.dataset.at, +x.dataset.end]), index = r => [...r.parentNode.children].indexOf(r);
  const fire = e => send(eventFor(el, { ...el._n.on, ...e }));
  const pick = p => { const node = p?.node; delete p?.node; u.pick = p; u.find = ''; u.sel = -1; u.noted = false;
    el._tree.querySelectorAll('.on').forEach(x => x.classList.remove('on')); node?.classList.add('on');
    palette(el); peekFor(el); if (p && !matchMedia('(pointer: coarse)').matches) el._pal.querySelector(p.row === undefined ? '.bk-find' : 'button')?.focus({ preventScroll: true }) };
  const fill = (put, from = u.pick.from, to = u.pick.to) => { u.noted = true; fire({ act: 'fill', from, to, put }) };
  const leafPick = c => { const p = c.closest('.bk-path'), r = c.closest('.bk-row'), k = +(c.dataset.k ?? -1), at = +c.dataset.at, end = +c.dataset.end, ra = +r.dataset.at;
    const pre = i => p.dataset.s.slice(0, +p.children[i].dataset.end - +p.dataset.at);
    const steps = c.classList.contains('t-w') ? (p ? [...p.children].slice(0, k + 1).map((_, i) => pre(i)) : [r.dataset.s.slice(at - ra, end - ra)]) : [];
    return { node: c, from: at, to: end, word: r.dataset.s.slice(at - ra, end - ra), before: c.dataset.before || '', steps, prefix: p && k > 0 ? pre(k - 1) : undefined, rowText: r.dataset.s, rowAt: ra,
      ...(p && p.children.length > 1 ? { whole: [+p.dataset.at, +p.dataset.end, p.dataset.s] } : {}) } };
  const tools = r => pick({ node: r, row: index(r), rows: spans(r), from: +r.dataset.at, to: +r.dataset.end, text: r.dataset.s });
  el._tree.addEventListener('click', e => { const f = e.target.closest('.bk-fold');
    if (f) { u.open[f.classList.contains('shut') ? 'delete' : 'add'](f.closest('.bk-row').dataset.s); return draw(el) }
    const h = e.target.closest('.bk-hold'); if (h) return pick({ node: h, from: +h.dataset.at, to: +h.dataset.end, word: h.textContent, held: true, steps: [] });
    const c = e.target.closest('.bk-c'); if (c) return pick(leafPick(c));
    const run = e.target.closest('.bk-run'), r = run?.closest('.bk-row'); if (!run || e.target.closest('.bk-grip')) return;
    const t = r.dataset.s.slice(+run.dataset.at - +r.dataset.at, +run.dataset.end - +r.dataset.at);   // ( ): the whole reporter, to fill or inspect
    pick({ node: run, from: +run.dataset.at, to: +run.dataset.end, word: t, steps: [t], rowText: r.dataset.s, rowAt: +r.dataset.at }) });
  el._pal.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const p = u.pick;
    if (b.dataset.w !== undefined) return fill(b.dataset.w);
    const d = b.dataset.do; if (d === 'close') return pick(null);
    if (d === 'whole') return pick({ node: el._tree.querySelector(`.bk-path[data-at="${p.whole[0]}"]`), from: p.whole[0], to: p.whole[1], word: p.whole[2], steps: p.steps, rowText: p.rowText, rowAt: p.rowAt });
    if (d === 'delete' || d === 'copy') { u.noted = true; fire({ act: d, rows: p.rows, row: p.row }) } });
  el._pal.addEventListener('input', e => { u.find = e.target.value.trim(); u.sel = -1; palette(el); clearTimeout(u.wait); u.wait = setTimeout(() => peekFor(el), 150) });
  el.addEventListener('keydown', e => {
    if (e.key === 'Escape' && u.pick) { const at = u.pick.from; pick(null); el._tree.querySelector(`[data-at="${at}"]`)?.focus(); return e.preventDefault() }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.target.closest('input')) { e.preventDefault(); return fire({ act: e.shiftKey ? 'redo' : 'undo' }) }
    if (e.target.classList.contains('bk-find')) { const n = u.words?.length || 0;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); u.sel = Math.max(-1, Math.min(n - 1, u.sel + (e.key === 'ArrowDown' ? 1 : -1))); palette(el); el._pal.querySelector('.word.sel')?.scrollIntoView({ block: 'nearest' }) }
      // Enter: the word chosen with the arrows; else what's typed when it's a value (5, "Open", [x | x]) or fits no word; else the first word that fits
      if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); const w = u.words?.[u.sel]?.w ?? (/^[-\d"[]/.test(u.find) || !n ? u.find : u.words[0].w); if (w) fill(w) } return }
    const g = e.target.closest('.bk-grip'); if (!g || !g.closest('.bk-tree')) return; const r = g.parentNode, k = index(r);
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tools(r) }
    if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); const to = k + (e.key === 'ArrowUp' ? -1 : 1); if (to >= 0 && to < r.parentNode.children.length) { u.noted = true; fire({ act: 'move', rows: spans(r), row: k, to }) } } });
  // held a third of a second, a row (by its grip) or a palette word (by its grip) lifts and follows the finger; a move
  // before that is a scroll, never a drag. A row: the rows around it make room as it goes, a line where it will land, and
  // let go, it settles there; a word: the slot under the finger is lit, and let go there, it fills it
  el.addEventListener('pointerdown', e => {
    const g = e.target.closest('.bk-grip'); if (!g) return; const word = g.closest('.word'), r = word || g.parentNode, y0 = e.clientY, x0 = e.clientX;
    const sibs = word ? [] : [...r.parentNode.children], from = word ? -1 : index(r), box = sibs.map(x => x.getBoundingClientRect()), h = r.offsetHeight + 4;
    const tall = sibs.length > 1 && box[1].top >= box[0].bottom - 1; let to = from, lifted = false, gone = false, slot = null;
    const hold = setTimeout(() => { lifted = true; r.classList.add('dragging'); if (tall) r.parentNode.classList.add('moving'); navigator.vibrate?.(10) }, 300);
    const line = el._line || (el._line = Object.assign(document.createElement('div'), { className: 'bk-drop' }));
    const mark = () => { if (tall) sibs.forEach((x, i) => { if (x !== r) x.style.transform = from < to && i > from && i <= to ? `translateY(${-h}px)` : to < from && i >= to && i < from ? `translateY(${h}px)` : '' });
      sibs.forEach((x, i) => { x.classList.toggle('drop-before', !tall && to !== from && x !== r && i === (to > from ? to + 1 : to)); x.classList.toggle('drop-after', !tall && to !== from && to === sibs.length - 1 && i === to) });
      if (tall && to !== from) { const top = r.parentNode.getBoundingClientRect().top, y = to > from ? box[to].bottom - h + 2 : box[to].top - 2; r.parentNode.appendChild(line); line.style.top = `${y - top}px` } else line.remove() };
    const move = m => { if (!lifted) { if (Math.hypot(m.clientX - x0, m.clientY - y0) > 8) { gone = true; end() } return }
      m.preventDefault(); r.style.transform = `translate(${m.clientX - x0}px, ${m.clientY - y0}px)`;
      if (word) { const over = document.elementsFromPoint(m.clientX, m.clientY).find(x => x.matches?.('.bk-tree .bk-c, .bk-tree .bk-hold')); slot?.classList.remove('drop-on'); slot = over; slot?.classList.add('drop-on'); return }
      to = box.filter((b, i) => i !== from && (m.clientY > b.bottom || (m.clientY >= b.top && m.clientX > b.left + b.width / 2))).length; mark() };
    const end = keep => { clearTimeout(hold); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', cancel);
      r.classList.remove('dragging'); slot?.classList.remove('drop-on'); line.remove(); sibs.forEach(x => x.classList.remove('drop-before', 'drop-after'));
      if (keep) r.style.transform = `translateY(${to > from ? box[to].bottom - box[from].bottom : box[to].top - box[from].top}px)`;   // it settles where it lands; the page's answer redraws them there
      else { r.style.transform = ''; r.parentNode?.classList.remove('moving'); sibs.forEach(x => { x.style.transform = '' }) } };
    const up = () => { const was = lifted, at = slot, moved = was && !word && to !== from; end(moved && tall); if (gone) return;
      const w = word?.querySelector('[data-w]').dataset.w; if (word) return was ? at && fill(w, +at.dataset.at, +at.dataset.end) : fill(w);
      if (moved) { u.noted = true; fire({ act: 'move', rows: sibs.map(x => [+x.dataset.at, +x.dataset.end]), row: from, to }) } else if (!was) tools(r) };
    const cancel = () => { gone = true; end() };
    addEventListener('pointermove', move, { passive: false }); addEventListener('pointerup', up); addEventListener('pointercancel', cancel) });
}

function draw(el) {   // the tree drawn again (a fold opened or shut, new values), the pick kept while its slot is still there
  const n = el._n, u = el._ui, first = n.tree.rows[0]?.chips.find(c => c.t === 'held')?.ins.split(', ')[0];
  el._bind = first && first !== 'state' ? first : '';
  el._tree.innerHTML = blocksHTML(n, u);
  const p = u.pick, at = p && el._tree.querySelector(`[data-at="${p.from}"][data-end="${p.to}"]`); if (p && !at) u.pick = null; else at?.classList.add('on');
  palette(el);
}
function redraw(el) {   // the page answered: a new tree is drawn (and an edit just made closes the palette); else only the palette
  const n = el._n, u = el._ui, k = JSON.stringify([n.tree, n.errors, n.values]);
  if (el._k === k) { el._tree.querySelectorAll('[style]').forEach(x => { x.style.transform = '' }); el._tree.querySelector('.moving')?.classList.remove('moving'); return palette(el) }   // a move refused: all back where it was
  if (el._k !== undefined && u.noted) u.pick = null; el._k = k; el._seen.clear(); draw(el);
}
// ---- prose: paragraphs, each [word, on] of links a chip in the text (a record's id), each of marks (an @mention) marked
function prose(n) { const links = n.links || [], marks = n.marks || [];
  const one = t => { let h = esc(t); for (const m of marks) h = h.split(esc(m)).join(`<mark>${esc(m)}</mark>`);
    links.forEach(([w], k) => { h = h.replace(new RegExp(`(^|[^\\w-])(${esc(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})(?![\\w-])`, 'g'), `$1<button class="cite" data-k="${k}">$2</button>`) }); return h };
  return String(n.text ?? '').split(/\n\s*\n/).map(p => `<p>${one(p)}</p>`).join('') }
const grow = el => { if (el._tag !== 'text-area') return; el.style.height = 'auto'; el.style.height = el.scrollHeight + 'px' };   // a text area as tall as what's in it
// ---- a value, shown by what it is: a number or text plainly, a list of like cells as a table, any other cell as a tree
function output(o) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) return '';
  if (o.t === 'num') return `<span class="out-num">${esc(o.s)}</span>`;
  if (o.t === 'text') return `<div class="out-text">${esc(dmy(o.s))}</div>`;
  if (o.t === 'fn') return `<span class="out-fn">${esc(o.s)}</span>`;
  const more = o.more ? `<p class="out-more">and ${o.more} more</p>` : '';
  if (o.t === 'table') return `<div class="out-wide"><table class="out-table"><tr>${(o.cols || []).map(c => `<th>${esc(c)}</th>`).join('')}</tr>${(o.rows || []).map(r => `<tr>${r.map((x, i) => `<td data-label="${esc(o.cols?.[i] ?? '')}">${esc(dmy(x))}</td>`).join('')}</tr>`).join('')}</table></div>${more}`;
  const fields = o.fields || [], parts = o.parts || [], n = fields.length + parts.length;
  if (!n) return '<span class="out-num">[ ]</span>';
  const rows = [...fields.map(([k, v]) => `<li><b>${esc(k)}</b> ${output(v)}</li>`), ...parts.map((v, i) => `<li><b>${i + 1}</b> ${output(v)}</li>`)].join('');
  return `<details class="out-tree"${n <= 6 ? ' open' : ''}><summary>${fields.length ? fields.length + (fields.length === 1 ? ' field' : ' fields') : ''}${fields.length && parts.length ? ', ' : ''}${parts.length ? parts.length + (parts.length === 1 ? ' part' : ' parts') : ''}</summary><ul>${rows}</ul>${more}</details>`;
}
// ---- completion (the world's best, the owner's brief): as a word is typed, or after a value and a space, what can go
// there, fuzzy-matched (ercnt finds earliest-count) and ranked: after a value whose shape is known (the preview's state
// now, live; a page cell's value), its real fields first, then its kind's words; else the names in reach (the cell's
// inputs and the names it makes above the caret), the page's own words, the library's. A word used more on this page, or
// picked lately, ranks up. Each says what it is, a line about it and, for a library word, its example.
const NAME = /[^\s[\]():,|"~{}]+/g, put = (ta, s) => { ta.setRangeText(s, ta.selectionStart, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input')) };
const PICKS = 'taskiap.picks', picks = (() => { try { return new Map(JSON.parse(localStorage.getItem(PICKS) || '[]')) } catch (e) { return new Map() } })();
// snippets: a word that puts a whole shape, its blanks chosen in turn: the first at once, Tab the next (each typed over)
const SNIPPETS = [['if', 'if (test) [yes, no]', ['test', 'yes', 'no']], ['match', 'match [key, result, any, otherwise]', ['key', 'result', 'otherwise']], ['cell', 'name : [input | result]', ['name', 'input', 'result']]].map(([w, text, stops]) => ({ w, text, stops, hint: text }));
const blank = (ta, w) => { const i = ta.value.indexOf(w, ta.selectionStart); if (i >= 0) ta.setSelectionRange(i, i + w.length); return i >= 0 };
const take = (ta, got, x) => { ta.setSelectionRange(got.from, ta.selectionEnd); put(ta, x.text ?? x.w); if (x.stops) { ta.setSelectionRange(got.from, got.from); blank(ta, x.stops[0]); ta._stops = x.stops.slice(1) } picks.delete(x.w); picks.set(x.w, 1); if (picks.size > 100) picks.delete(picks.keys().next().value);   // recent picks rank up (the newest last)
  try { localStorage.setItem(PICKS, JSON.stringify([...picks])) } catch (e) {} };
function fuzzy(q, w) {   // how well the letters typed fit a word, in order: its start best, then a part's start (the c of -count), then next to the last; -1 when they don't
  if (w.startsWith(q)) return 1000 - w.length; let at = 0, score = 0, last = -2;
  for (const c of q) { const i = w.indexOf(c, at); if (i < 0) return -1; score += i === 0 || w[i - 1] === '-' ? 10 : i === last + 1 ? 5 : 1; last = i; at = i + 1 }
  return score;
}
const usesOf = t => { const n = new Map(); for (const [w] of t.matchAll(NAME)) n.set(w, (n.get(w) || 0) + 1); return n };   // how often each word is written on the page (counted when the page answers, not as a key is pressed)
const shapeOf = (st, n) => n.live?.[st] || (x => x && (x.shape || { kind: x.kind, fields: [] }))((n.words || []).find(x => x.w === (st === 'state' && !n.live ? 'start' : st) && !x.of && x.kind));   // a root: the preview's state, else a page cell's value (state is start's before the preview runs)
const stepOf = (sh, st) => sh?.kind === 'cell' && ((sh.fields || []).find(f => f[0] === st)?.[1] || (/^\d+$/.test(st) && +st >= 1 && sh.part) || null);
const cellOf = t => { for (let i = t.length; ;) { i = i > 0 ? t.lastIndexOf('\n', i - 1) : -1; if (i < 0) return t; if (/\S/.test(t[i + 1] || '')) return t.slice(i + 1) } };   // from the start of the top-level cell the text ends in
function suggest(ta, n = {}) {
  const at = ta.selectionStart, before = ta.value.slice(0, at), word = before.match(/[^\s[\]():,|"~{}]*$/)[0], from = at - word.length, none = { word, from, list: [] };
  const line = before.slice(before.lastIndexOf('\n') + 1), inText = (line.match(/"/g) || []).length % 2 && line.lastIndexOf('{') <= line.lastIndexOf('}');   // in a text, outside its { }
  if (/^-?\d/.test(word) || inText || at !== ta.selectionEnd) return none;
  const cell = cellOf(before), mine = /^(?:draw|update) :\s*\[?\s*([^\s|,\]]+)/.exec(cell)?.[1];   // the top-level cell the caret is in, up to it; in draw and update, the first input is the state
  let shape = null; for (const st of (/(?:[^\s[\]():,|"~{}]+ )+$/.exec(line.slice(0, line.length - word.length))?.[0] ?? '').trim().split(' ').filter(Boolean)) shape = stepOf(shape, st) || shapeOf(st === mine ? 'state' : st, n);   // the value the word is asked of: the steps before it, one space apart
  if (!word && !shape) return none;
  const words = n.words || [], q = word.toLowerCase(), all = [];
  const add = (x, kind, tier) => { const f = q ? fuzzy(q, x.w.toLowerCase()) : 1; if (f >= 0 && x.w !== word) all.push({ ...x, kind, f, tier }) };
  for (const x of SNIPPETS) if (x.w === word) all.push({ ...x, kind: 'snippet', f: 1000, tier: 4 });   // once its word is typed whole: first, so Tab takes it
  if (shape) { for (const [w, sh] of shape.fields || []) add({ w, hint: sh.s }, 'field', 3); for (const x of words) if (x.of && x.of === shape.kind) add(x, 'library word', 0) }
  else { const own = new Set();
    for (const m of cell.matchAll(/([^\s[\]():,|"~{}#][^\s[\]():,|"~{}]*)\s*:(?!=)/g)) own.add(m[1]);
    for (const m of cell.matchAll(/(?:^|\[)([^[\]|\n"]*)\|/gm)) for (const [w] of m[1].matchAll(NAME)) own.add(w);
    for (const w of own) if (!/^-?\d/.test(w)) add(words.find(x => x.w === w && !x.of) || { w, hint: '' }, 'name', 3);
    for (const x of words) if (!x.of && x.from === undefined) add(x, 'page word', 2); else add(x, 'library word', x.of ? 0 : 1) }
  const count = n.uses || new Map(), seen = new Set();
  for (const x of all) x.score = (x.f >= 1000 ? 1000 : x.f * 4) + x.tier * 100 + Math.min(count.get(x.w) || 0, 20) * 3 + (picks.has(x.w) ? 60 : 0) - x.w.length / 100;
  return { word, from, list: all.sort((a, b) => b.score - a.score).filter(x => !seen.has(x.w) && seen.add(x.w)).slice(0, 12) };
}
// a suggestion's letters, those typed lit
const lit = (w, q) => { let at = 0, h = ''; q = q.toLowerCase(); for (const c of w) { if (at < q.length && c.toLowerCase() === q[at]) { h += `<u>${esc(c)}</u>`; at++ } else h += esc(c) } return h };
function hints(el) {   // at a desk, just under the caret: up to eight, the one chosen with its card (what it is, a line about it, its example)
  if (matchMedia('(pointer: coarse)').matches) return; const t0 = performance.now(), ta = el.querySelector('textarea'), got = suggest(ta, el._n), h = el.querySelector('.code-hints'), key = got.from + ' ' + got.word;
  const was = el._got; el._got = got; got.key = key; got.sel = was?.key === key ? Math.min(was.sel, got.list.length - 1) : 0; got.moved = was?.key === key && was.moved;
  if (el._shut === key || document.activeElement !== ta) { got.list = []; h.innerHTML = ''; return }
  const before = ta.value.slice(0, ta.selectionStart), k = before.split('\n').length; h.style.top = `calc(${k} * var(--lh) + 8px)`; h.style.left = `calc(${got.from - before.lastIndexOf('\n') - 1}ch + 4px)`;
  const x = got.list[got.sel], about = x && (x.kind === 'library word' ? x.about || x.hint : x.hint ? (x.kind === 'name' || x.kind === 'snippet' ? x.hint : `now ${x.hint}`) : ''), example = x?.kind === 'library word' && x.about && x.hint;
  h.innerHTML = !x ? '' : got.list.slice(0, 8).map((x, i) => `<button data-i="${i}" data-kind="${x.kind}"${i === got.sel ? ' class="on"' : ''}><b>${lit(x.w, got.word)}</b> <span>${esc(dmy(x.hint || ''))}</span></button>`).join('')
    + `<div class="card"><b>${esc(x.of ? `${x.of} ${x.w}` : x.w)}</b> <small>${x.kind}${x.of ? ` of a ${x.of}` : ''}</small>${about ? `<p>${esc(dmy(about))}</p>` : ''}${example ? `<code>${esc(example)}</code>` : ''}</div>`;
  document.body.dataset.hint = (performance.now() - t0).toFixed(2);   // how long it took to show, ms (the suite holds it under 2), before the frame lays it out
  const wrapAt = x && el._n.wrap ? [k - 1, got.from - before.lastIndexOf('\n') - 1] : null;
  if (x) requestAnimationFrame(() => { const spot = wrapAt && charBox(el, ...wrapAt); if (spot) { h.style.top = `calc(${spot.top}px + var(--lh))`; h.style.left = `calc(${spot.left}px + 0px)` }
    const r = h.getBoundingClientRect(), box = el.querySelector('.code-scroll').getBoundingClientRect(), strip = el.querySelector('.code-errs').getBoundingClientRect(), over = r.right - box.right + 8; if (over > 0) h.style.left = `calc(${h.style.left.slice(5, -1)} - ${over}px)`;
    const lh = (r.top - box.top - 8) / k; if (r.bottom > Math.min(innerHeight, box.bottom, strip.height ? strip.top : innerHeight) && r.top - lh - r.height > Math.max(0, box.top)) h.style.top = spot ? `${spot.top - 2 - r.height}px` : `calc(${k - 1} * var(--lh) + 6px - ${r.height}px)` });   // kept inside the code's edge, and put over the line where there's no room under it; read in the frame's own layout (none forced)
}
// ---- on a touch screen, a row on the keyboard: Sprout's symbols, an indent, the names in scope that fit the word being
// typed, and above them the first name's example, else the caret's line's mistake (with its fix), else its value
const KEYS = [':', ':=', '[', ']', '(', ')', '..', '|', '"', '{', '}', 'Tab'];
let keybar = null;
function bar(ta) {
  if (!matchMedia('(pointer: coarse)').matches) return;
  if (!keybar) { keybar = document.createElement('div'); keybar.className = 'keybar'; document.body.appendChild(keybar);
    keybar.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b || !keybar._ta) return; e.preventDefault(); const t = keybar._ta;
      if (b.dataset.put !== undefined) return fix(t.closest('.v-code-edit'), b.dataset);
      if (b.dataset.i !== undefined) return take(t, keybar._got, keybar._got.list[+b.dataset.i]);
      const put = b.dataset.k === 'Tab' ? '  ' : b.dataset.k; t.setRangeText(put, t.selectionStart, t.selectionEnd, 'end'); t.dispatchEvent(new Event('input')) });
    const place = () => { const v = visualViewport; keybar.style.bottom = Math.max(0, innerHeight - v.height - v.offsetTop) + 'px' };
    visualViewport?.addEventListener('resize', place); visualViewport?.addEventListener('scroll', place); keybar._place = place;
    document.addEventListener('selectionchange', () => { if (keybar._ta && document.activeElement === keybar._ta) bar(keybar._ta) }) }
  const shut = keybar.hidden || !keybar._ta; keybar._ta = ta; keybar.hidden = !ta; if (!ta) return; if (shut) keybar._place?.();   // placed as it opens (the keyboard's own moves place it after): asking where on every keystroke made the page lay itself out in the key's own turn
  const el = ta.closest('.v-code-edit'), got = keybar._got = suggest(ta, el?._n), list = got.list, line = (el?._n?.line || 1) + ta.value.slice(0, ta.selectionStart).split('\n').length - 1;
  const errs = el?._n ? errsOf(el._n) : [], e = errs.find(e => e.line === line) || errs[0], sp = !list[0] && e && spotOf(e.message, ta.value.split('\n')[e.line - (el._n.line || 1)] ?? '');
  const said = list[0] ? `${list[0].w}, ${list[0].kind}: ${list[0].about || list[0].hint || ''}` : e ? `line ${e.line}: ${e.seen ? `${e.seen}; ${e.why}` : e.got !== undefined ? `expected ${e.expected}, got ${e.got}` : e.message}` : (v => v === undefined ? '' : `line ${line}: ${v}`)(new Map(el?._n?.values || []).get(line));
  const fixer = sp?.put ? `<button class="fix" data-line="${e.line}" data-at="${sp.at}" data-end="${sp.end}" data-put="${esc(sp.put)}">Use ${esc(sp.put)}</button>` : '';
  const keys = el?._n?.keys || KEYS;   // a page's own row of keys (the IDE's), else Sprout's symbols
  const rowHTML = `<div class="said"><div class="hint${!list[0] && e ? ' bad' : ''}">${esc(dmy(said))}</div>${fixer}</div><div class="chips">${list.map((x, i) => `<button data-i="${i}" data-kind="${x.kind.split(' ')[0]}">${esc(x.w)}</button>`).join('')}</div><div class="keys">${keys.map(k => `<button data-k="${esc(k)}">${k === 'Tab' ? 'indent' : esc(k)}</button>`).join('')}</div>`;
  if (keybar._h !== rowHTML) keybar.innerHTML = keybar._h = rowHTML;   // drawn again only when it says something else (a key held, a word typed on: most keystrokes change nothing in it)
}

// ---- the date at the top of a page, the one way into the past (decision 144; the owner, 18DEC2026: "Why is today April?
// Date picker needed too" and "The fucking when button is still annoying and lame"): tapping "today 19APR2027" (or Enter
// on it) opens the phone's or the browser's own calendar, from the log's first day to today; the day picked goes to the
// time machine (decision 94), which clamps it, and the app shows as it was then. Where there's no calendar to open, the same
// box shows in place to type a day into (DDMMMYYYY). Only the calendar is the browser's: dates still show as DDMMMYYYY
let asOf = null;   // the log's first day, the day looked back to and today, from the worker's last view
const openPicker = anchor => { if (asOf && !isWall()) Menu.askDate(anchor?.isConnected && anchor.closest?.('#app') ? anchor : root.querySelector('.v-label.today'), { min: asOf.first, max: asOf.today, value: asOf.back }, lookBack) };
const lookBack = day => send({ host: 'time', event: { on: 'back', text: day } });   // the time machine clamps it: before the log's first day is its first day, today or later is now
addEventListener('click', e => { const t = e.target.closest?.('#app .v-label.today'); if (t) openPicker(t) });
addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('#app .v-label.today')) { e.preventDefault(); openPicker(e.target) } });
// looking back, the slim line sticks under the frame's bar and the app's own bars stick under it (tab.css): its height, kept
const asofSeen = new ResizeObserver(() => de.style.setProperty('--asofh', (asofAt?.offsetHeight || 0) + 'px')); let asofAt = null;
function asofLine() { const at = root.querySelector(':scope > .v-column > .v-frame.timebar:first-child'); if (at === asofAt) return;
  asofSeen.disconnect(); asofAt = at; if (at) asofSeen.observe(at); else de.style.setProperty('--asofh', '0px') }

// ---- the right-click menu (decision 144), on every app with no menu code in any: what's under the pointer is read from
// the views. A part naming a record (data-id: a board's card, a month's item, a Gantt's bar, a grid's row);
// a link to a record (?show=: the home's lines, Find's results) or to a page; an id in prose; else, up
// from the pointer through a record's own box (a row, a box, a card, a line), the first that names exactly one id by its
// controls' events. A level naming two or more, or a page's plain column, is empty space: never a wrong record
const RECORD_BOX = '.v-row, .v-column.box, .v-column.swipe, .v-column.field, li, tr';
function idsIn(p) {
  const ids = new Set(), add = v => typeof v === 'string' && v && ids.add(v);
  for (const x of [p, ...p.querySelectorAll('button, input, select, textarea, a[href], [data-id], .v-column.swipe')]) {
    add(x.dataset?.id); if (x._on && typeof x._on === 'object') add(x._on.id); if (x._n?.tap) add(x._n.tap.id);
    if (x.tagName === 'A') try { add(new URL(x.href).searchParams.get('show')) } catch (e) {} }
  return ids;
}
const boxed = q => q && q !== root && root.contains(q) && (q.matches(RECORD_BOX) || !!q.parentElement?.closest('.v-column.box, .v-column.swipe'));   // the walk goes up through a record's own box, never past a page's plain column
function targetOf(el,e) {
  if (startupStopped || !root || isWall() || document.body.dataset.mode === 'edit' || !+document.body.dataset.views || root.querySelector(':scope > .snap, :scope > .opening')) return null;   // off in the wall view, in Edit, and until the first live view
  const inFinder = finder && !finder.hidden && finder.contains(el), inPage = !!el.closest('.page') && !el.closest('.top, #side, footer, nav');
  if (!root.contains(el) && !inFinder && !inPage) return null;   // the bar, the side menu, the footer: the browser's own
  if(el._siteXrayTarget) return {el,xray:el._siteXrayTarget(e)};
  const formula = self.appName==='wbs' && !asOf?.back && el._n?.formula;
  if(formula?.kind==='wbs-rollup' && typeof formula.project==='string' && Number.isFinite(formula.value)) return {el,formula};
  const d = el.closest('[data-id]:not(.lib-words *, .lib-head *, .lib-card)'); if (d) return { el: d, id: d.dataset.id, title: d.title || '' };
  const link = Menu.linkTarget(el); if (link) return link;
  const c = el.closest('.cite'), on = c && c.closest('.v-para')?._n?.links?.[+c.dataset.k]?.[1]; if (on?.id) return { el: c, id: String(on.id) };
  if (root.contains(el)) for (let p = el; p && p !== root; p = p.parentElement) { const ids = idsIn(p); if (ids.size === 1) return { el: p, id: [...ids][0] }; if (ids.size > 1 || !boxed(p.parentElement)) break }
  return inFinder ? null : { el: root, empty: true };
}
let menuAt = null, then = null;   // the record whose menu is waiting for the worker; what to focus once the next view is drawn
const cap = w => w ? w[0].toUpperCase() + w.slice(1) : w;
const boxFor = hint => [...root.querySelectorAll('input, textarea')].find(x => x.getAttribute('aria-label') === hint && x.getClientRects().length);
const focusOn = el => { if (el) { el.scrollIntoView({ block: 'center' }); el.focus({ preventScroll: true }) } };
const addButton = () => [...root.querySelectorAll('button')].find(b => b._on?.on === 'open' && (b._on.is === 'add' || (b._on.is === '' && b.classList.contains('on') && b.textContent === 'Add')) && b.getClientRects().length);
const formAfter = b => b?.closest('.v-row')?.nextElementSibling?.querySelector('input, textarea');
function showFormulaError(el){const notice=document.querySelector('#notes');if(notice)notice.textContent='Could not open the formula preview. Try again from the calculated number.';if(el?.isConnected)el.focus()}
function nativeSproutRows(t,r){
  if(!r?.project||!r.kind||!root?.contains(t.el))return [];
  const tr=t.el.closest('tr[data-id]'),table=tr?.closest('table');
  if(table){
    const all=[...table.querySelectorAll('tbody tr[data-id]')],selected=all.filter(x=>x.querySelector('td.in,td.sel'));
    const ids=xs=>[...new Set(xs.map(x=>x.dataset.id).filter(Boolean))];
    const result=[];
    if(selected.length>1)result.push(Menu.sproutTableItem({kind:r.kind,project:r.project,ids:ids(selected),label:'Selected rows'}));
    if(all.length>1)result.push(Menu.sproutTableItem({kind:r.kind,project:r.project,ids:ids(all),label:'Displayed table'}));
    return result;
  }
  // Native register list, field log and board: exact IDs from visible record
  // row controls, never unrelated IDs from nested document or edit fields.
  const box=t.el.closest('.v-row.calm,.trace-row,.pulse-report-tile,.b-card');
  if(!box)return [];
  const rows=[...box.parentElement.children].filter(x=>x.matches('.v-row.calm,.trace-row,.pulse-report-tile,.b-card'));
  const ids=rows.map(x=>[...idsIn(x)]).filter(xs=>xs.length===1).map(xs=>xs[0]);
  if(ids.length!==rows.length||ids.length<2)return [];
  return [Menu.sproutTableItem({kind:r.kind,project:r.project,ids:[...new Set(ids)],label:'Displayed records'})];
}
function itemsFor(t, fill) {
  if(t.formula) return {head:{id:'SCOPE',title:'WBS budget roll-up'},groups:[[{text:'Open formula in Sprout',focus:false,
    act:()=>import('./living-formula.js').then(m=>m.openFormula(t.formula,t.el)).catch(()=>showFormulaError(t.el))}]]};
  if(t.xray){
    const x=t.xray, element=x.type==='element'&&x.id, enc=encodeURIComponent;
    return {head:{id:'SITE',title:x.label||'Map selection'},groups:[[
      {text:'Linked project information',focus:false,act:()=>openXray(x,t.el)},
      element&&x.model==='harbour-island'&&{text:'Model coordination',href:`/2/apps/model-federation.html?project=${enc(x.project||'harbour-island')}&object=${enc(x.id)}`},
      element&&x.model==='harbour-island'&&{text:'System turnover',href:`/2/apps/turnover-systems.html?project=${enc(x.project||'harbour-island')}&object=${enc(x.id)}`},
      element&&x.model==='harbour-island'&&{text:'Design impact',href:`/2/apps/design-impact.html?project=${enc(x.project||'harbour-island')}&model=${enc(x.model)}&object=${enc(x.id)}`},
      element&&x.model==='harbour-island'&&/^hi-tower-t[1-5](?:$|-)/.test(x.id)&&{text:'Move tower',href:`/2/apps/site-placement.html?project=${enc(x.project||'harbour-island')}&model=${enc(x.model)}&object=${enc(x.id)}`},
      element&&x.model&&{text:'Inspect & measure',href:`/2/apps/site-inspect.html?project=${enc(x.project||'')}&model=${enc(x.model)}&object=${enc(x.id)}`},
      element&&{text:'Copy element link',copy:new URL(canonicalHref(`/2/apps/site.html?show=${enc(x.id)}`),location.origin).href}
    ]]};
  }
  const past = !!asOf?.back, asOfItem = { text: 'As of…', act: from => openPicker(from), focus: false }, now = past && { text: 'Back to today', act: () => send({ host: 'time', event: { on: 'now' } }) };
  if (t.empty) { const add = addButton();
    return { groups: [[{ text: 'Find', key: MAC ? '⌘K' : 'Ctrl K', act: () => switcher(true), focus: false }, add && { text: 'New', focus: false, act: () => { const b = addButton(); if (b?.classList.contains('on')) return focusOn(formAfter(b)); then = () => focusOn(formAfter(addButton())); b?.click() } }],
      [asOfItem, now], [{ text: 'Copy page link', copy: location.href }]] } }
  if (!t.id) return Menu.linkItems(t);
  const id = t.id, n = (menuAt?.n ?? 0) + 1;
  const groups = r => { const go = r?.go || t.link || '', open = r?.show ? { text: 'Open', act: () => send(eventFor(t.el, { on: 'show', id })) } : go ? { text: 'Open', href: go } : !r && { text: 'Open', off: true };
    const steps = past ? [{ note: 'Looking back: nothing changes here' }] : !r?.steps ? [{ note: 'Finding what you can do…', wait: true }] : stepItems(r, n);
    return [[open, Menu.deskOnly() && go && { text: 'Open in a new tab', href: go, tab: true }], steps,
      [Menu.relatedItems(r?{kind:r.kind,id,project:r.project,type:r.type}:{}),Menu.groupItems('Linked model elements',r?.modelLinks||[]), r?.history?.length && { text: 'History', kids: [...r.history.map(h => ({ note: h })), r.historyGo && go && { text: 'Open history', href: go }] }],
      [!past && r?.kind && Menu.coreEditorItem({id,kind:r.kind,project:r.project}),!past && r?.kind && r?.project && Menu.advancedItems([Menu.sproutItem({id,kind:r.kind,project:r.project,native:true}),...nativeSproutRows(t,r),r?.fourDGo&&{text:'Earlier 4D relationship study',href:r.fourDGo},Menu.creatorLink(id,r.kind,r.project)&&{text:'Build view with blocks',href:Menu.creatorLink(id,r.kind,r.project)}])], [go && { text: 'Copy link', copy: go }, { text: 'Copy id', copy: id }], [asOfItem, now]] };
  menuAt = { n, id, fill, groups, t }; worker.postMessage({ menu: { n, id } });
  return { head: { id, title: t.title && t.title !== id ? t.title : '' }, groups: groups(null), ready: false };
}
function stepItems(r, n) {   // its next steps, in its app's own words: those behind a choice under it (Send to ▸), those needing words open it at the box (Answer…)
  const out = [], under = new Map();
  for (const s of r.steps || []) { const it = { text: s.answer ? `${s.text}…` : s.text, focus: false, act: () => { if (s.answer && !s.opens) return focusOn(boxFor(s.hint)); if (s.answer) then = () => focusOn(boxFor(s.hint)); send({ host: 'menu', n, id: r.id, k: s.k, text: s.text }) } };
    if (!s.group) { out.push(it); continue } if (!under.has(s.group)) { const g = { text: s.group === 'send' ? 'Send to' : cap(s.group), kids: [] }; under.set(s.group, g); out.push(g) } under.get(s.group).kids.push(it) }
  return out.length || !r.cut ? out : [{ note: 'Too slow to work out what you can do with it here: open it' }];   // none: no group, no line saying so
}
function menuAnswered(r) {   // the worker answers twice: the record (its title, links, 4D, history), then its next steps
  if (!menuAt || r.n !== menuAt.n) return; const { fill, groups } = menuAt;
  if (r.missing) return fill({ ...itemsFor({ el: root, empty: true }), ready: true });   // not a record after all: the page's own few
  const got = menuAt.r = { ...menuAt.r, ...r };
  fill({ head: { id: got.id, title: got.title }, groups: groups(got), ready: !!got.steps });
}

// ---- the quick switcher (Slack's), on every page: Ctrl-K or ⌘-K, or Find at the top (a phone's); the worker finds what's
// typed and the view word switcher draws it here, over the page; Enter opens the first found, arrow keys move, Escape closes
let finder = null, finderBody = null, finderReturn = null, finderNeedsFocus = false;
const findTools=(workspace=activeWorkspace(),visible=readVisibility(workspace))=>visibleToolRows(workspace,visible);
function switcher(open) {
  if(startupStopped&&open)return;
  if (!finder) {
    finder = Object.assign(document.createElement('dialog'), { className: 'finder', hidden: true });
    finder.setAttribute('aria-labelledby','taskiap-find-title');
    const panel = Object.assign(document.createElement('section'), { className:'finder-panel' });
    const head = Object.assign(document.createElement('header'), { className:'finder-head' });
    const heading = Object.assign(document.createElement('h2'), { id:'taskiap-find-title', textContent:'Find' });
    const close = Object.assign(document.createElement('button'), { type:'button', className:'finder-close', textContent:'Close' });
    finderBody = Object.assign(document.createElement('div'), { className:'finder-body' });
    const status = Object.assign(document.createElement('p'),{ className:'finder-wait',textContent:'Opening project search…' });status.setAttribute('role','status');finderBody.append(status);
    close.onclick=()=>switcher(false);head.append(heading,close);panel.append(head,finderBody);finder.append(panel);document.body.append(finder);
    finder.addEventListener('cancel',e=>{e.preventDefault();switcher(false)});
    finder.addEventListener('click', e => { if (e.target === finder) switcher(false);const a=e.target.closest('a[href]');if(a&&new URL(a.href,location.href).hash==='#project-commands'){e.preventDefault();const text=finder.querySelector('input')?.value||'';switcher(false);import('./hal-bar.js').then(()=>dispatchEvent(new CustomEvent('taskiap:command-draft',{detail:{text}})))}} );
    finder.addEventListener('keydown', e => { const ls = [...finder.querySelectorAll('a[href]')], k = ls.indexOf(document.activeElement);
      if (e.isComposing)return;
      if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); ls[0]?.click() }
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const box=finder.querySelector('input');if(!ls.length){box?.focus();return}const to = e.key === 'ArrowDown' ? k + 1 : k - 1; (to < 0 ? box : ls[Math.min(to, ls.length - 1)])?.focus() } });
  }
  const button=document.querySelector('#find');
  if (!open) {
    if (finder.open){finder.close();const restore=finderReturn;finderReturn=null;if(restore?.isConnected&&restore.getClientRects().length)restore.focus({preventScroll:true});else button?.focus({preventScroll:true})}
    finder.hidden=true;finderNeedsFocus=false;document.body.dataset.finding='';button?.setAttribute('aria-expanded','false');return;
  }
  if(finder.open)return;
  finderReturn=document.activeElement;finder.hidden=false;finder.showModal();document.body.dataset.finding='1';button?.setAttribute('aria-expanded','true');
  const box=finderBody.querySelector('input');finderNeedsFocus=!box;if(box){box.value='';box.focus()}else finder.querySelector('.finder-close').focus();
  finderQuery='';worker?.postMessage({find:'',workingTools:findTools()});
}
function found(v,status,query) { if (!v||query!==undefined&&query!==finderQuery) return; if(!finder)switcher(false);finderBody.querySelector('.finder-wait')?.remove();const el=patch(finderBody.firstElementChild,v);if(!el.parentNode)finderBody.appendChild(el);pageActs(el);el.querySelector('.finder-result-info')?.remove();if(status){const info=document.createElement('div');info.className='finder-result-info';const count=document.createElement('span');count.setAttribute('role','status');count.textContent=status;const clear=document.createElement('button');clear.className='v-button';clear.type='button';clear.textContent='Clear';clear.hidden=!finderQuery;clear.onclick=()=>{const input=el.querySelector('input');if(input){input.value='';input.focus()}send({switch:'find',text:''})};info.append(count,clear);el.querySelector('input')?.after(info)}if(finder.open&&finderNeedsFocus){const box=finderBody.querySelector('input');if(box){finderNeedsFocus=false;box.focus()}} }
function pageActs(box) {   // under what's found, this page's own actions as they match what's typed: the right-click menu's page items (New, As of…, Back to today) and light or dark
  box.querySelector('.page-acts')?.remove();
  const q = (box.querySelector('input')?.value || '').trim().toLowerCase(), theme = document.querySelector('#theme'); if (/^[/?]/.test(q)) return;
  const acts = [...itemsFor({ empty: true }).groups.flat().filter(x => x?.act && x.text !== 'Find'), theme && { text: theme.title || 'Light or dark', act: () => theme.click() }]
    .filter(x => x && (!q || x.text.toLowerCase().includes(q))); if (!acts.length) return;
  const g = Object.assign(document.createElement('div'), { className: 'page-acts' });
  for (const x of acts) { const a = Object.assign(document.createElement('a'), { href: '#', className: 'v-row found', innerHTML: `<span class="v-chip">page</span><span class="v-label">${esc(x.text)}</span>` });
    a.onclick = e => { e.preventDefault(); switcher(false); x.act(document.querySelector('#find')) }; g.append(a) }
  box.append(g);
}

// ---- the wall view (decision 115; app.html sets data-view): a clock beside the page's today (the demonstration's day,
// the time now, as the host's at-now), the page moved a few px each hour against burn-in, the arrow keys moving the focus
// to the nearest thing in that direction (Enter opens it)
const de = document.documentElement, isWall = () => de.dataset.view === 'wall', two = n => String(n).padStart(2, '0');
function wallView() {
  const tick = () => { const d = new Date(), h = d.getHours(); de.style.setProperty('--clock', `" ${two(h)}:${two(d.getMinutes())}"`); de.style.setProperty('--shift', `${h % 4 > 1 ? 4 : 0}px ${h % 2 ? 4 : 0}px`) };
  tick(); setInterval(tick, 10000);
  const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  addEventListener('keydown', e => { const d = ARROWS[e.key]; if (!isWall() || !d || e.target.closest?.('input, textarea, select')) return;
    const items = [...root.querySelectorAll('a[href], button')].filter(x => x.getClientRects().length && !x.disabled), here = document.activeElement, mid = x => { const b = x.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2] };
    e.preventDefault(); if (!items.includes(here)) return items[0]?.focus();
    const [ax, ay] = mid(here); let best = null, least = Infinity;
    for (const x of items) { const [bx, by] = mid(x), along = (bx - ax) * d[0] + (by - ay) * d[1], across = Math.abs((bx - ax) * d[1]) + Math.abs((by - ay) * d[0]);
      if (x !== here && along > 0 && along + 2 * across < least) { least = along + 2 * across; best = x } }
    best?.focus() });
  // on a phone held landscape (its screen mirrored to a TV, say): Wall view, and Leave wall view in it, quiet in a corner and gone
  // after a few seconds with no touch; the choice kept on the device (app.html reads it); the screen kept awake while it's on
  const wall = self.homeWall; if (!wall) return;
  const toggle = Object.assign(document.createElement('button'), { className: 'v-button wallswitch', type: 'button' }); document.body.append(toggle);
  let lock = null, quiet = 0;
  const awake = () => { if (isWall() && !lock && document.visibilityState === 'visible') navigator.wakeLock?.request('screen').then(l => { lock = l; l.addEventListener('release', () => { lock = null }) }, () => {}) };
  const shown = () => { toggle.textContent = isWall() ? 'Leave wall view' : 'Wall view'; toggle.dataset.quiet = ''; clearTimeout(quiet); if (isWall()) quiet = setTimeout(() => { toggle.dataset.quiet = '1' }, 4000);
    if (isWall()) awake(); else { lock?.release().catch(() => {}); lock = null } };
  toggle.onclick = () => { const on = !isWall(); try { localStorage.setItem('taskiap.home.wall', on ? '1' : '0') } catch (e) {}
    if (!on && wall.forced) { wall.forced = false; const u = new URL(location.href); u.searchParams.delete('view'); history.replaceState(history.state, '', u) }
    wall.set() };
  new MutationObserver(shown).observe(de, { attributes: true, attributeFilter: ['data-view'] });
  for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { if (isWall()) shown() }, true);
  document.addEventListener('visibilitychange', awake); shown();
}

// Edit (an app's shell): the editor over the app, its page in place; Done back to the app, as saved (the worker keeps the rest as a draft)
export function mode(m) { if(startupStopped||!worker)return; document.body.dataset.mode = m; if (m === 'browse') document.body.dataset.unsaved = ''; document.body.dataset.idle = ''; worker.postMessage({ mode: m }) }
export function start(boot, place = document.querySelector('#app')) {
  root = place; const workspace=activeWorkspace();const visibleScreens=readVisibility(workspace);const workingTools=findTools(workspace,visibleScreens);
  if(workspace===TRAIL){self.earlyWorker?.terminate();self.earlyWorker=null;root.querySelector(':scope > .snap')?.remove();location.replace(trailHome);return;}
  if(workspace===MINING){
    if(self.earlyWorker&&self.earlyWorkerWorkspace!==MINING){self.earlyWorker.terminate();self.earlyWorker=null}
    root.querySelector(':scope > .snap')?.remove();
    if(!miningNative.has(boot.app)){if(boot.app==='home'){location.replace(miningHome);return}if(boot.app==='site'){location.replace('/2/apps/site-inspect.html?project='+MINING+'&model='+MINING);return}
      root.textContent='This demonstration is not available in the Boreal Ridge portfolio.';const a=document.createElement('a');a.href=miningHome;a.textContent='Return to project';root.append(' ',a);return}
  }
  if (boot.app === 'home') wallView();
  // A published SITE snapshot already contains the demonstration model. Warm its
  // isolated renderer in parallel with SQLite, not after the first project turn.
  // It's visibly a demonstration preview. Project links and messages wait for model confirmation.
  const snapshot = boot.app === 'site' && !boot.show && !new URLSearchParams(location.search).has('project') && root.querySelector(':scope > .snap');
  const earlyStage = snapshot && snapshot.querySelector('.v-four-d');
  if (earlyStage) {
    earlyStage._n = { model:'harbour-island',project:'harbour-island',day:'2027-04-19',chosen:'' };
    snapshot.querySelector('.snapnote').textContent = 'Demonstration preview · opening project';
    fourD(earlyStage, true);
  }
  function hydrateSnapshot(n) {
    if (!earlyStage || !snapshot?.isConnected) return false;
    const model = v => v?.tag === 'four-d' ? v : (v?.$ || []).map(model).find(Boolean);
    if (model(n)?.model !== 'harbour-island') return false;
    // Keep the iframe in the same document position (moving it reloads WebGL).
    // Hydrate only renderer-owned view nodes, not their internal HTML.
    const hydrate = el => {
      const tag = [...el.classList].find(c => c.startsWith('v-') && TAGS[c.slice(2)])?.slice(2);
      if (!tag) return;
      el._tag = tag; el.removeAttribute('disabled'); make(el,tag);
      if (tag === 'site-xr') el.replaceChildren(); // replace the disabled prerender stub, not the actual XR mount
      if (['column','row','split','frame','link','dash'].includes(tag)) [...el.children].forEach(hydrate);
    };
    hydrate(snapshot.firstElementChild);
    snapshot.querySelector('.snapnote')?.remove();
    snapshot.className = 'site-early-root'; root = snapshot;
    return true;
  }
  Menu.attach({ targetOf, itemsFor, off: () => ['editor', 'ide'].includes(boot.app) || document.body.dataset.mode === 'edit' || isWall() });
  addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && !e.altKey && !e.shiftKey) { e.preventDefault(); switcher(!!finder?.hidden || !finder) } });
  addEventListener('keydown', e => { const k = !e.defaultPrevented && !e.isComposing && keyOf(e), b = k && [...root.querySelectorAll('[data-key]')].find(b => b.dataset.key === k && b.getClientRects().length);   // a button's key, if it's on screen
    if (b) { e.preventDefault(); b.click() } });
  const top = document.querySelector('.top'); if (top) { const findButton=Object.assign(document.createElement('button'), { id: 'find', className: 'v-button', type:'button', textContent: 'Find', title: 'Find an app, a record or a person (Ctrl-K or ⌘-K)', onclick: () => switcher(true) });findButton.setAttribute('aria-haspopup','dialog');findButton.setAttribute('aria-expanded','false');findButton.setAttribute('aria-keyshortcuts','Control+K Meta+K');top.insertBefore(findButton, top.querySelector('#edit')) }
  addEventListener('beforeunload', e => { if (document.body.dataset.unsaved === '1') { e.preventDefault(); e.returnValue = '' } });
  let dismissedDemo=null,storageState={};
  const recovery=startupRecovery({place,body:document.body,workspace,reload:()=>location.reload(),dispose:el=>{if(boot.app==='site')disposeSiteTree(el)},stop:()=>{
    startupStopped=true; waiting=false;held=[];worker?.terminate();worker=null;
    if(finder)switcher(false);Menu.gone();
    for(const key of ['find','edit']){const b=document.getElementById(key);if(b)b.disabled=true;}
  }});
  try { worker = self.earlyWorker ?? new Worker(workerURL('./worker.js', import.meta.url,workspace), { type: 'module' }); self.earlyWorker = null; }
  catch(e){recovery.fail('The project worker could not load.');return;}
  addEventListener('taskiap:hal-thread', ({ detail }) => {if(!startupStopped)worker.postMessage({ halThread: detail });});
  worker.addEventListener('error',()=>{if(recovery.opening)recovery.fail('The project worker could not load.');});
  worker.addEventListener('messageerror',()=>{if(recovery.opening)recovery.fail('The project worker could not respond.');});
  worker.onmessage = ({ data }) => {
    if(!recovery.receive(data))return;
    if (data.halThread) return void dispatchEvent(new CustomEvent('taskiap:hal-thread-result', { detail:data.halThread }));
    if (data.broken) console.error(data.broken);
    if ('found' in data) return found(data.found,data.foundStatus,data.findQuery);
    if (data.menu) return menuAnswered(data.menu);
    if (data.projects) { stale = data.stale || false; return void dispatchEvent(new CustomEvent('projects', { detail: data })) }
    if ('asOf' in data) asOf = data.asOf;   // the calendar's ends and the day looked back to
    if (data.stages) document.body.dataset.stages = JSON.stringify(data.stages);
    if (data.view && !finder) { switcher(false); worker.postMessage({ find: '' }) }
    if (data.view && root.querySelector(':scope > .opening, :scope > .snap') && !hydrateSnapshot(data.view)) root.textContent = '';   // the bars shown while it started (app.html), or the page as built (tools/prerender), kept until this first live view
    if (data.view) { const t0 = performance.now(); last = patch(root.firstElementChild, data.view); if (!root.firstElementChild) root.appendChild(last); asofLine(); Menu.gone(); document.body.dataset.drawn = Math.round(performance.now() - t0) }   // the view patched in, ms
    const notes = document.querySelector('#notes'); if (notes) notes.innerHTML = (data.notes || []).map(m => `<p>${esc(m)}</p>`).join('');
    const banner=document.querySelector('#banner');
    if(banner){
      const seen=()=>{if(dismissedDemo===String(stale))return true;try{return localStorage.getItem('taskiap.new-demo-seen')===String(stale)}catch{return false}};
      for(const key of ['where','why','migrationWarning'])if(key in data)storageState[key]=data[key];
      const notice=storageNotice(storageState,stale,seen());
      banner.hidden=notice.kind==='none';banner.classList.toggle('plain',notice.kind==='update');banner.title=notice.title;
      if(notice.kind!=='none'&&(banner.dataset.notice!==notice.kind||banner.dataset.noticeText!==notice.text)){
        banner.dataset.notice=notice.kind;banner.dataset.noticeText=notice.text;banner.textContent=notice.text;
        banner.setAttribute('role','status');
        if(notice.kind==='update'){
          const dismiss=Object.assign(document.createElement('button'),{type:'button',className:'shut',textContent:'Dismiss'});
          dismiss.setAttribute('aria-label','Dismiss new example data notice');
          dismiss.onclick=()=>{dismissedDemo=String(stale);try{localStorage.setItem('taskiap.new-demo-seen',dismissedDemo)}catch{}banner.hidden=true};
          banner.append(document.createTextNode(' '),dismiss);
        }
      }
    }
    document.body.dataset.running = data.running ? `${data.running.name} ${data.running.version}` : '';
    document.body.dataset.views = (+document.body.dataset.views || 0) + 1; if (data.ms !== undefined) document.body.dataset.ms = Math.round(data.ms);
    recovery.complete(data);
    if (data.busy||recovery.opening) return;   // a turn paused part way (the page's opening too): its end is still to come, so what's sent meanwhile isn't answered by this view
    if (then) { const f = then; then = null; requestAnimationFrame(f) }   // what the menu asked to focus, now it's drawn (an Answer box, a New form)
    waiting = false; if (held.length) send(held.shift()); else if (!resting) { document.body.dataset.idle = '1'; document.body.dataset.working = '' }
  };
  const p = new URLSearchParams(location.search), kept = k => { try { return localStorage.getItem(k) } catch (e) { return null } };
  for (const ev of ['pagehide', 'visibilitychange']) addEventListener(ev, () => !startupStopped && worker && (ev === 'pagehide' || document.visibilityState === 'hidden') && worker.postMessage({ hidden: 1, unsaved: document.body.dataset.unsaved === '1' }));   // the store let go for other tabs (decision 60); edits not saved kept as a draft first
  const clearKey=storeName(workspace)+'.store.clear';const again = !!kept(clearKey); try { localStorage.removeItem(clearKey) } catch (e) {}   // Start again (frame.js, store.js clearSoon): the worker clears the store and writes the demonstration again
  waiting = true; try {worker.postMessage({ boot: { ...boot, visibleScreens:visibleScreens?[...visibleScreens]:null, workingTools, again, who: me(), columns: (() => { try { return JSON.parse(kept(columnsKey = COLUMNS + (workspace===MINING?workspace+'.':'') + boot.app)) || [] } catch (e) { return [] } })(), as: String(kept(asKey = SHOWN_AS + (workspace===MINING?workspace+'.':'') + boot.app) || ''), shipped: p.has('shipped'), pages: Object.fromEntries(Object.entries(boot.pages).map(([k, u]) => [k, new URL(u, document.baseURI).href])) } });}catch(e){recovery.fail('The project worker could not start.');}
}
