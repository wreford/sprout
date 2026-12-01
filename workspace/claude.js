// Experimental: Claude in the workspace. Ask about the records in view, or have it draft a report, an RFI or a risk;
// anything it proposes to add is shown as a card, and nothing is added until you press Add. It runs in this browser
// with your own Anthropic API key, through the official SDK (loaded only when this page is opened). The records in
// view are sent with each question; the demo's data is fictional, but a real project's wouldn't be: that's why the
// key and the choice are yours.
import { db, esc, fdate, ctx, inProject, titleOf, appOf, linksOf, persist, reindex, toast, APPS, appById } from "./core.js";
import { TODAY } from "./data.js";

const KEY = "taskiap.claude", st = { history: [], busy: false, proposals: [] };
const cfg = () => { try { return JSON.parse(localStorage.getItem(KEY) || sessionStorage.getItem(KEY) || "{}"); } catch (e) { return {}; } };
const saveCfg = (c, remember) => { try { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); (remember ? localStorage : sessionStorage).setItem(KEY, JSON.stringify(c)); } catch (e) {} };
// the official SDK, a pinned version, fetched only when this page is opened
export const SDK_URL = "https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk@1.15.0/+esm";
let SDK = null; const sdk = async () => SDK || (SDK = (await import(SDK_URL)).default);
const client = async () => { const c = cfg(); if (!c.key) throw new Error("Add your API key first"); const Anthropic = await sdk(); return new Anthropic({ apiKey: c.key, dangerouslyAllowBrowser: true }); };

// the records in view, compact: what Claude needs to answer about them, no more
function context() {
  const recs = [...db.activities, ...Object.values(db).filter(Array.isArray).flat()].filter((r, i, a) => r && r.id && a.indexOf(r) === i && inProject(r));
  const rows = recs.slice(0, 600).map(r => { const app = appOf(r.id), o = { id: r.id, app: app ? app.name : "", title: titleOf(r) };
    for (const k of ["project", "status", "stage", "owner", "due", "start", "finish", "pct", "critical", "float", "p", "i", "cost", "value", "budget", "court", "need", "have", "source"]) if (r[k] != null && r[k] !== "") o[k] = r[k];
    const l = linksOf(r); if (l.length) o.links = l.slice(0, 12); return o; });
  return { today: TODAY, project: ctx.project, count: rows.length, truncated: recs.length > rows.length, records: rows };
}
const SYSTEM = c => `You are working inside TaskIAP's workspace, a construction project information system (a demonstration with fictional data). Today is ${TODAY}. Write dates as DDMMMYYYY (19APR2027) and times as DDMMMYYYY HH:MM on a 24-hour clock. Use Canadian spelling and Ontario terminology (washrooms and portable toilets, never "welfare"). Record ids are lowercase words like rfi-017; cite them when you refer to records. Be plain and specific; no hype.
When the user asks you to draft something that belongs in the records (an RFI, a risk, an action, an issue, a decision), call propose_record once per record; the user sees it as a card and decides whether to add it. Don't claim anything was added.
The records in view, as JSON:
${JSON.stringify(c)}`;
const RECORD_APPS = APPS.filter(a => a.data && a.fields && !a.special && ["rfi", "risks", "actions", "issues", "decisions", "assumptions", "lessons", "changes", "safety", "punch"].includes(a.id));
const TOOLS = [{ name: "propose_record", description: "Propose one new record for the user to review and add. Use the app's own field names.", eager_input_streaming: true,
  input_schema: { type: "object", properties: { app: { type: "string", enum: RECORD_APPS.map(a => a.id) }, fields: { type: "object", description: "Field values keyed by field name (title, owner, due as YYYY-MM-DD, status, links as comma-separated ids, …)" }, why: { type: "string" } }, required: ["app", "fields"] } }];
const valid = x => x && typeof x === "object" && RECORD_APPS.some(a => a.id === x.app) && x.fields && typeof x.fields === "object";

