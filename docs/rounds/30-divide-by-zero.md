# Round 30: dividing by zero is an error, and then no Infinity or NaN at all (07DEC2026)
The owner's ruling, 07DEC2026: in Sprout 2.0, dividing by zero is an error, never a silent Infinity or NaN. It answers
the first of round 28's questions (docs/rounds/28-stress-test.md: `1 / 0` was Infinity and `5 mod 0` NaN, silently; a
cost divided by zero days carried on) and the division part of K15 (Infinity and NaN don't read back).

## What it says
```
line 3: 120 / 0: dividing by zero has no answer. Check the divisor first: if (days = 0) [none, cost / days]
line 2: 17 mod 0: dividing by zero has no answer. Check the divisor first: if (n = 0) [none, x mod n]
```
What, where (the writer's line), the values and a fix, in the house style (docs/SPROUT-IMPROVEMENTS.md, the error
catalogue, now number 46). `0 / 0` and a divisor of minus zero are the same error.

## Where it is built
- **Both engines.** The core's `/` checks its divisor: the referee (`core.js`) and the compiler (`compile.js`), in the
  word and in the sum worked out in place (strategy sum: inline). The sentence is one, in `read.js` (`byZero`).
- **WebAssembly** (`wasm.js`). `/` and `mod` stop the module when the divisor is 0 (a trap), and the run is done again
  in JavaScript, which gives the error with its line, as for a field that isn't there.
- **The library** (rule 6). `mod` checks first and fails with its own message, at the writer's line; `read.js`
  `across` no longer puts `mod:` in front of a message that already names the word (`17 mod 0: …`). `%` divides by 100
  and never by zero. Every other division in `lib.sp`, `ext.sp` and `batteries.sp` was read: halves, dates, `exp`,
  `ln`, the draws and the forecast divide by constants or by something checked first. One didn't: `pert-table` worked
  out its curve's shape over `hi - lo` before checking that the width wasn't zero; it now gives `[]` for a curve of no
  width without dividing, as documented. `specialty/` is empty.
- **The apps.** None divides by zero: PATH's bars and float divide by `hi - lo max 1`, crews by a number checked to be
  2 or more, the RFI and report ages check for none open first, and the forecast's slices are 500 (20 in its tests).
  No app changed.

## Tests
Nine in `2/sprout/tests.js`, each on the referee and compiled under every strategy set the suite uses: the error and
its line, 0 / 0, minus zero, inside a cell that takes a message, inside a library word's step (at the writer's line),
the checked form giving its answer, `mod 0` alone and inside a cell, `0 %` and the empty PERT table. One more under the
numbers strategy wasm: `/` and `mod` by zero stop in WebAssembly and give the referee's error. The random numeric
programs of the wasm test now stop on a division by zero where they made Infinity: 119 of 300 stop (113 before), the
same on both sides. K15 in `2/lab/stress/known-failures.js` keeps only the canonical text of very large and very small
numbers.

## Then: no Infinity and no NaN by any path (the owner, 07DEC2026, the same day)
The owner extended the ruling: no step may give Infinity or NaN at all. Each is an error at the writer's line, with the
values and a plain fix (catalogue numbers 47 to 50):
```
line 2: 1e+200 * 1e+200: the answer, about 10^400, is too big to hold (the largest is about 10^308). Count in a bigger
  unit (thousands of dollars, kilometres) so the numbers stay small, or check the size first
line 3: -9 sqrt: a negative number has no square root here. Check it first: if (x < 0) [none, x sqrt]
line 1: 0 ln: only a number above 0 has a logarithm. Check it first: if (x <= 0) [none, x ln]
```
- **The core's arithmetic in one place.** `read.js` `arithmetic` holds `+`, `-`, `*`, `/` and `sqrt` with their
  errors and the sentences, and both engines take their words from it (the compiler's sum worked out in place too).
  An answer that isn't finite came from numbers that were, so `+`, `-`, `*` and `/` past it are too big (the size is
  worked out from the numbers' powers of ten); `sqrt` of a negative number has no answer.
- **The reader.** A number written past 10^308 (321 digits) is an error where it's written.
- **WebAssembly.** Every `+`, `-`, `*`, `/`, `mod` and `sqrt` checks its answer (`r - r` is 0 only for a finite r) and
  stops the module otherwise; JavaScript runs it again and gives the error with its line. This replaces the divisor
  check above.
- **The library.** `exp` past 709.78 says it is too big at once (before, it would have doubled its way there); `ln`
  has the new message; `raised-to` gives an error for zero to a power below 0 (it gave 0), for a negative number to a
  part power, and for an answer too big, and now works for a negative number to a whole power (`-2 raised-to 3` is
  -8; before, it failed inside `ln`). `number` on a text of more than 308 digits says so. `digits` (ids and dates)
  would overflow only past 308 digits, and then gives the core's message with the word named. `read.js` `across`
  leaves out the word's name when the message already starts with the value and the word (`0 ln: …`).
- **Not there to check.** Sprout has no trigonometry (`asin`, `acos`) and no power word but `raised-to`; when they
  come, the same rule holds (NOTES 12a).
- **The apps.** None reaches any of these: no app changed.

**Tests.** Eleven more in `2/sprout/tests.js` (both engines, every strategy set): a product, a sum and a quotient too
big, a number written too big, `sqrt` of a negative inside `each` (at the writer's line), `0 ln`, `exp`, `raised-to`'s
three cases and a long text read as a number; and one more under the numbers strategy wasm (too big inside `fold`,
`sqrt` inside `each`: each stops in WebAssembly and gives the referee's error). 411 pass.

**Cost** (Node, the cloud machine, shared; `2/lab/stress`, the demonstration; before is the division change alone,
after is this; the after column is two runs):
| | Before | After |
|---|---|---|
| A key typed in PATH (363 lines), median | 146 ms (worst 215) | 126 and 152 ms (worst 179 and 223) |
| Open the RFIs, first view drawn | 261 ms | 216 and 203 ms |
| Open one RFI | 226 ms | 199 and 205 ms |
| PATH's forecast: opened, until the background runs end | 4.25 s | 4.17 and 3.66 s |
| PATH: an activity's days changed, until the runs end | 2.36 s | 2.67 and 2.00 s |
| 20,000 numbers through `+`, `*`, `-` and `/` in fold, compiled / WebAssembly | 48 and 28 ms / 3.7 and 2.2 ms | 35 and 25 ms / 2.6 and 3.2 ms |
The difference is inside the machine's noise: one comparison per step costs nothing measurable here.

## Left as it was
K15's other half: numbers past 10^21 or under 10^-6 are shown as `1e+21` and `1e-7`, which don't read back (a
formatting question, not an Infinity; it stays in `2/lab/stress/known-failures.js`). A number in a record written
outside Sprout (by 1.0 or by hand into the store) is read as it is.
