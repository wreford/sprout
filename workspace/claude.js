// Experimental: Ask Claude, CORE's general assistant, and the one place to set the key and the model every feature's
// assistant uses (ai.js does the work; this page is its settings and its widest view). It sees the records in view and
// can reach Xtrůd, the parametric model. Like every assistant in CORE it only proposes: each change waits, before and
// after, until someone applies it, and TRACE records who did, and which model proposed it.
import { esc, toast } from "./core.js";
import * as AI from "./ai.js";
import * as XB from "./xtrud-bridge.js";
export const SDK_URL = AI.SDK_URL;

// Xtrůd's changes: one named number at a time, rebuilt when applied, undone by putting the code back
AI.kind("xtrud", {
  async apply(k) { const res = await XB.applyNumber({ model: k.target.id, name: k.name, value: k.fields[k.name], was: k.before[k.name] }); return res.ok ? { ok: true, said: res.said, undo: { code: res.prev } } : { ok: false, said: res.said }; },
  async undo(k, u) { await XB.undoCode(k.target.id, u.code); return { ok: true }; },
  open: k => `../parametricIDE/#${k.target.id}`,
  preview: k => `<code>${esc(String(k.lineNow).replace(/\s+--.*$/, ""))}</code>`,
});
const XTRUD_TOOLS = [
  { name: "xtrud_models", description: "List Xtrůd's models (parametric models written in Sprout: the site offices compound is `compound`), with whether each has been edited.", input_schema: { type: "object", properties: {} },
    busy: "asking Xtrůd", doing: () => "listed Xtrůd's models", run: async () => JSON.stringify(await XB.models()) },
  { name: "xtrud_read", description: "Read one Xtrůd model as Xtrůd builds it. what: summary (parts, size, mass, checks, numbers, finish, requirements), numbers (every named value), requirements (each with met / not met / open and why), schedule (each package's dates, float, critical), everything (the whole worked-out model as Sprout data, including the estimate), or code (its Sprout source).", input_schema: { type: "object", properties: { model: { type: "string" }, what: { type: "string", enum: ["summary", "numbers", "requirements", "schedule", "everything", "code"] } }, required: ["model"] },
    busy: "asking Xtrůd", doing: i => `read ${i.model}'s ${i.what || "summary"} in Xtrůd`, run: i => XB.read(String(i.model || ""), i.what || "summary") },
  { name: "xtrud_change_number", proposes: true, description: "Propose changing one named number in an Xtrůd model (a line like `design-rise : 200`). It waits for a person to apply it; when applied, Xtrůd rebuilds the model and says what happened to its requirements and its finish.", input_schema: { type: "object", properties: { model: { type: "string" }, name: { type: "string" }, value: { type: "number" }, why: { type: "string" } }, required: ["model", "name", "value", "why"] },
    busy: "asking Xtrůd", doing: i => `proposed ${i.name} = ${i.value} in ${i.model}`, run: async i => { const p = await XB.proposeNumber(String(i.model || ""), String(i.name || ""), i.value); if (p.error) return { error: p.error };
      return { card: { kind: "xtrud", module: "./claude.js", target: { id: p.model, app: "xtrud" }, title: `Xtrůd: ${p.model}`, name: p.name, lineNow: p.lineNow, fields: { [p.name]: p.value }, before: { [p.name]: p.was }, why: String(i.why || "").slice(0, 400) } }; } },
];
export const coreAdapter = {
  feature: "core", name: "CORE", records: true, tools: XTRUD_TOOLS,
  context: () => "You can also reach Xtrůd, the parametric model (xtrud_models, xtrud_read, xtrud_change_number); the site offices are the model compound, and its requirement results feed CORE's requirements.",
  placeholder: "Ask, or ask for a change: “close action-03”, “move the stair to start Monday”",
  quick: [["What moved the forecast?", "Read the forecast records in view (forecast-<project id>): for each project, what moved its P80 and P50 recently and why (the causes in its moves), what it now rests on, and what waiting on open items costs a day. Quote each figure with its band and as-of time. Short sections; cite ids."],
    ["What needs attention this week?", "What needs attention this week in what's in view, most important first: late actions, open RFIs holding work, requirements not met, rising risks, work starting with open constraints? Cite ids."],
    ["Write the weekly status report", "Write this week's status report for what's in view: summary, schedule (critical path, what moved), cost, risks, decisions needed, the next two weeks. Short headed sections; cite ids."],
    ["Tidy up late actions", "Look at the late actions in view. For each, propose an update: a realistic new due date, or Done if the records show it's done, with the reason."],
    ["Draft the missing RFI", "Find the most pressing open question in these records that has no RFI yet, and propose it with propose_record."],
    ["Name the risks nobody wrote down", "Name up to three risks the risk register doesn't have yet, each with cause, effect, likelihood and impact (1 to 5) and a response, and propose them with propose_record."],
    ["Fix the model's failing requirements", "Open the site offices model (compound) in Xtrůd, read its requirements, and for each one not met, propose the change to a named number that would meet it, with xtrud_change_number. Say what each change costs or moves."]],
};

