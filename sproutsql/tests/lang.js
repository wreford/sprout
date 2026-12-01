// Sprout 3's own language tests (../../sprout3/test.js), run three ways, each in a Node of its own:
//   node tests/lang.js original   Sprout 3 as it is, to know every test's name and answer
//   node tests/lang.js fork       the same tests on SproutSQL's copy of the language (no game layer)
//   node tests/lang.js through    the same, with every val (a value worked out from "result : ...") built by SproutSQL:
//                                 written to files, built in a step, stored in fields, and read back from its row
//   node tests/lang.js            all three, and every difference with its reason
// The test file is read, not copied: its requires are pointed at the copy being tested, and the game layer is a stub
// that says it is gone, so a block that plays a game stops there (and the tests it didn't reach are listed).
const fs = require("fs"), path = require("path"), Module = require("module"), { execFileSync } = require("child_process");
const SPROUT3 = path.join(__dirname, "../../sprout3"), HERE = path.join(__dirname, "..");
const mode = process.argv[2];

if (!mode) {
  const runs = {};
  for (const m of ["original", "fork", "through"]) runs[m] = JSON.parse(execFileSync(process.execPath, [__filename, m], { maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] }).toString().split("\n").filter(l => l.startsWith("{")).pop());
  const names = Object.keys(runs.original.results);
  const count = (r, v) => Object.values(r.results).filter(x => x === v).length;
  console.log(`Sprout 3: ${count(runs.original, true)} pass, ${count(runs.original, false)} fail, of ${names.length}`);
  for (const m of ["fork", "through"]) {
    const r = runs[m], diff = names.filter(n => r.results[n] !== runs.original.results[n]);
    if (Object.keys(r.kinds).length) console.log(`\n${m}: values built through SQLite, by the kind of row they were kept as: ${JSON.stringify(r.kinds)}`);
    console.log(`\n${m}: ${count(r, true)} pass, ${count(r, false)} fail, ${names.filter(n => !(n in r.results)).length} not reached; ${diff.length} differ from Sprout 3`);
    // a test not reached was stopped by the block it is in: the stop that came after the last test reached before it
    let reached = null; const why = {};
    for (const n of names) { if (n in r.results) reached = n; else why[n] = (r.stopped.find(s => s.after === reached) || {}).why || "?"; }
    for (const n of diff) console.log(`  ${n in r.results ? (r.results[n] ? "passes" : "FAILS") : "not reached"}: ${n}${n in r.results ? "" : "  (" + why[n] + ")"}`);
  }
  process.exit(0);
}

let src = fs.readFileSync(path.join(SPROUT3, "test.js"), "utf8");
// each test's name and answer; a name used twice is numbered
src = src.replace(/const ok = \(name, cond\) => \{/, "const ok = (name, cond) => { name = __name(name); __results[name] = !!cond;");
src = src.replace(/console\.log\(pass \+ " passed[\s\S]*$/, "console.log(JSON.stringify({ results: __results, stopped: __stopped, kinds: __kinds }));\n");
if (mode !== "original") {
  const core = JSON.stringify(path.join(HERE, "sprout3.js")), host = JSON.stringify(path.join(HERE, "sqlite-host.js"));
  src = src.replace(/require\("\.\/sprout3\.js"\)/g, `require(${core})`).replace(/require\("\.\/sqlite-host\.js"\)/g, `require(${host})`)
    .replace(/require\("\.\/live3\.js"\)/g, "__gameLayer");
  // the game section at the top level goes in a block of its own, and every block stops at the game layer
  src = src.replace("// the game: events in, states out", "{\n// the game: events in, states out").replace("// ---------------- the standard words (decision 99)", "}\n// ---------------- the standard words (decision 99)");
  src = src.replace(/^\{$/gm, "try {").replace(/^\}$/gm, "} catch (e) { __stop(e); }");
}
// (SproutSQL is loaded first, as a program using it would be, so the test's own log sink is the one set last)
if (mode === "through") src = `const __Q = require(${JSON.stringify(path.join(HERE, "sproutsql.js"))}), __db = __Q.open(":memory:");\n` + src.replace(/const val = src => [^\n]*/, `
const val = src => { __db.write("t.sp", "result : " + src); __db.build("t.sp"); const r = __db.row("t.sp", "result"); __kinds[r.kind] = (__kinds[r.kind] || 0) + 1;
  if (r.kind === "error") throw new Error(JSON.parse(r.error).message); return r.kind === "code" ? r.value : S.format(__Q.decode(r, {})); };`);

const seen = {}, last = [];
global.__results = {}; global.__stopped = []; global.__kinds = {};
global.__name = n => { n = String(n); seen[n] = (seen[n] || 0) + 1; const full = seen[n] > 1 ? n + " #" + seen[n] : n; last.push(full); return full; };
const GONE = new Error("the game layer is not part of SproutSQL");
global.__gameLayer = new Proxy({}, { get: () => () => { throw GONE; } });
// a block that stopped: the tests after the last one it reached weren't run
global.__stop = e => { global.__stopped.push({ after: last[last.length - 1] || null, why: e === GONE ? "the game layer" : "stopped: " + (e && e.message || e) }); };
process.removeAllListeners("warning"); process.on("warning", () => {});
const m = new Module(path.join(SPROUT3, "test.js"), module);
m.filename = path.join(SPROUT3, "test.js"); m.paths = Module._nodeModulePaths(SPROUT3);
m._compile(src, m.filename);
