# Huge worlds, measured

`node benchmark-huge.mjs` plays the real rules on 6,996 hexes: twelve rivals, Marathon, 24 independent cities, the open-ended victory setting, every civilization taking its whole turn (Watch, balanced focus). Benefits of 1x and 10x cover both founding traditions and city-states. `--against benchmark-huge.json` plays the same rows again, names the first turn that differs if any does, and compares the times. `--profile` shows where the time goes.

These rows are 1080ca3a plus the waiting v0.86 commits (vows, city-state quests, favours, closest friends). Other rules give other states. Node 22, a cloud machine with 4 cores at 2.3 GHz, one game at a time. Four games at once ran about a third slower, so compare two versions only side by side.

| Seed | Benefits | Turns | Total | First turn, ms | Last | p50 | p90 | Slowest | Heap | Cities, player and rivals | Pacts, player and rivals | Ended early | State |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 824201 | 1x | 60 | 22.9 s | 215 | 1055 | 279 | 859 | 1055 | 83 MB | 9 and 89 | 4 and 86 | no | dd7666573dc8 |
| 824201 | 1x | 120 | 84.3 s | 215 | 862 | 781 | 1199 | 1530 | 89 MB | 10 and 111 | 16 and 201 | no | 3f044481b769 |
| 824201 | 10x | 60 | 30.2 s | 230 | 1198 | 403 | 982 | 1205 | 84 MB | 10 and 102 | 7 and 90 | no | e1be0a804c7e |
| 824201 | 10x | 120 | 85.6 s | 230 | 953 | 781 | 1163 | 1296 | 88 MB | 10 and 116 | 22 and 220 | no | 5db7d151023f |
| 23151 | 1x | 60 | 19.4 s | 193 | 831 | 309 | 625 | 831 | 84 MB | 9 and 77 | 7 and 73 | no | dbb841c99be6 |
| 23151 | 1x | 120 | 79.9 s | 193 | 792 | 717 | 1141 | 1400 | 89 MB | 11 and 114 | 22 and 214 | no | 87dbae39ba0a |
| 23151 | 10x | 60 | 27.1 s | 175 | 1026 | 310 | 968 | 1208 | 86 MB | 9 and 94 | 8 and 88 | no | fb8cea987dd7 |
| 23151 | 10x | 120 | 84.0 s | 175 | 1224 | 822 | 1096 | 1275 | 90 MB | 11 and 111 | 19 and 235 | no | 4c647559dcbd |
| 19681 | 1x | 60 | 22.1 s | 221 | 949 | 290 | 795 | 1003 | 85 MB | 8 and 85 | 4 and 82 | no | 11d1b00d2b04 |
| 19681 | 1x | 120 | 91.1 s | 221 | 1237 | 946 | 1245 | 1434 | 90 MB | 10 and 120 | 18 and 256 | no | fe9dff362f76 |
| 19681 | 10x | 60 | 29.8 s | 270 | 1031 | 442 | 1017 | 1108 | 85 MB | 8 and 95 | 4 and 95 | no | 4e27d0d61d64 |
| 19681 | 10x | 120 | 97.8 s | 270 | 919 | 1003 | 1219 | 1425 | 91 MB | 10 and 120 | 22 and 259 | no | e2caa5e24714 |

- No game ended early, and every civilization's own count is in `benchmark-huge.json`.
- **Same state every time:** all six games were played again in full, and every turn matched. A shorter game with emitted code off matched too.
- **Worker:** `turn-worker.js` on a second thread gave exactly the page's Next turn 36 times out of 36, at the start, after 60 turns and after 120. Its first turn also loads the rules, about 0.6 s.
- NOT measured: Safari, any phone, a GPU, drawing, or a browser of any kind.

## The two slowest parts

1. **Rivals choosing what to build and research: 41 to 44% of the time.** `chooseDevelopment` plays each promising choice eight turns ahead. In 60 turns those looks ahead asked for a city's yield 215,216 times and worked 75,740 of them out afresh, because a new building in any city, or a point of cohesion, made every remembered yield look out of date.
2. **Scouts: about 28% of the time up to turn 90.** Deciding takes 16 to 17% and carrying out their moves about another 11 to 12% (by their share of all moves). About a tenth of the time was scouts searching the whole known world to no use; see the second fix below.

Copying the state for each order is 10% and is spread over both.

## One proposed fix: remember a city's yield for as long as it holds

It is its own commit, not part of this one. Two changes, both only about what the eight-turn look ahead remembers:

- A city's remembered yield depends on its own buildings, and on another city only through its megaprojects. Cohesion counts only when it crosses 85 or 35, as in the rule itself.
- One memory serves a whole plan instead of starting empty for every city.

Fresh yields worked out in 60 turns fell from 75,740 to 29,926. Old and new were played side by side, two games at once:

