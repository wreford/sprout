# Sprout: the target design (the owner's doc of 15DEC2026)

The owner's design for the new Sprout, worked out on 14DEC2026 and 15DEC2026 and kept as a Claude Doc; this is its text,
copied here so every session can read it. The owner's ruling on how to get there (15DEC2026, path A): land these rules on
the current engine (`2/sprout/`) in batches, TaskIAP's pages as the test run of each batch, logging what breaks; the
compiler to WebAssembly after, with the interpreter as its referee. While building, do not change a rule here: log each
problem found (`docs/SPROUT-PROBLEMS.md`) and bring the list to the owner.

## How to read this
This is the target design for a new Sprout. Nothing in it is built. Existing Sprout code does not constrain it: the
owner's words were "I don't care about existing Sprout code. Blank slate." (The owner, 15DEC2026, on TaskIAP: "I want
TaskIAP to use this, so be pragmatic.")

Every statement has one of three standings:
- **Ruled**: the owner said it. Everything is ruled unless marked otherwise.
- **Chosen**: the assistant decided it, on the owner's instruction "make your own choices" (15DEC2026). Each one is
  listed with its reason under Choices, and is the owner's to reverse.
- **Carried**: taken from earlier Sprout and not discussed in these two days.

Two aims settle any tie: the rules must be extremely simple, and small beats fast.

The owner's words are cell, field, method and message. Do not write list, kind, prototype or operator.

## The language
The whole language is one thing, a cell, and one act, sending it a message.

1. **A cell is flat immutable fields.** That is the promise. Underneath, anything safe is allowed: sharing, or
   overwriting in place where nobody can see the old version.
2. **A space sends, and only sends.** Sent a name, a cell answers its own field of that name. If it has none, the cell
   it is written in is asked, and so on outward. A space never appends.
3. **There are no kinds, no prototypes and no self.** Nothing is looked up anywhere except the cell and the cells
   around it.
4. **A cell with `|` is a cell like any other.** The names before `|` are its inputs. It has fields, and its own field
   answers first: `pay total` reads the field, `pay (total)` sends the value.
5. **Records and methods are the same thing.** A field is worked out in the cell that was asked, so it follows a copy.
6. **A literal carries no machinery.** It has its fields and `#count`, nothing else. Words such as `keep` exist only
   once a library cell is joined on.
7. **Strictly left to right, one message at a time.** There is no precedence. More than one thing on either side means
   brackets.
8. **`[ ]` holds and `( )` runs.**
9. **Control structures are library.** `if` is one line, `if : [test | test]`; `true` and `false` do the picking. The
   engine may speed them up underneath.
10. **One number.** A 64-bit decimal, whole when it has no fraction. Counting starts at 1. A result that would overflow
    or quietly lose digits is an error.
11. **A paused run is an ordinary cell.** It can be held, compared and stored.
12. **No reading rules about a word in a special position, and no dialects.** One way to read, everywhere.

```
crew : ["Ann", "Bo", "Cy"]
crew 2              -- "Bo"
crew #count         -- 3

total : (hours * rate)
late ["overdue", "fine"]
```

## Building and changing cells
Three marks build everything, and each has one job.
- **`:` names.** One name before it, one message after it. A second `:` on a name the cell already has is an error.
- **`:=` rebinds.** The name holds the new thing from then on. It is an error if the name is not there. That check is
  written inside `:=`, in the library; it is not a rule of the core.
- **`..` joins.** It gives a new cell: the left side's fields with the right side's added. It always pours the right
  side in.
- **Brackets keep a thing whole.** `rfis .. [rfi-b]` adds one RFI. `rfis .. rfi-b` pours that RFI's fields into `rfis`.

A bracket with commas is the same joins written short: `[x, y, z]` is `[x] .. [y] .. [z]`. A line with no name gets the
next number as its name, so `["Ann", "Bo"]` is `[1 : "Ann", 2 : "Bo"]`.

```
crew : ["Ann"]
crew := crew .. ["Bo", "Cy"]

rfis := rfis .. [rfi-b]

[rfi-a status] := "Closed"
```

A change to something inside a cell names the place in square brackets on the left (chosen). Square brackets already
mean held, so `[rfi-a status]` is the place and not the value in it.

Nothing is ever replaced in the promise. An old version of a cell never changes, and anything holding it keeps it. A
change never leaks out of the cell it is written in.

## Machinery and libraries
A library offers two things, both plain cells: a cell of fields to join on, and a cell with `|` to send things to. A
library can never add a word to every cell, because there is nowhere to add it.

