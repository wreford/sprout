# Chapter 2: Boards and cards

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

A board shows work as cards sitting in columns. The columns are stages, left to right: not started, in progress, done. A card moves across as the work does. At a glance you see how much is in each stage, and where things pile up. This is the quickest way most people know to show where things stand.

Two ideas hide in it. The first is that the board shows a limit: if too many cards sit in one column, something upstream is outrunning something downstream. The second is the back of the card: flip it and everything about that one thing is there. A board is a summary; the card is a door to the detail.

## 2. Where it came from

Kanban is a Japanese word for a signboard or card. In manufacturing it names a system in which a later step pulls parts from an earlier one by sending a card back. It came out of Toyota under Taiichi Ohno. Sources disagree on dates: some say the 1940s, and a more detailed history we read (a secondary source, dated by us 07DEC2026) places Ohno's machine-shop practice in the 1950s, with use across Toyota's plants by 1963. We cannot settle that here, so we say only that it grew at Toyota in the middle of the twentieth century.

David J. Anderson brought the idea to knowledge work. Secondary sources say he designed a pull system for a Microsoft sustaining engineering team in October 2004, and he wrote the book *Kanban: Successful Evolutionary Change for Your Technology Business* (2010). Software teams adopted boards with columns and a limit on work in progress.

Trello, made at Fog Creek Software, was announced by Joel Spolsky on 13SEP2011 (the date in the address of his post, joelonsoftware.com/2011/09/13/announcing-trello) and shown at TechCrunch Disrupt that month. It made the board something anyone could start in a browser.

Basecamp, the project tool from 37signals, takes a calmer line. Ryan Singer's book *Shape Up* (2019, free to read at basecamp.com/shapeup) describes six-week cycles, work shaped before it is bet on, and Hill Charts, which show a piece of work as a dot on a hill: uphill while the unknowns are being worked out, downhill once it is only execution. A podcast interview we found has Singer saying Hill Charts formalized something the team had done by feel before the book, so we do not give the book as their origin.

## 3. How it works

A plain board:

```
  Draft        Open         Answered     Closed
 +-------+   +-------+    +-------+    +-------+
 |rfi-007|   |rfi-004|    |rfi-002|    |rfi-001|
 +-------+   |rfi-005|    +-------+    +-------+
             +-------+
```

Each column is a value of one field on the record (here, status). Moving a card is changing that field. Three ideas make boards work:

- **Pull, not push.** In Kanban, work is pulled into a stage when there is room. A limit on cards per column makes the room visible.
- **Cards are small.** A card shows a title and one or two marks (a date, a person). Everything else is on the back.
- **The column is the state.** There is no separate status report; the picture is the status.

Hill Charts add a second picture for a different question. A column says where a task is. A hill says how sure we are about it. A task can be in progress and still stuck on the uphill side.

## 4. What it got right, and where it falls short

**Right.** A board is quick to read and quick to teach. It makes a pile-up visible without a report. A card's back keeps the summary short without losing the detail. Moving a card is a satisfying, direct action on a touch screen. Shape Up's hill shows something a status word cannot: confidence.

**Short.** A board shows one field. Two things can sit in the same column for different reasons. Dragging a card hides what the move meant: moving a card to Answered does not say who answered or what the answer was, so the board can claim a state that no one has earned. Colour labels with no words become a private code that only their author can read. Boards also do not scale: at a thousand cards the columns become scrolling lists, and the reader loses the at-a-glance quality that was the point. Kanban's limit on work in progress is a discipline; a tool can show a limit, but it cannot make a team keep it.

## 5. What TaskIAP took, changed or left alone

TaskIAP has a board and a grid as shared view words in `2/host/view.sp`: `sheet`, `grid` and `board`, with `view-as` to choose list, grid or board and `shown-as` to draw whichever was chosen. This is decision 90 (06DEC2026). The owner asked for Excel's grid and Trello's board as shared view words; the design is the assistant's.

