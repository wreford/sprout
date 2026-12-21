# Quiet workspace review
This is a fictional construction strategy demonstration, not a deployment.
The rule is ordinary construction usefulness first; an unusual interaction
must make a common task materially easier or live behind Lab.

| Surface | Conservative question | Useful modern interaction retained |
|---|---|---|
| Landing, About, chooser | Can a visitor choose a project without meeting a mascot or understanding the technology? | The model-derived project images and direct links remain; the gallery and animations live in Lab. |
| Shared project chrome and settings | Can a worker reach the five usual screens without opening submenus? | One-click pinned tools; one expandable list of grouped optional tools; search follows the same catalog. |
| Dashboard, TODAY and action views | What do I do first, and what needs attention? | Nine default tiles, keeping the model and near-term work, with saved arrangements and specialist presets unchanged. |
| PULSE, ROUNDS, PACK and STOCK | Can I capture, find, check and prepare work without learning a different vocabulary? | One field log and actual package/material records. ROUNDS checks and flexible crew work are contextual, not alternate data stores. |
| SITE, drawings, design impact and CAD | Does a geometry selection resolve to its actual related records? | One model entry, optional AR/VR and placement in Tools, linked element selection using explicit source relationships. |
| PATH and IAP | Is there one ordinary Gantt destination and a separate forecast and planning view? | Exact activity links; native what-if remains. Experimental schedule studies are behind Lab. |
| SCOPE and commercial registers | Is the work breakdown and money data distinct from its alternate analyses? | Specialized estimate, procurement and commitment screens share the owning records; analysis is contextual. |
| TRACE, documents, requirements and actions | Can a selected record return to its owning interface, including private project scope? | Typed record routing; generic CORE editing is available without making it the normal workflow. |
| Core records and technical editing | Does every ordinary record need to expose the programming system? | Advanced context menu contains code, blocks and historical 4D study; the command panel is ordinary and opt-in. |
| Lab and earlier studies | Can an interested visitor find a prototype without mistaking it for a working feature? | Three practical studies first, compact matching rows on search, other concepts behind collapsed sections. |

## Verification
Source scan: `python tools/ui/quiet-site-check.py` checks HTML routes and first-party links and assets.
Menu: `node tools/ui/snapshot-quiet-menu.mjs --check`, canonical route builder check,
workspace navigation and relationship tests. The model routes are selected from
actual records, with project boundaries tested. Full visual validation requires
an attached browser; source validation and native engine unit tests are not a
claim of rendering every route on every device.

## Action-frequency pass
CSV, GeoJSON, selected export helpers, SQL/Sprout and redundant manual refresh
are now routed through one More actions surface where applicable. The original
owning controls are invoked; inactive panels and disabled actions are excluded.
The shared screen header only gains overflow on screens with registered
secondary actions. Capture, create, save, approval, print and work-readiness
controls remain direct. CORE groups columns and saved views under View settings.

## Model presentation
The architectural palette retains 42% of source chroma rather than near-grey
materials. Stronger four-band lighting and outlines improve shape recognition;
water and terrain use distinct muted colours. Both loading posters use the same
material desaturation, while the live canvas is not filtered. The built-in
Harbour snapshot uses the same projection and material formula as its live tile.

## Interaction performance
Measured medians, exact source/demo-data parity: Harbour title sorting
1,389.3 → 52.2 ms (28,651 records); Boreal 442.2 → 19.4 ms (18,097 records).
Record query memoization reuses results for paging/columns/layout, invalidating
on filter/sort or a new immutable record-array snapshot. Boreal model-field
refresh 6.717 → 0.134 ms for CPU model construction, and avoids approximately
5.8 MiB of unchanged model transfer per field-only update. Selection-only
projection reuses tested geometry (11.788 ms → under 0.01 ms locally).
These are isolated hot-path measurements, not a whole-site load claim.
