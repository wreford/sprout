# Numbered fields and kinds: a proposal for the owner (06DEC2026)

Two linked ideas, both the assistant's; the owner asked for them to be written up and judged on real code, the way
the `:=` finding was (zero uses in the real Sprout, so the rule was changed). Nothing in the repo was changed for this.
Standings as in `REVIEW-SPROUT-2.md`: **Owner** (he said it), **Proposed** (the assistant's, not ruled on), **Found**
(seen by running the code).

- **A. All fields numbered.** Every field has a place; a name is an optional label on a place. A cell is "a list of
  steps" in written order (the owner, 04DEC2026). `x 3` reads place 3, `x status` the labelled one, `!` the last.
- **B. Kinds made of traits.** A record of a known kind (`rfis`, `punch`, `changes`…) is laid out in its kind's field
  order when read, and its behaviour (`r is-late today`, `r ball`) lives once per kind, put together from small traits
  (`dated`, `ball-in-court`, `linked`, `revised`), flattened to one table when the library loads.

## How it was judged

- **Read:** the ten apps (1,615 lines), `editor.sp` (218), `view.sp` (66), `lib.sp`, `ext.sp`, `batteries.sp` (514):
  2,413 lines. `compile.js` (`Fields`: numbered fields in an array, named ones in a Map), `core.js` (one Map, written
  order), `read.js`, `loop.js` (`fromRecord`, `toRecord`), `worker.js`, `wasm.js`, `workspace/apps.js`.
- **Walked:** every cell written in those files, through the reader (`read.js`): 5,731 cells.
- **Run:** a copy of the referee (`core.js`) with a probe that notes, at the writer's line, every place where A would
  give a different answer from today: a number sent to a cell, `#count`, `!`, and `=` (equal by name but not by place).
  The whole suite ran with it (`node 2/sprout/tests.js`: all 269 passed, every app's tests included).
- **Measured:** memory and read speed of 50,000 RFI-shaped records (18 fields), held as today and in a fixed layout
  per kind (Node 22 on the cloud machine; not a phone).

## What the real code says first

1. **No real code reads a labelled cell by number, except the view tree.** Found: in the whole suite, the only real
   steps where a number would pick a different field under A are 11 tests in 8 apps that read a page's view by place,
   such as `(draw (start .. [items : examples])) 1 2 text = "4 open"` (`punch.sp:126`). Everything else read by number
   is a cell of numbered fields only (records in a cell, pairs, tuples).
2. **Labels and unlabelled values sit in one cell in one place only: views.** Of the 5,731 cells written, 1,832 hold only
   unlabelled values, 995 only labels, and one data cell mixes the two (`frame : [on v | [tag : "frame", on : on, v]]`,
   `view.sp:18`). The mixing is made by `..`: every view word starts `[tag : …]` (20 in `view.sp`), a container
   adds its kids after it (`[tag : "column"] .. kids`), then `.. [class : …]` (57) and `.. [active : …]` (20) in the apps and the editor. The other 319 cells that
   mix are bodies and round brackets, where only the last value counts.
3. **Records arrive in any order.** `fromRecord` (`loop.js:41`) parses 1.0's JSON in whatever order its keys come, then
   adds each field CORE lists but the record lacks at the end; `toRecord` drops empty fields when saving. So two versions
   of one RFI can hold the same fields in different orders. The apps' own examples are written in yet another order
   (`rfi.sp`: id, project, title…; CORE's: id, title, project…).
4. **Fields come out by name, not in CORE's order.** `[id : "rfi-002", court : …, status : …, to : …] fields` gives
   `["court", "id", "status", "to"]` today (run). PULSE keeps `core-order` (`pulse.sp:133`, "the order CORE lists a
   kind's fields in (a record's fields come by name)") to undo it, and the RFI history says "Ball in court …; Status …;
   To …" (`rfi.sp:239`) because that is alphabetical.
5. **Kinds already half exist.** `#kind` is used twice: a quantity (`ext.sp:7`) and a calendar (`batteries.sp:50`),
   and each value carries its kind's words in itself (every quantity holds its own `*`, `+`, `~m`, `~cm`, `~mm`).
   CORE's 31 record kinds and their fields live in JavaScript (`workspace/apps.js`; `FIELDS` in `worker.js:38`).
   Behaviour by kind is spread out:
   - `is-late [r, today]`: one definition (`batteries.sp:4`), 24 calls.
   - `ball`: three different definitions (rfi, punch, submittals), 24 uses.
   - `rank`: 4 definitions; `in-order`: 4 near-identical copies.
   - `holds-work` and `needed-by` (`batteries.sp:230`, `:244`) are a `kind match […]` over a kind's name passed as text.
   - PULSE guesses a record's kind from its id (`kind-of`, `pulse.sp:32`).
   - `kind` is already a field in CORE's data (changes and meetings: `kind : "Potential change"`) and on every page
     (`kind : "app"`), so a kind's marker can't be a field called `kind`. It has to be the note `#kind`.
6. **Memory.** An RFI held as today takes about 1,665 bytes; laid out by its kind (the field names once per kind, the
   values in a plain array) about 240 (section "Memory and speed").

---

## A. All fields numbered

### The rules (Proposed)
1. Every field has a place, in written order. A name is a label on a place: `[id : "rfi-002", "x"]` has two fields,
   `id` at 1 and `"x"` at 2. Today `"x"` is field 1 and `id` has no place.
2. `x 2` reads place 2; `x id` reads the labelled field. A number before `:` labels the next place and nothing else
   (`[1 : "a"]` is `["a"]`; `[1 : "x", 3 : "z"]` is an error). There are no gaps.
3. `#` notes are data about a cell and never numbered (the owner: `#` marks data about a cell). They stay in `=` and
   the hash, as ruled (owner, 04DEC2026), as a set with no place.
4. `#count`, `count`, `each`, `keep`, `fold`, `pairs` see every field that isn't a note, in order.
5. `..` adds the right side's fields after the left's; a label the left already has is replaced where it stands (as
   `r .. [status : "Closed"]` keeps `status` where it was).
6. `!` gives the last step's value; for a cell of data, its last field. So `( … )` is `[ … ]!` with no extra rule, and
   `(a : 1)` gives 1. A `:=` step makes no field (it changes one), so `!` must mean "last step", not "last field", for
   `(x a := 1)` to give the new `x` as the 06DEC2026 ruling says.
7. Canonical text and `=` follow the places: `[a : 1, b : 2] = [b : 2, a : 1]` becomes false (today true).

### What changes
| Where | Change | Size |
|---|---|---|
| Rules | `#count` from "1 to the first gap" to "every field but notes"; `=` by place; `!` as last step | the owner's |
| Compiler (`compile.js`) | `Fields`: one array in written order, labels as a map from name to place, notes apart; `get`, `set`, `copy`, `..`, `show`, `same`, `pairs`, `toJS`, `fromJS` | about 60 lines |
| Referee (`core.js`) | Its one Map already keeps written order (the probe used it): `count`, picking by place, `show`, `same`, `pairs` | about 25 lines |
| `wasm.js` | Its records check (`f.m`, `f.n`, lines 246–269) reads the new layout | about 20 lines |
| Library | `#count-word`, `fields`, `get`, `has` notes; no word changes its definition | notes only |
| Views | Container views must stop mixing attributes with kids (see "Breaks") | 20 + 77 sites, `tab.js` |
| Store | Canonical text in written order is a new format (`sprout-value 2`): every stored canonical text and hash changes once; waiting runs' logs compare effects by that text, so waits must be drained first | small code, a careful switch |
| Editor | The notebook already treats a page as cells in order (NOTES 31): no change; completion lists fields in order | none |
| Tests | The core programs about gaps (`[1 : "x", 3 : "z"] #count`, `[2 : "b", "a"]`); 11 view tests; the history sentence order | about 20 steps |

### Where it improves the real code
- **A tuple can gain labels without breaking its readers.** The schedule's links are 4-tuples read by place, the most
  error-prone Sprout in ring 3 (`batteries.sp:72`):
  ```
  before:  each [l | [place get (l 1), i, l 2, lag-of [a, l 1]]]          then  l 1, l 2, l 3, l 4 everywhere
  after:   each [l | [from : place get (l 1), to : i, kind : l 2, lag : lag-of [a, l 1]]]
           old readers (l 1) keep working; new ones write l from, l lag; moved over one at a time
  ```
  The same for a meeting's items as CORE keeps them (`["Info", text, who]`, read as `"{i 1}: {i 2}"`,
  `minutes.sp:104`), `[id, 1]` pairs, `per 1 at`, `me 1`.
- **Fields come in the order written.** `fields` and `pairs` stop sorting by name: PULSE's `core-order` and `full-set`
  (`pulse.sp:133–134`) go, and a record's history reads in the order its fields are written.
- **Round brackets fall out of `!`.** `( … )` is `[ … ]!` and gives its last step's value, binds included; no special
  case in the compiler for round brackets that end in `:`.
- **One layout in memory.** One array per cell instead of an array plus a Map (see "Memory and speed").
- **The owner's model holds everywhere.** A page, a body and a record are the same thing: steps in order, some labelled.

### Where it breaks or gets worse
- **A cell carrying a label gets counted with it.** `[name : "crews", 4, 5] count` is 3 under A (2 today), and
  `[name : "crews", 4, 5] 1` is `"crews"`. In the real code this is exactly the view tree:
  - `controls` (`view.sp`) runs `v count times [i | controls (v i)]` over a view cell; under A it reaches the tag text
    `"column"` and stops (`"column"` has no field get). PULSE drives every app through it (`pulse.sp:75`).
  - 11 tests read views by place: `(draw …) 1 2 text` in `change-orders.sp:134–135`, `daily.sp:179`,
    `minutes.sp:150`, `path.sp:172`, `punch.sp:126`, `rfi.sp:235`, `rfi.sp:249`, `submittals.sp:159`,
    `toolbox-talks.sp:89–90`. Under A each needs 1 added to the first number (`(draw …) 2 2 text`), and again whenever
    a view gains a label in front.
  - The fix that keeps kids numbered: a view's `tag`, `class` and `active` become notes (`[#tag : "column"] .. kids`,
    `.. [#class : "quiet"]`), since they are data about the cell, how it is shown. 20 + 57 + 20 mechanical edits, and
    `tab.js` reads `#tag`. The other fix, kids in a `kids` field, makes every test and `controls` longer.
- **Notes at the top of a cell of values.** `editor.sp:189` puts `#here-be-dragons : "…"` among a column's kids. Under
  rule 3 it has no place, so nothing moves. Without rule 3 it would become a kid. Rule 3 is not optional.
- **`rfi 3` on a record is fragile.** Under A, `r 3` on an RFI is its `project`. When CORE adds a field before it, every
  `r 3` silently reads another field. No real code does this today (found: zero), but nothing would stop it. The
  checker must (below), and B's layout makes the place depend on the kind, not on the JSON.
- **Equality of two kindless cells written in two orders.** `[a : 1, b : 2] = [b : 2, a : 1]` turns false. The probe
  found no step in the suite where this changed an answer, but state cells built in two ways (`start .. [x : 1]` against
  a literal) could. Equality by place is what makes canonical bytes simple; equality by name is what people expect of
  a record.
- **JSON from 1.0's store in any order.** Without B, the same RFI read twice can hold its fields in two orders
  (finding 3), so `=` by place says two equal versions differ, and the "came out the same" cutoff (rule 17) misses.
  A is not safe for records without B.
- **Every stored canonical text changes once** (named fields sorted today, written order under A).

### What the checker must catch (A)
1. A number read on a record of a known kind (`r 3`): "r 3 is the RFI's project; write r project (a kind's places move
   when CORE adds a field)".
