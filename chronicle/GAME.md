# Chronicle: pocket 4X

An original fictional civilization-builder made to stress-test the actual TaskIAP Sprout 2 compiler, not a copy of Civilization's code, assets or text.

## Play
- Drag/pinch the pointy-hex map. Select a unit and tap **Move**, then a target hex. Movement costs depend on terrain; visibility is revealed as units move.
- Settle dry land at least three hexes from an existing settlement. A builder can improve one friendly tile each turn. Cities automatically work nearby valuable tiles.
- City production makes new scouts, settlers, builders, envoys and buildings. There are ten discoveries, local building adjacency bonuses, and seven unique megaprojects with civilization-wide benefits or victory effects. Gold can rush production.
- Rivals expand, accumulate population and develop at different rates. Diplomatic trade uses an envoy, physical proximity, and gold. Win with 140 prestige, at least three cities and four technologies; or build the Celestial Atlas with at least three cities. A rival reaching 160 or turn 100 ends the era.
- Timeline retains up to 100 checkpoints per branch; up to eight branches. Historical states are immutable. Fork a checkpoint, switch branches, or preview a historical map. The last snapshot of each actual turn is retained; orders within a current turn replace that turn's snapshot.
- Engine Lab exposes actual compiler/cache counters, permits rule editing and restoring, and saves each rule source used by a checkpoint. The edit validator checks expected public return shapes and rolls back rejected edits. Future turns can change under a replacement rule version; previously committed state does not.
- Browser localStorage stores the user's history; no account or server-side save service. The game can run without third-party dependencies. A fresh continent replaces stored branches only after a second confirmation.

## Code and boundaries

`game.sp` is the actual Sprout economic/travel/growth/production/research/score/megaproject/adjacency and settlement scoring vocabulary. `game-model.js` implements deterministic map generation, Dijkstra routing, procedural rival decisions, immutable turn transitions, and branching. `game.js` is the DOM event loop and presentation; `map-view.js` renders original generated terrain and unit/city atlases to canvas. A tile's base rule arguments can be identical across many cities, turns and branches. No whole-state cache substitutes for per-rule execution.

This is a deliberately scoped peaceful expansion game rather than full Civilization VI parity: no armies/wars, tactical combat, multiplayer, formal victory balance, full historical technology tree, or multiple district placement types yet. The fictional civilizations and age progression are not historical claims. AI imagery is original concept art, and the game makes no claims about real nations or leaders.

## Verification
Run `node --test game.test.mjs` from this directory. The suite includes matched cached/uncached actual compiler playthroughs.

## Engine experiment and first release measurements
- Copied actual TaskIAP Sprout 2 reader, referee, compiler and library rings; production files are untouched. In this experimental copy, `:` and `:=` bind the complete step through the newline/comma, retaining strictly left-to-right sends and optional legacy parser validation. Both evaluators agree on tested binding examples.
- Exact content-interned immutable subtrees, bounded LRU cache, identity-safe conversion to Sprout Fields, shared generated shape IDs. Digests are for display; exact typed signatures and monotonic node IDs control reuse. Cache never keys behavior on closure text alone. Closed pure rules use transitive exact source dependencies; changed referenced definitions invalidate affected rules while unchanged rules retain caches. Dynamic or effectful rules are excluded.
- Build-time static generated JavaScript functions from the actual compiler, with exact generated-body guards and runtime compilation fallback for edits. `node build-aot.mjs` emits 269 unique functions; selected runs reused 474 bodies and compiled 5 additional. Library and source parsing still happens at startup; this is partial JS AOT, not a native full-program compiler.
- Rival AI evaluates local settlement resources, terrain, distance and proximity to player, ranks growth/research/expansion/trade budgets according to three different priorities, and shares static site evaluations across turns. This is a deterministic heuristic AI, not a fully searched military planner. All eight initial autoplay seeds won on prestige; balance intentionally remains open.
- A dedicated Worker runs actual deterministic game transitions on seedable maps, with 4 strategy policies and 128-game batches. A 265-byte Wasm SIMD128 integer kernel ranks four settlement candidates at once; WebGPU dispatches the same formula when an adapter exists. Exact scores are validated against Sprout before use. GPU was unavailable in the test device, and the entire game is NOT running on GPU.
- Eight 35-turn-limit campaigns (134 completed turns, identical per-seed outcomes): original compiler without host cache/AOT 17.44 turns/s; cached + AOT 63.08 turns/s; SIMD mode 53.94 turns/s. Ranking 2,280 sites took 0.67ms with SIMD versus 33.96ms in uncached Sprout, including the kernel's memory copies but excluding setup/validation. These were individual Node runs on a shared cloud host, not universal speed rankings. The complete cached game is already faster than this small SIMD-assisted trial; batch larger only if worthwhile.
- 15 regression tests passed: 360 differential rule cases, 1,031 exact SIMD lanes including tails, actual model outcomes and deterministic full autoplay differential. 390x844 browser iframe test checked map framing, turn advance, city controls and megaproject list; physical iPhone not tested. Browser SIMD autoplay 10 turns completed in 94.7ms of simulation time, 97.3% cache hits; default browser lacked a WebGPU adapter.
- Local browser saves are private, not network-synced. Timeline bounds prevent unbounded history. Caches are rebuilt on open; persistent SQLite cache and worker parallelism across multiple batches are next, not claimed as implemented.

