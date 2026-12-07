# Chapter 4: Random numbers and reproducibility

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

A Monte Carlo forecast needs random numbers, and a computer has none. What it has is a pseudorandom number generator (PRNG): a deterministic recipe that produces a sequence that looks random to every statistical test we know how to apply. Because it is a recipe, starting it from the same seed gives the same sequence again. That is a feature. A forecast that gives a different finish date each time it is opened, with no change to the project, is useless to a person who has to explain it to an owner. The rule we want, stated in the field note Introducing Full Monte Carlo (25NOV2026), is: same inputs, same answer, on anyone's computer.

Getting that rule is harder than seeding a generator, because the answer must also be the same when the work is split across workers, when an activity is added, and when the run is repeated a week later.

## 2. Where it came from

- **Linear congruential generators.** Derrick Lehmer proposed the multiplicative congruential method in 1951: x(n+1) = (a * x(n)) mod m. It is the ancestor of a great many system libraries, and its low bits are weak.
- **Mersenne Twister (MT19937).** Makoto Matsumoto and Takuji Nishimura, ACM Transactions on Modeling and Computer Simulation, 1998. A period of 2 to the 19,937 minus 1, good equidistribution, and for twenty years the default in Python, Ruby and R and in many scientific libraries. Its state is 624 words, it is slow to seed well, it fails some modern statistical tests, and it is awkward to run in parallel.
- **SplitMix.** Guy Steele, Doug Lea and Christine Flood, Fast splittable pseudorandom number generators, OOPSLA 2014. A tiny generator whose output step is a mixing function; it is also used to seed other generators from a single number, and it can be split into independent streams.
- **PCG.** Melissa O'Neill, PCG: a family of simple fast space-efficient statistically good algorithms for random number generation, Harvey Mudd College technical report HMC-CS-2014-0905, dated 05SEP2014 (it was submitted to ACM Transactions on Mathematical Software but, by the author's own site, stands as the technical report). A linear congruential generator for the state, with a permutation of the state as the output. It is not meant for cryptography.
- **xoshiro and xoroshiro.** David Blackman and Sebastiano Vigna, Scrambled linear pseudorandom number generators (ACM TOMS, 2021; earlier preprint 2018). Small, fast generators built from shifts, rotations and exclusive-or, with a scrambler on the output. The authors place the reference code in the public domain.
- **Counter-based generators.** Salmon, Moraes, Dror and Shaw, SC11 (Chapter 3): no state, random number = f(key, counter).
- **In the browser.** JavaScript's `Math.random` cannot be seeded and its algorithm is the engine's choice (from memory, V8 uses a variant of xorshift128+; not re-checked). A program that needs repeatable numbers must bring its own generator.

## 3. How it works

Two designs cover almost everything.

**A stream.** One state, advanced at each draw.

```
state = seed
draw():  state = step(state);  return output(state) / 2^32
```

Draw number 1,000 is only available after draws 1 to 999. Two programs agree if they take the same draws in the same order. Reorder, add, or skip a draw, and every later draw changes.

**A pure function.** No state at all.

```
draw(seed, who, run, what) = hash(seed, who, run, what) / 2^32
```

Any draw is available at any time, in any order, on any worker. The cost is that the hash must be good enough that nearby inputs (run 1, run 2) give unrelated outputs. The standard tool is a finalizer or mixing function: a short sequence of multiplies, shifts and exclusive-ors that makes every output bit depend on every input bit.

A worked example of what each design does to a forecast. A project has activities A, B, C. With a stream, A uses draws 1 to 10,000 (one per run), B uses 10,001 to 20,000, C the rest. Add an activity A2 between A and B. B now starts at draw 20,001, so B's numbers change, though nothing about B did. The forecast moves, and the person asks why. With the pure function, B's draw for run r is hash(seed, B, r, length); adding A2 adds new draws and leaves B's as they were. The forecast moves only by what A2 caused.

## 4. What it got right, and where it falls short

**Streams.** They are fast, simple, and the right tool when one program draws many numbers in a fixed order. The best of them (PCG, xoshiro) are small and pass the stringent tests. They are weak at one thing we need: stable draws under edits and under parallel splitting.

**Pure functions.** They give order-independence and edit-stability. They cost one hash per draw, and the quality depends entirely on the mixing function. A function that has not been put through a test battery should not be assumed to be good; a published, studied one is safer.

**Both.** No generator here is for cryptography or for gambling; a forecast does not need unpredictability, only repeatability and no visible pattern. Also, none of this fixes the other threats to repeatability: a float computed in a different order, a different rounding on another device, a time-of-day or a locale read by mistake.

## 5. What TaskIAP and Sprout took, changed or left alone

