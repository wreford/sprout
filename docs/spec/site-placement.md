# SITE tower placement

A tower placement is one reviewed assembly move, not hundreds of manual
geometry edits. In the fictional Harbour Island project, every tower has a
macro root with a stable model-element ID and a hierarchy of detail records
linked through detailOf and macroOf.

The SITE placement workbench uses the same model-elements rows as SITE's
model, GIS inspector, clash and work-package views. Select a tower, drag on
the local-metre plan or enter its east/north centre, and review before
applying. Rotation, structural redesign and moving independently located
utilities are not part of this operation.

- Preview only translates the macro envelope. Geometry is not written during
  drag. Check footprint coverage, other model envelope overlap, fixed laydown
  and potential plan-interface conflicts. These are conceptual checks, not
  surveyed clearance, foundation design or approval to execute work.
- Commit translates the root and all explicit descendants in one
  revision-guarded SQLite transaction. IDs, hierarchy, colors, shapes'
  dimensions, elevations, positions in the store and component, schedule,
  requirements and WBS links remain intact. Each geometry row's prior version
  remains in the append-only change history. The reviewer is named.
- Root placement metadata carries the original, previous and current centre,
  supporting a reviewed return to the previous or original location. Neither
  action replaces independent record edits or deletes history. An incompatible
  hierarchy or inconsistent root centre stops the operation.
- Only the tower family is moved. Laydown, site anchor, field observations,
  surveyed reference coordinates and independently located features remain
  fixed. Existing connections must be reviewed where a translation changes
  physical alignment; there is no automatic utility redesign.
- The fixed illustrative 4D snapshot accepts the local placement overlay in
  the iframe's fragment, which is not sent with the HTTP request. Its published
  schedule facts are unchanged. The working SITE model reads the stored moved
  geometry directly; the 4D overlay does not create any new quantity or cost.
- The editor requires the current model version so a pending additive model
  migration cannot introduce untranslated detail. Any future migration
  introducing detail beneath a moved assembly must inherit the saved root
  placement; do not reseed or overwrite local project edits.

The placement view is a SITE tree item, with entry points on the main model,
selected towers and the inspector. It is browser-local and stageable without
changing the published default project.
