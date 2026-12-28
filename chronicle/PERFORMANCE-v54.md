# v0.54: one exact resource prospect table per settlement search

The first implementation asked about every known candidate's nearby unclaimed
resources separately. That repeated discovery and territory checks and made one
Sprout policy call for each nonempty candidate (even with a cache hit).
The shipped planner reverses the query: each known unclaimed resource marks
nearby city centres with a four-bit mask. The same Sprout policy is evaluated
once per distinct nonempty mask in that search; no coordinate or value
is fabricated. Discovered fish need a candidate within one hex; grain, ore and
gems within two. Existing local access and rival ownership exclude prospects.

Reproduce with `node benchmark-v54-prospect.mjs`.
Six actual campaign checkpoints (two seeds, turns 6, 12, 20), 1–3 cities,
911 actual known legal settlement candidates across the checkpoint city
searches, repeated ten times per timed run. Twelve alternating warmed pairs,
same input and identical SHA-256 of ordered resource names and policy values
in all 24 runs.

| Candidate scoring only | Warm median | Sprout calls per 9,110 queries |
|---|---:|---:|
| Per-candidate direct reference | 25.40 ms | 4,810 |
| Reverse mask table | 3.99 ms | 460 |

6.37× throughput in this specific query workload and 90.4% fewer rule calls.
Timing varies. This is not whole-game or physical phone speed; the new AI has
more work and different outcomes. AOT output grows from 597,551 to 632,609
bytes (+35,058, 5.87%) for five new real editable policies, 412→423 generated
functions. The resource network is also derived once per reducer/economy
view and its exact yield is part of the mutable forecast cache key. No
separate speed figure claimed for that change.

Original resource-accord illustration generated with the built-in image tool:
an ancient river port, Atlas looking toward merchants, local supplies and a
warm setting sun in the established painted visual style. Full-size and
1100×550 WebP inspected; 168 KiB loaded only when requested.
