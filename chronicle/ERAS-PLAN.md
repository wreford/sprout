# More things to unlock, in two steps

Every entry has to do something no other entry does, and has to cost the player another choice. Both steps are built and tested. New rulers and their units are in `leaders.js` and are not planned here. No old id changes.

## Step one: discoveries and works (19, built)

| Name | Age | Needs | Exact effect | Why it is a choice |
|---|---|---|---|---|
| Herding | Foundations | Irrigation | opens Stockyard | delays Writing |
| Weaving | Foundations | Pottery | opens Weavers' Hall and Night of Lanterns | gold and cohesion before growth |
| Town callings | Classical | Currency, Writing | opens the three callings | needs both roots, so neither can be skipped |
| Lens grinding | Renaissance | Mathematics, Metallurgy | opens Lens House | pays only where there are heights |
| Canning | Industrial | Steam, Medicine | opens Cannery | pays only beside grain or fish |
| Telegraph lines | Industrial | Electricity, Printing | opens Telegraph House | rewards a linked nation |
| Air mail | Modern | Radio, Steel | opens Landing Field | rewards a scattered one |
| Cold storage | Modern | Canning, Electricity | opens Cold Store | rewards few large cities |
| Stockyard | Foundations | Herding | +1 food per dry hex beside the city left unimproved, up to +3 | every farm you lay there takes one away |
| Weavers' Hall | Foundations | Weaving | +1 gold per kind of land beside the city, up to +4 | asks for mixed sites, not the richest |
| Night of Lanterns | Foundations | Weaving | once per nation: +12 cohesion, then +1 gold in every city at peace | goes dark in any war |
| Fair Town | Classical | Town callings, Market, population 4 | +2 gold per active treaty, up to +8 | one calling per city, for good |
| College Town | Classical | Town callings, Library, population 4 | +1 science per school here, up to +4, and per other world visited, up to +4 | one calling per city, for good |
| Watch Town | Classical | Town callings, Workshop, population 4 | +4 production while a soldier stands in the city | keeps a soldier from the front |
| Lens House | Renaissance | Lens grinding | +1 science, +1 per hill or mountain beside the city, up to +5 in all | makes poor high sites worth settling |
| Cannery | Industrial | Canning | +2 food and +1 gold per grain or fish deposit beside the city, up to three | rewards food sites over ore sites |
| Telegraph House | Industrial | Telegraph lines | +1 science per city linked by road or sea, up to +5 | builders' time for roads first |
| Landing Field | Modern | Air mail | +5 science and +5 gold in a city with no link | pays nothing once you connect the city |
| Cold Store | Modern | Cold storage | +1 food and +1 production per three people, up to +4 | late, dear, and best in few cities |

## Step two: the later ages (6, built)

| Name | Age | Needs | Exact effect | Why it is a choice |
|---|---|---|---|---|
| Standard parts | Industrial, tier 18 | Mechanical Engineering, Steelmaking | opens Parts Exchange | |
| Weather science | Modern, tier 34 | Radio, Astronomy | opens Weather Station | rewards farmland |
| Tidal power | Modern, tier 46 | Electricity, Navigation | opens Tidal Works | rewards the coast |
| Parts Exchange | Industrial | Standard parts | one in your nation: +2 production in its city for each city linked to it, up to +10 | which city becomes the hub |
| Weather Station | Modern | Weather science | +2 gold per farm beside the city, up to +8 | the opposite of the Stockyard |
| Tidal Works | Modern | Tidal power | +2 production per stretch of water beside the city, up to +8 | industry without hills |

Tuned in eight self-played Marathon games with your civics on. Science reaches about 350 a turn there, so everything was known by turn 86 to 101. The high tiers move the last discovery to turn 94 to 113. The first Parts Exchange paid for buildings and gave every city the same, so it became one hub for the nation.

Dropped from the first list: the national laws and working hours, because your policies cover them, and the Listening Hall, because cohesion is rarely low that late.

## Three ways through step one
- **Early:** Irrigation, Herding, Stockyard, with Pottery, Weaving and a Night of Lanterns while everyone is still at peace.
- **Middle:** Currency and Writing, Town callings, one calling per city by what it is for, then Mathematics and Metallurgy for a Lens House in the high city.
- **Late:** Steam and Medicine, Canning, Electricity, Cold storage for the large cities. Radio and Steel for Air mail in the ones far away.

Each of the three is played through, with real orders and real turns, in `era-content.test.mjs`.
