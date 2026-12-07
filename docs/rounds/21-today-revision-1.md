# Round 21: TODAY, revision 1 (06DEC2026)
The owner: build some cool shit; TODAY, a feed for a phone, one thing that needs you at a time. Decision 88.
- **App: TODAY** (`2/apps/today.sp`, 157 lines, first in `2/apps/index.html`). One card the height of the screen: which
  app and how many are left, why it's here in one plain line ("Due 09APR2027, 10 days late, with Luc Gagnon"; "Answered,
  to close, with you"; "P80 finish moved later, from 14NOV2028 to 28NOV2028, since you last looked"), the record as every
  app can show it, and at the bottom in thumb reach its app's own actions as big buttons (Close, Approved, Rejected, the
  submittal's four results, an action's Done; the boxes an action needs drawn above them), then Later and Skip. Swipe left
  skips, right puts it away until the next working day (a `later` record of yours); a tap shows all of it and its history
  from the change log. It asks the RFIs (with you or late), submittals (waiting on review), punch (done, to check), changes
  (pending), meeting actions (open, due by today) and PATH (its P80 against your `looked` record). It ends: "That's
  everything for today", done, later and skipped app by app, and a way back through the skipped ones; nothing loads after.
  Live: an RFI closed in the open RFI app leaves the open feed (round 12's channel).
- **Shared, not copied.** Moved from PULSE to the view words (`2/host/view.sp`): `commands` (an app's actions found from
  its page), `act` (one done, its app's own events) and `begin-as`; PULSE now uses them (21 lines out of it). New view
  words: `record-view [r, labels, today, all]` (a record shown one way: heading, status, due and late, the ball, fields
  under their labels), `swipe` and `thumbs`. Host (`worker.js`, +3): `"rfis" field-labels`, CORE's labels from
  workspace/apps.js (PULSE's own label table is the next to go). Ring 2: `as-id` (a name in an id; PULSE's seen-id uses
  it). Ring 3: `ball` gives an action item's owner while it's open (it stopped with no trade field). Tab (`tab.js`, +9):
  a column with `left`, `right` and `tap` follows a sideways drag and sends one (pointer capture, so a drag that leaves
  the card still lands); `tab.css` +8. Change orders' Approved and Rejected send `result`, not `is` (a button saying `is`
  is a choice, so PULSE and TODAY couldn't see them). 288 lines added, 31 removed (157 of them TODAY).
- **IDE.** Not done this round (the app and the shared words took it); the dogfooding was skipped too.
- **Tests.** `node 2/sprout/tests.js`: TODAY's tests cell, 11 steps on both engines (which of CORE's records need you and
  the plain line for each kind, Skip, Later's record and the next working day, the forecast's three lines, Seen, a box
  typed for an action, the card drawn, the end's counts); its begin through the real loop. Site suite, TODAY on a phone:
  every card swiped through to the end with counts by app, Later kept after a reload, an RFI closed in the RFI app leaving
  the open feed live, a card tapped open with its history and closed with its app's own Close, shown Closed in the RFI app.
  `node 2/sprout/tests.js`: all 330 pass; site suite: all pass but the expected line about source/files.json.
  Found by it: a mouse drag that ended outside the card never let go (pointer capture now), and the end's `later` count
  was the host's `later` word sent to a cell (renamed `away`). Found in the screenshots: the actions sat under the fold
  (now in the thumbs row with Later and Skip, which are quieter).
- **What 1.0 still does better.** Its Home's what-needs-attention covers more kinds (permits, inventory, commitments,
  holds on work) and the outbox; TODAY's who-is-you is the contractor's side (the ball's "us"), not the person signed in.
- **Open questions.** Should "waiting on your review" mean the reviewer is you (the person signed in), once people have
  roles? Is the next working day right for Later on a site that works Saturdays? PATH's P80 is read from PATH's state
  (`plan said p80`): a host word for "what this app says it is" would hide the field names.
- **Reflection.** Learned: an app's buttons are a full contract: a feed, a chat and a phone card are three readers of one
  page. Library next: ring 3 the CORE labels for history-of (it still takes each app's own table). Editor: unchanged this
  round; still painful, a long page with no find. Awkward in Sprout: a field named `record` read `id` from the cell being
  made, not from the message (the round-17 shadowing again), and `n later` sent the host's `later` to a cell instead of
  reading my local. Almost copied: PULSE's command finder (moved instead). 1.0 still does better: the breadth of Home.
- Next revision: who "you" is from the person signed in (their contact and role), the RFIs sent to them and the
  submittals they review, and the boxes an action needs (an RFI's answer) tried in the site suite.

[All the rounds](../ROUNDS.md)
