# Chapter 6: Full-text search and structured queries

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

There are two different questions a person asks of a project's records. One is a search: show me everything that mentions the stair pressurization fan. The words matter, spelling varies, and the answer is a ranked list. The other is a structured query: total the open change orders by status for the east wing. The fields matter, and the answer is exact. Both are best answered where the data lives, by an index built for the question, instead of by loading every record into the page and looping.

A full-text index is an inverted index: for each word, a list of the documents that contain it. A structured query uses ordinary indexes and aggregation, and SQL is the language nearly every tool speaks for it.

## 2. Where it came from

Inverted indexes are older than the web; the idea runs through library science and early information retrieval. Ranking by term statistics was developed in the 1970s and 1980s: the tf-idf family, and BM25, from Stephen Robertson, Karen Spärck Jones and colleagues (the Okapi system, 1990s; as we remember it, unchecked). Lucene, written by Doug Cutting (Wikipedia says 1999, the Apache Software Foundation dates its first development earlier, so we give no single year; it joined Apache in 2001) and now an Apache project under the Apache 2.0 licence, made a library for indexing and searching that Solr and Elasticsearch are built on. Its vocabulary is the vocabulary of the field: an analyzer turns text into tokens (lower-casing, removing accents, stemming), an index maps tokens to documents, and a scorer ranks.

SQL began as SEQUEL at IBM in the 1970s (Chamberlin and Boyce, 1974; as we remember it, unchecked) from Edgar Codd's relational model (1970). SQLite's FTS5, the fifth full-text extension, arrived in version 3.9.0 on 14OCT2015 (the release log), and is included in the official wasm build.

## 3. How it works

**Tokens and stems.** The text of a record is split into words, lower-cased, and with accents dropped (Xtrůd becomes xtrud). A stemmer cuts words to a root so cranes and crane match; the Porter stemmer, by Martin Porter (1980; Program 14(3), pp. 130-137), is the common simple one.

**The index.** Each token points to the records containing it, with positions for phrase searches.

```
crane   -> rfi-004, action-12, punch-31
stair   -> rfi-004, rfi-019
```

A search for crane stair is the intersection, then ranked by BM25, which gives higher scores to words rare in the whole set and common in the one record, adjusted for record length.

**In FTS5:**

```sql
create virtual table search using fts5(kind unindexed, id, title, body,
  tokenize = 'porter unicode61 remove_diacritics 2');
select kind, id, bm25(search) from search where search match 'crane stair' order by bm25(search);
```

**Structured queries** use ordinary B-tree indexes. An index on (kind, status, due) answers open RFIs due this week by walking a short range of the tree, not the table. The cost of an indexed question grows with the number of answers, not the size of the data, so a hundred times more records barely slows it.

**Aggregation in one pass.** Totalling by key is a single scan that keeps a running sum per key (a hash map): the work grows in proportion to the number of rows. Doing it as one pass per distinct key (filter all rows for key A, sum; filter all rows for key B, sum) multiplies the work by the number of keys, and building each result by copying makes it worse. The difference shows at scale. This is why `group by` in SQL is the model for how the aggregation should run, whatever language asks for it.

## 4. What it got right, and where it falls short

Got right: the inverted index is a stable idea, fast and compact. FTS5 puts it in the same file as the data, in the same transaction, with nothing to run beside it. SQL as a query language is understood by people and by language models, and its declarative form lets the engine choose how.

Falls short: stemming and stop words are language-specific, and Porter is English-only; construction text in Ontario will include French, trade jargon and codes (W310x39, 03 30 00) that tokenizers split in surprising ways. Ranking by BM25 knows nothing about meaning, so synonyms (RFI and request for information) need to be added. The FTS5 index costs space and write time. SQL's declarative power can hide bad plans; the answer to why is it slow is often in the plan. And pure keyword search needs no model, but also cannot find what was meant and never said.

## 5. What TaskIAP took, changed or left alone

Checked in the repo on 07DEC2026.

**Full-text search (decision 46).** `engine/store-worker.js` line 13 makes an FTS5 table `search(kind unindexed, id, project unindexed, title, body)` with the `porter unicode61 remove_diacritics 2` tokenizer. The title is the record's title, name or summary; the body is every string in the JSON, read out in SQL. Every write puts its records' rows back in the same transaction, in `keep`, so the index cannot drift. `search(q)` in `engine/store.js` ranks with bm25. Measured in Chromium on the demonstration's 676 records: the index takes 620 KB beside the records' 600 KB, and a search takes 20 to 25 ms, about 8 of them opening the database. The alternatives refused were substring matching in memory (no ranking or stemming; every record loaded) and a JavaScript index such as lunr or MiniSearch (a dependency and a second copy of the text). Derived model rows (`model-*`) are kept out of the index so a large model's thousands of rows do not pay.