**CORE's forecast (1.0): a hash, decision 15.** `engine/fmc.js` draws each number as `u(seed, atom, run, slot)`: the model's seed, the record's id (hashed with FNV-1a, a public algorithm, to an integer), the run, and which draw it is (its length, whether a risk fires, the weather year). Each input goes through the 32-bit finalizer of MurmurHash3 (`fmix`, written by Austin Appleby and placed in the public domain). Decision 15 gives the reasons: results are bit-identical however the runs are split across workers; editing one activity leaves every other activity's draws as they were. It also gives the weather year per run, so every outdoor activity in one run shares the same bad winter, which is the whitepaper's point that the same storm hits every outdoor task at once. The alternatives it rejected were a stream per run (as Xtrůd's older forecast used) and a stream per activity. We did not measure this hash against a statistical battery and do not claim to have; we claim repeatability, order independence and edit stability, and those are the properties decision 15 reports. We did not look for a dedicated test of the worker split in this pass.

**Seeds.** CORE's forecast seed is derived from the project's id (`workspace/forecast.js`, `seed: F.hashId(pid)`), so the same project always uses the same dice. The seed is therefore a function of a record, not a record of its own. The forecast result is a record (decision 16, `forecast-<project id>`), with a fingerprint of the inputs it came from, which says exactly which inputs a number came from. A reader who wants to change the dice would change the seed in code; there is no field for it yet. We say this plainly because the chapter's title promises seeds as records, and the repository does not do that.

**Sprout 2.0's draws: arithmetic only.** Sprout has no bit operations (round 10, docs/rounds/10-schedule-core-in-sprout.md, open question 2; docs/rounds/16 and decision 81 point 5). So `draws seed` in `2/sprout/batteries.sp` makes the same kind of pure function out of plain arithmetic: five rounds of squaring modulo the prime 67,108,859, mixing in the seed, the run and the draw number. Our reading of why that prime: 67,108,859 is below 2 to the 26, so its square is below 2 to the 52 and stays exact in a JavaScript double, which is what lets the numbers strategy of Chapter 2 run it in WebAssembly. The file does not say that, so it is our inference. Two things must be said about it. It is not 1.0's hash, so a forecast made in 2.0 with `draws` gives different numbers from CORE's for the same project; `monte-carlo` therefore takes its draws as a cell `[run k | ...]` so a test can hand it 1.0's numbers and get the same finishes, which the parity tests in `2/schedule-parity.js` do. And we have not tested the squaring construction's statistical quality; its example in the note, `draws 7 [3, 2] * 1000 floor gives 243`, is a regression pin, not a quality test. Squaring modulo a prime is a known construction (Lehmer-style and the middle-square family) and is not a studied modern generator. Round 10 asked whether Sprout should have whole-number bit words so that one seed gives the same runs in both; at the time of writing that question is open.

**PATH's runs are seeded and refine.** PATH (`2/apps/path.sp`) calls `forecast [h net, s first, draws 7]`: a fixed seed, 500 runs first, then more slices in the background (Chapter 6), each with its own draws. The same project gives the same P50 and P80 each time. The page says seeded in its notes.

**Elsewhere.** `workspace/lab.js` has a small xorshift32 generator (`rng(seed)`) used for decorative art, not for forecasts. Nothing in the engine or the apps calls `Math.random`; we searched `engine/`, `2/sprout/` and `2/host/` and found no use.

**What we did not take.** PCG, xoshiro or MT19937 for the forecast: they are streams, and the rule we need is stability under edits (decision 15). A library for counter-based generators: the hash is a dozen lines. 

**What is ours.** The set of four inputs and the shared weather year, and the rule that results are records with an input fingerprint. Hashing to get common random numbers is a known technique in simulation (it is the idea of common random numbers in variance reduction, which the decision's title names).

## 6. Exercises

1. **Explain.** A schedule has 100 activities, each drawing a duration per run from a stream. A person deletes activity 3. Why does the finish date move by more than activity 3's own effect? How does a hash avoid this?
2. **Try.** In `engine/fmc.js`, call `u(1, 7, 0, 0)` and `u(1, 7, 1, 0)` in Node and print both. Then write a short loop that draws 100,000 values and counts how many fall in each tenth of the range. Does it look flat? What does that test not tell you?
3. **Argue.** Sprout 2.0's draws and CORE's differ. Should the project make them identical (by adding bit words to Sprout), or accept two generators and a hand-over cell? Consider the cost to the language of a feature used in one place.

## 7. Sources

Opened: the project files named above.

Checked by search 07DEC2026: Melissa E. O'Neill, PCG technical report HMC-CS-2014-0905, 05SEP2014, https://www.pcg-random.org/paper.html (not published in TOMS); Salmon, Moraes, Dror and Shaw, SC11, 2011, https://users.cs.utah.edu/~hari/teaching/bigdata/random123sc11.pdf.

Cited from memory, not re-checked: D. H. Lehmer, Mathematical methods in large-scale computing units, 1951; M. Matsumoto and T. Nishimura, Mersenne Twister: a 623-dimensionally equidistributed uniform pseudo-random number generator, ACM TOMACS 8(1), 1998; G. L. Steele Jr., D. Lea and C. H. Flood, Fast splittable pseudorandom number generators, OOPSLA 2014; D. Blackman and S. Vigna, Scrambled linear pseudorandom number generators, ACM TOMS 47(4), 2021 (https://prng.di.unimi.it); Austin Appleby's MurmurHash3 (public domain); the FNV hash by Glenn Fowler, Landon Curt Noll and Kiem-Phong Vo.
