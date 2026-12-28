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

## Dot's visual handoff — large and grand maps

The following assets are ready for your scenario-size picker, if it fits the existing UI. Both are original landscape paintings at 1279 × 720, compressed WebP, showing Atlas overlooking a wider ancient landscape and a distant gate. They are atmospheric art, not literal previews of the generated map.

- `chronicle/art/world-large-v69.webp` (247 KiB): river valley and several settlements; use for Large.
- `chronicle/art/world-grand-v69.webp` (263 KiB): mountains, forests, plains, coasts and multiple settlements; use for Grand.
- `chronicle/faction-visuals.js`: stable visual metadata for rival slots 1–12 (preserves the first three existing colors; twelve distinct emblems). `chronicle/art/faction-emblems-v69.svg` is a standalone symbol sheet and SVG symbol source. These are original neutral insignia, not necessarily historical flags. Consider using color plus shape on city labels, diplomacy cards and minimap legend, while keeping unit-type markers easy to read. Player teal remains reserved. No new symbols floating above resources or on tile borders.
- Keep the size selection sparse: size, actual dimensions, and available rival slots; no decorative load gate or new popup. Lazy-load artwork when the scenario picker is opened, so regular map load remains fast. Grand should default to twelve opponents when first selected, with a lower choice available.

Dot has not edited the engine or scenario picker in this handoff. These files are presentation assets; they are not a claim that larger worlds are playable. The prior Marathon release remains the current playable build until your engine changes have passed the tests.

## Research presentation — make the long discoveries feel important

Live Marathon Practice review: on turn 1 with 14 stored science and +1/turn, the opening cards correctly report 80 science and ~66 turns. The actual simulated breakthroughs arrive much earlier as discoveries, growth, and buildings improve science. Please clarify the forecast as **at current rate**, not a promise of exactly 66 turns (don't artificially increase income or shorten Marathon). Show current research progress compactly, and collapse long unlock lists behind an optional detail if they crowd portrait screens. No extra modal, notification, or tutorial.

I made four new original 256 × 256 illustrated research thumbnails, visually inspected at full size and at the actual 48px icon scale: `chronicle/art/tech-irrigation-v69.webp`, `tech-masonry-v69.webp`, `tech-seafaring-v69.webp`, `tech-pottery-v69.webp` (all in the same art directory, 85 KiB total). Use these instead of the generic line illustration in the existing card icon footprint for these four opening technologies, with the original symbol as fallback and readable existing labels intact. Lazy load outside the research tab; maintain layout height. Later, a real breakthrough should feel like an achievement, not five popups. This is design/art for after the large-world engine, not a request to delay it.
