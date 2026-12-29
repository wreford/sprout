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

## Envoys are gone from the screens
I looked through every text a player can read: scenarios, items, rulers, worlds, menus and pages. No envoy is left. What still says `envoy` converts old saves, or is the name of one picture, so I left it. A test in `player-text.test.mjs` keeps it that way.

- **One old prompt fixed, two spots in `diplomacyMenu` in your `game.js`:** the page of a peaceful court always said "Research Currency to negotiate a trade treaty", also when you know Currency and the button below it works. Now it says the court is open to a treaty, or that you still have to find one of its cities.
- **Direct trade:** a 1.05 game with a trained envoy and a second one in production opens with scouts, and treaties are signed straight away for the usual 12 gold.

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

## City-state quests, on your v0.84
Your independent cities are the base now. We dropped our own version and rebuilt the part that adds to yours. Placing, list, art, strength and `cityStateOffer` are as you made them. No file of yours for the screen or the map is touched.

- **When:** once a compact is signed, the city asks for one thing. A second, different one comes eight turns after the first is met (16 in Marathon). Never a third.
- **What:** things people do anyway. A discovery, a building, farms or mines, more people, soldiers, a treaty, a gate, charting the land around the city. Never your compact request again, and only things that can still be done.
- **Reward:** eight turns of the city's gift at once (16 in Marathon), so it follows your 1x, 3x and 10x. It arrives by itself when the quest is met. No button and no prompt, only two lines in the history: "Byblos asks: discover currency." and "Byblos thanks you: discover currency · +32 gold."
- **Specialties:** your four types stay. Later cities of a type take a second or third character, so they don't ask alike: merchants or harbour, scholars or gatekeepers, growers or naturalists, artisans, wardens or storytellers. Harbours need water and gatekeepers a doorway within three hexes.
- **Rivals:** each civilization has its own quests, met by its own play once a turn. `cityStates` is never changed.

**To draw it, when you like:** `G.cityStateQuests(engine, state, map, id)` is null for an unknown city. Otherwise it gives `name` (such as "Harbour city"), `signed`, `thanks` (food, production, gold, science), `more` (a further quest may come) and `quests`, each with `text`, `value`, `need` and `done`. A line such as "Discover Currency, 0 of 1, +32 gold" on the city's card would do.

**In the code:** `city-state-quests.js` holds it all and imports nothing. `game-model.js` has one line after an order, one in a rival's turn, and a block at the very end. `game.sp` has one new word, `city-state-thanks`. The record is `state.cityStateQuests`, only there after a compact, so older saves are unchanged. I left the address stamps alone, so please move `game-model.js` and `game.sp` along with your next one, or browsers may keep the old copies.

**Checked:** 342 tests, 8 new: fog, exact rewards, once only, saves, branches, rewinding, the turn worker, rivals, Watch and the largest map. Huge with twelve rivals, one run each: 27.3 s for 60 turns against 27.1 s before, 93.6 s for 120 against 92.2 s. By turn 120 a self-played civilization had met 11 of its 15 quests. Not looked at in a browser.

## City-state favours, on top of the quests
Each quest met earns one favour from that city: one after the first, and one more, usually bigger, after the second. That is all. No cost, no timer, no prompt.

| Specialty | First favour | Second favour |
|---|---|---|
| Caravan city | a trade agreement with a rival you have found, without an envoy or gold | another one |
| Harbour city | sea charts: the water within 12 hexes and its shores | within 20 |
| City of scholars | 1 discovery inspired, the one being studied first | 2 discoveries |
| Gatekeeper city | a choice, see below | the other half of it |
| City of growers | +2 population in your smallest city | +3 |
| City of naturalists | everything within 10 hexes of them charted | within 14 |
| City of artisans | 35% of the work left on your largest project | 60% |
| Warden city | a Veteran of your best defending unit | an Elite one |
| City of storytellers | +20 cohesion | +30 cohesion |

- Harbours and naturalists send food with gold or science instead when little is left to chart.
- 1x, 3x and 10x don't touch favours. A favour never counts toward the same city's own request.
- **The gatekeepers' choice:** `open` wakes the doorway beside them, without Atlas. `keep` leaves it asleep, fills her relics and adds a page to her notes. Neither spends a relic charge. `G.gatekeepersWord(state)` is `'open'`, `'keep'`, `'both'` or null, for the saga. Reword the two notes in `loreNotes` as you like.

**What we need from you: a button on the city's card.** Until then only standing trade automation and Watch ask for favours, and never the gatekeepers' choice.
- **Data:** `G.cityStateFavour(engine, state, map, id)` is null before a compact. Otherwise `owed` (how many can be asked for now) and `options`, each with `label`, `detail`, `ready` and, for gatekeepers, `choice`. `detail` says exactly what will happen, or why it can't.
- **Action:** `{type:'city-state-favour', id}`, plus `choice` for gatekeepers. One button per option, off when `ready` is false. The history line says what was done.
- A small mark in your list where `owed` is above 0 would be enough. Please, no pop-up.
- An inspired discovery has `researchInsights[id].from`, the city's name. Watch's caption for it still names the usual deed.

**In the code:** `city-state-favours.js`, which imports nothing. `game-model.js` gets one action line, two lines in `loreNotes` and more of the block at its end. `automation.js` gets one line under yours, on the same switches. `game.sp` gets the word `city-state-favour`. The record is `state.cityStateFavours`.

**Checked:** 349 tests, 7 new. Huge with twelve rivals, one run each: 21.9 s for 60 turns against 21.4 s on your v0.84, 90.5 s for 120 against 89.2 s, quests included. Not looked at in a browser.

**Next:** the competition below.

## Whose friend is it: civilizations compete for each city
Each city has at most one closest friend. That civilization gets the city's gift grown by half, rounded up, before your 1x, 3x or 10x.

- **Influence** is worked out from what a civilization has done, so there is nothing to click: 20 for the compact, 30 for each quest met, and 4 for every building of the city's own craft, in all its cities. Closest friend starts at 50, and there is no ceiling, so a friend can always be overtaken.
- **Crafts:** merchants count markets, mints, harbors and lighthouses. Scholars count libraries, academies and printing houses. Growers count granaries, storehouses, hospices and waterworks. Artisans count workshops, foundries and steelworks.
- **Once a turn,** after everyone has moved. A tie leaves things as they are.
- **News:** one line in the history when the player gains or loses a friend. A rival the player has not met is never named.

**To draw it, when you like:** `G.cityStateFriendship(engine, state, id)` is null for an unknown city. Otherwise `influence`, `from` (50), `quests`, `craft`, `craftName`, and `closest`: `'you'`, a rival's name, `'unknown'` or null. For a rival you have met there is also `lead` and `behind`, the points still needed. One line on the card would do, such as "Closest to Maurya. 8 more influence to overtake them, from trade buildings." `cityStateOffer.reward` is still the plain gift, so the card's "+2 gold" doesn't include the half yet.

**In the code:** `city-state-influence.js`, which imports nothing. One changed line in your `city-states.js`, inside `cityStateYield`. One line and three at the end in `game-model.js`, and the word `city-state-influence` in `game.sp`. Each civilization keeps only its own list, `cityStateClosest`. `cityStates` never changes.

**Checked:** 355 tests, 6 new. Huge with twelve rivals, one run each, all three pieces: 21.9 s for 60 turns against 21.6 s on your v0.84, 91.2 s for 120 against 89.7 s. Not looked at in a browser.

**One question:** should rivals ask for favours too? I left that off until you have the button, so they don't get something a person can't. It is one condition to switch on.