**What we took.** Columns for each option of one field, cards that turn over to a back, and moving a card by dragging it. In `2/host/sheet.js` a card lifts after a quarter second on a finger (at once with a mouse), the columns roll when it is held near an edge, and it can also be moved with Alt and an arrow key. A tap turns it over; the back lists every field, each changed in place. The punch list (`2/apps/punch.sp`) and the RFI app (`2/apps/rfi.sp`) have both views, each in one line (`shown-as`). Screenshots are in 2/log.html (`06dec2026-board.jpg`, `06dec2026-card-back.jpg`).

**What we changed.** Both views are drawn from one sheet: columns and rows worked out in Sprout, with each cell holding its value and its text as shown. Looking (sorting, filtering, flipping a card, scrolling) is the tab's job and is never kept or sent; this keeps a tap instant on a phone. Every change goes back as the app's own event, with the id, the part and the text, so the app's rules, its save and the change log apply as for any other edit. A column can be a formula, a step over the record written in Sprout and shown read-only. The board's back is the same columns as the grid, so one description serves both.

**What we left, and a gap we found.** The owner's ui-goals note (06DEC2026) says: I am leaving dragging a card as the way a status changes; answered has to mean someone answered, so a status moves through the app's own actions and TRACE names the person behind it. What the code does today is a mix. A drag sends the app's own `set` event for the status field, so the loop, the change log and the person's name apply. But reading `2/apps/rfi.sp` (the `set-field` word, around line 53), the set path checks only the subject and the days. We did not run a test that drags an RFI with no answer to Answered, so we cannot say what happens, but from the code nothing in that path asks whether an answer exists. The punch list has real buttons (Done, Checked, Not done) beside the board. So the goal in the note and the code are not yet the same, and a student should treat the note as the aim and the code as where we are.

The note also says no coloured labels with no words: the cards carry text chips (a date, a late mark) and colour only for meaning. Late is red; green is only for a satisfied constraint (CLAUDE.md).

**Where the Hill Chart idea went.** TaskIAP has no Hill Chart. The nearest thing is the schedule's forecast in PATH, which shows a finish as a spread (P50 and P80) rather than a date; that is a different instrument for a different question, and the schedule chapters in another part of this book cover it.

**Project home.** The project home (`2/apps/home.sp`, round 22, after Basecamp's home) is a page of tiles, one per app, each with its few figures, two across on a phone. That is the Basecamp half of the inspiration; it is not a board.

**Left alone.** Work-in-progress limits per column. A board per person. Colour labels. Unread counts.

## 6. Exercises

1. **Explain.** Why does TaskIAP send a dragged card's new column as the app's own event instead of changing the record from the board? Name one rule that would be bypassed otherwise.
2. **Try.** Serve the repo and open 2/apps/app.html?name=punch. Switch Show as to board. Drag a card, then tap it to see its back, and change a field there. Open the change log (the History under the record) and find both changes.
3. **Argue.** A board column can say Answered when no answer exists. Should the app refuse a drag to that column, accept it and flag the record, or hide the column until an answer is entered? Defend one, and say what a site superintendent on a phone in the rain would think of each.

## 7. Sources

- Taiichi Ohno and Kanban at Toyota, dates disputed: https://kanbantool.com/kanban-guide/kanban-history (secondary; Toyota dates disputed, and the Anderson 2004 and 2010 dates checked by search 07DEC2026 at https://smartsheet.com/lean-kanban-drives-success-manufacturing-software).
- David J. Anderson, *Kanban: Successful Evolutionary Change for Your Technology Business* (Blue Hole Press, 2010): publisher and year from a secondary source; book not opened.
- Joel Spolsky, Announcing Trello (13SEP2011): https://www.joelonsoftware.com/2011/09/13/announcing-trello/ (checked by search 07DEC2026: the post is dated 13SEP2011 and TechCrunch covered it at Disrupt).
- Ryan Singer, *Shape Up* (Basecamp, 2019): https://basecamp.com/shapeup (Hill Charts and their uphill and downhill meaning checked by search 07DEC2026 at https://basecamp.com/features/hill-charts ; the book's 2019 date is unchecked).
- In the repo: docs/DECISIONS.md decision 90; 2/host/view.sp (`sheet`, `grid`, `board`, `view-as`, `shown-as`); 2/host/sheet.js; 2/apps/punch.sp and rfi.sp; notes/ui-goals.html; 2/log.html and 2/log/06dec2026-board.jpg.
