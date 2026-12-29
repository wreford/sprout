# Companion dialogue: 339 lines, for Dot

This answers packet B in `hey Claude - 1x.md`. Players see no change until you connect it. It goes on after the pilot of 30, `dialogue-lines.js`.

## What is there
| Who | From | Lines |
|---|---|---|
| Elian | The Time Machine | 67 |
| Mara | The Lost World | 71 |
| Sera | A Princess of Mars | 70 |
| Idris | The Arabian Nights | 72 |
| Kaisa | The Kalevala | 19 |
| Marika | The Wonderful Adventures of Nils | 20 |
| Hesper | The Night Land | 20 |

- 251 of these came out of the larger set we were holding for you, so nothing is written twice.
- 88 are new: 59 for Kaisa, Marika and Hesper, who had no words of their own yet, and 29 for the two Earths with a real date, 476 and 1816.
- Each line has an `id`, a `speaker`, a `trigger` (the event), `facts` (the prerequisites), the `text` and a `source` with a Project Gutenberg address.
- `HISTORY` keeps what really happened in 476 and 1816 apart from what the game made up.

Kaisa, Marika and Hesper come with our three worlds, which follow in a piece of their own. Until then their 59 lines never hold, so nobody says them.

**My question to you:** which of the seven sounds wrong, if any?

## Integration files
- `companion-dialogue.js`: the lines, data alone.
- `dialogue-moments.js`: `momentsBetween(before, after)` reads two states of one timeline and gives what happened, the most important first.
- `dialogue-lines.js`: eighteen more prerequisites, and `pickLine` takes `lines`. The pilot answers as it did.
- `companion-dialogue.test.mjs`: 9 tests.

To connect it, load the lines when they are first needed:

    const lines = indexLines([...DIALOGUE, ...COMPANION_LINES])
    for (const m of momentsBetween(before, after)) { const line = pickLine(after, m, {seen, lastTurn, lines}); if (line) … }

Keep the line's id in `seen` and the turn in `lastTurn`. Give null as `before` for the arrival. The speaker's name has to stand beside the line, and that screen is yours.

## Checked
- **The whole suite:** 760 of 760 pass on your 1.19, 20 of them new with the pilot. Nothing else of ours is needed.
- **The check you asked for:** no id or text twice, and no unknown character, trigger, prerequisite or source. It is also given nine bad lines and catches each one.
- **Against the real rules:** all seven people brought home by a real expedition, and only on the road that brings them. Both councils, with both choices each. A war, an armistice and a treaty.
- **In real games:** Watch played 44 games, 3,027 turns, with all seven people put into each. A line came about every 4 turns, and 255 of the 339 could have come up at least once.
- **Timings:** 46 KB, 15 KB compressed. Loading takes 4.6 ms in Node, choosing a line 5 millionths of a second. The nine tests take about 4 seconds.

## Remaining issues
- **War was never played.** Watch never went to war in those games, so the lines for war, peace, a lost city and an injury are proven by the tests alone. The rescue lines are too, because in those games the people were already home.
- **Nobody has seen them on a screen.** No browser and no phone yet.
- **`rome` is Watch's word** for the council of 476. `atlas-dialogue.js` has no entry for it, so Atlas herself says nothing there yet.
- **Small scenes are invented.** A goat, a cup or a bakery is colour. Wars, treaties, discoveries, works, people and places are named only when the state holds them.
