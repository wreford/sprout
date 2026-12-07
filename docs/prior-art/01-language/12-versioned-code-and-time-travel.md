# Chapter 12: Content-addressed and versioned code, and time-travel debugging

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

Two questions sit side by side. First: what is the identity of a piece of code? A file name and a line number change when you edit, rename or move; a content address, a hash of what the code says, does not. If identity is a hash, two definitions with the same meaning are the same thing, a definition can never change under you, and you can ask for exactly the version that was approved.

Second: when something went wrong, can you go back and look? A time-travel debugger records what a program did so that you can step backward as well as forward, or replay a bug exactly.

Both rest on the same discipline: keep every version and never overwrite.

## 2. Where it came from

**Git.** Linus Torvalds made Git's first commit on 7 April 2005. Its objects are named by a hash of their content, and a commit names its parent by hash, so history is a chain that cannot be altered without every later name changing.

**Nix.** Eelco Dolstra's PhD thesis, *The Purely Functional Software Deployment Model* (Utrecht University, awarded 18 January 2006), proposes that software components live in a store under names that embed a hash of all the inputs of their build, so that a built component never changes. Upgrades and rollbacks are atomic, and different users can have different component sets. It was validated on more than 278 existing Unix packages (the abstract's wording). Nix itself is under the LGPL 2.1 (its README says so; Debian notes the upstream is unclear whether this means 2.1 only or 2.1 or later), so no Nix code can be taken into TaskIAP; the project's ideas are discussed here and none of its code was read.

**Unison.** Unison's documentation says every definition is identified by a hash of its syntax tree (a 512-bit SHA3 digest of the term's structure, excluding names, and incorporating the hashes of the definitions it depends on). Names are separate metadata: the mapping from names to hashes can change, but the definition behind a hash cannot. Code is stored in an append-only, content-addressed database rather than in text files.

**Debuggers.** Elm's debugger and Redux DevTools use the architecture of chapter 6: because state changes are a log of messages, you can go back by replaying fewer messages. Redux's creator has said he wrote it while preparing a talk titled *Hot Reloading with Time Travel*. Elm 0.17 kept most of the old time-travel functionality when signals were removed (a mailing-list remark; not verified against the release notes). **rr** is a different kind: Robert O'Callahan and colleagues described it at USENIX ATC 2017 (*Engineering Record and Replay for Deployability*, pages 377 to 389). It records and replays the user-space execution of a group of processes on Linux without kernel changes or a virtual machine, with slowdown under a factor of two on important workloads, and is the basis of an open-source reverse-execution debugger. Replay.io offers a record and replay debugger for web programs; I did not open its documentation and say no more.

## 3. How it works

**Content addressing.**

```
def double x = x * 2          hash: #a1b2...      the hash covers the structure, not the name
def twice  x = x * 2          hash: #a1b2...      same structure, same hash: one definition, two names
```

A caller refers to `#a1b2`. Renaming `double` changes the name table, not the definition, and no caller breaks. A new version of `double` has a new hash, and old callers still use the old one until moved.

**Record and replay.** A recorder captures every source of nondeterminism (input, time, random numbers, scheduling) and replays them in order. Then the program runs to the same result, and a debugger can run it backwards by replaying from an earlier checkpoint.

**Append-only logs.** If the only operation on a store is to add, then any past state is the log up to some point. This is the common root of Git, Datomic-style databases and event sourcing.

## 4. What it got right, and where it falls short

**Right.** Hashes make sharing and caching exact, remove broken-name problems, and give a way to say precisely what was approved. Append-only stores make audit and undo cheap. Record and replay make intermittent bugs reproducible. These ideas keep returning because they are simple and powerful.

**Falls short.** Hashes are unreadable and need names layered on top; tooling must make that comfortable. Content addressing does not cover meaning that depends on the environment (the time, the network). Appending forever costs space, so there must be compaction or archiving. Time-travel debuggers add overhead, miss effects outside the recording (a real email stays sent), and can show huge histories that no one can read. And a deterministic replay requires the program to be deterministic, or the nondeterminism to be recorded.

## 5. What TaskIAP or Sprout took, changed or left alone

**Took: append-only versions, everywhere.** Pages' source is kept in SQLite as versions only ever added (decision 63; decision 47 puts model source in the same store). The editor's drafts are rows only ever added (decision 82). The change log is append-only: triggers may only keep derived tables in step, enforce append-only and enqueue events (`CLAUDE.md`, architecture). The architecture is a descendant of the Git and event-sourcing line, not a copy of any one.

