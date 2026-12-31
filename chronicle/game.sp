#purpose : "Chronicle: deterministic 4X economy and strategy rules. Each word receives one value or a cell of inputs."

-- Terrain bonuses are pure, shared by every settlement and timeline.
tile-yield : [terrain resource improvement irrigation |
  base : (terrain match ["grass", [2, 1, 0], "forest", [1, 2, 0], "hill", [1, 3, 0], "desert", [0, 1, 1], "water", [1, 0, 2], "tundra", [1, 1, 0], any, [0, 0, 0]])
  food : (base 1 + (if (resource = "grain") [2, 0]) + (if (resource = "fish") [1, 0]) + (if (improvement = "farm") [1 + irrigation, 0]))
  prod : (base 2 + (if (resource = "ore") [2, 0]) + (if (improvement = "mine") [2, 0]))
  gold : (base 3 + (if (resource = "gems") [3, 0]) + (if (improvement = "trade") [2, 0]))
  [food, prod, gold]
]

city-yield : [food prod gold pop granary workshop market library trade |
  [food + (granary * 2), prod + (workshop * 3), gold + (market * 3) + trade, pop + (library * 3)]
]

growth-needed : [pop | pop * 5 + 8]
growth-stock : [food stock pop | stock + food - (pop * 2) max 0]
growth : [food stock pop |
  needed : (growth-needed pop)
  available : (growth-stock [food, stock, pop])
  if (available >= needed) [[pop + 1, available - needed], [pop, available]]
]

production : [stock income cost | available : (stock + income), [available >= cost, if (available >= cost) [available - cost, available]]]

travel : [terrain road sailing | if (road) [1, terrain match ["water", if (sailing) [2, 99], "hill", 2, "forest", 2, "mountain", 99, any, 1]]]

research-cost : [tier | tier * 8 + 8]

-- Riverbanks still need actual farms; shallow channels remain passable.
river-farm-yield : [food prod gold | [food + 1, prod, gold]]
river-ford-cost : [cost | cost max 2]
-- Wading units are open to a stronger hit. Real bridges negate the exposure;
-- both direct attacks and legal return fire add this same pure modifier.
river-exposure : [bridged | if bridged [0, 8]]

-- Presentation policy: evaluated only when display density/rules change.
-- Maximum native sprite raster pixels; terrain remains independently capped.
figure-detail-budget : [density | if (density > 2) [500000, 0]]


-- Deliberate economy v1: coordination costs grow by 25% per city beyond two,
-- capped after twelve cities. Complex disciplines add up to 75% to the base
-- price (not to coordination), so the ancient opening remains unchanged.
deliberate-research-cost : [base cities tier |
  coordination : ((cities - 2) max 0 min 10)
  sophistication : ((tier - 2) max 0 min 3)
  ((base * (4 + coordination + sophistication) + 3) / 4) floor
]

-- Early basic construction retains its old price. Additional complexity
-- above the Workshop's Marathon price requires extra skilled effort.
deliberate-building-cost : [base | base + (2 * ((base - 66) max 0))]

civic-score : [cities population discoveries wonders treaties |
  cities * 12 + (population * 2) + (discoveries * 6) + (wonders * 20) + (treaties * 5)
]

rival-income : [cities tier | cities * 3 + (tier * 2)]

border-pressure : [distance pop monument | pop * 3 + (monument * 4) - (distance * 3)]

mega-yield : [food prod gold science canal library aqueduct rail grid |
  [food + (canal * 2) + (aqueduct * 2), prod + (rail * 2) + (grid * 4), gold + (canal * 2), science + (library * 2)]
]

adjacency-yield : [food prod gold science farms mines routes peaks |
  [food + farms, prod + mines, gold + routes, science + peaks]
]

settlement-value : [food prod gold dist | food * 4 + (prod * 3) + (gold * 2) - dist]

-- Tactical battle damage is a pure message. Forecast, CPU and player dispatch
-- the same word; immutable snapshots can cache identical combat situations.
combat-damage : [strength hp defense cover bonus |
  ((strength * hp / 100 - defense - cover + bonus + 0.5) floor) max 8
]
combat-counter : [strength hp defense |
  ((strength * hp / 100 - defense + 0.5) floor) max 5
]

-- High ground matters to ranged formations in the new battlefield rules.
-- The game supplies only visible terrain heights and the unit's abstract range.
high-ground : [from to range |
  if (range > 1) [if (from > to) [7, if (from < to) [0 - 5, 0]], 0]
]

-- An actual surviving field unit loses its fortified stance after a siege hit.
-- Permanent forts and city buildings are not destroyed.
siege-breach : [siege fortified damage remaining |
  if (siege and fortified and (damage > 0) and (remaining > 0)) [1, 0]
]

-- A wounded human frontier camp gives up half its remaining bounty to avoid
-- another fight. Host checks visibility, position, and actual combat risk.
frontier-parley : [hp max-hp bounty |
  if ((hp > 0) and (hp * 2 <= max-hp)) [(bounty / 2) floor, 0]
]

-- One warned frontier strike: injured foes are weaker; fortification halves it.
frontier-pressure : [strength hp max-hp fortified |
  (((strength * hp / max-hp / (if fortified [4, 2]) + 0.5) floor) max 3) min 18
]

