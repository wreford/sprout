// Our own SQLite build (build.sh): SQLite's amalgamation (vendor/sqlite3.c, SQLite's, public domain) with no
// operating system (SQLITE_OS_OTHER), so in memory only, plus TaskIAP's SQL functions in C: engine/geo.js's
// (site_x, site_y, site_lat, site_lon, metres_between, box_metres) and field(), a number read from a record in the
// perf page's direct layout. No JS is called per row.
#include <math.h>
#include <stdlib.h>
#include <string.h>
#include "sqlite3.h"

#if !SQLITE_OS_KV   // the store's build (build.sh) has SQLite's own key-value VFS as its default instead, and opfs-sahpool for files
// ---- the smallest VFS SQLite will start with: nothing opens (databases are in memory, temporary files too)
static int xOpen(sqlite3_vfs *v, const char *n, sqlite3_file *f, int fl, int *o) { return SQLITE_CANTOPEN; }
static int xDelete(sqlite3_vfs *v, const char *n, int s) { return SQLITE_OK; }
static int xAccess(sqlite3_vfs *v, const char *n, int fl, int *out) { *out = 0; return SQLITE_OK; }
static int xFullPathname(sqlite3_vfs *v, const char *n, int max, char *out) { sqlite3_snprintf(max, out, "%s", n); return SQLITE_OK; }
static unsigned rs = 2026;   // random(), and names SQLite might make: a fixed sequence (nothing here is secret)
static int xRandomness(sqlite3_vfs *v, int n, char *out) { for (int i = 0; i < n; i++) { rs = rs * 1103515245u + 12345u; out[i] = (char)(rs >> 16); } return n; }
static int xSleep(sqlite3_vfs *v, int us) { return 0; }
static int xCurrentTime(sqlite3_vfs *v, double *t) { *t = 2440587.5; return SQLITE_OK; }   // no clock here: 01JAN1970
static int xGetLastError(sqlite3_vfs *v, int n, char *s) { return 0; }
static sqlite3_vfs vfs = { 1, sizeof(sqlite3_file), 512, 0, "memory", 0, xOpen, xDelete, xAccess, xFullPathname, 0, 0, 0, 0, xRandomness, xSleep, xCurrentTime, xGetLastError };
int sqlite3_os_init(void) { return sqlite3_vfs_register(&vfs, 1); }
int sqlite3_os_end(void) { return SQLITE_OK; }
#endif

// ---- engine/geo.js, the same arithmetic in the same order. Arguments as JS's +x reads them (a number, numeric text);
// null in, unreadable or not finite out: null.
#define RAD (3.141592653589793 / 180)
#define R 6378137.0
#define E2 0.00669437999014
static int num(sqlite3_value *v, double *d) { int t = sqlite3_value_numeric_type(v); if (t == SQLITE_NULL || (t == SQLITE_TEXT && !sqlite3_value_bytes(v))) return 0;
  *d = t == SQLITE_INTEGER || t == SQLITE_FLOAT ? sqlite3_value_double(v) : NAN; return 1; }
// the anchor: a site row's data, JSON with numbers latitude, longitude and (or 0) turn
static int key(const char *j, const char *k, double *d) { const char *p = strstr(j, k); if (!p) return 0; p += strlen(k); while (*p == ' ') p++; if (*p++ != ':') return 0;
  char *e; *d = strtod(p, &e); return e != p && isfinite(*d); }
typedef struct { double lat, lon, t, rn, re; } Anchor;
static int anchor(sqlite3_value *v, Anchor *a) { if (sqlite3_value_type(v) != SQLITE_TEXT) return 0; const char *j = (const char *)sqlite3_value_text(v);
  if (!key(j, "\"latitude\"", &a->lat) || !key(j, "\"longitude\"", &a->lon)) return 0; if (!key(j, "\"turn\"", &a->t)) a->t = 0;
  double s = sin(a->lat * RAD), w = sqrt(1 - E2 * s * s); a->rn = R * (1 - E2) / (w * w * w); a->re = R / w * cos(a->lat * RAD); a->t *= RAD; return 1; }
