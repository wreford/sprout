# Part 5 summary: what the whole part teaches

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

**Speed is the easy half; sameness is the hard half.** The project's aim is a giga project run by ten people. That needs calculation on an enormous scale, and it needs every answer to be the same however it was reached. Almost everything in this part serves the second need.

1. **A slow, plain twin makes a fast engine trustworthy** (Chapter 1). Sprout 2.0 compiles to JavaScript in the page and keeps a referee that defines it; 6,000 random programs, run 27 ways each (162,000 runs), agreed on every value. That finding is real, and it is narrow: it covered what the generator produced, and the stress test found the limits of the language elsewhere.
2. **Faster code is chosen by measurement, not by fashion** (Chapters 2 and 3). WebAssembly written byte by byte beat compiled JavaScript four times on one pass and did not beat hand-written JavaScript; C with SIMD was 3 times plain JavaScript on the forward pass. WebGPU is assumed by decision 48 and measured on a phone in a benchmark, but the shipped forecast runs on the processor in workers. The notes run ahead of the code there.
3. **Same inputs, same answer needs draws that do not depend on order** (Chapter 4). CORE hashes (seed, record, run, what) for every draw. Sprout 2.0's own `draws` is plain arithmetic and is not the same stream; its statistical quality is untested.
4. **A limit set by the machine is a limit nobody can state** (Chapter 5). Round 28 showed the same program stopping the first four times and then running. Decision 96 counts the page's own calls, 100 deep, on both engines. The rule is the assistant's, awaiting the owner's answer.
5. **Every kind of work gets a deadline, and long work is sliced** (Chapter 6). One counted 5 s stop covers checks, draws and turns; the editor gives a short budget while someone types; PATH's forecast refines in slices between turns. Several apps still draw too much to meet 100 ms at a few hundred records.
6. **A bad number is an error, not a value** (Chapter 7). The owner's rulings of 07DEC2026: dividing by zero is an error, and no step may give Infinity or NaN. Money, quantities and dates are only partly kinds in 2.0: money is a plain number, dates are texts, quantities are lengths.
7. **Dates are stored plainly and shown strictly** (Chapter 8). ISO text underneath, DDMMMYYYY on screen, working days and Ontario's nine holidays in the library; edge cases (month 13, 29FEB2027) were found by the stress test and are not checked as closed here.
8. **Trust is layered, and some layers are missing** (Chapter 9). There are no formal proofs, no reproducible-build check and no SBOM. There are a referee, a large suite, a merge queue, signed append-only records, versioned shapes and a licence rule.
9. **The records are local; the page is not yet offline** (Chapter 10). SQLite lives on the device, with an in-memory fallback and a banner; sync is a written design, not built; the project as a file is queued.
10. **A number belongs to its machine** (Chapter 11). We name the machine whenever we report one, and we say what was only estimated.

## Findings from the stress test that this part leans on (docs/rounds/28-stress-test.md)

Twenty problems, found at scale and not by the fuzzer: an endless tail call hanging the worker and the store's lock (fixed in round 29); TODAY and the home screen being quadratic in the records (18 RFIs 370 ms; 1,018: 272 s; open); the apps drawing every record, so a search over 1,000 RFIs hit the 5 s stop (open); the depth limit depending on the warm-up (fixed in round 29); the events table scanned in full each turn (fixed: 16.2 ms to 0.96 ms with 50,000 past events); a reader quadratic in line length (open); CORE's own write of 100,000 records taking 38 to 41 s (open). The 100 ms budget was met only by the demonstration's punch list, a change to one RFI, and a search over 18 RFIs.

## Where this part found the project's notes saying more than the code

- WebGPU: decision 48 says assumed, with work running there; the code uses it only in the performance benchmark.
- Money, quantities and dates as kinds (library rule 9): a plan for 2.0, built only for lengths; older Sprout has a cents-based Money.
- The depth rule is called the owner's in the brief; decision 96 records it as the assistant's choice with a question to the owner.
- The page is not offline-first: the root `sw.js` retires a worker, and CORE registers none.

## Glossary of terms introduced in this part

- **AFL (American Fuzzy Lop):** a fuzzer that uses code coverage to choose inputs.
- **asm.js:** a restricted subset of JavaScript from 2013 that engines could compile ahead of time; a forerunner of WebAssembly.
- **BigCrush:** a battery of statistical tests for random number generators.
- **Binaryen, Emscripten:** toolchain pieces for producing and optimizing WebAssembly.
- **BroadcastChannel, Web Lock:** browser tools that let tabs of one site tell each other things and take turns.
- **Common random numbers:** using the same random draws when comparing two cases, so the difference between them is not noise.
- **Compute shader:** a program for a graphics processor that does general calculation.
- **Coordinated omission:** a measurement fault in which a stall hides the requests that would have waited during it.
- **Counter-based generator:** a random generator with no state: the number is a function of a key and a counter (Philox is one).
- **CRDT:** a data structure that merges changes from several copies without conflicts, by construction.
- **Differential testing:** giving several implementations the same input and treating any disagreement as a fault.
- **FMC:** Full Monte Carlo, the project's continuously refreshed forecast.
- **Fuzzing:** testing with random or mutated input.
- **IEEE 754:** the standard for binary floating-point arithmetic.
- **ISO 8601:** the standard for writing dates and times, largest unit first.
- **LEB128:** the variable-length integer encoding used in WebAssembly binaries.
- **Metacircular evaluator:** an interpreter for a language written in that language.
- **NaN:** a value meaning not a number, the result of impossible arithmetic in IEEE 754.
- **OPFS:** the Origin Private File System, a private area of files for each site.
- **PCG, xoshiro, SplitMix, MT19937:** families of pseudorandom number generators that keep a state.
- **Philox:** a counter-based generator from Salmon and colleagues (2011).
- **Proper tail call:** a call in tail position that does not grow the stack.
- **Property-based testing:** checking that a stated property holds over many generated inputs (QuickCheck, Hypothesis).
- **PWA:** a progressive web app: an installable site that works offline.
- **Referee:** in Sprout, the plain slow evaluator that defines what a program means.
- **Reduction (Erlang):** a unit of work, roughly one call, used to share the processor fairly.
- **SBOM:** a software bill of materials, a list of the parts of a product.
- **Semantic versioning:** MAJOR.MINOR.PATCH numbers with stated meanings.
- **Service worker:** a script that sits between a page and the network and can answer from a cache.
- **SIMD:** one instruction on several values at once.
- **SPDX:** a standard for naming licences and listing packages.
- **Trampoline:** a loop that runs the next step a function returns, so recursion does not grow the stack.
- **Trap (WebAssembly):** an instruction failure that stops a module and raises an error to the caller.
- **WGSL:** the shading language of WebGPU.

Cross-references: the introduction is [05-00-introduction.md](05-00-introduction.md); chapters 1 to 11 are linked from it.
