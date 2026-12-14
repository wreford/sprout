// What the IDE's tutorials need of the tab (decision 122): the rest is Sprout, in ide.sp.
// A tutorial is a series of steps (tutorials/index.json: each tutorial's name, title and summary, and its steps' file, title
// and summary, in order); each step is a whole page that builds on the one before (tutorials/<name>/<file>.sp).
// - pages: every step as a page named tutorial-<name>-<file>, for the pages start is given (as the puzzles are)
// - tell: the index sent to the IDE as an event, so it can show the steps, find them and move through them
import { send } from '../host/tab.js';

export async function tutorials() {
  const index = await fetch(new URL('tutorials/index.json', import.meta.url)).then(r => r.json(), () => []);
  const pages = Object.fromEntries(index.flatMap(tutorial => tutorial.steps.map(step => [`tutorial-${tutorial.name}-${step.file}`, new URL(`tutorials/${tutorial.name}/${step.file}.sp`, import.meta.url).href])));
  return { pages, tell: () => send({ on: 'tutorial-index', index }) };
}
