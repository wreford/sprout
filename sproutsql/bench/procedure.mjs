// Test 9: the procedure that logs every constraint (procedure-07, "Log every constraint", in workspace/sop-run.js), three
// ways over the same records (workspace/data.js):
//   CORE now:   the records as JS arrays, made into Sprout values for the step's Sprout program (sop-run.js's hostIn)
//   plain JS:   the same tests written as JavaScript filters
//   SproutSQL:  the records in SQLite as CORE's store keeps them (records(kind, id, pos, data)), and the procedure
//               written with query cells, built as a file in a step
//   node bench/procedure.mjs [copies]   (copies: every record this many times, ids suffixed; default 1)
import { createRequire } from "module"; import fs from "fs"; import path from "path";
const require = createRequire(import.meta.url);
process.removeAllListeners("warning"); process.on("warning", () => {});
const Q = require("../sproutsql.js"), S = Q.S;
S.setLog(() => {});
const here = path.dirname(new URL(import.meta.url).pathname), repo = path.join(here, "../..");
const data = await import(repo + "/workspace/data.js");
const copies = +process.argv[2] || 1;
const ms = t => +(performance.now() - t).toFixed(2);
const KINDS = ["rfis", "submittals", "permits", "inventory", "packages", "requirements", "issues", "commitments", "wbs"];
const lists = Object.fromEntries(KINDS.map(k => [k, Array.from({ length: copies }, (_, c) => data[k].map(r => c ? { ...r, id: r.id + "-" + c } : r)).flat()]));

