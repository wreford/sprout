# Chapter 7: Lua and Io

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

Two languages show how little a language needs.

**Lua** is a small scripting language designed to be embedded in a larger program. It has one data structure, the table, which serves as an array, a record, a dictionary and an object. Functions are values. A coroutine is a function that can pause in the middle and be resumed later, which lets a long conversation be written as straight-line code.

**Io** is a prototype language in the Smalltalk and Self line. Everything is an object, and a program is a chain of messages. Io's distinctive feature is concurrency by actors with futures: put `@` before a message and it is sent asynchronously, and you immediately get back a future, a stand-in for the answer. If you use the stand-in before the answer exists, you wait.

## 2. Where it came from

Lua was born in 1993 at PUC-Rio, the Pontifical Catholic University of Rio de Janeiro, created by Roberto Ierusalimschy, Luiz Henrique de Figueiredo and Waldemar Celes. Their history, *The Evolution of Lua*, was presented at the third ACM SIGPLAN History of Programming Languages conference in 2007, describing Lua 5.1, and treats tables as the central structure. A later paper is said to continue the story to 2018 (as we remember it, unchecked).

Io was created by Steve Dekorte in 2002 after he tried to help a friend with that friend's language (as reported by Wikipedia). Its object model is prototype-based and is described as inspired by Smalltalk, Self, Lua, Lisp, Act1 and NewtonScript (the same secondary source). Dekorte's 2005 paper, presented with the OOPSLA 2005 conference, says actors are implemented with coroutines, and that prefixing a message with `@` sends it asynchronously and immediately returns a transparent future. Io's current documentation uses named messages for this, so the `@` notation may be historical.

## 3. How it works

**Lua tables.** One construct holds everything.

```lua
rfi = { id = "rfi-004", status = "open", 1, 2, 3 }   -- fields and a list in one table
rfi.status = "closed"                                -- tables are mutable
setmetatable(rfi, { __index = defaults })            -- missing fields come from another table
```

The metatable is how Lua gets objects, inheritance and operators without having any of them in the core. The core is small enough to fit in a few hundred kilobytes, and a host program adds the words it needs.

**Lua coroutines.**

```lua
local co = coroutine.create(function()
  local name = coroutine.yield("name?")
  local qty = coroutine.yield("quantity?")
  return name .. " x " .. qty
end)
```

Each `yield` hands a question out and later resumes with the answer, so a wizard that asks three things looks like three lines.

**Io futures.**

```io
f := obj @compute(x)     // returns a future at once
f foo                    // using the future waits for the answer if it is not ready
```

## 4. What it got right, and where it falls short

**Right.** Lua's size and clarity are why it is embedded in games, editors and network equipment. One structure, plus a few mechanisms (metatables, closures, coroutines) replaces many language features. The 2007 paper is explicit that the design kept a small core and put policy in libraries.

Io's idea that a message is a value you can hold, inspect and send later is simple and powerful. Futures hide where concurrency begins.

**Falls short.** Lua's tables let one thing play several roles, so a program can confuse a list with a record, and its mutable tables give shared-state bugs. Coroutines are single-threaded and do not by themselves give parallel work. Io's futures can turn a mistake into a wait: a program that uses a future too early stalls or deadlocks. I did not check Io's current state or the size of its community.

## 5. What TaskIAP or Sprout took, changed or left alone

**Took: a small core judged rule by rule (from Lua).** The review records the owner's ruling of 06DEC2026, if the trade-offs are worth it: a one-page spec of the core rules is the referee's definition and leads the generated reference; a rule stays in the core only if moving it to the library would cost more than it saves. This is the spirit of Lua's design. It is a ruling, not yet built; the code today is `2/sprout/core.js` as the reference evaluator (decision 63) and the library in four rings (decision 75).

**Took, one structure: the cell.** Sprout's cell holds fields and numbered items together: an unnamed item is a field named by the next number, so `[1 : 1]` equals `[1]` (review, Cells and names; owner). That is the Lua table's move. Two things differ. Cells do not change in place (chapter 2), and a cell is made of steps, with `#count` as data about it and `#` notes as real fields. Lua has no steps, and its tables are mutable.

