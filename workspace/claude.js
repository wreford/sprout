// Experimental: Claude in CORE. Ask about the records in view, have it draft records, and have it change them: every
// change comes back as a card showing the record before and after, applied when you say (or straight away, if you
// switch that on), and each one can be undone. It runs in this browser with your own Anthropic API key, through the
// official SDK, loaded only when this page is opened. The records in view go with each question; the demo's data is
// fictional, a real project's wouldn't be: that's why the key and the choice are yours.
import { db, esc, fdate, pdate, ctx, inProject, titleOf, appOf, linksOf, persist, reindex, toast, index, APPS, appById } from "./core.js";
import { TODAY } from "./data.js";
import * as XB from "./xtrud-bridge.js";

// the official SDK, a pinned version, fetched only when this page is opened
export const SDK_URL = "https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk@1.15.0/+esm";
const KEY = "taskiap.claude", st = { history: [], busy: false, cards: [], stream: null, status: "", usage: null, undo: [] };
const cfg = () => { try { return JSON.parse(localStorage.getItem(KEY) || sessionStorage.getItem(KEY) || "{}"); } catch (e) { return {}; } };
const saveCfg = (c) => { try { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); (c.remember ? localStorage : sessionStorage).setItem(KEY, JSON.stringify(c)); } catch (e) {} };
let SDK = null;
async function sdk() {
  if (SDK) return SDK;
  try { SDK = (await import(SDK_URL)).default; return SDK; }
  catch (e) { throw Object.assign(new Error("The Anthropic SDK couldn't be loaded from cdn.jsdelivr.net. A firewall, an ad blocker or no connection can stop it; try another network, or allow that site."), { kind: "sdk" }); }
}
async function client() { const c = cfg(); if (!c.key) throw Object.assign(new Error("Add your API key first (Your key and model, above)."), { kind: "key" }); const A = await sdk(); return new A({ apiKey: c.key, dangerouslyAllowBrowser: true, maxRetries: 2 }); }

// what went wrong, said plainly, with what to do about it
function explain(e) {
  if (!e) return "Something went wrong.";
  if (e.kind) return e.message;
  const s = e.status, m = (e.error && e.error.error && e.error.error.message) || e.message || String(e);
  if (e.name === "APIUserAbortError" || /abort/i.test(e.name || "")) return "Stopped.";
  if (s === 401) return "Anthropic didn't accept that API key. Check it was copied whole (it starts sk-ant-), or make a new one at console.anthropic.com.";
  if (s === 403) return `That key isn't allowed to do this: ${m}`;
  if (s === 404) return `That model isn't available to your key. Pick another in Your key and model. (${m})`;
  if (s === 400 && /credit|balance|billing/i.test(m)) return "Your Anthropic account is out of credit. Add some under Billing at console.anthropic.com, then ask again.";
  if (s === 400) return `Anthropic couldn't take that request: ${m}`;
  if (s === 413) return "That was too much to send at once. Narrow what's in view (pick one project at the top) and ask again.";
  if (s === 429) { const ra = e.headers && (e.headers.get ? e.headers.get("retry-after") : e.headers["retry-after"]); return `Too many requests for your key just now. Wait ${ra ? ra + " seconds" : "a minute"} and ask again.`; }
  if (s === 529 || s === 503) return "Anthropic's API is busy right now. Wait a moment and ask again.";
  if (s >= 500) return `Anthropic's API had a problem (${s}). Ask again in a moment.`;
  if (/fetch|network|connection/i.test(e.name + " " + m)) return "Couldn't reach api.anthropic.com from this browser. Check the connection; a work network may block it.";
  return m;
}