## Roadmap
1. v0.1 playable map, civ economy, research, diplomacy/trade, 7 megaprojects, branching, original generated terrain and sprite atlas, actual Sprout performance lab.
2. Map-based district placement and route building (canals and rail are physical multi-hex projects), workers, era-specific art, terrain/production adjacency and smarter budget choice.
3. Expanded diplomacy and tactical unit interactions; more technologies, civilizations and victory paths. Use fast seeded tournaments for balance, not fixed scripts.
4. Aggressive caching by changed dependencies and localized state updates, persistent content-addressed storage, parallel worker campaigns, measured selective Wasm/SIMD/GPU specialization.

Reproduce: `node --test engine.test.mjs game.test.mjs simulation.test.mjs`, `node benchmark.mjs uncached`, `node benchmark.mjs cached`, `node benchmark.mjs simd`. Original rules, source, benchmarks and both generated art assets are included in this private release.

### v0.2 cache specialization
Hot plain scalar messages now use an exact typed tuple key before structural interning; 148,089 calls in the eight-game comparison skipped tree construction, marshaling and execution. Objects, holes, unusual numbers and nested values take the original safe structural path. The stored result remains immutable. Exact transitive dependency keys still guard rule edits, and cache size remains bounded. The direct paired comparison in separate Node processes improved 36.85 to 97.24 turns/second (2.64×), identical per-seed outcomes, with separate fast run 170 turns/s on the shared host; variability is substantial. Sixteen tests pass, including flat vs structural fallback, typed-key isolation, null/false correctness and full autoplay. See benchmark-v02.json.

## v0.3 — portrait UI
- Compact resource bar, thumb-level turn control, contextual unit/production panel. Tap the panel handle or active tab to hide it; tapping a map cell restores orders.
- Direct unit marker selection and one-tap city production. Locked projects remain discoverable with a disclosure; research avoids duplicate active row. Engine, help and simulation live in the game menu.
- Territorial borders follow the actual owner boundary, with quiet internal cell lines, simplified fog, legible city nameplates and larger clickable unit markers. Same original generated art, local save format, Sprout rules and simulation.

## v0.4 — Lab release
- Standalone portrait browser game, no enclosing iframe or proprietary account needed. Home-screen icon and standalone display manifest; no promise of offline app caching.
- Original painted terrain, cities, four units and wonder artwork. City sprites enlarged; unit selection rings show the miniature itself. The production chooser includes illustrated thumbnails.
- Original 75.8-second synthesized modal score, sound effects for selection, movement, turns, discoveries, construction, treaties and victory. Gesture starts sound, volume and toggles independently saved, hidden tabs suspend playback. Source composition is included.
- Public TaskIAP save lives on that origin and is independent from the previous private preview's local save.

## v0.5 — focus on the existing game
- Full-bleed map, compact resource bar and round tools at the edge. Normal play uses a single small contextual selection card, not a dashboard; city, research, rival and timeline views open on demand.
- Tap city nameplates directly. The unit order card shows the selected miniature, movement points, available contextual actions, next-unit cycling and an on-demand roster. Invalid settle and improvement actions are disabled with a brief reason.
- Movement overlay is calculated using the actual Sprout travel rules and only explored cells; a longer destination remains valid when movement can progress toward it. Larger unit badges, city nameplates above buildings, distinct selected border and optional overview map from actual explored terrain. Pan clamped to prevent losing the world; pointer redraws coalesced per animation frame.
- No new game rules, assets, simulation mechanics or data migrations. Main game and all original audio remain directly playable from TaskIAP Lab.

## v0.6 — visual polish
- Original brass Chronicle emblem and matching home-screen icon; brighter text and actions over midnight-navy interface.
- All nine terrain textures and twelve city/unit/landmark sprites use newly generated, almost vertical bird's-eye artwork. Distinct vegetation, field, rock and water palettes, bold faction and selection borders, clearer movement overlay and a slightly wider default camera.
- The existing rules, campaign saves, sound, simulation and control layout are unchanged.
- 2.5D terrain renderer composites world-aligned mirrored textures along known shared hex edges, with directional biome-height shading, coastal shallows and visible farm improvements. Cached at most 112 composited tiles; no hidden terrain is exposed.
- Configurable end-turn review covers movement remaining, idle cities and absent research; players can wait units for that turn or advance anyway. Settings and intentional waits are stored locally. No game rule changes.
- Right-click (desktop) and touch/pen hold (520 ms) open a contextual action menu for a unit, city or terrain hex. Drag, pinch and normal tap remain separate.

