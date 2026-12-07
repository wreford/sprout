# Chapter 3: APL, J and K, and the question of order

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

School arithmetic teaches a table: multiplication before addition, and so on. Programming languages inherit the table and add dozens of levels of their own. A small group of languages said that the table is a burden and replaced it with one rule about direction.

APL and its relatives read strictly right to left: each function takes everything to its right as its argument. Smalltalk's binary messages, and Sprout, read strictly left to right. Forth removes the question by putting the operator after its operands. Each is a way to have no precedence table. The differences are which direction, and what you pay.

## 2. Where it came from

Kenneth Iverson developed his notation for describing algorithms in the late 1950s and described it in the book *A Programming Language* (John Wiley and Sons, New York, 1962). APL grew out of it. Iverson's 1979 Turing Award lecture, *Notation as a Tool of Thought*, was published in *Communications of the ACM*, volume 23, number 8, August 1980, pages 444 to 465. Its thesis is that a good notation is itself an aid to thinking and that a programming language can have the strengths of mathematical notation while being executable and unambiguous.

J was designed by Iverson and Roger Hui as an ASCII-only descendant of APL; it was first presented in Toronto in February 1990 and first released at APL90 in Copenhagen in August 1990. K was made by Arthur Whitney in the early 1990s (as we remember it, unchecked). Chuck Moore created Forth around 1970; sources give 1968, 1970 and 1971 for different milestones. Smalltalk-80's rule for messages was introduced in chapter 1.

## 3. How it works

Here is one expression, `2 + 3 * 4`, in each system.

| Language | Rule | Reads as | Result |
|---|---|---|---|
| School arithmetic | multiplication first | 2 + (3 × 4) | 14 |
| APL, J, K | right to left, no precedence | 2 + (3 × 4) | 14 |
| Smalltalk binaries | left to right among binaries | (2 + 3) * 4 | 20 |
| Sprout | left to right, no precedence | (2 + 3) * 4 | 20 |
| Forth (postfix) | operator after operands | `2 3 + 4 *` | 20 |

The coincidence is worth noticing. APL's right-to-left rule gives school arithmetic's answer for this expression, but not because APL has a table: `2 + 3 × 4` is read as 2 plus the result of 3 times 4. Change the order to `4 * 3 + 2` and APL gives 20 while school arithmetic gives 14. The APL rule is consistent with how mathematics writes function application: in `f g x` the function `g` is applied first, to everything on its right. Iverson argued that this is why the rule is natural.

Sprout's reading is the mirror. A step starts with a value and each following word is a message sent to what is on its left, so `x f g` is `(x f) g`. Forth's `2 3 + 4 *` is the same order, written without the need for any rule, at the cost that a reader has to track the stack.

APL's second contribution is array thinking. Operations apply to whole arrays at once (`1 2 3 + 10` gives `11 12 13`), so loops mostly disappear, and programs are short enough that one screen holds an entire algorithm. K takes the terseness furthest. The price is readability for newcomers.

## 4. What it got right, and where it falls short

**Right.** One rule instead of a table removes a source of mistakes that comes from half-remembering the table. Array languages show that very large amounts of computation can be written very briefly. Iverson's central claim, that notation shapes thought, is well supported by how people who know APL describe working in it.

Smalltalk's binary rule and Forth's postfix order both show that a language can be useful with no precedence, so the rule is not a fringe experiment.

**Falls short.** No-precedence rules surprise people who learned the usual table, and this is true in either direction. Terse notation is hard to read for people who do not use it every day. Right-to-left order reads backwards against the way English reads, and chained messages in English order read the other way, which is why the direction matters less than that there is one direction. Forth makes the reader keep a stack in their head.

## 5. What TaskIAP or Sprout took, changed or left alone

**Took: no precedence, one direction.** Sprout reads strictly left to right and a bare name stands for its value (review, Sending; owner). `2 + 3 * 4` is 20. The field note `notes/left-to-right-bind-and-rebind.html` (06DEC2026) gives the owner's three reasons: one rule to remember instead of a table of levels; nothing hidden, because the order you read is the order it runs; and that people and language models both get it wrong less once they know it, because most precedence mistakes come from half-remembering the table. Brackets say what you mean: `2 + (3 * 4)` is 14.

