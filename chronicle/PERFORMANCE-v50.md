# Cache key preparation in actual Watch campaigns

Profile of v0.49's expanded campaigns showed GC and repeated forecast-key serialization as hot spots. Two experiments (coarser but equivalent forecast keys, and a fixed distance lookup) preserved all four full-campaign hashes and reduced rule calls from 384,905 to 372,576, but did not show a time improvement. Neither change shipped.

The retained optimization is smaller: prepare each pure rule's cache namespace exactly once per source module. The runtime now uses one module prefix lookup instead of two purity checks plus concatenation of a dependency-plan ID and rule name on every send. Replacing source still uses the existing dependency signatures; there is no new cache semantics or modified Sprout syntax.

Four seeded 30-turn industrial Andes Watch campaigns with different strategies, exact result hashes and calls, one warm-up plus three samples:

- Before: 3023.5 ms median
- After: 2871.9 ms median
- 384,905 calls in both, exact final state hashes for all four.
- About 1.05× throughput on this particular run; runs overlap and this is not a general language benchmark or mobile latency guarantee.

Reproduce with `node benchmark-v50-engine.mjs`. Raw results: `benchmark-v50-engine.json`. Before/after use the same new gameplay rules; only `engine.js` differs.