-- The strategy cells are shared by governors, advisors, the player's auto
-- orders, rival rulers and batch simulations. Host JS enumerates legal moves;
-- Sprout decides which are valuable. Every input/output is plain immutable data.
strategy-weights : [focus |
  focus match [
    "military", [18, 2, 9, 3, 1, 0, 1],
    "growth", [0, 12, 3, 1, 4, 1, 2],
    "industry", [0, 2, 14, 4, 2, 4, 6],
    "science", [0, 2, 2, 14, 1, 1, 7],
    "expansion", [0, 4, 3, 2, 15, 1, 2],
    "commerce", [0, 8, 4, 2, 1, 14, 2],
    "wonders", [0, 1, 7, 7, 2, 1, 15],
    any, [0, 3, 3, 3, 3, 3, 3]
  ]
]
strategy-weight : [focus category |
  weights : (strategy-weights focus)
  index : (category match ["military", 1, "growth", 2, "industry", 3, "science", 4, "expansion", 5, "commerce", 6, "wonders", 7, any, 0])
  if (index = 0) [0, weights index]
]
strategy-priority : [focus category priority | priority + (strategy-weight [focus, category])]
-- Paving is attractive only where the real road graph can link more cities.
paved-roads-priority : [new-links | (new-links min 2) * 22]
mountain-pass-priority : [new-links | 48 + ((new-links min 2) * 20)]
research-priority : [tier early | 20 - (tier * 2) + (if early [3, 0])]
production-priority : [kind key war pop cities settlers builders |
  base : (kind match ["megaproject", 22, "building", 20, any, 7])
  military : (key match ["warrior", true, "archer", true, "cavalry", true, any, false])
  military-boost : (if military [if war [28, 13], 0])
  granary-boost : (if (key = "granary") [if (pop < 5) [6, 0], 0])
  workshop-boost : (if (key = "workshop") [3, 0])
  settler-boost : (if (key = "settler") [if (cities + settlers < 3) [16, 6], 0])
  builder-boost : (if (key = "builder") [if (builders = 0) [12, 4], 0])
  base + military-boost + granary-boost + workshop-boost + settler-boost + builder-boost
]
builder-priority : [resource delta cost | 12 + (if resource [4, 0]) + (delta * 2) - (cost * 2)]
scout-priority : [fresh cost site | fresh * 8 - cost + (if site [5, 0])]
attack-priority : [damage counter killed | damage - counter + (if killed [50, 0])]
unit-strategic-value : [focus kind |
  weights : (strategy-weights focus)
  m : (weights 1), industry : (weights 3), expansion : (weights 5), commerce : (weights 6)
  kind match [
    "settler", 18 + expansion, "builder", 7 + (industry * 0.5),
    "scout", 5 + (expansion * 0.25),
    "warrior", 7 + m, "archer", 8 + m, "cavalry", 10 + m, any, 0
  ]
]
development-value : [pop food prod science gold reserve-gold reserve-science stock techs wonders units growth-w industry-w science-w commerce-w wonders-w |
  pop * (4 + (growth-w * 0.3)) + (food * (1 + (growth-w * 0.15))) + (prod * (3 + (industry-w * 0.22))) + (science * (2 + (science-w * 0.2))) + (gold * (0.65 + (commerce-w * 0.09))) + (reserve-gold * (0.10 + (commerce-w * 0.025))) + (reserve-science * 0.11) + (stock * 0.14) + (techs * (5 + (science-w * 0.4))) + (wonders * (12 + (wonders-w * 0.6))) + units
]
research-prospect : [tech mega buildings units children cities scouts growth-w industry-w commerce-w wonders-w |
  base : (mega * (4 + (wonders-w * 0.35)) + (buildings * (4 + (industry-w * 0.2))) + (units * (2 + (commerce-w * 0.2))) + (children * 2))
  irrigation : (if (tech = "irrigation") [cities * 2 + (growth-w * 0.25), 0])
  sailing : (if (tech = "sailing") [scouts * 2, 0])
  astronomy : (if (tech = "astronomy") [if (cities >= 3) [14, 0], 0])
  base + irrigation + sailing + astronomy
]
forecast-estimate : [priority delta horizon turns complete |
  delta + (priority * 0.55) + (if complete [(horizon - turns + 1) * 0.35, 0])
]

-- Victory paths for the full campaign. One rule checks the same facts for
-- both the player and rivals; host UI renders the corresponding milestones.
campaign-goals : [cities rivals-left celestial wonders techs prestige treaties gold navigation worlds gate-target |
  conquest : (rivals-left = 0)
  celestial-win : (cities >= 3 and celestial)
  federation : (cities >= 3 and (treaties >= 3) and (gold >= 180) and navigation)
  discovery : (cities >= 3 and (techs >= 5) and (gate-target > 0) and (worlds >= gate-target))
  heritage : (cities >= 3 and (wonders >= 4) and (techs >= 5) and (prestige >= 180))
  [conquest, celestial-win, federation, discovery, heritage]
]

-- Battle experience persists with the immutable unit, and both armies use the same rules.
veteran-rank : [xp |
  if (xp >= 10) [3, if (xp >= 6) [2, if (xp >= 3) [1, 0]]]
]
veteran-award : [xp attacking defeated |
  (xp + (if (attacking) [2, 1]) + (if (defeated) [2, 0])) min 12
]

-- A single pact per relationship. Both parties receive the same class of
-- benefit, modified by their own infrastructure and maritime technology.
treaty-yield : [kind navigation market library granary |
  kind match [
    "commerce", [0, 0, 2 + navigation + market, 0],
    "knowledge", [0, 0, 1 + navigation, 1 + library],
    "provision", [2 + granary, 0, 1 + navigation, 0],
    any, [0, 0, 2 + navigation, 0]
  ]
]

-- Separate era specializations: local ore, existing libraries, population and a shared archive.
-- A city cannot receive an ore bonus for an unworked or unimproved hex.
era-yield : [food prod gold science foundry ore press library waterworks pop archive |
  [food + (waterworks * 3),
   prod + (foundry * (2 + (ore * 2))),
   gold + (if (pop >= 5) [waterworks * 2, 0]),
   science + (press * (3 + (library * 2))) + (archive * (1 + (press * 2)))]
]

