# Chapter 12: Human-AI collaboration

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

When software can suggest, and increasingly act, the question for a project is not whether to use it but where a person stays in the loop and what that person is actually able to do there. A rule such as AI proposes, people apply sounds simple. Three older bodies of work say why it is harder than it sounds.

The first asks how much to automate: automation is not all or nothing, and the right level differs by the kind of task. The second, from the study of industrial plants and aircraft, asks what happens to the human who is left in charge of a system that mostly runs itself. The third, newer, is a set of design guidelines for interfaces that include learning systems, whose output can be wrong in ways that vary from one use to the next.

A project record adds a fourth concern that none of them was written for: accountability. On a building project a change to a record can be a change to a contract. The question is not only whether the human could override the machine, but whether the log says who did.

## 2. Where it came from

**Levels of automation.** Sheridan and Verplank proposed a scale of ten levels of human and computer sharing of control in 1978, from the computer offering nothing to the computer acting alone (the report exists, MIT Man-Machine Systems Laboratory, 1978, confirmed by search 07DEC2026; the count of ten levels is from memory and the results did not show it). Parasuraman, Sheridan and Wickens refined it in *A Model for Types and Levels of Human Interaction with Automation*, IEEE Transactions on Systems, Man, and Cybernetics, Part A, volume 30, number 3, pages 286 to 297, May 2000 (DOI 10.1109/3468.844354; confirmed by search). Their model separates four types of function, which can each be automated to a different degree: acquiring information, analysing it, selecting a decision or action, and carrying the action out (the four names checked by search 07DEC2026). They give criteria for choosing a level: the consequences for human performance first, then reliability and the cost of errors. They do not prescribe what to automate.

**Ironies of Automation.** Lisanne Bainbridge, *Automatica*, volume 19, number 6, pages 775 to 779, 1983 (DOI 10.1016/0005-1098(83)90046-8; confirmed by search). In its short form, as the summaries we read give it: when most of the work is automated, the human is left with the tasks that cannot be automated and with monitoring, which people do badly for long periods; skills decay from lack of practice; and so training needs to increase, not decrease. The designers who automate because humans are unreliable leave humans the hardest part.

**Guidelines for Human-AI Interaction.** Saleema Amershi and colleagues at Microsoft, CHI 2019 (Glasgow, as we remember it, unchecked): eighteen guidelines, validated through several rounds including a study with 49 practitioners who tested them against 20 AI-infused products, grouped by when they apply: at initial engagement, during interaction, when the system is wrong, and over time. The 18 guidelines, the four groups and the study of 49 practitioners and 20 products were confirmed by search on 07DEC2026. Search results showed the wording of only these: 1, make clear what the system can do; 2, make clear how well it can do it; 15, encourage granular feedback; 17, provide global controls; 18, notify users about changes. The names we give for 3 (time services based on context), 13 (learn from user behaviour), 14 (update and adapt cautiously) and 16 (convey the consequences of user actions) are from memory and not confirmed, and we do not quote 4 to 12. The authors say the set is not a checklist.

**Assistants that act.** Software that takes actions for a person (runs a command, edits a file, sends a message) usually carries a permission model, and the common shapes are few: ask before each action; allow a stated class of action without asking (a list of allowed commands or tools); allow within a scope for a time; and never allow. This is our general description, not drawn from one source, and the products differ; a student should read the permission documentation of whichever tool they use.

## 3. How it works

A way to read the literature together is as a table.

| Question | Answer from the literature | What a system must therefore show |
|---|---|---|
| How much should it do? | It depends on the function: choose levels per type (PSW) | which of reading, analysing, choosing, acting is automated |
| What keeps the person able to oversee? | Practice and training, not rarity (Bainbridge) | the person stays in the work, not only the alarm |
| How should it behave when unsure or wrong? | Say what it can do and how well; make correction cheap; convey consequences (Amershi, 1, 2, 16) | a stated limit, a preview of the effect, an undo |
| Who is in control? | Global controls; granular feedback (17, 15) | switches to turn it off or narrow it, and a way to say it was wrong |

