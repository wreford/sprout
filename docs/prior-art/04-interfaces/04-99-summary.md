# Chapter 99: What the whole of Part 4 teaches

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## The lessons

1. **Make the commands findable where the work is.** Chat bots without menus fail on discovery. TaskIAP's answer is to read the commands from the apps' own pages, so a new app's buttons appear in the chat and on TODAY's cards with no extra work (chapters 1 and 4, decisions 85 and 89). The cost of that choice is that an app's page is now a contract.
2. **A board or a grid is a view of one store, never a copy.** The weakness of boards (a move that means nothing) and of spreadsheets (the fifth version in an inbox) comes from the view being the data. Sending every change as the app's own event keeps the rules and the log (chapters 2 and 3, decision 90). A student should check one open gap: a drag to a status is held to the app's rules only as far as the app checks them.
3. **A number should say where it came from.** Notebooks and live figures put the answer beside the working. The monthly report and the report's issue-and-freeze are the clearest case (chapter 3, decision 91). WHAT-IF's sentence is the case not yet met.
4. **Let the list end.** The inbox and the feed teach opposite things: an inbox has a finish line, a feed has none. TODAY ends with counts, and nothing loads after (chapters 4 and 5).
5. **One thing at a time on a phone, with the buttons under the thumb.** The platform minimums are 44 points (Apple) and 48 dp (Google); WCAG 2.2's is 24 CSS pixels. Our own stylesheet sits between them, and we did not measure rendered sizes (chapters 5 and 11).
6. **The tool you use should be the tool you can change, with a trail.** HyperCard's two modes are right; its missing history is not. An Edit button in every app, drafts only added, and Save making a new version is our reading (chapter 6, decisions 82 and 86).
7. **An editor should put the answer beside the question.** Values at the line end, a mistake underlined with its fix, and only the changed line redone (chapter 7). Colour alone should never be the signal.
8. **Keep history as data, and make undo a new change.** An append-only log, ordered by its own number and not the clock, gives undo, as-of and what-changed-since to every app at once (chapter 8, decision 94).
9. **A day is a working day.** A calendar needs a rule for which days count, and the rule is code, one copy (chapter 9, decision 81).
10. **A checklist of faults is a tool, and it finds what is on it.** The eight smells of the gist we were pointed to, and TaskIAP's own eight lines, found 34 faults in one audit. Older heuristics (Nielsen, Rams, Tufte, Norman) ask the same three questions: what does this show, does the person see what the system is doing, and what do they do next (chapter 10).
11. **Accessibility is part of field work.** WCAG's numbers are a floor, not a measure of use in gloves or sun, for which we found no source to cite. Offline use is real and today means the download or an open tab (chapter 11).
12. **Oversight is a design problem, not a rule.** Propose and apply is a level of automation; a person who clicks apply a hundred times a day is monitoring, which Bainbridge says people do badly. TRACE naming the person behind each change is what makes the record accountable (chapter 12, decision 59).

## What is ours, and what is not

Most of this part is other people's ideas, named in each chapter. What we would claim as TaskIAP's is narrow and is, in each case, a combination or a specific rule: reading an app's commands from its own page and using the same finder in chat, in TODAY and in the editor (decisions 85 and 89); one sheet worked out in Sprout and looked at in the tab, with each change going back as the app's own event (decision 90); a time bar drawn by the host so no app writes one, with undo as a new change ordered by the log's number (decision 94); and the plain rule that nothing writes records except through the loop, with the person named. None of these is new in principle (command lines derived from interfaces, undo as a new log entry in a system like git, boards and grids as views); we say plainly that we did not survey prior work in each.

## Gaps found while writing (each stated in its chapter)

- Dragging a card to Answered does not check that an answer exists, as far as `2/apps/rfi.sp` reads (chapter 2).
- The notebook-and-spreadsheet idea in docs/SPROUT-IDEAS.md (idea 9, edits written back as Sprout) is a proposal; the grid built is a different thing (chapter 3).
- Email in and out, follow-up flags and timed events are planned and not built (chapter 4).
- Several controls are under Apple's 44 points; some may be under WCAG's 24 pixels (chapters 5 and 11).
- The senders-and-implementors context menu is agreed (ROUNDS.md) and no handler was found (chapter 6).
- The path underline and bold target the syntax experiment leaned to is not in the code (chapter 7).
- No calendar or heat map in 2.0 yet; Ontario's holidays are in the engine (chapter 9).
- The viewport is set to a maximum scale of 1 (chapter 11).
- Grants for AI to apply changes are decided and not built; the table column exists (chapter 12).
- The games' service workers cite decision 118, which is not in docs/DECISIONS.md (chapter 11).

## Glossary of terms introduced in this part

Acronyms here are expanded once, in this glossary.

- **AA, AAA (WCAG levels).** Conformance levels of the Web Content Accessibility Guidelines; AA is the common legal target.
- **Ball in court.** Who has to act next on a record (us, the designer or the owner).
- **ChatOps.** Running operations by typing commands into the team's chat room.
- **CHI.** The ACM conference on human factors in computing systems, where the Human-AI guidelines were presented.
- **CORE.** TaskIAP's workspace and engine (the records, the loop and the log).
- **CSS pixel.** The unit web pages use for lengths on screen; WCAG's target sizes are in it.
- **dp, point.** Density-independent units used by Android (dp) and Apple (point) for sizes on screen.
- **Edit.** The button in every 2.0 app that opens the Sprout editor over the app.
- **FMC.** Full Monte Carlo, TaskIAP's forecast of a schedule's finish and cost.
- **Ghost value.** A line's value shown quietly at its end in the editor.
- **GTD.** Getting Things Done, David Allen's method of capture, clarify, organize, reflect, engage.
- **Heat map.** A grid of days or items shaded by a count.
- **Hill chart.** Basecamp's picture of work as a dot on a hill: uphill while unsure, downhill when it is only execution.
- **Huddle.** A short daily meeting at the start of a shift.
- **LSP.** Language Server Protocol, a message format an editor uses to ask a language server for completions, errors and definitions.
- **P50, P80.** The finish dates (or costs) that half, or eight in ten, of the forecast's runs came in at or before.
- **PATH.** TaskIAP's schedule app (Plan, Assess, Track, Hedge).
- **PPC.** Percent plan complete: commitments done divided by commitments made, a Last Planner measure.
- **PSW.** Parasuraman, Sheridan and Wickens, authors of the 2000 levels-of-automation model.
- **PULSE.** TaskIAP's chat and field capture.
- **RFI.** Request for information.
- **Smell.** A repeated, checkable fault in an interface, from the gist's term.
- **Time bar.** The strip under every 2.0 app with undo, as-of and what changed since.
- **TODAY.** TaskIAP's feed of what needs you, one card at a time.
- **TRACE.** TaskIAP's record of who made each change and by what authority.
- **WCAG.** Web Content Accessibility Guidelines, from the World Wide Web Consortium (W3C).
- **WHAT-IF.** The schedule's what-if, a fork of the page's state applied only by a person.
