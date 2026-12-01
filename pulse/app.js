/* PULSE: Project/Plant Update Live Sensor Evidence. TaskIAP's field app. Plain script, no libraries, no build step. */
(function () {
  'use strict';
  var VERSION = '1.0.0';
  var APP = 'TaskIAP PULSE';
  var SCHEMA = 'taskiap.pulse/1';
  var LS_SETTINGS = 'taskiap.capture.settings';
  var LS_HINT = 'taskiap.capture.a2hs-dismissed';
  var LS_LAST = 'taskiap.capture.last';
  var LS_OUTBOX = 'taskiap.capture.outbox-fallback';
  var MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

  /* ---------- record types ---------- */
  var DISCIPLINES = ['Architectural', 'Structural', 'Civil', 'Mechanical', 'Electrical', 'Plumbing', 'Fire protection', 'Envelope', 'Landscape', 'Other'];
  var TRADES = ['General', 'Concrete', 'Steel', 'Framing', 'Drywall', 'Painting', 'Flooring', 'Millwork', 'Glazing', 'Roofing', 'Mechanical', 'Electrical', 'Plumbing', 'Sprinkler', 'Site works', 'Other'];
  function inDays(n) { var d = new Date(); d.setDate(d.getDate() + n); return ymd(d, '-'); }
  var SEV = [{ v: '1', t: '1', s: 'Minor', c: '#9aa3ad' }, { v: '2', t: '2', s: 'Low', c: '#19c6dc' }, { v: '3', t: '3', s: 'Moderate', c: '#f5b800' }, { v: '4', t: '4', s: 'High', c: '#ff8a3d' }, { v: '5', t: '5', s: 'Critical', c: '#ff4fa8' }];
  var YN = [{ v: 'no', t: 'No' }, { v: 'yes', t: 'Yes' }];

  var TYPES = [
    { key: 'rfi', label: 'RFI', hint: 'A question for the design team', c: '#19c6dc',
      icon: '<path d="M4 5h16v11H9l-5 4z"/><path d="M10 9a2 2 0 1 1 3 1.7c-.6.4-1 .8-1 1.5"/><path d="M12 14.6v.01"/>',
      fields: [
        { id: 'question', label: 'Question', type: 'textarea', req: true, ph: 'What needs answering' },
        { id: 'discipline', label: 'Discipline', type: 'select', options: DISCIPLINES, def: 'Architectural' },
        { id: 'location', label: 'Location', type: 'text', ph: 'Level 3, gridline C/4', remember: true },
        { id: 'neededBy', label: 'Answer needed by', type: 'date', def: function () { return inDays(7); } }
      ] },
    { key: 'hazard', label: 'Hazard', hint: 'Something that could hurt someone', c: '#ff4fa8',
      icon: '<path d="M12 3 2 20h20z"/><path d="M12 9v5"/><path d="M12 17v.01"/>',
      fields: [
        { id: 'what', label: 'What is the hazard', type: 'textarea', req: true, ph: 'Open edge at stair 2, no guardrail' },
        { id: 'severity', label: 'Severity', type: 'seg', options: SEV, def: '3' },
        { id: 'madeSafe', label: 'Made safe?', type: 'seg', options: YN, def: 'no' },
        { id: 'whoTold', label: 'Who was told', type: 'text', ph: 'Site super, safety rep' },
        { id: 'location', label: 'Location', type: 'text', remember: true }
      ] },
    { key: 'as-found', label: 'As found', hint: 'Conditions before work starts', c: '#8a94a3',
      icon: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 6 6"/>',
      fields: [
        { id: 'description', label: 'What was found', type: 'textarea', req: true },
        { id: 'location', label: 'Location', type: 'text', remember: true }
      ] },
    { key: 'as-left', label: 'As left', hint: 'Conditions when the work is done', c: '#2bb39b',
      icon: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="m7 12 3.5 3.5L17 9"/>',
      fields: [
        { id: 'description', label: 'What was left', type: 'textarea', req: true },
        { id: 'location', label: 'Location', type: 'text', remember: true }
      ] },
    { key: 'deficiency', label: 'Deficiency', hint: 'Punch list item to fix', c: '#ff8a3d',
      icon: '<path d="M9 3h6v3H9z"/><path d="M7 5H5v16h14V5h-2"/><path d="m10 11 4 4m0-4-4 4"/>',
      fields: [
        { id: 'trade', label: 'Trade', type: 'select', options: TRADES, def: 'General' },
        { id: 'location', label: 'Location', type: 'text', req: true, ph: 'Suite 204, kitchen', remember: true },
        { id: 'description', label: 'What needs fixing', type: 'textarea', req: true }
      ] },
    { key: 'progress', label: 'Progress', hint: 'How far along an activity is', c: '#47b26b',
      icon: '<path d="M4 20v-6M10 20v-10M16 20V6M3 20h18"/>',
      fields: [
        { id: 'activity', label: 'Activity', type: 'text', req: true, ph: 'Level 4 slab formwork' },
        { id: 'percent', label: 'Percent complete', type: 'range', def: '50' },
        { id: 'location', label: 'Location', type: 'text', remember: true }
      ] },
    { key: 'delivery', label: 'Delivery', hint: 'Material arriving on site', c: '#8b6cff',
      icon: '<path d="M2 6h11v10H2zM13 9h4l4 4v3h-8z"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
      fields: [
        { id: 'supplier', label: 'Supplier', type: 'text', req: true },
        { id: 'po', label: 'PO number', type: 'text', mode: 'text', ph: 'PO-' },
        { id: 'condition', label: 'Condition', type: 'seg', options: [{ v: 'good', t: 'Good' }, { v: 'damaged', t: 'Damaged' }, { v: 'short', t: 'Short' }, { v: 'wrong', t: 'Wrong item' }], def: 'good' },
        { id: 'items', label: 'What arrived', type: 'text', ph: '24 sheets 5/8" Type X' }
      ] },
    { key: 'near-miss', label: 'Near miss', hint: 'It nearly went wrong', c: '#f5b800',
      icon: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
      fields: [
        { id: 'whatHappened', label: 'What happened', type: 'textarea', req: true },
        { id: 'couldHave', label: 'What could have happened', type: 'select', options: ['Minor injury', 'Lost-time injury', 'Serious injury', 'Fatality', 'Property damage', 'Environmental release'], def: 'Minor injury' },
        { id: 'location', label: 'Location', type: 'text', remember: true }
      ] },
    { key: 'site-instruction', label: 'Site instruction', hint: 'A direction given on site', c: '#3d7bff',
      icon: '<path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 15h7M9 7h4"/>',
      fields: [
        { id: 'instruction', label: 'Instruction', type: 'textarea', req: true },
        { id: 'issuedTo', label: 'Issued to', type: 'text', ph: 'Trade contractor or person' },
        { id: 'costImpact', label: 'Cost or time impact?', type: 'seg', options: [{ v: 'none', t: 'None' }, { v: 'possible', t: 'Possible' }, { v: 'yes', t: 'Yes' }], def: 'none' }
      ] },
    { key: 'inspection', label: 'Inspection', hint: 'Checked against a standard', c: '#0aa3b8',
      icon: '<path d="M8 3h8v3H8z"/><path d="M6 5H5v16h14V5h-1"/><path d="m9 14 2 2 4-4"/>',
      fields: [
        { id: 'item', label: 'What was inspected', type: 'text', req: true, ph: 'Rebar before pour, footing F3' },
        { id: 'result', label: 'Result', type: 'seg', options: [{ v: 'pass', t: 'Pass' }, { v: 'conditional', t: 'Conditional' }, { v: 'fail', t: 'Fail' }], def: 'pass' },
        { id: 'inspector', label: 'Inspector', type: 'text' }
      ] }
  ];
  var TYPE = {}; TYPES.forEach(function (t) { TYPE[t.key] = t; });

  /* ---------- small helpers ---------- */
  function $(id) { return document.getElementById(id); }
  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'text') e.textContent = attrs[k];
      else if (k === 'html') e.innerHTML = attrs[k];
      else if (attrs[k] !== undefined && attrs[k] !== null && attrs[k] !== false) e.setAttribute(k, attrs[k] === true ? '' : attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function pad(n, w) { n = String(n); while (n.length < (w || 2)) n = '0' + n; return n; }
  function ymd(d, sep) { return d.getFullYear() + (sep || '') + pad(d.getMonth() + 1) + (sep || '') + pad(d.getDate()); }
  function stampDate(d) { return pad(d.getDate()) + MONTHS[d.getMonth()] + d.getFullYear() + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function tzOffset(d) { var m = -d.getTimezoneOffset(), s = m >= 0 ? '+' : '-'; m = Math.abs(m); return 'UTC' + s + pad(Math.floor(m / 60)) + ':' + pad(m % 60); }
  function localIso(d) { var m = -d.getTimezoneOffset(), s = m >= 0 ? '+' : '-'; m = Math.abs(m); return ymd(d, '-') + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()) + s + pad(Math.floor(m / 60)) + ':' + pad(m % 60); }
  function tzName() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; } }
  function tzAbbr(d) { try { var p = new Intl.DateTimeFormat('en-CA', { timeZoneName: 'short' }).formatToParts(d).filter(function (x) { return x.type === 'timeZoneName'; })[0]; return p ? p.value : ''; } catch (e) { return ''; } }
  function cardinal(h) { return ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(((h % 360) + 360) % 360 / 45) % 8]; }
  function bytes(n) { return n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(0) + ' KB' : (n / 1048576).toFixed(1) + ' MB'; }
  function num(v, dp) { return typeof v === 'number' && isFinite(v) ? +v.toFixed(dp) : null; }
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function icon(paths) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + paths + '</svg>'; }

  /* ---------- settings ---------- */
  var settings = Object.assign({ name: '', company: '', project: 'Riverside Tower site offices', to: '', units: 'metric' }, lsGet(LS_SETTINGS, {}));
  function len(m) { return settings.units === 'imperial' ? Math.round(m * 3.28084) + ' ft' : (m < 10 ? m.toFixed(1) : Math.round(m)) + ' m'; }
  function spd(ms) { return settings.units === 'imperial' ? (ms * 2.23694).toFixed(1) + ' mph' : (ms * 3.6).toFixed(1) + ' km/h'; }

  /* ---------- state ---------- */
  var S = {
    view: 'type', type: null, when: null, id: null,
    file: null, original: null, bitmap: null, exif: null, imgW: 0, imgH: 0,
    shapes: [], tool: null,
    stampedBlob: null, stampedUrl: null,
    geo: null, geoErr: null, geoBusy: false,
    compass: null, compassSrc: null, compassAcc: null,
    battery: null, report: null, saved: false, status: 'not sent', share: null
  };

  /* ---------- outbox: IndexedDB, localStorage if that fails ---------- */
  var DB = null;
  function openDb() {
    return new Promise(function (res) {
      try {
        var r = indexedDB.open('taskiap-capture', 1);
        r.onupgradeneeded = function () { r.result.createObjectStore('outbox', { keyPath: 'id' }); };
        r.onsuccess = function () { DB = r.result; res(DB); };
        r.onerror = function () { res(null); };
      } catch (e) { res(null); }
    });
  }
  function tx(mode, fn) {
    return new Promise(function (res, rej) {
      if (!DB) return rej(new Error('no db'));
      var t = DB.transaction('outbox', mode), st = t.objectStore('outbox'), out;
      var q = fn(st); if (q) q.onsuccess = function () { out = q.result; };
      t.oncomplete = function () { res(out); }; t.onerror = function () { rej(t.error); }; t.onabort = function () { rej(t.error); };
    });
  }
  function obPut(item) {
    if (DB) return tx('readwrite', function (s) { return s.put(item); }).catch(function () { return obPutLs(item); });
    return Promise.resolve(obPutLs(item));
  }
  function obPutLs(item) { var all = lsGet(LS_OUTBOX, {}); all[item.id] = { id: item.id, report: item.report, status: item.status, savedAt: item.savedAt, updatedAt: item.updatedAt }; lsSet(LS_OUTBOX, all); }
  function obAll() {
    var ls = lsGet(LS_OUTBOX, {}), fromLs = Object.keys(ls).map(function (k) { return ls[k]; });
    if (!DB) return Promise.resolve(fromLs);
    return tx('readonly', function (s) { return s.getAll(); }).then(function (a) {
      var ids = {}; a.forEach(function (x) { ids[x.id] = 1; });
      return a.concat(fromLs.filter(function (x) { return !ids[x.id]; }));
    }).catch(function () { return fromLs; });
  }
  function obGet(id) {
    var ls = lsGet(LS_OUTBOX, {});
    if (!DB) return Promise.resolve(ls[id]);
    return tx('readonly', function (s) { return s.get(id); }).then(function (x) { return x || ls[id]; });
  }
  function obDel(id) {
    var ls = lsGet(LS_OUTBOX, {}); if (ls[id]) { delete ls[id]; lsSet(LS_OUTBOX, ls); }
    if (!DB) return Promise.resolve();
    return tx('readwrite', function (s) { return s.delete(id); });
  }

  /* ---------- views ---------- */
  var FLOW = ['type', 'photo', 'details', 'send'];
  function show(v) {
    if (S.view === 'photo' && v !== 'photo') stopLive();
    S.view = v;
    ['type', 'photo', 'details', 'send', 'outbox', 'settings', 'time'].forEach(function (k) { $('v-' + k).hidden = k !== v; });
    var fi = FLOW.indexOf(v);
    $('steps').hidden = fi < 0;
    document.querySelectorAll('#steps li').forEach(function (li, i) {
      li.classList.toggle('done', i < fi);
      if (i === fi) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    ['outbox', 'settings', 'time'].forEach(function (k) { if (v === k) $('btn-' + k).setAttribute('aria-current', 'page'); else $('btn-' + k).removeAttribute('aria-current'); });
    var back = $('btn-back'), next = $('btn-next');
    $('actbar').hidden = v === 'type';
    back.textContent = fi > 0 ? 'Back' : 'Close';
    next.hidden = false;
    if (v === 'photo') next.textContent = S.file ? 'Next: details' : 'Skip photo';
    else if (v === 'details') next.textContent = 'Review and send';
    else if (v === 'send') next.textContent = 'New report';
    else next.hidden = true;
    $('a2hs').hidden = !(S.hint && v === 'type');
    if (v === 'outbox') renderOutbox();
    if (v === 'settings') fillSettings();
    if (v === 'time' && window.PulseTime) PulseTime.render($('v-time'));
    if (v === 'type' && window.PulseTime) PulseTime.load().then(function () { var b = PulseTime.banner(); $('tm-banner').textContent = b || 'Clock in to the work you\'re on. Where and when go with it.'; $('tm-entry').classList.toggle('on', !!b); });
    window.scrollTo(0, 0);
    var h = document.querySelector('#v-' + v + ' h1'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }
  function kicker(target) {
    var t = TYPE[S.type]; if (!t) return;
    target.innerHTML = '';
    target.appendChild(el('span', { class: 'dot', style: 'background:' + t.c }));
    target.appendChild(document.createTextNode(t.label));
    if (S.id) target.appendChild(el('span', { class: 'tid', text: S.id }));
  }
  function refreshKickers() { kicker($('photo-kicker')); kicker($('details-kicker')); kicker($('send-kicker')); }

  /* ---------- type picker ---------- */
  function renderTypes() {
    var box = $('types');
    TYPES.forEach(function (t) {
      var b = el('button', { type: 'button', class: 'type', role: 'listitem', 'data-type': t.key, 'aria-pressed': 'false', style: '--c:' + t.c });
      b.innerHTML = '<span class="ic">' + icon(t.icon) + '</span><b>' + t.label + '</b><small>' + t.hint + '</small>';
      b.addEventListener('click', function () { pickType(t.key); });
      box.appendChild(b);
    });
  }
  function pickType(key) {
    var changed = S.type !== key;
    if (changed && S.savedId && !S.reopened) { obDel(S.savedId).then(updateCount); S.savedId = null; S.saved = false; S.savedAt = null; }
    S.type = key;
    document.querySelectorAll('.type').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.type === key)); });
    if (!S.when) S.when = new Date();
    makeId();
    if (changed) renderFields();
    refreshKickers();
    askSensors();          // a tap: iOS lets motion and compass permission be asked now
    if (!S.geo && !S.geoBusy) locate();
    if (S.file) scheduleStamp();
    show('photo');
  }
  function makeId() {
    var d = S.when || new Date();
    S.id = S.type + '-' + ymd(d) + '-' + pad(d.getHours()) + pad(d.getMinutes());
  }
  function uniqueId() {
    // once saved, a report keeps its id; two new reports of the same type in the same minute get -2, -3 ...
    if (S.savedId) { S.id = S.savedId; return Promise.resolve(); }
    makeId();
    var base = S.id;
    return obAll().then(function (all) {
      var ids = {}; all.forEach(function (x) { ids[x.id] = 1; });
      if (!ids[base]) return;
      for (var n = 2; ids[base + '-' + n]; n++);
      S.id = base + '-' + n;
    });
  }

  /* ---------- fields ---------- */
  function renderFields() {
    var t = TYPE[S.type], box = $('type-fields'), last = lsGet(LS_LAST, {});
    box.innerHTML = '';
    t.fields.forEach(function (f) {
      var id = 'f-' + f.id, def = typeof f.def === 'function' ? f.def() : (f.def || '');
      if (f.remember && last[f.id]) def = last[f.id];
      var wrap;
      if (f.type === 'seg') {
        wrap = el('fieldset', { class: 'field seg' }, [el('legend', { text: f.label })]);
        f.options.forEach(function (o) {
          var inp = el('input', { type: 'radio', name: f.id, value: o.v, id: id + '-' + o.v });
          if (o.v === def) inp.checked = true;
          var span = el('span', { class: o.s ? 'two' : null }, [el('b', { text: o.t })].concat(o.s ? [el('small', { text: o.s })] : []));
          var l = el('label', { for: id + '-' + o.v, style: o.c ? '--sc:' + o.c + ';--onc:#14161a' : null }, [inp, span]);
          wrap.appendChild(l);
        });
      } else {
        wrap = el('div', { class: 'field' });
        var label = el('label', { for: id }, [f.label]);
        if (!f.req) label.appendChild(el('span', { class: 'opt', text: ' optional' }));
        wrap.appendChild(label);
        var inp;
        if (f.type === 'textarea') inp = el('textarea', { id: id, name: f.id, rows: 3, placeholder: f.ph });
        else if (f.type === 'select') {
          inp = el('select', { id: id, name: f.id });
          f.options.forEach(function (o) { inp.appendChild(el('option', { value: o, text: o })); });
        } else if (f.type === 'range') {
          inp = el('input', { type: 'range', id: id, name: f.id, min: 0, max: 100, step: 5 });
          var out = el('output', { for: id, id: id + '-out' });
          var rw = el('div', { class: 'range' }, [inp, out]);
          inp.value = def; out.textContent = def + '%';
          inp.addEventListener('input', function () { out.textContent = inp.value + '%'; });
          wrap.appendChild(rw);
          box.appendChild(wrap);
          return;
        } else inp = el('input', { type: f.type === 'date' ? 'date' : 'text', id: id, name: f.id, placeholder: f.ph, autocomplete: 'off' });
        if (f.req) inp.setAttribute('aria-required', 'true');
        inp.value = def;
        wrap.appendChild(inp);
      }
      box.appendChild(wrap);
    });
    $('f-project').value = settings.project || '';
  }
  function readFields() {
    var t = TYPE[S.type], out = {}, labels = {};
    t.fields.forEach(function (f) {
      var v;
      if (f.type === 'seg') {
        var c = document.querySelector('input[name="' + f.id + '"]:checked');
        v = c ? c.value : '';
        var o = f.options.filter(function (x) { return x.v === v; })[0];
        labels[f.id] = { label: f.label, text: o ? o.t + (o.s ? ' ' + o.s : '') : '' };
        if (f.id === 'severity') v = +v;
      } else {
        v = ($('f-' + f.id) || {}).value || '';
        if (f.type === 'range') { labels[f.id] = { label: f.label, text: v + '%' }; v = +v; }
        else labels[f.id] = { label: f.label, text: v };
      }
      out[f.id] = v;
    });
    return { values: out, labels: labels };
  }
  function rememberFields() {
    var last = lsGet(LS_LAST, {});
    TYPE[S.type].fields.forEach(function (f) { if (f.remember) { var v = ($('f-' + f.id) || {}).value; if (v) last[f.id] = v; } });
    lsSet(LS_LAST, last);
  }

  /* ---------- geolocation ---------- */
  function locate() {
    if (!('geolocation' in navigator)) { S.geoErr = 'This browser has no location service.'; renderGeo(); return; }
    S.geoBusy = true; renderGeo();
    navigator.geolocation.getCurrentPosition(function (p) {
      var c = p.coords;
      S.geo = { latitude: c.latitude, longitude: c.longitude, accuracy: c.accuracy, altitude: c.altitude, altitudeAccuracy: c.altitudeAccuracy, heading: c.heading, speed: c.speed, timestamp: p.timestamp };
      S.geoErr = null; S.geoBusy = false; renderGeo();
      if (S.file) scheduleStamp();
      if (S.view === 'send' && S.savedId && !S.reopened) (S.bitmap ? scheduleStamp() : Promise.resolve()).then(saveCurrent);
    }, function (e) {
      S.geoBusy = false;
      S.geoErr = e.code === 1 ? 'Location permission was refused. Allow it for this site in the browser settings, then tap Update.' : e.code === 3 ? 'No GPS fix within 20 seconds. Step outside or near a window and tap Update.' : 'Location is not available: ' + (e.message || 'unknown error');
      renderGeo();
    }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
  }
  function geoLine(g) {
    return g.latitude.toFixed(5) + ', ' + g.longitude.toFixed(5) + ' ±' + len(g.accuracy);
  }
  function renderGeo() {
    var s = $('geo-status');
    if (S.geo) {
      s.innerHTML = '';
      s.appendChild(el('span', { class: 'ok', text: geoLine(S.geo) }));
      var extra = [];
      if (S.geo.altitude != null) extra.push('altitude ' + len(S.geo.altitude) + (S.geo.altitudeAccuracy != null ? ' ±' + len(S.geo.altitudeAccuracy) : ''));
      if (S.geo.speed != null && !isNaN(S.geo.speed)) extra.push('speed ' + spd(S.geo.speed));
      extra.push('fix ' + stampDate(new Date(S.geo.timestamp)).slice(-5));
      s.appendChild(document.createTextNode(' · ' + extra.join(' · ')));
      if (S.geoBusy) s.appendChild(document.createTextNode(' · updating'));
    } else s.textContent = S.geoBusy ? 'Finding the GPS position' : (S.geoErr || 'Waiting for GPS');
    if (S.geoErr && S.geo) s.appendChild(el('span', { class: 'warn', text: ' ' + S.geoErr }));
    var cs = $('compass-status');
    if (S.compass != null) cs.textContent = 'Compass heading ' + Math.round(S.compass) + '° ' + cardinal(S.compass) + (S.compassAcc != null ? ' (±' + Math.round(S.compassAcc) + '°)' : '') + '. Point the phone where the camera faces.';
    else cs.textContent = 'No compass reading. Phones give one; most computers do not.';
  }

  /* ---------- compass and level ---------- */
  var sensorsAsked = false, tilt = null;
  function needsPermission() {
    return (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') ||
      (window.DeviceMotionEvent && typeof DeviceMotionEvent.requestPermission === 'function');
  }
  function askSensors() {
    if (sensorsAsked) return;
    var ps = [];
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') ps.push(DeviceOrientationEvent.requestPermission().catch(function () { return 'denied'; }));
    if (window.DeviceMotionEvent && typeof DeviceMotionEvent.requestPermission === 'function') ps.push(DeviceMotionEvent.requestPermission().catch(function () { return 'denied'; }));
    sensorsAsked = true;
    Promise.all(ps).then(function (r) {
      if (r.indexOf('denied') >= 0) { $('btn-compass').hidden = false; sensorsAsked = false; }
      else { $('btn-compass').hidden = true; listenSensors(); }
    });
  }
  var listening = false;
  function listenSensors() {
    if (listening) return; listening = true;
    function onOri(e) {
      var h = null, src = null;
      if (typeof e.webkitCompassHeading === 'number' && !isNaN(e.webkitCompassHeading)) { h = e.webkitCompassHeading; src = 'webkitCompassHeading (iOS)'; if (typeof e.webkitCompassAccuracy === 'number') S.compassAcc = e.webkitCompassAccuracy; }
      else if (e.absolute && typeof e.alpha === 'number') { h = (360 - e.alpha) % 360; src = 'deviceorientationabsolute alpha'; }
      if (h == null) return;
      var so = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
      S.compass = (h + so + 360) % 360; S.compassSrc = src;
      if (S.view === 'details') throttleGeo();
    }
    if ('ondeviceorientationabsolute' in window) window.addEventListener('deviceorientationabsolute', onOri);
    else window.addEventListener('deviceorientation', onOri);
    window.addEventListener('devicemotion', function (e) {
      var a = e.accelerationIncludingGravity; if (!a || a.x == null) return;
      var roll = Math.atan2(a.x, -a.y) * 180 / Math.PI;
      var so = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
      roll -= so;
      while (roll > 90) roll -= 180; while (roll <= -90) roll += 180; // same answer whichever sign convention the browser uses
      var pitch = Math.atan2(a.z, Math.sqrt(a.x * a.x + a.y * a.y)) * 180 / Math.PI;
      tilt = { roll: roll, pitch: pitch };
      if (!$('live').hidden) drawLevel();
    });
  }
  var gt = 0; function throttleGeo() { var n = Date.now(); if (n - gt > 500) { gt = n; renderGeo(); } }
  function drawLevel() {
    var h = $('horizon'), r = $('live-read');
    if (!tilt) return;
    var lvl = Math.abs(tilt.roll) < 1.5;
    h.style.transform = 'rotate(' + (-tilt.roll).toFixed(1) + 'deg)';
    h.classList.toggle('level', lvl);
    r.textContent = (lvl ? 'Level' : 'Tilted ' + Math.abs(tilt.roll).toFixed(1) + '°') + ' · camera ' + (Math.abs(tilt.pitch) < 5 ? 'upright' : (tilt.pitch > 0 ? 'pointing down ' : 'pointing up ') + Math.abs(tilt.pitch).toFixed(0) + '°') + (S.compass != null ? ' · facing ' + Math.round(S.compass) + '° ' + cardinal(S.compass) : '');
  }

  /* ---------- live camera ---------- */
  var stream = null;
  function startLive() {
    askSensors();
    navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 3840 }, height: { ideal: 2160 } }, audio: false }).then(function (s) {
      stream = s; var v = $('live-video'); v.srcObject = s; v.play().catch(function () {});
      $('live').hidden = false; $('photo-pick').hidden = true; $('editor').hidden = true;
      $('live-read').textContent = 'Level: waiting for motion sensor'; drawLevel();
    }).catch(function (e) {
      $('btn-live').hidden = true;
      alertNote('The live camera is not available here (' + (e.name || 'error') + '). Use Take photo.');
    });
  }
  function stopLive() {
    if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; }
    $('live').hidden = true;
    if (!S.file) $('photo-pick').hidden = false; else $('editor').hidden = false;
  }
  function shutter() {
    var v = $('live-video'); if (!v.videoWidth) return;
    var c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight;
    c.getContext('2d').drawImage(v, 0, 0);
    c.toBlob(function (b) {
      var d = new Date();
      var f = new File([b], 'camera-' + ymd(d) + '-' + pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds()) + '.jpg', { type: 'image/jpeg', lastModified: d.getTime() });
      stopLive(); takeFile(f, 'live camera (getUserMedia)');
    }, 'image/jpeg', 0.92);
  }
  function alertNote(t) { var p = $('tool-hint'); $('photo-pick').querySelector('.fine').textContent = t; p.textContent = t; }

  /* ---------- photo in ---------- */
  function loadBitmap(file) {
    if (window.createImageBitmap) {
      return createImageBitmap(file, { imageOrientation: 'from-image' }).catch(function () { return createImageBitmap(file); }).catch(function () { return viaImg(file); });
    }
    return viaImg(file);
  }
  function viaImg(file) {
    return new Promise(function (res, rej) {
      var i = new Image(), u = URL.createObjectURL(file);
      i.onload = function () { res(i); }; i.onerror = function () { URL.revokeObjectURL(u); rej(new Error('This file could not be read as an image.')); };
      i.src = u;
    });
  }
  function takeFile(file, source) {
    if (!file) return;
    S.file = file; S.source = source; S.shapes = [];
    S.when = new Date(); if (!S.savedId) makeId(); refreshKickers();
    locate(); // a fresh fix for the moment of the photo
    readExif(file).then(function (x) { S.exif = x; renderPhotoInfo(); });
    loadBitmap(file).then(function (bmp) {
      var w = bmp.width || bmp.naturalWidth, h = bmp.height || bmp.naturalHeight;
      var k = Math.min(1, 2400 / Math.max(w, h));
      S.imgW = Math.round(w * k); S.imgH = Math.round(h * k); S.srcW = w; S.srcH = h;
      S.bitmap = bmp;
      $('photo-pick').hidden = true; $('editor').hidden = false;
      redraw(); renderPhotoInfo(); scheduleStamp();
      $('btn-next').textContent = 'Next: details';
    }).catch(function (e) { alertNote(e.message); });
  }
  function renderPhotoInfo() {
    if (!S.file) return;
    var x = S.exif, bits = [S.file.name || 'photo', bytes(S.file.size), S.srcW ? S.srcW + '×' + S.srcH : ''];
    if (x && x.Model) bits.push((x.Make ? x.Make + ' ' : '') + x.Model);
    if (x && x.DateTimeOriginal) bits.push('taken ' + x.DateTimeOriginal);
    if (x && x.GPSDecimal) bits.push('photo has GPS');
    $('photo-info').textContent = bits.filter(Boolean).join(' · ');
  }

  /* ---------- markup ---------- */
  function lw() { return Math.max(4, Math.round(Math.max(S.imgW, S.imgH) / 140)); }
  function drawShape(ctx, s, scale) {
    var w = lw() * (scale || 1);
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    function path() {
      ctx.beginPath();
      if (s.kind === 'arrow') {
        var a = Math.atan2(s.y2 - s.y1, s.x2 - s.x1), head = w * 4.5;
        ctx.moveTo(s.x1, s.y1); ctx.lineTo(s.x2, s.y2);
        ctx.moveTo(s.x2 - head * Math.cos(a - 0.45), s.y2 - head * Math.sin(a - 0.45)); ctx.lineTo(s.x2, s.y2);
        ctx.lineTo(s.x2 - head * Math.cos(a + 0.45), s.y2 - head * Math.sin(a + 0.45));
      } else {
        var cx = (s.x1 + s.x2) / 2, cy = (s.y1 + s.y2) / 2, rx = Math.max(2, Math.abs(s.x2 - s.x1) / 2), ry = Math.max(2, Math.abs(s.y2 - s.y1) / 2);
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      }
    }
    path(); ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = w + Math.max(3, w * 0.6); ctx.stroke();
    path(); ctx.strokeStyle = '#ff4fa8'; ctx.lineWidth = w; ctx.stroke();
    ctx.restore();
  }
  function redraw(extra) {
    var c = $('markup'); if (!S.bitmap) return;
    if (c.width !== S.imgW) { c.width = S.imgW; c.height = S.imgH; }
    var ctx = c.getContext('2d');
    ctx.drawImage(S.bitmap, 0, 0, S.imgW, S.imgH);
    S.shapes.concat(extra ? [extra] : []).forEach(function (s) { drawShape(ctx, s); });
  }
  function setupMarkup() {
    var c = $('markup'), cur = null;
    function pt(e) { var r = c.getBoundingClientRect(); return { x: (e.clientX - r.left) * c.width / r.width, y: (e.clientY - r.top) * c.height / r.height }; }
    c.addEventListener('pointerdown', function (e) {
      if (!S.tool || !S.bitmap) return;
      e.preventDefault(); c.setPointerCapture(e.pointerId);
      var p = pt(e); cur = { kind: S.tool, x1: p.x, y1: p.y, x2: p.x, y2: p.y };
    });
    c.addEventListener('pointermove', function (e) { if (!cur) return; var p = pt(e); cur.x2 = p.x; cur.y2 = p.y; redraw(cur); });
    function end() {
      if (!cur) return;
      if (Math.hypot(cur.x2 - cur.x1, cur.y2 - cur.y1) > 12) { S.shapes.push(cur); S.saved = false; scheduleStamp(); }
      cur = null; redraw();
    }
    c.addEventListener('pointerup', end); c.addEventListener('pointercancel', function () { cur = null; redraw(); });
    document.querySelectorAll('.tool[data-tool]').forEach(function (b) {
      b.addEventListener('click', function () {
        var t = b.dataset.tool; S.tool = S.tool === t ? null : t;
        document.querySelectorAll('.tool[data-tool]').forEach(function (x) { x.setAttribute('aria-pressed', String(x.dataset.tool === S.tool)); });
        c.classList.toggle('drawing', !!S.tool);
        $('tool-hint').textContent = S.tool ? 'Drag on the photo to draw ' + (S.tool === 'arrow' ? 'an arrow, from the tail to the point.' : 'a circle around the spot.') + ' Tap ' + (S.tool === 'arrow' ? 'Arrow' : 'Circle') + ' again to scroll.' : 'Pick Arrow or Circle, then drag on the photo.';
      });
    });
    $('btn-undo').addEventListener('click', function () { S.shapes.pop(); redraw(); scheduleStamp(); });
    $('btn-retake').addEventListener('click', function () {
      S.file = null; S.bitmap = null; S.shapes = []; S.exif = null; S.stampedBlob = null;
      $('editor').hidden = true; $('photo-pick').hidden = false; $('in-camera').value = ''; $('in-library').value = '';
      $('btn-next').textContent = 'Skip photo';
    });
  }

  /* ---------- stamped copy ---------- */
  var stampTimer = null, stampJob = Promise.resolve();
  function scheduleStamp() {
    clearTimeout(stampTimer);
    return new Promise(function (res) { stampTimer = setTimeout(function () { stampJob = makeStamp(); stampJob.then(res, res); }, 150); });
  }
  function fitText(ctx, text, font, size, maxW) {
    ctx.font = font.replace('{s}', size + 'px');
    var w = ctx.measureText(text).width;
    if (w > maxW) { size = Math.floor(size * maxW / w); ctx.font = font.replace('{s}', size + 'px'); }
    return size;
  }
  function captionLines() {
    var t = TYPE[S.type], d = S.when || new Date(), g = S.geo, proj = ($('f-project').value || settings.project || '').trim();
    var l2 = stampDate(d) + ' ' + (tzAbbr(d) || tzOffset(d));
    var l3 = g ? 'GPS ' + g.latitude.toFixed(5) + ', ' + g.longitude.toFixed(5) + ' ±' + len(g.accuracy) : 'GPS not available';
    if (S.compass != null) l3 += '   Heading ' + Math.round(S.compass) + '° ' + cardinal(S.compass);
    else if (g && g.heading != null && !isNaN(g.heading)) l3 += '   Course ' + Math.round(g.heading) + '° ' + cardinal(g.heading);
    var by = [settings.name, settings.company].filter(Boolean).join(', ');
    return { title: t.label.toUpperCase(), id: S.id, l2: l2, l3: l3, l4: (proj || 'No project') + (by ? '   ' + by : ''), c: t.c };
  }
  function makeStamp() {
    if (!S.bitmap || !S.type) return Promise.resolve(null);
    var fontsReady = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('700 40px "Barlow Condensed"'), document.fonts.load('400 30px "Atkinson Hyperlegible"'), document.fonts.load('700 30px "Atkinson Hyperlegible"')]).catch(function () {}) : Promise.resolve();
    return fontsReady.then(function () {
      var W = S.imgW, H = S.imgH, base = Math.max(16, Math.round(Math.min(W, H * 1.4) / 40));
      var pad0 = Math.round(base * 0.7), band = Math.round(base * 0.45);
      var stripH = Math.round(base * 1.45 + base * 1.2 * 3 + pad0 * 2);
      var c = document.createElement('canvas'); c.width = W; c.height = H + stripH;
      var ctx = c.getContext('2d');
      ctx.drawImage(S.bitmap, 0, 0, W, H);
      S.shapes.forEach(function (s) { drawShape(ctx, s); });
      var L = captionLines();
      ctx.fillStyle = '#16181d'; ctx.fillRect(0, H, W, stripH);
      var gr = ctx.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, '#19c6dc'); gr.addColorStop(1, '#ff4fa8');
      ctx.fillStyle = gr; ctx.fillRect(0, H, W, Math.max(3, Math.round(base / 8)));
      ctx.fillStyle = L.c; ctx.fillRect(0, H, band, stripH);
      var x = band + pad0, maxW = W - x - pad0, y = H + pad0;
      ctx.textBaseline = 'top';
      // line 1: type and id
      var s1 = fitText(ctx, L.title + '  ' + L.id, '700 {s} "Barlow Condensed", "Arial Narrow", sans-serif', Math.round(base * 1.35), maxW);
      ctx.fillStyle = L.c; ctx.font = '700 ' + s1 + 'px "Barlow Condensed", "Arial Narrow", sans-serif';
      ctx.fillText(L.title, x, y);
      var tw = ctx.measureText(L.title + '  ').width;
      ctx.fillStyle = '#ffffff'; ctx.fillText(L.id, x + tw, y);
      y += Math.round(base * 1.45);
      [[L.l2, '#ffffff', '700'], [L.l3, '#d7dbe0', '400'], [L.l4, '#a4abb6', '400']].forEach(function (ln) {
        var s = fitText(ctx, ln[0], ln[2] + ' {s} "Atkinson Hyperlegible", system-ui, sans-serif', base, maxW);
        ctx.fillStyle = ln[1]; ctx.fillText(ln[0], x, y + (base - s) / 2);
        y += Math.round(base * 1.2);
      });
      return new Promise(function (res) {
        c.toBlob(function (b) {
          S.stampedBlob = b; S.stampH = c.height;
          if (S.stampedUrl) URL.revokeObjectURL(S.stampedUrl);
          S.stampedUrl = URL.createObjectURL(b);
          $('stamped-img').src = S.stampedUrl; $('stamped-fig').hidden = false;
          document.documentElement.dataset.stamped = String(b.size);
          res(b);
        }, 'image/jpeg', 0.9);
      });
    });
  }

  /* ---------- device metadata ---------- */
  function device() {
    var n = navigator, sc = window.screen || {};
    var d = {
      userAgent: n.userAgent, platform: (n.userAgentData && n.userAgentData.platform) || n.platform || null,
      mobile: n.userAgentData ? n.userAgentData.mobile : /Mobi|Android|iPhone|iPad/i.test(n.userAgent),
      language: n.language, languages: n.languages ? Array.prototype.slice.call(n.languages) : null,
      screen: { width: sc.width, height: sc.height, availWidth: sc.availWidth, availHeight: sc.availHeight, colorDepth: sc.colorDepth },
      viewport: { width: window.innerWidth, height: window.innerHeight },
      devicePixelRatio: window.devicePixelRatio,
      orientation: (sc.orientation && sc.orientation.type) || (typeof window.orientation === 'number' ? 'angle ' + window.orientation : null),
      standalone: isStandalone(),
      touchPoints: n.maxTouchPoints || 0,
      hardwareConcurrency: n.hardwareConcurrency || null,
      deviceMemoryGB: n.deviceMemory || null,
      online: n.onLine,
      colourScheme: matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    };
    var cn = n.connection || n.mozConnection || n.webkitConnection;
    d.connection = cn ? { type: cn.type || null, effectiveType: cn.effectiveType || null, downlinkMbps: cn.downlink != null ? cn.downlink : null, rttMs: cn.rtt != null ? cn.rtt : null, saveData: !!cn.saveData } : 'not reported by this browser';
    d.battery = S.battery || 'not reported by this browser';
    return d;
  }
  function readBattery() {
    if (!navigator.getBattery) return;
    navigator.getBattery().then(function (b) {
      function up() { S.battery = { levelPercent: Math.round(b.level * 100), charging: b.charging }; }
      up(); b.addEventListener('levelchange', up); b.addEventListener('chargingchange', up);
    }).catch(function () {});
  }

  /* ---------- the report ---------- */
  function buildReport() {
    var t = TYPE[S.type], d = S.when || new Date(), f = readFields(), g = S.geo, now = new Date();
    var loc = g ? {
      latitude: num(g.latitude, 7), longitude: num(g.longitude, 7), accuracy_m: num(g.accuracy, 1),
      altitude_m: num(g.altitude, 1), altitudeAccuracy_m: num(g.altitudeAccuracy, 1),
      heading_deg: num(g.heading, 1), speed_mps: num(g.speed, 2),
      fixTimeUtc: new Date(g.timestamp).toISOString(),
      mapsUrl: 'https://www.google.com/maps?q=' + g.latitude.toFixed(6) + ',' + g.longitude.toFixed(6),
      source: 'navigator.geolocation, high accuracy'
    } : { error: S.geoErr || 'No position yet' };
    var photo = null;
    if (S.file) {
      photo = {
        source: S.source || 'file input',
        original: { name: S.file.name, sizeBytes: S.file.size, type: S.file.type || null, lastModifiedUtc: S.file.lastModified ? new Date(S.file.lastModified).toISOString() : null, widthPx: S.srcW || null, heightPx: S.srcH || null, exif: S.exif || 'none in the file' },
        stamped: S.stampedBlob ? { name: S.id + '-stamped.jpg', sizeBytes: S.stampedBlob.size, type: 'image/jpeg', widthPx: S.imgW, heightPx: S.stampH || S.imgH } : null,
        markup: S.shapes.map(function (s) { return { kind: s.kind, from: [Math.round(s.x1), Math.round(s.y1)], to: [Math.round(s.x2), Math.round(s.y2)] }; }),
        markupCoordinateSpace: S.imgW + 'x' + S.imgH
      };
    }
    var labelled = {}; Object.keys(f.labels).forEach(function (k) { labelled[f.labels[k].label] = f.labels[k].text; });
    return {
      schema: SCHEMA, app: APP, appVersion: VERSION,
      id: S.id, type: S.type, typeLabel: t.label,
      title: t.label + ' ' + S.id,
      project: ($('f-project').value || '').trim(), storey: ($('f-level').value || '').trim(),
      reportedBy: { name: settings.name || null, company: settings.company || null },
      fields: f.values, fieldLabels: labelled,
      notes: ($('f-notes').value || '').trim(),
      time: {
        capturedUtc: d.toISOString(), capturedLocal: localIso(d), stamp: stampDate(d),
        timeZone: tzName(), utcOffset: tzOffset(d), reportBuiltUtc: now.toISOString()
      },
      location: loc,
      compass: S.compass != null ? { heading_deg: num(S.compass, 1), cardinal: cardinal(S.compass), accuracy_deg: S.compassAcc, source: S.compassSrc } : { error: 'No compass reading' + (needsPermission() && !listening ? ' (permission not given)' : '') },
      level: tilt ? { roll_deg: num(tilt.roll, 1), pitch_deg: num(tilt.pitch, 1) } : null,
      device: device(),
      photo: photo,
      units: settings.units,
      page: location.href.split('#')[0]
    };
  }
  function humanText(r) {
    var L = [];
    L.push(r.typeLabel + '  ' + r.id);
    L.push('Project: ' + (r.project || '-') + (r.storey ? ', ' + r.storey : ''));
    L.push('When: ' + r.time.stamp + ' ' + r.time.utcOffset + (r.time.timeZone ? ' (' + r.time.timeZone + ')' : '') + '  |  ' + r.time.capturedUtc);
    var by = [r.reportedBy.name, r.reportedBy.company].filter(Boolean).join(', ');
    if (by) L.push('By: ' + by);
    if (r.location.latitude != null) {
      L.push('Where: ' + r.location.latitude.toFixed(5) + ', ' + r.location.longitude.toFixed(5) + ' ±' + len(r.location.accuracy_m) + (r.location.altitude_m != null ? ', altitude ' + len(r.location.altitude_m) : ''));
      L.push('Map: ' + r.location.mapsUrl);
    } else L.push('Where: ' + r.location.error);
    if (r.compass.heading_deg != null) L.push('Heading: ' + Math.round(r.compass.heading_deg) + '° ' + r.compass.cardinal + ' (compass)');
    L.push('');
    Object.keys(r.fieldLabels).forEach(function (k) { L.push(k + ': ' + (r.fieldLabels[k] || '-')); });
    if (r.notes) L.push('Notes: ' + r.notes);
    return L.join('\n');
  }
  function mailtoHref(r) {
    var subj = '[TaskIAP] ' + r.typeLabel + ' ' + r.id + (r.project ? ' — ' + r.project : '');
    var body = humanText(r) + '\n\n' +
      (r.photo ? 'Photos: ' + r.id + '-stamped.jpg and ' + r.id + '-original' + ext(r.photo.original) + ' (attach them; a mailto link cannot carry attachments).\n\n' : '') +
      '--- report.json ---\n' + JSON.stringify(r, null, 1) + '\n--- end ---\n';
    var to = (settings.to || '').split(/[,;\s]+/).filter(Boolean).map(function (a) { return encodeURIComponent(a).replace(/%40/g, '@'); }).join(',');
    return 'mailto:' + to + '?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(body);
  }
  function ext(o) { var m = /\.[a-z0-9]{2,5}$/i.exec((o && o.name) || ''); return m ? m[0].toLowerCase() : '.jpg'; }

  function buildAndRender() {
    var r = buildReport(); S.report = r;
    // summary
    var sm = $('summary'); sm.innerHTML = '';
    function row(k, v) { sm.appendChild(el('dt', { text: k })); sm.appendChild(el('dd', { text: v })); }
    row('Project', r.project || '-');
    row('When', r.time.stamp + ' ' + (tzAbbr(S.when) || r.time.utcOffset));
    row('Where', r.location.latitude != null ? r.location.latitude.toFixed(5) + ', ' + r.location.longitude.toFixed(5) + ' ±' + len(r.location.accuracy_m) : r.location.error);
    Object.keys(r.fieldLabels).forEach(function (k) { if (r.fieldLabels[k]) row(k, r.fieldLabels[k]); });
    if (r.notes) row('Notes', r.notes);
    // mail
    $('btn-mail').href = mailtoHref(r);
    $('btn-mail').textContent = ''; $('btn-mail').insertAdjacentHTML('beforeend', icon('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>') + (settings.to ? 'Email to ' + settings.to.split(/[,;\s]+/)[0] : 'Email (text only)'));
    renderMeta(r);
    renderDownloads(r);
    return r;
  }
  function renderMeta(r) {
    var m = $('meta'); m.innerHTML = '';
    function grp(t) { m.appendChild(el('div', { class: 'grp', text: t })); }
    function kv(k, v) {
      if (v === null || v === undefined || v === '') return;
      if (typeof v === 'object') v = Array.isArray(v) ? v.join(', ') : Object.keys(v).filter(function (x) { return v[x] !== null && v[x] !== undefined; }).map(function (x) { return x + ': ' + (typeof v[x] === 'object' ? JSON.stringify(v[x]) : v[x]); }).join('; ');
      m.appendChild(el('div', { class: 'kv' }, [el('dt', { text: k }), el('dd', { text: String(v) })]));
    }
    grp('Record');
    kv('Id', r.id); kv('Type', r.typeLabel); kv('Project', r.project); kv('Reported by', [r.reportedBy.name, r.reportedBy.company].filter(Boolean).join(', ') || 'not set (Settings)');
    grp('GPS');
    if (r.location.latitude != null) {
      kv('Latitude', r.location.latitude); kv('Longitude', r.location.longitude); kv('Accuracy', '±' + r.location.accuracy_m + ' m');
      kv('Altitude', r.location.altitude_m != null ? r.location.altitude_m + ' m' : 'not reported');
      kv('Altitude accuracy', r.location.altitudeAccuracy_m != null ? '±' + r.location.altitudeAccuracy_m + ' m' : 'not reported');
      kv('GPS heading', r.location.heading_deg != null ? r.location.heading_deg + '°' : 'not reported (only while moving)');
      kv('Speed', r.location.speed_mps != null ? r.location.speed_mps + ' m/s' : 'not reported');
      kv('Fix time', r.location.fixTimeUtc);
      var a = el('a', { href: r.location.mapsUrl, target: '_blank', rel: 'noopener', text: 'Google Maps link' });
      m.appendChild(el('div', { class: 'kv' }, [el('dt', { text: 'Map' }), el('dd', {}, [a])]));
    } else kv('Status', r.location.error);
    grp('Compass and level');
    kv('Heading', r.compass.heading_deg != null ? r.compass.heading_deg + '° ' + r.compass.cardinal : r.compass.error);
    kv('Source', r.compass.source);
    if (r.level) { kv('Roll', r.level.roll_deg + '°'); kv('Pitch', r.level.pitch_deg + '°'); }
    grp('Time');
    kv('Captured (UTC)', r.time.capturedUtc); kv('Captured (local)', r.time.capturedLocal); kv('Time zone', r.time.timeZone + ' ' + r.time.utcOffset); kv('Report built (UTC)', r.time.reportBuiltUtc);
    grp('Photo');
    if (r.photo) {
      var o = r.photo.original;
      kv('File', o.name); kv('Size', bytes(o.sizeBytes)); kv('Type', o.type); kv('Last modified', o.lastModifiedUtc); kv('Pixels', o.widthPx + ' × ' + o.heightPx); kv('Came from', r.photo.source);
      if (o.exif && typeof o.exif === 'object') Object.keys(o.exif).forEach(function (k) { kv('EXIF ' + k, o.exif[k]); });
      else kv('EXIF', o.exif);
      kv('Markup', r.photo.markup.length ? r.photo.markup.length + ' shape(s)' : 'none');
      if (r.photo.stamped) kv('Stamped copy', bytes(r.photo.stamped.sizeBytes));
    } else kv('Photo', 'none');
    grp('Device');
    var d = r.device;
    kv('User agent', d.userAgent); kv('Platform', d.platform); kv('Language', (d.languages || [d.language]).join(', '));
    kv('Screen', d.screen.width + ' × ' + d.screen.height + ' at ' + d.devicePixelRatio + 'x'); kv('Viewport', d.viewport.width + ' × ' + d.viewport.height);
    kv('Orientation', d.orientation); kv('Running from Home Screen', d.standalone ? 'yes' : 'no');
    kv('Connection', d.connection); kv('Battery', d.battery); kv('Online', d.online ? 'yes' : 'no');
    kv('CPU cores', d.hardwareConcurrency); kv('Memory', d.deviceMemoryGB ? d.deviceMemoryGB + ' GB' : null);
    grp('App');
    kv('App', r.app + ' ' + r.appVersion); kv('Schema', r.schema); kv('Page', r.page);
    $('json').textContent = JSON.stringify(r, null, 2);
  }
  var dlUrls = [];
  function renderDownloads(r) {
    dlUrls.forEach(URL.revokeObjectURL); dlUrls = [];
    var box = $('downloads'); box.innerHTML = '';
    function link(blob, name, label) {
      var u = URL.createObjectURL(blob); dlUrls.push(u);
      var a = el('a', { class: 'btn small alt', href: u, download: name });
      a.innerHTML = icon('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>') + label;
      a.addEventListener('click', function () { setStatus('downloaded'); });
      box.appendChild(a);
    }
    link(new Blob([JSON.stringify(r, null, 2)], { type: 'application/json' }), r.id + '.json', 'report.json');
    if (S.stampedBlob) link(S.stampedBlob, r.id + '-stamped.jpg', 'Stamped photo');
    if (S.file) link(S.file, r.id + '-original' + ext(S.file), 'Original photo');
  }

  /* ---------- share ---------- */
  function shareFiles(r) {
    var photos = [];
    if (S.stampedBlob) photos.push(new File([S.stampedBlob], r.id + '-stamped.jpg', { type: 'image/jpeg' }));
    if (S.file) photos.push(new File([S.file], r.id + '-original' + ext(S.file), { type: S.file.type || 'image/jpeg' }));
    var json = JSON.stringify(r, null, 2);
    var tries = [
      photos.concat([new File([json], r.id + '.json', { type: 'application/json' })]),
      photos.concat([new File([json], r.id + '-report.txt', { type: 'text/plain' })]),
      photos
    ];
    if (!navigator.canShare) return null;
    for (var i = 0; i < tries.length; i++) {
      if (!tries[i].length) continue;
      try { if (navigator.canShare({ files: tries[i] })) return { files: tries[i], jsonIncluded: i < 2 }; } catch (e) {}
    }
    return null;
  }
  function doShare() {
    var r = S.report || buildAndRender();
    var subj = '[TaskIAP] ' + r.typeLabel + ' ' + r.id + (r.project ? ' — ' + r.project : '');
    var pack = shareFiles(r), note = $('share-note');
    var data = { title: subj, text: subj + '\n\n' + humanText(r) };
    if (pack) {
      data.files = pack.files;
      if (!pack.jsonIncluded) data.text += '\n\n--- report.json ---\n' + JSON.stringify(r);
    } else if (navigator.share) {
      data.text += '\n\n--- report.json ---\n' + JSON.stringify(r);
    } else {
      note.hidden = false; note.textContent = 'This browser cannot share files. Use Email and attach the photos from the downloads.';
      return;
    }
    navigator.share(data).then(function () {
      setStatus('shared');
      note.hidden = false; note.textContent = pack ? 'Shared with ' + pack.files.length + ' file(s). Marked as sent.' : 'Shared as text only (this browser cannot share files). Marked as sent.';
    }).catch(function (e) {
      if (e && e.name === 'AbortError') return;
      note.hidden = false; note.textContent = 'Sharing did not work (' + (e && e.name || 'error') + '). Use Email or the downloads.';
    });
  }

  /* ---------- CORE on this device: its activities and forecasts, read once from the engine's store (CORE need not be open) ---------- */
  var core = null, places = { projects: [], sites: [] };
  import('../engine/store.js').then(function (S) { return Promise.all([S.list('activities'), S.list('forecasts'), S.list('projects'), S.list('model-sites')]); })
    .then(function (r) { if (r[0]) core = { activities: r[0], forecasts: r[1] || [] }; places = { projects: r[2] || [], sites: r[3] || [] }; levels(); renderOutbox(); }).catch(function () {});
  // the project as CORE names it (its id), from the name typed; the levels its model has (Xtrůd's storeys), else free text
  function projectOf(t) { t = String(t || '').trim(); var p = places.projects.filter(function (x) { return x.id === t || String(x.title || '').toLowerCase() === t.toLowerCase(); })[0]; return p ? p.id : t; }
  function levels() {
    var p = projectOf($('f-project').value || settings.project), l = $('f-levels'); l.innerHTML = '';
    places.sites.forEach(function (s) { if (s.project === p) (s.storeys || []).forEach(function (t) { if (!l.querySelector('option[value="' + CSS.escape(t) + '"]')) l.appendChild(el('option', { value: t })); }); });
  }
  // the report in the engine's store too, as a field-reports record (decision 51): the raw facts as they came, the fix
  // and the photo's own position kept as they are; where on site it is gets worked out from them, never stored
  function toStore(r) {
    var g = S.geo, x = S.exif && S.exif.GPSDecimal, gps = S.exif && S.exif.GPS || {};
    var rec = { id: r.id, type: r.type, title: r.title, project: projectOf(r.project), at: r.time.capturedUtc, level: r.storey, location: r.fields.location || '', fields: r.fields, notes: r.notes, by: [r.reportedBy.name, r.reportedBy.company].filter(Boolean).join(', '),
      fix: g ? { latitude: g.latitude, longitude: g.longitude, accuracy: g.accuracy, altitude: g.altitude, heading: g.heading, time: new Date(g.timestamp).toISOString() } : null,
      photo: S.file ? { name: S.file.name, latitude: x ? x.latitude : null, longitude: x ? x.longitude : null, altitude: x ? x.altitude_m : null, accuracy: typeof gps.GPSHPositioningError === 'number' ? gps.GPSHPositioningError : null, heading: typeof gps.GPSImgDirection === 'number' ? gps.GPSImgDirection : null } : null,
      compass: r.compass.heading_deg != null ? r.compass.heading_deg : null, about: [] };
    return import('../engine/store.js').then(function (St) { return St.list('field-reports').then(function (had) { var was = (had || []).filter(function (h) { return h.id === r.id; })[0]; if (was) rec.about = was.about || []; return St.write([['field-reports', r.id, rec, 0]]); }); }).catch(function () {});
  }
  function forecastNote(name) {
    var db = core; if (!db || !db.activities || !db.forecasts.length) return '';
    var want = String(name || '').trim().toLowerCase(), a = null;
    db.activities.forEach(function (x) { if (!a && (x.id === want || String(x.name).toLowerCase() === want)) a = x; });
    if (!a) db.activities.forEach(function (x) { if (!a && want.length > 3 && String(x.name).toLowerCase().indexOf(want) >= 0) a = x; });
    if (!a) return ' CORE has no activity called that on this phone, so its forecast can\'t say what this record does.';
    var c = null; db.forecasts.forEach(function (f) { if (f.project === a.project) c = f; });
    var at = c && c.atoms && c.atoms[a.id]; if (!at) return '';
    var M = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'], fd = function (s) { var p = String(s).split('-'); return p[2] + M[+p[1] - 1] + p[0]; }, two = function (n) { return (n < 10 ? '0' : '') + n; },
      stampOf = function (d) { return two(d.getDate()) + M[d.getMonth()] + d.getFullYear() + ' ' + two(d.getHours()) + ':' + two(d.getMinutes()); };
    return ' CORE\'s forecast (FMC) had ' + a.name + ' finishing by ' + fd(at.finish80) + ' at P80, as of ' + stampOf(new Date(c.asOf)) + '. CORE works it out again with this record when it next opens on this phone, and says what moved.';
  }
  /* ---------- save to outbox ---------- */
  function saveCurrent() {
    return uniqueId().then(function () {
      refreshKickers();
      var r = buildAndRender();
      rememberFields();
      var item = { id: r.id, report: r, stamped: S.stampedBlob || null, original: S.file ? new Blob([S.file], { type: S.file.type || 'image/jpeg' }) : null, originalName: S.file ? S.file.name : null, status: S.status, savedAt: S.savedAt || new Date().toISOString(), updatedAt: new Date().toISOString() };
      S.savedAt = item.savedAt;
      // progress goes to CORE's schedule on this device too (CORE matches the activity by its name or id); the
      // record still goes out by email like any other
      if (r.type === 'progress' && r.fields && r.fields.activity) {
        var inbox = lsGet('taskiap.progress.inbox', []); if (!Array.isArray(inbox)) inbox = [];
        if (!inbox.some(function (x) { return x.id === r.id; })) { inbox.push({ id: r.id, activity: r.fields.activity, percent: +r.fields.percent, by: (settings.name || '') + (settings.company ? ', ' + settings.company : ''), at: r.time.capturedUtc, location: r.fields.location || '' }); lsSet('taskiap.progress.inbox', inbox); }
      }
      return obPut(item).then(function () {
        toStore(r);
        S.saved = true; S.savedId = r.id;
        $('saved-note').textContent = (S.status === 'not sent' ? 'Saved in the outbox on this phone. It stays there until it is sent.' : 'In the outbox, ' + S.status + '.') + (r.type === 'progress' ? forecastNote(r.fields.activity) : '');
        updateCount();
      });
    });
  }
  function setStatus(st) {
    S.status = st;
    if (!S.report) return;
    obGet(S.report.id).then(function (it) {
      if (!it) return;
      it.status = st; it.updatedAt = new Date().toISOString();
      return obPut(it);
    }).then(function () { updateCount(); $('saved-note').textContent = st === 'not sent' ? 'Saved in the outbox.' : 'In the outbox, ' + st + '.'; });
  }
  function isOpen(st) { return st === 'not sent' || st === 'email opened' || st === 'downloaded'; }
  function updateCount() {
    obAll().then(function (a) {
      var n = a.filter(function (x) { return isOpen(x.status); }).length, c = $('outbox-count');
      c.hidden = !n; c.textContent = n;
      $('btn-outbox').setAttribute('aria-label', 'Outbox, ' + n + ' not sent');
    });
  }
  var obUrls = [];
  // a progress record and CORE on this phone: waiting in CORE's inbox until CORE next opens, or taken in
  function coreState(id) { var inbox = lsGet('taskiap.progress.inbox', []), saved = core;
    if (Array.isArray(inbox) && inbox.some(function (x) { return x.id === id; })) return saved ? 'Waiting for CORE to open on this phone (or no activity of that name)' : 'For CORE, when it opens on this phone';
    return saved ? 'Taken into CORE on this phone' : 'Not on this phone\'s CORE'; }
  function renderOutbox() {
    obUrls.forEach(URL.revokeObjectURL); obUrls = [];
    var ul = $('outbox-list');
    obAll().then(function (all) {
      all.sort(function (a, b) { return (b.savedAt || '').localeCompare(a.savedAt || ''); });
      ul.innerHTML = '';
      if (!all.length) { ul.appendChild(el('li', { class: 'empty', text: 'The outbox is empty.' })); return; }
      all.forEach(function (it) {
        var r = it.report, t = TYPE[r.type] || { c: '#999' };
        var img;
        if (it.stamped) { var u = URL.createObjectURL(it.stamped); obUrls.push(u); img = el('img', { src: u, alt: '' }); } else img = el('div', { class: 'noimg' });
        var sent = !isOpen(it.status);
        var info = el('div', {}, [el('b', { text: r.typeLabel + (r.fieldLabels ? ': ' + firstText(r) : '') }), el('code', { text: r.id }), el('br'), el('span', { class: 'st' + (sent ? ' sent' : ''), text: it.status })].concat(r.type === 'progress' ? [el('br'), el('small', { class: 'core', text: coreState(r.id) })] : []));
        var open = el('button', { type: 'button', class: 'btn small', text: 'Open' });
        var mark = el('button', { type: 'button', class: 'btn small alt', text: sent ? 'Mark not sent' : 'Mark sent' });
        var del = el('button', { type: 'button', class: 'btn small alt', text: 'Delete', 'aria-label': 'Delete ' + r.id });
        open.addEventListener('click', function () { openItem(it.id); });
        mark.addEventListener('click', function () { it.status = sent ? 'not sent' : 'marked sent'; obPut(it).then(function () { renderOutbox(); updateCount(); }); });
        del.addEventListener('click', function () { if (confirm('Delete ' + r.id + ' from this phone? It cannot be brought back.')) obDel(it.id).then(function () { renderOutbox(); updateCount(); }); });
        ul.appendChild(el('li', { class: 'ob', style: '--c:' + t.c }, [img, info, el('div', { class: 'acts' }, [open, mark, del])]));
      });
    });
  }
  function firstText(r) { var k = Object.keys(r.fieldLabels).filter(function (k) { return r.fieldLabels[k] && r.fieldLabels[k].length > 2; })[0]; var v = k ? r.fieldLabels[k] : ''; return v.length > 40 ? v.slice(0, 38) + '…' : v; }
  function openItem(id) {
    obGet(id).then(function (it) {
      if (!it) return;
      var r = it.report;
      S.type = r.type; S.id = r.id; S.savedId = r.id; S.when = new Date(r.time.capturedUtc); S.saved = true; S.status = it.status; S.savedAt = it.savedAt;
      S.stampedBlob = it.stamped || null; S.file = it.original ? new File([it.original], (it.originalName || r.id + '.jpg'), { type: it.original.type }) : null;
      S.report = r;
      if (S.stampedUrl) URL.revokeObjectURL(S.stampedUrl);
      if (S.stampedBlob) { S.stampedUrl = URL.createObjectURL(S.stampedBlob); $('stamped-img').src = S.stampedUrl; $('stamped-fig').hidden = false; } else $('stamped-fig').hidden = true;
      $('summary').innerHTML = '';
      Object.keys(r.fieldLabels).forEach(function (k) { $('summary').appendChild(el('dt', { text: k })); $('summary').appendChild(el('dd', { text: r.fieldLabels[k] || '-' })); });
      $('btn-mail').href = mailtoHref(r);
      renderMeta(r);
      renderDownloads(r);
      refreshKickers();
      S.reopened = true;
      $('saved-note').textContent = 'From the outbox, ' + it.status + '.';
      show('send');
    });
  }

  /* ---------- reset ---------- */
  function resetAll() {
    S.type = null; S.when = null; S.id = null; S.file = null; S.bitmap = null; S.exif = null; S.shapes = []; S.tool = null;
    S.stampedBlob = null; S.report = null; S.saved = false; S.savedId = null; S.status = 'not sent'; S.savedAt = null; S.reopened = false;
    $('stamped-fig').hidden = true; $('editor').hidden = true; $('photo-pick').hidden = false; $('in-camera').value = ''; $('in-library').value = '';
    $('f-notes').value = ''; $('share-note').hidden = true; $('saved-note').textContent = '';
    document.querySelectorAll('.type').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
    document.querySelectorAll('.tool[data-tool]').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
    $('markup').classList.remove('drawing');
    show('type');
  }

  /* ---------- settings ---------- */
  function fillSettings() {
    $('s-name').value = settings.name; $('s-company').value = settings.company; $('s-project').value = settings.project; $('s-to').value = settings.to;
    $(settings.units === 'imperial' ? 's-imperial' : 's-metric').checked = true;
    $('settings-saved').textContent = '';
  }

  /* ---------- Home Screen hint ---------- */
  function isStandalone() { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; }
  var deferredPrompt = null;
  function a2hs() {
    if (isStandalone() || lsGet(LS_HINT, false)) return;
    S.hint = true;
    var ua = navigator.userAgent, p = $('a2hs-text');
    var iOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    var android = /Android/.test(ua);
    var share = '<svg viewBox="0 0 24 24" style="width:18px;height:18px;vertical-align:-3px" aria-label="Share"><path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 12v8h14v-8"/></svg>';
    if (iOS) {
      var other = /CriOS|FxiOS|EdgiOS/.test(ua);
      p.innerHTML = other
        ? 'On iPhone, tap the Share button ' + share + ' (in the address bar or the ⋯ menu), then <b>Add to Home Screen</b>. If it is not offered in this browser, open this page in Safari and do the same there.'
        : 'Tap the Share button ' + share + ' at the bottom of Safari (or beside the address bar), scroll down, then tap <b>Add to Home Screen</b>, then <b>Add</b>. It opens full screen, like an app.';
    } else if (android) {
      p.innerHTML = 'In Chrome, tap the <b>⋮</b> menu at the top right, then <b>Add to Home screen</b> or <b>Install app</b>. In Samsung Internet, use the menu, then <b>Add page to</b>, then <b>Home screen</b>.';
    } else {
      p.innerHTML = 'This is made for a phone: open <b>' + location.host + location.pathname + '</b> on it. On a computer, Chrome and Edge show an install icon at the right of the address bar.';
    }
    $('a2hs').hidden = S.view !== 'type';
  }
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferredPrompt = e;
    if (S.hint) $('a2hs-install').hidden = false;
  });

  /* ---------- wire up ---------- */
  function init() {
    renderTypes();
    setupMarkup();
    $('version').textContent = APP + ' ' + VERSION + ' · schema ' + SCHEMA;
    $('in-camera').addEventListener('change', function (e) { takeFile(e.target.files[0], 'camera (file input, capture=environment)'); });
    $('in-library').addEventListener('change', function (e) { takeFile(e.target.files[0], 'photo library (file input)'); });
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.isSecureContext) $('btn-live').hidden = false;
    $('btn-live').addEventListener('click', startLive);
    $('btn-live-cancel').addEventListener('click', stopLive);
    $('btn-shutter').addEventListener('click', shutter);
    $('btn-geo').addEventListener('click', function () { askSensors(); locate(); });
    $('btn-compass').addEventListener('click', function () { sensorsAsked = false; askSensors(); });
    $('btn-back').addEventListener('click', function () {
      var i = FLOW.indexOf(S.view);
      if (S.view === 'send' && S.reopened) { show('outbox'); return; }
      if (i > 0) show(FLOW[i - 1]); else show(i < 0 ? (S.ret || 'type') : 'type');
    });
    $('btn-next').addEventListener('click', function () {
      if (S.view === 'photo') { show('details'); return; }
      if (S.view === 'details') {
        var miss = TYPE[S.type].fields.filter(function (f) { return f.req && !(($('f-' + f.id) || {}).value || '').trim(); })[0];
        if (miss) {
          var inp = $('f-' + miss.id); inp.setAttribute('aria-invalid', 'true'); inp.focus();
          inp.setAttribute('placeholder', miss.label + ' is needed'); return;
        }
        show('send');
        (S.bitmap ? scheduleStamp() : Promise.resolve()).then(saveCurrent);
        return;
      }
      if (S.view === 'send') { resetAll(); }
    });
    $('btn-share').addEventListener('click', doShare);
    $('btn-mail').addEventListener('click', function () { if (S.report) setStatus('email opened'); });
    $('btn-marksent').addEventListener('click', function () { setStatus('marked sent'); });
    function side(k) {
      if (S.view === k) { show(S.ret || 'type'); return; }
      if (FLOW.indexOf(S.view) >= 0) S.ret = S.view;
      show(k);
    }
    $('btn-outbox').addEventListener('click', function () { side('outbox'); });
    $('btn-settings').addEventListener('click', function () { side('settings'); });
    $('btn-time').addEventListener('click', function () { side('time'); });
    $('tm-entry').addEventListener('click', function () { side('time'); });
    $('btn-clear-sent').addEventListener('click', function () {
      obAll().then(function (a) { return Promise.all(a.filter(function (x) { return !isOpen(x.status); }).map(function (x) { return obDel(x.id); })); }).then(function () { renderOutbox(); updateCount(); });
    });
    $('settings').addEventListener('submit', function (e) {
      e.preventDefault();
      settings.name = $('s-name').value.trim(); settings.company = $('s-company').value.trim();
      settings.project = $('s-project').value.trim(); settings.to = $('s-to').value.trim();
      settings.units = $('s-imperial').checked ? 'imperial' : 'metric';
      lsSet(LS_SETTINGS, settings);
      if (!S.saved && $('f-project')) $('f-project').value = settings.project;
      $('settings-saved').textContent = 'Saved.';
      renderGeo();
    });
    $('f-project').addEventListener('change', function () { levels(); if (S.file) scheduleStamp(); });
    $('a2hs-close').addEventListener('click', function () { $('a2hs').hidden = true; S.hint = false; lsSet(LS_HINT, true); });
    $('a2hs-install').addEventListener('click', function () {
      if (!deferredPrompt) return;
      deferredPrompt.prompt(); deferredPrompt.userChoice.then(function () { deferredPrompt = null; $('a2hs').hidden = true; S.hint = false; });
    });
    document.addEventListener('input', function (e) { if (e.target.getAttribute && e.target.getAttribute('aria-invalid')) e.target.removeAttribute('aria-invalid'); });
    if (!needsPermission()) listenSensors(); else $('btn-compass').hidden = false;
    readBattery();
    a2hs();
    renderGeo();
    openDb().then(updateCount);
    show('type');
    document.documentElement.dataset.ready = '1';
  }
  init();
})();
