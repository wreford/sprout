// Changes waiting: the one queue. Every change an assistant proposes (in any feature) and every change a procedure
// wants to make that needs a person (an API hook, say) waits here until someone applies it or turns it down. Below it,
// TRACE: the signed record of every change applied this way and every procedure approval, with a check of the chain.
// Applying is one change at a time, on purpose: the whitepaper's warning is that people sign machine text without reading it.
import { esc, fdate, toast } from "./core.js";
import * as AI from "./ai.js";
import * as T from "../engine/trust.js";

const FEATURES = { core: "Ask Claude", control: "Control centre", sops: "Procedures", "field-reports": "Field reports, pasted from a text" };
const when = iso => { const d = new Date(iso); return isNaN(d) ? "" : `${fdate(d.toISOString().slice(0, 10))} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };
let checked = null;
export function changesApp(host, header) {
  const draw = () => {
    const w = AI.waiting(), done = AI.queue.filter(k => k.state === "applied").slice(-20).reverse(), by = {};
    for (const k of w) (by[k.feature] = by[k.feature] || []).push(k);
    document.title = `${w.length ? `(${w.length}) ` : ""}Changes waiting · TaskIAP CORE (demo)`;
    host.innerHTML = header + `<p class="labnote">Assistants and procedures propose; people apply. Nothing an assistant proposes changes anything until someone applies it here or where it was proposed, and each one applied goes into TRACE with who proposed it (which model, or which procedure) and who applied it.</p>
      <p class="row small">You are <b>${esc(T.me() || "not named yet")}</b> <button class="linkish" data-me>${T.me() ? "Not you?" : "Say who you are"}</button></p>
      <section class="panel"><h2>Waiting <small class="mut">${w.length}</small></h2>${w.length ? Object.entries(by).map(([f, ks]) => `<h3>${esc(FEATURES[f] || f)} <small class="mut">${ks.length}</small></h3>${ks.map(AI.cardHtml).join("")}`).join("") : `<p class="mut">Nothing waiting. ${document.body.classList.contains("basic") ? "Proposals from procedures, and from the assistants in expert mode, wait here for a person." : `Ask in a feature's ✳ Ask panel (the control centre has one) or in <a href="#/claude">Ask Claude</a>.`}</p>`}</section>
      ${done.length ? `<details class="panel"><summary><h2 style="display:inline">Applied recently <small class="mut">${done.length}</small></h2></summary>${done.map(AI.cardHtml).join("")}</details>` : ""}
      <section class="panel"><h2>TRACE <small class="mut">the signed record · ${T.log.length} entr${T.log.length === 1 ? "y" : "ies"}</small></h2>
        <p class="small mut">Each entry: what changed, before and after, who proposed it, who applied it, when; chained to the one before by its fingerprint and signed by this browser's key. The signature names this browser, not a person: the name is the one typed.</p>
        <p class="row"><button class="btn" data-verify>Check the chain</button>${checked ? ` <span class="pill ${checked.ok ? "good" : "bad"}">${esc(checked.said)}</span>` : ""}</p>
        ${T.log.length ? `<div class="tablewrap"><table class="reg"><thead><tr><th>#</th><th>When</th><th>What</th><th>Proposed by</th><th>Applied by</th><th title="The first characters of the key of the browser that signed it: the signature names a browser, not a person">Browser</th></tr></thead><tbody>${T.log.slice(-60).reverse().map(e => `<tr><td>${e.n}</td><td>${when(e.at)}</td><td>${e.kind === "undone" ? "<b>Undone.</b> " : e.kind === "approved" ? "<b>Approved.</b> " : e.kind === "automatic" ? "<b>Automatic.</b> " : ""}${esc(e.what)}</td><td>${esc(e.proposed ? e.proposed.label || e.proposed.by : "")}</td><td>${esc(e.applied || "")}</td><td><code>${esc(T.keyId(e))}</code></td></tr>`).join("")}</tbody></table></div>` : `<p class="mut">Nothing recorded yet.</p>`}</section>`;
  };
  const page = location.hash.split("/")[1], off = AI.onChange(() => { if (!host.isConnected || location.hash.split("/")[1] !== page || !host.querySelector("[data-verify]")) return off(); draw(); });
  draw();
  host.onclick = async e => {
    if (await AI.onCardClick(e, draw)) return;
    const b = e.target.closest("button"); if (!b) return;
    if (b.hasAttribute("data-me")) { const n = prompt("Your name, as TRACE should record it", T.me()); if (n != null) { T.setMe(n); toast(n.trim() ? `TRACE will record you as ${n.trim()}` : "Name cleared"); } return draw(); }
    if (b.hasAttribute("data-verify")) { checked = await T.verify(); return draw(); }
  };
}
