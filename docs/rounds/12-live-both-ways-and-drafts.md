# Round 12: live both ways, and the editor's drafts (06DEC2026)
Two things rounds 9 and 11 left open (the assistant's choices; decision 82).
- **Architecture: live both ways.** One listener each side on the store's channel (`taskiap.store`, which round 9 already
  announced on), a burst taken as one after a tenth of a second. CORE (`workspace/core.js`) reads the kinds named again
  from the store into its records, updates what it last kept (so it never writes them back), indexes again and redraws
  the page; while a box is being typed in, the redraw waits until it's left. A 2.0 app (`2/host/worker.js`) notes the
  kinds each of its turns read; when one of them is heard, it gets its begin event again with the project it has in
  view, so its own `opened` reads them anew (no app changed; the editor ignores a begin marked `again`). Two CORE tabs
  are now live to each other too. Round 9's open question: the events CORE's own writes queue are marked done in the same
  transaction when no 2.0 page listens for `changed` (`engine/store-worker.js`), so they no longer pile up.
- **IDE: a draft in SQLite.** Edits not saved go to `drafts(name, n, at, base, source)`, only ever added (triggers
  refuse update and delete), through a new effect `[name, base, source] draft`: written when typing rests 1.5 s (a
  code-edit's new `rest` message, `tab.js`), a card closes, cells are added, moved or deleted, another page opens, or the
  tab is hidden with edits not saved (the worker runs a `leaving` event first). `read` gives a page's `draft` when its
  newest row was made from the version now latest; the editor shows "Draft from 06DEC2026 14:05: keep or discard"; Keep
  brings the cells back (unsaved), Discard adds an empty row, Save makes it old (`2/editor/editor.sp`, 166 → 183 lines).
- **Tests.** `node 2/sprout/tests.js`: 205 (CORE's own write leaves its event done; drafts refuse update and delete; the
  editor's tests cell three more steps for `drafting`). Site suite: the one-store test now keeps both tabs open with no
  reload (rfi-004 answered in CORE appears in the open 2.0 app; closed there, the open CORE drawer and row follow; no
  `changed` events left waiting); the editor test reloads after the counter's unsaved 7, finds the draft offered, keeps
  it, saves, and after another reload no draft is offered. All passed except the expected source/files.json line.
- **Open questions.** Daily's `opened` resets the day being looked at, so a CORE write to `orgs` moves it back to today
  (should `opened` keep what's already in view?). A new page never saved has drafts but nothing offers them (`read`
  needs a version). CORE re-reads a whole kind on each message (fine at this size; ids on the channel at a giga project's).
  Not dogfooded in the editor this round: both parts were host and CORE code, and the editor's own cells were written as
  files.
- **Reflection.** Learned: the channel and the begin event were already the right shapes; live updates were two
  listeners, not a protocol. Library next: ring 3 could have `one-of [x, list]` (the editor wrote a six-way `match` to ask
  whether an event is one of several). Editor: better: a phone that drops the page loses at most a second and a half of
  typing; still painful: no page out as a file. Awkward in Sprout: a field read from an event that may lack it fails, so
  the host had to send `again : false` on every first begin; an optional field (`event again or false`) would help.
  Almost copied: a second `heard` event handled by seven apps, when `begin` already does it. 1.0 still does better: it
  shows who changed a record and when in its drawer as it happens; 2.0 redraws silently.
- Next revision: an app's `opened` keeps what's in view (the daily report's day), and drafts for pages never saved; then
  the schedule (re-plan item 2).

[All the rounds](../ROUNDS.md)
