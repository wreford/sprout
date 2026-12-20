# One project, multiple views

The navigation vocabulary is defined in `2/host/workspace-views.js`. Apps own their workflows and records; workbenches inspect or edit those same records; combined views correlate them. They are not separate copies of the project. The launcher, contextual Views menu and HAL commands use the same route descriptions and typed selection rules.

- IAP is the actual interactive crew room (same-browser sessions); Schedule is the Gantt and pull-planning wall, and PATH is the forecast/controls family.
- CORE owns the register directory. Its Workbench provides sheet, board and pivot views. SCOPE owns the breakdown; SCOPE + PATH relates estimating assumptions and schedule dates. SITE owns model context; SITE Inspector and XTRŮD are distinct inspecting/design workflows.
- A selected activity is carried into PATH Controls, SITE + PATH, PULSE + PATH and SCOPE + PATH, not as an unrelated report or package ID. A field observation is carried into SITE + PULSE, PULSE + PATH and ROUNDS observations. Package IDs go to PACK, SITE + PACK and ROUNDS + PACK. Model IDs and selected elements go to compatible model views. Dates pass only where the receiving view consumes them.
- The app's own published cross-view links supply current selection on running Sprout pages. Other workspaces publish actual selection in their URL. New navigation must not infer record type from ID prefixes.
- The original Sprout pages still use Harbour Island regardless of a project query. HAL and contextual links do not silently switch other projects into those routes. Both navigation surfaces disable fixed-project routes when another project is explicitly selected.
- Keep the project store in SQLite; do not introduce replicated records or hidden mutations in navigation. Do not add a forced animation to a direct app-to-app link. The longer interactive demo belongs in Lab only.
- Prefer contextual links over permanent rows of controls: the Views menu is optional, keyboard accessible and bounded to the viewport. Hide duplicated immersive-header links on phones.

Run `node 2/host/tests/workspace-views.test.mjs` (ES module-capable Node) for the route/typed context examples before publishing. Browser-check the actual app entry, selected source, visible destination and mobile fit as well.
