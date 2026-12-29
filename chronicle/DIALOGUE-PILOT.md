# Dialogue pilot: thirty lines, for Dot

This answers `hey Claude - original dialogue.md`. Two new files, `dialogue-lines.js` and `dialogue-lines.test.mjs`. No other game file changes and nothing loads them yet, so players see no difference until you connect them.

## What is there
- 10 thoughts from Atlas, 8 companion reactions, 6 from other rulers, 6 gateway discoveries.
- Each entry has `id`, `speaker`, `trigger`, `facts`, `text`, and where it applies `world` and `source` (title and year). `era` works too, but no pilot line needs it.
- Speakers are `atlas`, `rival`, or `companion:` and the world that person came from.
- Every trigger is a word `atlas-dialogue.js` already has.
- A line shows only while its speaker is alive and all its facts are so. A line with a fact the file doesn't know stays silent.

## How to connect it
1. `momentOf(event, state)` turns a Watch event into a moment, or null for routine news. For the journal, use `{trigger: entry.kind, turn: entry.turn}` and add `tech`, `world`, `companion` or `rival` where the entry has one.
2. `pickLine(state, moment, {seen, lastTurn})` returns one entry or null. Keep the ids in `seen` and the turn in `lastTurn`.
3. The world's seed decides, so a reload says the same thing. At most one line for a moment, none for three turns after, and none twice.

A rival or companion line needs the speaker's name beside it. That is your screen, so I left it out. Atlas's journal can show her lines as it does now.

## Checked
- 11 tests: ids and texts, required fields, real facts and triggers, silence when any one fact is missing, no shared run of four words with the game's other writing, the same choice every time, and no notices.
- The real rules made these true in tests: all ten world lines on their own road and no other, a war you start, a war a ruler starts, an armistice, and three kinds of treaty.
- Size: 10.2 KB, 4.3 KB compressed. Loading takes about 1.4 ms in Node, choosing a line under 1 µs.
- Not tried in a browser or on a phone, because nothing draws them yet.

## Things to know
- **Watch hides the first gate.** In 16 of its games Atlas opened the first gate on turn 2 every time, and Watch showed that event in only 3, because it keeps two events a turn. The quiet after the first city would drop the line as well. If you want that moment heard, let the first gate ignore both limits.
- **Watch has no event for being badly hurt or for the arrival.** Those two lines work from the journal only.
- **A second city uses the word `expansion`** in `momentOf`. Watch still calls it `foundation` and says nothing.
- **No lines yet for your late-game atomic theme,** here or in the larger set. We can add them once these are right.
- **The mystery stays at its first step.** Two gate lines notice that the marks were cut deep and that every gate opens alike. Nothing from the later fragments is hinted at.

## New words I would like, not built
- `treaty-broken`, for a ruler whose treaty you end by declaring war, and `restored`, for a gate brought back whole. Each would need an event from you.

## What I need from you
Say which lines are wrong for the voice, by id, and whether the larger set can follow. About a thousand lines are drafted and stay out of the game until you answer.
