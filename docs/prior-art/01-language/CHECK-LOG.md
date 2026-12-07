# Check log for Part 1 (the language), 07DEC2026

Method: WebSearch only (no page fetching), so confirmations rest on search-result text and bibliographic records. Claims about this repository were not touched. Counts are approximate, by claim and not by sentence.

## Counts

| Measure | Count |
|---|---|
| Outside claims checked by search | about 95 |
| Confirmed (and marked `checked by search 07DEC2026` with an address) | about 68 |
| Corrected | 6 |
| Softened or cut | 13 |
| Still unconfirmed (left marked as unchecked or reported) | 9 |

## Corrections

| Chapter | Claim in the chapter | What the source says | Address |
|---|---|---|---|
| 13 | doctest began as `pydoc_tests` in 1997 and joined the standard library in Python 2.1 | Python wiki: released by Peters in 1999 (header dated 6 March 1999); first commit to the Python tree 15 January 2001; no trace of `pydoc_tests`; Python 2.1 was April 2001. Claim replaced by what the sources say | https://wiki.python.org/moin/DocTest ; https://mail.python.org/pipermail/python-checkins/2001-January/014969.html |
| 6 | Elm thesis "from memory 2012" | The copy at elm-lang.org is dated 30 March 2012 (Wikipedia: April 2012) | https://elm-lang.org/assets/papers/concurrent-frp.pdf |
| 4 | Red licensed under BSD and Boost | Compiler and Red/System under modified BSD, runtime library under Boost | https://github.com/red/Red |
| 8 | Duck-typing phrase attributed to Riley | No primary source found; a 1946 remark and Martelli's 2002 Python posts are the earliest found. Attribution softened | https://devopedia.org/duck-typing |
| 3 | ngn/k named as GPL | Could not confirm any K implementation's licence; licence claim removed, reader told to check | search returned no repository page |
| 5 | Elixir's official site says it was created in 2012 inside Plataformatec | Not found. The 9 January 2011 first commit and the 0.8.0 anniversary are confirmed; the Plataformatec wording is removed | https://elixir-lang.org/blog/2013/01/27/elixir-v0-8-0-released/ |

## Softened or cut

Chapter 1: Self paper's 1991 republication date marked unchecked. Chapter 3: K's date and author marked unchecked; Forth dated as around 1970 with the 1968 and 1971 variants named. Chapter 4: Red's first presentation (February 2011, Rebol conference) marked as reported by Wikipedia and mirrors only; Red Foundation 2018 marked unchecked; Rebol timeline marked approximate (press release 1 October 1998). Chapter 7: Lua paper to 2018 marked unchecked; Io's influences and licence marked as reported by a secondary source (sources disagree on BSD 3-clause); Io's `@` noted as possibly historical. Chapter 9: Observable's 2018 launch marked as reported. Chapter 10: the Roc sentence cut. Chapter 11: Logo, Light Table and Eve marked unchecked. Chapter 13: the llms.txt count of sites and crawler use marked unconfirmed.

## Licences confirmed

Pharo MIT (some Apache 2.0); Clojure EPL 1.0 (weak copyleft, ideas only); Rebol 3 original release Apache 2.0, later Ren-C fork moved to LGPL; Red BSD and Boost; Tcl BSD-type; Elixir Apache 2.0; Erlang/OTP Apache 2.0 since OTP 18; Lua MIT; Nix LGPL 2.1 (upstream ambiguous on 2.1 or later); Glamorous Toolkit reported MIT. Not confirmed: Io (reported BSD 3-clause), any K implementation.

## Still unconfirmed

Okasaki's book details (publisher record only from the earlier pass); Self paper in *Lisp and Symbolic Computation* 1991; K's origin; Logo; Light Table and Eve; Observable's launch year; Io's licence; Red Foundation 2018; Go, Rust and Scala trait claims; Replay.io; Svelte, Solid and Jane Street's Incremental.

## Style fixes

Straight double quotes in prose changed to curly quotes (code untouched); acronyms ECS and FRP no longer spelled out in running text, HAMT and OTP likewise, and OTP added to the glossary.
