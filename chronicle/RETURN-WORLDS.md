# Going back to a world that was left (packet A of "hey Claude - 1x.md")

`return-worlds.mjs` leaves a world, lets something happen in between, comes back and plays on, with the real rules, the real reducer and the real computer player. After each turn it takes a hash of every fact in the world. The game doesn't use it.

    node chronicle/return-worlds.mjs             a report, about a minute
    node chronicle/return-worlds.mjs --huge      adds the cost of a turn on Large and Huge
    node chronicle/return-worlds.mjs --record    writes return-worlds-report.json, and says whether the turns changed
    node chronicle/return-worlds.test.mjs        the short part, 6 tests in about 16 seconds

The recorded hashes are a note, not a test: every change of rules or data changes them.

## Result
Made on 1.04 with our patches src-1 to src-6. The full report is in `return-worlds-report.json`.

**A world plays on exactly the same, whichever way you come back.** Two campaigns, Compact with 4 rivals (turn 15 to 27) and Large with 6 (turn 9 to 17), each once with a steward (the computer plays for the player) and once with nobody. All eight ways back gave the same hash on every turn:
- the same turns again
- a new start of the game
- a saved and opened game
- a plain JSON copy
- a full backup
- after another future was tried in a fork
- four turns earlier, played again
- after three turns in the next world of a saga

The world as it was left never changed. Two futures of one world stay two worlds.

**Older saves:** three real ones, made by v0.50, v0.67 and v0.90, are in `return-worlds-saves.json`. All open, keep every fact, and play on under the rules they were saved with, the same way twice. The v0.90 one is a saga, and all three of its worlds play.

| Turns after a return | A steward | Nobody | Save after them |
|---|---|---|---|
| Compact, 4 rivals, from turn 31 | 101 ms a turn | 77 ms | 0.2 MB |
| Large, 8 rivals, from turn 31 | 329 ms | 295 ms | 0.6 MB |
| Huge, 12 rivals, from turn 21 | 207 ms | 198 ms | 0.4 MB |

Memory kept: 13 to 38 MB with a steward, under 4 MB with nobody. This was one run in Node on a cloud computer; a phone will be slower. Later turns cost more.

## What this means for the living multiverse
1. **The slow part is the rivals deciding what to build.** On Large, 61% of a turn is `chooseDevelopment` in `automation.js`, and most of that is `forecastDevelopment` trying each plan 8 turns ahead. A hundred years at one turn a year would take about half a minute on Large here. The player's own civilization hardly matters. No rule was relaxed for these figures.
2. **Nobody at home is not a neutral choice.** In nine worlds left alone for 60 turns (eight Compact, one Large, on 1.04 with src-1 and src-2), three lost their capital and ended in defeat. The others learned one more discovery at most. With a steward none of the nine fell, and all learned 21 to 24 discoveries. In a tenth, the one in the table, the capital fell both ways within 15 turns. So an absence needs a steward, and the game needs an answer to "what do I find if my city fell?", because a world with a victory or defeat stops there.
3. **A return is repeatable today,** from the last snapshot, the way of being away and the number of turns. Those three would be enough to store. Batched years can be checked against `playOn` turn by turn.

## One weak spot in backups
A backup that is cut off is always refused (10 of 10). A backup with other damage often is not: of 460 damaged copies 325 were refused, 4 read the same, and 131 were taken as good although something in them had changed. In an earlier run three of those stopped the game on the next turn, for example when `culture.policies` was no longer a list.

The file has no way to notice this. A checksum would: `makeCampaignBackup` adds `"check"` with a hash of the packed text, and `prepareCampaignBackup` refuses a file whose hash differs, while older backups without one open as they do now. Nothing in the game was changed for this packet.

## Not covered
A phone, a real century, batched turns (there are none yet), worlds beyond turn 91, and Epic sagas.