async function ask(text, out, redraw) {
  const c = cfg(), cl = await client(); st.busy = true;
  for (const el of out.closest("section").querySelectorAll("button, textarea")) el.disabled = true;   // (not a redraw: the answer streams into this page as it is)
  st.history.push({ role: "user", content: text });
  const messages = st.history.slice(), shown = document.createElement("div"); shown.className = "cl-msg cl-claude"; out.appendChild(shown);
  try {
    for (let turn = 0; turn < 6; turn++) {
      const stream = cl.messages.stream({ model: c.model, max_tokens: 16000, system: [{ type: "text", text: SYSTEM(context()), cache_control: { type: "ephemeral" } }], tools: TOOLS, messages });
      stream.on("text", d => { shown.textContent += d; out.scrollTop = out.scrollHeight; });
      const msg = await stream.finalMessage();
      messages.push({ role: "assistant", content: msg.content });
      if (msg.stop_reason === "refusal") { shown.textContent += "\n\n(Claude declined this one.)"; break; }
      const uses = msg.content.filter(b => b.type === "tool_use");
      if (msg.stop_reason !== "tool_use" || !uses.length) break;
      if (msg.stop_reason === "max_tokens") break;
      messages.push({ role: "user", content: uses.map(u => valid(u.input) ? (st.proposals.push({ ...u.input, at: Date.now() }), { type: "tool_result", tool_use_id: u.id, content: "Shown to the user as a card to review; not added yet." }) : { type: "tool_result", tool_use_id: u.id, is_error: true, content: "Invalid input: app must be one of the listed apps and fields an object." }) });
    }
    st.history = messages;
  } catch (e) { shown.textContent += `\n\n${e.status === 401 ? "That API key wasn't accepted." : e.message || e}`; st.history.pop(); }
  st.busy = false; redraw(true);
}

function addProposal(p) {
  const app = appById[p.app], list = db[app.data], prefix = (list[0] && list[0].id.replace(/-[\d.]+$/, "")) || p.app;
  const n = Math.max(0, ...list.map(r => +(/-(\d+)$/.exec(r.id) || [0, 0])[1])) + 1, id = `${prefix}-${String(n).padStart(3, "0")}`;
  const r = { id, project: ctx.project === "ALL" ? "" : ctx.project };
  for (const f of app.fields) { const v = p.fields[f.k]; if (v == null || v === "") continue; r[f.k] = f.type === "num" || f.type === "money" ? +v || 0 : String(v).slice(0, 2000); }
  if (!r.status && app.statuses) r.status = Object.keys(app.statuses).find(s => /Open|Draft/.test(s)) || Object.keys(app.statuses)[0];
  r.log = [{ at: fdate(TODAY), what: "Drafted by Claude in the workspace, added by you" }];
  list.push(r); persist(); reindex(); return id;
}

const QUICK = [["What needs attention this week?", "Look at what's in view and tell me what needs attention this week, most important first: late actions, open RFIs holding work, requirements not met, risks rising, work starting with open constraints. Cite ids."],
  ["Write the weekly status report", "Write this week's status report for the project in view: summary, schedule (critical path, what moved), cost, risks, what needs a decision, next two weeks. Short headed sections; cite ids."],
  ["Draft an RFI", "Find the most pressing open question in these records that has no RFI yet and draft an RFI for it with propose_record."],
  ["What risks aren't written down?", "Read the records and name up to five risks the risk register doesn't have yet, each with cause, effect and a response; propose each with propose_record."],
  ["Explain the critical path", "Explain the critical path in view in plain language: what's on it, why, how much float the rest has, and what would move the finish."]];

