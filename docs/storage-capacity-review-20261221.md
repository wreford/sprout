# Storage opening and capacity review

Baseline 5859735d7c8bb5ee7bcb25efb1434d80409dba88. On a single cloud browser profile after repeated project smoke tests, Boreal reported a SyncAccessHandle write failure with “No space available” while the isolated project was initializing; Harbour reported a transaction SQLITE_IOERR (10). No other device or browser was reproduced. The automation surface could not read the profile's StorageManager estimate, so actual origin quota and free device space remain unknown. No browser storage was cleared.

## Measured footprint

The actual current seed, full history and normal FTS/schema were written to independent in-memory SQLite databases and exported via the real WASM API:

| Project | Records | History | Export bytes | MiB |
| --- | ---: | ---: | ---: | ---: |
| Harbour Island | 28,684 | 29,525 | 105,119,744 | 100.25 |
| Boreal | 18,098 | 18,098 | 34,545,664 | 32.95 |
| Cedar | 80 | 80 | 442,368 | 0.42 |

Combined seeds are about 133.62 MiB before rollback journals, existing stores, user data, photos, and other origin assets. The origin-wide handle lease serializes access but does not add payload bytes. It is not evidence of a capacity issue by itself. Boreal's explicit write error is evidence storage capacity was reported insufficient; Harbour's generic I/O code alone cannot establish the cause.

## Changes

- Before importing a **new** or positively verified **schema-only** initial seed, compare the precise additional byte count with the browser's advisory origin storage estimate (bounded to 300 ms). Do not perform the import if reported headroom is smaller. Absent/unavailable estimates do not block normal initialization. Existing database opens are not blocked by a speculative quota calculation.
- A short or failed initial Harbour import is now terminal rather than proceeding into ordinary initialization with a possibly partial file. Neither another persistent write attempt nor a separate writable-memory fallback is used after acquiring the project VFS and failing its import.
- Classify only affirmative capacity evidence (QuotaExceededError, SQLite FULL, explicit no-space/quota message). No-space errors explain preserving existing data and backups rather than recommend clearing the origin. Generic SQLITE_IOERR is not reclassified.
- Recovery page reports the origin-wide estimate before a diagnostic database snapshot is requested, and explains why this does not establish physical device free space. No database content is accessed by the estimate.

No project format, seed rows, OPFS metadata format, lease, migration, rollback, journal, backup or reset behavior was rewritten. Failed imports may leave the same unwritten/partial state Chromium's VFS previously allowed; the next launch must still validate metadata and existing database identity. No automatic repair or reseeding of an ambiguous file is introduced.

## Verification

Pure capacity tests cover missing/failed/timed-out estimates, exact headroom boundaries, no write on known insufficient capacity, one attempt on short/failed import, generic IOERR not mislabeled, and retained phase/cause. Actual SQLite bootstrap fixture checks zero imports and exact preserved schema-only bytes on both dedicated projects under a reported insufficient quota; valid normal and historical/unknown-file protection tests still pass. Existing lease, transient OPFS, seed memory digest, startup, transaction recovery, storage notice, recovery integrity and journal tests are retained.

Remaining uncertainty: no actual constrained browser storage was modified or filled to reproduce the condition. Browser storage estimates are approximate, may not expose device shortage, and cannot guarantee a later write. The user must verify browser/device free space and preserved backups before any unrelated cleanup. Next storage-size work, if warranted, should profile FTS and duplicate history representations without changing source or audit semantics; proposed VACUUM/format changes were not shipped because they may raise temporary memory/disk needs.
