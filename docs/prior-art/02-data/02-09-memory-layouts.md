# Chapter 9: Scale and memory layouts

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

A computer does arithmetic far faster than it fetches data from memory, so how data is laid out often matters more than which algorithm runs over it. Take a thousand RFIs, each with a due date. Stored as a thousand separate objects scattered through memory, finding the late ones means chasing a thousand pointers, each likely to miss the processor's cache. Stored as one column of a thousand dates side by side, the same check is a straight read through memory that the hardware can run ahead of, and can be done several dates at a time with one instruction.

Three ideas sit together. Columnar storage keeps each field of many records together rather than each record together. Structure of arrays is the same idea in program memory. Fixed-width values read in place means that a number is a known number of bytes at a known offset, so it can be read straight from a buffer without being decoded into an object first.

## 2. Where it came from

Column-oriented databases go back to the 1970s and 1980s as a research idea, and became a product category in the 2000s with C-Store (Stonebraker and colleagues, VLDB 2005, pp. 553 to 564), commercialized as Vertica, and MonetDB from CWI in Amsterdam. DuckDB, from CWI (Mark Raasveldt and Hannes Mühleisen; as we remember it, unchecked), brought a columnar, vectorized engine in a library, as SQLite does for rows. Game programming popularized structure of arrays under the name data-oriented design; Mike Acton's CppCon 2014 talk is the usual reference (as we remember it, unchecked).

Apache Arrow (the project dates its start to February 2016 and its first release, 0.1.0, to October 2016; Wes McKinney is the top committer on that release; an Apache project, so Apache 2.0, as we remember it, unchecked) is a specification for a columnar in-memory format, so that tools in different languages can share the same buffers without copying or converting. Its main points: each column is a contiguous buffer of fixed-width values; nulls are a separate bit map; strings are an offsets buffer plus a data buffer; buffers are aligned for the processor. Parquet is the related on-disk columnar file format (as we remember it, unchecked), which compresses columns.

SIMD, single instruction multiple data, is the hardware feature that uses this. WebAssembly's fixed-width 128-bit SIMD proposal shipped in Chrome 91 (May 2021), Firefox 89 (June 2021) and Safari 16.4 (March 2023). Four 32-bit floats, or four 32-bit integers, are added, compared or multiplied by one instruction. SQLite itself is a C library, and it allows extensions as C functions registered in SQL; a C function called by SQLite stays inside the engine and avoids calling back into JavaScript for each row.

## 3. How it works

**Row layout against column layout** for three RFIs:

```
rows:     [id1, due1, cost1] [id2, due2, cost2] [id3, due3, cost3]
columns:  ids  [id1,  id2,  id3]
          dues [due1, due2, due3]     <- a count of late ones reads only this
          cost [cost1, cost2, cost3]
```

A count of the late ones touches only the dues buffer. It reads three numbers next to each other, not nine values with six unused.

**Fixed bytes read in place.** Suppose an RFI is 20 bytes: a status in 1 byte, a due date in 4, a cost in 8, and so on at fixed offsets. A buffer of a million of them is 20 MB. The field at record i, offset 1 is at byte 20 times i plus 1. There is no parsing, no allocation per record, and no garbage to collect. A program in WebAssembly can read that buffer directly. The price is rigidity: variable-length text needs its own buffer and an offset, and changing the layout means changing every reader.

**SIMD in one line.** Compare four dues to today at once and get a mask; count the set lanes. A real program handles the leftover records that do not fill a lane.

**Why it matters to a forecast.** A Monte Carlo run does the same arithmetic over tens of thousands of activities thousands of times. That is a loop over a column of durations, which is the best case for contiguous data and SIMD.

## 4. What it got right, and where it falls short

Got right: the layout argument is solid and measured. Columnar engines have been the standard for analytics for a decade, Arrow made sharing data between tools cheap, and SIMD gives real multiples on simple arithmetic over arrays.

Falls short: columnar layouts are poor for the thing an application does most: read or change one whole record. Updates scatter across columns. Variable-width and nested data need extra buffers. Performance code is harder to read and to change, which is directly against the standing rule of fewer lines, not cleverer ones. A speedup shows in a benchmark and not necessarily in what a person feels; a response budget of about 100 ms (EVENT-LOOP.md rule 16) is met by many plain designs. And the gains depend on the browser and the phone: SIMD availability, memory limits and the speed of the call between JavaScript and WebAssembly.

## 5. What TaskIAP took, changed or left alone

Checked in the repo on 07DEC2026. The honest summary: we measured these ideas, kept one, and shelved the rest.

**The store is row-wise.** `records` holds one JSON text per record (chapter 1). That is the opposite of columnar, chosen for simplicity and for one-record access. JSON text costs space and parsing: the lab measured 1,185 bytes an RFI as cells against 234 bytes as fixed bytes (decision 87).

