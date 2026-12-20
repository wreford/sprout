# CORE cross-register workbench

The Atlas remains the directory and relationship explorer. Each owning application already supports its own controlled record edits, and regular registers include list, grid, status board and calendar. The new workbench (`2/apps/atlas.html#workbench`) is intentionally read-only across kinds: heterogeneous statuses and authority must not be overwritten by a generic drag action. Edit in the owning register to retain validation and TRACE.

- One live record set, from the same SQLite browser store as CORE. Filters for project, type, stored status/stage, owner, search and arbitrary actual fields. Missing values stay missing.
- Spreadsheet-style selection of columns, sorting, paging and all-matching-row CSV with formula-prefix protection.
- Board groups by actual stored status/stage, owner or record type; open a card to inspect its relationships or use the real owner link.
- Count pivot by record type and stored status/stage, with drill-down into the same filtered sheet.
- Named browser-local views store only layout/filter metadata, never records.
- SQL button generates a read-only query from the actual selection, prefilled in SQLite. Review and run it deliberately. SQLite uses its own sort/collation; the table's numeric/natural presentation ordering may differ. SQL stays read-only through the existing store worker.
- Dedicated SQL record links now follow the explicit CORE owner directory instead of scanning consumers' register dependencies. Fallback leads to the exact CORE record.

## Acceptance and limits

Run `node tools/core-workbench-test.mjs` on Node 24. It checks actual in-memory SQLite query parity, two types sharing an ID, quote handling, boolean/raw fields, no mutations, sort, pivot totals, formula-safe CSV, and the UI renderer's sheet/board/pivot and drill-down.

Next capability priorities: explicit per-kind field/status transitions with transaction review and provenance; multi-column spreadsheet paste/import under schema validation and reconciliation; saved cross-register reports, grouped sums with reliable units and currency; controlled user-defined views and joins. Avoid importing an arbitrary SQL editor that can rewrite the project store.
