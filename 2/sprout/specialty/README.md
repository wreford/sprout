# Ring 4: specialty

One `.sp` file per subject (for instance `earned-value.sp`), each run inside the batteries-included ring's cell
(`../batteries.sp`), so it sees rings 1 to 3 and nothing beside it. A file loads only when a page names it: for now on
the JavaScript side, `library(E, read, ['earned-value'])` in `../rings.js`. Empty for now; the catalogue is in
`docs/SPROUT-LIBRARY.md`. Each word's `#` note ends with an example and what it gives, as in the other rings.