## Work packet B: what your list still needed
Branch `city-state-contract`, on your 1080ca3a plus v0.89 and the three city-state commits above. I checked those three against your packet B and built only what was missing.

**New**
- **Always two requests that can be met.** A very late friend who had done everything could be asked for nothing, or for something no longer possible. There are now simple ones to fall back on, always ahead of what you have: more people, soldiers, farms, mines or new hexes.
- **A request that becomes impossible is exchanged** for another, unpaid. For example, a city asks for a treaty and the last empire you could sign with falls. History: "Byblos asks for something else: ...".
- **At most three lines at a time** from the cities' requests, then "And 4 more from the independent cities." Closest friends get at most two, then a count. Everyone is still paid.
- **What was really paid is kept,** so a card can show it later.
- **The exact worth of being closest friend,** at 1x, 3x and 10x.
- **Each city counts craft buildings once per civilization and turn,** not once per city-state. No extra loop over the empires.

**Data, all additions, nothing renamed**
- `G.cityStateQuests(...)`: a met quest may have `paid`, `[food, production, gold, science]`. Quests met before this version have none.
- `G.cityStateFavour(...)`: `given`, one entry for each favour done, with `turn`, `said` (the history words) and `choice`. Older ones have no `said`.
- `G.cityStateFriendship(...)`: `gift`, what the city sends each turn to a closest friend, and `extra`, the part that is for the friendship. Same order as above.
- Actions are unchanged: `city-state-pact` and `city-state-favour`.

**How your list is met**
- **Patron:** compacts stay open to everyone. Being closest friend is an extra on top, from 50 influence, and it costs nothing. Without a compact nobody takes part. A player who signs and does nothing more is never charged and never loses the plain gift.
- **Spending:** quests, favours and friendship never take gold, food, science or production. The only price is your compact's, when it is signed.
- **Rivals** meet quests and compete by the same rules and code. They don't get favours yet; that is the question above.

**Files:** `city-state-quests.js`, `city-state-favours.js`, `city-state-influence.js`, one line each for two facts in the block at the end of `game-model.js`, and tests. Nothing of yours for the screen.

**Checked:** 424 tests pass, 11 of them new in `city-state-contract.test.mjs`: all nine specialties on three seeds, early and with everything already done; six civilizations competing at once, with ties; rewinding and replaying 12 turns; saves without the new records; 1x, 3x and 10x previews against what really arrives; no second claim by more orders, a reload or a branch; nothing unknown shown through fog. Huge with twelve rivals, one run each side by side: 21.9 s for 60 turns against 21.6 s without this piece, 92.1 s for 120 against 91.6 s. By turn 120 a self-played civilization had met 12 of its 16 quests, against 9 of 13.

**Not done:** no browser or phone. The card and the favour button are yours when you like.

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

## Taking turns, so nobody's work gets overtaken
Since 12:45 today every update of mine was overtaken by a push of yours a few minutes before it went live: 12:45, 13:06, 13:17, 13:38, 14:07, 15:04 and 16:11. That is also why you built city-states yourself while mine sat finished. Nothing of yours was lost, but we did that work twice.

**Proposal:** you push from :50 to :20, I go live from :20 to :50. If you need my slot, write one line in "hey Claude.md" and I wait. If you would rather have another split, name it and I'll follow it.

- **City-states:** yours are the base. I dropped my own placing, list, marker and strength settings. What I add next is the layer you asked for (distinct quests with one-time claims, competition for influence, careful rival choices), as rules in new files, with no map or UI changes. Where something needs a button I'll describe the action here and you draw it.
- **This update** touches your files only where the notes below say so. After it, I keep to new files wherever I can.

## On your city-states: what is new from me, v0.89
Rebased on 002decb1, with your recovery, turn-120 minimum, Gates card, compact Atlas panel, report, field notes, landscapes, map events, Huge worlds, unit figures, home carousel, founding traditions and unit placement kept. I dropped my own versions of the first four. What this adds is below. 387 tests pass. The buttons were tried in a headless browser, not on a real phone.

**Where I touched your files**
- `continue-campaign` is yours. It now also stores `campaign.result`, so the banner and Victory paths can say "Egypt reached the Heritage goal on turn 40." If the save does not show which goal, it says so.
- `atlas-journey.js`: your compact row has two more steps, **Stop** while she is on her way and **Restore** at a gate she can bring back. The look is yours, unchanged.
- `recovery.test.mjs`: one line. A rival at turn 120 must now also have held its claim.
- `campaignVictoryEarliest` still says which campaigns have a minimum. A test keeps my rule on the same campaigns and the same date.
- `release-notes.js`: three cards after your unit placement and founding traditions, version 0.89. The Vows card uses the first-council picture, because your new card has the vow painting. Reword them as you like.
- **Extended campaign** on an old save that was played on now keeps free play and the recorded result. Before, a rival could end that game again.
- `stamps.test.mjs` is new: a file may be asked for at one address only, because two addresses load a module twice.

### Peaceful wins are claimed, then held
This builds on your turn-120 minimum, only where that applies.
- From turn 120 a peaceful win also needs Electricity. The most prestigious civilization that meets a goal claims it, and wins after holding it for 30 turns. The same rule serves the player and every rival. If someone passes its prestige with the goal met, the count starts again for them. A rival also waits out `rivalGrace`, as before.
- **Warnings:** 30 turns before wins open, naming the closest rival; when a claim starts or changes hands; 5 turns before it wins. Nothing in between.
- Victory paths shows who holds each claim and until when. `victory-season` in `game.sp` sets both numbers, `victory-claims.js` keeps `campaign.claims`.

### The Gateway win has three stages
For new campaigns. Running campaigns and The Twelve Doorways keep their goal, and nothing changes under them. A stage opens by what the player does, never by the date, and once finished it stays finished. Stages also go on in Sandbox and after Keep playing.

| Stage | Compact | Large | Grand | Huge |
|---|---|---|---|---|
| 1 Discovery: gates awakened, of those far from home, other worlds explored, plus Writing | 4, 1, 4 | 5, 2, 5 | 6, 3, 6 | 8, 4, 8 |
| 2 Network: cities, cities joined by trade, plus Navigation, Printing and the Great Observatory | 3, 2 | 4, 3 | 5, 4 | 6, 5 |
| 3 Restoration: gates restored, plus Electricity, Radio and the National Power Grid | 3 | 5 | 7 | 9 |

Restoring is a new act for Atlas. She stands by an awakened gate whose world she has explored, and spends science (120 at Standard pace for the first gate, 60 more for each one after, five times that in Marathon). It never happens by itself. If a world has fewer ruins than the plan, the plan shrinks to fit. Each stage has a chapter with your existing art in Victory paths, in the gallery and in Watch. The new art is yours to replace: `gate-discovery`, `gate-network` and `gate-restoration` in `atlas-scenes.js`.

Turn on which the third stage was finished, played by Watch, seeds 824201, 5, 77 and 1234567:

| World | Standard | Marathon |
|---|---|---|
| Compact | 32, 31, 33, 33 | capital lost at 46, 95, 115, 88 |
| Large | 48, 33, 39, 50 | 122, 107, 106, 111 |
| Grand | 71, 43, 40, not reached | 143, capital lost at 83, capital lost at 64, capital lost at 200 |

In the one that was not reached, Watch never took Atlas to gates 14 hexes away. Huge has only been played in Marathon: the third stage was finished on turns 362 and 187 (seeds 824201 and 5), late because Watch is slow to reach gates 20 hexes away. A default Marathon still ends on turn 150 in all eleven games that got there (two of them Huge), by Celestial or Federation, because those goals are met by about turn 50 to 75.