### v0.7 — illustrated relief and visible orders
- Restored the original oblique unit and city art rather than the top-down v0.6 atlas. All relief props are an original transparent illustrated atlas, positioned as terrain features (not a 3D engine). Oblique hex projection is shared by map, hit tests and minimap. Known coast borders transition through shallows and sand; unrevealed neighbors remain hidden.
- Asset payload (terrain + units + new props) is 526,358 B versus 756,934 B previously (30% smaller). Per-terrain composite resolution drops from 208 to 144 px square (52% fewer pixels per composite). Game rules and AOT/ring fetches start concurrently and critical assets are preloaded; audio still deferred.
- Builders show the actual improvement name and Sprout-computed yield gain before committing; the same rule chooses the improvement. Work appears with a brief reveal. Movement animation follows the exact traversed path from the authoritative transition, with a short camera ease and sprite bob, never pretending unreachable tiles were traversed. Reduced-motion preference is respected. Existing state and saves unchanged.

### v0.8 — readable miniatures

Unit silhouettes gain an offline-cached dark keyline, soft contact shadow and consistent directional cast shadow. Figures are depth-sorted and their shadows follow the actual animated route. Subtler reachable hexes and territory lines preserve terrain artwork; type badges and selected plinths remain legible at phone scale. No new image downloads or game-rule changes.

### v0.9 — next action and visual polish

The bottom-right action cycles pending unit orders, city production and research, respecting reminder settings and intentional waits. The button only advances the turn when the queue is empty; the Review orders entry in the menu retains explicit End turn anyway. Wait is directly available on active units. Cached engraved fog tiles add cartographic depth without exposing terrain or adding downloads. Smaller map controls preserve more room for the game.

### v0.10 — map readability at close zoom

City banners are placed around the actual floating UI, with a short leader to the city if displaced and an updated clickable region. Faction edges use shared vertices and grouped strokes, with one frontier between rivals. At close zoom improved tiles use their illustrated buildings rather than repeated square overlay glyphs.

The existing unit atlas is rendered through four figure-specific clipping masks, eliminating the grass dioramas and unselected platforms. Dark outlines and directional ground shadows remain.

### v0.11 — map-first tactical readability

Selecting a ready unit immediately shows the legal visible movement range. Tap a highlighted tile to move along the actual route, tap a different figure or city to select it, or tap unhighlighted terrain to inspect without spending movement. Hover or touch-down shows the visible route before movement; no unexplored terrain is exposed. Inspect disarms movement explicitly. Spent and waiting miniatures use cached desaturated art; ready pieces keep full colour. Moving sprites retain their ground shadows and add subtle gait tilt. Existing game rules and balance are unchanged.

All discovered resource symbols remain visible at every zoom, including resources on improved tiles. No new resources are exposed in fog.

A small interior marker-placement rule keeps resource and stationary unit badges at least 2 pixels inside the hex border. Resource-specific line icons remain legible without repeated improvement symbols.

### v0.12 — optional governor and shared rival strategy

Automation is off by default. Enable scouting, builders, settlers, research or idle production independently, with seven strategic focuses and optional unit training. Individual scouts, builders and settlers can override the global setting. Run manually or from Next Action, stop between orders, and always decide when to advance the turn. Waiting units are not moved, active production/research is not replaced, no gold is spent, and scouts only rank the visibility of explored routes. Automated moves play the same movement animations.

Player automation, full headless simulation and rival leaders now rank available economic/strategic orders through the same focus-based policy. The current simplified rival civilizations still model cities, expansion and technology rather than owning fully simulated unit rosters; their unit-level automation will reuse the same planner when that model is expanded.

The headless simulator uses the same actual scout/builder/settler and economic planner. The precomputed SIMD/WGSL ranking is used only when all adjacent candidate terrain is explored; the scalar planner computes the identical base value. Automated units can optionally wait if they run out of useful orders.

Manual movement, previews and automation now share a stable heap-based travel search that caches terrain costs per search. The former sorting reference is retained in tests for exact route parity.

Manual, Assist and Governor presets make configuration one tap; each remains editable. Manual clears per-unit overrides for the current campaign branch.

### v0.13 — rival civilizations use the governor
CPU rulers now have their own scouts, builders, settlers, envoys, exploration, technology prerequisites, city production, food, and research. They use the same immutable state transitions, governor, hex routing and Sprout economy as the human. Aster prioritizes trade, Vale science, Marrow expansion. Ownership ties use global faction order even from a rival perspective. Only human–rival treaties are implemented; rival–rival diplomatic agreements and combat are not. Existing history remains intact; old simplified opponents gain full records on the next turn. Rival units on explored tiles use faction-coloured badges and cannot be controlled by the player. Both human and rivals use the same victory criteria. No new art downloads.

### v0.14 — city governors and advisors
Every city can inherit empire automation, remain manual, offer advice only, or delegate its production and assigned scouts/builders/settlers to a governor. Home city travels with each unit, can be reassigned, and legacy unit homes resolve deterministically. Per-unit overrides and wait orders still take precedence. Advisors preview the very same governor orders without applying any; active manual projects remain untouched. A national advisor recommends research. Governors and CPU rulers choose from a bounded shortlist by projecting the actual Sprout economy for 4, 8 or 12 turns, including growth, production, research, completed building yields and megaproject effects; fast mode skips the projection. Research considers one unlocked successor. Forecasts hold map ownership and unit positions fixed and are not predictions of military or diplomatic outcomes. The human governor never auto-ends turns. Envoys navigate toward known trade partners using the same planner as CPU rulers. Spending 12 fictional gold on treaties is optional and off by default. Advisors can recommend treaty orders even when execution is disabled.


