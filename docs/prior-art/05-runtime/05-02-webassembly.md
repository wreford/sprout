# Chapter 2: WebAssembly and SIMD

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

WebAssembly (Wasm) is a compact binary format for programs, designed to run in the browser at close to the speed of the machine, in a sandbox, next to JavaScript. It is not a language people usually write by hand. It is a target: a compiler for C, Rust or another language produces it. A Wasm module is a list of typed functions that work on numbers (32- and 64-bit integers and floats), on a block of memory the module owns, and, in recent versions, on references to structures and arrays.

SIMD (single instruction, multiple data) means one instruction works on several numbers at once. WebAssembly's SIMD gives 128-bit vectors: four 32-bit floats, or two 64-bit floats, added in one step. For work like a schedule's forward pass across many Monte Carlo iterations, that is a real gain, because the same arithmetic is done on many independent copies.

Why would a construction-software project care? Because the forecast is a very large amount of arithmetic repeated thousands of times, and JavaScript, which is a dynamic language, is slower at that than a typed, flat program.

## 2. Where it came from

- **asm.js** (Mozilla, 2013; authored by people including Alon Zakai, Luke Wagner and David Herman). A strict subset of JavaScript that an engine could recognise and compile ahead of time to fast code, because every value's type was written out with tricks such as `x | 0` for a 32-bit integer. It showed the target was workable.
- **Emscripten** (Alon Zakai, from about 2010) is a toolchain that compiles C and C++ through LLVM to JavaScript, then asm.js, then WebAssembly. **Binaryen** is a library and set of tools for optimizing and manipulating Wasm modules. Both are open source (MIT and Apache 2.0 respectively; check the current licence files before relying on this).
- **WebAssembly** was announced in 2015 as a joint effort of the browser makers, reported as shipped in the four main browsers in 2017 (we could not confirm the year by search), and became a W3C Recommendation on 5DEC2019. Version 2.0 added, among other things, fixed-width 128-bit SIMD and bulk memory operations. In browsers, fixed-width SIMD first shipped by default in Chrome 91 (May 2021) and Firefox 89 (June 2021; 90 on ARM64), and in Safari 16.4 (March 2023). Version 3.0 was declared complete on 17SEP2025 (the project's announcement, as found by search on 07DEC2026); secondary coverage lists a 64-bit address space, garbage-collected structures and arrays, tail calls and native exceptions among its features. Browser support for each feature differs and moves; the performance page of this project probes it at run time (Section 5).
- **Contrast: Rust and AssemblyScript.** Rust compiles to Wasm directly (the `wasm32` targets) with a strict ownership model and no garbage collector, which suits Wasm well. AssemblyScript is a TypeScript-like language that compiles to Wasm, so a JavaScript developer can write modules without learning C or Rust. Both need a build step.

## 3. How it works

A module has sections. The important ones: types (function signatures), imports and exports (how it meets JavaScript), functions, memory, and code. Code is a stack machine: an instruction pops its operands and pushes its result. To add two numbers held in locals 0 and 1:

```
local.get 0      ;; push local 0
local.get 1      ;; push local 1
f64.add          ;; pop two, push the sum
```

In bytes, that is `20 00 20 01 a0`. Integers in the binary are written in a variable-length format (LEB128): seven bits per byte, the high bit saying more follows. A section is its id, its length, and its content. So a module is just a header (`00 61 73 6d 01 00 00 00`, which spells a null byte, `asm`, and the version), then sections.

Two facts shape how Wasm is used from JavaScript. First, calls across the boundary and copying data into the module's memory cost time, so Wasm pays when a lot of work is done per crossing. Second, Wasm has traps: an instruction like an integer divide by zero, or an explicit `unreachable`, stops the module and raises an error in the caller. Section 5 shows how Sprout uses traps.

SIMD example: `f32x4.add` adds four floats at once, so a forward pass over 1,000 constraints for two iterations side by side does roughly half the instructions of two separate passes, at the cost of arranging the data in pairs.

## 4. What it got right, and where it falls short

**Right.** It is a standard, implemented by all the main browsers, safe by construction (a module can reach only its own memory and what JavaScript gives it), compact to download, and fast to start compared with parsing a large script. SIMD and, later, threads and shared memory give real speed for numeric work. It is also a stable place to put our own computation, since a module does not change under us with the browser's JavaScript engine.

**Falls short.** It is not a way to speed up code that is mostly about objects, strings or the page; there it is slower or no faster, since data must be copied across the boundary. Debugging is harder. A toolchain adds build steps, and toolchains age. Features arrive at different times in different browsers, so a module that uses a new feature may not load everywhere. And Wasm gives you speed, not correctness: a fast wrong answer is still wrong.

## 5. What TaskIAP and Sprout took, changed or left alone

**Wasm written byte by byte, with no build step.** `2/sprout/wasm.js` (the strategy called numbers: wasm) writes the module's bytes itself in the page: `uleb`, `sleb`, `section`, then each Sprout step as a few bytes of the right opcodes. There is no Emscripten, no Binaryen, no Rust. We took that route for the reason the project's rule asks for: fewer lines, no toolchain to keep alive, nothing to download that the reader cannot read. The whole piece is readable in the source viewer. The cost is that the subset of Sprout it can compile is small (numbers, cells of numbers, `fold`, `each`, `times`, `if`, `sqrt`, and a handful of other words; the header comment of `wasm.js` lists it). Anything outside the subset runs in JavaScript as before.

**Traps give Sprout's errors.** Since round 30 (docs/rounds/30-divide-by-zero.md), every `+`, `-`, `*`, `/`, `mod` and `sqrt` in a Wasm run checks its answer (`r - r` is 0 only for a finite r) and traps otherwise. The page then runs the same work again in JavaScript, which gives the error with its line. That is safe because nothing in the subset has an effect. The owner's ruling that a bad number is an error (Chapter 7) therefore holds in Wasm too, and a test pins it.

**C and SIMD where it pays, measured.** Decision 62 (04DEC2026) records an experiment: the engine's small kernels written again in C and built with clang (plain clang and wasm-ld, since Emscripten's download host was blocked in the working environment; `tools/wasm/`). Measured in Chromium on the performance page: the Monte Carlo forward pass over 50,000 constraints ran 2.0 times as fast as JavaScript in C and 3.0 times with SIMD (two iterations side by side). Working days in bulk were 2 to 3 times as fast, but on a million days nobody does at once, so they stayed in JavaScript. The triangle-distribution draw alone and the metres-between function were slower than JavaScript, because they called back into JavaScript for sine and cosine. The rule applied was the owner's: keep a speed-up only if it is about twice as fast on something people feel. As of that decision only the large-scale benchmark (`perf/fmc-scale.js`) called the C kernels; the shipped forecast in `engine/fmc.js` is JavaScript, in workers.

