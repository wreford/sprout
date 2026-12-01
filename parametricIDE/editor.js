// The code editor, taken from Greenhouse (sprout3/ide.js): a textarea over its own highlighting, with a layer above it
// for numbers you drag or click for a slider, and each line's value ghosted at its end. The language is Sprout and
// the values are the features each line made.
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// ===================================================================== highlighting
// Sprout: `--` comments, "text" (with [bits] worked in), numbers, #colours, kebab-case names (boss-2 is one name: its
// 2 is not a number)
const KEYWORDS = new Set(["else", "with", "collect", "keep", "fold", "each", "times", "range", "match", "cond", "and", "or", "not", "print", "pi", "true", "false", "any", "first", "last", "length", "windows", "collect-flat", "sin", "cos", "sqrt", "abs", "round", "max", "min"]);
// the modelling words, by kind: what makes features, the shapes, the planes and directions, and the mates
// (every feature, shape and mate the vocabulary has: shell, sweep, rib, thread and the rest wore no colour before)
const FEATURES = new Set(["part", "assembly", "add", "reference", "extrude", "cut", "revolve", "revolve-cut", "loft", "section", "fillet", "chamfer", "hole", "pattern", "circular", "mirror", "mirror-body", "connector", "profile",
  "shell", "sweep", "sweep-cut", "rib", "draft", "thread", "move-body", "turn-body", "copy-body", "intersect", "block", "walls", "bar", "bolt", "nut", "washer"]);
const SHAPES = new Set(["rect", "circle", "slot", "polygon", "poly", "rounded", "round-rect", "star", "ellipse", "point", "line", "arc", "horizontal", "vertical", "length", "distance", "across", "upward", "radius", "equal", "parallel", "perpendicular", "tangent", "same"]);
const PLACES = new Set(["top", "front", "side", "plane-through", "x", "y", "z", "radians", "degrees", "grid", "ring"]);
const MATES = new Set(["fixed", "set-out", "coincident", "concentric", "hinge", "slider", "geared", "animate", "keyframes", "explode"]);
const MODELING = new Set([...FEATURES, ...SHAPES, ...PLACES, ...MATES]);
const kindOf = t => FEATURES.has(t) ? "a" : SHAPES.has(t) ? "sh" : PLACES.has(t) ? "pl" : "mt";
const TOKEN = /(--.*$)|("(?:[^"\\]|\\.)*"?)|(#[0-9a-fA-F]{3,8}\b|\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*(?:-\w+)*)|(\.\.|[-+*/%=<>!&|?:@]+)|([\[\]()])/g;
// a string's [bits] are Sprout worked into the text
const stringHtml = t => esc(t).replace(/\[[^\]]*\]/g, m => `</i><i class="si">${m}</i><i class="s">`);
export function highlightLine(line) {
  let out = "", at = 0, m, depth = 0;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(line))) {
    out += esc(line.slice(at, m.index)); at = TOKEN.lastIndex;
    const [t, comment, str, num, word, op, bracket] = m;
    if (comment) out += `<i class="c">${esc(t)}</i>`;
    else if (str) out += `<i class="s">${stringHtml(t)}</i>`;
    else if (num && t[0] === "#") {
      // a colour literal wears its colour: the same characters, so the text area below still lines up
      const h = t.length === 4 ? t.slice(1).split("").map(c => c + c).join("") : t.slice(1, 7), r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
      out += `<i class="n col" style="background:#${h};color:${0.299 * r + 0.587 * g + 0.114 * b > 150 ? "#111" : "#fff"}">${t}</i>`;
    }
    else if (num) out += `<i class="n">${t}</i>`;
    else if (bracket) { const opening = t === "[" || t === "("; if (!opening) depth--; out += `<i class="b${((depth % 3) + 3) % 3}">${t}</i>`; if (opening) depth++; }
    // a name being given its value (at the line's start, before a colon) is a name, even one the vocabulary also has
    // (walls : …, length : …): the colour says what the line defines, not what the word means elsewhere
    else if (word) out += t === "true" || t === "false" ? `<i class="bo">${t}</i>` : /^\s*$/.test(line.slice(0, m.index)) && /^\s*:/.test(line.slice(TOKEN.lastIndex)) ? `<i class="m">${t}</i>` : KEYWORDS.has(t) ? `<i class="k">${t}</i>` : MODELING.has(t) ? `<i class="${kindOf(t)}">${t}</i>` : esc(t);
    else if (op) out += `<i class="o">${esc(t)}</i>`;
  }
  return out + esc(line.slice(at));
}
// after these (or at a line's start) a minus is the number's own sign
const SIGNED = /(^|[(\[,:=])$/;
// the numbers on a line that can be dragged: not inside strings or comments, not part of a name; a minus sign that
// starts the number goes with it
export function numbersIn(line) {
  const out = []; let m;
  // a date (2027-03-26) is one value, not three numbers: dragging its day past 1 would write "--", a comment
  const dates = [...line.matchAll(/\b\d{4}-\d{2}-\d{2}\b/g)].map(d => [d.index, d.index + d[0].length]), inDate = c => dates.some(([a, b]) => c >= a && c < b);
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(line))) {
    if (m[1]) break;
    if (!m[3] || m[3][0] === "#" || inDate(m.index)) continue;
    let col = m.index, text = m[3];
    const before = line.slice(0, col).trimEnd();
    if (line[col - 1] === "-" && SIGNED.test(before.slice(0, -1).trimEnd())) { col--; text = "-" + text; }
    out.push({ col, text });
  }
  return out;
}