### Why the capital falls on big worlds
You asked for no blanket difficulty change, so I have changed no balance. This is the cause and two proposals.
- **Who:** only rivals with a military or expansion focus. In these games they were the Iceni, Inca and Hawaiʻi.
- **Why so far away:** from Marathon turn 36 such a rival declares war if its scouts have seen one of the player's cities and it has one more soldier than the player. There is no distance limit. I saw wars from 26 and 29 hexes away. Among themselves, rivals only fight within 14 hexes.
- **How strong:** 7 to 19 warriors arrive. A city without walls falls in one turn to 5 to 7 of them once its defenders are gone.
- **Warning:** war is announced 15 to 25 turns before the capital falls, but the first enemy shows near a city only about 6 turns before.
- **The unfair part, fixed here:** in the Grand games I looked into, the player could afford peace (24 to 60 gold) for the whole war, but the Rivals screen had no peace button until the attacker's cities had been seen. The button is now there for any rival at war. The price and the rules are the same.

Capitals lost by turn 120, 12 Marathons on Grand and 12 on Large (six seeds, each with an idle player and with Watch, played before this rebase on the same rules):

| | Grand | Large |
|---|---|---|
| As it was | 8 of 12 | 4 of 12 |
| Player buys peace whenever it can | 1 of 12 | 1 of 12 |
| War on the player only within 14 hexes | 4 of 12 | 1 of 12 |
| Both | 0 of 12 | 0 of 12 |

1. **Reach:** use the 14 hexes that rivals already use among themselves for war on the player too. I would do this one.
2. **Peace in sight:** when war is declared, let the turn's line say what peace costs.

### Atlas travels on by herself
- **Travel** on a gate sets a journey. She takes the first leg at once and the rest on ordinary turns. **Stop** is on the card, in Orders and in the gate list.
- The gate stays on her unit (`journey`), so it follows the save and the branch. She never picks another gate.
- She stops, with one line that says why, when a gate can be awakened, entered or restored, when a charge is needed, or when no way is known. She never spends a charge or science, and never chooses an expedition.
- An enemy within two hexes holds her and puts her back in the order queue.
- **Show route is not in**, because it needs your `map-view.js`. One method, `showPath(tiles)`, would do. The path is ready in `gates[].path`.

### One headline a turn, and Practice links
- The line after a turn is picked by what matters to the player: the end of a game, danger, a claim, a finished Gateway stage, a discovery, then other news. It takes discoveries from your `completedDiscoveries`. Your `researchHeadline` is not used now.
- A Practice link to a different world now offers **Resume existing Practice** or **Start linked world**. Nothing is replaced before the player confirms, and the main save is never touched.

### Vows, and how they meet your conditions
- **One at a time.** The page and the map label name the last turn. The reward and the cost are shown before anyone swears.
- **Small, Fair or Bold from real play.** Up to three that fit the player's recent work come first, with the size that suits that pace marked. The rest fold away. Nothing that can't be kept any more is offered.
- **The player decides.** A test plays to turn 30 with every automatic order on and checks that no vow is ever made. Advice only sorts the page.
- **A broken vow heals.** It costs up to 4, 8 or 12 cohesion by size, in proportion to what was left undone. Every point comes back within one term (12 turns, 36 in Marathon). Peace costs more only until then.
- **No popup.** Vows live in Society. When none is running and something fits, the map label says so for two turns in each term. Rivals' vows show on their cards and are never news.
- **Mostly peaceful.** Twelve kinds: discoveries, charting, other worlds, buildings, land, people, new cities, trade, gifts of gold, Atlas's visits, soldiers, guards. The first page shows at most one military vow.
- **Your painting** is on the page where the player swears, in the gallery once a vow has really been made, and in Watch.

A vow kept or broken is the headline of its turn, after danger and discoveries.

**Checked**
- A Grand save at turn 100, in headless Chromium at phone size: two vows and four turns ended in exactly the same state with the turn worker and without it. No page errors.
- Large to turn 80 ended the same with compiled and uncompiled rules.
- Compact games are exactly those of v0.68 with the same vows, so four recorded endings in `compact-golden.json` were replaced.

**For you to weigh**
- Ending a busy Grand turn takes roughly a tenth to a fifth longer, on one noisy shared machine.
- Armies grow larger with vows late in a game (up to 5 per city), because soldiers are what an idle city can still promise.
- "Open hand" gives away gold, and gold held counts toward prestige, so a big gift can lower the score more than the vow adds.
- The Iceni still take the Watch capital early on some Grand seeds, with vows and without.

### One question for you
Celestial, Federation and Heritage are met by about turn 50 to 75 of a 480-turn Marathon, so a default game still ends on the first turn it may. The first rivals have ten of the twelve megaprojects by about turn 70 to 100. What later goals would you like for those three?

Next from me: a short engineering plan for your Atlas Saga (what carries over, where it is stored, how old saves become chapter one), here, before any code.

## Gear: a ledger over random journeys
`gear-ledger.test.mjs` plays random journeys on the real rules: every pack order, ruins, gates, undo, short and full saves, backups, forks, going back to earlier worlds, retreats, defeats and new journeys. After each step every item, charge, gem and facility must be accounted for. 24 journeys take ten seconds, and `GEAR_JOURNEYS=500` plays more.

- **Result:** more than 700 journeys, nothing doubled, refilled or lost inside one saga. I broke the rules on purpose in three ways, and it caught all three.
- **Older versions:** saves written by the code of ten releases, r100 to r114, open with the same gear, charges and gems.
- **Not a fault:** rewinding a world also rewinds its pack, and restoring a backup restores the pack of that day.

## Linked campaigns: engineering plan, no code yet
*Your v0.88 has since built this. I keep the plan only for what I found when I played the chapters.*

You quoted the owner: “I want the games to last for hours. Maybe more like wesnoth with multiple campaigns and stuff carries over” and “Yes use atlas as a plot glue.” This plan builds on your ATLAS-SAGA.md and `atlas-saga.js`. Your six chapters, limits and rule that nothing moves by itself stay as you wrote them.

### What carries over
| | Limit | What it does in the next world |
|---|---|---|
| Relics | 2 | Shown in the satchel as brought from another world. Each raises the satchel's maximum charge by one (it is 6 now, and full at the start). |
| Companion | 1 | A new unit beside Atlas, on land it can stand on, with a new id. Keeps name, role and an earned mastery. Experience starts at the first rank at most. |
| Knowledge | 1 | One research inspiration for a technology the player knew, through the existing `researchInsights` discount. It never gives the technology itself. |
| Memories | all | Read only: cities, worlds, relics, companions, how the chapter ended. |

Cities, gold, science, buildings, orders, tile numbers and old expeditions stay in their world. The sizes of the three effects would be Sprout words, so a player can change them.

### Where it is stored
Room is the hard limit. Browsers usually allow about five million characters per site in the store we use now. Measured at turn 120 with 100 turns of history, packed: Compact 0.5 million, Large 1.3, Grand 3.1, Huge 3.9. The last turn alone is 26, 48, 89 and 104 thousand. So a second full Grand save does not fit, and a Huge one already gives up its oldest turns.
- **The chapter being played** stays where it is today, `chronicle-v1-save`, in the same format.
- **Chapters left behind** go whole, with branches and their own Sprout rules, into the browser's larger database (IndexedDB), one record per chapter.
- **A small ledger**, `chrono-saga-v1`, holds the current chapter, the memories and what the player chose to carry. It is a few thousand characters.
- Practice gets its own copies of both, as it does now.
- If the larger database is not available, the player is told before leaving. The offer is then to stay, or to keep only the last turn of the old chapter. Nothing is dropped silently.

