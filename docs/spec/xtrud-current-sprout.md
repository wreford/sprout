# Xtrůd: current Sprout input, migration stage 1

The full CAD production route previously parsed every model using the legacy
`sprout3/sprout3.js`, including recorded Harbour Island references. The 2.0
Lab kernel separately uses `2/sprout/compile.js` but lacks feature parity.
Replacing the full kernel with that prototype would remove mature CAD
capabilities, so neither the geometry engine nor existing documents are
silently replaced.

## Current source boundary

Use the first-line marker `-- sprout-2` to select the actual compiler and
three library rings from `2/sprout/`. Models evaluate completely as immutable
Sprout cells before any geometry is built. New names use `:`, versioned
bindings use `:=`, and field copies use the current `..` word. The bridge
takes evaluated plain data (not regenerated legacy code) through the full CAD
feature walker and Manifold kernel. Its compatibility data wrapper is not a
source interpreter. Invalid native source stops without a legacy fallback.

```sp
-- sprout-2
width : 120
height : (width * 2)
body : part ["Local concept", [
  boss : extrude [(rect [width, height]), 20],
  bore : cut [(circle [10]), depth : "through"]
]]
```

Records opened from the Harbour Island SITE geometry library now use the
current compiler for their reference source. These shapes retain their actual
stored geometry and coordinates, not recovered design intent. Existing source
documents/drafts without the marker keep their legacy path so sketches,
assemblies, history, drawing, sectioning and exports remain available.
Native inputs already support reference, part, basic planar constructors,
profile constraints, extrusion/cut, hole, fillet/chamfer, revolve, loft,
shell and body movement feature records. Additional existing CAD records
can be written as plain cells; not every legacy vocabulary word has been
ported or validated, and native assembly/folder editing remains explicitly
unsupported. Existing local study copies keep the legacy editing path
until command-generated source, import/folder code and assembly mates
are migrated. The migration does not write project records or change their
geometry.

The shared CAD kernel accepts the same existing feature data; legacy
parametric models continue to work. Native source uses canonical compiler
semantics rather than a reactive engine or duplicate source interpreter.
The app performs pure rebuild evaluation on its existing coalesced
input/rebuild boundary, not event-driven model mutation or persistence.

## Next migration gates

1. Complete native CAD vocabulary, assembly/mate identity and motion,
   multi-file sources and import commands with actual compiler parity.
2. Move the feature-command, editor and print/inspect source tools to the
   native grammar. Retain rollback, history, and exact source locations.
3. Move persistence/write effects to canonical host turns; no implicit
   reactive effects. Test each existing Harbour source through geometry,
   quantities, 2D/3D, history, STEP-independent mesh/IFC export and sources.
4. Remove legacy runtime only after all persisted sources are either
   migrated with parity or opened explicitly in a versioned read-only
   compatibility view. No project data or existing external documents are
   silently rewritten.

## Project integration

Harbour part browsing retains its explicit one-to-one pair identities.
Links use exact model element/CORE component IDs and existing activity/WBS
references; PACK is linked only if the WBS is an actual CWP/IWP. The 2D drawing
viewer and SITE inspect route use the exact selected model element ID.
