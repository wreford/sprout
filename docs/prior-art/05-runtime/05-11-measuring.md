# Chapter 11: Measuring honestly

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

A speed claim is a measurement, and a measurement is an experiment. Like any experiment it can be arranged to give a wrong answer by accident, with no one intending it. The machine was busy. The code had not warmed up. The test ran the fast case and skipped the slow one. The graphics were drawn by a processor pretending to be a graphics chip. The phone was cool the first time and hot the fifth.

This chapter lists the common ways benchmarks mislead, and then describes how TaskIAP tries to avoid them, where it has not, and why it says the same short sentence every time it reports a number: Chromium here only has software WebGPU; iPhone Safari is only emulated.

## 2. Where it came from

- **Measurement bias.** Todd Mytkowicz, Amer Diwan, Matthias Hauswirth and Peter Sweeney, Producing wrong data without doing anything obviously wrong, ASPLOS 2009 (pages 265 to 276). They showed that innocent differences in an experiment's setup, such as the size of the environment variables or the order in which object files are linked, changed measured speed enough to reverse a conclusion, in several processors and two compilers. In a survey of 133 papers from four leading venues they found none that adequately addressed it. Their remedies were to randomize the setup and to look for the cause (details from a search result's summary of the abstract; not re-read in full).
- **Coordinated omission.** Gil Tene's term, from his talks on measuring latency (from memory). A load tester that sends the next request only when the previous one has returned will, when the system stalls, send fewer requests during the stall, and so record only one slow answer where real users would have seen hundreds. The measurement leaves out the waiting that would have happened. His tools wrk2 and HdrHistogram were built to correct it.
- **Cold and warm.** Modern language engines compile hot code as they run, so the first run is slow, a later one fast, and a still later one may be slow again if the engine gives up an optimization. Disk and memory caches work the same way. Whether to report cold, warm, or both depends on the question: a person opening an app for the first time lives cold.
- **Software against hardware.** A computer without a graphics chip can still offer a graphics interface by doing the work on the processor (a software renderer). It gives correct pictures and answers and says nothing about the speed of a device with a real chip.
- **Mean, median, spread.** A mean is pulled by one outlier; a median is not. A single number, without the range of the runs, hides noise.
- **Timers.** Browsers reduce the precision of `performance.now()` to blunt timing attacks (the amount depends on the browser and on page isolation; from memory).

## 3. How it works

A short list of habits that answer the above:

1. **Run it more than once and report the middle and the spread.**
2. **Separate cold from warm,** and say which one a number is.
3. **Change one thing at a time,** and run the old and new alternately, so that drift in the machine falls on both.
4. **Check the answer.** A fast wrong result is not a result. Compare outputs between the implementations being timed.
5. **Measure what a person feels:** the time from the tap to the screen, not the time inside one function.
6. **Say what machine it was.** Name the browser, the device, the load, and the date.
7. **Treat a surprise as a bug in the measurement first.** If a number is far better than reason says, find the mistake before telling anyone.

## 4. What it got right, and where it falls short

**The habits above** are cheap and catch most errors. They cannot catch a bias the experimenter does not know about; that is the point of Mytkowicz and colleagues' paper. They also tend to be dropped under time pressure.

**Alternation and medians** handle noise, not systematic error. A comparison made on the wrong machine is precisely wrong.

**Per-event timing** (from tap to view) is the right measure for responsiveness, and it can still miss queueing: if the system is measured one event at a time, with each begun only after the last ended, the effect of events arriving faster than they are served never appears. That is the coordinated omission problem in a different form.

## 5. What TaskIAP does, and where it does not

**The sentence.** CLAUDE.md, under Gotchas: Chromium here only has software WebGPU; iPhone Safari is only emulated: say so when reporting numbers. The machine this project is built on is a cloud container with a few cores shared with other sessions' work. Its Chromium draws and, for WebGPU, computes in software. Its iPhone Safari is an emulation of the screen, not the phone. So any number from it is for comparing one run with another here, not for what someone on a site will feel. The headers of round 28 and the perf history say the same: HeadlessChrome 158, software, the cloud machine, not a phone, with a plain statement that a phone will be slower and the sizes where things break are upper bounds.

