// Field reports pasted from a text message (decision 57): PULSE's reports as a phone received them (one message or a
// whole thread, with the phone's own lines among them) read by PULSE's own reader (pulse/share.js), each one it can
// read proposed as a field-reports record, waiting in Changes waiting for a person to apply. Reports already in CORE
// (the same id, or the same type, time and text), already waiting, or pasted twice are skipped and said so; the lines
// that aren't part of any report are listed, never guessed at.
import "../pulse/share.js";
import { db, index, esc, ftime, toast } from "./core.js";
import * as AI from "./ai.js";

const P = globalThis.PulseShare;
const projectOf = t => { t = String(t || "").trim(); const p = db.projects.find(x => x.id === t || x.title.toLowerCase() === t.toLowerCase()); return p ? p.id : t; };
const sameAs = r => [r.type, Date.parse(r.at), String(r.title || "").toLowerCase().replace(/\s+/g, " ").trim()].join("|");
const empty = v => v == null || v === "" || (Array.isArray(v) && !v.length);
export const isPulse = text => P.read(text).reports.length > 0;
export function readPaste(text) {
  const { reports, unread, problems } = P.read(text), had = new Set(db["field-reports"].map(sameAs)), seen = new Set();
  const waiting = new Set(AI.waiting().filter(k => k.target && k.target.app === "field-reports").flatMap(k => [k.fields.id, sameAs(k.fields)])), props = [], skipped = [];
  for (const r of reports) {
    const rec = Object.fromEntries(Object.entries(P.record(r)).filter(([, v]) => !empty(v))); rec.project = projectOf(rec.project);
    const why = index.has(rec.id) ? `${rec.id} is already in CORE` : had.has(sameAs(rec)) ? "a report of the same type, time and text is already in CORE"
      : waiting.has(rec.id) || waiting.has(sameAs(rec)) ? "already waiting in Changes waiting" : seen.has(rec.id) || seen.has(sameAs(rec)) ? "pasted more than once: taken once" : "";
    seen.add(rec.id); seen.add(sameAs(rec)); (why ? skipped : props).push({ rec, why });
  }
  return { props, skipped, unread, problems };
}
export const propose = props => props.map(({ rec }) => AI.propose({ kind: "add", feature: "field-reports", target: { app: "field-reports" }, title: `${rec.id}: ${rec.title}`, fields: rec, why: "A PULSE report pasted from a text message, as it was shared." }, { by: "person", label: "a text message pasted in" }));

const where = r => r.fix ? `${r.fix.latitude.toFixed(6)}, ${r.fix.longitude.toFixed(6)} ±${r.fix.accuracy != null ? r.fix.accuracy + " m" : "?"}` : "no GPS fix";
export function pasteDialog(text = "") {
  const m = document.createElement("div"); m.className = "modal"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true"); m.setAttribute("aria-label", "Paste field reports from a text");
  let res = null, cards = null;
  const draw = () => { m.innerHTML = `<div class="in fr-paste"><h2>Paste from a text</h2>
    <p class="small mut">PULSE reports as they came by text message: one, or a whole thread copied with the names, times and Delivered lines. Each report I can read becomes a proposal in Changes waiting; nothing is added until a person applies it.</p>
    <textarea rows="7" data-fr-text aria-label="The text messages" placeholder="Paste the messages here" spellcheck="false">${esc(text)}</textarea>
    <p class="row"><button class="btn main" data-fr="read">Read it</button><button class="btn" data-x>Close</button></p>${cards ? `<section aria-live="polite"><h3>Waiting for a person to apply</h3>${cards.map(AI.cardHtml).join("")}<p class="small"><a href="#/proposals">Changes waiting</a></p></section>` : res ? found() : ""}</div>`; };
  const found = () => `<section aria-live="polite"><h3>${res.props.length} report${res.props.length === 1 ? "" : "s"} to propose</h3>
    ${res.props.length ? `<div class="tablewrap"><table class="reg"><thead><tr><th>Report</th><th>When</th><th>Where</th><th>Project</th><th>Level</th></tr></thead><tbody>${res.props.map(({ rec: r }) => `<tr data-fr-id="${esc(r.id)}"><td><b>${esc(r.title)}</b> <small class="mut">${esc(r.id)}${r.by ? `, ${esc(r.by)}` : ""}</small></td><td>${esc(ftime(new Date(r.at)))}</td><td>${esc(where(r))}</td><td>${esc(r.project || "—")}</td><td>${esc(r.level || "—")}</td></tr>`).join("")}</tbody></table></div>
      <p class="row"><button class="btn main" data-fr="propose">Propose ${res.props.length === 1 ? "it" : `these ${res.props.length}`}</button></p>` : ""}
    ${res.skipped.length ? `<h3>Skipped <small class="mut">${res.skipped.length}</small></h3><ul class="fr-skip">${res.skipped.map(({ rec, why }) => `<li data-fr-skip="${esc(rec.id)}"><b>${esc(rec.id)}</b> ${esc(why)}</li>`).join("")}</ul>` : ""}
    ${res.problems.length ? `<h3>Couldn't read <small class="mut">${res.problems.length}</small></h3><ul class="fr-bad">${res.problems.map(p => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}
    ${res.unread.length ? `<details class="fr-unread"${res.props.length || res.skipped.length ? "" : " open"}><summary>Not part of a report <small class="mut">${res.unread.length} line${res.unread.length === 1 ? "" : "s"}: names, times, Delivered and the like${res.props.length || res.skipped.length ? "" : ". No PULSE report found in it"}</small></summary><ul>${res.unread.slice(0, 60).map(l => `<li>${esc(l)}</li>`).join("")}</ul></details>` : ""}</section>`;
  draw(); document.body.appendChild(m); m.querySelector("textarea").focus();
  m.onclick = async e => {
    if (e.target === m || e.target.closest("[data-x]")) { m.remove(); return; }
    if (await AI.onCardClick(e, () => { draw(); window.dispatchEvent(new Event("hashchange")); })) return;   // (the list behind shows what was applied)
    const b = e.target.closest("[data-fr]"); if (!b) return;
    if (b.dataset.fr === "read") { text = m.querySelector("textarea").value; res = readPaste(text); cards = null; draw(); }
    else if (b.dataset.fr === "propose") { cards = propose(res.props); toast(`${cards.length} field report${cards.length === 1 ? "" : "s"} waiting in Changes waiting, for a person to apply`); draw(); }
  };
  m.onkeydown = e => { if (e.key === "Escape") m.remove(); };
  return m;
}
