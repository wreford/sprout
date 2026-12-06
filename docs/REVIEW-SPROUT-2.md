# Sprout 2.0: review handoff (04DEC2026)

From an independent review of `wreford/sprout`, branch `claude/deploy-taskiap-porkbun-2fHtN`, followed by a design session with the owner. Read against `docs/PROPOSAL-SPROUT-CORE.md`, `docs/EVENT-LOOP.md`, `docs/PROPOSAL-ARCHITECTURE.md`, `2/sprout/core.js`, `2/sprout/lib.sp`, `2/sprout/NOTES.md`, `2/host/worker.js`, `2/host/tab.js`, `2/editor/editor.sp`.

Three standings are used below. **Owner**: he said it. **Proposed**: the reviewer suggested it and the owner has not ruled. **Found**: observed by running the code.

## 0. Before anything else

- **The decisions log overstates.** The owner did not recognise "a line after an operator carries on" as his, though the log marks it D. Treat every D in the log as unverified until he confirms it. Where this note and the log disagree, this note is newer.
- **Words.** The owner's words are *cell*, *field*, *method*, *message*. A *step* is one compound expression: anything between commas or new lines (owner, 04DEC2026: "each cell is a list of steps"), run in order; nothing else. Do not use "part", "list", "operator" or "work order". How change is described (owner, 04DEC2026): not "cells never change", which contradicts what people see. Say **cells change by version; old versions never change; a change reaches others when its turn commits**, because anything holding the old version keeps it until it reads again, a turn's changes count only when it commits, and what depends on a change is worked out after that. Three units (owner, 04DEC2026): a **step** (one compound expression; where a run can pause), a **turn** (everything the loop does for one event; the unit of the time budget and of scheduling; often hundreds of steps) and a **transaction** (what the store commits at once; the unit of effects). Usually one event is one turn is one transaction; a turn that only reads has none; a run sliced across turns commits once at its end; a wait ends the turn and its transaction. `EVENT-LOOP.md`'s "one event, one step" becomes "one event, one turn" when the loop's rules are rewritten. There is no list kind: a cell with numbered fields is a cell.
- **Nothing here is built.** No file in the repo was changed. The owner wants design talked through before code is rewritten.

## 1. Language decisions (Owner)

### Cells and names
| Decision | Why |
|---|---|
| Fields and parts are one thing. An unnamed item is a field named by the next number: `[1 : 1] = [1]`. | One idea, not two. |
| `#count` exists on every cell, as data. It runs from 1 to the first gap; an unnamed item takes `#count` + 1. There is no `count` word by default. | A record's own `count` field then clashes with nothing, and the library has a count no data can hide. |
| `#` marks data about a cell. Never put `#` on something you call. | `people #count` as a call and `ants #drop` read badly. |
| `1` and `"1"` are different names. Text is never a field name: `rfi "status"` sends the text. | The word `x` is not the text `"x"`. |
| `@` is removed. No `index` word. | A cell sent a number gives that field (`crews 2`), so neither is needed. Where a field must be chosen at run time, pass a cell that reads it (`[rfi \| rfi due]`). |
| `#` notes are real fields. `=` and the hash include them. | LLMs read notes and act on them, so a note is behaviour. The core needs no special case for `#` apart from `#count`. |

### Sending
| Decision | Why |
|---|---|
| Strictly left to right. A bare name stands for its value. | Predictable; no marks needed to get a value. |
| `x y`: x's field `y` if it has one, otherwise `y`'s value is sent to x. The field wins. `x (y)` always sends the value. | If scope won, `status : rfi status` would break every later `rfi status`. |
| `crews i` with `i : 2` is the same as `crews 2`. | Follows from names standing for their values. |
| There are no operators. `+`, `<`, `..` are ordinary names. | Removes the operator list, the separate run path and the load check from `core.js`. A line now carries on only after a comma, an open bracket or `\|`. |
| Every cell takes exactly one message. No unnamed input: `_` and `right` are removed. `[\|]` is `[]`. | Single arity is easier to reason about; "does this take input?" is answered by looking for `\|`. |
| Several input names unpack one cell, by name or position. A missing input with no default is an error. | Still one message. Silent `false` hid mistakes. |

