# Deep Expeditions, v0.63

Run `node benchmark-v63-layout.mjs` and `node benchmark-v63-expeditions.mjs`.

Special gateway layout benchmark: 60 actual maps (12 regions × five seeds), 12 alternating pairs, old farthest-first sort reference vs incremental nearest-site scan. All 60 exact, SHA256 943d4446137fe2bee2d37b6c4071901cf1789a469b200aa91d62a295f6fa7818. Median 123.370 ms vs 15.808 ms for 60 layouts, 7.80× isolated layout speedup. This measures a small one-time scenario generation operation, not total startup or game turn performance.

Four actual independent Watch campaigns to turn 32 across Industry, Growth, Expansion and Military. Each run with fresh engine and pre-emitted AOT on/off; compile excluded, order alternated. All final state hashes and event counts identical. 9–11 worlds each, varied deep routes: builders, infantry, food, stored production, revealed tiles and healing. First Expansion route reveals 40 new hexes on the first turn. Real gateway victory at turn 20, six worlds and three cities. Total AOT 7,422 ms vs lazy AOT-disabled 7,370 ms, approximately equal (AOT 0.7% slower in this sample). Do not claim an AOT speedup from these measurements. Larger generated output 772,582 bytes, 472 pre-emitted functions and 73 editable rule contracts; further AOT size and cold path profiling remains worthwhile.
