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

## Core-language traps (from the coordinator, confirmed in spirit)
- `a < f [x]` compares a with the word f; the right side needs brackets: `a < (f [x])`.
- In `s .. [c := c]` the right-hand c reads s's own field, not the outer name.
- Strictly left to right: `e t * (1.4 - (e n)) * 1.6` reads right; `e t * 1.4 - e n` would not do what a reader expects.

## Library words added
None in the rings yet (the library is being changed by another agent today). Bloom's words (`splice`, `life`, `counter`, `rival`, the genes) live in `2/lab/bloom/genes.sp`.
