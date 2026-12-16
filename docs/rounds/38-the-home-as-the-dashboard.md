# Round 38: the project home is the dashboard, first slice (16DEC2026)

The owner (16DEC2026): the slick wall screen is the home screen itself, not a separate Control centre (decision 128).
First slice, agreed before building: charts in the apps' tiles, Arrange (order and hidden tiles kept per person as a
record), and on the wall a three-week look-ahead strip and an announcement line.

## The charts
Six apps gained a `chart` word, each a spark chart (the home's bars, heights 1 to 8, 0 for none) with two labels and two tests of its own; a tile shows the one of its app.

- RFIs: the open RFIs by age from today (under a week, 1 to 2, 2 to 4, over 4 weeks). Demonstration: 8, 3, 0, 0.
- Punch: open items by trade, most first, up to 8 trades. Demonstration: one trade.
- Submittals: where they stand (submitted, under review, returned, approved). Demonstration: 8, 8, 0, 0.
- Schedule: people on site by week for twelve weeks from this Monday, the sum of the sizes of the activities running each week. Demonstration: 8, 3, then 1 for ten weeks.
- Portfolio: the milestones ahead, nearest first, taller when nearer. Demonstration: three bars, 03MAY2027 to 30NOV2028.
- Daily: the crews on the latest submitted report, one bar a trade. Demonstration (the page's own samples): 16APR2027, 15 on site.

Every chart wrote first time under the current rules. Each page: tests true on both engines, format reads back, blocks the same.

## The home
- A tile shows its app's chart under its figures when the app has a `chart` word taking one state (six of sixteen
  today); a tile without one is as it was. `tile` in view.sp takes an optional fourth input, the chart.
- Arrange, in the head: each tile becomes a row with Up, Down and Hide, the hidden ones listed under them with Show;
  Done ends it. The order and the hidden names are one `layouts` record a person (`layout-<person>`, the same person
  part as the reader's mark), applied when the home opens; a new app goes last. The home's receipt keeps layouts quiet,
  and its changes list leaves out layouts and announcements.
- The next three weeks: the activities in view not done that run today or start within 21 days, by the Monday of their
  week, each a chip of name and crew; nothing when there are none. On the wall it is one row of weeks between the knows
  and the tiles.
- A line for the wall: a box and Post, saved as one `announcements` record a project with who and when; the line shows
  under the box, and on the wall big under the head, where the box and Post are hidden.
- Checked at 1280 wide, on a phone, and on the wall at 3840x2160, 1920x1080 and a phone held landscape: one screen, no
  scroll, no page errors; the suite checks the chart, Arrange, the line and the strip.

## Also in this round: the visitor's pages, plainer (decision 129)
The owner: remove games, remove the language material, remove the cringe, and write the way they talk: bullet points,
simple direct language. The games, the editor, the IDE, Sprout beside Python, the lab's measuring and language pages and
the whitepaper are off every visible page (noindex, no links; the files stay). The Edit button shows only when asked
for. The pinned note no longer points at the whitepaper. The home page, About, the front page under 2/, the apps list
and the lab say what things are and what they do, in short sentences. The five-minute demo lost its last step, the one on
changing a page's source; four steps remain.

## After the round
- The home's first turn over the demonstration: about 1.4 s on this machine (1.25 to 1.9 s over the runs), unchanged within noise from
  before the charts; the figures turn grew from about 0.9 s to 1.1 to 1.5 s, two pages (Schedule and Portfolio
  schedule) now begun for their chart alone.
- The site suite, in the publish: passed before this went live (vp.sh pushes only on "all passed").

## Reflection
- No way to ask a word what it takes: `a get "chart" != none` says a page has the word, not that it takes one state;
  Org chart's takes two and stopped the home until the call was wrapped in `try`, which also hides a chart's real
  mistakes (L10 in `docs/SPROUT-PROBLEMS.md`).
- The reader refuses a local name that matches an effect word elsewhere on the page (`kept`); renamed (L11).
- The host marks a kid as the same by its place in the tree even when its parent's tag changed, so a row's title
  vanished; sidestepped with a class on the label; in the TODO.
- view.sp's examples are not run by the suite; one indexed a field that does not exist. Fixed; running them is in the
  TODO.
