// where a cold build of the side-by-side model spends its planning time
import { createRequire } from "module"; const require = createRequire(import.meta.url);
process.removeAllListeners("warning"); process.on("warning", () => {});
const { environment, model, sideBySide } = await import("./model.mjs");
const Q = require("../sproutsql.js"), S = Q.S;
const src = sideBySide(model, +process.argv[2] || 10);
let t = performance.now(); const units = Q.splitUnits(src); console.log("split", performance.now() - t);
const db = Q.open(":memory:", { env: environment() });
db.write("m.sp", src);
const real = db.all.bind(db), timed = {};
db.all = (sql, ...p) => { const t = performance.now(); const r = real(sql, ...p); const k = sql.slice(0, 40); timed[k] = (timed[k] || 0) + performance.now() - t; return r; };
const r = db.build("m.sp"); console.log(r.ms, timed);