-- National abilities are one pure, modifiable Sprout message. History is inspiration;
-- these numeric effects are deliberately fictional game balance.
leader-yield : [leader treaties war pop hills water library monument |
  leader match [
    "hatshepsut", [0, 1, treaties, 0],
    "ashoka", [0, 0, 0, if war [0, 1]],
    "mansa", [0, 0, 2, 0],
    "sejong", [0, 0, 0, 2],
    "pachacuti", [hills min 2, 0, 0, 0],
    "qin", [0, 2, 0, 0],
    "cyrus", [0, 0, if (pop >= 3) [1, 0], treaties],
    "wu", [0, 0, if library [1, 0], 1],
    "suleiman", [0, 1 + (if monument [2, 0]), 0, 0],
    "nzinga", [if war [0, 1], 0, treaties * 2, 0],
    "kamehameha", [water min 2, 0, water min 2, 0],
    any, [0, 0, 0, 0]
  ]
]

-- Additional development paths, all based on a city's actual worked land
-- and infrastructure. Empire projects apply equally to every faction.
development-yield : [food prod gold science storehouse farms academy library hospice pop steelworks ore foundry mint market treaties broadcast |
  [food + (storehouse * (1 + farms)) + (hospice * (if (pop >= 4) [4, 2])),
   prod + (steelworks * (3 + ore + (foundry * 2))),
   gold + (mint * (2 + market + treaties)) + broadcast,
   science + (academy * (2 + (library * 2))) + (broadcast * (3 + (academy * 2)))]
]

-- Other-world artifacts become lasting capital knowledge, never a per-city multiplier.
artifact-yield : [food prod gold science crops craft trade study |
 [food + crops, prod + craft, gold + trade, science + study]
]

-- Autonomous Atlas considers both immediate treasure and enduring prosperity.
expedition-value : [science gold injury legacy focus |
  preference : (focus match ["science", "science", "commerce", "gold", "industry", "production", "growth", "food", any, "none"])
  lasting : (if (legacy = "") [0, 8 + (if (legacy = preference) [8, 0])])
  immediate : (if (focus = "science") [science, if (focus = "commerce") [gold, 0]])
  (science * 2) + gold - injury + immediate + lasting
]

-- Tactical matchup advantages are shared by manual orders, previews and CPU.
tactical-bonus : [attacker target city |
 attacker match [
  "cavalry", if ((target = "archer") or (target = "slinger") or (target = "peltast") or (target = "longbowman")) [10, 0],
  "spearman", if ((target = "cavalry") or (target = "knight") or (target = "horse-archer") or (target = "lancer") or (target = "dragoon")) [14, 0],
  "swordsman", if ((target = "spearman")) [8, 0],
  "crossbow", if ((target = "swordsman") or (target = "knight")) [6, 0],
  "knight", if ((target = "archer") or (target = "crossbow") or (target = "slinger") or (target = "peltast") or (target = "longbowman")) [10, 0],
  "trebuchet", if city [22, 0],
  "musketeer", if ((target = "swordsman") or (target = "knight")) [6, 0],
  "cannon", if city [25, 0],
  "rifleman", if ((target = "musketeer")) [8, 0],
  "slinger", if ((target = "scout")) [6, 0],
  "shieldguard", if ((target = "slinger") or (target = "peltast")) [8, 0],
  "peltast", if ((target = "spearman") or (target = "shieldguard") or (target = "pikeman")) [8, 0],
  "horse-archer", if ((target = "archer") or (target = "crossbow") or (target = "longbowman")) [8, 0],
  "catapult", if city [17, 0],
  "axeman", if ((target = "spearman") or (target = "shieldguard")) [8, 0],
  "pikeman", if ((target = "cavalry") or (target = "knight") or (target = "horse-archer") or (target = "lancer") or (target = "dragoon")) [18, 0],
  "longbowman", if ((target = "slinger") or (target = "peltast") or (target = "axeman")) [6, 0],
  "man-at-arms", if ((target = "axeman") or (target = "pikeman")) [8, 0],
  "lancer", if ((target = "archer") or (target = "crossbow") or (target = "slinger") or (target = "peltast") or (target = "longbowman") or (target = "marksman")) [12, 0],
  "dragoon", if ((target = "archer") or (target = "crossbow") or (target = "longbowman") or (target = "marksman")) [9, 0],
  "marksman", if ((target = "archer") or (target = "crossbow") or (target = "peltast") or (target = "longbowman")) [8, 0],
  any, 0
 ]
]

-- Older saved rulebooks use this separate bundled fallback for newly introduced roles.
expanded-tactical-bonus : [attacker target city |
 attacker match [
  "cavalry", if ((target = "archer") or (target = "slinger") or (target = "peltast") or (target = "longbowman")) [10, 0],
  "spearman", if ((target = "cavalry") or (target = "knight") or (target = "horse-archer") or (target = "lancer") or (target = "dragoon")) [14, 0],
  "swordsman", if ((target = "spearman")) [8, 0],
  "crossbow", if ((target = "swordsman") or (target = "knight")) [6, 0],
  "knight", if ((target = "archer") or (target = "crossbow") or (target = "slinger") or (target = "peltast") or (target = "longbowman")) [10, 0],
  "trebuchet", if city [22, 0],
  "musketeer", if ((target = "swordsman") or (target = "knight")) [6, 0],
  "cannon", if city [25, 0],
  "rifleman", if ((target = "musketeer")) [8, 0],
  "slinger", if ((target = "scout")) [6, 0],
  "shieldguard", if ((target = "slinger") or (target = "peltast")) [8, 0],
  "peltast", if ((target = "spearman") or (target = "shieldguard") or (target = "pikeman")) [8, 0],
  "horse-archer", if ((target = "archer") or (target = "crossbow") or (target = "longbowman")) [8, 0],
  "catapult", if city [17, 0],
  "axeman", if ((target = "spearman") or (target = "shieldguard")) [8, 0],
  "pikeman", if ((target = "cavalry") or (target = "knight") or (target = "horse-archer") or (target = "lancer") or (target = "dragoon")) [18, 0],
  "longbowman", if ((target = "slinger") or (target = "peltast") or (target = "axeman")) [6, 0],
  "man-at-arms", if ((target = "axeman") or (target = "pikeman")) [8, 0],
  "lancer", if ((target = "archer") or (target = "crossbow") or (target = "slinger") or (target = "peltast") or (target = "longbowman") or (target = "marksman")) [12, 0],
  "dragoon", if ((target = "archer") or (target = "crossbow") or (target = "longbowman") or (target = "marksman")) [9, 0],
  "marksman", if ((target = "archer") or (target = "crossbow") or (target = "peltast") or (target = "longbowman")) [8, 0],
  any, 0
 ]
]

