# What Bloom taught about Sprout (10DEC2026, running list)

Human first, language models second. Each entry: what I wrote, what I wish I could have written.

## Long or unclear to write
1. **A page can't look up its own names by text.** To get a gene by name I wrote `gene : [name | cell get name]` and got
   "unknown name cell". I had to repeat every gene in a cell: `pool : [forages : forages, hunts : hunts, …]`, then
   `gene : [name | pool get name]`. Wish: `page get name` (the file's own cell, read-only).
2. **No way to try something and keep its error.** A clash is Sprout's own join error (`mouth is in both: …`), which is
   the rule of the game, but a page can't ask "would this join fail, and why?" The host catches it. The rival's genes
   therefore can't drop a clashing gene in Sprout; the host does. Wish: `try [ … ]` giving `[ok : value]` or
   `[error : "…"]`, with no effects allowed inside.
3. **Negating a held step.** `flees-pull : [e | 0 - (e t * (1 - (e d)) * 2.4)]`. Wish: `negate` (or a leading `-` on a
   bracket). Small, but it hides the meaning.
4. **The error text carries the file and line** (`genes.sp line 62: mouth is in both …`). To show the rule to a player
   I strip the prefix in JavaScript. The `msg` field exists on the error; fine for hosts, worth documenting.
5. **`wait` is an effect word**, so a gene can't write `wait [for : food in-reach]` in a cell (it is refused as a held
   effect, correctly). The life programs are data instead: `[wait : "food-in-reach", do : "eat"]`, run by the host.
   See the report's proposal on waiting with a pattern.
6. **No trigonometry** (known): steering is done with direction components along each axis, the brain run once per
   axis. Fine, and it keeps the brain in the WebAssembly subset.

7. **Scaling every number in a cell.** A gene at a dose (duplicated, or tuned by a mutation) scales its numbers and
   leaves its texts. With no way to ask a value's kind, I added `scaled` to four kinds (number, text, boolean, cell) in
   the page, then wrote `dosed : [g k | g pairs each [p | [p 1, p 2 scaled k]] from-pairs]`. It reads well once there,
   but it took five definitions. Wish: `cell map-values [v | …]` in the library, and `v kind` (gives "number", "text"…).
8. **Mapping a cell's values keeps its names only through pairs.** `g pairs each [p | [p 1, …]] from-pairs` is the
   only way; `p 1` and `p 2` hide what they are. Wish: `g each-field [name value | …]`.
9. **A list of names written twice.** `genes : ["forages", …]` and `pool : [forages : forages, …]` for 77 genes; both
   generated. Same wish as 1.
10. **A trial with no effects.** To check a gene a model wrote, the host runs it with an effect handler that throws.
    Wish: a documented `C.exec(d, up, { pure: true })` (or a Sprout word) meaning "refuse any effect, say which".

## Writing three genes with the template (11DEC2026)
I wrote ambushes, wanders and hungry-schooler in the Code tab's template, then moved them into genes.sp.
11. **A gene's strengths sit in a cell named after the gene, inside the gene:** `ambushes : [ambushes : [family : "steady", lure : -0.5]]`.
    It is how two genes avoid clashing on `lure`, but it reads as a stutter. Wish: a way to say "these fields belong to
    this gene" without repeating its name, or joins that add numbers (a `+..` that sums a field both sides have).
12. **An unclosed bracket says only "this ] matches nothing"**, with no line and no word about the `(` left open
    (`e f * (0.5 + (e k * 0.2)]`). Wish: "the ( on line 3 at e f * ( is never closed".
13. **`if` gives a choice, not a guard:** `if (e d < 0.3) [e t * 3, 0]` is fine, but the second value has to be written
    even when it is nothing; `when (e d < 0.3) [e t * 3]` giving 0 or none would read better in pulls.
14. **The pull sees one axis at a time** and no counts (how many kin are near). A herding gene that eats more in a
    crowd can't be written; the host would have to add a field. Not a language problem, a page-design one.
15. **Examples are escaped strings inside notes** (`Example: gene \"wanders\" wanders cost gives 0.05`): every quote
    doubled with a backslash. Wish: an example field that isn't a string, or notes in another quote form.

## Core-language traps (from the coordinator, confirmed in spirit)
- `a < f [x]` compares a with the word f; the right side needs brackets: `a < (f [x])`.
- In `s .. [c := c]` the right-hand c reads s's own field, not the outer name.
- Strictly left to right: `e t * (1.4 - (e n)) * 1.6` reads right; `e t * 1.4 - e n` would not do what a reader expects.

## Library words added
None in the rings yet (the library is being changed by another agent today). Bloom's words (`splice`, `life`, `counter`, `rival`, the genes) live in `2/lab/bloom/genes.sp`.

## Proposed for the core (not made: the owner's call)
- **Waiting with a pattern.** Today Bloom's lives are data (`[wait : "food-in-reach", do : "eat"]`) that the host runs,
  with an index from each pattern to who waits for it, so nothing is polled. As language it would read
  `life : [me | loop [wait [for : food in-reach] then [me eat], wait [for : mate] then [me breed]]]`: a `wait` that
  takes a pattern (a cell of fields to match), several at once (the first to come wins), the host keeping the index.
  It needs the reader to allow `wait` in a run that is a creature's life (today an effect in a held step is an error),
  and the loop to resume a run at its wait rather than from the top. Bloom shows the index is cheap; the open question
  is whether a woken run resumes (a coroutine) or reruns from the top with its done effects replayed, as `wait` does now.
- **A pure mode.** `exec` with every effect refused and named, for checking code a model wrote (genes, drops).
