# Land-use planning — v0.57

Three new actual Sprout policy messages determine available improvements, timber yield and situated builder valuation. One-turn action validation, both factions, the UI and the immutable forecast share these rules. Resource connection remains constrained by the actual correct improvement. Existing saves retain their original improvements and can use the additive rule fallback.

## Exact read model

`node benchmark-v57-land-use.mjs` constructs the actual candidate lists for live builders in 18 real campaign checkpoints from three scenario seeds. 1,950 queries per run, 12 warmed alternating pairs. Both versions query the same real rule source and exact snapshots; the cached reader shares equal terrain/resource/current-improvement tuples only within a single immutable planning snapshot and clears on rule-source change.

| Query path | Median time | Median Sprout calls |
|---|---:|---:|
| Direct | 8.806 ms | 8,300 |
| Shared prospects | 6.450 ms | 4,100 |

1.37× median query speed, 50.6% fewer calls; exact SHA-256 `e2a0ff113e1a392eb015f5bad2730deca99494bef965f71c54dba60d9e29789f` across all pairs. This is an isolated actual preview query workload, not a whole-game, phone or GPU speed claim. Raw observations: benchmark-v57-land-use.json. 428→433 compiled AOT functions; 645,037→666,318 bytes.

## One matched real campaign

`node benchmark-v57-campaign.mjs [optional path to prior chronicle checkout]`. Seed 825190, industrial Mekong, easy, one rival, sandbox victory, industrial focus, story mode, turn 44. Intentional game decision changes mean final state hashes differ.

| Metric | v0.56 | v0.57 |
|---|---:|---:|
| Cities | 5 | 5 |
| Discoveries | 27 | 27 |
| Farms | 50 | 11 |
| Timber camps | 0 | 8 |
| Mines | 9 | 4 |
| Trading posts | 1 | 13 |
| Owned improvements in city work range | 34 | 33 |
| Owned non-resource improvements outside every city work range | 20 | 0 |
| Stored science | 2712 | 2658 |
| Prestige | 577 | 557 |

First real timber camp T8; railway chapter T19, observatory chapter T26. Prior version made those chapters T18/T24. No claim of universally superior balance: fewer unproductive commands, more land-use variety, comparable developed city count in this example.