-- Later troops retain more strategic value; cost and role composition limit
-- mindless escalation. One rule is used by both governors and rivals.
military-plan : [kind war attack defense range cost matching |
  7 + (if war [28, 13]) + ((attack + defense) / 12) + (range * 2) - (cost / 9) - (matching * 5)
]
military-stock-value : [focus attack defense range |
  ((attack + defense) / 8) + range + ((strategy-weights focus) 1)
]

upgrade-price : [old-cost new-cost | ((new-cost - old-cost) * 2) max 10]
rush-price : [target stored | ((target - stored) * 2) max 0]
-- A fully delegated spectator may spend surplus gold for an actual milestone.
-- Normal production, manual governors and the old Watch driver are untouched.
watch-investment : [kind saved price treasury focus |
  reserve : (if (kind = "finish") [12, 25])
  base : (if (kind = "finish") [40, 20 + (strategy-weight [focus, "expansion"])])
  if ((saved > 0) and (treasury - price >= reserve)) [base + (saved * 12) - (price / 3), 0]
]


-- The spectator may suspend its own economic order when a known army
-- threatens a town. A reserve of gold is retained, and only actual project
-- completion times and real prices influence the reinforcement choice.
watch-readiness-need : [nearby troops cities |
  ((nearby min (cities * 2)) - troops) max 0
]
watch-defense-need : [enemies allies hp nearest |
  if ((enemies > 0) and (enemies > allies)) [
    ((enemies - allies) * 20) + ((100 - hp) / 3) + ((5 - nearest) * 6), 0
  ]
]
watch-defense-value : [attack defense range turns price |
  ((attack + defense) / 3) + (range * 3) - (turns * 14) - (price / 6)
]

-- Terrain and comrades matter automatically; no additional turn chores.
terrain-cover : [terrain mounted fortified |
  base : (terrain match ["forest", 11, "hill", 8, "mountain", 16, "tundra", 3, any, 0])
  (if mounted [(base / 2) floor, base]) + (if fortified [9, 0])
]

-- A true opposite-side melee formation, never a stacked unit bonus.
pincer-bonus : [opposite | if opposite [8, 0]]

formation-strength : [neighbors bond |
  ((neighbors min 2) * 3) + ((bond min 3) * 2)
]

-- Sworn partners each contribute at most one tandem strike per turn.
bond-assist : [bond | (((bond min 3) - 1) max 0) * 4]

-- The settlement is the investment, not the settler. Value known land and
-- access while discounting distance, hostile pressure and late expansion.
expansion-opportunity : [cities quality travel war |
  (((3 - cities) max 0) * 22) + ((quality min 70) * 0.45) - (travel * 2) - (if war [18, 0]) max 0
]

-- At Veteran rank, choose one permanent specialty. Equipment upgrades keep it.
specialty-stats : [specialty |
  specialty match ["vanguard", [6, 0, 0], "guardian", [0, 16, 0], "survivor", [0, 0, 15], any, [0, 0, 0]]
]

specialty-choice : [focus ranged wounded |
  if wounded [3, if ((focus = "military") or ranged) [1, 2]]
]

-- A stronger negotiating side can demand tribute; lengthy wars weigh towards
-- peace. Both empires then respect the same 15-turn armistice.
armistice-cost : [edge duration |
  ((edge * 8) - ((duration min 10) * 2)) max 0 min 60
]

-- Two world wonders, one per world. Their empire-wide benefits are
-- derived from real worked farms and local monuments.
world-wonder-yield : [food prod gold science gardens pyramid farms monument |
  [food + (gardens * (1 + (farms min 3))), prod + (pyramid * (1 + monument)), gold, science]
]

-- Visible construction clues only; the same AI and advisor weighs whether
-- a contested wonder is worth pursuing. A lead is helpful, not a certainty.
wonder-race-value : [ours theirs cost |
  (((ours min cost) - (theirs min cost)) * 0.6) max -36 min 24
]

-- Five productive turns per meaningful milestone, capped at ten ahead.
-- Yield applies to the coming turns, not the achievement's completed turn.
golden-age-end : [turn previous milestones |
  (((turn max previous) + (milestones * 5)) min (turn + 10))
]
golden-age-yield : [food prod gold science | [food, prod + 1, gold, science + 1]]

-- Connected supplies from actual borders. A missing import type is counted once
-- across all agreements; export income is earned per buyer, not stockpiled.
resource-treaty-yield : [grain fish ore gems exports pacts navigation |
  [grain * 2 + (fish * 2), ore * 3, gems * 2 + exports + (pacts * (1 + navigation)), 0]
]
-- Actual gains valued by the same strategy focus used by all governors.
treaty-value : [focus food prod gold science |
  weights : (strategy-weights focus)
  food * (1 + ((weights 2) * 0.25)) + (prod * (2 + ((weights 3) * 0.25) + ((weights 1) * 0.08))) + (gold * (1 + ((weights 6) * 0.15))) + (science * (1 + ((weights 4) * 0.25)))
]
-- A first connected deposit offers strategic access; a second is redundancy.
builder-supply-value : [stock pact |
  if (stock = 0) [if pact [12, 9], 2]
]
-- Potential access makes a nearby city site more interesting; only observed,
-- unclaimed deposits count. The bonus is modest beside actual tile yields.
settlement-supply-value : [grain fish ore gems |
  grain * 5 + (fish * 5) + (ore * 8) + (gems * 6)
]
-- Value direct agreements with known courts.
diplomatic-opportunity : [income travel gold cities |
  ((income * 0.8 + (cities * 4) + (if (gold >= 12) [10, 0]) - (travel * 1.2)) max 0) min 54
]
-- Gold reminders grow geometrically, not one interrupt per earned coin.
gold-reminder-step : [gold level |
  if (gold >= (level * 2)) [gold-reminder-step [gold, level * 2], level]
]
gold-reminder-level : [gold | if (gold < 50) [0, gold-reminder-step [gold, 50]]]

