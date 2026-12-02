// The command line (Ctrl K). A command is a Sprout expression, worked out by SproutSQL (a step in its own SQLite, in
// this browser's memory), with CORE's words in reach: every record by its id, each list, each person, and a few verbs.
// Reads print here. A write never writes: it becomes a proposal in Changes waiting, shown here with what it would
// change, and Enter applies it through ai.js's apply (so the loop, the procedures, the forecast, TRACE and undo see it).
// With nothing typed, it is the search it always was: apps, records and actions.
import { db, ctx, esc, index, titleOf, appById, APPS, inProject, statusOf, late, people, personOf, personWord, known, drawer, toast, paletteActions, chip, fdate, prefs, savePrefs, linksOf } from "./core.js";
import * as AI from "./ai.js";
import { attach } from "./complete.js";
import { TODAY } from "./data.js";
import { isoOf } from "../engine/time.js";
import { EVENTS } from "../engine/loop.js";
import * as Cells from "./cells.js";
import { cellOf } from "./forecast.js";
import { GLOSSARY, termOf } from "./apps.js";
import { icon, appIcon } from "./icons.js";
import { docOf } from "./sop-run.js";
import { whenText, approved } from "./sop-engine.js";
import * as T from "../engine/trust.js";
import * as Store from "../engine/store.js";

// ---------------------------------------------------------------- the words
// Most words aren't written here: they come from what CORE holds, as a type provider's do. Every list is a word because
// its table exists, every record because it exists, every field a word on its record (as its app types it) and on its
// list, every person, every event, every procedure. Each kind of word is made by one piece of code (vocabulary, below);
// only the verbs are written by hand. help prints both, each with an example taken from the records as they are now.
const some = (k, f = () => true) => (db[k] || []).find(r => inProject(r) && f(r)) || (db[k] || [])[0] || { id: "" };
export const KINDS = [
  ["kind", "a list, there because its table is: all, open, late, a field to sort by, where [field : value], add", () => `rfis where [court : "Owner"]`],
  ["record", "a record, by its id (alone, Enter opens it)", () => some("rfis", r => r.status === "Open").id],
  ["field", "a field of a record, typed as its app types it; completion shows each with its value", () => `${some("actions").id} due`],
  ["relation", "links, and a field holding another id, give the record itself", () => `${some("actions", r => r.from).id} from title`],
  ["person", "a person by a word: their open items; actions, rfis, late", () => `${personWord(some("actions").owner || "Sam Okoro")} actions`],
  ["event", "added, changed, deleted, opened, daily: listeners says which procedure steps run on one", () => "listeners changed"],
  ["procedure", "a procedure is a record; source shows its steps", () => `source ${some("sops").id}`],
  ["term", "a glossary term by any of its names (CWP, work-package): the records it means", () => "cwp"],
  // the record syntax (cells.js): a quoted word is the thing it names, typed; a field, a value and ! proposes
  ["'record", "a record by its id or an alias ('cwp-2.1): a field after it reads, typed", () => `'${some("actions").id} due`],
  ["'record field value!", "proposes setting the field; without the ending, nothing changes. Enter applies", () => `'${some("actions").id} due tomorrow!`],
  ["'part", "a part of an Xtrůd model: its numbers in their units, its requirements, its record", () => "'stair rise in mm"],
  ["'model", "an Xtrůd model: its named numbers, parts and requirements", () => "'compound parts"],
  ["date", "today, tomorrow, fri, next mon, +3wd, -2wd, end of month, 19APR2027: on working days", () => "fri + 3wd"],
  ["quantity", "a number in a unit (180mm, 2.5m, 40kN, 3h, 12%) or money ($15k): 180mm = 0.18m", () => "2.5m in mm"],
  ["@person", "a person by a word: their open items", () => `@${personWord(some("actions").owner || "Sam Okoro")} actions`],
];
export const VERBS = [
  ["close", "proposes closing a record", "'action-03 close!"],
  ["answer", "proposes an RFI's answer", "'rfi-007 answer \u201cUse the 1070 guard\u201d!"],
  ["move", "proposes moving an activity by working days", "'activity-stair move +2wd!"],
  ["set", "proposes changing fields, each checked against its type as you type (without the quote and the ending, it proposes at once, as before)", "'action-05 set [due : fri, owner : @sam]!"],
  ["add", "proposes a new record in a list", "actions add [title : \u201cBook the crane\u201d, owner : sam]"],
  ["why", "where a value comes from: what made the record, and each change to it or to one field", "why [rfi-002, \u201cdue\u201d]"],
  ["history", "a record's changes and TRACE entries; alone, the commands run here", "history rfi-002"],
  ["listeners", "the procedure steps an event sets off", "listeners added"],
  ["source", "a procedure's steps, as written", "source procedure-07"],
  ["forecast", "a project's forecast finish and cost", "forecast tower"],
  ["query", "SQL over CORE's records, read only (the SQL app's tables)", "query \u201cselect count(*) from actions\u201d"],
  ["help", "this table", "help"],
  ["?", "a question in plain English, for the model picked in Ask Claude", "? what is late on the stair"],
];
export const vocab = () => [...KINDS.map(([w, d, e]) => [w, d, e()]), ...VERBS];
export const VOCAB = VERBS;   // (the hand-written part)
export const vocabText = () => vocab().map(([w, d, e]) => `${w}: ${d}. Example: ${e.replace(/[\u201c\u201d]/g, '"')}`).join("\n") + "\nA quoted word is the record, part, model or person it names; a field after it reads; a field, a value and ! proposes the change ('action-05 due tomorrow!, 'action-05 owner @sam!); write proposals that way. It is Sprout: words are sent left to right with no precedence (rfis late length), text is in double quotes, a record is [name : value, …] and a list's keep takes a cell: actions open keep [a | a owner = \"Sam Okoro\"].";

