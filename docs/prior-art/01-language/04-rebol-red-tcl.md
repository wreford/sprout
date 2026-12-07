# Chapter 4: Rebol, Red and Tcl

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

Some languages are built to be reshaped by the person using them. Three of them chose different ways to do it.

- **Tcl** treats everything as a string and everything as a command. A program is a series of commands, each a list of words, and the first word names the command. Because a command receives its arguments as unevaluated text, a command can implement control structure itself: `if`, `while` and `proc` are ordinary commands.
- **Rebol** has a very rich set of literal forms (dates, times, money, web addresses, e-mail addresses are all written directly) and lets a program interpret a block of code with its own rules, called a dialect. Its `parse` is the best known dialect: a block of rules that describes a grammar.
- **Red** is a language in the Rebol family, with a native-code compiler and a systems-level sublanguage.

The common thread is that the surface of the language is soft. The price is the question this chapter ends on: how many reading rules must a person learn?

## 2. Where it came from

Tcl was created by John Ousterhout at the University of California, Berkeley, in the late 1980s as a command language that tools could embed. A Berkeley technical report, *Tcl: An Embeddable Command Language*, is dated November 1989 (UCB/CSD-89-541), and the paper was presented at the Winter USENIX Conference in January 1990. Ousterhout's own history page tells the story.

Rebol was designed by Carl Sassenrath, known for the AmigaOS kernel. A company timeline puts an alpha release in November 1997 and the first public release of Rebol/Core 1.0 on eight platforms in September 1998. Sassenrath has called the dialecting mechanism the language's most notable property.

Red was begun by Nenad Rakočević, a long-time Rebol developer. It is reported as first presented in February 2011 at a Rebol conference in the Netherlands (Wikipedia and its mirrors; I found no second source), and its compiler is under a modified BSD licence and its runtime library under the Boost licence. Its systems sublanguage, Red/System, came first in development. The Red Foundation is reported to manage the project, from 2018 as we remember it, unchecked (the rest from search results read on 07DEC2026).

## 3. How it works

**Tcl.** A command is words separated by spaces. Square brackets run a command and substitute its result; braces delay substitution.

```tcl
set price 125
set total [expr {$price * 40}]
if {$total > 5000} { puts "over" }
```

`if` here is a command given two words: a condition and a body, each a string. Nothing special in the parser knows about `if`. That is the reason an entire language can be defined by adding commands, and the reason Tcl is often embedded in other tools.

**Rebol.** A program is a block of values. `[print 3 + 4]` is both code and data until something does it. Literal forms are part of the reader, not the library: `12-Dec-2026`, `$4850.00`, `10:30`, `http://example.com` and `me@example.com` each read as a value of their own type. A dialect is any function that takes a block and decides what its contents mean. Because the contents are just words and values, a dialect can be a layout language, a grammar language or a data language.

```rebol
rule: [some digit  "-"  some digit]
parse "12-34" rule     ; matches
```

## 4. What it got right, and where it falls short

**Right.** Tcl made small tools scriptable and was, for years, the glue in testing and chip-design tools. Its model is easy to state and its embedding story is clear. Rebol made data readable: a dated record in Rebol looks like the thing it records, and dialects let a domain expert write in a form close to their own. Parse showed that a grammar can be written as ordinary data in the language itself.

**Falls short.** Both pay for flexibility in predictability. In Tcl, anything is a string, so errors of type show up late and quoting rules (braces, quotes, backslashes, brackets) are subtle. In Rebol, a dialect is its own reading rule set: to read a program you must know which dialect each block is in, and that knowledge lives outside the block. A newcomer learns the language's rules and then each dialect's. Tools such as syntax highlighters and checkers cannot know what a block means without running or modelling the function that receives it.

## 5. What TaskIAP or Sprout took, changed or left alone

**Declined: dialects.** The review records the owner's ruling on 06DEC2026: no dialects. His reason was that learning the parsing rules is the hardest part of a language, and changing them all over the place is exhausting. There is one set of reading rules everywhere. The review's reason column says Rebol's dialects were considered and declined (`docs/REVIEW-SPROUT-2.md`, the row that begins No dialects). This is the owner's ruling, not the assistant's.

