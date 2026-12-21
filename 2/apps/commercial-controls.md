# Contract, invoice, change and transmittal controls

This stage keeps the existing commitment and change register records as the commercial source. New quote, invoice and controlled-transmittal records are written into the same shared SQLite store. No external purchase, contract award, payment, distribution, approval authority or document binary service is connected.

## Entry points

- `commercial-controls.html?mode=procurement&show=<commitment-or-quote-id>`
- `commercial-controls.html?mode=invoices&contract=<commitment-id>&show=<invoice-id>`
- `commercial-controls.html?mode=changes&contract=<commitment-id>&show=<change-id>`
- `transmittal-workspace.html?show=<transmittal-id>`
- `transmittal-workspace.html?document=<source-id>&kind=documents|packages|submittals` preselects the current revision when a new draft is opened.

Every reviewed save uses the store revision and preserves original row positions and unrelated fields. Multi-row awards and approved-change applications commit once in the shared transaction; stale transactions cannot overwrite a newer revision. The universal CORE editor remains the raw record editor.

## Procurement

A bid package is a Tender-kind commitment, not an additional budget ledger. Quote records (`quotes`) link to that commitment and vendor and retain entered quote number, scope, exclusions, currency-CAD amount, receipt/validity, evaluation and status. Draft → Received → Evaluated → Awarded requires a separate reviewed award action. Declining records a reason rather than deleting the quoted history. The selected evaluated quote converts the original tender commitment to Purchase order or Subcontract and freezes the quote as Awarded, together in one transaction. Other quotes remain in their actual states. The same commitment ID keeps its budget and project references; no duplicate budget is created.

PO delivery reconciliation uses explicitly linked independent inventory lots; each unit and ordered/received/issued/outstanding quantity remains separate. Contract inspector exposes linked contractual deliverables, invoice records and approved-not-applied changes. No procurement communication is transmitted.

## Invoices

The invoice register (`invoices`) retains claim and receipt dates, reviewer notes, certified gross and holdback, certificate reference, named reviewer and illustrative role, and cumulative payment records. Submitted → Reviewed → Certified → Part payment recorded / Payment recorded. Certification cannot exceed claim; holdback cannot exceed certification; payment record cannot exceed certified net. No payment is made. A certified claim and certificate cannot be silently revised.

Existing commitments may have a historical aggregate without itemized invoices. Reconciliation deliberately requires a historical subtotal excluding every shown itemized claim, a basis/reference, a date and acknowledgement. The aggregate is written as that subtotal plus the current submitted and certified claims, not blindly appended to the old amount. Repeat reconciliation with the same historical base is idempotent. Gross certification, net, and paid histories are shown distinctly.

## Change lifecycle

The existing `changes` record holds reason, cause, signed price and schedule impact, pricing basis and controlling commitment. Draft → Priced → Pending → Approved or Rejected. Pending can return to pricing; approval cannot silently change the previously submitted amount. Approval requires a named recorder, selected illustrative authority role, actual decision date and reference, disposition notes and acknowledgement. A separately reviewed application updates the linked commitment price and adds application date, recorder and before/after values to the same change. A second application is blocked. Schedule impact remains a proposal; no PATH dates or external contract instruction are changed. Administrative references are non-additive and cannot be independently repriced.

## Controlled transmittals

A draft `transmittals` record contains an actual register revision line snapshot and named distribution recipients linked to organizations. Issue freezes the current revision identifiers; changed revisions cause issue to be refused until the draft is refreshed. For construction purpose, the source must have the recorded construction disposition; this does not authorize execution. The issue reference, date and recorder identify a previously or conceptually distributed record. Receipt and For review disposition are recorded afterward per recipient; review does not update the source document's current revision approval. Closing requires all receipts and, for review purpose, all recipient dispositions. Earlier revision identifiers remain frozen and current-register mismatch is explicitly shown. No emails or external document files are sent. Review is at the recipient/transmittal level, not a binary-by-binary comparison or document-by-document mark-up system.

## Verification

`node --test 2/apps/commercial-controls-model.test.mjs 2/apps/transmittal-model.test.mjs`

`python 2/apps/commercial-controls-audit.py --base http://127.0.0.1:PORT --chrome /path/to/chromium`

The browser audit uses an isolated disposable fictional store.