Applied to a record system, three levels of delegation are worth naming.

1. **Propose.** The system writes a change and waits. A person reads it and applies or declines. Nothing is written without a person.
2. **Apply under a grant.** A person delegates in advance: the system may apply this class of change, within these limits, until this time. The grant is itself a record; the person is accountable for it.
3. **Act freely.** Not offered.

A proposal is only meaningful oversight if the person can tell what it would do. A proposal that says close rfi-003 gives the person something to read; a proposal that says fix the schedule does not.

## 4. What it got right, and where it falls short

**Right.** The levels give design a vocabulary finer than manual and automatic. Bainbridge's paper is still the clearest warning that the human in the loop needs something to do. Amershi's guidelines turn principle into specific interface behaviours: say what you can do and how well, preview consequences, offer controls.

**Short.** The levels were made for plants and aircraft, where the machine's reliability could be stated; a language model's reliability varies from question to question and is hard to state, which is the point of guideline 2. Sheridan has himself said the original level descriptions were taken more seriously than he expected (a remark reported in the summary we read). Bainbridge's irony has a modern form: a person who applies a hundred proposals a day by clicking is monitoring, and monitoring is what she says people do poorly. The guidelines say little about accountability for the record, or about who is liable when a grant is wide.

## 5. What TaskIAP took, changed or left alone

### The standing rule

CLAUDE.md states it: AI proposes; people apply, by hand, through procedures they approved, or through AI they delegated to (a scoped, recorded grant; decision 59). Nothing writes records except through the loop, and TRACE names the person behind each change. That is levels 1 and 2 of section 3, with level 3 left out.

### Decision 59 (03DEC2026)

**Procedures** are a person's decision, written down and approved; an approved version applies its changes directly, and TRACE records each change against the procedure, its approved version (by hash) and the person who approved it. An edited procedure does not run until the new version is approved. **AI proposes into Changes waiting unless a person delegates**: a grant naming what it may apply (kinds of record, fields, projects, limits such as an amount), until when, and who granted it; kept as a record, revocable, none by default. A change applied under a grant is marked with the grant and the model family in TRACE and undoes like any other. TRACE keeps the whole chain, each hop with its own authority, written in the decision as a chain from the person who started it through procedures to a model under a grant. Its reasoning: a procedure is deterministic and can be read before it runs, so approving it is the decision and clicking each result adds clicks, not judgment; AI is a guess, so it proposes by default.

In PSW's terms the decision puts action selection by the assistant at a suggestion level, and action implementation by a person; a grant raises action implementation for a narrow class. The decision does not use that vocabulary, and we are mapping it, not quoting it.

### What the code does

- **The loop and the log.** The loop (`2/host/loop.js`) records each event, each turn with the person (`who`), the page, a hash and a `grant_by` column, and only ever adds to the change log; a trigger refuses edits to it (the lab, 2/lab/, note on undo). We found no code in the 2.0 host that fills `grant_by`, and no grants record kind, so grants are decided and have a place in the table but are not yet in use in 2.0; we did not check 1.0's code for them.
- **Proposals in 1.0.** The command line (decision 54) turns a write into a proposal in Changes waiting, shown with its before and after; Enter applies it through the loop. Assistants get one tool, a command line, so what they propose is a command a person can read, edit and run again. The field note The Assistant Is Optional, and It Only Proposes (30NOV2026) says there is deliberately no button to apply them all, since rubber stamps are fast, which is Bainbridge's point in plain words; that every proposal says what it would do to the forecast before it is applied (the forecast works the schedule out twice with the same dice); and that TRACE records which model proposed, who applied and when.
- **Proposals in 2.0's PULSE (decision 85).** A `?` answer proposes a change as a card with the command and two buttons: Apply, which runs it as the person, and Dismiss. A proposal is settled by a later message, never by editing the first. With no model connected, the assistant answers by plain rules and says it cannot answer what it cannot (smells audit wording, chapter 10). Each answer cites the records it used (round 17).
- **The assistant is optional.** Every feature works with no model at all (the field note above); the assistant is a way to ask faster.
- **Report cards.** A proposed paragraph in the monthly report is a card a person applies or dismisses (decision 91).
- **Undo.** An applied proposal undoes like any change (decision 94, chapter 8), and the undo names the person.
- **Delegated writes by a person.** TODAY's buttons and PULSE's slash commands both run the app's own update with the person's name, so the person is the actor even when the interface is a chat (chapters 1 and 4).

