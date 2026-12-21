# Cedar Creek Footbridge — the tiny one-screen portfolio

A deliberately fictional, local-grid neighbourhood trail bridge. It is not an
actual location, surveyed terrain, engineering detail, or approved construction
plan. The 18 m model and $148,000 example contract are illustrative.

- **One screen**: `/2/apps/trail-home.html?project=cedar-creek-trail`.
- Distinct portfolio `cedar-creek-greenway` and program `neighbourhood-trails`.
- **One four-person crew**, **one lump-sum contract**, **three IWPs**, 18
  sequential activities, five review checks, five dated field observations,
  two material lots and 12 canonical model elements. 80 records total.
- May 14, 2027 is the example reporting date: nine tasks complete, the east
  support preparation in progress, bridge delivery planned May 18, example
  handover May 28. Check review is not formal authorization or acceptance.
- Actual 81 × 65 one-metre terrain grid, 5,265 stored elevation samples /
  vertices, 10,240 triangles, and 1,044 water triangles clipped against the
  interpolated terrain at the example water level. True 3D WebGL orbit/pinch,
  selectable supports, decking, edge envelopes and approaches. Progress
  mode shows reported task completion; planned geometry is ghosted, and
  the design view excludes temporary works. A local capture can attach a
  camera/photo or note; local bytes are resized and stored in the project's
  SQLite records. The initial five images are clearly synthetic model
  illustrations, not field photographs.
- Shared renderer `camp-scene.js` accepts the canonical terrain mesh as an
  optional surface. This does not replace Boreal's existing flat-ground
  renderer or Harbour's separate scene.

## Landing card integration

Use the direct explicit-project path and model-derived preview:

```html
<a class="project-card" href="/2/apps/trail-home.html?project=cedar-creek-trail" data-project-switch>
  <img src="/2/demo/cedar-creek-trail/images/trail-overall.webp" alt="Illustrative Cedar Creek footbridge and terrain model" width="1200" height="650">
  <span class="project-title">Cedar Creek Footbridge</span>
  <span>One crew · $148k contract · 18 m crossing</span>
</a>
```

No separate app menu is rendered in this project. Unsupported older app URLs
with explicit or retained trail context redirect to the dedicated screen before
starting their native worker. A new project choice must explicitly select a
workspace, rather than rewriting another project's links.

## Independent local storage

The namespace `taskiap2-cedar-creek-trail` is physically separate from
`taskiap2` and `taskiap2-longlac-camp` for OPFS, Web Locks, IndexedDB,
worker and broadcast channels. TRACE/local user prefs use the trail suffix.
Write guards refuse another portfolio's IDs, and the seed refuses to modify a
nonempty database with a different project identity. Shared store records are
not mixed or searched across the three portfolios. No existing project is reset.

The pure test and actual in-memory SQLite namespace/revision tests:
```sh
node 2/demo/cedar-creek-trail/trail.test.mjs
node 2/demo/longlac-camp/camp.test.mjs
node 2/demo/longlac-camp/rich.test.mjs
node 2/apps/camp-scene.test.mjs
node 2/apps/site-pulse-engine.test.mjs
```

Complete design and field previews are reproduced from the actual dataset
and mesh, with no stock imagery:
```sh
node --input-type=module - <<'JS' > /tmp/trail-model.json
import {trailData} from './2/demo/cedar-creek-trail/data.js';
import {terrainMesh} from './2/apps/trail-scene-model.js';
const d=trailData(),by=new Map(d.activities.map(a=>[a.id,a]));
console.log(JSON.stringify({mesh:terrainMesh(d['surface-models'][0]),elements:d['model-elements'],activity:Object.fromEntries(d.components.map(c=>[c.id,by.get(c.activity)]))}));
JS
python 2/demo/cedar-creek-trail/render.py /tmp/trail-model.json 2/demo/cedar-creek-trail/images
```
