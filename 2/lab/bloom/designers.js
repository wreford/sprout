// Bloom's designers: the browser's own model, Claude with the person's own key (models.js: 1.0's model layer's
// conventions, the key kept where CORE keeps it and sent only to Anthropic's API), or the mutagen (chance, no model).
// A designer proposes founders and, if it likes, a new gene in Sprout, with one plain sentence of why. Every proposal is
// checked by Sprout before a person sees it (it reads, compiles, sends no effect, makes one gene, doesn't clash, pulls
// with numbers); a failed one gets one retry with Sprout's own error. Nothing but the round's stats and gene source is
// ever sent to a model.
import * as M from './models.js';
const ai = async () => M;
const el = (t, a = {}, ...kids) => { const e = Object.assign(document.createElement(t), a); e.append(...kids); return e };

// the model picker for a colony's designer: the browser's model (said plainly when it's missing), or Claude's models for your key
export async function picker(box, who) {
  const A = await ai(); box.textContent = '';
  if (!A) return box.append(el('p', { className: 'note', textContent: "The model layer couldn't load here; the mutagen still works." }));
  if (who === 'device') { const s = A.LM() ? await A.deviceAvailability() : 'missing'; return box.append(el('p', { className: 'note', textContent: A.DEVICE_SAY[s] ?? s })) }
  const c = A.cfg();
  if (!c.key) { const k = el('input', { type: 'password', placeholder: 'sk-ant-…', ariaLabel: 'Your Anthropic API key', autocomplete: 'off' });
    return box.append(el('p', { className: 'note', textContent: "Claude needs your own Anthropic API key. It is kept in this browser, where CORE's Ask Claude keeps it, and sent only to Anthropic's API." }), k,
      el('button', { className: 'small', textContent: 'Use this key', onclick: async () => { const n = A.cfg(); n.key = k.value.trim(); n.remember = true; A.saveCfg(n); try { await A.loadModels() } catch (e) { box.append(el('p', { className: 'err', textContent: A.explain ? A.explain(e) : e.message })) } picker(box, who) } })) }
  if (!(c.models || []).length) { try { await A.loadModels() } catch (e) { return box.append(el('p', { className: 'err', textContent: A.explain ? A.explain(e) : e.message })) } }
  const cur = A.cfg().model, sel = el('select', { ariaLabel: 'Which Claude model designs' }, ...A.pickerOptions().map(m => el('option', { value: m.id, textContent: m.label, selected: m.id === cur })));
  sel.onchange = () => A.pick(sel.value); box.append(sel, el('p', { className: 'note', textContent: 'Remembered in this browser, with the key, where CORE keeps them.' }));
}

// the round's stats, small: what lived, how they died, the wild genes tried (all from SQLite)
export function stats(db, round) {
  const q = (s, b = []) => db.selectArrays(s, b);
  return { round, lived: q('select c.key, max(s.gen) - min(s.gen) + 1 as gens, max(n) as peak from census s join combos c on c.id = s.combo where s.round = ? group by s.combo order by gens desc, peak desc limit 8', [round]),
    died: q("select cause, count(*) from events where round = ? and kind = 'died' group by cause order by 2 desc limit 6", [round]),
    stillborn: q("select cause, count(*) from events where round = ? and kind = 'stillborn' group by cause order by 2 desc limit 3", [round]),
    rounds: q('select round, player, rival, winner from rounds order by round desc limit 3') };
}

