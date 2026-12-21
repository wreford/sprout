// The Gantt and the pull-planning wall (view.sp's gantt and wall): drawn here from rows the page worked out in Sprout
// (the forward and backward pass, the baseline, PATH's runs). Only looking happens here: a bar dragged, its end dragged,
// a pinch, a note dragged to another week or trade go back as the page's own events; its rules apply, it saves, and the
// answer is drawn again. Ported in spirit from 1.0's workspace/schedule.js (bars, baseline, links, today, drag).
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const M = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const dayOf = iso => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 864e5;
const dmy = d => { const t = new Date(d * 864e5); return String(t.getUTCDate()).padStart(2, '0') + M[t.getUTCMonth()] + t.getUTCFullYear() };
const PPD = { day: 34, week: 13, month: 3.6, quarter: 0.9 }, ORDER = ['month', 'week', 'day'];
const coarse = () => matchMedia('(pointer: coarse)').matches;
const RH = () => coarse() ? 46 : 38, LW = () => innerWidth < 640 ? 118 : 220;

// ---- the Gantt
export function gantt(el, n, emit) {
  el._n = n; el._emit = emit;
  const key = JSON.stringify([n.rows, n.zoom, n.today, n.sel, n.head, n.fixed, innerWidth < 640, coarse()]); el.classList.toggle('fixed', !!n.fixed); el.classList.toggle('gt-interactive', !n.fixed); el.classList.toggle('gt-focus', !n.fixed && !!el._focused);
  if (el._drag) { el._pending = true; return }   // held: drawn again once let go (the runs can arrive mid-drag)
  if (el._key === key) return; el._key = key;
  const wrap0 = el.querySelector('.gt-wrap'), keep = wrap0 ? [wrap0.scrollLeft, wrap0.scrollTop, el._zoom, el._t0, el._ppd] : null;
  const rows = n.rows || [], ppd = PPD[n.zoom] || PPD.week, rh = RH(), today = dayOf(n.today);
  const ds = rows.flatMap(r => [r.start, r.finish, r.bstart, r.bfinish, r['late-finish'], r.p80, ...(r.marks || []).map(m => m[0])].filter(Boolean).map(dayOf)), far = n.zoom === 'month' || n.zoom === 'quarter';
  const t0 = Math.min(today, ...ds) - (n.zoom === 'quarter' ? 45 : far ? 14 : 5), t1 = Math.max(today + 21, ...ds) + (n.zoom === 'quarter' ? 90 : far ? 30 : 10);
  const X = d => Math.round((d - t0) * ppd), W = X(t1 + 1), H = rows.length * rh, y = new Map(rows.map((r, i) => [r.id, i]));
  // the axis: months, then Mondays (week zoom) or every day (day zoom), weekends shaded at the closer zooms
  const ax = [], grid = [];
  for (let d = t0; d <= t1; d++) { const t = new Date(d * 864e5), wd = t.getUTCDay();
    if ((t.getUTCDate() === 1 && (n.zoom !== 'quarter' || t.getUTCMonth() % 3 === 0)) || d === t0) ax.push(`<span class="m" style="left:${X(d)}px">${M[t.getUTCMonth()]} ${t.getUTCFullYear()}</span>`);
    if (n.zoom === 'day') ax.push(`<span class="w" style="left:${X(d)}px">${'SMTWTFS'[wd]}${t.getUTCDate()}</span>`);
    else if (n.zoom === 'week' && wd === 1) ax.push(`<span class="w" style="left:${X(d)}px">${String(t.getUTCDate()).padStart(2, '0')}</span>`);
    if (!far && wd === 6) grid.push(`<i class="we" style="left:${X(d)}px;width:${2 * ppd}px"></i>`);
    if ((far ? t.getUTCDate() === 1 && (n.zoom !== 'quarter' || t.getUTCMonth() % 3 === 0) : wd === 1)) grid.push(`<i class="vl" style="left:${X(d)}px"></i>`) }
  if (!n.fixed) grid.push(`<i class="la" style="left:${X(today)}px;width:${X(today + 21) - X(today)}px" title="The look-ahead: the next three weeks"></i>`);
  grid.push(`<i class="now" style="left:${X(today)}px" title="Today, ${dmy(today)}"></i>`);
  const bh = coarse() ? 28 : 22, top = i => i * rh + (rh - bh) / 2 - 3, parts = [], links = [];
  rows.forEach((r, i) => { if (r.group) return; const s = dayOf(r.start), f = dayOf(r.finish), cls = `${r.critical ? ' crit' : ''}${r.pct >= 100 ? ' done' : ''}${r.id === n.sel ? ' sel' : ''}`;
    const tip = r.tip || `${r.name}: ${dmy(s)} to ${dmy(f)}${r.critical ? ', critical' : r.pct >= 100 ? ', done' : `, float ${r.float}`}${r.variance ? `, ${Math.abs(r.variance)} working days ${r.variance > 0 ? 'late' : 'early'} against the baseline` : ''}${r.pushed ? `, pushed ${r.pushed} by its logic` : ''}${r.p50 ? `; P50 ${dmy(dayOf(r.p50))}, P80 ${dmy(dayOf(r.p80))}` : ''}${r.constraint ? `; constraint: ${r.constraint}` : ''}`;
    const bs = dayOf(r.bstart), bf = dayOf(r.bfinish);
    parts.push(`<i class="gt-base" style="left:${X(bs)}px;width:${Math.max(4, X(bf + 1) - X(bs))}px;top:${top(i) + bh + 3}px" title="Baseline ${dmy(bs)} to ${dmy(bf)}"></i>`);
    if (r.pushed > 0) { const w0 = dayOf(r.was); parts.push(`<i class="gt-ghost" style="left:${X(w0)}px;width:${Math.max(6, X(w0 + (f - s) + 1) - X(w0))}px;top:${top(i)}px;height:${bh}px" title="Its own start, ${dmy(w0)}: what it waits for pushed it"></i>`) }
    if (!r.critical && r.pct < 100 && r['late-finish'] && dayOf(r['late-finish']) > f) parts.push(`<i class="gt-float" style="left:${X(f + 1)}px;width:${X(dayOf(r['late-finish']) + 1) - X(f + 1)}px;top:${top(i) + bh / 2}px" title="Float: ${r.float} working days, to ${dmy(dayOf(r['late-finish']))}"></i>`);
    if (r.p50) { const a = dayOf(r.p50), b = dayOf(r.p80); parts.push(`<i class="gt-odds" style="left:${X(a)}px;width:${Math.max(4, X(b + 1) - X(a))}px;top:${top(i) - 5}px" title="PATH's runs: P50 ${dmy(a)}, P80 ${dmy(b)}; critical in ${Math.round(r.chance * 100)}% of runs"></i>`) }
    if (r.milestone) parts.push(`<i class="gt-ms${cls}" data-id="${esc(r.id)}" style="left:${X(s) - bh / 2 + 2}px;top:${top(i) + 3}px;width:${bh - 6}px;height:${bh - 6}px" title="${esc(tip)}"></i>`);
    else parts.push(`<div class="gt-bar${cls}" data-id="${esc(r.id)}" style="left:${X(s)}px;width:${Math.max(8, X(f + 1) - X(s))}px;top:${top(i)}px;height:${bh}px" title="${esc(tip)}"><b style="width:${Math.min(100, r.pct || 0)}%"></b><span>${ppd >= 10 && (n.fixed || innerWidth >= 640 || el._names !== false) ? esc(r.name) : ''}</span>${r.pct < 100 && !n.fixed ? '<i class="end"></i>' : ''}</div>`);
    for (const [md, mt, done] of r.marks || []) parts.push(`<i class="gt-mk${done ? ' done' : ''}" style="left:${X(dayOf(md)) - 6}px;top:${top(i) + bh / 2 - 5}px" title="${esc(`${mt}: ${dmy(dayOf(md))}${done ? ', done' : ''}`)}"></i>`);
    const right = r.milestone ? X(s) + bh / 2 + 2 : X(f + 1) + 4;
    if (r.variance) parts.push(`<small class="gt-var${r.variance > 0 ? ' late' : ''}" style="left:${right}px;top:${top(i) + bh - 6}px">${r.variance > 0 ? '+' : '−'}${Math.abs(r.variance)}d</small>`);
    for (const [p, kind] of r.after || []) { const j = y.get(p); if (j === undefined) continue; const q = rows[j];
      const x1 = kind === 'ss' ? X(dayOf(q.start)) : (q.milestone ? X(dayOf(q.start)) + 6 : X(dayOf(q.finish) + 1)), x2 = X(s) - (r.milestone ? bh / 2 - 2 : 0), y1 = top(j) + bh / 2, y2 = top(i) + bh / 2, mid = Math.max(x1 + 5, Math.min(x2 - 6, x1 + 10));
      links.push(`<path class="${r.critical && q.critical ? 'crit' : ''}${kind === 'ss' ? ' ss' : ''}" d="M${x1} ${y1} H${mid} V${y2} H${x2 - 1}" marker-end="url(#gt-a)"/>`) } });
  // phone names are sticky by default; Hide names gives the time axis the full width
  const named = !!n.fixed || innerWidth >= 640 || el._names !== false, lw = named ? LW() : 0;
  if (!named) rows.forEach((r, i) => { if (r.group) return; const s = dayOf(r.start), f = dayOf(r.finish), right = (r.milestone ? X(s) + bh / 2 + 2 : X(f + 1) + 4) + (r.variance ? 30 : 0);
    parts.push(`<span class="gt-lab${r.critical ? ' crit' : ''}" style="left:${right}px;top:${top(i) + bh / 2 - 8}px">${esc(r.name)}</span>`) });
  el.style.setProperty('--rh', rh + 'px'); el.style.setProperty('--lw', lw + 'px');
  const hint = n.hint && !n.fixed && !seen();
  const zooms = n.zooms || ORDER; const zoom = `<label class="gt-zoom"><span>Scale</span><select aria-label="Timeline scale">${zooms.map(z=>`<option value="${z}"${z === n.zoom ? " selected" : ""}>${z[0].toUpperCase()+z.slice(1)}</option>`).join("")}</select></label>`;
  el.innerHTML = `<div class="gt-tools">${zoom}<button data-t="today">Today</button>${n.fixed ? '': `<button data-t="tl" aria-label="Earliest date, first activity" title="Earliest / first"><svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 10L3 3M3 9V3H9"/></svg></button><button data-t="tr" aria-label="Latest date, first activity" title="Latest / first"><svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 10L17 3M17 9V3H11"/></svg></button><button data-t="bl" aria-label="Earliest date, last activity" title="Earliest / last"><svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 10L3 17M3 11V17H9"/></svg></button><button data-t="br" aria-label="Latest date, last activity" title="Latest / last"><svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 10L17 17M17 11V17H11"/></svg></button><button data-t="focus" aria-label="Expand or exit expanded chart" title="Expand / exit chart"><svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8V3H8M12 3H17V8M17 12V17H12M8 17H3V12"/></svg></button>`}${n.fixed || innerWidth >= 640 ? '' : `<button data-t="names">${named ? 'Hide names' : 'Names'}</button>`}</div>${hint ? `<div class="gt-hint">${coarse()?"Swipe to scroll. Hold a bar to edit; tap for details.":"Drag a bar to move it, or its end to resize. Tap for details."}<button data-t="ok" aria-label="Got it">×</button></div>` : ''}<div class="gt-wrap${named ? '' : ' solo'}" tabindex="0" role="region" aria-label="Schedule chart, scroll dates and activities"><div class="gt-grid"><div class="gt-names"${named ? '' : ' hidden'}><div class="head">${esc(n.head || 'Activity')}</div>${rows.map(r => `<div data-id="${esc(r.id)}" class="${r.group ? 'grp' : ''}${r.critical ? ' crit' : ''}${r.id === n.sel ? ' sel' : ''}" title="${esc(r.name)}"${r.group ? "" : ' tabindex="0" role="button"'}><span class="gt-rowname">${r.milestone ? '◆ ' : ''}${esc(r.name)}</span>${r.group ? "" : `<small class="gt-rowstat">${r.critical ? "Critical" : r.pct >= 100 ? "Done" : (r.pct || 0)+"%"}</small>`}</div>`).join('')}</div>
    <div class="gt-canvas" style="width:${W}px"><div class="gt-axis">${ax.join('')}</div><div class="gt-body" style="height:${H}px">${grid.join('')}
    <svg class="gt-links" width="${W}" height="${H}"><defs><marker id="gt-a" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L8 4 L0 8z"/></marker></defs>${links.join('')}</svg>${parts.join('')}</div></div></div></div>`;
  const wrap = el.querySelector('.gt-wrap'), names = el.querySelector('.gt-names');
  // where it was, or today a little in from the left the first time (and when the zoom changes, today kept in place)
  // where it was; else where the work is: today a third from the left, the first row not finished by today near the top
  const toToday = () => { wrap.scrollLeft = Math.max(0, X(today) - (wrap.clientWidth - lw) / 3); const k = rows.findIndex(r => !r.group && r.finish >= n.today); wrap.scrollTop = Math.max(0, (k - 1) * rh) };
  const fit = () => { const t = wrap.getBoundingClientRect().top; if (t > 0 && !n.fixed) { const vh = globalThis.visualViewport?.height || innerHeight; const available = Math.max(108, vh - t - 8); wrap.style.height = Math.min(H + 46, available) + 'px' } };   // the chart fills the screen under the bar
  const nextSelected = n.sel && n.sel!==el._sel, k = rows.findIndex(r=>r.id === n.sel && !r.group);
  const place = () => { fit(); if (keep) { wrap.scrollLeft = keep[2] === n.zoom ? keep[0] : X(keep[3] + keep[0] / keep[4]); wrap.scrollTop = keep[1] } else toToday();
    if(k >= 0 && (!keep||nextSelected)){const r=rows[k],s=X(dayOf(r.start)),f=X(dayOf(r.finish)+1),cw=wrap.clientWidth-lw;if(s>wrap.scrollLeft+cw || f<wrap.scrollLeft)wrap.scrollLeft=Math.max(0,s-cw/4);if(k*rh<wrap.scrollTop||(k+1)*rh>wrap.scrollTop+wrap.clientHeight-44)wrap.scrollTop=Math.max(0,(k-2)*rh)} };
  place(); requestAnimationFrame(place);   // a chart drawn before it's on the page can't scroll yet
  el.querySelector('.gt-tools').onclick = e => { const t = e.target.closest('[data-t]')?.dataset.t; if (t === 'today') toToday(); if (['tl','tr','bl','br'].includes(t)) { wrap.scrollLeft=t.endsWith('r')?wrap.scrollWidth-wrap.clientWidth:0;wrap.scrollTop=t.startsWith('b')?wrap.scrollHeight-wrap.clientHeight:0 } if (t === 'focus') { el._focused = !el._focused; el._key = null; gantt(el, el._n, el._emit); el.querySelector('[data-t=focus]')?.focus({preventScroll:true}) } if (t === 'names') { el._names = named ? false : true; el._key = null; gantt(el, el._n, el._emit) } };
  el._fit = fit; if(!el._fitBound){ el._fitBound=true; const resize=()=>{if(!el.isConnected||el._drag)return;el._fit?.();gantt(el,el._n,el._emit)};addEventListener('resize',resize);globalThis.visualViewport?.addEventListener('resize',resize);el.addEventListener('keydown', e=>{if(e.key==='Escape'&&el._focused){e.preventDefault();el._focused=false;el._key=null;gantt(el,el._n,el._emit);el.querySelector('[data-t=focus]')?.focus({preventScroll:true})}}) }
  el.querySelector('.gt-hint')?.addEventListener('click', e => { if (e.target.closest('[data-t]')) { saw(); e.currentTarget.remove() } });
  el._zoom = n.zoom; el._t0=t0; el._ppd=ppd; el._sel=n.sel;
  el.querySelector('.gt-zoom select').onchange=e=>{if(zooms.includes(e.target.value)&&e.target.value!==n.zoom)el._emit({...n.pinch,is:e.target.value})};
  names.onkeydown=e=>{const row=e.target.closest('[data-id]');if(row&&!row.classList.contains('grp')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();tapped(el,row.dataset.id)}};
  names.onclick = e => { const d = e.target.closest('[data-id]'); if (d && !d.classList.contains("grp")) tapped(el, d.dataset.id) };
  dragging(el, wrap, ppd);
}
// a bar (or a milestone) held and moved: by whole days under the pointer; by its right end, its finish only. A tap picks it
function dragging(el, wrap, ppd) {
  const body = el.querySelector('.gt-body'); let d = null; const pts = new Map(); let pinch = null;
  body.onpointerdown = e => { const b = e.target.closest('[data-id]'); if (!b || e.button > 0) return;
    if (d) return; d = { b, id: b.dataset.id, pointer:e.pointerId, x: e.clientX, y:e.clientY, at:performance.now(), touch:e.pointerType==='touch', left: parseFloat(b.style.left), width: parseFloat(b.style.width), end: !!e.target.closest('.end'), sx:wrap.scrollLeft, sy:wrap.scrollTop, mode:'', days: 0, moved: false };
    b.setPointerCapture(e.pointerId); e.preventDefault(); el._drag = true };
  body.onpointermove = e => { if (!d || e.pointerId!==d.pointer || pinch || (el._n.fixed&&!d.touch)) return; const dx = e.clientX - d.x, dy=e.clientY-d.y; if (!d.moved && Math.hypot(dx,dy)<6) return; if(!d.mode)d.mode=d.touch&&(el._n.fixed||performance.now()-d.at<280)?'pan':'drag'; d.moved = true; if(d.mode==='pan'){wrap.scrollLeft=d.sx-dx;wrap.scrollTop=d.sy-dy;return} if(el._n.fixed)return;
    d.days = Math.round(dx / ppd); d.b.classList.add('dragging');
    if (d.end) d.b.style.width = Math.max(ppd, d.width + d.days * ppd) + 'px'; else d.b.style.left = d.left + d.days * ppd + 'px';
    let tip = el.querySelector('.gt-tip'); if (!tip) { tip = document.createElement('div'); tip.className = 'gt-tip'; el.appendChild(tip) }
    const r = el._n.rows.find(x => x.id === d.id), s = dayOf(r.start), f = dayOf(r.finish);
    tip.textContent = d.end ? `finish ${dmy(f + d.days)}` : `${dmy(s + d.days)} to ${dmy(f + d.days)}`;
    const box = d.b.getBoundingClientRect(), mine = el.getBoundingClientRect(); tip.style.left = Math.max(4, box.left - mine.left) + 'px'; tip.style.top = Math.max(0, box.top - mine.top - 26) + 'px' };
  const up = e => { if (!d||e.pointerId!==d.pointer) return; const { id, days, moved, end, mode } = d; d.b.classList.remove('dragging'); d = null; el._drag = false; el.querySelector('.gt-tip')?.remove();
    const again = () => { if (el._pending) { el._pending = false; el._key = null; gantt(el, el._n, el._emit) } };
    if(mode==='pan'||pinch){again();return} if (!moved) { again(); return tapped(el, id) }
    if (!days) { el._pending = false; el._key = null; return gantt(el, el._n, el._emit) }
    saw(); el.querySelector('.gt-hint')?.remove(); el._pending = false;
    el._emit({ ...el._n.on, id, part: end ? 'end' : 'move', days }) };
  body.onpointerup = up; body.onpointercancel = e => { if (d) { d.moved = false; d = null; el._drag = false; el._pending = false; el._key = null; gantt(el, el._n, el._emit) } };
  // two fingers on the chart: pinched apart, a closer zoom; together, a farther one (sent when let go). Ctrl and the wheel too
  wrap.addEventListener('touchstart', e => { if (e.touches.length === 2) pinch = { d0: span(e.touches), d: span(e.touches) } }, { passive: true });
  wrap.addEventListener('touchmove', e => { if (pinch && e.touches.length === 2) { pinch.d = span(e.touches); e.preventDefault() } }, { passive: false });
  wrap.addEventListener('touchend', () => { if (!pinch) return; const r = pinch.d / pinch.d0; pinch = null; step(el, r > 1.25 ? 1 : r < 0.8 ? -1 : 0) });
  wrap.addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); clearTimeout(el._wheel); el._wheel = setTimeout(() => step(el, e.deltaY < 0 ? 1 : -1), 120) }, { passive: false });
}
// the first-time hint, shown once in this browser (a convenience: without storage it shows each time)
const seen = () => { try { return localStorage.getItem('taskiap.gantt.hint') === '1' } catch (e) { return false } };
const saw = () => { try { localStorage.setItem('taskiap.gantt.hint', '1') } catch (e) {} };
const span = ts => Math.hypot(ts[0].clientX - ts[1].clientX, ts[0].clientY - ts[1].clientY);
// a tap: a row with go opens that page (fixed: a chart only to look at and open from); else the page's tap event
const tapped = (el, id) => { const r = (el._n.rows || []).find(x => x.id === id); if (r?.go) location.assign(r.go); else el._emit({ ...el._n.tap, id }) };
const step = (el, k) => { if (!k) return; const O = el._n.zooms || ORDER, i = O.indexOf(el._n.zoom), z = O[Math.max(0, Math.min(O.length - 1, i + k))]; if (z !== el._n.zoom) el._emit({ ...el._n.pinch, is: z }) };

