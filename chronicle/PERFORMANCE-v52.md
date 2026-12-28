# Immutable presentation economy — actual campaign checkpoints

The game HUD, Cities and Research screens, and the production choice dialog derive identical city yields from the same immutable snapshot. The UI now uses a small presentation read model retaining only that snapshot, its map ownership and per-city results. Source edits invalidate the derived rows; a new immutable snapshot or world gets a new view. Mutable projections and the real turn reducer remain independent of the presentation cache. Candidate project forecasts continue to calculate their changed hypothetical city/world; only the unchanged baseline is reused.

`node benchmark-v52-presentation.mjs` reproduces a model-only workload representing the exact HUD, city list, science-rate and actual available-project previews across six checkpoints (two seeded industrial Mekong Watch campaigns, turns 15, 25 and 35, 2–5 cities). Each checkpoint is visited three times. The output hashes match in every alternating run.

- Uncached presentation median: 146.9 ms, 47,715 Sprout calls.
- Scoped presentation view median: 109.0 ms, 22,840 Sprout calls.
- 52.1% fewer rule calls, approximately 1.35× model throughput on these runs. Timings vary; this is not a physical phone or whole-game simulation speedup.
- Full measurements in `benchmark-v52-presentation.json`.
