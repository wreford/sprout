// The code editor, taken from Greenhouse (sprout3/ide.js): a textarea over its own highlighting, with a layer above it
// for numbers you drag and each line's value ghosted at its end. The language is Sprout and the values are the
// features each line made.
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// ===================================================================== highlighting
// Sprout: `--` comments, "text" (with [bits] worked in), numbers, #colours, kebab-case names
const KEYWORDS = new Set(["else", "with", "collect", "keep", "fold", "each", "times", "range", "match", "cond", "and", "or", "not", "print", "pi", "true", "false", "any", "first", "last", "length", "windows", "collect-flat", "sin", "cos", "sqrt", "abs", "round", "max", "min"]);
// the modelling words, by kind: what makes features, the shapes, the planes and directions, and the mates
const FEATURES = new Set(["part", "assembly", "add", "extrude", "cut", "revolve", "revolve-cut", "loft", "section", "fillet", "chamfer", "hole", "pattern", "circular", "mirror", "mirror-body", "connector", "profile"]);
const SHAPES = new Set(["rect", "circle", "slot", "polygon", "poly", "point", "line", "arc", "horizontal", "vertical", "length", "distance", "across", "upward", "radius", "equal", "parallel", "perpendicular", "tangent", "same"]);
const PLACES = new Set(["top", "front", "side", "plane-through", "x", "y", "z", "radians", "degrees"]);
const MATES = new Set(["fixed", "coincident", "concentric", "hinge", "slider"]);
const MODELING = new Set([...FEATURES, ...SHAPES, ...PLACES, ...MATES]);
const kindOf = t => FEATURES.has(t) ? "a" : SHAPES.has(t) ? "sh" : PLACES.has(t) ? "pl" : "mt";
const TOKEN = /(--.*$)|("(?:[^"\\]|\\.)*"?)|(#[0-9a-fA-F]{3,8}\b|\b\d+(?:\.\d+)?\b)|([A-Za-z_][\w]*(?:-[A-Za-z_][\w]*)*)|(\.\.|[-+*/%=<>!&|?:@]+)|([\[\]()])/g;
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
    else if (word) out += t === "true" || t === "false" ? `<i class="bo">${t}</i>` : KEYWORDS.has(t) ? `<i class="k">${t}</i>` : MODELING.has(t) ? `<i class="${kindOf(t)}">${t}</i>` : /^\s*$/.test(line.slice(0, m.index)) && /^\s*:/.test(line.slice(TOKEN.lastIndex)) ? `<i class="m">${t}</i>` : esc(t);
    else if (op) out += `<i class="o">${esc(t)}</i>`;
  }
  return out + esc(line.slice(at));
}
// the numbers on a line that can be dragged: not inside strings or comments, not part of a name; a minus sign that
// starts the number goes with it
export function numbersIn(line) {
  const out = []; let m;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(line))) {
    if (m[1]) break;
    if (!m[3] || m[3][0] === "#") continue;
    let col = m.index, text = m[3];
    const before = line.slice(0, col).trimEnd();
    if (line[col - 1] === "-" && /(^|[(\[,:=])$/.test(before.slice(0, -1).trimEnd())) { col--; text = "-" + text; }
    out.push({ col, text });
  }
  return out;
}

// ===================================================================== the editor
export function createEditor(opts) {
  const $ = s => document.querySelector(s);
  const ta = $("#ta"), hlIn = $("#hlIn"), gutIn = $("#gutIn"), ovIn = $("#ovIn"), ovNums = $("#ovNums"), ovVals = $("#ovVals"), tip = $("#tip");
  let code = "", lines = [], CH = 7.8, LH = 20, PADT = 12, PADL = 12;
  let ghosts = new Map(), errLine = 0, errText = "", selLine = 0, fresh = [0, 0], drag = null;

  function measure() {
    const s = document.createElement("span"); s.style.cssText = "position:absolute;visibility:hidden;white-space:pre"; s.style.font = getComputedStyle(ta).font; s.textContent = "0".repeat(100);
    $("#codeBox").appendChild(s); CH = s.getBoundingClientRect().width / 100 || 7.8; s.remove();
    const cs = getComputedStyle(ta); LH = parseFloat(cs.lineHeight) || 20; PADT = parseFloat(cs.paddingTop) || 12; PADL = parseFloat(cs.paddingLeft) || 12;
  }
  function paint() {
    lines = code.split("\n");
    hlIn.innerHTML = lines.map(l => `<div>${l ? highlightLine(l) : " "}</div>`).join("");
    gutIn.innerHTML = lines.map((_, i) => `<div>${i + 1}</div>`).join("");
    marks(); numbers(); paintGhosts(); brackets();
  }
  function marks() {
    const g = gutIn.children, h = hlIn.children;
    for (let i = 0; i < g.length; i++) {
      const n = i + 1; g[i].className = n === errLine ? "err" : "";
      h[i].classList.toggle("sel", n === selLine); h[i].classList.toggle("errline", n === errLine); h[i].classList.toggle("fresh", n >= fresh[0] && n <= fresh[1]);
    }
  }
  function setCode(c, keepScroll = true) {
    code = c;
    if (ta.value !== c) { const s = ta.scrollTop; ta.value = c; ta.scrollTop = keepScroll ? s : 0; if (!keepScroll) ta.scrollLeft = 0; ta.dispatchEvent(new Event("scroll")); }
    paint();
  }

  ta.addEventListener("input", () => { setTimeout(signature);
    code = ta.value; fresh = [0, 0]; paint(); opts.onChange(code, { typed: true }); });
  // the overlays only ever move with the textarea; anything else scrolling them (a scrollIntoView) is put back
  for (const el of [$("#ov"), $("#hl")]) el.addEventListener("scroll", () => { el.scrollLeft = 0; el.scrollTop = 0; });
  ta.addEventListener("scroll", () => { const t = `translate(${-ta.scrollLeft}px,${-ta.scrollTop}px)`; hlIn.style.transform = t; ovIn.style.transform = t; gutIn.style.transform = `translateY(${-ta.scrollTop}px)`; requestAnimationFrame(numbers); });
  ta.addEventListener("keydown", e => {
    if (e.key === "Tab" && !e.shiftKey) { e.preventDefault(); if (!complete()) { ta.setRangeText("  ", ta.selectionStart, ta.selectionEnd, "end"); ta.dispatchEvent(new Event("input")); } }
    if (e.key === "Escape") ta.blur();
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

  // ---- numbers you drag: a click puts the caret there; a drag sideways changes the number, live; Alt or Shift for fine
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
      e.preventDefault();
      const line = +n.dataset.l, col = +n.dataset.c, text = lines[line].substr(col, +n.dataset.n);
      drag = { line, col, len: text.length, orig: parseFloat(text), dec: (text.split(".")[1] || "").length, x0: e.clientX, moved: false, el: n };
      n.classList.add("drag"); n.setPointerCapture && n.setPointerCapture(e.pointerId);
      addEventListener("pointermove", dragMove); addEventListener("pointerup", dragEnd, { once: true });
      return;
    }
    const g = e.target.closest(".ghost"); if (g) { e.preventDefault(); opts.onGhost && opts.onGhost(+g.dataset.l + 1); }
  });
  function dragMove(e) {
    if (!drag) return;
    const dx = e.clientX - drag.x0; if (!drag.moved && Math.abs(dx) < 3) return;
    if (!drag.moved) { drag.moved = true; opts.onDragStart && opts.onDragStart(); }
    const fine = e.altKey || e.shiftKey, base = drag.dec > 0 ? Math.pow(10, -drag.dec) : Math.max(1, Math.pow(10, Math.floor(Math.log10(Math.abs(drag.orig) || 1)) - 1));
    const step = fine ? base / 10 : base, places = step < 1 ? Math.max(drag.dec, Math.round(-Math.log10(step))) : 0;
    const v = drag.orig + Math.round(dx / (fine ? 7 : 4)) * step, text = places ? v.toFixed(places) : String(Math.round(v));
    replaceNumber(drag, text);
    tip.style.display = "block"; tip.style.left = e.clientX + "px"; tip.style.top = e.clientY + "px"; tip.textContent = text;
    opts.onChange(code, { dragging: true });
  }
  function replaceNumber(d, text) {
    const s = lines[d.line]; lines[d.line] = s.slice(0, d.col) + text + s.slice(d.col + d.len); d.len = text.length;
    code = lines.join("\n"); const top = ta.scrollTop; ta.value = code; ta.scrollTop = top;
    hlIn.children[d.line].innerHTML = highlightLine(lines[d.line]); if (d.el) d.el.style.width = text.length * CH + "px";
  }
  function dragEnd() {
    removeEventListener("pointermove", dragMove); tip.style.display = "none";
    const d = drag; drag = null; if (!d) return; d.el.classList.remove("drag");
    if (!d.moved) { ta.focus(); const at = offsetOf(d.line, d.col + d.len); ta.setSelectionRange(at, at); cursorMoved(); }
    else opts.onDragEnd && opts.onDragEnd();
    paint();
  }

  // ---- each line's feature ghosted at its end
  function paintGhosts() {
    let html = "";
    for (const [line, g] of ghosts) {
      const l = lines[line - 1]; if (l === undefined) continue;
      html += `<span class="ghost ${g.kind || ""}" data-l="${line - 1}" style="left:${PADL + (l.length + 2) * CH}px;top:${PADT + (line - 1) * LH}px">${esc(g.text)}</span>`;
    }
    // the error, at the end of its line, where you are looking
    const el = errLine && lines[errLine - 1];
    if (el !== undefined && el !== false && errText) html += `<span class="ghost errnote" style="left:${PADL + (el.length + 2) * CH}px;top:${PADT + (errLine - 1) * LH}px" title="${esc(errText)}">✕ ${esc(errText.length > 90 ? errText.slice(0, 88) + "…" : errText)}</span>`;
    ovVals.innerHTML = html;
  }

  measure();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); paint(); });
  addEventListener("resize", () => { measure(); numbers(); });
  return {
    get code() { return code; }, setCode, goLine, measure,
    setGhosts(m) { ghosts = m; paintGhosts(); },
    setError(n, text = "") { errLine = n; errText = text; marks(); paintGhosts(); },
    select(n) { selLine = n; marks(); if (n) goLine(n); },
    markFresh(a, b) { fresh = [a, b]; marks(); },
    // drag a number from code, as a test or a walkthrough would: the first number on that line, set to `value`
    setNumber(line, index, value) { const t = numbersIn(lines[line - 1])[index]; if (!t) return false; replaceNumber({ line: line - 1, col: t.col, len: t.text.length }, String(value)); paint(); opts.onChange(code, { dragging: true }); return true; },
    insertAtCursor(text) {
      const at = ta.selectionStart || code.length, lineEnd = code.indexOf("\n", at), pos = lineEnd < 0 ? code.length : lineEnd;
      ta.focus(); ta.setSelectionRange(pos, pos); ta.setRangeText("\n" + text, pos, pos, "end"); ta.dispatchEvent(new Event("input"));
      return lineOfOffset(pos + 1);
    },
    cursorLine: () => lineOfOffset(ta.selectionStart),
    get dragging() { return !!drag; },
  };
}