**Took, decided and not built: conversations as straight-line steps (from Lua's coroutines).** The owner ruled on 06DEC2026 that `ask`, `ask-photo`, `ask-place` and `ask-choice` pause a run until the person answers, built on waiting, so field reports and wizards are short cells that can branch. I searched the library and host on 07DEC2026 for these words and did not find them. The mechanism they would sit on, `wait`, exists (chapter 5). Lua's coroutines pause a function; Sprout's waits end the turn and rerun from a log, because turns must be all or nothing.

**Took, decided and not built: messages as values (from Io).** The owner's 06DEC2026 ruling: `message [rfi-004, close-with, "done"]` is a held send, which can be sent now, kept for later or for a person to approve, or shown as a sentence. The review calls it one shape for PULSE's commands, the assistant's proposals, Today's buttons, undo and the log, and says every button sends a Sprout message to its app's own update, so anything a person taps they can write: a macro is an ordinary cell. This fits decision 59 (AI proposes, people apply): a proposal is a message waiting for a person. I did not find a `message` word in `lib.sp` or the core.

**Not taken: Io's `@`.** `docs/SPROUT-IDEAS.md` records, under things saved for later, a direction the owner answered yes, maybe: “everything when it's ready”. Values may be not ready; the loop moves any step over the response budget into background slices by itself; drawing never waits and shows working; a turn needing a value that is not ready is set aside and rerun whole when it is, so turns stay all or nothing and effects happen once; independent slow work runs in parallel by itself. The ideas file says this replaces Io's `@`, that is, the writer's mark for asynchronous work. Its stated black hat is plain: rerun work, cycles reported plainly, the editor shows what a value waits on, timing less predictable, and new machinery in both engines. It is a direction, not decided, to be explored after held brackets and structural sharing settle. (A separate `@` was removed from the language earlier: in the review, Cells and names, the owner removed an `@` used to pick a field at run time, because a cell sent a number gives that field. That is not Io's `@`, and the two are easy to confuse.)

**The difference from Io's `@`.** In Io the writer marks the asynchronous call. In the direction above the system decides, so there is no mark to forget and nothing in the page's text changes. The cost is the one in the black hat: the writer no longer controls when work happens.

**Left alone: metatables and mutation.** Sprout does not have a general hook for how fields are found. Lookup is fixed: the record's own field, then its genes' words, then a name in scope (chapter 8).

**What is ours.** The direction (not decided) of letting the loop slice slow work with no async mark, with turns rerun whole, which rests on the all-or-nothing turn. The pieces (tables, messages as values, coroutines, futures) are Lua's and Io's.

## 6. Exercises

1. **Explain.** What does Lua gain by having only tables, and what does it risk?
2. **Try.** Install Lua (MIT licence) and write the three-question coroutine above. Then describe how the same wizard would be stored in Sprout using `wait`: what does the loop need to keep between answers?
3. **Argue.** Is it better for the writer to mark slow work (`@`) or for the system to decide? Think of an estimator writing a Monte Carlo that takes ten seconds on a phone.

## 7. Sources

Found by search on 07DEC2026:
- Ierusalimschy, R., de Figueiredo, L. H. and Celes, W., *The Evolution of Lua*, HOPL III, 2007: https://www.lua.org/doc/hopl.pdf ; history page: https://lua.org/history.html
- Dekorte, S., *Io: A Small Programming Language*, OOPSLA 2005: https://iolanguage.org/docs/Paper/IoOOPSLA2005.pdf ; language overview: https://en.wikipedia.org/wiki/Io_(programming_language) (secondary)

- Lua licence (MIT since version 5.0; earlier versions had a permissive licence of their own), and creation in 1993 at PUC-Rio by Ierusalimschy, de Figueiredo and Celes: https://lua.org/license.html and https://lua.org/history.html (checked by search 07DEC2026)
- Io, created 2002 by Dekorte: https://en.wikipedia.org/wiki/Io_(programming_language) (secondary; checked by search 07DEC2026)

Not confirmed: Io's licence. A Wikipedia mirror says BSD 3-clause; the repository's own file was not seen, so it is reported only. Io's current development state.

In the repository: `docs/REVIEW-SPROUT-2.md` (rows on cells and names, the core on a page, conversations, messages as values), `docs/SPROUT-IDEAS.md`, decisions 59, 63, 75.
