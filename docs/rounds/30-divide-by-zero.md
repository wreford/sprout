# Round 30: dividing by zero is an error (07DEC2026)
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

## Left as it was
Infinity and NaN can still come from elsewhere: a product past 10^308, `sqrt` of a negative number. Neither is
division; both are for the owner if the same rule should reach them.
