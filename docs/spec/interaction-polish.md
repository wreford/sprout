# Interaction polish (20 December 2026)

## Operating principles

- The project home opens on work that needs attention, not an introduction. The optional explanatory tile remains available under Arrange; saved custom layouts remain untouched. The long demonstration stays in Lab.
- HAL opens only on demand from the app toolbar. A collapsed assistant cannot cover work, photos, timeline controls, or action buttons. Opening a command expands locally; conversation history is retained. Current HAL routes must point to the real app; local commands do not imply AI providers or authority to write project records.
- First paint is part of the product. The Gantt and planning wall use the same chart stylesheet before and after the worker loads, so the date axis scrolls inside the chart, never the page.
- Intro animations are optional, code-first and viewport-fitted, with one clearly visible exit; no duplicated navigation or forced second click. Reduced-motion preferences still defer animation.

## Acceptance

- At 320 and 390 CSS pixels, 19 working app entry points fit the viewport; HAL starts collapsed, and actual app links work.
- Schedule: verify the initial snapshot before the worker loads, then confirm the live Gantt can scroll horizontally without increasing document width.
- Home: open a fresh store, verify the needs-attention tile leads the dashboard; Arrange still offers the optional explanatory tile.
- PULSE: choose a local photo, verify HAL disappears while composing and returns after posting; no typing or drop-down is required.
- Intro: 844×330 landscape uses the entire viewport, skip returns to the working app.
- Desktop: live Schedule still fits; compact HAL command works and Escape/collapse restores the app. Home's 15 source checks pass on both Sprout engines.

Browser tests are against the actual source and a separate local project store; no production project records are changed.