2. A number before `:` that isn't the next place (`[1 : "x", 3 : "z"]`): an error when the page loads.
3. `count`, `each`, `keep`, `fold`, `!` or a number sent to a cell written with both labels and unlabelled values: a
   warning naming the labels that count.
4. A test whose `=` fails on two cells with the same labels and values in a different order: the failing-test message
   (improvement 8) says "equal by name, not by place".

### Cost (A)
About 3 days: compiler, referee and `wasm.js` (2 days with the random tests holding them together), the views moved to
notes (half a day), canonical text version 2 and the switch (half a day). The risk is in the switch, not the code.

---

## B. Kinds made of traits

### The design (Proposed; the owner hasn't ruled)
1. **Records are plain data.** A record read from the store carries its kind as a note: `#kind : "rfis"` (the note
   `#kind` already marks quantities and calendars). It carries no code.
2. **A kind is data in one page.** Its fields in order, each with a default, and its words:
   ```
   rfis : kind [
     fields : [id : "", title : "", project : "", question : "", answer : "", discipline : "", raised : "", to : "",
               on : "", due : "", status : "Draft", court : "Contractor", cost : "TBD", days : 0, links : "",
               expected : "", answerHours : "", answerCost : ""]
     traits : [dated, linked, ball-in-court]
     ~ball : court match ["Contractor", "us", "Designer", if (to = "") ["the designer", to], "Owner", "the owner", any, ""]
     ~rank : status match ["Open", 1, "Draft", 2, "Answered", 3, any, 4]
   ]
   dated : [
     #ends : "the statuses that end a record (CORE's late rule)"
     ends : ["Closed", "Done", "Answered", "Validated", "Approved", "Approved as noted", "Rejected", "Resolved", "Issued", "Met"]
     is-late : [today | due != "" and (due < today) and (ends keep [e | e = status] count = 0)]
   ]
   ```
