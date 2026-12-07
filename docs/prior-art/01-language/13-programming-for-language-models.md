# Chapter 13: Programming for language models

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

A language model writes code by predicting text. It is good at what it has seen many times and weak at what it has not. A new language, such as Sprout, is in the second category: the model has little or no training on it, and brings habits from JavaScript and Python that are wrong here. So a language that wants models to use it well has three jobs.

1. Give the model what it needs in front of it, small and exact.
2. Check what the model writes before a person has to trust it.
3. Make the checking cheap, by having examples that run.

There is also a fourth, about authority, and it is the one that matters for a construction project: a model may propose, and a person decides.

## 2. Where it came from

**Constrained generation.** A model's output can be forced to match a grammar: at each step, only tokens that keep the text valid under the grammar are allowed. Tools such as llama.cpp's grammar format and the Outlines library do this (from general knowledge; their documentation was not opened). It guarantees the form of the output, not that the program is right.

**Giving models documents about a site or a language.** Jeremy Howard of Answer.AI proposed `/llms.txt` on 3 September 2024: a markdown file at a site's root that gives a model a curated guide to the site's content (a heading with the project's name, a short summary and sections of links). The specification page at llmstxt.org (shown as version 2 or 2.1 in different results) says AI labs publish such files for their developer documentation; I did not confirm any count of sites, nor whether any crawler uses them.

**Tool-use formats.** Model providers define a way to describe a function's name and parameters in a JSON schema, let the model respond with a call, run it, and return the result. The details differ by provider and change often, so I give none here.

**Program synthesis from examples.** Sumit Gulwani's POPL 2011 paper *Automating String Processing in Spreadsheets Using Input-Output Examples* describes a string-programming language and an algorithm that builds programs from a few examples; it is the technology behind Excel's Flash Fill, and won POPL's most influential paper award in 2021. The user gives an example, the system infers the program, the user checks the result on more rows.

**Contracts and examples as tests.** Bertrand Meyer's design by contract (Eiffel; described in articles from 1986, as Meyer's own writing and the search results report) states preconditions and postconditions that are checked. Tim Peters's Python `doctest` module runs the examples written in documentation and reports where they disagree (the Python wiki says Peters released it in 1999, and an early header is dated 6 March 1999; its first commit to the Python source tree is dated 15 January 2001; I found nothing to confirm an earlier name or the Python version). Rust's documentation tool runs code in doc comments as tests, and Elixir has doctests in ExUnit (both from memory, not re-opened).

## 3. How it works

The common pattern is a loop.

```
person asks  ->  model proposes code  ->  checker reads it, runs examples/tests
                       ^                          |
                       |---- errors, as text ----|      (fix, up to a few tries)
                                                  v
                                          shown to a person, who applies or not
```

The checker is the part that gives the loop its safety. A model that gets precise errors back can often repair its own mistake, so the quality of error messages (chapter 10) is part of the quality of the model's output.

Examples play two roles. In a document they teach: a model that reads a word's note with an example gets a case that is known to work. In a test they guard: when the code changes, the example fails, so the note cannot drift from the truth.

```python
def total(xs):
    """Sum of a list.

    >>> total([1, 2, 3])
    6
    """
    return sum(xs)
```

## 4. What it got right, and where it falls short

**Right.** Constrained generation removes whole classes of malformed output. A checker in the loop makes model code far safer to accept. Examples in documentation that run keep the documentation true. Synthesis from examples fits how many people prefer to specify: show, not describe.

**Falls short.** A grammar guarantees syntax, not meaning. Examples test only the cases written. A model that sees its own errors may fix the message and not the cause, or fix it in a way a person would not choose. `llms.txt` is a convention, and I found no evidence about how much it is used. And none of this answers who is responsible when a model's change goes wrong: that is a question of authority, not of technique.

## 5. What TaskIAP or Sprout took, changed or left alone

**Took, built: every word's note carries an example that runs as a test.** Rule 7 in `docs/SPROUT-LIBRARY.md` (accepted by the owner, the rules proposed by the assistant): every word carries a `#` note with an example, and the example is a test; the suite runs every note. A note ends with `Example: step gives value`, and `node 2/sprout/tests.js` runs every example on both engines and fails a word without one (`2/sprout/tests.js` around line 208; counting `Example:` in the library files on 07DEC2026 gave 35 in `lib.sp`, 32 in `ext.sp` and 57 in `batteries.sp`, as grep counts of lines, not of words). The field note of 07DEC2026 says 124 of the 383 tests in the suite were the library's own notes, and that if the documentation is wrong the build fails. This is the doctest idea, with one difference: the examples run on two engines, the reference evaluator and the compiler, so a note also checks the compiler against the referee. The doctest idea is Peters's and Python's, and Elixir's and Rust's; the two-engine check is how we use it.

**Took, proposed and not built: a reference generated for models.** `docs/SPROUT-IMPROVEMENTS.md` proposes `sprout.txt`, “an llms.txt for Sprout”: about 30 KB, made by a script from the rules, every library word's note and example, the host's words and every record kind's fields, with every example in it a test so the reference cannot drift. It also lists the places a model trained on JavaScript and Python goes wrong in Sprout, worst first, with evidence: precedence, `:` against `:=`, square against round brackets, no `not`, text never naming a field, `#` notes as data, methods that never see the whole receiver, one message per cell, changes that do not leave a cell, ring rules, effects, record kinds' fields not written down in Sprout, indentation, and lazy and eager. I searched the repository on 07DEC2026 and found no `sprout.txt` or `llms.txt`. It is the assistant's proposal.