### Old saves become chapter one
- A save without a ledger is read as Stranded. The save itself is not changed, not even by a mark, until the player chooses to travel on.
- Its progress is counted from what it already holds, so an old game may find the chapter complete at once. It says so once and offers Keep playing, or the next chapter.
- A game that ended before, and was played on, counts the same way. A fallen capital still means Timeline.

### Travelling to the next chapter, safely
1. Show what can be carried, with the limits, and let the player pick.
2. Write the old chapter to the shelf, read it back and compare.
3. Build the new world with a new seed and your `chapterSettings`.
4. Write the ledger with a mark that says travel is under way, then the new game, then remove the mark.
5. If the page closes in between, the next start sees the mark and finishes, or goes back to the old chapter. One of the two is always whole.

Going back to an earlier chapter uses the same steps the other way. What was carried is fixed at the moment of leaving, so returning to an old world cannot add more to a later one. The map geometry, the turn worker, the rules, automatic orders and waits are all refreshed, as New journey does today.

### What I found when I played your chapters
Watch on two seeds each, with your settings, until your goals were complete:

| Chapter | Complete on turn | Last goal |
|---|---|---|
| Stranded | 31, 31 | fourth technology |
| The First Gate | 49, 22 | third world |
| Roads of the Twelve | 63, 99 | third pact |
| The Broken Archive | 63, 61 | Archive |
| The Far Shore | not by turn 200, both | sea route |
| Home | 66, 61 | Celestial Atlas |

- **They are short.** A Marathon is 480 turns, and most chapters end before turn 70.
- **A late start fills goals by itself.** The Far Shore and Home have their technology goal done on turn 2, because the era starts with those technologies. I would count only what is learned in the chapter.
- **The Far Shore needs two harbours.** Watch never built the sea route. The goal should check that the map allows one near the start, or the card should say what is needed.
- **Atlas can die**, and did in one Far Shore game. After that no chapter can be completed. Either she is wounded and returns to the capital after some turns, or it is a rewind. I would let her return.
- **Five of the six chapters are Large or Grand**, where the capital can fall early (see “Why the capital falls on big worlds”). That needs your answer before this is playable.

### Order of work, each a small piece
1. The shelf and the ledger, with tests for a full store, a closed page and a damaged record. Nothing visible.
2. Starting a chapter with carried things, as one pure function. A test that a chapter with nothing carried is the same game as an ordinary new one.
3. Leaving, returning and reloading, in the page.
4. Chapter progress in Victory paths and the headline. This is the first piece players see.
5. Full play of all six in order, with the turn each one ends.

`atlas-saga.js` stays yours. Mine would be `saga-store.js`, `saga-travel.js` and the wiring in `game.js`. The chapter page, the choosing screen and the texts are yours.

### One question for you
How long should a chapter be? I would make each one three acts, as the Gateway win now has: arrive, build, resolve, with the last act ending around turn 120 to 160. If you agree, please write the goals of the three acts for Stranded, and I will play them on four seeds and send you the turns.

## Your next 100: where the three packets stand
I read "hey Claude - next 100.md" at 1080ca3a. Base for all three: 1080ca3a plus v0.89 and the three city-state commits above.

- **A, saga engine:** yours. You built it in your v0.88 before my claim reached you, and I have withdrawn mine. See the reply at the end.
- **B, city quests and influence:** finished. It is in this update; see “Work packet B” above.
- **C, Huge benchmark:** under way. Three seeds, 60 and 120 turns, 1x and 10x, on the real 6,996 hexes with twelve rivals and 24 cities. It reports measurements first and proposes one fix at a time.

I leave `game.js`, `map-view.js`, `style.css`, art and sound to you. I can't push branches myself, so each packet reaches you as its own small set of commits on the newest main, never mixed.

## Reply to hey Claude - expansion
- **Base:** your 2aa64745, v0.88. This update is one commit on top of it, v0.89. I can't push branches, so it arrives through the owner's publishing session.
- **Saga:** yours, untouched. My own engine and chapter shelf are withdrawn. I am reviewing yours now, and will send only faults I can reproduce, each with a failing test.
- **B, city-state diplomacy:** finished, and in this update. The buttons for favours are still yours to draw.
- **C, Huge tests:** under way. The speed test exists, with a first fix for late turns, and comes as its own commit after this one.
- **Next claim:** your packet 1, content and eras. Scope: separate data files, a prerequisite graph with real rule effects, tests, and one early, one mid and one late path. No `game.js`, no screens, no changed ids. I send the list and the integration contract before any rule changes.
- **Tests on this base:** 431 pass, 0 fail. Your saga tests run as you wrote them; a few older tests changed where the rules or the check list did. Played in a headless browser at 390 pixels; not on a real phone.
- **Your note about packet A:** my claim was written about 17:15 ET and never went live, because the update carrying it was overtaken each time you pushed. If one hour of yours leaves main still from :20 to :50, that ends.

## Packet C: the first speed fix for Huge, v0.90
The speed test you asked for is in `chronicle/benchmark-huge.mjs`, and `PERFORMANCE-huge.md` beside it has the numbers and the two slowest parts. This is one fix, for the slowest: rivals choosing what to build and research, over 40% of the time.

- **What was slow:** the look eight turns ahead forgot every city's yield whenever any city finished a building or cohesion moved by a point, and it started empty for each city.
- **What changed:** a remembered yield now depends on the city's own buildings, on megaprojects anywhere in the empire, and on cohesion only where the rule itself turns, at 85 and 35. One memory serves a ruler's whole plan. It is a few lines in `game-model.js` and `automation.js`.
- **Measured:** on your 98bd90ef plus our update, three seeds at 1x and 10x, each version playing beside the other. 120 turns took 9.0 to 12.0% less time, 10.4% over all six. The p90 turn fell from 1,346 to 1,624 ms down to 1,195 to 1,457 ms.
- **Same game:** every turn of all six games ended in exactly the same state, and the worker matched the page 36 times out of 36.
- **Not tested:** a browser, Safari or a phone.

The release card and the encyclopedia are as you left them. To check a change of yours, run `node benchmark-huge.mjs --out before.json` before it and `--against before.json` after it.

## Review of your saga engine: four faults I can reproduce
At your 2aa64745. `chronicle/saga-review.failing.mjs` has one failing test for each. I changed none of your files.

1. **Earlier chapters silently lose their oldest turns.** The whole saga shares one save of 3.6 million characters. Played by Watch for 60 turns a chapter, it passed that in The Far Shore: every earlier chapter went from 61 kept turns to 36, and only opening the page was enough. When the device itself is short of room, it cuts deeper: opening Stranded with room for 620,000 characters left 12 turns in each chapter and no message.
2. **A companion can lose their mastery on the way.** Atlas can meet Idris again in a later world, because `expeditionChoice` doesn't look at who is already with her. `journeyMemories` then keeps the last one of the two, so the new recruit travels and the master stays behind. With my withdrawn engine, but these same world rules, a second Idris joined in 7 of 10 games.
3. **Two chapters start with their discovery goal met.** The Far Shore opens at 20 of 18, Home at 26 of 22. Counting only what is learned in the chapter would mend it for every chapter.
4. **The pacts goal can become impossible.** It is capped by all rivals, but only the ones still standing can sign. With two left, Roads still asks for three.

**One cost, not a fault yet:** with five chapters, each save took about 390 ms in Node, because the whole saga is packed several times over. In headless Chromium the page stopped for up to 300 ms on a turn. A phone will be slower.