// the records in view, compact; the full record is one tool call away (get_record)
function context() {
  const seen = new Set(), rows = [];
  for (const { r } of index.values()) { if (!r || !r.id || seen.has(r.id) || !inProject(r)) continue; seen.add(r.id); const app = appOf(r.id), o = { id: r.id, app: app ? app.id : "", title: titleOf(r) };
    for (const k of ["project", "status", "stage", "owner", "due", "start", "finish", "pct", "critical", "float", "p", "i", "cost", "value", "budget", "court", "need", "have"]) if (r[k] != null && r[k] !== "") o[k] = r[k];
    const l = linksOf(r); if (l.length) o.links = l.slice(0, 10); rows.push(o); if (rows.length >= 700) break; }
  return { today: TODAY, project: ctx.project, count: rows.length, records: rows };
}
const editable = APPS.filter(a => a.data && a.fields);
const SCHEMA = editable.map(a => `${a.id} (${a.name}): ${a.fields.map(f => `${f.k}:${f.type}${f.options ? `[${f.options.join("|")}]` : ""}`).join(", ")}${a.statuses ? `; statuses ${Object.keys(a.statuses).join("|")}` : ""}`).join("\n");
const SYSTEM = c => `You work inside CORE, TaskIAP's construction project information system (a demonstration with fictional data). Today is ${TODAY}. Dates are DDMMMYYYY in what you write (19APR2027) and YYYY-MM-DD in tool inputs; times DDMMMYYYY HH:MM on a 24-hour clock. Canadian spelling, Ontario terminology (washrooms and portable toilets). Record ids are lowercase words (rfi-017): cite them.
You can read any record in full with get_record and search with find_records. You can reach Xtrůd, the parametric model: xtrud_models, xtrud_read and xtrud_change_number (the site offices are the model "compound"; its requirement results feed CORE's requirements). You can change data: propose_update changes fields of an existing record; propose_record adds one. Use the field names below, only. Each change is shown to the user, who applies it (or it applies at once if they've allowed that); say what you changed and why, briefly. Don't claim a change is made until a tool result says it was.
Apps and their fields:
${SCHEMA}
The records in view (compact; get_record for all of a record):
${JSON.stringify(c)}`;
const TOOLS = [
  { name: "xtrud_models", description: "List Xtrůd's models (parametric models written in Sprout: the site offices compound is `compound`), with whether each has been edited.", input_schema: { type: "object", properties: {} } },
  { name: "xtrud_read", description: "Read one Xtrůd model as Xtrůd builds it. what: summary (parts, size, mass, checks, numbers, finish, requirements), numbers (every named value), requirements (each with met / not met / open and why), schedule (each package's dates, float, critical), everything (the whole worked-out model as Sprout data, including the estimate), or code (its Sprout source).", input_schema: { type: "object", properties: { model: { type: "string" }, what: { type: "string", enum: ["summary", "numbers", "requirements", "schedule", "everything", "code"] } }, required: ["model"] } },
  { name: "xtrud_change_number", description: "Change one named number in an Xtrůd model (a line like `design-rise : 200`). The user sees the line before and after; when it's applied, Xtrůd rebuilds the model and the result says what happened to its requirements and its finish.", input_schema: { type: "object", properties: { model: { type: "string" }, name: { type: "string" }, value: { type: "number" }, why: { type: "string" } }, required: ["model", "name", "value", "why"] } },
  { name: "get_record", description: "Read one record in full by its id.", input_schema: { type: "object", properties: { id: { type: "string" } }, required: ["id"] } },
  { name: "find_records", description: "Find records whose title or text contains the words, optionally in one app and with one status. Returns up to 25.", input_schema: { type: "object", properties: { text: { type: "string" }, app: { type: "string" }, status: { type: "string" } }, required: ["text"] } },
  { name: "propose_update", description: "Change fields of an existing record. Only the fields given change; an empty string clears a field. The user sees the before and after.", eager_input_streaming: true, input_schema: { type: "object", properties: { id: { type: "string" }, fields: { type: "object" }, why: { type: "string" } }, required: ["id", "fields", "why"] } },
  { name: "propose_record", description: "Add a new record to an app, with its fields.", eager_input_streaming: true, input_schema: { type: "object", properties: { app: { type: "string", enum: editable.filter(a => !a.special).map(a => a.id) }, fields: { type: "object" }, why: { type: "string" } }, required: ["app", "fields"] } },
];

// ---- checking and applying what Claude proposes
function clean(app, fields) {
  const out = {}, problems = [];
  for (const [k, v0] of Object.entries(fields || {})) { const f = app.fields.find(x => x.k === k); if (!f) { problems.push(`${k} isn't a field of ${app.name}`); continue; }
    let v = v0 == null ? "" : v0;
    if (f.type === "date" && v !== "") { const d = pdate(String(v)); if (!d) { problems.push(`${k}: "${v}" isn't a date`); continue; } v = d; }
    else if (/^(num|money|pct|pct1)$/.test(f.type) && v !== "") { if (!Number.isFinite(+v)) { problems.push(`${k}: "${v}" isn't a number`); continue; } v = +v; }
    else if (f.type === "bool") v = v === true || v === "true" || v === "yes";
    else v = String(v).slice(0, 4000);
    if ((k === "status" || k === app.statusField) && v && app.statuses && !(v in app.statuses)) problems.push(`${k}: "${v}" isn't one of ${Object.keys(app.statuses).join(", ")} (kept anyway)`);
    out[k] = v; }
  return { out, problems };
}
async function applyCard(card) {
  if (card.done) return;
  if (card.kind === "xtrud") { const res = await XB.applyNumber(card); if (!res.ok) { card.error = res.said; return; } card.result = res.said; card.done = true; st.undo.push({ kind: "xtrud", model: card.model, code: res.prev, id: card.model }); return; }
  if (card.kind === "update") { const x = index.get(card.id); if (!x) { card.error = "That record no longer exists."; return; }
    const before = {}; for (const k of Object.keys(card.fields)) before[k] = x.r[k];
    for (const [k, v] of Object.entries(card.fields)) { if (v === "" || v == null) delete x.r[k]; else x.r[k] = v; }
    x.r.log = [...(x.r.log || []), { at: fdate(TODAY), what: `Changed with Claude: ${Object.keys(card.fields).join(", ")}${card.why ? ` (${card.why})` : ""}` }];
    st.undo.push({ kind: "update", id: card.id, before }); }
  else { const app = appById[card.app], list = db[app.data], prefix = (list.find(r => /-\d+$/.test(r.id)) || { id: app.id + "-0" }).id.replace(/-[\d.]+$/, "");
    const n = Math.max(0, ...list.map(r => +(/-(\d+)$/.exec(r.id) || [0, 0])[1])) + 1, id = `${prefix}-${String(n).padStart(3, "0")}`;
    const r = { id, project: ctx.project === "ALL" ? "" : ctx.project, ...card.fields };
    if (!r.status && app.statuses && !app.status) r.status = Object.keys(app.statuses).find(s => /Open|Draft|Planned/.test(s)) || Object.keys(app.statuses)[0];
    r.log = [{ at: fdate(TODAY), what: `Added with Claude${card.why ? `: ${card.why}` : ""}` }]; list.push(r); card.id = id; st.undo.push({ kind: "add", id, data: app.data }); }
  card.done = true; persist(); reindex();
}
async function undoLast() { const u = st.undo.pop(); if (!u) return null;
  if (u.kind === "xtrud") { await XB.undoCode(u.model, u.code); const c = st.cards.find(c => c.kind === "xtrud" && c.model === u.model && c.done); if (c) { c.done = false; c.undone = true; } return u.model; }
  if (u.kind === "add") { const list = db[u.data], i = list.findIndex(r => r.id === u.id); if (i >= 0) list.splice(i, 1); }
  else { const x = index.get(u.id); if (x) { for (const [k, v] of Object.entries(u.before)) { if (v === undefined) delete x.r[k]; else x.r[k] = v; } x.r.log = [...(x.r.log || []), { at: fdate(TODAY), what: "Change with Claude undone" }]; } }
  const c = st.cards.find(c => c.id === u.id && c.done); if (c) { c.done = false; c.undone = true; }
  persist(); reindex(); return u.id; }

