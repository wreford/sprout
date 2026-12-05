# Sprout: ideas for later

Not decided, not built. The owner asked for ten crazy ideas for the language on 05DEC2026 and said to record them all
for later. They are the assistant's; each builds on something Sprout already has. The assistant's favourites were 1, 2
and 6.

1. **Uncertain numbers are a kind.** `duration : 12 days ± 3` or `tri [10, 12, 20] days`; arithmetic carries the spread,
   so `finish` is a distribution and `finish p80` reads a percentile. Monte Carlo becomes how numbers behave, and FMC
   sits inside the language.
2. **`why` on any value.** `total why` gives the chain that made it: which cells, records and versions, and who changed
   them. Every estimate auditable for free, because the language keeps where each number came from.
3. **Time travel as a word.** Every version is already in SQLite, so `rfi as-of 01MAR2027` and
   `schedule changes-since last-week` are ordinary messages.
4. **Run it backwards.** `finish solve-for crew-size [target : 01JUN2028]` searches for the input that gives the
   result: goal seek built in, for chains that only ever go one way as the input grows.
5. **Programs become queries.** `rfis keep [r | r late]` over stored records runs inside SQLite as SQL without anyone
   writing SQL; the compiler decides where the work runs.
6. **Scenarios are forks.** `what-if [crane-arrives : 15MAR2028]` forks the whole project, runs it, and gives the
   differences against the real one; compare forks, then apply one or not.
7. **Promises in notes.** `#always : "cost >= 0 and finish <= contract-finish"` checked at the end of every turn as a
   constraint, green only when satisfied. Today a note carries an example; this lets it carry a promise.
8. **Speakable.** Strictly left to right with no precedence, a sentence can be a program: a crew lead says "RFI 42
   close with note: rebar placed" into PULSE, and it becomes one line of Sprout, shown back before it applies.
9. **Spreadsheet view.** Any cell of records opens as a grid you can edit; each edit is written back as Sprout, so
   estimators work in what looks like Excel and leave a readable program behind.
10. **Holes the assistant fills.** `escalation : ???` with an example under it: the assistant proposes code that passes
    the example and a person applies it. AI proposes, people apply, in the language itself.