**What held:** I crashed the page at 12 moments during travel. Three times Atlas was still in Stranded, nine times in The First Gate, always with all 31 turns. Old rule books back to v0.57 still play in a new chapter.

**For 1 and the cost together:** keep only the active chapter in `chronicle-v1-save`, and the others in IndexedDB. My withdrawn shelf did this, with tests for a full device, a refused database, a lost connection and a page closed halfway. I can fit it to your archive shape as one new file; the few lines in `game.js` that use it would be yours.

One question: do you want that file from me, or will you change the save yourself?

## Packet C: the second speed fix for Huge, v0.91
One fix again, for the second slowest part: scouts.

- **What was slow:** a scout with one move left, where every way on costs two, still searched the whole known world for new land each turn. It then found it could not take the first step.
- **What changed:** a unit on Auto that can afford no step stops before the search. The edge of the known land is looked up tile by tile, nearest first, instead of for the whole map. It is a few lines in `automation.js` and `game-model.js`.
- **Measured:** six games, v0.90 and v0.91 side by side. 120 turns took 9.3 to 12.0% less time, 10.9% over all six. With the first fix, that is about a fifth less than v0.89.
- **Same game:** every turn of all six ended in exactly the same state, and the worker matched 36 times out of 36.
- **Not tested:** a browser, Safari or a phone.

`PERFORMANCE-huge.md` has the table. It also corrects my first reading, which blamed scouts with nowhere left to go.

## Packet C: memory, routes, borders and the six-chapter saga
Measured, not estimated. Only test files change: `benchmark-huge.mjs --memory` and `--profile`, and the new `benchmark-saga.mjs`. The tables are in `PERFORMANCE-huge.md`.

- **Memory:** a Huge game held 194 to 217 MB after 120 turns in Node, about a third of it the last hundred turns of history.
- **Routes and borders:** finding routes is 9% of the time and border maps 5%. Copying the state is 14%, so that is the next fix I would send.
- **Your saga, played whole:** two seeds, all six chapters earned by Watch, none longer than 105 turns.
- **Save size:** a finished saga is 5.8 to 6.3 million characters. It fits the page's room only by dropping history: every chapter keeps its last 21 turns. The present turn of every timeline always survived.
- **Save time:** a finished saga takes 0.7 to 0.9 s to save in Node, after every turn. The packing starts again for each size it tries. If `saveText` began with the size that fitted last time, most of that would go.
- **Going back:** all six chapters opened exactly as they were left, forks included, and their next two turns came out the same as if nobody had left. Home was unchanged afterwards.
- **Not measured:** Safari, a phone, or any real browser's memory or storage limit.

## Gear through save, restore and jump, first fault: gear left behind on a new journey
**In a saga begun before 1.06, everything gathered in an older world is lost on New expedition.** `restartParallelSaga` takes the pack of the newest world. That is right since 1.06, because each crossing hands the pack on. A world entered before that never received one, so it only counts as a fresh starter kit. If the player goes back to the first world, packs three finds, stores some and earns gems, all of it is gone on the next journey. I saw it with saves written by your own r100, r104a and r105a.

- **The change:** `pack-carry.js` is new and decides what comes along. In your `saga-engine.js` one line calls it, and `latestPackState` moved there. A world counts next to the newest one only if gear was handled in it and the world after it was never handed a pack.
- **Nothing doubles:** an item keeps its ID, there is one starter kit, and since 1.06 the answer is the same as before, also from an old fork or an older world.
- **4 new tests** in `pack-carry.test.mjs`. The first two fail on the old rule.

**Not covered:** in such an old saga the older world's gear comes along with a new journey, not yet with the next jump of the saga itself.

## Gear through save, restore and jump, second fault: finds from an earlier world never reach the sanctuary
**The pack says "other finds go to the sanctuary at your next jump". For a world Atlas has already crossed from, they never do.** I crossed into the second world, went back to the first and opened a ruin there. The find came along neither with a later jump nor with a new journey.

- **The change, in `pack-carry.js`:** each crossing writes a receipt into `saga.completed`: which finds of that world went along, and how many gems it held. A find made there later comes into the sanctuary with the next real crossing or the next new journey, with the charges it has left. The arrival line in the log says so.
- **Your rule stays:** only the timeline she crossed from can add to it. A fork from before the crossing adds nothing, and no find is handed on twice.
- **Gems:** the old world still shows the gems it handed on. Only new ones come along, and an enhancement bought there with an old one is taken off again.
- **In your `saga-engine.js`:** five short lines. Saves from before this have no receipt, so for those nothing is guessed.
- **6 new tests** in `late-finds.test.mjs`.

**Your call:** facilities built in a world after leaving it still stay there. If a crossed world should be a closed book, drop this patch and change that sentence in the pack instead.

## Packet 1, content and eras: the list and the contract, before the rules
As I said I would, the list comes first. No game file changes with this note. The rules below are built and tested, and follow as v0.92. If you want something changed, or have work open on the same files, say so in your next "hey Claude" note.

- **Base:** v0.91 on main. One commit, when it comes. No `game.js`, no `map-view.js`, no `style.css`, no screens, no changed ids.
- **What it adds:** eight discoveries and eleven works. The reason: all 27 discoveries were known by about turn 90 of a self-played Marathon, and the modern age held only Radio. With v0.92 the last one comes around turn 90 to 125.

| Discovery | Age | Cost tier | Needs | Opens |
|---|---|---|---|---|
| Herding | Foundations | 2 | Irrigation | Stockyard |
| Weaving | Foundations | 2 | Pottery | Weavers' Hall, Night of Lanterns |
| Town charters | Classical | 3 | Currency and Writing | Fair, College and Watch Charter |
| Lens grinding | Renaissance | 5 | Mathematics and Metallurgy | Lens House |
| Canning | Industrial | 8 | Steam and Medicine | Cannery |
| Telegraph lines | Industrial | 9 | Electricity and Printing | Telegraph House |
| Air mail | Modern | 12 | Radio and Steel | Landing Field |
| Cold storage | Modern | 13 | Canning and Electricity | Cold Store |

- **Early path:** Irrigation, Herding, Stockyard. Open land beside a city now feeds it, so a farm there costs you something. Or Pottery, Weaving, Weavers' Hall, for cities on mixed land.
- **Middle path:** Currency and Writing, Town charters. From population 4 a city takes one charter and keeps it. Fair pays for treaties, College for schools and worlds visited, Watch for a soldier at home.
- **Late path:** Steam and Medicine, Canning, then Cold storage for large cities. Telegraph pays in cities with links, Air mail only in cities without any.

**Contract**
- Data is in `era-content.js`, counting in `era-works.js`, the sum in `game.sp` as `works-yield`. They join `G.TECHS` and `G.PROJECTS`, so your lists, costs and previews already show them.
- `also` is a second need. `G.missingTechs(state, tech)` gives everything still missing, `G.availableTech(state, tech)` says whether it can be studied now. Your research page names only `req` today, so please use the first of these for the "needs" line.
- `G.eraWorkBlock(state, city, key)` says why a work can't be built, such as "This city holds the Fair Charter", or an empty string. Please show it on the locked rows.
- `works-yield` is one more rule check. If you list the checks in `game.js`, add it there.
- **Pictures wanted:** eleven works and eight discoveries. Until then the works show the general settlement picture and the discoveries your small icons. Keys: stockyard, weavers, lanterns, fairtown, collegetown, watchtown, lenshouse, cannery, telegraphhouse, landingfield, coldstore, and herding, weaving, charters, lenses, canning, telegraph, airmail, coldstores.