async function runTool(u) {
  const i = u.input || {};
  if (u.name === "xtrud_models") return JSON.stringify(await XB.models());
  if (u.name === "xtrud_read") return await XB.read(String(i.model || ""), i.what || "summary");
  if (u.name === "xtrud_change_number") { const p = await XB.proposeNumber(String(i.model || ""), String(i.name || ""), i.value); if (p.error) return { error: p.error }; return { card: { kind: "xtrud", id: p.model, app: "xtrud", ...p, fields: { [p.name]: p.value }, before: { [p.name]: p.was }, why: String(i.why || "").slice(0, 400), problems: [] } }; }
  if (u.name === "get_record") { const x = index.get(String(i.id || "")); return x ? JSON.stringify({ app: (appOf(x.r.id) || {}).id, ...x.r }) : `No record ${i.id}.`; }
  if (u.name === "find_records") { const q = String(i.text || "").toLowerCase(), out = [];
    for (const { r } of index.values()) { if (!r || !r.id || !inProject(r)) continue; const a = appOf(r.id); if (i.app && (!a || a.id !== i.app)) continue; if (i.status && String(r.status || r.stage || "") !== i.status) continue;
      if (JSON.stringify(r).toLowerCase().includes(q)) out.push({ id: r.id, app: a ? a.id : "", title: titleOf(r), status: r.status || r.stage || "" }); if (out.length >= 25) break; }
    return JSON.stringify(out); }
  if (u.name === "propose_update") { const x = index.get(String(i.id || "")); if (!x) return { error: `No record ${i.id}.` }; const app = appOf(x.r.id); if (!app || !app.fields) return { error: `${i.id} can't be edited here.` };
    const { out, problems } = clean(app, i.fields); if (!Object.keys(out).length) return { error: problems.join("; ") || "No fields to change." };
    return { card: { kind: "update", id: x.r.id, app: app.id, fields: out, before: Object.fromEntries(Object.keys(out).map(k => [k, x.r[k]])), why: String(i.why || "").slice(0, 400), problems } }; }
  if (u.name === "propose_record") { const app = appById[i.app]; if (!app || !app.fields || !app.data) return { error: `${i.app} isn't an app records can be added to.` };
    const { out, problems } = clean(app, i.fields); if (!Object.keys(out).length) return { error: problems.join("; ") || "No fields given." };
    return { card: { kind: "add", app: app.id, fields: out, why: String(i.why || "").slice(0, 400), problems } }; }
  return `Unknown tool ${u.name}.`;
}