// ===================================================================== the editor
export function createEditor(opts) {
  const $ = s => document.querySelector(s);
  const ta = $("#ta"), hlIn = $("#hlIn"), gutIn = $("#gutIn"), ovIn = $("#ovIn"), ovNums = $("#ovNums"), ovVals = $("#ovVals"), tip = $("#tip");
  let code = "", lines = [], CH = 7.8, LH = 20, PADT = 12, PADL = 12;
  let ghosts = new Map(), errLine = 0, errText = "", selLine = 0, fresh = [0, 0], drag = null, quiet = false;

  function measure() {
    // a character's width, measured where the code is drawn so it is the code's own font (the computed `font` reads
    // empty with ligatures off, and the page's font is wider: every number's handle sat further right the further along)
    const s = document.createElement("span"); s.style.cssText = "position:absolute;visibility:hidden;white-space:pre"; s.textContent = "0".repeat(100);
    $("#hl").appendChild(s); CH = s.getBoundingClientRect().width / 100 || 7.8; s.remove();
    const cs = getComputedStyle(ta); LH = parseFloat(cs.lineHeight) || 20; PADT = parseFloat(cs.paddingTop) || 12; PADL = parseFloat(cs.paddingLeft) || 12;
  }
  // only the lines that changed are drawn again: the unchanged run at the start and at the end is kept as it is, so a
  // number typed or dragged redraws one line, not the whole program (1,600 lines took 450 ms a keystroke)
  let painted = [];
  const lineHTML = l => `<div>${l ? highlightLine(l) : " "}</div>`;
  function paint() {
    const was = painted; lines = code.split("\n");
    let a = 0; const n = Math.min(was.length, lines.length); while (a < n && was[a] === lines[a]) a++;
    let b = 0; while (b < n - a && was[was.length - 1 - b] === lines[lines.length - 1 - b]) b++;
    if (!was.length || hlIn.children.length !== was.length) { hlIn.innerHTML = lines.map(lineHTML).join(""); }
    else if (a < lines.length - b || a < was.length - b) {
      const kids = hlIn.children, cut = was.length - b - a, add = lines.slice(a, lines.length - b);
      if (cut === add.length) for (let i = 0; i < cut; i++) kids[a + i].outerHTML = lineHTML(add[i]);
      else {
        for (let i = 0; i < cut; i++) kids[a].remove();
        const html = add.map(lineHTML).join(""); if (html) { if (a < kids.length) kids[a].insertAdjacentHTML("beforebegin", html); else hlIn.insertAdjacentHTML("beforeend", html); }
      }
    }
    // the gutter only changes when the number of lines does
    if (gutIn.children.length !== lines.length) {
      const g = gutIn.children.length;
      if (g < lines.length) { let h = ""; for (let i = g; i < lines.length; i++) h += `<div>${i + 1}</div>`; gutIn.insertAdjacentHTML("beforeend", h); }
      else while (gutIn.children.length > lines.length) gutIn.lastElementChild.remove();
    }
    const moved = was.length !== lines.length; painted = lines; marks(moved || !was.length); numbers(); paintGhosts(); brackets();
  }
  // the lines that carry a mark (selected, the error, freshly typed), so a new mark only touches those and the new ones
  const marked = new Set();
  function marks(all = false) {
    const g = gutIn.children, h = hlIn.children, want = new Set();
    if (selLine) want.add(selLine); if (errLine) want.add(errLine); for (let n = fresh[0]; n && n <= fresh[1]; n++) want.add(n);
    const touch = all ? Array.from({ length: g.length }, (_, i) => i + 1) : [...new Set([...marked, ...want])];
    for (const n of touch) { const i = n - 1; if (!g[i] || !h[i]) continue;
      g[i].className = n === errLine ? "err" : "";
      h[i].classList.toggle("sel", n === selLine); h[i].classList.toggle("errline", n === errLine); h[i].classList.toggle("fresh", n >= fresh[0] && n <= fresh[1]);
    }
    marked.clear(); for (const n of want) marked.add(n);
  }
  function setCode(c, keepScroll = true) {
    settle(); code = c;
    if (ta.value !== c) { const s = ta.scrollTop; ta.value = c; ta.scrollTop = keepScroll ? s : 0; if (!keepScroll) ta.scrollLeft = 0; ta.dispatchEvent(new Event("scroll")); }
    paint();
  }

  ta.addEventListener("input", () => { if (quiet) return; settle(); setTimeout(signature);
    code = ta.value; fresh = [0, 0]; paint(); opts.onChange(code, { typed: true }); });
  // the overlays only ever move with the textarea; anything else scrolling them (a scrollIntoView) is put back
  for (const el of [$("#ov"), $("#hl")]) el.addEventListener("scroll", () => { el.scrollLeft = 0; el.scrollTop = 0; });
  ta.addEventListener("scroll", () => { const t = `translate(${-ta.scrollLeft}px,${-ta.scrollTop}px)`; hlIn.style.transform = t; ovIn.style.transform = t; gutIn.style.transform = `translateY(${-ta.scrollTop}px)`; requestAnimationFrame(numbers); });
  ta.addEventListener("keydown", e => {
    // Tab over a selection of several lines indents them all (it used to type two spaces over them, and lose them);
    // Shift+Tab takes two spaces off each, and on a line with none it leaves the code, as Tab does anywhere else
    if (e.key === "Tab" && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const a = ta.selectionStart, b = ta.selectionEnd, many = code.slice(a, b).includes("\n");
      if (e.shiftKey || many) {
        const L = linesAt(), rows = L.text.split("\n");
        if (e.shiftKey && !rows.some(r => /^ /.test(r))) return;
        e.preventDefault();
        const out = rows.map(r => e.shiftKey ? r.replace(/^ {1,2}/, "") : r.trim() ? "  " + r : r).join("\n"), first = out.split("\n")[0].length - rows[0].length;
        put(L.from, L.to, out, many ? L.from : Math.max(L.from, a + first), many ? L.from + out.length : Math.max(L.from, a + first));
        return;
      }
      e.preventDefault(); if (!complete()) { ta.setRangeText("  ", ta.selectionStart, ta.selectionEnd, "end"); ta.dispatchEvent(new Event("input")); }
    }
    if (e.key === "Escape") ta.blur();
  });
  // ---- editing keys: Ctrl+/ comments lines, Ctrl+D copies a line down, Alt+Up and Alt+Down move lines, Ctrl+G goes
  // to a line, and brackets and quotes close themselves
  const put = (from, to, text, selFrom, selTo) => {   // replace a stretch of the code, keeping the browser's own undo where it can
    ta.focus(); ta.setSelectionRange(from, to);
    let done = false; try { done = document.execCommand("insertText", false, text); } catch (e) {}
    if (!done || ta.value.slice(from, from + text.length) !== text) { ta.setRangeText(text, from, to, "end"); ta.dispatchEvent(new Event("input")); }
    ta.setSelectionRange(selFrom, selTo === undefined ? selFrom : selTo);
  };
  // the whole lines the selection touches
  const linesAt = () => { const a = ta.selectionStart, b = ta.selectionEnd, from = code.lastIndexOf("\n", a - 1) + 1, last = b > a && code[b - 1] === "\n" ? b - 1 : b; let to = code.indexOf("\n", last); if (to < 0) to = code.length; return { from, to, text: code.slice(from, to) }; };
  const PAIRS = { "[": "]", "(": ")", '"': '"' };
  ta.addEventListener("keydown", e => {
    const mod = e.ctrlKey || e.metaKey, a = ta.selectionStart, b = ta.selectionEnd, key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (mod && key === "/") {
      e.preventDefault(); const L = linesAt(), rows = L.text.split("\n"), all = rows.every(r => !r.trim() || /^\s*--/.test(r));
      const out = rows.map(r => !r.trim() ? r : all ? r.replace(/^(\s*)-- ?/, "$1") : r.replace(/^(\s*)/, "$1-- ")).join("\n");
      put(L.from, L.to, out, L.from, L.from + out.length); return;
    }
    if (mod && key === "d") { e.preventDefault(); const L = linesAt(); put(L.to, L.to, "\n" + L.text, a + L.text.length + 1, b + L.text.length + 1); return; }
    if (e.altKey && (key === "ArrowUp" || key === "ArrowDown")) {
      e.preventDefault(); const L = linesAt();
      if (key === "ArrowUp") { if (L.from === 0) return; const from = code.lastIndexOf("\n", L.from - 2) + 1, above = code.slice(from, L.from - 1); put(from, L.to, L.text + "\n" + above, a - above.length - 1, b - above.length - 1); }
      else { if (L.to >= code.length) return; let to = code.indexOf("\n", L.to + 1); if (to < 0) to = code.length; const below = code.slice(L.to + 1, to); put(L.from, to, below + "\n" + L.text, a + below.length + 1, b + below.length + 1); }
      return;
    }
    if (mod && key === "g") {
      e.preventDefault(); const n = parseInt(prompt("Go to line", String(lineOfOffset(a))), 10); if (!(n > 0)) return;
      const rows = code.split("\n"), k = Math.min(rows.length, n), at = rows.slice(0, k - 1).reduce((sum, r) => sum + r.length + 1, 0);
      ta.focus(); ta.setSelectionRange(at, at); goLine(k); return;
    }
    // Ctrl+Up and Ctrl+Down step the number the caret is in by its last decimal place (with Shift, ten of them): the
    // slider's work from the keyboard, one edit each, so Ctrl+Z takes a step back
    if (mod && !e.altKey && (key === "ArrowUp" || key === "ArrowDown") && a === b) {
      const n = lineOfOffset(a) - 1, from = code.lastIndexOf("\n", a - 1) + 1, col = a - from, t = numbersIn(lines[n] || "").find(x => col >= x.col && col <= x.col + x.text.length);
      if (!t) return;
      e.preventDefault();
      const dec = (t.text.split(".")[1] || "").length, step = Math.pow(10, -dec) * (e.shiftKey ? 10 : 1), text = fmtV(parseFloat(t.text) + (key === "ArrowUp" ? step : -step), dec);
      put(from + t.col, from + t.col + t.text.length, text, Math.min(from + t.col + text.length, a + text.length - t.text.length));
      return;
    }
    if (mod || e.altKey) return;
    // Enter keeps the line's indent, and goes one step in after a line that opens a part, an assembly, a profile or a
    // bracket left open, so a part's features line up under it without counting spaces
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing && a === b) {
      const from = code.lastIndexOf("\n", a - 1) + 1, before = code.slice(from, a).replace(/--.*$/, ""), indent = /^\s*/.exec(code.slice(from, a))[0];
      const opens = /:\s*(?:part|assembly)\b[^\]]*$/.test(before.trimEnd()) || /\bprofile\s*$/.test(before) || /[[|]\s*$/.test(before);
      e.preventDefault(); const text = "\n" + indent + (opens ? "  " : ""); put(a, b, text, a + text.length); return;
    }
    // a bracket or a quote brings its partner (and wraps what is selected); typing the partner steps over it; Backspace takes both
    if (PAIRS[e.key] && (a !== b || !code[a] || /[\s\])},]/.test(code[a])) && !(e.key === '"' && a === b && /[\w"]/.test(code[a - 1] || ""))) { e.preventDefault(); put(a, b, e.key + code.slice(a, b) + PAIRS[e.key], a + 1, b + 1); return; }
    if ((e.key === "]" || e.key === ")" || e.key === '"') && a === b && code[a] === e.key) { e.preventDefault(); ta.setSelectionRange(a + 1, a + 1); return; }
    if (e.key === "Backspace" && a === b && a > 0 && PAIRS[code[a - 1]] && code[a] === PAIRS[code[a - 1]]) { e.preventDefault(); put(a - 1, a + 1, "", a - 1); }
  });
  // ---- Tab completes the word before the cursor: the modelling words, Sprout's words and the names in the code.
  // One match finishes it; several finish what they share and are listed under the line
  function complete() {
    const at = ta.selectionStart; if (ta.selectionEnd !== at) return false;
    const m = /[A-Za-z][\w-]*$/.exec(code.slice(0, at)); if (!m) return false;
    const stem = m[0], names = new Set([...(opts.words ? opts.words() : []), ...(code.match(/^\s*[a-z][\w-]*(?=\s*:)/gim) || []).map(s => s.trim())]);
    const found = [...names].filter(w => w.startsWith(stem) && w !== stem).sort((a, b) => a.length - b.length || a.localeCompare(b));
    if (!found.length) return false;
    let common = found[0]; for (const w of found) while (!w.startsWith(common)) common = common.slice(0, -1);
    if (common.length > stem.length) { ta.setRangeText(common.slice(stem.length), at, at, "end"); ta.dispatchEvent(new Event("input")); }
    if (found.length > 1) hint(found.slice(0, 12).join("   ") + (found.length > 12 ? "   …" : ""));
    return true;
  }
  // a line of help just under the cursor's line, gone on the next key
  function hint(text) {
    const line = lineOfOffset(ta.selectionStart) - 1, col = ta.selectionStart - code.lastIndexOf("\n", ta.selectionStart - 1) - 1;
    let el = $("#edHint"); if (!el) { el = document.createElement("div"); el.id = "edHint"; ovIn.appendChild(el); }
    el.textContent = text; el.hidden = !text;
    el.style.left = (PADL + Math.max(0, col - 2) * CH) + "px"; el.style.top = (PADT + (line + 1) * LH + 2) + "px";
  }
  ta.addEventListener("keydown", e => { if (e.key !== "Tab") hint(""); });
  // ---- inside a word's brackets, its inputs show above the line: the word just before the innermost open [
  function signature() {
    let el = $("#edSig"); if (!el) { el = document.createElement("div"); el.id = "edSig"; ovIn.appendChild(el); }
    el.hidden = true;
    const at = ta.selectionStart, start = code.lastIndexOf("\n", at - 1) + 1, before = code.slice(start, at);
    // out from the cursor, bracket by bracket, to the first open [ with a word that has a signature just before it
    let depth = 0, m = null, text = null;
    for (let i = before.length - 1; i >= 0 && !text; i--) {
      const c = before[i];
      if (c === "]" || c === ")") depth++;
      else if (c === "[" || c === "(") {
        if (depth > 0) { depth--; continue; }
        if (c === "[") { m = /([a-z][\w-]*)\s*$/.exec(before.slice(0, i)); text = m && opts.signature && opts.signature(m[1]); }
      }
    }
    if (!text) return;
    const line = lineOfOffset(at) - 1;
    el.textContent = text; el.hidden = false;
    el.style.left = (PADL + m.index * CH) + "px"; el.style.top = (PADT + (line - 1) * LH - 2) + "px";
  }
  // the line under the pointer, for the page to light what that line made
  let hoverLine = 0;
  ta.addEventListener("mousemove", e => {
    const r = ta.getBoundingClientRect(), n = Math.floor((e.clientY - r.top + ta.scrollTop - PADT) / LH) + 1;
    if (n !== hoverLine) { hoverLine = n; opts.onHoverLine && opts.onHoverLine(n >= 1 && n <= lines.length ? n : 0); }
  });
  ta.addEventListener("mouseleave", () => { hoverLine = 0; opts.onHoverLine && opts.onHoverLine(0); });
  const cursorMoved = () => { brackets(); signature(); opts.onCursor && opts.onCursor(lineOfOffset(ta.selectionStart)); };
  for (const ev of ["click", "keyup"]) ta.addEventListener(ev, cursorMoved);
  // ---- the bracket at the cursor and its partner, outlined; strings and comments don't count
  function brackets() {
    let box = $("#brk"); if (!box) { box = document.createElement("div"); box.id = "brk"; ovIn.appendChild(box); }
    box.innerHTML = "";
    const at = ta.selectionStart; if (ta.selectionEnd !== at) return;
    const OPEN = "([", CLOSE = ")]", skip = new Uint8Array(code.length);
    for (let i = 0, inStr = false; i < code.length; i++) {   // mark what is inside "text" or after --
      const c = code[i];
      if (inStr) { skip[i] = 1; if (c === "\\") { skip[++i] = 1; } else if (c === '"') inStr = false; continue; }
      if (c === '"') { skip[i] = 1; inStr = true; continue; }
      if (c === "-" && code[i + 1] === "-") { while (i < code.length && code[i] !== "\n") skip[i++] = 1; }
    }
    let i = [at - 1, at].find(k => k >= 0 && k < code.length && !skip[k] && (OPEN + CLOSE).includes(code[k]));
    if (i === undefined) return;
    const c = code[i], open = OPEN.includes(c), want = open ? CLOSE[OPEN.indexOf(c)] : OPEN[CLOSE.indexOf(c)], step = open ? 1 : -1;
    let depth = 0, j = i;
    for (; j >= 0 && j < code.length; j += step) {
      if (skip[j]) continue;
      if (code[j] === c) depth++; else if (code[j] === want && --depth === 0) break;
    }
    const put = (k, ok) => { const before = code.slice(0, k), line = before.split("\n").length - 1, col = k - before.lastIndexOf("\n") - 1;
      box.insertAdjacentHTML("beforeend", `<span class="brk${ok ? "" : " bad"}" style="left:${PADL + col * CH}px;top:${PADT + line * LH}px;width:${CH}px;height:${LH}px"></span>`); };
    const found = j >= 0 && j < code.length;
    put(i, found); if (found) put(j, true);
  }
  const lineOfOffset = o => code.slice(0, o).split("\n").length;
  const offsetOf = (line, col) => { let o = 0; for (let i = 0; i < line; i++) o += lines[i].length + 1; return o + col; };
  function goLine(n, flash = true) {
    const top = (n - 1) * LH;
    if (top < ta.scrollTop + LH || top > ta.scrollTop + ta.clientHeight - 3 * LH) ta.scrollTop = Math.max(0, top - ta.clientHeight / 3);
    const el = hlIn.children[n - 1]; if (el && flash) { el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); }
  }

  // ---- numbers you drag or click: a drag sideways changes the number, live (Alt or Shift for fine); a click puts the
  // caret there and opens the number's slider
  function numbers() {
    if (drag) return;
    const first = Math.max(0, Math.floor((ta.scrollTop - PADT) / LH) - 2), last = Math.min(lines.length - 1, Math.ceil((ta.scrollTop + ta.clientHeight) / LH) + 2);
    let html = "";
    for (let i = first; i <= last; i++) for (const t of numbersIn(lines[i])) html += `<span class="num" data-l="${i}" data-c="${t.col}" data-n="${t.text.length}" style="left:${PADL + t.col * CH}px;top:${PADT + i * LH}px;width:${t.text.length * CH}px"></span>`;
    ovNums.innerHTML = html;
  }
  ovIn.addEventListener("pointerdown", e => {
    const n = e.target.closest(".num");
    if (n) {
      if (e.button) return;   // the left button, a finger or a pen; a right click's menu would swallow the pointerup
      e.preventDefault();
      const again = !!sl && sl.line === +n.dataset.l && sl.col === +n.dataset.c;
      settle(); if (!n.isConnected) return;
      const line = +n.dataset.l, col = +n.dataset.c, text = lines[line].substr(col, +n.dataset.n);
      drag = { line, col, len: text.length, len0: text.length, orig: parseFloat(text), dec: (text.split(".")[1] || "").length, x0: e.clientX, y0: e.clientY, top0: ta.scrollTop, moved: false, el: n, touch: e.pointerType === "touch", again };
      n.classList.add("drag"); try { n.setPointerCapture(e.pointerId); } catch (err) {}
      addEventListener("pointermove", dragMove); addEventListener("pointerup", dragEnd); addEventListener("pointercancel", dragEnd);
      return;
    }
    const g = e.target.closest(".ghost"); if (g) { e.preventDefault(); opts.onGhost && opts.onGhost(+g.dataset.l + 1); }
  });
  // a double click selects the number, as anywhere else
  ovIn.addEventListener("dblclick", e => {
    const n = e.target.closest(".num"); if (!n) return;
    closeSlider(); const at = offsetOf(+n.dataset.l, +n.dataset.c); ta.focus({ preventScroll: true }); ta.setSelectionRange(at, at + +n.dataset.n); cursorMoved();
  });
  // a number as text with `dec` decimals, and never a minus zero
  const fmtV = (v, dec) => { const t = dec ? v.toFixed(dec) : String(Math.round(v)); return +t ? t : t.replace("-", ""); };
  // a mouse moving with no button down has let go where it couldn't be seen (under a menu, say): the drag is over
  const letGo = e => e.pointerType === "mouse" && !e.buttons;
  function dragMove(e) {
    if (!drag) return;
    if (letGo(e)) return dragEnd({ type: "settle" });
    const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
    if (!drag.moved && !drag.pan) {
      // a finger going up or down from a number scrolls the code, as it does from anywhere else in it
      if (drag.touch && Math.abs(dy) > 5 && Math.abs(dy) > Math.abs(dx)) drag.pan = true;
      else if (Math.abs(dx) < 3 || (drag.touch && Math.abs(dy) > Math.abs(dx))) return;
    }
    if (drag.pan) { ta.scrollTop = drag.top0 - dy; return; }
    if (!drag.moved) { drag.moved = true; opts.onDragStart && opts.onDragStart(); }
    const fine = e.altKey || e.shiftKey, base = drag.dec > 0 ? Math.pow(10, -drag.dec) : Math.max(1, Math.pow(10, Math.floor(Math.log10(Math.abs(drag.orig) || 1)) - 1));
    const step = fine ? base / 10 : base, places = step < 1 ? Math.max(drag.dec, Math.round(-Math.log10(step))) : 0;
    const text = fmtV(drag.orig + Math.round(dx / (fine ? 7 : 4)) * step, places);
    setText(drag, text);
    tip.style.display = "block"; tip.style.left = e.clientX + "px"; tip.style.top = e.clientY + "px"; tip.textContent = text;
    opts.onChange(code, { dragging: true });
  }
  // a number's new text, in the code and its highlighting; the textarea is left as it was until the drag ends
  function setText(d, text) {
    const s = lines[d.line]; lines[d.line] = s.slice(0, d.col) + text + s.slice(d.col + d.len); d.len = text.length;
    code = lines.join("\n"); hlIn.children[d.line].innerHTML = highlightLine(lines[d.line]); if (d.el) d.el.style.width = text.length * CH + "px";
  }
  // ... and then takes the whole drag as one edit of its own when it has the focus, so Ctrl+Z brings the old number back
  // and the caret stays by the number. Without the focus it is only set, and its caret is left alone (setting a
  // selection gives a text box the focus in Safari, and on a phone that brings up the keyboard)
  function commit(d) {
    if (ta.value === code) return;
    const top = ta.scrollTop, left = ta.scrollLeft, at = offsetOf(d.line, d.col), focused = document.activeElement === ta;
    if (focused) { quiet = true; ta.setSelectionRange(at, at + d.len0); document.execCommand("insertText", false, lines[d.line].substr(d.col, d.len)); quiet = false; }
    if (ta.value !== code) ta.value = code;
    if (focused) ta.setSelectionRange(at + d.len, at + d.len);
    d.len0 = d.len; ta.scrollTop = top; ta.scrollLeft = left;
  }
  function dragEnd(e) {
    removeEventListener("pointermove", dragMove); removeEventListener("pointerup", dragEnd); removeEventListener("pointercancel", dragEnd); tip.style.display = "none";
    const d = drag; drag = null; if (!d) return; d.el.classList.remove("drag");
    // a click: the caret where it landed in the number, and the number's slider. A tap on a phone leaves the keyboard
    // down unless the code already has it or the number's slider was already open; Shift and a click selects up to there
    if (!d.moved && !d.pan && e.type === "pointerup") {
      const k = Math.max(0, Math.min(d.len, Math.round((e.clientX - d.el.getBoundingClientRect().left) / CH))), at = offsetOf(d.line, d.col + k);
      if (e.shiftKey && !d.touch) { ta.focus({ preventScroll: true }); const a = ta.selectionDirection === "backward" ? ta.selectionEnd : ta.selectionStart; ta.setSelectionRange(Math.min(a, at), Math.max(a, at), at < a ? "backward" : "forward"); cursorMoved(); return; }
      if (!d.touch || d.again || document.activeElement === ta) { ta.focus({ preventScroll: true }); ta.setSelectionRange(at, at); cursorMoved(); }
      openSlider(d.line, d.col, d.len); return;   // nothing changed, so the numbers stay as they are (a double click needs them)
    }
    if (d.moved) { commit(d); opts.onDragEnd && opts.onDragEnd(); }
    paint();
  }

  // ---- click a number for a slider just under it: 0 to twice the number (a negative one: twice it to 0; a 0 that can
  // take a sign: either side), in steps of its last decimal place. The code and the model follow the knob; let go at
  // an end and the range moves on. A key, or a press anywhere else, puts it away
  const slider = document.createElement("div"); slider.id = "numSlider"; slider.hidden = true; slider.setAttribute("aria-hidden", "true");
  slider.innerHTML = `<span></span><i><b></b></i><span></span>`; ovIn.appendChild(slider);
  const [sLo, sTrack, sHi] = slider.children, sKnob = sTrack.firstChild;
  let sl = null;
  function rangeOf(text, signable) {
    const v = parseFloat(text), dec = (text.split(".")[1] || "").length, step = Math.pow(10, -dec);
    return { v, dec, step, lo: v > 0 ? 0 : v < 0 ? Math.min(2 * v, v - 10 * step) : signable ? -10 * step : 0, hi: v > 0 ? Math.max(2 * v, v + 10 * step) : v < 0 ? 0 : 10 * step };
  }
  function openSlider(line, col, len) {
    sl = { line, col, len, len0: len, on: false, grab: 0, ...rangeOf(lines[line].substr(col, len), SIGNED.test(lines[line].slice(0, col).trimEnd())) };
    sLo.textContent = fmtV(sl.lo, sl.dec); sHi.textContent = fmtV(sl.hi, sl.dec);
    slider.hidden = false; knob(sl.v); place();
  }
  // under the number, centred and kept inside the code; above it when there is no room below (the bottom of the code,
  // of the screen, or a phone's keyboard)
  function place() {
    const w = slider.offsetWidth, h = slider.offsetHeight, x = PADL + (sl.col + sl.len / 2) * CH - w / 2, vv = window.visualViewport;
    slider.style.left = Math.max(ta.scrollLeft + 4, Math.min(x, ta.scrollLeft + ta.clientWidth - w - 4)) + "px";
    slider.style.top = (PADT + (sl.line + 1) * LH + 3) + "px";
    const r = slider.getBoundingClientRect(), box = ta.getBoundingClientRect();
    if (r.bottom > Math.min(vv ? vv.offsetTop + vv.height : innerHeight, box.bottom) - 4 && r.top - h - LH - 6 >= Math.max(0, box.top)) {
      slider.style.top = (PADT + sl.line * LH - h - 3) + "px";
      const sig = $("#edSig"); if (sig) sig.hidden = true;   // the word's inputs show there too; they are back at the next click or key
    }
    // a range too wide for the track to tell its steps apart moves by a round number of them instead (1, 2 or 5, then
    // tens of those), counted from the number as it was: 1080 on 0 to 2160 goes 1090, 1100, not 1094, 1109
    const per = Math.max(1, (sl.hi - sl.lo) / sl.step / (sTrack.offsetWidth || 150)), p = Math.pow(10, Math.floor(Math.log10(per)));
    sl.snap = sl.step * p * (per / p >= 5 ? 5 : per / p >= 2 ? 2 : 1);
  }
  function knob(v) { sKnob.style.left = (100 * (v - sl.lo) / (sl.hi - sl.lo)) + "%"; }
  function closeSlider() { if (!sl) return; slid(); sl = null; slider.hidden = true; }
  slider.addEventListener("pointerdown", e => {
    e.preventDefault();   // the code keeps the focus
    if (!sl || e.button || (sl.on && !e.isPrimary)) return;   // a second finger changes nothing
    slid();   // (a slide whose end never arrived ends here)
    try { slider.setPointerCapture(e.pointerId); } catch (err) {}
    // the knob taken hold of anywhere on it stays where it is; a press on the track brings it there
    const k = sKnob.getBoundingClientRect(), off = e.clientX - k.left - k.width / 2;
    sl.grab = Math.abs(off) <= k.width ? off : 0; sl.len0 = sl.len; sl.on = true;
    slider.classList.add("drag"); opts.onDragStart && opts.onDragStart(); slide(e);
  });
  slider.addEventListener("pointermove", slide);
  function slide(e) {
    if (!sl || !sl.on) return;
    if (e.type === "pointermove" && letGo(e)) return slid();
    const r = sTrack.getBoundingClientRect(), f = Math.max(0, Math.min(1, (e.clientX - sl.grab - r.left) / r.width)), raw = sl.lo + f * (sl.hi - sl.lo);
    const text = fmtV(f <= 0 ? sl.lo : f >= 1 ? sl.hi : Math.max(sl.lo, Math.min(sl.hi, sl.v + Math.round((raw - sl.v) / sl.snap) * sl.snap)), sl.dec);
    knob(+text);
    if (text === lines[sl.line].substr(sl.col, sl.len)) return;
    setText(sl, text); numbers(); opts.onChange(code, { dragging: true });
  }
  function slid() {
    if (!sl || !sl.on) return;
    sl.on = false; slider.classList.remove("drag");
    commit(sl); paint(); opts.onDragEnd && opts.onDragEnd();
    const text = lines[sl.line].substr(sl.col, sl.len);
    if (+text && (text === sLo.textContent || text === sHi.textContent)) openSlider(sl.line, sl.col, sl.len);
  }
  for (const ev of ["pointerup", "pointercancel"]) slider.addEventListener(ev, slid);
  // whatever else is about to change the code first ends a drag or a slide still in hand, so the textarea has it
  function settle() { if (drag) dragEnd({ type: "settle" }); closeSlider(); }
  // a press anywhere else puts the slider away (a number's own press does that itself), and so does any key but Shift,
  // Ctrl, Alt and ⌘; Escape then goes no further, so it doesn't also leave the code or clear the selection
  addEventListener("pointerdown", e => { const t = e.target; if (sl && !(t instanceof Element && (slider.contains(t) || t.closest(".num")))) closeSlider(); }, true);
  addEventListener("keydown", e => { if (/^(Shift|Control|Alt|Meta)$/.test(e.key)) return; const open = !!sl; settle(); if (open && e.key === "Escape") e.stopPropagation(); }, true);

  // ---- each line's feature ghosted at its end
  function paintGhosts() {
    let html = "";
    for (const [line, g] of ghosts) {
      const l = lines[line - 1]; if (l === undefined) continue;
      html += `<span class="ghost ${g.kind || ""}" data-l="${line - 1}"${g.full ? ` title="${esc(g.full).replace(/"/g, "&quot;")}"` : ""} style="left:${PADL + (l.length + 2) * CH}px;top:${PADT + (line - 1) * LH}px">${esc(g.text)}</span>`;
    }
    // the error, at the end of its line, where you are looking
    const el = errLine && lines[errLine - 1];
    if (el !== undefined && el !== false && errText) html += `<span class="ghost errnote" style="left:${PADL + (el.length + 2) * CH}px;top:${PADT + (errLine - 1) * LH}px" title="${esc(errText).replace(/"/g, "&quot;")}">✕ ${esc(errText.length > 90 ? errText.slice(0, 88) + "…" : errText)}</span>`;
    ovVals.innerHTML = html;
  }

  measure();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); paint(); });
  const sized = () => { measure(); numbers(); if (sl) place(); };
  addEventListener("resize", sized); if (window.visualViewport) visualViewport.addEventListener("resize", sized);   // a phone's keyboard coming up
  return {
    get code() { return code; }, setCode, goLine, measure,
    // the whole text replaced at once, keeping the scroll (the rename tool; the browser's own undo is far too slow for
    // an edit across many lines in a big model, so the app keeps that one step itself)
    replaceAll(text) {
      const keep = ta.scrollTop; let a = 0, b = 0; const n = Math.min(code.length, text.length);
      while (a < n && code[a] === text[a]) a++;
      while (b < n - a && code[code.length - 1 - b] === text[text.length - 1 - b]) b++;
      ta.setRangeText(text.slice(a, text.length - b), a, code.length - b, "start"); code = ta.value; ta.scrollTop = keep; paint();
    },
    // the name the cursor is on, if any
    wordAtCursor() { const a = ta.selectionStart, b = ta.selectionEnd; if (b > a) return code.slice(a, b).trim(); const L = code.lastIndexOf("\n", a - 1) + 1; let i = a, j = a; while (i > L && /[\w-]/.test(code[i - 1])) i--; while (j < code.length && /[\w-]/.test(code[j])) j++; return code.slice(i, j); },
    // go to a line and select a number written on it (a dimension clicked in the view), ready to type over
    selectNumber(n, text) {
      goLine(n); const want = String(text).replace(/^[^\d-]+/, ""), lines = code.split("\n"), line = lines[n - 1] || "";
      const at = [...line.split("--")[0].matchAll(/-?\d+(?:\.\d+)?/g)].find(m => +m[0] === +want); if (!at) return false;
      const start = lines.slice(0, n - 1).reduce((s, l) => s + l.length + 1, 0) + at.index;
      ta.focus({ preventScroll: true }); ta.setSelectionRange(start, start + at[0].length); return true;
    },
    setGhosts(m) { ghosts = m; paintGhosts(); },
    setError(n, text = "") { errLine = n; errText = text; marks(); paintGhosts(); },
    select(n, go = true) { selLine = n; marks(); if (n && go) goLine(n); },
    markFresh(a, b) { fresh = [a, b]; marks(); },
    // drag a number from code, as a test or a walkthrough would: the first number on that line, set to `value`
    setNumber(line, index, value) { const t = numbersIn(lines[line - 1])[index]; if (!t) return false; const d = { line: line - 1, col: t.col, len: t.text.length, len0: t.text.length }; setText(d, String(value)); commit(d); paint(); opts.onChange(code, { dragging: true }); return true; },
    insertAtCursor(text) {
      const at = ta.selectionStart || code.length, lineEnd = code.indexOf("\n", at), pos = lineEnd < 0 ? code.length : lineEnd;
      ta.focus(); ta.setSelectionRange(pos, pos); ta.setRangeText("\n" + text, pos, pos, "end"); ta.dispatchEvent(new Event("input"));
      return lineOfOffset(pos + 1);
    },
    cursorLine: () => lineOfOffset(ta.selectionStart),
    get dragging() { return !!drag; },
    get slider() { return sl && { line: sl.line + 1, lo: sl.lo, hi: sl.hi, step: sl.step, snap: sl.snap }; },
  };
}