3. **Laid out on read.** `"rfis" records` gives each RFI in its kind's field order, whatever the JSON's order, missing
   fields filled with the default (today's `fromRecord` already fills them with `""`, at the end).
4. **Behaviour once per kind.** A kind's words are flattened at load: its traits' words, then its own (a kind's own
   word wins over a trait's). Two traits giving the same word, with no word of the kind's own, is an error at load.
5. **Lookup:** own field, then the kind's word, then a name in scope (today: own field, then the literal kind's word,
   then a name). A word is found where the record is used, as numbers' words are (owner, decision on plain values):
   a stored or synced record is just data with a `#kind` note.
6. **A method sees the record's fields as names**, as ruled; never the record whole.
7. **`rfis new [title : "…", due : "…"]`** makes one: every field in the kind's order, the defaults filled in, a label
   the kind doesn't have an error.

### What changes
| Where | Change | Size |
|---|---|---|
| Rules | The lookup gains a step (a record's kind's words); `#kind` read by the core | the owner's |
| Compiler and referee | The lookup step (a kind table by name, from where the record is used) | about 15 lines each |
| Loader (`rings.js`) | Flatten traits into each kind once; the conflict and field checks | about 40 lines |
| Host (`loop.js`) | `fromRecord` lays out by the kind and adds `#kind`; `toRecord` drops it (1.0's JSON unchanged) | about 5 lines |
| Library | A kinds page (ring 3): CORE's 31 kinds' fields and defaults; `dated`, `linked`, `ball-in-court`, `revised`; `new` | about 120 lines, mostly fields |
| Apps | Calls move from `is-late [r, t]` to `r is-late t`; per-app `ball`, `rank`, `in-order` go to the kinds | 24 + 24 + 20 sites |
| Editor | Completion shows a record's kind words beside its fields (`worker.js:177` lists fields only) | small |
| Store | None: JSON stays 1.0's. `#kind` comes from the table the record is read from | none |

### Where it improves the real code
```
before (rfi.sp:30, punch.sp:39, submittals.sp:31: three different ball words, each local to its app)
  ball : [r | r court match ["Contractor", "us", "Designer", if (r to = "") ["the designer", r to], …]]
  ball-chip (ball r)
after
  ball-chip (r ball)                       the kind's word; PULSE and CORE's views get the same answer

before (24 calls)                           after
  late : is-late [r, s today]                late : r is-late (s today)

before (batteries.sp:230, a kind's name passed as text, 13 lines of kind match)
  holds-work [k, r]   with  kind match ["rfis", has-any ["Open", "Draft"], "submittals", s != "Approved", …]
after
  r holds-work                              each kind says what holds work, beside its fields

before (rfi.sp:44: 15 fields written, 6 of them only the defaults)
  r : [id : "rfi" next-id (…), project : project-for (s view), title : d title, question : d question, answer : "",
       raised : s who, to : "", on : s today, due : d due, status : "Draft", court : "Contractor", discipline : "",
       cost : "TBD", days : 0, links : ""]
after
  r : rfis new [id : "rfi" next-id (…), project : project-for (s view), title : d title, question : d question,
               raised : s who, on : s today, due : d due]
```
- `rank` and `in-order` (4 copies each) become `rfis sort-by [rank, [r | r due]]` with `rank` the kind's.
- A typo in a new record (`duee : …`) is caught by `new`; today a copy with `..` takes any label silently.
- PULSE's `kind-of` (guessing the kind from an id) isn't needed for a record in hand: it says its kind.
- A quantity no longer carries its own `*`, `+`, `~m`, `~cm`, `~mm`: `[#kind : "quantity", amount : 2, power : 1]` is
  small and finite, and its words are the kind's, found where it is used.
- The fields of every kind, as data in Sprout, are what `SPROUT-IMPROVEMENTS.md` asked for (proposals for models,
  number 2: "a model guessing an RFI's fields guesses wrong").

### Where it breaks or gets worse
- **A record without `#kind` has no kind words.** The 81 example records in the apps' tests are written as literals;
  each becomes `rfis new […]` (or gains `#kind`). Until it does, `r ball` stops with "r has no field ball".
- **`#kind` counts in `=`** (notes are in `=`, as ruled). A record read from the store and a literal written without
  `#kind` are not equal. Tests comparing records must make them with `new`.
- **A record's own field still wins.** A 1.0 record carrying a field that a kind names as a word (a field `ball`)
  hides the word. The load check catches it for the kind's listed fields; it can't for extra JSON fields 2.0 doesn't
  list (`fromRecord` keeps them).
- **Not every rule is a record's.** `ball` for submittals needs the state (organizations' names, `submittals.sp:31`),
  `held` and `in-view` take a cell of records: these stay as words with inputs.
- **A second place to look.** A reader seeing `r ball` must know it comes from the kind. The editor's completion and
  the error ("ball is a word of rfis, from the kind ball-in-court") have to say so.
- **One more idea in the language** (kinds and traits), where the owner wants fewer.

### What the checker must catch (B)
1. At load: two traits giving one word to a kind, with no word of the kind's own: "rfis gets ball from both
   ball-in-court and handover: give rfis its own ball, or drop one".
2. At load: a kind's field named like one of its words.
3. At load: a trait word using a field the kind lacks (`dated` needs `due` and `status`).
4. `rfis new` with a label the kind doesn't have, with "did you mean".
5. A kind word sent to a record with no `#kind`, saying how to give it one.

### Cost (B)
In stages, each worth having alone:
1. Fields and defaults as a Sprout kinds page, `#kind` on read, `new`: 1 day.
2. Words per kind and the lookup step, both engines: 1 day.
3. Traits flattened at load, the checks: 1 day.
4. The apps moved over (`is-late`, `ball`, `rank`, `holds-work`, `needed-by`, the examples): 1 day.

---

## How they make each other safe
- **B makes A safe for records.** A gives places meaning; B makes a record's places the same every time it's read
  (its kind's order, not the JSON's), so `=` by place holds between two versions of an RFI and the "came out the same"
  cutoff works.
- **B's checker contains A's fragility.** On a record of a known kind, a number read is flagged and the name offered;
  numbers stay for tuples and cells of values, where they are the meaning.
- **A's note rule keeps B out of the places.** `#kind` is a note, so it never takes a place; kind words aren't fields,
  so they never take one either.
- **B works without A**, under today's rules: kinds, words and `new` need no places. A without B is unsafe for records.

## Memory and speed
Measured (Node 22, the cloud machine; a phone will differ): 50,000 RFI-shaped records of 18 fields.

| Layout | Bytes per record | 50,000 records | 2 million reads of `days` |
|---|---|---|---|
| Today (`Fields`: a Map entry and a holder per named field) | 1,665 | 83 MB | 35 ms (by name) |
| Kind layout, a holder per field | 816 | 41 MB | |
| Kind layout, bare values (names once per kind) | 240 | 12 MB | 10 ms (place known) |
| One typed column per number field | 8 per number | | 6 ms |

- The owner has already allowed any layout in memory that Sprout can't see (review, section 2). So the compiler could
  intern layouts without A or B. B is what makes it sure and simple: one check per kind instead of one per record
  (`wasm.js` today checks every record of a cell has the same named fields before it takes the numbers strategy).
- **Values as fixed bytes** (owner: later, when store reads dominate) become nearly free with B: a record is its kind's
  number and its values in the kind's order, no names, so it hashes the same whatever order the JSON had. A by itself
  adds the visible side: the bytes' order is the order a person reads.
- Improvement 11 in `SPROUT-IMPROVEMENTS.md` (records of numbers as columns) falls out of B: a cell of one kind's records is its columns.

## Recommendation
**B: yes, in its four stages, starting with the kinds' fields as data.** It removes real repetition (three `ball`
words, four `rank` and `in-order` copies, two `kind match` switches, PULSE's kind guess), catches typos in new
records, puts CORE's 31 kinds in Sprout where models and people can read them, and gives the fixed layout that memory,
speed and values as bytes want. It needs no change to what a place means.

**A: not now as a whole.** On the real code its visible wins are small (labelled tuples read both ways, fields in
written order, `!` and round brackets as one rule), and the only real code that reads a labelled cell by number, the
view tree, is exactly what it breaks. Take its one cheap piece now: `fields` and `pairs` in written order (not by
name), which removes `core-order` and changes no equality or hash. Decide the rest once B is in and views have moved
their tag, class and active to notes, with the probe run again.

## Questions for the owner
1. Do records get kinds (B), starting with each kind's fields and defaults as data, `#kind` on every record read, and `rfis new`?
2. Where does a kind's field list live: one Sprout kinds page that `workspace/apps.js` and the host read, or generated from `apps.js`?
3. Are kinds made of small traits flattened at load (a conflict an error), or does each kind write its own words, traits only when a second kind needs one?
4. Inside a kind's word, are the kind's other words names too (`ball` using `is-late`), or only the record's fields?
5. Should `fields` and `pairs` give fields in written order rather than by name (the cheap piece of A)?
6. Every field numbered (A): yes now, after B and the views, or no?
7. If A: do a view's `tag`, `class` and `active` become `#` notes (kids keep their numbers), or do kids move into a `kids` field?
8. If A: does `=` on two cells without a kind compare by place (written order matters) or by name?
9. If A: does `!` give the last step's value (so `(x a := 1)` gives the new `x`), or the last field?
10. If A: must a number before `:` be the next place (`[1 : "x", 3 : "z"]` an error, no gaps)?
11. Does canonical text move to written order (every stored text and hash changes once) with A, or wait for values as bytes?
