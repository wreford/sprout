# Chapter 3: Notebooks and the spreadsheet

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

Two interfaces put a calculation and its answer next to each other, so you never wonder what a number came from.

A spreadsheet is a grid. Each cell holds a value or a formula, and the formula can read other cells. Change a cell and everything that depends on it recalculates at once. A notebook is a page of prose and code. Each block of code (a cell) sits under or among paragraphs, and its answer appears right under it. A notebook is a document you can run.

They share three properties that matter for project work. The numbers are visible. The method is visible, because you can click on a formula or read a code cell. And the work can be re-run, so a report is a recipe as well as a result.

## 2. Where it came from

VisiCalc, by Dan Bricklin and Bob Frankston, was demonstrated at the West Coast Computer Faire in May 1979 and sold from the autumn of 1979 for the Apple II; sources differ by a few days on the on-sale date, so we say only autumn 1979. It is generally called the first spreadsheet for personal computers, and sources disagree on whether it was the first electronic spreadsheet at all. Microsoft Excel followed: for the Macintosh in 1985 (30SEP1985 in one secondary source) and for Windows in 1987 (announced 26JUN1987, shipped 19NOV1987; Microsoft's history page and Wikipedia, checked by search 07DEC2026).

Fernando Pérez began IPython in 2001, as a graduate student at the University of Colorado, Boulder, an interactive shell for Python. Its notebook interface grew from 2011; in 2014 the language-neutral parts were spun out as Project Jupyter, with Pérez and Brian Granger as leads (IPython's own history pages say so; see sources). Observable, from Mike Bostock (who made the D3 library), Jeremy Ashkenas and Tom MacWright, released a public beta in early 2018, described by one early commentator as Jupyter-like notebooks for JavaScript in which code re-runs reactively as you type.

## 3. How it works

**A spreadsheet** stores cells at grid addresses. A formula such as `=B2*C2` names other cells. The program builds a graph of which cell reads which, and when one changes it recalculates its dependents in order.

```
      A         B        C         D
 1  Item      Qty      Rate      Cost
 2  Rebar     120      1.85      =B2*C2
 3  Mesh       40      6.20      =B3*C3
 4  Total                        =SUM(D2:D3)
```

**A notebook** is an ordered list of cells. A Jupyter code cell is sent to a kernel (a running interpreter) when you run it, and the kernel remembers what earlier cells defined. Order matters, and it is the order you ran them, not the order on the page. An Observable notebook changes this: its cells form a dependency graph like a spreadsheet's, and a cell re-runs when a cell it reads changes, so the page order does not matter.

A small notebook:

```
Concrete this month is [qty] cubic metres at [rate] a cubic metre.   <- prose
qty  = 42                                                           <- cell
rate = 215                                                          <- cell
cost = qty * rate                                                   <- cell, shows 9030
```

## 4. What it got right, and where it falls short

**Right.** Both put the evidence beside the claim. A notebook turns a report into something a colleague can rerun and check. A spreadsheet is the interface most people on a project already use: the grid is why. Everything is visible, any cell can be changed in place, you can sort or filter by a column, fill down, and paste from anywhere. It is the best-known example of end-user programming, a theme chapter 6 takes up. For estimators the fit is natural: a quantity takeoff is rows of items with quantities and rates, and a total is a sum.

**Short.** Hidden state is the failure of the notebook that runs cells in the order chosen. Run cell 7 before cell 3 and the page shows an answer that nobody can reproduce from the page alone. In a spreadsheet the failures are different. A formula copied the wrong way reads the wrong cell without complaint. Colour carries meaning that is not in the data: a row shaded yellow means something to its author. And the worst thing about a project spreadsheet is its fifth version in someone's inbox, because a spreadsheet file is a copy and nothing says which copy is the project's. Large spreadsheets are hard to test, because the logic is spread over cells and nothing says where.

## 5. What TaskIAP took, changed or left alone

The owner's goals note (notes/ui-goals.html, 06DEC2026) takes these two together. On Jupyter: sentences a person could read out at a meeting, every value in them live. On Excel: probably the most used programming language in construction; we want the grid, and a formula that is a Sprout cell, so what a person reads is what runs. The same note says what we leave: hidden state, the copy, and colour as data. ROUNDS.md records the owner's request, on 06DEC2026, for Jupyter-style notebooks and Excel in certain ways.

### The grid (decision 90)

Any app's records can be shown as a grid by one line (`shown-as`), in `2/host/view.sp` and `2/host/sheet.js`. It edits in place, sorts and filters by a column header, fills down, copies out, and takes a block pasted from Excel or Sheets. A paste of several rows is shown first as a proposal (for example, paste 3 rows into 3 RFIs: Apply or Cancel) and applied as one event per cell. Dates copied out as DDMMMYYYY paste back. The keys are those of a spreadsheet: arrows, Enter, Tab, with Shift to go back.

A column can be a formula: a step over the record, worked out in Sprout and shown read-only. In the RFI app how long an RFI has been open and whether it is late are formulas. We did not give every column an editable formula, so this is the part of Excel we took least of. Every change goes back as the app's own event, so the app's rules, its save and the change log apply. A grid in TaskIAP is a view of the one store, never a file that leaves it. That is the answer to the fifth version in someone's inbox.

### The notebook (decision 91)

The monthly report (`2/apps/report.sp`, round 23) is a notebook in the sense that matters: prose with live figures. A figure is one small value, `[part, key, label, value, rule, from]`: what it says, the rule it follows, and each record it counted. The view word `live-figures` shows any figure and, one tap from it, what it was worked out from. The figures are worked out again whenever a kind they read changes. The schedule's figures come from PATH's own page, run in the report's turn (decision 85), never from a copy of its cells. Issuing the report freezes the figures, the finish and the words into a record of kind `monthly-reports`, so later changes cannot alter it, and the next report compares its finish with the last issued one and lists what moved. The assistant can propose a paragraph as a card a person applies or dismisses.

Hidden state is avoided by the language. Sprout cells cannot change, and the loop works everything out in order, so the page a person sees is the page anyone would see (notes/ui-goals.html). That is a property of Sprout 2.0's design (docs/REVIEW-SPROUT-2.md), not something we added to the notebook idea, and it is the same property Observable gets from a dependency graph by another route.

WHAT-IF (decision 88, round 20) writes the difference between the real schedule and a what-if as one sentence built from the runs. The ui-goals note admits two faults: the sentence names one activity twice, and the cost P80 rise of $313,400 cannot yet be tapped to see the runs behind it. The report's figures can be traced one tap down; WHAT-IF's sentence cannot yet.

### The editor is notebook-shaped

The Sprout editor shows each line's value as ghost text at the line's end (round 31), a descendant of the same idea: the answer is beside the code. Blocks show each cell's value beside it (decision 92, rounds 18 and 25).

### What was only proposed

docs/SPROUT-IDEAS.md (05DEC2026, proposal) lists as idea 9 a spreadsheet view: any cell of records opens as a grid you can edit, with each edit written back as Sprout, so estimators work in what looks like Excel and leave a readable program behind. That is a proposal, not built. The grid built under decision 90 gives the Excel-like look for records; it does not yet write edits back as Sprout source. We looked for a lab experiment on a spreadsheet in plain Sprout in 2/lab/ and found none among its six; the lab's pages are queries, in-place records, as-of, fork, uncertain numbers and speaking to PULSE (2/lab/index.html). If the owner or the assistant meant a different lab, we did not find it.

### Where we are not Excel

There is no cell-to-cell dependency graph over a free grid. A grid is a view of records with named fields, so a column is a field or a formula over one record. Totals across rows are done by Sprout's cell words (`sum-by`, `count-by`), and the lab (2/lab/, 06DEC2026) found ring 1's `sum-by` goes over the items once for each key, which is slow at 100,000 records and to be made one pass.

## 6. Exercises

1. **Explain.** Why can a Jupyter notebook mislead when cells are run out of order, and which property of Sprout's cells and the loop stops that?
2. **Try.** Open 2/apps/app.html?name=report on a served copy. Tap a figure to see what it was worked out from, then change an RFI in another app and watch the figure change. Issue the report and describe what is now fixed.
3. **Argue.** A formula in a grid is read-only in TaskIAP, while in Excel anyone can type over a formula. Is that a loss for estimators or a protection for the project? Say what an estimator would need before they gave up Excel.

## 7. Sources

- VisiCalc: https://historyofinformation.com/detail.php?entryid=1190 and https://en.wikipedia.org/wiki/VisiCalc (secondary, search only).
- IPython and Jupyter: https://ipython.org/about/ and IPython's history pages, https://ipython.readthedocs.io/en/6.x/about/history.html (search only). Berkeley's note on Pérez: https://cdss.berkeley.edu/news/project-jupyter-celebrates-20-years-fernando-perez-reflects-how-it-started-open-sciences (search only).
- Observable's beta: https://simonwillison.net/2018/Jan/31/observable/ (a contemporary link post; search only).
- Excel: https://learn.microsoft.com/en-us/shows/history/history-of-microsoft-1987 and https://www.britannica.com/technology/Microsoft-Excel (checked by search 07DEC2026).
- In the repo: notes/ui-goals.html; docs/ROUNDS.md (UI inspiration); docs/DECISIONS.md decisions 85, 88, 90, 91, 92; docs/SPROUT-IDEAS.md idea 9; 2/apps/report.sp; 2/host/sheet.js; 2/lab/index.html; docs/rounds/23-monthly-report-revision-1.md.
