# Part 5: The runtime: speed, scale and trust

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

A construction project is a very large pile of small facts: tens of thousands of activities, links between them, costs, risks, dates, calendars with holidays. The owner's aim for TaskIAP (CLAUDE.md, 04DEC2026) is that ten people, with some help from language models, can run a project of that size. That puts two demands on the software underneath. It has to be fast enough that nobody waits, and it has to be trustworthy enough that nobody has to check its arithmetic by hand.

This part is about the layer that delivers both: the runtime. It covers how Sprout 2.0 is turned into running code, how that code is checked against a slower and simpler twin, how it uses WebAssembly and (in benchmarks) the graphics processor, how its random numbers are made repeatable, how it limits depth and time, how it treats numbers, money and dates, how we build trust in software that decides how money is spent, how it works with no network, and how we measure any of it without fooling ourselves.

## Who this part is for

A project manager can read it to learn why a forecast on a screen can be trusted to give the same answer tomorrow, and what the software refuses to do (divide by zero, carry on after a bad number, run for ever). A programmer can read it to see which parts are standard techniques with long histories, which parts are the owner's rulings, and which parts are still unfinished.

## A note on honesty

Round 28 of the project (docs/rounds/28-stress-test.md, 07DEC2026) was a stress test of Sprout 2.0. It found twenty problems, two of them critical, and measured where each broke. This part uses those findings openly. Where a chapter says the project does something, it says what was measured and what was not. Round 29 (docs/rounds/29-stress-fixes-1.md) fixed the first group; the later findings (the apps drawing every record, the slow text search, TODAY being quadratic) are still open at the time of writing, 07DEC2026.

We also say plainly where this part's chapters found the project's own notes saying more than the code does. Decision 48 says WebGPU is assumed present, but the shipped forecast runs on the processor in a pool of workers; WebGPU is used only in the performance page's benchmark (Chapter 3). Sprout 2.0 has no money kind and its dates are texts (Chapter 7 and Chapter 8). The depth rule was chosen by the assistant for the owner's approval (Chapter 5).

## The chapters

1. [Compiling a small language, and the referee that checks it](05-01-compile-and-referee.md)
2. [WebAssembly and SIMD](05-02-webassembly.md)
3. [WebGPU and parallel work](05-03-webgpu.md)
4. [Random numbers and reproducibility](05-04-random-numbers.md)
5. [Recursion, tail calls and limits](05-05-recursion-and-limits.md)
6. [Budgets, deadlines and runaway protection](05-06-budgets-and-deadlines.md)
7. [Numeric trust](05-07-numeric-trust.md)
8. [Time and dates](05-08-time-and-dates.md)
9. [Building trust in software that decides money](05-09-trust.md)
10. [Offline and the edge](05-10-offline-and-edge.md)
11. [Measuring honestly](05-11-measuring.md)

The summary, with a glossary of the terms introduced, is [05-99-summary.md](05-99-summary.md).

## How to read the sources

Each chapter ends with a list of sources. Where we opened a source in the session that wrote this part, the list says nothing special. Where we could not open it (the network in that session blocked most sites, and only search snippets were available for some), the list says so, and the reader should check the reference before relying on it. We have not invented a reference to fill a gap.
