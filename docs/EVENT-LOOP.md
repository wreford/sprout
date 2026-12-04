# The event loop: rules (design, 01DEC2026)

Agreed with the owner before building. Sprout 3 puts the loop in the language (decision 11: built in, core, there
even when a program doesn't use it; 33: effects queued and dropped on replay; 34: events are the core). In SproutSQL
and CORE's engine it runs on SQLite. A detailed field note follows once it's built.

1. **An event is a row.** What happened, to which record or file, when, who or what caused it, and the event that led
   to it (its cause). Rows are only added, never changed.
2. **Where events come from.** People (an edit, a proposal applied, a file saved); time (a new day, a date reached);
   outside (a feed such as weather, an arrival from sync); the system (a build finished, an error, long work reporting
   back).
3. **Who listens.** Listeners register for kinds of event: procedures (in Sprout), the forecast, search indexing,
   rebuilds, notifications. What listens to what is itself a query, so "what happens when an RFI is answered" always
   has a written answer.
4. **One event, one step, one transaction.** A step reads a fixed snapshot, works out new values (dependency
   rebuilding happens inside it), queues its effects and raises any follow-up events; all of it commits together, or
   none of it does.
5. **Order.** On one machine, first come, first served. On a shared project the server's order is the truth (its
   sequence number breaks ties) and each machine replays in that order.
6. **Limits.** A cascade (reactions to reactions) goes at most 3 deep from the event that started it, CORE's current
   rule. The same listener raising the same kind of event for the same record twice in one chain is a runaway and
   stops. A stop is never silent: it shows as an attention item with its chain of causes. Stops are counted; if real
   work keeps reaching the limit, that's the evidence to raise it.
7. **Events from other machines** are applied and shown; procedures don't react to them (they already ran where the
   change was made); rebuilds and search indexing do (those are local and derived). They notify a person only if that
   person listens for them (follows the record or the kind of event); nobody is notified by default.
8. **Long work** (FMC, big rebuilds, feeds) runs as an effect in the background and reports back as an event of its
   own. A page never waits on a cascade: it shows what's done and what's pending.
9. **Replay** re-runs events in order to rebuild any past state, with effects dropped (decision 33), so nothing is sent
   or proposed twice.
10. **Waiting.** A procedure waiting on an approval or a delivery is a listener for that one event, kept as a row; it
    wakes when the event arrives, on any machine, after any restart.
11. **Time events.** The morning procedures (what became late, what comes due) run in the browser when CORE first
    opens on a new day. They move to the server once there is one (SYNC.md), so they run whether or not anyone opens
    CORE; the browser then stops running them.
12. **Retention.** Events follow the same rule as versions: everything kept for a period, then thinned; never anything
    referenced by a decision, an approval or a signed TRACE entry.
13. **Compiled wiring (decision 49).** Who listens to what, and what each handler raises, is compiled from Sprout when a
    procedure is saved: cycles are refused then, the worst-case depth of every cascade is known, and handlers are checked
    against the events they receive. The engine itself stays small and fixed; over time it moves from JavaScript to
    WebAssembly with the rest of Sprout (decision 50).
14. **Triggers only enqueue (decision 49).** Every committed change to a record adds its event to the queue by a SQLite
    trigger, in the same transaction, so no change escapes the loop. Triggers otherwise only keep derived tables in step
    and enforce append-only; never logic. Remote changes are tagged remote; replays and derived tables add no events.
15. **Privacy.** Where SQLite keeps the records (the private file system, or memory where it can't, as in a private
    window) is said plainly on that screen, with the reason in the banner's tooltip and the SQL page: the owner's
    choice, so people know to save backups. It's never sent anywhere, and the sync server won't record it: storage
    failures are a known way to detect private browsing, and we don't add to it.
16. **A time budget per step (proposed 04DEC2026).** A step should finish in 16 ms, so the page can redraw every frame;
    a step that takes longer is recorded and shows in the loop's measurements. A step that passes 250 ms is stopped
    and rolled back (one step is one transaction, so nothing is half done) and becomes an error event naming the page
    and the line: work that long belongs in the background as long work (rule 8). Compiled Sprout checks the clock on
    each pass of a loop or a recursion, so the check costs almost nothing. Games and other work done every frame keep
    their state in memory between ticks and save it every few seconds or when the page is hidden, not every tick.
    These numbers are defaults in Sprout's standard library, like every other limit in this list: a page can set its
    own in its requirements.
17. **Derived, without waste (proposed 04DEC2026).** Everything that can be derived is, and each step recomputes as
    little as it simply can. Only what is downstream of the change is marked (the wiring is known before anything
    runs). A value worked out again that comes out the same stops there: nothing past it runs again. A derived value
    nobody is showing and no procedure is waiting on is only marked stale, and worked out when it's read. Several
    events in one step mark once and recompute once. The unit is a field, not a page or a model. Where working
    something out whole is cheap (a critical path of 50,000 constraints takes milliseconds), it is worked out whole:
    finer incremental code only where the whole would break the step's time budget (rule 16). The loop counts values
    worked out again that came out the same, so waste shows where a finer graph would pay.
