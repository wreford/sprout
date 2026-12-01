# 75 improvements, black-hatted (01DEC2026)

Fifty tiny, twenty medium and five large. Each was attacked before it was built: **Black hat** is the strongest case
against it; **Verdict** is what happened. "Do" means built as written; "Changed" means built after the black hat bent
it; "Dropped" means not built, and why; "Already there" means checking first found it built.

**Tally.** Of 75: 56 built as written, 8 built after their black hat changed them, 8 dropped, 3 already there. (The sixth large row was a candidate the black hat dropped before it was counted.)

## Tiny

| # | Improvement | Black hat | Verdict |
|---|---|---|---|
| 1 | Esc closes the forecast receipt | Esc already closes drawers and dialogs; one key, two jobs | Do: only when no dialog or drawer is open |
| 2 | Receipt reads "What that did to the forecast", not "Forecast (FMC), after:" | Wording churn | Do: the old line was hard to parse |
| 3 | A legend for the Gantt's dashed forecast marks | Legends add clutter | Do: an unexplained dashed line is worse |
| 4 | Each forecast card links to what waiting costs | Basic users can't reach that page otherwise; that's the point | Do |
| 5 | A one-line explainer on the forecast page in basic mode | Basic hides page notes on purpose | Changed: one sentence, not the note |
| 6 | Cost of not acting: a total a day per project | A total invites a "top line" people quote without the range | Changed: shown as a range, with what it counts |
| 7 | Cost of not acting links back to the forecast | None | Do |
| 8 | Changes waiting's empty text fits basic mode | None | Do |
| 9 | The tab title counts changes waiting | Title noise | Do: only on that page |
| 10 | Screen readers hear how urgent an attention row is | Colour-only urgency already fails some people | Do |
| 11 | "No known issues" (with how many checks ran) instead of "Nothing needs attention" | Longer | Do: the whitepaper, ch. 6, never "ready" |
| 12 | "How CORE works" covers modes, the forecast, receipts and the source | Longer help | Do |
| 13 | ? opens How CORE works | Collides with typing | Do: not inside a field |
| 14 | Customize can show the welcome again | Rarely used | Do: costs one button |
| 15 | CORE's footer links to the source code | None | Do |
| 16 | The theme button says which theme it switches to | None | Do |
| 17 | A keyboard shortcut for the mode | Collisions; rarely used | Dropped |
| 18 | / focuses the source viewer's search | None | Do |
| 19 | Esc clears the source viewer's file filter | None | Do |
| 20 | The source viewer names a file's language | None | Do |
| 21 | Copy a file's path | None | Do |
| 22 | Open a page's live version from its source | None | Do: for files that are pages |
| 23 | Function and constant definitions coloured as definitions | Regex can mis-colour | Do: only the plain forms |
| 24 | Sharing tags on the source viewer | None | Do |
| 25 | Wrap long lines, remembered | None | Do |
| 26 | The tree scrolls the open file into view | None | Do |
| 27 | A line past a file's end goes to its last line | None | Do |
| 28 | The tab title names a search | None | Do |
| 29 | The decisions log gets a contents list | Maintenance | Do: the viewer builds it from the headings, nothing to maintain |
| 30 | The decisions log and this list in the source viewer | They aren't code | Do: they're why the code is the way it is |
| 31 | The manual links to the source code from every page | None | Do |
| 32 | A done activity's record says it's done in the forecast | None | Do |
| 33 | An activity's record says when its range is assumed | None | Do: the Full Monty rule |
| 34 | "2% of runs on time" says what on time means | None | Do |
| 35 | One way to write "under half a day" | None | Do |
| 36 | A receipt lists the biggest move first | None | Do |
| 37 | A receipt shows four projects at most, then "and N more" | Hides some | Do: the forecast page has them all |
| 38 | A what-if says when it was worked out | None | Do |
| 39 | Basic menu: "Also open", not "Open now" | Wording | Do |
| 40 | Search (Ctrl K) finds apps, not just records | Check first | Already there: it did; actions came with large 5 |
| 41 | A menu count says it comes from the procedures | None | Do |
| 42 | Basic mode shows which procedure flagged a row | Basic hid it for brevity | Changed: shown in both modes; who says so matters more than brevity |
| 43 | The plan's forecast line explains P80 on hover | Hover isn't on phones | Do, and the forecast page says it in words |
| 44 | Printing hides the receipt | None | Do |
| 45 | Printing hides the menu and the bar | None | Do |
| 46 | Pages say they're in Canadian English | Check first | Already there on CORE, PULSE and the manual; added to the source viewer |
| 47 | TRACE's browser column explains itself | None | Do |
| 48 | TRACE's heading counts its entries | None | Do |
| 49 | Relative times ("2 h ago") | The site writes times DDMMMYYYY HH:MM | Dropped |
| 50 | A celebration when nothing needs attention | Green for a summary, and cringe | Dropped |