let deviceState = "";
export function claudeApp(host, header) {
  const draw = () => {
    const c = AI.cfg(), device = c.engine === "device";
    host.innerHTML = header + `<p class="labnote"><b>Earlier AI experiment. Not the current TaskIAP command panel.</b> Use fictional data only. Never enter company credentials or confidential records; hosted requests can transmit supplied content to an external provider. The earlier prototype uses one assistant layer for CORE: the model you pick here is the one every feature's ✳ Ask uses (the control centre's, this page's, and those to come). ${device ? "Questions go to this browser's own model, on this computer: nothing leaves the device." : `Questions go to Anthropic's API with your own key, from this browser, with what's in view (${AI.recordsInView().count} records now). The demo's data is fictional; a real project's isn't, so think before using a real key on real data.`} <b>Assistants propose; people apply.</b> Each change waits in <a href="#/proposals">Changes waiting</a> until someone applies it, and TRACE keeps who did and which model proposed it.</p>
      <details class="panel" ${AI.ready(c) ? "" : "open"}><summary><b>Your key and model</b> <span class="mut small">${device ? "this browser's own model" : c.key ? `key ending ${esc(c.key.slice(-4))}` : "no key yet"}${!device && c.model ? ` · ${esc(AI.modelName(c))}` : ""}</span></summary>
        <form class="cform" data-cfg>
          <label class="wide"><span>Which model answers, everywhere in CORE</span>${AI.pickerHtml(c)}</label>
          ${device ? `<p class="wide cl-local ${deviceState === "available" ? "good" : ""}">${esc(AI.DEVICE_SAY[deviceState] || "Checking what this browser has…")}${deviceState === "downloadable" ? ` <button class="btn small" type="button" data-getlocal>Get the model</button>` : ""}</p>` : ""}
          <label class="wide"><span>Anthropic API key</span><input name="key" type="password" autocomplete="off" value="${esc(c.key || "")}" placeholder="sk-ant-…"></label>
          <label class="opt"><input type="checkbox" name="remember"${c.remember ? " checked" : ""}> Remember on this browser (otherwise until the tab closes)</label>
          <p class="row wide"><button class="btn main">Save</button>${c.key ? `<button class="btn" type="button" data-reload>Load the models again</button><button class="btn" type="button" data-forget>Forget the key</button>` : ""}</p></form>
        <p class="small mut">Get a key at console.anthropic.com, under API keys. It's kept in this browser and sent only to Anthropic. The models are listed from your key's account, newest first, each family's newest at the top.</p></details>
      <section class="panel" data-ai></section>`;
    AI.mountPanel(host.querySelector("[data-ai]"), coreAdapter, { title: "✳ Ask about everything in view" });
  };
  const c0 = AI.cfg(); if (c0.engine === "device" && !deviceState) AI.deviceAvailability().then(a => { deviceState = a; draw(); });
  draw();
  host.onchange = e => { if (e.target.matches("[data-cfg] [data-ai-pick]")) { AI.pick(e.target.value); if (e.target.value === "device") AI.deviceAvailability().then(a => { deviceState = a; draw(); }); else draw(); } };
  host.onsubmit = async e => { const f = e.target; if (!f.hasAttribute("data-cfg")) return; e.preventDefault(); const fd = new FormData(f), was = AI.cfg(), key = String(fd.get("key") || "").trim();
    if (key && !/^sk-ant-/.test(key)) { toast("That doesn't look like an Anthropic API key: they start sk-ant-."); return; }
    const n = { ...was, key, remember: !!fd.get("remember") }; if (key !== was.key) { n.models = null; n.model = ""; if (key) n.engine = "claude"; }
    AI.saveCfg(n); if (!key) return draw();
    toast("Checking the key and loading its models…");
    try { const k = await AI.loadModels(n); toast(`Ready: ${k} models on your key`); } catch (er) { toast(AI.explain(er)); }
    draw(); };
  host.addEventListener("click", async e => { const t = e.target.closest("button"); if (!t || !t.closest("[data-cfg]")) return;
    if (t.hasAttribute("data-getlocal")) { deviceState = "downloading"; draw(); try { await AI.deviceSessionFor(() => {}); deviceState = "available"; toast("The browser's model is ready"); } catch (er) { toast(`The download didn't finish: ${er.message || er}`); deviceState = await AI.deviceAvailability(); } return draw(); }
    if (t.hasAttribute("data-reload")) { try { const k = await AI.loadModels(); toast(`${k} models`); } catch (er) { toast(AI.explain(er)); } return draw(); }
    if (t.hasAttribute("data-forget")) { AI.saveCfg({ engine: AI.cfg().engine === "device" ? "device" : "claude" }); toast("Key forgotten"); return draw(); } });
}
