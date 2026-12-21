import {activeWorkspace,MINING,TRAIL} from '../2/host/project-workspace.js';
// What CORE keeps for itself, whatever the procedures and the assistants do: who is using it, what each person may do,
// and TRACE, the signed record of every change that someone other than the person typing proposed (an assistant or a
// procedure) and every procedure approval.
//
// TRACE (Testimony Recorded with Attribution, Context, Evidence; the whitepaper, ch. 6). Each entry says what changed, on which
// record, before and after; who proposed it (which assistant and model, or which procedure, revision and step) and who
// applied it; when. Entries form a chain: each carries the SHA-256 fingerprint of the one before, so changing or
// removing one breaks every one after it. Each is signed with a key made in this browser and kept in it (the private
// half can't be read out). Honest limit, the same as Xtrůd's: the signature names this browser, not a person; the name
// typed is a label. Kept in this browser (localStorage for the log, IndexedDB for the key).
const ws=activeWorkspace(),suffix=ws===MINING?".camp":ws===TRAIL?".trail":"";
const LKEY = "taskiap.trace.v1"+suffix, PKEY = "taskiap.workspace.prefs"+suffix;

// ---------------------------------------------------------------- who is using CORE
const prefs = () => { try { return JSON.parse(localStorage.getItem(PKEY) || "{}") || {}; } catch (e) { return {}; } };
export const me = () => String(prefs().me || "").trim();
export function setMe(name) { const p = prefs(); p.me = String(name || "").trim().slice(0, 80); try { localStorage.setItem(PKEY, JSON.stringify(p)); } catch (e) {} return p.me; }
// ask once, when a name is first needed for the record
export function whoOrAsk(why = "for the record") { let n = me(); if (n) return n; n = prompt(`Your name, ${why} (TRACE keeps it with each change you apply)`); return n && n.trim() ? setMe(n) : ""; }

// ---------------------------------------------------------------- what each person may do
// Kept small and written down here, so it can be read in one place:
//   apply     a proposed change (an assistant's or a procedure's): anyone who gives their name
//   approve   a procedure's revision to run on its own: that procedure's owner, only
//   issue     a procedure's revision: anyone (issuing clears the approval: changed automation is approved again)
//   run       a procedure's step by hand: anyone
// Nothing lets an assistant apply anything: assistants only propose.
export function can(who, action, target) {
  who = String(who || "").trim();
  if (!who) return { ok: false, said: "Give your name first: every change applied is kept with who applied it." };
  if (action === "approve") return target && target.owner === who ? { ok: true } : { ok: false, said: `Only ${target ? target.owner : "the procedure's owner"}, its owner, can approve it to run on its own.` };
  if (action === "apply" || action === "issue" || action === "run") return { ok: true };
  return { ok: false, said: `Nobody may ${action} here.` };
}

// ---------------------------------------------------------------- TRACE
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
const subtle = () => (typeof crypto !== "undefined" && crypto.subtle) || null;
const sha = async t => hex(await subtle().digest("SHA-256", new TextEncoder().encode(t)));
let idb = null;
const kv = () => idb || (idb = new Promise((ok, no) => { const r = indexedDB.open("taskiap-trace"+suffix, 1); r.onupgradeneeded = () => r.result.createObjectStore("kv"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
const kget = async k => { const t = (await kv()).transaction("kv", "readonly").objectStore("kv").get(k); return new Promise((ok, no) => { t.onsuccess = () => ok(t.result); t.onerror = () => no(t.error); }); };
const kput = async (k, v) => { const t = (await kv()).transaction("kv", "readwrite"); t.objectStore("kv").put(v, k); return new Promise((ok, no) => { t.oncomplete = ok; t.onerror = () => no(t.error); }); };
let keyP = null;
function myKey() {
  return keyP || (keyP = (async () => { let k = await kget("key");
    if (!k) { const pair = await subtle().generateKey({ name: "ECDSA", namedCurve: "P-256" }, false, ["sign", "verify"]), pub = await subtle().exportKey("jwk", pair.publicKey);
      k = { pair, pub: { kty: pub.kty, crv: pub.crv, x: pub.x, y: pub.y } }; await kput("key", k); }
    return k; })().catch(e => { keyP = null; throw e; }));
}
export const log = (() => { try { const l = JSON.parse(localStorage.getItem(LKEY) || "[]"); return Array.isArray(l) ? l : []; } catch (e) { return []; } })();
const body = e => JSON.stringify({ n: e.n, at: e.at, kind: e.kind, what: e.what, target: e.target || null, before: e.before ?? null, after: e.after ?? null, proposed: e.proposed || null, applied: e.applied || null, prev: e.prev, key: e.key || null });
let chain = Promise.resolve();   // one entry at a time, in order
// add an entry: { kind, what, target, before, after, proposed: { by, model?, sop?, rev?, step? }, applied: who }
export function record(entry) {
  return chain = chain.then(async () => {
    const top = log[log.length - 1], e = { n: top ? top.n + 1 : 1, at: new Date().toISOString(), kind: entry.kind || "change", what: String(entry.what || "").slice(0, 400), target: entry.target || null,
      before: entry.before ?? null, after: entry.after ?? null, proposed: entry.proposed || null, applied: entry.applied || null, prev: top ? top.hash : null };
    if (subtle()) { try { const k = await myKey(); e.key = k.pub; e.hash = await sha(body(e)); e.sig = hex(await subtle().sign({ name: "ECDSA", hash: "SHA-256" }, k.pair.privateKey, new TextEncoder().encode(e.hash))); }
      catch (er) { e.key = null; e.hash = await sha(body(e)); e.unsigned = "This browser couldn't make a signing key"; } }
    else { e.hash = String(e.n); e.unsigned = "No cryptography here (the page isn't on https)"; }
    log.push(e); try { localStorage.setItem(LKEY, JSON.stringify(log)); } catch (er) {}
    return e;
  });
}
// check the whole chain: every fingerprint, every link, every signature
export async function verify() {
  if (!subtle()) return { ok: false, said: "This page can't check signatures (no cryptography without https)." };
  let prev = null, bad = [];
  for (const e of log) {
    if (e.prev !== prev) bad.push(`entry ${e.n} doesn't follow the one before`);
    if (await sha(body(e)) !== e.hash) bad.push(`entry ${e.n} has been changed`);
    else if (e.sig && e.key) { try { const pub = await subtle().importKey("jwk", { ...e.key, ext: true }, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
      if (!(await subtle().verify({ name: "ECDSA", hash: "SHA-256" }, pub, new Uint8Array(e.sig.match(/../g).map(h => parseInt(h, 16))), new TextEncoder().encode(e.hash)))) bad.push(`entry ${e.n}'s signature doesn't match`); } catch (er) { bad.push(`entry ${e.n}'s signature can't be read`); } }
    prev = e.hash;
  }
  const browsers = new Set(log.filter(e => e.key).map(e => e.key.x)).size;
  return bad.length ? { ok: false, said: `The chain doesn't check: ${bad.slice(0, 4).join("; ")}${bad.length > 4 ? ` and ${bad.length - 4} more` : ""}.` }
    : { ok: true, said: log.length ? `${log.length === 1 ? "The one entry checks" : `All ${log.length} entries check`}: each follows the one before, unchanged, signed by ${browsers === 1 ? "this browser" : `${browsers} browsers`}.` : "Nothing recorded yet." };
}
export const keyId = e => e && e.key ? e.key.x.slice(0, 8) : "unsigned";
