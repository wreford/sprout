# Spec: PULSE and TaskIAP Interactive Planning (as built, 03DEC2026)

What these two apps do today, checked in code, so a new architecture can be built to it. How it is coded is mentioned only
where a behaviour depends on it. Tests are in `parametricIDE/test.cjs` (line numbers given). "Untested" means no test
drives that behaviour.

Files read: `pulse/index.html` (197 lines), `pulse/app.js` (988), `pulse/share.js` (196), `pulse/time.js` (111),
`pulse/exif.js` (101), `pulse/manifest.webmanifest`, `workspace/fieldreports.js` (52); `parametricIDE/plan.js` (1431),
`plan-core.js` (250), `plan-smart.js` (75), `plan-layout.js` (93), `plan-net.js` (80), `qr.js` (61),
`demo-site-offices.js` (4, one long line), `workspace/planroom.js` (75); and the CORE and Xtrůd code they hand data to
(`workspace/core.js` takeProgress and takeScheduleChanges, `workspace/time.js` takeInbox, `workspace/schedule-store.js`,
`parametricIDE/app.js` openPlanRoom and planBack, `engine/geo.js`).

---

# Part A. PULSE, the field app

## A1. Overview, on a phone on site

PULSE (Project/Plant Update Live Sensor Evidence) is a single page at `/pulse/`, installable to the Home Screen
(manifest: standalone, portrait, scope `/pulse/`). A person picks what they are recording (ten kinds: RFI, Hazard, As
found, As left, Deficiency, Progress, Delivery, Near miss, Site instruction, Inspection), takes or picks a photo (or
skips it), marks it up with arrows and circles, fills a few fields, and lands on Send. PULSE has already taken a GPS fix,
the compass heading and the phone's tilt, burned a caption strip onto a copy of the photo, and saved the report in an
outbox on the phone. From Send they share it (photos and the report file through the phone's share sheet), email it
(text only), or download the files. The outbox keeps every report until it is marked sent.

Beside the report flow there is Time: tap the work you are on to clock in, tap other work to switch, Stop to clock out.
Each clock-in and clock-out takes a GPS fix. A day's time goes out by share or email.

If CORE has been used in the same browser, PULSE also reads its store: it offers the levels of the project's model,
colours and completes ids and people in the text boxes, writes each report into the store as a field-reports record,
and leaves progress and time in inboxes CORE takes in when it next opens.

The footer carries the demonstration line and the copyright line.

## A2. Features

### A2.1 Report types and their fields
- **What a person can do**: pick one of ten types from a grid; each has a colour, an icon and a one-line hint.
- **Data**: type table in `pulse/share.js` (`PulseShare.TYPES`), shared with CORE. Fields per type: RFI (question*,
  discipline, location, answer needed by: default today plus 7 days); Hazard (what*, severity 1 to 5, made safe yes/no,
  who was told, location); As found and As left (description*, location); Deficiency (trade, location*, description*);
  Progress (activity*, percent 0 to 100 in steps of 5, location); Delivery (supplier*, PO number, condition good /
  damaged / short / wrong item, what arrived); Near miss (what happened*, what could have happened: six outcomes,
  location); Site instruction (instruction*, issued to, cost or time impact none / possible / yes); Inspection (item*,
  result pass / conditional / fail, inspector). * is required. Every report also has project, level and notes.
- **Rules**: a field marked remember (every location field) is prefilled from the last value typed
  (`taskiap.capture.last`). Picking a different type after the report was saved deletes the saved outbox copy (unless
  it was reopened from the outbox). Required fields are checked only when moving from Details to Send; a missing one is
  focused, marked invalid and its placeholder says it is needed. Severity is stored as a number.
- **Offline / phone**: all local.
- **Tests**: the hazard type end to end on an iPhone 13 profile (1913-1927, 2064-2071). Other types untested.
- **Black hat**: the required check reads `#f-<id>`, which a segmented field does not have; harmless today only because
  no segmented field is required. Type colours include green for As left and Progress; against the
  no-green-for-a-summary rule only if a type colour counts as one.

### A2.2 Report id
- **What a person can do**: nothing; the id is shown on each screen.
- **Data**: `<type>-YYYYMMDD-HHMM`, from the moment of the photo (or the type pick if no photo); `-2`, `-3`… when the
  outbox already has that id. Once saved, a report keeps its id.
- **Rules**: ids are local-clock based; two phones in the same minute make the same id (CORE dedupes by id on paste,
  A2.14).
- **Tests**: shape checked in the paste test (1930, regex `hazard-\d{8}-\d{4}(-\d+)?`). Collision suffix untested.
- **Black hat**: identity from type plus minute is fragile across phones; the new architecture should mint ids once
  (the engine's way) and keep this as a display name.

### A2.3 Photo: camera, library, live camera with level
- **What a person can do**: Take photo (the phone camera through a file input), Choose a photo (library), or Live
  camera with level (shown only where `getUserMedia` exists in a secure context): a viewfinder with thirds, a horizon
  line that turns colour when level, and a read-out (tilted n°, camera up or down, facing n° and cardinal). Retake
  clears it. Skip photo goes on without one.
- **Data**: the original file kept unaltered; a working bitmap scaled to at most 2400 px on the long side.
- **Rules**: level is roll under 1.5°; upright is pitch under 5°. Orientation is corrected from EXIF where the browser
  can. A fresh GPS fix is asked for at the moment of the photo.
- **Offline / phone**: works with no network. iOS asks motion and compass permission on the first tap; if refused, a
  Turn on compass button appears.
- **Tests**: untested (the suite's phone runs skip the photo).
- **Black hat**: three ways to take a photo is one more than a phone needs; the live camera exists mainly for the level.

### A2.4 EXIF read
- **What a person can do**: nothing; the photo line shows file, size, pixels, camera model, taken time and whether the
  photo has its own GPS.
- **Data**: `readExif` reads the first 256 KB of a JPEG: make, model, orientation, software, date times and offsets,
  exposure, lens, pixel size, and the GPS block (lat, lon, altitude, time, speed, image direction, datum, horizontal
  positioning error). Decimal position derived as `GPSDecimal`.
- **Rules**: non-JPEG or no EXIF gives none; a broken block gives an error string, never a crash.
- **Tests**: untested.
- **Black hat**: a hand-written parser; keep the outputs (the photo's own position, heading and accuracy matter to
  decision 52), not necessarily the parser.

### A2.5 Markup
- **What a person can do**: Arrow (drag tail to point) or Circle (drag a box), Undo, tap the tool again to scroll.
- **Data**: shapes as `{ kind, from, to }` in the working bitmap's pixel space, recorded in the report with that space.
- **Rules**: a drag under 12 px is ignored. Shapes are pink with a dark halo, width scaled to the image.
- **Tests**: untested.

### A2.6 Stamped copy
- **What a person can do**: see the stamped copy on Send.
- **Data**: a JPEG (quality 0.9) of the marked-up photo with a caption strip below: type and id; `DDMMMYYYY HH:MM` and
  time-zone abbreviation (or UTC offset); `GPS lat, lon ±accuracy` (5 decimals) or GPS not available, then compass
  heading (or GPS course while moving); project and reporter. Named `<id>-stamped.jpg`.
- **Rules**: remade 150 ms after any change (photo, markup, fix, project, type). The original goes along unaltered.
- **Tests**: untested.

### A2.7 Location, compass, level, device
- **What a person can do**: see the fix on Details (lat, lon, accuracy, altitude, speed, fix time) and tap Update; see
  the compass heading.
- **Data in the report**: `location` (lat and lon to 7 decimals, accuracy, altitude, heading, speed, fix time UTC, a
  Google Maps link, source) or `{ error }`; `compass` (heading, cardinal, accuracy, source) or `{ error }`; `level`
  (roll, pitch); `device` (user agent, platform, mobile, languages, screen, viewport, pixel ratio, orientation,
  standalone, touch points, CPU cores, memory, online, colour scheme, connection type and speed, battery).
- **Rules**: high-accuracy fix, 20 s timeout, no cache. Errors are said plainly (refused, no fix in 20 s, unavailable).
  If the fix arrives after the report was saved, the report is rebuilt and saved again. Compass from
  `webkitCompassHeading` (iOS) or absolute orientation alpha, corrected for screen rotation. Units metric or imperial.
- **Privacy**: location stays in the report and its files. The report also carries a device profile (battery, memory,
  connection, user agent) and a Google Maps URL.
- **Tests**: fix kept raw into the store, iPhone 13 profile with a mocked fix (2047-2071); the share text's Where line
  (1927). Compass, level, device: untested.
- **Black hat**: the device profile is close to a fingerprint and is emailed with every report; nothing reads it. A
  Google Maps link is sent while CORE uses a `geo:` link (decision 57). Candidates to drop or reduce.

### A2.8 Project and level
- **What a person can do**: type the project (default from Settings) and a level, with suggestions.
- **Data**: reads the store's `projects` and `model-sites`; the level list is the `storeys` of the model site whose
  project matches the typed name (by id or title). The record stores the project id where one matches, else the text.
- **Rules**: free text is always allowed.
- **Tests**: the model's levels offered (Ground, Upper office) and the project id stored (2064-2071).
- **Black hat**: the Settings default project is a hard-coded demo name (Riverside Tower site offices). `projectOf` is
  written twice (PULSE and `workspace/fieldreports.js`).

### A2.9 Free text with CORE's completion
- **What a person can do**: in Notes and every long field, ids, people, dates and `Action:` / `RFI:` lines are coloured
  and completed from the records on the phone; a tap picks a completion.
- **Data**: imports `workspace/complete.js` and loads the whole store; people are taken from owner, raised, to, chair
  and pm fields that look like First Last.
- **Rules**: if either fails to load, the plain text box.
- **Tests**: 1904-1927 (Action: coloured; rfi-00 completed; a tap picks it).
- **Black hat**: loads every record in the store into the field app to colour a text box.

### A2.10 Send: share, email, download, mark sent
- **What a person can do**: Share with photos; Email (text only); download report.json, the stamped photo and the
  original; Mark as sent; open Everything that will be sent (every value, and the JSON).
- **Data, share text** (`PulseShare.text`, one owner of the format, decision 57):
  - subject: `[TaskIAP] <Type> <id> — <project>`
  - body lines: `<Type>  <id>`; `Project:`; `Level:` (if any); `When: DDMMMYYYY HH:MM UTC±hh:mm (zone)  |  <UTC ISO>`;
    `By:`; `Where: lat, lon ±n m[, altitude n m]` (6 decimals; in imperial, feet then metres in brackets); `Map:` URL;
    `Heading: n° X (compass)`; `Photo: <name>[, its own GPS lat, lon ±n]`; a blank line; one `Label: value` line per
    field; `Notes:`.
  - share: the photos plus `<id>.json` (or `<id>-report.txt` where JSON files can't be shared); where no files can be
    shared, the text with `--- report.json ---` and the JSON inline.
  - email: `mailto:` to Settings' addresses, body is the text, a line naming the photo files to attach by hand, then
    `--- report.json ---`, the JSON, `--- end ---`.
- **Data, the report JSON**: schema `taskiap.pulse/1`, app, version, id, type, title, project, storey, reportedBy,
  fields (by id) and fieldLabels (by label), notes, time (captured UTC and local, stamp, zone, offset, built), location,
  compass, level, device, photo (original's name, size, type, modified, pixels, EXIF; stamped copy's size and pixels;
  markup), units, page URL.
- **Rules**: a completed share marks the report shared; email marks it email opened; a download marks it downloaded.
  Only shared and marked sent count as sent.
- **Offline / phone**: share and email hand off to the phone; nothing goes over the network from PULSE itself.
- **Tests**: the email link carries the level and the id (2071); share text round trip (1924-1960). Share sheet, files
  and status changes untested.
- **Black hat**: four ways out (share, email, three downloads) and five statuses (not sent, email opened, downloaded,
  shared, marked sent) for one idea, sent or not.

### A2.11 Outbox
- **What a person can do**: list reports (newest first, with the stamped thumbnail, first field text, id, status; for a
  progress report whether CORE took it in); Open one back into Send; Mark sent / Mark not sent; Delete (with a confirm);
  Remove sent reports. A count of unsent reports sits on the Outbox button.
- **Data**: IndexedDB `taskiap-capture`, store `outbox`, keyed by id: `{ id, report, stamped, original, originalName,
  status, savedAt, updatedAt }`. Falls back to localStorage `taskiap.capture.outbox-fallback` (report and status only,
  no photos).
- **Rules**: saved on reaching Send, and again when the fix improves. Kept until deleted.
- **Offline / phone**: fully local; this is the no-signal guarantee.
- **Tests**: count of 1 after a save (2071). The rest untested.
- **Black hat**: a second store beside the engine's; the outbox and the field-reports record hold the same report
  twice on the same device.

### A2.12 The report as a field-reports record (decision 52)
- **What a person can do**: nothing; it happens on save.
- **Data**: writes `field-reports/<id>` straight into the engine's store (`engine/store.js` write, version 0):
  `{ id, type, title, project, at, level, location, fields, notes, by, fix: { latitude, longitude, accuracy, altitude,
  heading, time }, photo: { name, latitude, longitude, altitude, accuracy, heading }, compass, about: [] }`. The fix is
  unrounded. `about` (confirmed links to model elements) is kept from an earlier copy of the same id. Triggers in
  `engine/geo.js` place it on the site (report_where, R-tree).
- **Rules**: site coordinates are never stored, only derived. If the store can't load, nothing is said.
- **Tests**: lands with its raw fix, project id and level; placed 19, -10 m on site (2047-2071).
- **Black hat**: this is a direct write, not a proposal. Decision 52 asks for the record; the standing rule says nothing
  writes records except through Changes waiting or the loop. The same report pasted into CORE goes through proposals
  (A2.14). Two paths into one kind.

### A2.13 Progress to CORE's schedule (decision 19)
- **What a person can do**: save a Progress report; Send says what CORE's forecast had for that activity (P80 finish).
- **Data**: appends `{ id, activity, percent, by, at, location }` to localStorage `taskiap.progress.inbox`. CORE
  (`takeProgress`) matches the activity by id or name, sets percent complete directly, adds to the activity's log,
  writes TRACE as testimony, and emits a changed event; unmatched entries stay. CORE also listens for the storage event.
  PULSE reads `activities` and `forecasts` from the store for the note.
- **Rules**: one inbox entry per report id. The forecast note names `finish80` and `asOf` in `DDMMMYYYY`.
- **Tests**: CORE's side only, with an inbox written by the test: the P80 moves three days and says why (1789-1791).
  PULSE writing the inbox and the outbox's CORE state line: untested.
- **Black hat**: a localStorage inbox is a second channel beside the record PULSE already wrote. Progress applies
  without Changes waiting (sanctioned by decision 19, but it is a direct write).

### A2.14 CORE's Field reports app (counterpart, decision 57)
- **What a person can do (in CORE)**: Paste from a text: paste one report or a whole thread; Read it lists reports to
  propose (title, when, where, project, level), skipped ones with the reason, lines it couldn't read, and lines that are
  not part of any report; Propose turns each into a proposal in Changes waiting; apply each from the cards. Import also
  routes a PULSE paste here (`isPulse`).
- **Data**: `PulseShare.read(text)` returns `{ reports, unread, problems }`; each report goes through
  `PulseShare.record` to the record shape in A2.12, project matched to an id. Proposals: `{ kind: "add", feature:
  "field-reports", target: { app: "field-reports" }, fields: rec }`.
- **Rules (the reader)**: a report starts at its id line (optionally after the subject); chat stamps (`[date, time]
  Name:`), phone lines (Delivered, Read, Today, weekday, a bare time) end a report and are listed as unread; a line with
  no label continues the previous one unless a blank line came first; odd spaces and invisible marks are removed; if
  `--- report.json ---` follows, the JSON is used instead (curly quotes straightened); When is read from the UTC ISO or
  from `DDMMMYYYY HH:MM UTC±hh:mm`; no readable When is a problem, not a guess; feet are turned back to metres.
  Skipped: same id already in CORE, same type plus time plus title already in CORE, already waiting, pasted twice.
- **Offline / phone**: all in the page.
- **Tests**: 1904-1962 (two proposals and one skipped; five unread lines; applied records with raw fix; pasted again all
  skipped; junk listed; in the list, in search, linked from the RFI its text names; drawer shows the fix with accuracy
  and a `geo:` link, not editable; Action: and RFI: lines make records linked back). The Import route: untested.
- **Black hat**: the reader is sturdy and has one owner; keep the format, it is the only sync PULSE has across
  devices. A progress report pasted in does not move percent complete (decision 57), so progress behaves differently by
  route.

### A2.15 Time
- **What a person can do**: enter a name once; find the work; tap a scope to clock in (switching books the running one);
  Stop; Throw it away; +1, +2, +4 hours on any scope; add their own piece of work; see today's total and entries;
  Remove an entry; Share today's time (CSV and JSON files) or Email it. A banner on the first screen says what they are
  on.
- **Data**: localStorage `taskiap.pulse.time` (entries: id, person, scope, scope name, date, start, end, hours, GPS in,
  GPS out, note, sent, source), `taskiap.pulse.running` (scope, at, person, gps), `taskiap.pulse.custom` (own scopes, id
  `own-<slug>`), name in `taskiap.capture.settings`. Scopes: CORE's IWPs, and CWPs with no IWP, from
  `workspace/data.js` (the demo's records, not the store), grouped by project, plus five general codes. Each booking also
  goes to `taskiap.time.inbox`; CORE's Time app (`takeInbox`) adds them as Draft time records when it opens. Share
  formats: `time-YYYY-MM-DD.csv` (id, person, scope, scope name, date, start, end, hours, lat/lon/accuracy in, lat/lon
  out) and JSON schema `taskiap.pulse.time/1`; email subject `[TaskIAP] Time DDMMMYYYY, <name>, <h> h`.
- **Rules**: hours rounded to the quarter, never under 0.25. Fix: high accuracy, 8 s timeout, up to 60 s old. CORE caps
  hours at 24 and takes the project from what CORE has in view, not from PULSE.
- **Offline / phone**: all local; the GPS fix may fail and the entry goes without.
- **Tests**: only that the scopes load with work packages (2069). Clocking, switching, sharing, the inbox and CORE's
  intake: untested.
- **Black hat**: Remove deletes the entry in PULSE but not the copy already in CORE's inbox. Two id formats for time
  entries. Scopes come from demo data, not the store. Email marks the day sent before anything is sent. Time is not a
  record in the store, unlike reports. Candidate: time entries as records through the same path as reports.

### A2.16 Settings, install hint
- **What a person can do**: set name, company, default project, default email addresses, units; dismiss or use the Add
  to Home Screen hint (wording for iPhone Safari, other iPhone browsers, Android, desktop).
- **Data**: localStorage `taskiap.capture.settings`, `taskiap.capture.a2hs-dismissed`.
- **Rules**: kept on this phone only.
- **Tests**: untested.

### A2.17 Offline and install
- **Behaviour**: there is no service worker. Once loaded, capture, outbox, time and sharing work with no signal; a cold
  start with no network does not load PULSE (it needs the page, the scripts and Google Fonts). PULSE is in the
  download-as-one-file build (`offline/site.js`), and opens from it (test 2570-2576).
- **Black hat**: the app's promise is no signal on site; it keeps data offline but cannot start offline from the
  Home Screen. Candidate: an offline shell.

---

# Part B. TaskIAP Interactive Planning, the planning room

## B1. Overview, on a shared screen with trades on phones

The room is `parametricIDE/plan.html`. A facilitator opens it on a big screen from CORE (Plan it with the crews, on a
schedule), from Xtrůd (Plan together), or from its own start page (plan the whole project, plan the work packages, the
demo warehouse, the site offices in detail, or a saved room file). The screen shows a four-letter room code and a QR
code. Each trade joins on its own phone: scan, type a name, pick a trade. The room moves through rounds: Review (last
session's commitments, kept or not and why), Join, Pull (how long each piece takes, what it waits for, what is in the
way, who clears it and by when), Plan (the critical path in red, the finish against the due date, where one more
person saves the most), Commit (each trade commits to its work or says why not), and Results. The screen opens on a
sticky-note wall: notes in the week they start and their trade's lane, dragged to move, strung together to link, new
ones thrown up by the host or from phones. Every change is worked out at once and every phone sees it. At the end the
room saves back: into TaskIAP's schedule for a CORE project, or into the Sprout model for an Xtrůd model.

There is no server. Phones in another tab use a BroadcastChannel; phones on the same Wi-Fi use a relay
(`offline/relay.py`) the computer runs; phones anywhere connect by WebRTC, introduced through the public ntfy.sh
mailbox; and by hand, an invite link and a reply link (or QR codes).

The start page carries the demonstration line and the copyright line; the host screen and the phone screens do not.

## B2. Features

### B2.1 Opening a room (the packet)
- **What a person can do**: from CORE, Plan it on a project's schedule (or its work packages); from Xtrůd, Plan
  together; from the start page, pick a project for each of the two jobs, the demo, the site offices, or open a saved
  room file; reopen a room kept in this browser (rename, forget).
- **Data**: a packet `{ v, title, doc, project, made, start, week, holidays, acts, gates, crews, authorities, hash,
  image, mode, group }`; each act `{ n, t, a, d, f, s, c, k, l: [[pred, FS|SS|FF|SF, lag]], m, due, es, ef, nb, done,
  o, cm, tid, ins, cost, risks }`; days are day numbers since 01JAN1970. Handed over in localStorage
  `taskiap.packet.<id>` and the URL `#pk=<id>` (only the newest is kept); or packed into the URL `#p=` (deflate,
  base64url); or `#demo`, `#site-offices`. Built three ways: Xtrůd's `packetOf` from its own schedule; CORE's
  `workspace/planroom.js` from the store's activities and WBS (whole project: lanes by phase; work packages: lanes by
  CWA, notes by IWP or CWP, EWP and PWP as gates passed when issued or delivered); and a frozen copy of the site offices
  (`demo-site-offices.js`), which also serves as a template that adds gates, crews and the picture when CORE plans that
  one project. Xtrůd also keeps `taskiap.plan.last`.
- **Rules**: a packet over the browser's storage drops its picture, then refuses with a message. An unpacked link is
  capped at 8 MB inflated. A saved room file must have `taskiapRoom` and a code of 3 to 10 capitals; a clash gets a new
  code.
- **Tests**: Plan it from CORE opens on TaskIAP's schedule (2247-2260); from Xtrůd (2327-2329); demo (2383); site
  offices only through CORE's site-offices project. Saved room file, `#p=` links, rename and forget: untested.
- **Black hat**: three packet builders and a frozen copy of one project's plan (with a hard-coded project id in
  `planroom.js`). As an app over the engine, one builder reading records is enough.

### B2.2 Rounds, clock, pause, freeze, auto-advance
- **What a person can do**: Next and Back between rounds; a three-minute clock (a minute more, stop); pause the room;
  freeze edits while the room talks; nudge phones that aren't ready; auto-advance when everyone is ready; chimes and a
  spoken announcer (en-CA) if switched on.
- **Data**: in the room state (B2.12).
- **Rules**: Review only when there are commitments from last time (from `committed :` on the model's work, else
  `taskiap.promises.<doc>`). Paused or frozen rooms refuse phone edits with a message. Time per round is kept,
  excluding pauses.
- **Tests**: the last round stays last, pause stops the clock and gives it back (2500-2510). Freeze shows (2393).
  Auto-advance, nudge, chimes, announcer: untested.

### B2.3 Joining (phones)
- **What a person can do (host)**: show the code big (Q), Phone here (opens a phone in a new tab), Invite a phone
  (one-use invite as link or QR), Scan a reply (camera reads the phone's reply QR), Paste a reply, copy a watch link,
  turn internet joining off. **(phone)**: scan, type a name (24 characters), pick a trade (or Just watching), mark
  ready.
- **Data**:
  - URL hashes: host `#host=<code>`; phone `#room=<code>` (same browser), `#q=<code>.<topic>[&via=lan]` (Wi-Fi or
    internet), `#join=<packed offer>` (invite), `#reply=<packed answer>`, `#watch`.
  - BroadcastChannels: `taskiap-plan-<code>` (messages `{ to: "host" | "all" | <pid>, ... }`), `taskiap-replies` (a
    reply link carried to the host tab).
  - Mailbox (ntfy protocol, `https://ntfy.sh` or `/relay` on the LAN): topics `<topic>-s` (WebRTC offers and answers),
    `<topic>-up` and `<topic>-down` (room messages carried by the relay when direct fails). STUN: Google and Cloudflare.
  - Phone identity: sessionStorage `taskiap.pid`; name in sessionStorage and localStorage `taskiap.name`.
- **Rules**: the relay is used only when the page is served by it (a meta tag and `/relay/ping`). A phone reconnects
  with back-off (1 s doubling to 15 s), only while visible; says Connected, Connecting, Reconnecting, Offline or
  Disconnected; queues its changes while the link is down. An invite connects once. A phone pings when quiet; the host
  answers. Hello is repeated every 2 s until the room lists the phone, and the name screen returns after 15 s. Room
  updates to the relay are sent in order, a newer state replacing one still waiting. From `file:` the join link points
  at taskiap.com. The phone keeps the screen awake while planning.
- **Privacy**: WebRTC offers (with network addresses) pass through public ntfy.sh unless switched off; the plan itself
  goes phone to screen directly or through the local relay.
- **Tests**: Phone here (2330-2331); LAN relay, one phone direct and one through the relay (2511-2546); ntfy.sh is
  mocked as an empty mailbox (22-23), so internet joining is untested; invite, reply, scan, watch link: untested.
- **Black hat**: four ways in plus a fallback inside one of them; `ICE` and `iceDone` are written twice (plan.js and
  plan-net.js, with different STUN lists). Candidate: one transport, owned by the engine's future sync (SYNC.md).

### B2.4 The phone's view
- **What a person can do**: see the round and what to do; the trade's own work as cards with a mini timeline; set
  days (presets, hold to repeat), short and long days, why the days changed, cut days by adding people, what it waits
  for (and half overlap), move a week later or earlier, add a constraint (kind, suggested words, who clears it, when),
  clear one, commit (swipe right) or not yet (swipe left, with a reason), answer the review (kept or not, why), throw
  a sticky note (words, days, trade, after what), resend or drop a note not yet on the wall, react, raise a hand, vote,
  fist of five, crew check-in, filter, help, add commitments to the phone's calendar (.ics).
- **Data**: messages to the host `{ t, pid, ... }` with t in hello, packet?, ping, pick, ready, react, vote, hand,
  fist, checkin, note (v 1: id, text, days, crew, after), kept, set (days, crewSize, fast, slow, why, notBefore,
  needs, overlap), constraint, clear, promise. From the host: packet (pv), state, pong, nope, who.
- **Rules**: a change shows on the phone at once and is laid over the room's updates until the room has it, or six
  seconds. Days today are counted on the phone's local date. Haptic buzz on changes.
- **Tests**: pick, days, promise (2331-2334); constraint holds work and phone shows it is critical (2343-2365); sticky
  note from a phone (2425-2452); .ics format (2395, 2418-2419). Vote, fist, hands, check-in, reactions, review
  answers from a phone: untested.

### B2.5 Host validation of phone messages
- **Rules**: every message is checked before it touches the room: pid `[\w-]{1,40}`; text trimmed and stripped of
  control characters (name 24, constraint 120, why 60 or 80); numbers must be numbers; days 1 to 999 (0 for
  milestones); crew size 1 to 200; notBefore at most ten years past the start, dropped if nothing would hold it;
  needs only names in the plan, never itself; a loop is refused with its path named; at most 40 constraints a piece,
  300 notes a room; a trade must be in the plan; unknown kinds change nothing. Unknown players are asked who they are.
  During a replay, edits are refused with a message. A note's id makes a resend count once; a later note version is
  ignored.
- **Tests**: 2425-2452 (bad notes ignored, resend once, wrong shapes change nothing); loop refused (2338).

### B2.6 The wall (sticky notes)
- **What a person can do (host)**: drag a note to another week (start no earlier than that Monday) or lane (trade or
  area); drag from a note's dot to another to link; double-tap, + Note or Shift+N for a new note; tap to edit words and
  days; Delete takes off only notes added in the room; keyboard moves.
- **Data**: in the room's per-work changes: `added`, `nb`, `crew`, `area`, `needs`.
- **Rules**: a note dragged before what it waits for snaps back and says what holds it; loops refused; work from Xtrůd
  keeps its name (its words become a note on it).
- **Tests**: 2474-2497.

### B2.7 The schedule's math (critical path, calendar, chances)
- **What it does**: works the dates out after every change: forward and backward pass on working days with FS, SS,
  FF, SF and lags, gates fixing a day, start-no-earlier, open constraints holding work to the day after their date;
  float, critical path, milestones met or late, free float. A calendar of 1 to 7 working days a week less holidays
  (holidays edited in the room). Monte Carlo (`chances`): 400 runs (120 over 150 pieces), seeded xorshift, triangular
  between fastest and slowest; gives each milestone's chance of its due date, P50 and P80 finish, and how often each
  piece drove the finish.
- **Rules**: the room's dates must equal Xtrůd's (test). An assumed range where none is given.
- **Tests**: same dates as Xtrůd for all 10 (2321-2326); after the room, Xtrůd agrees on every date (2363); edges: SF
  float, loop named, 20,000-piece chain, weekend due dates, empty and broken calendars, FF free float (2403-2422);
  chances exist (2363).
- **Black hat**: a second critical path and a third Monte Carlo (ARCHITECTURE.md lists both), and its own working-day
  calendar beside `engine/time.js`. The assumed range is drawn on cards as four fifths to half again (`rangeOf`), but
  `chances` assumes 0.9 to 1.3 times: the card and the chance disagree.

### B2.8 The board, views and analysis
- **What a person can do**: timeline by trade or by area (lanes fold), network view, wall view; zoom, fit, look-ahead,
  find (/); the critical-path line; weekends and months shaded; ghosts of where work came in; people on site by week
  against each trade's limit; checks (loose ends, crews over limit and what could move); variance against the opening
  plan; near-critical work; make-ready constraints by week; this week's work; takt by area; a finish verdict and tiles;
  the star where one more person saves most; card sheets (story of every change, float, risks, cost, notes, TaskIAP
  records that point at it, see it in the model).
- **Data**: card sheet links read `workspace/data.js` (the demo's records) and link to CORE's site-offices pages; see in
  the model writes `pide.focus` for Xtrůd.
- **Tests**: board extras (2399-2400); network view draws 10 (2356); layout presets and blocks (2454-2472). Takt,
  crew chart, variance, near-critical: untested beyond the board drawing.
- **Black hat**: card-sheet links come from demo data, not the store, and assume the site-offices project.

### B2.9 Bold features (all off until switched on)
- **What**: make-the-date assistant (fewest added people to make a late milestone, then Apply), on-time gauge (a dial
  red to green), contention heat, fist of five, crew check-in, takt, fog in the pull, confetti, reactions on cards.
- **Data**: `taskiap.prefs` (`bold`).
- **Tests**: assistant, undo and redo, gauge on and off (2380-2400). The others untested.
- **Black hat**: nine optional features in a room that already opens simple. Candidates to drop: confetti, fog, heat.
  The gauge's green end shows a summary in green, against the owner's rule.

### B2.10 Facilitation tools
- **What**: spotlight a card; Try changes (keep or discard); undo and redo (60 steps); a yes-or-no vote; replay the
  session (R); this round's changes; rename; presenter mode; dark; full screen; command palette (Ctrl+K, about 60
  actions) and keys; layout editor (blocks in main or side, presets, share a layout as text `TASKIAP-LAYOUT:<base64>`).
- **Tests**: spotlight, freeze, Try discarded, palette size (2384-2398); layout (2454-2472); replay toggle, palette
  search, Escape, wrapped layout, dark sheets (2500-2510). Vote: untested.
- **Black hat**: a layout editor with presets and sharing for a room that has one screen.

### B2.11 Results and saving back
- **What a person can do**: see the plan, the constraint log, commitments, the week's work; download constraints CSV
  (`constraints-room-<code>.csv`); copy or email a summary (cut at 1800 characters); copy as Sprout; print; save the
  room as a file (`planning-room-<code>.json`); Save to the project's schedule.
- **Data out**:
  - A CORE project: each moved activity is queued in localStorage `taskiap.schedule.edits` (`{ id, set: { start,
    finish }, said, from: "TaskIAP Interactive Planning", at }`); CORE (`takeScheduleChanges`) applies the queue
    directly when it opens or hears the storage event, logs it in the activity's history, and emits a changed event.
  - An Xtrůd model: `pide.planback` (the result: per-work days, fast, slow, why, needs, overlap, crew size,
    constraints, promise, note, notBefore, crew, area, added, due, recommit, and a session summary with PPC); Xtrůd
    offers it and writes it into the Sprout (`applyBack`) as one undo step: days, after lists, `starts-with`, crew
    size, `committed :`, gates from dated constraints (engineering-package and others), comments for open constraints,
    and a `planning-session [...]` line.
  - Live, while planning: `pide.planlive` (Xtrůd shows a pill).
  - Last Planner memory: `taskiap.promises.<doc>` (commitments), `taskiap.ppc.<doc>` (last 12 sessions' PPC with
    reasons), `taskiap.reliability.<doc>` (kept / committed per person).
- **Rules**: the demo room never saves back. A commitment from last time not made again comes off the work.
- **Tests**: a phone's change written into Sprout as one undo step, listed in Xtrůd (2336-2338); gate, starts-with,
  Xtrůd agrees, promise on the Gantt, next room starts with review (2357-2365); CORE's schedule moved by the room
  (2253-2260); due date carried back (2394); range back as fastest and slowest (2511). CSV, email, print, room file,
  copy as Sprout (other than through the wall test 2497): untested.
- **Black hat**: saving into CORE is a direct apply through a localStorage queue: no Changes waiting, and no TRACE
  entry naming a person. `taskiap.reliability.<doc>` is written and never read, and is a per-person score.
  `awards` in `plan-core.js` (Critical-path hero, The realist...) is exported and unused, and ranks people; the test
  checks it is not shown (2338). Both are candidates to drop.

### B2.12 Room state and persistence
- **Data**: the whole room in localStorage `taskiap.room.<code>`: packet, base, players, per-work changes, log, undo,
  redo, history (up to 400 snapshots of all changes, for replay), lookback, poll, timer, notes, layout of the round.
  Host settings in `taskiap.prefs`.
- **Rules**: saved 150 ms after each change; a refresh resumes the room. Writes that exceed storage fail silently.
- **Tests**: rooms are cleared between tests; resume after refresh untested.
- **Black hat**: one key holding the packet, the image and 400 snapshots can outgrow localStorage, and then the room
  stops saving without saying so.

### B2.13 QR codes
- **What**: `qr.js` makes QR codes (byte mode, L or M, versions 1 to 40) as SVG for the join link, invite and reply.
  The host reads a phone's reply QR with the browser's `BarcodeDetector` where it exists.
- **Tests**: used in every join test; no direct test of the encoder.
- **Black hat**: `workspace/control.js` has its own `qrMatrix` and `qrSvg` (the Scan for CORE tile). Two QR encoders.
  PULSE does not scan QR tags yet (decision 52, next).

---

# Part C. Closing lists

## C1. Every channel to CORE or Xtrůd other than records

PULSE:
1. `taskiap.progress.inbox` (localStorage, plus CORE's storage-event listener): progress percent to CORE's schedule.
2. `taskiap.time.inbox` (localStorage): time bookings to CORE's Time app.
3. Share text, email body and report.json (`taskiap.pulse/1`), read back by CORE's paste (`PulseShare.read`).
4. Time CSV and JSON (`taskiap.pulse.time/1`) by share or email (CORE does not read these back).
5. Script imports of CORE's code: `workspace/complete.js` (text boxes), `workspace/data.js` (time scopes),
   `engine/store.js` (reads activities, forecasts, projects, model-sites, field-reports; writes field-reports).
6. Its own IndexedDB outbox and localStorage settings (not shared, but a second store of the same reports).

Planning room:
1. `taskiap.packet.<id>` plus `#pk=` (CORE or Xtrůd to the room); `#p=` packed links; `taskiap.plan.last` (Xtrůd).
2. `taskiap.schedule.edits` (room to CORE's schedule, read by `schedule-store.js` and CORE).
3. `pide.planback`, `pide.planlive`, `pide.focus` (room to Xtrůd, with Xtrůd's storage-event listener).
4. `taskiap.promises.<doc>`, `taskiap.ppc.<doc>`, `taskiap.reliability.<doc>` (room to its next session).
5. `taskiap.room.<code>`, `taskiap.prefs`, `taskiap.name` (room's own).
6. BroadcastChannels `taskiap-plan-<code>`, `taskiap-replies`; the ntfy.sh or relay mailbox; WebRTC data channels
   (room to phones).
7. Script imports: `workspace/planroom.js`, `workspace/schedule-store.js`, `workspace/data.js`, `engine/time.js`.
8. Files: room JSON, constraints CSV, Sprout text to paste, summary text, .ics.

## C2. Duplicates of engine logic

- Critical path: `plan-core.js cpm` (third copy, with Xtrůd's `schedule.js` and `workspace/fmc.js`; ARCHITECTURE.md).
- Working-day calendar: `plan-core.js calendar` beside `engine/time.js` (addWork, nextWork, workdays), used by the
  phone too.
- Monte Carlo: `plan-core.js chances` (third copy, with `engine/fmc.js` and Xtrůd's forecast), with its own default
  range that disagrees with the room's own cards.
- Dates: month names and `DDMMMYYYY` formatting written four times in PULSE (`app.js` twice, `share.js`, `time.js`);
  `engine/time.js` is meant to be the only copy (PULSE is plain script, so it can't import it as it stands).
- QR: `parametricIDE/qr.js` and `workspace/control.js` (`qrMatrix`, `qrSvg`).
- WebRTC set-up: `ICE` and `iceDone` in both `plan.js` and `plan-net.js`.
- `projectOf` in `pulse/app.js` and `workspace/fieldreports.js`.
- Packet building: Xtrůd `packetOf`, CORE `planroom.js` (three functions), and the frozen `demo-site-offices.js`.

## C3. Against CLAUDE.md or DECISIONS.md

- People apply; nothing writes records except through Changes waiting or the loop: PULSE writes field-reports records
  directly (decision 52 asks for the record; the paste path proposes, decision 57); progress applies directly
  (decision 19 allows it); the room's schedule changes and PULSE's time apply in CORE directly, with no proposal, and
  the room's with no TRACE entry naming a person.
- Engines talk only through records: every channel in C1 bypasses records.
- One of everything: C2.
- Never rank people: `taskiap.reliability.<doc>` keeps a per-person kept ratio; `awards` names people (unused).
- No green for a summary: PULSE shows the GPS fix and Saved in green (`--ok`); the room's on-time gauge ends in green.
- Every workspace app carries the demonstration disclaimer: the room's host and phone screens don't (only its start
  page). It will need it as an app over the engine.
- Location is personal data, never in telemetry (decision 52): kept, but each report also sends a device profile and a
  Google Maps URL, and the room sends WebRTC offers through public ntfy.sh by default.
- No real client data: none seen; demo names only. The default PULSE project is a demo name hard-coded in settings.
- ARCHITECTURE.md says PULSE reads the store to tag reports against activities; today it does that only for the
  progress forecast note and the free-text completion, not as a tag on the report.
