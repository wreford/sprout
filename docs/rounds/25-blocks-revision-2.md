# Round 25: blocks, revision 2: amazing, measured (06DEC2026)
The owner: make the blocks editor amazing, best first, measured and honest; mid-round, first: the editor on the daily
report's page, iPhone dark mode, "Bad design". Decision 92.
- **"Bad design", fixed first** (`2/editor/editor.sp` `card-of`, `says`, `broken-at`, `draw`; `2/host/tab.js`, `tab.css`).
  Reproduced on a phone in dark mode: a mistake typed into daily's `change` cell put the same red chip "stale: the page
  doesn't read yet" on all 48 cards, notes included, and the key bar showed line 46's value; the mistake itself was
  nowhere. Now one banner on top ("Line 49 doesn't read: … Go to line 49"); the card typed in marked once (red edge, the
  mistake under its code; when typing, the page read before the edit, so the mistake is in that card wherever the reader
  noticed it); the key bar says the mistake before a line's value; the other cards only dimmed by their frame (no chip,
  no opacity, so their words keep AA contrast); notes never dimmed. A stale chip ("waits for x") is no longer red. A
  mistake in a closed card shows under its line, wrapped (it was hidden on phones). Code lines that go past the right
  edge fade there. Placeholders use the muted colour (AA). Every token pair measured: 4.6 to 17 in light and dark.
  Why the live page didn't read: every shipped version of daily since round 7 reads (checked against today's reader and
  compiler); the screenshot's key bar means a card was being typed in, so it was the edit (or a draft kept in that
  browser) that didn't read, not the page. A test now checks that every shipped page reads in the editor, with no
  mistakes. Before and after (iPhone 13, dark): in the scratchpad, `before-card.jpg` and `after-card.jpg`.
- **A palette that teaches, in the host, at once** (`2/host/tab.js` `palette`, `reachOf`, `peekFor`). The palette was
  worked out in Sprout on every tap (52 to 266 ms); it's completion, which already lives in the host for typing, so it's
  drawn there now from the words the view already carries: 6 to 28 ms from the tap (software Chromium, iPhone 13
  emulated, other suites running). One `reachOf` for typing and blocks. Fits first: in a path, the fields of what the
  step before gives (s → today, items), then its kind's words; else the tapped word's family (heading → the view's words),
  then names in the cell, the page's cells and the rings' words; each with its example or value, and, a turn later, what
  it would give right here with the app's real values (`para` → a para "Count: 0"; `today` → "04DEC2026"); a few
  letters find; arrows and Enter on a keyboard. The editor's part shrank to one event, `peek` (texts run with
  `run-step` against the preview's state, nothing carried out); `pick`, `find` and the Sprout palette are gone.
- **Never a broken program** (`2/sprout/blocks.js` `rules`, `edit`). A held slot takes only a cell; `if`'s cell keeps
  [when true, when false]; match's cell keeps its pairs; each refusal says what, where and a fix, and nothing changes.
  An empty held slot says what it needs ("needs a cell to keep", "needs [when true, when false]") and is tappable, with
  `[x | x]` and `[]` offered; the page keeps running its last good version meanwhile. No shipped page breaks a rule.
- **Inspect** (Smalltalk). Tap any chip of a path: what each step gives now (s: 2 fields → items: 3 records, the last
  open with its fields, as a table); tap a ( ) reporter's edge: its value; a row's grip: what the row gives. A draw or
  helper cell's first input stands for the preview's state, so its paths run.
- **Height.** In a cell of more than 24 rows, long rows fold to one line (their text and value; tap to open, fold to
  shut); a row holding a body stays open and its own rows fold; rows of values only draw compact. Toolbox talks' tests
  cell: 9.1 screens open with the new thumb-sized targets, 0.8 folded (text: a third of one).
- **Feel.** Chips 40 px and grips 36×44 on a touch screen; hold a grip a third of a second to lift a row: the rows around
  it slide to make room, a line marks where it lands, and let go it settles there before the page answers (no jump);
  hold a palette word's grip to drag it onto any slot; Escape closes, Ctrl/Cmd Z undoes, Shift redoes; screen-reader
  labels on rows (text and value), paths, the palette and its words; dates as DDMMMYYYY in chips, values, the inspector
  and every table (`sheet.js`'s `dmy`, shared, now replacing every ISO date in a text).
- **Taps against typing** (iPhone 13 emulated, blocks only, checked equal to the text typing gives): a new case in the
  punch list's update, `"all-levels", (state level := "all")`: 8 taps and 19 keys = 27 (the card, Blocks, the level
  pair's grip, Copy row, the copy's key, type `"all-levels"` Enter, `event`, the whole path, type `"all"` Enter) against
  about 39 typing (the card, a tap to the line's end, Enter, 36 characters). Round 18's: 17 vs ~31, 2 vs ~7, 5 vs ~6
  stand. The case wasn't kept: nothing sends it yet, and a case nothing sends is cruft.
- **Timings, honest.** Palette open 6 to 28 ms (was 52 to 266). A block edit from tap to blocks drawn: on the counter
  and punch-list pages 89 to 216 ms; over the punch app (live records) 98 to 434 ms, the same as a keystroke there (112
  to 247 ms): the cost is the page's check and preview on each edit, not blocks (the worker's last slice ~35 ms; the
  view patched in 2 to 5 ms, now in `data-drawn`). Over the 100 ms budget on this software Chromium; see questions.
- **Tests.** `node 2/sprout/tests.js`: 334, was 331 (the round trip over every cell still exact; slot rules and refusals; no
  shipped page breaks a rule; every shipped page reads in the editor; the editor's tests cell: peek, the three card
  states while a page doesn't read). Site suite, on a phone: the palette drawn in under 100 ms with the view's words first
  and a para's preview; para put in; a path's steps with values, dates DDMMMYYYY and s's fields first; a typed mistake:
  one banner, the card marked, the key bar, no stale chips, notes not dimmed, mended and gone.
- Lines: about 320 added, 125 removed (the Sprout palette, `pick` and `find`, the opacity rule, the red stale chip).
- **IDE.** This round was the IDE.
- **Open questions.** The reader's message for an unclosed bracket ("this indent lines up with no line above") names a
  line after the real one and gives no fix: the reader is another round's (`read.js`); worth a better one. A block edit
  over a live app is 100 to 400 ms: should an edit check only its own cell first and the page after (a stale preview for
  a moment)? Should a big table in the inspector open folded?
- **Reflection.** Learned: the palette is completion, so it belonged where completion already was; the page only needed
  to answer "what does this step give", one event. A slot rule is a sentence over the reader's tree, not a type system.
  Library next: the view words need notes with examples (the palette shows them bare). Editor better: much, for reading a
  cell (fold, inspect) and finding the next word; still painful, a new structure is typed, and every edit pays for the
  whole page. Awkward: `if` with one branch reads naturally and is a mistake. Almost copied: a second date formatter
  (sheet.js's shared instead). 1.0 still does better: Xtrůd's text editor's speed on a big file.
- Next revision: an edit that checks its own cell first (under 100 ms over a live app), and new steps from the palette
  (a row added with a word, not only copied).

[All the rounds](../ROUNDS.md)
