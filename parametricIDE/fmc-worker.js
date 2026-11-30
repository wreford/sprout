// FMC (the full Monte Carlo) off the page's own thread: the forecast of the finish and the spread of the cost, worked
// out here so a large plan never stalls the page. The same functions the page uses for small plans; only where they
// run differs.
import { forecast } from "./schedule.js";
import { costSpread } from "./estimate.js";

const JOBS = { forecast: ({ input, runs, seed, extra }) => forecast(input, runs, seed, extra), spread: ({ input, runs, seed }) => costSpread(input, runs, seed) };
onmessage = ({ data }) => {
  const { id, kind } = data;
  // anything but a forecast was a cost spread, as before; a kind it does not know is said so, not guessed at
  const job = JOBS[kind] || (kind === undefined || kind === "cost" || kind === "costSpread" ? JOBS.spread : null);
  try { if (!job) throw new Error(`the worker has no job called ${kind}`); postMessage({ id, result: job(data) }); }
  catch (e) { postMessage({ id, error: String((e && e.message) || e) }); }
};
