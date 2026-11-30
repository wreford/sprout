// A model as a folder of files (ACE whitepaper, §4): the text is the truth, one file per top-level thing, travelling as
// a zip with the extension .ace. In the editor a folder reads as one program: each file begins with a comment line
// naming it (-- ===== file parts/rain-tank.sp), which Sprout skips, so the files are still read in order, one after
// another (Sprout stays streamable), and everything that points at a line keeps working. Saving splits the text back
// into its files. A model with no file lines is a single file, as before.
import { zip, crc32 } from "./zip.js";

export const FILE_LINE = /^-- ===== file (\S+)\s*$/;

// the files as one text, each after its own file line. Exact both ways: splitting a text and joining the files again
// gives the same text back, blank lines and all (a file keeps the lines up to the next file line).
export function joinFiles(files) {
  const sp = files.filter(f => f.sprout !== false), end = t => t.endsWith("\n") ? t : t + "\n";
  if (sp.length === 1 && sp[0].single) return sp[0].text;
  return sp.map(f => `-- ===== file ${f.path}\n${end(f.text)}`).join("");
}
// the text back into its files; with no file lines it is one file of the given name (marked single, so it joins back
// without a file line). Lines before the first file line, if any, go to a file of that name too.
export function splitText(text, single = "model.sp") {
  const lines = text.split("\n"); if (lines[lines.length - 1] === "") lines.pop();
  const files = []; let cur = null;
  for (const line of lines) {
    const m = FILE_LINE.exec(line);
    if (m) { cur = { path: m[1], lines: [] }; files.push(cur); continue; }
    if (!cur) { cur = { path: single, lines: [], single: true }; files.push(cur); }
    cur.lines.push(line);
  }
  if (!files.length) files.push({ path: single, lines: [], single: true });
  const out = files.map(f => ({ path: f.path, text: f.lines.length ? f.lines.join("\n") + "\n" : "", ...(f.single && files.length === 1 ? { single: true } : {}) }));
  return out;
}
export const isFolder = text => text.split("\n").some(l => FILE_LINE.test(l));

