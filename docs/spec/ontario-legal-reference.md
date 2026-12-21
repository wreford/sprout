# TRACE: Ontario legislative reference

The legal library offers searchable, versioned reference clauses, not an automatic assessment of what applies to a project. Select a provision, consult its official edition, and track it in TRACE as an open, unassessed requirement. The source identity, captured edition, exact citation and source URL are retained on the project requirement. None of this is legal advice, a finding of compliance, an authorization to work or a schedule release.

## Scope and limits, 20 December 2026

- OHSA: 32 identified instruments, 31 dated snapshots, 1,664 indexed provisions, including the Act and all identified in-force regulations. The forthcoming O. Reg. 117/26 is listed as not yet in force (effective 1 January 2027) with an official link, not invented text.
- ESA: the Employment Standards Act, 2000 and 18 identified regulations, 421 indexed provisions. Construction special rules and exemptions appear in the actual regulation text; do not apply them automatically.
- Direct Ontario e-Laws website and API retrieval returned HTTP 403 in this environment. The 50 local sources are **unofficial extracts from the A2AJ Canadian Laws research corpus, scraped 28 November 2026**, not official copies. The upstream source normalizes text, omitting some legislative-history annotations and original formatting. The entire captured Markdown and individual section text are preserved. Edition dates of many regulations match indexed official metadata, but this is not a verification of every clause or later amendments.
- The OHSA Act snapshot's consolidation starts 27 November 2025; current official indexed metadata reports 10 December 2026. The later text is not asserted to have been retrieved. The current e-Laws versions and official links control. The current-day parent inventories could not be independently verified in their entirety.

Official sources: https://www.ontario.ca/laws/statute/90o01 and https://www.ontario.ca/laws/statute/00e41. See every regulation's canonical URL in its record. Ontario reproduction terms: https://www.ontario.ca/page/copyright-information. Corpus: https://huggingface.co/datasets/a2aj/canadian-laws. © King's Printer for Ontario, applicable first-publication years shown on each document. These reproductions are unofficial and are not affiliated with or endorsed by the Government of Ontario.

## Performance and traceability

The static instrument manifest is lightweight. Each law's gzip JSON is loaded independently, verified against its SHA-256 before parsing, and cached within the reference view. Full-text searching runs in a worker. Ordinary project startup never imports this library into SQLite or counts its provisions as project obligations. A person chooses which clauses to track, creating an attributed, guarded SQLite requirement with explicit unassessed status and immutable source reference. No new independent CPM holds are inferred.
