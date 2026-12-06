# Round 24: PULSE, revision 2: a chat that reads well (06DEC2026)
The owner: Trello, Claude, Excel and Slack UIs; this round PULSE as the best of a chat and Slack, in TaskIAP's calm style.
- **App: PULSE** (`2/apps/pulse.sp`). Channels and record threads in a side list with how many are new (a drawer on a
  phone, with today and the project pick); a record's thread opens beside the channel on a wide screen and over it on a
  phone, with Back. Messages in turns (an initials badge, who, the 24-hour time; the next message by the same person the
  same day joins the turn), a line for each day (DDMMMYYYY), a New line before the first unseen message and a pill that
  jumps to it (what a reader had seen is kept per thread as it opens; sending clears it). Prose for what's said: ids as
  small chips in the text that open their thread, @mentions marked; a command as a monospace block; a record's live
  card once, on the last talk, reply or proposal naming it (not on every mention); the assistant's way of answering
  beside the time instead of in its name. A proposal is a card with the command and Apply / Dismiss, then Applied or
  Dismissed. Seen it is a reaction, kept as a message (kind reaction, reply-to the one seen, once a person), counted on a
  chip; a reaction isn't counted as unread. The box grows as you type; the / and ? and @ hints are a menu above it; / ?
  Photo Place and Send sit under it; Working shows (after a quarter second) until an Enter-sent message is answered.
  A report's table keeps its header as it scrolls; CSV shows as a monospace block. Tests cell: three steps more (the
  page is three parts; avatar and day-divider; a thread in turns with days, New and one turn).
- **Shared (view words and host, not PULSE's).** `2/host/view.sp`: avatar, message, day-divider, prose, sides,
  text-area, pill, and a column's follow. `2/host/tab.js`: text-area (a growing text area: Enter sends, Shift and Enter
  a new line), prose (links as chips, marks), anchor and jump, follow (the newest kept in view by what scrolls it), and
  body data-working. `2/host/tab.css`: tokens --soft, --tint, --mono, --quick (light and dark), the conversation's styles
  (each scrolls on its own on a wide screen: the window doesn't), motion (a message slides in 160 ms; the drawer and a
  thread slide; none with reduced motion). The old mine / reply bubble styles are gone.
- **Tests.** Site suite: PULSE's selectors moved to `.composer textarea`; on a phone the project pick is in the drawer,
  so the test taps Threads first. Screenshots: `2/log/06dec2026-pulse-chat-*.jpg` (phone and wide, light and dark).
  `node 2/sprout/tests.js`: all 326 pass. Site suite: 419 ok, the one expected failure (source/files.json out of date).
  Lesson: a suite's server must be checked as its own (a port another agent's server held served the old PULSE).
- **Lines.** In code, 216 added and 61 removed: pulse.sp +85 −39, tab.css +91 −9, tab.js +20 −9, view.sp +16, the test +4 −4.
- **IDE.** None this round (the round was scoped to PULSE's look); the text-area word is ready for the editor's console.
- Open questions: should Seen it be offered on the assistant's and the apps' replies too (now only on another
  person's talk)? Two boxes (channel and thread) like Slack, or one in the pane in front (now one: simpler, no shared
  draft)?
- Next revision: the model path joined to PULSE's worker (decision 85, point 4), its answers streaming into the prose.

[All the rounds](../ROUNDS.md)