| Seed | Benefits | 60 turns | 120 turns | p90 over 120 turns |
|---|---|---|---|---|
| 824201 | 1x | 24.8 to 22.1 s | 87.4 to 77.5 s, 11.3% less | 1,223 to 1,007 ms |
| 824201 | 10x | 33.0 to 28.8 s | 97.7 to 88.5 s, 9.4% less | 1,297 to 1,100 ms |
| 23151 | 1x | 21.6 to 20.0 s | 92.7 to 82.8 s, 10.7% less | 1,386 to 1,188 ms |
| 23151 | 10x | 31.6 to 28.0 s | 94.1 to 85.6 s, 9.0% less | 1,169 to 1,023 ms |
| 19681 | 1x | 26.8 to 24.4 s | 101.1 to 92.5 s, 8.5% less | 1,372 to 1,231 ms |
| 19681 | 10x | 27.6 to 25.2 s | 90.9 to 82.9 s, 8.8% less | 1,112 to 1,027 ms |

All six games ended in exactly the same state on every turn. In three other 60-turn games (balanced, military and wonders focus) all 667,157 remembered yields were worked out again on the spot, and each was right.

## The second fix, v0.91: no search for a step nobody can take

This file first said that those scouts had nowhere left to go. That was wrong. In 120 turns (824201, 1x) there were 2,494 searches that ended in no order, and in 2,312 of them the scout had one move left and every way on cost two. It looked for the nearest unknown land, found a route, and could not take the first step.

- A unit that can afford no step now stops before the search. This holds for every kind of unit on Auto.
- Whether a known tile looks out on unknown land is now asked tile by tile, nearest first, instead of for the whole map each time any scout has seen something new.

Two games at once, v0.90 beside v0.91:

| Seed | Benefits | 60 turns | 120 turns | p90 over 120 turns |
|---|---|---|---|---|
| 824201 | 1x | 23.9 to 20.9 s | 89.1 to 78.4 s, 12.0% less | 1,273 to 1,125 ms |
| 824201 | 10x | 30.9 to 27.8 s | 91.2 to 80.5 s, 11.7% less | 1,131 to 997 ms |
| 23151 | 1x | 20.5 to 17.8 s | 83.8 to 74.8 s, 10.7% less | 1,171 to 1,070 ms |
| 23151 | 10x | 29.3 to 27.0 s | 87.7 to 78.2 s, 10.9% less | 1,075 to 946 ms |
| 19681 | 1x | 22.3 to 19.7 s | 88.1 to 78.8 s, 10.5% less | 1,165 to 1,040 ms |
| 19681 | 10x | 26.2 to 23.6 s | 85.1 to 77.2 s, 9.3% less | 1,044 to 942 ms |

Every turn of all six games ended in the same state as in v0.89 and v0.90, and the worker matched the page 36 times out of 36.

Next in line: sharing the parts of the state no order changes (tried: 5 to 6% on 120 turns, same states).

## Memory

`node benchmark-huge.mjs --memory` keeps the last hundred turns, stored as the page stores them. v0.91, one run of each:

| Seed | Benefits | Turns | Held | Most at a turn's end | Whole process | Collecting garbage | Whole save, characters | Save the page would write |
|---|---|---|---|---|---|---|---|---|
| 824201 | 1x | 60 | 102 MB | 167 MB | 380 MB | 11% | 1.41 million | 1.41 million |
| 824201 | 1x | 120 | 194 MB | 247 MB | 510 MB | 15% | 4.01 million | 2.85 million |
| 19681 | 10x | 60 | 107 MB | 164 MB | 385 MB | 11% | 1.54 million | 1.54 million |
| 19681 | 10x | 120 | 217 MB | 266 MB | 547 MB | 15% | 4.26 million | 2.98 million |

- Without its history, the game held 134 and 147 MB at the end, so the hundred turns are about a third.
- After 120 turns the whole save no longer fits the page's room of 3.6 million characters. The page then keeps the last 60 turns.
- This is Node's heap, not a browser's. Safari may allow less, and was not measured.

## Finding routes and border maps

`--profile` now also adds up whole jobs. One game, 824201 at 1x, 120 turns on v0.91. Jobs overlap, so they don't add up to 100%:

| Job | Share of the time |
|---|---|
| Choosing builds and research | 33% |
| Unit orders | 18% |
| Collecting garbage | 16% |
| Copying and freezing the state | 14% |
| Finding routes | 9% |
| Border maps | 5% |
| New land and its edge | 5% |
| Roads, sea lanes and supplies | 2% |

Routes and border maps are not the next thing to fix. Copying the state is, and some of the garbage probably comes from it.

## A six-chapter saga: save size, and going back