// the .ace: a zip whose first entry, manifest.sp, lists the files in the order they are read, so a reader can take
// them one by one as they arrive; then the files themselves. Other files (images, CSV) ride along, listed but not read.
export async function toAce(files, name = "model") {
  const manifest = `-- ${name}: an Xtrůd model (ACE). The files below are read in this order.\nfiles : [${files.map(f => JSON.stringify(f.path)).join(", ")}]\n`;
  return zip([{ name: "manifest.sp", data: manifest }, ...files.map(f => ({ name: f.path, data: f.data || f.text }))]);
}
// reading one: the manifest's order where there is one, else the zip's; Sprout files as text, others kept as bytes
export async function fromAce(buffer) {
  const z = new Uint8Array(buffer), dv = new DataView(z.buffer, z.byteOffset, z.byteLength), entries = [];
  let end = -1; for (let i = z.length - 22; i >= Math.max(0, z.length - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { end = i; break; }
  if (end < 0) throw new Error("not a zip: an .ace is a zip of the model's files");
  let p = dv.getUint32(end + 16, true);
  for (let n = dv.getUint16(end + 10, true); n > 0; n--) {
    const method = dv.getUint16(p + 10, true), size = dv.getUint32(p + 20, true), nameLen = dv.getUint16(p + 28, true), at = dv.getUint32(p + 42, true);
    const name = new TextDecoder().decode(z.subarray(p + 46, p + 46 + nameLen)), from = at + 30 + dv.getUint16(at + 26, true) + dv.getUint16(at + 28, true), body = z.subarray(from, from + size);
    entries.push({ name, method, body, crc: dv.getUint32(p + 16, true) });
    p += 46 + nameLen + dv.getUint16(p + 30, true) + dv.getUint16(p + 32, true);
  }
  const bytes = async e => e.method === 0 ? e.body : new Uint8Array(await new Response(new Blob([e.body]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
  const files = new Map(); for (const e of entries) { const b = await bytes(e); if (crc32(b) !== e.crc) throw new Error(`${e.name} is damaged in the zip`); files.set(e.name, b); }
  const manifest = files.get("manifest.sp"), text = b => new TextDecoder().decode(b);
  const order = manifest ? [...text(manifest).matchAll(/"([^"]+)"/g)].map(m => m[1]) : [...files.keys()].filter(k => k !== "manifest.sp");
  const out = order.filter(k => files.has(k)).map(k => /\.sp$/.test(k) ? { path: k, text: text(files.get(k)) } : { path: k, data: files.get(k), sprout: false });
  const sprout = out.filter(f => f.sprout !== false); if (sprout.length === 1 && !sprout[0].path.includes("/")) sprout[0].single = true;   // a one-file model opens as it always did
  return out;
}

// ---- Split into files, Join into one file (§4). Splitting only adds file lines and joining only takes them away, so
// the text Sprout reads is the same either way, in the same order: references stay as they were, nothing is moved, and
// a split model builds exactly as the single file did.
// One file per top-level thing: a part to parts/<name>.sp, an assembly to assembly/<name>.sp, rates and allowances to
// estimate/, and each run of plain numbers to numbers.sp. Inside an assembly, its schedule continues in files of its
// own: the gates in schedule/constraints.sp, each area's packages in schedule/<area>.sp, drivers and risks in
// schedule/drivers-and-risks.sp. A file never holds two runs that something else sits between; a name used twice gets
// -2, -3 (numbers.sp, numbers-2.sp), so the order stays the order of the text.
const GATE_KINDS = /^(gate|permit|access|engineering-package|procurement-package|constraint)$/;
const slug = s => s.toLowerCase().normalize("NFD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-") || "file";
function topRole(line) {
  const m = /^([\w-]+)\s*:\s*([\w-]+)/.exec(line); if (!m) return "numbers.sp";
  if (m[2] === "part") return `parts/${m[1]}.sp`;
  if (m[2] === "assembly") return `assembly/${m[1]}.sp`;
  if (/^(per-[\w-]+|allowance|markup|driver|risk|opportunity)$/.test(m[2])) return "estimate/estimate.sp";
  return "numbers.sp";
}
function childRole(line, home) {
  const m = /^  ([\w-]+)\s*:\s*([\w-]+)\s*(?:\[\s*"([^"]*)")?/.exec(line); if (!m) return home;
  if (m[2] === "package" || m[2] === "activity" || m[2] === "milestone") return `schedule/${slug(m[3] || "packages")}.sp`;
  if (GATE_KINDS.test(m[2])) return "schedule/constraints.sp";
  if (/^(driver|risk|opportunity|change)$/.test(m[2])) return "schedule/drivers-and-risks.sp";
  return home;
}
export function splitModel(text) {
  if (isFolder(text)) return { text, files: splitText(text).map(f => f.path), already: true };
  // first the pieces: each top-level thing (and each thing inside an assembly) with the comments and blank lines just
  // above it, and the role it would go to
  const pieces = []; let pending = [], home = null;
  for (const line of text.split("\n")) {
    if (line.trim() === "" || /^\s*--/.test(line)) { pending.push(line); continue; }
    if (/^\S/.test(line)) { const role = topRole(line); home = /^assembly\//.test(role) ? role : null; pieces.push({ role, top: true, lines: [...pending, line] }); pending = []; continue; }
    if (home && /^  \S/.test(line)) { pieces.push({ role: childRole(line, home), lines: [...pending, line] }); pending = []; continue; }
    if (!pieces.length) pieces.push({ role: "numbers.sp", top: true, lines: [] });
    pieces[pieces.length - 1].lines.push(...pending, line); pending = [];
  }
  if (!pieces.length) return { text, files: [] };
  pieces[pieces.length - 1].lines.push(...pending);   // trailing comments stay with the last file
  // a run of numbers just above a part, after the model's first numbers, is that part's own: it goes in the part's file
  const firstPart = pieces.findIndex(p => /^parts\//.test(p.role));
  for (let i = pieces.length - 1, next = null; i >= 0; i--) {
    const p = pieces[i];
    if (p.top && /^parts\//.test(p.role)) next = p.role;
    else if (p.top && p.role === "numbers.sp" && next && firstPart >= 0 && i > firstPart) p.role = next;
    else next = null;
  }
  // then the files: a new file wherever the role changes (a part's role carries its name, so each part is its own)
  const out = [], used = new Map(), files = []; let current = null;
  for (const p of pieces) {
    if (p.role !== current) {
      const n = (used.get(p.role) || 0) + 1; used.set(p.role, n);
      const path = n === 1 ? p.role : p.role.replace(/\.sp$/, `-${n}.sp`);
      out.push(`-- ===== file ${path}`); files.push(path); current = p.role;
    }
    out.push(...p.lines);
  }
  return { text: out.join("\n"), files };
}
export const joinModel = text => text.split("\n").filter(l => !FILE_LINE.test(l)).join("\n");
// two files of one folder with the same name (logo.jpg and logo.sp): a loud lint, since a bare name could mean either
export function fileClashes(paths) {
  const seen = new Map(), out = [];
  for (const p of paths) { const k = p.replace(/\.[^./]+$/, ""); if (seen.has(k) && seen.get(k) !== p) out.push(`${seen.get(k)} and ${p} share the name ${k.split("/").pop()}`); else seen.set(k, p); }
  return out;
}
