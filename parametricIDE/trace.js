// TRACE (ACE whitepaper §6): the save log. Every save of a model is kept, in order, in an append-only log: who saved
// it, when, why if they said, and a fingerprint (SHA-256) of each of its files, the file texts themselves kept once
// each by fingerprint. Each save carries the fingerprint of the one before, so the log is a chain: change or remove a
// save and every later one stops matching. Each save is signed with a key made in this browser and kept in it (the
// private half can't be read out), so a save shows which browser made it.
// What the signature does not do: it says which browser, not which person; anyone using that browser signs as it.
// Issued revisions (Rev A, B, C) are saves marked as issued: frozen, never cleared. Clearing history removes the saves
// between issued revisions and leaves a marker saying what went, so the chain still checks.
// Storage is the browser's IndexedDB, one log per model; nothing leaves the browser unless exported.

const DB = "xtrud-trace", STORE = "kv";
let dbp = null;
const db = () => dbp || (dbp = new Promise((ok, no) => {
  const r = indexedDB.open(DB, 1);
  r.onupgradeneeded = () => r.result.createObjectStore(STORE);
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
}));
const req = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const get = async k => req((await db()).transaction(STORE, "readonly").objectStore(STORE).get(k));
const write = async f => { const t = (await db()).transaction(STORE, "readwrite"); f(t.objectStore(STORE)); return new Promise((ok, no) => { t.oncomplete = () => ok(); t.onerror = t.onabort = () => no(t.error); }); };
const put = (k, v) => write(s => s.put(v, k));
// many keys at once, in one transaction: which are there, and their values (a model of hundreds of files would
// otherwise wait on hundreds of round trips)
const have = async keys => { const t = (await db()).transaction(STORE, "readonly"), st = t.objectStore(STORE), rs = keys.map(k => st.count(k)); return new Promise((ok, no) => { t.oncomplete = () => ok(rs.map(r => r.result > 0)); t.onerror = () => no(t.error); }); };
const getMany = async keys => { const t = (await db()).transaction(STORE, "readonly"), st = t.objectStore(STORE), rs = keys.map(k => st.get(k)); return new Promise((ok, no) => { t.oncomplete = () => ok(rs.map(r => r.result)); t.onerror = () => no(t.error); }); };
const prints = files => Promise.all(files.map(async f => [f.path, await sha(f.text)]));
const del = k => write(s => s.delete(k));

const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
export const sha = async text => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
// the part of a save that is fingerprinted and signed: everything but the fingerprint and the signature themselves
const body = e => JSON.stringify({ n: e.n, at: e.at, by: e.by, note: e.note || "", files: e.files, prev: e.prev, rev: e.rev || null, key: e.key, kind: e.kind || "save", gone: e.gone || null });

// this browser's signing key: made once, kept in IndexedDB, the private half not extractable
let keyCache = null;
async function myKey() {
  if (keyCache) return keyCache;
  let k = await get("key");
  if (!k) {
    const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, false, ["sign", "verify"]);
    const pub = await crypto.subtle.exportKey("jwk", pair.publicKey);
    k = { pair, pub: { kty: pub.kty, crv: pub.crv, x: pub.x, y: pub.y } }; await put("key", k);
  }
  return keyCache = k;
}
export const keyId = pub => (pub.x || "").slice(0, 8);
async function sign(e) {
  const k = await myKey(); e.key = k.pub; e.hash = await sha(body(e));
  e.sig = hex(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, k.pair.privateKey, new TextEncoder().encode(e.hash)));
  return e;
}
async function checkSig(e) {
  try {
    const pub = await crypto.subtle.importKey("jwk", { ...e.key, ext: true }, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
    const sig = new Uint8Array(e.sig.match(/../g).map(h => parseInt(h, 16)));
    return crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, pub, sig, new TextEncoder().encode(e.hash));
  } catch (err) { return false; }
}