### Declaring and changing
| Decision | Why |
|---|---|
| `:` makes a new name; an error if it exists. `:=` changes an existing name; an error if it doesn't. Neither is an expression; everything else is. | The writer states intent, so a typo is caught both ways. Replaces "names can be bound again". |
| `rfi status := "closed"`, not `rfi .. [status : "closed"]`. | Readable. |
| **On trial** (owner, 06DEC2026: "We should try to make : and := an expression"; then agreed with the assistant: names made inside round brackets stay inside them, and a bare name or change in a result of `if` or `match` is an error; the newer row "`:` binds (makes a name) and `:=` rebinds…" is the rule). As built: `x : v` gives v; `(x : 5) + 1` is 6 and there is no x after. As a run's last step it is the run's value. It never makes a numbered field: `[a : 1]` has none. `name path := v` gives the name's new whole value: `(state rfis 3 status := "closed")` gives the new `state`. In a method, a change to the cell that got the message gives that cell, changed (so a method ending in one still gives its changed cell). A run and round brackets give their last step's value, whatever the step, and so does `[ … ]!` (the row above). A name made or a change written bare as a result of `if` or `match` (`"find", state find := event text`) would never run, so it is an error that shows the fix, `(state find := event text)`. `a := b := 3` sets both (read as `a := (b := 3)`). A path rebind whose value goes on, to a name (`a := b y := 3`) or along a chain (`(b y := 3) y + 1`), is an error when the page is read: "b y := 3 gives the whole new b here, not 3: a change along a path gives its root's new value. Make the change its own step (b y := 3), then use b y". (The assistant's: there is no checker that warns yet, so it stops the page; the owner may prefer a warning.) | Update cases had to rebuild the state by hand (`.. [`, 387 times) because a change gave no value (docs/SPROUT-IMPROVEMENTS.md, 3). Tried on the RFI and punch list apps first. |
| `:=` needs a strong manual page on rebinding versus mutation (`original : rfi`, then `rfi status := "closed"`, and `original` is still open). | People will read `:=` as mutation. The owner accepts that, given the page. |

### Running, holding, laziness
| Decision | Why |
|---|---|
| `( … )` is `[ … ]!`. Round brackets run when reached, may hold several steps including `:` and `:=`, and give the last value. | The owner's long-standing definition. Round brackets were never precedence; they mean "work this out now". |
| `!` is postfix: "give me this cell's value". No space needed. | Defines round brackets; rarely written. |
| `( … )` is exactly `[ … ]!`, in every case (owner, 06DEC2026). A cell keeps its steps in written order, named and unnamed alike, and `x!` gives its last step's value: `[1, a : 2]!`, `[a : 2]!` and `[x : 1, x := 2]!` all give 2. `[ … ]!` written in place runs in place, as `( … )` does, a change to a name outside included (`[x := 3]!` changes x and gives 3); the method rule is for a cell kept and sent later. `=` still ignores the order of named fields. `!` on a record read from the store is an error that says why: its fields have no order. Details the assistant's: the reader reads `[ … ]!` written in place as `( … )` (the formatter writes it back as written), so the two can't drift; a cell made from steps remembers its last step's name when that step wasn't a value, a changed copy keeps it, and `x .. y` takes y's, or x's when y adds only names; a lazy (`~`) last step leaves the step before it last; a random test writes 200 programs both ways and checks values, names changed and errors on both engines and every strategy set. | Two ways of writing one thing must give one answer. |
| A cell with `\|` is called with its message and gives its last value (`double 5` is 10). A cell without `\|` is data and gives itself. | Separates functions from data by something visible. Accepted as "holds, I think". |
| A plain field is worked out when its cell is made. Copies carry the value. | "`cost` isn't lazy": with `quantity : 40`, `rate : 125`, `cost : quantity * rate`, a copy with quantity 50 still has cost 5,000. |
| A lazy field is `~name : …`. It is worked out when asked, inside the cell that was asked, with no mark at the call. | Same mark, same place, same meaning as a lazy input. `~cost` gives 6,250 in the copy. |
| `~` on inputs stays. In a body, `~x` passes the input on still held. | Lets a library word see what was written. Removes the code cell, `literal-code` and the `name` lookup. |
| A cell handed to a `~` input stays unmade; only the field that gets picked is worked out. | `if` and `match` keep working with eager fields. |
| ~~`action not done` is the wanted spelling for negation.~~ Replaced (owner, 04DEC2026, after the session): there is no `not`. Conditions use the kind's own positive words (`action open`, `rfi answered`, `activity late`), and where the other case is needed the boolean picks the second field of the cell sent to it. `isn't` is gone. | A method needing the whole receiver plus an input is infix in disguise. So a method sees the receiver's fields as names and its own input, never the receiver as a whole: no `cell`, `self` or `left`. |

### Methods and the cell that got the message
| Decision | Why |
|---|---|
| No `self` and no `left`. | "Self" inside a nested cell reads as that inner cell. |
| A method runs inside the cell that got the message; its names are that cell's fields. `close : [status := "closed"]`. | Found by running: naming the outer cell directly works on the original, so a copy's changes are lost. |
| A method that changes is recognised by `:=` on a name it doesn't own, and gives back the changed cell. | Keeps it distinct from a field that merely holds a cell (`location : [x : 120, y : 45]`). |
| A changed cell goes back to the name or path the message came through, in the context where the line was written: `rfi close` is `rfi := rfi close`; `project rfis 3 close` is `project rfis 3 := …`. Through no name (a function's result) the changed cell is just the value; kept by nothing, it's the "change never kept" error. (Owner, 04DEC2026, after the session.) | Cells carry the context they were written in, so the name is known; nothing is silently lost, and it still isn't mutation (`original : rfi` stays open). |
| A method with `:=` changes and a final value: its changes go back to the name or path the message came through, and the line's value is the method's final value (`rfi close-with-note "…"` closes `rfi` and gives the text). (Owner, 04DEC2026, after the session.) | Both are wanted; the change is never lost. |
| A change never travels out of a cell that takes a message to a name made outside it: `close-it : [note \| rfi close]` with `rfi` outside is an error ("rfi isn't a name of this cell"). The caller changes `rfi` where it can be seen, or takes the value given back. (Owner, 04DEC2026, agreeing with the assistant's recommendation.) | No action at a distance: calling a cell never silently changes something defined elsewhere. Predictability over brevity. |
| `:=` along a path follows a step the way reading does: a field of that name if there is one, else the number the name holds. With `p : 2`, `xs p s := 9` changes field 2. (Owner, 05DEC2026: "Yes why not?", on the assistant's question after the twenty experiments.) | Changing a place chosen at run time (an activity by id) is basic scheduling work; reading and changing now agree. |
| Fields named by texts, only through two core words: `pairs` (a cell's fields as `[key, value]`: numbered ones in order, then the rest in name order, lazy fields worked out) and `from-pairs` (back to a cell; a key is a text that reads as a name or a whole number from 1; a key twice is an error). The library writes `has`, `fields`, `without` and `group` in Sprout on them, with faster versions underneath that a random test holds to the Sprout ones. `for k v in pairs x` is `x pairs each [k v | …]`. (Owner, 05DEC2026: library with doppelgängers, and the loop over pairs; the two core words, their order and key rules, and `group` keeping keys in first-seen order are the assistant's.) | NoBS needs totals by any tag, required-tag checks and differences between versions; `rfi "status"` stays an error. |
| A field being made hides an outer name of the same name for the fields after it, in the same cell (`[spent : spent k, over : spent k > 150]`: the second `spent` is the new field): nearest binding above. When that makes a step fail, the error says so in plain words ("spent here is the field just made above, not the outer spent"). (Owner, 06DEC2026: "Yes", to the assistant's leaning.) | One rule for every lookup; the plain message removes the surprise. |
| `:` binds (makes a name) and `:=` rebinds (makes a new version of a name); both are expressions and give the name's new value. Strictly left to right, with one variation: `:` and `:=` wrap their left side and their right side in round brackets, each up to the next comma or new line (`a : b + c` is `(a) : (b + c)`; `a := b := 3` sets both). A path rebind rebinds the root name, so it gives the root's new value (`state rfis 3 status := "closed"` gives the new `state`). A bind never makes a numbered field; names made inside round brackets stay inside them; the left side is a target, never worked out; the checker flags a path rebind used as a value in a chain. (Owner, 06DEC2026: bind, rebind, both give the new value, left to right with one variation, the wrapping; the root for a path rebind and the checker are the assistant's, agreed.) | `:=` was used 0 times in 3,800 lines because a change gave no value; now an update case is one line. |
| Records get kinds, kept composable (owner, 06DEC2026: "Keep it composable", agreeing to the assistant's design in docs/PROPOSAL-NUMBERED-FIELDS.md, part B). There is one concept, the kind (owner: why would traits and kinds be different?): a kind is a plain cell of fields with defaults and words; a bigger kind is kinds joined with `..` plus its own (`rfis : dated .. ball-in-court .. [title : "", next-step : …]`), flattened once when the library loads; no inheritance chains; a word two joined kinds both give is an error at load unless the kind gives its own; lookup is the record's own field, then its kind's word, then a name in scope. A kind's fields and defaults are data; a record read from the store carries `#kind`; `rfis new [...]` makes one. Records stay plain data; behaviour exists once per kind. | Removes the helpers copied across apps (ball three ways, ranking four), and makes a fixed layout per kind possible. |
| `[x, y]` is exactly `[x] .. [y]` (owner, 06DEC2026). Joining writes the right cell's steps after the left's: the right side's steps see the left's names (square brackets hold, `..` runs them after); a name in both is the ordinary "a name here already" error, for cells written in place and for cells already made (`a .. b` with x in both is an error); a change is a rebind, `r .. [status := "Closed"]`; numbered steps continue (`[1, 2] .. [3]` is `[1, 2, 3]`). Kinds need no rule of their own: two joined kinds giving the same word is that same error, and a kind changes one with `:=`. The existing copies that replace a field are rewritten to `:=`; any missed one fails with the line to write. (The details are the assistant's, agreed.) | One rule for names; a typo in a changed copy (`stauts`) fails instead of adding a field silently. |
| A lazy field (`~y : x`) is memoized with the versions of the names it read, and worked out again when one of them has a new version: always current, never worked out twice for nothing (owner, 06DEC2026: "I think this is good"). It is how Sprout gives "mutation" without changing anything: a setting such as the debugger on or off, or every font size, is a name; everything that reads it through a lazy field follows its newest version. A lazy field may not hold an effect (the assistant's, agreed with the design). | Rule 17, derived without waste, applied inside a cell; versions make the check exact and cheap. |
| Where a kind needs the whole value, the kind supplies the word: `number`, `text`, `cell`. `~mm : quantity [number, 0.001]`. | Named for what it is. Keeps `200 mm` with no mark. |
| Plain numbers, texts and cells get their words from where they are used, not where they were made. | Found: `1 + other` knew a page's `m` and `other + 1` didn't. A stored or synced number is then just a number. |

### Errors
| Decision | Why |
|---|---|
| Asking for a field that isn't there is an error. | A wrong name is nearly always a mistake. |
| An error stops the run and goes into the event loop as an event. Handlers decide what happens. | Found: `if (rfi duee < 5) ["late", "on time"]` answered "on time". |
| Sprout code can raise one with `fail "…"`. | Units mismatches currently hand back a text. |
| `match` with no match and no `any`, or an odd number of items, is an error. | Library choice delegated to the reviewer. Found: one missing result silently shifted every later pair. |

### Joining
`..` adds the right side's numbered run after the left's; named fields merge and the right side wins. The profiler should watch `..`: how often, the size of each side, and cells built by joining onto themselves repeatedly.

## 2. Effects and pausing (Owner)

| Decision | Why |
|---|---|
| Everything is pausable. | Sound in the language: nothing changes, so a pause has nothing to disturb. |
| Effects are written where they happen, cell first: `rfi save`, `rfi owner notify`. The run pauses and the loop answers. No `[state : …, do : […]]`. | The `do` list is ugly, and an effect left out of it silently never happens. |
| A turn (everything the loop does for one event) is all or nothing. Effects are held until it finishes cleanly. | Keeps "one event, one transaction". |
| A wait ends the turn. The run carries on in a new turn. | A save before a three-day approval must not be held for three days. |
| After a wait, anything from the store is current. A word such as `was` gives the old copy. | Otherwise a save after the wait puts stale values back. |

| SQLite is the loop's memory and scheduler; the host is only a pump. In SQLite: the queue (rows added by triggers in the change's own transaction), "what next" as one query, time events as rows with a due time, the registry of listeners, waiting runs (code hash + log), every event pointing at its cause. A turn takes the event, runs, writes its effects and follow-up events and marks it done in one transaction. The pump wakes on a message or a timer, asks what's next, runs the turn, commits. (Owner, 04DEC2026.) | The hard parts of most apps are the database, workflow, permissions and sync; keeping the first two in one place makes the other two queries over the same tables. |

| Permissions are built later, but nothing may box them in (owner, 04DEC2026). So from the start: one door (every change to the store is an effect in a turn, the host's own code included); every turn records who, which page and its hash, the approval or grant behind it, and the causing event; effects stay inspectable until the turn ends; `requires` is parsed and stored, not yet enforced; no ambient power (pages reach SQL or JS only through declared host words). | A check can then be added at the one door later, against facts already recorded. |

| Sprout 2.0 is compiled to JavaScript, never interpreted (owner, 04DEC2026). The earlier evaluator survives only as a test referee. Slicing is one level deep: the loop may pause only between the steps of the cell it started; a step that sends a message to another cell finishes before any pause. A wait can still happen anywhere: it ends the turn and the run starts again from the top. Decided by Claude on delegation, the compiler's details: lazy `~` fields compile as delayed values; the language's depth limit stays, tail sends not counting; equality compares structure; compiled code is cached by content hash in SQLite; only `lib.sp` is rewritten (no JS ports of 1.0's words); the referee lives with the tests. | Live coding needs a fast compiler; pausing needs no saved stack when a wait reruns from the top. |

| A cell's truth is in SQLite; in memory the runtime may keep it however is fastest (typed arrays, objects, plain arrays, combinations), invisible to Sprout. Equality and the canonical text that is stored and hashed don't change with the layout. (Owner, 04DEC2026.) | Speed without changing the language; found when adding to a cell copied it every time. |

| The compiler and the profiling tools may grow to 700 KB on disk (about 200 KB to download). Only what's needed to run and edit loads at start; the rest (tier 1, the profiler) loads later or when first used. The size is checked on every publish. (Owner, 04DEC2026; the loading split is Claude's, on delegation.) | Room for real optimizing and profiling without costing start-up, the slowest thing measured on the phone. |

## 3. Proposed, not yet ruled on

- ~~**Names.** "Request", "answer", "turn".~~ Settled (owner, 04DEC2026): no new words for effects. An *effect* is a message to the world (`rfi save`, `wait [for : rfi]`), handled by the loop; the run carries on with its *result*. Step, turn and transaction are in the words section.
- **Decided by Claude on the owner's delegation ("if it has a clear best solution, do it"), 04DEC2026: yes.** Fresh reads after a wait come for free (the owner's rule), almost nothing is stored, and it survives evaluator changes; saving frames would keep stale reads. **Waking a run** by running it again from the top: effects already done are answered from the log, reads are fresh. A paused run is then stored as its code hash plus that log, with no frames. If fresh data means the run would never have reached the wait, that is an error at that line.
- **Decided by Claude on delegation: yes; on a conflict, rerun the whole run** (my earlier prototype's "rework only the dependents" waits until a measurement asks for it). **Pausing is safe without any check** for runs that read nothing, runs that write nothing, and runs whose effects only add. For the rest: pin reads by version number, check at commit with a change counter per kind, and rerun whole on a conflict. This is the same "still valid against head?" check that proposals, approvals and sync already need.
- **Decided by Claude on delegation: yes.** **A pause fuzzer.** Count chains, not milliseconds, to decide where a run may pause; force a pause at each boundary in tests and compare with the uninterrupted answer.
- **Owner, 04DEC2026: later.** Values are canonical Sprout text, hashed, with a format version in front, until the core rewrite settles what a cell is; then fixed bytes (about a day's work), switched to if large projects show store reads and writes dominating. **Values as fixed bytes, stored by hash.** The reviewer first argued against this and withdrew it. Identity is content, so canonical bytes are needed for the hash anyway; they make `=` a hash compare, give functions content identity, and make the "came out the same" cutoff in rule 17 cheap. Keep typed-array views to one place, free each turn's arena at commit, and put a layout version under the hash.
- **Decided by Claude on delegation: yes.** **Defined by the language, not JavaScript:** function equality (by content) and the recursion depth limit.

## 4. Found by running (defects in the branch today)

1. **Notebook shows wrong values after a rebinding.** `x : 1`, `x : x + 1`, `y : x * 10`; edit the first to `x : 5`; cells 2 and 3 still show 2 and 20. `check` keys cells by name and a cell excludes its own name from its inputs.
2. **`sort` goes too deep.** Sorting 2,000 numbers fails with "goes too deep" in Node. The merge recurses once per item.
3. **`each` does not run effects.** `[1, 2] each [x | print x]` prints nothing, because the result's items are never worked out. Eager fields (section 1) should fix this; confirm.
4. **A record with a `count` field breaks the library.** `[count : 40, 7, 8, 9] each …` ran 40 times. Fixed by `#count`.
5. **Quantities.** `2 m = (2 m)` is false (functions compare by identity). A quantity's `m` field makes it infinitely deep, so it cannot be shown whole, hashed or stored.
6. **`emit` and its queue in `core.js` are unused** by anything in `2/`.
7. **`step` in `worker.js` advances state, then carries out effects.** A failed save leaves state ahead of the store.
8. **No precedence fails silently.** `1 < 2 or 5 < 4` gives `false`. With no operators this cannot be a core rule; it would be an editor or formatter check on the maths names.

## 5. Not discussed with the owner (from the review; host side)

- **Authority.** A grant is checked at the start of a run, not at each effect. Approval should bind to the exact effects shown. A page that can save pages can write one with wider `requires`. A waiting run that wakes "on any machine" can be carried out twice.
- **Rule 17 at 50,000 constraints.** A query over a kind depends on every record of that kind; project finish is a fold over all of them; coalescing hides a status that flips and flips back. Recompute whole, keyed by store version, until measurements say otherwise.
- **Tabs and workers.** A second tab waits 4 seconds, then works in memory and loses its edits. A frozen leader would keep its lock; opening the file under the lock per turn, as `perf/perf-worker.js` does, avoids a leader. If the worker is killed, `state` and the event queue are lost and `tab.js` waits forever: there is no `onerror` or restart.
- **Start-up.** Boot is strictly sequential and every fetch is `no-cache`. Get a per-stage breakdown on the phone, then run SQLite init and the fetches in parallel.

## 6. Open edges the reviewer can see in section 1

- ~~A field meant to hold a function as plain data, in a model where a cell with `|` is called.~~ Settled (owner, 04DEC2026): a function runs only when sent a message; a name gives its value (the function itself); **square brackets hold, round brackets run**. To hand a function over, write `[action | checks late action]` (or the name); `(checks late)` runs it with no message, an error.
- ~~How `not` names the cell that got the message.~~ Settled: no `not`, and a method never names the whole receiver (section 1).
- ~~A cell with both `:=` changes and a final value.~~ Settled: the changes go back to the name, the line gives the final value (section 1).
