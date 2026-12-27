# Chronicle Sprout game-runtime profile, v0.41

Measured the actual whole game simulation, not a language microbenchmark. Script: `node benchmark.mjs simd`. Eight worlds, fixed seeds, up to 35 turns, all 113 actual transitions plus rival and automation actions. Node v24.24.0 on the same cloud execution environment. Three unprofiled runs per implementation, performed sequentially. No changes to rule semantics or game data in the isolated performance comparison; the story content was implemented afterward.

| Metric | Prior cache | Linked-entry cache |
|---|---:|---:|
| Median simulation time | 5.015 s | 3.519 s |
| Median simulated turns/s | 22.53 | 32.11 |
| Individual turns/s | 22.77, 18.57, 22.53 | 35.12, 31.10, 32.11 |
| Rule cache hits | 698,931 | 698,931 |
| Rule cache misses | 15,506 | 15,506 |
| Completed results and hashes | baseline | every result exactly matches |

1.425× median throughput, or ~30% less elapsed simulation time. A sampled CPU profile of the baseline attributed ~1.9 s to LRU hit promotion via Map delete/reinsert; Sprout execution was not the bottleneck on these repeated messages. The replacement retains exact least-recently-used eviction in O(1) without mutating the key map on hits. It adds 20 lines / 578 uncompressed bytes to the runtime wrapper, not to the language compiler. The cache key, rule identity, effect guard, structural equality and immutability are unchanged. Detailed run stats and result hashes: `benchmark-v41-cache.json`.

Not a device or general-language benchmark; cloud variation is visible in the three runs. Repeat on real target hardware. Next examine allocation/clone cost, then profile genuinely new rule execution separately before judging AOT or WASM. Do not conflate cached gameplay throughput with raw Sprout-vs-JS language speed.