static void out(sqlite3_context *c, double v) { if (isfinite(v)) sqlite3_result_double(c, v); else sqlite3_result_null(c); }
// the anchor read once a statement, while it stays the same (SQLite keeps it with the argument: auxdata)
static void site(sqlite3_context *c, int n, sqlite3_value **v) { double p, q; int which = *(int *)sqlite3_user_data(c);
  if (n != 3 || !num(v[0], &p) || !num(v[1], &q) || sqlite3_value_type(v[2]) == SQLITE_NULL) { sqlite3_result_null(c); return; }
  Anchor *k = sqlite3_get_auxdata(c, 2), a;
  if (k) a = *k; else { if (!anchor(v[2], &a)) { sqlite3_result_null(c); return; } if ((k = sqlite3_malloc(sizeof a))) { *k = a; sqlite3_set_auxdata(c, 2, k, sqlite3_free); } }
  if (which < 2) { double north = (p - a.lat) * RAD * a.rn, east = (q - a.lon) * RAD * a.re;   // site_x, site_y: localOf
    out(c, which == 0 ? (east * cos(a.t) - north * sin(a.t)) * 1000 / 1000 : (east * sin(a.t) + north * cos(a.t)) * 1000 / 1000); }
  else { double e = p * 1000 / 1000, nn = -(-q * 1000) / 1000, east = e * cos(a.t) + nn * sin(a.t), north = nn * cos(a.t) - e * sin(a.t);   // site_lat, site_lon: geoOf
    out(c, which == 2 ? a.lat + north / a.rn / RAD : a.lon + east / a.re / RAD); } }
static void metres(sqlite3_context *c, int n, sqlite3_value **v) { double la, lo, lb, mb;
  if (n != 4 || !num(v[0], &la) || !num(v[1], &lo) || !num(v[2], &lb) || !num(v[3], &mb)) { sqlite3_result_null(c); return; }
  double dl = (lb - la) * RAD, dn = (mb - lo) * RAD, p = sin(dl / 2), q = sin(dn / 2), h = p * p + cos(la * RAD) * cos(lb * RAD) * (q * q), r = sqrt(h);
  out(c, 2 * 6371008.8 * asin(r > 1 ? 1 : r)); }
static double most(double a, double b, double c) { double m = a > b ? a : b; return m > c ? m : c; }
static void box(sqlite3_context *c, int n, sqlite3_value **v) { double a[6]; for (int i = 0; i < 6; i++) if (n != 6 || !num(v[i], a + i)) { sqlite3_result_null(c); return; }
  out(c, hypot(most(a[2] - a[0], 0, a[0] - a[3]), most(a[4] - a[1], 0, a[1] - a[5]))); }
// field(record, j): the j-th of the six numbers at the start of a record in the direct layout (a blob), or null
static void field(sqlite3_context *c, int n, sqlite3_value **v) { int j = sqlite3_value_int(v[1]); double d;
  if (sqlite3_value_type(v[0]) != SQLITE_BLOB || j < 0 || j > 5 || sqlite3_value_bytes(v[0]) < 8 * j + 8) { sqlite3_result_null(c); return; }
  memcpy(&d, (const char *)sqlite3_value_blob(v[0]) + 8 * j, 8); sqlite3_result_double(c, d); }
static int which[4] = { 0, 1, 2, 3 };
int taskiap_functions(sqlite3 *db) { const int f = SQLITE_UTF8 | SQLITE_DETERMINISTIC | SQLITE_INNOCUOUS; const char *names[4] = { "site_x", "site_y", "site_lat", "site_lon" }; int rc = 0;
  for (int i = 0; i < 4; i++) rc |= sqlite3_create_function(db, names[i], -1, f, which + i, site, 0, 0);
  return rc | sqlite3_create_function(db, "metres_between", -1, f, 0, metres, 0, 0) | sqlite3_create_function(db, "box_metres", -1, f, 0, box, 0, 0) | sqlite3_create_function(db, "field", 2, f, 0, field, 0, 0); }
#if SQLITE_OS_KV   // the store's build: SQLite starts as the module does (that VFS means no start on first use), and every connection gets the functions as it opens
static int each(sqlite3 *db, char **err, const void *api) { return taskiap_functions(db); }
int sqlite3_wasm_extra_init(const char *z) { return sqlite3_auto_extension((void (*)(void))each); }
__attribute__((constructor)) static void start(void) { sqlite3_initialize(); }
#endif
