# Forty more things to unlock, in four steps

Every entry has to do something no other entry does, and has to cost the player another choice. Step one is built and tested, but not in the game yet: it follows this list as v0.92. Steps two to four are proposals: the numbers are first guesses, to be tuned in self-played games before anything ships. No old id changes.

## Step one: discoveries and works (19, built, follows as v0.92)

| Name | Age | Needs | Exact effect | Why it is a choice |
|---|---|---|---|---|
| Herding | Foundations | Irrigation | opens Stockyard | delays Writing |
| Weaving | Foundations | Pottery | opens Weavers' Hall and Night of Lanterns | gold and cohesion before growth |
| Town charters | Classical | Currency, Writing | opens the three charters | needs both roots, so neither can be skipped |
| Lens grinding | Renaissance | Mathematics, Metallurgy | opens Lens House | pays only where there are heights |
| Canning | Industrial | Steam, Medicine | opens Cannery | pays only beside grain or fish |
| Telegraph lines | Industrial | Electricity, Printing | opens Telegraph House | rewards a linked nation |
| Air mail | Modern | Radio, Steel | opens Landing Field | rewards a scattered one |
| Cold storage | Modern | Canning, Electricity | opens Cold Store | rewards few large cities |
| Stockyard | Foundations | Herding | +1 food per dry hex beside the city left unimproved, up to +3 | every farm you lay there takes one away |
| Weavers' Hall | Foundations | Weaving | +1 gold per kind of land beside the city, up to +4 | asks for mixed sites, not the richest |
| Night of Lanterns | Foundations | Weaving | once per nation: +12 cohesion, then +1 gold in every city at peace | goes dark in any war |
| Fair Charter | Classical | Town charters, Market, population 4 | +2 gold per active treaty, up to +8 | one charter per city, for good |
| College Charter | Classical | Town charters, Library, population 4 | +1 science per school here, up to +4, and per other world visited, up to +4 | one charter per city, for good |
| Watch Charter | Classical | Town charters, Workshop, population 4 | +4 production while a soldier stands in the city | keeps a soldier from the front |
| Lens House | Renaissance | Lens grinding | +1 science, +1 per hill or mountain beside the city, up to +5 in all | makes poor high sites worth settling |
| Cannery | Industrial | Canning | +2 food and +1 gold per grain or fish deposit beside the city, up to three | rewards food sites over ore sites |
| Telegraph House | Industrial | Telegraph lines | +1 science per city linked by road or sea, up to +5 | builders' time for roads first |
| Landing Field | Modern | Air mail | +5 science and +5 gold in a city with no link | pays nothing once you connect the city |
| Cold Store | Modern | Cold storage | +1 food and +1 production per three people, up to +4 | late, dear, and best in few cities |

## Step two: units with rules of their own (5, proposed)

| Name | Age | Needs | Exact effect | Why it is a choice |
|---|---|---|---|---|
| Outrider | Classical | Bronze Working, Currency | 4 movement, sees three hexes, half a Cavalry's attack, can't take a city | finds and harries, never conquers |
| Highland Company | Classical | Iron Working, Mathematics | hills cost 1 movement, may cross mountains, +6 defence on heights | ordinary on flat land |
| Field Surgeon | Renaissance | Medicine | soldiers beside it heal 10 more a turn; it can't attack | a place in the line that doesn't fight |
| Sapper | Renaissance | Siegecraft, Masonry | attacks by soldiers beside it ignore the target's cover | weak alone, strong in a plan |
| Armoured Car | Modern | Radio, Steel | keeps one movement after an attack, so it can pull back; low defence | must not be caught |

## Step three: civilizations (4, proposed)

Their dates and deeds need checking against museum or university sources before any text is written, as with the present leaders.

| Leader | People | Exact effect | Own unit | Why it is a choice |
|---|---|---|---|---|
| Moshoeshoe I | Basotho | cities beside a height get +6 defence; +10 cohesion when a war ends in a treaty | Cavalry that crosses hills at 1 movement | settle high and make peace, not war |
| Taytu Betul | Ethiopia | new cities start with population 2; Settlers cost 4 more | Builder with +1 movement | fewer, stronger foundings |
| Sayyida al-Hurra | Tétouan | +2 gold in each coastal city; no bonus inland | Scout that sees one hex further beside water | commits you to the shore |
| Rajaraja I | Chola | +1 food per farm beside water, up to +2 per city | Envoy with +1 movement | farms on the coast, not the best land |

## Step four: the later ages (12, proposed)

National laws come in pairs. A nation holds one of each pair, and changing sides costs the full price again.

| Name | Age | Needs | Exact effect | Why it is a choice |
|---|---|---|---|---|
| Public accounts | Renaissance, tier 7 | Banking, Printing | opens the Open Ledger and the Sealed Treasury | one of the two |
| Factory inspection | Industrial, tier 10 | Public sanitation, Steelmaking | opens the Short Day and the Night Shift | one of the two |
| Recorded sound | Industrial, tier 11 | Electricity, Printing | opens Listening Hall | cohesion late, when it is scarce in war |
| Weather science | Modern, tier 15 | Radio, Astronomy | opens Weather Station | rewards farmland |
| Tidal power | Modern, tier 17 | Electricity, Navigation | opens Tidal Works | rewards the coast |
| Open Ledger (law) | Renaissance | Public accounts | +1 science in every city per two treaties, up to +2 | against the Sealed Treasury |
| Sealed Treasury (law) | Renaissance | Public accounts | +2 gold in every city, trade agreements cost 10 more gold | against the Open Ledger |
| Short Day (law) | Industrial | Factory inspection | +1 cohesion a turn, 1 production less in every city | against the Night Shift |
| Night Shift (law) | Industrial | Factory inspection | +2 production in every city, 1 cohesion less a turn | against the Short Day |
| Listening Hall | Industrial | Recorded sound | cohesion never falls below 40 while its city stands; one per nation | insurance, no yield at all |
| Weather Station | Modern | Weather science | +1 food per farm beside the city, up to +4 | the opposite of the Stockyard |
| Tidal Works | Modern | Tidal power | +2 production per water hex beside the city, up to +8 | industry without hills |

## Three ways through step one
- **Early:** Irrigation, Herding, Stockyard, with Pottery, Weaving and a Night of Lanterns while everyone is still at peace.
- **Middle:** Currency and Writing, Town charters, one charter per city by what it is for, then Mathematics and Metallurgy for a Lens House in the high city.
- **Late:** Steam and Medicine, Canning, Electricity, Cold storage for the large cities. Radio and Steel for Air mail in the ones far away.

Each of the three is played through, with real orders and real turns, in `era-content.test.mjs`.
