# Sprout for games — improvement ledger

Target: 1,000 meaningful improvements across Sprout and Sprout Studio. Keep iterating beyond that target.
Baseline: exact Atlas Classic r220 runtime, published Sprout Studio. Count starts at 0 after the new directive. Each entry is a user-visible, working capability or language/library improvement, not a test count.

## Batch 1 — Game lab (6/1000)
1. Fixed-step movement and explicit input replay template, with pure immutable states.
2. AABB collision and point containment templates with defined edge semantics.
3. Clamped smoothstep tween and sampled animation curve template.
4. Explicit-state seeded dice and reproducible roll sequence template (non-cryptographic).
5. Game template test fixtures are preloaded and preserved with workspace files.
6. Point replay inspector: actual Sprout [x,y] results plotted at uniform scale, with frame stepping, scrubbing, and playback.

Evidence: 17 distinct fixture cases (34 engine evaluations), each passing on desktop 1440×900 and phone 393×852 in the standalone offline HTML; replay stepped and scrubbed on both. Zero network requests and page errors in these tests. Original first-file run, compiled/reference comparison, actual trace (26 events), Atlas tile-yield and 255 library annotations regression-tested offline. All ten baseline source hashes unchanged. These are original game-library examples and IDE tooling, not a claim that the core engine changed.

Next: pinned Atlas-compatible runtime plus independently versioned opt-in game runtime; prioritize proven host APIs for deterministic input/ticks and replay, performant numeric kernels, better editor/workspace ergonomics, and measured comparisons.

## Batch 2 — Graphite palette (7/1000)
7. Green UI accents and surfaces removed from Studio, replay and experiments index; neutral graphite, cool blue accents, retained differentiated syntax colors. Exact runtime untouched; game fixtures and replay tested again on phone and desktop.

## Batch 3 — Sprout Game Host 0.1 (16/1000)
8. Independently versioned opt-in Game Host ABI: three Sprout words load once into a persistent sandboxed session; no changes to the pinned r220 evaluator.
9. Atomic game transitions: portable JSON state and bounded view validation, invalid input or view leaves prior state unchanged; explicit seed including zero.
10. Live game-view SVG circles are derived entirely from the current Sprout state, without application-side gameplay logic or arbitrary host effects.
11. Keyboard and touch single-tick input controls (including wait), explicit state step.
12. Nominal 10 Hz playback with held keyboard input, pause and visibility/focus cleanup; simulation advances by discrete input ticks, not wall-clock delta.
13. Timeline scrub and branch: select any retained snapshot, then advance from it and discard the abandoned future.
14. Replay verification recreates every retained frame using the other Sprout engine; reports mismatch tick or matched frame count.
15. Portable replay export includes source, seed, input sequence, engine and final state.
16. Reproducible source kit (ZIP): exact baseline runtime, all Studio and Game Host source, bundler and checksums, rebuilds the shipped single-file browser IDE byte-for-byte.

Evidence: tested offline on desktop 1440×900 and phone 393×852; both engines, controls, timeline branching, replay verification and exported state/input confirmed; nominal playback pauses. Separate edge checks validated rollback on invalid view, invalid input, missing ABI and seed zero. A 100-tick explicit-input sequence produced exactly [50,50,100] on both engines; all 101 frames verified in both directions. One local browser run measured 194 ms compiled and 106 ms reference inclusive of 100 worker request round trips (not a speedup versus reference). Existing 17 fixture cases and baseline run/trace/compiler/Atlas/library tests passed; runtime hashes unchanged. No network or page errors in host browser tests. Source ZIP independently unpacked and rebuilt exact HTML. Game Host is a host extension to the pinned core, not a new compiler release.
