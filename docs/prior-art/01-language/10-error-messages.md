# Chapter 10: Error messages

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

An error message is the language's one chance to teach, and it is read at the worst moment: the person is stuck. Most compilers treat messages as an afterthought, written by the compiler's author for the compiler's author. A small number of languages and research groups treat the message as a designed part of the product: written in plain words, pointing at the exact place, saying why, and offering a fix.

This chapter asks what a good message contains, what research says about how novices read messages, and which of the good practices Sprout follows.

## 2. Where it came from

**Elm.** Evan Czaplicki's post *Compiler Errors for Humans* appeared on the Elm blog on 30 June 2015 and described the state of Elm 0.15.1's terminal output and the problems he saw with compiler errors. The follow-up *Compilers as Assistants* (19 November 2015, for Elm 0.16) is the better known: it shows messages that quote the code, mark the spot, say what was expected, and suggest a nearby name.

**Rust and Clang.** Both are known for messages that print the source line with a caret or underline and often a suggested fix. I did not open their documentation in this pass; the claim is from general knowledge and is not verified. A Rust internals thread titled *Compiler Errors for Humans* (https://internals.rust-lang.org/t/compiler-errors-for-humans/2310, seen as a search result) shows the Rust community discussing Elm's example, but I did not read it.

**Teaching languages.** The Racket project's teaching languages, used with the book *How to Design Programs*, restrict error wording to the vocabulary of the level the student is on, and the documentation's guidelines for authors say messages should be concise and clear, since students give up reading messages that are long, use obscure words or difficult grammar. Brown University's Pyret language was designed with error messages as a research subject: Wrenn and Krishnamurthi, in *Error Messages Are Classifiers: A Process to Design and Evaluate Error Messages*, built a process for designing and evaluating error messages and applied it to Pyret (title seen in a search result; paper not opened).

**Research on novices.** Guillaume Marceau, Kathi Fisler and Shriram Krishnamurthi published *Mind Your Language: On Novices' Interactions with Error Messages* at SPLASH Onward! 2011, pages 3 to 18 (DOI 10.1145/2048237.2048241), studying beginners using DrRacket. Their main finding is that the messages often failed to convey information accurately to students, in both vocabulary and the highlighting of source expressions. A companion paper, *Measuring the Effectiveness of Error Messages Designed for Novice Programmers*, won best paper at SIGCSE 2011 (pages 499 to 504). Brett Becker and eleven colleagues wrote *Compiler Error Messages Considered Unhelpful: The Landscape of Text-Based Programming Error Message Research* for the ITiCSE 2019 working group reports (pages 177 to 210, DOI 10.1145/3344429.3372508): a historical and state-of-the-art review covering research from 1965 on, with guidelines classified by the type of evidence behind each (historical, anecdotal or empirical).

## 3. How it works

A bad message and a good one for the same mistake show the difference.

```
Bad:   TypeError: undefined is not a function

Good:  line 3: 120 / 0: dividing by zero has no answer. Check the divisor first:
       if (days = 0) [none, cost / days]
```

The good one names the line, shows the values, says what is wrong in words that belong to the language, and gives a fix the reader can paste. The research adds three cautions. Vocabulary matters: a message that uses a word the student has not learned teaches nothing. Highlighting matters: marking the wrong expression sends the student to the wrong place. And length matters: long messages go unread.

## 4. What it got right, and where it falls short

**Right.** Elm's approach showed that messages could be a strength of a language, and drew attention to it. The teaching languages show that level-appropriate vocabulary measurably helps. The research literature is honest that many common beliefs about messages, such as that longer is clearer, lack evidence, which is why Becker's group classifies guidelines by evidence.

**Falls short.** Good messages cost real work: every error needs a sentence, a place and a fix, and they must be kept in step with the language. Suggested fixes can mislead: a fix that compiles but does the wrong thing teaches the wrong lesson. The Racket guidelines in fact advise against hints and specific fixes for students, for that reason (from the guidelines as read on 07DEC2026), while Elm and Rust offer them. The evidence on which style is best for which audience is mixed.

## 5. What TaskIAP or Sprout took, changed or left alone

**Took: a standard every message meets, after Elm and Rust.** `docs/SPROUT-IMPROVEMENTS.md` (the assistant's document, 06DEC2026) sets out the standard. Every message has, in order: what went wrong in one sentence naming the writer's own names; where, with the page, line and column and the spot marked; why, when the rule is not obvious; the values involved, in short; and a fix (a near name, an example that runs from the word's own note, or a one-tap fix in the editor). The first sentence stands alone under 120 characters for a phone's error line. The document's own words say it is after Elm and Rust.

**Took, from the research and from the owner's words: our own vocabulary.** The standard uses the owner's words: cell, field, method, message, step, input, name, value, text, number, and forbids function, argument, parameter, operator, undefined, null, NaN, stack, exception, throw and type error in a message. This is the Racket idea of a vocabulary that belongs to the language, applied to a language with a deliberately small vocabulary (`docs/REVIEW-SPROUT-2.md`, section 0). The proposed catalogue test would check for the forbidden words in lower case; I did not find that test built.

**Took, proposed: errors as cells as well as sentences.** Each error would also be a cell, `[kind, page, line, column, step, found, expected, why, fixes : [[text, replaces]]]`, from which the sentence is made so the two never disagree. This is for models and tools: a model can apply a fix without parsing English. It is the assistant's proposal; I did not find it built.

**The catalogue and what is built.** The document's table lists about fifty message kinds with their current wording and ratings. Several are real and tested: the did-you-mean for a misspelt field (number 44, the model for the rest), the messages added on 07DEC2026 for dividing by zero, numbers too big to hold, square roots of negatives, logarithms of zero and long texts read as numbers (numbers 46 to 50), each with the writer's line and a fix, on both engines and in WebAssembly. The proposed single catalogue file, `2/sprout/errors.sp`, and the test that every kind has a mistake program that makes it and passes the standard, are not in the repository on 07DEC2026. Experiment 20 is the precursor: it runs mistaken programs and rates their messages.

**Changed from the Racket guideline on fixes.** Our standard asks for a fix in every message; Racket's guidelines advise against hints for students. The reasons differ: our readers are working people and language models who need to repair a page, not students being taught a concept, and our fixes are meant to be either an example that runs or a one-tap fix that the proposed test suite applies and checks. That is a judgement for this audience, not a claim that either side is wrong.

**Errors as an act of design, not luck.** Two recorded cases show the style at work. The error for an effect written in a held cell says what will happen (“save waits until this cell is read, so it might never happen”), why, and where to move it. The error for a name made twice gives the line to write. Both came out of rounds where a real mistake was found by running the apps (`docs/rounds/27-held-brackets-trial.md`, `docs/rounds/19-joined-cells-and-genes.md`). The post for 07DEC2026 says the aim plainly: good error messages are most of what makes a language pleasant to work in, and the aim is the best there are. That is an aim, not a measurement; we have not run a study with novices, and the research above suggests we should before claiming it.

**What is ours.** The owner's vocabulary rule applied to messages, the two-form idea (sentence and cell from one source), and the proposed test that applies each one-tap fix and checks the mistake is gone (not built). The practices of naming the place, giving values and suggesting a fix are Elm's, Rust's and Clang's.

## 6. Exercises

1. **Explain.** Marceau and colleagues found that highlighting can mislead novices. Give an example in which the highlighted expression is not where the mistake is.
2. **Try.** Run the `and` example from `notes/left-to-right-bind-and-rebind.html` in the Sprout editor with a closed RFI, read the message, and rewrite it against the five-part standard. Then do the same for a mistake in a language of your choice.
3. **Argue.** Should an error message ever offer a fix? Use the Racket guideline against, and the one-tap fix for, and decide for a construction manager who writes a line once a month.

## 7. Sources

Found by search on 07DEC2026:
- Czaplicki, E., *Compiler Errors for Humans*, 30 June 2015: https://elm-lang.org/news/compiler-errors-for-humans ; *Compilers as Assistants*, 19 November 2015: https://elm-lang.org/blog/compilers-as-assistants
- Marceau, G., Fisler, K. and Krishnamurthi, S., *Mind Your Language: On Novices' Interactions with Error Messages*, Onward! 2011: https://cs.brown.edu/~sk/Publications/Papers/Published/mfk-mind-lang-novice-inter-error-msg/ ; and *Measuring the Effectiveness of Error Messages Designed for Novice Programmers*, SIGCSE 2011: https://cs.brown.edu/~sk/Publications/Papers/Published/mfk-measur-effect-error-msg-novice-sigcse/
- Becker, B. A. et al., *Compiler Error Messages Considered Unhelpful*, ITiCSE 2019 working group: https://iticse19-wg10.github.io
- Racket, *Implementing HtDP Teachpacks, Libraries, and Customized Teaching Languages* (error message guidelines): https://docs.racket-lang.org/htdp/

- Wrenn, J. and Krishnamurthi, S., *Error Messages Are Classifiers*: https://cs.brown.edu/~sk/Publications/Papers/Published/wk-error-msg-classifier (title only, checked by search 07DEC2026)

All dates, pages and DOIs above are checked by search 07DEC2026 at the addresses listed; the Racket guideline against hints, and its advice on vocabulary and length, are confirmed at the Racket address.

Not opened: Rust and Clang diagnostics documentation; the Rust internals thread.

In the repository: `docs/SPROUT-IMPROVEMENTS.md` (the table, the standard and the tests proposed), `docs/REVIEW-SPROUT-2.md` (Errors), `docs/rounds/27-held-brackets-trial.md`, `docs/rounds/19-joined-cells-and-genes.md`, `notes/why-sprout-is-getting-better.html`.
