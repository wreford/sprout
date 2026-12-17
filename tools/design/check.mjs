// TaskIAP's design check (the owner's spec of 17DEC2026, "Gallery page and the design check"): pages use the kit's
// tokens and classes only (2/host/kit.css; the gallery is 2/kit.html). This is the static half, no browser. It reads
// every visible page (CLAUDE.md, "Naming and what is shown": the pages with no noindex, the field notes shown, Bootcamp,
// and the gallery), the CSS they load, every .sp under 2/apps/ and 2/host/, and the apps' JavaScript (2/host/, 2/apps/,
// 2/front/ and what a visible page loads under 2/), and fails on
//   colour      a hex, rgb or hsl colour anywhere but kit.css (a theme-color meta may name a kit colour's value)
//   font size   a size in px, rem, em or %: the seven --fs tokens only
//   corner      a border-radius other than --r-s, --r-m, --r-pill (or 0, no corner)
//   root block  a :root block of tokens anywhere but kit.css
//   shadow      a box-shadow other than --raise or the focus ring (0 0 0 3px in --act)
// The pages as built (2/apps/<name>.html, tools/prerender) are left to their sources: app.html and the .sp pages.
// Today's pages fail hundreds of times, so docs/design-baseline.json holds the count of each kind per file: the check
// fails when a count goes up and asks for the baseline to be lowered when one goes down; a file not in it starts at zero
// (the spec: "Getting there without a big bang"). docs/design-exceptions.json names the areas left out, with reasons.
//   node tools/design/check.mjs            each failure over the baseline: file, line, value and the nearest token
//   node tools/design/check.mjs --record   writes today's counts into the baseline (the browser's are test.cjs's)
// The browser half is test.cjs's part "design kit": it uses walk(), compare() and the rest from here.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export const ROOT = fileURLToPath(new URL("../../", import.meta.url));
export const KIT = "2/host/kit.css", GALLERY = "2/kit.html", BASELINE = "docs/design-baseline.json", EXCEPTIONS = "docs/design-exceptions.json";
export const KINDS = ["colour", "font size", "corner", "root block", "shadow"];
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8"), exists = f => fs.existsSync(path.join(ROOT, f));
const hidden = text => /<meta name="robots" content="noindex/.test(text);

