# Chapter 1: Smalltalk and Self

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

In Smalltalk everything is an object and the only thing you ever do is send an object a message. There are no function calls in the usual sense. You write `3 + 4` and mean: send the message `+` with the argument 4 to the object 3. You write `xs sort` and mean: ask the thing called `xs` to sort itself. The object decides what the message means. The language also lived inside a running system, the image, in which every object, class and method could be inspected and changed while the programmer worked.

Self took a second step. If an object can answer messages, why does it need a class to say how? In Self there are no classes. An object is a set of slots, and a new object is made by copying an existing one, its prototype, and changing what differs.

## 2. Where it came from

Smalltalk grew at Xerox PARC in the 1970s, with Alan Kay, Dan Ingalls, Adele Goldberg and colleagues. It reached the public as Smalltalk-80, described in the book by Goldberg and Robson published by Addison-Wesley in 1983 (catalogue record checked). The programming environment (browsers, inspectors, the debugger) is as much a part of the idea as the language.

Self was designed by David Ungar and Randall B. Smith. A later retrospective says the two began designing it at Xerox PARC in 1986, inspired by Smith's Alternate Reality Kit and their years with Smalltalk. The first paper, *Self: The Power of Simplicity*, appeared at OOPSLA 1987 (pages 227 to 241) and was republished in a revised form in *Lisp and Symbolic Computation* in June 1991. Self's graphical environment, Morphic, comes up again in chapter 11.

## 3. How it works

Smalltalk has three kinds of message, and they set the reading order.

| Kind | Example | Meaning |
|---|---|---|
| Unary | `xs size` | one receiver, no argument |
| Binary | `3 + 4` | an operator-like name with one argument |
| Keyword | `xs at: 2 put: 9` | argument-taking parts joined into one name |

Unary messages are read before binary ones, binary before keyword, and messages of the same kind from left to right. So `2 + 3 * 4` is 20 in Smalltalk, not 14: the two binary messages are read in order. That is the same answer Sprout gives, for a related reason (chapter 3).

The tools are as important as the syntax. The Smalltalk browser lets you navigate classes and methods. Two questions are always one click away: who implements this message (every class that defines a method of that name), and who sends it (every method that mentions it). These are called implementors and senders. Because the system is live, the answer comes from the running image, not from a text search of files.

In Self, a slot holds a value or a method. Lookup goes to the object itself, then to its parents, which are slots marked as parent. Cloning gives a new object that shares the parent. Because there is no class to change, you change an object and every clone that has not overridden the slot sees the change through the parent.

```
point = (| x <- 0. y <- 0. |)       "a prototype: two slots"
p2 = point clone.                    "a copy, which can change x"
```

## 4. What it got right, and where it falls short

**Right.** A single idea, the message, covers calls, operators, control flow (even `if` is a message to a boolean) and user-interface events. The uniformity makes the language easy to teach. The live image made exploration fast: you changed a method while the program ran. Senders and implementors turn a codebase into something you can ask questions of.

Self showed that classes are not required for objects to work, which made later prototype-based languages (JavaScript among them) respectable. Its cloning model is simpler to explain than class inheritance.

**Falls short.** The image is hard to version and share: the program is the running state, so reviewing a change or merging two people's work is awkward compared with text files. Smalltalk's binary messages with no precedence surprise everyone who learned school arithmetic. Prototypes leave open where shared behaviour should live, and in large Self programs people recreate class-like objects by convention (they are called traits in Self; chapter 8 returns to this).

## 5. What TaskIAP or Sprout took, changed or left alone

**Took: words are messages to the thing they are about.** The first rule of Sprout's library (`docs/SPROUT-LIBRARY.md`) is that a word is a message to the thing it is about: `xs sort`, `day add-days 3`, `cost round-to 100`. In the review, `x y` sends: x's field `y` if it has one, otherwise the value of `y` is sent to x (`docs/REVIEW-SPROUT-2.md`, Sending). Every cell takes exactly one message. This is the Smalltalk shape. It is Smalltalk's idea, not ours.

