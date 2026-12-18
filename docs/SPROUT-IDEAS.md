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

## Ten more (05DEC2026)
The owner asked for more ideas and said to save them. Also the assistant's; its favourites here were 11, 14 and 19.

11. **Visibility travels with data.** A field marked `#visible : [role : "estimator"]` can't flow into anything less
    visible: the compiler refuses code that would leak it into a public report. Decision 70's rule, never more visible
    than its sources, enforced by the language.
12. **Currency and dates in money.** `100 CAD on 01MAR2027 in USD` converts at that day's rate, from a rate record;
    adding CAD to USD without converting is an error.
13. **Every turn can be replayed.** Each turn records its inputs and the versions it read, so any error runs again
    exactly, on another machine, by the assistant, or a year later.
14. **Programs read as English.** Any procedure renders as plain paragraphs; an approval signs the English and the
    code's hash together, so what a person approved is exactly what runs.
15. **Records migrate themselves.** A `#migrate` note on a record kind upgrades old records when they're read: a
    change of schema is data, with no migration scripts.
16. **Geometry is values.** `wall : box [3 m, 0.2 m, 3 m]`, `a overlaps b`, `crane reach on 15MAR2028`: Xtrůd's
    models as plain Sprout values, a clash check in one line.
17. **Results arrive progressively.** `finish ≈` gives a quick estimate with known error bounds from a sample; the
    editor shows ≈ until the exact result replaces it.
18. **The profiler is always on.** Each cell in the editor shows what it cost on its last turn, so slow cells stand
    out while you write.
19. **Examples are contracts.** A page's examples are its interface: a connector to a legacy system must pass the same
    examples as the built-in app it replaces, so decision 68's contracts become runnable.
20. **Changes read as sentences.** "due moved from 03MAR2027 to 10MAR2027 by Jo, from RFI 42", not a diff: TRACE
    readable by anyone on site.

## Five crazier (05DEC2026)
The owner asked for five crazy ones and said to save them. The assistant's.

21. **The whole project is one value.** Model, schedule, cost, scope and documents in one cell, its hash the project's
    identity: companies exchange a project as a hash plus changes, and a signed contract is a signed hash.
22. **Sprout on the site's sensors.** Compiled to WebAssembly, the same language runs on concrete maturity loggers,
    crane load cells and gate counters; readings arrive as records, and a cold-weather pour's procedure runs where the
    concrete is.
23. **Run the project as a game.** Each crew, crane and delivery is a small cell with its own habits; the project plays
    out day by day, and congestion, crane conflicts and laydown fights show up in the replay before they happen.
24. **Find the deal both sides can live with.** Each party writes its limits in Sprout (dates, cash ceilings, crews,
    penalties); the system finds the schedules and prices that satisfy both, or proves there are none. It never ranks
    anyone.
25. **The library grows from use.** The profiler and the assistant notice patterns repeated across pages and propose
    new library words with examples; a person approves each one.

## Saved for later (06DEC2026)
- **Streaming source** (owner: both kinds, hold for later): a reader given text in order emits each step after at most
  the next line; literal forms and brackets defined above their use; names resolved when run; a test feeding every page
  one character at a time. A language model's output checked and run as it streams.
- **Streaming results:** a running program giving its output as a stream, step by step.
- **The time-travel debugger** (owner: yes): a timeline of a page's turns in the editor; step back and forward; replay
  a bug exactly, then fix and replay (which becomes a test); visibility respected; real effects never re-sent.
- **The log as facts** (from Clojure): held until the time machine reports.
- **Everything "when it's ready"** (owner: yes maybe; a direction, not decided; replaces Io's `@`): values may be not
  ready; the loop moves any step over the response budget into background slices by itself; drawing never waits (it
  shows working…); a turn needing a value that isn't ready is set aside and re-run whole when it is, so turns stay all
  or nothing and effects happen once; independent slow work runs in parallel by itself. Black hat: re-run work, cycles
  reported plainly, the editor shows what a value waits on, timing less predictable, new machinery in both engines. To
  explore after held brackets and structural sharing settle.

## Fewer round brackets: open when Sprout is unfrozen (17DEC2026)
The owner, 17DEC2026: "Freeze sprout for now. Add to future language improvements considerations." Raised on a call
on 16DEC2026, not decided. The aim: fewer round brackets around a right side, still strictly left to right.
- **A rest-of-line mark, `<-`** (the owner's idea, "maybe?"): a round bracket that closes at the next comma or the end
  of the line, so `a < (f [x])` is `a < <- f [x]`. It would be reserved like `|`, never a name. It needs no meaning to
  read and stays streamable. Considered beside it: `/` (taken: division), `\` (already "carry on" inside a text), a
  word like `of` (a word read specially breaks rule 12 of `docs/SPROUT-DESIGN.md`), Haskell's `$`.
- **An indented block as the message** (the owner, 16DEC2026: "That seems like a really good idea"): the indented lines
  beneath a line are sent to it, so `if t` takes its two branches from the lines below. As first written it applied
  only when the line ended on "a word still waiting", which needs the meaning of a word to read a line: against rule
  12, and "a word still waiting" is on the design's dropped list. A version that reads by shape alone: a line ending
  in `<-` takes the indented block beneath it, run; a line ending in `[` already takes one, held.
- **No new rule:** the editor lays deep brackets out as indentation, and temporary names (`a : (b c)`, then
  `a and d`) carry the rest.

