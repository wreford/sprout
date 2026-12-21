# Sprout across TaskIAP: local project cells

TaskIAP uses one SQLite project record store. “Open in Sprout” captures **read-only** input cells from the selected source record, selected register-sheet rows, displayed register page, CORE filtered page or eligible SQLite result. It does not create another project database or an operational update path.

## Use it

- Right-click (keyboard context-menu key / Shift+F10 or native touch long-press where available) an exposed project record. **Open in Sprout** opens its exact current record; **Displayed records / table** takes the explicitly labelled bounded set of visible records. Sheet ranges can take several selected rows. PULSE observations, TRACE requirements, PATH activities and SCOPE packages use the same project-cell mechanism. SCOPE numeric roll-up formulas retain their existing specialized formula handoff.
- CORE record detail offers the same action. CORE Workbench requires one project and one exposed record type: its current sheet page (50 records) or the first 100 of its filtered board/pivot membership are transferred. Source IDs and current filter metadata are retained.
- SQLite Browse offers source cells for a known construction record type. SQL can open an eligible result with real kind/id identities in one project, or the built-in kind-count query (only exposed construction kinds, across the store). Arbitrary query expressions/aliases are not imported as trusted record fields; the exact selected record identities are resolved to curated current source fields. The supported kind-count result transfers the actual numeric counts. Unsupported/mixed/private kinds and out-of-scope records are refused, not invented.
- App Creator: the generated block recipe can open as code alone, or open with up to 100 selected real input cells. The same compiler renders its result. Hand-edited or external-model code does not automatically move into the full IDE; use the Lab preview or an explicit code download.

## Architecture and boundaries

The generated page supplies input cells and ordinary Sprout operations (count, keep, fold/total, groups); the preview's Rows/Summary buttons each send one explicit event, and update returns that event's new local view state. No reactive database cascade: SQLite is still authoritative and the input is a captured value, not a mutable alias to production data. The IDE's debugger can step through the actual preview messages.

The host compiles and runs this Sprout code in its existing isolated preview; it stands in for effects. This example intentionally performs no schedule release, approval, database write, or network/model call. Saving the IDE page is an explicit browser-local code save, not an operational change. Sprout's event-based architecture is the foundation; other runtime/compiler paths can use numeric WASM/SIMD and cooperative execution where supported. The snapshot example itself makes no performance or hardware-acceleration claim: JS is a floor, not a ceiling.

The native host may have its own SQLite worker. A transient same-tab bridge carries only identifiers and closes the native view before reading; the snapshot handoff is one-use, expires after five minutes, and contains no cells in the URL. The export is bounded to 100 cells and 360,000 source characters. Only explicit curated project fields are allowed; personal tasks, contacts, raw binary/photos, unscoped records and unsupported record types are refused. Source links, exact record IDs and project selection survive. Page-link sharing is disabled for embedded project snapshots (including Living Formula); App Creator's separate code-only path remains shareable. Nothing is sent to an external model or service.

## Regression tests

- node 2/host/sprout-context.test.mjs
- node 2/lab/app-creator.test.mjs
- node tools/core-workbench-test.mjs

The first test checks real compiler/host draw, input identity, string escaping, generated App Creator parity, refusal of personal/unscoped inputs, count results and one-use handoff expiry.
