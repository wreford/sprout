# Round 15: the IDE built into Sprout, always available (06DEC2026)
The owner: yes to an editor in every app, on the assistant's three conditions (loaded only when asked for; edits are
drafts, live for the editor only, until saved as a version; "here be dragons" visible). Decision 84.
- **Edit, in place** (`2/apps/app.html`, `2/host/worker.js`, `2/host/tab.js`, `2/editor/editor.sp`). Every app's shell
  has an Edit button (a deliberate tap, never a gesture). The worker fetches the editor only then, parks the app (its
  code, state and views) and runs the editor over it on the app's own page: the preview is the app's live state (the
  records it shows now, not a copy started again), the cells beside it on a wide screen; on a phone the app stays on
  top (a third of the screen) and the cells scroll under it. Done keeps edits not saved as a draft and runs the app again
  as saved: a new version if Save made one (its state kept unless its start changed). The page says plainly, every time
  it's open, that it's shared: "Here be dragons: rfi is shared. Everyone who opens it gets what you Save; until then your
  changes are a draft, seen only here." The standalone editor stays for new pages; in place, its page list and new-page
  box are left out. The card's own Done is now Close (one Done on the screen).
- **Round 13's pains, fixed.** An app's page opens in the editor whether or not the app has run in this browser (Edit is
  on the app; the shell seeds its page). A page naming a cell not written yet now runs: its cells are run with
  `keepGoing`, so the mistake is only where that cell is used (a tests.js check: the counter with an update case and a
  test calling `halved`, unwritten, opens from its start). Found on the way: `openApp` kept the previous app when none of
  a page's versions ran (tests.js opened the toolbox talks in place of the counter); it starts from none now.
- **What was taken from the inspirations, and why.** HyperCard: browse and edit as two modes, Edit a button; user levels
  not taken (one author level until approval exists; script level is what the console is). Smalltalk: inspect through the
  console (a value as a cell's output: fields as a tree, records as a grid; `why` was already on every open card), and
  fix and continue: a preview event that fails is kept, the mistake says its line with Open line N, and Run it again
  sends the event to the fixed page. Jupyter: already there (each cell's output under it, stale and pulse as run state).
  NewtonScript's soups: the console's `"rfis" records` is the records browser (any kind, as a grid); no separate browser.
  irb, Lua, Io: the console, one line, a Sprout step with `state` (the live state) and the page's cells in reach
  (`run-step`, a host word), on top of the app pane so it's always in reach; a value it gives opens at once (the
  inspector); a step that would save says so ("Not carried out: rfis save [id : …]") and runs for real only on Run it. Rebol: the editor's own words stay few (Edit, Done, Close, Save, Run it, Run it again).
- **Dogfood.** Toolbox talks, through its own Edit at phone size (390×844, touch): the `talk-box` cell's chip changed from
  "2 signed" to "2 of 8 signed" (20 keys typed one at a time), the preview showed it at once on the live talks, Close,
  Save (version 2), Done: the app shows it. The committed file is the source read back from SQLite, character for
  character. Painful, and fixed: typing a `{` mid-text made the page stop reading, the preview went away, the whole
  editor was drawn as another tree and the text area made again, so the caret jumped to the end and the next 15 keys
  landed after the last line. Now the preview stays while the page doesn't read (drawn by the last page that read), so
  nothing jumps under the fingers.
- **Flaky editor test, found and fixed** (the coordinator's ask; its own commit). The two 2.0 editor site tests failing
  about one run in three were the test reading the page one event behind, not a draft changing a save: typing that
  paused sent its rest event (round 12's draft) 1.5 s later, and its view was taken by the next step's wait as the
  answer to its click; every later step then read the view before its own. The tab now isn't idle while a rest is due.
  Twelve runs of the editor part before: 4 failed; after: 9 of 9 passed, and it passed in three full suites.
- **Numbers** (software Chromium here; phones emulated). App start-up without Edit, RFI on a phone, reload to the first
  view idle, median of 7, before and after alternated twice: 841 and 684 ms before, 732 and 715 ms after: the same within
  the noise, and no request for the editor until Edit is tapped (checked). Edit opening, tap to the editor drawn: RFI 514
  ms on a phone and 590 ms on a desktop (its 250-line page checked), Toolbox talks 230, 135, 151 ms. A keystroke in edit
  mode, key to view drawn (Toolbox talks, 20 keys): medians 44 to 61 ms, the worst 64 to 179 ms; the worker's own time
  for a key in RFI 44 ms.
- **Tests.** `node 2/sprout/tests.js`: 244 (the unwritten cell; the editor's tests cell: `cell-at`, the preview from the
  live state). Site suite, a new 2.0 test on a phone: Edit on RFI opens its page in place marked shared, the preview
  RFI's live records with no sideways scroll; the title cell typed into shows "RFIs log" in the preview at once; the
  console gives `state rfis count`, inspects `state rfis 1` (its fields), and a save step isn't carried out; Done shows
  "RFIs" again and another tab gets "RFIs"; the next Edit offers the draft; Keep, Save, Done: the app runs "RFIs log". The
  site suite: 415 ok, the only failure the expected source/files.json line; Toolbox talks' test now reads "2 of 8 signed".
- Lines: about 145 added and 35 removed in code and tests (editor.sp 183 → 218, worker.js 344 → 377); nothing made
  obsolete was left (the in-place editor reuses the editor's own cards, preview and drafts; the apps list's line pointing
  at the standalone editor now names Edit). Three phone screenshots (iPhone 13) are in 2/log.html's 06DEC2026 strip.
- **Open questions.** Who may Save a shared page (approval, the next step the owner named)? User levels then: most people
  browse, some author, few script? Should Done carry the preview's state back (it holds events that weren't saved, so
  not now)? A tap on a value in the app to inspect it (Smalltalk's way) needs views to say which cell drew them; the
  console does it by name for now.
- **Reflection.** Learned: the editor already was an app, so "built in" was parking one app and running another in the
  same worker: 45 lines of host, no new protocol. Library next: none for this round; ring 3's `one-of` (still) would
  shorten the editor's update. Is the editor better: yes, it is one tap from any app on the records you're looking at;
  still painful, long lines on a phone scroll sideways and there is no find. Awkward in Sprout: a host word can't be
  tested in a page's tests cell (the referee has no host), so the console is tested only in the browser. Almost copied:
  a second preview for edit mode; the draw card's and the app pane's share `fault-of` and one guard. 1.0 still does
  better: Xtrůd's editor has find, wrapping and files in and out.
- Next revision: approval for Save on a shared page (who may make a version everyone gets), and find in the editor.

[All the rounds](../ROUNDS.md)