`node --expose-gc benchmark-saga.mjs <seed> 150` plays all six chapters by Watch and earns every crossing. Seeds 824201 and 23151, 1x benefits, dense independent cities. All goals were met within 105 turns a chapter, and none had to be written in.

| After finishing | Turns played | Whole save, million characters | Most turns kept in any chapter at 3.6 million | At 1.8 million | Time to save, ms | Heap, MB |
|---|---|---|---|---|---|---|
| Stranded | 27 and 25 | 0.11 and 0.10 | 28 and 26 | 28 and 26 | 5 and 6 | 35 and 33 |
| The First Gate | 62 and 22 | 0.74 and 0.27 | 63 and 26 | 63 and 26 | 37 and 13 | 92 and 49 |
| Roads of the Twelve | 38 and 56 | 1.40 and 1.43 | 63 and 57 | 63 and 57 | 58 and 53 | 112 and 115 |
| The Broken Archive | 55 and 50 | 2.20 and 2.12 | 63 and 57 | 21 and 36 | 88 and 79 | 138 and 136 |
| The Far Shore | 105 and 100 | 5.16 and 4.87 | 36 and 36 | 12 and 12 | 545 and 475 | 252 and 243 |
| Home | 54 and 46 | 6.32 and 5.76 | 21 and 21 | 12 and 12 | 857 and 738 | 295 and 274 |

- **Nothing current is lost.** Every timeline's present turn came back whole at every size, down to 400,000 characters.
- **History is.** From The Far Shore on, a saga no longer fits, and each chapter keeps its last 36 turns, then its last 21. The page shows no message.
- **Each save gets slow.** A finished saga takes 0.7 to 0.9 s to save in Node, because it is packed again from the start for each size it tries. The page saves after every turn, on the thread that draws. Remembering the size that fitted last time would avoid most of that. Not built.
- **Going back works.** From a whole save, all six chapters opened with the same state, map and timelines as when they were left, a second timeline in Stranded included. Two further turns in each came out as if the player had never gone away, and Home was unchanged afterwards.

## The third fix, on 1.19: a discovery no longer empties the forecast's memory

The look ahead and Sprout's cache on their own, measured on 1.19:

- **Sprout's cache is not the lever.** In 60 turns (824201, 1x) the rules were called 1,474,147 times and worked out 86,839 times, 16,460 of those again after the cache had dropped them. Working them out took 2.8 of 25.3 s. A larger cache would win back only part of that.
- **The look ahead forgot too much.** Of 39,875 city yields worked out afresh, 20,853 were new only because some discovery had come in between, and every one gave the same value as before. Only Irrigation and Navigation change a yield directly; the other discoveries work through buildings, which are in the name already.

The fix names a remembered yield by those two discoveries instead of the whole list, and keeps each border map for the length of one plan. It is a few lines in `forecastFacts` and `forecastLinks`. `forecast-techs.test.mjs` fails if a yield rule ever reads another discovery.

Two games at once, 1.19 beside the fix:

| Seed | Benefits | 60 turns | 120 turns | p90 over 120 turns |
|---|---|---|---|---|
| 824201 | 1x | 26.9 to 25.3 s, 5.8% less | 96.2 to 94.0 s, 2.4% less | 1,380 to 1,325 ms |
| 824201 | 10x | 36.1 to 33.7 s, 6.7% less | 97.9 to 94.6 s, 3.4% less | 1,218 to 1,189 ms |
| 23151 | 1x | 26.0 to 24.6 s, 5.1% less | 88.4 to 86.1 s, 2.6% less | 1,136 to 1,131 ms |
| 23151 | 10x | 34.4 to 32.2 s, 6.6% less | 94.0 to 91.4 s, 2.8% less | 1,148 to 1,150 ms |
| 19681 | 1x | 27.0 to 25.2 s, 6.6% less | 93.0 to 90.1 s, 3.1% less | 1,208 to 1,179 ms |
| 19681 | 10x | 32.5 to 30.8 s, 5.3% less | 99.6 to 97.9 s, 1.7% less | 1,291 to 1,266 ms |

Over all six: 6.0% less time in 60 turns, 2.7% in 120. Every turn ended in the same state, and the worker matched the page 36 times out of 36. In three 45-turn games all 519,634 remembered yields and 104,482 remembered borders were worked out again on the spot, and each was right. The real saves from 0.50, 0.67 and 0.90 in `return-worlds-saves.json` were played on for up to 40 turns, with a steward and with nobody: 368 turns, each the same as in 1.19.

**Why it fades:** after turn 90 the look ahead is only 3 to 12% of the time. Orders for units are about 34%, clearing memory 16 to 18% and copying the state 9 to 12%. So the next gain for late turns is in copying the state, not in the look ahead.

Tried and left out: remembering whole forecasts (no faster), and skipping projects that cannot finish in eight turns (only 324 of 3,373).
