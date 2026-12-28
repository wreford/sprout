# Relic collection read model, v0.62

`node benchmark-v62-relics.mjs` runs three actual independent Sea Roads campaigns to turn 35. Eighteen immutable checkpoints from turns 5–30, 3,600 repeated read queries per sample, 12 alternating pairs. Comparison is recomputation from a shallow mutable state view with identical expedition records versus weak-cache hits on genuinely immutable snapshots. Full result and exact hash in benchmark-v62-relics.json.

Median 9.567 ms recompute vs 0.254 ms cached (37.63× isolated repeated collection lookup). No claim of a whole-game speedup; the collection calculation itself is small. No retained global state after a snapshot is collected; no cache on mutable inputs; results immutable. Rule edits are evaluated against the current engine, not cached as collection facts.

Three science-led seeded campaigns reached 6–8 worlds and two real family awakenings each by turn 35, the earliest at turn 5. Build: 70 editable rule contracts, 467 pre-emitted AOT JS functions, 724,906 bytes.
