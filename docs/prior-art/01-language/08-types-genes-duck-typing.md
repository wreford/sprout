# Chapter 8: Types, genes and duck typing

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

Every language must answer the question: given this value, which behaviour applies? There are three broad answers.

- **By what it is called.** A value belongs to a class or a declared type, and the class carries the behaviour. A late RFI is an `Rfi`, and `Rfi` has an `isLate` method.
- **By what it can do.** If a value answers the message, it will do. This is duck typing: if it walks and quacks like a duck, treat it as a duck.
- **By what it is made of.** The value is a bag of parts, and behaviours attach to the parts. A game's object that has a position and a health part is moved by the movement code and damaged by the combat code; neither cares what else it has.

Sprout's genes are the second and third answers together: composable behaviours, found by the fields a record has.

## 2. Where it came from

Duck typing is the working style of dynamic languages such as Python and Ruby, and the saying is often attributed to the poet James Whitcomb Riley, but searches found no primary source for that; one source quotes a 1946 remark, and Alex Martelli's 2002 posts on comp.lang.python are the earliest Python use found. Structural typing, in which a type is compatible if it has the right members, is the static version of the same idea; Go's interfaces are satisfied by any type with the right methods, with no declaration (as we remember it, unchecked).

Self's answer to sharing behaviour was objects that act as traits: bundles of methods that other objects inherit from, which is how large Self programs ended up with class-like structure. The ECOOP 2003 paper *Traits: Composable Units of Behaviour* by Schärli, Ducasse, Nierstrasz and Black argued that single inheritance, multiple inheritance and mixin inheritance all have conceptual and practical problems, and proposed traits: groups of pure methods, composed in any order, with conflicts resolved explicitly. Scala and Rust took the word and the idea in their own forms (as we remember it, unchecked). Clojure's protocols, added in version 1.2 (released 19 August 2010), let you define a set of operations and extend existing types to support them without touching those types.

Mixins, bundles of behaviour added to a class, are older. Their trouble is lookup: when two mixins give the same method name, which wins depends on order, and a change to one mixin can quietly change another's behaviour.

ECS comes from game programming. Scott Bilas's GDC 2002 talk (slides read in search results), *A Data-Driven Game Object System*, about the game Dungeon Siege, described building objects from components that each model one aspect, assembled from data, rather than from a deep class tree. The slides' own count is more than 7,300 object types; some summaries say 73,000, which looks like a transcription error (the slides confirm 7,300).

## 3. How it works

Here is a small comparison of one idea, a late item, in each style.

```python
# class: the name decides
class Rfi:
    def is_late(self, today): return self.status != "Closed" and self.due < today

# duck typing: any object with due and status works
def is_late(x, today): return x.status != "Closed" and x.due < today
```

A trait or protocol makes the duck's contract explicit and gives a place to attach it: a `Dated` trait with `is_late`, implemented by the types that have a due date. An ECS does it by data: an entity is an id, components are rows (`Due`, `Status`), and a system is a query over entities that have both.

Lookup problems appear whenever behaviours combine. Mixins and multiple inheritance need a rule for the diamond and an order for the linearization. Traits avoid both by making a conflict an error that the composer resolves by hand. ECS avoids them by having no method lookup at all.

## 4. What it got right, and where it falls short

**Right.** Duck typing needs no ceremony: new things work with old code the day they exist. Traits, protocols and interfaces give the same freedom with a named contract and a place for documentation. ECS shows that composing by parts scales to many thousands of object kinds, which a class tree finds hard.

**Falls short.** Pure duck typing finds mistakes late: a misspelled field is discovered when the code runs, perhaps only for some data. A trait or protocol must be declared and adopted. Mixins depend on order. ECS gives up method syntax and puts behaviour in systems that are separate from the data they act on, which can be hard to read.

## 5. What TaskIAP or Sprout took, changed or left alone

**Took: behaviour by what a record has, not what it is called (owner, 06DEC2026).** The review's row says: composable behaviours, not classifications (owner: genes, not taxonomy; duck typing), replacing the earlier kinds rows. A gene is a plain cell of words that read the fields they need (`dated`: `is-late`, `days-open`, reading `due`). A page or library ring joins the genes it wants onto the words cells answer in its scope (`literal-cell : literal-cell .. dated .. ball-in-court`), and then any cell there with the fields answers them. Records are plain data: no `#kind`, no `rfis new`; the store's kind column is storage only. This is in `2/sprout/batteries.sp` line 25, where ring 3 joins `dated`, `ball-in-court` and `ranked`. The post `notes/why-sprout-is-getting-better.html` explains the reason: an RFI, a punch item and a submittal each have someone who owes the next move, and in most software that logic lives three times, once per module; here it lives once, and for a project with hundreds of record types over ten years, a new type works with everything that already exists the day it is made.