-- The sky maps deepen science without extra city orders. Gate knowledge is
-- a civilization-level bonus rather than one duplicated bonus per city.
observatory-yield : [science academy | science + 1 + academy]
gate-science : [count observatory | (count min 4) * (1 + observatory)]

-- Optional land-use choices. The established terrain default is always
-- legal; discoveries open alternatives without changing existing improvements.
land-use-options : [terrain irrigation masonry currency |
  dry : (terrain match ["water", 0, "mountain", 0, any, 1])
  farm : (terrain match ["grass", 1, "forest", 1, "tundra", 1, "hill", irrigation, "desert", irrigation, any, 0])
  mine : (if (terrain = "hill") [1, 0])
  trade : (if (terrain = "desert") [1, currency * dry])
  timber : (if (terrain = "forest") [masonry, 0])
  [farm, mine, trade, timber]
]
timber-yield : [food prod gold | [food, prod + 2, gold]]
builder-land-value : [food prod gold pop surplus within-work |
  food-weight : (if (pop >= 12) [0.25, if (surplus <= 1) [1.6, 1]])
  (food * food-weight + prod + gold) * (if within-work [1, 0.4])
]

-- Districts are a city priority, not another construction queue. The relevant
-- completed building and three population unlock the specialist economy.
district-yield : [role farms industry trade academy press |
  role match [0, [1 + (farms min 3), 0, 0, 0],
    1, [0, 1 + (industry min 3), 0, 0],
    2, [0, 0, 1 + (trade min 3), 0],
    3, [0, 0, 0, 1 + academy + press], any, [0, 0, 0, 0]]
]
-- At the city size cap, food is a reserve, never fictitious population 13.
mature-food : [food stock | (stock + food - 24 max 0) min 68]

-- Balanced governors compare the complete local city economy, not merely
-- the printed district bonus. Stable existing priorities get a small margin.
district-choice-value : [food prod gold science pop current |
  upkeep : (pop * 2)
  food-value : ((food min upkeep) * 3 + ((food - upkeep max 0) * (if (pop >= 12) [0.25, 1.25])))
  food-value + prod + (gold * 0.75) + science + (if current [1.5, 0])
]

-- Markets create roads; an actual national railway extends the routes.
-- Host finds legal owned paths. The economy and AI share this editable yield.
domestic-yield : [links railway | [0, (links min 2) * railway, links min 3, 0]]

-- Ports and lighthouses are real coastal infrastructure. Shipping links are
-- separate from rails; two outgoing sea connections are sufficient for income.
harbor-yield : [fish lighthouse | [1 + (fish min 2), 0, 1, lighthouse]]
maritime-link-yield : [links lighthouse | (links min 2) * (2 + lighthouse)]
coastal-site-value : [water fish focus |
 if (water > 0) [2 + (fish * 3) + (if (focus = "commerce") [5, 0]), 0]
]

-- Relics from separate worlds resonate once two of the same family meet.
relic-resonance : [wayfinder scholar guardian artificer |
 [if (wayfinder >= 2) [1, 0], if (scholar >= 2) [1, 0], if (guardian >= 2) [1, 0], if (artificer >= 2) [1, 0]]
]
relic-expedition-yield : [science gold injury scholar guardian artificer |
 [science + (4 * scholar), gold, (injury - (6 * guardian)) max 0, 8 * artificer]
]
relic-gadget-yield : [wayfinder scholar guardian |
 [3 + wayfinder, 12 + (6 * scholar), 40 + (20 * guardian), 2 + wayfinder]
]
relic-family-value : [count family focus |
 preference : (focus match ["science", "scholar", "commerce", "wayfinder", "industry", "artificer", "military", "guardian", any, "none"])
 if (count >= 2) [0, (if (count = 1) [12, 4]) + (if (family = preference) [6, 0])]
]

-- Beyond the safe paths, expeditions offer material rewards for extra charge.
expedition-boon : [kind amount health injury capital |
 food : (if ((kind = "food") and capital) [amount, 0])
 production : (if ((kind = "production") and capital) [amount, 0])
 heal : (if (kind = "heal") [amount min (100 - health + injury), 0])
 survey : (if (kind = "survey") [amount, 0])
 [food, production, heal, survey]
]
expedition-boon-value : [food production heal revealed recruit count kind charge focus |
  food-weight : (if (focus = "growth") [3, 1])
  prod-weight : (if (focus = "industry") [3, 2])
  scout-weight : (if (focus = "expansion") [3, 1])
  desired : (focus match ["military", "warrior", "industry", "builder", "growth", "builder", "expansion", "scout", any, "none"])
  shortage : (if (recruit > 0) [if (count = 0) [18, if (count = 1) [7, 0]], 0])
  fit : (if ((recruit > 0) and (kind = desired)) [15, 0])
  (food * food-weight) + (production * prod-weight) + heal + (revealed * scout-weight) + (recruit * 2) + shortage + fit - ((charge - 1) * 15)
]
-- The dedicated expedition campaign has a lighter settlement requirement.
gateway-campaign-goal : [cities techs worlds target |
 if ((cities >= 2) and (techs >= 5) and (worlds >= target) and (target > 0)) [1, 0]
]

-- Named companions from distant worlds bring lasting, passive skills.
-- Sight radius, food and production for improvements, combat defence.
companion-stats : [kind |
 kind match ["eloi", [0, 4, 0, 0], "plateau", [1, 0, 0, 0], "barsoom", [0, 0, 5, 0], "roc", [0, 0, 0, 12],
  "sampo", [0, 0, 0, 0], "vineta", [0, 0, 0, 0], "redoubt", [1, 0, 0, 8], "ladyland", [0, 0, 2, 0], "lucian", [1, 0, 0, 0], any, [0, 0, 0, 0]]
]

