# Chapter 0: Introduction to Part 4, Interfaces: how people and models work with it

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## What this part is about

Other parts of this book cover what TaskIAP and Sprout compute and how they store it. This part covers the other end: how a person, or a language model, actually works with it. The aim, from the owner's note of 04DEC2026 in CLAUDE.md, is ten people, with some help from language models, able to run a very large project. That sets the test for every screen in this part. A screen earns its place if it helps one of those ten people, on a phone in the field or at a desk with a keyboard, find the one thing that needs them, do it, and trust the number they are looking at.

Nothing in the interfaces below is new on its own. The owner's own note says so, of the six pieces of software it takes ideas from: none of it is new, and each does part of it better than anything else (notes/ui-goals.html, 06DEC2026). Chat bots, boards, notebooks, inboxes, short feeds, stacks of cards, code editors, time machines, calendars and checklists of design faults all existed before TaskIAP. What this part does is describe each, say where it came from, say what it got right and where it falls short, and then say exactly what TaskIAP took, changed or left alone, with the files and decisions to check.

## The twelve chapters

1. [Chat as an interface to apps](04-01-chat-as-interface.md): slash commands, bots, ChatOps, and PULSE.
2. [Boards and cards](04-02-boards-and-cards.md): Kanban, Trello, Basecamp, and TaskIAP's grid and board.
3. [Notebooks and the spreadsheet](04-03-notebooks-and-spreadsheets.md): VisiCalc, Excel, Jupyter, Observable, and the monthly report.
4. [Outlook, email and the inbox](04-04-inbox-and-today.md): triage, the ball in court, Getting Things Done, and TODAY.
5. [Short feeds and phone interfaces](04-05-feeds-and-mobile.md): one thing at a time, thumb reach, touch targets.
6. [HyperCard, Smalltalk and end-user programming](04-06-end-user-programming.md): why every app has an Edit button.
7. [Code editors](04-07-code-editors.md): Emacs and vi to the Language Server Protocol, and the editor redesign of 07DEC2026.
8. [Time machines and undo](04-08-time-machines-and-undo.md): history as part of the data.
9. [Notifications, calendars and the day](04-09-calendars-and-the-day.md): calendars, the working calendar, huddles.
10. [Design critiques of AI-era interfaces](04-10-design-critiques.md): the LLM UI Smells catalogue and older heuristics.
11. [Accessibility and phones in the field](04-11-accessibility-and-the-field.md): WCAG 2.2, VoiceOver, offline.
12. [Human-AI collaboration](04-12-human-ai-collaboration.md): AI proposes, people apply, and what the literature says.

A one-page [summary of the whole part](04-99-summary.md), with a glossary, closes it.

## How to read it

Each chapter has seven sections: the idea; where it came from; how it works; what it got right and where it falls short; what TaskIAP took, changed or left alone; exercises; sources. Read section 5 with the repository open. It says what the code does today, and where the owner's notes describe an aim the code has not yet reached, it says that too. Three such gaps are worth knowing before you start, each found while writing: dragging a card to Answered is not yet held to the rule that Answered means someone answered (chapter 2); the context menu for senders and implementors is agreed and not built (chapter 6); and offline use of the main site means the download or a tab already open, since the site has no service worker of its own (chapter 11).

## A note on evidence

We checked every date, name and figure we could against a source and say in each chapter's list which pages we actually opened and which we saw only as a search result. Where a source could not be reached from our session (Nielsen Norman Group, Vitsœ, Slack's own site), we say so, and anything we say from memory is marked. Measurements of TaskIAP itself were taken in software Chromium or on the owner's iPhone, as each chapter says; the iPhone screenshots in the repo are mostly an emulated iPhone 13, which CLAUDE.md asks us to say.

Acronyms are used as the project uses them: its glossary is at the end of the [summary](04-99-summary.md) for the terms this part introduces. We describe, we do not rank, and we do not claim that a thing is ours when someone else did it first.
