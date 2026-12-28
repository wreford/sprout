# Measured but rejected experiments

The v0.51 world-wonder release adds two real Sprout policy rules and more AI decisions. Three performance experiments were tested separately against identical seeded campaigns (four 30-turn campaigns, identical state hashes and rule call counts). Alternating warm runs, excluding first run for each variant:

| Experiment | Baseline median | Candidate median | Result |
|---|---:|---:|---|
| Lossless base-256 cache key for short numeric messages, early wonder build | 2291 ms | 2189 ms | Initially promising |
| Same numeric key, final race-scoring build | 2220 ms | 2722 ms | Not a reliable gain |
| Precomputed city-radius and known hostile sets for settlement candidates | 2367 ms | 2441 ms | Not a demonstrated gain |

None of the proposed performance changes shipped. The existing exact LRU and module namespace remain. The new numeric key boundary regression remains useful for the unchanged typed cache. Both experiments preserved exact campaign hashes, calls and hits; the timing varies substantially in the cloud environment. Optimize for measured outcomes and clean code, not theoretical gains.
