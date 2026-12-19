// The month (view.sp's month-view): an app's dated records on a calendar, a month at a time. Only looking happens here
// (which month, which record is picked); a record moved to another day goes back as the app's own event, so its rules
// apply and the change goes through the loop. Dragged to a day with a mouse; on a phone, tapped and then the day tapped.
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function month(el, n, emit) {
  el._n = n; el._emit = emit; el._s ||= { at: String(n.today || new Date().toISOString()).slice(0, 7), pick: '' };
  if (!el._made) { el._made = true; make(el) }
  draw(el);
}
function draw(el) {
  const items = el._n.items || [], st = el._s, [y, m] = st.at.split('-').map(Number);
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7, days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const day = d => `${st.at}-${String(d).padStart(2, '0')}`, undated = items.filter(r => !r.day).length;
  const item = r => `<button class="m-item${r.id === st.pick ? ' on' : ''}${r.late ? ' late' : r.done ? ' done' : ''}" draggable="true" data-id="${esc(r.id)}" title="${esc(`${r.id} ${r.text}`)}">${esc(r.text || r.id)}</button>`;   // its title; its id on hover, and said when tapped
  const shownAs = r => r.go ? `<a class="m-item fixed" href="${esc(r.go)}" draggable="false" data-id="${esc(r.id)}" title="${esc(r.text)}">${esc(r.text)}</a>` : item(r);   // read-only: a link to where it's moved (PATH's activities)
  const fits = innerWidth < 640 ? 2 : 1e9, shown = d => { const all = items.filter(r => r.day === day(d)), cut = all.length > fits && st.open !== day(d) ? fits - 1 : all.length;   // a phone's day: what fits, then +2
    return all.slice(0, cut).map(shownAs).join('') + (cut < all.length ? `<button class="m-more" data-more="${day(d)}" aria-label="${all.length - cut} more on this day">+${all.length - cut}</button>` : '') };
  el.querySelector('.m-title').textContent = `${MONTHS[m - 1]} ${y}`;
  const month = items.filter(r => r.day.startsWith(st.at + '-')), late = month.filter(r => r.late).length;   // the month in a line: how many, how many late
  el.querySelector('.m-said').textContent = st.pick ? `${st.pick}: tap the day to move it to` : [month.length ? `${month.length} this month${late ? `, ${late} late` : ''}` : '', undated ? `${undated} with no date` : ''].filter(Boolean).join('. ');
  el.querySelector('.m-grid').innerHTML = WEEK.map(w => `<div class="m-wd">${w}</div>`).join('') + Array.from({ length: Math.ceil((lead + days) / 7) * 7 }, (_, i) => i - lead + 1)
    .map(d => d < 1 || d > days ? '<div class="m-day out"></div>' : `<div class="m-day${day(d) === el._n.today ? ' today' : ''}" data-day="${day(d)}"><span class="m-n">${d}</span>${shown(d)}</div>`).join('');
}
function make(el) {
  el.innerHTML = '<div class="m-bar"><button class="v-button" data-go="-1" aria-label="The month before">‹</button><b class="m-title"></b><button class="v-button" data-go="1" aria-label="The month after">›</button><span class="m-said" role="status"></span></div><div class="m-grid"></div>';
  const st = el._s, move = (id, to) => { const r = (el._n.items || []).find(x => x.id === id); st.pick = '';
    if (r && to && r.day !== to) el._emit({ ...el._n.on, id, part: el._n.part, text: to }); draw(el) };
  el.addEventListener('click', e => { const more = e.target.closest('[data-more]'); if (more && !st.pick) { st.open = more.dataset.more; return draw(el) }
    const go = e.target.closest('[data-go]'), it = e.target.closest('.m-item'), to = e.target.closest('.m-day[data-day]');
    if (go) { const [y, m] = st.at.split('-').map(Number); st.at = new Date(Date.UTC(y, m - 1 + +go.dataset.go, 1)).toISOString().slice(0, 7); return draw(el) }
    if (it?.matches('a[href]')) return;   // a read-only one opens where it's moved
    if (it && !(st.pick && st.pick !== it.dataset.id)) { st.pick = st.pick ? '' : it.dataset.id; return draw(el) }
    if (to && st.pick) move(st.pick, to.dataset.day) });
  el.addEventListener('dragstart', e => { const it = e.target.closest('.m-item'); if (it) e.dataTransfer.setData('text/plain', it.dataset.id) });
  el.addEventListener('dragover', e => { if (e.target.closest('.m-day[data-day]')) e.preventDefault() });
  el.addEventListener('drop', e => { const to = e.target.closest('.m-day[data-day]'); if (to) { e.preventDefault(); move(e.dataTransfer.getData('text/plain'), to.dataset.day) } });
}
