// SproutSQL's tests: node test.js          the language tests three ways, the compiler's shortcuts, the store's tests, and the browser's
//                    node test.js --bench  and every measurement in RESULTS.md, at the demo's size and at 10x
const { spawnSync } = require("child_process"), path = require("path");
const run = (file, ...args) => { console.log(`\n==== node ${file} ${args.join(" ")}`); const r = spawnSync(process.execPath, [path.join(__dirname, file), ...args], { stdio: "inherit" }); return r.status === 0; };
const results = [run("tests/lang.js"), run("tests/optimize.js"), run("tests/store.mjs"), run("tests/browser.cjs")];
if (process.argv.includes("--bench"))
  for (const [file, small, big] of [["bench/model.mjs", "1", "10"], ["tests/store.mjs", null, "10"], ["bench/procedure.mjs", "1", "10"], ["bench/columns.mjs", "100000", "1000000"], ["bench/fmc-gpu.mjs", "100000", "1000000"]])
    for (const n of [small, big]) if (n) results.push(run(file, n));
console.log(`\n${results.filter(Boolean).length} of ${results.length} ran cleanly`);
process.exit(results.every(Boolean) ? 0 : 1);
