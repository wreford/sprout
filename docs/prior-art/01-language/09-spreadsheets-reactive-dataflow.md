# Chapter 9: Spreadsheets, reactive and dataflow languages

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

In a spreadsheet you do not tell the machine what to do next. You write what each cell is: `C3 = A3 * B3`. When A3 changes, C3 is recomputed, and so is everything that reads C3. The program is a set of definitions, and the machine keeps them true. This is the most widely used programming model in the world.

Reactive and dataflow languages generalize it. A value is defined from other values, and a change to an input propagates exactly to what depends on it. The engineering question is the one a spreadsheet user never sees: how do you recompute only what changed, and nothing twice?

## 2. Where it came from

VisiCalc, by Dan Bricklin and Bob Frankston, was released for the Apple II in 1979 (commonly given as 17 October), and Lotus 1-2-3 followed in January 1983 (both checked by search 07DEC2026). Excel, since then, has used a dependency graph with smart recalculation.

Dataflow languages and FRP brought the idea into code. Elm began with signals, values that change over time, and removed them in Elm 0.17: Evan Czaplicki's post *A Farewell to FRP* is dated 10 May 2016, the day Elm 0.17 shipped (chapter 6). Later web tools such as Observable notebooks (reported as launched in 2018), Svelte and Solid (details not checked here) use dependency tracking so that a changed value updates only the code and view that read it.

The research side asks how to make this exact and general. Adapton (Hammer, Khoo, Hicks and Foster, PLDI 2014, Edinburgh, pages 156 to 166) gives composable, demand-driven incremental computation: a computation is recorded as a graph, and on a change only the parts that were demanded and are affected are redone. Salsa is a Rust framework used by rust-analyzer so that analysis recompiles quickly as you type. It uses a red-green algorithm and backdating: if an input changed but a computed result did not, work that depends only on the result is not redone. Jane Street's Incremental library for OCaml is in the same family; I could not open its documentation in this pass and say no more about it.

## 3. How it works

The core mechanism is the same in all of them.

1. Each computed value remembers what it read, and the version of each thing it read.
2. Each input has a version that goes up when it changes.
3. When a computed value is read, compare the versions it remembers to the current ones. If none changed, return the kept answer. If one changed, redo the computation and remember the new versions.

```
price (v1) --\
              > cost = price * qty   remembers [price v1, qty v1]
qty   (v1) --/

change qty -> qty v2.   read cost:  qty is v2, remembered v1 -> work out again.
read cost again:        remembers [price v1, qty v2] -> kept answer, no work.
```