**Changed: one level, no keyword messages.** Smalltalk has three levels of message. Sprout has one. There are no operators: `+`, `<` and `..` are ordinary names (review, Sending), and everything is read strictly left to right. Several inputs go in one cell, in a fixed order: `fold [start, step]`, `between [low, high]` (library rule 5), where Smalltalk would write a keyword message. The owner's ruling and reasoning are in `notes/left-to-right-bind-and-rebind.html`.

**Changed: the field wins.** In Smalltalk the receiver's class decides. In Sprout the receiver's own field of that name wins over a word from its kind or from scope. The review gives the reason: if scope won, `status : rfi status` would break every later `rfi status`.

**Took: senders and implementors, as a menu.** The owner said yes to Smalltalk's senders and implementors (06DEC2026) and asked that the right click and long press be overridden for it, with a setting to turn the override off. The assistant's reading in `docs/ROUNDS.md` (“The context menu: senders, implementors and more”) has the menu show where a word is defined (which gene, ring or page), everything that uses it across the project, what it was worked out from, inspect, and copy. Xtrůd in 1.0 already replaces the browser's menu in the same way. As of 07DEC2026 I found no implementation of the menu in the 2.0 editor in `2/editor/`; the words appear only in the rounds document and in 1.0's `parametricIDE/`. Treat it as decided and not built.

**Left alone: the live image.** Sprout programs are text. Source is kept in SQLite as versions that are only ever added (decisions 47 and 63), and the editor is a Sprout page that edits pages, itself included, with the last good version kept when a change fails (decision 63). That gives much of the live feeling without making the running state the program. A page's state is separate from its code and lives in the store.

**Left alone: prototypes and classes.** Sprout has neither. A record is a plain cell of fields, and behaviour comes from genes, found by the fields a record has (chapter 8). A kinds design (`#kind`, `rfis new`) was built far enough to judge and dropped for the owner's genes (`docs/rounds/19-joined-cells-and-genes.md`). The nearest thing to Self's cloning is that a changed copy shares what it did not change (chapter 2).

**What is ours.** The combination: message-sending syntax with no precedence, fields that win over words, and a store-backed history under it. None of the parts is new.

## 6. Exercises

1. **Explain.** In Smalltalk, `2 + 3 * 4` is 20. In Sprout it is also 20. Say why the two languages agree, and one case where they would differ (hint: a unary message after a binary one).
2. **Try.** Run `node 2/sprout/tests.js` in the repository and find a test that sends a word to a cell. Write the same few lines in Smalltalk (Pharo is free and MIT-licensed) and compare what you had to write.
3. **Argue.** Smalltalk keeps the running image; Sprout keeps text and versions. Argue for one side for a schedule that ten people edit for years.

## 7. Sources

Bibliographic records read, full texts not read; each item below is checked by search 07DEC2026:
- Ungar, D. and Smith, R. B., *Self: The Power of Simplicity*, OOPSLA 1987, pp. 227 to 241: https://bibtex.github.io/OOPSLA-1987-UngarS.html ; copy at https://www.cs.tufts.edu/~nr/cs257/archive/david-ungar/selfPower.pdf
- Ungar, D. and Smith, R. B., *Self*, HOPL III (2007): https://worrydream.com/refs/Ungar_2007_-_Self_(HOPL).pdf

- Goldberg, A. and Robson, D., *Smalltalk-80: The Language and Its Implementation*, Addison-Wesley, 1983, 714 pages: https://www.computerhistory.org/collections/catalog/102623824 (checked by search 07DEC2026)
- Kay, A., *The Early History of Smalltalk*, HOPL II, 1993 (pages given as 69 to 95 by one record, 69 to 96 by another): https://worrydream.com/EarlyHistoryOfSmalltalk/ (checked by search 07DEC2026)
- Pharo is released under the MIT licence, with some components under Apache 2.0: https://pharo.org/about (checked by search 07DEC2026)

Not checked: the 1991 *Lisp and Symbolic Computation* republication date of the Self paper (as we remember it, unchecked).

In the repository: `docs/REVIEW-SPROUT-2.md`, `docs/SPROUT-LIBRARY.md`, `docs/ROUNDS.md`, `docs/rounds/19-joined-cells-and-genes.md`, `notes/left-to-right-bind-and-rebind.html`.
