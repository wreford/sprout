# SITE: model-first workspace and cold start

SITE opens with a compact view selector and component finder. The demonstration
renderer starts in the published snapshot, while the project worker opens the
store. The renderer is retained in place when the native view confirms the same
model; its project link actions remain inactive until then. Local orbit and
timeline preview do not write project records. An explicit project or component
deep link uses the usual native path.

Settings are separate from playback terminology: look, render quality, shadows,
wireframe and fit. On a narrow landscape display, the timeline and legend sit
beside the model. Render quality bounds pixel density and shadow map size on
phones without removing any project geometry. The model and map retain their
existing assembly/detail levels. Identical piece-state updates are skipped; the
published 4D facts enter the view as one batch.

## SQLite WASM
The actual 2.0 store can initialize a completely new OPFS pool with a single
SQLite-generated database file. Build the same history, rows, event, spatial
index and search index in WASM memory, then import sequentially under the
existing storage lock. This route is only for an empty pool before any database
file exists; existing workspaces follow their normal path. Failure falls back
to ordinary initialization. The full project is still local, not downloaded
as a giant prebuilt database. Bounded SQL batches preserve change order, the
single seeded event, derived spatial triggers, and exact record/search content.

## Verify
- `node tools/demo/store-seed-test.mjs`: full seeded rows, exact history, search,
  spatial index, one event, idempotency, nonempty-store behaviour, and the
  serialized SQLite file round trip.
- `python tools/ui/site-audit.py --chrome PATH` with a local root server:
  startup, preserved model frame, settings, modes, selection, native links
  and map/return on phone portrait/landscape, desktop and large screen.
- Software-rendered local Chromium timing is diagnostic, not an iPhone
  performance guarantee. About's SQLite seed metric uses Node/WASM, not network
  timings or OPFS, and must be labelled accordingly.

## Native event and rendering optimization, second pass

- The opening Sprout event builds immutable LOD indexes by model and parent.
  Subsequent events visit only the displayed assembly; no repeat scan of
  2,626 geometry records for the picker, view and model detail controls.
- Native SITE 3D retains each solid and shared material across selection and
  schedule changes. Geometry is rebuilt only for changed shapes, removed when
  the LOD leaves the view, and the WebGL context is disposed on view removal.
- The map coalesces pointer, tile and layer refreshes into one animation frame.
  Mercator projections of unchanged coordinates are cached, contour segments
  preprojected, off-screen geometry skipped, and the image cache bounded.
  Map hit testing flushes a queued paint before reading it.
- The 4D view reuses its weekly and package summaries until their inputs change.
  Clipping bounds are computed once per piece axis. Selecting an outline alone
  does not regenerate a shadow map. Detailed water normals are made only in
  the detailed look.
- Fresh SQLite seeds bulk-build the four secondary indexes after inserting
  records and history, inside the same transaction. Current records, the full
  history, FTS, R-tree, only one seed event, and nonempty store semantics match.

Representative 390×844 local software-rendered Chromium comparison, PR 70
versus this pass (same scripted events, not measurements on a physical phone):

| Native event worker | Before | After |
| --- | ---: | ---: |
| Select macro component | 106 ms | 51 ms |
| Open tools | 125 ms | 57 ms |
| Enter assembly | 161 ms | 66 ms |
| Select detail (six turns, median) | 95.5 ms | 31 ms |
| Switch to map | 115 ms | 38 ms |
| Return to overview | 98 ms | 31 ms |

35 detail solids stayed the same 35 geometry objects across six picks (before:
all removed and rebuilt). A 24-event map wheel burst now requests one repaint,
vs 24 before; synchronous dispatch fell from about 24–28 ms to 0.2–0.4 ms.
Time including the next screen frames remained about 24–34 ms in this test.
Node/WASM fresh seed 2,167 → 1,937 ms in one run; file 98.6 → 97.5 MB locally.
Cold native readiness remains several seconds because a complete project is
still seeded. The first model and native acknowledgement times are distinct.

Reproduce with `tools/ui/site-interactions.py --base URL --chrome PATH`; use
`--baseline` on the previous release. Four viewport checks in site-audit.py
also verify retained user data and the single seed event.