const RULES = `You design founders for a colony in Bloom, an evolution game. Creatures carry genes written in Sprout, a small language.
A gene is a cell: the body slot it takes (mouth, skin, tail, heart, gut, size or mind; one gene per slot, two in one slot clash) and a cell of its own name with its family ("steady" or "wild") and strengths the game reads: graze, carrion, bite, acid, armour, prick, toxin, flock, lure, disguise, speed, cost, life, fertile, litter, regen, size, current, and for wild genes needs (the gene it must be with). A gene that steers has NAME-pull : [e | ...] beside it: e food is the way to food, e kin the way to kin, e stranger the way to the nearest stranger, e distance how far that stranger is (0 close to 1 far), e full how full it is (0 to 1); it gives a number. Sprout reads strictly left to right, so brackets matter: e food * (2 - (e full)). Subtract to negate: 0 - (e stranger). No effects (no save, print, wait).
Example: sieves : [mouth : "sieve", eats : "plankton", sieves : [family : "steady", graze : 0.7, cost : -0.2]]
sieves-pull : [e | e food * 1.2]
Answer only as JSON: {"splice": [gene names, 2 to 5], "gene": "a new gene in Sprout, or empty", "name": "the new gene's name, or empty", "why": "one plain sentence"}. Put the new gene's name in splice if you make one.`;
const ask = (s, stats, picks, err) => `Genes there are (name: what it does):\n${s.names.map(n => `${n}: ${s.notes[n]}`).join('\n')}\n\nThe last round, from SQLite: ${JSON.stringify(stats)}\nThe colony's founders now: ${picks.join(' + ') || 'none'}.${err ? `\n\nYour last answer failed Sprout's check: ${err}. Fix it.` : ''}`;
const parse = t => { const m = String(t).match(/\{[\s\S]*\}/); if (!m) throw new Error('The model answered without the JSON asked for.'); const j = JSON.parse(m[0]); return { splice: [].concat(j.splice ?? []).map(String), gene: String(j.gene ?? ''), name: String(j.name ?? ''), why: String(j.why ?? '') } };

async function claude(text) {
  const A = await ai(); if (!A) throw new Error("The model layer couldn't load here.");
  const c = A.cfg(); if (!c.key) throw new Error('Claude needs your API key: add it above.');
  try { const r = await (await A.client()).messages.create({ model: c.model, max_tokens: 1200, system: RULES, messages: [{ role: 'user', content: text }] });
    return { text: r.content.filter(b => b.type === 'text').map(b => b.text).join(''), by: 'Claude (' + A.modelName(c) + ')' } }
  catch (e) { throw new Error(A.explain ? A.explain(e) : e.message) }
}
let session = null;
async function device(text) {
  const A = await ai(), L = A?.LM(); if (!L) throw new Error(A ? A.DEVICE_SAY.missing : 'This browser has no built-in model.');
  session ??= await L.create({ initialPrompts: [{ role: 'system', content: RULES }], expectedOutputs: [{ type: 'text', languages: ['en'] }] });
  return { text: await session.prompt(text), by: "the browser's own model" };
}
// the mutagen: no model; a random gene of random strengths, and founders drawn by chance
function mutagen(s) {
  const r = () => Math.random(), pick = a => a[Math.floor(r() * a.length)], n = 'mutant-' + Math.floor(r() * 9000 + 1000);
  const ks = ['graze', 'speed', 'cost', 'armour', 'life', 'fertile', 'regen', 'flock', 'lure'], fx = [...new Set([pick(ks), pick(ks), pick(ks)])].map(k => `${k} : ${((r() - 0.35) * 0.8).toFixed(2)}`);
  const pull = pick(['e food', 'e kin', 'e stranger', '0 - (e stranger)']) + ` * ${(r() * 1.5).toFixed(2)}`;
  const steady = s.names.filter(g => s.family(g) === 'steady');
  return { text: JSON.stringify({ splice: [n, pick(steady), pick(steady), pick(steady)], gene: `${n} : [${n} : [family : "steady", ${fx.join(', ')}]]\n${n}-pull : [e | ${pull}]`, name: n, why: 'Chance: a gene of random strengths and three steady genes drawn blind.' }), by: 'the mutagen' };
}

export async function propose(who, { S, stats, picks, check, splice }) {
  let err = null, first = null, spins = 0;
  for (let tries = 1; tries <= 2 && spins < 30; tries++, spins++) {
    const out = who === 'claude' ? await claude(ask(S, stats, picks, err)) : who === 'device' ? await device(ask(S, stats, picks, err)) : mutagen(S);
    let p; try { p = parse(out.text) } catch (e) { err = e.message; first ??= err; continue }
    let made = null;
    try { if (p.gene.trim()) { made = check(p.gene); p.name = made.name }
      const unknown = p.splice.filter(n => n !== p.name && !S.names.includes(n)); if (unknown.length) throw new Error(`no such gene: ${unknown.join(', ')}`);
      const clash = splice(p.splice, made); if (clash) throw new Error(clash) }
    catch (e) { err = e.message; first ??= err; if (who === 'mutagen') tries--; continue }
    return { ...p, by: out.by, tries, first, checks: `Checked by Sprout: ${made ? `${made.name} reads, compiles, sends no effect${made.pull ? ', pulls with numbers' : ''}, and ` : ''}the founders splice without a clash.` };
  }
  throw new Error(`The proposal failed Sprout's check twice: ${err}`);
}

