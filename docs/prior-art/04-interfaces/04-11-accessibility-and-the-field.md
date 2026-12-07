# Chapter 11: Accessibility and phones in the field

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

An interface is accessible when the people who need to use it can. That includes people with low vision or none, people who cannot hold a finger steady, people who cannot hear, people who use a keyboard or voice instead of a pointer, and people who are temporarily limited: one hand full, bright sun on the glass, a cold morning, a poor signal. The last group is large on a construction site, so the work on accessibility and the work on field use are mostly the same work.

The specification most teams work to is WCAG, the Web Content Accessibility Guidelines of the World Wide Web Consortium (W3C). It is written as numbered success criteria at three levels of strictness: A, AA and AAA. Most legal and procurement requirements point at AA.

Offline use belongs here too. A site with no signal, or a tunnel, or a basement, is a place where an interface that needs the network is not accessible at all.

## 2. Where it came from

WCAG 2.0 was a W3C Recommendation in 2008 (from memory; we did not check), WCAG 2.1 followed in 2018, and WCAG 2.2 was published on 05OCT2023 (the date given by Smashing Magazine's July 2024 article on target sizes, through search). The points that matter to a phone interface:

- **1.4.3 Contrast (Minimum), Level AA.** Text and images of text need a contrast ratio of at least 4.5 to 1; large text (18 point and larger, or 14 point bold and larger) needs at least 3 to 1. The W3C's understanding page also says computed values are not rounded: 4.499 to 1 does not pass. Level AAA (1.4.6) asks 7 to 1.
- **2.5.8 Target Size (Minimum), Level AA**, new in 2.2. Pointer targets must be at least 24 by 24 CSS pixels, or have enough spacing: a 24 pixel circle centred on each undersized target must not touch another target or its circle. There are exceptions, including links inside a sentence. The W3C's page advises aiming higher for important controls.
- **2.5.5 Target Size (Enhanced), Level AAA**, from 2.1, 44 by 44 CSS pixels. Level AAA and 44 by 44 were confirmed by search 07DEC2026 through Smashing Magazine; W3C's own text for 2.5.5 did not appear in the results.

Platform makers set larger numbers for their own systems: Apple 44 by 44 points, Google's Material 48 by 48 dp with 8 dp between (chapter 5). Both are design guidance; the WCAG figure is a conformance minimum.

**VoiceOver** is the screen reader built into Apple's systems. It reads each control's accessible name and role aloud and lets a person move between elements with swipes. Apple's documentation, as read through search on 07DEC2026, says that labelling buttons, text fields and other controls is what lets VoiceOver, Speak Screen and Voice Control reach an app's functions, that a good label is short and informative, and that you should test by turning VoiceOver on and moving through the interface. Those pages are about native apps; we found no Apple page for web content in this session.

**Offline.** A service worker is a script a browser runs between a page and the network; it can keep copies of files so a site opens with no signal. It is a standard web feature that games in this repo use.

## 3. How it works

A short practical checklist for a phone interface, built on the above:

| Need | Check |
|---|---|
| A control a finger can hit | at least 24 by 24 CSS px at the very least, and aim for 44 to 48 |
| Text a person can read | 4.5 to 1 contrast, and larger text for key figures |
| A screen reader can use it | every control has a name; headings are real headings; order follows reading order |
| A person can enlarge text | the page does not block zoom or overflow when text grows |
| Motion is optional | respect the reduced-motion setting |
| Colour is not the only signal | late is shown by a word as well as red |
| It works with the network away | files are kept, and edits wait until there is a signal |

On gloves and glare: we looked for published guidance in this session and found none we can cite for construction. A search turned up glove makers' notes that most thin or carbon-coated gloves work on capacitive screens but results vary by device, a patent that says targets should be made bigger for a gloved touch, and a study of cold-induced loss of finger dexterity on smartphones that found adjusting a target's effective size helped; none gives dimensions or tested construction workers. We therefore make no figure of our own. The honest position is that bigger targets, high contrast and fewer precise gestures are all plausible and are not measured here.

## 4. What it got right, and where it falls short

**Right.** WCAG gives a shared, testable standard, and the 2.2 target size criterion puts a number on something that used to be taste. Contrast ratios are mechanical and can be tested by a tool. Platform guidelines express hard-won experience. Screen readers and Voice Control mean a well-labelled page works for people who never look at it.

**Short.** Passing WCAG does not make a page usable by a person with a disability, and no conformance test replaces watching a user. The target criterion's spacing exception lets small targets pass if they are far apart, which does not help a gloved thumb. WCAG says nothing about sunlight or gloves. Offline support needs real design, because edits made offline can collide with edits made elsewhere.

## 5. What TaskIAP took, changed or left alone

We have not run an accessibility audit and say so first. What follows is what we found by reading the code, and none of it is a claim of conformance.

**Labels.** `2/host/tab.js` sets an `aria-label` on text boxes from the app's hint (`text-box`, `text-area`, `prose-box`), on sliders, and on the blocks editor's groups and the live regions (`aria-live="polite"`) for what a step gives. In `2/host/sheet.js` each board card has a role of button and an `aria-label` that says to tap to turn it over and to hold and drag to move, with Alt and an arrow key on a keyboard, and a grid cell edit has an aria-label with its column name. The shell's page sets `lang="en-CA"`. We counted 17 `aria-` uses in `tab.js`, which is not a coverage measure. Whether a screen reader can use an app end to end is untested by us.

**Colour and meaning.** Colour only for meaning (notes/ui-goals.html); a late record carries a chip with the word late as well as red (`late-chip`, `due-chip` in `2/host/view.sp`). The syntax-highlighting experiment (notes/syntax-highlighting-experiments.html) rendered its variants in greyscale as a stand-in for readers who do not see colour the way the author does, found today's editor lost almost everything, and concluded that whatever shows a path or a target cannot depend on colour. The CSS has dark and light schemes (`prefers-color-scheme`), and the page honours reduced motion for the board's reflow and PULSE's slides (`prefers-reduced-motion` in `2/host/tab.css` and `sheet.js`). We found no automated contrast test in the repo (searched the site suite and tests), so contrast is unmeasured against 1.4.3.

**Target size.** See chapter 5: the shared CSS sets minimum heights from 26 px to 54 px by control, several under 44, and a few (the id chips in prose, and the id buttons on a record's line) set a minimum height of 0 and rely on padding, so they may be under 24 px; whether the spacing exception saves them we did not work out. We did not measure rendered sizes. The stylesheet probably meets WCAG 2.2's 24 px minimum for most controls and does not meet Apple's and Google's larger figures everywhere. Text boxes use 16 px type, which is what stops iPhone zooming into a field (a comment in `tab.css` says so for the code editor).

**Zoom.** `2/apps/app.html` sets the viewport to `maximum-scale=1`. Pinch-zoom is a way people with low vision enlarge a page, and a viewport that caps scale can take it away on browsers that honour it. We have not tested what Safari does and note this as a concern for the owner to decide, since it may have been set to stop the page jumping when a field is focused.

**The keyboard.** The ui-goals note says the desk has almost no keys. Since then: Find opens with Ctrl-K or Command-K (round 22) with arrows and Escape; the editor has Run, Save, History and Inspect keys shown on each button (round 31); the board moves a card with Alt and an arrow; the grid works with arrows, Enter and Tab (decision 90). Those keys help people who do not use a pointer. A note on drift: the ui-goals note (06DEC2026) lists the switcher as still to come, and the round 22 entry for the same day says it was built; read the note as written before it.

**Offline.** There are four pieces, and they are different.

1. *The download (decision 58, 02DEC2026).* The download page packs the main site into one HTML file of about 4.6 MB, built in the visitor's browser from the live site; it opens with a double-click, inside a firewall or with no network (`offline/`, `download.html`). Its data live in SQLite in memory with an IndexedDB copy, and say so in a banner (decision 55), since a worker of modules cannot start from a file.
2. *The store.* In a browser, 2.0's records live in SQLite with the opfs-sahpool file system in a worker, so they stay on the device. Safari's private windows have no such file system; the fallback is SQLite in memory with an IndexedDB snapshot and a plain banner that nothing lasts (CLAUDE.md; decision 55).
3. *1.0's PULSE.* Reports wait in an outbox kept in IndexedDB, falling back to localStorage, and go when there is a signal (`pulse/app.js`; decision 67). 2.0's PULSE does not yet have the outbox (round 17 lists it under what 1.0 does better).
4. *A service worker for the site.* There is none for the main site. The file `sw.js` at the site's root only unregisters any old worker, clears caches (the games' own are kept) and reloads open pages. A few games (for example `sprig/`, `orbit-garden/`, `lily-and-chester/`) register their own service workers so they play with no connection; their comments cite decision 118, which we could not find in docs/DECISIONS.md (it ends at 96). So an installed or open app works offline once loaded in the sense that its data are on the device, but a fresh load of a page with no signal and no download will fail. The honest statement is that offline use today means the download, or a tab already open.

**Gloves and glare.** We do not know that anyone has tested the apps with gloves or in sun. The owner's measurements were on an iPhone indoors; nothing in the repo measures contrast in sun, and we cite no source for it.

**Left alone.** Voice input (the lab's experiment 6, speaking to PULSE, was tried in text only and the microphone is to be tried on the owner's iPhone, decision 87), and captions or alternatives for media.

## 6. Exercises

1. **Explain.** What does a 24 by 24 pixel minimum with a spacing exception allow that a plain 24 pixel minimum does not, and why might that not help someone in work gloves?
2. **Try.** Open any 2.0 app with a screen reader (VoiceOver on an iPhone or Mac, or another reader you have) and move through the first screen. Note each control that is read as just a button or has no name, and propose a label.
3. **Argue.** The viewport is set not to scale. Argue for keeping it, and for removing it, in terms of someone on a ladder and someone with low vision.

## 7. Sources

- W3C, Understanding SC 2.5.8 Target Size (Minimum): https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum ; Understanding SC 1.4.3: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html (checked by search 07DEC2026).
- Smashing Magazine, Getting To The Bottom Of Minimum WCAG-Conformant Interactive Element Size (July 2024): https://smashingmagazine.com/2024/07/getting-bottom-minimum-wcag-conformant-interactive-element-size/ (search only; used for the WCAG 2.2 date).
- Apple, Human Interface Guidelines on VoiceOver: https://developer.apple.com/design/human-interface-guidelines/voiceover ; Supporting VoiceOver in your app: https://developer.apple.com/documentation/uikit/supporting-voiceover-in-your-app (search only).
- Gloves and touchscreens: https://www.ishn.com/articles/107161-finding-the-right-glove-compatible-with-touchscreen-technology (a trade article; search only, used only for the general statement).
- WCAG 2.0 and 2.1 dates, and 2.5.5's text: not verified.
- In the repo: docs/DECISIONS.md decisions 55, 58, 67, 87; notes/syntax-highlighting-experiments.html; notes/ui-goals.html; 2/host/tab.js; 2/host/sheet.js; 2/host/tab.css; 2/apps/app.html; offline/; sw.js; pulse/app.js.
