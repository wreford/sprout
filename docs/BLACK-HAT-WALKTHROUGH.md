# TaskIAP black-hat screen walkthrough

Baseline: PR #71 SITE optimization, audited 20 December 2026. 125 named routes (canonical routes, standalone tools, Labs and legacy URLs) visited in local Chromium. Hidden redirects were checked as redirects, not treated as working-screen successes. All displayed content uses the fictional Harbour Island project.

## Decisions across the suite

- **Keep** a tool when it owns a genuinely different user job or data boundary. **Combine** means one named owner, shared state and common components; retain useful deep links. **Split** when roles, privacy, approval or execution differ. **Retire** from top-level navigation, not delete history.
- Zero whole-page horizontal overflow and no uncaught JavaScript errors in the first pass at 390×844 and 1440×900. This is not a guarantee of every workflow. Some standalone record surfaces were still opening when sampled; their first-visible timings are lower bounds, not full readiness.
- Long list offenders: punch 112 phone-screen heights, milestones 97, till receipt 30, changes 22. Generic registers varied from 6–15 screens. A single bounded list control now handles punch, milestones, changes and the shared register shell; Sheet/Board keep all matching records. Till receipt remains a recommended SCOPE consolidation, not silently truncated. Targeted phone rechecks: punch 112 → 7.5 heights, milestones 97 → 4.1, requirements 12.9 → 4.4, changes 22 → 13.4; all four progressed from rows 1–24 to 25–48.
- Context menus: 26 routes did not show a menu for the sampled target, including presentation-only demo scenes, CAD canvas gestures and standalone workbenches. Retain specialized gesture handling; share page and unambiguous real-record context actions by default (copy link, edit source, Sprout where supported). A page-only menu is not proof of a useful record-specific action.
- Native first-idle timings were frequently 1–4s on the warm shared store. TRACE requirements reached 4.65s; RFI/submittals/commitments around 3.3s; PATH 2.87s. These are diagnostics, not device guarantees. Async forecasts and other calculations can continue after first idle.
- Default project home is a compact decision dashboard: cost, progress, work packages, field captures, finish, next actions, lookahead, waiting, requirements, deliverables and safety. Presets change the draft arrangement, Done saves it. New tiles count actual project records and their stated statuses; no inferred release or compliance.
- Explicit app launch routes open the canonical base (not a carried record selection) with the brand introduction, until app intros are disabled. Context-specific links do not detour through an introductory film. Shared Sprout colours are restrained at normal weight, with explicit error marks retained.

## Screen-by-screen findings

Speed is the initial warm navigation sample in ms: native = first idle; other = first visible sample after DOM. Scroll is total phone-height equivalent. Context = sampled menu type, not exhaustive actions. For redirects these observations describe the destination and are labelled as such.

