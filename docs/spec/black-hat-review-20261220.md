# TaskIAP adversarial review — 15 roles (20 Dec 2026)
Base: PR #61 / 9e4cdbd. This is an engineering review, not a certification or a list of imagined capabilities. Every workflow used a disposable synthetic project store.

| Role | What failed | Repair / evidence |
| --- | --- | --- |
| First-time visitor | IAP was absent from the main app catalogue. | Direct link to the real crew room, explicitly same-browser; sample project wording. |
| Mobile/accessibility user | Focus escaped the app drawer, and intro playback had inconsistent keyboard behavior. | Modal focus containment, Escape restores the trigger, reduced-motion explicit playback. Tested phone, landscape and desktop. |
| Project executive | Phone dashboard obscured titles, P80 delay and waiting-cost basis. | Complete titles and scrollable tiles; cost explanation remains visible. |
| Foreman | Switching report type lost already typed information. | Retain type-specific notes; fast photo capture is not safety clearance. |
| Construction coordinator | TODAY treated non-meeting actions as meeting minutes and obscured source navigation. | Correct action labels, exact source buttons, pointer handling that permits source links. |
| Safety/JHSC inspector | Unplanned prior recurring checks disappeared; observations weren't accessible from the plan. | Surface missed recurrence and linked PULSE observations without closing the CORE action. |
| Scheduler | Forecast ended the day before a final milestone; edit controls accepted invalid dates or completed-work changes. | One correction to 2.0's working-day schedule/Monte Carlo/float engine, date validation, actual-start and duration guards. The frozen 1.0 reference defaults are unchanged. |
| IAP facilitator | Virgin browser had no project; new room defaulted to the wrong week. | Seed only a virgin store, align to project date, exact room provenance and stale proposal protection; test create/submit/review/commit with two tabs. |
| Work package planner | PACK called stored dates a forecast. | Distinguish stored plan from calculated PATH projection; missing network coverage explicit. |
| BIM/GIS coordinator | Changing a measure pair/model left obsolete map geometry. | Clear stale overlays; verify filtered GeoJSON and coordinate conversion. |
| Parametric CAD designer | Sketch modifiers were keyboard-dependent; section drawings lacked a useful live slicing workflow. | Explicit boss/cut, rectangle/circle and snap controls; actual transformed mesh section, point measurement and SVG/DXF. Touch cancellation prevents phantom previews. |
| Estimator | Estimate entry was repetitive and async forecast load could discard focus. | Duplicate a full line, preserve editing focus, retain assumptions; verify draft and CSV totals. |
| Requirements / quality manager | Revision pending appeared equivalent to verification; PROCS deep links didn't select the procedure. | Separate unverified status, monthly count and manual assessment wording; exact procedure links. |
| Project controls analyst | Foreign-project records appeared in a fixed Harbour Island editor; SQL's local API could escape its claimed read-only transaction. | CORE scoped exact inspection, truthful links and persistent filters; SQLite authorizer, bounded query execution and isolated temp preview edits. |
| Skeptical HAL user | HAL could read a foreign report and open the wrong project; scope ambiguous. | Scope-aware local command context and safe exact links; no invented provider connection. |

Cross-cutting performance: generic registers resolve to their stock template directly, avoiding 21 deterministic failed requests. New regression tests assert stock app source coverage, SQL boundary, milestone date/float and successor semantics, PACK's real forecast distinction, recurrence and CAD 2D geometry. The independent JS reference uses an explicit visible-milestone option for comparison; seeded run/forecast parity is retained for the corrected convention.

Known limits to keep visible: IAP room sync is same-browser, not verified phone-to-TV; camera/GPS native hardware and iOS VoiceOver are unverified; the full native CAD draft and shared 2.0 SITE geometry remain separate stores, with a linked site study (no automatic BIM publication); PROCS 2.0 remains read-only; some owner registers are Harbour Island only, foreign data inspectable in CORE; HAL has local commands, not connected frontier models. The current FMC Lab is an illustrative fixture, while PATH uses actual project records.
