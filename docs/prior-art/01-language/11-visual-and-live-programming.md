# Chapter 11: Visual and live programming

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

Two ideas travel together in this family and are worth separating.

**Visual** programming says that a program need not be a wall of text. Blocks you snap together, boxes and wires, or English-like sentences can lower the barrier to starting.

**Live** programming says that a programmer should see the effect of an edit at once, not after a compile and a run. The distance between changing something and seeing what changed is the main cost of programming, and shrinking it changes how people think.

Some systems do both, some only one. This chapter surveys them and then says what TaskIAP's editor and blocks view are and are not.

## 2. Where it came from

**Logo** (1960s, Seymour Papert and colleagues; as we remember it, unchecked) put a turtle on a screen so children could program by watching it move. **Scratch**, from the MIT Media Lab (released in 2007), made programs out of interlocking blocks whose shapes allow only sensible connections. **HyperCard** (Apple, August 1987, Bill Atkinson) let people build stacks of cards with buttons and a scripting language, HyperTalk, written in sentences. **AppleScript** (Apple, October 1993, with System 7.1.1) used English-like commands to control applications. The Scratch, HyperCard and AppleScript dates are checked by search 07DEC2026; Logo's is not.

**Smalltalk and Self** brought liveness to professional programming (chapter 1). Self's Morphic user-interface environment is described by John Maloney and Randall Smith at UIST 1995 (pages 21 to 28, DOI 10.1145/215585.215636), which names directness (point at a thing and examine or change it) and liveness (the interface stays active and responsive) and four techniques: structural reification, layout reification, ubiquitous animation and live editing.

**Bret Victor** gave the talk *Inventing on Principle* at CUSEC on 20 January 2012, showing code beside a live result that changes as you type, and published *Learnable Programming* in September 2012, subtitled Designing a programming system for understanding programs. His argument is that a programming system should make the program's behaviour visible as the program is written. **Light Table** and **Eve** (early 2010s, as we remember it, unchecked) were attempts to build that for everyday programming. **Jupyter** (named in 2014, when it split from IPython) and **Observable** (reported as launched in 2018) made the notebook a normal way to program: code and its results in one document.

