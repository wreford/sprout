# Chapter 8: Time machines and undo

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

Every tool people trust with their work lets them go back. The ways differ in what going back means. Undo takes back the last thing you did. A history lets you look at an earlier state and perhaps return to it. A time machine shows the whole thing as it was on a given day. A debugger that records every step lets you move through a program's past to find where it went wrong.

They share one need: the system must keep what happened, not only what is now. The difference between a system that overwrites and one that only adds is the difference between being able to go back and not. For a construction record, where who changed what and when can be a matter of contract, the second kind is not a luxury.

## 2. Where it came from

**Apple Time Machine.** Apple previewed it in a press release dated 07AUG2006, as a feature of Mac OS X Leopard, which was then scheduled for spring 2007. As described by Computerworld, once an initial backup is made, it saves new and changed files every hour; current macOS keeps hourly backups for 24 hours, daily for a month and weekly after (search summaries; we did not open Apple's current page). Its interface is the notable part: you enter a view of the folder you are in and move back through its past.

**Google Docs version history.** As documented on Google's support pages (read through search on 07DEC2026): File, Version history, See version history shows earlier versions with a timestamp each, you can restore an earlier one (which replaces the current version, though the full history is kept), name versions and filter to named versions, with a limit of 40 named versions a document. Without edit permission you cannot see it. Google's page says Drive's file versions are a different thing from the history of a Docs file.

**Photoshop history.** Photoshop keeps a list of recent editing steps (its History panel) so you can step back to one. We did not verify when it was introduced and give no date. It is memory-limited: older steps drop off.

**Elm's debugger.** The time-travelling debugger was created by Laszlo Pandy (shown at the Elm Workshop 2013), and became part of Elm Reactor in 2014 through Michael James, according to the Elm project's own news pages; Evan Czaplicki's 2016 post The Perfect Bug Report describes the Elm 0.18 debugger, switched on with a --debug flag, with import and export of a session. Elm programs are written as a state, an update function that takes the state and a message and gives the next state, and a view. Because every change is a message, the debugger can record the list of messages and replay them to any point.

**Git.** Linus Torvalds wrote it in early April 2005, with a first release dated 07APR2005 (GitHub's and GitLab's 20-year histories), after the free licence of the version-control tool the kernel used was withdrawn. Every commit is a snapshot with a name derived from its content, and history is a chain of them. Git never forgets by default; a revert is a new commit.

## 3. How it works

Four mechanisms cover all of these.

| Mechanism | What is kept | Going back means |
|---|---|---|
| Snapshots (Time Machine, Docs, git) | the whole state, or the difference, at points in time | showing or restoring a point |
| An action list (Photoshop history) | the steps taken | undoing steps back to one |
| A message log (Elm debugger) | every input to the program | replaying inputs up to a point |
| Append-only log with undo as a new entry (git revert) | every change, never edited | adding a change that inverts an earlier one |

The last is the one that keeps the record honest. If undo deletes the change, the log lies: it says the thing never happened. If undo is a new change that restores the earlier version, the log says: this was done, and then this was undone, by whom, and when. A second property matters when many people edit: undo should be refused, with a reason, when someone has changed the thing since, rather than silently overwriting their work.

Order matters too. A device's clock can be wrong or set back, so a system that orders the past by clock time can reorder it. A system that orders by a number that only grows cannot.

## 4. What it got right, and where it falls short

**Right.** Time Machine made going back a place you can look at. Docs puts a history in a menu everyone can reach. Elm's design makes a whole class of bugs reproducible: send the same messages and you get the same state. Git proved that a log nobody can edit is a good foundation for collaboration.

**Short.** A snapshot says what the state was, not why. Photoshop's list is a short memory. Docs' history is a version of a document, and a document is not a database of connected records. Hourly snapshots miss what happened between them. And in most tools undo reaches only your own most recent step, and does not say who changed what in a shared project.

## 5. What TaskIAP took, changed or left alone

**The time machine (decision 94, round 26, 06DEC2026).** From the owner's queue item 4 (ROUNDS.md): undo and as-of from the change log, for every app at once. The host draws a time bar under every 2.0 app (view word `time-bar`, `2/host/view.sp`) with no line of code in any app. Three things in it:

- **Undo** takes back the last change you made: a turn of its own, routed like any event, whose changes keep each record's version before it again. The log only grows. The undo's event holds the turn it undid, and an undo is undone the same way. It is refused, with a reason, when someone changed the record since. This is the append-only undo of section 3, and it is git revert's idea applied to records. Decision 94's alternative, rejected: undo by deleting the change, since the log is only added to.
- **As of a date.** A slider and a date box read each record's last version up to the log's place for that date, the app's today is that day, the app is tinted and the band says As of 01MAR2027, looking back, and a save is refused, saying why. Now comes back in one tap. This is Time Machine's idea for records.
- **What changed since** you last looked, or since a date, as one sentence per record (ring 3's `change-said`).

**Order by the log's number, never the clock.** Decision 94 and the lab (docs/ROUNDS.md, 2/lab/ experiment 3): a date's place is just before the first change logged after it. This is the point of section 3 about clocks; the round also admits that people's changes keep the device's clock beside a 2027 demonstration, which is why CORE's seed logs earlier versions in the demonstration's calendar (`workspace/demo.js`, `past`).

**Measured.** In the lab (06DEC2026, Chromium with software rendering, not a phone), a record as of a date took 0.1 ms, a project's open RFIs as of a date 28 ms over 100,000 changes, and an undo written as a new change 2 to 3 ms (decision 87). In round 26 the RFI app looked back to a date and redrawn took 35 to 40 ms in the worker.

**Drafts of the editor (decision 82).** The Sprout editor's drafts are rows only ever added, and Save makes a new version of a page; History lists versions in sentences (round 31 notes the editor has no time-machine bar, since it edits pages, not records).

**Elm.** The shape of a 2.0 app is Elm's: a `start` state, an `update` of state and event giving the next state, and a `draw` of views. The repo records Elm as an inspiration only for its error messages (ROUNDS.md, Error messages: after Elm and Rust); we did not record a decision to copy the Elm architecture, and we cannot say whether the match was chosen or arrived by the language's rules (values cannot change). What follows from that shape is real: the host's tests send events to `update` and check the result (the apps' `tests` cells). We have no step-through debugger over a session's events as Elm does, though the loop keeps every event and its why-chain (decision 59). Replaying turns exactly, and timed, is item 13 in the queue and not built.

**TRACE and decision 59.** The change log names the person, and, for a change under a delegated grant, the chain of authority (docs/DECISIONS.md decision 59). An undo is a change like any other and names the person who undid.

**Known gaps (round 26, open questions).** While looking back an app's buttons still show, and a save is refused with why; greying them needs a view-wide read-only mark. PULSE marks a thread seen when opened, which is a save, so opening a thread while looking back is refused. Undo reaches your last change in any app, not only the open one. 1.0's assistant's Undo names the proposal it undoes, whereas 2.0's names the turn. A browser seeded before the demonstration's past was added has none (versioned demo data is pending).

**Left alone.** No Photoshop-style stack of recent steps (the log is the history), no snapshots (the log is replayed by queries), and no branching: git's branches have no equivalent here except WHAT-IF (decision 88), which forks the page's state without touching the store until a person applies it.

## 6. Exercises

1. **Explain.** Why does TaskIAP's undo add a change instead of removing one? What would a reader of the log lose if it deleted?
2. **Try.** Open 2/apps/app.html?name=punch. Change an item, then use Undo in the bar at the bottom and look at the History of the record. Then use the as-of slider to look back to 01MAR2027 and try to save something; read the message.
3. **Argue.** Undo is refused when someone else has changed the record since. Is that the right default for a site where two people work on the same item from different phones, or should the later person be offered a choice?

## 7. Sources

- Apple, press release 07AUG2006: https://www.apple.com/newsroom/2006/08/07Apple-Previews-Mac-OS-X-Leopard/ ; Computerworld on Time Machine: https://www.computerworld.com/article/1567126/inside-leopard-s-time-machine-backups-for-the-rest-of-us.html (the date and the spring 2007 plan checked by search 07DEC2026; Apple's June 2007 release moved Leopard to October).
- Google, Find what's changed in a file: https://support.google.com/docs/answer/190843 (search only).
- Elm, Time Travel made Easy: https://elm-lang.org/news/time-travel-made-easy ; The Perfect Bug Report: https://elm-lang.org/news/the-perfect-bug-report (search only).
- Git history: https://git-scm.com/book/en/v2/Getting-Started-A-Short-History-of-Git ; https://github.blog/open-source/git/git-turns-20-a-qa-with-linus-torvalds/ (search only).
- Photoshop History panel: not verified; no source listed.
- In the repo: docs/DECISIONS.md decisions 59, 82, 87, 88, 94; docs/rounds/26-time-machine.md; docs/ROUNDS.md (the queue, item 4); 2/host/loop.js; 2/host/view.sp (`time-bar`).