### v0.15 — tactical warfare and attention

Infantry, archers and cavalry have distinct range, movement, attack/defense and HP. Train them with normal city production. Contact a rival to declare war or negotiate peace; war suspends trade. Melee can capture cities, ranged attacks cannot. A rival that loses every city surrenders; the player retains a defeated final city for timeline review. Forests/hills and fortification modify combat; recover wounded units by fortifying in friendly territory. The preview, CPU planner and actual transition share the same pure Sprout combat damage/counter words, with matching fallback for old rule snapshots. New military miniatures are canvas-painted and cached, without new image downloads.

Optional military automation: delegate military units, allow attacks during an existing war, garrison nearby city tiles, recover wounded troops, and train military units. Governors respect these empire-level permissions and per-unit overrides. CPU rulers use the same choices and transitions; Marrow may declare war if it has contacted and outnumbers the player after turn 18. No automatic declaration by the human governor. The model does not yet implement war between two CPU rivals.

A visible attention strip lists idle cities, research, ready units and nearby hostiles. Its button opens the review list. The main circular button names the actual next action; hostile troops near a city are prioritized, with explicit acknowledgement per turn. No hidden information leaks through alerts. Resource icons are displayed on every explored resource tile, above figures and improvements at every zoom, with tiny overview-map dots.

### v0.16 — compact charcoal navigation

Persistent Map, Research, Cities, Rivals and History tabs replace the floating screen buttons. Shared dark charcoal styling covers panels, controls, dialogs and governor mode tabs; production and automation categories also use compact segmented tabs; amber remains reserved for active and actionable items. Resource and danger markers stay visible, and the map retains its original rendering.

An Auto orders tap never ends a turn, even when no automatic orders are ready. The player must deliberately tap Next turn afterwards.

### v0.17 — Chrono Traveller

The game's public title is now **Chrono Traveller**; the existing local storage keys and URL remain unchanged. An animated portrait home screen uses a slowly drifting original generated landscape, pulsing time-capsule light and drifting sparks, with reduced-motion support. The separate original generated portrait/gadget atlas provides small inventory illustrations. Both art assets total about 196 KiB, compressed to WebP; no runtime dependency or video download. Art prompts: cinematic stranded expedition traveler overlooking an ancient river settlement and damaged bronze-black time capsule with cyan glow; four-quadrant portrait, survey scanner, future archive and medical kit with dark brass/teal styling. Created with built-in image generation.

Map, cities, research, rivals and history now replace the content panel instead of opening windows over the terrain. The selected tab remains selected; keyboard arrows switch tabs. History previews return to a read-only map, explicitly marked, with a return button. Full-width page footer retains the actual next action. Production, automation and timeline/kit sub-tabs show their content directly. Gold/science projections are visible in the HUD.

The original scout carries a six-charge traveler battery. Survey (+ map reveal), archive (+12 science) and medkit (+40 HP nearby wounded ally) spend limited charge. Electricity unlocks a gold-cost recharge. Temporal echoes recover real discoveries from alternate branch histories, respecting prerequisites, consuming two charges, without changing the source snapshot. Existing saves get the kit on first use. No new game save format or server account.

AI now reuses a single full visible-only route plan for distant candidates, uses bounded reachability directly for local movement, and prioritizes nearby city threats. Settlement candidate values are cached during a decision. Forecast copies only mutable own economy instead of duplicating static geometry and rival state. Actual game moves use the same known-only route for automated/previewed moves. Simulation Lab adds a matched-seed four-policy comparison instead of attributing results to strategies using different maps. Battle damage numbers, visible impact animations and distinct original effects give immediate feedback without revealing undiscovered tiles.

Scouts auto-explore by default in new campaigns, with a visible per-unit toggle. Manual preset and existing overrides are respected. Auto never spends gadget charge. The optional field journal derives short narrative fragments from actual milestones and never interrupts play.

