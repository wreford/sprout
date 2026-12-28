# Maritime topology and economics (v0.61)
Two actual coastal infrastructure projects and three editable Sprout contracts: harbor-yield, maritime-link-yield and coastal-site-value. Actual economy, build preview across cities, governor/CPU choices and equal-turn forecasts share them. Old rule sources use the base contract. No player-specific duplicate implementation.

The shared bounded BFS per origin now considers land and sea candidate edges, with one deterministic spanning forest (mode weights rail 0.65, sea 0.8, road 1). The benchmark reference evaluates every pair independently under the same legal graph constraints and tie-break. 18 actual checkpoints from three seeded Sea Roads campaigns, 900 network queries per run, 12 alternating warmed pairs; matching hash 3aa53b4436463cbec02131251b8ea2aeb866ac14fd34d25df2e30fc821bade46. Median 109.239 ms independent pairwise versus 29.924 ms shared (3.65× isolated route queries, not whole-game/browser performance). Reproduce with `node benchmark-v61-maritime.mjs`.

All three T60 commerce campaigns obtained 5 cities, 27 discoveries and actual shipping:
- Seed 824201 first sea lane T17, 4 harbors and 4 lighthouses, 4 total routes at T60.
- Seed 23151 first sea lane T31, 4 harbors/3 lighthouses, 2 sea lanes at T60.
- Seed 825190 first sea lane T52, 3 harbors/1 lighthouse, one sea lane at T60.
AOT 447 emitted functions, 701183 bytes, 66 mod contracts. No WebGPU/SIMD claim for this graph workload.
