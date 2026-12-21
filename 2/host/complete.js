import {compareCanadianNumber} from './collation.js';
// (2.0's copy of 1.0's workspace/complete.js, made 13DEC2026, for capture's notes: decision 105)
// What a line of text names, and what could come next: one engine for the meeting minutes and the command line.
//   spans(text, k)            [{ from, to, type, id? }]: record ids (or id-shaped words that name none), people, dates,
//                             money, quantities, the minutes' line keywords and, in the command line, Sprout's tokens
//   complete(text, at, k)     { from, to, items: [{ label, insert, detail }] } at the cursor, or null
//   attach(el, k)             an editor: the text coloured in an overlay behind the box (which stays native, so typing,
//                             selection and undo are the browser's own), a list to pick from, and an id's title on hover
// k says what CORE knows: { mode: "notes" | "command", today, rec(id) → { title, status, open } | null, ids() → [id],
// people() → [name], person(word) → name | null, and for the command line wordOf(name) → its word and words(prev) →
// [[word, what]], the words that can follow prev (null: those that can start), field(word, name) and fields(word) the
// fields of the record or list a word names; term(word) a glossary entry by any of its names; open(id) opens a record }
import { MON, dayOf, isoOf, weekday, fdate } from "../../engine/time.js";

const KW = ["Action", "Decision", "Risk", "RFI", "Issue"];
const ID = /[a-z][a-z0-9]*(?:-[a-z0-9.]+)*-\d[\w.]*|[a-z][a-z0-9]*(?:-[a-z0-9]+)+/g;
const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const DAY_RE = "(?:sun(?:day)?|mon(?:day)?|tue(?:s|sday)?|wed(?:nesday)?|thu(?:rs|rsday)?|fri(?:day)?|sat(?:urday)?)";
const PHRASE = new RegExp(`\\b(?:today|tomorrow|(?:next |this )?${DAY_RE}|(?:in )?\\d+ (?:days?|weeks?|months?))\\b`, "gi");
const DATE = /\b\d{1,2}(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)\d{4}\b|\b\d{4}-\d\d-\d\d\b/gi;
const MONEY = /\$\s?\d[\d,]*(?:\.\d+)?(?:\s?[kmb]\b)?/gi;
const QTY = /\b\d+(?:\.\d+)?\s?(?:mm|cm|km|m²|m2|m³|m3|m|kg|kN|kPa|MPa|tonnes?|t|L|hours?|hrs?|h|wd)\b|\b\d+(?:\.\d+)?%/g;

