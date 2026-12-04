// SproutSQL's copy of Sprout 3's compiler and runtime (from ../sprout3/sprout3.js, unchanged but for this line): the
// language and its words, without the game layer (live3.js), which SproutSQL leaves out. Built from spec.md (1-69).
// One file, no dependencies. Works in the browser and in node.
(function (root) {
"use strict";

// ===================================================================== tokens
// Tokens: {t:"num",v} {t:"str",v} {t:"tmpl",parts:[string|{eager,src}]} {t:"word",v}
// and the punctuation strings "[" "]" "(" ")" "," "|" ":" "\n".
// A new line plus a deeper indent opens "[" (decision 59); a shallower one closes it.
const WORD_STOP_CHARS = " \t[](),|:\"";

function lexLine(line, lineNo, out) {
  let i = 0; const length = line.length;
  while (i < length) {
    const char = line[i];
    if (char === " " || char === "\t") { i++; continue; }
    if (char === "-" && line[i + 1] === "-") break; // comment to the end of the line
    if ("[](),|".includes(char)) { out.push(char); i++; continue; }
    if (char === ":") { out.push(":"); i++; continue; }
    if (char === '"') { i = lexString(line, i, lineNo, out); continue; }
    // Rebol's literals (decision 100): a date, time, money, pair, url, email, colour, percent or 'word, written as it is
    const literal = lexLiteral(line, i);
    if (literal) { if (literal.form === "percent") out.push({ kind: "num", value: literal.value, line: lineNo }); else out.push({ kind: "literal", form: literal.form, text: literal.text, line: lineNo }); i += literal.length; continue; }
    let j = i;
    while (j < length && !WORD_STOP_CHARS.includes(line[j]) && !(line[j] === "-" && line[j + 1] === "-" && j > i)) j++;
    let word = line.slice(i, j); i = j;
    if (/^-?\d+(\.\d+)?$/.test(word)) { out.push({ kind: "num", value: parseFloat(word), line: lineNo }); continue; }
    // a trailing ! is its own word: hello! is hello ! (decision 67)
    if (word.length > 1 && word.endsWith("!")) { out.push({ kind: "word", value: word.slice(0, -1), line: lineNo }); word = "!"; }
    out.push({ kind: "word", value: word, line: lineNo });
  }
}

// each literal's form, tried in this order where a word could start; a literal ends where a word would
const LITERAL_FORMS = [
  ["url", /^[a-z][a-z0-9+.-]*:\/\/[^\s\[\](),"]+/i],
  ["email", /^[a-z0-9][\w.+-]*@[a-z0-9-]+(\.[a-z0-9-]+)+/i],
  ["date", /^\d{4}-\d{2}-\d{2}/],
  ["time", /^\d{1,2}:\d{2}(:\d{2}(\.\d+)?)?/],
  ["money", /^-?\$\d+(\.\d{1,2})?/],
  ["pair", /^-?\d+(\.\d+)?x-?\d+(\.\d+)?/],
  ["colour", /^#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3})/i],
  ["percent", /^-?\d+(\.\d+)?%/],
  ["word", /^'[a-z_][\w?!*+<>=\/-]*/i],
];
// the same patterns, sticky, so each is tried where the word starts without copying the rest of the line; and the
// characters each form can start with, so a plain word (most of them) tries two patterns, not nine
const STICKY_LITERAL_FORMS = LITERAL_FORMS.map(([form, pattern]) => [form, new RegExp(pattern.source.slice(1), pattern.flags + "y")]);
const LITERAL_STARTS = { url: /[a-z]/i, email: /[a-z0-9]/i, date: /\d/, time: /\d/, money: /[-$]/, pair: /[-\d]/, colour: /#/, percent: /[-\d]/, word: /'/ };
function lexLiteral(line, at) {
  const first = line[at];
  for (const [form, pattern] of STICKY_LITERAL_FORMS) {
    if (!LITERAL_STARTS[form].test(first)) continue;
    pattern.lastIndex = at;
    const m = pattern.exec(line); if (!m) continue;
    const end = at + m[0].length, next = line[end];
    if (next !== undefined && !WORD_STOP_CHARS.includes(next) && !(next === "-" && line[end + 1] === "-")) continue;
    if (form === "percent") return { form, value: parseFloat(m[0]) / 100, length: m[0].length };
    return { form, text: form === "word" ? m[0].slice(1) : m[0], length: m[0].length };
  }
  return null;
}

// "a [x] b": [ ] puts a value into a string (decision 81). ( ) is plain text, so SQL and CSS need no escapes. \[ is a plain bracket.
function lexString(line, start, lineNo, out) {
  const ESC = { n: "\n", t: "\t", "\\": "\\", '"': '"', "[": "[" };
  let at = start + 1, text = ""; const parts = [];
  while (at < line.length && line[at] !== '"') {
    const char = line[at];
    if (char === "\\" && at + 1 < line.length) { const escaped = line[at + 1]; text += ESC[escaped] !== undefined ? ESC[escaped] : escaped; at += 2; continue; }
    if (char === "[") {
      let depth = 1, end = at + 1;
      while (end < line.length && depth) { if (line[end] === '"') break; if (line[end] === "[") depth++; else if (line[end] === "]") depth--; if (depth) end++; }
      // a quote inside the brackets ends the string there, so text inside text is named first
      if (depth) throw new SproutError("a [ in a string needs a ] to close it" + (line[end] === '"' ? ": a string can't hold another string inside its [ ], so name that text first (label : \"...\") and put the name in; for a plain [, write \\[" : ""), lineNo);
      parts.push(text); text = ""; parts.push({ src: line.slice(at + 1, end) }); at = end + 1; continue;
    }
    text += char; at++;
  }
  if (at >= line.length) throw new SproutError("a string needs a closing \"", lineNo);
  if (parts.length) { parts.push(text); out.push({ kind: "tmpl", parts, line: lineNo }); }
  else out.push({ kind: "str", value: text, line: lineNo });
  return at + 1;
}

function tokenize(src) {
  const lines = src.replace(/\r/g, "").split("\n");
  const out = [], stack = [{ ind: 0, opened: false }]; let first = true;
  for (let li = 0; li < lines.length; li++) {
    const raw = lines[li]; const toks = [];
    lexLine(raw, li + 1, toks);
    if (!toks.length) continue;
    let ind = 0; for (const ch of raw) { if (ch === " ") ind++; else if (ch === "\t") ind += 2; else break; }
    if (first) { stack[0].ind = ind; first = false; }
    else if (ind > stack[stack.length - 1].ind) {
      // an indent opens a cell, unless the line above ends with [ ( or | : that bracket is already open (decision 70)
      const last = out[out.length - 1], open = last === "[" || last === "(" || last === "|";
      stack.push({ ind, opened: !open }); out.push(open ? "\n" : "[");
    } else {
      // (the first line's indent is the floor: a line further out than it can't close anything)
      const levels = stack.map(level => level.ind);
      while (stack.length > 1 && ind < stack[stack.length - 1].ind) { if (stack.pop().opened) out.push("]"); }
      if (ind !== stack[stack.length - 1].ind) {
        const tabbed = raw.slice(0, raw.length - raw.trimStart().length).includes("\t");
        throw new SproutError("this line's indent doesn't line up with any line above: it is " + ind + (ind === 1 ? " space" : " spaces") + " in, and the lines above are " + levels.join(" or ") + (tabbed ? " (a tab counts as 2 spaces)" : ""), li + 1);
      }
      out.push("\n");
    }
    for (const t of toks) out.push(t);
  }
  while (stack.length > 1) { if (stack.pop().opened) out.push("]"); }
  return out;
}

// ===================================================================== parser
// the tree: {type:"num",value} {type:"str",value} {type:"tmpl",parts} {type:"word",value,line} {type:"group",items}
//      {type:"cell",names:[{name,defaultValue}],items} {type:"chain",terms} {type:"bind",name,value,line}
class SproutError extends Error { constructor(msg, line) { super(msg); this.line = line || 0; } }

class Parser {
  constructor(tokens, src) { this.tokens = tokens; this.i = 0; this.src = src; }
  peek() { return this.i < this.tokens.length ? this.tokens[this.i] : null; }
  next() { return this.tokens[this.i++]; }
  // the line of the nearest token at or before this one that knows its line (punctuation doesn't), else the next one's
  line() {
    for (let j = Math.min(this.i, this.tokens.length - 1); j >= 0; j--) if (this.tokens[j] && this.tokens[j].line) return this.tokens[j].line;
    for (let j = this.i; j < this.tokens.length; j++) if (this.tokens[j] && this.tokens[j].line) return this.tokens[j].line;
    return 0;
  }
  program() { const items = this.items(null); if (this.peek() !== null) throw new SproutError("this " + this.peek() + " doesn't close anything", this.line()); return items; }
  items(end) {
    const out = [];
    for (;;) {
      const t = this.peek();
      if (t === null || t === end) break;
      if (t === "," || t === "\n") { this.next(); continue; }
      if (t === "]" || t === ")") throw new SproutError("this " + t + " doesn't match" + (end ? ": a " + (end === "]" ? "[" : "(") + " is open, so close it with " + end + " first" : " any " + (t === "]" ? "[" : "(") + " before it"), this.line());
      out.push(this.item());
    }
    return out;
  }
  item() {
    const line = this.line();
    const c = this.chain();
    if (this.peek() === ":") {
      this.next();
      // [a, b] : value unpacks it (decision 101)
      if (c.terms.length === 1 && c.terms[0].type === "cell" && !c.terms[0].names.length) {
        const value = this.chain();
        if (!value.terms.length) throw new SproutError("a value has to follow :", line);
        return { type: "bind", name: hiddenName(), value, line, pattern: patternFromCell(c.terms[0], line) };
      }
      if (!c.terms.length) { const after = this.peek(); throw new SproutError("only a name can go before :, and here there is nothing before it; write name : value", (after && after.line) || line); }
      if (c.terms.length !== 1 || c.terms[0].type !== "word") throw new SproutError("only a name can go before :" + nameAdvice(c.terms), line);
      const val = this.chain();
      if (!val.terms.length) throw new SproutError("a value has to follow :", line);
      return { type: "bind", name: c.terms[0].value, value: val, line };
    }
    return c;
  }
  chain() {
    const terms = [];
    for (;;) {
      const t = this.peek();
      if (t === null || t === "," || t === "\n" || t === ":" || t === "|" || t === "]" || t === ")") break;
      terms.push(this.term());
    }
    return { type: "chain", terms };
  }
  term() {
    const t = this.next();
    // an unclosed bracket is reported where it opened, not where the file ran out
    if (t === "[") return this.cell(this.line());
    if (t === "(") { const at = this.line(); const items = this.items(")"); if (this.next() !== ")") throw new SproutError("a ( needs a ) to close it", at); return { type: "group", items }; }
    if (t.kind === "num") return { type: "num", value: t.value };
    if (t.kind === "str") return { type: "str", value: t.value };
    if (t.kind === "tmpl") return { type: "tmpl", parts: t.parts.map(p => typeof p === "string" ? p : { ast: parseInner(p.src, t.line) }) };
    if (t.kind === "word") return { type: "word", value: t.value, line: t.line };
    if (t.kind === "literal") return { type: "literal", form: t.form, text: t.text, line: t.line };
    throw new SproutError("this doesn't make sense here: " + t, this.line());
  }
  // a pattern after its [ : names, names with defaults, ..rest, and patterns inside it, up to the ]
  pattern() {
    const leaves = [];
    for (;;) {
      const x = this.next();
      if (x === "]") return leaves;
      if (x === "," || x === "\n") continue;
      if (x === "[") { leaves.push({ name: hiddenName(), defaultValue: null, pattern: this.pattern() }); continue; }
      if (!x || x.kind !== "word") throw new SproutError("only names go in a pattern", this.line());
      leaves.push(patternLeaf(x.value, this.peek() === ":" ? (this.next(), this.term()) : null, this.line()));
    }
  }
  cell(openLine) {
    // input names before a | at this depth: [x y : 0 | ...]
    let depth = 0, bar = -1;
    for (let j = this.i; j < this.tokens.length; j++) {
      const x = this.tokens[j];
      if (x === "[" || x === "(") depth++;
      else if (x === "]" || x === ")") { if (depth === 0) break; depth--; }
      else if (x === "|" && depth === 0) { bar = j; break; }
    }
    const names = [];
    if (bar >= 0) {
      while (this.i < bar) {
        const x = this.next();
        if (x === "," || x === "\n") continue;
        // [[x, y] | ...]: an input that is unpacked (decision 101)
        if (x === "[") { names.push({ name: hiddenName(), defaultValue: null, pattern: this.pattern() }); continue; }
        if (!x || x.kind !== "word") throw new SproutError("only names go before |" + (x && x.kind === "num" ? ", and " + x.value + " is a number; for a value to fall back on, write [n : " + x.value + " | ...]" : x && x.kind === "str" ? ", and names aren't in quotes" : ""), this.line());
        const nm = { name: x.value, defaultValue: null };
        if (this.peek() === ":") { this.next(); nm.defaultValue = this.term(); }
        names.push(nm);
      }
      this.next(); // |
    }
    // [| ...] is code even with no inputs: it runs when it is run, never when it is made (decision 104)
    const codeOnly = bar >= 0 && !names.length;
    const items = this.items("]");
    if (this.next() !== "]") throw new SproutError("a [ needs a ] to close it", openLine || this.line());
    return codeOnly ? { type: "cell", names, items, selfReferencing: true } : { type: "cell", names, items }; // [[x]] is a cell holding a cell (decision 71: no collapse)
  }
}
// what was before a : that can't be named, and what to write instead
function nameAdvice(terms) {
  const first = terms[0];
  if (terms.every(term => term.type === "word")) {
    const words = terms.map(term => term.value);
    return ", and " + words.join(" ") + " is " + words.length + " words: join them with - for one name (" + words.join("-") + "), or to give " + words[0] + " a new " + words[words.length - 1] + ", write " + words[0] + " with [" + words[words.length - 1] + " : ...]";
  }
  if (terms.length === 1 && first.type === "str") return /^[a-z][\w-]*$/i.test(first.value) ? ", and names aren't in quotes: write " + first.value + " : ..." : ", and \"" + first.value + "\" is text, not a name";
  if (terms.length === 1 && first.type === "num") return ", and " + first.value + " is a number, not a name";
  return "; to compare two values, use =";
}
// destructuring (decision 101): a hidden name holds the whole value; each name in the pattern reads a part of it
let hiddenCount = 0;
const hiddenName = () => "[unpacked " + (++hiddenCount) + "]";
const isHidden = name => name.charCodeAt(0) === 91;
function patternLeaf(name, defaultValue, line) {
  if (name.startsWith("..")) { if (name.length < 3 || defaultValue) throw new SproutError("..rest takes a name and no default", line); return { name: name.slice(2), rest: true }; }
  return { name, defaultValue };
}
function patternFromCell(cell, line) {
  return cell.items.map(item => {
    if (item.type === "bind" && item.value.terms.length === 1 && !item.pattern) return patternLeaf(item.name, item.value.terms[0], line);
    if (item.type === "chain" && item.terms.length === 1 && item.terms[0].type === "word") return patternLeaf(item.terms[0].value, null, line);
    if (item.type === "chain" && item.terms.length === 1 && item.terms[0].type === "cell" && !item.terms[0].names.length) return { name: hiddenName(), defaultValue: null, pattern: patternFromCell(item.terms[0], line) };
    throw new SproutError("only names go in a pattern, as in [x, y] : point", line);
  });
}
function patternNames(pattern, out) { out = out || []; for (const leaf of pattern) { if (leaf.pattern) patternNames(leaf.pattern, out); else out.push(leaf.name); } return out; }

function parseInner(src, line) {
  const p = new Parser(tokenize(src), src);
  const items = p.program();
  if (items.length !== 1 || items[0].type !== "chain") throw new SproutError("put one value inside a string's brackets", line);
  // it counts its own lines from 1; what's inside a string is on the string's line
  (function at(n) { if (!n || typeof n !== "object") return; if (typeof n.line === "number") n.line = line; for (const k in n) at(n[k]); })(items[0]);
  return items[0];
}
function parse(src) { return new Parser(tokenize(src), src).program(); }

// ===================================================================== code generator
// Each cell literal compiles to two JS functions:
//   run(a)   : straight-line code that works out every item in order (used when the cell is run)
//   slots(a) : one thunk per item, worked out on first read and kept (used when fields or parts are read; decision 51)
// Names are JS constants captured by closures; since nothing is rebound, that is the same as filling names in (decision 24).
const FUSED_OPERATORS = new Set(["+", "-", "*", "/", "%", "<", ">", "<=", ">=", "=", "!=", "..", "with", "@"]);
const LAZY_OPERATORS = new Set(["and", "or", "else"]);

let uniqueNumber = 0;
function jsName(n) { let s = ""; for (const ch of n) s += /[A-Za-z0-9]/.test(ch) ? ch : "_" + ch.charCodeAt(0).toString(16); return "v_" + s + "_" + (uniqueNumber++); }

class CodeGen {
  constructor(globals) { this.globals = globals; this.hints = []; this.shapes = []; this.frames = []; this.tempScopes = []; this.constants = []; this.speedNotes = []; }
  // local temporaries, declared at the top of the JS function being generated (safe under recursion)
  // field shapes and inline caches are made once, when the program loads
  shapeConstant(keys) { const k = "SH" + this.constants.length; this.constants.push("const " + k + "=shapeFor(" + JSON.stringify(keys) + ");"); return k; }
  inlineCache() { const k = "IC" + this.constants.length; this.constants.push("const " + k + "={shape:null,index:-1,outShape:null,positions:null};"); return k; }
  // a head term that is certainly not true or false: a host value, or a name bound to a cell literal
  certainlyNotBool(term) {
    if (term.type === "cell" || term.type === "num" || term.type === "str" || term.type === "tmpl" || term.type === "literal") return true;
    if (term.type !== "word") return false;
    const entry = this.lookup(term.value);
    if (entry) return !!entry.cell;
    const descriptor = Object.getOwnPropertyDescriptor(GLOBALS, term.value);
    return !!descriptor && !descriptor.get && typeof descriptor.value !== "boolean";
  }
  // a word just sent that is a method taking a value (xs fold, 3 times): what it gives waits for that value, so isn't
  // true or false (and if it were, sending the cell gives the same answer as running it inline: only slower)
  methodTakingOne(term) {
    return fastPathsOn && term.type === "word" && !this.lookup(term.value) && [NUMBER_METHODS, TEXT_METHODS, CELL_METHODS].some(methods => methods[term.value] && methods[term.value].takesArgument);
  }
  // a global that is a plain value (host words, W, H, range) is read once at load; getters (random, prelude) each time
  globalCode(name) {
    const descriptor = Object.getOwnPropertyDescriptor(GLOBALS, name);
    if (!descriptor || descriptor.get) return "GLOBALS[" + JSON.stringify(name) + "]";
    if (!this.globalConstants) this.globalConstants = new Map();
    let constant = this.globalConstants.get(name); if (!constant) { constant = "GLOBAL_" + this.constants.length; this.globalConstants.set(name, constant); this.constants.push("const " + constant + "=GLOBALS[" + JSON.stringify(name) + "];"); }
    return constant;
  }
  // a literal is made once, when the program loads (its kind comes from words.js)
  literalConstant(term) {
    const key = term.form + " " + term.text; this.literals = this.literals || new Map();
    let k = this.literals.get(key);
    if (!k) { k = "LITERAL_" + this.constants.length; this.literals.set(key, k); this.constants.push("const " + k + "=literal(" + JSON.stringify(term.form) + "," + JSON.stringify(term.text) + "," + (term.line || 0) + ");"); }
    return k;
  }
  // each name in a pattern reads its part of the value the code gives (decision 101)
  bindPattern(names, pattern, code) {
    pattern.forEach((leaf, position) => {
      const read = leaf.rest ? "unpackRest(" + code + "," + (position + 1) + ")" : "unpack(" + code + "," + (position + 1) + "," + JSON.stringify(leaf.pattern ? "" : leaf.name) + ")";
      if (leaf.pattern) { this.bindPattern(names, leaf.pattern, read); return; }
      const js = leaf.defaultValue ? "unpackOr(" + read + "," + this.arrowCode("", () => this.genTerm(leaf.defaultValue, false)) + ")" : read;
      names.set(leaf.name, { type: "js", js });
    });
  }
  // quoted code is made once, when the program loads, from its syntax tree
  quotedConstant(term) { const k = "QUOTED_" + this.constants.length; this.constants.push("const " + k + "=quoted(" + JSON.stringify(JSON.stringify(term, (key, value) => COMPILER_NOTE_KEYS.has(key) ? undefined : value)) + ");"); return k; }
  // the answer of the first test that is true (or any), else false: a chain of choices, built from the last one back
  condCode(items, tail) {
    const t = this.newTemp(), anyCode = this.nameCode("any");
    let code = "false";
    for (let k = items.length - 1 - ((items.length - 1) % 2); k >= 0; k -= 2) {
      const answer = items[k + 1] ? this.genChain(items[k + 1], tail) : "false";
      code = "((" + t + "=" + this.genChain(items[k], false) + ")===true||" + t + "===" + anyCode + "?" + answer + ":" + code + ")";
    }
    return code;
  }
  newTemp() { const scope = this.tempScopes[this.tempScopes.length - 1]; const name = "t" + (uniqueNumber++); scope.push(name); return name; }
  withTemps(generate) { this.tempScopes.push([]); const body = generate(); const temps = this.tempScopes.pop(); return { body, decl: temps.length ? "let " + temps.join(",") + ";" : "" }; }
  arrowCode(params, generateBody) { const made = this.withTemps(generateBody); return "(" + params + ")=>" + (made.decl ? "{" + made.decl + "return " + made.body + "}" : made.body); }
  // look a name up through the frames, innermost first
  lookup(name) {
    for (let frameIndex = this.frames.length - 1; frameIndex >= 0; frameIndex--) {
      const entry = this.frames[frameIndex].names.get(name);
      if (entry) { if (frameIndex < this.frames.length - 1) this.noteCapture(frameIndex, name, entry); return entry; }
    }
    return null;
  }
  noteCapture(frameIndex, name, entry) { for (let inner = frameIndex + 1; inner < this.frames.length; inner++) { const frame = this.frames[inner]; if (!frame.captured.has(name)) frame.captured.set(name, entry); } }
  referenceCode(entry) { return entry.type === "js" ? entry.js : entry.activation + ".get(" + entry.i + ")"; }

  nameCode(name, line) {
    if (name === "right") { const entry = this.lookup("right"); if (entry) return this.referenceCode(entry); name = "_"; }
    if (name === "_") {
      // _ belongs to the nearest cell around it (decision 56)
      const frame = this.frames[this.frames.length - 1];
      frame.shape.usesIt = true;
      if (frame.shape.names.length) { lint("_ is used in a cell that names its inputs; it is false there, so use an input by its name" + (line ? " (line " + line + ")" : "")); return "false"; }
      return frame.itJS;
    }
    if (name === "left") {
      for (let frameIndex = this.frames.length - 1; frameIndex >= 0; frameIndex--) if (this.frames[frameIndex].owner) { this.frames[frameIndex].shape.usesLeft = true; return this.frames[frameIndex].leftJS; }
      return "logMiss('left is only used inside a field of a cell', " + (line || 0) + ")";
    }
    const entry = this.lookup(name);
    if (entry) return this.referenceCode(entry);
    if (this.globals.has(name)) return this.globalCode(name);
    // suggest the nearest name in scope, or a built-in, for a likely typo: worked out only if the word is ever reached
    // (a program can name many words its host gives later; working out every suggestion up front cost seconds)
    const scopes = this.frames.map(frame => frame.names), extra = (this.hintNames || []).map(list => list.slice()), globals = this.globals;
    const k = this.hints.length;
    this.hints.push(() => { const seen = new Set(globals); for (const names of scopes) for (const key of names.keys()) seen.add(key); for (const list of extra) for (const key of list) seen.add(key); return nearest(name, seen); });
    return "unknownWord(" + JSON.stringify(name) + "," + (line || 0) + ",HINTS[" + k + "])";
  }

  // answerUnused: the chain is a line of a cell whose answer nobody reads, so an each at its end needn't build a list
  genChain(chain, tail, answerUnused) {
    const terms = chain.terms;
    if (!terms.length) return "false";
    if (terms.length === 1 && tail && terms[0].type === "group" && terms[0].items.length === 1 && terms[0].items[0].type === "chain") return this.genChain(terms[0].items[0], true);
    // quote [code]: the code itself as a value (decision 102), unless a program names something quote
    const quoting = terms[0].type === "word" && terms[0].value === "quote" && terms.length > 1 && !this.lookup("quote");
    // cond [test, answer, ...] written out: only the tests up to the first true one, and its answer, are worked out
    // (decision 119), so an answer can call its own cell again, and the sounds of the answers not chosen don't happen
    const lazyCond = terms[0].type === "word" && terms[0].value === "cond" && terms.length > 1 && terms[1].type === "cell" && !terms[1].names.length
      && terms[1].items.length > 0 && terms[1].items.every(item => item.type === "chain") && !this.lookup("cond");
    // a cell's call to itself in tail position, with one value per input: its inputs are set again and its loop goes round
    const loop = fastPathsOn && tail && terms.length === 2 && terms[0].type === "word" && this.frames[this.frames.length - 1].loop;
    if (loop && terms[1].type === "cell" && isSimpleList(terms[1]) && terms[1].items.length === loop.inputs.length && (this.lookup(terms[0].value) || {}).ast === loop.cell) {
      loop.used = true;
      return "(" + terms[1].items.map((item, k) => loop.inputs[k] + "=" + this.genChain(item)).join(",") + ",LOOP)";
    }
    let code = quoting ? this.quotedConstant(terms[1]) : lazyCond ? this.condCode(terms[1].items, tail && terms.length === 2) : this.genTerm(terms[0], true), run = null;
    for (let i = quoting || lazyCond ? 2 : 1; i < terms.length; i++) {
      // a library may make a run of steps (collect, keep, fold...) into one loop, tried first (loop fusion, decision 95):
      // the steps are written as usual on a temporary, and the library wraps them when the run ends
      if (run && i === run.end) { code = LIBRARIES.fuse.wrap(this, run, code); run = null; }
      if (!run && LIBRARIES.fuse && (run = LIBRARIES.fuse.find(terms, i))) { run.source = code; run.temp = this.newTemp(); code = run.temp; }
      if (LIBRARIES.note) LIBRARIES.note(this, terms, i);
      const term = terms[i], isLast = i === terms.length - 1;
      // ... quote [code] sends the code as a value, as in eval quote [1 + 2]
      if (term.type === "word" && term.value === "quote" && i + 1 < terms.length && !this.lookup("quote")) { code = (tail && i + 1 === terms.length - 1 ? "tailSend(" : "send(") + code + "," + this.quotedConstant(terms[++i]) + ")"; continue; }
      if (term.type === "word" && (term.value === "!" || term.value === "true" || term.value === "false")) { code = "send(" + code + "," + (term.value === "!" ? "BANG" : term.value) + ")"; continue; }
      if (term.type === "word") {
        const word = term.value;
        // xs each [...] as a line whose answer nobody reads (a drawing loop): the same runs, with no list built (decision 149)
        if (word === "each" && answerUnused && i === terms.length - 2 && !this.lookup("each")) {
          if (run) run.answerUnused = true;
          code = "eachForEffect(" + code + "," + this.genTerm(terms[++i], false) + "," + (term.line || 0) + ")";
          continue;
        }
        // an operator that ends a line has nothing on its right: it gives the left side's method, waiting, which is seldom meant
        if ((FUSED_OPERATORS.has(word) || LAZY_OPERATORS.has(word)) && isLast && word !== "with" && word !== ".." && !this.lookup(word))
          lint("line " + (term.line || 0) + ": " + word + " ends the line with nothing on its right; put the value it works with after it, on the same line");
        if (FUSED_OPERATORS.has(word) && i + 1 < terms.length && !this.lookup(word)) {
          const nextTerm = terms[++i];
          // x with [a : ..., b : ...]: fields worked out now and laid over x, with no cell built (merge forces them anyway)
          if ((word === "with" || word === "..") && nextTerm.type === "cell" && isFieldsOnly(nextTerm)) {
            code = "withFields(" + code + ",[" + nextTerm.items.map(x => JSON.stringify(x.name)).join(",") + "],[" + nextTerm.items.map(x => this.genChain(x.value)).join(",") + "]," + this.inlineCache() + ")";
            continue;
          }
          const quotesRight = nextTerm.type === "word" && nextTerm.value === "quote" && i + 1 < terms.length && !this.lookup("quote");
          code = OPERATOR_FUNCTION[word] + "(" + code + "," + (quotesRight ? this.quotedConstant(terms[++i]) : this.genTerm(nextTerm, false)) + ")"; continue;
        }
        if (LAZY_OPERATORS.has(word) && i + 1 < terms.length && !this.lookup(word)) {
          // only else gives its right side back as it is; and/or check theirs is true or false, so it can't be a tail call
          const rightCode = this.genArg(terms[++i], word === "else" && tail && i + 1 >= terms.length), leftTemp = this.newTemp();
          if (word === "else") code = "((" + leftTemp + "=" + code + ")!==false?" + leftTemp + ":" + rightCode + ")";
          else if (word === "and") code = "((" + leftTemp + "=" + code + ")===true?requireBool(" + rightCode + ",'and'):" + leftTemp + "===false?false:notUnderstood(" + leftTemp + ",'and'))";
          else code = "((" + leftTemp + "=" + code + ")===false?requireBool(" + rightCode + ",'or'):" + leftTemp + "===true?true:notUnderstood(" + leftTemp + ",'or'))";
          continue;
        }
        const found = this.lookup(word);
        const lexical = found ? "()=>" + this.referenceCode(found) : (this.globals.has(word) ? "()=>" + this.globalCode(word) : "null");
        // on the shelf, off unless asked for (directCalls, or SPROUT3_INLINE=1; decision 61): f x, where f names a cell
        // literal of one input and no fields, and x isn't a method of cells, gives f x without asking f for a field named x
        const head = directCallsOn && fastPathsOn && i === 1 && terms[0].type === "word" && this.lookup(terms[0].value);
        if (head && head.ast && head.ast.names.length === 1 && !head.ast.items.some(item => item.type === "bind") && lexical !== "null" && !(word in CELL_METHODS)) {
          code = (tail && isLast && !run ? "tailSend(" : "send(") + code + "," + lexical.slice(4) + ")"; continue;
        }
        // a field read right before else is allowed to miss: else is the program saying so, so the miss isn't logged (decision 83)
        const quiet = terms[i + 1] && terms[i + 1].type === "word" && terms[i + 1].value === "else" && terms[i + 2] && !this.lookup("else");
        // flags: 1, a miss is quiet (else follows); 2, the name in scope is a global, not one the program binds, so a field
        // of the same name wins without a lint (library modules have words like format and noise; decision 73, refined by 106)
        // ... and a word read straight from a global named in place (a library module: piles draw, vec size) can't mean the
        // program's own name of the same spelling, so it doesn't lint either (decision 119)
        const fromGlobal = i === 1 && terms[0].type === "word" && !this.lookup(terms[0].value) && this.globals.has(terms[0].value);
        // 4: the word ends a chain in tail position, so a cell it is given to (f n, where n is a name) is called by the
        // loop above, as f (n) or f [n] are, and a loop written that way runs in flat stack
        const flags = (quiet ? 1 : 0) | ((!found && lexical !== "null") || fromGlobal || (found && found.quietClash) ? 2 : 0) | (tail && isLast && !run && lexical !== "null" ? 4 : 0);
        code = "sendWordCached(" + code + "," + JSON.stringify(word) + "," + lexical + "," + (term.line || 0) + "," + this.inlineCache() + (flags ? "," + flags : "") + ")";
      } else if (term.type === "cell" && !term.names.length && (i === 1 ? this.certainlyNotBool(terms[0]) : this.methodTakingOne(terms[i - 1]))) {
        code = (tail && isLast ? "tailSend(" : "send(") + code + "," + this.genCell(term) + ")";
      } else if (term.type === "cell" && !term.names.length) {
        // a boolean given a cell runs it (decision 62): the body is inlined; any other value is sent the cell
        const elseFollows = terms[i + 1] && terms[i + 1].type === "word" && terms[i + 1].value === "else" && terms[i + 2] && !this.lookup("else");
        const thenCode = this.genInlineExpr(term, tail && isLast && !elseFollows);
        const sendCall = tail && isLast && !elseFollows ? "tailSend(" : "send(";
        if (!thenCode) { code = sendCall + code + "," + this.genCell(term) + ")"; continue; }
        const leftTemp = this.newTemp(), resultTemp = this.newTemp(), cellCode = this.genCell(term);
        const following = terms[i + 1], afterElse = terms[i + 2];
        if (following && following.type === "word" && following.value === "else" && afterElse && !this.lookup("else")) {
          // test [a] else b: b runs when the test is false, or when a gives false (decision 62)
          i += 2;
          // decision 74: else is a library cell, so it can't tell "the test was false" from "the branch gave false".
          // A branch whose answer is true or false is named, unless the else gives false too, when it makes no difference.
          const lastItem = term.items[term.items.length - 1];
          const elseFalse = (afterElse.type === "word" && afterElse.value === "false") || (afterElse.type === "cell" && afterElse.items.length === 1 && givesBool(afterElse.items[0]) === "false");
          const branchGives = lastItem && lastItem.type === "chain" ? givesBool(lastItem) : null;
          // a host word (circle, beep...) gives false too, so a branch that ends with one also runs the else
          const hostWord = lastItem && lastItem.type === "chain" && lastItem.terms[0] && lastItem.terms[0].type === "word" && !this.lookup(lastItem.terms[0].value) ? GLOBALS[lastItem.terms[0].value] : null;
          if (hostWord instanceof Native && hostWord.effect && hostWord.name !== "print" && !elseFalse) lint("line " + (following.line || 0) + ": this branch ends with " + hostWord.name + ", which gives false, so the else runs too (decision 74). To draw one or the other, use cond, or put the else first");
          if (branchGives === "false") lint("a branch that gives false before else: the else runs too (line " + (following.line || 0) + ")");
          else if (branchGives && !elseFalse) lint("line " + (following.line || 0) + ": this branch gives true or false, and when it gives false the else runs too (decision 74). To keep a false answer, use cond [test, answer, any, other]");
          const rightCode = this.genArg(afterElse, tail && i + 1 >= terms.length);
          code = "(((" + leftTemp + "=" + code + ")===true?(" + resultTemp + "=" + thenCode + "):" + leftTemp + "===false?(" + resultTemp + "=false):(" + resultTemp + "=send(" + leftTemp + "," + cellCode + ")))!==false?" + resultTemp + ":" + rightCode + ")";
        } else code = "((" + leftTemp + "=" + code + ")===true?" + thenCode + ":" + leftTemp + "===false?false:" + sendCall + leftTemp + "," + cellCode + "))";
      } else code = (tail && isLast ? "tailSend(" : "send(") + code + "," + this.genTerm(term, false) + ")";
    }
    if (run) code = LIBRARIES.fuse.wrap(this, run, code);
    return code;
  }
  // the right side of else/and/or: a cell literal there is run (inlined), anything else is its value
  genArg(term, tail) {
    if (term.type === "cell" && !term.names.length) { const inlined = this.genInlineExpr(term, tail); return inlined || "runCell(" + this.genCell(term) + ")"; }
    if (tail && term.type === "group" && term.items.length === 1 && term.items[0].type === "chain") return this.genChain(term.items[0], true);
    return this.genTerm(term, false);
  }
  genTerm(term) {
    switch (term.type) {
      case "num": return String(term.value);
      case "str": return JSON.stringify(term.value);
      case "tmpl": return "joinText(" + term.parts.map(part => typeof part === "string" ? JSON.stringify(part) : this.genChain(part.ast)).join(",") + ")";
      case "word": return term.value === "!" ? "BANG" : term.value === "true" ? "true" : term.value === "false" ? "false" : this.nameCode(term.value, term.line);
      case "group": return this.genGroup(term.items);
      case "cell": return this.genCell(term);
      case "chain": return this.genChain(term);
      case "literal": return this.literalConstant(term);
    }
    throw new Error("term " + term.type);
  }
  genGroup(items) {
    if (items.length === 1 && items[0].type === "chain") return "(" + this.genChain(items[0]) + ")";
    // a group of several steps: worked out now, in order; its names are local to it (decision 8)
    const frame = this.frames[this.frames.length - 1];
    const saved = new Map(frame.names), parts = [];
    this.tempScopes.push([]);
    items.forEach((item, index) => {
      const last = index === items.length - 1;
      if (item.type === "bind") { const js = jsName(item.name); const valueCode = this.genChain(item.value); frame.names.set(item.name, { type: "js", js, value: item.value }); if (item.pattern) this.bindPattern(frame.names, item.pattern, js); parts.push("const " + js + "=" + valueCode + ";"); if (last) parts.push("return " + js + ";"); }
      else parts.push((last ? "return " : "") + this.genChain(item, false, !last) + ";");
    });
    frame.names = saved;
    const temps = this.tempScopes.pop(); if (temps.length) parts.unshift("let " + temps.join(",") + ";");
    return "(()=>{" + parts.join("") + "})()";
  }
  // straight-line code for running a cell: every item in order, giving the last part (or false)
  genRunBody(cell, frame, shapeNumber, tail) {
    const out = []; let lastPartCode = null;
    cell.items.forEach((item, i) => {
      const last = i === cell.items.length - 1;
      if (item.type === "bind") {
        const js = jsName(item.name), isCell = item.value.terms.length === 1 && item.value.terms[0].type === "cell";
        const ast = isCell ? item.value.terms[0] : null;
        if (isCell && mentions(ast, new Set([item.name]))) ast.selfReferencing = true;
        if (isCell) frame.names.set(item.name, { type: "js", js, cell: true, ast, value: item.value }); // a cell can use its own name (decision 25)
        const valueCode = isCell ? this.genCell(item.value.terms[0], true) : this.genChain(item.value);
        frame.names.set(item.name, { type: "js", js, cell: isCell, ast, value: item.value });
        if (item.pattern) this.bindPattern(frame.names, item.pattern, js);
        out.push("const " + js + "=" + valueCode + ";");
        if (last) out.push("return " + (lastPartCode || "false") + ";");
      } else {
        // a line's answer is read only when it is the last line, or the last part before the bindings that end the cell
        const answerUnused = cell.items.slice(i + 1).some(later => later.type !== "bind");
        const valueCode = this.genChain(item, last && tail, answerUnused);
        if (last) out.push("return " + valueCode + ";");
        else { const js = "p" + shapeNumber + "_" + i; out.push("const " + js + "=" + valueCode + ";"); lastPartCode = js; }
      }
    });
    if (!cell.items.length) out.push("return false;");
    return out.join("");
  }
  // a branch body inlined where it is run, as an expression: possible when it takes no input
  genInlineExpr(cell, tail) {
    const activationName = "i" + (uniqueNumber++);
    const shape = { names: [], usesIt: false, usesLeft: false };
    const frame = { names: new Map(), activation: activationName, itJS: "false", leftJS: "undefined", shape: shape, owner: false, captured: new Map(), loop: tail ? this.frames[this.frames.length - 1].loop : null };
    this.frames.push(frame);
    const made = this.withTemps(() => this.genRunBody(cell, frame, activationName, tail));
    this.frames.pop();
    if (shape.usesIt) return null;
    const single = /^return ([^;]*);$/.exec(made.body);
    if (single && !made.decl && !/[{}]/.test(single[1])) return "(" + single[1] + ")";
    return "(()=>{" + made.decl + made.body + "})()";
  }

  genCell(cell, ownerOfLeft) {
    // a cell that names itself is always lazy, so it can hold itself (a grammar rule like digits : [digit, maybe digits])
    if (!cell.selfReferencing && isFieldsOnly(cell) && cell.items.every(input => isSimpleValue(input.value))) {
      // the fields can't use each other as values here, but they are still the likeliest names a typo meant
      this.hintNames = (this.hintNames || []).concat([cell.items.map(input => input.name)]);
      // a word sent to a value that lacks that field falls back to the name in scope (sendWord), so `fixed b` after
      // `b : ...` in the same cell gives b: each earlier field is held in a temporary for the later ones (decision 155).
      // Only a record that sends an earlier field's name gets them, so every other record compiles as before.
      const sentEarlier = cell.items.some((input, k) => mentionsAsMessage(input.value, new Set(cell.items.slice(0, k).map(x => x.name))));
      let vals;
      if (sentEarlier) {
        const frame = { names: new Map(), captured: new Map(), shape: { names: [] }, owner: false }, temps = cell.items.map(() => this.newTemp());
        this.frames.push(frame);
        vals = cell.items.map((input, k) => { const code = temps[k] + "=" + this.genChain(input.value); frame.names.set(input.name, { type: "js", js: temps[k], quietClash: true }); return code; });
        this.frames.pop();
        this.hintNames.pop();
        return "(" + vals.join(",") + ",makeRecord(" + this.shapeConstant(cell.items.map(input => input.name)) + ",[" + temps.join(",") + "]))";
      }
      vals = cell.items.map(input => this.genChain(input.value));
      this.hintNames.pop();
      return "makeRecord(" + this.shapeConstant(cell.items.map(input => input.name)) + ",[" + vals.join(",") + "])";
    }
    if (!cell.selfReferencing && isSimpleList(cell) && cell.items.length > 1)
      return "makeList([" + cell.items.map(input => this.genChain(input)).join(",") + "])";
    const shapeNumber = this.shapes.length;
    const shape = { id: shapeNumber, names: cell.names.map(input => input.name), fieldIndex: Object.create(null), partIndex: [], usesIt: false, usesLeft: false, itemCount: cell.items.length };
    // the cell's source as a key, worked out the first time it is asked for (comparing two cells' code, showing it):
    // made for every cell up front, it serialized each nested cell again inside every cell around it
    let srcKey; Object.defineProperty(shape, "src", { get: () => srcKey === undefined ? (srcKey = sourceKey(cell)) : srcKey, enumerable: true });
    this.shapes.push(shape);
    // a name holds one value for good (decision 13): the second one is named, with where the first one is
    const seenNames = new Map();
    cell.items.forEach((item, i) => { if (item.type === "bind") { if (seenNames.has(item.name)) throw new SproutError("\"" + item.name + "\" is bound twice in one cell" + (seenNames.get(item.name) ? ", first on line " + seenNames.get(item.name) : "") + ": a name holds one value for good, so give the new value a name of its own", item.line); seenNames.set(item.name, item.line); if (!item.pattern) shape.fieldIndex[item.name] = i; } else shape.partIndex.push(i); });
    for (const input of cell.names) if (input.name === "left") lint("an input named left can't be read by that name, since left means the receiver of a method (decision 52); choose another name");
    const defaultMakers = cell.names.map(input => input.defaultValue ? this.arrowCode("", () => this.genTerm(input.defaultValue, false)) : "null");
    const activation = "a" + shapeNumber;
    // run: inputs arrive as plain arguments (left, it, then each name)
    const paramNames = cell.names.map((input, position) => activation + "_" + position);
    // a cell of several inputs that may loop (see genChain): not one that reads left or unpacks an input
    const loop = cell.names.length > 1 && !cell.names.some(input => input.pattern) && !mentions(cell, new Set(["left"])) ? { cell, inputs: paramNames.map(name => "n" + name), used: false } : null;
    const runFrame = { names: new Map(), activation, itJS: activation + "_it", leftJS: activation + "_L", shape: shape, owner: !!ownerOfLeft, captured: new Map(), loop };
    cell.names.forEach((input, position) => { runFrame.names.set(input.name, { type: "js", js: paramNames[position] }); if (input.pattern) this.bindPattern(runFrame.names, input.pattern, paramNames[position]); });
    // A cell that takes no input and is mostly names (the program itself, a module of cells) is run by working out
    // its slots in order, the same steps in the same order: its code is written once, not once to run and again to
    // read, which halved the code for every program and quartered it for a module inside one
    // So is a cell of parts only whose last part is one plain term (a value, a name, a cell), which can't be a call in tail position
    const last = cell.items[cell.items.length - 1];
    const runFromSlots = !cell.names.length && cell.items.length > 0 && !usesOwnInput(cell) && (cell.program || cell.items.every(item => item.type === "bind")
      || (fastPathsOn && cell.items.every(item => item.type === "chain") && last.terms.length === 1 && last.terms[0].type !== "group"));
    let runBody = "";
    if (!runFromSlots) {
      this.frames.push(runFrame);
      const runBodyCode = this.withTemps(() => this.genRunBody(cell, runFrame, shapeNumber, true)); runBody = runBodyCode.decl + runBodyCode.body;
      this.frames.pop();
    }
    // slots: one lazy thunk per readable item. Every cell follows one rule (decision 75): its fields can be read.
    // In a cell that takes input, the body (its parts) runs on a send, and a binding that uses the input is a local of that run.
    let slotsJS = "null", captured;
    const takes = shape.names.length > 0 || shape.usesIt;
    let readable = cell.items.map(() => true);
    if (takes) {
      const dependsOnInput = new Set(cell.names.flatMap(input => input.pattern ? patternNames(input.pattern) : [input.name]).concat(["_", "right"]));
      readable = cell.items.map(item => { if (item.type !== "bind") return false; if (mentions(item.value, dependsOnInput)) { dependsOnInput.add(item.name); if (item.pattern) patternNames(item.pattern).forEach(n => dependsOnInput.add(n)); return false; } return true; });
      shape.partIndex = [];
      for (const n in shape.fieldIndex) if (!readable[shape.fieldIndex[n]]) delete shape.fieldIndex[n];
    }
    if (readable.some(input => input)) {
      const frame = { names: new Map(), activation, itJS: activation + ".it", leftJS: activation + ".left", shape: shape, owner: !!ownerOfLeft, captured: new Map() };
      cell.names.forEach((input, position) => { frame.names.set(input.name, { type: "js", js: activation + ".inputs[" + position + "]" }); if (input.pattern) this.bindPattern(frame.names, input.pattern, activation + ".inputs[" + position + "]"); });
      this.frames.push(frame);
      const slotCodes = [];
      cell.items.forEach((item, i) => {
        if (!readable[i]) { slotCodes.push("()=>false"); return; }
        if (item.type === "bind") {
          const isCell = item.value.terms.length === 1 && item.value.terms[0].type === "cell";
          const ast = isCell ? item.value.terms[0] : null;
          if (isCell && mentions(ast, new Set([item.name]))) ast.selfReferencing = true;
          if (isCell) frame.names.set(item.name, { type: "slot", activation, i, cell: true, ast, value: item.value });
          const slotCode = this.arrowCode("", () => isCell ? this.genCell(item.value.terms[0], true) : this.genChain(item.value));
          frame.names.set(item.name, { type: "slot", activation, i, cell: isCell, ast, value: item.value });
          if (item.pattern) this.bindPattern(frame.names, item.pattern, activation + ".get(" + i + ")");
          slotCodes.push(slotCode);
        } else slotCodes.push(this.arrowCode("", () => this.genChain(item)));
      });
      captured = [...frame.captured.values()].map(r => this.referenceCode(r));
      this.frames.pop();
      slotsJS = "(" + activation + ")=>[" + slotCodes.join(",") + "]";
    }
    if (takes || !captured) { const runCaptures = [...runFrame.captured.values()].map(r => this.referenceCode(r)); captured = captured ? [...new Set(captured.concat(runCaptures))] : runCaptures; }
    // a cell that loops runs its body as a step, given fresh inputs each time round (so a cell made in one step keeps its own)
    const runJS = runFromSlots ? "null" : loop && loop.used
      ? "(" + [activation + "_L", activation + "_it"].concat(loop.inputs).join(",") + ")=>{let r;const step=(" + paramNames.join(",") + ")=>{" + runBody + "};while((r=step(" + loop.inputs.join(",") + "))===LOOP);return r;}"
      : "(" + [activation + "_L", activation + "_it"].concat(paramNames).join(",") + ")=>{" + runBody + "}";
    // a library may add a faster way to run this cell, worked out ahead (spork's kernel, decision 91)
    const fasterForm = LIBRARIES.cell ? LIBRARIES.cell(this, cell) : null;
    return "makeCell(SHAPES[" + shapeNumber + "]," + slotsJS + "," + runJS + ",[" + defaultMakers.join(",") + "],()=>[" + captured.join(",") + "]" + (fasterForm ? "," + fasterForm : "") + ")";
  }
}
// does this expression use any of these names?
function mentions(node, names) {
  if (!node || typeof node !== "object") return false;
  if (node.type === "word") return names.has(node.value);
  for (const key in node) { const value = node[key]; if (Array.isArray(value) ? value.some(x => mentions(x, names)) : (value && typeof value === "object" && mentions(value, names))) return true; }
  return false;
}
// does a cell read its own input (_ or right), outside the cells inside it, which have their own?
function usesOwnInput(node) {
  const walk = n => {
    if (!n || typeof n !== "object") return false;
    if (Array.isArray(n)) return n.some(walk);
    if (n.type === "word") return n.value === "_" || n.value === "right";
    if (n.type === "cell" && n !== node) return false;
    for (const key in n) { const value = n[key]; if (value && typeof value === "object" && walk(value)) return true; }
    return false;
  };
  return walk(node);
}
const OPERATOR_FUNCTION = { "+": "ADD", "-": "SUB", "*": "MUL", "/": "DIV", "%": "MOD", "<": "LT", ">": "GT", "<=": "LE", ">=": "GE", "=": "EQ", "!=": "NE", "..": "concat", "with": "withCell", "@": "partAt" };
// a cell literal of fields only, none using a sibling field, _, left or right
// does a chain send one of these names as a message (a word after a value, not right after an operator)?
function mentionsAsMessage(node, names) {
  if (!names.size || !node || typeof node !== "object") return false;
  if (node.type === "chain") return node.terms.some((t, i) => t.type === "word" ? i > 0 && names.has(t.value) && !(node.terms[i - 1].type === "word" && (FUSED_OPERATORS.has(node.terms[i - 1].value) || LAZY_OPERATORS.has(node.terms[i - 1].value))) : mentionsAsMessage(t, names));
  for (const key in node) { const v = node[key]; if (Array.isArray(v) ? v.some(x => mentionsAsMessage(x, names)) : v && typeof v === "object" && mentionsAsMessage(v, names)) return true; }
  return false;
}
function isFieldsOnly(cell) {
  if (cell.names.length || !cell.items.length || !cell.items.every(x => x.type === "bind" && !x.pattern)) return false;
  const names = new Set(cell.items.map(x => x.name)); let ok = names.size === cell.items.length;
  const bad = w => names.has(w) || w === "_" || w === "left" || w === "right";
  const walk = n => {
    if (!ok || !n || typeof n !== "object") return;
    if (n.type === "chain") {
      n.terms.forEach((t, i) => {
        // a word is a value (not a message) first in a chain and right after an operator, so there it may name a sibling
        const isValue = i === 0 || (n.terms[i - 1].type === "word" && (FUSED_OPERATORS.has(n.terms[i - 1].value) || LAZY_OPERATORS.has(n.terms[i - 1].value)));
        if (t.type === "word") { if (isValue && bad(t.value)) ok = false; else if (i > 0 && (t.value === "_" || t.value === "left" || t.value === "right")) ok = false; } else walk(t);
      });
      return;
    }
    if (n.type === "word") { if (bad(n.value)) ok = false; return; }
    for (const key in n) { const v = n[key]; if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === "object") walk(v); }
  };
  cell.items.forEach(x => walk(x.value));
  return ok;
}
// is a chain's answer certainly true or false? "false" when it is the word false itself, "bool" for a test, else null.
// Strictly left to right, so the last step decides: a comparison, and, or, not, or the words true and false.
const TEST_OPERATORS = new Set(["<", ">", "<=", ">=", "=", "!="]);
function givesBool(chain) {
  const terms = chain.terms; if (!terms.length) return null;
  if (terms.length === 1 && terms[0].type === "word" && terms[0].value === "false") return "false";
  let gives = terms[0].type === "word" && terms[0].value === "true" ? "bool" : terms[0].type === "group" && terms[0].items.length === 1 && terms[0].items[0].type === "chain" && givesBool(terms[0].items[0]) ? "bool" : null;
  for (let i = 1; i < terms.length; i++) {
    const term = terms[i];
    if (term.type === "word" && (FUSED_OPERATORS.has(term.value) || term.value === "and" || term.value === "or") && i + 1 < terms.length) { gives = TEST_OPERATORS.has(term.value) || term.value === "and" || term.value === "or" ? "bool" : null; i++; }
    else if (term.type === "word" && term.value === "not") gives = gives ? "bool" : null;
    else gives = null;
  }
  return gives;
}
// a field value simple enough to work out when the cell is made: literals, names, field reads and arithmetic on them
function isSimpleValue(chain) {
  if (chain.type !== "chain" || !chain.terms.length) return false;
  const terms = chain.terms;
  const isSimpleTerm = term => term.type === "num" || term.type === "str" || term.type === "literal" || (term.type === "word" && !["_", "left", "right", "!"].includes(term.value)) ||
    (term.type === "group" && term.items.length === 1 && isSimpleValue(term.items[0])) || (term.type === "cell" && isSimpleList(term));
  if (!isSimpleTerm(terms[0]) || (terms[0].type === "word" && terms[0].value === "yield")) return false;
  for (let i = 1; i < terms.length; i++) {
    const term = terms[i];
    if (term.type === "word" && ["print", "each", "times", "else", "and", "or", "yield"].includes(term.value)) return false;
    if (!isSimpleTerm(term)) return false;
  }
  return true;
}
// [a, b, c] whose parts are all simple: built straight away as a cell of values
function isSimpleList(cell) { return !cell.names.length && cell.items.length > 0 && cell.items.every(item => item.type === "chain" && isSimpleValue(item)); }
const COMPILER_NOTE_KEYS = new Set(["line", "kern", "bindName", "sporkArg", "spkUses", "selfReferencing"]);
// a hidden name's number is left out, so the same code always has the same key
function sourceKey(cell) { return JSON.stringify(cell, (key, value) => COMPILER_NOTE_KEYS.has(key) ? undefined : typeof value === "string" && /^\[unpacked \d+\]$/.test(value) ? "[unpacked]" : value); }

function compile(src, globals) {
  const ast = parse(src);
  const gen = new CodeGen(globals);
  if (LIBRARIES.prescan) LIBRARIES.prescan(gen, ast);
  gen.tempScopes.push([]);
  // a program runs its lines in order, each seeing the names above it, so it never takes the shortcut a record of values does
  const code = gen.genCell({ type: "cell", names: [], items: ast, selfReferencing: true, program: true });
  const topTemps = gen.tempScopes.pop();
  // each body is compiled more than once (to run, and to read fields), so its speedNotes note is kept once
  const seenNotes = new Set(), speedNotes = gen.speedNotes.filter(note => { const key = note.line + " " + note.word + " " + note.fast; if (seenNotes.has(key)) return false; seenNotes.add(key); return true; });
  return { code, shapes: gen.shapes, hints: gen.hints, prologue: (topTemps.length ? "let " + topTemps.join(",") + ";\n" : "") + gen.constants.join("\n"), speedNotes };
}

// ===================================================================== libraries (decision 96)
// The core runs every program on its own. A library can only make it faster or add built-inputs, never change an answer:
//   cell(gen, c)      more ways to run a cell literal, as JS for makeCell's last argument (spork's kernel)
//   fuse.find/wrap    a run of steps in a chain made into one loop, tried before the steps as written
//   note(gen, T, i)   speedNotes notes; prescan(gen, ast) a look over the whole program first
//   spork(xs, f)      run a spork faster, or null; sortNumbers(a) sort a Float64Array
//   runtime           names the generated code may call
//   methods           more prototype methods, by kind: { every, number, text, bool, cell } (the standard words, words.js)
const LIBRARIES = { cell: null, fuse: null, note: null, prescan: null, spork: null, sortNumbers: null };
function install(library) {
  for (const key in library) {
    if (key === "runtime") Object.assign(RUNTIME, library.runtime);
    else if (key === "methods") for (const kind in library.methods) Object.assign(PROTOTYPES[kind], library.methods[kind]);
    else if (key in LIBRARIES) LIBRARIES[key] = library[key];
  }
}

// ===================================================================== runtime
const BANG = { toString: () => "!" };   // "no input" (decisions 58, 69)
const ANY = { toString: () => "any" };
const UNSET = {};
let logMessage = (msg) => { if (typeof console !== "undefined") console.log("sprout: " + msg); };
const lintsShown = new Set();
const missCounts = new Map();
function logMiss(message, line) { const full = message + (line ? " (line " + line + ")" : ""); const times = (missCounts.get(full) || 0) + 1; missCounts.set(full, times); if (times <= 3) logMessage(full + (times === 3 ? " (and more; not shown again)" : "")); return false; }
function unknownWord(name, line, hint) { if (typeof hint === "function") hint = hint(); return logMiss("\"" + name + "\" isn't a word Sprout knows yet" + (hint ? " (did you mean \"" + hint + "\"?)" : wordAdvice(name)), line); }
// words other languages have that Sprout says another way, and how
const FAMILIAR_WORDS = {
  if: "a test runs a cell, as in x > 1 [\"big\"] else [\"small\"]", then: "a test runs a cell, as in x > 1 [\"big\"] else [\"small\"]",
  while: "repeat with range, times or each, as in range 10 each [i | i print]", for: "repeat with range, times or each, as in range 10 each [i | i print]",
  function: "a cell with inputs is a function, as in double : [n | n * 2]", def: "a cell with inputs is a function, as in double : [n | n * 2]", fn: "a cell with inputs is a function, as in double : [n | n * 2]", lambda: "a cell with inputs is a function, as in [n | n * 2]",
  return: "a cell gives its last line, so nothing needs return", let: "name a value with name : value", var: "name a value with name : value", const: "name a value with name : value", set: "name a value with name : value; to change a field, write record with [field : value]",
  null: "false stands for nothing", nil: "false stands for nothing", None: "false stands for nothing", undefined: "false stands for nothing", True: "write true", False: "write false",
  this: "inside a method, left is the value it was sent to", self: "inside a method, left is the value it was sent to", new: "a record is made as it is written, as in [x : 1, y : 2]; for a changed copy, write p with [x : 3]",
  len: "ask the value, as in xs length", map: "ask the list, as in xs each [x | x * 2]", filter: "ask the list, as in xs keep [x | x > 2]", reduce: "ask the list, as in xs fold [0, [total x | total + x]]",
  "&&": "write and", "||": "write or", "==": "write =", "===": "write =", "<>": "write !=", "^": "write pow, as in 2 pow 3", "**": "write pow, as in 2 pow 3",
};
// advice for a word Sprout doesn't know that is nowhere near a name it does: a familiar word, or a number or sum written
// the way another language writes it
function wordAdvice(name) {
  if (Object.prototype.hasOwnProperty.call(FAMILIAR_WORDS, name)) return ": " + FAMILIAR_WORDS[name];
  if (/^-?\.\d+$/.test(name)) return ": write " + name.replace(".", "0.") + " with a 0 before the point";
  if (/^-?\d+(\.\d+)?e-?\d+$/i.test(name) && Number.isFinite(+name)) return ": write the number out, as in " + formatValue(+name);
  if (/^\d{1,3}(_\d{3})+$/.test(name) || /^\d{1,3}(,\d{3})+$/.test(name)) return ": write the number without separators, as in " + name.replace(/[_,]/g, "");
  if (/^-[a-z_][\w-]*$/i.test(name)) return ": to take a value from 0, write " + name.slice(1) + " neg";
  if (/^[a-z][\w-]*\.[a-z][\w-]*$/i.test(name)) return ": a field is read by sending its name, as in " + name.replace(".", " ");
  const sum = /^([\w.]+?)(<=|>=|!=|\.\.|[-+*\/%<>=])([\w.]+)$/.exec(name);
  // (a - between two words is a kebab-case name, so only a - beside a number is taken for a sum)
  if (sum && (sum[2] !== "-" || /^[\d.]+$/.test(sum[1]) || /^[\d.]+$/.test(sum[3]))) return ": put spaces around " + sum[2] + ", as in " + sum[1] + " " + sum[2] + " " + sum[3];
  return "";
}
// the closest name to a likely typo: at most 1 edit for short names, 2 for longer ones; none if it's a tie between several
function nearest(name, names) {
  const limit = name.length <= 4 ? 1 : 2; let best = null, bestD = limit + 1, tie = false;
  for (const candidate of names) {
    if (candidate === name || Math.abs(candidate.length - name.length) > limit) continue;
    const distance = editDistance(name, candidate, limit);
    if (distance < bestD) { best = candidate; bestD = distance; tie = false; } else if (distance === bestD) tie = true;
  }
  return best && !tie ? best : null;
}
function editDistance(a, b, cap) {
  // optimal string alignment: insert, delete, change, or swap two neighbouring letters, each one edit
  const table = [];
  for (let x = 0; x <= a.length; x++) { table.push(new Array(b.length + 1).fill(0)); table[x][0] = x; }
  for (let y = 0; y <= b.length; y++) table[0][y] = y;
  for (let x = 1; x <= a.length; x++) {
    let low = Infinity;
    for (let y = 1; y <= b.length; y++) {
      let cost = Math.min(table[x - 1][y] + 1, table[x][y - 1] + 1, table[x - 1][y - 1] + (a[x - 1] === b[y - 1] ? 0 : 1));
      if (x > 1 && y > 1 && a[x - 1] === b[y - 2] && a[x - 2] === b[y - 1]) cost = Math.min(cost, table[x - 2][y - 2] + 1);
      table[x][y] = cost; if (cost < low) low = cost;
    }
    if (low > cap) return cap + 1;
  }
  return table[a.length][b.length];
}

// Activation: one activation of a cell, holding its inputs and (for reads) its worked-out slots
class Activation {
  constructor(cell, inputs, it, left) { this.cell = cell; this.inputs = inputs; this.it = it; this.left = left; this.cache = null; this.slotMakers = null; }
  get(i) {
    if (this.cache === null) {
      if (!this.cell.slots) return false;
      this.cache = new Array(this.cell.shape.itemCount).fill(UNSET); this.slotMakers = this.cell.slots(this);
    }
    let value = this.cache[i];
    if (value === UNSET) { value = this.slotMakers[i](); this.cache[i] = value; }
    return value;
  }
}

// Cell: from a literal. Fields and parts are read lazily; running is always fresh.
class Cell {
  constructor(shape, slots, run, defaultMakers, captured, fastForms) { this.shape = shape; this.slots = slots; this.runCode = run; this.defaultMakers = defaultMakers; this.captured = captured; this.left = undefined; this._activation = null; this.fastForms = fastForms || null; }
  activation() { return this._activation || (this._activation = new Activation(this, this.defaults(), false, this.left)); }
  defaults() { const makers = this.defaultMakers; if (!makers.length) return EMPTY; const values = new Array(makers.length); for (let j = 0; j < makers.length; j++) values[j] = makers[j] ? makers[j]() : false; return values; }
  field(name) { const i = this.shape.fieldIndex[name]; return i === undefined ? UNSET : this.activation().get(i); }
  fieldNames() { return Object.keys(this.shape.fieldIndex); }
  count() { return this.shape.partIndex.length; }
  part(n) { const i = this.shape.partIndex[n - 1]; return i === undefined ? false : this.activation().get(i); }
  takesInput() { return this.shape.names.length > 0 || this.shape.usesIt; }
  run(arg) { let r = this.runOneStep(arg); while (r instanceof TailCall) r = r.cell.runOneStep(r.argument); return r; }
  // runOneStep: one step; a call in tail position comes back as a TailCall for the loop above (stack stays flat)
  runOneStep(arg) {
    const shape = this.shape, nameCount = shape.names.length, left = this.left;
    if (this.runCode === null) return this.runFromSlots();
    if (arg === BANG || arg === undefined) return nameCount ? this.call(this.defaults()) : this.runCode(left, false);
    if (nameCount === 0) return this.runCode(left, arg);
    if (nameCount === 1) return this.runCode(left, false, arg); // one name takes the whole value (decision 19)
    // several names: a plain list with one part per name is the inputs as they are (a loop's step, sq [n - 1, t])
    if (arg instanceof ValueCell && arg.constructor === ValueCell && arg.fieldShape === NO_FIELDS && arg.parts.length === nameCount) return this.call(arg.parts);
    // otherwise unpack the argument cell by position, then by name (decision 15)
    const inputs = this.defaults();
    if (isCell(arg)) {
      const partCount = arg.count();
      if (partCount > nameCount) lint("more values than names: " + partCount + " given to a cell that takes " + nameCount + " (" + shape.names.filter(n => !isHidden(n)).join(" ") + "), so the rest are left out");
      for (let j = 0; j < nameCount && j < partCount; j++) inputs[j] = arg.part(j + 1);
      if (arg.fieldNames().length) for (let j = 0; j < nameCount; j++) { const value = arg.field(shape.names[j]); if (value !== UNSET) inputs[j] = value; }
      for (let j = partCount; j < nameCount; j++) if (!this.defaultMakers[j] && arg.field(shape.names[j]) === UNSET) lint("\"" + shape.names[j] + "\" was not given, so it is false");
    } else inputs[0] = arg;
    return this.call(inputs);
  }
  // a cell compiled without a run of its own (see genCell): a fresh activation works out every item in order, and the
  // answer is the last part, as a run gives
  runFromSlots() {
    const activation = new Activation(this, EMPTY, false, this.left), shape = this.shape, parts = shape.partIndex;
    for (let i = 0; i < shape.itemCount; i++) activation.get(i);
    return parts.length ? activation.get(parts[parts.length - 1]) : false;
  }
  call(inputs) {
    const left = this.left;
    switch (inputs.length) {
      case 1: return this.runCode(left, false, inputs[0]);
      case 2: return this.runCode(left, false, inputs[0], inputs[1]);
      case 3: return this.runCode(left, false, inputs[0], inputs[1], inputs[2]);
      case 4: return this.runCode(left, false, inputs[0], inputs[1], inputs[2], inputs[3]);
      default: return this.runCode(left, false, ...inputs);
    }
  }
  bindLeft(receiver) { const bound = new Cell(this.shape, this.slots, this.runCode, this.defaultMakers, this.captured, this.fastForms); bound.left = receiver; return bound; }
}
const EMPTY = [];
function lint(msg) { if (!lintsShown.has(msg)) { lintsShown.add(msg); logMessage("lint: " + msg); } }

// FieldShape: the field names of a kind of record, shared by every record with the same names (like a JS hidden class)
class FieldShape {
  constructor(keys) { this.keys = keys; this.extensions = new Map(); this.byKey = null; }
  // a scan for a few keys; past 8, a Map made the first time it is asked (a 1,000-key lookup was 25 times slower)
  index(key) {
    const keys = this.keys;
    if (keys.length > 8) { if (!this.byKey) this.byKey = new Map(keys.map((k, i) => [k, i])); const i = this.byKey.get(key); return i === undefined ? -1 : i; }
    for (let i = 0; i < keys.length; i++) if (keys[i] === key) return i; return -1;
  }
  add(key) { let extended = this.extensions.get(key); if (!extended) { extended = new FieldShape(this.keys.concat([key])); this.extensions.set(key, extended); } return extended; }
}
const NO_FIELDS = new FieldShape([]);
const shapeCache = new Map();
function shapeFor(keys) { const cacheKey = keys.join("\u0000"); let shape = shapeCache.get(cacheKey); if (!shape) { shape = NO_FIELDS; for (const key of keys) shape = shape.index(key) >= 0 ? shape : shape.add(key); shapeCache.set(cacheKey, shape); } return shape; }

// ValueCell: a cell of worked-out values, made by with, .., collect, keep and range
class ValueCell {
  // parts: JS array (0-based); fieldShape: field shape; fieldValues: field values in shape order
  constructor(parts, fieldShape, fieldValues) { this.parts = parts; this.fieldShape = fieldShape || NO_FIELDS; this.fieldValues = fieldValues || EMPTY; }
  field(name) { const i = this.fieldShape.index(name); return i < 0 ? UNSET : this.fieldValues[i]; }
  fieldNames() { return this.fieldShape.keys; }
  get fields() { if (!this.fieldShape.keys.length) return null; const m = new Map(); this.fieldShape.keys.forEach((k, i) => m.set(k, this.fieldValues[i])); return m; }
  count() { return this.parts.length; }
  part(n) { const v = this.parts[n - 1]; return v === undefined ? false : v; }
  takesInput() { return false; }
  run() { return this.parts.length ? this.parts[this.parts.length - 1] : false; }
}
// a cell of values from a JS array of parts and a Map of fields
function valueCellOf(parts, fields) { return fields && fields.size ? new ValueCell(parts, shapeFor([...fields.keys()]), [...fields.values()]) : new ValueCell(parts, NO_FIELDS, EMPTY); }
// RangeCell: range n, the cell [1, 2, ..., n]. Part i is i, so loops never need to build the list.
class RangeCell extends ValueCell {
  constructor(size) { super(null, NO_FIELDS, EMPTY); this.size = size; this._parts = null; }
  get parts() { if (!this._parts) { const o = new Array(this.size); for (let i = 0; i < this.size; i++) o[i] = i + 1; this._parts = o; } return this._parts; }
  set parts(v) {}
  count() { return this.size; }
  part(i) { return i >= 1 && i <= this.size ? i : false; }
  run() { return this.size ? this.size : false; }
}
function makeRecord(fieldShape, vals) { return new ValueCell(EMPTY, fieldShape, vals); }
function makeList(parts) { return new ValueCell(parts, NO_FIELDS, EMPTY); }
function makeCell(shape, slots, run, defaultMakers, captured, fastForms) { return new Cell(shape, slots, run, defaultMakers, captured, fastForms); }

// ColumnCell: a list of records that share one shape and hold only numbers, stored as one number array per field (decision 82).
// To a program it is the same list: parts, @, length, = and str all see ordinary records, made when first asked for.
class ColumnCell extends ValueCell {
  constructor(recordShape, columns, size) { super(null, NO_FIELDS, EMPTY); this.recordShape = recordShape; this.columns = columns; this.size = size; this._parts = null; }
  get parts() { if (!this._parts) { const o = new Array(this.size); for (let i = 0; i < this.size; i++) o[i] = this.row(i); this._parts = o; } return this._parts; }
  set parts(v) {}
  row(i) { const columns = this.columns, fieldCount = columns.length, fieldValues = new Array(fieldCount); for (let j = 0; j < fieldCount; j++) fieldValues[j] = columns[j][i]; return new ValueCell(EMPTY, this.recordShape, fieldValues); }
  count() { return this.size; }
  part(k) { if (!Number.isInteger(k) || k < 1 || k > this.size) return false; return this._parts ? this._parts[k - 1] : this.row(k - 1); }
  run() { return this.size ? this.part(this.size) : false; }
}
// NumberList: a list of numbers kept in one Float64Array, made by spork and sort. To a program it is the same list.
class NumberList extends ValueCell {
  constructor(numbers) { super(null, NO_FIELDS, EMPTY); this.numbers = numbers; this._parts = null; }
  get parts() { if (!this._parts) this._parts = Array.from(this.numbers); return this._parts; }
  set parts(v) {}
  count() { return this.numbers.length; }
  part(k) { return Number.isInteger(k) && k >= 1 && k <= this.numbers.length ? this.numbers[k - 1] : false; }
  run() { return this.numbers.length ? this.numbers[this.numbers.length - 1] : false; }
}
let COLUMN_MIN_LENGTH = 32, fastPathsOn = true, directCallsOn = typeof process !== "undefined" && !!(process.env || {}).SPROUT3_INLINE;
const COLUMNS_CACHE = new WeakMap();
// the columns for a list, if it is one: a list already in columns, or 32 or more records of one shape holding only numbers
function asColumns(list) {
  if (list instanceof ColumnCell) return list;
  if (!(list instanceof ValueCell) || list instanceof RangeCell || list.fieldShape !== NO_FIELDS) return null;
  const items = list.parts; if (items.length < COLUMN_MIN_LENGTH) return null;
  let columns = COLUMNS_CACHE.get(list); if (columns !== undefined) return columns;
  columns = rowsToColumns(items, null); COLUMNS_CACHE.set(list, columns); return columns;
}
function rowsToColumns(rows, recordShape) {
  const count = rows.length; if (!count) return null;
  const firstRow = rows[0]; if (!(firstRow instanceof ValueCell)) return null;
  recordShape = recordShape || firstRow.fieldShape; const fieldCount = recordShape.keys.length; if (!fieldCount) return null;
  const columns = new Array(fieldCount); for (let j = 0; j < fieldCount; j++) columns[j] = new Float64Array(count);
  for (let i = 0; i < count; i++) {
    const row = rows[i]; if (!(row instanceof ValueCell) || row.fieldShape !== recordShape || row.parts.length) return null;
    const fieldValues = row.fieldValues; for (let j = 0; j < fieldCount; j++) { const value = fieldValues[j]; if (typeof value !== "number") return null; columns[j][i] = value; }
  }
  return new ColumnCell(recordShape, columns, count);
}
// a .. b where either side is in columns: the result stays in columns when both sides hold records of the same shape
function mergeColumns(left, right) {
  const asColumnsOf = (list, recordShape) => {
    if (list instanceof ColumnCell) return list.recordShape === recordShape ? list : null;
    if (!isCell(list) || list instanceof RangeCell || list.fieldNames().length) return null;
    if (list.count() === 0) return NO_COLUMNS;
    return rowsToColumns(partsOf(list), recordShape);
  };
  const recordShape = (left instanceof ColumnCell ? left : right).recordShape;
  const leftColumns = asColumnsOf(left, recordShape); if (!leftColumns) return null;
  const rightColumns = asColumnsOf(right, recordShape); if (!rightColumns) return null;
  if (rightColumns === NO_COLUMNS) return leftColumns === NO_COLUMNS ? null : leftColumns;
  if (leftColumns === NO_COLUMNS) return rightColumns;
  const leftCount = leftColumns.size, rightCount = rightColumns.size, fieldCount = leftColumns.columns.length, columns = new Array(fieldCount);
  for (let j = 0; j < fieldCount; j++) { const merged = new Float64Array(leftCount + rightCount); merged.set(leftColumns.columns[j], 0); merged.set(rightColumns.columns[j], leftCount); columns[j] = merged; }
  return new ColumnCell(recordShape, columns, leftCount + rightCount);
}
const NO_COLUMNS = {};
const isCell = v => v instanceof Cell || v instanceof ValueCell;
function partsOf(cell) { if (cell instanceof ValueCell) return cell.parts; const count = cell.count(), parts = new Array(count); for (let i = 0; i < count; i++) parts[i] = cell.part(i + 1); return parts; }
function fieldsOf(cell) { if (cell instanceof ValueCell) return cell.fields || new Map(); const fields = new Map(); for (const key of cell.fieldNames()) fields.set(key, cell.field(key)); return fields; }

// Native: a cell written in JavaScript (host words, range, rand...). fn takes the one argument.
class Native { constructor(name, fn, effect) { this.name = name; this.fn = fn; this.effect = !!effect; } }
// WaitingMethod: a prototype method that has its left side and waits for its right side
class WaitingMethod { constructor(fn, left) { this.fn = fn; this.left = left; } }
const LOOP = {}; // a step's answer when its cell goes round again
class TailCall { constructor(cell, argument) { this.cell = cell; this.argument = argument; } }
function finishTailCalls(result) { while (result instanceof TailCall) result = result.cell.runOneStep(result.argument); return result; }
// tailSend: a send in tail position. A cell is not called here; its caller's loop calls it.
function tailSend(receiver, argument) { if (receiver instanceof Cell && !(typeof argument === "string" && receiver.shape.fieldIndex[argument] !== undefined)) return new TailCall(receiver, argument); return send(receiver, argument); }

// ---- reading a field (decisions 2, 38, 52)
function readField(receiver, value) {
  if (value instanceof Cell && value.shape.usesLeft) { const bound = value.bindLeft(receiver); return bound.takesInput() ? bound : bound.run(BANG); }
  return value;
}
// sendWord: send a word. Fields first (with prototype methods), then a name in scope as the argument.
// sendWordCached: sendWord with an inline cache. A record read at this spot usually has the same shape every time.
function sendWordCached(receiver, word, lexical, line, cache, flags) {
  if (receiver instanceof ValueCell) {
    const fieldShape = receiver.fieldShape;
    if (fieldShape === cache.shape) { const value = receiver.fieldValues[cache.index]; return value instanceof Cell && value.shape.usesLeft ? readField(receiver, value) : value; }
    const index = fieldShape.index(word);
    if (index >= 0) {
      if (lexical && !(flags & 2)) lintFieldNameClash(word, line);
      cache.shape = fieldShape; cache.index = index;
      const value = receiver.fieldValues[index]; return value instanceof Cell && value.shape.usesLeft ? readField(receiver, value) : value;
    }
  }
  return sendWord(receiver, word, lexical, line, flags);
}
// decision 73: a word that is both a field of the receiver and a name in scope reads the field, loudly
function lintFieldNameClash(word, line) { lint("\"" + word + "\" is both a field here and a name in scope; the field wins" + (line ? " (line " + line + ")" : "")); }
function sendWord(receiver, word, lexical, line, flags) {
  if (receiver instanceof Cell || receiver instanceof ValueCell) {
    const value = receiver.field(word);
    if (value !== UNSET) { if (lexical && !(flags & 2)) lintFieldNameClash(word, line); return readField(receiver, value); }
  }
  const method = methodsOf(receiver)[word];
  if (method !== undefined) return method.takesArgument ? new WaitingMethod(method.run, receiver) : method.run(receiver);
  if (lexical) {
    const value = lexical();
    if (receiver instanceof Cell || receiver instanceof ValueCell || receiver instanceof WaitingMethod || receiver instanceof Native || typeof receiver === "boolean") return flags & 4 ? tailSend(receiver, value) : send(receiver, value);
    // a number, text or a library's value can't be sent a value, so the name after it was meant to be called with it
    if (flags & 1) return false;
    const calls = value instanceof Cell && value.takesInput() ? (value.shape.names.length === 1 ? word + " " + describe(receiver) : word + " [" + describe(receiver) + ", ...]") : value instanceof Native ? word + " [" + describe(receiver) + ", ...]" : null;
    return logMiss(describe(receiver) + " doesn't know " + word + (calls ? ": " + word + " is a cell, so give it the value, as in " + calls : ""), line);
  }
  if (flags & 1) return false;
  // a field that isn't there: suggest the nearest field this cell does have
  // (or, for a word another language uses, the one this value knows)
  const hint = ((receiver instanceof Cell || receiver instanceof ValueCell) ? nearest(word, receiver.fieldNames()) : null) || familiarMethod(receiver, word);
  return logMiss(describe(receiver) + " doesn't know " + word + (hint ? " (did you mean " + hint + "?)" : ""), line);
}
// methods other languages name differently: each is offered only when the value knows the Sprout word
const FAMILIAR_METHODS = { max: "largest", min: "smallest", map: "each", filter: "keep", select: "keep", where: "keep", reduce: "fold", inject: "fold", len: "length", size: "length",
  contains: "has", includes: "has", "index": "index-of", indexOf: "index-of", substring: "slice", substr: "slice", toUpperCase: "upper", uppercase: "upper",
  toLowerCase: "lower", lowercase: "lower", strip: "trim", average: "mean", avg: "mean", head: "first", tail: "rest", foreach: "each", forEach: "each", toString: "str", tostring: "str", string: "str",
  int: "floor", truncate: "floor", sorted: "sort", reversed: "reverse", unique: "distinct", uniq: "distinct", flat: "flatten", "group": "group-by", enumerate: "numbered", startswith: "starts-with",
  endswith: "ends-with", "starts": "starts-with", "ends": "ends-with", power: "pow", "**": "pow", "^": "pow" };
function familiarMethod(receiver, word) {
  const known = Object.prototype.hasOwnProperty.call(FAMILIAR_METHODS, word) ? FAMILIAR_METHODS[word] : null;
  return known && methodsOf(receiver)[known] !== undefined ? known : null;
}
// send: send a value
function send(receiver, argument) {
  if (receiver instanceof Cell) {
    if (typeof argument !== "string" && argument !== BANG && receiver.shape.names.length === 1) {
      let result = receiver.runCode(receiver.left, false, argument);
      while (result instanceof TailCall) result = result.cell.runOneStep(result.argument);
      return result;
    }
    if (typeof argument === "string") { const value = receiver.field(argument); if (value !== UNSET) return readField(receiver, value); }
    return receiver.run(argument);
  }
  if (receiver instanceof WaitingMethod) return receiver.fn(receiver.left, argument);
  if (receiver instanceof Native) return receiver.fn(argument === BANG ? false : argument);
  if (receiver instanceof ValueCell) { if (typeof argument === "string") { const value = receiver.field(argument); if (value !== UNSET) return readField(receiver, value); } return receiver.run(argument); }
  if (receiver === true || receiver === false) { if (isCell(argument)) return receiver ? argument.run(BANG) : false; return notUnderstood(receiver, argument); }
  return notUnderstood(receiver, argument);
}
// decision 28: an unhandled send logs and gives false
function notUnderstood(receiver, message, line) { return logMiss(describe(receiver) + " doesn't know " + describe(message) + (receiver === false ? " (the value before it was false: often a field that isn't there, or a miss earlier on)" : ""), line); }
// a value as a message names it: text in quotes, so "Pip has " can't be read as part of the sentence around it
function describe(value) { const text = typeof value === "string" ? JSON.stringify(value) : formatValue(value); return text.length > 30 ? text.slice(0, 30).trimEnd() + "..." : text; }
function runCell(cell) { return cell.run(BANG); }
function requireBool(value, operator) { return typeof value === "boolean" ? value : notUnderstood(value, operator); }

// ---- effects: queued while the loop is running update, carried out after (decision 33)
let effectQueue = null, effectsMuted = 0;
// while a script is run again up to where it stopped (decision 104), the effects it already had are not had again
function effect(work) { if (effectsMuted) return false; if (effectQueue) effectQueue.push(work); else work(); return false; }
function queueEffects() { effectQueue = []; }
function runEffects() { const queued = effectQueue || []; effectQueue = null; for (const work of queued) work(); return queued.length; }
function dropEffects() { const dropped = effectQueue ? effectQueue.length : 0; effectQueue = null; return dropped; }

// noise: a 32-bit integer hash of both inputs (whole and fractional parts), mapped to [0, 1)
function noiseHash(x, y) {
  const wholeX = Math.floor(x), wholeY = Math.floor(y);
  let hash = Math.imul(wholeX ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((wholeY + 0x632be5ab) | 0, 0xc2b2ae35) ^ Math.imul(Math.floor((x - wholeX) * 4294967296) | 0, 0x27d4eb2f) ^ Math.imul(Math.floor((y - wholeY) * 4294967296) | 0, 0x165667b1);
  hash ^= hash >>> 16; hash = Math.imul(hash, 0x7feb352d); hash ^= hash >>> 15; hash = Math.imul(hash, 0x846ca68b); hash ^= hash >>> 16;
  return (hash >>> 0) / 4294967296;
}

// ---- text
function formatValue(value) {
  if (value !== null && typeof value === "object" && typeof value.sproutText === "function") return value.sproutText();
  if (value === true) return "true"; if (value === false) return "false"; if (value === BANG) return "!"; if (value === ANY) return "any";
  if (typeof value === "number") return String(+value.toFixed(10));
  if (typeof value === "string") return value;
  if (value instanceof Native) return "[" + value.name + "]";
  if (value instanceof WaitingMethod) return "[waiting]";
  if (value instanceof Cell && value.takesInput()) return "[cell]";
  if (isCell(value)) {
    const pieces = [];
    for (const key of value.fieldNames()) { const fieldValue = value.field(key); pieces.push(key + " : " + (fieldValue instanceof Cell && (fieldValue.takesInput() || fieldValue.shape.usesLeft) ? "[cell]" : formatValue(fieldValue))); }
    for (const part of partsOf(value)) pieces.push(part instanceof Cell && part.takesInput() ? "[cell]" : formatValue(part));
    return "[" + pieces.join(", ") + "]";
  }
  return String(value);
}
function joinText() { let text = ""; for (let i = 0; i < arguments.length; i++) text += formatValue(arguments[i]); return text; }

// ---- equality: same contents, never runs anything (decisions 22, 23)
function valuesEqual(a, b) {
  if (a === b) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  // a value with its own kind of sameness (a date, a word, an endless list) says
  if (typeof a.sameAs === "function") return a.sameAs(b);
  if (typeof b.sameAs === "function") return b.sameAs(a);
  if (!isCell(a) || !isCell(b)) return false;
  // a cell that takes input compares by its code and the values it captured (decision 23)
  const aTakesInput = a instanceof Cell && a.takesInput(), bTakesInput = b instanceof Cell && b.takesInput();
  if (aTakesInput || bTakesInput) {
    if (!(aTakesInput && bTakesInput) || a.shape.src !== b.shape.src) return false;
    const aCaptured = a.captured(), bCaptured = b.captured();
    for (let i = 0; i < aCaptured.length; i++) if (!valuesEqual(aCaptured[i], bCaptured[i])) return false;
    return true;
  }
  // any other cell compares by its worked-out parts and fields (decision 72)
  const count = a.count(); if (count !== b.count()) return false;
  for (let i = 1; i <= count; i++) if (!valuesEqual(a.part(i), b.part(i))) return false;
  const aFields = a.fieldNames(), bFields = b.fieldNames(); if (aFields.length !== bFields.length) return false;
  for (const key of aFields) { const value = b.field(key); if (value === UNSET || !valuesEqual(a.field(key), value)) return false; }
  return true;
}

// ---- with and .. : one operation (decision 45)
function merge(left, right) {
  if (typeof left === "string" || typeof left === "number") return formatValue(left) + formatValue(right);
  if (!isCell(left)) return notUnderstood(left, "with");
  if (!isCell(right)) return notUnderstood(right, "with");
  if (left instanceof ColumnCell || right instanceof ColumnCell) { const r = mergeColumns(left, right); if (r) return r; }
  const leftParts = partsOf(left), rightParts = partsOf(right);
  const parts = rightParts.length ? (leftParts.length ? leftParts.concat(rightParts) : rightParts) : leftParts;
  let fieldShape, fieldValues;
  if (left instanceof ValueCell) { fieldShape = left.fieldShape; fieldValues = left.fieldValues; } else { const keys = left.fieldNames(); fieldShape = shapeFor(keys); fieldValues = keys.map(key => left.field(key)); }
  const rightKeys = right.fieldNames();
  if (rightKeys.length) {
    fieldValues = fieldValues.slice();
    for (const key of rightKeys) { const value = right.field(key); const position = fieldShape.index(key); if (position < 0) { fieldShape = fieldShape.add(key); fieldValues.push(value); } else fieldValues[position] = value; }
  }
  return new ValueCell(parts, fieldShape, fieldValues);
}

// ---- operators: fused fast paths, falling back to prototype fields (decisions 36, 37)
// a value without the operator says so once, with what to write instead, rather than once for the operator and again
// for the false that sending it gave
function operatorBySending(name, left, right) {
  const method = sendWord(left, name, null, 0, 1);
  if (method === false && !hasOwnOperator(left, name)) return logMiss(describe(left) + " doesn't know " + name + operatorAdvice(name, left, right));
  return send(method, right);
}
function operatorAdvice(name, left, right) {
  if (left === false) return " (the value on its left is false: often a field that isn't there, or a miss on a line above)";
  if (typeof left === "string" && name === "+") return " (to join text, use .., as in \"score \" .. 10)";
  if (typeof left === "string" && typeof right === "number" && name === "*") return " (to repeat text, use repeat, as in \"ab\" repeat 3)";
  if (typeof left === "string" && "-*/%".includes(name)) return " (it is text; to read a number from text, use number, as in \"12\" number)";
  if (isCell(left) && "+-*/".includes(name) && typeof right === "number") return " (to work on every item, use each, as in xs each [x | x " + name + " " + formatValue(right) + "])";
  return "";
}
function ADD(a, b) { return typeof a === "number" && typeof b === "number" ? a + b : operatorBySending("+", a, b); }
function SUB(a, b) { return typeof a === "number" && typeof b === "number" ? a - b : operatorBySending("-", a, b); }
function MUL(a, b) { return typeof a === "number" && typeof b === "number" ? a * b : operatorBySending("*", a, b); }
function DIV(a, b) { return typeof a === "number" && typeof b === "number" ? a / b : operatorBySending("/", a, b); }
function MOD(a, b) { return typeof a === "number" && typeof b === "number" ? ((a % b) + b) % b : operatorBySending("%", a, b); }
function LT(a, b) { return typeof a === "number" && typeof b === "number" ? a < b : operatorBySending("<", a, b); }
function GT(a, b) { return typeof a === "number" && typeof b === "number" ? a > b : operatorBySending(">", a, b); }
function LE(a, b) { return typeof a === "number" && typeof b === "number" ? a <= b : operatorBySending("<=", a, b); }
function GE(a, b) { return typeof a === "number" && typeof b === "number" ? a >= b : operatorBySending(">=", a, b); }
function hasOwnOperator(value, word) { return (value instanceof Cell || value instanceof ValueCell) && value.field(word) !== UNSET; }
function EQ(a, b) { if (a === b) return true; if (typeof a !== "object") return false; return hasOwnOperator(a, "=") ? operatorBySending("=", a, b) : valuesEqual(a, b); }
function NE(a, b) { return !EQ(a, b); }
function concat(left, right) { if (typeof left === "string") return left + (typeof right === "string" ? right : formatValue(right)); return hasOwnOperator(left, "..") ? operatorBySending("..", left, right) : merge(left, right); }
function withCell(left, right) { return hasOwnOperator(left, "with") ? operatorBySending("with", left, right) : merge(left, right); }
function partAt(list, position) { return partOf(list, position); }
// x with [a : ..., b : ...] compiled straight to a field update
// record with [a : ..., b : ...]: the new fields laid straight over the record (the cache remembers where they go for its shape)
function withFields(record, keys, values, cache) {
  if (record instanceof ValueCell) {
    const fieldShape = record.fieldShape;
    if (fieldShape === cache.shape) {
      const fieldValues = record.fieldValues.slice(), positions = cache.positions;
      for (let i = 0; i < positions.length; i++) fieldValues[positions[i]] = values[i];
      return new ValueCell(record.parts, cache.outShape, fieldValues);
    }
    if (fieldShape.index("with") < 0) {
      let outShape = fieldShape; const fieldValues = record.fieldValues.slice(), positions = new Array(keys.length);
      for (let i = 0; i < keys.length; i++) {
        let at = outShape.index(keys[i]);
        if (at < 0) { outShape = outShape.add(keys[i]); at = outShape.keys.length - 1; }
        fieldValues[at] = values[i]; positions[i] = at;
      }
      cache.shape = fieldShape; cache.outShape = outShape; cache.positions = positions;
      return new ValueCell(record.parts, outShape, fieldValues);
    }
  }
  return withCell(record, new ValueCell(EMPTY, shapeFor(keys), values));
}
function partOf(list, position) {
  if (isCell(list)) return list.part(position);
  if (typeof list === "string") return position >= 1 && position <= list.length ? list[position - 1] : false;
  return notUnderstood(list, "@");
}
function lengthOf(value) { if (isCell(value)) return value.count(); if (typeof value === "string") return value.length; return notUnderstood(value, "length"); }

// ---- calling a cell with each item (collections are methods, decision 55)
function callCell(cell, item) {
  if (cell instanceof Cell) return cell.run(item);
  return send(cell, item);
}
// a cell with one named input is run straight through its code (the commonest case, and the quickest)
const runsDirectly = cell => cell instanceof Cell && cell.shape.names.length === 1;
// each (decision 149): the cell runs with every item, in order, and each gives the list of what it gave, so collecting
// is implied; collect is the older name for the same thing
function each(list, cell) { return collect(list, cell); }
// an each whose answer nobody reads (a line that only draws, say): the same runs in the same order, with no list built.
// The compiler writes it for such a line (decision 149). A value with an each of its own (a record's each field, an
// endless list) is sent each as usual.
function eachForEffect(list, cell, line) {
  if (methodsOf(list).each !== CELL_METHODS.each || hasOwnOperator(list, "each")) return send(sendWord(list, "each", null, line), cell);
  const direct = runsDirectly(cell), code = direct ? cell.runCode : null, left = direct ? cell.left : undefined;
  if (list instanceof RangeCell) { for (let i = 1; i <= list.size; i++) direct ? finishTailCalls(code(left, false, i)) : callCell(cell, i); return false; }
  const items = partsOf(list);
  for (let i = 0; i < items.length; i++) direct ? finishTailCalls(code(left, false, items[i])) : callCell(cell, items[i]);
  return false;
}
function collect(list, cell) {
  const items = partsOf(list), count = items.length, results = new Array(count);
  if (runsDirectly(cell)) { const code = cell.runCode, left = cell.left; for (let i = 0; i < count; i++) results[i] = finishTailCalls(code(left, false, items[i])); }
  else for (let i = 0; i < count; i++) results[i] = callCell(cell, items[i]);
  return new ValueCell(results, NO_FIELDS, EMPTY);
}
function keep(list, test) {
  const items = partsOf(list), kept = [];
  const direct = runsDirectly(test), code = direct ? test.runCode : null, left = direct ? test.left : undefined;
  for (let i = 0; i < items.length; i++) {
    const answer = direct ? finishTailCalls(code(left, false, items[i])) : callCell(test, items[i]);
    if (answer === true) kept.push(items[i]); else if (answer !== false) testMiss(answer, "keep");
  }
  return new ValueCell(kept, NO_FIELDS, EMPTY);
}
// a test (keep's, find's...) gave something other than true or false
// (it names the kind of answer, not the answer, so a test wrong for every item is said once, not once an item)
function testMiss(answer, word) { return logMiss(word + "'s test gave " + kindName(answer) + ", not true or false; a test is a comparison, as in [x | x > 2]"); }
function kindName(value) { return typeof value === "number" ? "a number" : typeof value === "string" ? "text" : isCell(value) ? "a cell" : value === BANG ? "!" : "a " + (value && value.constructor ? value.constructor.name.toLowerCase() : "value"); }
// list fold [start, [total item | ...]]
function fold(list, startAndCell) {
  const cell = isCell(startAndCell) ? startAndCell.part(2) : false;
  if (cell === false || typeof cell === "number" || typeof cell === "string") return logMiss("fold takes a start and a cell, as in xs fold [0, [total x | total + x]]; it was given " + describe(startAndCell));
  let total = startAndCell.part(1);
  if (cell instanceof Cell && cell.shape.names.length === 2) {
    const code = cell.runCode, left = cell.left;
    if (list instanceof RangeCell) { for (let i = 1; i <= list.size; i++) total = finishTailCalls(code(left, false, total, i)); return total; }
    const items = partsOf(list); for (let i = 0; i < items.length; i++) total = finishTailCalls(code(left, false, total, items[i])); return total;
  }
  const items = partsOf(list);
  for (let i = 0; i < items.length; i++) total = callCell(cell, new ValueCell([total, items[i]], NO_FIELDS, EMPTY));
  return total;
}
function times(count, cell) {
  if (cell === false || typeof cell === "number" || typeof cell === "string") return logMiss("times runs a cell, as in 3 times [\"hi\" print]; it was given " + describe(cell));
  for (let i = 1; i <= count; i++) callCell(cell, i); return false;
}
// spork (decision 47) is a parallel collect: the same list. A library runs it faster when it can (decision 91).
function spork(list, cell) { const result = LIBRARIES.spork && fastPathsOn ? LIBRARIES.spork(list, cell) : null; return result || collect(list, cell); }

// sort: numbers from least to most, or words in order (a library choice, decision 80)
const sortNumbers = a => (LIBRARIES.sortNumbers || (x => Float64Array.from(x).sort()))(a);
function sortList(list) {
  if (list instanceof NumberList) return new NumberList(sortNumbers(list.numbers));
  if (list instanceof RangeCell) return list;
  const items = partsOf(list);
  if (items.every(value => typeof value === "number")) return new NumberList(sortNumbers(Float64Array.from(items)));
  if (items.every(value => typeof value === "string")) return makeList(items.slice().sort());
  return logMiss("sort sorts a list of numbers or a list of words; to sort by something else, use sort-by, as in xs sort-by [p | p age]");
}

// ---- prototypes: built-in fields of each kind of value. ar:1 waits for a right side.
const methodTakingNothing = run => ({ takesArgument: false, run }), methodTakingOne = run => ({ takesArgument: true, run });
const EVERY_VALUE_METHODS = {
  "=": methodTakingOne(valuesEqual), "!=": methodTakingOne((a, b) => !valuesEqual(a, b)), else: methodTakingOne((a, b) => a === false ? (isCell(b) ? b.run(BANG) : b) : a),
  print: methodTakingNothing(a => { GLOBALS.print.fn(a); return a; }), str: methodTakingNothing(a => formatValue(a)), with: methodTakingOne(merge), "..": methodTakingOne(merge),
};
const NUMBER_METHODS = Object.assign(Object.create(EVERY_VALUE_METHODS), {
  "+": methodTakingOne((a, b) => a + requireNumber(b, "+")), "-": methodTakingOne((a, b) => a - requireNumber(b, "-")), "*": methodTakingOne((a, b) => a * requireNumber(b, "*")), "/": methodTakingOne((a, b) => a / requireNumber(b, "/")),
  "%": methodTakingOne((a, b) => { b = requireNumber(b, "%"); return ((a % b) + b) % b; }), "<": methodTakingOne((a, b) => a < requireNumber(b, "<")), ">": methodTakingOne((a, b) => a > requireNumber(b, ">")),
  "<=": methodTakingOne((a, b) => a <= requireNumber(b, "<=")), ">=": methodTakingOne((a, b) => a >= requireNumber(b, ">=")),
  abs: methodTakingNothing(Math.abs), floor: methodTakingNothing(Math.floor), round: methodTakingNothing(Math.round), ceil: methodTakingNothing(Math.ceil), sqrt: methodTakingNothing(Math.sqrt),
  sin: methodTakingNothing(Math.sin), cos: methodTakingNothing(Math.cos), tan: methodTakingNothing(Math.tan), log: methodTakingNothing(Math.log), neg: methodTakingNothing(a => -a),
  times: methodTakingOne(times), min: methodTakingOne((a, b) => Math.min(a, requireNumber(b, "min"))), max: methodTakingOne((a, b) => Math.max(a, requireNumber(b, "max"))),
});
// a number was wanted: the word that wanted it is named, when it is known
function requireNumber(value, word) { if (typeof value !== "number") { logMiss(describe(value) + " isn't a number" + (word ? ", and " + word + " needs one" + (typeof value === "string" && word === "+" ? " (to join text, use ..)" : "") : "")); return NaN; } return value; }
function requireText(value, word) { if (typeof value !== "string") { logMiss(describe(value) + " isn't text, and " + word + " between text needs text on both sides"); return false; } return true; }
const TEXT_METHODS = Object.assign(Object.create(EVERY_VALUE_METHODS), {
  // text compares with text, in dictionary order; text against a number is a miss, not a quiet false
  length: methodTakingNothing(lengthOf), "@": methodTakingOne(partOf), "<": methodTakingOne((a, b) => requireText(b, "<") && a < b), ">": methodTakingOne((a, b) => requireText(b, ">") && a > b),
  "<=": methodTakingOne((a, b) => requireText(b, "<=") && a <= b), ">=": methodTakingOne((a, b) => requireText(b, ">=") && a >= b),
  upper: methodTakingNothing(a => a.toUpperCase()), lower: methodTakingNothing(a => a.toLowerCase()),
});
const BOOL_METHODS = Object.assign(Object.create(EVERY_VALUE_METHODS), {
  not: methodTakingNothing(a => !a), and: methodTakingOne((a, b) => a && b === true), or: methodTakingOne((a, b) => a || b === true),
});
const CELL_METHODS = Object.assign(Object.create(EVERY_VALUE_METHODS), {
  "@": methodTakingOne(partOf), length: methodTakingNothing(lengthOf), first: methodTakingNothing(a => a.part(1)), last: methodTakingNothing(a => a.part(a.count())),
  collect: methodTakingOne(collect), keep: methodTakingOne(keep), each: methodTakingOne(each), fold: methodTakingOne(fold), spork: methodTakingOne(spork), sort: methodTakingNothing(sortList),
});
const OTHER_METHODS = EVERY_VALUE_METHODS;
const PROTOTYPES = { every: EVERY_VALUE_METHODS, number: NUMBER_METHODS, text: TEXT_METHODS, bool: BOOL_METHODS, cell: CELL_METHODS };
function methodsOf(value) {
  // a value of a kind a library made (a date, a rule, an endless list) carries its own methods
  if (value !== null && typeof value === "object" && value.methods) return value.methods;
  switch (typeof value) {
    case "number": return NUMBER_METHODS; case "string": return TEXT_METHODS; case "boolean": return BOOL_METHODS;
  }
  if (value instanceof Cell || value instanceof ValueCell) return CELL_METHODS;
  return OTHER_METHODS;
}

// ---- globals: names every file can use. Host words are added by the host.
function argumentsOf(argument, count) { if (isCell(argument)) { const values = new Array(count); for (let i = 0; i < count; i++) values[i] = argument.part(i + 1); return values; } return [argument]; }
const GLOBALS = Object.create(null);
function defNative(name, fn, effect) { GLOBALS[name] = new Native(name, fn, effect); }
GLOBALS.any = ANY;
defNative("range", n => { const count = requireNumber(n, "range"); return new RangeCell(Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0); });
// rand reads the recorded random source, like random, so it stays here; plain math lives in the prelude (decision 97)
defNative("rand", a => { const [lo, hi] = argumentsOf(a, 2); return lo + randomSource() * (hi - lo); });
defNative("print", a => { effect(() => printOutput(formatValue(a))); return a; }, true);
// noise [sample, id]: a number from 0 up to 1 that is always the same for the same two inputs (decision 87)
defNative("noise", a => { const [x, y] = argumentsOf(a, 2); return noiseHash(requireNumber(x, "noise"), requireNumber(y, "noise")); });
Object.defineProperty(GLOBALS, "random", { get: () => randomSource(), enumerable: true });
let randomSource = Math.random, printOutput = s => { if (typeof console !== "undefined") console.log(s); };

// ===================================================================== prelude, written in Sprout (decisions 30, 34, 35, 50)
const PRELUDE = `
-- math that used to be written in JavaScript (decision 97)
clamp : [value low high | value < low [low] else [value > high [high] else [value]]]
toward : [from to amount | to - from * amount + from]
dist : [x1 y1 x2 y2 |
  across : x2 - x1, down : y2 - y1
  (across * across + (down * down)) sqrt
]
-- match [value, [case, answer, case, answer, ..., any, answer]]: the answer of the first case equal to value
match : [value cases |
  find : [position | position > (cases length) [0] else [(cases @ position) = any or ((cases @ position) = value) [position] else [find (position + 2)]]]
  found : find 1
  found > 0 [cases @ (found + 1)] else [false]
]
-- cond [test, answer, test, answer, ..., any, answer]: the answer of the first test that is true
cond : [cases |
  find : [position | position > (cases length) [0] else [(cases @ position) = any or ((cases @ position) = true) [position] else [find (position + 2)]]]
  found : find 1
  found > 0 [cases @ (found + 1)] else [false]
]
take : [items count | range (count min (items length)) collect [position | items @ position]]
rgb : [red green blue | "rgb(" .. red .. "," .. green .. "," .. blue .. ")"]
rgba : [red green blue alpha | "rgba(" .. red .. "," .. green .. "," .. blue .. "," .. alpha .. ")"]
every : [seconds now step | now / seconds floor > (now - step / seconds floor)]
wave : [seconds now | now / seconds * 6.283185307179586 sin]
fresh-input : [touching : false, tapped : false, touch-x : 0, touch-y : 0, held : [], pressed : [], released : [], held-for : [], repeated : []]
-- the keys true in now that weren't in was, as a record like held: [one : true] (decision 121)
keys-new : [now was | now keys fold [[], [found name | (was get-in [name]) = true [found] else [found set-in [[name], true]]]]]
-- how long each key held now has been held, in seconds: 0 on the tick it goes down (decision 126)
held-times : [down-now was before dt | down-now keys fold [[], [found name | found set-in [[name], ((was get-in [name]) = true) [(before get-in [name] else 0) + dt] else [0]]]]]
-- how many times a key held so long has repeated: once a quarter second in, then twelve times a second
repeats-by : [t | (t < 0.25) [0] else [t - 0.25 / 0.08 floor + 1]]
-- the keys that repeat this tick: each as it goes down, and again and again while it is held, as a menu or a falling
-- piece wants
repeating : [times before | times keys fold [[], [found name | t : times get-in [name], (t = 0) or (repeats-by t > (repeats-by (before get-in [name] else 0))) [found set-in [[name], true]] else [found]]]]
-- an input as it is this tick: what's held and for how long, and what went down, came up or repeats since the tick before
input-now : [input down-now dt |
  was : input held
  before : input held-for else [[]]
  times : held-times [down-now, was, before, dt]
  input with [held : down-now, pressed : keys-new [down-now, was], released : keys-new [was, down-now], held-for : times, repeated : repeating [times, before]]
]
-- frame update: events in, one update per tick (decision 34)
-- two players (decision 107): an event from player 2 has player : 2, and it changes input2; a tick for two carries held2
-- pressed and released (decision 121): the keys that went down or came up this tick, so a game needs no keys of its own
-- from the tick before
frame : [update |
  [state event |
    second : event player else 1 = 2
    current-input : second [state input2 else fresh-input] else [state input else fresh-input]
    put : [changed | second [state with [input2 : changed]] else [state with [input : changed]]]
    pair : event players else 1 = 2
    first-input : state input else fresh-input
    second-input : state input2 else fresh-input
    match [event kind, [
      "down", put (current-input with [touching : true, tapped : true, touch-x : event x, touch-y : event y])
      "move", put (current-input with [touch-x : event x, touch-y : event y])
      "up", put (current-input with [touching : false])
      "tick", pair [
        one-now : input-now [first-input, event held, event dt]
        two-now : input-now [second-input, event held2, event dt]
        update (state with [dt : event dt, clock : event clock, input : one-now, input2 : two-now]) with [input : one-now with [tapped : false], input2 : two-now with [tapped : false]]
      ] else [
        one-now : input-now [first-input, event held, event dt]
        update (state with [dt : event dt, clock : event clock, input : one-now]) with [input : one-now with [tapped : false]]
      ]
      any, state
    ]]
  ]
]
`;

// ===================================================================== build
// unpack(value, position, name): one name of a pattern (decision 101): the field of that name, else the part at that position
function unpack(value, position, name) {
  if (isCell(value)) { if (name) { const f = value.field(name); if (f !== UNSET) return readField(value, f); } return value.part(position); }
  // a value of a library's kind (a pair, a date) gives what its method of that name gives
  if (value !== null && typeof value === "object" && value.methods) {
    if (name) { const method = value.methods[name]; if (method && !method.takesArgument) return method.run(value); }
    // else its parts in order: a pair's x and y, a date's year, month and day
    if (typeof value.unpackParts === "function") { const parts = value.unpackParts(); return position <= parts.length ? parts[position - 1] : false; }
  }
  return false;
}
function unpackOr(value, makeDefault) { return value === false ? makeDefault() : value; }
function unpackRest(value, position) { return isCell(value) ? makeList(partsOf(value).slice(position - 1)) : makeList([]); }
// literal(form, text): a literal's value; words.js gives the real one
const literal = (form, text, line) => logMiss("a " + form + " needs the standard words (words.js)", line);
const quoted = () => logMiss("quote needs the standard words (words.js)");
const RUNTIME = { quoted, unpack, unpackOr, unpackRest, literal, BANG, ANY, GLOBALS, makeCell, sendWord, send, runCell, joinText, unknownWord, logMiss, withFields,
  ADD, SUB, MUL, DIV, MOD, LT, GT, LE, GE, EQ, NE, concat, withCell, partAt, makeRecord, makeList, requireBool, notUnderstood, tailSend, sendWordCached, shapeFor, eachForEffect, LOOP };
let preludeCell = null;
function globalNames(extra) { const names = new Set(Object.keys(GLOBALS)); if (extra) for (const name of extra) names.add(name); return names; }

const COMPILED = new Map();
// what loading has cost: programs compiled and taken from the cache, and the last compile's time (for a performance dump)
const LOADS = { compiled: 0, cached: 0, lastCompileMs: 0, lastChars: 0 };   // compiled programs, by source and the names in reach (at most 12, least recently used out)
function load(src, options) {
  options = options || {};
  const host = options.host || {};
  for (const name in host) GLOBALS[name] = host[name];
  if (!preludeCell && !options.noPrelude) {
    preludeCell = load(PRELUDE, { noPrelude: true });
    for (const name of preludeCell.fieldNames()) { const fieldName = name; Object.defineProperty(GLOBALS, fieldName, { get: () => preludeCell.field(fieldName), enumerable: true, configurable: true }); }
  }
  // the same program with the same names in reach compiles to the same code: kept, so loading it again (a rebuild with
  // nothing changed, a panel reading the model) skips parsing, generating and the JavaScript engine's own compile.
  // Only the compiled function is kept; every load still runs it afresh, so no value is shared between loads.
  const globals = globalNames(), key = src + "\u0000" + fastPathsOn + directCallsOn + [...globals].join(" ");
  let compiled = COMPILED.get(key); const t0 = typeof performance !== "undefined" ? performance.now() : Date.now();
  if (compiled) { COMPILED.delete(key); COMPILED.set(key, compiled); LOADS.cached++; }   // most recently used last
  else {
    const { code, shapes, hints, prologue, speedNotes } = compile(src, globals);
    const names = Object.keys(RUNTIME);
    compiled = { build: new Function(...names, "SHAPES", "HINTS", prologue + "\nreturn " + code + "\n//# sourceURL=sprout.js"), code, shapes, hints, speedNotes, names };
    COMPILED.set(key, compiled); if (COMPILED.size > 12) COMPILED.delete(COMPILED.keys().next().value);
    LOADS.compiled++; LOADS.lastCompileMs = (typeof performance !== "undefined" ? performance.now() : Date.now()) - t0; LOADS.lastChars = src.length;
  }
  const { build, code, shapes, hints, speedNotes, names } = compiled;
  const cell = build(...names.map(name => RUNTIME[name]), shapes, hints);
  cell.js = code; cell.speedNotes = speedNotes;
  return cell;
}

// an error as a person reads it: Sprout's own errors as they are; the JavaScript engine running out of stack as what the
// program did to get there, and how to write it so it doesn't
function errorText(error) {
  const message = String(error && error.message || error);
  if (error instanceof RangeError && /call stack/i.test(message))
    return "a cell called itself too many times before giving an answer (the stack ran out). Make the call the last thing the cell does, carrying the total along, so it runs as a loop: sum : [n total | n = 0 [total] else [sum [n - 1, total + n]]]";
  return message;
}
const api = { errorText, loads:() => ({ ...LOADS, kept: COMPILED.size }), lexLiteral, tokenize, parse, compile, load, format: formatValue, equal: valuesEqual, merge, isCell, Cell, ValueCell, Native, globals: GLOBALS, BANG, ANY, SproutError, PRELUDE,
  // fast paths on or off: columns (decision 82), the compiler's shortcuts and whatever libraries add; the answers are the same either way
  ColumnCell, NumberList, fastPaths: on => { COLUMN_MIN_LENGTH = on ? 32 : Infinity; fastPathsOn = !!on; }, directCalls: on => { directCallsOn = !!on; },
  // libraries: what they can see of the core, and how they plug in (decision 96)
  install, internals: null,
  // every word Sprout knows right now: the globals and every kind's methods (for highlighting, completion, docs)
  knownWords: () => new Set([...Object.keys(GLOBALS), ...Object.values(PROTOTYPES).flatMap(p => Object.keys(p))]),
  setLog: f => { logMessage = f; }, setOut: f => { printOutput = f; }, setRandom: f => { randomSource = f; }, defNative, partsOf, fieldsOf, UNSET, valueCellOf, effect, queueEffects, runEffects, dropEffects };
// what a library sees of the core: the pieces a faster way needs, nothing it could change answers with
api.internals = { FUSED_OPERATORS, LAZY_OPERATORS, EVERY_VALUE_METHODS, GLOBALS, Native, noiseHash, formatValue, isFieldsOnly, mentions, COMPILER_NOTE_KEYS, RangeCell, NumberList, ColumnCell, ValueCell, makeList, NO_FIELDS, shapeFor, asColumns, Cell, EMPTY, collect, isCell,
  fast: () => fastPathsOn,
  // for the standard words (words.js): the pieces its methods are made of
  PROTOTYPES, methodTakingNothing, methodTakingOne, partsOf, fieldsOf, merge, callCell, finishTailCalls, makeRecord, valuesEqual, logMiss, notUnderstood, lint, UNSET, BANG, ANY,
  sendWord, send, sortList, keep, fold, each, describe, requireNumber, methodsOf, testMiss,
  muteEffects: on => { effectsMuted += on ? 1 : -1; }, randomSource: () => randomSource };
if (typeof module !== "undefined") {
  module.exports = api;
  // in Node the kernels library comes along; a page loads kernels.js after this file
  // (SPROUT3_CORE_ONLY=1 runs without it, to check the core alone gives the same answers)
  // the standard words always come along (decision 99)
  require("./words.js");
  require("./parse.js");
  require("./stdlib.js");
  require("./libs.js");
  if (!process.env.SPROUT3_CORE_ONLY) try { require("./kernels.js"); } catch (e) { if (e.code !== "MODULE_NOT_FOUND") throw e; }
} else root.Sprout3 = api;
})(typeof window !== "undefined" ? window : globalThis);
