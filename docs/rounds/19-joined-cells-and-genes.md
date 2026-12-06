# Round 19: [x, y] is [x] .. [y], and genes (06DEC2026)
- **Joining is writing** (owner). `..` writes the right cell's steps after the left's, on a copy of its names: they see
  them, numbered steps go on, a name the left has is the name-made-twice error with the line to write ("status is a
  field of rfi already: to change it, write status := \"Closed\""); two made cells with a name in both are an error.
  Both engines (`..` takes its message held; the compiler treats the right side as a place whose names are dynamic).
  About 620 changed copies rewritten to `:=`, found by running the suites with a log of each collision and a static
  pass over each page's state; about 15 outer names the right side now hid (`s .. [rfis := rfis]`) renamed; fields
  named by an event's part use the new library word `with [name, value]`; experiments 01, 05, 14 and 19 updated.
  A random test: 300 cells split anywhere agree as `[x, y]` and `[x] .. [y]` (values, last steps, names, errors).
- **Kinds, then genes.** Kinds of record (`#kind`, a fields-and-defaults page, `rfis new`) were built far enough to
  judge and dropped unbuilt for the owner's genes. A gene is a plain cell of words reading the fields they need; ring 3
  has `dated` (is-late, days-open), `ball-in-court` (ball: the RFI's, punch list's and submittals' rules made one, by
  the fields a record has) and `ranked` (rank, before), joined onto `literal-cell`, so any cell with the fields answers
  `r is-late today`. Inside a gene's word the fields are names, then the cells' words on the same cell, then `cell`;
  a missing field says "is-late needs a due field; this cell has id, title, status". RFI is the proof: its `ball`,
  `rank`, `in-order` and `days-open` are gone; batteries' `is-late [r, today]` is a one-line bridge for the other apps.
- **Numbers** (compiled, Node on the cloud machine, three runs each): `is-late` on an RFI, lookup and call, 12.7 to 14.0
  µs before (a function), 12.3 to 13.1 µs after (a gene's word); the RFI page's draw of 4 RFIs, 3.7 to 4.1 ms before,
  3.9 ms after. The lookup's flat table is the compiler's existing per-scope cache of `literal-cell`, rebuilt when a
  `literal-` name is made again. The fixed record layout (1,665 against 240 bytes) is left: genes don't need it.
- **Tests.** `node 2/sprout/tests.js`: 326 (the join's rules and errors, the random join test, eleven on genes: three
  record shapes, one ball, words on the same cell, own field first, missing fields, a page's own gene not answered
  outside it, two genes giving one word, a gene clashing with a cell word, classic words untouched). Site suite: all passed but the expected source/files.json line (419 ok); it
  found three more copies (PULSE's message defaults and box class, 2/lab/perf.html's real work), fixed. Lines: about 400
  added and 345 removed over the commits (the RFI app 13 fewer).
- **Open questions.** Should the right side of `..` hide an outer name the left also has (as built), or see only the
  left's fields it changes? Is "written in a literal- cell's own cell" the right line between a kind's words (see the
  value as `cell`) and a gene's (see its fields)? `ranked`'s one order for every status set differs from three apps' own
  (Answered and Closed now tie; change orders put drafts first): settle when they move.
- **Reflection.** Learned: a rule about names (`..` as writing) reaches far: most of the work was finding the ~620
  copies and the ~15 places where an outer name was now hidden, and only running found them. Library next: move
  punch, submittals and change orders onto the genes and delete their copies. Editor: no change this round. Awkward:
  a gene's words need `cell` to ask what fields a record has (duck typing by `has`). Almost copied: the ends list in
  `ranked`; it reads dated's `closed-statuses`. 1.0 still does better: its `late` is one line of JavaScript used
  everywhere; 2.0 has that now only for RFIs.
- Next revision: punch, submittals and change orders on the genes; their ball, rank and in-order deleted.

[All the rounds](../ROUNDS.md)