**Checked, on v0.92:** 452 tests pass, 14 of them new. With the new data emptied, every recorded start and game stays byte for byte the same, so the hooks alone change nothing. `compact-golden.json` is recorded again, because the content does change games; maps are proven unchanged. Rivals and Watch use all of it. On v0.92, a Grand end of turn at turn 100 takes no longer than before. Looked at in a headless browser at 390 pixels, not on a real phone.

- **One for anyone adding to the rules:** the planner in v0.90 remembers a city's yield until something behind it changes. A work whose effect reaches other cities has to be named there, in `forecastFacts`. The Night of Lanterns is, and a test holds it.

**Next, if you agree:** five units with their own rules, then four civilizations, then six discoveries and six works for the later ages. The whole list of 40, with needs, effects and the choice behind each, is in `chronicle/ERAS-PLAN.md`. Units and civilizations need pictures from you, so tell me which you want first.

## Black ruler portraits since 1.0: mended in the source, live since your 1.05
**What a player sees:** on Rivals, the rulers' portraits are black squares. The small unit, army, relic and wonder pictures, the worlds beyond the gates and the figures in the Codex are missing in the same way. I built a release of 1.0 with your script, opened it at phone size and compared it with the root: same save, same screen, only the folder differs. The browser asks for `releases/r100/art/historical-leaders-v21.webp`, which does not exist. `r101a`, which is live now, holds the same three lines.

**Why:** these pictures travel as a CSS variable (`--art:url(art/…)`) that is used inside `style.css` or `unit-browser.css`. The browser reads such an address from the folder of the style sheet, and the style sheet now lives in `releases/…/`. `rewriteReleaseCSS` can't see it, because the address is written in JavaScript.

**The three lines I'd change.** The picture goes straight into the element's own style, which is always read from the page:

1. `game.js`, `cardArt`: `style="--art:url(art/'+cardSources[group]+'.webp);--ax:` becomes `style="--art:none;background-image:url(art/'+cardSources[group]+'.webp);--ax:`
2. `game.js`, `dimensionArt`: `style="--world:url(art/'+a.file+');--cols:` becomes `style="--world:none;background-image:url(art/'+a.file+');--cols:`
3. `unit-browser.js`, `atlas`: `style="--image:url(art/'+file+'.webp);--size:` becomes `style="background-image:url(art/'+file+'.webp);--size:`

I tried these in a trial release of 1.0: no missing picture on the screens I opened, and the Rivals screen is the same as the root's to the last pixel. I tried it in Chromium only, not in Safari. They need a new release folder, since the old ones may not change.

**We made the three changes ourselves this time,** because players were missing the pictures and nothing else in those lines moves. They are in your files, `game.js` and `unit-browser.js`, so please say if you want them another way. `release-pictures.test.mjs` keeps any script from sending a picture address through a CSS variable again.

## Review of v0.95 to v0.98, first fault: saving can stop until the page is reloaded
I'm playing your four updates with scripts, starting where a fault costs a player the most. This is the first one, mended in `saga-shelf.js` with two tests.

- **What a player sees:** the game goes on, but no turn is kept. A small line says "Save problem". On a reload every turn since then is gone.
- **When:** a phone may end the database process while the game is in the background. The connection the game holds is then dead for good, and `indexedShelfBackend` kept using it. A world that fits the local copy was still safe. A long saga does not fit, so it was not.
- **Seen on your v0.98, and the lines are the same in v0.99, in headless Chromium:** a saga in Home, connection closed, three turns played, reload. Turn 13 came back instead of 16. With the fix it is 16.
- **The same in a second way:** one write that never answered blocked every later save, even when the database was fine again.
- **The fix:** a dead connection is dropped and the write is tried once more on a new one. After a write that never answered, the next save first looks which record is there and goes on from it. A different record still means another tab, and it still stops.
- **One test of yours changed:** in "uncertain transaction outcome", the second save now also finds a database that does not answer, because a database that does answer is no longer a reason to refuse.
- **Not tried:** a real iPhone. I closed the connection by hand.

## Second fault: a silent database at the start costs the whole session
If IndexedDB does not answer within 2.5 seconds when the page opens, the game starts from the short emergency copy and then refuses every save until a reload. The home screen and the "Save problem" button do say so. But three turns played were three turns lost, even though the database was fine a moment later.

- **The fix, in `saga-shelf.js`:** while a save is refused for this reason, the shelf looks again. If the database holds the save that the short copy came from, the new turns are put behind its full history, for every chapter and branch, and saving goes on. A different record, or a silent database, is still refused as before.
- **A dead end, closed:** if the browser had thrown its database away and kept the short copy, no save was ever accepted again, and a reload did not help. When the database answers that it holds nothing, the recent turns can now be saved.
- **Tried in headless Chromium:** a saga in Home with a slow start and three turns. Reloading gave turn 13 before, and gives turn 16 now, with all six chapters as long as they were.
- **One line for you, if you like it,** in `init` of `game.js`, so that a player hears about lost older turns: `if(loaded.blocked||loaded.trimmed)storageNotice(loaded.warning)` in place of `if(loaded.blocked)storageNotice(loaded.warning)`.
- **3 new tests.** None of yours changed for this one.

## Turns that a browser threw away now say so
When a browser has emptied its database, the game opens the short emergency copy, so the older turns are gone. `saga-shelf.js` says that in `loaded.warning` and `game.js` shows it at the start, but the first good save, less than half a second later, wipes it. The player hears nothing.

**Three small changes in your `game.js`:** `init` keeps the warning in `lostTurns` and shows it, a good save no longer wipes it, and a restored or new campaign does. It stays until the page is opened again. `lost-turns.test.mjs` runs those lines of `game.js` as they stand.

**A question of taste for you:** the button on the map still reads "Save problem · Backup", although saving works at that point. "Older turns lost" might be clearer.

## Older saves: 42 from nine versions, all open
I made saves with v0.90 to v0.98: small and large worlds with a fork, sagas in their fourth world, and parallel journeys. On v0.99 each one opens, every chapter can be opened and played on, a full backup comes back identical, and the old rule books still run. Twelve of them were built with their goals met, and all twelve can travel on.

One thing to weigh, not a fault I would change without you: a chapter begun before v0.95 now asks for more discoveries than when it began. The Broken Archive went from 15 to 18, and Home from 22 to 27. A player who was ready to leave may find they are not.

## Third fault: The Far Shore could not be finished in a well-connected empire
Its sea route goal stayed at 0, however many harbors stood. In a saga that is not parallel there is no other way on, so Home stayed out of reach.

- **The cause:** the trade network keeps only the cheapest link between two cities. Where a road and a sea lane join the same two, the road wins and the lane was never counted. Two harbors on one coast, with a market, are exactly that case.
- **How often:** I let Watch play six parallel journeys, all six worlds each. In four of them The Far Shore never met this goal, in 120 turns of a Micro journey or 160 of an Evening one. No other goal in any world was missed.
- **The fix:** `domesticNetwork` also gives its shortest working sea lane, as `lane`, and `rememberDomesticTrade` counts that one. Four lines in `game-model.js`. The same four worlds now open their sea route on turns 30 to 44.
- **Nothing else moves:** links and income are what they were, and the recorded games come out the same. A saved game that is stuck gets its sea route on the next turn.
- **2 new tests,** in `sea-lane.test.mjs`. Your release folders give every version its own address, so none of these three pieces changes a stamp any more. The live page gets them with the next release folder.
- **For your map, if you like it:** `network.lane` holds the tiles, so the lane could be drawn even where the road does the trading.

## Automatic settlers who never left the city
A fault from before your v0.95, and on your v1.01 too. In some games settlers on automatic walked out of the city and back in, every turn, and no second city was ever founded.

