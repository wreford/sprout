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

## What was built
- **The page is one text.** `editor.sp` holds the source, checks it whole (as before: the worker's check finds the cells
  and runs again only what an edit changed), and draws one `code-edit`. Its values are each cell's line values; a cell
  waiting on a mistake says "waits for start" at its line; while the page doesn't read, the last good values stay,
  dimmed, if the lines haven't moved. Blocks show the cell the caret is in (`here`), and an edit made with blocks
  replaces that cell's lines (`edited`). The inspector shows the caret's cell: its value whole, what it was worked out
  from, how long it took, and the console. Run (⌃↵) checks now, tests included, and starts the preview again.
- **The host.** `code-edit` paints only the lines a key changed (colouring kept per line), keeps a gutter beside the
  code, puts completion under the caret, sends the caret's line when it moves to another, and reads a mistake's spot
  and fix from the message (did you mean…; write a - 1, with spaces; write 40, without quotes); a message that names no
  word underlines the line and offers no fix, so a tap never replaces the wrong text. A button's `key` binds and shows
  its shortcut. `split` panes share the width by a dragged line, kept in this browser.
- **Shared view words:** `top-bar`, `menu`, `segments`; `split` changed; `card` and `pane` deleted. A view in a line's
  value reads as what it draws (`a heading "Count: 0"`), as the blocks already said it.
- **The editor itself has no time machine bar**: it edits pages, not records.
- Lines (editor and host): 432 added, 274 removed; the site tests 121 added, 111 removed (rewritten for one surface,
  each check kept); `card`, `pane`, the card frames, banner, pulse and per-card tools gone. The site test's check that
  only the changed cells run moved into the Sprout suite, where it is exact (`start about`).

## Measured after
The same machine, old and new served side by side, two rounds each (a key typed to the answer drawn, median of 20;
the machine is shared, so runs move 30 to 50%): the notebook 103 to 105 ms before, 46 to 105 ms after; PATH over the
app 203 to 238 ms before (worst 2.3 to 2.5 s, the check at rest), 184 to 205 ms after (worst 0.25 to 0.31 s). The tab's
own patch is 1 to 3 ms either way: the rest is the worker, mostly the check (PATH 115 ms a key in Node, unchanged), and
the preview drawn again. Not slower; the worst case much better. Software rendering only (Chromium here); iPhone
Safari emulated.

## Screenshots
`2/log/07dec2026-editor-{before,after}-{phone,desk}-{light,dark}.jpg` (390 px iPhone 13 emulated, and 1280 px).

## Open questions
- `requires` is still on the pages that use it (PULSE, the home and TODAY drive the apps through `"apps"`; the worker
  reads it); the owner's ruling says it goes. Removing it is its own change (the effects given by the cells around).
- A line's value comes from the check; the 100 ms key budget is still missed on PATH by the check itself. Next: check
  only the cells an edit touched before drawing, and draw the preview when typing rests on big pages?
- The error catalogue (docs/SPROUT-IMPROVEMENTS.md) should give a mistake's column and fix as fields; the editor reads
  the sentences until then.

Next revision: the editor's check while typing within the 100 ms budget on PATH (the check, not the surface).
