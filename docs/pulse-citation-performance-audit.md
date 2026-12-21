# PULSE legacy citation performance audit

Baseline: fc88eeae23fe2cf32cc7dfad7913391fc2d4cc1c. Native worker, full Harbour Island fictional SQLite seed (28,684 records; no seeded messages). Each synthetic message refers to two real record IDs in a non-selected trade channel; the measured event is `show pulse-threads`, not startup or selecting all historical messages for rendering. Desktop local Node execution, one run per configuration.

| History | Existing event | Outcome |
| --- | --- | --- |
| 300 messages | 1,319 ms | Channels entered; 2,991 register rows materialized. |
| 1,500 messages | 5,152 ms | Worker budget stopped event; legacy mode remained false, no changes retained. |

A balanced concatenation replacing the growing prefix fold did not materially improve 1,500 messages (5,158 ms, event stopped). A candidate exact citation index with native pure text parsing and related lookups worsened 300 messages to the 5 s timeout. It was discarded: no clear end-to-end speedup or proven parity. No runtime or user-facing code is modified by this audit.

Diagnostic: `HISTORY=300 node 2/host/pulse-citation-audit.mjs` or `HISTORY=1500 node 2/host/pulse-citation-audit.mjs`. It uses in-memory SQLite and fabricated messages only.

Follow-up should profile individual named-records, thread rendering/last-message scans, and repeated evaluation of the index rather than only the complete event. The implementation must preserve explicit IDs from text and citations plus thread headers, exact source-row matching, active workspace scoping, historical reads, and command/report semantics. A newer implementation should demonstrate identical cards at 300 and 1,500 messages, including unknown-kind citation IDs and foreign-portfolio exclusion, before release.
