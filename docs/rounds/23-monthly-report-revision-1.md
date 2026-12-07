# Round 23: Monthly report, revision 1 (06DEC2026)
The owner: build more cool shit; this one the monthly report as a live notebook (Jupyter's way, decision 85's small
values). Decision 91.
- **App: Monthly report** (`2/apps/report.sp`, 229 lines, listed in `2/apps/index.html`). One project's report to the
  owner in six parts (progress against PATH, cost, RFIs and submittals, risks and open items holding work, safety, next
  month's critical activities), each with its live figures and the writer's words. 18 figures: the finish, P50 and P80
  and what moved (since the last issued report from the change log, else each activity against its baseline: "Stair,
  landing and ramp: finish 27APR2027 in the baseline, 29APR2027 now"); approved and pending changes, contingency known
  (open risks' cost × chance) and unknown (budget × the company's contingency factor, factor-contingency-design); open
  and late RFIs, average days open, the oldest, open and late submittals; open and high risks, the open items holding
  work with what a week's wait costs a day; toolbox talks and signatures, safety observations this month; critical
  activities in the next 22 working days. Each figure is a small value [part, key, label, value, rule, from]; tapped, it
  shows what it was worked out from (the rule, then each record). The figures are worked out again when a kind they
  read changes (begin again). PATH's figures come from PATH's own page run in the report's turn (300 runs, each open item
  priced), never a copy of its cells. The words are the writer's (a box per part, kept as a draft record of 2.0's kind
  `monthly-reports`); Propose a paragraph gives the assistant's card (plain rules, said so), Apply or Dismiss. As of a
  date (a date box); Issue keeps the figures, finish and words in the record, frozen; issued reports are listed and read
  as they were. Print or save as PDF through the browser's print, with a print layout: only the report, the notice and
  the copyright line, figures as plain text, the words as paragraphs.
- **Shared, not copied.** View words (`2/host/view.sp`): `live-figures` (a notebook's cells: figures as buttons, the
  why under them) and `prose-box` (paragraphs typed). Tab (`2/host/tab.js` +4): the prose box as a text area, and
  `ask`'s `print`; `tab.css` +12 (figures, the why, print). PATH's figures through `"path" app` (PULSE's way). Nothing was
  copied from PATH: its `planned`, `price` and plan are called as they are.
- **IDE.** Found by dogfooding: a key typed in the report's `part-box` took 240 ms at the median and up to 2 s, because
  every keystroke ran the tests cell (downstream of nearly every cell; its 16 steps work the figures out again). Now a
  check while typing leaves the tests cell as it was (the host word `check-typed`), and the editor checks in full when
  typing rests (`2/editor/editor.sp`'s `rest`; `2/host/worker.js`, a flag that the tests are owed). The same 65 keys,
  key to view drawn on a phone (software Chromium): median 239 → 153 ms, worst 2,036 → 669 ms. A tests.js check: the
  counter's update broken while typing leaves its tests as they were; at rest they run and the mistake shows.
- **Dogfood.** The empty part of a draft ("Nothing written.") was typed into `part-box` through Edit at iPhone size
  (65 keys), saved as version 2; the same text is in the file. Painful: the key timing above; and Edit's first tap
  showed the app again before the editor's cards came (a test must wait for the cards, not the next view).
- **Tests.** `node 2/sprout/tests.js`: 330 (the report's tests cell, 18 steps on both engines: every figure's value on
  CORE's records with PATH's figures given, what moved both ways, writing, a proposal applied, issuing frozen while the
  live figures change, Issue refused with everything in view, a date refused, the card and the issued draw; its begin
  through the real loop; check-typed). Site suite, a new phone test: open from the list (notice, no sideways scroll), a
  figure's why lists its RFIs, the narrative written, the cost paragraph proposed and applied, issued, reload: the
  issued report has its words and figures and no boxes, and an RFI raised in the RFI app moves the live draft's count
  while the issued one keeps its own (Open RFIs: 4 issued, 5 live). Site suite: 420 ok, the only failure the expected
  source/files.json line.
- **Found on the way.** `if (live and card)` (a bare name on `and`'s right) silently never drew the card; written `(card)`
  it works. The site suite's risk made in CORE's form (likelihood as typed, no impact) stopped the report's begin
  (`"" * 5`): risks are read through `num` now, and a tests step holds it. The first cut of the rest check cleared the
  pulse of cells that had just run and split a card still being typed; a check of the same text now keeps what ran
  last, and rest goes through `typed`, so both editor site tests pass again. The compiler's message for `class :` on a box that has a class was exactly right ("to change it, write
  class := ...").
- Lines: about 310 added (report.sp 229, test.cjs 25, decision 20, view, tab, css), 7 changed; nothing removed.
  Two phone screenshots in 2/log.html's 06DEC2026 strip.
- **Open questions.** As of from the change log needs the log in the demonstration's dates (its times are this device's
  clock): wait for undo and as-of? A page requiring `apps` is sent begin again after its own writes, so each paragraph
  saved works every figure out again (about 1.6 s with PATH): should begin again say which kinds changed? Unknown
  contingency is the company's factor on the budget; should approved changes draw it down (the owner's contingency
  or the contractor's)? Who issues (approval, as Save)?
- **Reflection.** Learned: once a figure is a small value with its rule and records, "traceable" and "frozen" are the
  same thing: keep the value. Library next: ring 3 a `month-of` and `plural` (both written here; the second app to need
  them moves them). Editor: better (tests wait for rest); still painful, the 1.6 s begin again when the app writes, and
  no way to see which cell is slow while typing without the profiler open. Awkward in Sprout: `and` with a bare name on
  its right reads wrong with no error; a `{` can't be written in a text, so figures can't be holes in the prose.
  Almost copied: PATH's network and forecast (called through its page instead) and PULSE's `opened-app` line (written
  in place; a shared word when a third page drives an app). 1.0 still does better: its reports have more types (a
  portfolio summary, requirements, the look-ahead), choose their sections, and copy as text.
- Next revision: figures as holes in the writer's prose (`[[finish]]`), the as-of from the change log, and begin again
  that says which kinds changed so a paragraph saved doesn't run PATH again.

[All the rounds](../ROUNDS.md)