### Against the literature

- *Guideline 16 (consequences).* WHAT-IF shows both finishes and a sentence on the difference before Apply, and Apply is one turn with a decision record of what, by whom, when and why (decision 88).
- *Guideline 2 (how well).* PULSE says when it answered by plain rules. We do not state a reliability for a language model's proposals anywhere; that remains open.
- *Bainbridge.* No bulk apply; one proposal at a time. We have not measured whether people read the proposals, and we know no site where the system has run long enough to show skills decaying. We note the risk, not a finding.
- *Guideline 17 (global controls).* The assistant can be turned off; there is no single control that revokes every grant yet, because grants are not built.

### Not done

An agent permission model for the repository's own development is outside this chapter. Wide grants to AI are decided and not built; when they are, the limits that matter are the ones decision 59 lists (kinds, fields, projects, amounts, an end date). Whether a person can hold an accountable view of a day's worth of grant-applied changes is the open question: a log of a thousand lines each saying a model applied it under a grant is truthful and may not be reviewable.

## 6. Exercises

1. **Explain.** Using the four function types from section 2, say which an assistant that proposes and a person that applies has automated, and which a grant raises.
2. **Try.** In PULSE, type `? close rfi-003`, read the proposal card, press Apply, then use Undo in the time bar. Find both changes in the record's History and say who each names.
3. **Argue.** A grant lets an assistant apply any change under 1,000 dollars to a punch list for a week. Is that more or less safe than asking a person to click Apply on a hundred such proposals in a day? Use Bainbridge's argument on one side and decision 59's on the other.

## 7. Sources

- R. Parasuraman, T. B. Sheridan, C. D. Wickens, A model for types and levels of human interaction with automation, IEEE Trans. Syst., Man, Cybern. A 30(3):286-297, May 2000, DOI 10.1109/3468.844354: https://dblp.uni-trier.de/rec/journals/tsmc/ParasuramanSW00.html (checked by search 07DEC2026; the four stages and the primary and secondary criteria were shown; full text not read).
- L. Bainbridge, Ironies of automation, Automatica 19(6):775-779, 1983, DOI 10.1016/0005-1098(83)90046-8: https://en.wikipedia.org/wiki/Ironies_of_Automation (secondary); a scan is listed at https://gwern.net/doc/sociology/technology/1983-bainbridge.pdf (not opened).
- S. Amershi et al., Guidelines for Human-AI Interaction, CHI 2019: https://www.microsoft.com/en-us/research/publication/guidelines-for-human-ai-interaction/ (checked by search 07DEC2026; wording shown for guidelines 1, 2, 15, 17 and 18 only; DOI https://doi.org/10.1145/3290605.3300233 as the results gave it).
- T. B. Sheridan and W. L. Verplank, Human and computer control of undersea teleoperators, MIT, 1978: https://ntrs.nasa.gov/citations/19790007441 (record seen by search 07DEC2026; scale of levels not seen).
- In the repo: CLAUDE.md (standing rules); docs/DECISIONS.md decisions 54, 59, 85, 88, 91, 94; notes/the-assistant-is-optional.html; docs/rounds/17-pulse-revision-1.md; 2/host/loop.js.
