# Sprout beta: what "done" means

The owner, 06DEC2026: write the beta checklist into the docs, so done has a definition. Sprout BETA is a beta when every
box below is ticked. Each tick names the round or decision that ticked it. The list is the assistant's; the owner
decides the language questions in part 1, one at a time.

## 1. Language decisions (the owner's)
- [ ] The held-brackets trial kept or dropped, after its speed and memory follow-up (and with it, whether `~` stays).
- [ ] Every field numbered, or not (decides whether a bare rebind can be a `match` result without brackets).
- [x] How one page uses another page's names: pages are cells, scope continues outward, effects are names given by the cells around (06DEC2026).
- [x] A long text continued with `\` at a line's end: yes (06DEC2026).

## 2. Library (the assistant's)
- [x] `is-in`, `else`, `find`, `sort-by`, `put`, `total`, `until` (round 32: `put` is `with`; `total` as `total-of`, a bare one waits on a core fix) (docs/SPROUT-IMPROVEMENTS.md), each with a note and
      an example that runs as a test.
- [ ] `sum-by` in one pass (10 s at 100,000 records today).
- [ ] Every word in the four rings has a note with an example (the suite fails a word without one).

## 3. Checks before a page runs (the assistant's)
- [ ] `and`/`or` with an unbracketed right side that fails only for some data.
- [ ] `if` and `match` shapes.
- [ ] A field's allowed texts declared once and checked (a typo like "Aproved").
- [ ] Every event a page's own controls can send is handled by its update, checked at load (from Elm; the owner: yes if
      cheap); a button nobody handles is a load error with a plain fix. Measured: the check must add little to a page's load.

- [ ] Literal forms in the library (dates, money), token-sized, with their errors.
- [ ] Supervisors with the library's restart defaults.
- [ ] Waiting with a pattern, indexed, measured with 10,000 open waits.
- [ ] `ask` words for conversations; `message` for held sends.
- [ ] The core rules on one page, the referee's definition.

## 4. Errors (the owner: the best error messages ever)
- [ ] One catalogue of every error kind; each has a mistaken program the suite runs on both engines.
- [ ] Every message: what, where (line and column, the step shown with the spot marked), why, the values in short
      (not cut at 60 characters), and a fix; none of the forbidden words.
- [ ] The editor shows the fix as a tap where there is one.

## 5. Language models (the owner: they need help too)
- [x] A generated reference (round 32: 2/sprout/llms.txt) (rules, every word's note and example), published as llms.txt, its examples tests.
- [ ] Errors also as cells a model can act on.
- [ ] A check every proposal passes (compile, the page's tests, the referee) before a person sees it, with retries.

## 6. Speed (measured on the owner's phone)
- [ ] A keystroke on the 200-line notebook within 100 ms.
- [ ] PATH's forecast answering a change within 100 ms, refining after.
- [ ] Number work in WebAssembly wherever it's called.
- [ ] A written target for compiled Sprout against plain JavaScript on real app code, and met.

## 7. Proof
- [ ] All nine apps written in Sprout with their tests passing on both engines and every strategy set.
- [ ] One app written end to end in the editor on a phone, by typing and by blocks.
- [ ] The field notes on precedence, bind and rebind, and the other settled rules, true to the code.
