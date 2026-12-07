# Part 1: The language, ideas Sprout stands on

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

This part is about Sprout, the language TaskIAP 2.0 is written in. Sprout is small on purpose. The owner's aim is ten people, with some help from language models, running a very large project, so everything the project knows has to be readable by a person in the site trailer and by a model in a chat. That aim explains most of the choices in this part: few rules, one way to say each thing, errors that explain themselves, and examples that run.

Nearly every idea in Sprout has an earlier home. The honest account of Sprout is not a list of inventions. It is a list of borrowings, each with a reason, and a short list of rules that are specifically ours. This part walks through thirteen families of prior art and, in each chapter, says plainly what we took, what we changed and what we left alone.

## How to read these chapters

Each chapter has seven sections: the idea; where it came from; how it works; what it got right and where it falls short; what TaskIAP or Sprout took, changed or left alone; exercises; sources. Section 5 is the one that touches the repository. It cites decision numbers in `docs/DECISIONS.md`, rulings in `docs/REVIEW-SPROUT-2.md`, and the rules in `2/sprout/NOTES.md`. Where a ruling is recorded but the code does not yet do it, the chapter says so. The code was read on 07DEC2026.

## Who said what

The review document keeps a strict record of standing, and so do we. An **owner** ruling is the owner's. A **proposed** row is the assistant's suggestion that the owner has not ruled on. Sprout 2.0's words are the owner's: cell, field, method, message, step. When a chapter says we took something from Smalltalk or Clojure, the row in the review usually says whose idea the borrowing was (often the owner's: persistent data from Clojure, supervisors from Erlang, messages as values from Io). We keep that attribution.

## The chapters

| Chapter | Family | What Sprout takes from it, in one line |
|---|---|---|
| [1](01-smalltalk-and-self.md) | Smalltalk and Self | words are messages to things; the right-click menu |
| [2](02-lisp-scheme-clojure.md) | Lisp, Scheme, Clojure | values do not change; persistent data |
| [3](03-apl-j-k-and-evaluation-order.md) | APL, J, K, Forth, Smalltalk binaries | no precedence, read in one direction |
| [4](04-rebol-red-tcl.md) | Rebol, Red, Tcl | library-defined literals, no dialects |
| [5](05-erlang-elixir-actors.md) | Erlang, Elixir, actors | supervisors, waiting with a pattern |
| [6](06-elm-and-descendants.md) | Elm, Redux | the event loop with one update |
| [7](07-lua-and-io.md) | Lua, Io | a small core, messages as values |
| [8](08-types-genes-duck-typing.md) | duck typing, traits, protocols, ECS | genes found by the fields a record has |
| [9](09-spreadsheets-reactive-dataflow.md) | spreadsheets, signals, incremental systems | held brackets, memo by versions |
| [10](10-error-messages.md) | Elm, Rust, Pyret, research | the standard every message meets |
| [11](11-visual-and-live-programming.md) | Logo to Hazel | what our editor and blocks view are and are not |
| [12](12-versioned-code-and-time-travel.md) | Unison, Nix, Git, debuggers | the log as facts, the time machine |
| [13](13-programming-for-language-models.md) | grammar, doctests, synthesis | examples that run; AI proposes, people apply |

[The summary](01-99-summary.md) closes the part with what the whole part teaches and a glossary.

## A note on sources and honesty

Dates, names and quotations were checked against primary or near-primary pages where we could reach them (read on 07DEC2026), and each chapter's source list says which were opened and which were not. A claim we could not check is marked as unverified in the text. Quotations are a phrase at most. Nothing here ranks people or companies.
