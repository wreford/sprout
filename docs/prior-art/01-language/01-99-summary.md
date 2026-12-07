# Part 1 summary: what the whole part teaches

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## The shape of the answer

Sprout is a set of borrowings held together by a few rules of its own. Read side by side, the thirteen chapters give one pattern: each borrowed idea was kept because it removes something a person or a model would otherwise have to remember, and each was changed where keeping it whole would add a rule.

| Ideas we took | From | What we did to it |
|---|---|---|
| Words are messages to the thing they are about | Smalltalk | one level of message, no operators, the receiver's own field wins |
| Values do not change; a change makes a new version | Scheme, Clojure | `:` makes a name, `:=` makes a new version; careful wording: cells change by version |
| No precedence table, one reading direction | APL, Smalltalk, Forth | left to right, with one stated variation for `:` and `:=` |
| Literal forms (dates, money) | Rebol | defined in the library, token-sized, scoped; never a dialect |
| Supervisors; waiting with a pattern | Erlang | the cell around watches; waits are indexed rows; a wait ends the turn |
| One loop, one update, effects as data | Elm | effects written where they happen; the model is rows in SQLite |
| A small core judged rule by rule; messages as values | Lua, Io | the core on a page; held sends |
| Behaviour by what a record has | duck typing, traits, ECS | genes joined with `..`; a clash is an error at load |
| Memoize by the versions read | spreadsheets, Adapton, Salsa | square brackets hold; every field follows a copy |
| Messages with place, values and a fix | Elm, Rust | the owner's vocabulary; a proposed catalogue |
| Text as truth, blocks as a view | Scratch, Smalltalk | tested round trip on all real pages |
| Append-only versions; pinned to a hash | Git, Nix, Unison | one change log; the time machine |
| Examples that run; propose, then apply | doctests, Flash Fill | tested on two engines; decision 59 |

## What is ours

Very little is new as a single idea. What we can fairly claim:

1. The combination: no precedence and message-sending and bind and rebind as expressions, all in one small language whose records live in SQLite.
2. Particular rules: a field wins over a word; a clash between two genes is an error at load; the `:` and `:=` bracket variation; round brackets are exactly `[ ]!`; effects in a held cell are an error when the page is read.
3. The way we hold changes to a standard: a random test that compares two implementations, tests that run each note's example on both engines, and a reference evaluator that is the definition.
4. The owner's authority rule: AI proposes, people apply, and a grant records any delegation.

## What is decided and what is built

The review and the rounds record rulings that are ahead of the code. As read on 07DEC2026:

| Built | Decided or proposed, not built (as far as I could find) |
|---|---|
| Strict left to right; `:` and `:=` as expressions | Persistent data with structural sharing (owner, 06DEC2026) |
| Held brackets with the memo rule; every field follows a copy; effects error at read | Library-defined literal forms (owner) |
| Genes in ring 3 (`dated`, `ball-in-court`, `ranked`) | Supervisors (owner) |
| `wait` for an event kind; retries | Waiting with a pattern (owner) |
| Notes with running examples (rule 7) | Conversations: `ask`, `ask-photo` (owner) |
| The time machine (decision 94) | Messages as values (owner) |
| Text and blocks round trip; the editor over the app | The time-travel debugger (owner: yes, later) |
| Division by zero and big numbers as errors | The context menu for senders and implementors (owner: yes) |
| | A generated `sprout.txt`; the proposal gate; the error catalogue (assistant's proposals) |

This is itself a finding: a textbook that described the rulings as features would be wrong, and the repository keeps both lists apart on purpose.

## Things the part found in the repository

- `docs/rounds/20-path-revision-3-what-if.md` is about PATH's what-if; the held-brackets trial is in `docs/rounds/27-held-brackets-trial.md`, which calls itself the coordinator's round 20, and `2/sprout/NOTES.md` follows that numbering.
- The review's removed `@` (a field chosen at run time) is not Io's `@` (an asynchronous send); the ideas file says the owner's later direction, everything when it is ready, replaces Io's `@`.
- I found no code for the senders and implementors menu in the 2.0 editor, although the owner agreed to it on 06DEC2026.
- The proposed error catalogue file `2/sprout/errors.sp` does not exist yet.

## Lessons for a newcomer

- A language is mostly its rules about order, names, change and errors. Pick few and say them in one place.
- A rule you cannot test is a wish. Hold each rule to a test that fails when the code and the rule drift.
- Borrow from several traditions, keep the reasons, and write down who decided: the owner, or the assistant's proposal.

## Glossary

Acronyms are given in full on first use here, and one hover glossary is kept for the site.

| Term | Meaning |
|---|---|
| Actor | a small process with its own state and a mailbox that only receives and sends messages |
| Append-only | a store that only ever adds; past states are what was there up to some point |
| Binary message | in Smalltalk, a message with an operator-like name and one argument |
| Blocks view | the editor's drawing of a cell as blocks, with the text as the truth |
| Cell | in Sprout, a list of steps; the one structure |
| Content address | an identity made from a hash of what a thing says |
| Dialect | in Rebol, a block read by a function that gives it its own reading rules |
| Doctest | an example in documentation that runs as a test |
| ECS | entity-component system: objects as ids with data components, and systems that act on them |
| Early cutoff | not redoing work when a recomputed value equals the old one |
| FRP | functional reactive programming: values that change over time |
| Gene | in Sprout, a plain cell of words that read the fields they need, joined onto the words every cell answers |
| HAMT | hash array mapped trie: a tree for maps in which a bitmap marks which branches exist |
| Held step | a step in square brackets, worked out when read and kept until something it read changes |
| Image | in Smalltalk, the saved running system that is the program |
| Literal form | a way of writing a value directly, such as a date or an amount |
| Mailbox | an actor's queue of waiting messages |
| Memo | a kept answer, reused while the versions it was made from are current |
| OTP | the standard set of Erlang behaviours (such as gen_server and supervisor) that every team writes the same way |
| Persistent data structure | a collection whose old versions remain valid after a change, sharing what did not change |
| Prototype | in Self, an object copied to make another |
| Referee | Sprout's reference evaluator, `core.js`, the definition against which the compiler is tested |
| Rebind | `:=`, which makes a new version of an existing name |
| Structural sharing | a changed copy reuses the parts of the old one that did not change |
| Supervisor | a process or cell that restarts what it watches from its last good state |
| Turn | everything the loop does for one event; all or nothing |
| Version (of a name) | the binding of a name at a point in time; a rebind makes a new one |
