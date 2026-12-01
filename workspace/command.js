// The command line (Ctrl K). A command is a Sprout expression, worked out by SproutSQL (a step in its own SQLite, in
// this browser's memory), with CORE's words in reach: every record by its id, each list, each person, and a few verbs.
// Reads print here. A write never writes: it becomes a proposal in Changes waiting, shown here with what it would
// change, and Enter applies it through ai.js's apply (so the loop, the procedures, the forecast, TRACE and undo see it).
// With nothing typed, it is the search it always was: apps, records and actions.
import { db, ctx, esc, index, titleOf, appById, APPS, inProject, statusOf, late, people, personOf, personWord, known, drawer, toast, paletteActions, chip, fdate, prefs, savePrefs, linksOf } from "./core.js";
import * as AI from "./ai.js";
import { attach, phraseDate } from "./complete.js";
import { TODAY } from "./data.js";
import { dayOf, isoOf, weekday } from "../engine/time.js";
import { cellOf } from "./forecast.js";

// ---------------------------------------------------------------- the words, in one table (help prints it)
export const VOCAB = [
  ["rfi-002", "a record, by its id (on its own, Enter opens it)", "rfi-002"],
  ["rfi-002 due", "one of its fields; links, the records it links to", "rfi-002 links"],
  ["rfis, actions, risks…", "every record of a list in view; open, late, all", "rfis late"],
  ["sam", "a person: their open items; actions, rfis, late", "sam actions"],
  ["close", "proposes closing a record", "action-03 close"],
  ["answer", "proposes an RFI's answer", "rfi-007 answer “Use the 1070 guard”"],
  ["move", "proposes moving an activity by working days", "activity-stair move 2"],
  ["set", "proposes changing fields", "action-05 set [due : “fri”]"],
  ["add", "proposes a new record in a list", "actions add [title : “Book the crane”, owner : sam]"],
  ["forecast", "a project's forecast finish and cost", "forecast tower"],
  ["query", "SQL over CORE's records, read only (the SQL app's tables)", "query “select count(*) from actions”"],
  ["help", "this table", "help"],
  ["history", "the commands run here before", "history"],
  ["?", "a question in plain English, for the model picked in Ask Claude", "? what is late on the stair"],
];
export const vocabText = () => VOCAB.map(([w, d, e]) => `${w}: ${d}. Example: ${e.replace(/[“”]/g, '"')}`).join("\n") + "\nIt is Sprout: words are sent left to right with no precedence (rfis late length), text is in double quotes, a record is [name : value, …] and a list's keep takes a cell: actions open keep [a | a owner = \"Sam Okoro\"].";

// ---------------------------------------------------------------- the runtime: Sprout and SQLite, loaded on first use
let rt = null;
const runtime = () => rt || (rt = (async () => {
  const [{ loadSprout }, sq] = await Promise.all([import("./sop-run.js"), import("../engine/vendor/sqlite/sqlite3.js")]);
  const S = await loadSprout(), sqlite3 = await sq.default({ print: () => {}, printErr: () => {} });
  return { S, Q: window.SproutSQL, db: new sqlite3.oo1.DB(":memory:") };
})().catch(e => { rt = null; throw e; }));

const DONE = { actions: "Done", rfis: "Closed", issues: "Resolved", risks: "Closed", assumptions: "Validated", submittals: "Approved", permits: "Issued", punch: "Closed", safety: "Closed", changes: "Approved", requirements: "Met" };
const isDone = s => /^(Closed|Done|Answered|Validated|Approved|Resolved|Issued|Met|Set)$/.test(s);
const lists = () => APPS.filter(a => a.data && a.fields && Array.isArray(db[a.data]));
const appOfList = k => lists().find(a => a.data === k);
const inView = app => db[app.data].filter(r => app.global || inProject(r));
const lateOf = (app, r) => late({ ...r, due: r[app.due || "due"], status: statusOf(app, r) });
const named = p => p && /^[A-Z][a-z]+ [A-Z]/.test(p);
// a project by a word: its id, or one word of it (tower: riverside-tower, the first that has it)
const projectWords = () => { const m = new Map(); for (const p of db.projects) { m.set(p.id, p.id); for (const w of p.id.split("-")) if (!m.has(w) && w.length > 2) m.set(w, p.id); } return m; };
const shift = (iso, n) => { let d = dayOf(iso); for (let k = 0, s = Math.sign(n); k < Math.abs(n);) { d += s; if (weekday(d) % 6) k++; } return isoOf(d); };

