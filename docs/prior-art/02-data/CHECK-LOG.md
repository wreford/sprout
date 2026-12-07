# Check log for part 2 (data), 07DEC2026

Method: web search only (no page opened whole). Counts are approximate, by distinct claim.

- Claims checked: about 95
- Confirmed: about 62
- Corrected: 18
- Softened or cut: 14
- Still unconfirmed (marked as such in the text): 10

## Corrections

| Claim | Chapter said | Source says |
|---|---|---|
| Datomic licence | made free in 2023, licence not checked | Free of licensing fees from 27APR2023, binaries Apache 2.0, not open source in Nubank's words (blog.datomic.com/2023/04/datomic-is-free.html) |
| XTDB licence | to be checked | 2.x is MPL 2.0 (copyleft, not portable here); older pages show MIT for 1.x (github.com/xtdb/xtdb) |
| Crux dates | around 2019, renamed later | Released 19APR2019; renamed XTDB 2021 (juxt.pro and xtdb.com blogs) |
| PowerSync licence | not stated | Client SDKs Apache 2.0 and MIT; server under the Functional Source License (powersync.com/open-source); one undated note says Apache 2.0, unconfirmed |
| Litestream licence | believed Apache 2.0 | Apache 2.0 now; GPL 3 up to v0.3.3 |
| cr-sqlite licence | not stated | Conflicting: MIT on the repository index, Apache 2.0 on the npm package; left unresolved |
| Materialize licence | source-available | Business Source License; licence key required since v26.0.0 (materialize.com/docs/license) |
| Speckle licence | Apache 2.0 (memory) | Apache 2.0 for main code per Speckle; enterprise directories reported separate; v1 was MIT |
| INRIA RR-7506 title | A comprehensive study of CRDTs | Title is A comprehensive study of Convergent and Commutative Replicated Data Types; the longer report titled Conflict-free Replicated Data Types is RR-7686 |
| Schneier and Kelsey | ACM TISSEC 2(2) 1999 | Listed on schneier.com as TISSEC 1(3), pp. 159-176 |
| RFC 9162 | revised version of RFC 6962 | Replaces 6962; authors Laurie, Messeri, Stradling |
| Fossil | around 2006 | Project history: self-hosting prototype 16JUL2007; 2006 is only an infobox year |
| Lucene | started 1999 | Sources split (1997 to 1999); year dropped; joined Apache 2001 |
| SQLite 2050 horizon | stated on the Appfileformat page | Stated on the version-numbers and long-term-support pages |
| ISO 16739-1:2018 | current standard | Edition withdrawn and replaced by a later edition |
| ISO 19650 | published 2018 | Year in the designation is 2018; month unconfirmed, one source says January 2019 |
| Arrow | started 2015 and 2016 | Project dates start to February 2016, 0.1.0 October 2016 |
| IFC consortium | 1990s | Began 1994; renamed buildingSMART 2005 |

## Confirmed (examples)

SQLite WAL in 3.7.0 on 21JUL2010; FTS5 in 3.9.0 on 14OCT2015; Web SQL Note of 18NOV2010 and the same-library reason; sahpool needs no COOP/COEP headers and takes one connection; Snodgrass and Ahn SIGMOD 1985; Kulkarni and Michels SIGMOD Record 41(3) 2012; Nubank bought Cognitect 23JUL2020; Dolt Apache 2.0; Automerge and Yjs MIT; ElectricSQL Apache 2.0; OpenProject GPL 3; Merkle 1979 thesis and CRYPTO 1989 paper; Haber and Stornetta 1991; RFC 6962 (2013); Kleppmann et al. Onward! 2019; Shapiro et al. SSS 2011; DBSP PVLDB 16(7) 2023; Differential Dataflow CIDR 2013; Naiad SOSP 2013; Gupta and Mumick 1995; Robertson and Zaragoza 2009; Porter 1980; C-Store VLDB 2005; RFC 4180 (October 2005); COBie origin 2007 (East); WebAssembly SIMD in Chrome 91 (May 2021), Firefox 89 (June 2021), Safari 16.4 (March 2023).

## Unconfirmed, left marked as remembered

OPFS ship dates per browser (the chapters give no numbers, so none stated; MDN reports baseline since March 2023); Replicache licence; Fowler Event Sourcing year; Greg Young CQRS Documents; Codd 1970 and Chamberlin and Boyce 1974; Okapi 1990s; Oracle materialized views 1990s; Ceri, Gottlob, Tanca 1989; Mike Acton CppCon 2014; DuckDB authors; ECMA-376 and ISO 29500 details; Parquet; COBie licence; web-ifc and IfcOpenShell licences (as CLAUDE.md records them).
