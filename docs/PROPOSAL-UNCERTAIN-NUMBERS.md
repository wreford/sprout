# Proposal: uncertain numbers in Sprout

Status: proposed by the assistant, 12DEC2026; the owner said yes to all four core questions the same day (docs/REVIEW-SPROUT-2.md). Built, 12DEC2026 (decision 105, docs/rounds/34-uncertain-numbers.md): the library step, with no core change: `tri`, `pert`, `±` (a triangle), `normal`, `+ - * /`, `max`, `min`, comparing with `< > <= >=` as the ruled error, and the reading words spelled `p-50`, `p-80`, `p-at n`, `on-average`, `odds-under`, `odds-over`, `as-range`, with `drawn-as` and `seeded`; proved on Riverside Tower site offices against PATH (2/lab/5-uncertain.html). Not built, waiting for the core: the spellings below (`p50`, `p80`, `mean`, `shown`), a plain number on the left, `if`, `match` and `=` on one, a bare one shown as its range, the seed from the host. One page.

## The idea
A number can carry its doubt. `duration : 12 ± 3` is a value like any other; sums and products of such values carry
the spread through; `finish p80` reads a percentile off the result. Monte Carlo stops being an engine a page calls
and becomes how these numbers behave. FMC is the core of TaskIAP, so the language should speak it.

    pour    : tri [8, 10, 16]        # low, likely, high, in working days
    cure    : 7 ± 1
    strip   : 2
    finish  : pour + cure + strip    # an uncertain number
    finish p50                       # 20.1
    finish p80                       # 22.4
    finish odds-under 21             # 0.62: the chance it's done within 21 days

## How it works (the simple version)
An uncertain number is a fixed set of samples, say 500, drawn once from its shape with the library's own repeatable
draws (`draws` in ring 3). Arithmetic is sample by sample: the 37th sample of `pour + cure` is the 37th of `pour` plus
the 37th of `cure`. That one rule gives three things for free:
- **The same name is the same doubt.** `x - x` is exactly 0, and a crane delay used in two places moves both
  together, because both read the same samples. No correlation tables to keep.
- **The same seed gives the same answer**, on every device, as FMC already promises.
- **It's fast where it matters.** Samples are a flat run of numbers, so sums and products are the dense loops
  WebAssembly is good at (and WebGPU later).
A plain number mixes in as itself (`strip : 2` above). Reading a percentile, the mean or the odds gives a plain number.

## What's library and what's core
Mostly library, the way quantities already are (`2 m * (3 m)` works today through a gene with its own `*` and `+` in
`2/sprout/ext.sp`):
- **Library:** `tri`, `pert`, `±`, `normal`; the gene that gives an uncertain number its `+ - * /`, `p50`, `p80`,
  `p`, `mean`, `odds-under`, `odds-over`, `max`, `min`; `shown` as "20 to 22 (P50 to P80)".
- **Core, for the owner to rule on:**
  1. **Comparing.** What is `finish < 21`? Proposal: an error that says to ask `finish odds-under 21` or compare a
     percentile, because a yes or no that hides a 62% is how schedules lie.
  2. **`if` and `match` on an uncertain number**: the same error, for the same reason.
  3. **Where the seed comes from.** Proposal: the page's own seed, given by the host like any other name from the
     cells around, so a page stays the same every run and a what-if uses the same dice as the real one (as PATH does).
  4. **Showing one.** A bare uncertain number shown in a view: its P50 to P80, never a single figure.

## What it changes in TaskIAP
- PATH's forecast, QUOTE's estimate and the Budget builder's totals become ordinary sums over uncertain numbers,
  each line carrying its own range; ring 3's `activity-odds` keeps the network logic (the critical path still needs
  its forward pass per sample) but reads its durations as these values.
- Every figure on a screen can show its range the same way, and `why` (a later proposal) can say which inputs widen it.

## Black hat
- **Memory and time:** 500 samples a value is 4 kB; a page with 10,000 uncertain values holds 40 MB. Needs a rule for
  when a value keeps samples and when it keeps only a summary (after a sum of sums nobody reads again).
- **500 samples is a choice:** P80 is steady at 500, P99 is not. The count should be one setting, and tails said plainly.
- **Shapes people trust:** a triangle from three guesses looks more exact than it is. The view should always say where
  a range came from (a person's three numbers, past jobs, a rule).
- **Max of dates:** a schedule isn't only sums; merging paths takes the later of two uncertain dates per sample. That
  works sample by sample, but it is why the network stays in ring 3 and isn't spelled `+`.
- **Two engines:** the referee and the compiler must agree to the last digit, on every strategy; samples make that
  a real test load.

## A first step, if the owner says yes
Library only, no core change: the gene, `tri`, `pert`, `±`, the percentile words, each with a note and an example
that runs as a test; then one page (QUOTE's first sketch, or the Budget builder's total) written with it, and the
numbers checked against PATH's. The four core questions above wait for rulings; until then comparing an uncertain
number gives the plain "takes a number" error.
