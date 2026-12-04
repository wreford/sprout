// TaskIAP's engine kernels in C, built to a small WebAssembly module (build.sh): no libc, no static data and no
// stack, so the module can run over any memory it is given, SQLite's own included. Each mirrors a JS original and
// must give the same bits (tools/wasm/test.mjs checks). Sine, cosine and arcsine come from the host (JS's Math), so
// the geometry is the same to the bit too.
#include <stdint.h>
#define EXPORT(name) __attribute__((export_name(#name)))
#define IMPORT(name) __attribute__((import_module("env"), import_name(#name)))
IMPORT(sin) double js_sin(double);
IMPORT(cos) double js_cos(double);
IMPORT(asin) double js_asin(double);
typedef uint32_t u32;

// ---- engine/time.js: working days. Floor division by 7 and 5 in doubles, as JS does (exact for 32-bit days).
static inline int wd_of1(int d) { double k = (double)d + 3, w = __builtin_floor(k / 7), r = k - w * 7; return (int)(w * 5 + (r < 5 ? r : 5)); }
static inline int day_of_wd1(int w) { double k = __builtin_floor((double)w / 5), r = (double)w - k * 5; return (int)(k * 7 + r - 3); }
// addWork(d, n): n working days after d. JS counts them one by one; here it's the same answer in one step: from a
// working day it's n on in the index; from a weekend (which wdOf puts on the next Monday) it's n - 1 on.
static inline int add_work1(int d, int n) { if (n <= 0) return d; double k = (double)d + 3, r = k - __builtin_floor(k / 7) * 7;
  return day_of_wd1(wd_of1(d) + n - (r >= 5)); }
EXPORT(wd_of) void wd_of(const int *d, int *out, int n) { for (int i = 0; i < n; i++) out[i] = wd_of1(d[i]); }
EXPORT(day_of_wd) void day_of_wd(const int *w, int *out, int n) { for (int i = 0; i < n; i++) out[i] = day_of_wd1(w[i]); }
EXPORT(add_work) void add_work(const int *d, const int *k, int *out, int n) { for (int i = 0; i < n; i++) out[i] = add_work1(d[i], k[i]); }

// ---- engine/fmc.js: the dice (a hash of seed, atom, run and slot) and the triangle
static inline u32 fmix(u32 h) { h ^= h >> 16; h *= 0x85ebca6bu; h ^= h >> 13; h *= 0xc2b2ae35u; h ^= h >> 16; return h; }
static inline u32 hash(int seed, u32 atom, int run, int slot) { u32 h = fmix((u32)seed + 0x9e3779b9u); h = fmix(h ^ atom);
  h = fmix(h ^ ((u32)run + 1) * 0x27d4eb2du); return fmix(h ^ ((u32)slot + 1) * 0x165667b1u); }
static inline double unit(u32 h) { return ((double)h + 0.5) / 4294967296.0; }
static inline double tri1(double a, double m, double b, double x) { if (b <= a) return m; double c = (m - a) / (b - a);
  return x < c ? a + __builtin_sqrt(x * (b - a) * (m - a)) : b - __builtin_sqrt((1 - x) * (b - a) * (b - m)); }
EXPORT(draws) void draws(int seed, const u32 *atom, int n, int run, int slot, double *out) { for (int i = 0; i < n; i++) out[i] = unit(hash(seed, atom[i], run, slot)); }
EXPORT(tri) void tri(const double *a, const double *m, const double *b, const double *x, double *out, int n) { for (int i = 0; i < n; i++) out[i] = tri1(a[i], m[i], b[i], x[i]); }

// perf/fmc-scale.js's forward pass over a CSR network: each constraint finishes at its predecessors' latest finish
// plus its drawn length (slot 0); the project at the latest. f: n finishes (or 2n, two runs side by side, with SIMD).
static double forward1(const float *D, const u32 *atom, const int *off, const int *pred, int n, int seed, int run, double *f) { double end = 0;
  for (int i = 0; i < n; i++) { double s = 0; for (int j = off[i]; j < off[i + 1]; j++) if (f[pred[j]] > s) s = f[pred[j]];
    double v = s + tri1(D[3 * i], D[3 * i + 1], D[3 * i + 2], unit(hash(seed, atom[i], run, 0))); f[i] = v; if (v > end) end = v; }
  return end; }
