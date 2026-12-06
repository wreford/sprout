# Round 1: RFI (05DEC2026)
The first of RFI's ten revisions (the owner, mid-round: shorter rounds, ten revisions an app).
- **Editor.** A keystroke draws again only the cards that changed: the editor keeps each card's view in its state with
  what it was drawn from (`kept-cards`, `2/editor/editor.sp`); the worker sends a view it already sent at the same
  place as `{ same: 1 }` and the tab keeps those elements (`2/host/worker.js`, `2/host/tab.js`); a pulse restarts
  without forcing a layout (`tab.css`). Found on the way: a turn paused part way drew and said idle, so a test (and the
  measure) could read a half-done screen; the worker now says it's busy and the tab waits. The 200-line notebook of
  `2/perf-real.js` (207 cards), key to the last view patched, software Chromium, three runs of 21 keystrokes each,
  both with that fix: medians 95–122 ms before, 80–93 ms after. The Sprout draw went from about 23 ms to 1 and the
  patch from about 10 ms to 1; the check, the update and keeping the cards (about 55–60 ms) now take most of it.
- **Sprout 2.0.** After `=` (or any word true and false take held) the next word now gives the referee's error in the
  compiled code too: `1 = 2 count` is "false has no field count" in both, as is `x >= 0.1 / 2` ("true has no field
  /"). `2/sprout/compile.js`; three tests in `tests.js`.
- **Library.** Ring 1: `get` (a missing field gives `none`), `none`, `unique`, `index-by`, `count-by`, `sum-by`
  [key, amount], in Sprout with notes and examples (`2/sprout/lib.sp`); no faster versions (none needed yet).
- **Architecture.** The app shell: `2/apps/app.html?name=<name>` runs `2/apps/<name>.sp` on the editor's host, with
  the notice and the copyright line; `2/apps/index.html` lists the apps and `2/index.html` links it. The host's begin
  event carries today; new view words `text-box` and `box`; the tab keeps events in order (a newer text for the same
  box replaces the one held), resets a view's classes each draw, and is idle only when the worker has no turn part done. Decision 76; "How an app is made" above.
- **Testing.** Every `2/apps/*.sp` has its tests cell run on both engines (and under every strategy set) and its
  format read back, in `tests.js`; the site suite opens RFIs on a phone from the list, raises one, sends it, reloads
  and finds it saved.
- **CORE.** The RFI and the other KPI tile that said "Overdue" now say "Late" (`workspace/apps.js`): one word for one
  thing in 1.0 and 2.0. Picked as the smallest change that keeps the two in step on the app of this round.
- **App: RFI** (`2/apps/rfi.sp`). Raise (subject, question, due date), send to one of four made-up consultants,
  answer, close; each change saved as a record; dates DDMMMYYYY, open ones past due marked late in red chips, a count
  of open and late at the top; open ones first, by due date; one column on a phone with no sideways scroll; 13 tests.
- **Open questions.** Should `get`'s `none` show as `none` rather than `[#none : true]`? Should `index-by` fail on a
  key seen twice instead of keeping the last? DDMMMYYYY formatting lives in the app for now; ring 2's dates should
  take it. The phone's date picker shows the browser's own format while choosing.
- **Carried forward.** The check and update are now most of a keystroke (about 55 ms on 207 cards): next, keep
  unchanged cells' records from one check to the next, so kept-cards compares less.

[All the rounds](../ROUNDS.md)
