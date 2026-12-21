# Screen sampling review · 21 December 2026

This is an engineering audit of fictional project examples, not a certification of construction software. The operational inventory contains 174 distinct canonical or intentional route variants, including older app routes, Lab and Help. It excludes the historical article archives. Reproduce the inventory with:

```sh
node tools/ui/screen-inventory.mjs
```

Sampling used Python random seed 20261221, without replacement across three strata: project tools; older apps; Lab, Help and resources. Three rounds of three screens were reviewed, then observed failure patterns were addressed in shared components where relevant. The sample is not evidence that every individual screen was manually tested.

| Round | Screen | Concrete issue | Change |
|---|---|---|---|
| 1 | Schedule | Full Harbour seed rolled back slow background forecasts; stale risk odds and relationship links | Removed redundant deduplication after indexed host lookup; invalidate odds, exact relationship type/click and reveal selected tasks |
| 1 | CORE Record | Portfolio omitted in links, 250-link cutoff, repeated comparisons/queries | Explicit context, batch exact linked-record lookups, cached draft differences and guarded save feedback |
| 1 | Weather Years | Full database init for small immutable fixture, crowded chart, exposure mislabelled as delay | Direct compact fixture validated against old store results; focused activity/year selection and calendar counts |
| 2 | Permits | Issued permits omitted by default even if expired | Separate stored status from validity date/review flags; remove incidental date dragging |
| 2 | Boreal Ridge | Slower room read overwrote newer selection; map reindexed on view changes | Latest event wins, revision-keyed memoization, focus and keyboard controls, read-only recovery preserves exact view |
| 2 | Lab directory | Missing category/alias search and empty result feedback, tiny text-only targets | Search metadata, counts, URL restore, clear, semantic card targets |
| 3 | Rentals | Whole-area horizon priced as though it were exact linked equipment demand | Show broader horizon separately, exact activity links/dates, missing-rate/date guards, bounded ancestor lookup |
| 3 | Old Apps index | Two redirect hops, stale duplicated menu and missing portfolio context | Direct canonical portfolio routing with simple explicit fallback and preserved compatibility metadata |
| 3 | Flowsheet markup | Inert markers, note cleared request status, concurrent whole-array storage overwrites | Exact marker drilldowns, prior request stays visible, unique append-only events, safe invalid-storage handling |

## Transferable changes

- Use one explicit portfolio context and canonical owner for each tool; keep older route compatibility without an extra visible catalogue.
- Share screen/catalogue search normalization and category metadata, show actual shown/total counts and Clear. Do not expose disabled or cross-workspace tools or broaden SQLite record search.
- Treat one event generation as one winning UI update. On spatial views, retain camera/selection during field-only refresh; query just the affected model projection and retain the union of changed record kinds.
- Keep independent review dates separate from stored statuses; active fleet, committed contracts and received material remain visible until the actual relevant closure/issue state.
- Remove low-value heavy initialization; use immutable fixture data for fixed experiments, exact bounded record references for actual workspaces, and measure on representative full seeds before claiming a gain.
- Terminal startup failures stop loading indicators and distinguish the built-in snapshot from the saved project. No automatic reset; recovery or retry is explicit. Existing saved projects are not overwritten.
- Exact record joins, missing-data labels and visible action feedback before extra charts. Reuse components where behavior is genuinely shared; do not blindly apply a domain-specific rule to all registers.

Tests include actual full Harbour and Boreal SQLite fixtures as well as smaller isolated models, event guards, route/visibility and DOM fixtures. Local Chromium was unavailable; deployed browser verification remains a separate step. Timing examples are measured isolated worker/payload operations, not overall site speed.