// ---- the wall: a row per trade, a column per week, each note a sticky to drag to another week or trade; a tap picks it
const HUES = ['#ffe27a', '#a8e6ff', '#ffc1d9', '#c9b8ff', '#ffd2a6', '#bff0c8', '#e3e0d6', '#9fd8d0'];
export function wall(el, n, emit) {
  el._n = n; el._emit = emit;
  const key = JSON.stringify([n.trades, n.weeks, n.notes, n.picked]); if (el._key === key || el._lift) return; el._key = key;
  const ts = n.trades || [], ws = n.weeks || [], hue = t => HUES[Math.max(0, ts.indexOf(t)) % HUES.length];
  const note = x => `<button class="wl-note${x.id === n.picked ? ' sel' : ''}" data-id="${esc(x.id)}" style="background:${hue(x.trade)}">${esc(x.text)}<small>${x.days} working day${x.days === 1 ? '' : 's'}</small>${x.constraint ? `<span class="con">⚑ ${esc(x.constraint)}</span>` : ''}</button>`;
  el.innerHTML = `<div class="wl-grid" style="grid-template-columns:${innerWidth < 640 ? 92 : 130}px repeat(${ws.length}, ${innerWidth < 640 ? 128 : 150}px)"><div class="wh tr">Trade</div>${ws.map(([k, d]) => `<div class="wh">Week ${k}<br><small>${dmy(dayOf(d))}</small></div>`).join('')}
    ${ts.map(t => `<div class="tr">${esc(t)}</div>${ws.map(([k]) => `<div class="cell" data-week="${k}" data-trade="${esc(t)}">${(n.notes || []).filter(x => x.trade === t && x.week === k).map(note).join('')}</div>`).join('')}`).join('')}</div>`;
  let d = null;
  el.onpointerdown = e => { const b = e.target.closest('.wl-note'); if (!b || e.button > 0) return; d = { b, id: b.dataset.id, x: e.clientX, y: e.clientY, lift: null }; b.setPointerCapture(e.pointerId); e.preventDefault() };
  el.onpointermove = e => { if (!d) return; if (!d.lift && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6) return;
    if (!d.lift) { d.lift = d.b.cloneNode(true); d.lift.classList.add('lift'); document.body.appendChild(d.lift); d.b.style.opacity = '.3'; el._lift = true }
    d.lift.style.left = e.clientX - 60 + 'px'; d.lift.style.top = e.clientY - 20 + 'px';
    el.querySelectorAll('.cell.over').forEach(c => c.classList.remove('over')); under(e)?.classList.add('over');
    const r = el.getBoundingClientRect(); if (e.clientX > r.right - 30) el.scrollLeft += 12; if (e.clientX < r.left + 30) el.scrollLeft -= 12 };
  const under = e => document.elementsFromPoint(e.clientX, e.clientY).find(x => x.classList?.contains('cell') && el.contains(x));
  el.onpointerup = e => { if (!d) return; const { id, lift, b } = d; d = null; el._lift = false;
    if (!lift) return el._emit({ ...el._n.tap, id });
    lift.remove(); b.style.opacity = ''; const c = under(e); el.querySelectorAll('.cell.over').forEach(x => x.classList.remove('over'));
    if (c) el._emit({ ...el._n.on, id, week: +c.dataset.week, trade: c.dataset.trade }) };
  el.onpointercancel = () => { if (d?.lift) { d.lift.remove(); d.b.style.opacity = '' } d = null; el._lift = false };
}