**Machinery is joined on, where you can see it.**
```
crew : ["Ann", "Bo", "Cy"]
crew keep [...]               -- error: no such field

crew : ["Ann", "Bo", "Cy"] .. list-able
crew keep [...]               -- works
```

Library words are written with plain names and need no receiver. A nested cell such as `[test | each ...]` has no `each`
of its own, so the bare word passes outward and finds the cell the library was joined onto.

**Everything is saved, latest only.** There is no save word and no scratch category. A page's own state is a record like
any other. History and sharing are asked for where a cell is made:
```
rfis : [] .. list-able .. log-able .. share-able
```
`log-able` and `share-able` are settings, not behaviour (chosen): plain fields the loop reads when a turn commits. A cell
joined with `log-able` keeps its old versions, and `past` answers them.

**There is no import.** A library is a cell, so it is reached by its name, or it is already in reach because of where
the page is written (chosen):
```
math sqrt 16

math .. [
  area : (width * height)
]
```

**The standard library is Sprout source.** It can be read and changed like any library, but it is settled before a
program runs.

## The low-level layer
Sprout compiles itself, so it needs a way to touch raw memory. That way is deliberately ugly.
- **`{{ }}` is round brackets with the low-level words in reach.** It runs now, like `( )`. Outside it, those words are
  not names at all.
- **Only the core library may contain it.** The compiler refuses a page that has one.
- **Anything with `{{ }}` inside is never treated as pure.** No memo, no running it early, no reordering.
- **The build prints how many there are.** A search for `{{` finds every place the promise could be broken.

The low-level words follow Sprout's shape, not WebAssembly's spelling. Each one means exactly one instruction, sent the
Sprout way: a value, a word, maybe a message. Which word is which instruction is a table in the compiler, so adding one
is adding a line.
```
mixed : ((hash xor byte) times 16777619)

peek : [address | {{ address load-byte }}]
```
- **Whole-number words are safe and usable anywhere.** `xor`, the shifts, `mod` and the like take the one number and
  insist it is whole. Sent `2.5`, they are an error.
- **Touching memory and calling into C exist only inside `{{ }}`.**

Where it makes sense, Sprout is shaped like WebAssembly and not like JavaScript:
- A cell is a block of bytes: a small header, then one 8-byte slot per field at a fixed offset.
- Every slot holds a number or the address of a cell or a text.
- Text is UTF-8 bytes in the same memory, handed to JavaScript only to be drawn.
- A cell with `|` is a plain function plus the values it captured.
- `=` compares bytes, or two hashes.
- An error or a pause is a value handed back, not something thrown through a stack.
- Recursion is the loop. Tail calls are real, so there is no depth limit.

## The machine
Three layers, each doing only what it is best at, sharing one WebAssembly memory.

| Layer | Holds | Written in |
|---|---|---|
| Screen | drawing, the doorbell for events and timers, reading and writing the file | JavaScript, a few dozen lines |
| Store | SQLite | C, prebuilt |
| Everything else | compiler, runtime, loop, library, apps | Sprout |

**The turn.** One event in, one all-or-nothing step. The turn is four things at once: the transaction, the collection,
the index update, and the unit of binding. Code is fixed inside a turn; anything can change between turns, the standard
library included.

**Memory.** There is no garbage collector; the loop does that job.
- New cells are made in a staging block.
- At commit, the cells that something kept still points to are copied into the store. In that one pass each gets its
  final bytes, its hash and its index entries.
- Everything else in the block is dropped.
- Writes are held until commit, so a pointer into the store stays good for the whole turn.
- Between turns the store's tree is the only memory. Nothing is loaded into a second copy.

**The store.** SQLite stays whole for now (owner, 15DEC2026). The later aim is to keep only its bottom three layers, the
B-tree, the page manager and the log, and call the B-tree directly. Sprout decides a cell's bytes; SQLite decides pages.
Before any layer is cut, write crash tests of our own against the layers being kept: kill it mid-write and fail its disk
calls, thousands of times.

**The compiler.** Written in Sprout, it emits WebAssembly directly and ships with the program. There is no interpreter.
- An edit recompiles only the cells whose hash changed.
- A hot cell is compiled a second time, knowing the shapes it actually saw.
- A counter on each cell is always on. The full profile is switched on when someone is looking.
- Nothing gets a fast path unless the profile shows it is hot.

**Size.** A guess, not a measurement: 20 to 40 KB zipped for all of the Sprout, compiler included. SQLite whole adds
about 350 KB zipped; cut to its bottom layers, about 40.