// one model's log
export async function openLog(id) {
  const key = "log:" + id, log = (await get(key)) || [], bk = h => `blob:${id}:${h}`;   // texts kept per model, so forgetting one model's log never touches another's
  const me = (await myKey()).pub;
  const self = {
    id, entries: log, me,
    get last() { return [...log].reverse().find(e => e.kind !== "cleared") || null; },
    get revisions() { return log.filter(e => e.rev); },
    // a save: only when something changed since the last (or to issue a revision); files are [{ path, text }]
    async save(files, by, note = "", rev = null) {
      const fp = await prints(files), there = await have(fp.map(x => bk(x[1])));
      if (there.includes(false)) await write(st => fp.forEach(([, h], i) => { if (!there[i]) st.put(files[i].text, bk(h)); }));
      const last = self.last, same = last && JSON.stringify(last.files) === JSON.stringify(fp);
      if (same && !rev) return null;
      if (rev && log.some(e => e.rev === rev)) throw new Error(`Rev ${rev} is already issued`);
      const top = log[log.length - 1];
      const e = await sign({ n: log.length ? Math.max(...log.map(x => x.n)) + 1 : 1, at: new Date().toISOString(), by: by || "", note, files: fp, prev: top ? top.hash : null, rev });
      log.push(e); await put(key, log); return e;
    },
    // the next letter: A, B, … Z, AA, AB
    nextRev() { const n = self.revisions.length; return n < 26 ? String.fromCharCode(65 + n) : "A" + String.fromCharCode(65 + n - 26); },
    issue(files, by, note) { return self.save(files, by, note || `Rev ${self.nextRev()} issued`, self.nextRev()); },
    // which save the code is now: the save whose files match, if any, and the revision it is or follows
    async standing(files) {
      const fp = await prints(files);
      const at = [...log].reverse().find(e => e.kind !== "cleared" && JSON.stringify(e.files) === JSON.stringify(fp));
      const rev = [...self.revisions].pop();
      return { save: at || null, rev: at && at.rev ? at.rev : null, after: rev ? rev.rev : null, issued: rev || null };
    },
    async text(hash) { return get(bk(hash)); },
    async filesOf(e) { const texts = await getMany(e.files.map(f => bk(f[1]))); return e.files.map(([path], i) => ({ path, text: texts[i] })); },
    // what changed from the save before: files added, changed, gone
    changedIn(e) {
      const i = log.indexOf(e), prev = log.slice(0, i).reverse().find(x => x.kind !== "cleared"), was = new Map(prev ? prev.files : []), now = new Map(e.files);
      return { added: [...now.keys()].filter(p => !was.has(p)), changed: [...now.keys()].filter(p => was.has(p) && was.get(p) !== now.get(p)), gone: [...was.keys()].filter(p => !now.has(p)), first: !prev };
    },
    // what clearing would remove: every save that is not an issued revision, between the first and the last revision
    clearable() {
      const revs = log.map((e, i) => e.rev ? i : -1).filter(i => i >= 0); if (revs.length < 2) return [];
      return log.slice(revs[0] + 1, revs[revs.length - 1]).filter(e => !e.rev && e.kind !== "cleared");
    },
    async clear(by) {
      const gone = self.clearable(); if (!gone.length) return 0;
      const revs = log.map((e, i) => e.rev ? i : -1).filter(i => i >= 0), out = log.slice(0, revs[0] + 1);
      for (let i = revs[0] + 1; i <= revs[revs.length - 1]; i++) {
        const e = log[i]; if (e.rev) { out.push(e); continue; }
        if (e.kind === "cleared") { out.push(e); continue; }
        // a run of removed saves becomes one marker, signed, naming how many went and the last one's fingerprint, so
        // the save after it still checks against the chain
        const run = []; while (i <= revs[revs.length - 1] && !log[i].rev && log[i].kind !== "cleared") run.push(log[i++]); i--;
        out.push(await sign({ n: run[0].n, at: new Date().toISOString(), by: by || "", note: `${run.length} save${run.length === 1 ? "" : "s"} cleared (${run[0].n} to ${run[run.length - 1].n})`, files: [], prev: run[0].prev, kind: "cleared", gone: { count: run.length, from: run[0].at, to: run[run.length - 1].at, last: run[run.length - 1].hash } }));
      }
      out.push(...log.slice(revs[revs.length - 1] + 1));
      log.length = 0; log.push(...out); await put(key, log);
      // the texts no save uses any more go too
      const used = new Set(log.flatMap(e => e.files.map(f => f[1])));
      const drop = [...new Set(gone.flatMap(e => e.files.map(f => f[1])))].filter(h => !used.has(h)); if (drop.length) await write(st => drop.forEach(h => st.delete(bk(h))));
      return gone.length;
    },
    // the whole chain checked: each fingerprint, each signature, each link to the one before
    async verify() {
      let prev = null;
      for (const e of log) {
        if (e.prev !== prev) return { ok: false, at: e.n, why: `save ${e.n} does not follow the one before it` };
        if ((await sha(body(e))) !== e.hash) return { ok: false, at: e.n, why: `save ${e.n} has been changed since it was signed` };
        if (!(await checkSig(e))) return { ok: false, at: e.n, why: `save ${e.n}'s signature does not check` };
        prev = e.kind === "cleared" ? e.gone.last : e.hash;
      }
      return { ok: true, count: log.filter(e => e.kind !== "cleared").length, keys: [...new Set(log.map(e => keyId(e.key)))] };
    },
    async forget() { const hs = [...new Set(log.flatMap(e => e.files.map(f => f[1])))]; await write(st => { hs.forEach(h => st.delete(bk(h))); st.delete(key); }); log.length = 0; },
    // for tests: change a save behind the log's back
    async tamper(n, f) { const e = log.find(x => x.n === n); f(e); await put(key, log); },
  };
  return self;
}

// a small keyed store in the same database, for other things kept per model (the model's outside files)
export const kvGet = k => get(k), kvPut = (k, v) => put(k, v), kvDel = k => del(k);
