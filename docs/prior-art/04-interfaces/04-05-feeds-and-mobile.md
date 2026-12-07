# Chapter 5: Short feeds and phone interfaces

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

On a phone the whole interface is a pane the size of a hand, operated with a thumb. Two lessons follow. Show one thing at a time, large enough to read and tap. And put the controls where the thumb already is.

The short-video feed is the best-known example of the first lesson. One item fills the screen; a vertical swipe brings the next. There is no list to scan and nothing to choose between, so the decision on each item is small. The same design also shows what to leave behind: the feed is built so that it never ends and so that the next item is always ready, which suits an attention business and does not suit a person who has a day's work to finish.

## 2. Where it came from

TikTok's feed of full-screen short videos, swiped vertically, is the pattern most people mean. We did not research its history or its figures for this chapter, and we make no claims about how its recommendation works; we describe only the interface as people see it.

The guidance on touch comes from platform makers and from research on grips:

- Apple's design tips say to create controls that measure at least 44 points by 44 points so a finger can tap them accurately (as documented on developer.apple.com/design/tips, read through a search result on 07DEC2026). A point is Apple's density-independent unit.
- Material Design (Google) says touch targets at default density should be at least 48 by 48 dp, with at least 8 dp between targets, about 9 mm physically (Google's accessibility help page on touch target size, checked by search 07DEC2026; the nine millimetres is from memory). Apple's 44 points rests on secondary pages in our search; we did not see Apple's own text.
- Steven Hoober's column How Do Users Really Hold Mobile Devices?, UXmatters, 18FEB2013, reported from observing people in the street that about half (49 percent) held the phone in one hand, and 36 percent cradled it with one hand and tapped with the other thumb or finger. The page carries a note that he later updated his guidance (Design for Fingers, Touch, and People, 2017). The 49 percent, the 36 percent, the date and the editor's note were checked by search 07DEC2026 against the column's own text; the sample of 1,333 people comes from a slide deck by Hoober and from A List Apart, which says over 1,300.
- Luke Wroblewski's *Mobile First* (A Book Apart, October 2011) argues for designing for the small screen first; one of its chapters is titled Constraints. We did not open the chapter.

The thumb zone, the idea that the lower middle of a phone is easy to reach and the top corners are hard, is associated with Hoober's grip research and with Josh Clark's charts of thumb reach; Hoober's own 2013 column calls Clark's charts the state of the art before his work (checked by search 07DEC2026). Phones have grown since 2013, so the reachable area has moved; this is a reason to measure on the device you target, not to quote a diagram.

## 3. How it works

Three ideas carry over to a construction app.

**One item, one decision.** Show a record, say what is wanted, give the buttons. When it is done, show the next.

**The thumb reaches the bottom.** Put the main actions in a bar at the bottom of the screen, above the area the operating system reserves. On an iPhone the home indicator takes the bottom edge; web pages ask the browser to leave that area free with `env(safe-area-inset-bottom)` in CSS, and ask the page to extend to the screen edges with `viewport-fit=cover`.

**Targets with room.** A target big enough for a finger, with space around it. Gloves, a moving vehicle or a hand holding a clipboard all make it worse; we come back to that in chapter 11.

A phone screen as a stack:

```
 +--------------------+
 | status line        |  small, quiet
 | the one record     |  big enough to read at arm's length
 | why it is here     |
 |                    |
 | [Action] [Action]  |  big buttons, in reach
 | [Later]  [Skip]    |  quieter, in reach
 +--------------------+
   safe area (home indicator)
```

## 4. What it got right, and where it falls short

**Right.** One thing at a time reduces the number of decisions and makes the screen readable in poor light. A bottom bar is easy to reach one-handed. The platform minimums give a number to design against, so a review can say that is 30 and the minimum is 44, not that looks small. Hoober's insistence on observing real people corrected a habit of designing for one imagined grip.

**Short.** A feed that never ends turns a tool into a habit; its stopping cue is your own willpower. One item at a time hides the size of the list: you cannot tell whether twenty remain or twenty thousand. A thumb-zone diagram is a model of an average hand, and your users' hands, cases and gloves differ. And target size guidance is a minimum for a general public; it says nothing about a tradesperson in gloves on a cold morning, for which we found no source of our own to cite.

## 5. What TaskIAP took, changed or left alone

**One thing at a time.** The owner's first goal in notes/ui-goals.html (06DEC2026) is that on a phone a screen shows one record or decision, with its actions in thumb reach. TODAY (decision 89, `2/apps/today.sp`) is that: one card the height of the screen, with the app's own actions as big buttons at the bottom. In `2/host/tab.css` the `.thumbs` row has buttons of minimum height 54 px at 17 px type, sits sticky at the bottom and pads for `env(safe-area-inset-bottom)`; the shell's page sets `viewport-fit=cover` (`2/apps/app.html`). Swipe left skips and swipe right puts it away until tomorrow; a tap opens the record and its history. The Sprout editor on a phone keeps its tab bar (Code, Preview, Blocks, Inspect) in thumb reach and a key row for Sprout's symbols on the keyboard (docs/rounds/31-editor-redesign.md).

**What we left.** The note says it directly: we took TikTok's one thing at a time on a phone with controls in thumb reach, and not its engagement tricks (docs/ROUNDS.md, UI inspiration). Lists end, nothing is endless, nobody is ranked. TODAY ends with a counted summary and loads nothing more. We have no autoplay, no infinite scroll, no recommended next.

**What we measured, and what we did not.** notes/measured-on-my-phone.html (03DEC2026) is a measurement of the architecture on the owner's iPhone with iOS 26 Safari: SQLite kept open in a worker costs about 0.4 ms for a small committed write and 2.4 to 3.1 ms if opened for every operation; the GPU runs ten thousand Monte Carlo iterations in about 0.98 seconds against about 6.9 seconds in plain JavaScript; and a shared worker for all tabs got slower with every run. It is about speed and memory, not about taps or reach. We did not run a study of thumb reach or of target size on a phone, and most of our screenshots are from an emulated iPhone 13 in Chromium (CLAUDE.md says to say so). The goal of under 100 ms from a tap to the answer drawn is measured: the editor's keystroke is 44 to 61 ms at the median and the worst 179 ms; opening Edit on the RFI app is about 514 ms (notes/ui-goals.html, software Chromium).

**Checking our own CSS against the numbers.** The shared stylesheet is not uniform. The `thumbs` buttons are 54 px, the editor's key row buttons 40 px, the editor's tool buttons 44 px, and the default `.v-button` has a minimum height of 38 px, with the text boxes and pickers at 40 px. Some small controls are lower: reaction and cite chips 26 px and 12 px type with padding around, board and bar buttons 30 to 36 px. Against Apple's 44 and Material's 48 several are under; against WCAG 2.2's 24 by 24 CSS pixel minimum (chapter 11) they pass. We read the CSS; we did not measure rendered sizes on a device. A student should treat this as a list of controls to review, and the platform numbers as a minimum.

**Thumb reach.** We did not use Hoober's figures in a design review; the actions are at the bottom because the owner's goal says so. The assistant's later design for the editor (round 31) puts the segmented control at the bottom for the same reason.

**Dense on a desk, cards on a phone.** The goal is that a list of records is a grid at a desk, and the same records as cards on a phone. A table shows each cell's label on a phone as a card layout (`2/host/tab.js`, round 17), and the ui-goals note admits PATH is still a tall card per activity on a desk.

## 6. Exercises

1. **Explain.** Why does TODAY's Later button sit near the bottom but look quieter than the actions of the record?
2. **Try.** Open DevTools in a desktop browser, choose a phone size, and open 2/apps/app.html?name=today. Use the inspector to read each button's height. Compare each against 44 points and 48 dp and list any that are under.
3. **Argue.** A feed that ends makes it easy to finish and impossible to catch up on what is after the end. Would you add a way to see the rest, and if so how would you keep it from becoming the feed it replaced?

## 7. Sources

- Apple, design tips (44 by 44 points): https://developer.apple.com/design/tips (search only).
- Google, Material Design, applying density (48 by 48 dp): https://material.io/design/layout/applying-density.html; Google accessibility help on touch target size: https://support.google.com/accessibility/android/answer/7101858 (search only).
- Steven Hoober, How Do Users Really Hold Mobile Devices? UXmatters, 18FEB2013: https://uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php (checked by search 07DEC2026).
- Luke Wroblewski, *Mobile First* (A Book Apart, 2011): https://abookapart.com/products/mobile-first (search only).
- TikTok: nothing cited; we describe only what a person sees.
- In the repo: notes/ui-goals.html; notes/measured-on-my-phone.html; docs/DECISIONS.md decision 89; docs/rounds/21-today-revision-1.md; docs/rounds/31-editor-redesign.md; 2/host/tab.css; 2/apps/app.html.