-- A rescued specialist is worth more when their permanent skill fits the plan.
companion-value : [sight food craft defense focus |
 (sight * (if (focus = "expansion") [12, 4])) + (food * (if (focus = "growth") [3, 1])) + (craft * (if (focus = "industry") [3, 1])) + (defense * (if (focus = "military") [2, 0.5]))
]

-- Atlas commands are modest tactical effects, not another compulsory action.
hero-command-strength : [mode guardian |
 mode match ["rally", 5, "ward", if guardian [10, 0], any, 0]
]
hero-command-value : [mode attacks threatened wounded focus |
 mode match ["rally", attacks * (if (focus = "military") [10, 8]), "ward", (threatened * 6) + (wounded * 5), any, 0]
]

-- Companions earn mastery naturally through real actions. Threshold and
-- extra skill are separately editable; earned mastery stays with the unit.
companion-goal : [kind |
 kind match ["eloi", 3, "plateau", 30, "barsoom", 3, "roc", 3,
  "sampo", 3, "vineta", 2, "redoubt", 10, "ladyland", 4, "lucian", 25, any, 0]
]
companion-mastery : [kind |
 kind match ["eloi", [0, 4, 0, 0], "plateau", [1, 0, 0, 0], "barsoom", [0, 0, 5, 0], "roc", [0, 0, 0, 6],
  "sampo", [0, 0, 0, 0], "vineta", [0, 0, 0, 0], "redoubt", [1, 0, 0, 6], "ladyland", [0, 0, 2, 0], "lucian", [0, 0, 0, 2], any, [0, 0, 0, 0]]
]

-- Early narrative choices use actual city stock and unit rewards, not a scripted AI story.
opening-find-value : [food production gold science recruit cost count focus |
 food-weight : (if (focus = "growth") [3, 1])
 prod-weight : (if ((focus = "industry") or (focus = "wonders")) [3, 1])
 gold-weight : (if (focus = "commerce") [2, 0.7])
 science-weight : (if (focus = "science") [3, 1])
 prefer : (focus match ["military", "warrior", "growth", "builder", "industry", "builder", "expansion", "settler", any, "none"])
 recruit-value : (if (cost > 0) [(cost * 1.5) + (if (count = 0) [6, 0]) + (if (recruit = prefer) [22, 0]), 0])
 (food * food-weight) + (production * prod-weight) + (gold * gold-weight) + (science * science-weight) + recruit-value
]

-- Inspiration grants earned knowledge, proportionate to the actual research cost.
research-insight-saving : [base | (base * 0.30) floor]
-- A real cheaper discovery gets a modest priority boost before exact forecasting.
research-insight-priority : [saving | saving * 1.5]

-- Campaign pace changes actual research and construction effort, not movement.
campaign-paced-cost : [base factor | base * factor]
campaign-paced-growth : [food stock pop factor |
  needed : ((growth-needed pop) * factor)
  available : (growth-stock [food, stock, pop])
  if (available >= needed) [[pop + 1, available - needed], [pop, available]]
]

-- Rivals on a wide world judge each other too. A mood drifts slowly toward
-- this view: temperament, crowded borders, shared enemies and old wars.
rival-temper : [focus |
 focus match ["military", 0 - 22, "expansion", 0 - 12, "commerce", 12, "science", 8, "growth", 6, "wonders", 6, any, 0]
]
rival-mood : [focus other gap shared wars nature |
 crowd : (if (gap < 9) [(9 - gap) * 4, 0])
 (rival-temper focus) + (rival-temper other) + (shared * 24) + nature - crowd - (wars * 14)
]
-- What two rivals do next: 0 nothing, 1 war, 2 a pact, 3 an end to the war or pact.
rival-stance : [standing mood strength seasons lost |
 standing match [
  "peace", if ((mood <= (0 - 30)) and (strength >= 1.2)) [1, if (mood >= 26) [2, 0]],
  "war", if ((lost >= 2) or ((seasons >= 24) or ((seasons >= 9) and ((strength < 0.75) or (mood > (0 - 8)))))) [3, 0],
  "pact", if (mood < 4) [3, 0],
  any, 0]
]
-- Pact partners trade a little every turn.
rival-pact-yield : [partners | [partners * 2, partners]]

-- Founding tradition: each qualifying owned tile contributes a base reward.
-- A scenario can deliberately raise the scale to 3 or 10 for a wilder campaign.
pantheon-yield : [kind count amount strength |
  bonus : count * amount * strength
  [if (kind = 0) [bonus, 0], if (kind = 1) [bonus, 0], if (kind = 2) [bonus, 0], if (kind = 3) [bonus, 0]]
]

-- What a civilization with a compact means to a city-state: quests met (up to
-- two) and buildings of the city's own craft, in all its cities.
city-state-influence : [quests craft | 20 + (quests * 30) + (craft * 4)]
-- The favour a city-state does after its first quest (1) and its second (2):
-- discoveries inspired, percent of the work left, cohesion, population, the
-- defender's experience, or how far it charts for you.
city-state-favour : [specialty number |
 again : (number >= 2)
 specialty match [
  "scholar", if (again) [2, 1],
  "artisan", if (again) [60, 35],
  "stage", if (again) [30, 20],
  "field", if (again) [3, 2],
  "guard", if (again) [10, 6],
  "wild", if (again) [14, 10],
  "harbour", if (again) [20, 12],
  any, 1]
]
-- The thanks when a city-state's quest is met, once: eight turns of what it sends,
-- twice that at Marathon pace.
city-state-thanks : [food prod gold science pace |
 turns : (8 * pace)
 [food * turns, prod * turns, gold * turns, science * turns]
]
-- Independent cities contribute a fixed vector to the capital; benefit strength
-- is independent of city-state density and founding traditions.
city-state-yield : [food prod gold science strength |
 [food * strength, prod * strength, gold * strength, science * strength]
]

