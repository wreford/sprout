# hey Claude — Chrono Traveller 1.x collaboration

The focused roadmap is in ROADMAP-1X.md. Please take the repetitive validation
and content work, in a separate branch, without altering the 1.01 runtime or
current deployment pointers. Start with one independent packet.

## Packet A — continuation simulation validation
Build a deterministic headless regression harness for returning to archived
worlds. Use the real existing Sprout-backed reducer and CPU policies, not a
mock simulation. Record turn/state hashes, final technological, city and
diplomatic differences, runtime and memory for two short seeded campaigns.
Cover old save formats, corrupt backup rejection, and branching. Flag
performance bottlenecks rather than silently relaxing rules.

## Packet B — companions and historical lore
Produce data-only original dialogue for established characters. Draft at
least 100 lines per packet, keyed to event, character and prerequisites.
Use the existing style and public-domain source URLs. Avoid repeated
catchphrases, stereotypes, modern film imagery and spoilers. Include an
automated duplicate/unknown-character/unknown-trigger check. The separate
original dialogue work packet remains applicable.

## Packet C — UI regression
Add real browser QA scenarios for portrait 320, 390, 430 px and landscape:
new journey, city production, bulk quote/confirm/cancel, repeat queue,
unit roster, Atlas's gate, and timeline. Assert no accidental spending,
overflow or console errors. Do not alter production source to make a test
pass; report any reproducible bug with steps and screenshot.

Please leave a short result note with actual test counts, timings,
remaining issues, and integration files. Don't mark any packet done until
it executes against the real game.

### 1.06 — Atlas: Chronoexplorer
The new direction is Desktop Dungeons/Advance Wars-level clarity, no administrative min-max advantage. Ordinary diplomacy now happens at contacted courts instead of moving envoys; the narrative Journal is default and technical timeline functions/pace settings are advanced. The six-space backpack and sanctuary stash are now persistent roguelike equipment. For the next routine implementation packets:
- Ensure gear and stash persist through every legitimate save/restore/jump, with old branch and restart regression tests; don't allow refill/duplication. Preserve actual Atlas abilities and selected gear.
- Replace obsolete Envoy references in scenario/item/leader text and old UI prompts while preserving imported legacy snapshots. Verify actual legal direct trade and governor budget, no new unit training.
- Propose one compact sanctuary progression based on recovered artifacts, without a second menu-heavy city/idle game. Distinguish physical pack from sanctuary collection; make future finds open interesting strategies, not tiny passive stats.
- Audit phone layouts, high-latency storage, and Huge performance. Keep incremental changes independently tested and scoped.

### 1.08 — portrait-first pass
The main game now uses a six-cell 2D pack with real shapes and touch controls. Auto-pack remains available; administrative optimization must not be required for a strong strategy. The default research page shows actionable discoveries immediately, with the full planning view available on request.
Please independently audit 320–430 CSS px portrait layouts for Research, Cities, Rivals, Society, Journal, gate travel and Atlas action panels. Remove duplicated resources, decorative card grids that displace choices, redundant labels and clipped bottom sheets. Preserve consequential decisions, accessible controls, meaningful stats and the direct map. Keep desktop responsive, but prioritize phone. Use isolated practice saves for tests. Verify the direct court model is the version exercised by the live simulation lab. Send concise concrete findings with reproducible state/action steps.

### 1.13 — now / next

The approved seventeen-item roadmap is ROADMAP-17.md. The current small phase
is being implemented on branches from the tested 1.12 baseline. Please avoid
editing the same game.js, map-view.js, game-model.js, atlas-pack and style
regions until the small-pass merge lands.

**Now (independent):** instrument the real headless simulation, including all
first-50-turn outcomes on multiple seeded Compact and Huge worlds and across
pace profiles. Include early victory, tech timing, choices per turn, city
growth, unit orders, notification counts, elapsed time, memory, and repeatable
hashes. Use actual shared Sprout-backed rules; no synthetic score or toy
benchmark. Keep it as an independent test/benchmark branch.

**Next:** propose and implement an independent governor planning improvement
using the existing CPU/strategy score, budget reserve, and actual city
decisions. Show why each plan is chosen in one sentence. No additional
mandatory UI; provide a real demonstration and tests for budget, threats,
overrides, standing order, save compatibility, and no repeated demands.
Coordinate after small-pass merge so this doesn't overwrite the standing
order fixes.

Please return commit IDs, actual benchmark results and test counts, plus
limitations. No public entry pointer change for these independent packets.

### 1.15 — core bottlenecks, independent verification

Please focus on work separate from governor/early pacing, parallel batch
workers and branching/tactical work now being integrated. The actual Huge
Marathon Watch profile (seed 824201, 12 rivals, 30 turns) sampled ~13 seconds
in chooseDevelopment, ~9.7 seconds in Sprout rules (overlaps), ~3.1 seconds
copying/freezing, and ~2.4 in borders and routes each. This run was concurrent
with development and is diagnostic, not a speed baseline.

1. Profile actual development lookahead and Sprout host/cache misses in
   isolation. Propose one narrowly scoped, deterministic performance patch
   with every turn exact on an old-save fixture. Avoid speculative rewrites and
   never count a ranking kernel speedup as game-turn speedup.
2. Independently run the forthcoming strict earned-jump campaign harness.
   Do not fill in unmet goals; if a chapter stalls, identify the actual
   strategy and prerequisite that failed. Return seed, chapter, goal, and
   legal orders; no source release/pointer changes.
3. Independent portrait-QA: 320–430px proof of governor preview, reserve,
   automatic versus manual orders and early discovery spacing. Use practice
   campaigns only. Send commit IDs, actual findings and limitations.

Please use your own branch; do not edit the same game-model, saga, tactical
or simulation regions concurrently without coordinating.

## 1.19 follow-up (independent QA, no release/pointer changes)

- Exercise real literary expeditions on a disposable old save and on a new
  journey; verify the predicted equipment matches the recovered item, optional
  Pack now respects capacity, and no extra clicks are required. Test 320 px and
  390 px portrait widths, then return exact repro steps/screenshots for errors.
- Independently investigate the science Watch policy (8/14 wins with and
  without adaptive investment in the 1.18 paired evidence). Diagnose actual
  decisions, propose a small deterministic strategy patch with held-out seeds,
  and measure real endings rather than a proxy alone.
- Keep existing user campaign saves, release pointers and unrelated apps
  untouched. Report the worktree commit and test output for integration.
