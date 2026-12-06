# Round 22: the project home, revision 1, and Find (06DEC2026)
- **Project home** (`2/apps/home.sp`, first in the list of apps; Basecamp's home). One calm page for the project in view:
  a tile per app, two across on a phone, each with its few figures now, values right-aligned in tabular figures, late
  red, nothing green (RFIs 4 open, 0 late, 2 with you; PATH finish 30NOV2028, P80 02MAY2029; change orders $6,400.00
  approved, $26,520.00 pending); under them what changed since you last looked (from the change log: which record,
  added, changed or taken out, by whom, when; Seen keeps the reader's mark as a `seen` record), and the project picker.
  The figures are each app's own: every app page gained a one-line `summary` cell (its state → `[[value, words], …]`),
  worked out by running that app's begin through the host. Live: the home's turn reads every kind its apps read, so a
  write anywhere (another tab, CORE) sends it begin again.
- **Find** (Slack's quick switcher), on every 2.0 page: Ctrl-K or ⌘-K, or Find in the top bar on a phone. The worker
  finds what's typed among the list of apps and in the store's FTS5 index (people are CORE's contacts there), apart
  from the page's turns; the view word `switcher` draws it over the page; Enter opens the first, arrows move, Escape
  closes. A record opens in the first app whose page reads its kind, sent `show` with its id (the RFI app opens it on
  its own; PULSE, its thread; others land on the app): an id typed in full first, then those an app shows, then the rest.
- **Moved, not copied.** PULSE's `opened-app` is now the host's `"rfi" begun-with e`, the one way a page opens another
  app: the home's tiles use it, and, merged with round 21, so do the view words `commands` and `act` (they take the app's
  begun state; round 21's `begin-as` is gone) and with them PULSE and TODAY;
  PULSE's `apps-in` is gone: every begin event carries the list of apps from `2/apps/index.html`, the one list (the
  host already parsed it for PULSE; now the switcher uses it too). The FTS5 query building moved from `engine/store.js`
  into the store's worker (`search`), so CORE and 2.0 share one. New view words `link` (a real link: a tile, a found
  record), `tile` and `switcher`; host words `begun-with` and `changes-since`; the shell's `&show=`.
- **IDE.** Find works in the editor too (every page with the shell's top bar): any app, record or person from the editor.
  Not dogfooded in the editor this round (written as files; the short round went on the host).
- **Tests.** `node 2/sprout/tests.js`: 329 (the home's tests cell: tiles, changes said, Seen; its begin through the real
  loop). Site suite: two phone tests (the home: first in the list, tiles, right-aligned tabular figures, nothing green,
  an RFI raised in another tab shows at once, Seen kept after a reload; Find: ramp finds rfi-004, punch the Punch list
  app, Escape, Ctrl-K rfi-004 Enter opens it on its own); all passed but the expected source/files.json line (421 ok).
  The suite's fuller store found that an id typed in full must come first, whatever the ranking says. Lines: about
  250 added (61 the home's page), 35 removed.
- **Open questions** (the assistant's). The home's begin runs every app's begin (about 2 s in the worker on the cloud
  machine, PATH's 500 runs most of it), again on every write: should summaries become queries (queue item 3) or be
  kept by the apps as derived rows? Should Find look only at the project in view (as the apps do) or the whole store
  (as built)? `dollars` shows cents ($6,400.00); is a whole-dollar figure better on a tile?
- **Reflection.** Learned: an app's page already knew its figures; asking it (`summary`) beats a second copy of each
  rule on the home, and the loop's read-tracking made the home live for free. Library next: ring 3 `figures`-style
  helpers once three summaries share a shape (count of keep). Editor: Find helps jump between pages; still painful:
  editing nine apps' pages for one shared cell is file work, not editor work. Awkward in Sprout: a host word can't be
  written in Sprout above the rings (begun-with had to be JavaScript, since words are found where they're written).
  Almost copied: PULSE's opened-app and the app list parser. 1.0 still does better: its dashboard draws from one
  query per figure, instantly.
- Next revision: the home's figures from indexed queries (or derived rows), not every app's begin, so a write costs
  milliseconds.

[All the rounds](../ROUNDS.md)
