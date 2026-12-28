# v0.58 city-priority read model

Run `node benchmark-v58-districts.mjs` from this directory. Replays three actual independent seeded industrial Mekong scenarios (industry, science, commerce strategies). Captures 18 immutable world checkpoints at T12/18/24/30/36/44. For each snapshot, constructs the same real economy view, then queries each city and five policies for five repeated renders. Cached and uncached results compare exact SHA-256 of yield delta, role and bonus. Each pair alternates measurement order; warmed, 12 pairs.

- 1750 queries per sample (350 distinct city/policy combinations, five repeated views).
- Median 57.530 ms uncached, 13.754 ms cached, 4.18× for this specific repeated read-model workload, not a whole-game or compiler speed claim.
- SHA-256 ef47484160bf975833b9d4f630e8aa5ef234a9a30afcf85b2132093bc526b935 for every sample.
- New AOT: 437 functions, 674456 bytes (prior 433 / 666318); 61 checked editable rules. The gameplay additions use two Sprout rules, not duplicated JS calculation.
- Independent actual campaigns first specialize T11 (craft), T17 (scholars), T21 (market); all reach five cities and 27 discoveries at T44. These are deterministic regression runs, not balance proof.
