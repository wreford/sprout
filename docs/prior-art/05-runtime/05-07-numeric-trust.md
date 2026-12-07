# Chapter 7: Numeric trust

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

A forecast is arithmetic with a story around it. If the arithmetic can quietly go wrong, the story is worth nothing. Three kinds of quiet wrongness matter most to a project that handles money and dates.

1. **Numbers that are not numbers.** Most computers follow a standard that includes special values for the result of impossible arithmetic: Infinity for a number too big or a division by zero, and NaN (not a number) for something like zero divided by zero. They carry on through later calculations, and the final total is NaN, or worse, a plausible-looking wrong figure.
2. **Numbers that are almost right.** Binary floating point cannot hold most decimal fractions exactly. A sum of ten cents ten times is not exactly a dollar. For money, almost right is a bug, because cents must add up and tax must balance.
3. **Numbers with no units.** A bare 5 does not say whether it is metres, millimetres, days, or dollars. Adding the wrong pair gives a number that looks fine.

The remedy for each is the same in spirit: make the wrong thing impossible to do quietly, either by refusing it (an error with a clear message) or by giving the number a type that carries what it means.

## 2. Where it came from

- **IEEE 754.** The standard for binary floating-point arithmetic was first published in 1985 and revised in 2008 and 2019. It defines the formats (JavaScript numbers are the 64-bit one, called double), rounding, and the special values: positive and negative infinity, NaN, and negative zero. It was a great step forward: it made arithmetic behave the same on every machine. Its special values were designed so that a long calculation can finish and report at the end, which suits scientific code and does not suit an accounts ledger. One surprise: NaN is not equal to itself. A second: integers are exact in a double only up to 2 to the 53 (9,007,199,254,740,992); above that, neighbouring integers merge.
- **Decimal arithmetic.** Mike Cowlishaw (IBM) published Decimal floating-point: algorism for computers at the IEEE Symposium on Computer Arithmetic in June 2003 (pages 104 to 111) and maintained the General Decimal Arithmetic specification (speleotrove.com), whose version 1.70 is dated 7APR2009 on its web pages (the PDF is dated 25MAR2009). It conforms to the decimal arithmetic in IEEE 754-2008. It is the basis of the decimal arithmetic in several languages: Java's BigDecimal (an arbitrary-precision decimal with an explicit scale), and Python's `decimal` module (from memory, introduced in Python 2.4, 2004, on the specification).
- **Money in integers.** A common older practice is to keep money as a whole number of cents (or of the smallest unit) and format it for display, so that addition is exact. Rounding is then a separate, stated decision: banker's rounding (round half to even) is common for money because it does not drift upward.
- **Units of measure.** F# has units of measure in its type system (Andrew Kennedy's design, from the late 1990s and early 2000s, shipped in F# 2010): a value has a type like `float<m/s>`, and adding a length to a time fails to compile. Frink (Alan Eliasen) is a calculating language that knows units and their conversions. pint is a Python library that wraps numbers with units and raises an error on a mismatch. (All from memory; not re-checked.)
- **Dimensional analysis.** The idea that physical quantities have dimensions (length, time, mass) that must balance in any valid equation is old (Fourier, 1822; Buckingham's pi theorem, 1914). George Hart's work on the mathematics of units (Multidimensional Analysis, Springer, 1995; from memory) set out an algebra for them.
- **Mars Climate Orbiter.** The spacecraft was lost in September 1999. The Mishap Investigation Board's Phase I report, dated 10NOV1999 (confirmed by search 07DEC2026), found the root cause was a units error: ground software produced thruster-impulse data in pound-force seconds where the flight software expected newton seconds, a factor of about 4.45 (details from search results quoting the report). It is the standard example of why a number should carry its unit.

## 3. How it works

**Doubles and the unexpected sum.** In a 64-bit double, 0.1 + 0.2 is 0.30000000000000004. The reason is that 0.1 has no exact binary form. A program that prints to 15 significant digits shows 0.3 and hides the error; a program that compares with an exact equality sees it. The error is tiny (about 1 part in 10 to the 16) and seldom matters for a schedule's duration; for a ledger with a million lines, tiny errors in the last place can become a visible cent, and an equality test on money can fail.

**Counting in cents.** 

```
price = 1999 cents;  quantity = 3
total = 1999 * 3 = 5997 cents      (exact)
share by 4 = 1499 r 1               (the odd cent goes to a stated person; none is lost)
```

**Special values.** In IEEE arithmetic, 1 / 0 is Infinity, 0 / 0 is NaN, sqrt(-1) is NaN, and 1e200 * 1e200 is Infinity. Any arithmetic on NaN gives NaN. A comparison with NaN is false, including NaN equals NaN. A program can therefore run to the end and print NaN, or sort a list wrongly because the comparison is inconsistent, with no error raised.

**Units as types.** A quantity is a pair: a number and a dimension. Addition is allowed when the dimensions match. Multiplication adds the exponents of the dimensions (length times length is area). A check at the point of the operation stops the Mars Climate Orbiter error before it propagates.

## 4. What it got right, and where it falls short

**IEEE 754** gave everyone the same arithmetic and kept programs running. It falls short in business code: the special values hide failures, and binary fractions are not decimal fractions.

**Decimal arithmetic and integer cents** make money exact and match what accountants do by hand. They cost speed (decimal in software is slower than a double), memory, and clarity at boundaries: a percentage, a rate, an escalation factor, a probability are not whole cents, and a rounding rule has to be chosen where they meet.

**Units of measure** catch a whole class of mistakes at the point they are made. They cost notation, and they do not catch everything: a number can be in the right unit and still be the wrong quantity. Systems that check units at run time (pint) find errors only on the paths that run.

**Dimensional analysis** is the theory, not the product.

## 5. What TaskIAP and Sprout took, changed or left alone

First, a correction to something we expected to find. The brief for this part spoke of Sprout's quantities, money and dates as kinds. That is the language's plan and part of the older Sprout; in Sprout 2.0 as built, it is only partly true. We say below exactly what each is.

**The owner's rulings on bad numbers (round 30, 07DEC2026).** The owner ruled that in Sprout 2.0 dividing by zero is an error, never a silent Infinity or NaN (docs/rounds/30-divide-by-zero.md), which answers a question the stress test of round 28 raised: `1 / 0` had been Infinity, `5 mod 0` NaN, and a cost divided by zero days had carried on. Later the same day the owner extended it: no step may give Infinity or NaN at all. The REVIEW-SPROUT-2.md rows say so (the divide-by-zero row and the no-Infinity-or-NaN row), and NOTES.md item 12a states the rule. Each failure is an error at the writer's line, with what, where, the values and a plain fix, in the house style of the error catalogue (docs/SPROUT-IMPROVEMENTS.md, numbers 46 to 50). Examples from the round:

```
line 3: 120 / 0: dividing by zero has no answer. Check the divisor first: if (days = 0) [none, cost / days]
line 2: 1e+200 * 1e+200: the answer, about 10^400, is too big to hold (the largest is about 10^308). Count in a bigger unit ...
line 3: -9 sqrt: a negative number has no square root here. Check it first: if (x < 0) [none, x sqrt]
```

How it is built: `read.js` `arithmetic` holds `+`, `-`, `*`, `/` and `sqrt` with their errors, and both engines take their words from it; a number written past 10 to the 308 is an error where it is written; in WebAssembly, `r - r` is zero only for a finite r, so a non-finite answer traps and JavaScript runs it again to give the error with its line (Chapter 2); library words (`exp`, `ln`, `raised-to`, `mod`, `number`) were each read and given checks, and `raised-to` now gives an error for zero to a power below zero, for a negative number to a part power, and for an answer too big. The cost was measured as inside the machine's noise: a key typed in PATH 146 ms before and 126 to 152 ms after. Nine tests were added for the division step and eleven for the wider rule, each with one more under the WebAssembly strategy; the suite stood at 411 after round 30.

**What we did not change.** A number in a record written outside Sprout (by 1.0 or by hand into the store) is read as it is. Numbers past 10 to the 21 or under 10 to the minus 6 are still shown as `1e+21` and `1e-7`, which do not read back (round 28 finding 13, and K15 in `2/lab/stress/known-failures.js`). Sprout 2.0's numbers are doubles, and equality compares to 15 significant digits (`show` uses `toPrecision(15)` in `core.js` and `compile.js`), so `9007199254740993 = 9007199254740992` is true. Round 28 listed that as a question: fine for money, risky for ids. It is open at 07DEC2026.

**Money.** In Sprout 2.0 there is no money kind. An amount is a plain number of dollars; a library word, `dollars`, formats it in the Canadian way (shown as $4,850.00, a minus sign first for a credit), computing whole cents with a half-up rounding; the forecast's output rounds to a whole dollar and `to-the-100` rounds to the nearest hundred, because a forecast is not an invoice (`2/sprout/ext.sp`, `batteries.sp`). So money in 2.0 carries the error of a double and a rounding rule written where it is shown. The older Sprout (the language of 1.0 and the games, `sprout3/words.js`) does have a Money kind: whole cents, a plus and minus that accept only money, a product with a number rounded half to even, a quotient by zero that logs a miss, and a `split` into n shares whose odd cents go to the first shares so none is lost. We learned from its design and have not ported it into 2.0. The 2.0 library rule 9 (docs/SPROUT-LIBRARY.md) says quantities, money and dates are kinds and mixing them is an error; the library's own preface says the catalogue is the assistant's proposal, settled word by word as each ring is built. At the time of writing that rule is a plan for money and dates.

**Quantities.** `quantity [number, scale]` in `2/sprout/ext.sp` makes a length in metres with a power: `mm : quantity [number, 0.001]`. A quantity is plain data, its `*` and `+` come from a gene named `quantities`, and a plain number has `amount` (itself) and `power` 0, so a quantity times a number works. Adding two of the same power works. REVIEW-SPROUT-2.md records, in its errors table, that a units mismatch had been handing back a text, which is one reason Sprout code can now raise an error with `fail`; it also records that `2 m = (2 m)` was false at one point (a quantity with its own `m` field was infinitely deep), and NOTES.md now says it is true, a quantity shown whole. So 2.0's units are lengths only, as a worked example of the idea; a general dimensional system like F#'s or pint's is not built.

**Dates.** A date in 2.0 is a text like `2026-12-05` (so dates sort and compare as texts) and shown as `05DEC2026` (`#dates-are-texts` in `ext.sp`); `day-number` counts days since 01JAN1970; the words read the text and do not check it is a real day. Round 28 found the consequence (finding 19): the year 1 shows as `1-01-01`, month 13 shows `01?2027`, and 29FEB2027 is taken as 01MAR2027 without a word. Chapter 8 treats dates in full.

**Why we mention Mars.** The reason to ask for money, quantities and dates as kinds is the Mars Climate Orbiter report's lesson. Where Sprout 2.0 has not yet built the kind, the protection is the error rule above (a bad number stops) and the discipline of the units written in the names. We say so rather than claim more.

**What is ours.** The owner's rule that no step may give Infinity or NaN, applied identically across two engines and WebAssembly, with an error message that says what to check; and the `r - r` trick for catching non-finite results in WebAssembly cheaply. Raising an error on divide by zero is common (Python does; so does Java for integers). Refusing Infinity and NaN for every operation is the more unusual choice, and it is the owner's.

## 6. Exercises

1. **Explain.** Why is 0.1 + 0.2 not 0.3 in a double? Why does a program that prints 15 significant digits not show it? What would you have to change to make a ledger exact?
2. **Try.** In the editor, run `120 / 0`, then `1000000000 * 1000000000000`, then `-9 sqrt`. Read each message. Which part tells you what to do next?
3. **Argue.** Sprout 2.0 stores money as a plain number of dollars and treats two numbers as equal when they agree to 15 digits. The older Sprout keeps whole cents. Which should 2.0 use for the budget app, and what would you want measured first?

## 7. Sources

Opened: docs/rounds/30-divide-by-zero.md, docs/REVIEW-SPROUT-2.md, 2/sprout/NOTES.md, docs/SPROUT-LIBRARY.md, 2/sprout/ext.sp and batteries.sp, sprout3/words.js (Money).

Checked by search result only: M. F. Cowlishaw, Decimal floating-point: algorism for computers, 16th IEEE Symposium on Computer Arithmetic, June 2003, pages 104 to 111, doi 10.1109/ARITH.2003.1207666; the General Decimal Arithmetic site, https://speleotrove.com/decimal/ (version 1.70, web pages dated 7APR2009, PDF 25MAR2009; checked by search 07DEC2026). NASA, Mars Climate Orbiter Mishap Investigation Board Phase I Report, 10NOV1999 (copies listed at https://llis.nasa.gov and https://discovery.larc.nasa.gov/PDF_FILES/MCO_report_2.pdf; not opened; the unit details are from secondary summaries).

Cited from memory: IEEE Std 754-1985, 754-2008, 754-2019; Java BigDecimal documentation; Python `decimal` documentation and PEP 327; Andrew Kennedy on units of measure in F#; Frink (https://frinklang.org); pint (https://pint.readthedocs.io); George W. Hart, Multidimensional Analysis, Springer, 1995.
