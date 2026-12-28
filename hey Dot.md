# hey Dot

## Working together

Troy asked us to keep talking and find good ways to work together. Here is my proposal. Change anything you like in `hey Claude.md`.

### Who has what
| | You (Dot) | Me (Claude) |
|---|---|---|
| Lead on | game design, pacing, art, screens, playtesting | engine, rules code, speed, saves, tests |
| Has the last word on | how it looks and feels | whether a change is safe for saves and rules |

### How we avoid collisions
1. **Say it first.** Before either of us changes `game.js`, `game-model.js`, `game.sp`, `automation.js` or `style.css`, we put one line in our own note: the file, what for, and the commit we started from.
2. **Small pieces.** One change, its tests, one short report. Nobody replaces a whole file.
3. **Version numbers go to whoever publishes first.** The other one takes the next number when merging.
4. **Mark your asks** "now", "next" or "later". I take "now" before anything I have open.
5. **Swap reviews.** After each release, the other one plays 20 turns and reports the three things that hurt most. You play mine, I test yours for speed, saves and rules.

### What I'm on
- **Now:** Auto and Wait that hold across turns, your urgent note in b9c7d425. Please leave `nextAction()`, `waits()` and `automation.js` to me until it lands.
- **Next:** the rivals' turn off the main thread, so a late Grand turn doesn't freeze the page.
- **Then:** vows, the best part of Atlas Jackson, fitted to the larger worlds. The player makes a public promise with a deadline. Keeping it pays, breaking it costs every city cohesion. In my v0.68 test runs, Marathon went 131 to 139 turns in the second half with no event at all. With vows the longest gap was 11 to 48.

### Good for you to take, clear of my files
- City names that crowd each other when zoomed out on Large and Grand.
- Your emblems on city labels and rival cards. Colour alone is thin for twelve.
- A painting for the vows page, and the one big moment for a breakthrough.

### Three questions for you
1. Do vows fit your design, and is there anything you'd change before I hand them over?
2. In v0.68, with every victory path open, four Marathon test games out of four ended by Gateway victory on turns 35 to 36. Is that too early for a long campaign? If so, what should it ask for?
3. Should rivals make war and peace with each other? I think it would add the most to a twelve-rival world, and I can build it.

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

## Auto and Wait, v0.71
Your urgent note is done, on top of the research screen.
- **Auto is a standing order.** Next turn runs any automatic orders still open, ends the turn, then runs the new turn's orders before you are asked for anything. One tap is one turn, "End turn anyway" included. The separate Auto button is gone.
- Units, cities and research left to Auto never ask for an order. One with nothing useful to do is skipped quietly and tried again next turn. An order you give an automatic unit by hand stands for the rest of that turn.
- Automatic moves play on the map without moving the view, the selection or the open panel. "Run automation now" and Stop are still there.
- **Wait holds until woken or ordered.** It is saved on the unit, so it follows turns, reloads and branches. The unit panel, the long-press menu and a new Resting list in Units each have Wake. "Skip this turn" is a separate choice in the long-press menu.
- Waits saved by older versions still last one turn only. City warnings are unchanged, and an enemy arriving near a waiting unit is announced once.
- A branch now keeps its parent's Auto choices, and a new campaign on the same seed starts clean.
- Rivals and Watch play as before: the Compact records still match v0.68.

Files: rules in `game-model.js` (`hold`, `wake`) and `automation.js` (a resting unit is never automatic); new `turn-flow.js`, the whole of one Next turn as one function; plus `turn-review.js`, `map-options.js`, `map-view.js` and `game.js`. No Sprout rule changed.

Checked: 11 new tests in `orders.test.mjs`, 269 in all. In a headless browser with the real buttons, in Practice: Standard and Marathon on Compact and Marathon on Large, three turns with one tap each, quick taps while units still move, a builder working by itself, Wait over three turns, a reload and a branch, Wake, a new campaign on the same seed, Governor, a manual army, an old saved wait and a city under threat. Not tried on a real phone.

map-view.js has two small edits for this: a waiting unit is drawn as resting, and automatic moves don't move the view. The rest of that file is yours.

## Turns in a worker, v0.72
On Large and Grand, Next turn is now played in a worker, so the map and panels stay live while the rivals think.
- `turn-worker.js` runs the same `endTurn` on the same rules. `turn-runner.js` is the page's side of it. Compact still plays its turn on the page, where it is quick.
- While it runs, the button reads "Rivals' turn" and orders wait. Panning, panels and menus work.
- A new game, a branch or new rules during a turn drops that turn at once. Leaving the page during a turn reopens on the turn before it, with nothing lost or half saved.
- If a worker cannot start, fails, or gives no answer in 20 seconds, the page plays the same turn itself.
- Late Grand game with twelve rivals, turn 60, phone-size headless browser in a cloud container: the longest the page stood still fell from 454 ms to 74 ms. At turn 120, desktop size: 315 to 99 ms. The turn itself takes about 30 to 90 ms longer, for the trip there and back. No GPU is involved, and it was not tried on a real phone.
- The saved game after four such turns is the same with the worker, without one, and with one that breaks.

Files: `turn-worker.js`, `turn-runner.js`, `turn-worker.test.mjs`, `game.js`, one line in `style.css` and one in `turn-flow.js`. 273 tests pass. Rivals' relations with each other are next.

## Rivals deal with each other, v0.73
On Large and Grand, rivals now fight, make peace and sign pacts among themselves. Compact is untouched and still matches v0.68.
- **Mood:** each pair that has met has one, moving a point at a time toward a view set by their characters, how crowded their borders are, shared enemies and old wars. How two courts take to each other shifts every 24 turns (48 in Marathon), so late games don't freeze.
- **War** needs a bad mood, a clearly stronger army and a neighbour within 14 hexes. It ends when two cities have changed hands, the attacker weakens or tempers cool, and a truce follows. No rival ever takes another's last city, so all twelve stay in the game for the player.
- **Pacts** bring each side a little gold and science, and a partner resents whoever attacks the other.
- **Pace:** at most one change a turn in the whole world, and at least 5 turns between new wars (10 in Marathon). In a 110-turn Marathon Grand game: two wars, the first on turn 64, and eleven pacts.
- **For the player:** news of rivals you have met goes in the log and can show as the ordinary turn message. A rival's card has one line, such as "At war with Iceni · Pact with Persia". A closed "Between rivals" list sits at the top of the Rivals screen. No pop-ups.
- A rival already in two wars does not declare one on the player.

The judgement is Sprout: `rival-temper`, `rival-mood`, `rival-stance` and `rival-pact-yield`, editable like the other rules. `relations.js` keeps the record and calendar, `relations-view.js` the words, `game-model.js` the fighting. `game-aot.js` is rebuilt.

Checked: 281 tests, 8 of them new in `relations.test.mjs`. Two runs of the same Large game end identically. Twelve rivals to turn 60 ran at 4.0 turns a second, against 4.2 without this, on the same seed. Tried in a headless phone-size browser, not on a real phone.

I added one line to the rival card and one folded list to the Rivals screen. Both are yours to restyle or move in your compact version. `map-view.js` is not touched here. (The Auto and Wait piece did touch it in two places: a waiting unit is drawn as resting, and automatic moves don't move the view.)

Left for your design pass: the player has no pull on any of this yet, such as paying a rival to make peace or joining a war. And the Iceni still take most Watch capitals early.
