/* PULSE time: hours by scope, from the phone, with the evidence of where and when.
   Tap the work you're on to clock in, tap the next to switch, tap Stop to clock out. Each clock-in and clock-out takes a
   GPS fix, so a timesheet carries where it was kept as well as when. A day's time goes by Share or email as structured
   data, like a report, and to the workspace's Time app when it's open on the same device. Plain script, no libraries. */
(function () {
  'use strict';
  var LS_TIME = 'taskiap.pulse.time', LS_RUN = 'taskiap.pulse.running', INBOX = 'taskiap.time.inbox', LS_SET = 'taskiap.capture.settings';
  var GENERAL = [['general-supervision', 'Supervision'], ['general-safety', 'Safety: talks, inspections, orientation'], ['general-meetings', 'Meetings and coordination'], ['general-travel', 'Travel between sites'], ['general-training', 'Training']];
  var MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  var scopes = null, q = '', host = null;
  function get(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function put(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function dshow(s) { var p = s.split('-'); return p[2] + MON[+p[1] - 1] + p[0]; }
  function hm(d) { return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function q4(h) { return Math.max(0.25, Math.round(h * 4) / 4); }
  function hh(h) { return (Math.round(h * 100) / 100).toLocaleString('en-CA'); }
  function clock(ms) { var s = Math.max(0, Math.floor(ms / 1000)); return Math.floor(s / 3600) + ':' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60); }
  function me() { return (get(LS_SET, {}).name || '').trim(); }
  function entries() { return get(LS_TIME, []); }
  function nameOf(id) { var s = (scopes || []).filter(function (x) { return x.id === id; })[0]; return s ? s.name : id; }
  // where the phone is, quickly: a clock-in shouldn't wait long for the sky
  function fix() {
    return new Promise(function (res) {
      if (!navigator.geolocation) return res(null);
      navigator.geolocation.getCurrentPosition(function (p) { var c = p.coords; res({ lat: +c.latitude.toFixed(6), lon: +c.longitude.toFixed(6), accuracy: Math.round(c.accuracy), altitude: c.altitude == null ? null : Math.round(c.altitude), at: new Date(p.timestamp).toISOString() }); },
        function () { res(null); }, { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 });
    });
  }
  // the scopes: the workspace's work packages (the demo's own records), and the general codes every job has
  function loadScopes() {
    if (scopes) return Promise.resolve(scopes);
    return import('../workspace/data.js').then(function (D) {
      var titles = {}; D.projects.forEach(function (p) { titles[p.id] = p.title; });
      var byId = {}; D.wbs.forEach(function (w) { byId[w.id] = w; });
      var proj = function (w) { var x = w, n = 0; while (x && x.parent && n++ < 20) x = byId[x.parent]; return x ? titles[x.id] || x.name : ''; };
      var iwp = D.wbs.filter(function (w) { return w.type === 'IWP'; }), cwp = D.wbs.filter(function (w) { return w.type === 'CWP' && !iwp.some(function (i) { return i.parent === w.id; }); });
      scopes = iwp.concat(cwp).map(function (w) { return { id: w.id, name: w.name, group: proj(w) }; });
    }).catch(function () { scopes = []; }).then(function () {
      scopes = scopes.concat(GENERAL.map(function (g) { return { id: g[0], name: g[1], group: 'General' }; }), get('taskiap.pulse.custom', []));
      return scopes;
    });
  }
  function save(list) { put(LS_TIME, list); }
  function book(run, end, gpsOut) {
    var start = new Date(run.at), hours = q4((end - start) / 3.6e6), list = entries();
    var e = { id: 'time-' + ymd(start).replace(/-/g, '') + '-' + pad(start.getHours()) + pad(start.getMinutes()) + '-' + Math.random().toString(36).slice(2, 5), person: run.person, scope: run.scope, scopeName: nameOf(run.scope),
      date: ymd(start), start: start.toISOString(), end: end.toISOString(), hours: hours, gpsIn: run.gps || null, gpsOut: gpsOut || null, note: '', sent: false, source: 'PULSE' };
    list.push(e); save(list);
    // the workspace's Time app takes this in when it next opens on this device
    var inbox = get(INBOX, []); inbox.push({ id: e.id, person: e.person, scope: e.scope, date: e.date, hours: e.hours, note: 'From PULSE' + (e.gpsIn ? ', clocked in at ' + e.gpsIn.lat + ', ' + e.gpsIn.lon : '') }); put(INBOX, inbox);
    return e;
  }

  function render(target) {
    host = target || host; if (!host) return;
    loadScopes().then(function () { draw(); });
  }
  function draw() {
    var run = get(LS_RUN, null), who = me(), today = ymd(new Date()), list = entries(), mine = list.filter(function (e) { return e.date === today && e.person === who; });
    var tot = mine.reduce(function (a, e) { return a + e.hours; }, 0) + (run ? (Date.now() - run.at) / 3.6e6 : 0);
    var shown = scopes.filter(function (s) { return !q || (s.name + ' ' + s.group + ' ' + s.id).toLowerCase().indexOf(q.toLowerCase()) >= 0; });
    var groups = []; shown.forEach(function (s) { if (groups.indexOf(s.group) < 0) groups.push(s.group); });
    host.innerHTML = '<h1 id="h-time" tabindex="-1">Time</h1>' +
      (!who ? '<div class="card tm-name"><label for="tm-name"><b>Your name</b>, once on this phone</label><div class="tm-row"><input id="tm-name" autocomplete="name" placeholder="First and last name"><button type="button" class="btn" id="tm-name-save">Save</button></div></div>' :
      '<p class="lede">' + esc(who) + ' · <b>' + hh(tot) + ' h</b> today, ' + dshow(today) + '</p>') +
      (run ? '<div class="card tm-clock on"><p class="fine">On the clock since ' + hm(new Date(run.at)) + (run.gps ? ' · ' + run.gps.lat + ', ' + run.gps.lon + ' ±' + run.gps.accuracy + ' m' : ' · no GPS fix') + '</p><h2>' + esc(nameOf(run.scope)) + '</h2><p class="tm-big" id="tm-tick">' + clock(Date.now() - run.at) + '</p><div class="tm-row"><button type="button" class="btn big tm-stop" id="tm-stop">Stop</button><button type="button" class="btn alt" id="tm-drop">Throw it away</button></div><p class="fine">Tap other work below to switch: this time is kept and the clock moves.</p></div>'
        : (who ? '<div class="card tm-clock"><h2>Tap what you\'re working on</h2><p class="fine">The clock starts, and where you are goes with it.</p></div>' : '')) +
      (who ? '<input type="search" class="tm-find" id="tm-find" placeholder="Find the work" value="' + esc(q) + '" aria-label="Find the work">' +
        groups.map(function (g) { return '<h3 class="tm-g">' + esc(g) + '</h3><div class="tm-list">' + shown.filter(function (s) { return s.group === g; }).map(function (s) {
          return '<div class="tm-scope' + (run && run.scope === s.id ? ' on' : '') + '"><button type="button" class="tm-start" data-start="' + esc(s.id) + '"><b>' + esc(s.name) + '</b><small>' + esc(s.id) + '</small></button><span class="tm-adds">' + [1, 2, 4].map(function (h) { return '<button type="button" class="btn small alt" data-add="' + esc(s.id) + '" data-h="' + h + '" aria-label="Add ' + h + ' hours to ' + esc(s.name) + '">+' + h + '</button>'; }).join('') + '</span></div>'; }).join('') + '</div>'; }).join('') +
        '<details class="card"><summary><b>Another piece of work</b></summary><div class="tm-row"><input id="tm-new" placeholder="What it is, e.g. Snow clearing"><button type="button" class="btn small" id="tm-new-add">Add</button></div></details>' +
        '<div class="card"><h2>Today</h2>' + (mine.length ? '<ul class="tm-today">' + mine.map(function (e) { return '<li><span><b>' + hh(e.hours) + ' h</b> ' + esc(e.scopeName || e.scope) + '<small class="fine">' + (e.start ? hm(new Date(e.start)) + '–' + hm(new Date(e.end)) : 'added') + (e.gpsIn ? ' · GPS' : '') + (e.sent ? ' · sent' : '') + '</small></span><button type="button" class="linkish" data-del="' + esc(e.id) + '">Remove</button></li>'; }).join('') + '</ul>' : '<p class="fine">Nothing yet today.</p>') +
        (mine.length ? '<div class="tm-row"><button type="button" class="btn" id="tm-share">Share today\'s time</button><button type="button" class="btn alt" id="tm-mail">Email it</button></div><p class="fine">Sends a CSV and the structured JSON, with the GPS of every clock-in and clock-out. On this device, the workspace\'s Time app takes it in by itself.</p>' : '') + '</div>' : '');
    wire(run, who, mine, today);
  }
  function wire(run, who, mine, today) {
    var t = document.getElementById('tm-tick'); if (t) { var iv = setInterval(function () { if (!t.isConnected) return clearInterval(iv); t.textContent = clock(Date.now() - run.at); }, 1000); }
    var f = document.getElementById('tm-find'); if (f) f.oninput = function () { q = f.value; var pos = f.selectionStart; draw(); var n = document.getElementById('tm-find'); n.focus(); n.setSelectionRange(pos, pos); };
    var ns = document.getElementById('tm-name-save'); if (ns) ns.onclick = function () { var v = document.getElementById('tm-name').value.trim(); if (!v) return; var s = get(LS_SET, {}); s.name = v; put(LS_SET, s); draw(); };
    host.onclick = function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.start) { var cur = get(LS_RUN, null); if (cur && cur.scope === b.dataset.start) return; var now = new Date(), id = b.dataset.start;
        b.disabled = true; fix().then(function (g) { if (cur) book(cur, now, g); put(LS_RUN, { scope: id, at: now.getTime(), person: who, gps: g }); draw(); }); return; }
      if (b.id === 'tm-stop') { var r = get(LS_RUN, null), end = new Date(); b.disabled = true; fix().then(function (g) { if (r) book(r, end, g); put(LS_RUN, null); draw(); }); return; }
      if (b.id === 'tm-drop') { put(LS_RUN, null); return draw(); }
      if (b.dataset.add) { var h = +b.dataset.h, list = entries(); fix().then(function (g) { list.push({ id: 'time-' + Date.now().toString(36), person: who, scope: b.dataset.add, scopeName: nameOf(b.dataset.add), date: today, hours: h, gpsIn: g, gpsOut: null, note: 'Added as hours', sent: false, source: 'PULSE' }); save(list);
        var inbox = get(INBOX, []); inbox.push({ id: list[list.length - 1].id, person: who, scope: b.dataset.add, date: today, hours: h, note: 'From PULSE' }); put(INBOX, inbox); draw(); }); return; }
      if (b.dataset.del) { save(entries().filter(function (e) { return e.id !== b.dataset.del; })); return draw(); }
      if (b.id === 'tm-new-add') { var v = document.getElementById('tm-new').value.trim(); if (!v) return; var c = get('taskiap.pulse.custom', []), cid = 'own-' + v.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        if (!c.some(function (x) { return x.id === cid; })) c.push({ id: cid, name: v, group: 'Your own' }); put('taskiap.pulse.custom', c); scopes = null; return render(); }
      if (b.id === 'tm-share' || b.id === 'tm-mail') send(b.id === 'tm-share', who, mine, today);
    };
  }
  function send(share, who, mine, today) {
    var s = get(LS_SET, {}), total = mine.reduce(function (a, e) { return a + e.hours; }, 0);
    var data = { schema: 'taskiap.pulse.time/1', app: 'TaskIAP PULSE', person: who, company: s.company || null, project: s.project || null, date: today, hours: total, entries: mine };
    var csv = [['id', 'person', 'scope', 'scope name', 'date', 'start', 'end', 'hours', 'lat in', 'lon in', 'accuracy in (m)', 'lat out', 'lon out']].concat(mine.map(function (e) { return [e.id, e.person, e.scope, e.scopeName, e.date, e.start || '', e.end || '', e.hours, e.gpsIn ? e.gpsIn.lat : '', e.gpsIn ? e.gpsIn.lon : '', e.gpsIn ? e.gpsIn.accuracy : '', e.gpsOut ? e.gpsOut.lat : '', e.gpsOut ? e.gpsOut.lon : '']; }))
      .map(function (r) { return r.map(function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
    var subject = '[TaskIAP] Time ' + dshow(today) + ', ' + who + ', ' + hh(total) + ' h', body = 'Time for ' + who + ', ' + dshow(today) + ': ' + hh(total) + ' h\n\n' + mine.map(function (e) { return hh(e.hours) + ' h  ' + (e.scopeName || e.scope) + (e.start ? '  ' + hm(new Date(e.start)) + '–' + hm(new Date(e.end)) : '') + (e.gpsIn ? '  (' + e.gpsIn.lat + ', ' + e.gpsIn.lon + ')' : ''); }).join('\n') + '\n\n--- structured data ---\n' + JSON.stringify(data, null, 1);
    var mark = function () { save(entries().map(function (e) { return mine.some(function (m) { return m.id === e.id; }) ? Object.assign(e, { sent: true }) : e; })); draw(); };
    if (share && navigator.canShare) { var files = [new File([csv], 'time-' + today + '.csv', { type: 'text/csv' }), new File([JSON.stringify(data, null, 2)], 'time-' + today + '.json', { type: 'application/json' })];
      if (navigator.canShare({ files: files })) return navigator.share({ files: files, title: subject, text: subject }).then(mark).catch(function () {}); }
    location.href = 'mailto:' + encodeURIComponent(s.to || '') + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body); mark();
  }
  // a line for the first screen: on the clock, or a way to start
  function banner() { var run = get(LS_RUN, null); return run ? 'On the clock: ' + nameOf(run.scope) + ', since ' + hm(new Date(run.at)) : ''; }
  window.PulseTime = { render: render, banner: banner, load: loadScopes };
})();