// ---------------------------------------------------------------- the runtime: Sprout and SQLite, loaded on first use
let rt = null;
const runtime = () => rt || (rt = (async () => {
  const [{ loadSprout }, sq] = await Promise.all([import("./sop-run.js"), import("../engine/vendor/sqlite/sqlite3.js")]);
  const S = await loadSprout(), sqlite3 = await sq.default({ print: () => {}, printErr: () => {} });
  return { S, Q: window.SproutSQL, db: new sqlite3.oo1.DB(":memory:") };
})().catch(e => { rt = null; throw e; }));

const { isDone } = Cells;
const lists = () => APPS.filter(a => a.data && a.fields && Array.isArray(db[a.data]));
const appOfList = k => lists().find(a => a.data === k);
const inView = app => db[app.data].filter(r => app.global || inProject(r));
const lateOf = (app, r) => late({ ...r, due: r[app.due || "due"], status: statusOf(app, r) });
const named = p => p && /^[A-Z][a-z]+ [A-Z]/.test(p);
// a project by a word: its id, or one word of it (tower: riverside-tower, the first that has it)
const projectWords = () => { const m = new Map(); for (const p of db.projects) { m.set(p.id, p.id); for (const w of p.id.split("-")) if (!m.has(w) && w.length > 2) m.set(w, p.id); } return m; };

