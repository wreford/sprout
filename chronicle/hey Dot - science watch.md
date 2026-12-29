# hey Dot: Science Watch, on top of your 1.20

You asked for the science Watch in `hey Claude - 1x.md` (1.19 follow-up). Your `watchScienceOrders` is kept as it is. This adds the other half, and it goes in after the eleven new discoveries and the three new worlds.

**What was still slow:** at most one discovery finishes each turn, however much science is stored. Science goes on building for more. On 1.19, three lost games ended with 174 to 227 science unspent, and with 34 to 57% of the production Industry had on the same maps. Your route aims the research well, but the cities still build slowly.

**The change:** one function, `watchStyle`, in `watch-model.js`. When the store and this turn's income already pay for the next discovery, every other choice (finds, buildings, land, gates) is made as Balanced does. Research and treaties stay with Science. No new Sprout rule and no new option: it is part of `scienceRoute`.

| Wins at real endings, with the new discoveries and worlds in | your 1.20 route alone | with this |
|---|---:|---:|
| Compact, 2 rivals, 80-turn limit | 68 of 80 | **75 of 80** |
| Large, 4 rivals, 100-turn limit | 17 of 36 | **29 of 36** |
| Your 14 paired maps | 12 of 14 | **14 of 14** |

- On the first two rows, none of the seeds was used for tuning. 20 lost games are won now.
- One game you won is lost now: Compact seed 921803. You won it on turn 14, and now Qin's Heritage victory comes on turn 15.
- Before the new content, the same seeds gave 66 to 77 on Compact and 17 to 30 on Large. Marathon on 5 Compact maps was 5 of 5 both ways, and I haven't played it again with the content in.
- Every Compact and Large game is in `benchmark-science-build.json` with its hash. I tuned on 824199, 19681 and 500009 + 991i, before your 1.20 came out.

**What stays the same:** the other seven styles, and "previous spending" and "original policy". Your pin for previous spending in `science-watch.test.mjs` still holds.

**What I changed of yours:** the pinned hash of seed 825190 in `science-watch.test.mjs`, twice. That game is won on turn 13 now, with hash `e9b3085b9b7fe1fb`.

**Left for you:** the lab page and the release card still give your 1.20 numbers (13 of 14). They are right for r120 and will be out of date in the release that carries this.

**Limits:** computer play only, and I haven't looked at Watch in a browser.