**Took: pin to a hash.** Decision 59 says an approved procedure version applies directly and TRACE records each change against the procedure, its approved version (by hash) and the person who approved it; an edited procedure does not run until its new version is approved. A waiting run is kept as its code's hash, its word and message and the log of its effects' results, and wakes pinned to that code (`2/sprout/NOTES.md`, question 24; the owner's wait ruling in the review). That is the Unison and Nix property: what runs is exactly what was approved.

**The difference.** Our hash is of a page's version, a whole text, not of each definition's syntax tree. Sprout has no name-independent definition hash as Unison does. `docs/SPROUT-IDEAS.md` number 14 imagines an approval that signs the English and the code's hash together, and number 21, “the whole project is one value” with its hash as the project's identity, goes further. Both are the assistant's ideas, recorded as crazy ones, and neither is built.

**Took, built: the time machine (decision 94, 06DEC2026).** For every 2.0 app the host draws a time bar and gives undo, the app as it was on a date, and what changed since you last looked, all read from the change log. Undo takes back the last change you made as a turn of its own, refused when a record changed again since; an undo is undone the same way. As-of reads each record's last version up to the log's place for that date, and the log's own number orders it, never the clock. What changed since is written as sentences. No app has code for it. The decision is the assistant's, from the owner's queue. This is the log-as-time-travel idea of the append-only systems above. The rounds record that this cost no change to the apps because every change goes through one loop and one log.

**Took, held for later: the time-travel debugger.** `docs/SPROUT-IDEAS.md` records, under saved for later on 06DEC2026, the owner's yes: a timeline of a page's turns in the editor; step back and forward; replay a bug exactly, then fix and replay (which becomes a test); visibility respected; real effects never re-sent. Idea 13 says each turn would record its inputs and the versions it read so any error runs again on another machine. The owner's note is “yes”; nothing is built. The reason it looks feasible is the same as for Elm and Redux: a turn is a pure function of an event and the store version it began on, with effects held until it finishes, so a replay with effects stood in (as tests already do) can reproduce it. Lessons from rr are the cautions: the recording must capture every input, and effects outside the recording cannot be taken back.

**Held: the log as facts (from Clojure).** In the saved list, held until the time machine reports. The Clojure link is Datomic's idea of facts added over time; we have not studied Datomic's design and do not claim to follow it.

**Left alone: content-addressed nodes in SQLite.** The persistent data ruling (chapter 2) says the shared structure ideally lives in SQLite as nodes named by their content, so a new version writes only the nodes that changed. That is the Unison and Git object model applied to values. It is a possibility conditional on measurement and not built.

**What is ours.** One log that serves every app, so the time machine and the audit trail come free; and the rule that a person's approval and what runs are tied by hash. The ideas are Git's, Nix's, Unison's and the debugger makers'.

## 6. Exercises

1. **Explain.** Why does naming a definition by the hash of its structure, with dependencies' hashes included, make a definition unchangeable?
2. **Try.** In any git repository, run `git cat-file -p HEAD` and follow a tree and a blob by hash. Then explain how that compares with the change log of `2/host/loop.js` (read its `changes` table).
3. **Argue.** The time machine orders history by the log's number, not the clock. Why? Give a construction case where the device clock would give the wrong answer.

## 7. Sources

Found by search on 07DEC2026:
- Unison documentation: https://unison-lang.org/docs/the-big-idea and https://www.unison-lang.org/docs/language-reference/hashes
- Dolstra, E., *The Purely Functional Software Deployment Model*, PhD thesis, Utrecht University, 2006: https://research-portal.uu.nl/en/publications/the-purely-functional-software-deployment-model/
- O'Callahan, R. et al., *Engineering Record and Replay for Deployability*, USENIX ATC 2017: https://usenix.org/conference/atc17/technical-sessions/presentation/ocallahan ; arXiv 1705.05937
- Redux prior art and DevTools: https://redux.js.org/introduction/priorart ; https://survivejs.com/blog/redux-interview/

- Git's first commit, 7 April 2005: https://lwn.net/Articles/131657 and https://github.blog/2025-04-07-git-turns-20-a-qa-with-linus-torvalds/ (checked by search 07DEC2026)
- Nix thesis, defended 18 January 2006: https://dspace.library.uu.nl/handle/1874/7540 (checked by search 07DEC2026); Nix licence: https://raw.githubusercontent.com/NixOS/nix/master/README.md (checked by search 07DEC2026)
- Unison hash facts (512-bit SHA3, names excluded): checked by search 07DEC2026 at the Unison address above.
- rr: pages 377 to 389 and the under-twofold slowdown (stated in the extended report, arXiv 1705.05937): checked by search 07DEC2026.

Not opened: Replay.io; the Elm 0.17 release notes on the debugger (a mailing-list snippet, 'it still supports most of the old time-travel functionality', was seen only as a search result, so the statement stays reported).

In the repository: decisions 47, 59, 63, 82 and 94, `docs/SPROUT-IDEAS.md`, `2/sprout/NOTES.md`, `2/host/loop.js`.
