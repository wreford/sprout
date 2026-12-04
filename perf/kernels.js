// The C kernels (tools/wasm/kernels.c, built to perf/vendor/kernels*.wasm), started over a memory: their own, or a
// span of SQLite's (zero-copy: SQLite's official build imports its memory, so ours can import the same one). Arrays
// go in with put and come out through view; nothing else writes the span.
export async function kernels(bytes, memory = null, base = 65536, size = Infinity) {
  const own = !memory; memory = memory || new WebAssembly.Memory({ initial: 32 });
  const k = (await WebAssembly.instantiate(bytes, { env: { memory, sin: Math.sin, cos: Math.cos, asin: Math.asin } })).instance.exports;
  let at = base;
  const take = (T, n) => { const p = at = (at + 7) & ~7, end = p + n * T.BYTES_PER_ELEMENT;
    if (end > base + size) throw new Error("the kernels' span is full");
    if (own && end > memory.buffer.byteLength) memory.grow(Math.ceil((end - memory.buffer.byteLength) / 65536));
    at = end; return p; };
  const view = (T, p, n) => new T(memory.buffer, p, n);
  const put = a => { const p = take(a.constructor, a.length); view(a.constructor, p, a.length).set(a); return p; };
  return { k, memory, take, view, put, reset: () => { at = base; } };
}