### Visual language (v0.19)
The Atlas Jackson intro is the visual reference: dark ink (#0b1018), muted brass (#dbc28c), ivory typography, cinematic landscapes, quiet borders and readable actions. Keep important artwork clear of controls. Original crest retains the compass C. The original 83-second orchestral loop is reproducible from audio/compose.py; music and effects remain independently adjustable.

### Production planning (v0.37)
Cities retain up to five additional projects in a per-city queue. The same immutable turn transition advances the queue for player and rival perspectives, preserves unused production, and reserves unique megaprojects across a faction. Repeated units are allowed; duplicate buildings are not. Queue order can be changed and entries removed without interrupting the current project. Current-output dates use the actual Sprout production rule and carried overflow; no claim that future yields will remain fixed. Capturing a city clears the defeated owner's build orders without erasing existing infrastructure. Legacy snapshots without a queue remain valid.

### Research planning (v0.38)
Research now has an optional plan mode. Pick any future discovery to add its missing prerequisite chain without duplicating known, active or previously queued work. The current discovery remains active; the next eligible one begins upon completion, preserving unused science and still allowing only one discovery per turn. Choosing a different immediate research target reconciles prerequisites of existing planned targets. Removing a prerequisite removes dependent plans; clearing does not discard science or interrupt the current research. Planning estimates use the actual Sprout research-cost rule at constant present income. The same queue state participates in AI development forecasts and historical snapshots; earlier saves lacking it remain valid.

## v0.57 — Living land
- The builder's original one-tap default is still first. When there are alternatives, **Other choices** opens the illustrated, contextual action list. Irrigation permits hill terraces and desert farms; Currency permits dry-land trading posts; Masonry permits timber camps in forests. Timber adds two production and a workshop adjacency bonus. Connecting grain, ore or gems still requires the appropriate improvement, no matter how attractive another use is.
- Governors and CPU rulers use the same Sprout land-use options, tile yields and actual working radius. They prefer a useful land use over spamming remote unused farms; manually directed builders retain freedom within your border. Mature cities place less value on surplus food. Rules remain modifiable and legacy saves gain the additive defaults.
- Land miniatures vary by terrain and region, with softer coastlines and fewer sprawling groups. Resource markers still appear at high density; an unavoidable overlap uses a smaller tappable marker, inside its own hex.
- Exact preview-cache benchmark and a matched actual campaign are documented in PERFORMANCE-v57.md.

### v0.58 — City quarters
- Use the existing city Economy priorities; a settled population of at least 3 plus the matching completed building unlocks a real specialization. Food/Granary benefits worked farms; Industry/Workshop benefits mines and timber; Trade/Market benefits trading posts; Science/Library benefits Academy and Printing House. Balanced has no specialization. The preview compares actual whole-city net yield against the currently chosen priority.
- Governors with production authority may set a priority once the relevant infrastructure exists; manual choices remain authoritative, and the economy panel lets a governor choose again. Advisors use the same projected legitimate action without executing it. No extra building queue or forced decisions. Four original lazily loaded map miniatures show the real quarters.
- City growth at the cap retains a bounded food reserve (0–68), never logs population 13. The shared Sprout `district-yield` and `mature-food` contracts keep old saved rule sets compatible. The selected City's repeated priority queries are scoped to the immutable economy read model and invalidate on rule changes.

### v0.59 — Founding cultures
- Towns retain a founding architectural tradition. Four new original miniatures depict river-valley sandstone, East Asian timber-and-tile, Andean masonry and Sahelian earthwork architecture. These are deliberately stylized visual inspirations for the game's displaced historical civilizations, not exact reconstructions. The player settlement uses the chosen region; historical rivals use their own founding tradition. Conquest keeps that identity. Newly founded villages, unmapped cultures and actual industrial centres retain the appropriate existing artwork. Tactical mode remains unchanged.
- Balanced governors use the complete local economic projection, not a fixed list of district preferences. Food needed for upkeep is particularly valuable; mature surplus grain matters less, and close decisions retain an existing specialization. An explicit governor focus or manual city priority remains authoritative. The scoring cell is editable Sprout (`district-choice-value`), with the same shared legal order for advisor, Watch and CPU planners.

### v0.60 — Roads between cities
- Markets connect nearby cities automatically through explored, contiguous owned land. A road can cover at most six hexes; an actual completed national railway extends that to nine and permits rail links between cities even without a market. Water, mountains and conflicting borders block paths. A deterministic shortest-route spanning forest links reachable towns without earning artificial income for redundant loops.
- Each linked city gains one gold per direct connection (maximum three). With a railway, each also gains one production per connection (maximum two), in addition to the existing national railway and travel benefits. The editable Sprout `domestic-yield` rule is shared by the economy, CPU and forecasts; constructing a Market can improve another city's income. Actual territory changes and infrastructure determine future routes, with no separate merchant orders.
- Select a city to see its own subdued routes on the map; the optional Cities domestic trade section lists linked city names, length, type and real empire-wide income. Watch settings include an opt-in full network overlay. First actual road and first actual rail connections have different illustrated chronicle scenes, with permanent city identities and dates (legacy already-connected saves are not given fabricated dates).
- Stationary and animated unit stack anchors use the same layout; inactive units on city centres are slightly smaller, selected units and markers retain legibility.

### v0.61 — The Sea Roads
- Seafaring unlocks the Harbor, available only to a real coastal city. It adds 1 food, 1 gold and up to 2 extra food from owned adjacent fish. Navigation unlocks the Lighthouse after the Harbor, adding 1 science and strengthening shipping.
- Two built ports can link through known neutral or owned water, up to ten hexes, or sixteen if either has a completed lighthouse. Foreign waters, fog and land block the lane. Road/rail and sea routes compete in the same deterministic spanning forest: no duplicate pair or loop income. Each direct sea link earns 2 gold (maximum two links counted), or 3 gold for a city with a Lighthouse. Sea links do not generate railway production.
- Select a coastal city to see its port and route; the shipping line is blue and its small ship is scenery, not a commandable unit. Watch's optional trade overlay displays actual sea lanes. New original port, lighthouse and two merchant ship miniatures load only when relevant, and production rows use the correct card crops.
- New Journey includes The Sea Roads, a true coastal start chosen deterministically from the selected seed and region, with the initial fog centred on Atlas and the settler. The same Sprout-aware settlement planner values known coast and fish, especially under Trade automation. No extra orders; all other presets retain their original landing behaviour.
- First sea trade earns a separate, original illustrated chronicle chapter even when a land network already exists. The actual linked city names and turn persist after the route changes.

### v0.62 — Relic resonance
- Every original expedition choice belongs to a collection: Wayfinder, Scholar, Guardian or Artificer. Two distinct worlds' artifacts in the same family permanently awaken its ability. The first awakening restores the charge spent on that expedition. Additional artifacts do not endlessly recharge the kit. Existing expeditions count without retroactive charge grants.
- Wayfinder reveals one additional hex of radius and renews one extra charge per awakened gate. Scholar raises memory-tablet science by six and later expedition science by four. Guardian heals an additional 20 HP and reduces later expedition injury by six. Artificer adds eight stored capital production on later expeditions. Choices show their exact immediate rewards and what completion will unlock; the new ability applies to future actions.
- Optional illustrated collections in the existing Relic satchel and Society Relics page track discovered artifacts. Watch uses the same real rewards and a family-aware preference rule, and shows a miniature of the completed collection in its existing expedition scene. No extra required order or cutscene.
- Embarked units render as vessels at sea, preserving their recognizable type badges and the continuous movement path. Land figures return when the unit disembarks.
- Four editable shared Sprout rules now define resonance thresholds, gadget boosts, expedition yields and CPU collection preference. Immutable snapshot collection reads are weakly cached; mutable inputs are not cached.

### v0.63 — Deep Expeditions
- All twelve worlds now have a third, optional adventurous route alongside the original two. A deep route costs two relic charges and may risk more injury. Return with actual capital food, stored construction, healing for Atlas, charted new hexes or a companion unit at the capital (available for orders next turn). The preview shows exact current costs, risks, charge refund, collection progress and effects; an insufficient charge, injury or missing home disables the impossible route. Original expedition choice indexes remain stable.
- Atlas can guide her way back to a known awakened but unentered door. Manual journeys and Watch use the same known-terrain path planner, prioritizing reachable unvisited awakened gates, without incorrectly guiding to already completed or unpowered doors. Watch chooses deep routes based on real expected benefits, missing companions and development focus.
- A new journey using The Twelve Doorways preset now starts with two visible nearby doors and twelve genuinely land-reachable gateways. The explicit site layout is recorded in the campaign, so original map generation and existing saves stay unchanged. This scenario's gateway victory asks for two cities, five discoveries and six worlds; continue the campaign to explore all twelve. Standard campaigns retain their original goals.
- New original illustrated provisions, tools, healing salve and explorer chart appear in relevant route choices and actual Watch scenes. The scene text records rewards actually received, not a hypothetical outcome.
- Three more editable Sprout contracts cover material rewards, strategic valuation and gateway-specific victory. The special scenario's site planner incrementally tracks nearest-gate distance, avoiding repeated sorting and preserving exactly the previous farthest-first selection.

### v0.64 — Companions Beyond the Gate
- Four deep routes now rescue named individuals: Elian, the Eloi artisan; Mara, the expedition guide; Sera, the canal engineer; Idris, the shipwrecked guardian. Each is an actual unit, with a distinct original portrait, persistent identity, ordinary movement and automatic control. Existing unnamed recruits are unchanged. No separate companion upkeep or inventory.
- Passive skills distinguish the companions. Elian adds four food to his home city after each completed improvement; Sera adds five stored construction. Mara sees three hexes instead of the usual scout's two, and shared automated exploration considers her actual sight. Idris adds twelve defence and retains his identity and trait after equipment upgrades. These are genuine Sprout-backed gameplay effects, not narrative labels.
- Watch values the permanent skills according to its strategic focus, then shows the actual rescued character and recorded reward. The same existing journey choice, roster and selected-unit panel show the portrait and ability. Older expedition history still displays the original generic reward, and actual completed expeditions now describe past rather than hypothetical actions.

### v0.65 — The Fractured Frontier
- The eighth campaign preset begins with a settler, Atlas, an infantry unit and an archer. A neighboring civilization is hostile from the outset, with a legal frontier patrol; ordinary random starts are unchanged. Choose your own age, world, rivals and victory rules in the existing New Journey screen.
- Atlas's Rally gives nearby military allies +5 attack for the current turn. Awaken Guardian resonance to choose Guardian Ward instead: +10 protection from attacks and counterattacks through the next rival response. The two commands share one use per turn and cost a single movement point; no charge or new required order. Atlas does not buff herself. Real combat previews display the modifiers and the actual opponent's HP outcome.
- The optional Orders panel highlights a useful command when there is an actual known tactical opportunity. The autonomous campaign uses this same Sprout-backed judgment, not a separate combat simulation. It ignores invisible or peaceful enemies and never recommends an empty command. Existing fortify, wait and auto-exploration behaviors remain unchanged.
- First use of either command is a persistent story milestone. Original cinematic artwork appears in the existing illustrated chronicle and Watch cutscene, and Watch reports actual attacker and defender names. Rally and warded figures have distinct modest rings while their effects are active.

### v0.66 — The Work of Many Hands
- Rescued companions now have their own optional character journeys, earned through ordinary actions rather than new orders. Elian and Sera each master their craft after three successful improvements: their extra food and construction double to eight and ten. Mara charts thirty previously unseen hexes through her own movement to gain a fourth hex of sight. Idris earns six additional defence after leading and surviving three attacks. Mastery persists through upgrades and saved branches.
- The existing unit roster and selected-unit panel show exact progress and permanent skill, without a new tab, compulsory mission or turn reminder. Old unnamed recruits are unaffected; previously rescued named companions start counting from their next actual action. Mastery never retroactively changes the action that earned it.
- Actual mastery events are recorded in the chronicle and can trigger illustrated Watch scenes with the earned companion's portrait. Two more editable Sprout rules define each journey's threshold and extra skill.
- Atlas's tactical adviser now forecasts the *boosted* attack before deciding whether Rally is useful. It finds engagements that become viable with her support and avoids spending movement on an already certain victory.

### v0.67 — The first fifty turns
Fresh landings have a real optional first council after founding the capital. Choose an immediate builder, infantry, or research/treasury grant, then uncover up to four different local discoveries by actually visiting ruins. Existing ruins remain where they were; fresh maps add reachable nearby sites when needed. Previously saved maps are unchanged. A growing civilization unlocks additional choices from turn 6, 15, 25 and 38 when its actual expansion, research, wonders or other-world discoveries justify them. Nine distinct offers, three mutually exclusive rewards each; no action requirement, no expiry for already discovered offers, no duplication on reloading or branching, no unsolicited overlays. The map has a quiet contextual discovery button, history retains decisions, and Watch selects and illustrates actual choices using a new editable Sprout policy. The first council has a new original painting. Other images are drawn from existing context-appropriate chapter art. Watch's actual state continues to use the same immutable reducer.

### v0.68 — Marathon and research inspirations
The public new-game interface defaults to Marathon, with Standard remaining available through scenario settings or Game menu → Campaign pace (also works on an existing save). Marathon requires 5× research, 3× production and growth thresholds, and has a fourfold campaign turn limit. Units move and fight normally; calendar progression is correspondingly slower. Existing state, already completed research and stored resources are preserved when changing pace. Gates take five turns to settle before awakening another, expeditions eight turns apart, optional discoveries at least ten turns apart and civilization milestones are spread out; only one important illustrated scene per Watch turn. All real costs, gold rush, project/queue estimates, growth, research and shared CPU forecasts use the same pace rules. Two editable Sprout pace rules share the original growth threshold/stock words, so existing growth rule packs work in Marathon too.

New games have optional research inspirations from 22 concrete in-game activities; each reduces only that one technology's science cost by a modest fixed amount, never grants spendable general science or bypasses a prerequisite. The effect is based on standard research cost so Marathon savings do not multiply. The player, shared CPU, advisor, forecasts and Watch use the same earned immutable state. Research cards show how to earn a discount and prioritize inspired options; no extra mandatory order or notification. Original illustration for the first inspiration. Practice mode (`?practice=1`) has its own isolated campaign, preferences and Sprout drafts, available in the Game menu, preserving the main local save.

### v0.69 — Larger worlds
Three world sizes, chosen on the New journey screen: Compact 15 × 19 (up to 3 rivals), Large 32 × 40 (up to 8) and Grand 48 × 60 (up to 12). Compact stays the default size and Marathon the default pace. Manual play, rivals, Practice and Watch all open the same world from the same settings.

- `world-geometry.js` holds one immutable hex geometry per size: neighbours, small rings and distance. `geometryOf(state)` picks it from the campaign's own saved `world` record, so nothing depends on a current global width. A campaign with no `world` record is Compact. The old `W`, `H`, `N`, `xy`, `id`, `distance`, `adjacent` and `around` exports still describe Compact only and are kept for older tools and tests: new rules should always ask `geometryOf(state)`.
- `world-maps.js` makes Large and Grand land from the seed and that record: coastlines, ridgelines, a cold north and south, and a mainland that every capital shares. Each ruler's homeland follows a region that suits them. Every capital opens on comparable land with food, wood, hills and ore close by. `generator: 1` is saved with the world. A later change to how land is made must add a generator 2 and leave 1 as it is, or saved maps would change.
- Rivals fill the nearest starting places first, so a Grand world with two rivals still has neighbours. City goals are 5, 6 and 8 by size. All twelve rulers can be rivals at once. Only then may the player invite a patron who also rules a rival.
- `world-saves.js` packs Large and Grand campaigns: each distinct unit, city or list is written once. It is lossless. If the device has little room, the oldest turns go first and the present is always kept. Compact saves are still plain JSON.
- Known limits: rivals deal only with the player, never with each other, as before.

### v0.70 — A clearer research screen
Turn counts are named as what today's science would take, not a promised date. The discovery under way comes first with its progress, stored science and cost. Long unlock lists fold under their card, and the four opening discoveries carry Dot's painted thumbnails over the original symbols. Presentation only: no rule, cost or pace changed. `research-view.js` holds the wording and the art list.

### v0.71 — Standing Auto and standing Wait
Auto is a standing order. `turn-flow.js` plays one Next turn whole: automatic orders still open, the turn itself, then the new turn's automatic orders, all through the same legal transitions as manual play. Anything left to Auto is out of the reminder queue, and a unit ordered by hand is left alone for the rest of that turn. This replaces the earlier "Run on Next Action" step. Wait sets `held` on the unit itself, so it lasts through turns, saves and branches until `wake` or any real order. "Skip this turn" keeps the old one-turn meaning, and so do waits saved by earlier versions.

### v0.72 — Turns beside the page
Large and Grand turns run in `turn-worker.js` through the same `endTurn` and the same rules, so the state is identical to a turn played on the page. `turn-runner.js` cancels a turn that is no longer wanted and falls back to the page when a worker is missing, fails or stays silent.

### v0.73 — Rivals deal with each other
Large and Grand worlds keep `state.relations`: one record per pair of rivals that have met, with a mood and any war, truce or pact. Sprout decides the mood and the stance; `relations.js` allows one change a turn and long gaps between wars. Wars are fought with the ordinary attack rules, and rivals never take each other's last city. This replaces the v0.69 note that rivals deal only with the player. Compact campaigns have no such record and play as before.

After each turn one line is shown, chosen from what changed: the game ending, danger, a finished discovery, then the day's news. A Practice link for another world asks whether to resume the saved Practice game or start the linked one.

### v0.75 — Vows
A ruler can make one public promise at a time, in Society > Vows. There are twelve kinds, most of them peaceful: discoveries, charting, other worlds, buildings, land, people, new cities, trade, gifts of gold, Atlas's visits, soldiers and guards. Each comes in Small, Fair and Bold, with the last turn and the reward shown before anyone agrees. Only promises that can still be kept are offered, and up to three that fit the player's recent work come first. Nothing is ever promised for the player: governors and automatic orders can't, and the map mentions it quietly for two turns in each term at most. A kept vow gives prestige, cohesion and a gift that lasts a while. A broken one costs a little cohesion, in proportion to what was left undone, and all of it comes back within one term. Rivals and Watch follow the same rules in `game.sp`. State lives in one optional field, `vows`, so older saves need no change.

### v0.76 — When a full Marathon can end in peace
No Celestial, Federation, Gateway or Heritage win before a quarter of the campaign (turn 120 of 480), or without Electricity. After that the most prestigious civilization that meets a goal claims it, and wins once it has held the claim for a sixteenth of the campaign (30 turns). `victory-season` in `game.sp` sets both numbers; `victory-claims.js` keeps the claims in `campaign.claims`. The player and every rival follow the same rule. Conquest and defeat can come at any time. A campaign set to one chosen victory, Standard and Sandbox keep their own endings. Running Marathons are covered too, with nothing lost.

### The Gateway win in three stages
New campaigns reach a Gateway win by Discovery, Network and Restoration, in that order. What a stage asks for grows with the world (`gateway-plan` in `game.sp`) and never exceeds the ruins there are. In the last stage Atlas restores awakened gates she has explored, one at a time, for science (`gateway-restore-cost`). Finished stages are kept in `campaign.stages`. Campaigns that began before this, and The Twelve Doorways, keep their shorter goal. `gateway-stages.js` counts the goals.

### v0.77 — Atlas's standing journey
Sent to a known gate, Atlas travels there over ordinary turns (`travelToGate` in `turn-flow.js`). The gate is kept on her unit as `journey`. She stops when the next step is the player's, when no way is known, or when an enemy is near.

### v1.02 — Automatic settlers arrive
A settler on automatic picks the best of the nearest sites and takes the cheapest road there. When it is too tired for the next step on that road it now waits for the morning (`wait` in `towardKnown`, `automation.js`), instead of trying the road to the next best site. Player automation, governors, Watch and rivals share this order.

### After 1.02 — More to find in every age
Eleven discoveries and fourteen works, from Herding to Tidal power. All of them are data in `era-content.js`: a work's `gives` says what it adds to a city and what it counts, and `works-yield` in `game.sp` turns that into a number. `era-works.js` does the counting. A discovery can need two others (`also`). A city takes one calling: fair, college or watch. The Night of Lanterns is held once per civilization and pays only at peace. Older campaigns keep everything and simply have eleven more things to discover. `single` marks a work a nation has once, for the city that holds it. Rulers, governors and automation do not build a work that would add nothing where it stands (`workPays`).

### After 1.02 — More worlds beyond the gates
Three new worlds, from the Kalevala, Nils Holgersson and The Night Land. `expedition-worlds.js` holds them as data: the story, three roads, the companion, Atlas's note and a borrowed picture. A new journey writes `moreWorlds` into its scenario beside `wellsWorlds`: the number of these worlds it knows. They open at the fourth, seventh and tenth gate. A campaign without that number keeps exactly the worlds and the order it had, so more can be added later without moving a gate under way.

Each ordinary road leaves an errand at home, kept in `expeditions[].boon.errand` and counted in `expedition-errands.js` from what changed between two snapshots. An errand never runs out and pays once, scaled by `errand-pay` in `game.sp`. A deep road brings a companion home. Companions with a `gift` send something home for their own work (`companion-gift`). To add a world, add one entry to the data file, its three numbers to `companion-stats`, `companion-goal` and `companion-mastery`, and a picture.