| Screen | UI: phone heights / controls in fold | Speed ms | Context | Verdict / specific next action |
|---|---:|---:|---|---|
| [home](/2/apps/home.html) | 2.1 / 14 | 3333 N* | record/link | **Keep** — Project triage, not another register; default actionable KPIs and saved presets; deferred forecasts. |
| [today](/2/apps/today.html) | 1 / 9 | 2134 N | record/link | **Keep** — One next action and calendar, not the full project backlog; keep urgency restrained. |
| [personal-todo](/2/apps/personal-todo.html) | 1 / 17 | 427 V | page | **Split** — Private tasks and calendar stay separate from shareable project actions. |
| [pulse](/2/apps/pulse.html) | 7.5 / 10 | 2450 N | record/link | **Keep** — Camera-first capture, event log and immediate send; do not require a register form. |
| [rounds](/2/lab/rounds.html?project=harbour-island) | 1 / 6 | 484 V* | not shown | **Combine** — One PULSE observation model; ROUNDS owns planned recurring walks, PM and JHSC checks. |
| [site](/2/apps/site.html) | 1.5 / 3 | 2064 N | page | **Keep** — Model/map workspace; LOD and CWA selectors belong on the model, not a launcher grid. |
| [path](/2/apps/path.html) | 17.1 / 8 | 2869 N | page | **Keep** — One schedule family: deterministic plan, forecast and recovery, not three independent apps. |
| [schedule](/2/apps/schedule.html) | 1.1 / 30 | 2553 N | record/link | **Combine** — Canonical Gantt and pull-plan under PATH; large chart is a single bounded viewport. |
| [iap-room](/2/apps/iap-room.html?project=harbour-island) | 1.1 / 9 | 487 V | not shown | **Split** — Separate collaborative planning session/room; keep PATH as authoritative committed schedule. |
| [wbs](/2/apps/wbs.html) | 1.9 / 12 | 2420 N | page | **Keep** — One WBS and cost roll-up with shared estimating/quantity views. |
| [pack](/2/apps/pack.html?project=harbour-island) | 1 / 10 | 527 V* | page | **Keep** — Execution-ready packages; actual draft creation, release constraints and visible scope. |
| [requirements](/2/apps/requirements.html) | 12.9 / 14 | 4650 N | record/link | **Keep** — TRACE owns accountable requirement state and verification; compact list with Sheet/Board. |
| [atlas](/2/apps/atlas.html?project=harbour-island) | 1 / 1 | 498 V* | page | **Keep** — CORE owns searchable records; show quick entry and useful view modes rather than a list of apps. |
| [core-workbench](/2/apps/atlas.html?project=harbour-island#workbench) | 1 / 1 | 516 V* | page | **Combine** — Sheet, board, pivot and register views share CORE data, selection and filters. |
| [sops](/2/apps/sops.html) | 7.2 / 8 | 482 V | page | **Keep** — Controlled procedure execution and approvals distinct from observational checks. |
| [xtrud](/2/apps/xtrud.html) | 1.5 / 9 | 812 V | not shown | **Keep** — True CAD edit workspace; keep parametric geometry, selections and export. |
| [xtrud-study](/2/apps/xtrud.html?view=study&project=harbour-island) | 2.1 / 19 | 480 V | page | **Combine** — Study is a CAD/SITE view of the same Harbour portfolio, not a separate model database. |
| [schedule-studio](/2/apps/schedule-studio.html?project=harbour-island) | 1 / 4 | 479 V | page | **Combine** — PATH edit mode for draft logic, preview and commit; no duplicate Gantt engine. |
| [path-controls](/2/apps/path-controls.html?project=harbour-island) | 1 / 5 | 485 V | page | **Combine** — PATH detail panel for float, variance and dependencies with activity context. |
| [site-inspect](/2/apps/site-inspect.html?project=harbour-island) | 2.8 / 37 | 480 V | not shown | **Combine** — SITE inspection mode for dimensions/section/export; use the same model selection and LOD. |
| [site-path](/2/apps/site-path.html?project=harbour-island) | 1 / 17 | 463 V* | not shown | **Combine** — Project development is SITE timeline mode, sharing PATH forecast/baseline and renderer. |
| [site-pulse](/2/apps/site-pulse.html?project=harbour-island) | 1 / 55 | 426 V | not shown | **Combine** — Field photos/observations are SITE map layers, not another combination app. |
| [site-pack](/2/apps/site-pack.html?project=harbour-island) | 1 / 3 | 490 V* | page | **Combine** — SITE package overlay and spatial conflicts; PACK owns package state and constraints. |
| [pulse-path](/2/apps/pulse-path.html?project=harbour-island) | 1 / 0 | 513 V* | page | **Combine** — PULSE timeline filter by activity and date; preserve observation vs planned work distinction. |
| [rounds-pack](/2/lab/rounds.html?view=checks&project=harbour-island) | 1 / 6 | 529 V* | not shown | **Combine** — PACK readiness-check view invokes ROUNDS plans; never duplicate check records. |
| [scope-path](/2/apps/scope-path.html?project=harbour-island) | 1 / 4 | 499 V | page | **Combine** — SCOPE time-phased estimate uses PATH dates, shared WBS and quantities. |
| [budget](/2/apps/budget.html) | 2.5 / 7 | 520 V | page | **Combine** — SCOPE budget mode; distinguish budget, estimate, actual and commitment, no double totals. |
| [pack-unlock](/2/apps/pack.html?view=unlock&project=harbour-island) | 1 / 12 | 496 V* | page | **Combine** — PACK constraint solver view; show real candidate actions, preserve authorization boundary. |
| [pack-jar](/2/apps/pack.html?view=jar&project=harbour-island) | 1.3 / 18 | 517 V* | page | **Combine** — PACK flexible-work mode; same package selection, separate noncritical work purpose. |
| [path-multiverse](/2/apps/path-multiverse.html?project=harbour-island) | 1 / 9 | 473 V | page | **Combine** — PATH scenario comparison: immutable draft plans, orchestrated what-ifs and comparison. |
| [path-hail-mary](/2/apps/path-hail-mary.html?project=harbour-island) | 1 / 12 | 453 V | not shown | **Combine** — PATH recovery mode; explicit hypothetical, no automatic commitment or release. |
| [scope-detail](/2/apps/scope-detail.html?project=harbour-island) | 1 / 1 | 457 V | page | **Combine** — SCOPE drill-down; show nested WBS/quantities without adding parent cost twice. |
| [trace-legal](/2/apps/trace-legal.html?project=harbour-island) | 5.3 / 9 | 484 V | page | **Split** — Read-only statutory reference separate from project obligation acceptance; link by citation. |
| [triage](/2/lab/triage.html?project=harbour-island) | 1 / 9 | 457 V* | not shown | **Combine** — CORE review stream, not a new problem register; preserve fast swipe and explicit review. |
| [contract-blackout](/2/lab/contract-blackout.html?project=harbour-island) | 1.8 / 41 | 435 V | not shown | **Combine** — TRACE deliverable matrix for one contract; accepted vs merely submitted stays clear. |
| [sprout](/2/lab/sprout.html) | 1.5 / 3 | 405 V | page | **Keep** — One entry for App Creator, full IDE and examples, no fragmented Sprout navigation. |
| [submittals](/2/apps/submittals.html) | 9.6 / 14 | 3372 N | record/link | **Combine** — CORE register view with review state and revision lineage; same sheet/board shell. |
| [packages](/2/apps/packages.html) | 1 / 11 | 3209 N | record/link | **Combine** — Design package register belongs to PACK family; distinct from IWP readiness. |
| [assumptions](/2/apps/assumptions.html) | 9.9 / 15 | 2202 N | record/link | **Combine** — CORE register; link assumption to PATH risk and decisions, avoid duplicate issue. |
| [decisions](/2/apps/decisions.html) | 6.9 / 18 | 1782 N | record/link | **Combine** — CORE decision register; show authority, required-by and related assumption. |
| [minutes](/2/apps/minutes.html) | 14.6 / 17 | 2768 N | page | **Combine** — Meeting record is source; extracted actions belong to the action board. |
| [actions](/2/apps/actions.html) | 9.9 / 14 | 2324 N | record/link | **Combine** — CORE actions with TODAY private focus/handoff links; shared action lifecycle. |
| [punch](/2/apps/punch.html) | 111.9 / 11 | 1676 N | page | **Combine** — CORE deficiency register; page list, keep filter and grid/board; no unbounded card stack. |
| [issues](/2/apps/issues.html) | 1 / 12 | 2919 N | record/link | **Combine** — CORE issue register; use typed severity/owner/impact, not copied risks. |
| [permits](/2/apps/permits.html) | 1 / 12 | 2979 N | record/link | **Combine** — TRACE permit view; separate regulatory authorization from field progress. |
| [safety](/2/apps/safety.html) | 6.8 / 19 | 2087 N | record/link | **Combine** — TRACE safety obligations and issue references; PULSE capture supplies observations. |
| [toolbox-talks](/2/apps/toolbox-talks.html) | 12.2 / 29 | 1560 N | page | **Combine** — PROCS briefing templates/run history; not a separate procedure engine. |
| [inventory](/2/apps/inventory.html) | 10.3 / 14 | 3213 N | record/link | **Combine** — PACK materials readiness and CORE stock register; reuse quantities and location filters. |
| [change-orders](/2/apps/change-orders.html) | 22.4 / 10 | 1553 N | page | **Combine** — CORE commercial change register linked to SCOPE and PATH; compact bounded list. |
| [commitments](/2/apps/commitments.html) | 10.1 / 17 | 3296 N | record/link | **Combine** — PACK commercial readiness linked to SCOPE cost register; one commitment record. |
| [risks](/2/apps/risks.html) | 7.4 / 18 | 1960 N | record/link | **Combine** — CORE risk register; PATH risk model consumes it without copying probability inputs. |
| [fleet](/2/apps/fleet.html) | 4.4 / 19 | 1602 N | record/link | **Combine** — PACK equipment logistics; link planned windows and actual locations. |
| [modules](/2/apps/modules.html) | 2.6 / 18 | 1788 N | record/link | **Combine** — CORE offsite module register, visualized in SITE as model elements where linked. |
| [standards](/2/apps/standards.html) | 3.9 / 17 | 1632 N | record/link | **Combine** — CORE standard-item library, TRACE requirement links; do not treat standard item as acceptance. |
| [factors](/2/apps/factors.html) | 4.6 / 19 | 1621 N | record/link | **Combine** — SCOPE estimating factor library; explicit provenance and units. |
| [orgs](/2/apps/orgs.html) | 3.1 / 19 | 1575 N | record/link | **Combine** — CORE organization records; show parent/role links, not another contacts database. |
| [contacts](/2/apps/contacts.html) | 5.4 / 20 | 1942 N | record/link | **Combine** — CORE people records; one identity for approvals, responsibilities and actions. |
| [pipeline](/2/apps/pipeline.html) | 1 / 12 | 1290 N | record/link | **Combine** — CORE opportunity register, portfolio links; hide when irrelevant to project. |
| [interactions](/2/apps/interactions.html) | 7.1 / 17 | 1605 N | record/link | **Combine** — CORE stakeholder interaction history tied to contact/organization. |
| [lessons](/2/apps/lessons.html) | 6.7 / 17 | 1602 N | record/link | **Combine** — CORE learning register; direct links to action, risk, assumption and FLEX training. |
| [time](/2/apps/time.html) | 1 / 3 | 478 V | page | **Combine** — PULSE time booking through real activity/crew records; keep capture independent of private to-dos. |
| [calculators](/2/apps/calculators.html) | 3.1 / 3 | 462 V | page | **Combine** — Xtrůd utilities, unit conversion and engineering aids; label calculations and assumptions. |
| [waiting](/2/apps/waiting.html) | 1.3 / 5 | 470 V | page | **Combine** — CORE controlled-change queue; route actual proposal to accountable approval. |
| [portfolio](/2/apps/portfolio.html) | 1.1 / 12 | 1895 N | record/link | **Combine** — PATH portfolio schedule; one activity model and filters, separate cross-project scope. |
| [metrics](/2/apps/metrics.html) | 3.5 / 13 | 497 V | record/link | **Combine** — Project dashboard detail; evidence-backed KPI with definition/dates and warning on stale input. |
| [charts3d](/2/apps/charts3d.html) | 1.1 / 2 | 484 V | page | **Retire** — Decorative chart mode not a primary decision tool; keep optional Lab visualization. |
| [org-chart](/2/apps/org-chart.html) | 3.9 / 10 | 1428 N | page | **Combine** — Project organization view over CORE contacts/positions/grants; allow drill-down. |
| [library](/2/apps/library.html) | 4.5 / 11 | 543 V | page | **Combine** — Xtrůd component library; use only Harbour portfolio parts and exported geometry. |
| [carbon](/2/apps/carbon.html) | 1.9 / 1 | 1437 N | page | **Combine** — SCOPE component quantity/carbon roll-up; show units and boundary, prevent double count. |
| [holdback](/2/apps/holdback.html) | 5 / 2 | 1415 N | page | **Combine** — SCOPE commercial calculation; label legal assumptions and current source. |
| [learning-curve](/2/apps/learning-curve.html) | 6.2 / 1 | 1244 N | page | **Combine** — SCOPE estimating model; explicitly distinguish assumed learning from observed productivity. |
| [lessons-ahead](/2/apps/lessons-ahead.html) | 5.6 / 8 | 2747 N | record/link | **Combine** — CORE lessons filtered by upcoming PATH activities; one source of lessons. |
| [milestones-ahead](/2/apps/milestones-ahead.html) | 97.3 / 1 | 1720 N | page | **Combine** — PATH milestones view; bounded list and shared date logic, headline next milestone. |
| [people-on-site](/2/apps/people-on-site.html) | 1.6 / 6 | 1902 N | page | **Combine** — Project resource summary; link actual daily reports and PULSE time. |
| [rentals](/2/apps/rentals.html) | 1.8 / 1 | 1857 N | page | **Combine** — PACK rental planning linked to PATH dates and fleet records, not a second schedule. |
| [till-receipt](/2/apps/till-receipt.html) | 30.2 / 1 | 1373 N | page | **Combine** — SCOPE commercial summary; preserve itemization behind expandable or bounded detail. |
| [lab](/2/lab/) | 3.1 / 17 | 425 V | page | **Keep** — Experiments separate from production; retain screenshots, archive stale duplicates. |
| [sqlite](/2/sqlite/) | 1 / 7 | 944 V | not shown | **Split** — Advanced read-only/guarded SQL workspace; do not expose as a default construction workflow. |
| [handoff](/2/apps/handoff.html?project=harbour-island) | 15.5 / 12 | 487 V | record/link | **Combine** — TODAY shift handoff and CORE action board share actions, not a separate backlog. |
| [daily](/2/apps/daily.html) | 1 / 7 | 1394 N | page | **Combine** — TODAY/PULSE daily construction report from captured quantities and field events. |
| [report](/2/apps/report.html) | 4.1 / 13 | 3176 N | page | **Combine** — Project reporting view; compose daily/weekly/monthly from consistent source fields. |
| [field-reports](/2/apps/field-reports.html) | 6.5 / 18 | 2688 N | record/link | **Combine** — PULSE register view of captured events; same record IDs and filters as capture. |
| [rfi](/2/apps/rfi.html) | 6.5 / 16 | 3292 N | record/link | **Combine** — CORE RFI register; keep response/due/approval state and link held PATH/PACK work. |
| [2/apps/index](/2/apps/index.html) | 2.2 / 14 | 2397 N* | redirect | **Retire** — Legacy Apps index intentionally redirects to project home; retain compatibility URL. |
| [2/lab/1-queries](/2/lab/1-queries.html) | 2.2 / 14 | 2548 N* | redirect | **Retire** — Hidden legacy experiment redirects to home; no separate exposed workflow. |
| [2/lab/2-in-place](/2/lab/2-in-place.html) | 2.2 / 14 | 2362 N* | redirect | **Retire** — Hidden legacy experiment redirects to home; no separate exposed workflow. |
| [2/lab/3-as-of](/2/lab/3-as-of.html) | 2.2 / 14 | 2367 N* | redirect | **Retire** — Hidden legacy experiment redirects to home; no separate exposed workflow. |
| [2/lab/4-fork](/2/lab/4-fork.html) | 2.2 / 14 | 2180 N* | redirect | **Retire** — Hidden legacy experiment redirects to home; keep historical source. |
| [2/lab/4d](/2/lab/4d.html) | 2.3 / 7 | 432 V | record/link | **Combine** — SITE default model/timeline; maintain isolated educational tour only as Lab link. |
| [2/lab/5-uncertain](/2/lab/5-uncertain.html) | 2.2 / 14 | 2242 N* | redirect | **Retire** — Hidden legacy experiment redirects to home; PATH forecast now owns uncertainty. |
| [2/lab/6-speak](/2/lab/6-speak.html) | 2.2 / 14 | 2222 N* | redirect | **Retire** — Hidden legacy experiment redirects; HAL owns voice interface concept. |
| [2/lab/app-creator](/2/lab/app-creator.html) | 1.8 / 15 | 479 V | page | **Combine** — Sprout project-data builder; code/blocks/HAL levels reuse the same program. |
| [2/lab/bid-levelling](/2/lab/bid-levelling.html) | 4.2 / 6 | 456 V | record/link | **Combine** — SCOPE estimating and bid comparison lab; preserve exclusions and scope normalization. |
| [2/lab/constellation](/2/lab/constellation.html) | 1.6 / 1 | 420 V | page | **Keep** — Lab relationship exploration; promote only if it answers project questions better than CORE. |
| [2/lab/constructability](/2/lab/constructability.html) | 3 / 8 | 471 V | page | **Combine** — SITE/PACK constructability review using source geometry and constraints; prototype until validated. |
| [2/lab/digital-mockup](/2/lab/digital-mockup.html) | 1.1 / 11 | 426 V | not shown | **Keep** — Concept film labelled future implementation; no claim of active VR capability from the film. |
| [2/lab/exposure](/2/lab/exposure.html) | 4 / 3 | 527 V | page | **Combine** — TRACE/PULSE hazard exposure lens; distinguish observations from safety authorizations. |
| [2/lab/fmc-example](/2/lab/fmc-example.html) | 4.5 / 1 | 419 V* | record/link | **Retire** — Fixed-example illustrative forecast; archive under PATH research, actual project FMC owns operations. |
| [2/lab/fmc](/2/lab/fmc.html) | 17.1 / 8 | 3077 N | redirect | **Combine** — Legacy FMC link already redirects to PATH risk view; no standalone app. |
| [2/lab/gate](/2/lab/gate.html) | 3.6 / 2 | 480 V | page | **Keep** — Lab logistics simulation; future PACK/SITE scenario model with measured assumptions. |
| [2/lab/ghosts](/2/lab/ghosts.html) | 2 / 2 | 644 V | page | **Combine** — SITE what-if visual comparison; share one renderer, distinguish planned geometry. |
| [2/lab/how-it-works](/2/lab/how-it-works.html) | 2.1 / 18 | 446 V | page | **Keep** — Lab/architecture reference for developers, not project operational chrome. |
| [2/lab/jsa](/2/lab/jsa.html) | 4.6 / 6 | 433 V | record/link | **Combine** — PROCS/TRACE planning template and hazard check linked to PACK; no auto safety approval. |
| [2/lab/missing-records](/2/lab/missing-records.html) | 1 / 12 | 429 V* | not shown | **Keep** — Lab gap-discovery workflow; show coverage and suggested omissions, not false completeness. |
| [2/lab/mother-iap](/2/lab/mother-iap.html) | 1.6 / 7 | 383 V | not shown | **Retire** — Earlier planning demo in Lab archive; actual IAP room is canonical. |
| [2/lab/mother-shift](/2/lab/mother-shift.html) | 2.2 / 5 | 384 V | not shown | **Retire** — Earlier handoff scene; keep as chapter in the interactive demo only. |
| [2/lab/one-shift-hal](/2/lab/one-shift-hal.html) | 1.5 / 6 | 374 V | not shown | **Combine** — Interactive demo chapter; use the same HAL command surface. |
| [2/lab/one-shift-one-plan](/2/lab/one-shift-one-plan.html) | 1 / 8 | 439 V | not shown | **Keep** — Lab-only extended interactive demonstration; not an operational workspace. |
| [2/lab/one-shift-pack](/2/lab/one-shift-pack.html) | 1.9 / 5 | 385 V | not shown | **Combine** — Demo chapter invokes PACK, not a parallel package editor. |
| [2/lab/one-shift-pulse](/2/lab/one-shift-pulse.html) | 1.1 / 5 | 383 V | not shown | **Combine** — Demo chapter invokes PULSE capture; don't duplicate the field flow. |
| [2/lab/one-shift-site3d](/2/lab/one-shift-site3d.html) | 1 / 6 | 879 V | not shown | **Combine** — Demo chapter uses SITE actual 3D viewport; reuse renderer. |
| [2/lab/one-shift-xtrud](/2/lab/one-shift-xtrud.html) | 1.5 / 3 | 394 V | not shown | **Combine** — Demo chapter demonstrates real Xtrůd parameters; never fake a second CAD workspace. |
| [2/lab/perf](/2/lab/perf.html) | 2.2 / 14 | 2346 N* | redirect | **Retire** — Hidden legacy public route redirects home; performance measurements belong in About/internal tests. |
| [2/lab/procs](/2/lab/procs.html) | 7.6 / 8 | 441 V | record/link | **Combine** — Educational example within PROCS introduction; retain real controlled procedure logic. |
| [2/lab/pulse-rounds-demo](/2/lab/pulse-rounds-demo.html) | 1.6 / 3 | 386 V | not shown | **Combine** — Lab demonstration of capture and scheduled rounds; same field observations, two workflows. |
| [2/lab/sprout-live](/2/lab/sprout-live.html) | 1 / 15 | 427 V | not shown | **Combine** — Sprout examples tab; shared syntax styling and actual cell evaluation. |
| [2/lab/today-morning](/2/lab/today-morning.html) | 1 / 1 | 373 V | not shown | **Combine** — TODAY intro chapter, not personal planning app; calm initial presentation. |
| [2/lab/weather-years](/2/lab/weather-years.html) | 3 / 1 | 402 V | page | **Keep** — Lab weather series; promote to PATH scenario input only with real provenance. |
| [2/lab/whos-away](/2/lab/whos-away.html) | 4.1 / 1 | 818 V | page | **Combine** — Project resource/calendar lens over CORE people and commitments. |
| [landing](/) | 2.5 / 8 | 409 V | page | **Keep** — Construction-first opening, clear entry to project + HAL; first-visit TaskIAP intro. |
| [about](/about.html) | 2.8 / 4 | 446 V | not shown | **Keep** — Performance, source size, limitations and actual measurements; no sales claims. |
| [source-workbench](/2/editor/site.html) | 1 / 8 | 910 V | not shown | **Split** — Whole-site draft editor with diff export, separate from operational project changes. |
| [sprout-ide](/2/ide/) | 2.2 / 14 | 2244 N* | redirect | **Split** — Canonical editable IDE reached only by intended Sprout handoff; direct URL may redirect. |
| [sprout-editor](/2/editor/) | 2.2 / 14 | 2294 N* | redirect | **Retire** — Legacy editor route intentionally redirects; use Sprout full IDE/source workbench. |
| [architecture](/2/architecture.html) | 2.2 / 14 | 2291 N* | redirect | **Retire** — Hidden legacy document redirects; keep architecture journal under resources instead. |

N = native first idle; V = first visible standalone sample; * = data calculation or loading text still visible. Redirected URLs are compatibility/archive surfaces; the IDE is intentionally opened via Sprout, not through its direct URL.

## Follow-through

The source harness is `tools/ui/blackhat.py`; it visits declared navigation plus directly reachable app/Lab pages, records render/scroll/context evidence, and supports focused rechecks. The shared changes in this batch are verified separately using `tools/ui/base-dashboard-audit.py`. This batch also adds explicit model LOD, scoped CWA and IWP geometry, actual planned IWP creation, and CAD export. The new Lab flow sheet is an illustrative review-request prototype, never an operational work protection system. Remaining rows are an architecture and workflow backlog, not a claim that all recommendations have already been implemented.