**How lookup works, so the mixin problem is cut off.** For `x y`, the record's own field comes first, else its kind's word, else the value of the name `y` sent to x; when none of these hold the error says x has no field `y` (`NOTES.md`, question 6). Two genes giving one word in a scope is the ordinary name-made-twice error at load, so there is no order to remember. This is the Smalltalk-traits rule, that a conflict is an error rather than a silent order, reached from the same worry. Inside a gene's word the fields are names, then the words cells answer on the same cell, then `cell` (the cell whole), then the gene's own names; where a word is written decides whether it sees the value (a kind's word) or the fields (a gene's) (`NOTES.md`, question 5; owner, 06DEC2026).

**What it says when a field is missing.** A word whose field is missing says which field it needs: `is-late needs a due field; this cell has id, title, status` (`docs/rounds/19-joined-cells-and-genes.md`). This answers the pure duck typing complaint that mistakes appear late and cryptically, though the error still appears when the word runs, not when the page loads.

**Measured.** Round 19 records `is-late` on an RFI at 12.7 to 14.0 microseconds as a function and 12.3 to 13.1 as a gene's word, and an RFI page draw of 4 RFIs at 3.7 to 4.1 ms before and 3.9 ms after (Node on the cloud machine, three runs each). The cost of genes is not what was feared.

**Changed: a gene is neither a trait nor a mixin.** Traits are composed into classes; Sprout has no classes. A gene is joined onto the words every cell answers, and it applies by what a cell has. It resembles Clojure's protocols in that it does not need the types to be changed, and resembles an ECS system in that it acts on whatever has the right data, but it is a method (a message to the thing), not a separate system loop.

**Not the same as ECS.** An ECS stores components in tables and runs systems over them. Sprout's records are stored as rows in SQLite, so the data side is similar, but behaviour is sent as a message to a record and a gene's word runs inside that cell. We did not take ECS's separation of data and system.

**Left alone, and a known awkward point.** Round 19's Reflection says the awkward part: a gene's words need `cell` to ask what fields a record has (duck typing by `has`). The owner's open question there is whether the right side of a join hides an outer name the left also has, and whether writing a word in a `literal-` cell's own cell is the right line between a kind's words and a gene's; the notes keep both as questions. Also open: `ranked` uses one order for every status set where three apps had their own.

**Units.** Quantities (`mm : quantity [number, 0.001]`) were first words on every cell and clashed with names; the held-brackets round made a quantity plain data (`[#kind : "quantity", amount : 2, power : 1]`) with `*` and `+` as a gene, `quantities` (`docs/rounds/27-held-brackets-trial.md`). Note that `#kind` appears here as a data note on a unit value; it is not a classification that behaviour depends on.

**What is ours.** The combination: genes as plain cells joined with the same `..` that joins everything, with conflicts as load errors and lookup that puts a record's own field first. Duck typing, traits and ECS are not ours.

## 6. Exercises

1. **Explain.** Two genes in the same scope define `is-late`. What happens in Sprout, in Smalltalk traits, and in a language with mixins?
2. **Try.** Read lines 1 to 27 of `2/sprout/batteries.sp`. Write a new gene with one word that reads two fields, and describe what the message says when a record lacks one. If you want to run something, run `node 2/sprout/tests.js`.
3. **Argue.** A site has fifty record types and three people who add new ones. Does the freedom of duck typing outweigh the early error checking of declared types? Where should the line fall?

## 7. Sources

Found by search on 07DEC2026:
- Schärli, N., Ducasse, S., Nierstrasz, O. and Black, A. P., *Traits: Composable Units of Behaviour*, ECOOP 2003, LNCS 2743, pp. 248 to 274: https://link.springer.com/doi/10.1007/978-3-540-45070-2_12 (record only; the full text is paywalled)
- Bilas, S., *A Data-Driven Game Object System*, GDC 2002 (slides): https://www.sebaslab.com/wp-content/uploads/2022/07/data-driven-game-object-system1.pdf (the 7,300 count and the component approach are checked by search 07DEC2026)

- Traits paper, LNCS 2743, pages 248 to 274, checked by search 07DEC2026 at the Springer address above.
- Clojure 1.2 with protocols, 19 August 2010: https://clojure.org/reference/protocols (checked by search 07DEC2026)
- Duck-typing history (no primary source for Riley found): https://wiki.python.org/moin/PythonGlossary and https://devopedia.org/duck-typing (checked by search 07DEC2026)

Not opened: the Go specification on interfaces; Rust and Scala documentation on traits.

In the repository: `docs/REVIEW-SPROUT-2.md` (composable behaviours row), `docs/rounds/19-joined-cells-and-genes.md`, `2/sprout/batteries.sp`, `2/sprout/NOTES.md` (questions 5 and 6), `notes/why-sprout-is-getting-better.html`.
