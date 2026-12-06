# Round 11: the editor, used for real (05DEC2026)
The reflection on rounds 1 to 8 said no app had been written in the editor, so it wasn't proven. This round wrote one
there: Toolbox talks (#19), typed into `2/editor/` served locally and driven with Playwright at phone size (390×844,
touch) and at desktop size, from an empty page to a working app with tests, saved, then run as a real app.
- **What it took.** The final run, from a new page to the saved app: 21 cards, 4,211 keystrokes, no mistake left, 6
  tests true, the preview showing the made-up talks; the source the editor kept is the file committed, character for
  character (`2/apps/toolbox-talks.sp`, 81 lines). The first attempts lost about 1,000 keystrokes (friction 1 and 3).
- **The friction log, most painful first** (each time it was slow, confusing, needed a workaround, or a person on a
  phone would give up):
  1. Typing a note and its cell into one card (`#first-open : "…"`, Enter, `opened : …`) split the card under the
     fingers: the text area was reset from the worker's copy, keys were lost (`opened` became `pened`), single letters
     became cards of their own and the page stopped reading. **Fixed**: a card being typed into stays one card until
     it's closed or another is opened, then splits into its cells; the cards after it move down by the extra ones, so
     a tap or Add below lands where it was meant (`typed`, `moved` in `editor.sp`).
  2. No way to start a new page: only the three shipped pages could be opened. **Fixed**: a box for a new page's name
     beside the pages (spaces become hyphens; a name already kept opens that page); Save keeps it (`new-page`).
  3. Reloading lost every edit not saved, with no warning (all of stage two). **Fixed** where browsers allow it: with
     edits not saved, leaving the page asks first (the editor's view says `unsaved`; `tab.js`). iPhone Safari mostly
     ignores that question, so a draft kept in SQLite is still wanted (open).
  4. Add below, while the page didn't read, failed with "… has no field line" and the event was dropped. **Fixed**:
     a new cell is a whole card (`bare`, shared with a page that doesn't read).
  5. Opening a card didn't put the caret in it, and a new cell's stand-in `cell-2 : 0` had to be selected (on a phone:
     long-press, Select all) before typing. **Fixed**: a card that opens takes the keys, and the stand-in is selected,
     so typing replaces it (`tab.js` `edit`). iPhone raises its keyboard only for a tap, so there a tap may still be
     needed (not tried on a real phone).
  6. Tapping another card while one was open left both open, the first with its text area (found reading the page
     back card by card). **Fixed**: a kept card's key says whether it is the open one (`kept-cards`).
  7. The preview started from `start`, not from the begin event an app gets: Toolbox talks showed 0 talks. **Fixed**:
     the preview runs the page's update with `[on : "begin", today : …]` first, through `guard` (its saves not carried
     out), so it shows the records or the samples (`preview-of`).
  8. A mistake in the preview (the presenter buttons sent `is`, the update read `text`) showed only as a line at the
     top of the page, far above the preview on a phone. **Fixed**: it shows under the preview ("The preview's last
     event was not kept: …"). The words are still Sprout's ("[on : …] has no field text").
  9. Backspace in a line's indent took one space at a time: leaving a nested block took 2 to 4 presses a line.
     **Fixed**: it takes one indent (two spaces) back (`tab.js`).
  10. A phone capitalizes the first letter of a new page's name (Toolbox-talks), which the app shell won't run.
     **Fixed**: a text box of kind "name" asks for no capital.
  Not fixed: a page lives in one browser (the desktop profile didn't have it; there is no way to take it out as a
  file, so it reached the repository by reading it back card by card); long lines don't wrap on a phone and there is
  no find, so fixing one made-up name in the samples meant aiming at a 13.5 px line that scrolls sideways; completion
  doesn't know the state's fields (`state dr` offered `draft` only because the cell names it); the card's tools wrap
  onto two rows on a phone, and the key bar lingers a moment after a card closes.
- **App: Toolbox talks** (`2/apps/toolbox-talks.sp`, 81 lines, kind `talk`, #19, linked from `2/apps/index.html`). A
  talk: date (today unless given), topic, who gives it (a made-up person); everyone on the made-up project is a
  button to sign it, pressed again to take the signature off; each change saved where it happens; newest first, dates
  DDMMMYYYY. Uses the shared `records-or`, `held`, `numbered`, `ddmmmyyyy`, `choices` and `made-up people`; nothing
  moved. 6 tests; the site suite opens it on a phone from the list, adds a talk, two people sign, reloads, finds it.
- **Numbers.** The 200-line notebook of `2/perf-real.js` pasted after the counter's tests (208 cards), 21 keystrokes
  into `a-1`, three runs, desktop, software Chromium, the round's start and end alternated twice: medians 114, 87, 76
  and 87, 71, 72 ms before (one more pass 84, 67, 64); 106, 76, 76 and 68, 51, 64 after (and 82, 44, 62; 104, 73, 71):
  the same within the noise, under 100 ms after the first run. Toolbox talks' own keystrokes: 32 to 51 ms.
- **Tests.** `node 2/sprout/tests.js`: 199 (Toolbox talks' tests on both engines, opened on the worker's scope). The site
  suite: an editor test (a new page from a name; a note and its cell typed in one card stay one card, then split on
  Done) and the Toolbox talks phone test. The daily report's phone test named 05DEC2026 as today and failed once the
  run crossed midnight; it now works today out.
- **Open questions.** A draft kept in SQLite between Saves (the loop's versions are only ever added: a draft table, or
  versions marked draft?). A way to take a page out of the browser as a file (and in again). `folds` always draws a
  Filter button; Toolbox talks wrote its own Add button rather than show a Filter that opens nothing: should `folds`
  leave Filter off when there are no filters?
- **Reflection.** Learned: the editor worked for every cell of a real app once it stopped fighting the typing; what
  hurt was never Sprout's speed but the card model (a card is a cell, but people type a note and its cell together) and
  the lack of the plain things (a new page, a warning before losing work). Library next: none was missing for this
  app; ring 3 could have `signed`-style toggles (`toggled [list, x]`), which Toolbox talks and minutes' attendees both
  write. Is the editor better: yes, writing a page from nothing now works on a phone without workarounds; still
  painful: finding a word in a long line on a phone, getting a page out of the browser, and Sprout's own words in a
  mistake. Awkward in Sprout: a text box sends `text` and a choice sends `is`, so two update cases (`draft` and `pick`)
  do one thing; one field name for both would remove a whole class of mistake. Almost copied: the Add button that
  `folds` already draws. 1.0 still does better: its toolbox talks are a form with sign-off and a PDF to send, and its
  editor (Xtrůd's) has find, wrapping and files in and out.
- Next revision: Toolbox talks gets who's on site that day to sign (from the daily report's crews) and the talk as one
  page to send; the editor gets a draft kept in SQLite and a page out as a file.
- **After merging (05DEC2026, the assistant).** Toolbox talks was written before round 9, so it was ported to the one store afterwards (1.0's field names, 1.0's contacts, the project in view, ids toolbox-talk-01): the committed file is no longer exactly what was typed in the editor (81 lines, now 90).

[All the rounds](../ROUNDS.md)