// what the command line suggests after a word, and to start with (complete.js asks): from the schema and the records
const showVal = v => v == null || v === "" ? "empty" : /^\d{4}-\d\d-\d\d$/.test(String(v)) ? fdate(v) : String(v).slice(0, 40);
const listOf = w => appOfList(w) || (termOf(w) && appOfList(termOf(w)[3]));
// the fields of what a word names (a record, by id or alias, or a list): each with its type and, for a record, its value
const fieldsFor = w => { const id = Cells.idOf(w), c = id && Cells.cellOf(id), app = !c && listOf(String(w).replace(/^'/, ""));
  return c ? c.fields.filter(f => !f.ro).map(f => ({ ...f, now: showVal(f.read()) })) : app && app.fields ? app.fields.filter(f => f.type !== "status" || !app.status) : []; };
function wordsAfter(prev, before) {
  prev = prev && prev.replace(/^['@]/, ""); const id = prev && Cells.idOf(prev);
  // after a cell's field, the values it could take (after 'action-05 due: tomorrow, fri, +3wd…)
  const c2 = before && !id && Cells.typeCell(before.replace(/^['@]/, "")), f2 = c2 && c2.fields.find(f => f.k === prev && !f.ro);
  if (f2) return Cells.valuesFor(f2);
  if (id) return [...Cells.wordsOf(Cells.cellOf(id)), ["open", "open it"]];
  if (prev && listOf(prev)) return [["open", "not closed"], ["late", "past their date"], ["all", "every one in view"], ["where", "those whose fields match"], ["add", "propose a new one"], ["length", "how many"], ...fieldsFor(prev).map(f => [f.k, `sort by ${f.label} · ${f.type || "text"}`])];
  if (prev === "forecast") return [...projectWords().keys()].map(w => [w, "project"]);
  if (prev === "listeners") return Object.entries(EVENTS);
  if (prev === "source") return db.sops.map(r => [r.id, r.title]);
  if (prev) { const c = Cells.typeCell(prev); return c ? Cells.wordsOf(c) : []; }
  return [...VERBS.filter(([w]) => !/^(close|answer|move|set|add|\?)$/.test(w)).map(([w, d]) => [w, d]), ["today", fdate(TODAY)], ...lists().map(a => [a.data, a.name]),
    ...GLOSSARY.flatMap(([sh, full, also]) => [sh.toLowerCase(), ...also].map(w => [w, `${sh}: ${full}`])), ...Object.entries(EVENTS), ...people().filter(named).map(p => [personWord(p), p])];
}
const base = known("command");
export const K = { ...base, words: wordsAfter, fields: fieldsFor, field: (w, k) => fieldsFor(w).find(f => f.k === k) || null, rec: w => base.rec(Cells.idOf(w) || w),
  date: w => { const d = Cells.dayWord(w.replace(/ /g, "-")); return d != null ? isoOf(d) : /^[+-]?\d+wd$/.test(w) ? "+wd" : null; }, qty: Cells.qtyWord };

// ---------------------------------------------------------------- the vocabulary, as Sprout values
// Records, lists and people are values that carry their own words (Sprout's way for a library's kinds, decision 96);
// a write queues an effect, carried out after the step, that makes the proposal. One piece of code a kind of word.
function vocabulary(S, out) {
  const M0 = S.internals.methodTakingNothing, M1 = S.internals.methodTakingOne, base = S.internals.PROTOTYPES.every, env = {};
  const kind = (name, words) => { const v = { core: name, sproutText: () => name }; let m = null; Object.defineProperty(v, "methods", { get: () => m || (m = Object.assign(Object.create(base), words())) }); return v; };
  const list = ids => S.valueCellOf(ids.map(id => env[id]).filter(Boolean));
  const val = v => v == null ? false : typeof v === "string" ? (index.has(v) && env[v]) || v : typeof v === "number" || typeof v === "boolean" ? v : Array.isArray(v) && v.every(x => typeof x !== "object") ? S.valueCellOf(v.slice()) : false;
  const plainOf = v => v && v.core && index.has(v.core) ? v.core : v && v.person ? v.person : S.isCell(v) ? S.format(v) : v;
  const miss = said => { out.errors.push(said); return false; };
  const propose = (tool, input) => { const r = AI.RECORD_TOOLS.find(t => t.name === tool).run(input); if (r.error) return miss(r.error);
    S.effect(() => out.cards.push(r.card)); out.quiet = true; return `proposed: ${r.card.title}`; };
  // fields as written in a command, as the app keeps them: a date its date, a person their name, a record its id
  const fieldsOf = (app, rec) => Object.fromEntries([...S.fieldsOf(rec)].map(([k, v]) => [k, Cells.plainFor(app.fields.find(z => z.k === k) || { k }, v)]));
  // records: each field (a relation gives the record it names), and the verbs
  for (const [id, x] of index) env[id] = kind(id, () => { const r = x.r, app = appById[x.app] || {}, ks = new Set([...(app.fields || []).map(f => f.k), ...Object.keys(r)].filter(k => !/^(log|why|doc|versions|auto|made|items|notes)$/.test(k)));
    const set = fields => app.fields ? propose("propose_update", { id, fields }) : miss(`${id} can't be changed from here`), verb = (v, a) => { const ch = Cells.VERBS[v][2](x, app, a); return typeof ch === "string" ? miss(ch) : set(ch); };
    return { ...Object.fromEntries([...ks].map(k => [k, M0(() => val(r[k]))])), title: M0(() => titleOf(r)), status: M0(() => statusOf(app, r) || false), links: M0(() => list(linksOf(r))),
      open: M0(() => { S.effect(() => out.opens.push(id)); out.quiet = true; return id; }),
      close: M0(() => verb("close")), answer: M1((me, a) => x.data === "rfis" ? verb("answer", String(plainOf(a))) : miss(`only an RFI takes an answer, and ${id} isn't one`)),
      move: M1((me, n) => x.data === "activities" ? verb("move", n) : miss(`only an activity moves, and ${id} isn't one`)), set: M1((me, rec) => verb("set", rec)) }; });
  // kinds: a list for each table (and for each glossary term, by any of its names); its fields sort it, where filters it
  const kindOf = (name, app, only = () => true) => kind(name, () => { const all = () => inView(app).filter(only), ids = rs => list(rs.map(r => r.id));
    const by = k => (a, b) => String(a[k] ?? "\uffff").localeCompare(String(b[k] ?? "\uffff"), "en-CA", { numeric: true });
    return { ...Object.fromEntries(app.fields.map(f => [f.k, M0(() => ids(all().slice().sort(by(f.k))))])),
      all: M0(() => ids(all())), open: M0(() => ids(all().filter(r => !isDone(statusOf(app, r))))), late: M0(() => ids(all().filter(r => lateOf(app, r)))), length: M0(() => all().length),
      where: M1((me, rec) => { if (!S.isCell(rec)) return miss(`where takes fields in brackets, as in ${name} where [status : "Open"]`); const want = fieldsOf(app, rec);
        return ids(all().filter(r => Object.entries(want).every(([k, v]) => String(k === "status" ? statusOf(app, r) : r[k] ?? "").toLowerCase() === String(v).toLowerCase()))); }),
      add: M1((me, rec) => S.isCell(rec) ? propose("propose_record", { app: app.id, fields: fieldsOf(app, rec) }) : miss(`add takes the fields in brackets, as in ${name} add [title : "…"]`)) }; });
  for (const app of lists()) env[app.data] = kindOf(app.data, app);
  for (const [sh, full, also, k, only] of GLOSSARY) { const app = appOfList(k); if (app) for (const w of [sh.toLowerCase(), full.replace(/ /g, "-"), ...also]) if (!env[w]) env[w] = Object.assign(kindOf(w, app, only), { items: () => inView(app).filter(only || (() => true)).map(r => r.id) }); }
  // people
  for (const p of people().filter(named)) env[personWord(p)] = Cells.person(p);
  // events, and the procedure steps that listen for each
  const steps = type => db.sops.flatMap(r => (docOf(r).steps || []).filter(s => s.run && s.run.when && String(s.run.when).split(":")[0] === type).map(s => `${r.id} rev ${r.rev}, step \u201c${s.title}\u201d: ${whenText(s.run.when)}${approved(r) ? "" : " (not approved to run on its own)"}`));
  for (const [e, what] of Object.entries(EVENTS)) env[e] = Object.assign(kind(e, () => ({})), { show: () => `${e}: ${what}. ${steps(e).length} procedure step${steps(e).length === 1 ? "" : "s"} listen: listeners ${e}` });
  const text = v => { out.quiet = false; return v; };
  env.listeners = new S.Native("listeners", a => { const e = String(a && a.core || a).split(":")[0]; return EVENTS[e] ? text(steps(e).join("\n") || `Nothing listens for ${e}.`) : miss(`listeners takes an event: ${Object.keys(EVENTS).join(", ")}`); });
  env.source = new S.Native("source", a => { const r = db.sops.find(z => z.id === plainOf(a)); if (!r) return miss("source takes a procedure, as in source procedure-07");
    return (docOf(r).steps || []).map((s, i) => `${i + 1}. ${s.title}${s.run ? `\n   ${s.run.kind}${s.run.when ? `, ${whenText(s.run.when)}` : ""}${s.run.code ? `:\n   ${String(s.run.code).replace(/\n/g, "\n   ")}` : ""}` : ""}`).join("\n"); });
  // where a value comes from: what made the record (the chain of procedures, when one did) and each change, to it or to one field
  const story = (id, field) => { const r = index.get(id).r, f = field && ((appById[index.get(id).app] || {}).fields || []).find(z => z.k === field), say = l => !field || new RegExp(`\\b(${field}${f ? "|" + f.label : ""})\\b`, "i").test(l);
    const made = Array.isArray(r.why) ? r.why.map(l => l.sop ? `made by ${l.sop} rev ${l.rev}, step \u201c${l.step}\u201d` : l.what) : [];
    const trace = T.log.filter(e => e.target && e.target.id === id && (!field || (e.after && field in e.after))).map(e => `TRACE ${e.n}, ${e.at.slice(0, 16).replace("T", " ")}: ${e.what} (proposed by ${e.proposed ? e.proposed.label || e.proposed.by : "?"}, applied by ${e.applied})`);
    return [...(field ? [`${id} ${field} is ${showVal(r[field])}`] : made), ...(r.log || []).filter(l => say(l.what)).map(l => `${l.at}: ${l.what}`), ...trace].join("\n") || `Nothing recorded about ${id}${field ? ` ${field}` : ""} yet: it is as the demo began.`; };
  env.why = new S.Native("why", a => { const [rec, field] = S.isCell(a) ? S.partsOf(a) : [a]; const id = plainOf(rec); return index.has(id) ? text(story(id, field && String(plainOf(field)))) : miss(`why takes a record, or a record and a field: why [rfi-002, "due"]`); });
  env.history = new S.Native("history", a => { const id = plainOf(a); return index.has(id) ? text(story(id)) : miss("history takes a record, as in history rfi-002"); });
  const fc = pid => { const c = cellOf(pid), t = (db.projects.find(p => p.id === pid) || {}).title || pid;
    return !c || !c.finish ? `${t}: not worked out yet` : `${t}: finish P50 ${fdate(c.finish.p50)}, P80 ${fdate(c.finish.p80)}; cost P50 $${Math.round(c.cost.p50).toLocaleString("en-CA")}, P80 $${Math.round(c.cost.p80).toLocaleString("en-CA")}${c.state === "settled" ? "" : ` (${c.state})`}`; };
  env.forecast = Object.assign(kind("forecast", () => Object.fromEntries([...projectWords()].map(([w, pid]) => [w, M0(() => fc(pid))]))), { show: () => fc(db.projects.some(p => p.id === ctx.project) ? ctx.project : "riverside-tower-site-offices") });
  env.help = kind("help", () => ({})); env.today = TODAY;
  Cells.proposeWith(ch => propose("propose_update", { id: ch.id, fields: ch.fields }));
  env.query = new S.Native("query", a => { const sql = String(plainOf(a)); out.quiet = true; S.effect(() => out.pending.push(import("./sqlapp.js").then(m => m.read(sql)).then(r => out.blocks.push({ rows: r }), e => out.errors.push(`SQLite says: ${e.message || e}`)))); return sql; }, true);
  return env;
}

// ---------------------------------------------------------------- running a line
const HKEY = "taskiap.command.history";
export const history = (() => { try { const h = JSON.parse(localStorage.getItem(HKEY) || "[]"); return Array.isArray(h) ? h : []; } catch (e) { return []; } })();
const remember = line => { if (history[history.length - 1] !== line) history.push(line); if (history.length > 100) history.shift(); try { localStorage.setItem(HKEY, JSON.stringify(history)); } catch (e) {} };
// Sprout's own messages, said as a person would read them
const friendly = m => { try { m = /^\{/.test(m) ? JSON.parse(m).message : m; } catch (e) {} return String(m && m.message || m).replace(/^lint: /, "").replace(/ \(line 1\)$/, "").replace(/line 1: /, "").replace(/^"([^"]+)" isn't a word Sprout knows yet(.*)$/, (s, w, rest) => `I don't know the word ${w}${rest.replace(/: put spaces around -.*$/, "")}. Try help for the words I know.`); };
let n = 0;
// run(line) → { line, value, blocks, cards, errors, text }: proposals made (or, with dry, only listed in suggested)
export async function run(line, { dry = false, by } = {}) {
  line = String(line || "").trim(); const out = { line, blocks: [], cards: [], errors: [], opens: [], pending: [], printed: [], quiet: false, value: undefined };
  if (!line) return done(out);
  let R; try { R = await runtime(); } catch (e) { out.errors.push(`The command line couldn't start Sprout here: ${e.message || e}`); return done(out); }
  const { S, Q } = R, said = []; await Cells.prepare(); const src = Cells.phrases(line);
  S.setLog(m => said.push(m)); S.setOut(t => out.printed.push(t));
  try { const env0 = vocabulary(S, out), env = { ...env0, ...Cells.wordsIn(src, env0) }, store = new Q.Store(Q.wasm(R.db), { env, who: "the command line" });
    store.words = { query: env.query };   // CORE's query reads CORE's records; the command's own database isn't written to
    const f = `command-${++n}.sp`; store.write(f, "it : " + src); store.build(f); const row = store.row(f, "it");
    out.value = row && row.kind !== "code" ? store.decode(row) : undefined; if (row && row.error) said.push(row.error);
  } catch (e) { said.push(S.errorText ? S.errorText(e) : e.message); }
  finally { S.setLog(m => console.log("sprout: " + m)); S.setOut(t => console.log(t)); }
  await Promise.all(out.pending);
  out.errors.push(...said.filter(m => !/is both a field here and a name in scope/.test(m)).slice(0, 1).map(friendly));   // (the first: what follows a miss is its echo)
  if (out.cards.length) { if (dry) { out.suggested = [line]; suggested.push(line); } else for (const c of out.cards) AI.propose(Object.assign(c, { feature: c.feature || "command", command: line }), by || { by: "person", label: "the command line" }); }
  return done(out, S);
}
// the result as blocks to draw, and as text (what an assistant reads)
function done(out, S) {
  const v = out.value, recs = ids => out.blocks.push({ ids });
  if (!out.quiet && !out.errors.length && v !== undefined) {
    if (Cells.ours(v)) { const b = Cells.block(v); out.blocks.push(b); if (b.cmd) out.suggested = [b.cmd]; }
    else if (v && v.core === "help") out.blocks.push({ help: true }); else if (v && v.name === "history" && !v.core) out.blocks.push({ history: history.slice(-20) });
    else if (v && v.show) out.blocks.push({ text: v.show() }); else if (v && v.items) recs(v.items());
    else if (v && v.core && appOfList(v.core)) recs(inView(appOfList(v.core)).map(r => r.id)); else if (v && v.core && index.has(v.core)) out.blocks.push({ record: v.core });
    else if (S && S.isCell(v) && !S.fieldsOf(v).size && S.partsOf(v).length && S.partsOf(v).every(x => x && index.has(x.core || x.name))) recs(S.partsOf(v).map(x => x.core || x.name));
    else out.blocks.push({ text: typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) ? fdate(v) : S ? S.format(v) : String(v) });
  }
  for (const t of out.printed) out.blocks.unshift({ text: t });
  const row = id => { const x = index.get(id), r = x.r; return [id, titleOf(r), statusOf(appById[x.app], r), r.owner || r.to || r.by || "", r.due ? fdate(r.due) : ""].filter(Boolean).join(" | "); };
  out.text = [...out.blocks.map(b => b.ids ? (b.ids.length ? b.ids.map(row).join("\n") : "(none)") : b.record ? JSON.stringify(index.get(b.record).r, (k, x) => k === "log" ? undefined : x) : b.rows ? [b.rows.columns.join(" | "), ...b.rows.rows.slice(0, 50).map(r => r.join(" | "))].join("\n") : b.help ? vocabText() : b.history ? (b.history.join("\n") || "(no commands yet)") : b.text),
    ...out.cards.map(c => `${out.suggested ? "Suggested, not run" : "Proposed"}: ${AI.summary(c)}${c.id ? ` (${c.id}, waiting for a person to apply it)` : ""}`), ...out.errors].join("\n");
  return out;
}

// ---------------------------------------------------------------- drawing results
const table = (head, rows) => `<div class="tablewrap"><table class="reg cmd-t"><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table></div>`;
const cell = v => v == null ? `<td class="mut">null</td>` : index.has(String(v)) ? `<td>${chip(String(v), { title: false })}</td>` : `<td>${esc(v)}</td>`;
function blockHtml(b) {
  if (b.ids) return b.ids.length ? table(["Id", "Title", "Status", "Who", "Date"], b.ids.slice(0, 200).map(id => { const x = index.get(id), r = x.r, d = r.due || r.need || r.verify || r.start; return `<tr><td>${chip(id, { title: false })}</td><td>${esc(titleOf(r))}</td><td>${esc(statusOf(appById[x.app], r))}</td><td>${esc(r.owner || r.to || r.by || "")}</td><td>${d ? fdate(d) : ""}</td></tr>`; })) + `<p class="small mut">${b.ids.length} record${b.ids.length === 1 ? "" : "s"}</p>` : `<p class="mut">None.</p>`;
  if (b.record) return `<p>${chip(b.record)} ${esc(statusOf(appById[index.get(b.record).app], index.get(b.record).r))}</p>`;
  if (b.rows) return b.rows.columns.length ? table(b.rows.columns, b.rows.rows.slice(0, 200).map(r => `<tr>${r.map(cell).join("")}</tr>`)) : `<p class="mut">Done, no rows.</p>`;
  if (b.help) return table(["Word", "What it does", "Example"], vocab().map(([w, d, e]) => `<tr><td><code>${esc(w)}</code></td><td>${esc(d)}</td><td><button type="button" class="linkish" data-cmd="${esc(e.replace(/[“”]/g, '"'))}"><code>${esc(e)}</code></button></td></tr>`));
  if (b.history) return b.history.length ? `<ol class="cmd-hist">${b.history.map(h => `<li><button type="button" class="linkish" data-cmd="${esc(h)}"><code>${esc(h)}</code></button></li>`).join("")}</ol>` : `<p class="mut">Nothing yet.</p>`;
  if (b.md) return `<div class="cmd-md">${AI.md(b.md)}</div>`;
  return `<p class="cmd-text">${esc(b.text).replace(/\b[a-z][a-z0-9]*(?:-[a-z0-9.]+)+\b/g, w => index.has(w) ? chip(w, { title: false }) : w)}</p>`;
}
const itemHtml = o => `<div class="cmd-item"><p class="cmd-line"><code>${esc(o.line)}</code></p>${o.blocks.map(blockHtml).join("")}
  ${o.cards.map(c => AI.cardHtml(AI.queue.find(k => k.id === c.id) || c)).join("")}${(o.suggested || []).map(s => `<p class="row small">Suggested: <code>${esc(s)}</code> <button type="button" class="btn small" data-cmd="${esc(s)}">Put it in the line</button></p>`).join("")}
  ${o.errors.map(e => `<p class="cmd-err" role="alert">${esc(e)}</p>`).join("")}</div>`;

// ---------------------------------------------------------------- the bar
const log = [];   // this visit's commands and what they gave
const isCommand = t => { const w = (/^[^\s[\]"]+/.exec(t) || [""])[0]; return /^[?["(\d'@$+-]/.test(t) || index.has(w) || wordsAfter(null).some(([x]) => x === w) || !!personOf(w); };
export function commandBar(start = "") {
  document.querySelectorAll(".modal.pal").forEach(m => m.remove());
  const m = document.createElement("div"); m.className = "modal pal"; m.setAttribute("role", "dialog"); m.setAttribute("aria-label", "Command line and search");
  m.innerHTML = `<div class="in"><div class="cmd-out" aria-live="polite"></div>
    <input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" placeholder="Search, or a command: rfis late, action-03 close, help" aria-label="Search, or type a command">
    <div class="palist" role="listbox" aria-label="Apps, records and actions"></div>
    <p class="small mut cmd-foot"><span class="cmd-hint">↑ earlier commands, ↓ the list, Tab takes a suggestion, Enter runs or opens, Esc closes</span> <label class="cmd-set"><input type="checkbox" data-applyenter${prefs.cmdApply ? " checked" : ""}> Apply changes on Enter</label></p></div>`;
  document.body.appendChild(m); const inp = m.querySelector("input[type=text]"), list = m.querySelector(".palist"), outEl = m.querySelector(".cmd-out"); let at = 0, hits = [], picked = false, hi = history.length;
  const ed = attach(inp, K);
  // apps and actions match as you type; records too, then, where SQLite keeps them, ranked by its index with the words found
  const recHit = (app, r, snip) => ({ app, id: r.id, label: titleOf(r), sub: `${r.id} · ${(appById[app] || {}).name || app}`, snip });
  const draw = async () => { const t = inp.value.trim(), q = t.toLowerCase(), cmd = t && isCommand(t) && /\s/.test(t), asked = inp.value, has = h => !q || (h.label + " " + h.sub).toLowerCase().includes(q);
    const fixed = cmd ? [] : [...paletteActions.filter(a => !a.when || a.when()).map(a => ({ label: a.label, sub: `action · ${a.sub}`, run: a.run })), ...APPS.map(a => ({ app: a.id, id: "", label: a.name, sub: "app" }))];
    show(cmd ? [] : [...fixed, ...[...index.values()].map(({ app, r }) => recHit(app, r))].filter(has), cmd, t);
    const found = !cmd && q && await Store.search(q, { kinds: [...new Set([...index.values()].map(v => v.data))] }); if (!found || asked !== inp.value) return; const seen = new Set();
    show([...fixed.filter(has), ...found.filter(f => index.has(f.id) && !seen.has(f.id) && seen.add(f.id)).map(f => recHit(index.get(f.id).app, index.get(f.id).r, f.snip))], cmd, t); };
  const show = (hs, cmd, t) => { hits = hs.slice(0, 40); at = Math.min(at, Math.max(0, hits.length - 1)); list.hidden = !!cmd;
    list.innerHTML = hits.map((h, i) => `<div class="pi${i === at ? " on" : ""}" role="option" id="pi-${i}" aria-selected="${i === at}" data-i="${i}">${h.app && appById[h.app] ? appIcon(appById[h.app]) : `<svg class="ic" aria-hidden="true"></svg>`}<span><b>${esc(h.label)}</b>${h.snip ? `<i class="snip">${esc(h.snip).replace(/\u0002/g, "<mark>").replace(/\u0003/g, "</mark>")}</i>` : ""}</span><small>${esc(h.sub)}</small></div>`).join("") || (t ? `<p class="mut">Nothing found. Enter runs it as a command.</p>` : "");
    if (!ed.open) { if (hits.length && picked) inp.setAttribute("aria-activedescendant", `pi-${at}`); else inp.removeAttribute("aria-activedescendant"); } };
  const paint = () => { outEl.innerHTML = log.slice(-30).map(itemHtml).join(""); outEl.hidden = !log.length; outEl.scrollTop = outEl.scrollHeight; };
  const go = i => { const h = hits[i]; if (!h) return; m.remove(); if (h.run) return h.run(); location.hash = `#/${h.app}${h.id ? "/" + encodeURIComponent(h.id) : ""}`; };
  const waitingHere = () => log.flatMap(o => o.cards).map(c => AI.queue.find(k => k.id === c.id)).filter(k => k && k.state === "waiting");
  const applyAll = async ks => { for (const k of ks) { const r = await AI.apply(k); toast(r.ok ? (r.said || "Applied") : r.said); } paint(); };
  const exec = async t => {
    remember(t); hi = history.length; inp.value = ""; ed.paint(); draw();
    if (index.has(t)) { m.remove(); location.hash = `#/${index.get(t).app}/${encodeURIComponent(t)}`; return; }
    const o = t.startsWith("?") ? await ask(t.slice(1).trim()) : await run(t); o.line = t; log.push(o); paint();
    for (const id of o.opens) { m.remove(); drawer(id); return; }
    if (o.cards.length && prefs.cmdApply) await applyAll(waitingHere());
    else if (o.cards.length) m.querySelector(".cmd-hint").textContent = "Enter applies the change shown, or keep typing: it waits in Changes waiting";
  };
  inp.addEventListener("input", () => { at = 0; picked = false; draw(); });
  inp.addEventListener("keydown", async e => { const t = inp.value.trim();
    if (e.key === "ArrowDown") { e.preventDefault(); if (hi < history.length) { hi++; inp.value = history[hi] || ""; ed.paint(); draw(); return; } picked = true; at = Math.min(hits.length - 1, at + 1); show(hits); }
    else if (e.key === "ArrowUp") { e.preventDefault(); if (picked && at > 0) { at--; show(hits); return; } picked = false; if (hi > 0) { hi--; inp.value = history[hi]; ed.paint(); draw(); } }
    else if (e.key === "Enter") { e.preventDefault(); const w = waitingHere();
      if (!t && w.length) return applyAll(w); if (!t || (picked && hits[at])) return go(at);
      if (!isCommand(t) && hits.length) return go(at);
      return exec(t); }
    else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); m.remove(); } });
  list.onclick = e => { const p = e.target.closest("[data-i]"); if (p) go(+p.dataset.i); };
  m.addEventListener("change", e => { if (e.target.matches("[data-applyenter]")) { prefs.cmdApply = e.target.checked; savePrefs(); } });
  m.addEventListener("click", async e => { if (e.target === m) return m.remove();
    if (await AI.onCardClick(e, paint)) return;
    const c = e.target.closest("[data-cmd]"); if (c) { inp.value = c.dataset.cmd; ed.paint(); draw(); inp.focus(); return; }
    if (e.target.closest("a.chip, a[href^='#/']")) m.remove(); });
  runtime().catch(() => {}); paint(); if (start) inp.value = start; draw(); ed.paint(); inp.focus();
  return m;
}

// ---------------------------------------------------------------- ? a question in plain English
const suggested = [];
async function ask(q) {
  const o = { line: "? " + q, blocks: [], cards: [], errors: [], opens: [], suggested: [] };
  if (!AI.ready()) { o.errors.push("No language model is set up, so I can't take plain English. Pick one in Ask Claude (this browser's own, or Claude with your key); every command works without one."); return o; }
  const ad = { feature: "command", name: "the command line", dry: true, context: () => `You are answering in CORE's command line. Answer briefly. To look things up, use run_command. To change anything, don't: call run_command with the command, and it is shown to the person to run themselves.\n\nThe command line's words:\n${vocabText()}` };
  suggested.length = 0; const cv = AI.conv("command"); cv.history = []; cv.view = [];
  await AI.ask(ad, q, () => {});
  const last = cv.view.filter(x => x.role === "shown").pop();
  if (cv.status) o.errors.push(cv.status); if (last) o.blocks.push({ md: last.text }); o.suggested = [...new Set(suggested)];
  return o;
}
export const suggest = line => suggested.push(line);
