# Register lifecycle review

The record's stored status, the list's default inclusion rule, and a date-based review are distinct. None of them establishes legal authority, actual production readiness, physical transfer, or contractual release. A review computation is read-only.

| Register | Finding | Treatment |
| --- | --- | --- |
| Permits | Issued records were omitted even if expiry was past or details missing. | Default includes all; independent expiry/date/authority review. |
| Fleet | On-site assets were omitted even though rent, movement and location remain active. Calendar used the planned location-through date as a draggable item. | All operational states visible; date review with real-date validation, through-date label and explicit detail or sheet editing. Yard assets need not have a move date. A passed date is not actual off-hire. |
| Commitments | Committed was treated as terminal although existing examples have active awarded amounts and invoicing. | Include all non-Closed commitments. Closed remains archived by default. |
| Inventory | Received was treated as terminal, although receiving is not issuance. | Include Received; Issued remains terminal for this register. Quantity disagreements are not proof of installation or clearance. |
| Modules, actions, assumptions, RFIs, submittals, requirements, and design packages | Completion means something specific to the register. A shipped date, approval, validation or completed action is not a recurring authorization by itself. | Leave state and default completion semantics unchanged. A real re-verification/revision/reopening should have its own record or explicitly opened status rather than infer invalidity from historical dates. |

No runtime, contract, scheduling, gate, pack-readiness or production approval rule is modified. No change to seed records. Synthetic test cases assert date boundaries, invalid dates, default inclusion and existing completed status behavior on both Sprout engines. Native worker tests exercise SQLite-backed permits, fleet, commitments and inventory with exact fictional project sources.