// a little Markdown, and record ids made into links
function md(s) {
  const link = t => t.replace(/\b([a-z]+(?:-[a-z0-9]+)*-\d[\w.]*)\b/g, id => { const a = appOf(id); return a ? `<a href="#/${a.id}/${id}">${id}</a>` : id; });
  const inline = t => link(esc(t)).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/`([^`]+)`/g, "<code>$1</code>");
  const out = []; let list = null;
  for (const line of String(s).split("\n")) { const h = /^(#{1,4})\s+(.*)/.exec(line), li = /^\s*(?:[-*•]|\d+\.)\s+(.*)/.exec(line);
    if (li) { if (!list) { list = []; } list.push(`<li>${inline(li[1])}</li>`); continue; }
    if (list) { out.push(`<ul>${list.join("")}</ul>`); list = null; }
    if (h) out.push(`<h4>${inline(h[2])}</h4>`); else if (line.trim()) out.push(`<p>${inline(line)}</p>`); }
  if (list) out.push(`<ul>${list.join("")}</ul>`); return out.join("");
}


// ---- the browser's own model: Chrome's built-in one (and Edge's, where it's switched on), through the Prompt API.
// It runs on this device, so nothing is sent anywhere and no key is needed; it's small, so it gets a short summary of
// the records in view rather than all of them, and it answers in one piece (as JSON: the answer and any changes).
const LM = () => (typeof self !== "undefined" && (self.LanguageModel || (self.ai && self.ai.languageModel))) || null;
export async function localAvailability() { const L = LM(); if (!L) return "missing";
  try { if (L.availability) return await L.availability({ expectedOutputs: [{ type: "text", languages: ["en"] }] }); const c = await L.capabilities(); return c.available === "readily" ? "available" : c.available === "after-download" ? "downloadable" : "unavailable"; }
  catch (e) { return "unavailable"; } }
const LOCAL_SAY = { missing: "This browser has no built-in model. Chrome has one on desktop (Windows, macOS, Linux): use a recent Chrome, and if it still says this, turn on chrome://flags/#prompt-api-for-gemini-nano and restart. Edge has one in its Canary and Dev builds.",
  unavailable: "This browser has a built-in model, but it can't run here: it needs a computer with enough memory and storage (about 22 GB free), and it isn't offered on phones.",
  downloadable: "The browser's model isn't on this computer yet. Get it once (a few gigabytes, from the browser's maker); after that it works offline.", downloading: "The browser is downloading its model…", available: "The browser's own model is ready. Questions stay on this computer." };
function localContext() {
  const lines = []; for (const { r } of index.values()) { if (!r || !r.id || !inProject(r)) continue; const a = appOf(r.id); if (!a || !a.fields) continue;
    lines.push([r.id, titleOf(r).slice(0, 70), r.status || r.stage || "", r.owner || "", r.due || r.finish || ""].filter(Boolean).join(" | ")); if (lines.length >= 90) break; }
  return lines.join("\n");
}
const LOCAL_SCHEMA = { type: "object", properties: { answer: { type: "string" }, changes: { type: "array", items: { type: "object", properties: { id: { type: "string" }, field: { type: "string" }, value: { type: "string" }, why: { type: "string" } }, required: ["id", "field", "value"] } } }, required: ["answer", "changes"] };
let localSession = null;
async function localSessionFor(onProgress) {
  if (localSession) return localSession; const L = LM(); if (!L) throw Object.assign(new Error(LOCAL_SAY.missing), { kind: "local" });
  const system = `You help on a construction project in CORE (a demonstration with fictional data). Today is ${TODAY}. Be brief and plain; Canadian spelling; write dates as DDMMMYYYY. Cite record ids. Answer as JSON with "answer" (your reply) and "changes" (fields to change on existing records, only when the user asks for a change; dates as YYYY-MM-DD; otherwise an empty list).`;
  const opts = { monitor(m) { m.addEventListener("downloadprogress", e => onProgress && onProgress(e.loaded)); }, expectedOutputs: [{ type: "text", languages: ["en"] }] };
  localSession = L.availability ? await L.create({ ...opts, initialPrompts: [{ role: "system", content: system }] }) : await L.create({ ...opts, systemPrompt: system });
  return localSession;
}
async function askLocal(text, host, draw) {
  st.busy = true; st.status = "Thinking, on this computer…"; st.history.push({ role: "user", content: text }); draw();
  const out = host.querySelector(".cl-out"), shown = document.createElement("div"); shown.className = "cl-msg cl-claude"; out.appendChild(shown);
  try {
    const s = await localSessionFor(p => { st.status = `Downloading the browser's model: ${Math.round(p * 100)}%`; draw(true); });
    const prompt = `The records in view (id | title | status | owner | date):\n${localContext()}\n\nThe user asks: ${text}`;
    let raw; try { raw = await s.prompt(prompt, { responseConstraint: LOCAL_SCHEMA }); } catch (e) { if (/constraint|schema/i.test(e.message || "")) raw = JSON.stringify({ answer: await s.prompt(prompt), changes: [] }); else throw e; }
    let j; try { j = JSON.parse(raw); } catch (e) { j = { answer: raw, changes: [] }; }
    const notes = [];
    for (const ch of (j.changes || []).slice(0, 10)) { const r = await runTool({ name: "propose_update", input: { id: ch.id, fields: { [ch.field]: ch.value }, why: ch.why || "" } });
      if (r && r.card) { st.cards.push(r.card); if (cfg().auto) await applyCard(r.card); } else if (r && r.error) notes.push(r.error); }
    const waiting = st.cards.filter(k => !k.done && !k.dropped).length;
    const said = String(j.answer || "") + (waiting && !cfg().auto ? `\n\n(${waiting} change${waiting === 1 ? " is" : "s are"} waiting for you below: nothing has changed yet.)` : "") + (notes.length ? `\n\n(Some changes couldn't be made: ${notes.join("; ")})` : "");
    shown.innerHTML = md(said); st.history.push({ role: "assistant", content: [{ type: "text", text: said }] }); st.status = ""; st.usage = null;
  } catch (e) { shown.remove(); st.history.pop(); localSession = null; st.status = e.kind ? e.message : /quota|too large|exceed/i.test(e.message || "") ? "That was too much for the browser's model. Pick one project at the top, or ask something shorter." : `The browser's model couldn't answer: ${e.message || e}`; }
  st.busy = false; draw(true);
}

