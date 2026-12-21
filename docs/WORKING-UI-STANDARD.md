# Shared working UI standard

The workspace shell owns presentation, not each application. Native register pages,
standalone workbenches, Lab tools, Sprout and CAD pages share `2/host/ui-standard.js`
and `2/host/ui-standard.css` via the canonical workspace tree or shared theme entry. The stylesheet is
loaded after existing local styles so legacy bold font shorthands and hover
underlining do not undo the standard.

- System sans-serif at regular weight for task content, labels, owners, controls,
  navigation and links; medium headings distinguish hierarchy without display type.
- Use one accent for interactive text; don't underline entire cards or paragraphs.
  Retain a visible keyboard focus outline and status text as well as colour.
- Quiet metadata must remain readable. Keep primary status semantics; a red flag
  isn't removed, but it doesn't need a heavy border around the entire card.
- Cards, lists and related-record links wrap inside the working viewport, without
  hiding information or introducing a page-level horizontal scrollbar. Timeline,
  spreadsheet and 3D viewport scroll areas retain their intended behavior.
- A single layout standard applies across apps, rather than requiring individual
  typography corrections every time a new page is added. Keep an app's distinct
  workflow, not its own typography. Cinematic scenes, embedded geometry, wall
  display, code syntax coloring, print and branded artwork are intentionally
  separate presentation surfaces.

Regression audit: from the repository root run
`python tools/ui/audit.py --browser /path/to/chromium` (requires Python Playwright).
The script opens actual canonical working routes at 390×844, 844×390,
1440×900 and 1920×1080, checks shared-style coverage, document overflow,
heavy titles, underlined UI links, stale first views and page exceptions. It
also covers the advanced Sprout surfaces reachable from the unified workspace.
Marketing, documentation and the independent PMP drill outside the working
workspace aren't part of this gate. Browser tests use a disposable local demo
store, never a personal or production project.

## Verification (20 December 2026)

Audited 87 working routes (348 viewport measurements), including actual native
views rather than stale prerenders. The first sweep found two tools that did not
yet load the shared contract (SQLite and the full Sprout editor). Their common
theme and native-renderer entry points now load the same stylesheet, not a new
screen-specific stylesheet. The rerun passed both, plus Handoff and TODAY:
no document-level horizontal overflow, heavy heading/card-title weights above
500, underlined work-area links, retained snapshots or page errors. Handoff's
actual 40-record lane pagination, source references, draft switch and dark mode
also passed. Sprout's exact contextual snapshot identity and one-use local
handoff remain verified. This is a rendering and navigation conformance gate,
not exhaustive testing of every possible record action.