export function claudeApp(host, header) {
  const draw = (keep) => {
    const c = cfg();   // read fresh: saving the key and loading the models changes it
    const out0 = host.querySelector(".cl-out"), saved = out0 ? out0.innerHTML : "";
    host.innerHTML = header + `<p class="labnote"><b>Experimental.</b> Questions go to Anthropic's API with your own key, from this browser, along with the records in view (${context().count} now). The demo's data is fictional; a real project's isn't, so think before using a real key on real data. Nothing Claude drafts is added unless you press Add.</p>
      <details class="panel" ${c.key ? "" : "open"}><summary><b>Your key and model</b> <span class="mut small">${c.key ? `key ending ${esc(c.key.slice(-4))}${c.model ? ` · ${esc(c.model)}` : ""}` : "not set"}</span></summary>
        <form class="cform" data-cfg><label class="wide"><span>Anthropic API key</span><input name="key" type="password" autocomplete="off" value="${esc(c.key || "")}" placeholder="sk-ant-…"></label>
          <label><span>Model</span><select name="model">${c.models ? c.models.map(m => `<option value="${esc(m.id)}"${m.id === c.model ? " selected" : ""}>${esc(m.name)}</option>`).join("") : `<option value="">Load the list first</option>`}</select></label>
          <label class="opt"><input type="checkbox" name="remember"${c.remember ? " checked" : ""}> Remember on this browser (otherwise until the tab closes)</label>
          <p class="row wide"><button class="btn main">Save and load the models</button><button class="btn" type="button" data-forget>Forget the key</button></p></form>
        <p class="small mut">Get a key at console.anthropic.com. It's kept in this browser only and sent only to Anthropic. The model list comes from your key's account, newest first.</p></details>
      <section class="panel"><div class="row cl-quick">${QUICK.map(([l], i) => `<button class="btn" data-q="${i}"${st.busy || !c.model ? " disabled" : ""}>${esc(l)}</button>`).join("")}</div>
        <div class="cl-out" aria-live="polite">${keep ? saved : st.history.filter(m => typeof m.content === "string").map(m => `<div class="cl-msg cl-you">${esc(m.content)}</div>`).join("")}</div>
        <form class="cl-ask" data-ask><textarea name="q" rows="2" placeholder="${c.model ? "Ask about the records in view…" : "Set your key and model first"}"${st.busy || !c.model ? " disabled" : ""}></textarea><button class="btn main"${st.busy || !c.model ? " disabled" : ""}>${st.busy ? "Thinking…" : "Ask"}</button></form></section>
      ${st.proposals.length ? `<section class="panel"><h2>Drafted for you</h2>${st.proposals.map((p, i) => `<div class="cl-card"><b>${esc(appById[p.app].name)}:</b> ${esc(p.fields.title || p.fields.name || p.fields.summary || "")}<dl>${Object.entries(p.fields).filter(([k]) => k !== "title").map(([k, v]) => `<dt>${esc(k)}</dt><dd>${/^\d{4}-\d\d-\d\d$/.test(String(v)) ? fdate(v) : esc(String(v))}</dd>`).join("")}</dl>${p.why ? `<p class="small mut">${esc(p.why)}</p>` : ""}<p class="row">${p.added ? `<a class="pill good" href="#/${esc(p.app)}/${esc(p.added)}">Added as ${esc(p.added)}</a>` : `<button class="btn main" data-add="${i}">Add</button><button class="btn" data-drop="${i}">Not this one</button>`}</p></div>`).join("")}</section>` : ""}`;
    const out = host.querySelector(".cl-out"); out.scrollTop = out.scrollHeight;
  };
  draw();
  host.onsubmit = async e => { e.preventDefault(); const f = e.target, fd = new FormData(f);
    if (f.hasAttribute("data-cfg")) { const n = { ...cfg(), key: String(fd.get("key") || "").trim(), model: fd.get("model") || cfg().model, remember: !!fd.get("remember") }; saveCfg(n, n.remember);
      try { const cl = await client(), models = []; for await (const m of cl.models.list()) models.push({ id: m.id, name: m.display_name || m.id }); n.models = models; if (!models.some(m => m.id === n.model)) n.model = models[0] && models[0].id; saveCfg(n, n.remember); toast(`${models.length} models available`); }
      catch (er) { toast(er.status === 401 ? "That key wasn't accepted" : "Couldn't load the models: " + (er.message || er)); }
      return draw(); }
    if (f.hasAttribute("data-ask")) { const q = String(fd.get("q") || "").trim(); if (!q || st.busy) return; const out = host.querySelector(".cl-out"); out.insertAdjacentHTML("beforeend", `<div class="cl-msg cl-you">${esc(q)}</div>`); await ask(q, out, k => draw(k)); } };
  host.onclick = async e => { const t = e.target.closest("button"); if (!t) return;
    if (t.dataset.q != null && !st.busy) { const [l, q] = QUICK[+t.dataset.q], out = host.querySelector(".cl-out"); out.insertAdjacentHTML("beforeend", `<div class="cl-msg cl-you">${esc(l)}</div>`); await ask(q, out, k => draw(k)); }
    if (t.hasAttribute("data-forget")) { saveCfg({}, false); try { sessionStorage.removeItem(KEY); } catch (er) {} toast("Key forgotten"); draw(); }
    if (t.dataset.add != null) { const p = st.proposals[+t.dataset.add]; p.added = addProposal(p); toast(`Added ${p.added}`); draw(true); }
    if (t.dataset.drop != null) { st.proposals.splice(+t.dataset.drop, 1); draw(true); } };
}