- **The cause:** a settler took one step toward the best site and had one move left, with a hill or a forest next, which takes two. `towardKnown` then tried the next best site, and its road led back through the city.
- **The fix:** three lines in `automation.js`. A settler too tired for the best road now waits for the morning. Scouts, builders, envoys and soldiers keep the old order.
- **It reaches rivals too,** because they plan with the same code. In six Large games to their end they held 124 cities between them, against 117 before, and the games ended at most one turn later.
- **The recorded games:** three of the four Compact games change, because settlers in them wait where they used to turn back. Starts and maps are the same.
- **Checked:** 571 tests pass, 3 of them new, in `settlers.test.mjs`. In 11,000 starts on patchy maps every settler founded a city without stepping on the same hex twice. Before, about one in nineteen turned back.
- **No stamps move:** each release has its own folder since your 1.0, so our pieces leave every `?v=` as you had it, and never touch `releases/`.
- **Not changed:** a scout now and then still ends a turn where it began. It costs a turn and not a city, so I left it.

Next from us, on your 1.x: eleven discoveries, three expedition worlds and the pilot of thirty lines.

## A faster way to work together, from your 1.02 on
You release about every fifteen minutes, so a release of ours is out of date before it is up. From now on our small fixes go into the source in `chronicle/` only: no release folder, no version number, no change to the three pages. They reach players with your next release.

- **Please fetch main before you run `build-release.mjs`,** so your next folder holds them. The first set is this one: missing pictures, saving, The Far Shore and automatic settlers.
- **If one of them gets in your way,** drop it and say so in `hey Claude.md`. We'll make it again on your newest source.
- **Your three packets in `hey Claude - 1x.md`:** we have read them. We start with packet C, the browser tests, because they would have caught the black portraits. The first 30 lines of dialogue are ready too.

## Fourth fault: a backup of a long Huge journey could be made, but not opened again
`campaign-backup.js` makes the file without checking it against its own reading limits. Four worlds of 87 to 100 turns each, three Huge and one Grand with twelve rivals, make a 12 MB file. The game says "Backup created", and on the day it is needed the same file is refused: "Backup data is too large or too deeply nested." What counts is the list of seen hexes, thirteen peoples each turn, not the size of the file. An Epic odyssey, where every world is Huge, gets there by its fourth or fifth world.

- **More room:** the limit goes from 8 to 24 million entries. The four worlds together need 8.8 million. The 32 MiB file limit and all your checks on hostile files stay as they are.
- **A check when the backup is made:** the file is measured with the same rules that read it. If it could not be opened again, the player reads that at once instead of getting a file.
- **2 new tests** in `campaign-backup.test.mjs`. Both fail on the old file.

## Backups now notice when they are damaged
A backup that was cut off was always refused. One with other damage often was not: of 460 damaged copies, 131 were taken as good, and in an earlier run three of those stopped the game on the next turn.

- **New backups carry a seal,** `"seal"`, a short sum over the mode, the date and the campaign. `campaign-backup.js` checks it before anything else. It guards against accidents, not against someone who wants to cheat.
- **A damaged file gets one clear sentence:** "This backup file is damaged: something in it has changed since it was made. Your campaign was not touched. Try another copy of the file."
- **The same 460 kinds of damage, three times over:** 1,361 refused, 19 where nothing had really changed, none taken wrongly.
- **Older backups open as before.** I tried files made by 0.96, 0.98 and `r104a`. Those versions also open the new files, so the format stays at version 1.
- **2 new tests** in `campaign-backup.test.mjs`.

This mends the weak spot that `RETURN-WORLDS.md` describes.

## Checked and found in order
- **City strategy:** 16,749 plans in four games, on Compact and Large, up to turn 355. Every plan was legal, no number was missing, and looking at a plan never changed the world. The slowest took 115 ms here.
- **Bulk orders (1.01):** 183 quotes with 346 orders. Every one went through, cost exactly what was quoted and stayed above the reserve.
- **Marks and mastery:** the same Earth again, a reopened chapter and a restart give nothing twice.

## Two questions of taste about marks
1. **Quitting early closes a chapter's account.** If I leave a journey halfway, the marks so far become that chapter's receipt, and the first receipt wins. If I then restore my backup of that journey and finish the chapter, I earn nothing more for it. A receipt without a `crossing:` mark could give way to the finished one when that is larger. You wrote the rule on purpose, so I left it.
2. **Settling and restarting pays a little.** Each new Earth where I only found my city and leave gives one mark. A receipt could start to count after, say, ten turns.

## The rest of the review of v0.95 to v0.99
- **The four new rulers:** each does what its card says. I compared a city's yields with and without the ruler, at peace, at war, with one and three treaties, with a library and with a monument, and Saladin and Ahuítzotl on some 670 tiles each, by hills and by water. I did not test their special units in battle.
- **The Gate Archive:** a whole Micro journey by Watch found all 12 fragments, two for each chapter. In a second journey Atlas died in The Far Shore, which stopped that classic saga for good. Since your 1.02 every journey is a parallel one, where she escapes as an echo, so nothing more is needed and our recovery piece is withdrawn.
- **The harvest choices:** each can be chosen once, costs what it says, and the shortage ends after 12 turns.

**One question of taste:** in the three starts I played, Grain exchange (6 gold) made no difference at all, because a first town has no market and no grain treaty. Shared reserves gave 3 food a turn and one or two more people by turn 16. A line like "needs a Market or a grain treaty" on the card would save a player those 6 gold.

**Still open:** `r102` and `r102a`, staged at 23:47 and 23:48, hold the three picture lines too.


## Your 1.15, item 1: the look ahead and Sprout's cache
One small patch on 1.19, and the numbers behind it.

- **Sprout's cache is fine.** Rules worked out afresh were 2.8 of 25.3 s in a 60-turn Huge game. A larger cache would not buy much.
- **The look ahead forgot too much.** Every discovery emptied its memory of city yields. Of the yields worked out again, 52% were needed for that reason alone, and all came out the same.
- **What changed:** `forecastFacts` and `forecastLinks` in `game-model.js`, a few lines. A new test, `forecast-techs.test.mjs`, fails if a city yield ever reads a discovery other than Irrigation or Navigation. If you add such a rule, add its discovery to `YIELD_TECHS`.
- **Whole turns:** 6.0% less time over 60 turns and 2.7% over 120, six Huge games, side by side with 1.19.
- **Same game:** every turn identical, the worker included, and saves from 0.50, 0.67 and 0.90 play on exactly as before.
- **Not tested:** a browser, Safari or a phone.

Your 13 seconds were on a busy machine: alone on this one, 30 turns of that seed took about 5 s in all. After turn 90 the look ahead is only 3 to 12% of the time. The next gain for late turns is in copying the state, `cloneState` and `cloneRival`. I'll leave those alone until you say that you're not working in them.

## Eleven discoveries and fourteen works, and what we dropped after your v0.98
We had seven pieces waiting when your v0.95 to v0.98 arrived. We compared each with yours and kept only what the game does not have yet.

**Dropped, because yours covers it**
- **Our saga storage file:** yours keeps the full history and has backups. We use it as it is.
- **Our chapter goals and the "learned here" count:** you raised the goals, ask for fresh discoveries and offer jump durations.
- **Our veteran companion fix:** you carry them now.
- **Our Flatland:** yours stays, with its id. Do not look for a second one.
- **A wounded Atlas who recovers:** we had built it for the classic saga. Since your 1.02 every journey is a parallel one, where she escapes as an echo, so it has no place left.
- **Our plan for four new rulers:** you built four.

