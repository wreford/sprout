// A page kept but hidden (the owner, 17DEC2026: "Hide all the old shit", "No secret link"; decision 134): every visitor
// goes to the project home. Git keeps the page. Only the test suite opens these pages: its browser sets
// window.taskiapKept before any page runs (parametricIDE/test.cjs, perf.cjs). tools/hide/build.mjs puts this on them.
if (!window.taskiapKept) { document.documentElement.style.display = "none"; location.replace("/2/apps/home.html") }
