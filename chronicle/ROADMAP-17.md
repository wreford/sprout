# Atlas — seventeen improvements

The game is a portrait-first 4X roguelike. More consequential decisions, fewer
routine clicks. No parallel pile of modes, persistent menus or forced screens.

## Ten small changes (ship first)
1. Pack a recovered item from the actual discovery receipt. No duplicate claim,
   no silent replacement, preserve the reward when the pack is full.
2. Compare actual gear effects, charges, rarity, space, and enhancements before
   changing an item. A comparison must use the same data as the gear reducer.
3. Optional sale of redundant ordinary duplicates, off by default. Show the
   exact return; never silently sell rare, enhanced or distinct equipment.
4. Tap/hold actual yield pips and explain exact named yields. Preserve the
   existing context actions; no permanent overlay or obstruction.
5. Preview legal moving paths even when the pointer lands on painted resources.
   Keep inspect when the move is not legal, and no accidental long-press move.
6. Show a real growth estimate next to population, including capped/stalled
   cases. Use the actual economy/pace, not an invented figure.
7. Unit standing orders persist across normal turns, save/restore and forks;
   explicit wake/stop/manual order wins. No repeated nag.
8. Quiet, concise turn summaries prioritise meaningful news. Preserve actual
   threats, choices, logs and undo; no new recurring modal.
9. Brief visual emphasis on newly unlocked actual research/project options.
   No game-state mutation or replay on reload; no motion for reduced-motion.
10. Finite map animations for gate activation/restoration, discoveries and
    research, only on real state change, under the visible unit layer; never
    delay orders, or trap a user in a cutscene.

## Four medium milestones
11. **Ruin expeditions.** Actual differing encounters (e.g. mechanical lock,
    unstable chamber, historical encounter), a meaningful risk and distinct
    reward. Seeded choices, deterministic receipt and reward; optional, no
    duplicate cache. Play through at least three different encounters.
12. **Sanctuary.** Illustrated persistent retreat: storage, display earned
    trophies and a handful of real upgradeable facilities. Facility choices
    improve the next jump; no idle-game economy or menu maze. Save and travel
    tests establish one ownership record per item.
13. **Governors.** Give each a small strategic mandate with a visible rationale,
    working queue, spending reserve, defend/explore decisions and a way to
    override them. Compare actual CPU/advisor/governor decisions; run both a
    manual and automated campaign without nagging or invalid spending.
14. **Early game.** Instrument turns 1–50 across seeds and pace profiles. Reduce
    idle turns and notification storms while leaving room for discovery. Tech
    unlocks meaningful abilities, rather than small invisible percent buffs.
    Compare the same seeds before/after and play the start on a phone-size view.

## Three major milestones (stage, measure, never pretend complete)
15. **Roguelike campaign.** First define coherent authored/procedural routes,
    branch risk and an earned unlock tree. Then implement meaningful world
    divergence, escalating challenges and linked stories with Atlas central,
    persistent pack, sanctuary, and an enjoyable loss/recovery loop. Verify
    two entire multi-world journeys and different outcomes across branches.
16. **Tactical battles.** Shared transparent prediction and actual decisions,
    terrain, zone control and veteran/companion synergies. Move/attack once
    rather than micro-manage; unit shape, motion and readable health. Test
    interactions with both AI and player; avoid clutter and extra mandatory
    actions. Measure not just damage but meaningful tactical choices.
17. **Simulation engine.** Establish honest current baseline for Compact and
    largest worlds, reproducible seeded campaigns, turns/second, memory and
    deterministic hashes. Profile Sprout hot loops and use safe AOT/cache,
    batch/SIMD or WebGPU only when supported and beneficial. Keep the same
    actual rules and fallbacks. Increase concurrency and throughput in stages;
    eventually thousands of campaigns with statistical outcomes and measured
    AI improvements. Never claim thousands before executing them.

Each verified release records which acceptance conditions passed, tests
actual user actions and save compatibility, and supplies the live URL.
