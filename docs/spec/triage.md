# TRIAGE (Lab)

An endlessly browsable but finite queue of current project records. The feed
is an alternative review interface, not an alternative register. Its sort
explains stored safety flags, due dates, explicit status and mapped PACK holds;
it does not assess hazards or forecast schedule completion.

- Cards are eligible unresolved source records from CORE, TRACE, PULSE and
  PACK: RFIs, submittals, actions, issues, risks, requirements, assumptions,
  permits, materials, design/work packages, commitments, potential changes,
  punch and safety items, plus registered field observations. Issued permits
  nearing expiry are flagged by date. Only registered field reports are in
  this version; conversation-only captures remain in PULSE.
- The source identity is (project, kind, ID, latest change number). Triage
  decisions are separate triage-reviews records keyed by source kind/ID and
  include the source revision, reviewer, timestamp, disposition and optional
  review-again date. They never close, approve, release or edit source records.
  A changed source revision or expired snooze goes back to the queue.
- Follow-up creates one ordinary CORE action with owner, due date,
  instruction and from/links to the source. Existing open linked actions
  are surfaced rather than creating another by default. A named reviewer and
  revision-guarded atomic write protect against stale work. Undo returns the
  review to the queue; it does not delete created actions.
- The scroll uses fixed card stride, top/bottom spacers and a small window around
  the current index. An arbitrary feed does not build arbitrary DOM. Photos
  use PULSE's metadata and lazy image reader. PACK's worker supplies only
  actually mapped holds. No copied scheduler or extra source register.
- Lab-only. The review-date picker controls the date lens on present records;
  it is not a historical snapshot or a scheduled notification.

Regression: node 2/host/tests/triage.test.mjs. Browser verification uses a
fictional Harbour Island project, a reviewed record/snooze/follow-up/revision,
and a 600-action stress queue.