-- A vow is a public promise in one of three sizes. Shared work asks more of a
-- wider civilization; the deadline is the same whatever the size.
vow-need : [base size wide cities |
 scale : (size match [0, 1, 1, 2, any, 3.5])
 spread : (if wide [cities * 0.13 + 0.7, 1])
 ((base * scale * spread + 0.5) floor) max (size + 1)
]
-- An open hand is measured against the treasury, so it always costs something.
vow-gold : [gold size |
 share : (size match [0, 0.25, 1, 0.5, any, 0.8])
 least : (size match [0, 40, 1, 80, any, 160])
 ((gold * share / 10) floor) * 10 max least
]
-- Prestige, turns of the gift, cohesion if kept, most cohesion lost if broken, turns to keep it.
vow-terms : [size | size match [0, [2, 6, 4, 4, 12], 1, [5, 10, 8, 8, 12], any, [9, 16, 14, 12, 12]]]
-- A broken vow costs only the share left undone, and every point of it heals.
vow-wound : [most done need | ((most * (need - done) / need + 0.5) floor) max 1]
-- The tenth time, people expect it: each kind earns less prestige when repeated.
vow-fame : [prestige times | ((prestige / (times + 1)) floor) max 1]
-- What a kept vow gives one city. Each gift looks at the city itself.
vow-gift : [kind improved buildings young people kinds capital worlds guarded treaties learning port |
 kind match [
  "soil", [((improved / 2) floor) min 3, 0, 0, 0],
  "beams", [0, ((buildings / 3) floor) min 4, 0, 0],
  "kin", [0, 0, ((people / 3) floor) min 4, 0],
  "doors", if young [[1, 3, 0, 0], [0, 0, 0, 0]],
  "learn", [0, 0, 0, learning min 3],
  "roads", [0, 0, if port [2, 0], 0],
  "edge", [0, 0, 0, ((kinds / 2) floor) min 3],
  "stones", [0, 0, 0, if capital [worlds min 6, 0]],
  "lamp", [1, 0, 0, 1],
  "drill", [0, if guarded [2, 0], 0, 0],
  "watch", [0, 0, if guarded [2, 0], 0],
  "hand", [0, 0, treaties * 2, 0],
  any, [0, 0, 0, 0]
 ]
]
-- Rivals and Watch only promise what their recent pace already supports.
vow-worth : [prestige gift value pace term need fit |
 margin : 1.6
 if (pace * term < (need * margin)) [0, prestige + (gift * value * 0.12) + fit]
]
-- A ruler known to keep their word pays less for peace. A broken word counts double until it heals.
vow-word : [kept broken | (kept - (broken * 2)) max -3 min 3]

-- A full Marathon: when peaceful victories open, and how long a claim must hold.
victory-season : [limit | [((limit + 3) / 4) floor, ((limit + 15) / 16) floor]]
-- The staged Gateway path. For each world size: gates, far gates, how far,
-- other worlds, cities, linked cities, restored gates.
gateway-plan : [size | size match [
  0, [4, 1, 5, 4, 3, 2, 3]
  1, [5, 2, 9, 5, 4, 3, 5]
  2, [6, 3, 14, 6, 5, 4, 7]
  any, [8, 4, 20, 8, 6, 5, 9]
]]
gateway-restore-cost : [restored | restored * 60 + 120]

-- Versioned Unity benefits. The legacy city/cohesion path remains untouched.
unity-city-yield : [food prod gold sci unity |
  [if (unity >= 85) [food + 1, if (unity <= 35) [(food - 1) max 0, food]], prod + (if (unity >= 85) [1, 0]), gold, sci]
]
unity-culture-bonus : [unity cities | if (unity >= 85) [cities, 0]]

-- A separate culture economy rewards population and cultural buildings.
culture-yield : [pop monument library academy |
  1 + (if (pop >= 3) [1, 0]) + (if (pop >= 6) [1, 0]) + (monument * 2) + library + academy
]
civic-cost : [cost scale inspired |
  base : cost * scale
  base - ((base / 4) * inspired)
]
civic-bonus : [food prod gold sci a b c d |
  [food + a, prod + b, gold + c, sci + d]
]
civic-priority : [preferred tier benefit cost |
  preferred * 10 + (benefit * 2) + (tier * 2) - (cost / 20)
]

-- Four more rulers share the same pure economy path, but old saved rule books
-- can fall back to this newer word without changing their twelve existing rulers.
expanded-leader-yield : [leader treaties war pop hills water library monument |
  leader match [
    "tokugawa", [0, if war [0, 2], if (treaties = 0) [1, 0], 0],
    "saladin", [0, 0, hills min 2, if library [2, 0]],
    "ahuizotl", [water min 3, if (water >= 2) [1, 0], 0, 0],
    "eleanor", [0, 0, if war [0, if monument [2, 0]], treaties min 2],
    any, [0, 0, 0, 0]
  ]
]

-- The additional four civilizations use real city buildings and treaties.
-- A separate word keeps earlier authored rule books and roster results exact.
heritage-leader-yield : [leader treaties war pop library monument market hospice waterworks academy |
  leader match [
    "jayavarman", [1 + (if hospice [2, 0]), if waterworks [1, 0], 0, 0],
    "sixsky", [0, if (pop >= 3) [1, 0], 0, if monument [2, 0]],
    "askia", [0, 0, (if market [2, 0]) + (treaties min 3), if market [if library [1, 0], 0]],
    "jadwiga", [0, 0, if war [0, if (pop >= 4) [1, 0]], (if library [1, 0]) + (if academy [2, 0])],
    any, [0, 0, 0, 0]
  ]
]

-- Kush's crossroads reward dry land and a real market; both human and CPU economies read this word.
kush-leader-yield : [dunes market |
  [0, if market [1, 0], 1 + (dunes min 2), 0]
]

