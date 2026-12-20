const app = document.querySelector('#app');
const url = new URL(location.href);
const role = url.searchParams.get('view') === 'join' ? 'join' : 'pcc';
const prefix = 'taskiap.mother.iap.v1.';
const codes = /^[A-Z2-9]{4}$/;
const cleanCode = x => String(x ?? '').trim().toUpperCase();
const id = () => crypto.randomUUID?.() ?? Math.random().toString(36).slice(2);
const randomCode = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), n => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n & 31]).join('');
const safe = x => String(x ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const savedRoom = url.searchParams.get('room');
let code = cleanCode(savedRoom), db;
try { db = localStorage; db.setItem(prefix + 'test', '1'); db.removeItem(prefix + 'test'); }
catch { app.innerHTML = '<section class="panel"><h1>Browser storage is off</h1><p>Allow site storage to run the same-browser planning demo.</p></section>'; app.removeAttribute('aria-busy'); }
const key = suffix => prefix + code + '.' + suffix;
const read = suffix => { try { return JSON.parse(db.getItem(key(suffix))); } catch { return null; } };
const write = (suffix, data) => db.setItem(key(suffix), JSON.stringify(data));
const variants = {
  a: {title:'Stage alternate landside work', desc:'Prepare surveyed laydown work outside the diversion footprint; verify access before starting.', tasks:[['Field lead','Walk the alternate access and confirm it is outside the diversion footprint.','Before 06:00'],['Planning','Put the laydown prep on the shift board after field access is confirmed.','At handoff']]},
  b: {title:'Keep crews off the workfront', desc:'Use the shift opening for briefing and material checks until access is confirmed.', tasks:[['Field lead','Keep the workfront out of the shift assignment until access is confirmed.','At handoff'],['Logistics','Use the opening for the briefing and material checks.','At 06:00']]}
};
const validOption = v => Object.hasOwn(variants, v);
const route = (view, room = code) => {
  const u = new URL(location.href); u.search = ''; u.hash = '';
  if (view === 'join') u.searchParams.set('view', 'join');
  if (room) u.searchParams.set('room', room);
  return u.pathname + u.search;
};
function renderPcc() {
  if (!codes.test(code) || !read('room')) {
    do { code = randomCode(); } while (read('room'));
    write('room', { created: Date.now() });
    history.replaceState(null, '', route('pcc'));
  }
  app.innerHTML = `<section class="intro"><div><div class="eyebrow">PROJECT CONTROL CENTRE · 20 APR 2027 / 06:00</div>
    <h1>Plan the <span class="accent">next shift.</span></h1><p>Harbour Island / Staging Area 5. Decide what the crew can prepare while the utility diversion remains on hold.</p></div>
    <aside class="panel room" aria-label="Join the planning room"><div class="eyebrow">ROOM CODE</div><div class="room-code" id="room-code">${code}</div>
    <a class="btn primary" id="open-participant" href="${safe(route('join'))}" target="_blank" rel="noopener">Open participant view ↗</a>
    <p class="muted">This demo syncs tabs in this browser only. The code won’t connect a separate device.</p></aside></section>
    <div class="status"><b>HOLD · UTILITY DIVERSION</b><span>Access is not verified. Neither plan releases this hold.</span></div>
    <div class="board"><section class="panel"><div class="eyebrow">01 · PICK A PLAN</div><h2>What can move?</h2>
    <div class="choices">${Object.entries(variants).map(([k,v]) => `<div class="option"><div class="option-label"><span>${k.toUpperCase()}</span><strong>${v.title}</strong></div><small>${v.desc}</small></div>`).join('')}</div></section>
    <section class="panel"><div class="row"><div><div class="eyebrow">02 · HEAR THE TEAM</div><h2>Room input</h2></div><strong class="count" id="input-count"></strong></div><div id="room-input" aria-live="polite"></div></section>
    <section class="panel wide"><div class="eyebrow">03 · TAKE THE DECISION</div><h2>Next shift action list</h2><div id="facilitator"></div></section></div>`;
  app.addEventListener('submit', e => {
    if (e.target.id !== 'decision-form') return;
    e.preventDefault();
    if (read('decision')) return;
    const choice = new FormData(e.target).get('plan');
    if (!validOption(choice)) return;
    write('decision', { choice, at: Date.now() });
    refreshPcc();
  });
  refreshPcc();
}
function inputs() {
  const rows = [];
  for (let i = 0; i < db.length; i++) {
    const k = db.key(i);
    if (!k?.startsWith(key('input.'))) continue;
    const item = read(k.slice(key('').length));
    if (item && validOption(item.choice) && typeof item.name === 'string') rows.push(item);
  }
  return rows.sort((a,b) => b.at-a.at);
}
function refreshPcc() {
  const list = inputs();
  document.querySelector('#input-count').textContent = String(list.length);
  document.querySelector('#room-input').innerHTML = list.length ? list.map(x => `<article class="entry"><strong>${safe(x.name)}</strong> · <span class="accent">${x.choice.toUpperCase()}</span><p>${safe(x.note || 'No note added.')}</p></article>`).join('') : '<p class="muted">No input yet. Open a participant tab to try it.</p>';
  const dest = document.querySelector('#facilitator'), d = read('decision');
  if (d && validOption(d.choice)) {
    const v = variants[d.choice];
    dest.innerHTML = `<p class="ok" id="decision-result"><strong>Plan ${d.choice.toUpperCase()} recorded:</strong> ${v.title}</p><ul class="actions">${[...v.tasks,['Utility lead','Verify clearance and document it before any hold can be released.','Before diversion work']].map(([owner,what,due])=>`<li><strong>${owner} · ${due}</strong><span>${what}</span></li>`).join('')}</ul><p class="warning"><strong>Utility diversion is still on hold.</strong></p>`;
  } else if (!dest.querySelector('form')) {
    dest.innerHTML = `<p class="muted">The facilitator records the plan. Room input informs the call; it doesn’t authorize work.</p>
      <form id="decision-form" class="row"><div class="field"><label for="plan">Choose a plan</label><select required name="plan" id="plan"><option value="">Select A or B</option><option value="a">A · Alternate landside work</option><option value="b">B · Crews off workfront</option></select></div><button class="btn primary" id="record-decision">Record decision</button></form>`;
  }
}
function participantHeader(title, desc) {
  return `<section class="intro"><div class="eyebrow">PARTICIPANT VIEW · SAME-BROWSER DEMO</div><h1>${title}</h1><p>${desc}</p></section>`;
}
function renderJoin() {
  app.classList.add('participant');
  if (!codes.test(code) || !read('room')) {
    app.innerHTML = participantHeader('Join the room.', 'Enter the four-character code shown on the PCC screen in another tab of this browser.')
      + `<form class="survey panel" id="join-form"><label for="join-code">Room code<input id="join-code" name="code" required maxlength="4" autocapitalize="characters" spellcheck="false" value="${safe(code.slice(0,4))}"></label><button class="btn primary">Join planning room</button><p class="response" id="join-error" role="status"></p></form><p><a class="back" href="${safe(route('pcc',''))}">Start a PCC room</a></p>`;
    document.querySelector('#join-form').addEventListener('submit', e => {
      e.preventDefault(); code = cleanCode(new FormData(e.target).get('code'));
      if (!codes.test(code) || !read('room')) { document.querySelector('#join-error').textContent = 'Room not found in this browser. Check the code or open the participant tab from the PCC.'; return; }
      history.replaceState(null, '', route('join')); renderJoin();
    });
    return;
  }
  const member = sessionStorage.getItem(key('member')) ?? id();
  sessionStorage.setItem(key('member'),member);
  const old = read('input.' + member);
  app.innerHTML = participantHeader('Your call.', 'Staging Area 5 · Share what you think the next shift can prepare. The utility diversion remains on hold.')
    + `<form class="survey panel" id="input-form"><div class="row"><div class="eyebrow">ROOM ${code}</div><a class="back" href="${safe(route('join',''))}">Change room</a></div>
      <label for="name">Your name or role<input id="name" name="name" required maxlength="40" value="${safe(old?.name)}" placeholder="e.g., Field lead" autocomplete="off"></label>
      <fieldset><legend>Which plan would you recommend?</legend><div class="choices">${Object.entries(variants).map(([k,v])=>`<label class="option"><input required type="radio" name="choice" value="${k}"${old?.choice===k?' checked':''}><span><strong>${k.toUpperCase()} · ${v.title}</strong><br><small>${v.desc}</small></span></label>`).join('')}</div></fieldset>
      <label for="note">What should the PCC know? <small>Optional</small><textarea rows="3" id="note" name="note" maxlength="240" placeholder="e.g., Confirm the alternate access at first light.">${safe(old?.note)}</textarea></label>
      <button class="btn primary" id="send-input">${old?'Update input':'Send to PCC'}</button><p class="response" id="input-message" role="status">${old?'Input shared with the PCC.':''}</p></form><div id="join-result" aria-live="polite"></div>`;
  document.querySelector('#input-form').addEventListener('submit', e => {
    e.preventDefault(); const f = new FormData(e.target), name = f.get('name').trim(), choice = f.get('choice'), note = f.get('note').trim();
    if (read('decision') || !name || !validOption(choice)) return;
    write('input.' + member,{ name, choice, note, at:Date.now() });
    document.querySelector('#send-input').textContent = 'Update input';
    document.querySelector('#input-message').textContent = 'Input shared with the PCC.';
  });
  refreshJoin();
}
function refreshJoin() {
  const target = document.querySelector('#join-result'), d=read('decision');
  if (!target || !d || !validOption(d.choice)) return;
  const fieldset = document.querySelector('#input-form');
  fieldset.querySelectorAll('input, textarea, button').forEach(e=>e.disabled=true);
  document.querySelector('#input-message').textContent = 'The facilitator has closed room input.';
  target.innerHTML = `<p class="panel"><strong>Decision recorded:</strong> ${variants[d.choice].title}. Utility diversion remains on hold.</p>`;
}
if (db) {
  if (role === 'join') renderJoin(); else renderPcc();
  app.removeAttribute('aria-busy');
  addEventListener('storage', e => { if (e.key?.startsWith(key(''))) role === 'join' ? refreshJoin() : refreshPcc(); });
}
