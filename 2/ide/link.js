// A page as a link (decision 118): the whole page, its name and its text, in the address after the #, which a browser
// never sends to a server. make gives the address; open reads one back. Nothing here touches the page or the network.
//   #page=c.<base64url>   the name, a new line, the text, as UTF-8, deflated (the browser's CompressionStream)
//   #page=p.<base64url>   the same, plain: where there is no CompressionStream, or when plain comes out shorter
// An address holds LIMIT characters at most: longer ones get cut by messages and mail on the way. What open gives is
// untrusted text: the name is made a plain id here, the text is only ever handed to the IDE as a page's text (ide.sp's
// link-opened), and what comes out of inflating is cut off at MOST so a small link can't fill the tab's memory.
export const LIMIT = 8000, MOST = 400000;
const to64 = bytes => { let s = ''; for (let k = 0; k < bytes.length; k += 8192) s += String.fromCharCode(...bytes.subarray(k, k + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') };
const from64 = text => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function through(bytes, stream, most = Infinity) {   // the bytes through a stream, given up on past most
  const reader = new Blob([bytes]).stream().pipeThrough(stream).getReader(), parts = []; let size = 0;
  for (;;) { const { done, value } = await reader.read(); if (done) break; size += value.length; if (size > most) { await reader.cancel(); throw new Error('too much') } parts.push(value) }
  const all = new Uint8Array(size); let at = 0; for (const part of parts) { all.set(part, at); at += part.length } return all;
}
// a name as a page's id: small letters and digits in words joined by hyphens, 40 at most; sent-page when nothing is left
export const safeName = name => String(name).normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-+$/, '') || 'sent-page';

// make: { address }, or { long: how many characters it would be } when that is over LIMIT (plain: never compressed)
export async function make(name, text, base, plain = false) {
  const bytes = new TextEncoder().encode(`${name}\n${text}`), ways = ['p.' + to64(bytes)];
  if (!plain && typeof CompressionStream === 'function') try { ways.push('c.' + to64(await through(bytes, new CompressionStream('deflate-raw')))) } catch (e) {}
  const address = `${base.split('#')[0]}#page=${ways.sort((a, b) => a.length - b.length)[0]}`;
  return address.length > LIMIT ? { long: address.length } : { address };
}
// open: null when the address holds no page; { name, text }; or { problem: why it can't be read, in plain words }
export async function open(hash) {
  const found = /^#page=(.*)$/s.exec(hash || ''); if (!found) return null;
  try { const [, way, held] = /^([cp])\.([A-Za-z0-9_-]+)$/.exec(found[1]) ?? []; if (!way) throw new Error('not a page');
    const packed = from64(held), bytes = way === 'p' ? packed : await through(packed, new DecompressionStream('deflate-raw'), MOST);
    if (bytes.length > MOST) throw new Error('too much');
    const whole = new TextDecoder('utf-8', { fatal: true }).decode(bytes), cut = whole.indexOf('\n');
    return { name: safeName(cut < 0 ? '' : whole.slice(0, cut)), text: cut < 0 ? whole : whole.slice(cut + 1) } }
  catch (e) { return { problem: e.message === 'too much' ? 'This link holds more than a page can: it was not opened.' : typeof DecompressionStream !== 'function' && found[1][0] === 'c' ? 'This browser can\'t unpack this link: a newer one can.' : 'This link holds no page that can be read: it may have been cut short on the way.' } }
}
