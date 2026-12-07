# Chapter 9: Building trust in software that decides money

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

A forecast says the project will finish on 08MAY2029 with eighty per cent confidence, and a person spends money because of it. What would make that person right to rely on the software?

No single thing. Trust is built in layers, and each layer answers a different question.

- **Is the logic right?** Specifications, proofs and tests.
- **Is the build what the source says?** Reproducible builds and signed releases.
- **Do we know what is inside it, and are we allowed to use it?** Dependencies, licences and a list of them.
- **Will the data outlive the code?** Versioned, documented formats.
- **Can we see what happened afterwards?** Logs that cannot be quietly rewritten.

This chapter is descriptive. It says what each practice is and where it came from at an introductory level, and then, strictly, what TaskIAP does and what it does not. Chapters 1 and 7 covered two of these layers in detail (differential testing and numeric rules). This one covers the rest.

## 2. Where it came from

**Formal methods.** Formal methods use mathematics to state what a system must do and to check that a design or program does it. The range is wide.
- *Specification languages with model checkers.* TLA+, by Leslie Lamport, describes a system as states and allowed steps and lets a tool (TLC) explore every reachable state of a small version of it, looking for a breach of a stated property. Chris Newcombe and colleagues at Amazon Web Services described their use of it in How Amazon Web Services uses formal methods, Communications of the ACM, volume 58, number 4, April 2015, pages 66 to 73: engineers had used it since 2011 on ten large real systems, and reported that it found bugs in designs that other techniques did not (title, authors, venue, the 2011 start and the ten systems confirmed by search 07DEC2026 in the abstract and excerpts; the full paper was not opened). Alloy, by Daniel Jackson at MIT (the book Software Abstractions, 2006, from memory), is a lighter relative: a small relational language and an analyzer that searches for counterexamples within a bounded size.
- *Proof assistants and verified software.* Tools such as Coq, Isabelle and Lean check a human-written proof line by line. The CompCert C compiler and the seL4 kernel are well-known verified systems. They take years of expert effort and are applied to small, critical cores.
- *Property-based testing* (Chapter 1) sits between: no proof, but far more input than a hand-written test.

**Reproducible builds.** A build is reproducible when the same source and the same instructions give a byte-identical result on any machine. It lets someone else check that a released file really came from the published source. The Reproducible Builds project (reproducible-builds.org) grew out of Debian's efforts around 2013 (from memory). The obstacles are small and many: timestamps, file order, paths embedded in output.

**Licences and supply chain.** Software is built from other people's software, and each piece comes with a licence. Permissive licences (MIT, BSD, Apache 2.0) allow use in other work with attribution and, for Apache, a patent grant. Public domain dedications give up rights altogether. Copyleft licences (GPL, LGPL, AGPL, MPL) require that changes, or in the case of the GPL family whole combined works, be offered under the same terms. SPDX (the Software Package Data Exchange, a Linux Foundation project) gives each licence a short identifier such as MIT or Apache-2.0 and a format for listing the packages in a product; its specification is also an international standard (ISO/IEC 5962:2021, published August 2021; a newer edition is reported as in development). A software bill of materials (SBOM) is such a list: every component, its version, its source and its licence. Governments have begun to ask for them; the 2021 United States executive order on cybersecurity (Executive Order 14028, 12MAY2021, from memory, unchecked) is the usual reference.

**Semantic versioning and long-lived data.** Semantic Versioning 2.0.0 (Tom Preston-Werner, semver.org) says a version number has the form MAJOR.MINOR.PATCH: a MAJOR change may break users, a MINOR change adds without breaking, a PATCH fixes. It is a promise to the people who depend on code. Data formats need a promise too, and a longer one. SQLite's file format is a notable case: its authors state a commitment to keep the format readable by future versions, with support planned through the year 2050 (the project's long term support page, which calls it a plan and not a promise; checked by search 07DEC2026: https://sqlite.org/lts.html), and the United States Library of Congress lists it as a recommended archival format.