const LABELS = new Map();   // a quick question shows as its button, not as the whole instruction behind it
async function ask(text, host, draw) {
  if (cfg().engine === "local") return askLocal(text, host, draw);
  let cl; try { cl = await client(); } catch (e) { st.status = explain(e); return draw(); }
  const c = cfg(); if (!c.model) { st.status = "Pick a model first (Your key and model, above)."; return draw(); }
  st.busy = true; st.status = "Thinking…"; st.history.push({ role: "user", content: text }); draw();
  let out = host.querySelector(".cl-out"), shown = document.createElement("div"); shown.className = "cl-msg cl-claude"; out.appendChild(shown); let said = "";
  const regrab = () => { out = host.querySelector(".cl-out"); shown = out && out.querySelector(".cl-claude:last-child") || shown; };   // a redraw replaces the page: find the answer again
  const messages = st.history.slice(), usage = { input: 0, output: 0, cached: 0, written: 0 };
  // what it's doing, said as it happens: a model thinks before it writes, and nothing streams while it does
  const acts = [], t0 = Date.now(); let phase = "sending the question", phaseAt = Date.now();
  const secs = t => Math.round((Date.now() - t) / 1000);
  const actLine = () => st.busy ? `<p class="cl-act"><span class="cl-dot"></span>${acts.length ? esc(acts.join(" · ")) + " · " : ""}${esc(phase)}${secs(phaseAt) >= 2 ? ` ${secs(phaseAt)} s` : ""}${secs(t0) > 45 ? ` <span class="mut">(${secs(t0)} s so far: a long question can take a minute or two; Stop is above)</span>` : ""}</p>` : "";
  const render = () => { if (!shown.isConnected) regrab(); shown.innerHTML = md(said) + actLine(); if (out) out.scrollTop = out.scrollHeight; };
  const tick = setInterval(() => { if (!st.busy) return clearInterval(tick); render(); }, 1000);
  const DOING = { xtrud_models: () => "listed Xtrůd's models", xtrud_read: i => `read ${i.model}'s ${i.what || "summary"} in Xtrůd`, xtrud_change_number: i => `proposed ${i.name} = ${i.value} in ${i.model}`, get_record: i => `read ${i.id}`, find_records: i => `searched "${i.text}"`, propose_update: i => `proposed a change to ${i.id}`, propose_record: i => `drafted a new ${(appById[i.app] || {}).name || "record"}` };
  try {
    for (let turn = 0; turn < 8; turn++) {
      if (said && !/\n\n$/.test(said)) said += "\n\n";   // each step of the answer on its own lines
      const stream = st.stream = cl.messages.stream({ model: c.model, max_tokens: 16000, system: [{ type: "text", text: SYSTEM(context()), cache_control: { type: "ephemeral" } }], tools: TOOLS, messages });
      phase = turn ? "thinking about what it found" : "thinking"; phaseAt = Date.now(); render();
      stream.on("streamEvent", ev => { if (ev.type !== "content_block_start") return; const b = ev.content_block.type; phase = /thinking/.test(b) ? "thinking" : b === "tool_use" ? `looking something up` : "writing"; phaseAt = Date.now(); render(); });
      stream.on("text", d => { said += d; phase = "writing"; render(); });
      const msg = await stream.finalMessage(); st.stream = null;
      usage.input += msg.usage.input_tokens || 0; usage.output += msg.usage.output_tokens || 0; usage.cached += msg.usage.cache_read_input_tokens || 0; usage.written += msg.usage.cache_creation_input_tokens || 0;
      messages.push({ role: "assistant", content: msg.content });
      if (msg.stop_reason === "refusal") { said += "\n\n(Claude declined to answer this one.)"; break; }
      if (msg.stop_reason === "max_tokens") { said += "\n\n(The answer was cut off at its length limit. Ask for the rest, or something shorter.)"; break; }
      const uses = msg.content.filter(b => b.type === "tool_use"); if (msg.stop_reason !== "tool_use" || !uses.length) break;
      const results = [];
      for (const u of uses) { if (/^xtrud_/.test(u.name)) { phase = "asking Xtrůd"; phaseAt = Date.now(); render(); } let r; try { r = await runTool(u); } catch (er) { r = { error: `Xtrůd: ${er.message || er}` }; } try { acts.push((DOING[u.name] || (() => u.name))(u.input || {})); } catch (er) {}
        if (typeof r === "string") { results.push({ type: "tool_result", tool_use_id: u.id, content: r }); continue; }
        if (r.error) { results.push({ type: "tool_result", tool_use_id: u.id, is_error: true, content: r.error }); continue; }
        const card = r.card; st.cards.push(card);
        if (c.auto) { await applyCard(card); results.push({ type: "tool_result", tool_use_id: u.id, content: card.error ? `Not applied: ${card.error}` : `Applied${card.kind === "add" ? ` as ${card.id}` : ""}.${card.result ? " " + card.result : ""}${card.problems.length ? " Notes: " + card.problems.join("; ") : ""}` }); }
        else results.push({ type: "tool_result", tool_use_id: u.id, content: `Shown to the user to apply; not applied yet.${card.problems.length ? " Notes: " + card.problems.join("; ") : ""}` }); }
      messages.push({ role: "user", content: results });
      { const w = st.cards.filter(x => !x.done && !x.dropped).length; st.status = w ? `Working… (${w} change${w === 1 ? "" : "s"} waiting for you below)` : "Working…"; } draw(true); regrab(); render();
      if (turn === 7) said += "\n\n(It stopped after eight steps of looking things up. Ask it to carry on, or narrow the question.)";
    }
    st.history = messages; st.status = ""; st.usage = usage;
  } catch (e) { st.stream = null; st.status = explain(e); if (!said) shown.remove(); st.history = st.history.slice(0, -1); }   // the conversation goes back to how it was before this question
  clearInterval(tick); st.busy = false;
  if (!shown.isConnected) regrab();
  if (shown.isConnected) shown.innerHTML = md(said || (acts.length ? "(No written answer: see the changes below.)" : "")) + (acts.length ? `<p class="cl-act done">It ${esc(acts.join(", "))}, in ${secs(t0)} s.</p>` : "");
  draw(true);
}