// ------------------------------------------------------------------ what is read
function filesIn(dir, ext, deep) {
  if (!exists(dir)) return [];
  return fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap(d => { const f = path.posix.join(dir, d.name);
    return d.isDirectory() ? (deep && !/^(vendor|node_modules)$/.test(d.name) ? filesIn(f, ext, deep) : []) : f.endsWith(ext) ? [f] : []; });
}
// the visible pages: the site's own, the notes shown, 2.0's pages (not the ones built from a .sp), Bootcamp, the gallery
export function pages() {
  const apps = read("2/apps/index.html") + read("2/lab/index.html"), built = new Set([...apps.matchAll(/<li><a href="(?:\.\.\/apps\/)?([a-z][a-z0-9-]*)\.html" data-sprout>/g)].map(m => `2/apps/${m[1]}.html`));
  const notes = JSON.parse(read("notes/shown.json")).map(s => `notes/${s}.html`);
  const all = [...filesIn(".", ".html"), ...filesIn("category", ".html"), ...filesIn("tag", ".html"), ...notes, ...filesIn("2", ".html", true), ...filesIn("pmp-field-drill", ".html", true)];
  return [...new Set(all)].filter(f => f === GALLERY || !built.has(f) && !hidden(read(f)));
}
// a local address in a page or a file, as a path from the root (none for another site, data: or a missing file)
function local(from, u) {
  if (/^([a-z]+:|\/\/|#)/i.test(u)) return null;
  const f = path.posix.normalize(u.startsWith("/") ? u.slice(1) : path.posix.join(path.posix.dirname(from), u)).replace(/[?#].*$/, "");
  return exists(f) && fs.statSync(path.join(ROOT, f)).isFile() ? f : null;
}
const IMPORT = /\bimport\s*(?:[\w*{}\s,$]+?\s*from\s*)?["']([^"']+)["']|\bimport\(\s*["']([^"']+)["']\s*\)/g;
// everything read: the pages, their CSS (and what it imports), the apps' code and the JavaScript a page loads under 2/
export function files() {
  const out = new Set(), css = [], js = [];
  for (const p of pages()) { const t = read(p); out.add(p);
    for (const m of t.matchAll(/<link\b[^>]*>/g)) if (/rel="?stylesheet/.test(m[0])) css.push(local(p, (m[0].match(/href="([^"]+)"/) || [])[1] || ""));
    for (const m of t.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)) js.push(local(p, m[1]));
    for (const m of t.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)) for (const i of m[1].matchAll(IMPORT)) js.push(local(p, i[1] || i[2])); }
  for (const f of css) if (f && !out.has(f)) { out.add(f); for (const m of read(f).matchAll(/@import\s+(?:url\()?\s*["']?([^"')\s;]+)/g)) css.push(local(f, m[1])); }
  js.push(...["2/host", "2/apps", "2/front"].flatMap(d => filesIn(d, ".js", true)));
  for (const f of js) if (f && !out.has(f) && !/\/vendor\/|\.min\.js$/.test(f)) { out.add(f);
    for (const m of read(f).matchAll(IMPORT)) { const g = local(f, m[1] || m[2]); if (g && g.startsWith("2/") && !g.startsWith("2/sprout/")) js.push(g); } }
  for (const d of ["2/apps", "2/host", "2/front"]) for (const f of filesIn(d, ".sp", true)) out.add(f);
  out.delete(KIT);
  return [...out].sort();
}

// ------------------------------------------------------------------ the kit's tokens, for the nearest one
const parseColour = v => {
  let m = v.match(/^#([0-9a-f]{3,8})$/i);
  if (m) { let h = m[1]; if (h.length < 5) h = [...h].map(c => c + c).join(""); const n = h.match(/../g).map(x => parseInt(x, 16)); return [n[0], n[1], n[2], n.length > 3 ? n[3] / 255 : 1]; }
  m = v.match(/^(rgba?|hsla?)\(([^)]*)\)$/i); if (!m) return null;
  const p = m[2].split(/[\s,/]+/).filter(Boolean), num = (x, scale) => x.endsWith("%") ? parseFloat(x) * scale / 100 : parseFloat(x);
  if (p.length < 3 || p.some(x => isNaN(parseFloat(x)))) return null;
  const a = p[3] !== undefined ? num(p[3], 1) : 1;
  if (/^rgb/i.test(m[1])) return [num(p[0], 255), num(p[1], 255), num(p[2], 255), a];
  const h = parseFloat(p[0]) / 360, s = num(p[1], 1), l = num(p[2], 1), q = l < .5 ? l * (1 + s) : l + s - l * s, r = 2 * l - q;
  const t = x => { x = (x + 1) % 1; return 255 * (x < 1 / 6 ? r + (q - r) * 6 * x : x < .5 ? q : x < 2 / 3 ? r + (q - r) * (2 / 3 - x) * 6 : r); };
  return [t(h + 1 / 3), t(h), t(h - 1 / 3), a];
};
const lab = ([r, g, b]) => { const f = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, [R, G, B] = [f(r), f(g), f(b)];
  const k = t => t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116, x = k((.4124 * R + .3576 * G + .1805 * B) / .95047), y = k(.2126 * R + .7152 * G + .0722 * B), z = k((.0193 * R + .1192 * G + .9505 * B) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
let tokenCache;
// the kit's colour tokens, light and dark (the old names kit.css keeps for now left out: they are never the one to use)
export function tokens() {
  if (tokenCache) return tokenCache;
  const text = read(KIT), stop = text.indexOf("/* Old names"), light = [], dark = [];
  for (const r of rules(text)) for (const d of r.decls) {
    if (!d.prop.startsWith("--") || !parseColour(d.value)) continue;
    if (r.selector === ":root" && (stop < 0 || d.at < stop)) light.push([d.prop, d.value]);
    else if (r.selector === ":root[data-theme=dark]" && light.some(([n]) => n === d.prop)) dark.push([d.prop, d.value]);
  }
  const sizes = {}, radius = {};
  for (const m of text.matchAll(/(--fs-\d): (\d+)px/g)) sizes[m[1]] = +m[2];
  for (const m of text.matchAll(/(--r-[a-z]+): (\d+)px/g)) radius[m[1]] = +m[2];
  return tokenCache = { colours: [...light.map(([n, v]) => ({ name: n, value: v, theme: "light" })), ...dark.map(([n, v]) => ({ name: n, value: v, theme: "dark" }))], sizes, radius };
}
export function nearestColour(value) {
  const c = parseColour(value.trim()); if (!c) return "a kit colour token";
  let best = null;
  for (const t of tokens().colours) { const k = parseColour(t.value), [a, b] = [lab(c), lab(k)], d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) + 100 * Math.abs(c[3] - k[3]);
    if (!best || d < best.d) best = { d, t }; }
  return `${best.t.name} (${best.t.value}${best.t.theme === "dark" ? " in dark" : ""})`;
}
const px = (n, unit) => unit === "rem" ? n * 16 : unit === "em" ? n * 17 : unit === "%" ? n * .17 : n;   // em and % of the body's 17px
const closest = (table, v) => Object.entries(table).reduce((b, e) => !b || Math.abs(e[1] - v) < Math.abs(b[1] - v) ? e : b, null);
export function nearestSize(value) { const m = value.match(/(-?\d*\.?\d+)(px|rem|em|%)/); if (!m) return "--fs-1 to --fs-7"; const [n, v] = closest(tokens().sizes, px(+m[1], m[2])); return `${n} (${v}px)`; }
export function nearestCorner(value) { const m = value.match(/(\d*\.?\d+)(px|rem|em|%)/); if (!m) return "--r-s, --r-m or --r-pill";
  const v = m[2] === "%" ? (+m[1] >= 50 ? 999 : +m[1]) : px(+m[1], m[2]), [n, w] = closest(tokens().radius, v); return `${n} (${w === 999 ? "pill" : w + "px"})`; }

// ------------------------------------------------------------------ CSS: its rules and their declarations, with offsets
// blanks comments (and, in a page, what is not CSS) so offsets still give lines
const blank = (text, re) => text.replace(re, m => m.replace(/[^\n]/g, " "));
export function rules(text, offset = 0) {
  const src = blank(text, /\/\*[\s\S]*?\*\//g), out = [], stack = [];
  let start = 0, q = null, depth = 0;   // a ; inside url(…) or a string ends nothing
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (q) { if (c === "\\") i++; else if (c === q) q = null; continue; }
    if (c === '"' || c === "'") { q = c; continue; }
    if (c === "(" || c === ")") { depth = Math.max(0, depth + (c === "(" ? 1 : -1)); continue; }
    if (depth && c === ";") continue;
    if (c === "{") { const head = src.slice(start, i).trim(), top = stack[stack.length - 1];   // a group (@media …) holds rules; anything else is a rule
      if (/^@(media|supports|layer|container|document|scope)\b/.test(head)) stack.push({ group: true });
      else { const rule = { selector: head.replace(/\s+/g, " "), decls: [], keyframes: !!(top && top.keyframes) || /^@(-\w+-)?keyframes/.test(head) }; stack.push(rule); out.push(rule); }
      start = i + 1; }
    else if (c === ";" || c === "}") {
      const top = stack[stack.length - 1], d = src.slice(start, i), k = d.indexOf(":");
      if (top && !top.group && k > 0 && d.slice(0, k).trim()) top.decls.push({ prop: d.slice(0, k).trim().toLowerCase(), value: d.slice(k + 1).trim().replace(/\s*!important$/, ""), at: offset + start + d.search(/\S/) });
      if (c === "}") stack.pop(); start = i + 1; }
  }
  return out;
}
// one declaration's failures (colours are looked for in every value; the other kinds by property)
const HEX = /(?<![\w&#%])#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])/gi, FUNC = /\b(?:rgba?|hsla?)\([^()]*(?:\([^()]*\)[^()]*)*\)/gi;
export function colours(text) { return [...text.matchAll(HEX), ...text.matchAll(FUNC)].map(m => ({ value: m[0], at: m.index })).sort((a, b) => a.at - b.at); }
const RING = /^(0(px)?\s+){3}\d*\.?\d+px\s+var\(--(act|focus|hv|accent)\)$/, GAP = /^(0(px)?\s+){3}\d*\.?\d+px\s+var\(--(bg|panel|float)\)$/;
function declaration(prop, value, at, push) {
  for (const c of colours(value)) push("colour", c.value, at + c.at, nearestColour(c.value));
  if (prop.startsWith("--")) return;
  if (prop === "font-size" || prop === "font") {
    const m = prop === "font" ? value.match(/(?:^|\s)((?:\d*\.?\d+|\$\{[^}]*\})(?:px|rem|em|%))/) : value.match(/((?:\d*\.?\d+|\$\{[^}]*\})(?:px|rem|em|%))/);
    if (m && !/^0+(\.0*)?(px|rem|em|%)$/.test(m[1])) push("font size", m[1], at, nearestSize(m[1]));
  }
  if (/^border(-[a-z]+)*-radius$/.test(prop)) {
    const ok = value.split(/[\s/]+/).filter(Boolean).every(t => /^(var\(--r-(s|m|pill)\)|0|0px|inherit|initial|unset|revert)$/.test(t));
    if (!ok) push("corner", value, at, nearestCorner(value));
  }
  if (prop === "box-shadow") {
    const parts = value.split(/,(?![^(]*\))/).map(s => s.trim().replace(/\s+/g, " ")), ring = parts.length && RING.test(parts[parts.length - 1]) && parts.slice(0, -1).every(p => GAP.test(p));
    if (!/^(none|var\(--raise\)|inherit|initial|unset)$/.test(value.trim()) && !ring) push("shadow", value, at, "--raise (or the focus ring: outline 3px var(--act), 2px off)");
  }
}
const ROOTSEL = s => s.split(",").some(x => { x = x.trim().replace(/\s+/g, ""); return x && /^(:root|html)?(\[[^\]]*\]|:not\([^)]*\)|:root)*$/.test(x); });
function css(text, offset, push) {
  for (const r of rules(text, offset)) {
    if (r.keyframes) { for (const d of r.decls) declaration(d.prop, d.value, d.at, push); continue; }
    if (ROOTSEL(r.selector) && r.decls.some(d => d.prop.startsWith("--"))) push("root block", r.selector, r.decls[0].at, "kit.css: use its tokens");
    for (const d of r.decls) declaration(d.prop, d.value, d.at, push);
  }
}
// CSS written inside a string (JavaScript or Sprout): style="…", a style sheet, a canvas font
function cssInString(text, offset, push, before) {
  if (/(\b(querySelector(All)?|getElementById|closest|matches)\(|\b(hash|href)\s*[=:])\s*$/.test(before)) return;   // a selector or an address: #add is an id
  for (const m of text.matchAll(/(?<![\w-])(font-size|font|border(?:-[a-z]+)*-radius|box-shadow)\s*:\s*((?:\$\{[^}]*\}|[^;"'`{}])*)/gi)) declaration(m[1].toLowerCase(), m[2].trim(), offset + m.index, (k, ...a) => k !== "colour" && push(k, ...a));
  for (const m of text.matchAll(/:root\b[^{]*\{[^}]*--/g)) push("root block", ":root", offset + m.index, "kit.css: use its tokens");
  const prop = (before.match(/\b(font|fontSize|borderRadius|boxShadow)\s*[=:]\s*$/) || [])[1];   // el.style.fontSize = '13px', ctx.font = '12px …'
  if (prop) declaration({ font: "font", fontSize: "font-size", borderRadius: "border-radius", boxShadow: "box-shadow" }[prop], text.trim(), offset, (k, ...a) => k !== "colour" && push(k, ...a));
  for (const c of colours(text)) push("colour", c.value, offset + c.at, nearestColour(c.value));
}

// ------------------------------------------------------------------ JavaScript and Sprout: their strings
// each string and template's text, with its offset and the code just before it (a template's ${…} left as ${}; the
// strings inside it read on their own)
export function strings(src, sprout) {
  const out = []; let i = 0, last = "";
  const code = end => { while (i < src.length) {
    const c = src[i];
    if (end && c === "}") return;
    if (sprout ? c === "-" && src[i + 1] === "-" && /\s/.test(src[i + 2] || " ") : c === "/" && src[i + 1] === "/") { while (i < src.length && src[i] !== "\n") i++; continue; }
    if (!sprout && c === "/" && src[i + 1] === "*") { const e = src.indexOf("*/", i + 2); i = e < 0 ? src.length : e + 2; continue; }
    if (c === '"' || !sprout && c === "'") { const s = i; i++; while (i < src.length && src[i] !== c && src[i] !== "\n") i += src[i] === "\\" ? 2 : 1;
      out.push({ text: src.slice(s + 1, i), at: s + 1, before: src.slice(Math.max(0, s - 24), s) }); i++; last = "s"; continue; }
    if (!sprout && c === "`") { const s = i; let text = ""; i++;
      while (i < src.length && src[i] !== "`") { if (src[i] === "\\") { text += src.slice(i, i + 2); i += 2; } else if (src[i] === "$" && src[i + 1] === "{") { const k = i; i += 2; code(true); i++; text += "${" + src.slice(k + 2, i - 1).replace(/[^\n]/g, " ") + "}"; } else text += src[i++]; }
      out.push({ text, at: s + 1, before: src.slice(Math.max(0, s - 24), s) }); i++; last = "s"; continue; }
    if (!sprout && c === "/" && (!/[\w$)\]]/.test(last) || /\b(return|typeof|case|in|of|new|delete|void|throw|else|do|yield|await)$/.test(src.slice(Math.max(0, i - 8), i).trimEnd()))) {
      let cls = false; i++; while (i < src.length && src[i] !== "\n") { const d = src[i]; if (d === "\\") i++; else if (d === "[") cls = true; else if (d === "]") cls = false; else if (d === "/" && !cls) break; i++; } i++; last = "s"; continue; }
    if (end && c === "{") { i++; code(true); i++; last = "}"; continue; }
    if (!/\s/.test(c)) last = c; i++;
  } };
  code(false);
  return out;
}

// ------------------------------------------------------------------ one file's failures
export function check(file) {
  const text = read(file), found = [], lines = [0];
  for (let k = 0; k < text.length; k++) if (text[k] === "\n") lines.push(k + 1);
  const line = at => { let lo = 0, hi = lines.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (lines[mid] <= at) lo = mid; else hi = mid - 1; } return lo + 1; };
  const push = (kind, value, at, nearest) => found.push({ file, line: line(at), kind, value: value.replace(/\s+/g, " ").slice(0, 80), nearest });
  const ext = path.extname(file);
  if (ext === ".css") css(text, 0, push);
  else if (ext === ".js" || ext === ".sp") for (const s of strings(text, ext === ".sp")) cssInString(s.text, s.at, push, s.before);
  else {   // a page: its style sheets, style attributes, colour attributes and scripts (not its words, nor its comments)
    const page = blank(text, /<!--[\s\S]*?-->/g);
    for (const m of page.matchAll(/(<style\b[^>]*>)([\s\S]*?)<\/style>/g)) css(m[2], m.index + m[1].length, push);
    for (const m of page.matchAll(/(<script\b[^>]*>)([\s\S]*?)<\/script>/g)) if (!/type="application\/(ld\+)?json"/.test(m[1])) for (const s of strings(m[2])) cssInString(s.text, m.index + m[1].length + s.at, push, s.before);
    const tags = blank(blank(page, /<style\b[^>]*>[\s\S]*?<\/style>/g), /<script\b[^>]*>[\s\S]*?<\/script>/g);
    for (const m of tags.matchAll(/<[a-z][^>]*>/gi)) {
      const tag = m[0];
      if (/^<meta\b/i.test(tag) && /name="theme-color"/.test(tag)) { const v = (tag.match(/content="([^"]*)"/) || [])[1] || "";
        if (!tokens().colours.some(t => t.value.toLowerCase() === v.toLowerCase())) push("colour", v, m.index, nearestColour(v)); continue; }
      const attr = a => a[2] ?? a[3] ?? a[4];   // an attribute's value, in double quotes, single quotes or none
      for (const a of tag.matchAll(/\s(style)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/gi)) for (const d of attr(a).split(";")) { const k = d.indexOf(":"); if (k > 0) declaration(d.slice(0, k).trim().toLowerCase(), d.slice(k + 1).trim(), m.index + a.index, push); }
      for (const a of tag.matchAll(/\s(fill|stroke|stop-color|flood-color|lighting-color|color|bgcolor)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/gi)) for (const c of colours(attr(a))) push("colour", c.value, m.index + a.index, nearestColour(c.value));
    }
  }
  return found;
}

// ------------------------------------------------------------------ the exceptions, the baseline, and the comparison
export function exceptions() { return exists(EXCEPTIONS) ? JSON.parse(read(EXCEPTIONS)).exceptions : []; }
const excepted = (list, file, kind) => list.find(e => e.files.some(f => f.endsWith("/") ? file.startsWith(f) : file === f) && (e.kinds === "all" || e.kinds.includes(kind)));
export function staticCheck() {
  const skip = exceptions(), all = files(), failures = [], left = {}, counts = {};
  for (const f of all) for (const x of check(f)) {
    const e = excepted(skip, f, x.kind); if (e) { left[e.files.join(", ")] = (left[e.files.join(", ")] || 0) + 1; continue; }
    failures.push(x); (counts[f] ||= {})[x.kind] = (counts[f][x.kind] || 0) + 1;
  }
  return { failures, counts, files: all.length, excepted: left };
}
export function baseline() { return exists(BASELINE) ? JSON.parse(read(BASELINE)) : { static: {}, browser: {} }; }
// counts against the baseline: what went up (a failure) and what came down (lower the baseline)
export function compare(counts, base = {}) {
  const up = [], down = [];
  for (const f of [...new Set([...Object.keys(counts), ...Object.keys(base)])].sort())
    for (const k of [...new Set([...Object.keys(counts[f] || {}), ...Object.keys(base[f] || {})])]) {
      const now = (counts[f] || {})[k] || 0, was = (base[f] || {})[k] || 0;
      if (now > was) up.push({ file: f, kind: k, now, was }); else if (now < was) down.push({ file: f, kind: k, now, was });
    }
  return { up, down };
}
const ORDER = ["colour", "background", "font size", "corner", "root block", "shadow", "contrast"], inOrder = o => Object.fromEntries(Object.keys(o).sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)).map(k => [k, o[k]]));
const sorted = o => Object.fromEntries(Object.keys(o).sort().map(k => [k, inOrder(o[k])]));
// writes one half of the baseline (static or browser); deletes the file when both halves are empty: then the check is strict
export function record(half, counts) {   // (the gallery never: it starts at zero and stays there)
  const b = baseline(); b[half] = sorted(Object.fromEntries(Object.entries(counts).filter(([k]) => k !== GALLERY && !/^gallery /.test(k))));
  const all = { about: "The design check's baseline (tools/design/check.mjs; test.cjs, part \"design kit\"): the failures of each kind per file (static) and per page and theme (browser: distinct values) on the day it was recorded. A count may only go down. When both halves are empty, delete this file and the check is strict.",
    totals: { static: totals(b.static || {}), browser: totals(b.browser || {}) }, static: b.static || {}, browser: b.browser || {} };
  if (!Object.keys(all.static).length && !Object.keys(all.browser).length) { if (exists(BASELINE)) fs.unlinkSync(path.join(ROOT, BASELINE)); return; }
  fs.writeFileSync(path.join(ROOT, BASELINE), JSON.stringify(all, null, 1).replace(/\{\n\s+("[^"]+": \d+(,\n\s+)?)+\n\s*\}/g, m => m.replace(/\s*\n\s*/g, " ")) + "\n");
}
export function totals(counts) { const t = {}; for (const f of Object.values(counts)) for (const [k, n] of Object.entries(f)) t[k] = (t[k] || 0) + n; return inOrder(t); }
// the lines each file changed since the last commit, so a new failure shows first among the ones already counted
function changed(files) {
  const out = {};
  try { const diff = execFileSync("git", ["diff", "-U0", "--no-color", "HEAD", "--", ...files], { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }); let f = null;
    for (const l of diff.split("\n")) { const m = l.match(/^\+\+\+ b\/(.*)/), h = l.match(/^@@ -\S+ \+(\d+)(?:,(\d+))? @@/);
      if (m) f = m[1]; else if (h && f) { const s = +h[1], n = h[2] === undefined ? 1 : +h[2]; for (let k = s; k < s + n; k++) (out[f] ||= new Set()).add(k); } } }
  catch (e) {}
  return out;
}
// what to print: each count over the baseline with its failures (the changed lines first), then each one to lower
export function report(failures, { up, down }, unit = "") {
  const out = [], name = (n, k) => `${n} ${k}${n === 1 || k === "contrast" ? "" : "s"}`;
  const fresh = up.length && !unit ? changed([...new Set(up.map(u => u.file))]) : {};
  for (const u of up) {
    const mine = failures.filter(x => x.file === u.file && x.kind === u.kind), isNew = x => !!fresh[x.file]?.has(x.line), first = mine.filter(isNew);
    const shown = first.length ? [...first, ...mine.filter(x => !isNew(x)).slice(0, 3)] : mine.slice(0, 40);
    out.push(`${u.file}: ${name(u.now, u.kind)} ${unit}outside the kit, the baseline has ${u.was}`);
    for (const x of shown) out.push(`  ${x.file}${x.line ? ":" + x.line : ""}  ${x.kind} ${x.value}${x.where ? " at " + x.where : ""}, nearest ${x.nearest}${isNew(x) ? "  (a line changed since the last commit)" : ""}`);
    if (mine.length > shown.length) out.push(`  and ${mine.length - shown.length} more, already counted`);
  }
  for (const d of down) out.push(`${d.file}: ${name(d.now, d.kind)} ${unit}now, the baseline has ${d.was}: lower it (${unit ? "DESIGN_RECORD=1 node test.cjs --only \"design kit\"" : "node tools/design/check.mjs --record"})`);
  return out;
}

// ------------------------------------------------------------------ the browser half: run in a page, light or dark
// every visible element's colour, background, font size and corners against what the kit's tokens give in this theme
// (every custom property kit.css declares, the old names it keeps for now too), and its text's contrast (WCAG AA: 4.5 to
// 1, 3 to 1 at --fs-5 and up); each kind's distinct values, with where one is and the nearest token
export function walk() {
  const sheets = [], visit = s => { sheets.push(s); for (const r of s.cssRules) if (r.styleSheet) visit(r.styleSheet); };
  for (const s of document.styleSheets) try { visit(s); } catch (e) {}
  const kit = sheets.find(s => /\/host\/kit\.css$/.test(s.href || "")), names = new Set();
  const collect = list => { for (const r of list) { if (r.style) for (let i = 0; i < r.style.length; i++) if (r.style[i].startsWith("--")) names.add(r.style[i]); if (r.cssRules) collect(r.cssRules); } };
  if (kit) collect(kit.cssRules);
  const box = document.createElement("div"), probe = document.createElement("div");
  box.style.cssText = "position:absolute;left:0;top:0;visibility:hidden;color:rgb(1, 2, 3);font-size:3.25px"; box.append(probe); document.body.append(box);
  const colours = new Map([["rgba(0, 0, 0, 0)", "transparent"]]), sizes = new Map(), corners = new Map([["0px", "0"]]);
  for (const n of names) { probe.style.cssText = `color:var(${n});font-size:var(${n});border-top-left-radius:var(${n})`; const s = getComputedStyle(probe);
    if (s.color !== "rgb(1, 2, 3)" && !colours.has(s.color)) colours.set(s.color, n);
    if (/^--fs-/.test(n)) sizes.set(s.fontSize, n); if (/^--r-/.test(n)) corners.set(s.borderTopLeftRadius, n); }
  const rgba = v => { const m = /^rgba?\(([^)]*)\)$/.exec(v); if (!m) return null; const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };
  const near = v => { const c = rgba(v); if (!c) return "a kit colour token"; let best = null;
    for (const [w, n] of colours) { const k = rgba(w); if (!k || n === "transparent") continue; const d = Math.hypot(c[0] - k[0], c[1] - k[1], c[2] - k[2]) + 255 * Math.abs(c[3] - k[3]); if (!best || d < best[0]) best = [d, `${n} (${w})`]; }
    return best ? best[1] : "a kit colour token"; };
  const nearIn = (map, v) => { const x = parseFloat(v); let best = null; for (const [w, n] of map) { const d = Math.abs(parseFloat(w) - x); if (!best || d < best[0]) best = [d, `${n} (${w})`]; } return best ? best[1] : "?"; };
  const over = (top, under) => [0, 1, 2].map(i => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
  const lum = c => { const f = v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  const page = rgba(getComputedStyle(document.documentElement).backgroundColor), canvas = page && page[3] === 1 ? page : matchMedia("(prefers-color-scheme: dark)").matches && document.documentElement.dataset.theme !== "light" || document.documentElement.dataset.theme === "dark" ? [0, 0, 0, 1] : [255, 255, 255, 1];
  const behind = el => { const layers = [];   // the colour under an element's text: its backgrounds and its ancestors', laid over each other
    for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.backgroundImage !== "none") return null; const c = rgba(s.backgroundColor); if (!c) return null; if (c[3] > 0) { layers.push(c); if (c[3] === 1) break; } }
    let base = layers.length && layers[layers.length - 1][3] === 1 ? layers.pop() : canvas; for (const c of layers.reverse()) base = over(c, base); return base; };
  const hex = c => "#" + c.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, "0")).join("");
  const where = el => { const t = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.data).join("").trim().replace(/\s+/g, " ").slice(0, 24);
    return el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + [...el.classList].slice(0, 2).map(c => "." + c).join("") + (t ? ` "${t}"` : ""); };
  const out = {}, add = (kind, value, el, nearest) => { const m = out[kind] ||= {}; (m[value] ||= { n: 0, where: where(el), nearest }).n++; };
  for (const el of document.body.querySelectorAll("*")) {
    if (box.contains(el) || /^(SCRIPT|STYLE|TEMPLATE|OPTION|OPTGROUP|BR|WBR|NOSCRIPT)$/.test(el.tagName)) continue;
    const svg = el instanceof SVGElement && el.tagName !== "svg"; if (svg && !/^(text|tspan)$/.test(el.tagName)) continue;
    const s = getComputedStyle(el), r = el.getBoundingClientRect();
    if (s.visibility !== "visible" || r.width < 2 || r.height < 2 || !el.checkVisibility({ opacityProperty: true })) continue;
    const text = [...el.childNodes].some(n => n.nodeType === 3 && n.data.trim()) || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) && !/^(checkbox|radio|range|color|hidden|file)$/.test(el.type);
    if (text) {
      if (!svg && !colours.has(s.color)) add("colour", s.color, el, near(s.color));
      if (!sizes.has(s.fontSize)) add("font size", s.fontSize, el, nearIn(sizes, s.fontSize));
      const fg = rgba(s.color), bg = !svg && behind(el);
      if (fg && fg[3] > 0 && bg && !el.closest(":disabled, [aria-disabled=true], [inert]")) {
        let op = 1; for (let e = el; e; e = e.parentElement) op *= +getComputedStyle(e).opacity;
        const f = over([fg[0], fg[1], fg[2], fg[3] * op], bg), [a, b] = [lum(f), lum(bg)], ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05), need = parseFloat(s.fontSize) >= 25.5 ? 3 : 4.5;
        if (ratio < need) add("contrast", `${hex(f)} on ${hex(bg)}: ${ratio.toFixed(2)}, needs ${need}`, el, "a pair the gallery shows passing");
      }
    }
    if (svg) continue;
    const filled = s.backgroundColor !== "rgba(0, 0, 0, 0)", bordered = ["Top", "Right", "Bottom", "Left"].some(k => parseFloat(s[`border${k}Width`]) > 0 && s[`border${k}Style`] !== "none");
    if (filled && !colours.has(s.backgroundColor)) add("background", s.backgroundColor, el, near(s.backgroundColor));
    if (filled || bordered) for (const k of ["TopLeft", "TopRight", "BottomRight", "BottomLeft"]) { const v = s[`border${k}Radius`]; if (!corners.has(v)) { add("corner", v, el, nearIn(corners, v)); break; } }
  }
  box.remove();
  return out;
}
// the browser half's pages: the gallery and five apps (the front page joins when it is built)
export const BROWSER_PAGES = [["gallery", GALLERY], ["home", "2/apps/app.html?name=home"], ["PATH", "2/apps/app.html?name=path"], ["RFIs", "2/apps/app.html?name=rfi"], ["TODAY", "2/apps/app.html?name=today"], ["PULSE", "2/apps/app.html?name=pulse"]];

// ------------------------------------------------------------------ run on its own
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const r = staticCheck(), t = totals(r.counts), kinds = KINDS.map(k => `${t[k] || 0} ${k}`).join(", ");
  if (process.argv.includes("--record")) { record("static", r.counts); console.log(`design check: recorded ${r.failures.length} failures in ${Object.keys(r.counts).length} files (${kinds}) in ${BASELINE}`); }
  else {
    const c = compare(r.counts, baseline().static);
    for (const l of report(r.failures, c)) console.log(l);
    console.log(`design check: ${r.files} files read, ${r.failures.length} failures outside the kit (${kinds}), ${Object.values(r.excepted).reduce((a, b) => a + b, 0)} more in the exceptions; ` +
      (c.up.length ? `${c.up.length} counts over the baseline` : "none over the baseline") + (c.down.length ? `, ${c.down.length} under it` : ""));
    process.exitCode = c.up.length ? 1 : 0;
  }
}