-- Denmark rewards the actual connected domestic sea lanes, capped per port.
denmark-leader-yield : [sea-links harbor |
  [0, if harbor [1, 0], if harbor [(sea-links min 2) * 2, 0], 0]
]

-- Abbasids reward completed, distinct diplomatic scholar exchanges.
abbasid-leader-yield : [scholars library |
  [0, 0, 0, if library [scholars min 2, 0]]
]
abbasid-scholar-reward : [science-award | science-award + 4]

-- Noncombat field care uses bounded abstract game values, shared by rivals.
field-care-recovery : [hp | (100 - hp min 8) max 0]
field-care-priority : [wounded missing | 35 + ((wounded min 3) * 8) + ((missing min 80) * 0.3)]

-- The Year Without a Summer: real production adjustment, shared by all
-- civilizations, with reserve infrastructure or an actual provision treaty.
harvest-food : [food choice granary market provision |
  relief : (choice match ["reserve", (if (granary = 1) [3, 1]), "trade", market + (provision * 3), any, 0])
  food - 3 + relief max 0
]
harvest-choice-value : [relief turns cost | relief * turns - cost * 0.5]

-- 476: choose trade continuity or preservation of civic knowledge.
roman-crossroads-yield : [food prod gold science choice active market library |
  road : if (choice = "roads") [(if (active = 1) [1 + market, market]), 0]
  record : if (choice = "records") [(if (active = 1) [1 + library, library]), 0]
  [food, prod, (gold - (active * 2) + road max 0), science + record]
]
roman-crossroads-choice : [gold science turns cost focus |
  trade-weight : if (focus = "commerce") [2, 1]
  learn-weight : if (focus = "science") [2, 1]
  ((gold * trade-weight) + (science * learn-weight)) * turns - cost * 0.5
]

-- 1666: reward actual completed works in one rebuilt capital, then carry a
-- bounded memory through the next jump. Both the player and rivals use this.
rebuild-prize : [route | route match ["lanes", [25, 0, 8, 0], "avenues", [0, 25, 0, 8], any, [0, 0, 0, 0]]]
rebuild-choice-value : [gold science missing focus |
  merchant : if (focus = "commerce") [2, 1]
  scholar : if (focus = "science") [2, 1]
  (gold * merchant) + (science * scholar) - (missing * 3)
]

-- Direct court exchanges earn a finite reward once per counterpart, with a
-- small civilization-level experience bonus.
court-exchange-reward : [kind veteran |
  kind match [
    "maps", [0, 3, (3 + veteran)],
    "market", [(8 + (veteran * 2)), 0, 0],
    "scholars", [0, (8 + (veteran * 2)), 0],
    any, [0, 0, 0]
  ]
]
court-exchange-value : [gold science fresh focus |
  gw : if (focus = "commerce") [2, 1]
  sw : if (focus = "science") [2, 1]
  mw : if (focus = "expansion") [2, 1]
  (gold * gw) + (science * sw) + (fresh * mw)
]

-- Opt-in Watch science route: keep a productive research stock moving toward
-- the Celestial Atlas, then reserve an idle city's production for the goal.
watch-science-research : [stock cost | stock >= cost]
watch-science-project : [kind cities turns site |
 if (kind = "settler") [if (cities < 3) [30 + site - (turns * 3), 0], 100 - (turns * 4)]
]

-- One line of what an era work gives a city: a base, and a share for each thing
-- counted around it, up to the most it can use. The lines are in era-content.js.
works-yield : [base each count most | (count min most) * each + base]

-- Some companions send something home for their own work: a gift, and more once
-- they have mastered it. The numbers are in expedition-worlds.js.
companion-gift : [gift more mastered | gift + (if mastered [more, 0])]

-- An errand is what a journey leaves to do at home. A slower campaign pays more
-- for the same errand. The last rule is how much Watch thinks one is worth.
errand-pay : [amount scale | amount * scale]
errand-worth : [kind amount focus |
 wanted : (focus match ["science", "science", "commerce", "gold", "industry", "production", "growth", "food", any, "none"])
 (if (kind = "charge") [amount * 8, amount * 0.5]) + (if (kind = wanted) [8, 0])
]

-- A permanent property of the alternate Earth; both human and rival cities
-- use this same rule. Legacy worlds have no law and never call this word.
world-law-yield : [food prod gold science law coast farms library |
  law match [
    "continuity", [food, prod, gold, science + (library * 2)],
    "sea-league", [food, prod + coast, gold + (coast * 2), science],
    "green-covenant", [food + (farms min 3), prod, gold, science],
    any, [food, prod, gold, science]
  ]
]

-- One local world law plus one founding tradition can make an otherwise
-- ordinary city work differently. No stacking per farm/fish/mountain, and
-- never multiplied by the pantheon strength or awarded as a lump sum.
world-law-combo : [food prod gold science law tradition library harbor granary coast mountain fish farms |
  law match [
    "continuity", [food, prod, gold + (if ((tradition = "stars") and (library > 0) and (mountain > 0)) [3, 0]), science],
    "sea-league", [food, prod + (if ((tradition = "sea") and (harbor > 0) and (coast > 0) and (fish > 0)) [3, 0]), gold, science],
    "green-covenant", [food, prod + (if ((tradition = "harvest") and (granary > 0) and (farms >= 2)) [3, 0]), gold, science],
    any, [food, prod, gold, science]
  ]
]

-- A frontier fort grants one bounded cover bonus to its military occupant.
fieldwork-cover : [occupied | if (occupied) [8, 0]]

-- Standing city production programs convert new output once, without
-- borrowing from the stored construction bank or completing a project.
production-program-yield : [rate | ((rate max 0) / 2) floor]

-- A scholar's brooch aids the whole civilization once, not every city.
equipment-science : [bonus | bonus max 0 min 4]

-- Pilgrim mantle: one heal at a real turn refresh, never over full health.
equipment-healing : [bonus hp | bonus max 0 min 9 min ((100 - hp) max 0)]
