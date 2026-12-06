// What this browser's WebAssembly can do, for compiling Sprout to it on the fly: modules written byte by byte here (no
// toolchain), checked by WebAssembly.validate, and one that makes a few thousand small structs and an array and walks them,
// timed against the same in plain JavaScript. Used by 2/lab/perf.html.
const leb = n => { const o = []; do { let b = n & 0x7f; n >>>= 7; if (n) b |= 0x80; o.push(b) } while (n); return o };
const vec = items => [...leb(items.length), ...items.flat()];
const str = s => vec([...new TextEncoder().encode(s)].map(b => [b]));
const section = (id, items) => { const body = vec(items); return [id, ...leb(body.length), ...body] };
const body = (locals, code) => { const b = [...vec(locals), ...code, 0x0b]; return [...leb(b.length), ...b] };
const module = ({ types = [], imports = [], funcs = [], tags = [], exports = [], codes = [] }) => new Uint8Array([0, 0x61, 0x73, 0x6d, 1, 0, 0, 0,
  ...(types.length ? section(1, types) : []), ...(imports.length ? section(2, imports) : []), ...(funcs.length ? section(3, funcs.map(f => leb(f))) : []),
  ...(tags.length ? section(13, tags.map(t => [0, ...leb(t)])) : []), ...(exports.length ? section(7, exports) : []), ...(codes.length ? section(10, codes) : [])]);
const I32 = 0x7f, FN = (ps, rs) => [0x60, ...vec(ps.map(p => [p].flat())), ...vec(rs.map(r => [r].flat()))], GC = 0xfb;
const exp = (name, i) => [...str(name), 0, ...leb(i)];

// the timed module: list(n) makes n structs [value, next] and sums them; arr(n) fills an i32 array of n and sums it
const NODE = 0, ARR = 1, RUN = 2;
const timed = module({
  types: [[0x5f, 2, I32, 0, 0x63, NODE, 0], [0x5e, I32, 1], FN([I32], [I32])],
  funcs: [RUN, RUN], exports: [exp('list', 0), exp('arr', 1)],
  codes: [
    body([[1, 0x63, NODE], [1, I32]], [0x02, 0x40, 0x03, 0x40, 0x20, 0, 0x45, 0x0d, 1, 0x20, 0, 0x20, 1, GC, 0, NODE, 0x21, 1, 0x20, 0, 0x41, 1, 0x6b, 0x21, 0, 0x0c, 0, 0x0b, 0x0b,
      0x02, 0x40, 0x03, 0x40, 0x20, 1, 0xd1, 0x0d, 1, 0x20, 2, 0x20, 1, GC, 2, NODE, 0, 0x6a, 0x21, 2, 0x20, 1, GC, 2, NODE, 1, 0x21, 1, 0x0c, 0, 0x0b, 0x0b, 0x20, 2]),
    body([[1, 0x63, ARR], [2, I32]], [0x20, 0, GC, 7, ARR, 0x21, 1,   // a = new array(n); i = 0; while i < n: a[i] = i + 1; then sum
      0x02, 0x40, 0x03, 0x40, 0x20, 2, 0x20, 0, 0x4e, 0x0d, 1, 0x20, 1, 0x20, 2, 0x20, 2, 0x41, 1, 0x6a, GC, 0x0e, ARR, 0x20, 2, 0x41, 1, 0x6a, 0x21, 2, 0x0c, 0, 0x0b, 0x0b,
      0x41, 0, 0x21, 2, 0x02, 0x40, 0x03, 0x40, 0x20, 2, 0x20, 1, GC, 0x0f, 0x4e, 0x0d, 1, 0x20, 3, 0x20, 1, 0x20, 2, GC, 0x0b, ARR, 0x6a, 0x21, 3, 0x20, 2, 0x41, 1, 0x6a, 0x21, 2, 0x0c, 0, 0x0b, 0x0b, 0x20, 3]),
  ] });
