# solidcore in WebAssembly: a one-hour trial (proposal, 12DEC2026)

The question from `XTRUD-GAP.md` §6.3: can SolidCraft's B-rep kernel, solidcore, be compiled to WebAssembly here and
build a filleted bracket? **Yes, and the geometry is exact; the download is far too big as built.** Nothing from the
trial is in the repo: the clone, the binding and the build stayed in the session's scratch folder.

## 1. Toolchain and network
- Present: rustup, rustc and cargo 1.97.0 (stable). Missing: the `wasm32-unknown-unknown` target, wasm-bindgen, wasm-pack.
- The repository pins Rust 1.99.1 with the wasm target in `rust-toolchain.toml`; rustup fetched both on the first
  command inside the clone. Building outside the clone needs `cargo +1.99.1`.
- Reached: `static.rust-lang.org`, `index.crates.io`, `static.crates.io`, and `git clone` from `github.com`
  (`tangency-labs/solidcraft`, commit `21d72477`, 19,018 files, 984 MB). Nothing was blocked.
- wasm-bindgen and wasm-pack were not needed: the binding exports plain C functions and Node reads the memory directly.
  The module has no imports at all.

## 2. Licences (read from the files and from `cargo tree`)
- SolidCraft: `LICENSE-MIT` (MIT, SolidCraft contributors) and `LICENSE-APACHE` (Apache 2.0); `LICENSE-BRAND` covers
  the name, logo and icons, which are not reusable.
- solidcore (`solidcore/LICENSE`, `NOTICE`, `ATTRIBUTION.md`): Apache 2.0 only, a port of NVIDIA's SMLib from USD BRep
  (Apache 2.0, copyright NVIDIA 2020-2026). Shipping it means carrying the licence and the NOTICE text. Its own
  `deny.toml` refuses GPL, LGPL, AGPL and MPL.
- What the trial build links (solidcore-ops, solidcore-tess and what they pull in):

| Crate | Licence |
|---|---|
| the solidcore crates and `cad-values`, `cad-geom`, `cad-mesh`, `cad-refusals` | Apache-2.0 |
| allocator-api2, equivalent, hashbrown, itoa, num-traits, robust, serde, serde_core, serde_json, smallvec, spade, thiserror | MIT OR Apache-2.0 |
| memchr | Unlicense OR MIT |
| zmij | MIT |
| **foldhash** | **Zlib** |
| build time only: proc-macro2, quote, syn, serde_derive, thiserror-impl | MIT OR Apache-2.0 |
| build time only: **unicode-ident** | **(MIT OR Apache-2.0) AND Unicode-3.0** |

- Flagged against the rule (MIT, Apache 2.0, BSD, public domain): **foldhash is Zlib** (permissive, not copyleft, but
  not on the list: owner to accept or not), and unicode-ident's Unicode-3.0 part (permissive; it runs in the compiler
  and is not in the shipped file). No GPL, LGPL, AGPL or MPL in the kernel's tree.
- The whole application (`THIRD-PARTY-LICENSES.txt`, 772 crates) is not the kernel, but for the record it lists two
  `MIT OR Apache-2.0 OR LGPL-2.1-or-later` crates (r-efi), one `Apache-2.0 OR GPL-2.0-only` (self_cell), each with a
  permissive choice, and BSL-1.0, CDLA-Permissive-2.0, OFL-1.1 and Ubuntu-font-1.0 entries. None is in the trial build.

## 3. The build
- solidcore is about 2.6 million lines of Rust across 31 crates (the kernel crate alone 1.1 million).
- Crates used: `solidcore-ops` (primitives, booleans, blends, volume) and `solidcore-tess` (the mesher), behind a
  100-line binding. `cargo build --release`, 4 cores, 15 GB: **15 min 01 s** from clean (the kernel alone 12 min 53 s);
  peak about 5 GB in one compiler process.
- **The .wasm is 80.9 MB raw, 19.8 MB gzipped** (Manifold: 0.54 MB raw, 0.20 MB gzipped). This is the plain release
  profile: speed-optimized, names kept, no link-time optimization, no `wasm-opt`. A size build (`opt-level = "s"`,
  LTO, one codegen unit, `panic = "abort"`, stripped) was not attempted: another 15 minutes or more and the hour was
  spent. How far it shrinks is the open question; the whole modelling layer is linked whatever the page calls.

## 4. The bracket
Plate 80 × 40 × 6 mm, four upright corners rounded at R8, two Ø10 through holes; then the top outline rounded at R1
(a round that runs along straight edges and the corner arcs). Node 22 on this machine, three runs each.

| | solidcore (WebAssembly) | Manifold, made Xtrůd's way |
|---|---|---|
| Compile the module | 1.8 s | load 1.7 s (first use; not a fair pair) |
| Build, corners and holes | 599 ms first, 80 to 91 ms after | 67 ms first, 1 ms after |
| Volume against the analytic 17,927.8938 mm³ | exact to the digits printed (57 ms) | +0.0212% (44 and 28 flats a turn) |
| Faces | 12 true faces (planes, cylinders) | 420 triangles |
| Mesh | 1,276 triangles at 0.05 mm chord in 32 ms; 8,538 at 0.01 mm in 260 to 360 ms; closed | 3 to 8 ms |
| Plus the R1 top round | builds: 138 to 421 ms, 20 faces, volume within 1.2e-10% of the analytic 17,879.6380 | not possible: Xtrůd's fillet takes straight edges only |
| Mesh of that | 3,544 triangles in 75 ms (0.05 mm); 31,320 in 560 ms (0.01 mm); closed | n/a |

- Fillet accuracy: solidcore's round is a true cylinder (and a torus on the corners), so volume is right to rounding
  and the mesh is only as coarse as asked. Manifold's is the facets it was cut with: 0.02% here, growing with radius.
- Speed: Manifold is 50 to 100 times faster on this part. solidcore's 80 to 160 ms per rebuild is usable for one part,
  not obviously for an assembly of hundreds.
- Not explained in the hour: the corners-and-holes mesh reads 0.0012% off at both chords (finer did not improve it).

## 5. What blocked, and what was not done
- Nothing blocked. Not done: a size build, a browser run (Node only), wasm-bindgen, STEP in or out, the flanged spool
  of `XTRUD-GAP.md` §5, a phone, any failure cases (the kernel's own notes list fillet corner cases that fail).
- The API is the operation layer SolidCraft itself calls (`make_box`, `boolean`, `blend`, `Body::volume`,
  `mesh_with_planar`); edges are picked by index after reading their middle points. It is marked experimental.

## 6. Reading
A B-rep kernel in the page is feasible and its answers are exact, but at 20 MB gzipped against Manifold's 0.2 it cannot
ship as is, and a 15-minute Rust build is a build step the repo does not have. Next step if the owner wants one: the
size build alone, to see whether it lands near 5 MB or stays in the tens. Owner decisions: whether Zlib (foldhash) is
acceptable; what download size is too big; whether a Rust build step may enter the repo.
