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
