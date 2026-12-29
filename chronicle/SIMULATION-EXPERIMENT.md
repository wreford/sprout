# Reproducible campaign experiments

The browser lab is intentionally small. Long offline batches can instead be
started and resumed from a checkout (Node 22+; no npm dependencies or game saves).

```sh
node chronicle/simulation-experiment.mjs --out /tmp/atlas-micro --seeds 8 --shard 4
```

Defaults use the actual Micro journey's Compact world, two rivals, Standard pace
and 80-turn in-game deadline; the external limit is 80 actual turns. Culture,
ruin encounters, current opening and tactical rules are enabled. This tests
**one-world campaign outcomes**, not automatic six-world roguelike traversal.
Campaign scenario, world size, rivals, pace, external turn cap, game deadline,
policy, ranking backend and workers can be adjusted. Use `--help` for options.
The historical default external cap remains at most 120 turns. Explicit
`--turns 480` or `--turns 800` opts into longer full-campaign batches (up to 800
actual turns). The external cap does not extend an in-game deadline; many
Marathon or other long scenarios may still end earlier or be censored. A sandbox has no campaign deadline, so it may
never complete under that cap. Only an actual in-game victory/defeat counts as
a completed campaign.

For a longer experiment, use a new destination:

```sh
node chronicle/simulation-experiment.mjs --out /tmp/atlas-long --seeds 1000 --shard 16 --workers 2 --max-shards 3
```

This command schedules up to three shards **in that invocation**, not a claim
that 1,000 worlds have already run. Repeat exactly the same command to resume.
Each verified shard is atomically saved, with its seed and policy rows and
SHA-256 checksum, rule/runtime/CLI digests, actual backend, ranking verification
and elapsed times. Interrupted shards are rerun; complete shards are not
recomputed. A changed rule, runtime, CLI or configuration refuses resume. The
reported checkout Git commit is descriptive; the runtime content digest is
authoritative, including uncommitted source changes. Do not run two writers in
the same directory simultaneously.

Seed index `i` is always `base + 991*i`. The 128-seed API boundary is preserved by
starting a new aligned block with `base + 991*128*block`, then a local offset
inside that block. Because 128 is divisible by four, mixed-policy selection
(`i % 4`) is unchanged across every shard. Paired comparison runs all four
policies within each independent seed and never splits a pair across workers.
Memory is bounded by the chosen shard and worker counts; full snapshots are not
retained. Huge and Grand permit at most two workers and GPU one. SIMD/WebGPU
only accelerate exact settlement-ranking candidates, not full game turns.

Compare outputs made with another backend or worker count:

```sh
node chronicle/simulation-experiment.mjs --out /tmp/atlas-micro-simd --seeds 8 --mode simd
node chronicle/simulation-experiment.mjs --out /tmp/atlas-micro-cpu --seeds 8 --mode cached
node chronicle/simulation-experiment.mjs --out /tmp/atlas-micro-simd --compare /tmp/atlas-micro-cpu
```

Compare matches seed/policy, checks final hashes and reports differences or
missing rows; exit 2 indicates nonmatching or incomplete outcomes. The sources
can differ for regression comparisons, but actual scenario settings and seed
schedule must match.

`summary.json` reports attempted, completed, external-turn-limited and stalled
campaigns separately; per-policy win rates and turn/tech distributions use only
completed campaigns. In-game era deadlines that award an actual victory or
defeat are completed outcomes, distinguishable from external simulation limits.
Turn-limited observations get their own distributions. Wall throughput includes
worker startup for each recorded shard; worker elapsed totals overlap and are
not CPU profiler measurements. Resumed runs retain each shard's originally
measured time, excluding time spent paused.

## First measured experiment: 8 Micro-scale worlds

See `benchmark-experiment-117.json` for the actual manifest, every shard/seed
and hash, both independent backend runs, comparison and one same-seed Watch.
The starting seed was 824199. All eight single-world campaigns genuinely ended;
none were externally capped or stalled. They played 134 turns total in roughly
62 seconds on one worker with SIMD ranking. All eight were rival victories:
seven Heritage, one Celestial. The shortest was 14 played turns and the
longest 22; players discovered 5–12 technologies. The independent cached-Sprout
replay matched all eight final state hashes. This is a small autoplay result,
not a human win-rate measurement or a promise of a speed improvement.

The Standard all-victory campaign permits an immediate qualifying rival
Heritage or Celestial win; the delayed Electricity/claim season applies only
to full Marathon all-victory campaigns. Seven rivals met the actual Heritage
rule, rather than timing out at the 80-turn deadline. These endings are earlier
than the Micro estimate of 30 manual turns at 40 sec/turn (20 min), but the
normal six-world Atlas saga uses sandbox/free-play and separately evaluated
chapter goals, not these single-world victory rules. Do not interpret the
lab's early endings as a proven failure of the actual Micro saga experience.

For the same seed 824199, a headless `watchStart` with identical scenario
settings and story grace **off**, followed by `watchStep` in balanced focus
with encounters enabled, won Federation after 13 played turns (turn 14):
three cities, 12 technologies, three expeditions. The lab's balanced policy
instead lost to Mexica Heritage after 19 played turns. Watch makes additional
Atlas gate/expedition, hero, oath and diplomatic decisions and broader optional
find choices; the experiment's `policyTurn` exercises real transitions and
automation but not that full Watch strategy or saga progression. The single
Watch observation is evidence of different policy behavior, not isolation of
one causal mechanic or a new aggregate win rate.