## 3. How it works

**A model check, in miniature.** Describe an approvals process: a change can be proposed, approved, applied. State the property: nothing is applied that has not been approved. A model checker tries every order of every step for two people and a few changes. If one order applies an unapproved change, it prints the shortest sequence of steps that gets there. That printed trace is the value of the method: the bug is shown, not argued.

**A reproducible build.** Build twice, on two machines, from the same source. Compare the hashes of the outputs. If they differ, find what varies (a timestamp, a sort) and remove it.

**An SBOM entry.** Name, version, where it came from, a hash of the file, and a licence identifier: for example, SQLite, a version, from sqlite.org, public domain.

**A version rule.** Before changing a stored shape, the code knows its own version, compares it with what it finds, and either migrates or sets aside.

## 4. What it got right, and where it falls short

**Formal specification** finds design faults early, in the part of a system where an error is most expensive. It does not prove that the code matches the specification, and it takes skill to write a specification that says what you meant. A proof of a core is only as good as the statement proved.

**Reproducible builds** make tampering visible. They help only if someone does the second build and compares.

**SPDX and SBOMs** make the inside of a product legible and licence conflicts findable by machine. A list is only as good as the process that keeps it true; many are generated once and left.

**Semantic versioning** works for libraries with a clear public interface. For data and for applications it is a convention that needs a stated meaning of breaking.

**Long-lived formats** save data from the fashions of programming. They do not save the meaning of the fields.

## 5. What TaskIAP does and does not do

**What it does not do.** There are no formal proofs of any part of TaskIAP, Sprout or the compiler. No TLA+ or Alloy models exist in the repository (we looked for .tla and .als files and found none). We found no reproducible-build check: the site is static files published from the repository, and the single-file download is built in the visitor's browser (decision 58), so there is no release artifact to compare. There is no SBOM, and files do not carry SPDX identifiers (the only SPDX strings in the tree are inside third-party libraries). There is no semantic version number for the product. We say so plainly: anyone who wants to rely on a forecast for a large project should read this section as a list of what is not yet there.

**What it does: tests that run against a referee.** The Sprout suite (`node 2/sprout/tests.js`) had 411 tests passing after round 30, each run on the referee and the compiled engine under the strategy sets the suite uses (Chapter 1). Every library word's note ends in an example that runs as a test, on both engines (library rule 7 and 8, docs/SPROUT-LIBRARY.md). The 162,000-run differential fuzz of round 28 is a stress kit kept in `2/lab/stress/`. Known faults are kept as named smallest repros in `2/lab/stress/known-failures.js`, nine still open at the end of round 29, to be moved into the suite as each passes. The parity tests (`2/schedule-parity.js`) compare 2.0's schedule and Monte Carlo with 1.0's engine on random networks and the demonstration projects, run by run. A second, browser-driven suite, `parametricIDE/test.cjs`, runs against the served site (CLAUDE.md gives the command). The merge queue, `tools/publish/vp.sh`, runs the full suite on a clean copy of the merged result before anything reaches main, rebuilds the generated files, and records performance history. Test counts are as the rounds report them; we did not rerun them for this chapter.

**What it does: the performance history.** `parametricIDE/perf/history.json` holds 200 recorded runs from 01DEC2026 to 07DEC2026, each tagged with the commit and the environment (headless Chromium with software drawing), and `perf.cjs` flags any metric more than 25 per cent and 30 ms slower than the median of the last five runs. It catches a slowdown the moment it is merged. It does not say anything about a phone (Chapter 11).

**What it does: records that cannot be quietly rewritten.** TRACE (decision 7, 01DEC2026) keeps SHA-256 chained, signed entries for each proposal applied, each procedure approval and each action a procedure takes, signed with a key made in the browser that cannot be exported. Versions and logs are append-only, enforced by triggers (decision 49, which also says triggers may do nothing else). The store keeps a change log of every write. Decision 94 and the time machine let a person see the project as of a date. Forecast results are records with a fingerprint of their inputs (decision 16). This is a form of trust by audit rather than by proof, and it names the person behind each change.