// what the command line suggests after a word, and to start with (complete.js asks)
function wordsAfter(prev) {
  const x = prev && index.get(prev), app = x && appById[x.app];
  if (x) return [["close", "propose closing it"], ...(x.data === "rfis" ? [["answer", "propose its answer"]] : []), ...(x.data === "activities" ? [["move", "propose moving it, working days"]] : []), ["set", "propose changing fields"], ["links", "what it links to"], ["open", "open it"], ...(app.fields || []).map(f => [f.k, f.label])];
  if (prev && appOfList(prev)) return [["open", "not closed"], ["late", "past their date"], ["all", "every one in view"], ["add", "propose a new one"], ["length", "how many"]];
  if (prev && personOf(prev)) return [["actions", "their open actions"], ["rfis", "their open RFIs"], ["late", "theirs, past their date"], ["all", "everything of theirs"]];
  if (prev === "forecast") return [...projectWords().keys()].map(w => [w, "project"]);
  if (prev) return [];
  return [...VOCAB.slice(4, 13).map(([w, d]) => [w, d]).filter(([w]) => !/^(close|answer|move|set|add)$/.test(w)), ["today", fdate(TODAY)], ...lists().map(a => [a.data, a.name]), ...people().filter(named).map(p => [personWord(p), p])];
}
const K = { ...known("command"), words: wordsAfter };

