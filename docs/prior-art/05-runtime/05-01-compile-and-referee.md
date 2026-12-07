# Chapter 1: Compiling a small language in the page, and the referee that checks it

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

Sprout 2.0 is the language TaskIAP 2.0 is written in. A page of Sprout is text. To run it, something has to turn the text into action. There are two honest ways to do that.

An interpreter walks the text (or a tree made from it) and does each step as it meets it. It is simple, and a person can read it and say whether it matches the language's rules. It is also slow.

A compiler turns the text, once, into code the machine can run directly, and then runs that code. In a browser the cheapest target is JavaScript, because the browser already has an engine that turns JavaScript into fast machine code. Sprout 2.0's compiler (`2/sprout/compile.js`) does this in the page: each cell becomes JavaScript the first time it is made or sent a message, through `new Function`, and the result is kept.

Now the problem. A compiler is clever, and clever code has bugs. If the compiler is the only definition of the language, a bug in it is simply what the language does. The remedy is to keep a second, plain implementation as the definition, and to check the compiler against it on a very large number of programs. We call that second implementation the referee (`2/sprout/core.js`). The compiled engine must give the referee's answer on every program, or the compiler is wrong.

## 2. Where it came from

The technique has several names and several parents.

**Differential testing.** William McKeeman described it in 1998 in the Digital Technical Journal, in the context of testing compilers: give several implementations the same input and treat any disagreement as a sign that at least one is wrong. The journal citation (volume 10, number 1, pages 100 to 107) is as given by other papers that cite it; we did not find the paper itself.

**Property-based testing.** Koen Claessen and John Hughes published QuickCheck at the ICFP conference in 2000, for Haskell. You write down a property that should always hold (reversing a list twice gives the list back), and the tool generates hundreds of random inputs, looks for a counterexample, and then shrinks a failing input to a small one. Hypothesis (for Python, by David MacIver and others) brought the same idea to a wider audience and added a database of failures it has seen. Many languages now have a library of this kind.

