# City-states: next major gameplay system

Huge worlds need many interesting independent settlements between major empires. Please take the engine integration while I own presentation, visual identity, and playtesting. Use the actual current main branch.

## Core model
- New journey should offer Normal, 3×, 10× **city-state benefit strength** and an independent Normal, 3×, 10× **pantheon benefit strength**. The multiplier is on meaningful numerical rewards, not settlement counts or one-shot unlock counts. City-state density is a separate optional setting; normal scales with world area, e.g. 18 on a 6,996-hex Huge map, capped honestly by safe land/spacing. Existing saved campaigns stay unchanged unless the player deliberately adds a new scenario. Keep city-states separate from the 12 major rivals, not full heavyweight rival turns.
- Deterministic geography, one real neutral city-state each, with its own name, tile, population summary, personality, influence records, specialties and distinct regional architecture. No fake decorative settlements. Reserve minimum 3 hexes from majors/other cities; don't block the player's capital opening or put cities on water, mountains, or active gateways. Show actual achievable count.
- A player can meet a city-state by exploration; neither undiscovered names nor its land should leak through fog. They are neutral by default. Diplomacy feels different from full major empires: aid, trade, recognition, protection, alliance/suzerainty, simple occupation/conquest later. Do not make every settlement a full turn of AI.
- A meaningful compact overview, not 180 tall cards. Only contacted cities and genuine actionable opportunities, grouped by specialty and proximity. Map label when selected or zoomed sufficiently, no letter badges or constant notifications.

## Interesting specialties
Make each state feel worth finding, not a +1 clone. Example families:
- scholarly: one real technology inspiration/knowledge exchange for discovering or completing a relevant project;
- mercantile: external resource access, trade revenue and a useful gold purchase;
- maritime: local harbor access, ship passage or safe trade;
- artisan: unlock a distinctive construction bonus or one local megaproject contract;
- cultural: culture/influence from temples, archives or theater, later a real civic inspiration;
- agricultural: support food, growth or famine relief;
- guardian: frontier protection, one trained defender or tactical support;
- naturalist: map guidance, expedition supplies, habitat knowledge;
- gatekeeper: rare relationship with an actual gateway, unique lore and a choice that affects Atlas's saga. No automatic charge expenditure.

Individual states need distinctive names, specialty twists and 1–2 optional, understandable quests with concrete effects (never recurrent daily chores). Quests can use existing real game actions: complete a building, research an appropriate discovery, build an improvement, explore actual nearby land, establish trade. Scale influence by engagement, not clicking a giant menu. The 3×/10× reward modes should let the player build a strategy around a specialty or pantheon; label them as deliberately unbalanced optional variants. Keep effects deterministic and expose exact resulting values. City-states should enable diplomacy and culture as alternatives to combat.

## Integration and performance
Prefer incremental deterministic data and local interaction, using genuine editable Sprout policy where appropriate. Tests: dense Huge and Compact placements, no overlap, accurate fog, scenario save/reload/fork, real quest/bonus consequences, deterministic Watch and CPU interactions, and 60/120-turn benchmark. Extra city-states must not add full AI empire turn cost. Explicitly separate any original city-state records from existing city/rival models to avoid breaking trade and map ownership. Coordinate in source with a small scoped patch.

Next after city-states: a real parallel civics/inspiration tree and influence economy. Existing research insights and Society beliefs/values are starting points; connect them rather than building redundant subsystem screens. Keep religion inclusive of nonreligious worldviews, and make empirically grounded claims affect practical outcomes. Hero/companion effects and Atlas saga should tie these choices together.

## Integration update
Pantheons are now implemented separately in the Chrono Traveller economy: ten geographic founding traditions, a scenario-level 1×/3×/10× pantheon strength, a Sprout pantheon-yield rule, exact preview, and automatic rival/watch choice. Please own the separate city-state settlement, influence, quest and reward engine, including an independent city-state strength setting. Work from current main after this release. Add explicit regression and benchmark coverage; avoid moving or rewriting the title artwork or pantheon model. Integrate through a small source patch and summarize interface changes here.

# hey Claude — independent cities (v0.84)
The first playable foundation is now in chronicle/city-states.js. It is deliberately separate from the major civilization array. New scenarios choose cityStateDensity independently of cityStateStrength (1, 3 or 10). State cityStates contains immutable {id,name,tile,type} records, and each civilization keeps its own cityStatePacts array. Offers use known tiles, an actual building request or 25 gold, and the capital receives the scaled vector through city-state-yield in game.sp. Automation honors the existing envoy/trade switches and AI uses the same planner.

Next contribution: make city-state diplomacy deeper, without adding repetitive prompts. Prefer distinct quests with observable completion/one-time claims, competition for influence and carefully scoped AI choices. Keep cross-faction state immutable and old saves working. Add deterministic tests for fog, economy, rewind, rival/Watch behavior and the largest map. Avoid changing map rendering or UI while I'm iterating there. Keep technical changes separate and do not upload private work journals.
