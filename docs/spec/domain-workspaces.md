# One project store, different workspaces

CORE is the data browser and general-purpose editor, not a substitute for a
scheduler, risk analyst, requirements engineer, document controller or commercial
lead. The workspaces operate on the same record kinds and identities in the
browser's SQLite project store. They do not copy an item into app-specific
storage. A risk edited in its register is the risk PATH reads; a requirement
edited in TRACE is the requirement PACK checks.

## Ownership

| Record kind | Owning specialist workflow |
| --- | --- |
| activities | PATH Schedule Studio, Gantt and Controls |
| risks | PATH risk register: assessment, exposure, treatment and review |
| requirements | TRACE: allocation, verification, ownership and trace |
| assumptions | Assumption validation and impact |
| lessons | Search, application and feedback |
| documents, packages, submittals, deliverables | Document control, with linked drawings and requirements |
| commitments | Commercial commitment and invoice tracking |

Original register URLs remain working generic views. The shared navigation
resolves ordinary historical links to the owning workspace, preserving
project and record IDs. An explicit ?generic=1 retains the legacy view.
Each screen has one tree home. Cross-tool links navigate to the source record.

## Editing and reference contract

* CORE's full-field editor reads one exact (kind, id) row, its position and
  store revision together. It exposes existing fields including nested JSON,
  allows adding and removing data fields, and preserves types and unknown
  values. The entire record is never replaced with a partial form.
* Identity, embedded audit history, store metadata and immutable PATH baselines
  are not rewritable through the generic editor. Use domain workspaces for
  workflow-specific validation, planning previews, approval and reassessment.
* Changes remain a local draft until the user reviews the before/after fields
  and enters their name. The one existing guarded SQLite write checks the
  source revision inside the same transaction that writes data and TRACE
  history. A stale draft cannot overwrite another tab's change.
* Native links values retain their existing representation. Record IDs resolve
  against the shared store. An explicit HTTPS bookmark is a link, never an
  automatic network fetch or embedded external document. The universal editor
  is available from the CORE detail and the shared record context menu.
* Domain workspaces select the subset of fields needed for the job. Additional
  fields do not mean duplicate records, independent status copies, or automatic
  claims of compliance. No inferred verification or progress is approved
  without the user's deliberate action.

## Boundaries

Harbour Island remains a fictional digital-strategy demonstration, not a
production DMS, accounting authority, regulatory determination or P6 replacement.
The store is this browser's working copy. Links to external documents do not
copy, authenticate, verify or upload the underlying documents.
