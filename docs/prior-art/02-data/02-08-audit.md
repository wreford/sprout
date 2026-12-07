# Chapter 8: Auditability and who did what

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

An audit log answers three questions after the fact: what changed, who changed it, and when. A good one adds a fourth: can I trust that the log itself has not been edited since? The first three are bookkeeping. The fourth is a property of how the log is built. A log in an ordinary table can be edited by anyone with write access, including by the person it would embarrass. Tamper evidence means the log is built so that an edit, a removal or a reordering shows up when someone checks, even if it cannot be prevented.

It helps to separate three claims that get run together. Integrity: this log has not changed since it was written. Authenticity: this entry was made by that key or person. Truth: what the entry says actually happened. A log can have the first two and still record a falsehood, because someone typed it.

## 2. Where it came from

Hash chains and signatures are the tools. A cryptographic hash (SHA-256 is the common one) turns any text into a fixed-size fingerprint; changing one character changes the fingerprint. Haber and Stornetta described chaining timestamped documents by hashes in 1991 (Journal of Cryptology 3(2), pp. 99 to 111; an earlier version was at CRYPTO 1990). Ralph Merkle published hash trees in 1979 (his Stanford thesis; the CRYPTO 1989 paper A certified digital signature develops the scheme): hash the entries in pairs, then hash the pairs, up to one root. Changing any entry changes the root, and a short proof (the sibling hashes along the path) shows that an entry is in a tree with a given root. Bruce Schneier and John Kelsey wrote on secure audit logs on untrusted machines in 1999 (the paper is listed on Schneier's site as ACM TISSEC volume 1, issue 3), the problem where the machine holding the log may be compromised.

Two systems made the ideas familiar. Git (2005) names each commit by a hash of its content and its parents' hashes, so history is a chain: change an old commit and every later name changes. Certificate Transparency, from Ben Laurie, Adam Langley and Emilia Kasper at Google (RFC 6962, June 2013; replaced by RFC 9162, December 2021, whose authors are Laurie, Messeri and Stradling), keeps public append-only logs of issued web certificates as Merkle trees. Auditors and monitors check two proofs: that a given certificate is in the log (inclusion), and that a newer log head extends an older one without rewriting it (consistency). The log keeps its signed head, so a log that shows different histories to different people can be caught if the heads are compared. This is the property that a lone hash chain does not give you.

## 3. How it works

**A hash chain.** Each entry contains the hash of the one before.

```
entry 1: body1                      hash1 = H(body1 + "none")
entry 2: body2, prev = hash1        hash2 = H(body2 + hash1)
entry 3: body3, prev = hash2        hash3 = H(body3 + hash2)
```

Edit entry 2, and its hash changes, so entry 3's `prev` no longer matches. Delete entry 2 and entry 3 points at nothing. The check is to walk the chain and recompute. The weakness: someone who can rewrite the whole log can recompute the whole chain. The chain proves consistency, not that it is the original, unless its latest hash has been kept somewhere the attacker cannot reach.

**A signature.** Each entry's hash is signed with a private key; anyone with the public key can check it. This binds an entry to a key. Whether the key belongs to a person or to a machine depends on how it was made and stored.

**A Merkle tree** makes the same promise for a large set, with short proofs, and with the useful property that appending is cheap and consistency can be shown between two sizes of the log.

**An external anchor.** To stop a total rewrite, publish the latest hash somewhere you cannot alter: print it, send it to the other party, or put it in a public log. A rewritten history no longer matches the published head.

## 4. What it got right, and where it falls short

Got right: tamper evidence by hashing is cheap, well understood and works without a central party. Git made it ordinary. Certificate Transparency showed that a public log, not trust in the log's operator, is what makes a log accountable.

Falls short: all these prove only what the cryptography covers. A key held by one machine says that machine signed, not that a particular person pressed the button. A chain kept in the same place as the data, on a device the writer controls, is evidence only against casual editing. Nothing in a log says that the entry is true. Logs also conflict with privacy: you cannot remove a person's data from a chain without breaking it, so what goes into the log has to be chosen carefully. A signed log is also only as good as the process for checking it: a chain nobody verifies protects nobody.

## 5. What TaskIAP took, changed or left alone

Checked in the repo on 07DEC2026. This is the chapter where overclaiming is easiest, so we separate what exists.

**TRACE, the idea.** The whitepaper's chapter 6 names TRACE, Testimony Recorded with Attribution, Context, Evidence, as the signed human-narrative register: a person with authority attesting, for example, that they watched someone do the work, on the record, revisable and attributable. Its punch line is that TRACE is what makes any green defensible: who declared it, when, against which revision, on what evidence. That is a design principle, a register for human testimony. It is distinct from the store's change log, and the two should not be confused. We found no separate document for TRACE in `docs/` beyond the decisions that mention it (decisions 7, 19, 59, 80) and `ARCHITECTURE.md`; the code is `engine/trust.js`.

**What the code of TRACE does (`engine/trust.js`).**

- It records entries for changes that someone other than the person typing proposed (an assistant or a procedure), and for every procedure approval. A person's own direct edits are not in it.
- Each entry has what changed, on which record, before and after, who proposed, who applied, and when.
- Each carries the SHA-256 hash of the previous entry (`prev`), so editing or removing one breaks every one after it. `verify` walks the chain, recomputes each hash and checks each signature.
- Each is signed with an ECDSA key (P-256) generated in this browser and kept in IndexedDB as a key that cannot be exported.
- Where the browser has no cryptography (a page not on https), entries carry no signature and the hash falls back to the entry's number, marked unsigned; verification then says it cannot check.

The file's own words state the limit, which we repeat: the signature names this browser, not a person; the name typed is a label. The log lives in localStorage on that browser.

**What the store's change log does (`changes`).** It records every write with `who` and `turn`: who is the name CORE asks for (`trust.me()`), the label a person typed, and for a 2.0 turn the tab passes the same name. It is protected by a trigger that refuses updates (`changes_kept`). It has no hashes, no signatures and no chain.

**So, what do we prove today, and what not?**

| Claim | Today |
|---|---|
| The change log has not been altered | Not proved. A trigger blocks updates through SQL, but anyone with the file can edit it, and 1.0 allows deletes for the demonstration reset. |
| An entry in the TRACE chain was edited or removed | Detectable by `verify`, within the browser holding it, if the whole chain was not rewritten and re-signed |
| A TRACE entry was signed by a particular person | No. It shows a signing key in a browser. The person's name is a typed label |
| TRACE covers every change | No. Only proposals by assistants and procedures, and approvals |
| A change in the change log can be matched with a TRACE entry | Not through a stored link that we found. Joining by turn and time would be inference |
| The chain is publicly anchored or copied elsewhere | No |
| What is recorded is true | Never proved by a log |

What is true and useful: a change has a name and a turn on it, a turn names the page, its version's hash and any grant under which AI acted (decision 80, point 5), and undo and as-of reads are possible from it (chapter 3). That makes it an accountable record for working purposes, a good answer to who changed this and under what authority. It is not yet evidence in the sense a tribunal or an auditor means.

**What ARCHITECTURE.md says is next.** The third item of Next, in order, is One log: TRACE signs the store's change log, and Xtrůd's save log becomes a view of it. That would put the hashes and signatures where the data is. It is a plan; do not read it as done. The whitepaper's account of trust also touches testimony: the three registers (the view, the machine draft, TRACE) are a design, not code we checked line by line here.

**What would make the claims stronger, in order of cost:** put a `prev` hash and a hash of the row's content on each `changes` row, with `verify` over the store; sign with a key tied to a sign-in (SYNC.md already imagines sign-in in front of the server); publish the log head somewhere the person who benefits cannot change; and, for a shared project, have the server hold the signed head so that two machines can compare it. A Merkle tree is not needed at this size; a chain is enough until someone must prove to a third party that the log has been extended and not rewritten.

**What is ours.** The chain and signature are standard. The pairing is the project's: an accountability register for human attestation (TRACE) beside a working change log with a who and a turn on every change, and the rule that AI proposes and people apply, so that the name that matters is the one that applied it. The acronym is the owner's, and the whitepaper is the owner's; this chapter's evaluation is the assistant's.

## 6. Exercises

1. **Explain.** In your own words, why does a hash chain on its own not stop someone who can rewrite the whole log? What does an external anchor add?
2. **Try.** Write a twenty-line script that builds a chain of ten entries with SHA-256, then change one middle entry and show which entries `verify` flags. Then show that recomputing the chain from the changed entry onward makes it verify again.
3. **Argue.** TRACE signs with a key held in the browser, so the signature names a browser. Should TaskIAP require a sign-in before it claims a name is a person? Consider a site trailer with one shared tablet.

## 7. Sources

Checked by search 07DEC2026 where marked; the rest is as we remember it, unchecked.

- B. Laurie, A. Langley, E. Kasper, Certificate Transparency, RFC 6962 (2013): https://www.rfc-editor.org/rfc/rfc6962 ; replaced by RFC 9162 (2021): https://www.rfc-editor.org/rfc/rfc9162 (both checked by search 07DEC2026)
- R. C. Merkle, Secrecy, authentication, and public key systems, PhD thesis, Stanford, 1979; and A certified digital signature, CRYPTO 1989, LNCS 435, pp. 218-238 (checked by search 07DEC2026).
- S. Haber and W. S. Stornetta, How to time-stamp a digital document, Journal of Cryptology 3(2), 1991, DOI 10.1007/BF00196791 (checked by search 07DEC2026).
- B. Schneier and J. Kelsey, Secure audit logs to support computer forensics, ACM TISSEC 1(3), 1999, pp. 159-176 (checked by search 07DEC2026; the chapter first said 2(2)).
- Git internals, objects: https://git-scm.com/book/en/v2/Git-Internals-Git-Objects
- NIST FIPS 180-4, Secure Hash Standard: https://csrc.nist.gov/pubs/fips/180-4/upd1/final
- In the repo: `engine/trust.js`; `whitepaper/index.html` (chapter 6); `docs/DECISIONS.md` 7, 19, 59, 80; `docs/ARCHITECTURE.md`.

Previous: [Chapter 7](02-07-construction-data.md). Next: [Chapter 9](02-09-memory-layouts.md).
