# Chapter 6: Budgets, deadlines and runaway protection

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

Two different failures look alike from the outside: a program that is slow, and a program that never ends. A slow program is a nuisance. One that never ends, inside a system that does one thing at a time, takes everything else with it. A page that stops responding because one calculation has not returned is the everyday form of this. The protection has two parts. A deadline stops work that has run too long. A budget slices long but legitimate work into pieces small enough that the rest of the system keeps moving between them.

The two answer different questions. A deadline asks: is this still worth waiting for? A budget asks: how much of the shared time may this take before it must step aside?

## 2. Where it came from

- **Watchdog timers** are an old hardware idea in embedded systems: a counter that the healthy program keeps resetting, and which, if it runs out, resets the whole machine. A software watchdog does the same thing to a task. The principle is that the supervisor, not the supervised, decides when to give up.
- **Erlang** schedules its lightweight processes by reductions. A reduction is, roughly, one function call. Each process is allowed a fixed number of them (a few thousand; the number has changed between versions) before the scheduler takes it off the processor and gives the next one a turn. So no process can hold the machine however it is written, and a million processes share fairly. This is preemption by counting work, not by reading a clock. (From memory.)
- **Go** used cooperative preemption (a goroutine could be stopped at function calls) until version 1.14 (released 25FEB2020, per the Go blog, checked by search 07DEC2026: https://go.dev/blog/go1.14), which added asynchronous preemption using operating system signals, so a goroutine in a tight loop with no calls can also be stopped.
- **Browsers** run a page's JavaScript on one main thread that also draws and handles taps. Long work there makes the page freeze. The Long Tasks API reports tasks over 50 milliseconds so a developer can find them. `requestIdleCallback` asks the browser to run a function when it has nothing better to do, with a deadline telling the function how long it may run. Web Workers (specified with HTML) run a script on another thread, talking to the page by messages, so heavy work does not block drawing.
- **Response-time folklore.** About 0.1 second is the limit for a response to feel immediate; this goes back to Robert Miller's 1968 paper on response time and was popularized by Jakob Nielsen's Usability Engineering (1993); the web performance guidance known as RAIL (Google, 2015) repeated it as 100 ms for a response to a tap, and 16 ms for a frame at 60 Hz. (From memory.)

## 3. How it works

**A deadline** needs a clock and a place to read it. In a language that cannot be interrupted from outside, the running code has to check. The cheapest way is to count something cheap (calls, loop turns) and read the clock only every so often, so the check does not cost more than the work.

**A budget** needs the work to be cuttable. The long job is written as a series of steps, each short. After each step the scheduler asks: have I used my time? If so, it puts the rest of the job at the back of the queue and lets something else run. This is cooperative: the job can only be paused where it has marked a pause.

A small shape in code:

```
slice(job, budget):
  start = now()
  while not job.done:
    job.step()
    if now() - start > budget: return "later"
  return "done"
```

Preemption (Erlang, Go 1.14) is the opposite: the scheduler pauses a job anywhere. It is stronger, and it needs support from the runtime.

## 4. What it got right, and where it falls short

**Deadlines** turn an unbounded failure into a bounded one: the worst case is the deadline. They are simple to explain. They do not tell you whether the work was wrong or merely large, and a fixed number is a guess: too short and real work is cut off, too long and the user waits for nothing.

**Reductions and preemption** are fair and require nothing of the program's author. They cost runtime complexity.

**Cooperative slicing** is simple and exact (the job stops where it is safe to stop) but only as good as the placement of the pauses: one long step is still one long freeze.

**Workers** remove the freeze from the page but not from the worker. A runaway in a worker still stops everything that worker was responsible for, and if two parts of the system share one lock, such as a database file, they all wait.

## 5. What TaskIAP and Sprout took, changed or left alone

**The budgets (EVENT-LOOP.md, rule 16, agreed with the owner 04DEC2026).** Two budgets, as defaults a page may change. A response (a tap, a key, an app opening): the turn should finish within about 100 ms. A frame, for work that moves under a finger: the frame time of the screen. A turn over its budget is recorded in the loop's measurements; long work belongs in the background, sliced between the steps of the cell the loop started (one level deep). Work runs in a worker so the page keeps drawing. The 100 ms figure is recorded and not enforced (a comment in `2/host/worker.js` says so); it is a target and a measurement, not a stop.

**The deadline: 5 s, called the runaway limit.** Round 28 found that before round 29 the 5 s limit lived in the worker and applied to a draw or an editor check, but not to a turn: a turn had no limit at all. An app update that called itself for ever hung the worker for good, and the store's lock stayed held, so every tab using the store waited (finding 1, critical). Round 29 moved the limit into the compiler (`2/sprout/compile.js`, `within(ms, f)`): the clock is read every 1,024 calls, tail calls included, and `step` in `2/host/loop.js` gives each turn 5 s counted across its steps. A turn that runs out fails, keeps nothing, and the store is free for the next event. The same limit now applies to the editor's checks and to the draws. A long loop with no depth (10,000 times 10,000) is stopped by the clock and the error names the line and the word (`times`). A recursion with no end now stops at once on the depth rule (Chapter 5) and costs no seconds at all.

**The editor and keystrokes.** Before round 29 a page with an endless loop cost 5 s a check, so typing in it froze the editor 5 s a key (finding 17). After a check runs out of time, checks made while typing get the keystroke's 100 ms; when typing rests the check gets 5 s again, and one that finishes ends the short budget (`2/host/worker.js`, `KEY = 100`). This is the watchdog idea turned the other way: the supervisor gives the suspect less time while the person is waiting on every key.

**Slicing between turns (PATH's refining forecast).** PATH (`2/apps/path.sp`) answers a change with the first 500 seeded runs, then goes on in the background: a turn each, one more slice of 500 runs, until the P80 finish is known to a working day and the cost to a set precision (the page's `more-runs` note gives the exact test), or the 10,000-run target is reached. The page asks the loop to run its next slice `later`, so a person's tap is answered between slices. Round 16 measured it in Chromium (software, on the cloud machine): a change of working days answered in 100 to 170 ms in the worker, then slices of 500 runs at 90 to 170 ms each with a view after each, to 10,000 runs in about three seconds. Decision 83 (PATH revision 1, earlier than the page's present 500) records an earlier first answer of 2,000 runs, answered in about 200 ms on 14 activities, and every demonstration project's P80 from 2,000 runs within one working day of the one from 10,000. A change in the middle makes the older slices stale: the generation number `gen` is compared and an older refinement gives way.

