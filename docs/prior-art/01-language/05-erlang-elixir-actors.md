# Chapter 5: Erlang, Elixir and the actor model

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

An actor is a small independent process that owns its own state and does only three things: receive a message from its mailbox, decide what to do, and send messages to other actors. Actors share nothing. They cannot reach into one another, so they cannot corrupt one another, and a failure inside one need not take down the others.

Erlang made that idea an engineering discipline for telephone switches that had to keep running. Its slogan, let it crash, means that a process does not defend against every possible fault. Another process, a supervisor, watches it and restarts it from a known good state. Reliability comes from structure around failure, not from code that tries to prevent every failure.

## 2. Where it came from

Carl Hewitt, Peter Bishop and Richard Steiger proposed the actor as a single primitive in *A Universal Modular ACTOR Formalism for Artificial Intelligence*, at the third IJCAI conference in 1973 (pages 235 to 244 by the IJCAI listing; other records say 235 to 245).

Erlang was created at Ericsson for telecommunications software. Joe Armstrong's doctoral thesis, *Making reliable distributed systems in the presence of software errors* (KTH, Stockholm, 2003), covers the language's history, its design and its applications. Erlang/OTP was released as open source on 8 December 1998 (Erlang Solutions' account and the erlang.org anniversary post agree). The year Ericsson's work began (1986 in many accounts) I could not confirm in this pass and do not rely on it.

Elixir was created by José Valim. The first commit was on 9 January 2011, according to the project's own announcement of version 0.8.0. The project's blog dates version 0.5.0 on 25 May 2012 as the first release after a rewrite; the project's own pages say it began as a research and development project at a company he worked for; I did not confirm that wording or the year. So the dates differ by what counts as the start. Elixir runs on the Erlang virtual machine and adds a friendlier syntax, macros and tooling. Elixir is under Apache 2.0, and Erlang/OTP has been under Apache 2.0 since OTP 18 (older releases used the Erlang Public License).

Akka is a toolkit for the Java virtual machine modelled on Erlang's actors and supervision. I could not verify its first release date or author in this pass and leave them out.

## 3. How it works

Three pieces make the Erlang model.

1. **Mailbox and receive with a pattern.** A process takes the first message in its mailbox that matches one of its patterns. Messages that match nothing stay in the mailbox for a later receive.

```erlang
receive
    {approved, RfiId} -> close(RfiId);
    {rejected, RfiId, Why} -> reopen(RfiId, Why)
after 864000000 -> escalate()          % ten days in milliseconds
end
```

2. **Links and supervisors.** Processes can be linked so that one is told when the other dies. A supervisor is a process whose only job is to start children and apply a restart policy: restart just the failed child, or restart all of them, and give up after too many failures in a given time.

```
        supervisor (restart at most 3 times in 60 s)
        /          |            \
   worker A     worker B      worker C
```

3. **Isolation.** Processes share no memory. They can be on one machine or many, and the code is the same.

OTP packages these patterns as standard behaviours (gen_server and supervisor) so that every team writes them the same way.

## 4. What it got right, and where it falls short

**Right.** It treats failure as normal and makes recovery systematic. A small process with a mailbox is easy to reason about, and a supervision tree shows at a glance what restarts what. Production systems have run for years with this structure. Pattern matching in receive keeps the handling of each message kind at the place it is needed.

**Falls short.** Restarting from a known good state only works if the state can be rebuilt; state in a crashed process is lost unless it was stored somewhere. Debugging a system of many processes exchanging messages is harder than following a single call stack. A mailbox that is never drained fills up quietly. Selective receive can make a process slow when many unmatched messages pile up. The model offers no help with consistency across several actors that must change together.

## 5. What TaskIAP or Sprout took, changed or left alone

**Took, decided and not built: supervisors.** The review records the owner's ruling of 06DEC2026, from Erlang: every running thing (a page, a forecast, a procedure, a long wait) is watched by the cell around it; a failure restarts it from its last good state and is logged with the turn and the person; restart policy has library defaults: try once more, after three failures in a minute stop and say why, never loop silently. The review's reason is that one failing record never takes down an app. What exists today is smaller: a failed turn leaves its event waiting with its tries counted, and an event is tried again up to `retries` (2 by default); a person's event (`ui`) is tried only once so a click is not repeated later; when new code made a person's event fail, the editor's last good code gets it once more (`2/sprout/NOTES.md`, question 23; `2/host/loop.js`). I searched `2/host/loop.js` and the notes for a supervisor and found none on 07DEC2026, so the three-failures-in-a-minute policy is not built.

**Took, partly built: waiting, and waiting with a pattern.** `wait [for : "approval"]` is built: it ends the turn, carries out the effects so far, keeps the run as its code's hash with the word, the message and the log of its effects' results, and the first event of that kind wakes it, run again from the top with effects already done taking their results from the log (`NOTES.md`, question 24, which also asks the owner whether the first event of that kind is the right match). The pattern form, `wait for "rfis" where [id = …, status = "Answered"], or 10 days`, is the owner's ruling of 06DEC2026 (“but be smart”). The wait is stored as an indexed row; the trigger on changes wakes only the waits it matches, by index, without scanning or polling; a time limit is an event with a due time; a woken run resumes from its log, pinned to its code; and the design is to be measured with 10,000 open waits. Erlang's receive-with-pattern is the source. The differences are ours: the pattern is a row that can be indexed, and a wait ends the turn rather than blocking a process. The pattern form is not built (the loop's `waits` table is keyed by kind).

**Took: no coloured functions.** The owner's ruling says any cell may wait; the editor marks calls that can wait; draw and tests cannot. This avoids splitting the language into functions that can wait and functions that cannot.

**Took in shape: the mailbox is a table.** The event loop (decision 49, `docs/EVENT-LOOP.md`, `2/host/loop.js`) stores events with priority, a due time, a state, tries and retries, and indexes the next one to run. SQLite is the loop's memory and scheduler, and the host is only a pump (`NOTES.md`, loop section). That is a mailbox, held in the same store as the data, so a restart or a second machine finds the same queue. A turn is all or nothing: its effects are held until it finishes cleanly (review, section 2).

**Changed: no processes, no shared nothing.** Sprout does not have actors. Cells are values and cannot be reached into, so isolation comes from immutability rather than from separate memory. Engines talk only through records (`CLAUDE.md` standing rule), which is the message-passing discipline without a language-level actor.

**Left alone: distribution.** Erlang spreads over machines. TaskIAP's server story is `docs/SYNC.md`, a later step; I make no claim about it here.

**What is ours.** Two combinations: supervision as a rule of the cell around a running thing, with its failures written to the same log that holds the people's changes; and patterns as indexed rows so ten thousand waits cost nothing until one matches.

## 6. Exercises

1. **Explain.** Why does Erlang restart a crashed worker rather than try to repair it? What has to be true about the worker's state for that to work?
2. **Try.** Read `2/host/loop.js`, find the events table and the `waits` table, and write down what a woken wait needs to resume. Then write a three-line receive in Elixir (free, Apache 2.0) that waits ten seconds for an approval message.
3. **Argue.** Sprout's wait ends the turn and resumes by running again from the top, with earlier effects replayed from a log. Erlang keeps the process alive. Which is safer for an approval that may take three days, and which is easier to understand?

## 7. Sources

Found by search on 07DEC2026:
- Hewitt, C., Bishop, P. and Steiger, R., *A Universal Modular ACTOR Formalism for Artificial Intelligence*, IJCAI 1973: https://ijcai.org/proceedings/1973/31
- Armstrong, J., *Making reliable distributed systems in the presence of software errors*, KTH, 2003: https://erlang.org/pipermail/erlang-questions/2003-November/010649.html
- Elixir v0.5.0 announcement, 25 May 2012: https://elixir-lang.org/blog/2012/05/25/elixir-v0-5-0-released/ ; v0.8.0 announcement, 27 January 2013: https://elixir-lang.org/blog/2013/01/27/elixir-v0-8-0-released/

- Erlang/OTP open-sourced 8 December 1998: https://www.erlang-solutions.com/blog/twenty-years-of-open-source-erlang/ (checked by search 07DEC2026)
- Hewitt, Bishop and Steiger, pages 235 to 244 by the IJCAI listing, 235 to 245 in other records: checked by search 07DEC2026 at the IJCAI address above.
- Elixir's first commit on 9 January 2011 and v0.8.0 of 27 January 2013 as its second anniversary: checked by search 07DEC2026 at the v0.8.0 address above. Licences: https://www.erlang.org/about (OTP, Apache 2.0 since OTP 18) and Elixir's open-source policy (Apache-2.0), checked by search 07DEC2026.

Not confirmed: Armstrong's account of 1986; Akka's release date and author (left out).

In the repository: `docs/REVIEW-SPROUT-2.md` (rows Supervisors and Waiting with a pattern), `2/sprout/NOTES.md` (questions 22 to 24), `2/host/loop.js`, `docs/EVENT-LOOP.md`, decision 49.
