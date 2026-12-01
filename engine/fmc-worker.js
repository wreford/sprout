// FMC (the full Monte Carlo) off the page's own thread: the forecast of the finish and the spread of the cost, worked
// out here so a large plan never stalls the page. The same functions the page uses for small plans; only where they
// run differs.
import { forecast } from "../parametricIDE/schedule.js";
import { costSpread } from "../parametricIDE/estimate.js";
import { runRange, priceGates } from "./fmc.js";

// batch: CORE's continuous FMC (fmc.js): a range of runs of a compiled network. The network comes once per
// job (key); later batches of the same job send only the range.
let net = null;
const JOBS = { forecast: ({ input, runs, seed, extra }) => forecast(input, runs, seed, extra), spread: ({ input, runs, seed }) => costSpread(input, runs, seed),
  price: ({ net: C, comps, runs, n }) => priceGates(C, comps, runs, n),
  batch: ({ key, net: C, from, to }) => { if (C) net = { key, C }; if (!net || net.key !== key) throw new Error("the worker doesn't have that network"); return runRange(net.C, from, to); } };
onmessage = ({ data }) => {
  const { id, kind } = data;
  // anything but a forecast was a cost spread, as before; a kind it does not know is said so, not guessed at
  const job = JOBS[kind] || (kind === undefined || kind === "cost" || kind === "costSpread" ? JOBS.spread : null);
  try { if (!job) throw new Error(`the worker has no job called ${kind}`); postMessage({ id, result: job(data) }); }
  catch (e) { postMessage({ id, error: String((e && e.message) || e) }); }
};