## Choices
These were open when the owner said "make your own choices". Each is the assistant's, with its reason, and each is the
owner's to reverse.
- **Effects are a pause.** An effect word stops the run and hands a request to whoever ran it, who answers or does not.
  `wait`, `ask`, `fail` and `try` are library on that one ability. The owner said "maybe"; it is chosen because it is one
  mechanism where there were five.
- **`list-able` holds eight words:** `each`, `keep`, `fold`, `sort`, `first`, `last`, `has`, `is-empty`. The smallest
  set that covers a sweep over items. Add a word only when a real page needs it.
- **`1` and `[1]` are different.** Brackets always wrap, and a one-item cell does not pass messages through to its item.
  The owner said "same thing" on 14DEC2026, while `:` still appended; that was the only reason it was needed.
- **`@` is left out.** With no machinery in a literal, nothing needs it. If the core library turns out to, it means the
  cell the line is written in, which is the owner's meaning, and it lives only inside `{{ }}`.
- **A place is named in square brackets on the left,** as in `[rfi-a status] := "Closed"`. One thing on each side of the
  mark, and square brackets already hold.
- **In a join, a name on both sides is answered by the right side.** The left one is still underneath if history is
  kept. A change to a known field should be written with `:=`, which catches a misspelled name.
- **A `:` line with more than one message after it is an error that shows the brackets.** `total : hours * rate` would
  otherwise name `total` as `hours` and say nothing.
- **Every named field of a stored cell is indexed.** Numbered items are not. Nobody asks for an index and there is no
  planner. Search inside text is a library for later.
- **Cells are stored as fixed bytes from the start.** Reading the store in place needs it. The owner had marked this
  "later" on 04DEC2026.
- **Code changes take effect between turns, never during one.** A paused run stays pinned to the code it started on.
- **The first build uses the official SQLite with its browser file layer,** unchanged.
- **The graphics processor is not in the first build.**

## Carried over, and left out
**Carried from earlier Sprout, not discussed in these two days.** Treat each as standing until the owner says otherwise.
- Several input names unpack one cell, by name or position. A missing input with no default is an error.
- `~` marks a held input.
- `!` runs a held cell.
- A text is `"...{name}..."`.
- `--` starts a comment.
- Names are kebab-case whole words: `durations`, never `ds`.
- Asking a cell for a field it does not have is an error. `fail` stops a run.

**Not in this design.** The repo still has all of these. Do not bring any of them across.
- kinds, prototypes, and genes joined onto a kind per scope
- `self`, `left`, `cell`, `number` or any other receiver word, and any implied self
- the "method" category, and a change travelling back to the name it came through
- `:` wrapping everything to its right up to the next comma
- "a cell with `|` has no fields"
- "after a word still waiting, a name in reach is its value"
- a `save` word, and a scratch category of state
- a garbage collector
- two kinds of number

**Tried in these two days and dropped.**
- `:` as append, and with it a named cell staying whole while a bare one pours in
- the name as the first item of a cell
- the name fused to the colon, `status:`
- a line that starts with `..` or `@` being read differently from any other line

## Risks and build order
The risks are in the joins between the parts. Every part has been proven somewhere else.
- **A forgotten bracket in a join is quiet.** `rfis .. rfi-b` merges one RFI's fields into the list where
  `rfis .. [rfi-b]` was meant. Nothing errors. The owner has heard this and accepts it.
- **What a word means depends on the data's shape.** `rfi total` is a field if the RFI has one called `total`, and
  otherwise the page's own `total` being sent. The editor should say so when a name is both.
- **Typos are caught only by `:=` and by the second-`:` error.** A misspelled name inside a join becomes a new field.
- **A memory bug is the nasty kind.** A cell that outlives its staging block is a pointer into freed memory. Every such
  bug is inside a `{{ }}`.
- **Scope.** A compiler, a second compile for hot cells, crash tests and a maths library are a lot for one person. Build
  the smallest slice first and keep it working every day.

Build in this order, smallest slice first:
1. A throwaway compiler in JavaScript: the reader and the twelve rules under The language, straight to WebAssembly. One
   tiny program per rule as its test.
2. A cell's bytes and the staging block. A turn that commits into the official SQLite.
3. Crash tests: kill it mid-write and fail its disk calls, thousands of times, and check it always comes back.
4. The core library in Sprout: control structures, `list-able`, text, and the maths WebAssembly does not have.
5. The compiler written in Sprout, compiling itself. The JavaScript one stays as the referee.
6. The counter on each cell, and the second compile for hot cells.
7. Later: cut SQLite to its bottom three layers, search inside text, the graphics processor.

While building, do not change a rule in this document. Log each problem found, and bring the list to the owner.
