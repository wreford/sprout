/* PULSE's kinds of report, and the text a report is shared as (an email, or a text message from the phone's share
   sheet), written here and read back here. PULSE loads it as a plain script; CORE imports it for the same reader, so
   the format has one owner. Sets PulseShare on the global object. */
(function (g) {
  'use strict';
  var MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function inDays(n) { var d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }

  /* ---------- the kinds of report ---------- */
  var DISCIPLINES = ['Architectural', 'Structural', 'Civil', 'Mechanical', 'Electrical', 'Plumbing', 'Fire protection', 'Envelope', 'Landscape', 'Other'];
  var TRADES = ['General', 'Concrete', 'Steel', 'Framing', 'Drywall', 'Painting', 'Flooring', 'Millwork', 'Glazing', 'Roofing', 'Mechanical', 'Electrical', 'Plumbing', 'Sprinkler', 'Site works', 'Other'];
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
  var optText = function (o) { return o.t + (o.s ? ' ' + o.s : ''); };

  /* ---------- the text ---------- */
  // (feet carry the metres too, so what was measured reads back as it was)
  function metric(m) { return (Math.abs(m) < 10 ? m.toFixed(1) : Math.round(m)) + ' m'; }
  function len(m, units) { return units === 'imperial' ? Math.round(m * 3.28084) + ' ft (' + metric(m) + ')' : metric(m); }
  function subject(r) { return '[TaskIAP] ' + r.typeLabel + ' ' + r.id + (r.project ? ' — ' + r.project : ''); }
  // what a person reads: the id, where and when, then the report's own fields. Every line reads back (read, below).
  function body(r) {
    var L = [], g = r.location || {}, o = r.photo && r.photo.original, x = o && o.exif && o.exif.GPSDecimal, xa = o && o.exif && o.exif.GPS && o.exif.GPS.GPSHPositioningError;
    L.push(r.typeLabel + '  ' + r.id);
    L.push('Project: ' + (r.project || '-'));
    if (r.storey) L.push('Level: ' + r.storey);
    L.push('When: ' + r.time.stamp + ' ' + r.time.utcOffset + (r.time.timeZone ? ' (' + r.time.timeZone + ')' : '') + '  |  ' + r.time.capturedUtc);
    var by = [r.reportedBy.name, r.reportedBy.company].filter(Boolean).join(', ');
    if (by) L.push('By: ' + by);
    if (g.latitude != null) {
      L.push('Where: ' + g.latitude.toFixed(6) + ', ' + g.longitude.toFixed(6) + ' ±' + len(g.accuracy_m, r.units) + (g.altitude_m != null ? ', altitude ' + len(g.altitude_m, r.units) : ''));
      L.push('Map: ' + g.mapsUrl);
    } else L.push('Where: ' + g.error);
    if (r.compass && r.compass.heading_deg != null) L.push('Heading: ' + Math.round(r.compass.heading_deg) + '° ' + r.compass.cardinal + ' (compass)');
    if (o) L.push('Photo: ' + o.name + (x ? ', its own GPS ' + x.latitude.toFixed(6) + ', ' + x.longitude.toFixed(6) + (typeof xa === 'number' ? ' ±' + len(xa, r.units) : '') : ''));
    L.push('');
    Object.keys(r.fieldLabels).forEach(function (k) { L.push(k + ': ' + (r.fieldLabels[k] || '-')); });
    if (r.notes) L.push('Notes: ' + r.notes);
    return L.join('\n');
  }
  function text(r) { return subject(r) + '\n\n' + body(r); }
  // a report in a line: its main field (the first long one, else the first needed), and a progress report's percent
  function mainText(r) {
    var t = TYPE[r.type], f = t && (t.fields.filter(function (f) { return f.type === 'textarea'; })[0] || t.fields.filter(function (f) { return f.req; })[0]), v = f && r.fields && r.fields[f.id];
    return v ? String(v).trim() + (r.type === 'progress' && r.fields.percent !== '' && r.fields.percent != null ? ', ' + r.fields.percent + '%' : '') : r.typeLabel + ' ' + r.id;
  }
  // the report as a field-reports record in the engine's store (decision 52): its raw facts as they came
  function record(r) {
    var g = r.location || {}, o = r.photo && r.photo.original, ex = o && o.exif && typeof o.exif === 'object' ? o.exif : {}, x = ex.GPSDecimal, gps = ex.GPS || {}, num = function (v) { return typeof v === 'number' ? v : null; };
    return { id: r.id, type: r.type, title: mainText(r), project: r.project || '', at: r.time.capturedUtc, level: r.storey || '', location: (r.fields && r.fields.location) || '', fields: r.fields || {}, notes: r.notes || '',
      by: [r.reportedBy.name, r.reportedBy.company].filter(Boolean).join(', '),
      fix: g.latitude != null ? { latitude: g.latitude, longitude: g.longitude, accuracy: num(g.accuracy_m), altitude: num(g.altitude_m), heading: num(g.heading_deg), time: g.fixTimeUtc || null } : null,
      photo: o ? { name: o.name, latitude: x ? x.latitude : null, longitude: x ? x.longitude : null, altitude: x && x.altitude_m != null ? x.altitude_m : null, accuracy: num(gps.GPSHPositioningError), heading: num(gps.GPSImgDirection) } : null,
      compass: r.compass && r.compass.heading_deg != null ? r.compass.heading_deg : null, about: [] };
  }

  /* ---------- reading it back, from whatever a phone made of it ---------- */
  // Text messages arrive with the phone's own lines among them (names, times, Delivered), curly quotes, odd spaces and
  // lines wrapped. A report starts at its id line (or the subject line before it); its lines are the labels above;
  // a line with no label carries on the one before, unless a blank line came first, which ends the report.
  var HEAD = new RegExp('^(?:\\[TaskIAP\\]\\s*)?(?:' + TYPES.map(function (t) { return t.label; }).join('|') + ')\\s+((' + TYPES.map(function (t) { return t.key; }).join('|') + ')-\\d{8}-\\d{4}(?:-\\d+)?)\\b', 'i');
  var STAMP = /^\[?\d{1,4}[\/.\-]\d{1,2}[\/.\-]\d{1,4},?\s+\d{1,2}:\d{2}(?::\d{2})?(?:\s*[ap]\.?m\.?)?\]?\s*(?:-\s*)?(?:[^:]{1,40}:\s+)?/i;   // a chat export's [date, time] Name:
  var NOISE = /^(delivered|read|sent|seen|not delivered|edited|today|yesterday|(mon|tues|wednes|thurs|fri|satur|sun)day)\b|^\d{1,2}:\d{2}(\s*[ap]\.?m\.?)?$/i;
  var HEADKEYS = ['Project', 'Level', 'When', 'By', 'Where', 'Map', 'Heading', 'Photo', 'Notes'];
  // (odd spaces, invisible marks and a typographic minus go; curly quotes stay in what people wrote, and are
  // straightened only where the JSON needs them)
  function tidy(s) { return s.replace(/[\u00A0\u2007\u202F\t]/g, ' ').replace(/[\u200B-\u200F\u2060\uFEFF]/g, '').replace(/\u2212/g, '-').trim(); }
  function json1(s) { try { return JSON.parse(s); } catch (e) { return JSON.parse(s.replace(/[\u201C\u201D\u201E\u2033]/g, '"')); } }
  function read(all) {
    var found = [], unread = [], problems = [], cur = null, key = null, gap = false, json = null;
    String(all || '').split(/\r\n?|\n/).forEach(function (raw) {
      var l = tidy(raw).replace(STAMP, ''), h = HEAD.exec(l);
      if (json != null && !h) { json += l; try { cur.json = json1(json); json = null; } catch (e) { if (/^--- end ---$/.test(l) || json.length > 300000) json = null; } return; }
      json = null;
      if (h) { var id = h[1].toLowerCase(); if (!cur || cur.id !== id) { cur = { id: id, type: h[2].toLowerCase(), v: {} }; found.push(cur); } key = null; gap = false; return; }
      if (!l) { gap = true; return; }
      if (l === '--- report.json ---' && (cur = cur || found[found.length - 1])) { json = ''; key = null; return; }   // the report in full, after its text
      if (!cur) { unread.push(l); return; }
      if (l === '--- end ---') return;
      if (NOISE.test(l)) { cur = null; unread.push(l); return; }
      var k = HEADKEYS.concat(TYPE[cur.type].fields.map(function (f) { return f.label; })).sort(function (a, b) { return b.length - a.length; })
        .filter(function (k) { return l.toLowerCase().indexOf(k.toLowerCase() + ':') === 0; })[0];
      if (k) { key = k; cur.v[k] = l.slice(k.length + 1).trim(); gap = false; }
      else if (key && !gap) cur.v[key] += '\n' + l;
      else { cur = null; key = null; unread.push(l); }
    });
    var reports = found.map(function (c) { var r = c.json && c.json.id === c.id ? c.json : fromLines(c); if (typeof r === 'string') problems.push(c.id + ': ' + r); return r; }).filter(function (r) { return typeof r !== 'string'; });
    return { reports: reports, unread: unread, problems: problems };
  }
  // the lines of one report back into a report, as PULSE built it (only what the text carries)
  function fromLines(c) {
    var t = TYPE[c.type], v = {}, one = function (k) { var s = c.v[k]; return s == null || s.trim() === '-' ? '' : s.replace(/\s+/g, ' ').trim(); }, m;
    Object.keys(c.v).forEach(function (k) { v[k.toLowerCase()] = k; });
    var get = function (k) { return one(v[k.toLowerCase()] || k); };
    var when = get('When'), at = (m = /(\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d+)?)?Z)/.exec(when)) ? new Date(m[1]) : null;
    if (!at && (m = /(\d\d)([A-Z]{3})(\d{4}) (\d\d):(\d\d) UTC([+-])(\d\d):(\d\d)/i.exec(when))) at = new Date(Date.UTC(+m[3], MONTHS.indexOf(m[2].toUpperCase()), +m[1], +m[4], +m[5]) - (m[6] === '-' ? -1 : 1) * (m[7] * 60 + +m[8]) * 60000);
    if (!at || isNaN(at)) return 'no When line I can read, so it was left out';
    var metres = function (s, re) { var q = (re || /±\s*([\d.]+)\s*(m|ft)\b(?:\s*\((-?[\d.]+)\s*m\))?/).exec(s); return q ? +(q[3] != null ? +q[3] : q[2] === 'ft' ? q[1] / 3.28084 : +q[1]).toFixed(1) : null; };
    var where = get('Where'), map = get('Map').replace(/\s/g, ''), pos = /q=(-?\d+\.\d+),(-?\d+\.\d+)/.exec(map) || /(-?\d+\.\d+),\s*(-?\d+\.\d+)/.exec(where);
    var head =/(\d+)\s*°\s*([NSEW]{0,2})/.exec(get('Heading'));
    var photo = get('Photo'), own = /(-?\d+\.\d+),\s*(-?\d+\.\d+)/.exec(photo), by = get('By').split(/,\s*/);
    var fields = {}, labels = {};
    t.fields.forEach(function (f) {
      if (c.v[f.label] == null && !v[f.label.toLowerCase()]) return;
      var s = f.type === 'textarea' ? String(c.v[v[f.label.toLowerCase()]] || '').trim() : get(f.label); if (s === '-') s = '';
      labels[f.label] = s;
      if (f.type === 'seg') { var o = f.options.filter(function (o) { return optText(o).toLowerCase() === s.toLowerCase() || o.t.toLowerCase() === s.toLowerCase(); })[0]; s = o ? o.v : s; if (f.id === 'severity' && o) s = +s; }
      else if (f.type === 'range') s = s === '' ? '' : parseFloat(s);
      fields[f.id] = s;
    });
    var notes = c.v[v.notes] != null ? String(c.v[v.notes]).trim() : '';
    return { id: c.id, type: c.type, typeLabel: t.label, project: get('Project'), storey: get('Level'), reportedBy: { name: by[0] || null, company: by.slice(1).join(', ') || null },
      fields: fields, fieldLabels: labels, notes: notes, time: { capturedUtc: at.toISOString() },
      location: pos ? { latitude: +pos[1], longitude: +pos[2], accuracy_m: metres(where), altitude_m: metres(where, /altitude\s+(-?[\d.]+)\s*(m|ft)\b(?:\s*\((-?[\d.]+)\s*m\))?/) } : { error: where || 'No position' },
      compass: head ? { heading_deg: +head[1], cardinal: head[2] } : {},
      photo: photo ? { original: { name: photo.split(',')[0].trim(), exif: own ? { GPSDecimal: { latitude: +own[1], longitude: +own[2] }, GPS: { GPSHPositioningError: metres(photo.slice(own.index)) } } : 'none in the text' } } : null };
  }

  g.PulseShare = { TYPES: TYPES, TYPE: TYPE, subject: subject, body: body, text: text, record: record, read: read };
})(globalThis);
