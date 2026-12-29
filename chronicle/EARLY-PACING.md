# Opening pacing v1.15

The first 50 turns should be a steady sequence of decisions and visible discoveries, not a race through every tech or dozens of blinking notices. During the opening audit, an existing bug also surfaced: walking into a ruin during Marathon's 10-turn gap permanently discarded its encounter even though the site was marked visited.

New Marathon landings opt into openingPace: 1 (the normal home/New Journey, Watch, and next/new parallel Earth entry points). Technology tier 1 costs 3× its standard price, tier 2 stays 5×, tiers 3–5 cost 7×/8×/9×. Earned inspiration's saved science is proportional to the actual paced cost, rather than a small unscaled Standard-sized subtraction. The scenario's pace still governs construction, growth, gate delays and victory rules; this does not shorten those. CPU opponents use the same research rule. Existing worlds/replays without the marker preserve their original costs, and existing live campaigns acquire the new profile on their next **new** jump, not on loading or returning to an old world.

A ruin found during the quiet interval stores a real, unique deferred lead (up to the same four unique ruin types). It surfaces at the next legal 10-turn interval, keeping the original visit date and one ordinary optional discovery action. No new notification or mandatory task is created. The player may still move on, including jumping to another Earth without collecting a find.

## Seeded before / after audit

Run node benchmark-opening-pacing.mjs compact large for the old profile, and node benchmark-opening-pacing.mjs --new compact large for the new profile against the same seed, three rivals, normal difficulty, Marathon, balanced Watch policy and enabled ruin encounters. The actual game reducer runs for up to 50 turns; no spreadsheet approximations. The exact summaries are in benchmark-opening-pacing.json.

| Metric | Compact old | Compact new | Large old | Large new |
|---|---:|---:|---:|---:|
| First completed technology | T10 | T4 | T9 | T5 |
| Ending turn (budget T51) | T45 defeat | T51 | T51 | T51 |
| Technologies completed | 8 | 9 | 11 | 9 |
| Optional opening finds resolved | 3 | 3 | 2 | 5 |
| Tracked quiet turns | 25/44 | 28/50 | 28/50 | 30/50 |
| Longest tracked quiet run | 7 | 6 | 6 | 4 |
| Watch events | 31 | 32 | 30 | 28 |
| Turns with 4+ events | 0 | 0 | 0 | 0 |

The quiet-turn measure is a deliberately modest proxy (no new tech, city count increase or listed major Watch event), not a claim that nothing interesting could be done by hand. New available projects shown in the benchmark are same-turn changes, not all directly unlocked by that tech. This is one controlled seed per world size, not a balance verdict; compact survival improved in this sample but is not guaranteed. The desired pattern is earlier foundation decisions and slower later-era leaps while keeping the number of interruptions steady. The large-world run now reaches nine techs at 50 turns rather than eleven, with no later research discoveries closer than four turns in this sample.
