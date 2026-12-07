# Round 31: the editor redesigned (07DEC2026)
The owner, looking at the Sprout 2.0 editor: "Improve editor. This isn't an iPhone 3G app." On a phone the first line
of code came after a full screen of chrome (the site bar, a paragraph, a big title, two big buttons, a sentence, fifteen
page chips, a new-page box); every line sat in its own rounded card; values were printed twice; no preview beside the
code on a wide screen. This round makes it a modern code editor, on a phone and at a desk, still written in Sprout
with the shared view words, and still the same editor inside every app's Edit.

## The plan (talked through before building)

### At a desk (900 px and wider)
```
 TaskIAP 2.0 · Sprout editor                                                  Find
 [counter ▾]  version 3, changed      Run ⌃↵   History   Save ⌃S   Blocks   Inspect ⌃I
 Not saved yet: start count changed from 0 to 7
┌────────────────────────────────────────────────┬┬────────────────────────────────┐
│  1  title : "Counter"                          ││  Count: 7                      │
│  2  kind : "app"                               ││  [Add one] [Take one]          │
│  3  start : [count : 7]          [count : 7]   ││                                │
│ •4  about : "…{start cont}…"  unknown name c…  ││   (the page running, live;     │
│  …                                             ││    or the caret's cell as      │
│ ───────────────────────────────────────────────││    blocks when Blocks is on)   │
│  Line 4: unknown name cont: did you mean count? [Use count]                     │
│ ┌ Inspect: start, line 3, 1 ms ─────────────┐  ││                                │
│ │ count 7 · worked out from …   > console    │  ││                                │
└────────────────────────────────────────────────┴┴────────────────────────────────┘
 Demonstration only. Pages and their versions stay in this browser.  © 2026 TaskIAP. Released under the MIT licence.
```
- One code surface: a slim gutter (line numbers, a red dot on a line with a mistake), the editor's own colours, 14 px
  monospace at 1.5. A line's value is ghost text at its end, cut off at the pane's edge; the full value is in the
  inspector, for the line the caret is on. Never twice.
- A mistake: a wavy underline at the spot (the word the message names, else the line), the message as the line's
  ghost text in red, and one strip under the code with the whole message and its one-tap fix (Use count, from the
  message's "did you mean", "write 40, without quotes", "write a - 1, with spaces").
- The top bar: the page's name is the page switcher (⌃P / ⌘P: the pages and a New page box), its version, Run
  (⌃↵: the page checked now, tests too, the preview started again), History (the versions in sentences), Save (lit
  while changed), Blocks (the right pane shows the caret's cell as blocks), Inspect (the inspector under the code).
  Each button shows its key; Escape closes a menu.
- Code left, the preview right, the line between them dragged to share the width.

### On a phone
```
 TaskIAP 2.0 · Sprout editor   Find
 [counter ▾] version 3   History  Save       sticky
 Not saved yet: start count …               one quiet line
  1 title : "Counter"
  2 kind : "app"
  3 start : [count : 7]   [count…
 •4 about : "A number…    unknown…
  …                                          (long lines scroll inside the code)
 Line 4: unknown name cont … [Use count]     only while there is a mistake
 [ Code | Preview | Blocks | Inspect ]       thumb reach, safe area
typing, the key row sits on the keyboard instead:
 line 3: [count : 7]                          the caret line's value, a name's example, or the mistake [Use …]
 [:] [:=] [[] []] [(] [)] [..] [|] ["] [{] [}] [indent]
```
- Code first: two slim bars, then code. One thing at a time under it (Code, Preview, Blocks, Inspect), in thumb reach.
- No sideways page scroll; a long line scrolls inside the code.

### Over an app (Edit)
The same editor; the preview is the app as it is now (its live records), its events going to the page's update,
nothing saved. On a phone, Preview shows it.

## What moves where
| Was | Now |
|---|---|
| A card a cell, Up/Down/Delete/Add below/Close on each | One text for the page; cells are its top-level fields (move a cell by cutting and pasting lines, as in any editor) |
| Value under each card, and again inline | Ghost text at the line's end; the full value in the inspector |
| The draw cell's card held the preview | The preview pane (right at a desk; Preview on a phone) |
| Fifteen page chips and a new-page box | The page switcher under the page's name (⌃P) |
| History list and draft offer under the title | History opens under its button; a draft is one line with Keep and Discard |
| "Line n doesn't read" banner | The dot, the underline and the mistake strip, where the line is |
| Profiler chip and "Worked out from" on the open card | The inspector, for the caret's cell |
| Blocks: a button on each card | Blocks: the caret's cell, in the right pane or the Blocks tab |
| Console over an app only | The inspector's console, for any page that runs |

## View words and host
- New view words: `top-bar` (a tool's compact bar), `menu` (a button that opens a short list), `segments` (a
  segmented control). `split` becomes two or three panes whose dividing line is dragged (at a desk), one at a time on
  a phone. A button's `key` both binds a shortcut (Mod-s is ⌘S on a Mac, Ctrl-S elsewhere; Escape) and shows it.
- `code-edit` grows: the whole page, its gutter, ghost values, errors with an underline and a fix, `caret` (the
  caret's line sent when it moves to another line) and `jump` (put the caret on a line). Only the lines that changed are
  painted again; colouring is kept per line.

## What goes
The card view word and its CSS (cards, focus, stale and pulse frames, the banner, the per-card tools), the editor's
card logic (focus, kept-cards, card-of, says, move, swap-cells, add, delete, new-cell, bare, typed, moved), the per-card
key reset, the `save` field of code-edit (a button's key does it), `pane`, the `.tabs` CSS, and the counter's empty
`requires : []` (an empty list says nothing; `requires` itself going is the owner's ruling, still open for the pages
that use it).

## Measured before
Browser (Chromium, software rendering here; a key typed to the worker's answer drawn, median of 20): the 200-line
notebook 70 to 84 ms; PATH (363 lines, over the app) 170 ms, worst 2.5 s. Node (the worker's check alone, round 28's
stress case): PATH 115 ms a key, worst 189 ms.
