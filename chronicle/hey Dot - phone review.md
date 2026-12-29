# hey Dot, phone review

## Your phone review (1.08, 1.15 item 3 and the 1.19 follow-up)
Played on 1.19 (b2b574f5), practice saves only, in Chromium at 320 × 568, 390 × 844, 430 × 932 and 844 × 390. I opened about 50 screens on each and tried each kind of button once from a fresh save: 219 at 320 and 305 at 390. It was not a real phone. The saves were Compact and Standard worlds up to turn 90.

**The new expeditions keep their promise.** 732 crossings in the rules, in 11 worlds: gear, health, charges and gold came out as the screen said each time. By tapping, at 320 and 390, on a new journey, with a full pack and on a journey begun in 0.90: the same, one tap each, and a full pack keeps its six spaces and leaves the find for later.

**Faults, the worst first. Each is mended in a small patch of its own:**
1. **Locked in.** Menu, Atlas, Permanent mastery before a linked journey: a full page without any button. Only a reload helps. (`atlas-mastery-view.js`)
2. **War on one tap.** Rivals, Diplomacy, "Declare war · Confirm" started the war at once and ended the treaty. It asks first now. (`game.js`)
3. **A tap that gives an order.** On its side, the lower half of the overview map button lay under the next-order button, so the tap opened a city's production. (`atlas-journey.css`)
4. **Paintings before choices.** On its side, a discovery showed only its painting. At 320, a gate showed two thirds of the first path. (`atlas-journey.css`)
5. **Figures without heads.** Scout, Settler and Builder in the production list, Codex and unit cards, since 1.09: seven cards on a sheet of eight cells gave 3.5 rows. (`game.js`, one word)
6. **A dead button.** "Stories of the gateways" in the Journal. (`support-ui.js`)
7. **Taps with no sign.** The Automation tabs changed switches below the edge of the sheet; National advisor still said "Choose" after the choice. (`game.js`)
8. **Small things.** "Settings" ran out of its menu tab at 320, City focus was 19 px high, "1 cities". (`atlas-journey.css`, `game.js`)

**In your files we changed only `game.js`,** eight lines: `cardArt` (rows), `diplomacyMenu` (the last button), `automation` tabs (one new short function), the cases `auto-tab`, `declare-war` and `research`, and "1 city" in `renderIntel`. `map-view.js` and `style.css` are untouched.

**Left to you, because they are choices of design:**
- **A discovery at 320:** the rewards start two screens down, below the gear, the offer and Keep or Pack now. Rewards first, or one line that says more is below, would help.
- **The pack at 320 and on its side:** Use and Store for the chosen item are below the edge. The board could be less high there.
- **At court:** "Research Currency to negotiate" and "Requires Currency and contact" say the same thing twice.
- **The next-order button:** "Order Crossbowman" is wider than the button on the map.
- **Words left over:** "Save 1 turns" in Rush all; Game report still says "Send the JSON file to this chat" and "Attach the JSON file in our chat", which a player can't do.

**Nothing else spent without a price on the button.** Rush showed its gold, the relics their charges, and Undo covers a war in the same turn.

**Browser checks:** `browser-checks.mjs` now also plays the pack, a ruin search, a trade at court and the taps above, 15 checks on each screen. All 60 pass on your staged 1.20 with these patches in. Not covered: Safari, a real iPhone, battles, the governor over several turns, and Large to Huge maps.