**What a budget cannot do (round 28's honest list).** A compiled run pauses only between its own top-level steps, by design. A run of 2,000 items through `each` paused five times with a budget of 0 ms, because a step that sends a message runs to its end. So one long step holds the worker however the loop slices turns. The 5 s clock covers this (a step cannot hold it for more than 5 s), but 5 s is 50 times the response budget. The safety rule, which runs a turn again when what it read changed, gives each retry a fresh 5 s, up to three; round 29 lists that as an open question. The stress test's other findings are budget failures of a different kind and are still open at 07DEC2026: the apps draw every record, TODAY is quadratic in the records (18 RFIs 370 ms; 318: 24 s; 1,018: 272 s), the editor's keystroke in PATH is 129 ms against a 100 ms budget, and CORE's write of 100,000 records takes 38 to 41 s. The 100 ms budget was met only by the demonstration's punch list, a change to one RFI, and a search over 18 RFIs.

**Loop limits.** The loop has a depth of 3 for cascades and runaway detection (same listener, same kind of event, same record, twice in one chain), from EVENT-LOOP.md rule 6: a different kind of runaway, an event chain, caught by counting not by clock.

**Left alone.** No preemption: Sprout runs on JavaScript's single thread in a worker and cannot be interrupted from outside, so everything is cooperative with a clock check. No `requestIdleCallback` or Long Tasks API in the engine (we did not search every app for them). No separate worker per app: the one worker and the store's lock are shared, which is why a hang there is a hang for every tab.

**What is ours.** The combination of one counted deadline for every kind of work (check, draw, turn), the shortened budget while a person types, and the slice-then-settle loop for the forecast. None is new; the first two are watchdogs and the third is cooperative multitasking.

## 6. Exercises

1. **Explain.** Why does counting calls and reading the clock every 1,024 of them cost less than reading the clock at every call? What does the check miss if a single call takes a very long time?
2. **Try.** In the editor, write a long loop with `times` or `each` over a very large count (round 29 used 10,000 times 10,000) and watch the message. Then type another character and observe the budget given to the check.
3. **Argue.** Should the 5 s limit be enforced by something outside the page's own code (a separate process, a hard kill), as in Erlang, even though that would need a much larger change? Weigh what is lost when a limit depends on the checked code cooperating.

## 7. Sources

Opened: docs/rounds/28-stress-test.md, 29-stress-fixes-1.md, 16-path-revision-2-hedge.md, docs/EVENT-LOOP.md (rule 16), docs/DECISIONS.md (83), 2/host/loop.js, 2/host/worker.js, 2/sprout/compile.js.

Cited from memory, not re-checked in this session: Robert B. Miller, Response time in man-computer conversational transactions, AFIPS 1968; Jakob Nielsen, Usability Engineering, 1993; Erlang/OTP documentation on scheduling and reductions; the Go 1.14 release notes (asynchronous preemption); the W3C Long Tasks API and Cooperative Scheduling of Background Tasks (`requestIdleCallback`) specifications; the HTML Standard, Web Workers section (WHATWG); Google's RAIL model on web.dev.
