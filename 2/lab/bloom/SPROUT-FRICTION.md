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

## Core-language traps (from the coordinator, confirmed in spirit)
- `a < f [x]` compares a with the word f; the right side needs brackets: `a < (f [x])`.
- In `s .. [c := c]` the right-hand c reads s's own field, not the outer name.
- Strictly left to right: `e t * (1.4 - (e n)) * 1.6` reads right; `e t * 1.4 - e n` would not do what a reader expects.

## Library words added
None in the rings. Bloom's words (`splice`, `life`, `counter`, `rival`, the genes) live in `2/lab/bloom/genes.sp`.
