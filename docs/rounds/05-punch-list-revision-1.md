# Round 5: Punch list, revision 1 (05DEC2026)
- **Architecture (what moved; decision 79).** The made-up project left ring 3 for one page, `2/apps/made-up.sp` (us,
  consultants, four trades, eight people, levels, areas; its own tests cell), which the host reads at start and gives
  every page as `made-up`; ring 3 keeps only words. Picked over `company` and `person` records saved on first open:
  one file, read once, nothing to keep in step; records belong to Contacts (#28), with this page as their samples.
  The first open is the host's text word `records-or` (`"punch" records-or samples`; `2/host/worker.js`), one line in
  RFI, minutes and punch list. Shared by all three, as the list-with-filters-and-counts shape: ring 3's `held
  [records, r]` (minutes' `put` and RFI's `change` now call it), the view's `counts [title, open, late, today]`
  (the top line, was written out in both) and `choices [name, options, chosen, on]` (a filter's row, RFI's two and
  punch list's six). RFI 156 → 153 lines, minutes 137 → 135.
- **App: Punch list** (`2/apps/punch.sp`, 117 lines). Items with what, level, area, trade (a made-up company), raised
  and due dates, and a status: open, done (the trade says so), checked (we did); done can go back to open. Added from
  a form whose level, area and trade are buttons from the made-up project; shown by trade, level and area, with "2 of
  5 shown"; open first by due date; late ones marked; counts of open and late at the top. Kind `punch`. Kept from the
  older editor page (`2/editor/pages/punch-list.sp`, left as the editor's sample): its items' shape (what, trade, due)
  and saving where it happens; its late-by-day is the shared `is-late`. 14 tests; the site suite opens it on a phone, adds an item, reloads, finds it, and shows one trade.
- **IDE** (slice B: a cell of records as a grid). A value that is a run of records now shows as a grid whenever each
  is a cell of named fields, with a column for every field any of them has (blank where one hasn't), instead of only
  when all have exactly the same fields (a tree before). `2/host/worker.js` `describe`.
- **Open questions.** Six rows of buttons (form and filters) take most of a phone's first screen: fold the form
  behind an Add button and the filters behind one Filter button (RFI's open question too)? A trade with nobody named
  can't be the ball in court by person yet. Should an item done by the trade but not checked count as open? The host's
  own words (`records-or`, `records`) are tested only by the site suite; `tests.js` could run them on the worker's scope.
- Next revision: a photo or note on each item and who checked it, and the list by trade as one page to send.

[All the rounds](../ROUNDS.md)
