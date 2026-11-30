// BASIS for parts (ACE whitepaper §8): standard parts in libraries with revisions. Adding one copies it into the model
// with its source and revision written in it (source : "library: std-valves rev C, gate-valve"), so nothing changes
// under the model when the library does, and a zipped model opens the same years later. A copy from an older
// revision is flagged as superseded; updating it is a choice, made with the differences shown first. Illustrative
// parts only: round sizes, plausible, from no real catalogue.
const P = (lib, rev, id, text) => text.trim().replace(/\n?$/, `\n  source : "library: ${lib} rev ${rev}, ${id}"\n`);
export const PART_LIBRARIES = [
  { lib: "std-valves", rev: "D", title: "Valves", parts: {
    "gate-valve": `gate-valve : part "Gate Valve, DN300 Class 300"
  colour : #b8432f
  body : extrude [circle 230, 520]
  bonnet : extrude [circle 90, 700, on : top]
  kind : "valve"
  spec : [size : 300, rating : 300]
  price : per-piece [9200, low : 7000, high : 13000, source : "library"]`,
    "ball-valve": `ball-valve : part "Ball Valve, DN100 Class 600"
  colour : #b8432f
  body : extrude [rect [180, 180], 260]
  stem : extrude [circle 20, 120, on : top + 260]
  kind : "valve"
  spec : [size : 100, rating : 600]
  price : per-piece [5200, low : 3900, high : 7400, source : "library"]`,
    "check-valve": `check-valve : part "Swing Check Valve, DN300"
  colour : #b8432f
  body : extrude [circle 230, 480]
  kind : "valve"
  spec : [size : 300, rating : 300]
  price : per-piece [6400, low : 4800, high : 9000, source : "library"]`,
  } },
  { lib: "std-steel", rev: "C", title: "Structural steel", parts: {
    "w310-beam": `w310-beam : part "Beam, W310×60"
  colour : #6f7f8f
  web : extrude [rect [6000, 303], 165, on : front]
  kind : "beam"
  price : per-kilogram [6, density : 7850, low : 4.8, high : 8, source : "library"]`,
    "w610-column": `w610-column : part "Column, W610×155"
  colour : #6f7f8f
  web : extrude [rect [324, 612], 9000]
  kind : "column"
  price : per-kilogram [6, density : 7850, low : 4.8, high : 8, source : "library"]`,
    "hss-brace": `hss-brace : part "Brace, HSS 203×203×9.5"
  colour : #6f7f8f
  tube : extrude [rect [203, 203] - (rect [184, 184]), 6000]
  kind : "brace"
  price : per-kilogram [6.5, density : 7850, low : 5.2, high : 8.5, source : "library"]`,
  } },
  { lib: "std-equipment", rev: "A", title: "Equipment", parts: {
    "feed-pump": `feed-pump : part "Feedwater Pump, 4 MW"
  colour : #3f6fa8
  skid : extrude [rect [6000, 2400], 400]
  casing : extrude [circle 900, 3000, on : top]
  kind : "pump"
  price : per-piece [2100000, low : 1700000, high : 2900000, source : "library"]`,
  } },
].map(l => ({ ...l, parts: Object.fromEntries(Object.entries(l.parts).map(([id, t]) => [id, P(l.lib, l.rev, id, t)])) }));
// earlier revisions kept, so an old copy can be told from one edited in the model, and the difference shown
export const PART_HISTORY = {
  "std-valves rev B, gate-valve": P("std-valves", "B", "gate-valve", `gate-valve : part "Gate Valve, DN300 Class 300"
  colour : #b8432f
  body : extrude [circle 230, 520]
  kind : "valve"
  spec : [size : 300, rating : 300]
  price : per-piece [7500, low : 5500, high : 11000, source : "library"]`),
};
// rev C of the valves and rev B of the steel had these parts as they are now (D and C only added parts)
for (const [lib, rev, ids] of [["std-valves", "C", ["gate-valve", "check-valve"]], ["std-steel", "B", ["w610-column", "hss-brace"]]])
  for (const id of ids) { const now = PART_LIBRARIES.find(l => l.lib === lib).parts[id]; PART_HISTORY[`${lib} rev ${rev}, ${id}`] = now.replace(/rev [A-Z]+, /, `rev ${rev}, `); }
// a copy without its source line: a new revision of the library that leaves a part as it was does not supersede it
const bareCopy = t => t.split("\n").filter(l => !/^\s+source : "library:/.test(l)).join("\n").trim();
export const sourceOf = s => { const m = /^library: (\S+) rev (\S+), ([\w-]+)$/.exec(s || ""); return m ? { lib: m[1], rev: m[2], id: m[3] } : null; };
export const libraryPart = (lib, id) => { const l = PART_LIBRARIES.find(x => x.lib === lib); return l && l.parts[id] ? { text: l.parts[id], rev: l.rev, title: l.title } : null; };

// a part's block in the code: its line and the indented lines under it
export function partBlock(lines, at) { let end = at + 1; while (end < lines.length && (/^\s+\S/.test(lines[end]) || (lines[end].trim() === "" && end + 1 < lines.length && /^\s+\S/.test(lines[end + 1])))) end++; return { from: at, to: end }; }
// the model's copies and where each stands: current, superseded (with whether it was edited here), or from a library
// this Xtrůd does not have
export function libraryCopies(code) {
  const lines = code.split("\n"), out = [];
  lines.forEach((l, i) => {
    const m = /^\s+source : "(library: [^"]+)"\s*$/.exec(l), src = m && sourceOf(m[1]); if (!src) return;
    let at = i; while (at > 0 && !/^\S/.test(lines[at])) at--;
    const name = (/^([\w-]+)\s*:/.exec(lines[at]) || [])[1], b = partBlock(lines, at), text = lines.slice(b.from, b.to).join("\n");
    const now = libraryPart(src.lib, src.id), was = src.rev === (now && now.rev) ? now && now.text : PART_HISTORY[`${src.lib} rev ${src.rev}, ${src.id}`];
    const asCopied = was ? was.replace(/^[\w-]+ :/, name + " :").trim() : null;
    const same = now && bareCopy(now.text.replace(/^[\w-]+ :/, name + " :")) === bareCopy(text);
    out.push({ name, line: at + 1, ...src, title: now && now.title, latest: now ? now.rev : null, superseded: !!now && now.rev !== src.rev && !same, unknown: !now, edited: asCopied ? asCopied !== text.trim() : null, block: b, text });
  });
  return out;
}
// the change an update makes, line by line (a plain longest-common-subsequence diff of two short texts)
export function lineDiff(a, b) {
  const A = a.split("\n"), B = b.split("\n"), n = A.length, m = B.length, L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = []; let i = 0, j = 0;
  while (i < n && j < m) { if (A[i] === B[j]) { out.push("  " + A[i]); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) out.push("- " + A[i++]); else out.push("+ " + B[j++]); }
  while (i < n) out.push("- " + A[i++]); while (j < m) out.push("+ " + B[j++]);
  return out;
}