**Fuzzing.** Barton Miller and his students at the University of Wisconsin fed random characters to about 90 Unix utilities on seven versions of Unix in 1989 and found that more than 24 per cent crashed or hung (the study's own summary, as seen in a search result). The paper appeared in Communications of the ACM in December 1990, volume 33, issue 12, pages 32 to 44. They named the tool fuzz. A 1995 follow-up found many of the same bugs still present. American Fuzzy Lop (AFL) by Michał Zalewski later made fuzzing coverage-guided: it watches which branches an input reaches and keeps inputs that reach new ones.

**Metacircular evaluators.** In Structure and Interpretation of Computer Programs (Abelson and Sussman, first edition 1985), chapter 4 builds an evaluator for Scheme written in Scheme. It is short enough to read in an evening and it serves as an executable definition of the language. That is the role our referee plays for Sprout.

## 3. How it works

The pieces are small.

1. **A generator of programs.** Not of inputs to one program, but of whole programs, drawn from the language's grammar with a seeded random number generator. The generator should lean on the places where an implementation is likely to differ, and should make mistakes on purpose, so that error paths are compared too.
2. **Two engines.** The referee and the compiler.
3. **A comparison.** Run the program on both, compare the value (or the error and the line it names), and report any difference.
4. **A shrinker.** When a program fails, remove lines and simplify expressions while the failure remains, until the program is as small as it can be. A person reads a six-line program, not a sixty-line one.

A tiny worked example, in our own terms. Take the generated program

```
a : 3
f : [n | if (n < 2) [1, n * (f (n - 1))]]
f a
```

The referee gives 6. The compiled engine gives 6. They agree and nothing is reported. If a bug in the compiler's treatment of `if` made it give 3, the comparison would fail, and the shrinker would try deleting the first line, then simplifying `a`, until it had the smallest program that still gave different answers.

Sprout adds one wrinkle: the compiler has choices. It can make a run's names plain JavaScript variables or look them up in a cell; it can work out a branch in place or send it; it can run a list word as JavaScript or as the library's Sprout; and so on (`STRATEGIES` in `2/sprout/compile.js`, ten constructs with two or three ways each). Every combination must give the same answer. So the test runs each program under many strategy sets, not one.

## 4. What it got right, and where it falls short

**What the method does well.** It needs no knowledge of what the right answer is. You do not have to write an expected value for 6,000 programs; the second engine supplies one. It finds the faults people do not think to test for, because the generator has no preconceptions. It scales with computing time, not with a person's attention. And the shrinker turns a hard-to-read failure into a small, explainable one.

**Where it falls short.**
- Both engines may share a misreading of the language. If the referee and the compiler were written by the same mind from the same misunderstanding, they agree and are both wrong. Differential testing finds disagreement, not error.
- The generator decides what is tested. Programs it never produces are never compared. Round 28 found exactly this kind of gap: the fuzzer found only one cause of disagreement, while the stress suite, which tried scale and limits, found twenty problems the fuzzer could not see (Section 5).
- Speed. The referee is deliberately slow, so large programs cannot be compared in useful time.
- Property tests and fuzzers can give a false sense of coverage: 162,000 runs sound like a great many, and they are, but they are 6,000 programs, run 27 ways each.

## 5. What TaskIAP and Sprout took, changed or left alone

**Took.** The idea of a slow reference as the definition. Decision 63 (04DEC2026) says Sprout 2.0 starts as a reference evaluator, and the compiler came after it. The referee's code is the definition; the rules are written down in `2/sprout/NOTES.md`.

**What the shipped suite does.** `2/sprout/tests.js` (411 tests passed after round 30) runs every test on the referee and on the compiled engine under the strategy sets it uses. It also contains several smaller differential tests in the same spirit: 200 random programs checking that `( )` and `[ ]!` agree, 300 random cells checking that `[x, y]` and `[x] .. [y]` agree, 400 random programs checking that the library's words, made faster underneath, give their Sprout definitions' answers, and a pause fuzzer that stops a run before every step and runs it interleaved with another. A different kind of test is worth noting: every library word has a note that ends with `Example: step gives value`, and each such example is run on both engines as a test (rule 7, `tests.js` near line 208). So the documentation cannot drift from the code.

**The 162,000 runs.** Round 28 (docs/rounds/28-stress-test.md, 07DEC2026) ran a larger differential fuzz from `2/lab/stress/fuzz.js`: 6,000 random programs from two seeds, each on the referee and compiled under 27 strategy sets (the shipped set, each strategy changed alone, and 16 combinations drawn from all 768 that existed then). That is 162,000 compiled runs. The generator covers binds and rebinds as expressions, paths, `( )` against `[ ]!`, joins, genes, held inputs, methods that change a name, closures, a little recursion, `match`, `if`, the library's words, and deliberate mistakes (28 to 30 per cent of programs stop with an error). The result: six programs disagreed, all from one cause, the line number named by the depth error. No value differed, and no engine threw a JavaScript error.

That result is true, and it is narrower than it sounds. The same round found that the answer to a deep recursion depended on how warm the engine was (finding 4), that a tail call ran a million deep compiled and stopped at about 383 on the referee (finding 5), and that the two engines ran out of stack at different depths. The fuzzer's generator used only a little recursion, so it did not hit these. Chapter 5 tells how round 29 fixed them. The lesson we took: a differential test proves agreement on what it generates, and the limits of a language (depth, time, size) must be tested separately and on purpose.

**Changed.** Round 29 changed the referee itself so that it could reach the limit: its generators now run on an array (`flat`), not on JavaScript's stack. That made the referee 10 to 25 per cent slower, which does not matter because only the tests run it.

**Left alone.** We did not adopt a formal proof of the compiler (Chapter 9). We did not adopt coverage-guided fuzzing like AFL; the generator is hand-written and seeded. We did not use a property-testing library; `2/lab/stress/kit.js` and `fuzz.js` have their own seeded generator and shrinker, which is fewer lines than a dependency and has no licence to track.

**What is ours.** The combination: a referee as definition, a compiler with switchable strategies, every strategy set required to agree, library examples run as tests, and a separate stress kit for the limits. None of the parts is new.

## 6. Exercises

1. **Explain.** Why can two implementations agree on 162,000 runs and both still be wrong? Give an example of a mistake in the language's definition that differential testing cannot find.
2. **Try.** From the repository root, run `node 2/lab/stress/run.js fuzz` (read `run.js` first for its limits; it uses a lot of time and memory) or write a three-line program in the editor and compare the referee with the compiled engine using `2/sprout/harness.js`. Change one strategy and confirm the answer does not move.
3. **Argue.** The referee is slow on purpose. Should it be made fast enough to run the whole site, so that there is one engine and no comparison to make? Give the best argument for each side.

## 7. Sources

Opened in the session that wrote this chapter: the project's own files named above.

Checked by search result only (not opened in full; check before relying):
- William M. McKeeman, Differential testing for software, Digital Technical Journal 10(1), 1998, pages 100 to 107 (citation confirmed by search 07DEC2026 in citing papers, for example https://www.cs.cmu.edu/~ckaestne/pdf/difftesting17.pdf; the paper itself not found).
- Barton P. Miller, Lars Fredriksen (listed as Louis in some references) and Bryan So, An empirical study of the reliability of UNIX utilities, Communications of the ACM 33(12), December 1990, pages 32 to 44. Checked by search 07DEC2026: the paper reports almost 90 utilities on seven Unix versions with more than 24 per cent crashing; https://research.cs.wisc.edu/techreports/viewreport.php?report=830 and https://ftp1.cs.wisc.edu/par-distr-sys/papers/fuzz.pdf; 1995 follow-up https://ftp1.cs.wisc.edu/par-distr-sys/papers/fuzz-revisited.pdf.

Cited from memory, not re-checked in this session:
- Koen Claessen and John Hughes, QuickCheck: a lightweight tool for random testing of Haskell programs, ICFP 2000.
- Hypothesis: https://hypothesis.works (David R. MacIver and contributors). MPL 2.0 licence: we describe it and have not copied code.
- Michał Zalewski, American Fuzzy Lop (AFL), Apache 2.0 licence.
- Harold Abelson and Gerald Jay Sussman, Structure and Interpretation of Computer Programs, MIT Press, first edition 1985, chapter 4 (the metacircular evaluator).
