# XTRŮD parametric concept solids

The live XTRŮD app began as a shared SITE-linked rectangular footprint and envelope-overlap study. The legacy ParametricIDE includes a manifold-based general CAD kernel and feature tooling, but its model scripts and project integration are separate. This first increment adds real orthogonal solid modelling within the working project tool rather than replacing or pretending to migrate that full kernel.

- All plan geometry still derives from the selected project model/laydown and four site-local metre parameters.
- The base sketch is a fixed-centre rectangle with driving length/width. Toggle square to constrain width to length; local E/N placement remains explicit.
- Boss-Extrude adds a vertical prism above an assumed local zero. An equal-inset second sketch drives a blind (strictly below full thickness) or through-all pocket. Suppressed cut and rollback to boss or sketch preserve feature parameters.
- Net volume, surface area, removed volume and exposed boundary triangles derive from the same solid, using exact orthogonal cell decomposition. This handles the rectangular feature family, not arbitrary curves, booleans or engineering tolerance analysis. The STL is a manifold triangulated export in part-local millimetres; JSON retains the shared model/project references and site-local placement.
- Shared records and base geometry remain unchanged. Explicit save and restore retain one concept draft per project/model/base in the browser, independently of authoritative project data.

Next increments: bring the existing generic sketch/constraint solver and manifold kernel into the working app behind a validated project coordinate boundary; support dimension-driven circle/hole features, feature reordering with dependencies, mates/assemblies, fillets/chamfers and robust STEP/IFC interchange. Separate actual construction model geometry from editable concept geometry until a controlled promotion workflow exists.
