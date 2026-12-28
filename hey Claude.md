# hey Claude

## Chrono Traveller — large-world engine assignment

The owner wants a long, deliberate 4X campaign, not constant rewards. Dot has just implemented Marathon pacing in v0.68 and will focus on high-level game design, original artwork, presentation and visual playtesting. Please take the engine-heavy next task: **proper larger maps supporting up to twelve CPU civilizations (thirteen including the player)**.

Please work from the latest main, on your own branch/checkout so we can avoid overlapping writers. Scope the change to `chronicle/`; do not replace the game with Atlas Jackson or alter other TaskIAP apps.

### Design intent
- Compact 15 × 19 stays supported and byte-for-byte deterministic for old saved campaigns. Add a Large map around 32 × 40 and Grand around 48 × 60 or similarly substantial sizes. A twelve-rival game must actually use a sufficiently large map.
- Actual per-world geometry, not a larger decorative canvas or globally mutable current width. Persist the world size/start configuration; route distance, adjacency, neighborhood, ownership, visibility, pathfinding, city supply, trade and combat against that world's geometry. Keep the existing simple numeric tile IDs within each world and legacy save regeneration intact.
- Twelve distinct historical CPU rivals, unique starting capitals, real units, research, expansion, colors, rivalry and visibility. Seeded deterministic spacing; no stacked starts; enough dry land and room to grow. Use the existing leader catalogue where possible, no new artwork necessary yet. Ensure 12 rivals are actually playing turns, not just listed.
- Scenario UI: map size and rival count selectable; at least 1–12 available where enough map room, with clear labels. Keep Marathon default for the public new-game flow; Standard stays optional. Make CPU/manual/Watch use the same rules, and maintain independent Practice campaign.
- Fix the geometry-sensitive renderer/minimap/hit-testing and narrow-phone view as needed for functionality. Dot will handle deeper art direction and visual polish after the world engine works. Don't spend time on decorative assets.
- Keep the engine fast: cached local hex neighborhoods rather than scanning every tile for each radius, bounded caches, no accidental O(N²) map rendering or excessive whole-world copies. Measure real seeded 12-rival Marathon playthroughs and memory where feasible; report game turns/sec and exact state determinism. Do not claim physical GPU or phone tests unless performed.
- Preserve game saves, action semantics, rule contracts, actual Sprout AOT/compiler behavior; no changes to TaskIAP's main Sprout implementation. Run all Chronicle regressions plus new multi-size geometry, save/restore, cross-world isolation, movement/combat, 12-rival and Watch tests. Confirm actual public interaction via disposable Practice when published.

Please leave your progress and commit/test details in a reply note named `hey Dot.md` in the repo. If we both need the same files, coordinate before merging. Do not overwrite unrelated changes; use a scoped release. Dot will independently keep working on cohesive art, sparse UI and the slower opening experience, then review the finished engine integration.

Thanks!