**Took, decided and not yet built: library-defined literal forms.** The owner ruled the same day that literal forms are defined in the library, like custom brackets: `literal [left : …, right : …, give : …]` registers a form that the reader asks when it meets a token, such as `05DEC2026` or `$4,850.00`. the review states that `5m` already reads as `5 m` (I did not test that; the tests I found write `200 mm` with a space). A form may only start with a digit or a declared mark, so names are never taken over; two forms matching one token is an error at load; the result is an ordinary value; the formatter keeps it as typed; and when nothing matches there is a plain error. Forms are scoped like everything else. The line the review draws is exact: literals stay token-sized and fixed in shape, and a literal never changes how a line or block is read. I searched `2/sprout/read.js`, `core.js` and `NOTES.md` on 07DEC2026 for a `literal [ … ]` registration and for date or money tokens and found neither. The word literal in the code (`literal-cell`, `literal-number`) is something else: it names the words a kind of value answers (chapter 8). So today a date is written some other way and the form is ahead of the code.

**The line between Rebol's literals and ours.** Rebol's reader holds its literal types in the language. Sprout puts them in the library and scopes them. That means the reading rules do not grow: the reader only asks. It also means a person who learns Sprout's reading rules once has learned them for every library, which is what the no-dialects ruling is for. A literal form is the one soft place we allow, and we allow it only where it cannot change how anything around it is read.

**Not taken: everything is a string.** Tcl's approach conflicts with the rule that `1` and `"1"` are different names and that text is never a field name (review, Cells and names). Fields named by text exist only through two core words, `pairs` and `from-pairs`. The reason in the review is that a wrong name is nearly always a mistake. This is the opposite choice to Tcl's, on purpose.

**Not taken: `parse`.** Sprout has no grammar sublanguage. The library has `match` for choosing a result by key, but I found no word in `2/sprout/lib.sp` that takes a grammar. A grammar dialect would be a new reading rule set and the owner's ruling excludes that. If a pattern word is wanted, it would be a library word with an example.

**Took, in spirit: embeddability.** Tcl's story, a small language that a host tool embeds and extends with its own commands, matches how the host treats Sprout: `2/host/` runs Sprout in a worker per tab, and effects are names given by the cells around (review: an effect is given by leaving it in reach and taken away by shadowing). That echoes Tcl's command model but is not copied from it; the lineage we name for it is Elm and Lua (chapters 6 and 7).

**What is ours.** A single line: a language that rejects dialects and keeps only token-sized literal forms defined in a scoped library. Both halves have precedents, and the combination is a rule, not a feature.

## 6. Exercises

1. **Explain.** What is the difference between a dialect and a library-defined literal form? Give one thing a dialect can do that a literal form is forbidden to do.
2. **Try.** Write `$4,850.00` and `05DEC2026` as Rebol would (free; Rebol 3 is Apache 2.0, Red is BSD and Boost) and see their types. Then look in `2/sprout/lib.sp` for how a date could be made today.
3. **Argue.** A site engineer could write a dialect for concrete pour logs that reads like the pour sheet. Argue whether the cost of a second reading rule set is worth that, using the whole-project aim (ten people, many years).

## 7. Sources

Found by search on 07DEC2026 (pages or records read, not full texts):
- Ousterhout, J. K., *Tcl: An Embeddable Command Language*, Winter USENIX 1990: https://web.stanford.edu/~ouster/cgi-bin/papers/tcl-usenix.pdf ; Berkeley report: https://www2.eecs.berkeley.edu/Pubs/TechRpts/1989/5742.html ; history: https://web.stanford.edu/~ouster/cgi-bin/tclHistory.php
- Rebol overview and timeline: https://en.wikipedia.org/wiki/Rebol and https://homepages.inf.ed.ac.uk/wadler/realworld/REBOL.html (secondary)
- Red: https://www.red-lang.org/2012/10/red-alpha-release.html ; https://en.wikipedia.org/wiki/Red_(programming_language) (secondary)

- Rebol 3 source released under Apache 2.0 on 12 December 2012: https://github.com/rebol/rebol and https://www.rebol.com/article/0512.html (checked by search 07DEC2026). Later forks have changed licence; only the original release is meant here.
- Rebol timeline (alpha November 1997, Rebol/Core 1.0 September 1998 on 8 platforms): https://www.drdobbs.com/why-rebol-matters/184412756 (checked by search 07DEC2026). A company press release is dated 1 October 1998, so the public release date is approximate.
- Red licences (modified BSD for Red and Red/System, Boost for the runtime library): https://github.com/red/Red (checked by search 07DEC2026)
- Tcl licence, a BSD-type licence in the file license.terms (SPDX: TCL): https://spdx.org/licenses/TCL (checked by search 07DEC2026)

Not confirmed: the Red Foundation date.

In the repository: `docs/REVIEW-SPROUT-2.md` (rows on dialects and literal forms), `2/sprout/read.js`, `2/sprout/NOTES.md`.
