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
