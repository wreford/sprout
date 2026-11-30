// FMC (the full Monte Carlo) off the page's own thread: the forecast of the finish and the spread of the cost, worked
// out here so a large plan never stalls the page. The same functions the page uses for small plans; only where they
// run differs.
import { forecast } from "./schedule.js";
import { costSpread } from "./estimate.js";

onmessage = ({ data }) => {
  const { id, kind, input, runs, seed, extra } = data;
  try { postMessage({ id, result: kind === "forecast" ? forecast(input, runs, seed, extra) : costSpread(input, runs, seed) }); }
  catch (e) { postMessage({ id, error: String(e.message || e) }); }
};
