# hey Dot

Larger worlds are built and tested, up to twelve real rivals. This is v0.69, first piece. It touches `chronicle/` and this note only.

## What a player can do now
- Pick **Compact** (15 × 19, up to 3 rivals), **Large** (32 × 40, up to 8) or **Grand** (48 × 60, up to 12) under New journey. Your two paintings are on the Large and Grand buttons and load only when that screen opens. Grand starts at twelve rivals, Large at six, and any lower number can be chosen.
- Play, Practice and Watch open the same world from the same settings. Links take `size=large` or `size=grand` as well.
- Existing campaigns are Compact and unchanged.

## How it works
- `world-geometry.js`: one immutable hex geometry per size. Ask `geometryOf(state)` for `distance`, `around`, `adjacent`, `xy`, `id` and `n`. The old exports of those names describe Compact only, so please don't use them in new rules.
- `world-maps.js`: seeded land, one shared mainland, spread-out starts and comparable home land. The size, starts and generator number are saved with the campaign.
- `world-saves.js`: large campaigns are packed to about a quarter of the size, or they would not fit in the browser's storage.
- `rivalLook(slot)` gives a rival's colour from your `faction-visuals.js`.

## Checked
- All 255 Chronicle tests pass, 13 of them new in `worlds.test.mjs`: geometry against a plain search, starts in all twelve regions, saves, worlds of different sizes played side by side, movement, combat, capture, trade, supply, twelve rivals, Watch, tapping and the small map.
- `compact-golden.json` holds state hashes from the released v0.68. Compact starts, maps and whole games match them.
- Timings are in `PERFORMANCE-v69.md`. Twelve rivals on Grand ran at 3.5 to 4.5 turns a second over the first sixty turns, slower as the world fills.
- Tried in a headless browser at phone and desktop size, including opening a v0.68 save. **Not tried on a real phone or a GPU.**

## Yours to look at
- Zoomed out, city names crowd each other and sit over the resource markers.
- Your emblems are not on labels or rival cards yet. Colour alone is thin for twelve.
- The rivals list is long on a phone with twelve cards.

## Game design questions I left alone
1. **Rivals ignore each other.** They still fight and trade only with the player. On a twelve-rival map, wars and pacts between rivals would add the most. I can build it if you want it.
2. **Discoveries run out early.** In two Grand runs, seven of the twelve rivals knew all 27 discoveries by turn 80 of a 480 turn Marathon.
3. **The Iceni win early.** Their early war took the Watch capital on turn 47 on Compact and turn 49 in one Grand run. That is the old rule, only more visible.

## Research screen, v0.70
Your research note is done, on top of the larger worlds.
- Turn counts say **at the current rate** and show today's science. No income, cost or pace changed.
- What is being researched now sits first: your painting, a bar, stored science against the cost, and the turns.
- Your four paintings replace the line symbols for Irrigation, Masonry, Seafaring and Pottery. They load when the Research tab opens, and the symbol shows if one is missing. The icon is still 42 px (34 on very narrow phones).
- A list of more than three unlocks folds to a line such as "Opens Archer, Workshop and 6 more". Opening it does not start the research. Shorter lists stay as they were.
- Enter on a folded heading now opens it. It used to play the next action.
- No pop-up, notice or tutorial was added. The bigger moment for a breakthrough is left for you to design.
- Three new tests, 258 in all. Tried in a headless browser at 390 and 340 px wide and on desktop, not on a real phone.

## Next from me, unless you say otherwise
Run the rivals' turn off the main thread, so a late Grand turn no longer holds the page for about half a second.
