# The docs

Every document in `docs/`, one line each, with its status: **current** (true now, kept up to date), **proposal**
(not ruled on or not built), **superseded by X** (read X instead), or **historical** (a record of what was done then).
2.0 first, because that's where the work is; 1.0 is the live site.

## TaskIAP BETA and Sprout BETA

| Doc | What it is | Status |
|---|---|---|
| [REVIEW-SPROUT-2.md](REVIEW-SPROUT-2.md) | Sprout BETA's rules: the review, the owner's rulings and the questions still open | current (the rules; never invent one) |
| [SPROUT-LIBRARY.md](SPROUT-LIBRARY.md) | Sprout's library: four rings, nine rules | current |
| [prior-art/README.md](prior-art/README.md) | A textbook of prior art for TaskIAP and Sprout: 5 parts, 60 chapters; checked by web search, not final | proposal (draft) |
| [SPROUT-BETA.md](SPROUT-BETA.md) | The beta checklist: what done means for Sprout BETA | current |
| [ROUNDS.md](ROUNDS.md) | The fifty rounds: the plan, how a round works, the queue, the fifty apps, and an index of the rounds | current |
| [rounds/](rounds/) | One file a round, `NN-name.md`: what each round did, its numbers, questions and reflection | historical (one each) |
| [SPROUT-IMPROVEMENTS.md](SPROUT-IMPROVEMENTS.md) | Fifteen more language improvements, from the real Sprout written so far (06DEC2026) | proposal (SPROUT-BETA.md tracks which are built) |
| [PROPOSAL-NUMBERED-FIELDS.md](PROPOSAL-NUMBERED-FIELDS.md) | Numbered fields and kinds (06DEC2026) | proposal (part B, kinds, agreed in REVIEW-SPROUT-2.md) |
| [PROPOSAL-UNCERTAIN-NUMBERS.md](PROPOSAL-UNCERTAIN-NUMBERS.md) | Uncertain numbers in Sprout: a value that carries its doubt, Monte Carlo as how numbers behave | proposal; the library step built (decision 107), the core part not |
| [SPROUT-IDEAS.md](SPROUT-IDEAS.md) | Ten crazy ideas for the language, recorded for later (05DEC2026) | proposal |
| [PROPOSAL-SPROUT-CORE.md](PROPOSAL-SPROUT-CORE.md) | Sprout's core on one page (03DEC2026) | superseded by REVIEW-SPROUT-2.md |
| [PROPOSAL-ARCHITECTURE.md](PROPOSAL-ARCHITECTURE.md) | A server and a client, both in the browser (03DEC2026) | historical: 2.0's worker-and-tab shape grew from it; how it stands now is 2/architecture.html |

Outside `docs/`, kept beside what they describe:
[2/architecture.html](../2/architecture.html) (2.0's architecture now, with a dated journal; current),
[2/log.html](../2/log.html) (the 2.0 log, newest first; current),
[2/measured.json](../2/measured.json) (a few of 2.0's measured numbers with their sources, shown on the home page; current),
[2/sprout/RULES.md](../2/sprout/RULES.md) (Sprout BETA's rules on one page, tag sprout-2.0-beta.0: read before writing Sprout; current),
[2/sprout/NOTES.md](../2/sprout/NOTES.md) (the rules the code had to invent, as questions for the owner; current),
[2/experiments/REPORT.md](../2/experiments/REPORT.md) (twenty experiments in Sprout 2.0, 05DEC2026; historical).

## Both

| Doc | What it is | Status |
|---|---|---|
| [DECISIONS.md](DECISIONS.md) | Every architecture decision, with what else was weighed and why; 1.0's and 2.0's | current (add one for every new decision) |
| [EVENT-LOOP.md](EVENT-LOOP.md) | The event loop's rules, agreed with the owner (01DEC2026) | current |
| [PMI.md](PMI.md) | How TaskIAP uses PMI, and where it improves on it | current |
| [SYNC.md](SYNC.md) | Sync: one shared copy, many browsers, offline allowed | proposal (not built) |
| [XTRUD-GAP.md](XTRUD-GAP.md) | Xtrůd against SolidCraft: features, performance, what to borrow and where the work lives (12DEC2026) | proposal |
| [XTRUD-KERNEL-TRIAL.md](XTRUD-KERNEL-TRIAL.md) | solidcore compiled to WebAssembly: a one-hour trial with sizes, times, licences and a filleted bracket (12DEC2026) | proposal |

## TaskIAP 1.0

| Doc | What it is | Status |
|---|---|---|
| [ARCHITECTURE.md](ARCHITECTURE.md) | How 1.0 is put together: the rings and where things stand | current |
| [spec/README.md](spec/README.md) | The spec of 1.0, written as behaviour for 2.0 to be built to (04DEC2026) | current (2.0's reference) |
| [spec/core.md](spec/core.md) | CORE, the workspace | current |
| [spec/pulse-room.md](spec/pulse-room.md) | PULSE and TaskIAP Interactive Planning | current |
| [spec/xtrud.md](spec/xtrud.md) | Xtrůd | current |
| [spec/site.md](spec/site.md) | The website around the program | current |
| [IMPROVEMENTS.md](IMPROVEMENTS.md) | 75 improvements, black-hatted (01DEC2026) | historical |
| [EXPERIMENTS-100.md](EXPERIMENTS-100.md) | 100 experiments, black-hatted down to 10 (01DEC2026) | historical |