// ---- the procedure's own text, as CORE keeps it
const sop = fs.readFileSync(repo + "/workspace/sop-run.js", "utf8");
const CODE = /"procedure-07": \{ "Log every constraint": \{ kind: "sprout", when: "always", code: `([\s\S]*?)` \}/.exec(sop)[1];

// ---- CORE now: each list made into Sprout values (sop-run.js's toSprout), then the program run over them
function toSprout(v) {
  if (Array.isArray(v)) return S.valueCellOf(v.map(toSprout), new Map());
  if (v && typeof v === "object") return S.valueCellOf([], new Map(Object.entries(v).filter(([, x]) => x != null && typeof x !== "function").map(([k, x]) => [k, toSprout(x)])));
  return v == null ? "" : v;
}
function coreNow() {
  const host = Object.fromEntries(KINDS.map(k => [k, toSprout(lists[k].map(r => ({ ...r, log: undefined, doc: undefined, versions: undefined, auto: undefined, why: undefined })))]));
  for (const k in host) Object.defineProperty(S.globals, k, { value: host[k], writable: true, configurable: true, enumerable: true });
  try { return S.partsOf(S.load(CODE).field("holds")).map(String); } finally { for (const k in host) delete S.globals[k]; }
}

// ---- plain JS
function plainJS() {
  const st = r => r.status || "", has = (r, ...w) => w.some(x => st(r).includes(x)), L = lists;
  const ids = [...L.rfis.filter(r => has(r, "Open", "Draft")), ...L.submittals.filter(r => st(r) !== "Approved"), ...L.permits.filter(r => st(r) !== "Issued"),
    ...L.inventory.filter(r => ("ordered" in r && !("received" in r)) || ("received" in r && "ordered" in r && r.received < r.ordered)),
    ...L.inventory.filter(r => has(r, "On hold", "Late", "Not ordered")), ...L.packages.filter(r => !has(r, "Issued for construction", "Issued for tender")),
    ...L.requirements.filter(r => has(r, "Not met") && !String(r.id).startsWith("need-")), ...L.issues.filter(r => st(r) === "Open"),
    ...L.commitments.filter(r => has(r, "On hold", "Late", "In tender", "Pending")), ...L.wbs.filter(w => w.type === "IWP" && st(w) === "Constrained")].map(r => String(r.id));
  return [...new Set(ids)];
}

// ---- SproutSQL: the records where they are, and the procedure asking them
const PROCEDURE = `-- what holds work: an open record of these kinds, asked of the records where they are kept
st : "coalesce(data ->> '$.status', '')"
of : [kind test | query "select id from records where kind = '[kind]' and ([test]) order by pos"]
rfi : of ["rfis", "instr([st], 'Open') or instr([st], 'Draft')"]
sub : of ["submittals", "[st] != 'Approved'"]
per : of ["permits", "[st] != 'Issued'"]
mat : of ["inventory", "(data ->> '$.ordered' is not null and data ->> '$.received' is null) or data ->> '$.received' < data ->> '$.ordered'"]
mat2 : of ["inventory", "instr([st], 'On hold') or instr([st], 'Late') or instr([st], 'Not ordered')"]
des : of ["packages", "not (instr([st], 'Issued for construction') or instr([st], 'Issued for tender'))"]
req : of ["requirements", "instr([st], 'Not met') and id not like 'need-%'"]
iss : of ["issues", "[st] = 'Open'"]
com : of ["commitments", "instr([st], 'On hold') or instr([st], 'Late') or instr([st], 'In tender') or instr([st], 'Pending')"]
iwp : of ["wbs", "data ->> '$.type' = 'IWP' and [st] = 'Constrained'"]
holds : rfi .. sub .. per .. mat .. mat2 .. des .. req .. iss .. com .. iwp collect [r | r id] distinct
says : (holds length) .. " open records hold work"`;

const out = { copies, records: KINDS.reduce((n, k) => n + lists[k].length, 0) };
let t = performance.now(); const a = coreNow(); out.coreNowMs = ms(t); t = performance.now(); coreNow(); out.coreNowAgainMs = ms(t);
t = performance.now(); const b = plainJS(); out.plainJsMs = ms(t);
const db = Q.open(":memory:");
t = performance.now();
db.step("load the records", () => {
  db.db.exec("create table records(kind text not null, id text not null, pos integer not null, data text not null, primary key(kind, id)) without rowid");
  for (const k of KINDS) lists[k].forEach((r, i) => db.insert("records", { kind: k, id: String(r.id), pos: i, data: JSON.stringify(r) }));
});
out.loadMs = ms(t);
db.write("procedure-07.sp", PROCEDURE);
t = performance.now(); const built = db.build("procedure-07.sp"); out.sproutsqlBuildMs = ms(t);
const holds = () => S.partsOf(db.value("procedure-07.sp", "holds")).map(String);
const c = holds();
t = performance.now(); const again = db.build("procedure-07.sp"); out.sproutsqlAgainMs = ms(t); out.rerunWithNothingChanged = again.reran.length;
// one record changes: an open RFI answered (through update, so it is logged and the procedure's tables move on)
const rfi = lists.rfis.find(r => /Open/.test(r.status));
t = performance.now();
db.step("answer " + rfi.id, () => db.update("records", { kind: "rfis", id: rfi.id }, { data: JSON.stringify({ ...rfi, status: "Answered" }) }));
const after = db.build("procedure-07.sp"); out.afterOneRecordMs = ms(t); out.rerunAfterOneRecord = after.reran.length;
out.holds = { coreNow: a.length, plainJS: b.length, sproutsql: c.length, afterAnswer: holds().length };
out.same = JSON.stringify(a) === JSON.stringify(b) && JSON.stringify(b) === JSON.stringify(c);
out.sameSet = JSON.stringify([...a].sort()) === JSON.stringify([...c].sort());
out.answeredDropsOut = !holds().includes(String(rfi.id)) && c.includes(String(rfi.id));
const lines = s => s.split("\n").filter(l => l.trim() && !/^\s*(--|\/\/)/.test(l)).length;
out.lines = { procedureAsCoreKeepsIt: lines(CODE), coreHostPlumbing: "sop-run.js toSprout + derived + hostIn: 22 lines", plainJS: lines(plainJS.toString()), sproutsqlProcedure: lines(PROCEDURE) };
console.log(JSON.stringify(out, null, 1));
