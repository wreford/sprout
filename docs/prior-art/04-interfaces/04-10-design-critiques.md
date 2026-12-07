# Chapter 10: Design critiques of AI-era interfaces

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

A critique is a way of looking at a screen that does not depend on liking it. Over several decades designers and researchers have written down tests a screen can be held against. A test is useful when two people can apply it and agree. Does this element show a state, an order or the next action? Can a person tell what the system is doing? Would the real user say it this way?

When a language model writes the interface, new faults show up, and they show up in bulk. A model has seen a great many pages, so it reproduces their common habits: a small tracked monospace label above every heading, a pulsing dot beside a status that never changes, a purple gradient, a line of copy about how clever the page is. None of these is wrong once. They are a fault because the same set appears everywhere, and because each one is decoration that says nothing about the task. A catalogue of such habits is a checklist you can apply before shipping.

## 2. Where it came from

**The catalogue we were pointed to.** The owner gave us a gist titled LLM UI Smells & How to Avoid Them, by a GitHub user named birep (https://gist.github.com/birep/bb865b2799d3f86d55fde62d7911afbb). An earlier session read it on 07DEC2026 through a fetch tool that returned a summary; the page showed only Last active December 7, 2026, and nothing about when it was first written or who its author is. The checking pass could not confirm any of it: searches for the title and the author's name found no result for the gist, so the eight smells below are as the earlier summary gave them and are unconfirmed by search. Our summary, in our words:

1. **Monospace eyebrows and tactical furniture.** Tiny uppercase monospace labels above headers or cards to look technical. Remove them when the header already explains the section.
2. **Context leakage in copy and headers.** The interface explains its own backend, architecture or prompt to the user, for example a note that all files are processed locally in the browser. Check each string for whether the user cares.
3. **Pulsing badges and fake telemetry.** Pulsing dots and status pills (active, verified, live, synced) on states that are normal and permanent. Keep badges for exceptional or in-flight states.
4. **Generic purple or aurora monoculture.** Default indigo or violet primary buttons, diagonal gradients and blurry background blobs. Use neutrals with one deliberate accent, and flat colour.
5. **Fingernail cards and card inception.** Cards with notched or pill tabs on their edges, and cards nested in cards on rigid grids. Separate with spacing, dividers and type.
6. **Emoji and icon over-decoration.** Emoji prefixes on headers, links and bullets. Use one consistent icon set where an icon adds clarity.
7. **Performative marketing copy.** Inflated verbs and taglines, and hints that repeat their buttons. Write literal copy that describes the task.
8. **The second-order tasteful-AI trap.** Over-correcting from purple into a predictable indie look: cream backgrounds, an editorial serif with mono type, terracotta or sage accents, decorative double slashes. Fit the design to the medium and the problem.

That is the catalogue as the page presents it; the examples after each name are the page's own, shortened.

**Nielsen Norman Group's heuristics.** Jakob Nielsen and Rolf Molich presented heuristic evaluation at CHI 1990 (Seattle, pages 249 to 256); that paper worked from a set of nine principles, not ten. Nielsen refined the list in 1994 from a factor analysis of 249 usability problems, which gave the ten that are still taught (checked by search 07DEC2026; one secondary page dates the final set to 2005, which we did not settle). The ten, as we know them (the names are from memory; the search results confirmed only the first two): visibility of system status; match between the system and the real world; user control and freedom; consistency and standards; error prevention; recognition rather than recall; flexibility and efficiency of use; aesthetic and minimalist design; help users recognize, diagnose and recover from errors; help and documentation. Kate Moran and Feifei Liu are credited with a later refresh of the names and examples; one blog says 2020, and we could not confirm that on the NN/g site. Nielsen's Wikipedia entry notes there has been no research-based validation of the list; a reader should keep that in mind.

**Dieter Rams's principles.** Rams, the industrial designer long associated with Braun, set down ten principles of good design, dated in different sources to 1973 or the late 1970s. As we know them: good design is innovative, makes a product useful, is aesthetic, makes a product understandable, is unobtrusive, is honest, is long-lasting, is thorough down to the last detail, is environmentally friendly, and is as little design as possible. Vitsœ's page lists them under these headings, in this order, and the search results confirmed all ten (checked by search 07DEC2026). Sources date the list to 1973 (the iF magazine) or the late 1970s (Vitsœ), so we leave the year open.

**Edward Tufte on chart junk.** In *The Visual Display of Quantitative Information* (Graphics Press, 1983) Tufte called visual elements that do not carry information chartjunk, and defined the data-ink ratio as the share of a graphic's ink that shows data. Critics, including Stephen Few, argue the original definition is too loose, and a 2013 post argues that maximizing the ratio literally gives nonsense; we read only summaries of these.

**Luke Wroblewski.** *Web Form Design* (Rosenfeld Media, 2008) and *Mobile First* (A Book Apart, October 2011). The second argues that designing for the small screen forces decisions about what matters (its Constraints chapter); we did not open it.

**Don Norman.** *The Design of Everyday Things* (first published in 1988 as *The Psychology of Everyday Things*, revised in 2013). Terms useful here: affordance (from Gibson), signifier (added in the revision to say what the affordance is for), feedback, and the gulfs of execution and evaluation: the gap between what a person wants and what the system offers, and the gap between what the system did and what the person can tell it did.

## 3. How it works

A critique is applied as a pass over the screen with a list. For each element ask the same three questions.

| Question | Source it echoes |
|---|---|
| What state, order or next action does this show? | Tufte (does the ink carry data?), Rams (as little as possible), Nielsen (aesthetic and minimalist) |
| Does the person see what the system is doing, in words they would use? | Nielsen (status, real-world match), Norman (feedback, conceptual model) |
| What does the person do next, and is it plain? | Norman (signifiers), Nielsen (recognition, help) |

If an element answers none, it is decoration. The test is a question, not a taste: two reviewers can agree whether a pulsing dot is beside a thing that is in flight.

## 4. What it got right, and where it falls short

**Right.** The catalogue is short, and each smell is checkable. It names the habits that make an interface look generated, and each fix is a deletion, which makes interfaces smaller. The older lists give a vocabulary: status, real-world match, unobtrusive, honest. They agree with each other more than their dates suggest.

**Short.** A checklist finds what is on the list. Passing every item does not make a screen good, and the gist itself, in its eighth item, warns against over-correcting into a new template. Heuristics are judgments: Nielsen's list is influential and, as noted, not validated. Tufte's rule, read to the letter, would strip useful redundancy. And a catalogue of AI habits is a snapshot: the habits change as the models do. We found nothing in the gist about accessibility, language, or work done outdoors, so a screen can pass all eight and fail a person in the field (chapter 11).

## 5. What TaskIAP took, changed or left alone

**The checklist in ROUNDS.md (07DEC2026).** The owner, after reading the guide, asked for its best parts in our words. docs/ROUNDS.md, under UI inspiration, now has a section titled No UI smells (the checklist), eight lines to check before a screen ships. They map to the gist like this.

| Gist's smell | TaskIAP's checklist line |
|---|---|
| 1 Eyebrows | No eyebrows: no monospace or tracked capitals above a heading |
| 2 Context leakage | No leaks: the screen never explains how it is built or the brief it came from; say what it means for the person |
| 3 Pulsing badges | Badges only for what is unusual; nothing pulses unless work is in flight |
| 4 Purple monoculture | One deliberate accent (blue); red only for late or wrong; green only for a satisfied constraint; no decorative gradients |
| 5 Cards and nesting | No cards in cards: space, rules and type |
| 6 Emoji | No emoji or symbols in controls and headings |
| 7 Marketing copy | Literal, humble copy; no slogans or jokes in warnings; no hint that repeats its button; no disabled button labelled with an instruction |
| 8 Second-order trap | no line of its own |

One line is ours and not the gist's: Motivated, every flourish shows a state, an order or the next action; otherwise it goes. That is the question in section 3 written as a rule. We have no line for smell 8. Whether our own pages fall into it is for a reader to judge; we make no claim either way.

**The audit (07DEC2026, 2/log.html and ROUNDS.md).** Every 2.0 screen, phone and desktop, was checked, and found 34 faults: 10 leaks, 16 badges for normal states, 2 nested boxes, 2 tracked labels, 1 symbol in a control, 2 of copy, and 1 second accent (purple for 2.0 only). The leaks included the time bar's Saved: seen-someone added and the demonstration's records shown as your change on every app, plain rules and no model connected in PULSE's name and answers, Saved as decision-N, and a worker and SQLite named in the editor's, the apps' and the front page's introductions. The badges included a today chip on 11 screens, 0 late on 4, and $0.00 rejected. All were fixed in shared places (the view words today-label and counts, the time bar's query, tab.css), not per app. The log's before and after screenshots are at 2/log/07dec2026-smells-*.jpg (home, RFIs, editor). The count of 34 and its parts are the repo's; we did not recount them against the screens.

A note on dates: the audit and its fixes are the 07DEC2026 entry in 2/log.html. The 06DEC2026 ui-goals note, a day earlier, had already listed its own gaps against the goals (PATH is not dense, PULSE's suggestions do not end, a date slips, a quarter of the first screen is a disclaimer); the two are one line of work.

**Where the older lists show up in the repo.** Nielsen's visibility of status is the time bar's receipt after a change (decision 94), and its error recovery is the standard set for error messages on 06DEC2026: every error a person can see says what went wrong, where, why, the values involved and a fix, after Elm and Rust (ROUNDS.md, Error messages), with a test holding every message to it. Rams's as little design as possible and Tufte's chart junk are in the owner's rule colour only for meaning (notes/ui-goals.html: red for late or critical, blue for an action or a selection, green only for a satisfied constraint), in nothing endless, and in Fewer lines, not cleverer ones (CLAUDE.md). Norman's gulf of evaluation is the goal Every number traceable: tap a number and see what it came from. The ui-goals note admits it is not met for WHAT-IF's sentence. Wroblewski's point that the small screen forces priorities is the goal one thing at a time on a phone (chapter 5).

**What we did not do.** We did not ask outside users to apply the checklist, so we cannot say how repeatable it is between reviewers. The disclaimer that takes a quarter of the first screen on a phone is a standing rule (CLAUDE.md: every workspace app carries it), and the ui-goals note says it should not need four lines; the note is a fault we know of and have not fixed.

## 6. Exercises

1. **Explain.** Take the smell Context leakage and give one example from this repo's list of leaks, and the person-facing sentence that replaced it.
2. **Try.** Pick one 2.0 app, open it on a phone-sized window, and go down the eight checklist lines in ROUNDS.md. Write down any you find, with the line it breaks. Compare with a classmate's list.
3. **Argue.** The gist's eighth smell warns that avoiding purple can lead to a different template. Is a checklist that says what to remove the right tool to avoid that, or does it make the next template? Name a test that does not depend on the checklist's own vocabulary.

## 7. Sources

- birep, LLM UI Smells & How to Avoid Them (GitHub gist): https://gist.github.com/birep/bb865b2799d3f86d55fde62d7911afbb (address given by the owner; read on 07DEC2026 through a fetch tool that returned a summary; not found by search in the checking pass, so unconfirmed).
- Nielsen Norman Group, 10 Usability Heuristics for User Interface Design: https://www.nngroup.com/articles/ten-usability-heuristics/ (the 1994 refinement and the 249 problems checked by search 07DEC2026 through https://jakobnielsenphd.substack.com/p/usability-heuristics-history ; the 1990 paper's page range from https://blogs.fu-berlin.de/hci2023/files/2023/06/Nielsen-and-Molich-1990-Heuristic-evaluation-of-user-interfaces.pdf ; the full list of names is from memory).
- Dieter Rams's ten principles: https://ifdesign.com/en/if-magazine/dieter-rams-10-principles-for-good-design (search only); Vitsœ, Good design: https://www.vitsoe.com/gb/about/good-design (checked by search 07DEC2026; page text reported as CC-BY-NC-ND 4.0).
- Edward R. Tufte, *The Visual Display of Quantitative Information* (Graphics Press, 1983); overview: https://en.wikipedia.org/wiki/Chartjunk (book not opened).
- Luke Wroblewski, *Mobile First*: https://abookapart.com/products/mobile-first ; *Web Form Design*: https://lukew.com/resources/web_form_design.asp (search only).
- Don Norman, *The Design of Everyday Things*: https://jnd.org/the-design-of-everyday-things-revised-and-expanded/ (search only).
- In the repo: docs/ROUNDS.md (UI inspiration, No UI smells, Error messages); 2/log.html (07DEC2026 and its before and after images); notes/ui-goals.html; docs/DECISIONS.md decision 94.
