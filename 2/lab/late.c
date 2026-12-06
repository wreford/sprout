// Experiment 2's kernel: count the late RFIs where they lie, in fixed bytes, 40 a record (2-in-place.js lays them
// out): the due date at byte 16 (a day number, -1 for none), the status at byte 6 (its number). Late: a due date before
// today, and a status not among those that end a record (closed: a bit for each). Built as tools/wasm builds its
// kernels: no libc, memory imported (SQLite's own), no data and no stack, so it can run over SQLite's memory.
// clang --target=wasm32 -O2 -msimd128 -nostdlib -ffp-contract=off -Wl,--no-entry,--import-memory,--strip-all late.c -o late.wasm
#define EXPORT(name) __attribute__((export_name(#name)))
EXPORT(count_late) int count_late(const unsigned char *p, int n, int today, unsigned closed) {
  int c = 0;
  for (int i = 0; i < n; i++, p += 40) { int due; __builtin_memcpy(&due, p + 16, 4); c += (due >= 0) & (due < today) & !((closed >> p[6]) & 1); }
  return c;
}
