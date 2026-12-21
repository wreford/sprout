# Boreal Ridge model-grounded demonstration, revision 11

Boreal Ridge is an explicitly fictional 4,000-resident northern Ontario construction camp, on a made-up local coordinate grid north of Longlac. The records are illustrative project controls, not engineering design, surveyed conditions, permitted scope, actual residents, work authorization, safe work approval, or certification. The model-derived images are synthetic and clearly marked as such in PULSE.

## Canonical relationships and scale

The original two portfolios remain independent. This revision preserves the 13 CWA, 13 EWP, 13 PWP, 13 CWP, 65 IWP, 65 original macro model IDs and 4,000 existing bed/resident IDs. It publishes 18,098 independent Boreal records. There are 4,586 model elements and matching components in three levels: the 65 macro workfaces, purpose-specific first-level assemblies, and room module/window detail by level. Forty blocks each contain two levels of 25 twin-room modules, exactly 50 rooms / 100 beds per block. The design model and the fictional stage snapshot are separate. No detailed part adds another macro cost or quantity.

Named civil, power, water, dining/services and distribution workfaces are decomposed into actual model-space equipment envelopes, slab, track, shoulders, duct and utility run allocations. Each room/window is linked back to its exact controlling work-package and activity. The simplified overview renders macro elements only; SITE inspection can drill down into each group.

Planning records now have meaningful named workfaces and quantity bases. Serial crews and utility/access dependencies determine the sequence rather than treating every housing block as independently available. Early procurement releases enable six genuinely in-progress fictional workfaces (not a claim that full supply activity is complete). The four 1,000-bed staged milestone dates are May 14, June 25, August 6 and September 17, 2028, before the illustrative Sep 29 contractual finish. Quantities in PACK, materials in STOCK, requirements and inspection dossiers refer to the same source IDs. Quantity Progress has 65 definitions, six pending claims and no invented acceptance.

## Six synthetic model-grounded field observations

| Canonical field record | Illustrative ET capture | Scope / state |
|---|---:|---|
| lc-field-rich-access | 08:20 19 Apr 2027 | 220 of 632 m south access formation; thaw and proof-roll review |
| lc-field-rich-power | 09:45 | 2 of 4 temporary power pads; two skid packages staged, not energized |
| lc-field-rich-water | 10:35 | 1 of 3 bases; two shell packages segregated pending receiving inspection |
| lc-field-rich-services | 11:20 | 1,850 of 6,500 m² dining footprint; interface review |
| lc-field-rich-distribution | 12:05 | 32 of 120 m utility corridor; crossing coordination hold |
| lc-field-rich-housing-A | 14:10 | 8 of 50 A01 room modules placed; 4 in laydown, no occupancy |

Each record includes the modeled camera position and direction, exact selected model element, quantity and date, package, activity, owner, material lot, source document, requirement, RFI and follow-up action. The source photo path is one of six same-origin assets under `2/demo/longlac-camp/photos/`. A native PULSE field-report message links the canonical report, and the shared FIELD photo resolver permits only these six explicit static paths in addition to the normal captured image data. Synthetic labels remain attached. A position is an illustrative model position; it is not a measured GPS fix.

The detailed geometry stores the six actual illustrative stage snapshots (`asOfShapes`) and separately located temporary material envelopes (`asOfStaging`), so the reference imagery is reproducible. The six geometry reference panels in `references/` are model renders, not real photos.

To rebuild the reference panels (Pillow and NumPy installed):
```sh
node --input-type=module -e "import {campData} from './2/demo/longlac-camp/data.js'; import {CAMP_PHOTO_SCENES} from './2/demo/longlac-camp/rich.js'; console.log(JSON.stringify({model:campData()['model-elements'],scenes:CAMP_PHOTO_SCENES}));" > /tmp/boreal-scenes.json
python 2/demo/longlac-camp/render-reference.py /tmp/boreal-scenes.json 2/demo/longlac-camp/references
```

## Upgrade and validation

Existing v10 Boreal stores are upgraded once in an isolated SQLite transaction. New deterministic IDs are only added if they did not already exist or appear in historical deletes. An original row is enriched only when it exactly matches its original v10 seed; locally edited rows are retained. Model parts and illustrative scenario records for edited/deleted key source workfaces are withheld; history and queued events are preserved. There is no reset, automatic fallback to Harbour, or cross-portfolio import. If an optional upgrade fails, rollback and integrity verification retain the existing store.

`node 2/demo/longlac-camp/camp.test.mjs` verifies hierarchy, unique IDs, exact capacities and a cycle-free schedule.
`node 2/demo/longlac-camp/rich.test.mjs` verifies 4,586 geometry elements, 50 modules per building, 4,000 beds, all work-face links, six separate field photos, bounded modeled camera fixes, claims, inventory conservation, milestone sequencing, and actual SQLite rollback/migration with edits and historical deletion retained.