// a phrase (fri, next mon, 3 weeks, tomorrow) as an ISO date, counted from today; a written date as itself; else null
export function phraseDate(s, today) {
  s = String(s || "").trim().toLowerCase(); const t = dayOf(today);
  const w = new RegExp(`^(next |this )?(${DAY_RE})$`).exec(s), n = /^(?:in )?(\d+) (day|week|month)s?$/.exec(s);
  if (s === "today") return today; if (s === "tomorrow") return isoOf(t + 1);
  if (w) { const want = DAYS.indexOf(w[2].slice(0, 3)); return isoOf(t + ((want - weekday(t) + 7) % 7) + (w[1] === "next " ? 7 : 0)); }
  if (n) { if (n[2] !== "month") return isoOf(t + +n[1] * (n[2] === "week" ? 7 : 1)); const d = new Date(today + "T12:00:00Z"); d.setUTCMonth(d.getUTCMonth() + +n[1]); return d.toISOString().slice(0, 10); }
  const m = /^(\d{1,2})([a-z]{3})(\d{4})$/.exec(s); if (m && MON.includes(m[2].toUpperCase())) return `${m[3]}-${String(MON.indexOf(m[2].toUpperCase()) + 1).padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  return /^\d{4}-\d\d-\d\d$/.test(s) ? s : null;
}

// the first date a line gives (written, or a phrase), with the words that gave it: { iso, text } or null
export function dateOf(line, today) {
  const ms = [DATE, PHRASE].flatMap(re => [...String(line).matchAll(re)]).sort((a, b) => a.index - b.index);
  for (const m of ms) { const iso = phraseDate(m[0], today); if (iso) return { iso, text: m[0] }; } return null;
}

// ---------------------------------------------------------------- spans
export function spans(text, k) {
  const out = [], add = (from, to, type, id, hint) => { if (to > from && !out.some(s => from < s.to && to > s.from)) out.push({ from, to, type, ...(id ? { id } : {}), ...(hint ? { hint } : {}) }); };
  const each = (re, f) => { re.lastIndex = 0; for (let m; (m = re.exec(text));) { f(m); if (!m[0].length) re.lastIndex++; } };
  if (k.mode === "command") {
    if (/^\s*\?/.test(text)) { add(0, text.length, "ask"); return out; }
    // fields given values (set, add, where, and 'record field value): each value checked against its field's type as it's typed
    const ctx = (/^\s*'?([\w.-]+)/.exec(text) || [])[1], VAL = `("(?:[^"\\\\]|\\\\.)*"?|(?:next|this) [a-z]+|end of [a-z]+|[@'$+-]?[\\w.²³-]+)`;
    const typed = (rec, name, m) => { const f = k.field && k.field(rec, name); if (!f) return;
      const raw = m[m.length - 1].replace(/!$/, ""), v = raw.replace(/^"|"$/g, ""), at = m.index + m[0].length - m[m.length - 1].length, c = check(f, v, raw[0] === '"', k);
      add(at, at + raw.length, c.ok ? c.type : "bad", null, c.hint); };
    each(new RegExp(`'([\\w.-]+) ([a-z][\\w-]*) ${VAL}`, "g"), m => typed(m[1], m[2], m));
    each(new RegExp(`([A-Za-z][\\w-]*)\\s*:\\s*${VAL}`, "g"), m => typed(ctx, m[1], m));
    each(/"(?:[^"\\]|\\.)*"?/g, m => { add(m.index, m.index + m[0].length, "str"); });
  } else each(/^[ \t]*(Action|Decision|Risk|RFI|Issue|Info)[ \t]*:/gim, m => add(m.index, m.index + m[0].length, "kw"));
  each(ID, m => { const id = m[0].replace(/\.+$/, ""); if (k.rec(id)) add(m.index, m.index + id.length, "id", id); else if (/-\d/.test(id) && !/^\d/.test(id)) add(m.index, m.index + id.length, "unknown", id); });
  each(DATE, m => add(m.index, m.index + m[0].length, "date")); each(PHRASE, m => add(m.index, m.index + m[0].length, "date"));
  each(MONEY, m => add(m.index, m.index + m[0].length, "money")); each(QTY, m => add(m.index, m.index + m[0].length, "qty"));
  for (const p of k.people()) for (let i = text.indexOf(p); i >= 0; i = text.indexOf(p, i + 1)) add(i, i + p.length, "person");
  each(/@[A-Za-z][\w-]*/g, m => { if (k.person(m[0].slice(1))) add(m.index, m.index + m[0].length, "person"); });
  // a term the glossary knows, by any of its names: its full form on hover
  each(/\b[A-Za-z][\w-]*\b/g, m => { const t = k.term && (k.mode === "command" || /^[A-Z]{2,4}s?$/.test(m[0])) && k.term(m[0].replace(/(?<=[A-Z])s$/, "")); if (t) add(m.index, m.index + m[0].length, k.mode === "command" ? "word" : "term", null, `${t[0]}: ${t[1]}`); });
  if (k.mode === "command") {
    const known = new Set(k.words(null).map(([w]) => w));
    each(/[A-Za-z][\w-]*/g, m => { const w = m[0]; add(m.index, m.index + w.length, k.person(w) ? "person" : known.has(w) ? "word" : "plain"); });
    each(/-?\d+(?:\.\d+)?/g, m => add(m.index, m.index + m[0].length, "num")); each(/[[\]():,|]/g, m => add(m.index, m.index + 1, "op"));
  }
  return out.sort((a, b) => a.from - b.from);
}