// ---------------------------------------------------------------- the vocabulary, as Sprout values
// Records, lists and people are values that carry their own words (Sprout's way for a library's kinds, decision 96);
// a write queues an effect, carried out after the step, that makes the proposal.
function vocabulary(S, out) {
  const M0 = S.internals.methodTakingNothing, M1 = S.internals.methodTakingOne, base = S.internals.PROTOTYPES.every, env = {};
  const kind = (name, words) => { const v = { core: name, sproutText: () => name }; let m = null; Object.defineProperty(v, "methods", { get: () => m || (m = Object.assign(Object.create(base), words())) }); return v; };
  const list = ids => S.valueCellOf(ids.map(id => env[id]).filter(Boolean));
  const val = v => v == null ? false : typeof v === "string" || typeof v === "number" || typeof v === "boolean" ? v : Array.isArray(v) && v.every(x => typeof x !== "object") ? S.valueCellOf(v.slice()) : false;
  const plainOf = v => v && v.core && index.has(v.core) ? v.core : v && v.person ? v.person : S.isCell(v) ? S.format(v) : v;
  const propose = (tool, input) => { const r = AI.RECORD_TOOLS.find(t => t.name === tool).run(input); if (r.error) { out.errors.push(r.error); return false; }
    S.effect(() => out.cards.push(r.card)); out.quiet = true; return `proposed: ${r.card.title}`; };
  // fields as written in a command, as the app keeps them: a date phrase its date, a person's word their name, a record its id
  const fieldsOf = (app, rec) => Object.fromEntries([...S.fieldsOf(rec)].map(([k, v]) => { const f = app.fields.find(z => z.k === k); let p = plainOf(v);
    if (f && f.type === "date" && typeof p === "string") p = phraseDate(p, TODAY) || p; if (f && f.type === "person" && typeof p === "string") p = personOf(p) || p; return [k, p]; }));
  for (const [id, x] of index) env[id] = kind(id, () => { const r = x.r, app = appById[x.app] || {}, ks = new Set([...(app.fields || []).map(f => f.k), ...Object.keys(r)].filter(k => !/^(log|why|doc|versions|auto|made|items|notes)$/.test(k)));
    const set = fields => app.fields ? propose("propose_update", { id, fields }) : (out.errors.push(`${id} can't be changed from here`), false);
    return { ...Object.fromEntries([...ks].map(k => [k, M0(() => val(r[k]))])), title: M0(() => titleOf(r)), status: M0(() => statusOf(app, r) || false), links: M0(() => list(linksOf(r))),
      open: M0(() => { S.effect(() => out.opens.push(id)); out.quiet = true; return id; }),
      close: M0(() => x.data === "activities" ? set({ pct: 100 }) : set({ [app.statusField || "status"]: DONE[x.data] || Object.keys(app.statuses || {}).find(isDone) || "Closed" })),
      answer: M1((me, a) => x.data === "rfis" ? set({ answer: String(plainOf(a)), status: "Answered" }) : (out.errors.push(`only an RFI takes an answer, and ${id} isn't one`), false)),
      move: M1((me, n) => x.data !== "activities" || typeof n !== "number" ? (out.errors.push(`move takes an activity and a number of working days, as in activity-stair move 2`), false) : set({ start: shift(r.start, n), finish: shift(r.finish, n) })),
      set: M1((me, rec) => S.isCell(rec) ? set(fieldsOf(app, rec)) : (out.errors.push(`set takes the fields in brackets, as in ${id} set [due : "fri"]`), false)) }; });
  for (const app of lists()) env[app.data] = kind(app.data, () => { const all = () => inView(app);
    return { all: M0(() => list(all().map(r => r.id))), open: M0(() => list(all().filter(r => !isDone(statusOf(app, r))).map(r => r.id))), late: M0(() => list(all().filter(r => lateOf(app, r)).map(r => r.id))), length: M0(() => all().length),
      add: M1((me, rec) => S.isCell(rec) ? propose("propose_record", { app: app.id, fields: fieldsOf(app, rec) }) : (out.errors.push(`add takes the fields in brackets, as in ${app.data} add [title : "…"]`), false)) }; });
  for (const p of people().filter(named)) { const mine = () => [...index.values()].filter(({ r }) => [r.owner, r.to, r.by].includes(p) && inProject(r));
    const open = () => mine().filter(({ app, r }) => !isDone(statusOf(appById[app], r)));
    env[personWord(p)] = Object.assign(kind(personWord(p), () => ({ all: M0(() => list(mine().map(({ r }) => r.id))), actions: M0(() => list(open().filter(v => v.data === "actions").map(v => v.r.id))), rfis: M0(() => list(open().filter(v => v.data === "rfis").map(v => v.r.id))),
      late: M0(() => list(open().filter(v => appById[v.app] && lateOf(appById[v.app], v.r)).map(v => v.r.id))), name: M0(() => p) })), { person: p, items: () => open().map(v => v.r.id) }); }
  const fc = pid => { const c = cellOf(pid), t = (db.projects.find(p => p.id === pid) || {}).title || pid;
    return !c || !c.finish ? `${t}: not worked out yet` : `${t}: finish P50 ${fdate(c.finish.p50)}, P80 ${fdate(c.finish.p80)}; cost P50 $${Math.round(c.cost.p50).toLocaleString("en-CA")}, P80 $${Math.round(c.cost.p80).toLocaleString("en-CA")}${c.state === "settled" ? "" : ` (${c.state})`}`; };
  env.forecast = Object.assign(kind("forecast", () => Object.fromEntries([...projectWords()].map(([w, pid]) => [w, M0(() => fc(pid))]))), { show: () => fc(db.projects.some(p => p.id === ctx.project) ? ctx.project : "riverside-tower-site-offices") });
  env.help = kind("help", () => ({})); env.history = kind("history", () => ({})); env.today = TODAY;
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
  const { S, Q } = R, said = [];
  S.setLog(m => said.push(m)); S.setOut(t => out.printed.push(t));
  try { const env = vocabulary(S, out), store = new Q.Store(Q.wasm(R.db), { env, who: "the command line" });
    store.words = { query: env.query };   // CORE's query reads CORE's records; the command's own database isn't written to
    const f = `command-${++n}.sp`; store.write(f, "it : " + line); store.build(f); const row = store.row(f, "it");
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
    if (v && v.core === "help") out.blocks.push({ help: true }); else if (v && v.core === "history") out.blocks.push({ history: history.slice(-20) });
    else if (v && v.show) out.blocks.push({ text: v.show() }); else if (v && v.items) recs(v.items());
    else if (v && v.core && appOfList(v.core)) recs(inView(appOfList(v.core)).map(r => r.id)); else if (v && v.core && index.has(v.core)) out.blocks.push({ record: v.core });
    else if (S && S.isCell(v) && !S.fieldsOf(v).size && S.partsOf(v).every(x => x && x.core && index.has(x.core))) recs(S.partsOf(v).map(x => x.core));
    else out.blocks.push({ text: typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) ? fdate(v) : S ? S.format(v) : String(v) });
  }
  for (const t of out.printed) out.blocks.unshift({ text: t });
  const row = id => { const x = index.get(id), r = x.r; return [id, titleOf(r), statusOf(appById[x.app], r), r.owner || r.to || r.by || "", r.due ? fdate(r.due) : ""].filter(Boolean).join(" | "); };
  out.text = [...out.blocks.map(b => b.ids ? (b.ids.length ? b.ids.map(row).join("\n") : "(none)") : b.record ? JSON.stringify(index.get(b.record).r, (k, x) => k === "log" ? undefined : x) : b.rows ? [b.rows.columns.join(" | "), ...b.rows.rows.slice(0, 50).map(r => r.join(" | "))].join("\n") : b.help ? vocabText() : b.history ? b.history.join("\n") : b.text),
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
  if (b.help) return table(["Word", "What it does", "Example"], VOCAB.map(([w, d, e]) => `<tr><td><code>${esc(w)}</code></td><td>${esc(d)}</td><td><button type="button" class="linkish" data-cmd="${esc(e.replace(/[“”]/g, '"'))}"><code>${esc(e)}</code></button></td></tr>`));
  if (b.history) return b.history.length ? `<ol class="cmd-hist">${b.history.map(h => `<li><button type="button" class="linkish" data-cmd="${esc(h)}"><code>${esc(h)}</code></button></li>`).join("")}</ol>` : `<p class="mut">Nothing yet.</p>`;
  if (b.md) return `<div class="cmd-md">${AI.md(b.md)}</div>`;
  return `<p class="cmd-text">${esc(b.text)}</p>`;
}
const itemHtml = o => `<div class="cmd-item"><p class="cmd-line"><code>${esc(o.line)}</code></p>${o.blocks.map(blockHtml).join("")}
  ${o.cards.map(c => AI.cardHtml(AI.queue.find(k => k.id === c.id) || c)).join("")}${(o.suggested || []).map(s => `<p class="row small">Suggested: <code>${esc(s)}</code> <button type="button" class="btn small" data-cmd="${esc(s)}">Put it in the line</button></p>`).join("")}
  ${o.errors.map(e => `<p class="cmd-err" role="alert">${esc(e)}</p>`).join("")}</div>`;

