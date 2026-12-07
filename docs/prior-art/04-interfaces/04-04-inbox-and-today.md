# Chapter 4: Outlook, email and the inbox

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

For most people who run a project, the inbox is the to-do list, whether they chose that or not. Things arrive, each one asks for something, and the list of things that ask is the day's work. That has good and bad sides. It is good because requests reach you without anyone having to learn a new tool. It is bad because the inbox is ordered by arrival, not by what matters; a request for a decision sits between a newsletter and a lunch invitation, and the sender's urgency becomes your priority.

Three ideas have grown up around the inbox. Triage is deciding quickly what each item is: act now, act later, someone else's, or nothing. Follow-up is marking an item you have sent or received so that it comes back when it is due. And the ball in court, a construction habit, is naming who has to act next. A request for information (RFI) is a good example: while the designer has not answered, the ball is with the designer; once it is answered, the ball is back with the contractor, who must close it.

A feed of what needs you is the inbox with the noise taken out.

## 2. Where it came from

Email is older than the web, and its clients have added folders, flags and categories over time (we did not research that history). Secondary sources date Outlook 97, the first Outlook, to January 1997 as part of Office 97 (16JAN1997 in one; checked by search 07DEC2026 at https://www.slipstick.com/outlook/history-exchange-windows-messaging-outlook-clients/), and say it replaced Schedule+ and the Exchange client. We did not verify other product details and so give none; what we describe below (an inbox, follow-up flags, a calendar beside the mail, and mail sent in and out of records) is the general shape, as we understand it, and a student should check Microsoft's documentation for the current feature set.

David Allen's *Getting Things Done* appeared in 2001 (confirmed by search; the author's site, gettingthingsdone.com/fivesteps, describes the method). At a factual level, Allen's method has five steps: capture what has your attention into a trusted place outside your head, clarify what each item is and whether it needs action, organize it where it belongs, reflect by reviewing regularly, and engage by choosing what to do next. His two-minute rule (do it now if it takes under two minutes) is a well-known part of the book; we did not re-check the book's wording for it.

Ball in court is a construction term, not an invention of software. In the repo, decision 80's mapping of 1.0's stored court gives the values Contractor, Designer, Owner and a dash, and the 2.0 RFI app shows them as us, the designer or the owner (docs/DECISIONS.md around line 964; 2/apps/rfi.sp).

## 3. How it works

A triage pass on an inbox:

```
  For each item, one of four:
    Do it now         (short)
    Put it away until a later day (it comes back)
    Pass it on        (someone else's ball)
    Drop it           (nothing to do)
  The inbox is empty when every item has been put somewhere.
```

The pattern gives three useful properties. Empty means empty: there is a finish line, which a feed that never ends does not give. Later is a real state with a date: the item leaves the screen and returns. And every item says what is wanted of you.

Three failure modes follow. Email makes the sender the prioritiser. The inbox mixes things that need you with things that merely mention you. And an inbox that never reaches empty teaches people to stop trying.

## 4. What it got right, and where it falls short

**Right.** Email is universal: everyone on a project, in every firm, has an address, so it is the one channel that reaches the owner, the designer and the trades without anyone's agreement. It leaves a dated record. Follow-up flags and a sensible Later turn an inbox into a reminder system. GTD's contribution is the discipline: a trusted list, a regular review, and the habit of naming the next action, and not only the subject.

**Short.** Email carries no structure. An RFI in an inbox is a paragraph of prose; the due date, the status and the ball are not data, so no one can ask which RFIs are late across the project. Attachments make copies. Threads fork. And an inbox does not know about the schedule or the cost: nothing in it says that this RFI is holding the stair.

## 5. What TaskIAP took, changed or left alone

The owner's UI-inspiration note (docs/ROUNDS.md, 06DEC2026) asked for Outlook, among others, in certain ways, and the assistant's reading was Outlook's triage, follow-up flags, calendar and email in and out for records (an RFI or a transmittal by email). Only part of that is built, and we say which.

### TODAY is the triage (decision 89, round 21)

`2/apps/today.sp` is one card the height of a phone screen: which app and how many are left, why this card is here in one plain line (for example Due 09APR2027, 10 days late, with Luc Gagnon), the record as every app can show it, and the actions of the record's own app as big buttons at the bottom, then Later and Skip. A swipe left skips and a swipe right puts the item away until the next working day, kept as a `later` record of the person. It asks the RFIs (with you or late), submittals (waiting on review), punch items (done, to check), changes (pending), meeting actions (open, due by today) and PATH (whether its P80 finish has moved since you last looked).

The feed ends. When the person has been through it, it says so, with counts by app (done, later, skipped), and nothing more loads. That is our reading of GTD's empty inbox and of the owner's goal, nothing endless (notes/ui-goals.html). No person is ranked: records are put in order by ring 3's `ranked`, and the decision says so.

**The ball in court is the filter.** Which records need you is TODAY's own small table, written in each record's own words: who has the ball, whether it is late, its status. What can be done to a record is never TODAY's: its buttons are the app's, found from the app's page by the view word `commands` (the same finder PULSE uses, chapter 1). This keeps one copy of what an RFI can do. An action item's `ball` gives the owner of the action while it is open (round 21).

**Known limits.** TODAY's who-is-you is the contractor's side (the ball's us), not the person signed in; round 21 lists making it the person, with their roles, as an open question. Whether Later means the next working day on a site that works Saturdays is also open. 1.0's Home covers more kinds (permits, inventory, commitments, holds on work) and the outbox.

### Since you last looked

The project home (`2/apps/home.sp`, round 22) shows, under its tiles, what changed since the reader last looked, from the change log: which record, added, changed or taken out, by whom and when. Seen keeps the reader's mark as a `seen` record. The time machine (decision 94) adds the same question for any app: what changed since you last looked, or since a date, as one sentence a record (`change-said`, for example rfi-012 closed by Marc Tremblay).

### What we did not build

**Email in and out.** Nothing in 2.0 sends or receives email for a record. In 1.0 and its docs, decision 57 reads pasted text-message threads into field reports, and decision 58's download is a file you can attach to an email, but we found no mail connector in the repo, so we say there is none. The assistant's reading of the owner's request is therefore a plan.

**Follow-up flags.** Later is the nearest thing, and it is the person's own record, not a flag on someone else's. Timed events (the events table's due column: follow-ups, reminders, the submittal review clock) are item 9 in ROUNDS.md's queue and are not built.

**Focus and categories.** We took neither. A category with no words is a private code (the ui-goals note on Trello labels says the same about colour labels).

**Calendar.** See chapter 9.

## 6. Exercises

1. **Explain.** What is the ball in court, and why is it a better filter for a person's day than whose name is on the record?
2. **Try.** Open 2/apps/app.html?name=today on a served copy of the repo, on a phone-sized window. Go through every card. Find the line at the end that gives counts by app, and find a card you put Later; reload and confirm it stays away.
3. **Argue.** The feed ends. A real project may have a few hundred open items. Is ending after a screenful of what needs you each day honest, or does it hide the rest? What would you add to make the rest findable without making the list endless?

## 7. Sources

- David Allen, *Getting Things Done* (2001); method's five steps: https://gettingthingsdone.com/fivesteps/ (search only).
- Microsoft Outlook documentation: not opened this session; no claims made from it.
- In the repo: docs/DECISIONS.md decisions 57, 80, 89, 94; docs/rounds/21-today-revision-1.md; docs/rounds/22-project-home-revision-1-find.md; docs/rounds/26-time-machine.md; docs/ROUNDS.md (UI inspiration, queue item 9); 2/apps/today.sp; 2/apps/home.sp; 2/host/view.sp.
