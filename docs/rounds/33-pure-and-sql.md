# Round 33: words found pure, and queries over stored records as SQL (10DEC2026)

Two of the owner's rulings of 10DEC2026 (docs/REVIEW-SPROUT-2.md, the end): words are found pure automatically, so the
engine may remember their answers; keep, sort and totals over stored records run inside SQLite, "if it's fast".

## What was built
- **Pure words** (decision 99). `read.js` finds them when a page is read; `compile.js` remembers a pure word's answer
  for the same message (strategy `memo`), with three guards (an unmarked host word reached, the depth limit, a low
  hit rate). The editor marks each pure word with a quiet dot in the gutter at its line; its hover says what it buys.
- **Queries as SQL** (decision 100). `"kind" records` is a cell read from SQLite only when looked at; the library's
  keep, sort, take, #count and sum-by hand an exactly translatable step to the host (`loop.js`), which answers in SQL
  after checking the records it would see, or gives way. Strategy `query` (sql, load); load by default until the owner takes it up again (12DEC2026). `scan` (running totals) joined
  the library, for the WebGPU work that follows.
- Tests: the suite runs every strategy set (memo and query among them), and 80 random programs against the plain way.

## Numbers
See decisions 98 and 99. In short, on a machine at load average about 21 (noise under about 30 percent): pure words
change the apps' times by little (their words are seldom asked the same twice in a turn), a recursive word by 500
times; SQL wins 5 to 39 times at 10,000 and 100,000 records wherever a step translates, loses 4 to 14 percent where
every record is read anyway.

## Not done, proposed
- PATH's Monte Carlo in several workers: the forecast is already WebAssembly in one worker; splitting needs the word,
  its records and the library in each worker. Measure the share of a forecast its runs take first.
- WebGPU for a large each, fold or scan over numbers once a word is known pure (the owner, 10DEC2026, from Futhark):
  not started; this machine has software WebGPU only, so any number from it would say so.
- One query for all of a step's checks (the sorted case pays a scan per check).
- Remembering inside the editor's check: off, since the check records every step's value.
