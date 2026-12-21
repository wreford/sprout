# Assurance + field UI QC (December 20, 2026)

Baseline d6da21546dfe55b10fac55b5a45109f8e092b324 (tree aa56e681bcd732ec2961fc3c3d7f795b0d9f5001). Loaded local fictional Harbour Island project in Chromium, after native views became idle and snapshots were replaced. Phone 390×844, desktop 1440×900 and 1920×1080, landscape 844×390. No public project records changed.

## Baseline: 41 inspected routes

| Route | Phone overflow px | Landscape overflow px | Phone first row y | Page errors |
|---|---:|---:|---:|---:|
| `/2/apps/pulse.html` | 0 | 0 | — | 0 |
| `/2/apps/pulse.html?show=hazard-hi-1` | 0 | 0 | — | 0 |
| `/2/apps/pulse.html?show=pulse-threads` | 0 | 0 | — | 0 |
| `/2/lab/rounds.html` | 0 | 0 | 476 | 0 |
| `/2/lab/rounds.html?view=checks` | 0 | 0 | 476 | 0 |
| `/2/apps/requirements.html` | 0 | 0 | 509 | 0 |
| `/2/apps/trace-legal.html` | 0 | 0 | 1019 | 0 |
| `/2/apps/atlas.html` | 0 | 0 | 493 | 0 |
| `/2/apps/atlas.html#kind=rfis` | 0 | 0 | 419 | 0 |
| `/2/apps/atlas.html#workbench` | 0 | 0 | 856 | 0 |
| `/2/apps/sops.html` | 0 | 0 | — | 0 |
| `/2/lab/contract-blackout.html` | 0 | 0 | — | 0 |
| `/2/sqlite/` | 0 | 0 | — | 0 |
| `/2/apps/rfi.html` | 382 | 264 | 255 | 0 |
| `/2/apps/submittals.html` | 0 | 0 | — | 0 |
| `/2/apps/packages.html` | 0 | 0 | 340 | 0 |
| `/2/apps/assumptions.html` | 0 | 0 | 340 | 0 |
| `/2/apps/decisions.html` | 0 | 0 | 227 | 0 |
| `/2/apps/minutes.html` | 0 | 0 | — | 0 |
| `/2/apps/actions.html` | 59 | 47 | 340 | 0 |
| `/2/apps/field-reports.html` | 0 | 0 | 286 | 0 |
| `/2/apps/punch.html` | 0 | 0 | — | 0 |
| `/2/apps/issues.html` | 0 | 0 | 281 | 0 |
| `/2/apps/permits.html` | 0 | 0 | 281 | 0 |
| `/2/apps/safety.html` | 0 | 0 | 281 | 0 |
| `/2/apps/daily.html` | 0 | 0 | — | 0 |
| `/2/apps/toolbox-talks.html` | 0 | 0 | — | 0 |
| `/2/apps/inventory.html` | 616 | 620 | 340 | 0 |
| `/2/apps/change-orders.html` | 470 | 26 | — | 0 |
| `/2/apps/commitments.html` | 360 | 170 | 340 | 0 |
| `/2/apps/risks.html` | 0 | 0 | 312 | 0 |
| `/2/apps/fleet.html` | 0 | 0 | 365 | 0 |
| `/2/apps/modules.html` | 0 | 0 | 286 | 0 |
| `/2/apps/standards.html` | 0 | 0 | 255 | 0 |
| `/2/apps/factors.html` | 0 | 0 | 255 | 0 |
| `/2/apps/orgs.html` | 0 | 0 | 255 | 0 |
| `/2/apps/contacts.html` | 0 | 0 | 227 | 0 |
| `/2/apps/pipeline.html` | 0 | 0 | 311 | 0 |
| `/2/apps/interactions.html` | 0 | 0 | 255 | 0 |
| `/2/apps/lessons.html` | 0 | 0 | 255 | 0 |
| `/2/apps/report.html` | 0 | 0 | — | 0 |

Rows measured using common register, table, legal and ROUNDS selectors; em dash means that screen uses a different container rather than no actual data. The active PULSE field log, detail and channel modes; ROUNDS checks/saved; legal, CORE directory/kind/workbench; native registers; contract matrix; SQLite and PROCS were opened.

## Targeted initial after checks

| Route | Phone overflow before → after | First row y before → after | Mobile document height before → after |
|---|---:|---:|---:|
| `/2/apps/rfi.html` | 382 → 0 | 255 → 295 | 31413 → 6044 |
| `/2/apps/requirements.html` | 0 → 0 | 509 → 377 | 12889 → 10788 |
| `/2/apps/actions.html` | 59 → 0 | 340 → 319 | 6619 → 8319 |
| `/2/apps/submittals.html` | 0 → 0 | — → 2106 | 129574 → 7936 |
| `/2/apps/trace-legal.html` | 0 → 0 | 1019 → 637 | 5328 → 4215 |
| `/2/apps/atlas.html` | 0 → 0 | 493 → 429 | 991 → 887 |
| `/2/apps/atlas.html#workbench` | 0 → 0 | 856 → 812 | 1525 → 1417 |
| `/2/apps/pulse.html` | 0 → 0 | — → — | 6807 → 5572 |
| `/2/apps/pulse.html?show=hazard-hi-1` | 0 → 0 | — → — | 983 → 983 |
| `/2/lab/rounds.html` | 0 → 0 | 476 → 408 | 2789 → 2798 |
| `/2/apps/sops.html` | 0 → 0 | — → — | 6404 → 5981 |
| `/2/lab/contract-blackout.html` | 0 → 0 | — → — | 1655 → 1480 |

The after rows above are first-pass measurements; additional scoped fixes followed for submittals landscape wrapping, inventory/commitment long IDs and change-order chips, plus collapsed advanced CORE workbench filters. In a subsequent loaded diagnostic pass Inventory 616/620 px phone/landscape overflow → 0/0, Commitments 360/170 → 0/0, Change Orders 470/26 → 0/0. RFI list 406 items now paged 60 at once, with no truncation of full source sheet/board/calendar/CSV data. Submittals retain review actions in the individual controlled record.

## Design and safety boundaries

- Shared native register styling is scoped via register-workspace; readable two-line titles and wrapping IDs restore mobile readability without reducing actual whole-row targets. No mutation semantics, guards or source links changed.
- TRACE keeps explicit unofficial and stale-edition notice always visible; full provenance/copyright details are still available in a native disclosure, and exact clauses are unchanged.
- PULSE keeps the same camera-first controls, optional context and type choices; selected capture form is unchanged. Desktop log uses two columns; report links remain direct.
- ROUNDS planning disclaimer remains visible; filters, recurrence settings, map, walkdown form and source links remain available. Actual loaded resize audit produced no Canvas page errors; ROUNDS route uses SVG rather than Canvas.
- CORE advanced field filters and saved views are disclosures, primary search and view modes remain exposed; read-only workbook and source links unchanged.
- PROCS authorization and read-only status stay visible. Contract matrix retains statuses and touch targets.

Baseline and after measurements record actual viewport width and document scroll width, so horizontal overflow figures are document-level, not internal table scroll. Readable wrapping can increase individual card height; paging and top controls mitigate that trade-off. The global navigation/frame is outside this scoped QC.