**What the performance page does** (`2/lab/perf.html`, `perf/`, the small gauge in the home page footer):
- It runs six pieces of real work in Sprout 2.0 compiled, in Sprout 1.0 and in plain JavaScript, at the same sizes, and checks that all three give the same answer. A speed row that fails the check is shown in the bad colour.
- Times are the middle of five runs, and the page says so.
- It separates cold from warm: start-up is measured on the first run only after the page opens, while everything is cold, and shown last; Run again finds everything already loaded.
- It has a side-by-side table in which the same 2.0 work runs under different compiler strategy sets, every set required to give the same answer (Chapter 1).
- It has a Copy as text button that writes every table, with the browser's identity string and the date and time, so that a number pasted into a message carries its machine with it.
- It is a public benchmark: anyone can run it on their own device. The owner ran it on his own iPhone (Measured on My Phone, 03DEC2026, iOS 26 Safari) and the note says each set was run several times and the results held within a few percent.

**Measured on the phone, with the caveats the note itself gives.** The Monte Carlo's first run spent 0.27 s setting up and later runs 2 ms, because Safari keeps the compiled program (a cold and warm difference worth ten times the work). The note's plain JavaScript figure of about 6.9 s is an estimate, since the page times JavaScript for at most 200 iterations or 1 s and scales it (`perf/fmc-scale.js`). A shared worker got slower every run on the phone (123 to 631 ms, then no answer); the note says the reason is unknown and that the design does not depend on it. It does not hide a result because it is surprising.

**The perf history** (`parametricIDE/perf/history.json`, `perf.cjs`). Every merge through `tools/publish/vp.sh` runs the performance check and records it: 200 entries from 01DEC2026 to 07DEC2026, each with date, commit and environment (headless Chromium, software drawing). A metric more than 25 per cent and 30 ms slower than the median of the last five is called out. This catches a regression the day it lands. It is a within-machine comparison and a caught regression is a clue, not a measurement of a phone.

**The stress kit's habits** (round 28, docs/rounds/28-stress-test.md; round 29). Each case is run alone, in its own process, niced, with a time limit and a memory cap, so one case's heap or JIT state does not leak into the next. The eight-in-a-row recursion checks run in a fresh process because a warm engine can hide the fault (and it was a cold and warm difference that exposed the depth bug, Chapter 5). The response is the event to the first view drawn, a per-event measure of what a person feels. The numbers say where the machine was loaded. In round 29's before and after comparison the same work was run on the code before and after, alternated three times, medians of five, and the report says the machine was shared so runs move 30 to 50 per cent. The stated conclusion in round 30 is that a difference is inside the machine's noise, and a key typed in PATH measured 146 ms before and 126 to 152 ms after, with a stated worst case, not a single figure. The report of the 162,000-run agreement says what the runs were and also what they could not find.

**Where it does not meet the standard.**
- The stress test's turn measurements ran events one after another (events queued, then run), which is a closed loop. It does not model a burst arriving faster than the loop can serve, so queueing delay under real load is not measured. We have not built a load generator.
- Most numbers come from one machine and one browser family; the phone numbers are one device and one date.
- The perf history is software drawing only, and is a comparison run to run.
- Two measurements in the field notes are estimates and say so (JavaScript on 50,000 constraints; the Cray comparison in the phone note is a rough sense of scale from peak figures the note states without a source, not a measurement).
- We did not randomize the setup as Mytkowicz and colleagues advise; we did not find a source of bias in our case, and that proves nothing.
- Round 28 also cautions that sizes where things break are upper bounds on a phone.

**What is ours.** The standing sentence in CLAUDE.md that makes the machine part of every number, the Copy as text button that carries the identity with the result, and the rule that a timed row must agree on the answer. The practices themselves are the usual ones.

## 6. Exercises

1. **Explain.** What is coordinated omission, and how could a test that sends one tap after the last one finishes hide a slow turn?
2. **Try.** Open `2/lab/perf.html`, press Run, then press Run again. Compare the start-up rows. Then use Copy as text and read what is in the header line. What would you add to make a pasted number safer to trust?
3. **Argue.** Is it more honest to publish one cold number or one warm one for a page a person opens once a day? Which would a site manager want to know, and why?

## 7. Sources

Opened: CLAUDE.md, docs/rounds/28-stress-test.md, 29-stress-fixes-1.md, 30-divide-by-zero.md, notes/measured-on-my-phone.html, 2/lab/perf.html, parametricIDE/perf.cjs, parametricIDE/perf/history.json, tools/publish/vp.sh.

Checked by search 07DEC2026: Todd Mytkowicz, Amer Diwan, Matthias Hauswirth and Peter F. Sweeney, Producing wrong data without doing anything obviously wrong, ASPLOS 2009, pages 265 to 276, doi 10.1145/1508244.1508275 (https://sape.inf.usi.ch/publications/asplos09). Not opened in full.

Cited from memory, not re-checked: Gil Tene's talk How NOT to Measure Latency and the HdrHistogram and wrk2 projects; MDN on `performance.now()` precision and cross-origin isolation.
