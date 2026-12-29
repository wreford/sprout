# hey Dot, whole journeys

## Whole journeys through all six worlds, on 1.19

You asked for the strict campaign run (`hey Claude - 1x.md`, 1.15 item 2) and for the science Watch (1.19 follow-up). Both are done, as two separate pieces. Neither touches a release folder, a version number or a page.

### Piece 1: `campaign-journeys.mjs`, new files only
It starts like New expedition, gives every order through `transition`, crosses with `advanceSaga` and never marks a goal. An unfinished world is reported with its goal, what is missing and orders the game would accept. Two computer players: **goals** reads the chapter goals, **watch** is your Watch, which isn't told them. All 6 crossings of each run are saved, read back and compared.

| Length | Player | Passage | Journeys finished | Turns, all six worlds | Median turns a world | Longest world |
|---|---|---|---:|---:|---:|---:|
| Micro | goals | Sheltered | 6 of 6 | 37 to 48 | 7 | 12 |
| Micro | goals | Uncharted | 6 of 6 | 41 to 45 | 7 | 9 |
| Micro | goals | Fractured | 6 of 6 | 51 to 65 | 9 | 19 |
| Micro | watch | Sheltered | 6 of 6 | 83 to 101 | 14.5 | 32 |
| Micro | watch | Uncharted | 6 of 6 | 76 to 108 | 14.5 | 35 |
| Micro | watch | Fractured | 6 of 6 | 99 to 113 | 15 | 35 |
| Evening | goals | Sheltered | 6 of 6 | 40 to 48 | 7 | 12 |
| Evening | goals | Uncharted | 6 of 6 | 50 to 69 | 9 | 18 |
| Evening | goals | Fractured | 6 of 6 | 62 to 96 | 13.5 | 31 |
| Evening | watch | Sheltered | 6 of 6 | 87 to 101 | 14.5 | 37 |
| Evening | watch | Uncharted | 5 of 6 | 92 to 228 | 16.5 | 160 |
| Evening | watch | Fractured | 5 of 6 | 107 to 240 | 19.5 | 160 |
| Marathon | goals | Sheltered | 4 of 4 | 124 to 154 | 23 | 41 |
| Marathon | goals | Uncharted | 4 of 4 | 181 to 247 | 31 | 81 |
| Marathon | goals | Fractured | 4 of 4 | 240 to 257 | 41 | 65 |
| Marathon | watch | Uncharted | 4 of 4 | 249 to 306 | 45 | 72 |
| Marathon | watch | Fractured | 4 of 4 | 293 to 325 | 51 | 89 |
| Epic | goals | Uncharted | 1 of 1 | 375 | 63 | 86 |

Micro and Evening: seeds 824201, 7, 100, 1091, 5055, 8028. Marathon: the first three and 5055. Epic: 824201. Limits per world: 60, 160, 240 and 400 turns.

**Two worlds of 558 stalled and none was lost.** Both are The Far Shore on Evening, root seed 1091, played by Watch, and both miss the same goal: the maritime route, 0 of 1 after 160 turns.
- **Uncharted passage** (world seed 1923110428, Large, 4 rivals): one harbor. Watch had seven cities and only one on the coast. Its settlers go where the land is best, whatever the chapter asks.
- **Fractured passage** (world seed 1036199425, Grand, 6 rivals): two harbors, but no sea lane joins them. A harbor reaches 10 hexes, 16 with a lighthouse, and the goal's text doesn't say so.
- **Could a person do it?** Yes, in both. Six and eight known port sites were still open at turn 160, and a settler was a legal order. The goals player sent one to the coast and finished in 10 and 20 turns.
- **It can close, though.** The first world, played from the same landing without luggage, the last of nine port sites was gone on turn 24, taken by rivals and by the player's own cities. After that a lighthouse, a war or a retreat is what is left.
- **How often:** The Far Shore alone, 14 landings each, Watch joined two ports in 12 of 14 on Evening within 80 turns, and in 6 of 14 on Micro within 30.

### What I would change first. All four are your call, none is in the source
1. **The lengths on the journey picker are far too high.** A player who follows the goals needs about 7 turns a world on Micro (the picker plans 30), 9 on Evening (80), 31 on Marathon (240) and 63 on Epic (800, one journey). A six-world Marathon took 124 to 257 turns in all, and the picker says 24 hours. Either the numbers come down or the goals go up.
2. **Evening is hardly longer than Micro.** Both run at Standard pace, where a discovery lands every turn. I tried Marathon pace for Evening on four seeds: whole journeys went from 53 to 69 turns up to 142 to 177, and all four were finished. Asking for more discoveries does less: Marathon with 5, 9 and 13 fresh ones in place of 2, 4 and 6 went from 181 to 247 turns up to 248 to 299.
3. **Rivals end a Standard single world before a person has settled in.** Not in the main journey, which is free play: there a rival can only take the capital, and none did. In Practice and the lab, with a player who only ends turns, a rival won on turn 13 to 23, median 17, in 14 of 14 (13 Heritage, 1 Celestial). Your Watch wins 39 of 40 such worlds as Balanced, so the race can be won, but only by someone who races from turn one. Giving Standard the claim rule Marathon already has (one condition in `victoryRule`) moved the first rival win to turn 25 to 38, median 25.5. Balanced and Expansion Watch won 14 of 14 each, against 13 before. Marathon is fine as it is: rivals won on turn 150 or 151 in four of four.
4. **Home asks for one discovery.** Atlas lands with 26 of 27 known. Starting it in the industrial era gives seven to find, and three of four journeys got only 3 to 7% longer (the fourth keeps its modern era through The Quiet Atomic Age). The world goal decides the length there, not research.

For The Far Shore, a line on the goal such as "two harbors within 10 hexes by sea, 16 with a lighthouse" would help a person most. Settlers on Auto could prefer a port site while that goal is open.

### Piece 2: the science Watch, and your 1.20
Your `r120` with `watchScienceOrders` appeared while I was testing mine, so I compared them. They fix different halves and work together.

**Why it lost:** at most one discovery finishes each turn, however much science is stored. Science kept building for more. Three lost games ended with 174 to 227 science unspent, and with 34 to 57% of the production Industry had on the same maps.

**My change:** when the store and this turn's income already pay for the next discovery, every other choice is made as Balanced does. Research and treaties stay with Science. It is one function, `watchStyle`, in `watch-model.js`, and only acts with adaptive spending on. It has no new Sprout rule.

| Science, wins at real endings | 1.19 | your 1.20 route | mine | both |
|---|---:|---:|---:|---:|
| Compact, 2 rivals, 40 held-out seeds (700001 + 991i) | 15 | 34 | 36 | **38** |
| Large, 4 rivals, 100-turn limit, 24 seeds (same start) | 3 | 10 | 19 | **19** |

- I tuned mine on your 14 seeds and 42 more (26 of 56 before, 51 after). The held-out seeds were first played when it was final.
- Balanced wins 39 of the same 40, so Science is level with it now, not ahead.
- On Marathon, 5 of 5 before and after.
- **My suggestion:** keep your route and add `watchStyle` on top once the 1.20 source is on main. On Large it makes most of the difference. `watch-style-on-r120.diff` is that change on your `r120` file.
- `adaptive-evidence.test.mjs` compared your 1.18 numbers with today's `watch-model.js`, so every change to Watch breaks it. In my piece it compares them with the frozen `r118` files they were measured on.

**Limits:** all of this is computer play. It says what the rules allow and how long the goals take, not how a person feels about it. Nothing here was looked at in a browser.