## Medium

| # | Improvement | Black hat | Verdict |
|---|---|---|---|
| 1 | The forecast page lists the last receipts: each change and what it did | Duplicates "what moved it" | Changed: receipts are per change, moves per settle; both kept, receipts in this browser only |
| 2 | A forecast card draws its daily history (P50, P80) once there are two days | One day of history is all the demo has | Do: draws nothing until it has two |
| 3 | The source viewer shows a file's own opening comment as its summary | Some files have none | Do: nothing shown then |
| 4 | The source viewer's outline: a file's functions, with a jump | Regex outline misses some | Do: plain declarations only, said so |
| 5 | Markdown read as a page in the viewer, with the source a click away | None | Do |
| 6 | The viewer's overview offers "continue reading" | Remembering is surveillance-ish | Do: in this browser only |
| 7 | Every CORE page links to its own code (expert) | Clutter | Do: expert mode only |
| 8 | A keyboard sheet | "How CORE works" already lists the keys | Dropped: merged into tiny 12 |
| 9 | Bulk "turn down all" in Changes waiting | Bulk invites not reading (decision 3) | Dropped |
| 10 | A filtered list with no match offers to clear the filters | Check first | Already there ("Nothing matches. Clear the filters") |
| 11 | Print styles for the forecast and cost pages | None | Do |
| 12 | Each item's cost trend against yesterday | No yesterday in the data yet | Dropped until the daily history has days |
| 13 | Ask Claude: "What moved the forecast this week?" | None | Do |
| 14 | Forecast tiles in the preset walls | The presets are full, and people have edited theirs | Dropped |
| 15 | An accessibility pass on everything new (names, focus, landmarks) | None | Do: checked by a script in the suite |
| 16 | The forecast starts after the page has drawn | None | Do: measured |
| 17 | PULSE's outbox says when CORE took a progress record in | None | Do |
| 18 | Changes waiting grouped by who proposed | It's grouped by feature already | Dropped |
| 19 | A visible notice when part of CORE fails to load | Alarming | Changed: says what didn't load and that the rest works |
| 20 | Basic mode trims the schedule's controls to the zoom | None | Do |

## Large

| # | Improvement | Black hat | Verdict |
|---|---|---|---|
| 1 | Undo from the receipt: any change taken back, with what it did to the forecast | Undo of a change others have built on | Changed: undo only while the record still shows that change; otherwise it says why not |
| 2 | "Since you last looked" on Home: what changed, what was applied, how the forecast moved | Another panel on a page that was just cleaned up | Changed: one line, opening to the list; nothing when nothing changed |
| 3 | A printable forecast and cost-of-not-acting report | None | Do |
| 4 | A first task for a first visit: change one thing and watch the forecast answer | Tours are skipped | Changed: one optional step on the welcome card, not a tour |
| 5 | Search becomes a command bar: apps, actions (switch mode, new record, light or dark, this page's code) and records | Another way to do things that have buttons | Do: keyboards are faster, and it's how people find what basic mode hides |
| — | Move late, done and closed into procedures | Touches every list, badge and test for little visible change | Dropped for now (decision log: next candidates) |