**Queries instead of loading (queue item 3, decision 87).** CORE loads every record into memory when it opens: 30 ms at 675 records, 300 ms at ten times and 2.8 s at a hundred times (decision 41). The lab (`2/lab/1-queries.*`) measured that at 10,000 RFIs, reading the kind into cells takes 122 ms before any work, while an index answers in 1 to 7 ms with the same answer. So the queue moved queries earlier. The 2.0 words `records`, `history` and the like read from the store; the plan is cell words over stored records (keep, sort-by, count-by, sum-by, group, find, index-by, unique, totals by tag) with SQL copies held to the Sprout by tests, and PULSE's reports as one query each (`docs/ROUNDS.md`, queue item 3). We found the partial indexes `changes_by_turn` and `changes_by_who` and the `changes(kind, id, n)` index in the code; indexes on project, status, due and who has the ball are listed as planned work and we did not find them.

**SQL as a user tool (decisions 44 and 51).** People can type SQL against the store. Reads run read-only (`pragma query_only`); writes are tried under SQLite's authorizer in a savepoint that is rolled back, and become proposals for a person to apply. This is the AI proposes, people apply rule applied to SQL.

**The sum-by finding.** The stress test (`docs/rounds/28-stress-test.md`, finding 15) measured `sum-by` with ten keys: 2.3 s on 10,000 records on one engine and 10.1 s on the other, and 12.9 s at 100,000 records (the table gives that figure for one engine only). The queue says ring 1's `sum-by` goes over the items once a key, so make it one pass. The definition in `2/sprout/lib.sp` line 66 still reads: for each unique key, spread a range over all the items, pick those matching the key, and fold. That is one pass per key, which is the shape the section above warns about. The stress test round 29 fixes (decision 96 and the loop's queue index) did not touch it in this checkout. So today, a total by key over a big list in Sprout is slow, and the fast path is SQL over the store, or a one-pass rewrite that is queued, not done.

**Left alone.** No Lucene or Elasticsearch, no fuzzy matching or French analyzer, no synonyms list, no embeddings or semantic search. Where such a thing would be added, FTS5's tokenizer is the place to look, and the glossary rule (acronyms first, the full term on hover from one glossary) suggests the synonym list can come from the same glossary; that is a thought, not a plan in the repo.

**What is ours.** Nothing about search or SQL is new. What is specific: one index in the one store, updated in the write's own transaction; SQL on the same footing as app code under the proposals rule; and the repo's habit of measuring against the demonstration's size, ten times, and a hundred times.

## 6. Exercises

1. **Explain.** Why does a hundred times more records barely change an indexed query but hugely change loading all records into memory? Use the figures above.
2. **Try.** In SQLite, make an FTS5 table with the tokenizer above, insert ten sentences of construction text (include one with an accented letter), and search for crane and for cranes. Then write `sum-by` as a single `group by` query and as a correlated subquery per key, and compare their query plans with `explain query plan`.
3. **Argue.** Should an Ontario project's search handle French as well as English at the index level, or by a second index? What would you measure first?

## 7. Sources

Checked by search 07DEC2026 where marked; the rest is as we remember it, unchecked.

- SQLite FTS5: https://www.sqlite.org/fts5.html (checked by search 07DEC2026)
- Apache Lucene: https://lucene.apache.org/ ; documentation of analyzers in the Lucene core docs.
- S. Robertson and H. Zaragoza, The Probabilistic Relevance Framework: BM25 and Beyond, Foundations and Trends in Information Retrieval 3(4), 333-389, 2009 (checked by search 07DEC2026).
- M. F. Porter, An algorithm for suffix stripping, Program 14(3), 130-137, 1980 (checked by search 07DEC2026).
- E. F. Codd, A relational model of data for large shared data banks, CACM 1970.
- In the repo: `docs/DECISIONS.md` 41, 44, 46, 51, 87; `docs/ROUNDS.md` queue; `docs/rounds/28-stress-test.md`; `2/lab/1-queries.html`; `2/sprout/lib.sp`; `engine/store-worker.js`.

Previous: [Chapter 5](02-05-derived-data.md). Next: [Chapter 7](02-07-construction-data.md).
