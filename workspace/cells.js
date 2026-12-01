// Sprout's record syntax, as a library: nothing in the language core changes. A literal word naming something CORE holds
// is that thing ('action-05, 'cwp-2.1, 'stair, 'compound, 'changed, @sam), and its words are its fields and its verbs:
//   'action-05 due              reads the field (a typed value: a date, a person, a quantity…)
//   'action-05 due tomorrow!    proposes setting it; ! is the effect (decision 33), and without it nothing changes
//   'rfi-007 answer "…"!        a verb, the same way (close, answer, move, set)
// Every type of cell has its own fields (a type provider): a kind of record (its app's fields and what its records
// hold), a model (its named numbers, parts and requirements), a part, a procedure (its steps), an event, a person, a
// glossary term, and the values (a date, a quantity, money), each made by one piece of code from the schema. Values
// carry their type, so a field checks what it's given: dates on the project's working days (today, tomorrow, fri, next
// mon, +3wd, end of month, 19APR2027), quantities in units (180mm = 0.18m, 40kN, 3h), money ($15k), people (@sam).
import { db, index, appById, titleOf, statusOf, people, personOf, personWord, inProject, linksOf, fieldsFor } from "./core.js";
import { GLOSSARY, termOf } from "./apps.js";
import { TODAY } from "./data.js";
import { dayOf, isoOf, weekday, addWork, fdate, pdate } from "../engine/time.js";
import { phraseDate } from "./complete.js";
import { docOf } from "./sop-run.js";
import { EVENTS, EVENT_FIELDS, last } from "../engine/loop.js";

let S = null, W = null, I = null, Field = null, Pending = null, sink = null;
// where a change goes when ! is sent: the command line's proposals (none here: then ! says so)
export const proposeWith = f => { sink = f; };
const miss = m => I.logMiss(m);
// what SproutSQL's store keeps of a value is its kind and text: values made here are found again by them
const made = new Map(), keep = v => { made.set(v.kind + " " + v.sproutText(), v); return v; };
export const DONE = { actions: "Done", rfis: "Closed", issues: "Resolved", risks: "Closed", assumptions: "Validated", submittals: "Approved", permits: "Issued", punch: "Closed", safety: "Closed", changes: "Approved", requirements: "Met" };
export const isDone = s => /^(Closed|Done|Answered|Validated|Approved|Resolved|Issued|Met|Set)$/.test(s);

// ---------------------------------------------------------------- values that carry their type
class Value { sameAs(b) { return !!b && b.kind === this.kind && this.key() === b.key(); } toString() { return this.sproutText(); } toJSON() { return this.sproutText(); } }
// a quantity: a number in a unit, kept in its dimension's base unit (so 180mm and 0.18m are the same length)
const UNITS = { mm: ["length", 1], cm: ["length", 10], m: ["length", 1000], km: ["length", 1e6], m2: ["area", 1], "m²": ["area", 1], m3: ["volume", 1], "m³": ["volume", 1],
  kg: ["mass", 1], t: ["mass", 1000], N: ["force", 1], kN: ["force", 1000], kPa: ["pressure", 1], MPa: ["pressure", 1000], min: ["time", 1 / 60], h: ["time", 1], wd: ["working days", 1] };
export class Quantity extends Value {
  constructor(base, unit) { super(); this.base = base; this.unit = unit; this.dim = UNITS[unit][0]; }
  get value() { return this.base / UNITS[this.unit][1]; }
  key() { return this.dim + " " + +this.base.toPrecision(12); }
  sproutText() { return +this.value.toPrecision(5) + this.unit; }
}
class Person extends Value { constructor(name) { super(); this.name = name; } key() { return this.name; } sproutText() { return "@" + personWord(this.name); } get methods() { return methodsFor(personCell(this.name)); } }
Quantity.prototype.kind = "quantity"; Person.prototype.kind = "person";

