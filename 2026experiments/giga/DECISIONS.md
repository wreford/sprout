# Decisions

The architecture decisions behind TaskIAP, kept next to the whitepaper (GIGA, `index.html` in this folder). Each says what
was decided, what else was weighed, and why. Where the whitepaper already settles something, the decision follows it and
says so. A decision that would reverse the whitepaper is not made here: it goes to the owner first.

Newest last. Dates DDMMMYYYY.

---

## 1. One assistant layer for all of CORE (01DEC2026)

**Decided.** A single service (`workspace/ai.js`) that every feature uses: one model picker, one way of gathering context, one queue of changes waiting, and one path into TRACE. A feature describes two things only, as an adapter: what the assistant should see (its context) and what it may propose (its tools). The control centre is the first; Ask Claude is the general one.

**Alternatives.** An assistant built into each feature, each with its own picker, key handling and queue. One global chat that knows every feature by itself.

**Why.** One key and one model choice, set once. One place where a proposed change waits, so nothing is applied in a corner nobody watches. Adding an assistant to a feature costs an adapter, not a copy of the machinery.

## 2. Assistants propose; people apply (01DEC2026)

**Decided.** No assistant writes data, anywhere. Each change comes back as a proposal (before and after, who proposed it, why) and waits until a person applies it or turns it down. Ask Claude's earlier option to let changes apply at once is gone.

**Alternatives.** Apply at once with an undo (what Ask Claude did). Trust levels per feature.

**Why.** GIGA ch. 3, Three Registers: the machine draft is a separate register, tracked, "because machine editorialism must be visible", and the signature is the accountable object. And "keep automation away from judgment calls". An undo after the fact puts the change in the record before anyone has read it.

## 3. One change at a time; no "apply all" (01DEC2026)

**Decided.** Proposals are applied one by one. Changes waiting has no bulk apply.

**Alternatives.** Apply all, as Ask Claude had.

**Why.** The whitepaper's own black hat on Three Registers: "People will sign machine text without reading it. Plan for that." A bulk button is the easiest way not to read.

## 4. A proposal applies only to what was reviewed (01DEC2026)

**Decided.** A proposed change to a record carries the values it was proposed against. If the record has changed since, applying it is refused, with a request to ask again.

**Alternatives.** Apply over whatever is there (the last write wins).

**Why.** What a person reviewed is what gets applied, and what TRACE records as the "before" is true.

## 5. Models come from the key's account (01DEC2026)

**Decided.** The model list is read from Anthropic's API with the user's key. The picker groups it by family, read from each model's display name, newest first, plus the browser's own model. Nothing about models is written into the code.

**Alternatives.** A fixed list of tiers in the code.

**Why.** A new model appears the day it's released; nothing goes stale; the repository carries no model names.

## 6. The browser's own model uses the same tools (01DEC2026)

**Decided.** The on-device model answers in one piece, as JSON, and its proposals go through the same tools, the same checks and the same queue as Claude's.

**Alternatives.** A simpler path that only changes fields on records.

**Why.** One queue and one set of checks, whichever model answers.

## 7. TRACE in CORE (01DEC2026)

**Decided.** TRACE keeps a chained, signed entry for: each proposal applied (and each undo), each procedure approval, and each action a procedure takes on its own. Entries are SHA-256 chained and signed with an ECDSA key made in the browser (private half not extractable), the same as Xtrůd's TRACE. Every manual edit is not in TRACE: it stays in the record's own history.

**Alternatives.** Sign every edit. Keep the log on a server.

**Why.** GIGA ch. 6: TRACE is attributed, signed testimony; what it has to carry is where a person's name stands behind something someone else proposed. The honest limit, stated in the app: the signature names the browser, not the person; the name is typed. A server is a later step. An automatic action is recorded under the approval that allowed it, so a person still stands behind it.

## 8. The event loop stays in CORE (01DEC2026)

**Decided.** CORE says when something happens (a record added, changed or deleted, an app opened, a new day) through one loop (`workspace/loop.js`). Procedures listen; they don't call each other. Three rules belong to the loop, not to any procedure:
- every event carries the chain of why it happened, and a record a procedure makes keeps that chain ("Why this exists" on the record);
- a depth limit: no more than 3 procedure steps from the person or the clock that started it;
- loop detection: a step already in an event's chain doesn't run again on it.

What a rule stopped is kept and shown on the procedure and on Home.

**Alternatives.** Procedures that call each other directly. No limit. A time-based limit (debounce).

**Why.** The owner's direction: the loop, TRACE, permissions and approval stay in CORE. And the theory's own rule on cycles: requires is a DAG and cycles are rejected; a procedure that sets itself off is a cycle. "Every date has a why, and the why has a name" (GIGA ch. 2) holds for records too.

## 9. A procedure runs on its own only when its owner approves the revision (01DEC2026)

**Decided.** A step can say when it runs (daily, opened, added, changed). Those steps run on their own only while the current revision is approved by the procedure's owner. Issuing a new revision clears it. The demo's seeded procedures start approved, marked "as the demo was set up".

**Alternatives.** Any issued revision runs. A separate approver role.

**Why.** BASIS (GIGA ch. 3) holds "who may sign what"; a changed automation is a new thing to approve. The owner is the smallest honest authority the data has today.

## 10. What a step may do on its own (01DEC2026)

**Decided.** A Sprout check runs (read-only) and its answer is shown. A CORE action may add a record, with an optional condition about the record that set it off. An API hook never sends on its own: it goes into Changes waiting, proposed by the procedure, for a person to send.

**Alternatives.** Hooks send on their own. Every action waits for a person.

**Why.** GIGA ch. 3, What Does Not Execute: "execute the wrapper, leave the core alone." Adding a record is reversible and recorded; a call to another system can't be taken back.

## 11. Who may do what, in one place (01DEC2026)

**Decided.** The rights are written in one short function (`can` in `workspace/trust.js`): anyone who gives their name may apply a proposal, issue a revision or run a step; only a procedure's owner may approve it to run on its own. Identity is a name typed once and kept in the browser.

**Alternatives.** A roles table. Sign-in through OAuth.

**Why.** The smallest rule that's honest. BASIS is where these rules belong ("revision and rights policy live in the law"); writing them in one place is the step before making them a BASIS record.

## 12. The dashboard assistant reads readouts, not pixels (01DEC2026)

**Decided.** The control centre's assistant sees each tile's numbers, colour and the rule that sets the colour, the records behind it and its trend. A tile it makes, a tile it changes or a whole wall it lays out arrives as a proposal with a live preview; applying goes through the builder's own undo.

**Alternatives.** Send a picture of the wall. Let it edit the layout directly.

**Why.** The rule behind a colour is what answers "why is this red"; a picture can't say which records. The preview means the person sees the tile before it's on the wall.

## 13. The queue's address is #/proposals (01DEC2026)

**Decided.** Changes waiting lives at `#/proposals`.

**Why.** `changes` is already the commercial change register (potential changes and change orders).

## Open: green on the control centre (01DEC2026)

GIGA ch. 6, No Green Anywhere: green for a satisfied constraint, never for a summary; the readiness view says "no known blockers", not "ready". The control centre's tiles, built before this log, show green "On track" for summary numbers. The new procedure panel follows the whitepaper (a met check says so; a summary says "no known issues"). Changing the tiles is the owner's call, not made here.