const QUICK = [["Fix the model's failing requirements", "Open the site offices model (compound) in Xtrůd, read its requirements, and for each one not met, propose the change to a named number that would meet it, with xtrud_change_number. Say what each change costs or moves."],
  ["What needs attention this week?", "What needs attention this week in what's in view, most important first: late actions, open RFIs holding work, requirements not met, rising risks, work starting with open constraints? Cite ids."],
  ["Write the weekly status report", "Write this week's status report for what's in view: summary, schedule (critical path, what moved), cost, risks, decisions needed, the next two weeks. Short headed sections; cite ids."],
  ["Tidy up overdue actions", "Look at the overdue actions in view. For each, propose an update: a realistic new due date, or Done if the records show it's done, with the reason."],
  ["Draft the missing RFI", "Find the most pressing open question in these records that has no RFI yet, and add one with propose_record."],
  ["Name the risks nobody wrote down", "Name up to three risks the risk register doesn't have yet, each with cause, effect, likelihood and impact (1 to 5) and a response, and add them with propose_record."]];

async function loadModels(c) {
  const cl = await client(), models = [];
  for await (const m of cl.models.list()) models.push({ id: m.id, name: m.display_name || m.id });
  if (!models.length) throw Object.assign(new Error("Your key has no models listed. Check the key's workspace at console.anthropic.com."), { kind: "models" });
  c.models = models; if (!c.model || (!models.some(m => m.id === c.model) && !c.typed)) c.model = models[0].id; saveCfg(c); return models.length;
}

