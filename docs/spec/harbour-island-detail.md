# Harbour Island: project-scale demonstration

The fictional Harbour Island example is an integrated construction data set, not an actual project's survey, commitments, measurements, compliance certification or field evidence. The deterministic generator retains the original compact fixture for isolated Lab experiments. Working apps use the expanded project.

## One project, four levels of detail

* **LOD 0** — overall 4D programme: 23 macro spatial elements, 70 schedule control activities, master WBS values and risk forecast.
* **LOD 1** — assembly: zones, substructures, tower bands, tube sections, equipment envelopes and construction workface groups.
* **LOD 2** — nested workface: individual floor slabs and columns, façade sample panels, tunnel shell parts, or comparable system subdivisions. The planning detail relates to the relevant control dates, responsible roles and documented checkpoints.
* **LOD 3** — individual element: isolate and inspect the geometry, links, provenance and parent cost context; export the selected physical geometry. A parent is replaced by its selected detail, not rendered or charged again.

Master costs, crews, quantities and CPM logic are not multiplied by finer geometry or work-detail checkpoints. Commercial references carry zero incremental cost where already included in a parent award. Risks without quantified delay/cost inputs are qualitative or historical. Photos are not fabricated: generated observations use synthetic model coordinates, clearly marked as such.

## Persistence and responsiveness

Current version 8 inserts all missing detail records atomically into a version 7 Harbour Island store; prior edits, row IDs, history and deletions are preserved. Details whose canonical parents are absent are not resurrected. A fresh database writes records and history in one transaction and builds the full-text search index in one pass. Migration adds new index entries only. Secondary indexes support project slices, ordered lists and cross-register ID lookup.

SCOPE keeps master WBS totals in the native tree and drills into an indexed, searchable, 60-row detail view; PACK distinguishes planning detail from independent scheduling or release. SITE replaces geometry by level and indexes parent, component and activity lookups. CORE bounds visible links; PULSE fetches photos only as needed. PATH's indexed hold traversal preserves the same canonical matches, dates and provenance as the reference scan. Screens should expose more records by drilling, filtering and paging, not by displaying the entire project simultaneously.