EXPORT(forward) double forward(const float *D, const u32 *atom, const int *off, const int *pred, int n, int seed, int run, double *f) { return forward1(D, atom, off, pred, n, seed, run, f); }
#ifdef __wasm_simd128__
#include <wasm_simd128.h>
// two runs at once, one in each lane of a pair of doubles: the same arithmetic in the same order, so the same bits
static void forward2(const float *D, const u32 *atom, const int *off, const int *pred, int n, int seed, int run, double *f, double *ends) {
  const v128_t zero = wasm_f64x2_splat(0), one = wasm_f64x2_splat(1); v128_t end = zero;
  for (int i = 0; i < n; i++) { v128_t s = zero; for (int j = off[i]; j < off[i + 1]; j++) s = wasm_f64x2_pmax(s, wasm_v128_load(f + 2 * pred[j]));
    double a = D[3 * i], m = D[3 * i + 1], b = D[3 * i + 2]; v128_t v;
    if (b <= a) v = wasm_f64x2_add(s, wasm_f64x2_splat(m));
    else { v128_t x = wasm_f64x2_make(unit(hash(seed, atom[i], run, 0)), unit(hash(seed, atom[i], run + 1, 0))), A = wasm_f64x2_splat(a), M = wasm_f64x2_splat(m), B = wasm_f64x2_splat(b);
      v128_t lo = wasm_f64x2_lt(x, wasm_f64x2_splat((m - a) / (b - a))), ba = wasm_f64x2_splat(b - a);
      v128_t r = wasm_f64x2_sqrt(wasm_v128_bitselect(wasm_f64x2_mul(wasm_f64x2_mul(x, ba), wasm_f64x2_sub(M, A)), wasm_f64x2_mul(wasm_f64x2_mul(wasm_f64x2_sub(one, x), ba), wasm_f64x2_sub(B, M)), lo));
      v = wasm_f64x2_add(s, wasm_v128_bitselect(wasm_f64x2_add(A, r), wasm_f64x2_sub(B, r), lo)); }
    wasm_v128_store(f + 2 * i, v); end = wasm_f64x2_pmax(end, v); }
  ends[0] = wasm_f64x2_extract_lane(end, 0); ends[1] = wasm_f64x2_extract_lane(end, 1); }
#endif
// many iterations: runs run0 … run0 + k - 1, each one's project finish in ends
EXPORT(forward_many) void forward_many(const float *D, const u32 *atom, const int *off, const int *pred, int n, int seed, int run0, int k, double *f, double *ends) {
  int r = 0;
#ifdef __wasm_simd128__
  for (; r + 1 < k; r += 2) forward2(D, atom, off, pred, n, seed, run0 + r, f, ends + r);
#endif
  for (; r < k; r++) ends[r] = forward1(D, atom, off, pred, n, seed, run0 + r, f); }

// ---- engine/geo.js: a place's site metres (site_x, site_y) through the anchor, and metres between two places
#define RAD (3.141592653589793 / 180)
#define R 6378137.0
#define E2 0.00669437999014
EXPORT(site_xy) void site_xy(double alat, double alon, double turn, const double *lat, const double *lon, double *x, double *y, int n) {
  double t = turn * RAD, s = js_sin(alat * RAD), w = __builtin_sqrt(1 - E2 * s * s), rn = R * (1 - E2) / (w * w * w), re = R / w * js_cos(alat * RAD), ct = js_cos(t), st = js_sin(t);
  for (int i = 0; i < n; i++) { double north = (lat[i] - alat) * RAD * rn, east = (lon[i] - alon) * RAD * re;
    x[i] = (east * ct - north * st) * 1000 / 1000; y[i] = (east * st + north * ct) * 1000 / 1000; } }
EXPORT(metres_between) void metres_between(const double *la, const double *lo, const double *lb, const double *mb, double *out, int n) {
  for (int i = 0; i < n; i++) { double dl = (lb[i] - la[i]) * RAD, dn = (mb[i] - lo[i]) * RAD, p = js_sin(dl / 2), q = js_sin(dn / 2), h = p * p + js_cos(la[i] * RAD) * js_cos(lb[i] * RAD) * (q * q), r = __builtin_sqrt(h);
    out[i] = 2 * 6371008.8 * js_asin(r > 1 ? 1 : r); } }

// ---- the perf page's direct layout: six doubles, then the text's length (4 bytes) and its bytes, records back to
// back. The sum of one field (0 to 5) over n records, in order (as JS adds them).
EXPORT(sum_field) double sum_field(const unsigned char *p, int n, int field) { double t = 0;
  for (int i = 0; i < n; i++) { double v; u32 len; __builtin_memcpy(&v, p + 8 * field, 8); __builtin_memcpy(&len, p + 48, 4); t += v; p += 52 + len; }
  return t; }