**What it does: versioned shapes.** The 2.0 tables have a shape number kept in SQLite's `user_version` (decision 78, `SHAPE` in `2/host/loop.js`). When a database's number differs, a table of a different shape is renamed `<table>_before_shape_<n>` with its rows, and made again, so an older shape is set aside and never deleted. Adding an index does not change the shape (decision 78's own definition). The format of the data is SQLite's, which is the reason it was chosen as the source of truth (decision 41), and `.sqlite` files open beside CORE (decision 51).

**What it does: licences.** CLAUDE.md's rule: dependencies and anything ported in must be MIT, Apache 2.0, BSD or public domain only; never GPL, LGPL, AGPL or MPL; learn from other projects and exchange files with them, and keep attribution for what is ported. The repository's own licence is MIT, with a copyright line on every page. SQLite, the store's engine, is in the public domain, and its wasm build is vendored in `engine/vendor/sqlite/` with a licence file. The rule is kept by people reading, not by a tool. Chapters in this textbook describe some copyleft projects (Hypothesis, for one, is under MPL 2.0, as we recall it) by their ideas only, without reading or copying their code.

**What is ours.** The pairing of a small second implementation (the referee) as a definition, a merge queue that runs everything on a clean copy before publishing, an append-only, signed record of who did what, and a plain, stated list of what is not proved. None of the techniques is new.

**What we would do next, if asked.** A generated list of vendored components with their versions and licences (the cheapest step toward an SBOM). A stated meaning of a breaking change for stored records. A small TLA+ model of the proposal-approval-apply path (decision 2 and decision 59), since that is the one place where the rule AI proposes, people apply is a property that can be stated and checked. These are suggestions, not commitments.

## 6. Exercises

1. **Explain.** Why does a model checker print a trace, and why is that more useful than a yes or a no? What is the difference between checking a design and checking code?
2. **Try.** Write down, in plain sentences, the three properties you would want a model of TaskIAP's approvals to satisfy. Then check docs/DECISIONS.md decisions 2, 3, 4 and 59 to see which are already stated.
3. **Argue.** The project accepts only MIT, Apache 2.0, BSD and public domain, and does not read copyleft code even to compare. A lawyer might say that reading is allowed and copying is not. Which rule is simpler to follow and to audit, and what does the stricter rule cost?

## 7. Sources

Opened: CLAUDE.md, docs/DECISIONS.md (2, 7, 16, 41, 49, 51, 58, 59, 78), docs/SPROUT-LIBRARY.md, docs/rounds/28 and 29, tools/publish/vp.sh, parametricIDE/perf/history.json and perf.cjs, LICENSE.

Checked by search 07DEC2026: https://semver.org (MAJOR.MINOR.PATCH rules, Tom Preston-Werner); https://www.linuxfoundation.org/press/featured/spdx-becomes-internationally-recognized-standard-for-software-bill-of-materials (SPDX, ISO/IEC 5962:2021); https://sqlite.org/lts.html; and Chris Newcombe, Tim Rath, Fan Zhang, Bogdan Munteanu, Marc Brooker and Michael Deardeuff, How Amazon Web Services uses formal methods, Communications of the ACM 58(4), April 2015, pages 66 to 73 (https://cacm.acm.org/magazines/2015/4/184701-how-amazon-web-services-uses-formal-methods; an abridged version is on Leslie Lamport's site). Not opened.

Cited from memory, not re-checked: Leslie Lamport, Specifying Systems (TLA+), 2002, and https://lamport.azurewebsites.net/tla/tla.html; Daniel Jackson, Software Abstractions: Logic, Language, and Analysis, MIT Press, 2006; https://reproducible-builds.org; https://spdx.dev and ISO/IEC 5962:2021; Executive Order 14028; https://semver.org; the SQLite long-term-support page (https://sqlite.org/lts.html) and the Library of Congress sustainability of digital formats page for SQLite.
