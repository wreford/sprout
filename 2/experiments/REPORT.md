# Sprout 2.0: twenty experiments in TaskIAP work (05DEC2026)

The owner asked for 20 experiments. These are twenty programs in this folder, each real TaskIAP work in Sprout 2.0 as
built today (`2/sprout/` untouched), on synthetic data. `node 2/experiments/run.js [NN …]` runs each compiled and
through the referee, each in its own process with a 60 s limit, and says whether they agree. `11-monte-carlo.js` is 11
in plain JavaScript, `17-pausing.js` the pause fuzzer for 17, and `20-error-messages.js` runs 20's fifteen mistakes.

Times are Node 22 on the cloud machine, one run each, with the library already loaded. Lines are non-blank lines, with
`#` notes in brackets (a note is a field, so it counts as Sprout).

Worked 16, partly 4 (12, 14, 19, 20), no 0. The compiled code and the referee agreed wherever both finished.

| # | Experiment | Lines (notes) | Works | Compiled ms | Referee ms | Awkward spots | NOTES | New questions |
|---|---|---|---|---|---|---|---|---|
| 01 | RFI close-out | 26 (4) | yes | 5 | 7 | Every RFI carries its methods' code; `=` compares it too | 1, 4 | Methods with a kind of record rather than in each one? |
| 02 | Critical path, 2,000 activities | 25 (5) | yes (matches JS) | 495 (JS 4) | >60,000 (200 activities: 1,602) | No successors without sorting edges and a hand search; `take`/`drop` copy (backward pass 330 ms); `ef p := …` impossible | 14 | Cheap slice word? Search in a sorted cell? |
| 03 | Working-day calendar, Ontario holidays | 55 (8) | yes (2032 checked by hand) | 57 | 370 | Left to right reads well for date arithmetic; no loop word, so "nth working day" makes a run of days and keeps the working ones | | Observed-holiday rules simplified; check against the ESA |
| 04 | NoBS totals by any tag | 20 (6) | yes | 236 | 7,560 | A tag can't be named by a text, so each tag is a reader cell; `(tags area)` calls the reader; one `keep` per group | 7 | Single values per tag come free (no duplicate fields). Group-by word? |
| 05 | Required-tag gaps | 21 (3) | yes | 45 | 138 | No way to ask if a field exists; blanks joined in front, a reader per tag | | `has`, or a default on reading? |
| 06 | SCOPE gaps both ways | 12 (3) | yes | 124 | 1,332 | Membership by a hand search; `= false` stands in for the other case | | |
| 07 | Funding release gate | 18 (6) | yes | 51 | 175 | A field named like an outer name hides it; `take 1` on an empty cell fails in the library | 3 | Should `take` past the end give what there is? |
| 08 | QUOTE escalation | 20 (4) | yes | 15 | 57 | Can't use 03's date words (no way to bring in another page's names); `2026 .. ""` fails, `"" .. 2026` works | 15 | How does one page use another's names? |
| 09 | Time-related indirects | 31 (3) | yes | 10 | 21 | None; `late phases 2 months := …` on a copy reads well | | |
| 10 | Basis-of-estimate paragraph | 28 (3) | yes | 6 | 4 | Money with commas written by hand; long text can't be wrapped in the source | | Number-to-text word? |
| 11 | Monte Carlo, 1,000 runs | 33 (6) | yes (matches JS) | 411 (JS 6) | 9,736 | No sqrt (Newton by hand), no random source (Park-Miller, one seed per draw) | | sqrt and seeded draws in the library? |
| 12 | Contingency drawdown | 33 (3) | partly | 9 | 7 | Total per risk can't be keyed by id: one `match` arm per risk; `(x := …)` alone is an error | 2, 14 | A change inside a held `match` result reaches outside: wanted? |
| 13 | Concrete m3 from mm and m | 18 (4) | yes | 13 | 25 | `1.05 * (2 m)` fails, `2 m * 1.05` works; a fold needs a start of the right power; a quantity shows as its whole cell | 17 | Show as `756.1 m3`? |
| 14 | Change order and difference | 21 (4) | partly | 80 | 850 | `item .. set` is a natural set of tag changes; no way to remove a field or list fields, so no general difference | | `fields`, `without`? |
| 15 | Responsibility gaps, contract chain | 18 (1) | yes | 39 | 780 | `in` by `keep`; fine at this size | | |
| 16 | Every pour in 2032, for tender | 36 (6) | yes | 187 | 502 | Ordering test `b start < (a start) or (… and (…))` hard to read; date words copied | 3 | |
| 17 | Pausing under the fuzzer | 16 (4) | yes | 330 | 6,963 | Same results paused before every step and interleaved with 11; compiled pauses only between top-level steps, longest step 429 ms; referee paused 25.6 million times in 191 s | 16 | Should a long `fold` be a place a turn can end? |
| 18 | Classify 10,000 RFIs | 20 (4) | yes | 458 | 2,555 | `true match`, a pair a line, reads well; one `keep` per class | | |
| 19 | Deep paths | 20 (5) | partly | 6 | 6 | A path with a literal number works; with `p : 2`, `… packages p … :=` names a field `p`, but `… packages p items 4 set-qty 66` changes package 2 | 14 | Should `:=` follow a name's value? |
| 20 | Fifteen error messages | 42 (15) | partly | – | – | 5 of 15 unclear to a non-programmer, 1 poor for a language model; 4 point at library lines (table below) | | |

## Top 10 findings, most surprising first

1. **Fixed 05DEC2026 (the owner ruled; both engines, two tests).** **`:=` along a path didn't follow a name's value, though reading and methods did** (19; NOTES 14). With
   `xs : [[s : 1, set : [v | s := v]], [s : 1, set : [v | s := v]]]` and `p : 2`: `xs p s` reads field 2,
   `xs p set 9` changes field 2, but `xs p s := 9` fails ("has no field p to change"). Nothing can change a place chosen
   at run time (an activity's early finish by id) except a method on the element or rebuilding with `each`.
2. **The compiled code and the referee disagree on depth.** `go : [i acc | if (i > 1000) [acc, go [i + 1, acc + i]]]`,
   `go [1, 0]` gives 500500 compiled; the referee stops at "deeper than 400 calls". Tail sends not counting is only in
   the compiler. `1 < 2 or 5 < 4` also gives a different error in each.
3. **A record's field hides an outer name for the fields after it** (07; NOTES 3). With `spent : [100, 200]`, `k : 2`,
   `[spent : spent k, over : spent k > 150]` stops: "200 has no field k".
4. **Round brackets call a cell with inputs read from a field** (04; NOTES 7). With `tags : [area : [l | l area]]`,
   `f (tags area)` stops with "l is missing: send it", which says nothing about the brackets.
5. **Fixed 05DEC2026: `pairs`, `from-pairs`, and `has`, `fields`, `without`, `group` in the library.** **Cells couldn't be asked about their fields.** No word asks whether a field is there, lists the fields or removes one,
   and a text never names a field. So totals by any tag, required tags and the difference between two versions each
   need a reader cell per tag (04, 05, 14); a change order leaves a helper field behind. The workaround for a missing
   field is `([system : ""] .. item) system`.
6. **Speed.** Compiled is about 70 to 120 times slower than plain JavaScript; the referee about 20 times slower again.
   Critical path on 2,000 activities: 495 ms against 4 ms (referee over 60 s). Monte Carlo, 1,000 runs: 411 ms against
   6 ms. `edges take hi drop lo` copies, so slicing once per activity is quadratic: 330 of 02's 495 ms.
7. **Errors raised in the library point at the library's line, not the writer's** (20): `[1, 2] take 5` gives
   "lib line 35: [1, 2] has no field 3"; `[1, 2, 3] fold [[a b | a + b], 0]` gives "lib line 30: 0 takes no message".
8. **Compiled code pauses only between top-level steps** (17). Results are the same wherever it pauses, but one fold
   step ran 429 ms with no chance to pause. The referee paused 25.6 million times in 191 s.
9. **No key-to-value lookup or grouping word.** A running total per risk (12) needs one `match` arm per risk; grouping
   by a tag is one `keep` per group, or a sort and a hand-written search.
10. **A change inside a held `match` result reaches the name outside it** (12; NOTES 2). With `s : [n : 0]`,
    `"a" match ["a", (s n := 5, 0), any, 0]` leaves `s n` at 5. A lone `(s n := 6)` is an error: "this cell gives no
    value".

## 20: the messages, for a non-programmer (P) and a language model (L)

| Mistake | Message | P | L |
|---|---|---|---|
| `rfi stauts` | has no field stauts | clear | clear |
| a name made twice | total is a name here already: to change it, write total := … | clear | clear |
| `totl := 5` | totl isn't a name of this cell: := changes a name that exists here | clear | clear |
| missing input | rate is missing: send a cell with it | fair | clear |
| `"40" + 5` | "40" has no field + | unclear | fair |
| `n-1` | unknown name n-1 | unclear | fair |
| `(double)` | x is missing: send it | unclear | fair |
| `[` never closed | a [ is never closed | clear | clear |
| `[1, 2] take 5` | lib line 35: [1, 2] has no field 3 | unclear | fair |
| fold inputs swapped | lib line 30: 0 takes no message | unclear | poor |
| a method changing an outer name | rfi isn't a name of this cell: := changes … (the writer wrote no `:=`) | confusing | fair |
| `rfi "status"` | a cell is sent a number, to give that field; … was sent "status" | fair | clear |
| match result missing | lib line 10: match takes keys and results in pairs: this has 5 items | fair | clear |
| `if` with one branch, false | false picks field 2, and this cell has 1 | fair | clear |
| area plus length | lib line 64: can't add 12 (power 2) to 2 (power 1) | fair | clear |

## Smaller things
- No sqrt, power, seeded random, money formatting, or way to use another page's names.
- `5 .. "a"` and `1.05 * (2 m)` fail when the other order works.
- `n-1` is one name, and a long text can't be wrapped in the source.
- `and`/`or` with comparisons need brackets on every right side; the spot most likely to go wrong.
- Methods are copied into every record and its canonical text, so a stored RFI would store its methods' code.