// working days, either way (the project's calendar: engine/time.js, Monday to Friday)
export const shiftWork = (d, n) => { for (let k = 0, s = Math.sign(n); k < Math.abs(n);) { d += s; if (weekday(d) % 6) k++; } return d; };
const T0 = () => dayOf(TODAY);
// a day by a word: today, tomorrow and yesterday (working days), a weekday (fri, next-mon, this-thu), end-of-week,
// end-of-month (its last working day), 19APR2027; else null
export function dayWord(w) {
  const lw = String(w).toLowerCase(), t = T0();
  if (lw === "today") return t; if (lw === "tomorrow") return addWork(t, 1); if (lw === "yesterday") return shiftWork(t, -1);
  if (lw === "end-of-week") return dayOf(phraseDate("fri", TODAY));
  if (lw === "end-of-month") { const d = new Date(t * 864e5); return shiftWork(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1) / 864e5, -1); }
  const ph = /^(?:(next|this)-)?([a-z]{3,9})$/.exec(lw), iso = ph && phraseDate(ph[1] ? ph[1] + " " + ph[2] : ph[2], TODAY);
  return iso ? dayOf(iso) : pdate(w) ? dayOf(pdate(w)) : null;
}
// a word as a typed value: a date, a quantity, money, a person or a record (by its id or an alias); else null
export function valueOf(w) {
  w = String(w); let m;
  if ((m = /^([+-]?\d+(?:\.\d+)?)([a-zA-Z²³]+)$/.exec(w)) && UNITS[m[2]]) return keep(new Quantity(+m[1] * UNITS[m[2]][1], m[2]));
  if ((m = /^\$(\d+(?:\.\d+)?)([km])$/i.exec(w))) return new W.Money(Math.round(+m[1] * (/k/i.test(m[2]) ? 1e3 : 1e6) * 100));
  if (w[0] === "@") { const p = personOf(w.slice(1)); return p ? keep(new Person(p)) : null; }
  if (w[0] === "'") { const id = idOf(w.slice(1)); return id || cellOf(w) ? W.wordOf(id || w.slice(1)) : null; }
  const d = /^[a-z]/i.test(w) || /^\d{1,2}[A-Z]{3}\d{4}$/i.test(w) ? dayWord(w) : null; return d == null ? null : new W.SproutDate(d);
}
// whether a word is a quantity or money (for checking as it's typed, before Sprout has loaded)
export const qtyWord = w => { const m = /^[+-]?\d+(?:\.\d+)?([a-zA-Z²³]+)$/.exec(w); return !!(m && UNITS[m[1]]) || /^\$\d+(?:\.\d+)?[km]?$/i.test(w); };
// the type of a value, in words
const typeName = v => v instanceof W.SproutDate ? "a date" : v instanceof Quantity ? `${v.dim === "working days" ? "working days" : "a " + v.dim}` : v instanceof W.Money ? "money" : v instanceof Person ? "a person"
  : v instanceof W.Word ? "a record" : typeof v === "number" ? "a number" : typeof v === "string" ? "text" : typeof v === "boolean" ? "true or false" : "a list";

// ---------------------------------------------------------------- the words of a line: values, and phrases of more than one word
// (next mon, end of month), joined so Sprout reads them as one word; the words shaped like values, as values
export const phrases = src => String(src).replace(/("(?:[^"\\]|\\.)*"?)|\b(next|this) (mon|tue|wed|thu|fri|sat|sun)[a-z]*\b|\bend of (month|week)\b/gi, (s, q, a, d, e) => q || (a ? s.replace(" ", "-") : `end-of-${e}`));
export function wordsIn(src, have = {}) {
  const env = {};
  for (const [w] of String(src).replace(/"(?:[^"\\]|\\.)*"?/g, " ").matchAll(/(?<![\w.'-])[@$+'-]?[\w²³][\w.²³-]*/g)) {
    const word = w.replace(/\.+$/, ""); if (word in have || word in env || /^\d+(\.\d+)?$/.test(word)) continue; const v = valueOf(word); if (v != null) env[word] = v; }
  return env;
}

