// A ZIP writer, copied unchanged from Xtrůd 1.0 (parametricIDE/zip.js, © 2026 TaskIAP, MIT) on 12DEC2026, for 3MF.
// A ZIP file from [{ name, data }] (data: text, an ArrayBuffer or bytes). Each entry is squeezed by the browser's own
// deflate, so nothing is brought in. Nothing here touches the page.
const TABLE = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
export const crc32 = bytes => { let c = 0xffffffff; for (let i = 0; i < bytes.length; i++) c = TABLE[(c ^ bytes[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
// a browser without CompressionStream (Safari before 16.4) stores the files as they are: a bigger zip, but a zip
const deflate = async bytes => typeof CompressionStream === "undefined" ? bytes : new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer());

export async function zip(files, when = new Date()) {
  const text = new TextEncoder(), pieces = [], index = []; let at = 0;
  // a ZIP's dates run from 1980 to 2107: a clock set outside that is held to the nearest end, not wrapped round
  const year = Math.max(1980, Math.min(2107, when.getFullYear()));
  const time = (when.getHours() << 11) | (when.getMinutes() << 5) | (when.getSeconds() >> 1), date = ((year - 1980) << 9) | ((when.getMonth() + 1) << 5) | when.getDate();
  for (const f of files) {
    const raw = typeof f.data === "string" ? text.encode(f.data) : f.data instanceof Uint8Array ? f.data : new Uint8Array(f.data), name = text.encode(f.name);
    const packed = await deflate(raw), small = packed.length < raw.length, body = small ? packed : raw, crc = crc32(raw);
    // the fields a local header and an index entry share: version, flags (names are UTF-8), method, time, date, check, sizes, name length
    const shared = new DataView(new ArrayBuffer(26));
    shared.setUint16(0, 20, true); shared.setUint16(2, 0x0800, true); shared.setUint16(4, small ? 8 : 0, true); shared.setUint16(6, time, true); shared.setUint16(8, date, true);
    shared.setUint32(10, crc, true); shared.setUint32(14, body.length, true); shared.setUint32(18, raw.length, true); shared.setUint16(22, name.length, true); shared.setUint16(24, 0, true);
    const local = new Uint8Array(30 + name.length); new DataView(local.buffer).setUint32(0, 0x04034b50, true); local.set(new Uint8Array(shared.buffer), 4); local.set(name, 30);
    const entry = new Uint8Array(46 + name.length), dv = new DataView(entry.buffer); dv.setUint32(0, 0x02014b50, true); dv.setUint16(4, 20, true); entry.set(new Uint8Array(shared.buffer), 6); dv.setUint32(42, at, true); entry.set(name, 46);
    pieces.push(local, body); index.push(entry); at += local.length + body.length;
  }
  const size = index.reduce((s, e) => s + e.length, 0), end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, size, true); end.setUint32(16, at, true);
  return new Blob([...pieces, ...index, end.buffer], { type: "application/zip" });
}