export function claudeApp(host, header) {
  const draw = keep => {
    const c = cfg(), out0 = host.querySelector(".cl-out"), saved = keep && out0 ? out0.innerHTML : null, local = c.engine === "local", ready = local ? /^(available|downloadable)$/.test(st.localAvail || "") : !!(c.key && c.model);
    const pending = st.cards.filter(x => !x.done && !x.dropped);
    host.innerHTML = header + `<p class="labnote"><b>Experimental.</b> ${local ? `Questions go to this browser's own model, on this computer, with a short summary of the records in view: nothing leaves the device.` : `Questions go to Anthropic's API with your own key, from this browser, with the records in view (${context().count} now). The demo's data is fictional; a real project's isn't, so think before using a real key on real data.`} ${local ? "The model" : "Claude"} can change records: ${c.auto ? "<b>changes apply as soon as Claude makes them</b>, and each can be undone" : "each change waits for you to apply it"}.</p>
      <details class="panel" ${ready && !(local && st.localAvail !== "available") ? "" : "open"}><summary><b>Your key and model</b> <span class="mut small">${local ? "this browser's own model" : c.key ? `key ending ${esc(c.key.slice(-4))}` : "no key yet"}${c.model ? ` · ${esc((c.models || []).find(m => m.id === c.model)?.name || c.model)}` : ""}</span></summary>
        <form class="cform" data-cfg><fieldset class="wide cl-engine"><legend>Which model answers</legend><label class="opt"><input type="radio" name="engine" value="claude"${local ? "" : " checked"}> Claude, with your Anthropic API key</label><label class="opt"><input type="radio" name="engine" value="local"${local ? " checked" : ""}> This browser's own model, on this computer (nothing is sent; smaller, simpler answers)</label></fieldset>
          ${local ? `<p class="wide cl-local ${st.localAvail === "available" ? "good" : ""}">${esc(LOCAL_SAY[st.localAvail] || "Checking what this browser has…")}${st.localAvail === "downloadable" ? ` <button class="btn small" type="button" data-getlocal>Get the model</button>` : ""}</p>` : ""}
          <label class="wide"${local ? " hidden" : ""}><span>Anthropic API key</span><input name="key" type="password" autocomplete="off" value="${esc(c.key || "")}" placeholder="sk-ant-…"></label>
          <label${local ? " hidden" : ""}><span>Model ${c.models ? `<small class="mut">(${c.models.length} on your key, newest first)</small>` : ""}</span><input name="model" list="cl-models" value="${esc(c.model || "")}" placeholder="${c.key ? "loads when you save" : "add your key first"}"><datalist id="cl-models">${(c.models || []).map(m => `<option value="${esc(m.id)}">${esc(m.name)}</option>`).join("")}</datalist></label>
          <label class="opt"><input type="checkbox" name="remember"${c.remember ? " checked" : ""}> Remember on this browser (otherwise until the tab closes)</label>
          <label class="opt"><input type="checkbox" name="auto"${c.auto ? " checked" : ""}> Let Claude apply changes without asking (each can still be undone)</label>
          <p class="row wide"><button class="btn main">Save</button>${c.key ? `<button class="btn" type="button" data-reload>Load the models again</button><button class="btn" type="button" data-forget>Forget the key</button>` : ""}</p></form>
        <p class="small mut">Get a key at console.anthropic.com, under API keys. It's kept in this browser and sent only to Anthropic. The models are listed from your key's account; the newest is picked for you, and you can type any other model's name.</p></details>
      ${st.status ? `<p class="cl-status ${st.busy ? "" : "warn"}" role="status">${esc(st.status)}${st.busy ? ` <button class="btn small" data-stop>Stop</button>` : ""}</p>` : ""}
      <section class="panel"><div class="row cl-quick">${QUICK.map(([l], i) => `<button class="btn" data-q="${i}"${st.busy || !ready ? " disabled" : ""}>${esc(l)}</button>`).join("")}</div>
        <div class="cl-out" aria-live="polite">${saved ?? st.history.filter(m => typeof m.content === "string" || m.role === "assistant").map(m => m.role === "user" ? `<div class="cl-msg cl-you">${esc(LABELS.get(m.content) || m.content)}</div>` : (t => t ? `<div class="cl-msg cl-claude">${md(t)}</div>` : "")((m.content || []).filter(b => b.type === "text").map(b => b.text).join(""))).join("")}</div>
        ${!ready ? `<p class="mut">${local ? "Get the browser's model above, or switch to Claude." : c.key ? "Save to load the models for your key." : "Add your API key above to start, or use this browser's own model. Try: “Which RFIs are holding work this week?” or “Move action-03 to Friday and say why.”"}</p>` : ""}
        <form class="cl-ask" data-ask><textarea name="q" rows="2" placeholder="Ask, or ask for a change: “close action-03”, “move the stair to start Monday”"${st.busy || !ready ? " disabled" : ""}></textarea><button class="btn main"${st.busy || !ready ? " disabled" : ""}>${st.busy ? "Working…" : "Ask"}</button></form>
        <p class="row small mut cl-foot">${st.usage ? `Last answer: ${(st.usage.input + st.usage.cached + (st.usage.written || 0)).toLocaleString("en-CA")} tokens read (${st.usage.cached.toLocaleString("en-CA")} of them from the cache), ${st.usage.output.toLocaleString("en-CA")} written, thinking included.` : ""}${st.history.length ? ` <button class="linkish" data-clear>Start a new conversation</button>` : ""}${st.undo.length ? ` <button class="linkish" data-undo>Undo the last change</button>` : ""}</p></section>
      ${st.cards.length ? `<section class="panel"><h2>Changes ${pending.length ? `<small class="mut">${pending.length} waiting</small>` : ""}</h2>${pending.length > 1 ? `<p class="row"><button class="btn main" data-applyall>Apply all ${pending.length}</button></p>` : ""}
        ${st.cards.map((k, i) => k.dropped ? "" : `<div class="cl-card${k.done ? " done" : ""}"><p><b>${k.kind === "xtrud" ? `Xtrůd: ${esc(k.model)}` : k.kind === "add" ? `New ${esc(appById[k.app].name)}` : `${esc(k.id)}`}</b> ${k.kind === "update" ? esc(titleOf((index.get(k.id) || {}).r || {})) : k.kind === "xtrud" ? `<code>${esc(String(k.lineNow).replace(/\s+--.*$/, ""))}</code>` : esc(k.fields.title || k.fields.name || "")}</p>
          <table class="cl-diff"><tbody>${Object.entries(k.fields).map(([f, v]) => `<tr><th>${esc(f)}</th>${k.kind !== "add" ? `<td class="was">${fmt(k.before[f])}</td><td>→</td>` : ""}<td class="now">${fmt(v)}</td></tr>`).join("")}</tbody></table>
          ${k.why ? `<p class="small mut">${esc(k.why)}</p>` : ""}${k.problems && k.problems.length ? `<p class="small warnline">${k.problems.map(esc).join("; ")}</p>` : ""}${k.error ? `<p class="small warnline">${esc(k.error)}</p>` : ""}${k.result ? `<p class="small">${esc(k.result)}</p>` : ""}
          <p class="row">${k.done ? `<span class="pill good">Applied${k.kind === "add" ? ` as ${esc(k.id)}` : ""}</span> ${k.kind === "xtrud" ? `<a href="../parametricIDE/#${esc(k.model)}" target="xtrud">Open it in Xtrůd</a>` : `<a href="#/${esc(k.app)}/${esc(k.id)}">Open it</a>`}` : `<button class="btn main" data-apply="${i}">Apply</button><button class="btn" data-drop="${i}">Not this one</button>${k.undone ? ` <span class="pill warn">undone</span>` : ""}`}</p></div>`).join("")}</section>` : ""}`;
    const o = host.querySelector(".cl-out"); if (o) o.scrollTop = o.scrollHeight;
  };
  const fmt = v => v == null || v === "" ? `<span class="mut">empty</span>` : /^\d{4}-\d\d-\d\d$/.test(String(v)) ? fdate(v) : esc(String(v).length > 160 ? String(v).slice(0, 159) + "…" : v);
  // a key saved before, with no model yet: load the list now, without being asked
  const c0 = cfg(); if (c0.engine === "local" && !st.localAvail) localAvailability().then(a => { st.localAvail = a; draw(); });
  if (c0.engine !== "local" && c0.key && !c0.model && !st.busy) { st.status = "Loading the models for your key…"; loadModels(c0).then(n => { st.status = ""; toast(`${n} models available`); draw(); }).catch(e => { st.status = explain(e); draw(); }); }
  draw();
  host.onsubmit = async e => { e.preventDefault(); const f = e.target, fd = new FormData(f);
    if (f.hasAttribute("data-cfg")) { const was = cfg(), key = String(fd.get("key") || "").trim(), typed = String(fd.get("model") || "").trim();
      if (fd.get("engine") === "local") { saveCfg({ ...was, engine: "local", remember: !!fd.get("remember"), auto: !!fd.get("auto") }); st.status = ""; st.localAvail = await localAvailability(); return draw(); }
      if (key && !/^sk-ant-/.test(key)) { st.status = "That doesn't look like an Anthropic API key: they start sk-ant-."; return draw(); }
      const n = { ...was, engine: "claude", key, remember: !!fd.get("remember"), auto: !!fd.get("auto"), model: typed || was.model, typed: !!typed && !(was.models || []).some(m => m.id === typed) };
      if (key !== was.key) { n.models = null; if (!typed || typed === was.model) n.model = ""; }
      saveCfg(n); if (!key) { st.status = ""; return draw(); }
      st.status = "Checking the key and loading its models…"; draw();
      try { const k = await loadModels(n); st.status = ""; toast(`Ready: ${k} models on your key`); } catch (er) { st.status = explain(er) + (n.model || er.status === 401 ? "" : " You can also type a model's name in Model and save."); }
      return draw(); }
    if (f.hasAttribute("data-ask")) { const q = String(fd.get("q") || "").trim(); if (!q || st.busy) return; await ask(q, host, draw); } };
  host.onclick = async e => { const t = e.target.closest("button"); if (!t) return;
    if (t.dataset.q != null && !st.busy) { const [l, q] = QUICK[+t.dataset.q]; LABELS.set(q, l); return ask(q, host, draw); }
    if (t.hasAttribute("data-getlocal")) { st.status = "Starting the download…"; st.localAvail = "downloading"; draw(); try { await localSessionFor(p => { st.status = `Downloading the browser's model: ${Math.round(p * 100)}%`; draw(); }); st.localAvail = "available"; st.status = ""; toast("The browser's model is ready"); } catch (er) { st.status = `The download didn't finish: ${er.message || er}`; st.localAvail = await localAvailability(); } return draw(); }
    if (t.hasAttribute("data-stop")) { if (st.stream) st.stream.abort(); return; }
    if (t.hasAttribute("data-reload")) { const c = cfg(); st.status = "Loading the models…"; draw(); try { const k = await loadModels(c); st.status = ""; toast(`${k} models`); } catch (er) { st.status = explain(er); } return draw(); }
    if (t.hasAttribute("data-forget")) { saveCfg({}); try { sessionStorage.removeItem(KEY); localStorage.removeItem(KEY); } catch (er) {} st.status = ""; toast("Key forgotten"); return draw(); }
    if (t.hasAttribute("data-clear")) { st.history = []; st.usage = null; return draw(); }
    if (t.hasAttribute("data-undo")) { const id = await undoLast(); if (id) toast(`Undone: ${id}`); return draw(true); }
    if (t.dataset.apply != null) { const k = st.cards[+t.dataset.apply]; if (k.kind === "xtrud") { st.status = `Xtrůd is rebuilding ${k.model}…`; draw(true); } await applyCard(k); st.status = ""; toast(k.error ? k.error : k.kind === "xtrud" ? (k.result || "Changed in Xtrůd").slice(0, 140) : k.kind === "add" ? `Added ${k.id}` : `Changed ${k.id}`); return draw(true); }
    if (t.hasAttribute("data-applyall")) { let n = 0; for (const k of st.cards) if (!k.done && !k.dropped) { await applyCard(k); n++; } toast(`Applied ${n} changes`); return draw(true); }
    if (t.dataset.drop != null) { st.cards[+t.dataset.drop].dropped = true; return draw(true); } };
}
