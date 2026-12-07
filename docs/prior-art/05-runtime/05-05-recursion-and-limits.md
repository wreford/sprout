# Chapter 5: Recursion, tail calls and limits

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

A function that calls itself is recursion. Each call needs somewhere to keep its own variables and the place to return to, and the usual place is the call stack, a region of memory of fixed size. A recursion that goes deep enough fills it, and the program fails. How deep is deep enough depends on the machine, the engine, the size of each call's frame, and what ran before. The same program can work on one computer and fail on another.

A tail call is a call that is the very last thing a function does: its result is the caller's result. Nothing needs to come back to the caller, so its frame can be reused. A language that promises to do this for every tail call lets a recursive function run for ever in constant space, which makes recursion as good as a loop.

For a system meant to give the same answer for the same inputs, the stack is a hazard. If the limit is the machine's, the answer depends on the machine. This chapter is about how other systems treat that hazard and what we did when our own stress test showed it was real.

## 2. Where it came from

- **Tail calls in Scheme.** Guy Steele and Gerald Sussman's work at MIT in 1975 to 1978 (the Lambda Papers, among them Scheme: an interpreter for extended lambda calculus, 1975, and Lambda: the ultimate imperative, 1976) showed that a procedure call in tail position is a jump, and that loops can be written as such calls. The Scheme language reports (R5RS, 1998 and later) require implementations to handle tail calls properly, so a loop written as a tail call never overflows the stack. William Clinger's Proper tail recursion and space efficiency (PLDI 1998) gives the precise definition of that requirement. (All from memory; not re-checked in this session.)
- **JavaScript.** The 2015 edition of the language standard specified proper tail calls. As we remember it, unchecked, one engine family (Safari's JavaScriptCore) implemented them and the others did not, so a portable JavaScript program should not rely on them.
- **Trampolines.** Steven Ganz, Daniel Friedman and Mitchell Wand published Trampolined style at ICFP 1999 (pages 18 to 27; the Paris dates are from memory). Instead of calling the next step, a function returns a small description of it, and a loop (the trampoline) keeps calling whatever comes back. The stack never grows, because each bounce returns before the next begins. It is the standard way to get tail calls in a language that lacks them, at some cost in speed and clarity.
- **Python** limits recursion deliberately: `sys.setrecursionlimit` defaults to 1000 in the standard implementation, a guard against crashing the interpreter's own C stack. Python does not do tail-call elimination, and its author has written that this is a choice (as we remember it, unchecked). The default of 1000 is reported by several references (for example https://www.oreilly.com/library/view/python-in-a/0596001886/re116.html; checked by search 07DEC2026, the docs page itself not opened).
- **Erlang** has no loops; recursion is how it iterates, and the BEAM virtual machine implements tail calls, so a server loop runs for ever. Each process has its own heap and stack that grow on demand; a limit is set on a process's memory (a maximum heap size option, set per process or system-wide), and exceeding it kills that process and not the node. (From memory.)
- **Java and C** have fixed thread stack sizes (chosen at launch), and a deep enough recursion ends in a StackOverflowError or a crash.

## 3. How it works

A call stack for `f(3)` where `f(n) = 1 + f(n - 1)` and `f(0) = 0`:

```
f(0)  return 0
f(1)  waiting to add 1
f(2)  waiting to add 1
f(3)  waiting to add 1      (each box a frame)
```

The additions happen on the way back, so each frame is needed until the end. Depth is n.

Now `g(n, acc) = if n = 0 then acc else g(n - 1, acc + 1)`. The call to `g` is the last thing done. A compiler can overwrite the current frame with the new arguments and jump. The depth stays at 1.

A trampoline version of `g` in JavaScript:

```js
const g = (n, acc) => n === 0 ? acc : () => g(n - 1, acc + 1);   // returns a thunk
let r = g(1000000, 0);
while (typeof r === 'function') r = r();                          // the trampoline
```

There are three answers a system can give when a program recurses too deep: let it grow until memory ends (Erlang, with a per-process cap); stop at a fixed count (Python); or stop at whatever the machine allows (a plain JavaScript or C stack). The third is the only one where the limit is a surprise.

## 4. What it got right, and where it falls short

**Proper tail calls** make recursion safe for loops and are a clean way to write state machines and servers. Where they are required (Scheme, and implicitly Erlang) programs are portable across implementations. They cost implementation effort, they erase frames that a debugger would want, and they make a stack trace less useful.

**A fixed, documented count** (Python) is predictable and easy to explain; it can be too low for some programs and has to be raised by the program's author, and it does not remove the risk of the machine's own stack running out first.

**The machine's stack** is what you get for free. Its limit changes with the engine, the platform, the size of each frame and what has been run before, because an engine that has optimized a function uses smaller frames than one running it the first time.

**Trampolines** are portable and visible. They are slower, and every call site has to follow the convention.

## 5. What TaskIAP and Sprout took, changed or left alone

**What round 28 found.** The stress test (docs/rounds/28-stress-test.md, 07DEC2026, findings 1, 4, 5, 9 and 18) measured, before any change:

| Case (largest n that ran) | Compiled | Referee |
|---|---|---|
| plain recursion `1 + (f ...)` | 398 | 303 |
| through `match` | 191 | 78 |
| a tail call | over 1,000,000 | 383 |

The compiled engine's real limit was JavaScript's stack, not the 400-call count the language promised: a JavaScript RangeError was caught and shown as the 400-call error. The same program `f 190` through `match`, run eight times in one process, gave: stop, stop, stop, stop, 0, 0, 0, 0. The first four runs happened on a cold engine with larger frames; once the engine had optimized the function, it fit. A page's answer depended on what ran before it. The referee, which ran on JavaScript's generators and so also on its stack, stopped at 78 through `match`. A tail call, which the compiler turned into a loop (a tail call did not count toward the 400-call limit), also meant that an app's update that called itself for ever hung the worker for good (finding 1, critical): the turn had no deadline either (Chapter 6). Very deep brackets, 5,000 deep with no calls at all, crashed with a bare RangeError (finding 9), and the depth error named line 1 on a cold engine wherever the recursion was (finding 18).

**What round 29 did (decision 96, 07DEC2026).** A run may be at most 100 of the page's own calls deep: a cell sent a message, a lazy name, or a gene's word written in the page. Every such call counts, a tail call too. A library word's own calls do not. Past 100 it is a Sprout error at the line of the call, with a message that says what to do: give the cell a case that stops, and for many items use `each` or `fold`, which do not go deeper. Brackets may be written at most 100 deep; deeper is an error from the reader. On both engines.

How each engine was changed:
- The referee (`2/sprout/core.js`) was changed so its generators run on an array of its own, not on JavaScript's stack: each `yield*` became a `yield` of the generator it waits on. With the limit lifted it ran 5,000 deep on every path where it had stopped at 78. It is 10 to 25 per cent slower, which only the tests feel.
- The compiled engine (`2/sprout/compile.js`) still runs a tail call in a loop, a trampoline in the sense above, but now counts it. The count, the limit and the message are shared in `2/sprout/read.js` (`deeper`).
- If JavaScript's stack ever does run out first, the same Sprout error is given at the page's last call, never JavaScript's own.

Measured afterward (largest n that runs, compiled and referee, warm and cold the same): plain 99 and 99; through `match` 99 and 99; a tail call 99 and 99; through `each` 49 and 49 (two of the page's calls a level). The room left under the limit: with the limit lifted, a cold compiled engine in Node runs out of JavaScript's stack between 150 and 200 levels through `match` and past 300 otherwise, so 100 leaves at least 1.5 times as much room in the worst path measured. A phone's stack is not measured (this is an open question in round 29).

**Why the library's calls do not count.** Counting them too (tried first, at 200) agreed on plain recursion and `match` but not on `each`, `keep` and `fold`: the referee counts the halving it does to spread a list, which depends on how many items there are, and the compiled engine's fast words do not. `match` alone cost five a level, so a page could go only 38 deep through it. Counting only the page's calls agrees by construction, and a person can count it in their own page.

**Who ruled what.** The requirement that the two engines have one rule, and that an answer not depend on how warm the engine is, comes from the findings of round 28 and the owner's aim of the same answer everywhere. The number 100 and the rule's shape are the assistant's choice (decision 96 says Decided by the assistant, round 29, asked to pick one rule), put to the owner with the question: is 100 the number? We have not found a recorded answer. The brief for this part called the rule the owner's ruling; the decision's own text does not, and we follow the decision.

**Why each is not a loop.** The question the owner's rule leaves is why recursion is limited at 100 when the compiler can run a tail call in constant space. Decision 96's alternatives answer it. Free tail calls would need the referee to have tail calls of its own, matched exactly to the compiler's idea of a tail position through `if`, `match` and the library's boundary; and an endless tail call would then be stopped only by the clock. We chose agreement over a feature. Looping over many items is what `each`, `fold` and `times` are for; they are library words made of plain loops underneath (compiled to JavaScript loops, or run in WebAssembly under the numbers strategy) and do not add to the page's depth. A loop written by recursion stops at 100, by design. A long loop that does not go deep (10,000 times 10,000) is stopped by the 5 s clock (Chapter 6).

**Left alone.** Trampolines are used inside the compiler, not offered to authors. We did not set a per-process memory limit on pages (the Erlang way); the limits are depth and time, both counted in the page's own terms. The editor's check also gets a short budget while typing (Chapter 6).

**What is ours.** A depth rule defined in terms of the page's own calls so that two engines agree by construction, and a referee that does not use the host stack so it can reach the limit. Counted-depth limits and trampolines are old; the choice to count tail calls is the unusual part and the one the owner may overturn.

## 6. Exercises

1. **Explain.** Why did `f 190` through `match` stop four times and then succeed on the fifth run in the same process? What does that say about a limit set by the machine's stack?
2. **Try.** In the editor, write `f : [n | if (n = 0) [0, f (n - 1)]]` and `f 99`, then `f 100`. Read the error message. Then rewrite the same count with `times` or `fold` and confirm that 10,000 works.
3. **Argue.** Sprout counts tail calls, so a loop by recursion stops at 100. Scheme requires them to run free. Which is better for a language whose pages are read by project managers and reviewed by language models? What would you give up to change it?

## 7. Sources

Opened: docs/rounds/28-stress-test.md, docs/rounds/29-stress-fixes-1.md, docs/DECISIONS.md (96), 2/sprout/read.js, compile.js, core.js.

Checked by search result only: Steven E. Ganz, Daniel P. Friedman and Mitchell Wand, Trampolined style, ICFP 1999, pages 18 to 27, doi 10.1145/317636.317779 (the paper itself was not opened).

Cited from memory, not re-checked: Guy L. Steele Jr. and Gerald Jay Sussman, the Lambda Papers (MIT AI Lab memos, 1975 to 1980); William D. Clinger, Proper tail recursion and space efficiency, PLDI 1998; the Revised report on Scheme (R5RS, 1998) and the ECMAScript 2015 specification on tail position calls; Python documentation for `sys.setrecursionlimit`; Erlang documentation on process flags (`max_heap_size`) and tail recursion.
