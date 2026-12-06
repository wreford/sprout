// Experiment 6 (idea 8): speaking to PULSE. The text path (6-speak.sp): what was heard turned into PULSE's command and
// read back before anything applies; its tests are sentences as dictation writes them. The page adds the microphone
// where the browser has speech recognition (Safari on iPhone, Chrome with a microphone).
import { sprout, text, median, ms, K, cli } from './lab.js';

export const title = 'Speaking to PULSE';
export const about = `Say a sentence, such as RFI 4 answer the ramp is a switchback, and it is turned into PULSE's own command, /rfi rfi-004 answer "The ramp is a switchback", and shown back before anything applies. The turning is a page of Sprout (6-speak.sp): the record (a word and its number, R.F.I. four and RFI-18 included), then what to do (or what to do said first, close RFI 5), then what it says. The tests below are sentences as dictation writes them.`;
export async function hearer() {
  const { C, up } = await sprout(), page = C.exec(C.load(await text('2/experiments/lab/6-speak.sp'), '6-speak.sp'), up).cell;
  return { heard: t => C.toJS(C.call(C.get(page, 'heard', up), t, up)), tests: C.toJS(C.get(page, 'tests', up)), C, up, page };
}
export async function run(say) {
  const { heard, tests } = await hearer(), src = await text('2/experiments/lab/6-speak.sp');
  const sentences = [...src.matchAll(/^\s+\(heard "((?:[^"\\]|\\.)*)"\)/gm)].map(m => m[1].replace(/\\"/g, '"'));
  sentences.forEach((s, i) => { const h = heard(s); say(`${tests[i] ? 'ok' : 'FAILS'}: ${s}`, h.command ? `${h.command} (reads: ${h.reads})` : h.why) });
  say('Tests', `${K(tests.filter(t => t).length)} of ${K(tests.length)} pass`);
  const [t] = await median(() => sentences.forEach(heard), 5);
  say('Time to turn a sentence into a command', ms(t / sentences.length));
}
await cli(import.meta.url, { title, run });