**Took, proposed and not built: a gate every model proposal passes.** The same document proposes that a proposal (from decision 59's assistant queue, from the editor's holes, from PULSE) is checked before a person sees it: it reads and passes the checks; the page's own tests run, compiled; the same tests run through the referee and the two must agree; its effects are listed, not carried out; and error cells go back to the model for up to three tries. It notes the host already has the parts (`check`, `guard`, `run-step`, the referee); what is new is the order and the retry. Each failure would be kept as a record of kind `mistakes` and the worst ten each month would become new rows in experiment 20. That is a design, not a feature.

**Took, proposed: errors as cells.** The error standard (chapter 10) proposes that each error be a cell, `[kind, page, line, column, step, found, expected, why, fixes]`, so a model can apply a fix without parsing English.

**Took, in the owner's words: AI proposes; people apply (decision 59, 03DEC2026).** Procedures, which are deterministic and can be read before they run, apply their changes directly once a person has approved a version. AI is a guess, so it proposes into changes waiting unless a person delegates: a grant, kept as a record, that names what it may apply (kinds of record, fields, projects, limits such as an amount), until when, and who granted it; none by default; revocable at any time. A change under a grant is marked with the grant and the model family in TRACE, and undoes like any other. TRACE records the whole chain, from the person who started it, each hop with its own authority. This is the answer to the fourth job in section 1. The chain is stated for people to read, not for the model to trust. It is the owner's ruling; the details of the grant record are the decision's.

**Took, in direction: the language is made for the model's reading.** The owner's aim, written in `CLAUDE.md`, is that everything be easy for language models and people to reason about. The reasons for no precedence (chapter 3), one message per cell, and few rules all cite models as well as people: the field note says that people and language models both get precedence wrong less once they know there is nothing to half-remember.

**Saved for later.** `docs/SPROUT-IDEAS.md` number 10, holes the assistant fills: `escalation : ???` with an example under it, the assistant proposes code that passes the example and a person applies it (the assistant's idea, not built); number 19, examples as contracts, where a connector to a legacy system must pass the same examples as the built-in app it replaces (ties to decision 68); and the streaming source idea, where a model's output is checked and run as it streams (owner: both kinds, hold for later). The synthesis-from-examples idea is the same one as Gulwani's, with the person choosing between candidates. I did not find a synthesis engine in the repository.

**Left alone: constrained generation.** We do not constrain a model's output by a grammar. The reader's errors and the gate above are the check instead. If a grammar were wanted, one set of reading rules everywhere (the no-dialects ruling, chapter 4) makes one grammar feasible, which is a possible benefit of that ruling.

**Left alone: model-specific formats.** Tool-use schemas for models belong to the assistant's tooling, not the language. The repository's rule is that no model identifiers appear in code, comments or commits; the decision 59 trail records a model family only where a grant requires it.

**What is ours.** Nothing in the techniques. What may be specific: examples tested on two engines, and the pairing of the proposal gate with a person's grant and TRACE's chain.

## 6. Exercises

1. **Explain.** Why does an example that runs as a test keep documentation true better than an example that is only displayed?
2. **Try.** Open `2/sprout/lib.sp`, pick a word, write the example in its note wrongly on purpose, and run `node 2/sprout/tests.js`. Read the failure message. Then do the same with a Python doctest.
3. **Argue.** The owner's rule is that AI proposes and people apply, unless a person delegates with a recorded grant. Is a gate that tests a model's proposal first a help to the person who applies, or a risk that they trust it too much?

## 7. Sources

Found by search on 07DEC2026:
- Howard, J., *llms.txt* proposal, Answer.AI, 3 September 2024: https://www.answer.ai/posts/2024-09-03-llmstxt ; specification: https://llmstxt.org/
- Gulwani, S., *Automating String Processing in Spreadsheets Using Input-Output Examples*, POPL 2011: https://www.microsoft.com/en-us/research/publication/automating-string-processing-spreadsheets-using-input-output-examples/
- Python `doctest` module documentation: https://docs.python.org/3/library/doctest.html (opened only as a search result)

- Python doctest history: https://wiki.python.org/moin/DocTest and https://mail.python.org/pipermail/python-checkins/2001-January/014969.html (checked by search 07DEC2026)
- Gulwani's award: https://www.microsoft.com/en-us/research/event/popl-2021/awards (checked by search 07DEC2026)
- Meyer, design by contract, from 1986: https://www.eiffel.com/ and https://cacm.acm.org/opinion/qa-object-lessons (checked by search 07DEC2026)

Not opened: llama.cpp's grammar format and the Outlines library; Rust's documentation tests and Elixir's ExUnit.DocTest; any provider's tool-use documentation.

In the repository: `docs/SPROUT-LIBRARY.md` (rule 7), `docs/SPROUT-IMPROVEMENTS.md` (the proposals for models), `docs/SPROUT-IDEAS.md`, decision 59, `2/sprout/tests.js`, `notes/why-sprout-is-getting-better.html`.