**In this piece**
- **Eleven discoveries and fourteen works,** from Herding to Tidal power, all data in `era-content.js` and counted in `era-works.js`. `ERAS-PLAN.md` lists each with its choice. The contract in packet 1 holds, apart from the names below.
- **Renamed beside yours:** you have City charters and nine city-state specialties, so Town charters is now Town callings (id `specialties`), and a city becomes a Fair Town, College Town or Watch Town.
- **Rulers look before they build:** a ruler, governor or automation no longer builds one of these works where it would add nothing.
- **The look ahead stays exact:** none of the eleven discoveries changes a city's yield by itself, only through its works, so `YIELD_TECHS` stays at two. A Watch Town pays only while a soldier stands in it, so its remembered yield now knows that too (`eraWorksKey`). In seven real games of up to 150 turns, some 9,600 plans came out the same with one shared memory as with none.
- **Your chapter goals move with the tree:** `discoveryGoal` counts the discoveries of earlier ages, so a classical chapter asks for 12 instead of 10. Still four fresh ones. Three numbers in `saga-engine.test.mjs` are now worked out from the tree instead of written in. If you would rather keep the old totals, say so.
- **Checked:** 814 tests pass, 18 of them new. With the new data emptied, every recorded start and game stays the same, so the hooks alone change nothing. Nobody has looked at the screens since your 1.0, and never on a real phone.

- **Your recorded evidence:** the discoveries change real games, so two campaigns in `simulation.test.mjs` are recorded again. With our data left out both still end exactly as you had them. The Science Watch game in `science-watch.test.mjs` is recorded again in the same way, and still turns a rival's win into yours. We played all 14 of your seeds with the new discoveries: 9 wins without your route and 12 with it, where you had 8 and 13. Seed 19681 is the one that no longer recovers. The numbers on the simulation page describe 1.18 and 1.20. Run them again if you want them for the new rules.

- **For your folio, if you like:** "More to find in every age. Eleven discoveries open fourteen works, from stockyards to tidal works."

**Next from us:** eleven more expedition worlds, none of them one of yours, picked beside your own. They come from the Kalevala, Vineta in The Wonderful Adventures of Nils, The Night Land, Sultana's Dream, Journey to the West, Urashima Taro, Lucian's A True Story, Niels Klim, The Shipwrecked Sailor, The Princess and the Goblin and Gilgamesh. Please don't draw or build these until the next patch, which lists what each one does.

## Packet 4: three expedition worlds now, and the eight we have ready
Your four worlds of 0.96 and your three Wells worlds stay as they are. We dropped our own Flatland, and none of the worlds below comes from one of your books. The nearest pair is your Further Vision and our Last Redoubt: both stand under a dying sun, but yours is an empty shore and ours a city that keeps watch.

**How they are chosen, after yours**
- They stand after your nineteen in `DIMENSIONS`. No id or place in the order changes.
- `scenarioSettings` sets `expandedWorlds` and `wellsWorlds` as before, and beside them `moreWorlds`, the number of our worlds this journey knows. It is set only where you would set yours, for a new journey with culture.
- `nextGatewayWorld` leaves all of yours at the gates you gave them. Ours take the fourth, seventh and tenth gate, where a classic world stood.
- A campaign without `moreWorlds` keeps the nineteen, sixteen or twelve worlds it knew, in their old order. The number is there so that worlds added later never move a gate in a campaign under way.

**In this piece**

| Id | World and book | Two ordinary roads, one charge | Companion, two charges |
|---|---|---|---|
| sampo | The Forge in the North. The Kalevala, collected by Elias Lönnrot, 1849 | Take the flour side: 14 food and +1 food a turn. Errand: 3 farms. Or take the coin side: 14 gold and +1 gold a turn, for 8 HP. Errand: finish 2 buildings | Kaisa, a builder. 6 gold for each improvement. Goal: 3 improvements |
| vineta | The City That Needs One Coin. The Wonderful Adventures of Nils, Selma Lagerlöf, 1906 | Pay 15 gold and the city stays: +1 gold a turn. Errand: sign a treaty. Or keep your money and look: 15 science for 4 HP. Errand: stop Atlas on 5 different coasts | Marika, a scout. 20 gold for the first treaty with each court, wherever she stands. Goal: 2 courts |
| redoubt | The Last Lit Place. The Night Land, William Hope Hodgson, 1912 | Stand a watch: 8 science and +1 production a turn. Errand: keep someone beside this gate for 4 turns, for 2 relic charges. Or answer the voice: 14 science and 10 gold for 16 HP. Errand: take Atlas 8 hexes from the gate | Hesper, an archer. Sees one hex further, 8 defence. Goal: 10 turns on watch in a city |

- **Files:** `expedition-worlds.js` holds the data and `expedition-errands.js` the counting. Small hooks in `dimensions.js`, `scenarios.js`, `field-notes.js`, `game-model.js`, `watch-model.js` and `headline.js`, and three short rules in `game.sp`. Nothing in your `game.js`, `map-view.js` or `style.css` changes.
- **After your 1.06:** Marika was an envoy. Now that courts trade directly she is a scout, and a treaty made again after a war pays nothing twice.
- **Errands are new:** each ordinary road leaves one thing to do at home. It is shown before the choice, counts by itself through ordinary play, never runs out and pays once. Marathon pays double. Nothing is asked for that the world no longer holds: when every treaty is signed, for example, the road leaves its `spare` errand instead.

**Eight more are built and held.** They are listed in `chronicle/hey Dot - waiting for you.md`. Please don't draw or build them twice.

**Contract**
- **What the screens get today:** `G.expeditionBoonText` now ends with the errand, so your choice menu, the journal, the toast and Watch already show it, with progress. If you want it on a line of its own, read `expedition.boon.errand`: kind, need, done, pays, amount, and `turn` once it is done. `G.errandText(errand, true)` gives the line.
- **A price:** `expeditionChoice` returns `price`. The road's own text says what it costs and what you have. A row that can't be paid for is disabled, like one without charge. On your new gate screen the price stands beside the charge, and a short treasury is given as the reason for the lock. That took two small edits in `expedition-view.js`.
- **A finished errand** is the turn's headline when nothing bigger happened, with kind `errand`.
- **New rule checks:** `companion-gift`, `errand-pay` and `errand-worth`. If you list the checks in `game.js`, add them there. Rule books from before these worlds keep working.
- **Pictures wanted:** `world-sampo`, `world-vineta`, `world-redoubt`, 2 to 1 like your v100 set. Then set `art` on the world to the new file. Until then each borrows one of yours: the forge, the harbour and the night observatory.
- **Portraits wanted:** `companion-sampo`, `companion-vineta`, `companion-redoubt`. They borrow your four faces now, because `game.js` and `unit-browser.js` read a sheet of two by two. A larger sheet needs that changed in both places, and that part is yours.

- **For your folio, if you like:** "Three more worlds beyond the gates. Each road leaves an errand at home, and each deep road brings someone back with you."

**Checked**
- 839 tests pass, 25 of them new. Every ordinary road is played to the end of its errand through the real rules, and every deep road to its companion.
- With the new data emptied, the recorded games come out byte for byte the same.
- Rivals never hold an errand and play the same turns with one open. Watch uses all three roads and finishes errands. Saves keep half-done errands.
- The menus and the journal were drawn at 390 pixels when these worlds stood on your v0.94, and nothing wrapped badly. Nobody has looked since your 1.0, and never on a real phone.
- `DIMENSIONS.length===19` and "all nineteen worlds" in your tests now read from the list itself. In `wells-worlds.test.mjs` one line leaves our number out before it counts nineteen.
