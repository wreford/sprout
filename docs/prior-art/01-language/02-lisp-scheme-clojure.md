# Chapter 2: Lisp, Scheme and Clojure

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

Three connected ideas run through this family.

1. **Code is data.** A Lisp program is written as the same nested lists that the language uses for data, so a program can read, build and change programs.
2. **Values do not change.** Scheme encouraged a style of programming without assignment, and Clojure made it the default: a collection, once made, never changes. A change makes a new collection.
3. **New versions must be cheap.** If every change copied everything, immutability would be unusable. Persistent data structures make a changed copy by sharing almost all of the old one. The old version stays valid and the new one costs only what changed.

## 2. Where it came from

Lisp was described by John McCarthy in 1960 (*Recursive Functions of Symbolic Expressions and Their Computation by Machine, Part I*, Communications of the ACM, volume 3, number 4, April 1960, pages 184 to 195). Scheme came from Guy Steele and Gerald Sussman at MIT, whose AI Memo 349 of December 1975 gave its first definition, a small Lisp with lexical scope.

The theory of keeping old versions was set out by Driscoll, Sarnak, Sleator and Tarjan in *Making Data Structures Persistent* (STOC 1986; journal version in the Journal of Computer and System Sciences, volume 38, number 1, 1989, pages 86 to 124), named in clojure.org's documentation as part of the lineage. Chris Okasaki's book *Purely Functional Data Structures* was published by Cambridge University Press in 1998 (publisher's page found in an earlier pass; the hardback month and the languages of its code are as we remember them, unchecked). Phil Bagwell's *Ideal Hash Trees* is an October 2001 technical report from EPFL; it describes the HAMT, built on his earlier array mapped tries. One secondary list gives 2002 for the same report; the EPFL repository says 2001.

Rich Hickey's Clojure is a Lisp for the Java virtual machine whose collections are persistent. Its core is released under the Eclipse Public License 1.0, a weak copyleft licence, so no Clojure code is taken into TaskIAP; only ideas. clojure.org lists his first public talk about it as LispNYC in 2007, and credits Bagwell's HAMT work as the direct inspiration for its persistent data structures. Hickey's talk *The Value of Values* (2012) is the case for immutable values over mutable objects. I did not find a primary page for the exact 2007 release date.

## 3. How it works

**Code as data.** In Lisp the program `(+ 1 (* 2 3))` is a list of three things: the symbol `+`, the number 1 and another list. A macro is a function from such lists to such lists, run before the program runs. This is why Lisp can add control structures to itself.

**Structural sharing.** Take a vector of eight items stored as a tree whose branches hold two items each. To change item 5, copy only the path from the root to the leaf that holds it, and let every untouched branch be shared.

```
old root          new root
 /      \          /     \
A        B        A       B'        A is shared
/ \     / \      / \     /  \
..  ..  C   D    ..  ..  C   D'     C is shared; only the path B', D' is new
```

The cost of a change is the height of the tree, not the size of the collection. Clojure uses wide nodes (32 branches), so the height of a million-item vector is about four. A HAMT does the same for maps: the hash of a key picks a branch at each level, and a bitmap in each node says which branches exist, so empty slots cost nothing. Okasaki's book teaches how to design such structures when a language has no mutation, including how to use laziness to keep the amortized costs honest.

**Identity and value.** Hickey separates an identity (a name that points to the current value) from the values it points to over time. A change moves the name to a new value. Anyone who kept the old value still has it, untouched.

## 4. What it got right, and where it falls short

**Right.** Immutable values remove a whole class of mistakes: you can hand a collection to another part of a program and know it will not change under you. Concurrency is easier to reason about, equality is by value, and keeping history is nearly free. Persistent structures made the style fast enough for real use. Code as data gave Lisp macros, which no syntax-heavy language has matched for power.

**Falls short.** Persistent structures cost more than mutable arrays in time and memory per operation, and are harder on the cache. Macros can make code hard to read, since the code you see is not the code that runs. Lisp's many parentheses are a barrier for newcomers, and for people who do not program the code-as-data advantage is invisible.

## 5. What TaskIAP or Sprout took, changed or left alone

**Took: values do not change, and changes make a new version.** Sprout 2.0's wording, set by the owner (04DEC2026), is deliberately careful: not cells never change, but cells change by version; old versions never change; a change reaches others when its turn commits (`docs/REVIEW-SPROUT-2.md`, section 0). `rfi status := "closed"` makes a new version of the name `rfi`, and `original : rfi` taken before still has the open one (`notes/left-to-right-bind-and-rebind.html`). The note for `:=` warns that people will read it as mutation, and the owner accepted that provided the manual explains rebinding against mutation. The idea is Scheme's and Clojure's. What is Sprout's is the way it is written: `:` makes a name, `:=` makes a new version of an existing name, and each is an error if the name's state is not as the writer meant (a typo is caught both ways).

**Took, not yet built: persistent data with structural sharing.** The owner ruled on 06DEC2026, from Clojure, that cells are stored as persistent data with structural sharing: a changed copy keeps only what changed and shares the rest, in memory and across versions in history; semantically exactly the same as flat cells, with a random test comparing the two. Ideally the shared nodes live in SQLite itself, named by their content, if measurement shows it fast enough; otherwise wide trees in memory with flat rows in storage (review, Declaring and changing). The review gives the reason: copies and versions become cheap, and it is the fix for the memory cost found in the held-brackets trial (chapter 9; `docs/rounds/27-held-brackets-trial.md` measured PATH's planned state at 69 to 520 KB, then back to 86 KB after the compiler kept less). I searched `2/sprout/core.js`, `compile.js`, `hold.js` and `2/sprout/NOTES.md` on 07DEC2026 and found no persistent-data code; the ruling stands as a decision, not a feature. The same trial's note says what the assistant found: `what-if` is cheap today because records cannot change, and “immutable cells make a fork free” (`docs/rounds/20-path-revision-3-what-if.md`).

**Took, held for later: the log as facts.** `docs/SPROUT-IDEAS.md` records “the log as facts (from Clojure)”, held until the time machine reports. The time machine itself exists (decision 94, 06DEC2026): undo, as-of a date, and what changed since, all read from the change log. The log is already append-only in SQLite, which is the Datomic-like shape; we did not read Datomic's design in detail and make no claim about it.

**Changed: the code is not data in the Lisp sense.** Sprout programs are text in a reader (`2/sprout/read.js`) that builds a tree, and the editor's blocks view draws that tree (`2/sprout/blocks.js`), so tools can see structure. But Sprout has no macros. Reading is one fixed set of rules (the no-dialects ruling, chapter 4), and a word that must see what was written takes a held input, `[~b | …]`, which is the one place a word can receive code unworked-out. The review notes that this removed the earlier code cell, `literal-code` and the `name` lookup.

**Left alone: parentheses.** In Sprout, round brackets are not grouping marks. `( … )` is exactly `[ … ]!`: run what is held. Square brackets hold, round brackets run (owner, 04DEC2026). That is a different meaning of brackets than Lisp's, and one we expect readers coming from Lisp to find odd at first.

**What is ours, and what is not.** Persistence, identity and value, and path copying belong to Clojure, Okasaki, Bagwell and their predecessors. Ours is the decision to apply them to cells that hold construction records, and the rule that semantics are identical to flat cells so the speed-up can be tested against the plain version.

## 6. Exercises

1. **Explain.** Draw a binary tree of eight leaves. Change one leaf and mark which nodes are new and which are shared. How many new nodes are there for a tree of a million leaves with 32 branches per node?
2. **Try.** In the repo, run the `original : rfi` example from the field note in a Sprout page, or read the tests in `2/sprout/tests.js` for `:=`, and confirm that `original` stays open. Then do the same in Clojure (free, under the Eclipse Public License) with `assoc`.
3. **Argue.** The owner's ruling says semantics must not change when storage changes. Is a random test enough to hold two storage forms to the same meaning? What else would you check?

## 7. Sources

Opened or found by search on 07DEC2026:
- Okasaki, C., *Purely Functional Data Structures*, Cambridge University Press, 1998: https://www.cambridge.org/core/books/purely-functional-data-structures/0409255DA1B48FA731859AC72E34D494
- Bagwell, P., *Ideal Hash Trees*, EPFL technical report, October 2001: https://infoscience.epfl.ch/record/64398
- Hickey, R., *Persistent Data Structures and Managed References*, QCon London 2009 (slides): https://qconlondon.com/london-2009/qconlondon.com/dl/qcon-london-2009/slides/RichHickey_PersistentDataStructuresAndManagedReferences.pdf
- Clojure documentation on state and values: https://clojure.org/about/state ; the documentary list (talks and dates): https://clojure.org/about/documentary

- McCarthy, J., *Recursive Functions of Symbolic Expressions and Their Computation by Machine, Part I*, CACM 3(4), 184 to 195, April 1960: https://www-formal.stanford.edu/jmc/recursive/recursive.html (checked by search 07DEC2026)
- Sussman, G. J. and Steele, G. L., *Scheme: An Interpreter for Extended Lambda Calculus*, AI Memo 349, December 1975: https://dspace.mit.edu/handle/1721.1/5794 (checked by search 07DEC2026)
- Driscoll, Sarnak, Sleator and Tarjan, *Making Data Structures Persistent*, JCSS 38(1), 86 to 124, 1989; presented at STOC, 28 to 30 May 1986: https://www.cs.cmu.edu/~sleator/papers/Persistence.htm (checked by search 07DEC2026)
- Clojure licence (Eclipse Public License 1.0): https://github.com/clojure/clojure (checked by search 07DEC2026)
- Bagwell's report (EPFL, October 2001, building on his 2000 array mapped tries): checked by search 07DEC2026 at the EPFL address above. The Okasaki page was not returned in this pass, so its details stay as found earlier.

In the repository: `docs/REVIEW-SPROUT-2.md`, `docs/SPROUT-IDEAS.md`, `docs/rounds/20-path-revision-3-what-if.md`, `docs/rounds/27-held-brackets-trial.md`, `notes/left-to-right-bind-and-rebind.html`, decision 94.
