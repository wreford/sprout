// The rename tool (ACE whitepaper §5): a name changed everywhere it is used, in every file, and the file named after it,
// with the whole list of changes shown before anything is changed, applied as one undo step. It edits the source text.
// Loud, not clever: text in quotes and comments that mentions the name is listed and left alone (a comment may mean
// something else by it), and a new name that is already taken is refused, naming where.
const WORD = name => new RegExp(`(?<![\\w-])${name.replace(/[^\w-]/g, "")}(?![\\w-])`, "g");
// a line cut into code, quoted text and comment, so the name is only changed in the code
function pieces(line) {
  const out = []; let i = 0, code = "";
  while (i < line.length) {
    const c = line[i];
    // a quote inside the text (\") does not end it: the name after it is still in the text, and left alone
    if (c === '"') { let j = i + 1; while (j < line.length && line[j] !== '"') j += line[j] === "\\" ? 2 : 1; const end = Math.min(line.length, j + 1); if (code) out.push({ code }); code = ""; out.push({ text: line.slice(i, end) }); i = end; continue; }
    if (c === "-" && line[i + 1] === "-" && (i === 0 || /\s/.test(line[i - 1]))) { if (code) out.push({ code }); code = ""; out.push({ comment: line.slice(i) }); i = line.length; continue; }
    code += c; i++;
  }
  if (code) out.push({ code });
  return out;
}
const defines = (line, name) => new RegExp(`^\\s*${name.replace(/[^\w-]/g, "")}\\s*:`).test(line);
// reserved: the words Sprout and the modelling vocabulary already have. A thing renamed to one of them would take the
// word's place everywhere in the model (every extrude would mean the renamed thing), so it is refused
export function planRename(text, from, to, reserved = []) {
  from = (from || "").trim(); to = (to || "").trim();
  if (!/^[A-Za-z][\w-]*$/.test(to) || /-$/.test(to)) return { error: `${to || "The new name"} is not a name: letters, digits and dashes, starting with a letter and not ending in a dash` };
  if (from === to) return { error: "The new name is the old one" };
  if (reserved.includes(to)) return { error: `${to} is a word Sprout already has: renamed to it, your thing would take the word's place everywhere. Pick another name` };
  const lines = text.split("\n"), defs = [], taken = [];
  lines.forEach((l, i) => { if (defines(l, from)) defs.push(i + 1); if (pieces(l).some(p => p.code && WORD(to).test(p.code))) taken.push(i + 1); });
  if (!defs.length) return { error: `Nothing in this model is called ${from}` };
  if (taken.length) return { error: `${to} is already used on line${taken.length > 1 ? "s" : ""} ${taken.slice(0, 6).join(", ")}${taken.length > 6 ? "…" : ""}: two things with one name would clash` };
  const changes = [], left = [], out = lines.map((l, i) => {
    const file = /^(-- ===== file \S*\/)([\w-]+)(\.\w+)\s*$/.exec(l);
    if (file && file[2] === from) { const now = file[1] + to + file[3]; changes.push({ line: i + 1, was: l, now, file: true }); return now; }
    let changed = false; const now = pieces(l).map(p => {
      if (p.code !== undefined) { const r = p.code.replace(WORD(from), to); if (r !== p.code) changed = true; return r; }
      const t = p.text || p.comment; if (WORD(from).test(t)) left.push({ line: i + 1, what: p.text ? "in quotes" : "in a comment", text: l.trim() });
      return t;
    }).join("");
    if (changed) changes.push({ line: i + 1, was: l, now });
    return now;
  });
  return { from, to, defs, changes, left, text: out.join("\n") };
}
// the list as the confirmation shows it: first what is defined, then each change, then what is left alone
export function renameSummary(plan, max = 24) {
  const n = plan.changes.length, files = plan.changes.filter(c => c.file).length;
  const head = `Rename ${plan.from} to ${plan.to}: ${n} line${n === 1 ? "" : "s"}${files ? `, and the file ${plan.from}.sp` : ""}.` +
    (plan.defs.length > 1 ? `\n${plan.from} is defined ${plan.defs.length} times (lines ${plan.defs.join(", ")}): all are renamed.` : "");
  const list = plan.changes.slice(0, max).map(c => `  ${c.line}: ${c.now.trim().slice(0, 90)}`).join("\n") + (n > max ? `\n  …and ${n - max} more` : "");
  const left = plan.left.length ? `\nLeft alone (${plan.left.length}): ${plan.left.slice(0, 6).map(l => `line ${l.line} ${l.what}`).join(", ")}${plan.left.length > 6 ? "…" : ""}` : "";
  return `${head}\n${list}${left}`;
}

// where a name is used (Smalltalk's senders): every line whose code mentions it, other than where it is defined; the
// same reading of a line as the rename tool's, so what Inspect lists is exactly what a rename would change
export function usesOf(text, name) {
  const out = [], def = new RegExp(`^\\s*${name.replace(/[^\w-]/g, "")}\\s*:`), w = new RegExp(`(?<![\\w-])${name.replace(/[^\w-]/g, "")}(?![\\w-])`), clean = name.replace(/[^\w-]/g, "");
  text.split("\n").forEach((l, i) => { if (!l.includes(clean) || def.test(l)) return; if (pieces(l).some(p => p.code && w.test(p.code))) out.push({ line: i + 1, text: l.trim() }); });
  return out;
}
export const definedAt = (text, name) => { const clean = name.replace(/[^\w-]/g, ""), def = new RegExp(`^\\s*${clean}\\s*:`), out = []; text.split("\n").forEach((l, i) => { if (l.includes(clean) && def.test(l)) out.push(i + 1); }); return out; };
