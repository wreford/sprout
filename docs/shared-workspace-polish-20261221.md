# Shared first-use and chrome polish

Baseline: 97b1c7835ba5f45a418ac021703b956e02022c1c. Inspected the shared shell and generated native pages (RFI, Permits, PULSE, SITE, Schedule, TODAY) plus secondary action rules for CORE, SCOPE and specialist workbenches.

| Before | After |
|---|---|
| Find was a floating generic div, with no visible touch Close, no modal focus containment, no return focus, and no loading content if selected before the first search response. Enter considered any anchor, including anchors without valid links. | Real native dialog, visible Close and opening status; native modal keyboard containment; input receives focus when first result arrives; Close/Escape restores the opener; Enter follows only actual linked results. Existing search worker, routes and results are unchanged. |
| Secondary-action dialog unconditionally returned focus to the toolbar after close, potentially overriding a destination control opened by an action. | Track expanded state, restore only when no subsequent action has focus. |
| Temporary-store notice disappeared after eight seconds and could be suppressed by the stale-example notice; a stale notice promoted a destructive reset directly in the work area. | Compact persistent warning while storage is temporary. Existing migration warnings take priority; stale-example notice is informative and dismissible without changing records. Explicit Tools reset remains available and keeps the existing confirmation. |
| The 360px-native bar had no wrap escape for extra controls and a 38px HAL target. CORE return link had no dedicated touch treatment. | Narrow only: allow a necessary wrap, keep full 44px Find/HAL/demo targets, and style the real CORE return as a legible touch target. No navigation tree changes. |

Validation: native Find lifecycle test executes the actual host functions using a minimal DOM/dialog fixture; loading, focus, real-link keyboard action, cancel and visible Close pass. Storage notice model checks durable/memory/stale/migration priority. Shared action-policy and 1,146 route-context checks pass. Node parse and diff checks pass. Local headless Chromium executable is unavailable, so no screenshot, rendered pixel measurement, or Safari-specific claim is made. Actual browser smoke should cover native Find on desktop and touch, the 320–360px toolbar including Edit, and a volatile-storage launch.
