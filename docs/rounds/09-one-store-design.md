# Round 9: one store, design (05DEC2026)
- **Architecture.** Decision 80 (proposed): 2.0's worker opens 1.0's store through `engine/store-worker.js` (one
  opener, its lock, pause and private-window copy), its pump runs under the lock, 1.0's `records` and `changes` are
  the records and the log, 2.0 keeps only its loop's tables and pages' versions beside them, `changes` gains `by` and
  `turn` for TRACE, records are saved as `"rfis" save r`, one demonstration seeded by whichever opens first, today is
  the demonstration's 19APR2027, and the old `pages.db`'s page versions are copied in and the file kept. The field map
  for all six apps is in the decision. Nothing built: stopped before step 3, as asked, because seven choices aren't
  clearly best.
- **Open questions.** Decision 80's seven: submittal revisions as one record or one a revision; events for 1.0's own
  writes and the demo reset deleting the log; one project or all; CORE redrawing on 2.0's writes now or next; the old
  2.0 records; punch level and area; made-up people as 1.0's organizations and contacts now.
- **Reflection.** Learned: 1.0's store has quietly solved what 2.0 would have had to (tabs, private windows, search,
  GIS), and 1.0 writes nothing until its first edit, so a second writer would have had its work laid over by CORE's
  in-memory demo; one seed is the fix. Library next: ring 2's `numbered` needs a width (1.0's ids are action-22 and
  rfi-018), and a word for the next id after the highest, not after the count. Editor: unchanged this round; the
  painful part ahead is that `versions` and `read` read SQLite at once, which won't hold once the database is only open
  under a lock. Awkward in Sprout: a record with no field (1.0 leaves empty ones out) fails on `r answer`, and JSON's
  null comes back as false. Almost copied: CORE's demonstration seed into the worker, instead of moving `fresh()` to one
  module both import. 1.0 still does better: its records link to each other (links, from, court, the project), it
  keeps every project, and its meetings hold their items and notes as one record written freely.
- Next: the owner's answers, then build decision 80 (step 3) with the site-suite test of an RFI changed in each.

[All the rounds](../ROUNDS.md)
