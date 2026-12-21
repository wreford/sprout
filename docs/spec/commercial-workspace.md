# Commercial and document workspaces

These are specialized views over the same CORE SQLite register records. No additional database, inferred document approvals or invoice/payment execution. All changes are explicit: record draft → field-by-field review → one guarded write against the original store revision, preserving positions and unknown fields. Inbound changes warn the user to reload instead of overwriting another change. The CORE editor is always available for the complete record.

## Entries

- `commitment-workspace.html?project=harbour-island&show=commitment-hi-01`
- `document-workspace.html?kind=packages&project=harbour-island&show=design-package-hi-01`
- `document-workspace.html?kind=submittals&project=harbour-island&show=submittal-hi-01`
- `document-workspace.html?kind=deliverables&project=harbour-island&show=deliverable-hi-tube-t07`
- `document-workspace.html?kind=deliverables&project=harbour-island&contract=commitment-hi-01`

The document workspace deliberately reuses design packages, submittals and existing contract deliverables. It is a controlled-document index, not a new document-management service. No file storage/versioning service is simulated. Actual HTTPS links open on explicit user action in a fresh tab with no opener/referrer. Drawing links open existing model-element geometry; these are conceptual projections, not approved drawings. No remote URL is fetched by the workspace.

## Commercial rules

- Parent scope references and master/standing framework ceilings are excluded from additive contract totals. Their parent source identity remains present. Statuses and amounts on a parent reference cannot be independently edited here.
- Budget headroom = stored budget less stored committed value; outstanding = stored committed less stored invoiced. Both are paired sums rather than unpaired totals where any value is missing. Currency is CAD. Invoice value exceeding commitment or negative headroom is a financial review item, not a blocker to faithfully recording a discrepancy.
- The vendor/WBS summaries contain only the filtered register, not project-wide budget reconciliation. Financial figures are not assumed to be actual payments. Frameworks can be inspected using their separate filter.
- Commitment rollups do not use placeholder amounts; a missing numerical field displays as unknown (not zero).

## Document rules

- Primary releases/approvals/acceptance count controlling records only. Administrative references retain their stored disposition but are not independent approvals or work release.
- Design package planned vs forecast variance is calendar days. Past date/forecast-late filters relate to outstanding items, not actual completion dates.
- A submittal changed to a formal disposition needs the reviewer's name and date. Existing demonstration approvals missing these show a review warning without altering the historical record.
- Deliverable acceptance uses the existing contract-blackout review policy: explicit reviewer, review note/reference, acknowledgement and no linked obligation marked Not met. A missing linked obligation prevents a new accepted disposition. Existing references and provenance remain visible.
- Direct references and exact ID links open the owner workspace; generic fields remain editable in CORE. Inbound links shown from the loaded commercial/design/requirement records are limited to 80; inspect complete relationships in CORE.
- Link edits preserve the stored array or comma-separated form, and validate a new internal ID against the current project or shared rows. Existing unresolved/ambiguous links are shown, not silently dropped.
- Latest 20 changes are available on demand from the append-only shared log.

## Checks

`node --test 2/apps/commercial-workspace-model.test.mjs`

`python tools/ui/commercial-workspace-audit.py --base http://127.0.0.1:PORT --chrome /path/to/chromium`

The browser audit uses an isolated origin/store and changes only disposable demonstration rows. No write to the public site or another person's browser.

## Independent document catalogue

Select Documents, or open `document-workspace.html?kind=documents`. This fourth tab stores actual `documents` rows, initially empty rather than inventing external file identities. New records have a unique number within the project, type, revision, disposition, owner, review due/reviewer/date, issue date and attached source links. An internal model element can be selected as the conceptual drawing source; an HTTPS document URL is another explicit source. New approvals/issues require that the reviewer, revision, dates and link are present. A revision to a previously approved/issued/superseded entry must restart as Draft or In review and clears the inherited review and issue metadata; the previous revision stays in the append-only change log. This is metadata review, not an external file-approval workflow.
