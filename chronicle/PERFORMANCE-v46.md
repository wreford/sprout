# Game transition allocation experiment

After implementing the v0.46 military content, profiled the same complete 8-world, 35-turn maximum deterministic campaign workload (`node benchmark.mjs simd`). The sampled v0.46 baseline CPU profile attributed approximately 314 ms to game-model JSON cloning and 283 ms to garbage collection, out of the whole sampled run. Replace stringify/parse for JSON-shaped game state with direct recreation of the value tree. The copy is still deep: no sharing of mutable children, no history mutation. Nonplain values and custom serialization fall back to JSON; tested missing properties, array holes, special numbers, own prototype-named properties, and frozen snapshots.

| Metric | Stringify/parse baseline | Direct state copy |
|---|---:|---:|
| Median whole-game turns/s, 3 sequential runs | 30.79 | 33.67 |
| Runs (turns/s) | 27.17, 30.79, 31.47 | 34.07, 33.67, 32.82 |
| Actual whole transitions | 112 | 112 |
| Rule calls | 746,046 | 746,046 |
| All per-world results and state hashes | identical | identical |

1.094× measured throughput on this cloud Node environment. There is ordinary run-to-run variation; this is a real game-state allocation optimization, not a general claim of Sprout language speed. The compiler, cache semantics and output hashes are unchanged. Reproducible individual results: benchmark-v46-copy.json. The runtime still spends considerable time in engine cache get, tuple keys, and forecasting.
