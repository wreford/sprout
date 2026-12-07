# Round 17: PULSE, revision 1 (06DEC2026)
The owner: PULSE is a first-class interface to all the apps; people are used to chat bots; Copilot plus Teams, and it
needs to be amazing. Mid-round: tidy reports built and refined in the chat. Decision 84.
- **App: PULSE** (`2/apps/pulse.sp`, 334 lines, linked first in `2/apps/index.html`). One column on a phone: the
  project's channel (CORE's project in view) and a thread on any record; Threads lists them with unread marks (each
  person's `seen` record); messages are records of kind `messages`, only ever added, with who and when; mine on the
  right, the apps' and the assistant's quiet; the composer stays at the bottom with what `/`, `?` and `@` do.
  `/` runs any app's action through that app's own update (decision 84.1): `/rfi raise "Slab edge at grid C" "Is the
  edge form to stay?" 2027-04-26` raises rfi-019 by the RFI app's rules, its note the reply; completion offers the apps,
  then each app's commands with what they need (`/rfi raise "Subject" "Question" "Answer needed by"`, `/rfi rfi-004
  answer "Answer"`, a record's Send to people), and people after `@`. A record named in a message is a live card
  (round 13's record line), changing when CORE changes it. `?` answers by plain rules and says so: counts of a kind,
  late, open or closed, citing each record; a proposal (`? close rfi-003` → `/rfi rfi-003 close`, Apply runs it as the
  person, Dismiss settles it); else what it can do. Reports: `? show me all resources named Steve`, `? less detail`,
  `? add DOB`, `? show Stephens too`, each a changed copy of one report value (kind, where, columns, sort, group,
  detail), the card a plain line ("Contacts where first name is Steve or Stephen or Steven or Stevie · name, company,
  phone · 3 found", "Matched Steve, Stephen, Steven"), columns as buttons that take them off, Less, More, Back, the
  table one card a row on a phone, Pin, CSV (as text); the date of birth hidden from a project manager, saying why.
  A photo (made at most 640 px) and the place (latitude, longitude, ±metres) attach to a message.
- **Shared, not copied.** View words (`2/host/view.sp`): `controls` (what can be pressed or typed in any view),
  `image`, `ask`. Ring 2: `starts-with`, and `ddmmmyyyy-time`, moved out of ring 3's `history-of`, which uses it. Host
  (`2/host/worker.js`, +14): `"rfi" app`, `"2027-04-19" at-now`, every app in the list kept for a page requiring
  `apps`, and such a page sent begin again after its own writes. Tab (`2/host/tab.js`, +22, the other agents' area,
  small): the `image` and `ask` tags (camera or picture, and the phone's position), a text box's `live` (each keystroke)
  and `enter` (Enter sends), a table cell's label for the phone's card layout; `tab.css` +15. Demonstration
  (`workspace/data.js`): three made-up contacts, Steve Novak, Stephen Osei and Steven Park, with `born`, which CORE's
  contacts had none of. 476 lines added, 11 removed (334 of them PULSE).
- **IDE.** The editor `requires` `apps` (`2/editor/editor.sp`, one word, the other agent's file): every app in the list
  is now a page the editor lists, without running each app first (round 13's pain).
- **Dogfood.** `settled` (proposal settled) was typed into the editor at iPhone size over the shipped cell, 66 keys in
  1.8 s, saved as version 2; read back from SQLite it was the file, character for character. Painful: while typing,
  the card showed "unknown name s" from a part typed (stale, cleared on the next check), and a cell's text box still has
  no find, so getting to one of 60 cells is scrolling.
- **Tests.** `node 2/sprout/tests.js`: 247 pass (PULSE's tests cell 13 steps on both engines: ids and kinds read from
  text, the late count on CORE's rule, the owner's four report messages step by step with the right rows and columns,
  the date of birth shown to Human resources and refused to a project manager, CSV quoting, unread and threads; its
  begin through the real loop). Site suite: PULSE on a phone: `/rfi raise` makes the next RFI, shown in the open RFI app
  live; a card for rfi-006 turns Answered when CORE answers it; `? how many RFIs are late` (everything in view) gives the
  RFI app's number, citing each; the four report messages, DOB refused; no sideways scroll. Found by it: picking
  Everything stopped the turn (the channel ALL read as a record's id), and `/rfi` completion put each RFI's Send to
  people before Raise (commands for no one record now come first). Found in the screenshots (three in 2/log.html): the
  box kept its text after Enter (it empties now), and the composer was three rows (now two).
- **What 1.0's PULSE still does better.** Ten report types with their fields and required ones; markup on a photo, its
  EXIF position and heading, the stamped copy, compass and tilt; the outbox, share sheet, email and download, offline
  with messages waiting; the field-reports record and progress to the schedule; Time (clock in and out). And 1.0's
  assistant with a model (ai.js), in CORE's tab.
- **Open questions.** Should `?` need its mark for report follow-ups (decision 67 says yes; the owner's example wrote
  them plainly)? Who may see a personal field: roles from where (here a state field, Project manager, and Human
  resources may see)? A message's time is the demonstration's day with this device's clock. Photos are data addresses
  in the record and its log (about 40 kB each): a file store next? A page driving other apps runs their begin in its
  turn (PATH's forecast, about 0.3 s, the first time `/path` is typed).
- **Reflection.** Learned: an app's page is already a full description of what it can do: its buttons and boxes are
  the commands, so one model, many interfaces cost a view walk, not a protocol. Library next: ring 3 a `kind-of` id
  (rfi-004 is one of rfis) and labels per kind from CORE's list, both now in PULSE. Editor: better (apps listed without
  running them); still painful, finding a cell in a long page. Awkward in Sprout: inside a cell being made, its own
  field names shadow the outer ones (`[cols : cols each label, rows : … cols …]` read the new cols), which cost a bug;
  a host word with no message needs `now`. Almost copied: the date and time shown, written in history-of and about to be
  written again (now ring 2's). 1.0 still does better: the field capture above, and a real model behind the assistant.
- Next revision: the model path (ai.js's key and model) behind `?`, proposing `/` commands and report changes, and
  1.0's report types as cards (an RFI, a hazard) with their required fields.

[All the rounds](../ROUNDS.md)