**Chose left, not right.** We did not take APL's direction. The reasons recorded are about reading and speaking: chained words read in English order, and `docs/SPROUT-IDEAS.md` idea 8 (“Speakable”) argues that with no precedence a sentence can be a program, so that a crew lead's spoken sentence becomes one line of Sprout, shown back before it applies. That idea is the assistant's and is not built.

**Took, and made a cost visible: the `and` trap.** The same note is plain about the cost. `r status = "Open" and r due < 5` looks right and is not: read left to right, `and` takes only `r`, and the rest is sent on. With an open RFI it happens to give the right answer; with a closed one it stops with an error that a field `due` is missing from a boolean. The fix is brackets, `and (r due < 5)`, and the checker catches the case that only fails for some data before the page runs. We think the honest way to present a no-precedence rule is to show where it hurts.

**One variation, and only one.** `:` and `:=` wrap their left side and their right side in round brackets, each up to the next comma or new line, so `a : b + c` reads as `(a) : (b + c)` (review, owner, 06DEC2026). Without it `total : price * qty` would make `total` the price and then multiply. This is the only place Sprout adds brackets for you and it does it the same way every time. It is a departure from strict left to right that the owner accepted, not an accident. Smalltalk handles the same case with a special assignment form.

**No operators at all.** Smalltalk keeps binary operators as a category of message. Sprout removed them: `+`, `<` and `..` are ordinary names, which removes the operator list, the separate run path and the load check from `core.js` (review). A line now carries on only after a comma, an open bracket or `|`.

**Left alone: array programming and terseness.** Sprout is not an array language. Fields and cells are the structure, and words such as `each`, `keep` and `fold` come from the library. Terseness is not a goal: the rule in `CLAUDE.md` is fewer lines, not cleverer ones. Postfix is not used except for one mark, `!`, which means run what is held and goes after a value (review, Running, holding, laziness).

**What is ours.** The pairing of no precedence with the bind and rebind variation, and the honest listing of the `and` trap. The idea of no precedence is Smalltalk's, APL's and Forth's.

## 6. Exercises

1. **Explain.** Evaluate `10 - 4 - 3` under school arithmetic, APL (right to left), Sprout (left to right). Why does the answer differ, and which languages agree?
2. **Try.** Open the Sprout editor or the test file, write `2 + 3 * 4` and `2 + (3 * 4)`, and confirm 20 and 14. Then write the `and` line from the field note with a closed RFI and read the error message. Try a free J or K only to run, and check its licence first; copy no code.
3. **Argue.** Is a language easier to teach with a single rule that disagrees with school, or with a familiar table that has many levels? Use the construction manager who writes one line a month as your learner.

## 7. Sources

Found or opened on 07DEC2026:
- Iverson, K. E., *Notation as a Tool of Thought*, Communications of the ACM 23(8), 444 to 465, 1980: https://www.eecg.utoronto.ca/~jzhu/csc326/readings/iverson.pdf and https://www.dcs.gla.ac.uk/~wpc/grcs/a1979-iverson.pdf ; ACM Turing Award page: https://amturing.acm.org/award_recipient/iverson_9147499

- Iverson, K. E., *A Programming Language*, Wiley, 1962: https://www.computerhistory.org/collections/catalog/102703438 (checked by search 07DEC2026)
- J, first released August 1990: https://aplwiki.com/wiki/J (checked by search 07DEC2026)
- Forth, dates differ by source: https://www.forth.com/resources/forth-programming-language/ and https://colorforth.github.io/HOPL.html (both seen as search results, checked by search 07DEC2026)

Not confirmed: K's date and authorship beyond Whitney's name; the licence of any K implementation (none is named here).

In the repository: `notes/left-to-right-bind-and-rebind.html`, `docs/REVIEW-SPROUT-2.md`, `docs/SPROUT-IDEAS.md`.
