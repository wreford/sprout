# Chrono Traveller 1.x — five systems, not five menu items

Design rule: every release must produce a playable improvement, preserve existing
journeys and remain usable on a portrait phone. Automate routine execution while
leaving decisions to the player. Each milestone has a specific acceptance gate.

## 1. Civilizations with a mandate
* **1A — bulk execution:** preview all legal unit upgrades and active project
  rushes, reserve gold, choose a batch, commit only an exact confirmed quote.
  Existing single orders remain authoritative. Do not spend on a project that
  finishes next turn anyway.
* **1B — governor contracts:** per-city mandate (growth, science, industry,
  defence, expansion or wonders), spending cap and emergency reserve. Assign
  existing and future home units. Existing CPU policy generates the candidate
  orders; governors and advisors use the same plan.
* **1C — interruption rules:** standing automation continues until goals end or
  a material threat, reserve breach or mutually exclusive choice occurs.
  A single notification explains why. Manual override persists rather than
  reasserting the same automation each turn.
* **Acceptance:** 100-turn audited playthroughs at multiple map sizes; identical
  manual orders and automated orders produce identical resource deltas.
  Idle/fortified/blocked units do not cause recurring interruptions;
  reserve is never crossed by automated purchases. Test a player override,
  save/reload, and fork.

## 2. Rebuild the machine
* **2A — recover components:** five distinct physical subsystems recovered
  through real expedition objectives (navigation, power, containment,
  memory and stabilisation), not through passive turn-count rewards.
* **2B — assemble and choose:** a small machine diagram with actual working
  parts and alternative repair paths. Specific parts permit specific jumps;
  charges and risks change with machine state.
* **2C — permanent progression:** integrate known parts with mastery and saga
  carryover, transparent salvage on failure and no duplicate component farming.
* **Acceptance:** two different repairs demonstrably unlock different routes;
  an unrepaired machine cannot jump to a locked route; copies/forks cannot
  multiply credits; route and costs match actual physics/game policy.

## 3. Living multiverse
* **3A — world capsule:** preserve branch identity, seed, civ/city/unit state,
  completed technologies, institutions, diplomacy and time. Explicitly separate
  historical archive and live world. Compressed storage, migration and recovery.
* **3B — forward simulation:** reuse CPU/governor economy and strategic policies.
  Event/era batching where validated equivalent; bounded work in worker,
  reproducible random streams and immutable checkpoints.
* **3C — return:** revisit a chosen world after decades or centuries, compare
  named changes and play the resulting world. Old world remains available
  as read-only history. Do not fabricate a "simulated" outcome.
* **Acceptance:** revisits reproduce exactly from same starting snapshot and
  advance request. Compare full turn simulation against batched results.
  Test one city-state becoming a powerful ally, one failed empire,
  and a preserved rescue/backup after long simulated absence.

## 4. Atlas's travelling party
* **4A — recruitment and abilities:** unique historically or literarily inspired
  companions with actual campaign actions and clear limits. A small party,
  distinct visually and mechanically, companion mastery already earned retained.
* **4B — personal quests:** objectives tied to actual travel, policy, combat,
  creation and discoveries. Dialogue reacts to state, choices and relationships;
  never repeat the same ambient line frequently.
* **4C — continuity:** explicit selection of companions who pass through a gate,
  with meaningful stays/returns, memories and tradeoffs. Relationships change
  relevant capabilities rather than merely incrementing a cosmetic meter.
* **Acceptance:** quest conditions and action effects verified by real
  transitions. Two different companions change a strategic plan. Carryover,
  loss/reunion and replay cannot duplicate rewards.

## 5. Butterfly effects
* **5A — historic fork:** establish a documented date, location and context.
  Different player choices alter explicit world variables, CPU objectives and
  resources. Clearly distinguish documented history from fictional divergence.
* **5B — persistent consequence:** consequences affect at least one subsequent
  chapter (alliance, research, economy, population or route) with a traceable
  causal record.
* **5C — varied campaigns:** optional authored turning points and public-domain
  literary worlds, including multiple plausible endings. Reuse consistent
  illustrated scenes and let historical notes remain optional.
* **Acceptance:** play branches from the same starting seed and show different
  actual outcomes from different decisions. Verify carryover and replay in the
  saga, no unearned claims or forced interruptions.

## Release discipline
Each milestone ships behind a verified immutable release graph, with tests for
normal play, edge cases, old saves and automated play. Browser-test the changed
screen at portrait widths and a small desktop. Record measured performance,
document limitations, and show the new feature in the release folio.
