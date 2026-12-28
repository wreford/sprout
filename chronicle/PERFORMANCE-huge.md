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
