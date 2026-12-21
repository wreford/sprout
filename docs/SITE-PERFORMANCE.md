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