// one small module per feature: it validates only where the browser has it
const probes = [
  ['WebAssembly GC: struct and array types', timed],
  ['WebAssembly GC: i31ref', module({ types: [FN([], [I32])], funcs: [0], codes: [body([], [0x41, 5, GC, 0x1c, GC, 0x1d])] })],
  ['WebAssembly GC: ref.cast', module({ types: [FN([], [I32])], funcs: [0], codes: [body([], [0x41, 5, GC, 0x1c, GC, 0x16, 0x6c, GC, 0x1d])] })],
  ['Tail calls (return_call)', module({ types: [FN([], [I32])], funcs: [0, 0], codes: [body([], [0x12, 1]), body([], [0x41, 7])] })],
  ['Exceptions (try and catch, the first form)', module({ types: [FN([], [I32]), FN([], [])], funcs: [0], tags: [1], codes: [body([], [0x06, I32, 0x08, 0, 0x07, 0, 0x41, 1, 0x0b])] })],
  ['Exceptions (try_table and exnref, the newer form)', module({ types: [FN([], [I32]), FN([I32], [])], funcs: [0], tags: [1],
    codes: [body([], [0x02, I32, 0x1f, 0x40, 1, 0, 0, 0, 0x41, 1, 0x08, 0, 0x0b, 0x00, 0x0b])] })],
];
const yes = b => { try { return WebAssembly.validate(b) } catch (e) { return false } };
async function strings() {   // the JS string built-ins: an import of wasm:js-string length, given by the browser itself
  const b = module({ types: [FN([0x6f], [I32])], imports: [[...str('wasm:js-string'), ...str('length'), 0, 0]], funcs: [0], exports: [exp('len', 1)],
    codes: [body([], [0x20, 0, 0x10, 0])] });
  try { const { instance } = await WebAssembly.instantiate(b, {}, { builtins: ['js-string'] }); return instance.exports.len('hello') === 5 } catch (e) { return false }
}
export async function probe(add, n = 5000) {   // add(what, ms, note, kind): kind 'has' for a yes or no
  for (const [what, b] of probes) add(what, 0, yes(b) ? 'yes' : 'no', 'has');
  add('JavaScript string built-ins (wasm:js-string)', 0, (await strings()) ? 'yes' : 'no', 'has');
  if (!yes(timed)) return;
  let t = performance.now(); const { instance } = await WebAssembly.instantiate(timed); const x = instance.exports;
  add('the module made ready (compiled and instantiated)', performance.now() - t, `${timed.length} bytes, written byte by byte here`, 'time');
  const best = f => { f(); let v, ms = Infinity; for (let i = 0; i < 9; i++) { const t = performance.now(); for (let k = 0; k < 100; k++) v = f(); ms = Math.min(ms, (performance.now() - t) / 100) } return [ms, v] };   // each the best of 9, of 100 runs (a browser's clock is coarse)
  const listJS = n => { let l = null; for (let i = n; i > 0; i--) l = { v: i, next: l }; let s = 0; for (; l; l = l.next) s += l.v; return s };
  const arrJS = n => { const a = new Array(n).fill(0); for (let i = 0; i < n; i++) a[i] = i + 1; let s = 0; for (let i = 0; i < n; i++) s += a[i]; return s };
  for (const [what, w, j] of [[`${n.toLocaleString('en-CA')} small structs made and walked`, x.list, listJS], [`an array of ${n.toLocaleString('en-CA')} made and walked`, x.arr, arrJS]]) {
    const [mw, vw] = best(() => w(n)), [mj, vj] = best(() => j(n));
    add(`${what}, WebAssembly`, mw, '', 'time'); add('   the same in plain JavaScript', mj, '', 'time');
    add(`${what}: the same answer`, 0, vw === vj ? 'passed' : `failed: ${vw} · ${vj}`, 'check', vw === vj) }
}