// a value for a field, checked against the field's type: { ok, type, hint }
function check(f, v, quoted, k) {
  const say = (ok, type, hint) => ({ ok, type, hint: `${f.label || f.k}: ${hint}` });
  if (f.type === "date") { const d = k.date ? k.date(v) : phraseDate(v, k.today); return d ? say(true, "date", d === "+wd" ? `${v}: working days from today` : fdate(d)) : say(false, "", `a date (19APR2027, tomorrow, fri, next mon, +3wd); ${v} isn't one`); }
  if (/^(num|money|pct|pct1)$/.test(f.type)) return quoted || !(Number.isFinite(+v) || (k.qty && k.qty(v))) ? say(false, "", `a number or a quantity, written without quotes`) : say(true, "num", "a number");
  if (f.type === "person") { const p = quoted ? (k.people().includes(v) && v) : k.person(v.replace(/^@/, "")); return p ? say(true, "person", p) : say(false, "", `a person CORE knows (@sam, or "Sam Okoro")`); }
  if (f.options && !f.options.includes(v)) return say(false, "", `one of ${f.options.join(", ")}`);
  if (f.type === "ref" && !k.rec(v.replace(/^'/, ""))) return say(false, "", `a record's id; ${v} isn't one`);
  return say(true, quoted ? "str" : "plain", f.type || "text");
}

// ---------------------------------------------------------------- completions at the cursor
const opensFirst = (k, ids) => ids.map(id => [id, k.rec(id)]).sort((a, b) => (b[1].open - a[1].open) || compareCanadianNumber(a[0],b[0]));
export function complete(text, at, k) {
  const before = text.slice(0, at), line = before.slice(before.lastIndexOf("\n") + 1), word = (/[@\w.-]*$/.exec(before) || [""])[0], from = at - word.length;
  const after = (/^[\w.-]*/.exec(text.slice(at)) || [""])[0], to = at + after.length, lc = word.toLowerCase();
  const res = items => items.length ? { from, to, items: items.slice(0, 12) } : null;
  // a date phrase just typed: the date it means (inside quotes, in the command line)
  const ph = new RegExp(`(?:^|[\\s"])((?:next |this )?${DAY_RE}|today|tomorrow|(?:in )?\\d+ (?:days?|weeks?|months?))$`, "i").exec(before);
  const quoted = (before.match(/"/g) || []).length % 2 === 1;
  if (ph && (k.mode !== "command" || quoted) && after === "") { const d = phraseDate(ph[1], k.today); if (d) return { from: at - ph[1].length, to: at, items: [{ label: fdate(d), insert: fdate(d), detail: `${ph[1]}: ${new Date(d + "T12:00:00Z").toLocaleDateString("en-CA", { weekday: "long", timeZone: "UTC" })}` }] }; }
  if (word.startsWith("@")) { const q = lc.slice(1); return res(k.people().filter(p => p.toLowerCase().split(/\s+/).some(w => w.startsWith(q))).map(p => ({ label: p, insert: k.mode === "command" ? k.wordOf(p) : p, detail: "a person" }))); }
  if (k.mode === "notes") {
    if (/^\s*[A-Za-z]{2,7}$/.test(line) && after === "") return res(KW.filter(w => w.toLowerCase().startsWith(lc) && w.toLowerCase() !== lc).map(w => ({ label: w + ":", insert: w + ": ", detail: "makes a record" })));
    const own = /^\s*(?:Action|RFI|Issue|Risk)\s*:\s*([A-Z][a-z]*)$/i.exec(line);
    if (own && word) return res(k.people().filter(p => p.toLowerCase().startsWith(lc) && p.toLowerCase() !== lc).map(p => ({ label: p, insert: p, detail: "owner" })));
    return word.includes("-") && /^[a-z]/.test(word) ? res(opensFirst(k, k.ids().filter(id => id.startsWith(word) && id !== word)).map(([id, r]) => ({ label: id, insert: id, detail: `${r.title} · ${r.status}` }))) : null;
  }
  // the command line: the words that can follow the one before, ids by prefix, people
  if (quoted || /^\d/.test(word)) return null;
  const br = /^\s*'?([\w.-]+)\s+(?:[\w-]+\s+)?(?:set|add|where)\s+\[([^\]]*)$/.exec(before);
  if (br && /(?:^|,)\s*[\w-]*$/.test(br[2]) && k.fields) return res(k.fields(br[1]).filter(f => f.k.startsWith(lc)).map(f => ({ label: f.k, insert: f.k + " : ", detail: `${f.label} · ${f.type || "text"}${f.now != null ? ` · now ${f.now}` : ""}` })));
  // (after a space, what can follow the word before: a record's verbs and fields, a date's words)
  const two = /(?:([@'$+\w.-]+)\s+)?([@'$+\w.-]+)\s+$/.exec(before.slice(0, from)) || [], prev = two[2] || null;
  if (!word && (!prev || /!$/.test(prev))) return null;
  const words = k.words(prev, two[1]).filter(([w]) => w.startsWith(lc) && w !== lc).map(([w, d]) => ({ label: w, insert: w, detail: d }));
  const ids = !word || (prev && k.words(prev).length) ? [] : opensFirst(k, k.ids().filter(id => id.startsWith(lc) && id !== lc)).map(([id, r]) => ({ label: id, insert: id, detail: `${r.title} · ${r.status}` }));
  return res(word.includes("-") ? [...ids, ...words] : [...words, ...ids]);
}

// ---------------------------------------------------------------- the editor
const esc = s => s.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
let seq = 0;
export function attach(el, k) {
  const n = ++seq, wrap = document.createElement("div"), hl = document.createElement("div"), inner = document.createElement("div"), list = document.createElement("ul"), tip = document.createElement("div");
  wrap.className = "cx"; hl.className = "cx-hl"; hl.setAttribute("aria-hidden", "true"); hl.appendChild(inner); list.className = "cx-list"; list.id = `cx-list-${n}`; list.setAttribute("role", "listbox"); list.hidden = true;
  tip.className = "cx-tip"; tip.setAttribute("role", "tooltip"); tip.id = `cx-tip-${n}`; tip.hidden = true;
  el.parentNode.insertBefore(wrap, el); wrap.append(hl, el, list, tip);
  const cs = getComputedStyle(el); for (const p of ["font", "letterSpacing", "lineHeight", "padding", "borderWidth", "borderStyle", "tabSize", "textIndent"]) hl.style[p] = cs[p];
  hl.style.borderColor = "transparent"; hl.classList.toggle("one", el.tagName === "INPUT"); el.classList.add("cx-in");
  el.setAttribute("aria-autocomplete", "list"); el.setAttribute("aria-controls", list.id); el.setAttribute("aria-expanded", "false"); if (el.tagName === "INPUT") el.setAttribute("role", "combobox");
  let got = null, on = 0, shut = null;
  // the text again, coloured, with a mark where the caret is (the list opens under it)
  const paint = () => { const t = el.value, caret = el.selectionEnd ?? t.length; let h = "", i = 0;
    const put = (a, b) => { h += caret >= a && caret < b ? esc(t.slice(a, caret)) + `<span class="cx-caret"></span>` + esc(t.slice(caret, b)) : esc(t.slice(a, b)); };
    for (const s of spans(t, k)) { put(i, s.from); h += `<span class="cx-t cx-${s.type}"${s.id ? ` data-id="${esc(s.id)}"` : ""}${s.hint ? ` data-hint="${esc(s.hint).replace(/"/g, "&quot;")}"` : ""}>`; put(s.from, s.to); h += `</span>`; i = s.to; }
    put(i, t.length); inner.innerHTML = h + (caret >= t.length ? `<span class="cx-caret"></span>` : "") + " "; scroll(); };
  const scroll = () => { inner.style.transform = `translate(${-el.scrollLeft}px,${-el.scrollTop}px)`; };
  const close = () => { got = null; list.hidden = true; el.setAttribute("aria-expanded", "false"); el.removeAttribute("aria-activedescendant"); };
  const show = () => { list.innerHTML = got.items.map((it, i) => `<li role="option" id="cx-${n}-${i}" aria-selected="${i === on}" class="${i === on ? "on" : ""}" data-i="${i}"><b>${esc(it.label)}</b>${it.detail ? `<small>${esc(String(it.detail).slice(0, 80))}</small>` : ""}</li>`).join("");
    list.hidden = false; el.setAttribute("aria-expanded", "true"); el.setAttribute("aria-activedescendant", `cx-${n}-${on}`);
    const c = inner.querySelector(".cx-caret"), lh = parseFloat(cs.lineHeight) || 20, x = c ? c.offsetLeft - el.scrollLeft : 0, y = c ? c.offsetTop - el.scrollTop + lh : el.offsetHeight;
    list.style.top = Math.min(Math.max(lh, y + 4), el.offsetHeight + 4) + "px"; list.style.left = Math.max(0, Math.min(x, wrap.clientWidth - Math.min(wrap.clientWidth, 340))) + "px"; };
  const think = () => { paint(); const at = el.selectionEnd, c = el.selectionStart === at ? complete(el.value, at, k) : null;
    if (!c || (shut && shut.from === c.from && shut.text === el.value.slice(0, c.from))) return close();
    if (!got || got.from !== c.from) on = 0; got = c; on = Math.min(on, c.items.length - 1); show(); };
  const pick = i => { const it = got && got.items[i]; if (!it) return; const { from, to } = got; close(); el.focus(); el.setSelectionRange(from, to);
    if (!document.execCommand("insertText", false, it.insert)) { el.setRangeText(it.insert, from, to, "end"); el.dispatchEvent(new Event("input", { bubbles: true })); } k.picked && k.picked(it); };
  el.addEventListener("keydown", e => { if (!got) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { on = (on + (e.key === "ArrowDown" ? 1 : -1) + got.items.length) % got.items.length; show(); }
    else if (e.key === "Tab" || (e.key === "Enter" && !e.shiftKey)) pick(on);
    else if (e.key === "Escape") { shut = { from: got.from, text: el.value.slice(0, got.from) }; close(); }
    else return;
    e.preventDefault(); e.stopImmediatePropagation(); }, true);
  el.addEventListener("input", () => { tip.hidden = true; think(); });
  el.addEventListener("keyup", e => { if (/Arrow|Home|End/.test(e.key) && !got) paint(); });
  el.addEventListener("click", e => { think(); hover(e, true); });
  el.addEventListener("scroll", scroll); el.addEventListener("blur", () => setTimeout(() => { if (document.activeElement !== el) close(); }, 150));
  list.addEventListener("pointerdown", e => e.preventDefault()); list.addEventListener("click", e => { const li = e.target.closest("[data-i]"); if (li) pick(+li.dataset.i); });
  // an id under the pointer (or a finger): its title and where it stands; the tip opens it
  let tipT = null;
  const hover = (e, tap) => {   const s = document.elementsFromPoint(e.clientX, e.clientY).find(x => x.classList && x.classList.contains("cx-t") && (x.dataset.id || x.dataset.hint) && hl.contains(x));
    if (!s) { if (!tap) tip.hidden = true; return; } const r = k.rec(s.dataset.id), b = s.getBoundingClientRect(), w = wrap.getBoundingClientRect();
    tip.innerHTML = s.dataset.hint ? esc(s.dataset.hint) : r ? `<b>${esc(s.dataset.id)}</b> ${esc(r.title)} <span class="pill ${r.open ? "warn" : "muted"}">${esc(r.status || "")}</span>${k.open ? ` <button type="button" class="linkish" data-open="${esc(s.dataset.id)}">Open</button>` : ""}` : `<b>${esc(s.dataset.id)}</b> isn't a record in CORE`;
    tip.style.left = Math.max(0, Math.min(b.left - w.left, w.width - 300)) + "px"; tip.style.top = (b.bottom - w.top + 4) + "px"; tip.hidden = false; clearTimeout(tipT); if (tap) tipT = setTimeout(() => { tip.hidden = true; }, 5000); };
  el.addEventListener("mousemove", e => hover(e)); el.addEventListener("mouseleave", () => { tipT = setTimeout(() => { if (!tip.matches(":hover")) tip.hidden = true; }, 300); });
  tip.addEventListener("click", e => { const b = e.target.closest("[data-open]"); if (b && k.open) k.open(b.dataset.open); });
  paint();
  return { paint, close, get open() { return !!got; } };
}