// ---- a model's WebAssembly for a hot gene's pull: module bytes (hex) a model writes by hand, never a toolchain. It enters
// only if it validates, imports nothing, exports pull (five numbers in, one out, f64), and matches the Sprout pull on
// 5,000 random views within 1e-9; then it's measured against the compiler's own, and kept only if faster.
const WASM_RULES = `You write WebAssembly binary modules by hand, as hex bytes. The module must import nothing and export one function "pull" of type (f64 f64 f64 f64 f64) -> f64, its parameters in order food kin stranger distance full. Answer only as JSON: {"hex": "0061736d01000000...", "why": "one plain sentence"}.`;
export async function wasmFor(who, gene, pullSrc, sprout, err) {
  const text = `Translate this Sprout function to that WebAssembly. Sprout reads strictly left to right (a * b + c is (a * b) + c; brackets first); e food, e kin, e stranger, e distance, e full are the parameters.\n${gene}-pull : ${pullSrc}${err ? `\n\nYour last module failed: ${err}. Fix it.` : ''}`;
  const out = who === 'claude' ? await (async () => { const A = M, c = A.cfg(); if (!c.key) throw new Error('Claude needs your API key (Splice, Designed by Claude).');
      const r = await (await A.client()).messages.create({ model: c.model, max_tokens: 4000, system: WASM_RULES, messages: [{ role: 'user', content: text }] }); return { text: r.content.filter(b => b.type === 'text').map(b => b.text).join(''), by: 'Claude' } })()
    : await (async () => { const L = M.LM(); if (!L) throw new Error(M.DEVICE_SAY.missing); const s = await L.create({ initialPrompts: [{ role: 'system', content: WASM_RULES }] }); return { text: await s.prompt(text), by: "the browser's model" } })();
  const j = JSON.parse(String(out.text).match(/\{[\s\S]*\}/)?.[0] ?? '{}'), hex = String(j.hex ?? '').replace(/[^0-9a-f]/gi, '');
  const bytes = new Uint8Array(hex.match(/../g)?.map(h => parseInt(h, 16)) ?? []);
  if (!WebAssembly.validate(bytes)) throw Object.assign(new Error("it isn't valid WebAssembly"), { by: out.by });
  const mod = new WebAssembly.Module(bytes); if (WebAssembly.Module.imports(mod).length) throw Object.assign(new Error('it imports something; a pull may import nothing'), { by: out.by });
  const pull = new WebAssembly.Instance(mod).exports.pull; if (typeof pull !== 'function') throw Object.assign(new Error('it exports no function called pull'), { by: out.by });
  const N = 5000, v = Array.from({ length: N }, () => ({ food: Math.random() * 2 - 1, kin: Math.random() * 2 - 1, stranger: Math.random() * 2 - 1, distance: Math.random(), full: Math.random() }));
  const want = sprout(v);
  for (let i = 0; i < N; i++) { const got = pull(v[i].food, v[i].kin, v[i].stranger, v[i].distance, v[i].full); if (!(Math.abs(got - want[i]) <= 1e-9 * Math.max(1, Math.abs(want[i])))) throw Object.assign(new Error(`for food ${v[i].food}, kin ${v[i].kin}, stranger ${v[i].stranger}, distance ${v[i].distance}, full ${v[i].full} it gave ${got}, the Sprout gives ${want[i]}`), { by: out.by }) }
  let t = performance.now(); for (let r = 0; r < 20; r++) for (let i = 0; i < N; i++) pull(v[i].food, v[i].kin, v[i].stranger, v[i].distance, v[i].full); const mine = (performance.now() - t) / 20;
  t = performance.now(); for (let r = 0; r < 5; r++) sprout(v); const theirs = (performance.now() - t) / 5;
  return { by: out.by, why: String(j.why ?? ''), matched: N, ms: mine, compilerMs: theirs, pull };
}
