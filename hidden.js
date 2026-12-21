// A page kept but hidden (the owner, 17DEC2026: "Hide all the old shit", "No secret link"; decision 134): every visitor
// goes to the project home. Git keeps the page. Only the test suite opens these pages: its browser sets
// window.taskiapKept before any page runs (parametricIDE/test.cjs, perf.cjs). tools/hide/build.mjs puts this on them.
// A deliberate SCOPE formula handoff is the only product entry to the full
// unlisted IDE. The URL alone does not open it or contain project data.
let hasScopeFormula = false;
if (/^\/2\/ide\/(?:index\.html)?$/.test(location.pathname) && location.hash === '#living-formula')
  try { hasScopeFormula = !!sessionStorage.getItem('taskiap.ide.living-formula') } catch {}
// The project snapshot is also a one-time, same-tab local handoff; the
// address contains no cells. more.js consumes and validates its age/shape.
let hasProjectSnapshot=false;
if (/^\/2\/ide\/(?:index\.html)?$/.test(location.pathname) && location.hash==='#project-snapshot')
  try { hasProjectSnapshot=!!sessionStorage.getItem('taskiap.ide.project-snapshot.v1') } catch {}
let explicitIDE=false;
if (/^\/2\/ide\/(?:index\.html)?$/.test(location.pathname))
  try { const entry=sessionStorage.getItem('taskiap.ide.entry'); explicitIDE=!!entry&&entry===location.hash&&(entry==='#source-workbench'||/^#page=[cp]\.[A-Za-z0-9_-]+$/.test(entry)); if(explicitIDE)sessionStorage.removeItem('taskiap.ide.entry') } catch {}
if (!window.taskiapKept && !hasScopeFormula && !hasProjectSnapshot && !explicitIDE) { document.documentElement.style.display = "none"; location.replace("/2/apps/home.html") }
