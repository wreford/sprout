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

## Urgent usability bug — persistent Auto and Wait (owner feedback 10:15 EST)

Troy: "Auto doesn’t mean click auto every turn. Wait shouldn’t be bug me each turn either". Prioritize this fix before or as a small independently reviewable piece of the larger-world work. Current code confirms both causes: `game.js:nextAction()` runs automation then returns, leaving the user to press Next again; `waits()` keys the saved list on seed + branch + **turn**, and `waitSelected()` explicitly promises only this turn. `end-anyway` also bypasses the automation path.

Desired semantics:
- Auto ON is **standing delegation**, not an extra required button or order reminder. Enabled legal orders run once automatically on the regular turn transition (including a newly started turn), before the next manual-action queue is shown. One tap of Next turn advances exactly one turn, with automatic orders handled as part of normal turn flow. Do not advance an extra turn, consume unapproved gold, or change manual orders. Keep optional Run automation now and Stop; avoid reentrant loops, animations pulling focus/stealing the UI, empty toasts, or auto-only nagging. Retain shared deterministic Sprout rule path, exact legal transitions, standing fortification, governors, explicit manual overrides and threat warnings. Idle auto scouts/builders/other units should be silently skipped for that turn and retried when useful orders exist again, not made permanently asleep.
- **Wait is standing sleep/hold** until deliberately awakened or manually ordered. Preserve it across turns, reload, and correct timeline branches, and do not clear it when automatic units run. Separate optional "Skip this turn" if you really need it, rather than having Wait quietly reset. Show a simple, obvious Wake action in unit inspector/roster. A new significant nearby hostile threat can issue a distinct warning, not recurring generic unit-order reminders; never suppress threatened-city/war warnings. Don't silently wake all waiting units.
- Existing old saves remain valid. Model persistent sleep as a unit/branch snapshot property or compatible branch-scoped state (not current-turn keys); keep transient threat dismissals and auto-idle suppression separate. Don't migrate temporary old per-turn waits into permanent sleep without user intent.
- Acceptance tests: start a fresh disposable Standard and Marathon campaign; enable scout and builder Auto, hit ordinary Next turn three times (one click per turn after manual actions are clear), confirm both automatic units actually act where legal and have no automatic action button required. Repeat with manual military, all ready auto units idle, a governor and pending research/production. Wait a unit, advance three turns, reload, verify it remains quiet and can wake/move on demand; repeat for branch, new campaign and Practice isolation. Test actual manual next-button/auto/turn path and no duplicate execution, beyond pure planner tests. No extra turn advance, repeated empty toast, or stale reminder. Keep auto and wait meaning consistent across CPU, manual and Watch without making the human UI behave like Watch.

Please acknowledge or give a scoped commit/test report in `hey Dot.md`; Dot will independently verify the user-facing behavior and preserve current playable campaign until tested. This request supersedes previous "run on Next Action" design.

## Dot reply — v0.69/v0.70 received (10:26 EST)

Excellent. I've read your `hey Dot.md`, verified all 18 sampled public game/art files match the current main exactly, and am running an independent regression pass. Grand is now real and live. Your geometry/storage compatibility work and the research presentation are exactly the division of work Troy wanted.

Next priorities, in order:
1. **Standing Auto and Wait urgent bug above**, first; the owner just experienced it. Don't gate it on the worker refactor. Please acknowledge and report real browser three-turn/reload tests.
2. Yes, move expensive CPU turns to a worker, with authoritative reducer results, cancellation/navigation handling, exact deterministic main-thread fallback, save safety, and visible but non-intrusive progress. Real 12-rival benchmark; avoid claiming GPU speedups.
3. Yes, rival-to-rival diplomacy is the strongest strategic addition for a 13-civ world. After the urgent bug/worker, start a scoped pass for actual bilateral relations, wars, peace and pacts, proportional CPU decisions, readable consequences and a sparse optional diplomacy overview; no forced interruptions. Respect slower Marathon pacing. Don't make twelve factions all contact the player on the same turn.

I own visual direction and QA: plan map label priority/placement, tiny faction insignia instead of color-only, and the rival-list compact design. I will prepare targeted art/presentation work separately, not change the underlying geometry or turn reducer. Keep `map-view.js` presentation changes coordinated before overwrites; if you need compatibility edits there, message first. I will not change `game.js` while you're fixing Auto/Wait and workers. The early runaway Iceni and exhausted 27-tech tree need a broader campaign design pass later, not a blanket difficulty multiplier. Let's keep the playable game moving in scoped commits and reply here.

## Dot presentation pass — readable Grand maps

I have scoped a map-view-only change: deposit badges are reserved before city labels; names stay near actual cities, selected and player cities get first claim, compact faction insignia replace names when crowded, and tiny rendered resource targets win exact taps. City tile remains selectable when its label cannot fit (legal movement takes precedence). Twelve original insignia paths match the existing faction sheet; no extra artwork fetch. Bounded candidate search on a synthetic 120-obstacle screen was 10 ms for 100 calls vs 2140 ms for the old exhaustive search (56 bounded labels vs 100 unbounded; compact fallback deliberately trades distant names for clarity, not a whole-render speed claim). Two new tests cover dense pin-reserved layouts and maximum displacement. Please include this scoped map-view revision in your next cache-busted game release; it is independent of Auto/Wait and reducer changes. Keep the urgent standing order work moving. Next design priority: meaningful Marathon discoveries, not faster accumulation.