Reproduce that headless path from the same checkout:

```js
import {readFileSync} from 'node:fs'
import {createEngine} from './chronicle/engine.js?v=99-harvest'
import {watchStart,watchStep} from './chronicle/watch-model.js'
import * as G from './chronicle/game-model.js?v=99-harvest'
const E=await createEngine(readFileSync('./chronicle/game.sp','utf8'))
const scenario={id:'random',size:'compact',rivals:2,pace:'standard',
 turnLimit:80,culture:true,openingPace:1,tacticalRules:2}
const w=watchStart(E,824199,{scenario,story:false})
let s=w.state
for(let i=0;i<80&&!s.victory;i++)s=watchStep(E,s,w.map,'balanced',{encounters:true}).state
console.log(G.endingFacts(s),E.hash(s))
```

## Watch vs Economy driver (same-build comparison)

The browser Simulation Lab now defaults to the real Watch policy for full
campaigns; Economy remains an explicit baseline, and is the CLI default for
historical reproducibility. Watch starts the canonical campaign through
`watchStart` (story grace off), then calls `watchStep` every turn. It never
injects a rank cache or calls the SIMD/GPU settlement accelerator.

```sh
node chronicle/simulation-experiment.mjs --out /tmp/economy8 --seeds 8 --driver economy --mode cached
node chronicle/simulation-experiment.mjs --out /tmp/watch8 --seeds 8 --driver watch --mode cached
node chronicle/simulation-experiment.mjs --out /tmp/economy8 --compare /tmp/watch8 --compare-drivers
```

The explicit cross-driver comparison is an outcome comparison, not a
determinism test: different hashes are expected. For the same eight seeds,
both drivers were independently rerun on the **same** rules and runtime build.
The Economy results reproduced all eight prior exact hashes: zero player
wins, eight rival wins, 134 completed turns. Watch ended every campaign too:
seven player wins (four Federation, three Heritage), one rival win, 113 turns,
no stalls or external turn caps. The same seed 824199 reproduced the headless
Watch hash exactly. These are eight selected seeded outcomes, two per balanced,
expansion, science and industry policy, not a general win-rate or a controlled
CPU-speed comparison. There are no settlement rankings in the Watch run.

See `watchDriver`, `economySameDriverBuild`,
`sameBuildDriverComparison` and `economyReplayAcrossDriverBuilds` in the
measured JSON. Rule/build/CLI digests record the exact experiment snapshot;
the earlier baseline directories predate the Watch CLI feature and are not
resumed under the updated CLI.

### Expanded 32-seed matched comparison on the release runtime

A separate final-root run used the same 32 seeds (824199 + 991 × index),
same Compact/2-rival/Standard/80-turn settings, two workers, four 8-seed
shards and cached Sprout for both driver policies. Watch paused after its
first eight seeds; resuming explicitly verified the saved shard checksum and
did not rerun it. See benchmark-experiment-117-expanded.json for the actual
manifest, all eight shard records, all 64 outcomes and both summaries.

| Driver | Actual endings | Player wins | Rival wins | Externally capped/stalled | Actual turns | Wall seconds |
|---|---:|---:|---:|---:|---:|---:|
| Economy | 32/32 | 4 | 28 | 0 | 508 | 226.5 |
| Watch | 32/32 | 21 | 11 | 0 | 442 | 210.8 |

All 32 pairs matched the same rule and runtime content digests; 13 reached
the same ending, while different strategies changed all 32 state hashes
as expected. This is an outcome comparison, not a determinism failure.
These are actual single-world autoplay outcomes (950 turns in aggregate),
not 64 saga traversals or a universal human win rate; timings were collected
alongside regression tests and are not a controlled full-game speedup claim.
Mixed policies were assigned to different seed subsets. Balanced and Industry
each won 8/8 of their Watch subsets, Expansion 3/8, Science 2/8. A paired
same-map run is needed before concluding which focus is strongest.


## Long campaign progress and cancellation

```sh
node chronicle/simulation-experiment.mjs --out /tmp/atlas-marathon --seeds 1 --shard 1 --driver watch --mode cached --pace marathon --campaign-limit 120 --turns 480 --rivals 2 --size compact
```

Long caps are explicit. The in-game Marathon deadline above is 120×4 = 480,
and the external cap is 480; either an actual in-game ending or the external
cap stops the run. The browser offers 480 and 800 only for full campaigns.
Long runs yield between actual turns, publishing scalar progress (seed,
policy, turn count and cap) without shipping the live state or saving partial
worlds. Stop terminates all active workers; cooperative cancellation is checked
after each actual turn. Completed shards remain resumable.

Measured once on seed 824199 (adaptive spending off): **149 actual turns** in
21.0 seconds, ending on turn 150 in a Celestial victory, with 7 cities,
27 discoveries and final hash `ea500341a83a699d`. The run crossed the old
120-turn cap; it did not play 480 turns because the real game ended. See
`benchmark-experiment-long-118.json` for the recorded manifest, shard,
completion reason and progress. This is one local run, not a universal speed
or victory claim.

`--adaptive` opts into Watch's goal-aware discretionary spending when the
adaptive Watch rules are present. The lab labels this option and enables it
for the current Watch policy; turning it off retains the original Watch
policy. Economy cannot use adaptive spending. Old API defaults and the
measured long run above retain adaptive off.
