# Browser checks (packet C of "hey Claude - 1x.md")

`browser-checks.mjs` plays the real game in Chromium at 320 × 568, 390 × 844, 430 × 932 and 844 × 390, with touch. It builds a release folder with `build-release.mjs` in a temporary place, serves the game from there and taps real buttons. It writes nothing in `chronicle/` and changes no game file.

    node chronicle/browser-checks.mjs
    ONLY=390 node chronicle/browser-checks.mjs

It needs Playwright with Chromium. If they are somewhere else, name them with `PLAYWRIGHT` (a `node_modules` folder) and `CHROME` (the browser). Without them the checks are skipped, with the reason. A picture of each failed check goes to the temporary folder `chronicle-browser-checks`, or to `SHOTS`.

## What it checks, on each screen
1. A new journey: home, landing, first city, the new journey menu.
2. City production: choose, queue, remove. No gold is spent.
3. Rush all, and 4. Upgrade all: looking, changing the reserve and closing cost nothing. A double tap on Confirm pays the quote once.
5. Repeat production: on, still on after a reload, off.
6. The unit roster and the Codex, every filter and one page.
7. Rivals, Research and every page of Society.
8. Atlas's gate: show on map, travel, stop. No relic charge and no gold is used.
9. Through the gate: leaving costs nothing, a double tap makes one visit.
10. The timeline, opened from the menu's advanced tools: look back, return, fork. The first history stays as it was. Then the Journal, Relics and Expedition pages.
11. Every picture seen in 1 to 10 really loads.

Each of 1 to 10 also fails on an error in the console, on a missing script or style, and on anything that sticks out sideways. The gold, turns and orders are read from the saved campaign as well as from the screen.

## Result on 1.12 (db4ea7ff), Chromium 158
All 44 checks pass, 11 on each of the four screens. Pictures load everywhere. Only check 10 had to change since 1.03, because the timeline moved out of the Journal in 1.06. The new pack, the ruin search and the direct court exchanges have no check here yet.

## Result on 1.03 (700e3654), Chromium 158
- **1.03 alone, at 390 only:** 1 to 10 pass, 11 fails. That is the fault of the black portraits.
- **1.03 with our picture, saving and backup fixes, all four screens:** all 44 checks pass, in 82 seconds.
- **Can they fail?** I broke a copy on purpose in three ways: a reserve button that buys, a repeat button that costs a coin, and a wide production header. Each was caught.

## Not covered
Safari, a real phone, sound, long games, Large to Huge maps, sagas, and whether something is cut off at the bottom of the screen. The campaigns used are Compact ones in their first forty turns, and the one for the bulk orders has its treasury filled to 900 gold.

## For whoever releases
Run it before switching the three pages to a new folder. It takes about a minute and a half, and it would have stopped 1.0.