**What Sprout compiles to Wasm, and when it wins (the lab's findings).**
- Round 10 (docs/rounds/10-schedule-core-in-sprout.md): a forward pass over 1,000 activities and 4,985 links took 31.5 ms compiled to JavaScript, 7.3 ms in Wasm (most of it copying the records in), and 2.4 ms in 1.0's hand-written JavaScript engine. So Wasm beat Sprout's own JavaScript by four times but did not beat plain, hand-written JavaScript on a single pass. For 10,000 runs, Wasm took 1.1 s (2.1 s the first call), 1.0's engine 1.0 s, and Sprout compiled to JavaScript about 830 s extrapolated from 20 runs. The round's own reflection says compiled JavaScript is 80 times slower than Wasm there, which does not match those 10,000-run figures (about 750 times); we quote the measured times and not the summary.
- Round 16: 500 runs of 14 activities with risks took 20 ms in Wasm when the risks were numbers, and 364 ms when a record handed in sent the run back to JavaScript. The shape of the data decides whether Wasm is used at all.
- Decision 83: a library word reaches Wasm wherever it is sent its message, and `network` finds its order by passes in a form Wasm can run: 1,000 activities went from 37 s to 0.9 s in Chromium.
- Wasm runs a page's own cells only at depth 1, since a message sent inside a loop done in JavaScript would copy its message into the module every time.
- Round 28, finding 14, is the other side: for a page that is read and run once, compiling costs more than it saves. A generated page of 1,000 lines took 308 ms compiled and 80 ms on the referee; 5,000 lines 1.04 s against 373 ms.
- Decision 61 states the standing rule: Sprout's compiler keeps a speed-up only if real code gains.

**Left alone.** Decision 50 says Sprout moves from JavaScript to Wasm slowly, piece by piece, only with tests showing the same results and a measured gain. We have not rewritten the engine; JavaScript stays as glue. The performance page (`2/lab/perf.html`) also probes the browser for the newer Wasm features (garbage-collected structures, tail calls, two forms of exceptions, JavaScript string built-ins) with small modules written by hand, so the project knows what each browser can do before depending on it.

**What is ours.** The byte-by-byte writer in the page, kept to a small subset and checked against the referee; the trap-and-rerun scheme for errors with lines; the measured rule for when a piece moves. Writing Wasm directly, using traps for validity, and SIMD kernels are all old ideas.

## 6. Exercises

1. **Explain.** Why was Wasm four times faster than Sprout's compiled JavaScript on the forward pass but slower than 1.0's plain JavaScript? What would change if the records did not have to be copied in?
2. **Try.** Open `2/lab/perf.html` in a browser (serve the repository first) and read the WebAssembly table. Which features does your browser report? Then read the first 30 lines of `2/lab/wasm-probe.js` and decode by hand the bytes of the module header.
3. **Argue.** Should TaskIAP adopt Rust or AssemblyScript for its numeric kernels in place of writing bytes? Weigh build steps, readability, and the rule that everything compiled stays readable in the source viewer.

## 7. Sources

Opened in the session that wrote this chapter: the project files named above.

Checked by search 07DEC2026:
- WebAssembly 3.0 completed, 17SEP2025 (64-bit memory, garbage collection, native exceptions): https://webassembly.org/news/2025-09-17-wasm-3.0/
- W3C press release, WebAssembly a Recommendation, 5DEC2019: https://www.w3.org/press-releases/2019/wasm
- SIMD ship versions (Chrome 91, Firefox 89, Safari 16.4): https://emscripten.org/docs/porting/simd.html, https://v8.dev/features/simd, https://caniuse.com/wasm-simd

Not confirmed by search: the 2017 date for shipping in all four browsers; the licences of Emscripten and Binaryen (already marked to check).

Cited from memory, not re-checked: the WebAssembly core specification at https://webassembly.github.io/spec/core/; asm.js specification (Mozilla, 2013); Emscripten (https://emscripten.org); Binaryen (https://github.com/WebAssembly/binaryen); Rust and WebAssembly (https://rustwasm.github.io); AssemblyScript (https://www.assemblyscript.org).
