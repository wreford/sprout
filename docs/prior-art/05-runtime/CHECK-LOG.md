# Check log, 05-runtime (07DEC2026)

Method: web search only (no page fetch). Counts cover the priority claims listed in the brief, not every sentence in the part.

Counts: claims checked 28; confirmed 20; corrected 5; softened or cut 6 (some claims counted twice); still unconfirmed 6.

## Corrections
- PCG (ch 4): chapter said a later version appeared in ACM TOMS. The author's site says it was submitted there and stands as the technical report HMC-CS-2014-0905 (5SEP2014). Fixed. https://www.pcg-random.org/paper.html
- Cowlishaw (ch 7): chapter said version 1.70 is dated 25MAR2009; the web pages say 7APR2009 (the PDF is 25MAR2009). Fixed. https://speleotrove.com/decimal/
- Philox (ch 3): chapter said Philox beat cuRAND on one GPU; search shows only that Philox was fastest of the three on GPUs. cuRAND and TensorFlow inclusion marked unchecked.
- Miller et al. (ch 1): chapter said a quarter to a third; the study says more than 24 per cent. Author given as Lars Fredriksen. https://research.cs.wisc.edu/techreports/viewreport.php?report=830
- Temporal (ch 8): added ship dates, Firefox 139 (27MAY2025) and Chrome 144 (13JAN2026); TC39 Stage 4 in March 2026 confirmed; Safari still in progress. https://github.com/tc39/proposal-temporal
- WebGPU (ch 3): status confirmed as Candidate Recommendation Draft, dated drafts through at least 23JUN2026, no Snapshot found (Wikipedia's infobox says Candidate Recommendation; the W3C pages are the source). Browser versions added (web.dev).

## Confirmed, with source added
Wasm 3.0 17SEP2025; Wasm Recommendation 5DEC2019; SIMD in Chrome 91, Firefox 89, Safari 16.4; McKeeman citation (via citing papers); Ganz, Friedman and Wand pages; Mytkowicz et al. ASPLOS 2009 pp. 265 to 276; Mars Climate Orbiter report 10NOV1999 and the 4.45 factor; Go 1.14 on 25FEB2020; Python default 1000 (secondary references); SQLite 2050 (a plan, not a promise); ISO 8601 editions (1988, 2000, 2004, 2019 in two parts); IANA tz history; SPDX ISO/IEC 5962:2021; semver; TLA+ at Amazon (CACM 58(4) pp. 66 to 73, since 2011, ten systems); Safari seven-day storage cap and no OPFS in Private Browsing (WebKit threads, 2024).

## Softened or left unconfirmed
- Wasm shipped in four browsers in 2017: not confirmed; marked as reported.
- Emscripten and Binaryen licences (ch 2): not checked against their repositories; already marked check before relying.
- Random123 BSD-style licence, cuRAND and TensorFlow Philox: not confirmed.
- Tail calls in JavaScript engines (ch 5) and Python author's stance: marked as remembered.
- Ganz et al. Paris dates: marked from memory.
- Executive Order 14028 date, Metropolis and Ulam citations, Lehmer, Matsumoto, Steele, Blackman, Claessen, Hughes and other items outside the priority list: not checked, still marked from memory.
- SPDX: a source suggests a newer ISO edition (5962:2026); unconfirmed.
- Safari private-mode limits: only WebKit threads found; current behaviour unconfirmed.