// ---------------------------------------------------------------- records: their ids, and the aliases the glossary gives (cwp-2.1)
const unzero = s => s.replace(/\b0+(\d)/g, "$1");
let aliasesOf = null, aliases = new Map();
export function idOf(w) {
  w = String(w || "").toLowerCase().replace(/^'/, ""); if (index.has(w)) return w;
  if (aliasesOf !== index) { aliasesOf = index; aliases = new Map();
    for (const id of index.keys()) for (const a of [unzero(id), ...GLOSSARY.filter(([, full]) => id.startsWith(full.replace(/ /g, "-") + "-")).flatMap(([sh, full]) => { const rest = id.slice(full.length + 1); return [sh.toLowerCase() + "-" + rest, sh.toLowerCase() + "-" + unzero(rest)]; })])
      if (a !== id && !aliases.has(a)) aliases.set(a, id); }
  return aliases.get(w) || null;
}
// a kind of record's fields: as its app defines them, and any other its records hold, typed by what they hold
const NOISE = /^(id|log|why|doc|versions|auto|items|notes|links|project)$/;
let schemasOf = null; const schemas = new Map();
export function fieldsOfKind(data) {
  if (schemasOf !== index) { schemasOf = index; schemas.clear(); }
  if (!schemas.has(data)) { const xs = [...index.values()].filter(v => v.data === data), app = xs[0] && appById[xs[0].app], who = new Set(people());
    const own = (xs[0] ? fieldsFor(xs[0]) : []).filter(f => f.type !== "links" && f.type !== "project"), seen = new Set(own.map(f => f.k));
    if (app && app.status && !seen.has("status")) own.push({ k: "status", label: "Status", type: "status", ro: true });
    const guess = v => typeof v === "number" ? "num" : typeof v === "boolean" ? "bool" : Array.isArray(v) ? "list" : /^\d{4}-\d\d-\d\d$/.test(v) ? "date" : who.has(v) ? "person" : index.has(v) ? "ref" : "text";
    for (const { r } of xs) for (const [k, v] of Object.entries(r)) if (!seen.has(k) && !NOISE.test(k) && v != null && v !== "" && typeof v !== "object") { seen.add(k); own.push({ k, label: k, type: guess(v) }); }
    schemas.set(data, own); }
  return schemas.get(data);
}

// ---------------------------------------------------------------- the verbs: which records take each, what it does, and the change
const asWork = n => n instanceof Quantity && n.dim === "working days" ? n.value : typeof n === "number" ? n : null;
export const VERBS = {
  close: [() => true, "propose closing it", (x, app) => x.data === "activities" ? { pct: 100 } : { [app.statusField || "status"]: DONE[x.data] || Object.keys(app.statuses || {}).find(isDone) || "Closed" }],
  answer: [x => x.data === "rfis", "propose its answer", (x, app, a) => typeof a === "string" ? { answer: a, status: "Answered" } : `answer takes the answer as text, as in '${x.r.id} answer "Use the 1070 guard"!`],
  move: [x => x.data === "activities", "propose moving it, in working days", (x, app, n) => asWork(n) == null ? `move takes working days, as in '${x.r.id} move +2wd!`
    : { start: isoOf(shiftWork(dayOf(x.r.start), asWork(n))), finish: isoOf(shiftWork(dayOf(x.r.finish), asWork(n))) }],
  set: [() => true, "propose changing fields", (x, app, rec) => { if (!S.isCell(rec)) return `set takes the fields in brackets, as in '${x.r.id} set [due : fri]!`; const out = {};
    for (const [k, v] of S.fieldsOf(rec)) { const f = fieldsOfKind(x.data).find(z => z.k === k) || { k, type: "text" }, no = misfit(f, v); if (no) return no; out[k] = plainFor(f, v); } return out; }],
};

// ---------------------------------------------------------------- every type of cell: its fields (k, type, label, read) and verbs
// (one piece of code a type; a field is read-only when it's worked out, or isn't the record's)
export function cellOf(w) {
  w = String(w || "").replace(/^['@]/, ""); const id = idOf(w);
  return id ? recordCell(id) : partCell(w) || modelCell(w) || eventCell(w) || (personOf(w) ? personCell(personOf(w)) : null) || termCell(w);
}
function recordCell(id) {
  const x = index.get(id), r = x.r, app = appById[x.app] || {};
  const fields = fieldsOfKind(x.data).map(f => ({ ...f, read: () => f.k === "status" ? statusOf(app, r) : r[f.k] }));
  if (x.data === "sops") fields.push({ k: "steps", type: "list", label: "Steps", ro: true, read: () => (docOf(r).steps || []).map(s => s.title) });
  fields.push({ k: "links", type: "links", label: "Linked", ro: true, read: () => linksOf(r) });
  return { type: app.name || x.data, id, title: titleOf(r), fields, x, app };
}
function personCell(p) {
  const mine = () => [...index.values()].filter(({ r }) => [r.owner, r.to, r.by].includes(p) && inProject(r)), open = () => mine().filter(v => !isDone(statusOf(appById[v.app], v.r)));
  const list = (k, label, f) => ({ k, type: "links", label, ro: true, read: () => f().map(v => v.r.id) });
  return { type: "person", id: personWord(p), title: p, fields: [{ k: "name", type: "text", ro: true, read: () => p }, ...[...new Set(["actions", "rfis", ...mine().map(v => v.data)])].map(k => list(k, `their open ${k}`, () => open().filter(v => v.data === k))),
    list("late", "theirs, past their date", () => open().filter(v => v.r.due && dayOf(v.r.due) < T0())), list("all", "everything of theirs", mine)] };
}
function termCell(w) {
  const t = termOf(w); if (!t) return null; const [sh, full, also, data, only] = t, items = () => (db[data] || []).filter(r => inProject(r) && (!only || only(r)));
  return { type: "glossary term", id: sh.toLowerCase(), title: `${sh}: ${full}`, fields: [["short", () => sh], ["full", () => full], ["names", () => also.join(", ")]].map(([k, read]) => ({ k, type: "text", ro: true, read }))
    .concat([["all", () => items()], ["open", () => items().filter(r => !isDone(statusOf(appById[(index.get(r.id) || {}).app], r)))]].map(([k, f]) => ({ k, type: "links", ro: true, read: () => f().map(r => r.id) }))) };
}
function eventCell(w) {
  return EVENTS[w] ? { type: "event", id: w, title: EVENTS[w], fields: EVENT_FIELDS.map(([k, type, label]) => ({ k, type, label, ro: true, read: () => (last[w] || {})[k] })) } : null;
}
// models: Xtrůd's, read from their Sprout (the draft Xtrůd opens next, when there is one): each named number worked out
// by Sprout itself from the lines that are only arithmetic, its parts (each placed one by its name), its requirements
// (what each has, in its unit, and the parts it applies to). Read once Sprout is loaded (prepare), and again when the text changes.
let MODELS = [];
const parsed = new Map();
function parseModel(id, src) {
  const m = { id, numbers: new Map(), units: new Map(), parts: new Map(), placed: new Map(), reqs: [] }, lines = src.split("\n"); let g;
  for (const l of lines) {
    if ((g = /^([\w-]+) : part "([^"]+)"/.exec(l))) m.parts.set(g[1], g[2]);
    if ((g = /^\s+([\w-]+) : add ([\w-]+)\s*$/.exec(l))) m.placed.set(g[1], g[2]);
    if ((g = /requirement \["([\w-]+)", "([^"]*)"/.exec(l))) { const q = { id: g[1], text: g[2], have: (/have : ([\w-]+)\s*[,\]]/.exec(l) || [])[1], unit: (/unit : "([^"]*)"/.exec(l) || [])[1], applies: ((/applies : \[([^\]]*)\]/.exec(l) || [])[1] || "").split(/\s*,\s*/) };
      m.reqs.push(q); if (q.have && UNITS[q.unit]) m.units.set(q.have, q.unit); } }
  const prog = lines.filter(l => /^[a-z][\w-]* : [\w\s.+*/()-]+?(?:\s--.*)?$/.test(l)).map(l => l.replace(/\s+--.*$/, "")).join("\n");
  S.setLog(() => {}); try { const c = S.load(prog); for (const k of c.fieldNames()) { const v = c.field(k); if (typeof v === "number") m.numbers.set(k, v); } } catch (e) {} finally { S.setLog(t => console.log("sprout: " + t)); }
  return m;
}
export async function prepare() {
  if (!S) return; const { EXAMPLES } = await import("../parametricIDE/models.js");
  MODELS = EXAMPLES.filter(d => typeof d.code === "string" && /: part "/.test(d.code)).map(d => { let src = d.code; try { src = JSON.parse(localStorage.getItem("pide.code." + d.id)) || src; } catch (e) {}
    const was = parsed.get(d.id); if (!was || was.src !== src) parsed.set(d.id, { src, m: parseModel(d.id, src) }); return parsed.get(d.id).m; })
    .sort((a, b) => db.components.some(c => [...b.parts.values()].includes(c.part)) - db.components.some(c => [...a.parts.values()].includes(c.part)));
}
const number = (M, k) => ({ k, type: "num", unit: M.units.get(k), label: k, ro: true, read: () => M.numbers.get(k) });
function modelCell(w) {
  const M = MODELS.find(m => m.id === w); if (!M) return null;
  return { type: "model", id: w, title: `Xtrůd's model ${w}`, fields: [...[...M.numbers.keys()].map(k => number(M, k)), { k: "parts", type: "list", ro: true, read: () => [...M.placed.keys()] }, { k: "requirements", type: "links", ro: true, read: () => M.reqs.map(q => q.id) }] };
}
function partCell(w) {
  const M = MODELS.find(m => m.placed.has(w)); if (!M) return null;
  const title = M.parts.get(M.placed.get(w)), comp = db.components.find(c => c.part === title), base = comp ? recordCell(comp.id) : { fields: [] }, reqs = M.reqs.filter(q => q.applies.includes(w));
  const own = [...new Set(reqs.map(q => q.have).filter(k => M.numbers.has(k)))].map(k => number(M, k)).concat({ k: "requirements", type: "links", ro: true, read: () => reqs.map(q => q.id) }, { k: "model", type: "text", ro: true, read: () => M.id });
  return { ...base, type: "part", id: w, title: title || w, fields: [...own, ...base.fields.filter(f => !own.some(o => o.k === f.k))] };
}
// a value's own words, for completion: a date's, a quantity's (and its units), money's: from the kind's methods
function valueCell(v) {
  if (v instanceof Person) return personCell(v.name); if (!v || typeof v !== "object" || v instanceof W.Word) return null;
  const words = Object.keys(v.methods).filter(k => /^[a-z]/.test(k)), what = typeName(v);
  return { type: what.replace(/^an? /, ""), id: v.sproutText(), title: S.format(v), fields: words.map(k => ({ k, type: `${what}'s word`, ro: true, read: () => null })) };
}
export const typeCell = w => cellOf(w) || (S ? valueCell(valueOf(w)) : null);

// ---------------------------------------------------------------- reading and writing a field
// a stored value as a typed Sprout value, and back
function typed(f, v) {
  if (v == null || v === "") return false;
  if (f.unit && typeof v === "number") return keep(new Quantity(v * UNITS[f.unit][1], f.unit));
  if (f.type === "date" && dayOf(v) != null && !isNaN(dayOf(v))) return new W.SproutDate(dayOf(v));
  if (f.type === "money" && typeof v === "number") return new W.Money(Math.round(v * 100));
  if (f.type === "person" && personOf(personWord(v))) return keep(new Person(v));
  if (Array.isArray(v)) return S.valueCellOf(v.map(x => index.has(x) || cellOf(x) ? W.wordOf(x) : x));
  return typeof v === "string" && index.has(v) && f.type === "ref" ? W.wordOf(v) : v;
}
const unwrap = v => v instanceof Field ? v.read() : v;
export function plainFor(f, v) {
  v = unwrap(v);
  if (v instanceof W.SproutDate) return isoOf(v.days);
  if (v instanceof Quantity) return f.type === "date" ? isoOf(shiftWork(T0(), v.value)) : v.value;
  if (v instanceof W.Money) return v.cents / 100;
  if (v instanceof Person) return v.name;
  if (v instanceof W.Word) return idOf(v.name) || v.name;
  if (v && v.person) return v.person; if (v && v.core) return v.core;   // (the command line's own words for people and records)
  if (typeof v === "string" && f.type === "date" && dayWord(v.replace(/ /g, "-")) != null) return isoOf(dayWord(v.replace(/ /g, "-")));
  return typeof v === "string" && f.type === "person" ? personOf(v.replace(/^@/, "")) || v : v;
}
// what a field takes, and whether it's been given one: null, or what it wanted
const WANT = { date: "a date (tomorrow, fri, next mon, +3wd, end of month, 19APR2027)", num: "a number or a quantity (180mm)", pct: "a number", pct1: "a number", money: "money ($15k) or a number",
  person: "a person (@sam)", ref: "a record ('rfi-007)", bool: "true or false" };
export function misfit(f, v) {
  v = unwrap(v); const t = f.type, said = `${f.k} takes ${f.options ? "one of " + f.options.join(", ") : WANT[t]}; ${typeof v === "string" ? `“${v}”` : S.format(v)} is ${typeName(v)}`;
  const ok = t === "date" ? v instanceof W.SproutDate || (v instanceof Quantity && v.dim === "working days") || (typeof v === "string" && plainFor(f, v) !== v)
    : /^(num|pct|pct1)$/.test(t) ? typeof v === "number" || v instanceof Quantity : t === "money" ? typeof v === "number" || v instanceof W.Money
    : t === "person" ? v instanceof Person || (v && v.person) || (typeof v === "string" && !!personOf(v)) || people().includes(v) : t === "ref" ? v instanceof W.Word || (v && v.core) || (typeof v === "string" && !!idOf(v))
    : t === "bool" ? typeof v === "boolean" : f.options ? f.options.includes(v) : typeof v === "string" || typeof v === "number";
  return ok ? null : said;
}
// a value as it is typed in this syntax (what a person would type, and what a proposal shows)
export const literalOf = (f, v) => v == null || v === "" ? '""' : f.type === "date" && /^\d{4}-\d\d-\d\d$/.test(v) ? fdate(v) : f.type === "person" && personOf(personWord(v)) ? "@" + personWord(v)
  : index.has(v) && typeof v === "string" ? "'" + v : typeof v === "number" || typeof v === "boolean" ? String(v) : JSON.stringify(String(v));
export const sayChange = (id, fields) => { const fs = Object.entries(fields || {}), f = k => fieldsOfKind((index.get(id) || {}).data).find(z => z.k === k) || { k };
  return fs.length === 1 ? `'${id} ${fs[0][0]} ${literalOf(f(fs[0][0]), fs[0][1])}!` : `'${id} set [${fs.map(([k, v]) => `${k} : ${literalOf(f(k), v)}`).join(", ")}]!`; };

// a cell's words as Sprout methods: each field a Field (read it, or give it a value and !), each verb its change, waiting for !
function methodsFor(c, base = I.PROTOTYPES.every) {
  const m = Object.create(base), M0 = I.methodTakingNothing, M1 = I.methodTakingOne, wait = (said, ch) => typeof ch === "string" ? miss(ch) : new Pending(said, c.id, ch);
  for (const f of c.fields) m[f.k] = M0(() => keep(new Field(c, f)));
  if (c.x && c.app.fields) for (const [v, [takes, , make]] of Object.entries(VERBS)) if (takes(c.x)) m[v] = make.length > 2 ? M1((me, a) => wait(`'${c.id} ${v} ${S.format(unwrap(a))}`, make(c.x, c.app, unwrap(a)))) : M0(() => wait(`'${c.id} ${v}`, make(c.x, c.app)));
  return m;
}
// what a cell's words are, for completion: [[word, what]]
const now = (f, v = f.read()) => v == null || v === "" ? "" : " · " + (Array.isArray(v) ? v.join(", ") : /^\d{4}-\d\d-\d\d$/.test(v) ? fdate(v) : f.unit ? +(+v).toPrecision(5) + f.unit : String(v)).slice(0, 60);
export const wordsOf = c => [...(c.x && c.app.fields ? Object.entries(VERBS).filter(([, [takes]]) => takes(c.x)).map(([v, [, what]]) => [v, what]) : []),
  ...c.fields.map(f => [f.k, (f.unit || f.type || "text") + now(f)])];
// the values a field could be given next, for completion
export const valuesFor = f => f.type === "date" ? ["today", "tomorrow", "fri", "next mon", "+3wd", "end of month"].map(w => [w, fdate(isoOf(dayWord(w.replace(/ /g, "-")) ?? shiftWork(T0(), 3)))])
  : f.type === "person" ? people().filter(p => personOf(personWord(p))).map(p => ["@" + personWord(p), p]) : f.options ? f.options.map(o => [JSON.stringify(o), "one it can be"]) : f.unit ? Object.keys(UNITS).filter(u => UNITS[u][0] === UNITS[f.unit][0]).map(u => ["1" + u, UNITS[u][0]]) : [];
// a value as the command line shows it
export function show(v) {
  v = unwrap(v);
  if (v instanceof W.SproutDate) return fdate(isoOf(v.days)); if (v instanceof Person) return v.name; if (v instanceof W.Word) return v.name; if (v === false) return "empty"; if (v instanceof Quantity && v.dim === "working days") return `${v.sproutText()}: ${fdate(isoOf(shiftWork(T0(), v.value)))}`;
  if (S.isCell(v)) return S.partsOf(v).map(show).join(", "); return S.format(v);
}
// a value as the command line draws it: a record, records, a change not yet proposed (and the line that proposes it), or text
export function block(v) {
  if (v instanceof Pending) return { text: `Nothing proposed yet (${Object.entries(v.fields).map(([k, x]) => `${k} ${/^\d{4}-\d\d-\d\d$/.test(x) ? fdate(x) : x}`).join(", ")}): the line that proposes it is below.`, cmd: v.said + "!" };
  const c = v instanceof W.Word && cellOf(v.name), ids = xs => xs.every(x => x instanceof W.Word && index.has(x.name)) && xs.length ? { ids: xs.map(x => x.name) } : null;
  if (c && c.x && c.id === c.x.r.id) return { record: c.id };
  if (c) return { text: `${c.title} (${c.type})\n` + c.fields.map(f => f.k + now(f)).join("\n") };
  if (v instanceof Person) return { ids: personCell(v.name).fields.filter(f => f.type === "links" && !/^(late|all)$/.test(f.k)).flatMap(f => f.read()) };
  return (S.isCell(unwrap(v)) && ids(S.partsOf(unwrap(v)))) || { text: show(v) };
}
export const ours = v => v instanceof Value || v instanceof Field || v instanceof Pending || v instanceof W.Word || v instanceof W.SproutDate;
export const person = p => keep(new Person(p));

// ---------------------------------------------------------------- installed once Sprout is loaded (sop-run.js loadSprout)
export function install(S0) {
  if (S) return; S = S0; W = S.words; I = S.internals;
  // a field of a cell: reads as its value (its value's words, its comparisons); given a value, the change it would make
  Field = class extends S.Native {
    constructor(c, f) { super(f.k, null); Object.assign(this, { c, f, kind: "field", fn: v => this.give(v) }); }
    read() { return typed(this.f, this.f.read()); }
    sproutText() { return S.format(this.read()); }
    sameAs(b) { return S.equal(this.read(), unwrap(b)); }
    get methods() { const v = this.read(), m = I.methodsOf(v); return new Proxy({}, { get: (_, w) => { const x = m[w]; return x && { takesArgument: x.takesArgument, run: (me, a) => x.run(v, unwrap(a)) }; } }); }
    give(v) {
      const { c, f } = this; if (v === false) return miss(`${f.k} takes ${WANT[f.type] || "a value"}, given before the end of the line`);
      if (f.ro || !c.x || !c.app.fields) return miss(`${c.id} ${f.k} is ${c.x ? "worked out" : `the ${c.type}'s`}: it can be read here, not set`);
      const no = misfit(f, v); if (no) return miss(no);
      return keep(new Pending(`'${c.id} ${f.k} ${literalOf(f, plainFor(f, v))}`, c.id, { [f.k]: plainFor(f, v) }));
    }
  };
  // a change, waiting for ! (decision 33's effect): sent !, it's proposed; without, it is only shown
  Pending = class extends S.Native {
    constructor(said, id, fields) { super("change", null); Object.assign(this, { said, id, fields, kind: "change", fn: a => a !== false ? miss(`${said}! ends a line: nothing follows it`) : sink ? sink(this) : miss(`${said}! is for the command line: nothing here takes a proposal`) }); }
    sproutText() { return this.said; }
  };
  // a word naming a cell has the cell's words; date + 3wd counts working days; what the store keeps reads back
  const words = W.Word.prototype.methods; Object.defineProperty(W.Word.prototype, "methods", { get() { const c = cellOf(this.name); return c ? methodsFor(c, words) : words; } });
  Object.defineProperty(Quantity.prototype, "methods", { value: quantityWords() });
  const DM = W.SproutDate.prototype.methods; for (const op of ["+", "-"]) { const was = DM[op]; DM[op] = I.methodTakingOne((a, n) => n instanceof Quantity && n.dim === "working days" ? new W.SproutDate(shiftWork(a.days, op === "+" ? n.value : -n.value)) : was.run(a, n)); }
  DM.working = I.methodTakingNothing(a => new W.SproutDate(weekday(a.days) % 6 ? a.days : shiftWork(a.days, 1)));
  const lit = W.literal; W.literal = (form, text, line) => made.get(form + " " + text) || lit(form, text, line);
}
// a quantity's words: arithmetic in its dimension, comparisons, and in (a unit of its dimension: 'stair rise in m)
function quantityWords() {
  const one = I.methodTakingOne, none = I.methodTakingNothing, same = (a, b, op) => b instanceof Quantity && b.dim === a.dim ? true : (miss(`${a.sproutText()} ${op} ${S.format(b)}: ${typeName(b)} isn't ${a.dim === "working days" ? "working days" : "a " + a.dim}`), false);
  const cmp = (op, f) => one((a, b) => same(a, b, op) && f(+a.base.toPrecision(12), +b.base.toPrecision(12)));
  return Object.assign(Object.create(I.PROTOTYPES.every), {
    "<": cmp("<", (x, y) => x < y), ">": cmp(">", (x, y) => x > y), "<=": cmp("<=", (x, y) => x <= y), ">=": cmp(">=", (x, y) => x >= y),
    "+": one((a, b) => same(a, b, "+") && keep(new Quantity(a.base + b.base, a.unit))), "-": one((a, b) => same(a, b, "-") && keep(new Quantity(a.base - b.base, a.unit))),
    "*": one((a, n) => typeof n === "number" ? keep(new Quantity(a.base * n, a.unit)) : miss(`a quantity is multiplied by a number`)),
    "/": one((a, b) => typeof b === "number" ? keep(new Quantity(a.base / b, a.unit)) : same(a, b, "/") && a.base / b.base),
    value: none(a => a.value), unit: none(a => a.unit),
    in: none(a => keep({ kind: "units", sproutText: () => `${a.sproutText()} in…`, methods: Object.assign(Object.create(I.PROTOTYPES.every), Object.fromEntries(Object.keys(UNITS).filter(u => UNITS[u][0] === a.dim).map(u => [u, none(() => keep(new Quantity(a.base, u)))]))) })),
  });
}