Two refinements matter. **Early cutoff** (Salsa's backdating): if the recomputed value equals the old one, things that read it need not redo. **Granularity**: if a computed value reads a whole record, any change to the record counts, even to a field it does not use; versions per field are finer and cost more bookkeeping.

## 4. What it got right, and where it falls short

**Right.** The programmer states relationships once, and the machine does the bookkeeping. Spreadsheets are the proof that non-programmers can use the model for serious work. Incremental systems make interactive tools fast on big inputs.

**Falls short.** The bookkeeping costs memory and time for every value tracked. Side effects do not mix with it: if a computed value sends an email, when does it run, and how often? Cycles must be detected and reported. And error messages can be poor: a wrong number in a spreadsheet may be many cells away from the mistake. Laziness has a particular trap, which this project hit (below): an effect inside a value that nobody reads.

## 5. What TaskIAP or Sprout took, changed or left alone

First, a note on the files. The held-brackets trial is recorded in `docs/rounds/27-held-brackets-trial.md`, headed there as the coordinator's round 20, and `2/sprout/NOTES.md` (item 13a) calls it round 20. The file actually named `docs/rounds/20-path-revision-3-what-if.md` is about PATH's what-if, and its relevant finding is that immutable cells make a fork free.

**Took: memoized with the versions read (owner, 06DEC2026).** The review's row says a lazy field is memoized with the versions of the names it read and worked out again when one has a new version: always current, never worked out twice for nothing. The owner's comment was “I think this is good”. It gives mutation-like behaviour without mutation: a setting such as the debugger on or off, or every font size, is a name, and everything that reads it follows its newest version. The same mechanism is the one in section 3, and Sprout's name for it is the version of a name: its binding. `:=` and the host's `define` make a new one.

**On trial and then settled by the owner: square brackets always hold.** The owner ruled on trial (06DEC2026) that `!` and `~` are inverses: `[ ]! = ( )` runs what is held, and `~( ) = [ ]` holds what would run. For that to be exact, a cell's steps run when read, memoized with the versions they read. Making a cell straight away became a compiler speed-up wherever no one could tell. What the trial in round 27 found, exactly:

- *The settings case works.* With `settings : [font-size : 12, debug : false]` and a `theme` of four fields reading it, reading the three dependent fields works out 4 steps, reading again works out 0; after `settings font-size := 16`, reading again works out 3 (size, double, label; the unrelated `gap` is kept) and gives the new values. On 60 random cells, a changed setting reworks exactly the fields that read it.
- *It cost time and memory.* In the first measurement (Node, medians of five) a 200-line notebook keystroke went from 16.1 to 17.9 ms, an RFI page draw from 5.5 to 8.8 ms, PATH's forecast from 180 to 203 ms; PATH's planned state went from 69 to 520 KB, 7.6 times, because 14,693 steps were held and 14,644 of them were read in the same run anyway. The assistant's judgement was that the memo rule was the win, and that holding every plain step cost 11 to 60 percent on the hot paths.
- *It found a real hazard.* Effects in a held cell run when the cell is first read, which may be never. The browser test suite found a daily report that saved its made-up reports in a held step first read by draw, so they were never saved; Node tests had passed. Twelve of 300 random numeric programs began giving a value because their error sat in a field never read. And a step that changed a name outside its cell was no longer allowed to: `[c add 2, c n]` had to become `(d : c add 2, [d, c n])`.
- *The owner's answers, built the same day.* Every field follows a copy: `order .. [quantity := 50]` gives `cost : quantity * rate` the copy's value with no mark. One kind of field: `~` on a field is now an error with the fix, and the library's 31 `~` fields lost it; `~` stays for a name in a run and for a held input. `print` counts as an effect. The compiler's strategy became held early: a step is worked out as it is made and kept held only where that would fail or send an effect. The owner called the first implementation naive, meaning the implementation, not the idea; after the compiler learned to keep a plain value when nothing it read can change, PATH's planned state came back to 86 KB (the trial's was 490 KB) and the time cost was 5 to 8 percent on the final comparison (CPU time, interleaved, tenth percentile: keystroke 6.3 to 6.8 ms, RFI draw 4.0 to 4.2, PATH's forecast 126 to 134). The machine was shared during the measurements, so these move by 10 to 30 percent between runs, as the round says.
- *The effects rule, 07DEC2026.* An effect written in a step of a made cell is now an error when the page is read, at that step, with the fix: move it into the run. Five of the six pages fixed earlier stopped at load in their old forms. Tests: 382 passed at the time of the round's last entry.

The post for 07DEC2026 states it more simply: what is written in square brackets is worked out when read and kept until something it read changes; it costs a page about 5 to 8 percent in speed, which the owner judged worth one simple rule.

**Not new.** Memoizing by the versions read is the core of Adapton, Salsa and every spreadsheet. We did not read their code. What may be ours is the surface: a single rule for what brackets mean (hold) and what round brackets mean (run), with `~` and `!` as inverses, and a copy that follows because every field is read in the cell that was asked.

**Took the lesson from Elm.** Elm removed signals as a separate concept. Sprout never had a signal type: a field is a held step, and that is the whole mechanism.

**What we do not have.** Per-field versions. A name's version is its binding, so `settings font-size := 16` reworks what read `settings debug` too. The notes say: versions per field when a measurement asks, and none did. Early cutoff I did not find either: the freshness test in `hold.js` (`fresh`) compares the versions of the names a step read, and I saw no comparison of a recomputed value with the old one to stop work downstream. And persistent data (chapter 2), which is the intended fix for the memory cost of keeping many versions, is decided but not built.

## 6. Exercises

1. **Explain.** In the settings case, why does reading `theme` a second time work out 0 steps, and why does reading it after `font-size := 16` work out 3 and not 4?
2. **Try.** Build the settings case in a spreadsheet (Excel, LibreOffice Calc, which is MPL-licensed and used here only as a tool) and count how many cells recalculate when you change the font size. Compare with `2/sprout/tests.js`, which counts the steps worked out.
3. **Argue.** The trial cost 5 to 8 percent in speed and found a lost save. Is a simpler rule worth a few percent on a project with ten people and years of changes? What would change your mind?

## 7. Sources

Found by search on 07DEC2026:
- Hammer, M. A., Khoo, Y. P., Hicks, M. and Foster, J. S., *Adapton: Composable, Demand-Driven Incremental Computation*, PLDI 2014, pp. 156 to 166, DOI 10.1145/2594291.2594324: https://www.cs.umd.edu/~mwh/papers/hammer13adapton.html
- Salsa and the red-green algorithm: https://rustc-dev-guide.rust-lang.org/salsa.html ; rust-analyzer's *Durable Incrementality*, 24 July 2023: https://rust-analyzer.github.io/blog/2023/07/24/durable-incrementality.html
- Czaplicki, E., *A Farewell to FRP*, 10 May 2016: https://elm-lang.org/news/farewell-to-frp

- VisiCalc and Lotus 1-2-3: https://en.wikipedia.org/wiki/VisiCalc and https://www.cs.umd.edu/class/spring2002/cmsc434-0101/MUIseum/applications/spreadsheethistory1.html (checked by search 07DEC2026)
- Adapton, PLDI 2014 (Edinburgh), pages 156 to 166: checked by search 07DEC2026 at the UMD address above. One record lists the second author as Phang; he is Yit Phang Khoo.
- Salsa, red-green and backdating: checked by search 07DEC2026 at the two addresses above.

Not confirmed: Observable's launch year (one article says its platform launched in 2018; Wikipedia's entry gives 2020 for a funding round); Svelte, Solid and Jane Street's Incremental documentation.

In the repository: `docs/rounds/27-held-brackets-trial.md`, `docs/rounds/20-path-revision-3-what-if.md`, `2/sprout/NOTES.md` (13 and 13a), `2/sprout/hold.js`, `docs/REVIEW-SPROUT-2.md`, `notes/why-sprout-is-getting-better.html`.
