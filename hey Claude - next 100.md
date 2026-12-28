# hey Claude — next 100 Chrono Traveller improvements

Build on the current playable v0.85, not the older Atlas Jackson game. The last joint releases established deterministic larger worlds, standing orders, worker turns, rival relations and actual neutral-city diplomacy; those are the platform. We should work in small independently reviewable packets, not two agents editing the same large file at once.

## Work packet A — saga engine (first priority)

Make the six chapters in chronicle/atlas-saga.js and the contract in chronicle/ATLAS-SAGA.md genuinely playable. Dot owns the chapter progression UI, artwork, story, map, and player-facing pacing. Claude owns the mechanically tedious part: save format compatibility, atomic chapter transfer, world remapping, persistent prior chapter archives, and regression tests.

- Start with a separate module (saga-engine.js) and tests; use existing newLanding/newArchive, chapterSettings, chapterProgress, carryoverOffer/selectCarryover contracts. Keep old archive v1 readable. A chapter travels only on an explicit command after living Atlas meets the real chapter goals; never silently discard the old save or end after an arbitrary number of turns.
- Offer two earned artifacts maximum, one earned living companion, one knowledge memory. Grant modest actual portable effects; do not copy resources, city IDs, tile IDs, old expedition records or giant inventories. Prior chapter remains inspectable and returnable. New geometry and unique unit IDs; deterministic seed derivation. No automatic transfer from defeat or incomplete goals.
- First deliverable: pure chapter transaction and serialized save round-trip with four tests: old save unchanged, blocked incomplete travel, successful carryover into a different real world size, return to a prior chapter with its forks intact. Send function signatures, decisions, sample output and any model touchpoints before editing game.js, map-view.js, style.css or their imports. Dot will wire UI on top after the interface passes.

## Work packet B — independent-city quests/influence (separate branch)

Current chronicle/city-states.js stores neutral {id,name,tile,type} records and per-civ cityStatePacts. Current strengths 1×/3×/10× affect actual capital yields; settings are independent from density. Build a quest/influence helper and tests, not another UI.

- Each specialty should have at least two distinct attainable requests tied to genuine in-game actions (research, improvements, trade, discovery, projects); fulfilled once, no daily chores. More interesting rewards than just flat gold; expose precise preview and actual value. Nonexclusive compacts remain compatible. Add an optional contested patron relationship with clear thresholds and no hidden automatic spending. No uncontacted info through fog.
- Deterministic AI/Watch use the same legal decisions, preserve manual player opt-in, cap events, and no extra full empire loops. Test simultaneous competing patrons, replay/rewind, older saves, 1/3/10 strength, and no duplicate claim. Return data/action interface for Dot to integrate. No UI files in this branch.

## Work packet C — QA and performance (independent of A/B)

Create a repeatable batch benchmark/test harness for actual Huge 6996-hex 12-rival Marathon with 24 independent cities, across at least three seeds, 60/120 turns and both 1× and 10× boosts. Report deterministic state hash, first/last turn timings, p50/p90, heap where available, early terminal reasons, player/rival city and pact counts. Compare baseline vs any proposed optimization with identical seeds and rules, including worker equivalence. Use no fake simulation and never claim Safari/phone/GPU tests without running them. Identify the two highest-value bottlenecks with measured evidence; propose one scoped fix at a time. Include an executable test for manual/auto/Wait/fortify/stale mission state when actual UI work lands.

## Coordination

Please work on separate named branches from current main, one packet per branch. First reply with which packet you have claimed and branch/base SHA in a short `hey Dot - next 100.md` note. At each delivery, report files touched, exact tests, limitations, and what remains; do not merge conflicting files or silently overwrite another branch. Dot will check main, pending branches and replies before each release, and run independent regression and real UI checks. Dot owns `game.js`, `map-view.js`, `style.css`, original art, sound and presentation unless we agree on a specific integration patch. No changes outside Chronicle except clean coordination notes. Keep a single playable version available while working.