// ---------------------------------------------------------------- the bar
const log = [];   // this visit's commands and what they gave
const isCommand = t => { const w = (/^[^\s[\]"]+/.exec(t) || [""])[0]; return /^[?["(\d-]/.test(t) || index.has(w) || wordsAfter(null).some(([x]) => x === w) || !!personOf(w); };
export function commandBar(start = "") {
  document.querySelectorAll(".modal.pal").forEach(m => m.remove());
  const m = document.createElement("div"); m.className = "modal pal"; m.setAttribute("role", "dialog"); m.setAttribute("aria-label", "Command line and search");
  m.innerHTML = `<div class="in"><div class="cmd-out" aria-live="polite"></div>
    <input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" placeholder="Search, or a command: rfis late, action-03 close, help" aria-label="Search, or type a command">
    <div class="palist" role="listbox" aria-label="Apps, records and actions"></div>
    <p class="small mut cmd-foot"><span class="cmd-hint">↑ earlier commands, ↓ the list, Tab takes a suggestion, Enter runs or opens, Esc closes</span> <label class="cmd-set"><input type="checkbox" data-applyenter${prefs.cmdApply ? " checked" : ""}> Apply changes on Enter</label></p></div>`;
  document.body.appendChild(m); const inp = m.querySelector("input[type=text]"), list = m.querySelector(".palist"), outEl = m.querySelector(".cmd-out"); let at = 0, hits = [], picked = false, hi = history.length;
  const ed = attach(inp, K);
  const draw = () => { const t = inp.value.trim(), q = t.toLowerCase(), cmd = t && isCommand(t) && /\s/.test(t);
    hits = cmd ? [] : [...paletteActions.filter(a => !a.when || a.when()).map(a => ({ label: a.label, sub: `action · ${a.sub}`, run: a.run })), ...APPS.map(a => ({ app: a.id, id: "", label: a.name, sub: "app" })), ...[...index.values()].map(({ app, r }) => ({ app, id: r.id, label: titleOf(r), sub: `${r.id} · ${(appById[app] || {}).name || app}` }))].filter(h => !q || (h.label + " " + h.sub).toLowerCase().includes(q)).slice(0, 40);
    at = Math.min(at, Math.max(0, hits.length - 1)); list.hidden = cmd;
    list.innerHTML = hits.map((h, i) => `<div class="pi${i === at ? " on" : ""}" role="option" id="pi-${i}" aria-selected="${i === at}" data-i="${i}"><b>${esc(h.label)}</b><small>${esc(h.sub)}</small></div>`).join("") || (t ? `<p class="mut">Nothing found. Enter runs it as a command.</p>` : "");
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
    if (e.key === "ArrowDown") { e.preventDefault(); if (hi < history.length) { hi++; inp.value = history[hi] || ""; ed.paint(); draw(); return; } picked = true; at = Math.min(hits.length - 1, at + 1); draw(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); if (picked && at > 0) { at--; draw(); return; } picked = false; if (hi > 0) { hi--; inp.value = history[hi]; ed.paint(); draw(); } }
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
  paint(); if (start) inp.value = start; draw(); ed.paint(); inp.focus();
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