**Glamorous Toolkit** is the moldable development environment of feenk, implemented in Pharo and Rust, whose idea (Chiş, Gîrba, Nierstrasz and collaborators from the mid 2010s, and Nierstrasz and Gîrba's 2024 patterns paper, EuroPLoP 2024)  is that development tools should be molded to the system under study so that the software becomes explainable. **Hazel**, by Cyrus Omar, Ian Voysey, Ravi Chugh and Matthew Hammer (*Live Functional Programming with Typed Holes*, POPL 2019, Cascais), makes incomplete programs run: an empty hole stands for a missing expression, and the editor evaluates around it.

## 3. How it works

| System | What you see | What it changes |
|---|---|---|
| Scratch | blocks with shapes; a slot takes only fitting blocks | lowers the syntax barrier |
| HyperCard | cards, buttons, HyperTalk sentences | people build tools |
| Victor's demos | code on the left, a result on the right, a slider on a number | the cost of trying |
| Notebook (Jupyter, Observable) | cells of code with their results beneath | exploration and explanation together |
| Hazel | a program with holes, running anyway | no unusable state while editing |
| Glamorous Toolkit | custom views of a thing, made quickly | understanding systems |

A block editor has one hard design problem: keeping the blocks and the text the same program. Most block systems have blocks as the truth and generate text as a one-way export, so you cannot go back and edit the text. The reverse design is to keep text as the truth and draw it as blocks, and to write every edit back as text.

## 4. What it got right, and where it falls short

**Right.** Blocks let children and beginners write real programs by removing syntax errors from the first hour. Victor's work persuaded many designers that seeing is part of programming. Notebooks put the explanation next to the computation, which is why they spread in data work. Smalltalk, Hazel and Self show that programs can be changed while running or while incomplete.

**Falls short.** Blocks do not scale well: a large program becomes a very large picture, and many people move to text when they can. Liveness depends on being able to rerun cheaply; with side effects (sending an email, writing a record) liveness is dangerous. Notebooks have a well-known hidden-state problem when cells are run out of order. Victor's demos are of small, well-chosen domains, and how they scale is an open question that he himself raised.

## 5. What TaskIAP or Sprout took, changed or left alone

**What the editor is.** The Sprout editor is a Sprout page (decision 63): it edits pages, itself included, and keeps the last good version when a change fails. A page's source is kept in SQLite as versions that are only added. Every app has an Edit button; the editor runs over the app in the same worker, only when Edit is tapped, with the app's state as its preview, and Done keeps unsaved edits as a draft (decision 86; the owner said yes to an editor always available and the conditions were the assistant's, agreed). It shows each step's value beside the step, as a notebook does: round 27 measured a 200-line notebook keystroke with every value shown at about 7 to 20 ms depending on the machine and strategy (`docs/rounds/27-held-brackets-trial.md`). This is the Victor and Smalltalk idea, in a narrow form: the page runs while you write it, with its effects listed and not carried out. Decision 86 says the console's step runs with its effects listed and given true, or carried out by the editor's turn only when the person presses Run it. That limit is a direct answer to the danger of liveness with effects.

**What the blocks view is (decisions 92, 06DEC2026, and round 18).** The owner asked, in round 18, for experimental visual programming like Scratch inside the editor, small and honest, and later asked that text and blocks always be the same program. Round 18 built `2/sprout/blocks.js` so that the blocks are drawn from the reader's own tree. Every character of the text sits in one block or in the glue between two, so going to blocks and back gives the same text. A test cut every cell of every page in `2/apps/` and `2/editor/` (530 cells) and went to blocks and back with the same text, character for character. Sprout's shape maps to Scratch's: a cell is a container, each step a row, a send a chip joined to the next, a held `[ ]` a slot (a mouth), `( )` a rounded inline reporter, `match`'s pairs key and result rows, and a bind row reads naturally. A slot takes only what fits: a held slot a cell, `if` keeps `[when true, when false]`, `match` keeps its pairs. Decision 92 moved the palette into the tab so a tap draws in under 100 ms, where drawing it in Sprout took 52 to 266 ms.

The design choice, text as the truth and blocks as a view, is the second one in section 3. It is not new: it is how structure editors for text-backed blocks work, and Scratch is the opposite. What is peculiar here is that the guarantee is tested on all the real pages.

**What it is not.**
- It is not a Scratch replacement: the aim is not children's programming.
- It is not Hazel. Sprout has no typed holes. A related idea in `docs/SPROUT-IDEAS.md`, number 10, is `escalation : ???` with an example under it, where the assistant proposes code that passes the example and a person applies it. It is the assistant's idea and is not built.
- It is not Light Table or Eve: its live values are shown per page, beside each step, and I make no claim about those systems' current state.
- It is not Glamorous Toolkit's moldable views, though the idea of an app that opens as a grid (`docs/SPROUT-IDEAS.md`, number 9, a spreadsheet view that writes each edit back as Sprout) is in the same family. Not built.
- It does not keep running state as the program, as a Smalltalk image does (chapter 1).

**Notebooks.** Decision 91 makes a report a notebook: figures as small values, live until issued, frozen in the record. That is the Jupyter and Observable idea with the addition that the report is frozen when issued, so it will not change under the reader (decision 91; I did not read the body of the decision for detail beyond its heading).

**English-like code.** HyperTalk and AppleScript wrote commands in English. Sprout's reading rule, one direction and no operators, is aimed partly at that kind of readability: idea 14 in `docs/SPROUT-IDEAS.md` says a procedure could render as plain paragraphs and an approval could sign the English and the code's hash together (the assistant's, not built). I note the danger the English-like languages showed: when the sentence looks like English people assume English's flexibility, which a precise language does not have.

**What is ours.** The tested round trip of text to blocks and back on every real page, and the rule that effects in a live preview are listed, not done.

## 6. Exercises

1. **Explain.** Why is it harder to keep blocks and text as the same program when blocks are the source of truth?
2. **Try.** Open a Sprout page in the editor, switch a cell to blocks, move one block, and switch back. Compare the text. Then try the same move in Scratch (free; open-source) and describe what Scratch has no text for.
3. **Argue.** Victor says a programmer should see the effect of each edit. When the effect is a saved record on a real project, should the system ever show it live?

## 7. Sources

Found by search on 07DEC2026:
- Victor, B., *Inventing on Principle*, CUSEC, 20 January 2012: https://worrydream.com/InventingOnPrinciple/ ; *Learnable Programming*, September 2012: https://worrydream.com/LearnableProgramming
- Maloney, J. H. and Smith, R. B., *Directness and Liveness in the Morphic User Interface Construction Environment*, UIST 1995, pp. 21 to 28: https://uist.acm.org/uist1995/abstracts/Maloney.html
- Omar, C., Voysey, I., Chugh, R. and Hammer, M. A., *Live Functional Programming with Typed Holes*, POPL 2019: https://arxiv.org/abs/1805.00155
- Glamorous Toolkit: https://www.gtoolkit.com ; Nierstrasz, O. and Gîrba, T., moldable development patterns, 2024: https://arxiv.org/abs/2409.18811

- Scratch 2007: https://news.mit.edu/2007/resnick-scratch (checked by search 07DEC2026); HyperCard and AppleScript: https://en.wikipedia.org/wiki/HyperCard and https://eclecticlight.co/2025/02/22/a-brief-history-of-scripting-the-mac/ (checked by search 07DEC2026)
- Jupyter, 2014: https://blog.jupyter.org/the-big-split-9d7b88a031a7 (checked by search 07DEC2026)
- Glamorous Toolkit is implemented in Pharo and Rust and is reported to be MIT-licensed: https://www.gtoolkit.com (checked by search 07DEC2026)
- Hazel authors and Cascais venue: https://popl19.sigplan.org/details/POPL-2019-Research-Papers/13/Live-Functional-Programming-with-Typed-Holes (checked by search 07DEC2026)

Not confirmed: Logo's history; Light Table and Eve; Observable's launch year.

In the repository: `2/sprout/blocks.js`, `docs/rounds/18-blocks-experiment.md`, `docs/rounds/25-blocks-revision-2.md`, `docs/SPROUT-IDEAS.md`, decisions 63, 86, 91 and 92.
