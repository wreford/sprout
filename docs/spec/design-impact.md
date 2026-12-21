# SITE design impact

A specialised view over the existing project store, not another register or a second schedule engine. Start from SITE placement, the model inspector/context menu, or an Xtrůd concept overlap. The saved model assembly is the anchor. A design revision review is available for other model assemblies; tower relocation uses the placement validator and geometry family introduced in the SITE placement work.

## Review and change boundaries

- Resolve exact model/component IDs, explicit references and typed source links, work assignments, and activity dependencies. Exclude ambiguous identities and other projects. Show ancestor WBS and controlled workface detail as context; don't follow common parent IDs into every sibling.
- Compare old and proposed model envelopes and fixed infrastructure plan separation. These are geometric screens, not utility route redesigns, constructability approvals or surveyed clearances.
- Feed an explicit duration increase on assigned unfinished work to the existing PATH CPM/FMC engine (500 seeded runs, worker). Preserve actual progress and evaluate the remaining duration. Show native finish dates, float/criticality changes and modelled P80 time-related cost separately. Never write the baseline or activities.
- Use SCOPE's quantity/rate/allowance calculation for an explicitly entered incremental cost estimate. Translating a tower does not change its geometry quantities or reprice its stored macro allowance.
- Save a genuine draft potential change with selected source links and an immutable assessment snapshot; optional named/due follow-up action. The optional reviewed move and change draft are one guarded SQLite transaction. Source revision mismatches abort; no partial update. A draft is not an approval of a change order or an authorisation to perform physical work.
- Xtrůd envelope studies carry local fragment context only; they do not replace project geometry automatically. Every proposed move is a separate deliberate action.

The fictional Harbour Island T2 test traces 444 geometry members and 444 components with two direct master activities, requirements, assumptions, risk, commitments and assigned work packages. Adding ten working days to T2 structure changes activity dates/float in the native simulation without necessarily changing overall completion. A valid tower move changes 444 geometry records, not dependent official records. Required actual engineering design, physical changes, survey updates, cost approval and work release remain separate decisions.

Tests: `node --test 2/host/design-impact.test.mjs`; browser workflow `tools/ui/design-impact-audit.py` uses a disposable local project store, including a draft-only review and a reviewed move.