**Values as fixed bytes (queue item 8, lab experiment 2).** The queued idea is that values are fixed bytes read in place in SQLite's memory by compiled Sprout, with genes (the repo's term for shapes found by duck typing, queue item 1) giving each shape fixed positions. The lab, `2/lab/2-in-place.*`, measured it: 234 bytes an RFI against 1,185 as cells, and a count of the late ones over 100,000 records in 0.28 ms; decision 87's verdict was keep, where it is, in its queue position, because the queries item (3) leaves whole-kind arithmetic. In the repo today it is not used by any app. `tools/wasm/README.md` lists the direct-layout reader (`sum_field`, and `field()` in our SQLite) as on the shelf: built, checked to the bit against JavaScript by `tools/wasm/test.mjs`, and called by no app, with the note that it is worth loading if records move to the direct layout, where it ran 17 times the official build as an SQL function.

**WebAssembly and SIMD (decisions 48 and 62).** WebAssembly SIMD is a stated part of the architecture (decision 48; CLAUDE.md) with WebGPU assumed. Decision 62 built the engine's small kernels in C for WebAssembly and measured them: the forward pass of the schedule over 50,000 constraints ran 2.0 times JavaScript's speed in C and 3.0 times with SIMD, so it is kept, though only the large-scale Monte Carlo in `perf/fmc-scale.js` calls it. The working-day functions were 2 to 3 times faster on a million days and are left in JavaScript, since nobody works out a million days at once. The triangle draw alone, and distance between points, were slower than JavaScript because sine and cosine called back into JavaScript. The rule written there is the owner's: a piece stays only if it is about twice as fast on something people feel, or removes real JavaScript, and only if real code calls it.

**SQLite's C functions.** The repo builds its own SQLite from the amalgamation (3.54.1) with TaskIAP's geometry functions in C. They are 5 to 22 times the official build's JavaScript-callback functions (decision 62; 17 to 22 times on the owner's iPhone per the queue). This build is 786 KB (348 KB gzipped) against the official 879 KB (407 KB), with FTS5, R-tree and JSON, but no OPFS file system yet, so the store cannot use it (decision 62; queue item 5). So everything here is built and measured but not in the store's path.

**What is not built.** No columnar store and no Arrow: we do not use Arrow, and we did not check whether any lab page reads Arrow files. No structure-of-arrays layout for records in the apps. SIMD is used in one kernel. The records stay JSON text; the queued layout would be an addition read in place by compiled Sprout, and it depends on the genes work that the queue lists first and says is building. Do not describe any of this as how TaskIAP works today.

**Why we are cautious.** The strongest evidence in the repo is that the gains were large only where one loop ran over many numbers (the forward pass, the Monte Carlo). Elsewhere, an index and a query (chapter 6) fixed the felt problem with no change of layout. The owner's aim of very large calculations makes the layout work worth keeping on the shelf; the rule of fewer lines keeps it there until a real page needs it.

**What is ours.** Nothing about the layouts is new. What is specific is the test applied: bit-for-bit agreement with the JavaScript, a measured gain on something people feel, and a real caller, before anything leaves the shelf.

## 6. Exercises

1. **Explain.** Why does a count of late records over a column of dates run faster than over a list of record objects, even though it does the same number of comparisons?
2. **Try.** In any language, make a million records as objects and as a pair of parallel arrays, and time a sum of one field. Then, in JavaScript, repeat it over a typed array (`Float64Array`) and compare.
3. **Argue.** Decision 62 shelved the direct-layout reader because no app used it. Is that the right call for a project meant to scale to a giga project, or should the layout lead? What evidence would decide it?

## 7. Sources

Checked by search 07DEC2026 where marked; the rest is as we remember it, unchecked.

- Apache Arrow, Columnar format: https://arrow.apache.org/docs/format/Columnar.html
- Apache Parquet: https://parquet.apache.org/
- Stonebraker et al., C-Store: A Column-oriented DBMS, VLDB 2005 (checked by search 07DEC2026).
- DuckDB: https://duckdb.org/
- WebAssembly SIMD proposal: https://github.com/WebAssembly/simd ; feature status: https://webassembly.org/features/ ; browser dates: https://caniuse.com/wasm-simd (checked by search 07DEC2026)
- SQLite, Run-Time Loadable Extensions and application-defined functions: https://www.sqlite.org/loadext.html
- Mike Acton, Data-Oriented Design and C++, CppCon 2014.
- In the repo: `docs/DECISIONS.md` 48, 62, 87; `docs/ROUNDS.md` queue; `tools/wasm/README.md`; `2/lab/2-in-place.html`; `engine/fmc.js`.

Previous: [Chapter 8](02-08-audit.md). Next: [the summary](02-99-summary.md).
