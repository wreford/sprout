# Round 7: Daily site report, revision 1 (05DEC2026)
- **Architecture (what moved).** Submittals' revisions (each kept as its own record, the latest one shown) went to ring 3
  as `latest-revisions records` and `earlier-revisions [records, r]`; submittals and the daily report both use them (a
  correction is the next rev of the same day). Ring 2 gained `weekday` on date texts ("2026-12-05" weekday gives
  Saturday). The view's `text-box` takes kind "number" (a phone's number keys; `2/host/tab.js`). Weather and crews stay
  in the app for now: crews are the made-up trades, and the weather's words wait for the Weather log (#33) to be the
  second. `2/sprout/batteries.sp`, `2/sprout/ext.sp`, `2/host/view.sp`, `2/apps/submittals.sp` (141 → 137 lines).
- **App: Daily site report** (`2/apps/daily.sp`, 166 lines, kind `daily`). One report a day, shown by its weekday and
  date (today's first, any other day by a date box): the weather (conditions as buttons; high, low °C and
  precipitation mm), each made-up trade's head count with the total on site, the work done, delays with a cause, and
  visitors. Every change is saved where it happens. Submit needs the conditions and the work done; a submitted report
  is read-only (the update refuses changes, not just the screen), and Correct makes the next version in draft, the
  earlier versions listed beneath. Every day with a report is listed newest first (head count, state); a draft from a
  day already over is marked late. Three made-up days, Friday's corrected once. 13 tests; the site suite opens it on a
  phone, starts today's, fills it in, submits, reloads, finds it read-only, and corrects it to version 1.
- **CORE** (`workspace/control.js`, `reports.js`, `views.js`, `claude.js`). The control centre, the reports and the
  dashboard said "overdue" for actions where the RFI tile (round 1) and every 2.0 app say "late": now "Late actions",
  "Late by owner", "3 late", "Open, late". Picked as one word for one thing across 1.0 and 2.0, which every 2.0 app's
  counts have shown since round 4. Procedures' "Review overdue" is a stored status, so it's left.
- **IDE** (slice C: history from SQLite). The editor has a History button: it lists the open page's versions from
  SQLite, newest first (version, when, edited or shipped); pressing one opens that version as it was, and its draw
  cell runs it as the preview; Save makes it the latest again. The host's text word `versions` ("rfi" versions) gives
  them (`2/host/worker.js`, `2/editor/editor.sp`); a test in the editor's page, one in the site suite.
- **Open questions.** Head counts and temperatures are kept as the text typed ("-4"), not numbers: `digits` ignores a
  minus sign, so a sum of temperatures would be wrong; a number word for texts may be needed. iPhone's number keys for
  kind "number" lack a minus on some keyboards (cold days); not tried on a real phone. Should a trade not on site that
  day be left off the report rather than shown at 0? A correction asks for no reason; it may need one.
- Next revision: hours worked by trade and equipment on site, and the day's report as one page to send.

[All the rounds](../ROUNDS.md)
