// Procedures as living documents. Each SOP is the document itself, not a line in a list: its purpose, scope, roles,
// steps, checks, records and references, with every revision kept. People use it (tick the checks on the day, and the
// run is recorded), suggest changes, and acknowledge they've read the current revision; the owner edits it in place
// and issues a new revision with what changed, and the old ones stay readable with the difference shown. A review
// date that passes says so, and a review with no change is recorded too.
import { db, esc, fdate, persist, reindex, toast, people, chip, inProject, linksOf, APPS, appById } from "./core.js";
import { TODAY } from "./data.js";
import { day, today } from "./apps.js";
import { runStep, docOf, KINDS } from "./sop-run.js";
import { approved, approve, whenText, WHEN_KINDS, refreshChecks } from "./sop-engine.js";
import { stops, MAX_DEPTH } from "../engine/loop.js";

const st = { sel: null, edit: null, ver: null, auto: null, results: {} };
// (the first automations go in once, where a procedure has none of its own yet; see sop-run.js)
const SECTIONS = [["purpose", "Purpose"], ["scope", "Scope"], ["roles", "Who does what"], ["steps", "Steps"], ["checks", "Checks"], ["records", "Records kept"], ["references", "References"]];
// each section as plain text to edit, and back: one line for each role, step, check, record or reference
const toText = (k, v) => k === "roles" || k === "references" ? (v || []).map(([a, b]) => `${a}: ${b}`).join("\n") : k === "steps" ? (v || []).map(s => `${s.title}: ${s.text}${s.record ? ` [record: ${s.record}]` : ""}`).join("\n") : Array.isArray(v) ? v.join("\n") : v || "";
const fromText = (k, t) => { const lines = t.split("\n").map(l => l.trim()).filter(Boolean), pair = l => { const i = l.indexOf(": "); return i < 0 ? [l, ""] : [l.slice(0, i), l.slice(i + 2)]; };
  if (k === "roles" || k === "references") return lines.map(pair);
  if (k === "steps") return lines.map(l => { const m = /\s*\[record: ([^\]]+)\]\s*$/.exec(l), body = m ? l.slice(0, m.index) : l, [title, text] = pair(body); return m ? { title, text, record: m[1] } : { title, text }; });
  return k === "purpose" || k === "scope" ? t.trim() : lines; };
const flat = d => SECTIONS.map(([k, l]) => `## ${l}\n${toText(k, d[k])}`).join("\n\n");
function lineDiff(a, b) { const A = a.split("\n"), B = b.split("\n"), n = A.length, m = B.length, L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = []; let i = 0, j = 0; while (i < n && j < m) { if (A[i] === B[j]) { out.push([" ", A[i]]); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) out.push(["-", A[i++]]); else out.push(["+", B[j++]]); }
  while (i < n) out.push(["-", A[i++]]); while (j < m) out.push(["+", B[j++]]); return out; }
const stamp = () => fdate(TODAY);
// the people who can sign: names only (some records' "by" is a date), the procedure's owner first
const names = r => [...new Set([r.owner, ...people().filter(p => /^[A-Z][a-z]/.test(p) && /\s/.test(p))].filter(Boolean))];

const KIND = Object.fromEntries(KINDS);
const resultHtml = res => !res ? "" : `<div class="sopres ${res.ok === true ? "good" : res.ok === false ? "bad" : ""}" role="status"><b>${res.ok === true ? "Passed" : res.ok === false ? "Needs attention" : "Done"}:</b> ${esc(res.said)}${res.id ? ` <a href="#/${esc(res.app)}/${esc(res.id)}">Open ${esc(res.id)}</a>` : ""}${res.values && Object.keys(res.values).length ? `<details><summary>Every value</summary><dl class="sopdl">${Object.entries(res.values).map(([k, v]) => `<dt>${esc(k)}</dt><dd><code>${esc(String(v).slice(0, 600))}</code></dd>`).join("")}</dl></details>` : ""}</div>`;
function stepsHtml(steps, r, editable) {
  const autos = steps.filter(s => s.run && s.run.kind === "sprout").length;   // (only the checks run together: an action or a hook runs when asked, on its own)
  return `${autos ? `<p class="row soprunall"><button class="btn main" data-runall>Run the checks (${autos})</button><span class="small mut">The Sprout checks, against the records in view. Actions and hooks run one at a time, from their own Run; hooks ask before they send.</span></p>` : ""}<ol class="sopsteps">${steps.map((s, i) => `<li><b>${esc(s.title)}.</b> ${esc(s.text)}${s.record ? `<small>Record: ${esc(s.record)}</small>` : ""}
    ${s.run ? `<div class="soprun"><span class="pill open">${esc(KIND[s.run.kind] || s.run.kind)}</span>${s.run.when ? ` <span class="pill ${approved(r) ? "good" : "warn"}" title="${approved(r) ? "Runs on its own" : "Waits for the owner's approval to run on its own"}">⟳ ${esc(whenText(s.run.when))}${s.run.only ? ", if its condition holds" : ""}</span>` : ""} <button class="btn small" data-runstep="${i}">Run</button>${editable ? ` <button class="linkish small" data-auto="${i}">Change</button>` : ""}${s.run.kind === "sprout" ? `<details><summary class="small">The program</summary><pre class="sopcode">${esc(s.run.code)}</pre></details>` : s.run.kind === "hook" ? `<span class="small mut"> ${esc(s.run.method || "POST")} ${esc(s.run.url)}</span>` : `<span class="small mut"> ${s.run.action === "open" ? "open" : "add to"} ${esc((appById[s.run.app] || {}).name || s.run.app)}</span>`}</div>` : editable ? `<button class="linkish small sopautolink" data-auto="${i}">Automate this step</button>` : ""}
    ${resultHtml(st.results[r.id + ":" + i])}${s.run && r.auto && r.auto[s.title] && !st.results[r.id + ":" + i] ? `<p class="small mut sopautolast">On its own, ${esc(r.auto[s.title].trigger)}: <span class="${r.auto[s.title].ok === false ? "warnline" : ""}">${esc(r.auto[s.title].said)}</span>${r.auto[s.title].id ? ` <a href="#/${esc(r.auto[s.title].app)}/${esc(r.auto[s.title].id)}">${esc(r.auto[s.title].id)}</a>` : ""}</p>` : ""}${st.auto === i ? autoForm(s, i) : ""}</li>`).join("")}</ol>`;
}
function autoForm(s, i) {
  const run = s.run || { kind: "sprout", code: "-- the records in view are here: rfis, actions, risks, activities, wbs, requirements, permits, inventory, time…\n-- plus today, project and peak-crew. Name the answer says; ok passes or fails the step.\nopen : actions keep [a | a status = \"Open\"]\nsays : (open length) .. \" open actions\"\nok : open length < 10" };
  return `<form class="sopedit sopauto" data-autoform="${i}"><h4>Automate: ${esc(s.title)}</h4>
    <label><span>Kind</span><select name="kind">${KINDS.map(([k, l]) => `<option value="${k}"${run.kind === k ? " selected" : ""}>${l}</option>`).join("")}</select></label>
    <div data-k="sprout"${run.kind === "sprout" ? "" : " hidden"}><label><span>Sprout program</span><textarea name="code" rows="8" spellcheck="false">${esc(run.code || "")}</textarea></label><p class="small mut">Lists: <code>rfis</code>, <code>actions</code>, <code>risks</code>, <code>activities</code>, <code>wbs</code> and every other kind of record; <code>today</code>, <code>project</code>, <code>peak-crew</code>. Words: <code>keep</code>, <code>collect</code>, <code>length</code>, <code>sum</code>; join text with <code>..</code>.</p></div>
    <div data-k="core"${run.kind === "core" ? "" : " hidden"}><label><span>Action</span><select name="action"><option value="add"${run.action !== "open" ? " selected" : ""}>Add a record to</option><option value="open"${run.action === "open" ? " selected" : ""}>Open</option></select></label>
      <label><span>App</span><select name="app">${APPS.filter(a => a.data && a.fields).map(a => `<option value="${a.id}"${run.app === a.id ? " selected" : ""}>${esc(a.name)}</option>`).join("")}</select></label>
      <label><span>Fields (JSON; {{today}}, {{who}}, {{sop}}, {{step}} are filled in)</span><textarea name="fields" rows="3" spellcheck="false">${esc(JSON.stringify(run.fields || { title: "", status: "Open", due: "{{today}}" }))}</textarea></label></div>
    <div data-k="hook"${run.kind === "hook" ? "" : " hidden"}><label><span>Method</span><select name="method">${["POST", "PUT", "GET"].map(m => `<option${(run.method || "POST") === m ? " selected" : ""}>${m}</option>`).join("")}</select></label>
      <label><span>Address (https)</span><input name="url" value="${esc(run.url || "")}" placeholder="https://… (a Teams, Slack or form webhook)"></label>
      <label><span>Body ({{title}}, {{rev}}, {{step}}, {{who}}, {{date}} are filled in)</span><textarea name="body" rows="3" spellcheck="false">${esc(run.body || '{"text":"{{title}}: {{step}}, {{date}}, by {{who}}"}')}</textarea></label></div>
    <fieldset class="sopwhen"><legend>When it runs</legend><label><span>Runs</span><select name="when">${WHEN_KINDS.map(([k, l]) => `<option value="${k}"${String(run.when || "").split(":")[0] === k ? " selected" : ""}>${l}</option>`).join("")}</select></label>
      <label><span>App</span><select name="whenapp"><option value="">(any)</option>${APPS.filter(a => a.id !== "home").map(a => `<option value="${a.id}"${String(run.when || "").split(":")[1] === a.id ? " selected" : ""}>${esc(a.name)}</option>`).join("")}</select></label>
      <label><span>Only if (Sprout about <code>it</code>, the record that set it off; ok decides)</span><textarea name="only" rows="2" spellcheck="false" placeholder='ok : it status = "Answered"'>${esc(run.only || "")}</textarea></label>
      <p class="small mut">A step with a trigger runs on its own once the owner approves the revision. It can set off other procedures, up to ${MAX_DEPTH} steps deep; a step never sets itself off again. An API hook is never sent on its own: it waits in Changes waiting for a person.</p></fieldset>
    <label><span>What changed and why</span><input name="what" required placeholder="e.g. step ${i + 1} checks the open RFIs itself"></label>
    <p class="row"><button class="btn main">Save as a new revision</button><button class="btn" type="button" data-autocancel>Cancel</button>${s.run ? `<button class="btn" type="button" data-autoremove="${i}">Take the automation off</button>` : ""}</p></form>`;
}
function sectionHtml(k, v, r, editable) {
  const body = k === "purpose" || k === "scope" ? `<p>${esc(v)}</p>`
    : k === "roles" ? `<dl class="sopdl">${(v || []).map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join("")}</dl>`
    : k === "steps" ? stepsHtml(v || [], r, editable)
    : k === "checks" ? `<ul class="sopchecks">${(v || []).map((c, i) => `<li><label><input type="checkbox" data-check="${i}"> ${esc(c)}</label></li>`).join("")}</ul>${(v || []).length ? `<p class="row"><select data-runby aria-label="Who ran the checks">${names(r).map(p => `<option>${esc(p)}</option>`).join("")}</select><button class="btn" data-run>Record today's run</button></p>` : ""}`
    : k === "references" ? `<ul class="sopref">${(v || []).map(([a, b]) => `<li><b>${esc(a)}</b>${b ? ` · ${esc(b)}` : ""}</li>`).join("")}</ul>`
    : `<ul>${(v || []).map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
  return `<section class="sopsec" id="sop-${k}"><h3>${esc(SECTIONS.find(s => s[0] === k)[1])}${editable ? ` <button class="linkish small" data-edit="${k}">Edit</button>` : ""}</h3>${body}</section>`;
}

export function sopsApp(host, header, open) {
  const list = db.sops.filter(inProject).sort((a, b) => a.id.localeCompare(b.id));
  if (open && list.some(r => r.id === open)) st.sel = open; if (!list.some(r => r.id === st.sel)) st.sel = (list[0] || {}).id;
  const r = list.find(x => x.id === st.sel);
  const due = x => x.review && day(x.review) < today, dueSoon = x => x.review && day(x.review) >= today && day(x.review) <= today + 30;
  const nav = `<nav class="panel libnav" aria-label="Procedures">${list.map(x => `<button class="lrowbtn${x.id === st.sel ? " on" : ""}" data-pick="${esc(x.id)}"><span>${esc(x.title)}</span><small>${due(x) ? `<span class="pill bad">review overdue</span>` : `rev ${esc(x.rev)}`}</small></button>`).join("")}</nav>`;
  if (!r) { host.innerHTML = header + `<p class="mut">No procedures in view.</p>`; return; }
  const d = docOf(r), versions = r.versions || [], acks = r.acks || [], runs = r.runs || [], ideas = (r.ideas || []).filter(i => !i.closed);
  const readNow = acks.filter(a => a.rev === r.rev), readOld = [...new Set(acks.filter(a => a.rev !== r.rev).map(a => a.who))].filter(w => !readNow.some(a => a.who === w));
  const old = st.ver != null ? versions.find(v => v.rev === st.ver) : null;
  host.innerHTML = header + `<div class="lib sop">${nav}<div class="libmain">
    <article class="panel sopdoc">
      <p class="mut small">${esc(r.id)} · revision ${esc(r.rev)}, in effect ${fdate(r.effective)} · owner ${esc(r.owner || "—")} · ${esc(r.phase || "")}</p>
      <h2>${esc(r.title)}</h2>
      ${due(r) ? `<p class="sopwarn bad">Due for review since ${fdate(r.review)}. <button class="btn" data-reviewed>Reviewed: no change needed</button> or edit it and issue a new revision.</p>` : dueSoon(r) ? `<p class="sopwarn warn">Review due ${fdate(r.review)}.</p>` : `<p class="mut small">Next review ${fdate(r.review)}.</p>`}
      ${approvalHtml(r, d)}
      ${old ? `<div class="sopdiff"><h3>Revision ${esc(old.rev)} → ${esc(r.rev)}: what changed</h3><p class="small mut">${esc(old.what || "")}</p><pre>${lineDiff(flat(old.doc), flat(d)).filter(([t]) => t !== " ").map(([t, l]) => `<span class="${t === "+" ? "add" : "del"}">${t} ${esc(l)}</span>`).join("\n") || "No difference in the text."}</pre><button class="btn" data-ver="">Close</button></div>` : ""}
      ${st.edit ? `<form class="sopedit" data-editform><h3>Edit: ${esc(SECTIONS.find(s => s[0] === st.edit)[1])}</h3><p class="small mut">${st.edit === "steps" ? "One step a line: Title: what to do [record: what's written down]" : st.edit === "roles" || st.edit === "references" ? "One a line: name: what it means" : st.edit === "purpose" || st.edit === "scope" ? "" : "One a line."}</p>
        <textarea name="text" rows="${Math.min(18, Math.max(4, toText(st.edit, d[st.edit]).split("\n").length + 2))}">${esc(toText(st.edit, d[st.edit]))}</textarea>
        <label>What changed and why <input name="what" required placeholder="e.g. signaller added for every lift within 6 m of the line"></label>
        <p class="row"><button class="btn main">Issue revision ${esc(String(+r.rev + 1 || 2))}</button><button class="btn" type="button" data-cancel>Cancel</button></p></form>` : ""}
      ${SECTIONS.map(([k]) => sectionHtml(k, d[k], r, !st.edit)).join("")}
    </article>
    <section class="panel"><h3>Read and understood</h3>
      <p>${readNow.length ? readNow.map(a => `<span class="pill good">${esc(a.who)} · ${esc(a.on)}</span>`).join(" ") : `<span class="mut">Nobody has acknowledged revision ${esc(r.rev)} yet.</span>`}${readOld.length ? ` <span class="small mut">Read an older revision: ${readOld.map(esc).join(", ")}.</span>` : ""}</p>
      <p class="row"><select data-ackby aria-label="Who">${names(r).map(p => `<option>${esc(p)}</option>`).join("")}</select><button class="btn" data-ack>I've read revision ${esc(r.rev)}</button></p></section>
    <section class="panel"><h3>Suggestions${ideas.length ? ` (${ideas.length})` : ""}</h3>
      ${ideas.map((i, k) => `<div class="sopidea"><p>${esc(i.text)}</p><p class="small mut">${esc(i.who)} · ${esc(i.on)} <button class="linkish" data-close="${(r.ideas || []).indexOf(i)}">Close it</button></p></div>`).join("") || `<p class="mut small">None open. Anyone who uses the procedure can suggest a change; the owner decides.</p>`}
      <form class="row" data-idea><select name="who" aria-label="Who">${names(r).map(p => `<option>${esc(p)}</option>`).join("")}</select><input name="text" required placeholder="What should change, and why" class="grow"><button class="btn">Suggest</button></form></section>
    <section class="panel"><h3>Used</h3>${runs.length ? `<ul class="small">${runs.slice(-8).reverse().map(x => `<li>${esc(x.on)} · ${esc(x.who)}: ${x.steps ? `${x.steps.length} automated step${x.steps.length === 1 ? "" : "s"} run` : `${x.done} of ${x.of} checks`}${x.done < x.of ? ` <span class="pill warn">${x.of - x.done} ${x.steps ? "need attention" : "not done"}</span>` : ` <span class="pill good">${x.steps ? "all passed" : "all done"}</span>`}${x.steps ? `<ul>${x.steps.map(s => `<li>${esc(s.step)}: ${esc(s.said)}</li>`).join("")}</ul>` : ""}</li>`).join("")}</ul>` : `<p class="mut small">Not run yet. Tick the checks above on the day and record the run.</p>`}</section>
    <section class="panel"><h3>Revisions</h3><table class="reg small"><thead><tr><th>Rev</th><th>In effect</th><th>By</th><th>What changed</th><th></th></tr></thead><tbody>
      ${[...(d.changes || [])].reverse().map(c => `<tr><td>${esc(c.rev)}</td><td>${fdate(c.date)}</td><td>${esc(c.by)}</td><td>${esc(c.what)}</td><td>${versions.some(v => v.rev === prevRev(d, c.rev)) ? `<button class="linkish" data-ver="${esc(prevRev(d, c.rev))}">Show the change</button>` : ""}</td></tr>`).join("")}</tbody></table></section>
    ${linksOf(r).length ? `<section class="panel"><h3>Linked</h3><div class="lrow">${linksOf(r).map(id => chip(id)).join("")}</div></section>` : ""}
  </div></div>`;

  const redraw = () => sopsApp(host, header), save = said => { persist(); reindex(); refreshChecks("a procedure changed"); if (said) toast(said); redraw(); };
  const who = () => (host.querySelector("[data-runby]") || host.querySelector("[data-ackby]") || {}).value || r.owner || "";
  const confirmHook = h => Promise.resolve(confirm(`Send this to another system?\n\n${h.method} ${h.url}\n\n${(h.body || "").slice(0, 600)}`));
  const runOne = async i => { const s = d.steps[i]; st.results[r.id + ":" + i] = { ok: null, said: "Running…" }; redrawKeep();
    const res = await runStep(s.run, { sop: r, step: s, who: who(), confirmHook }); st.results[r.id + ":" + i] = res; return res; };
  const record = (results) => { r.runs = [...(r.runs || []), { who: who(), on: stamp(), rev: r.rev, done: results.filter(x => x.ok !== false).length, of: results.length, steps: results }]; persist(); };
  function redrawKeep() { const y = window.scrollY; redraw(); window.scrollTo(0, y); }
  host.onchange = e => { const f = e.target.closest("[data-autoform]"); if (f && e.target.name === "kind") for (const el of f.querySelectorAll("[data-k]")) el.hidden = el.dataset.k !== e.target.value; };
  host.onclick = async e => { const t = e.target.closest("button"); if (!t) return;
    if (t.dataset.runstep != null) { const i = +t.dataset.runstep, res = await runOne(i); record([{ step: d.steps[i].title, ok: res.ok, said: res.said }]); redrawKeep(); return; }
    if (t.hasAttribute("data-runall")) { const out = []; for (let i = 0; i < d.steps.length; i++) if (d.steps[i].run && d.steps[i].run.kind === "sprout") { const res = await runOne(i); out.push({ step: d.steps[i].title, ok: res.ok, said: res.said }); }
      record(out); toast(`${out.filter(x => x.ok === true).length} passed, ${out.filter(x => x.ok === false).length} need attention`); redrawKeep(); return; }
    if (t.dataset.auto != null) { st.auto = +t.dataset.auto; redrawKeep(); return; }
    if (t.hasAttribute("data-autocancel")) { st.auto = null; redrawKeep(); return; }
    if (t.dataset.autoremove != null) { const what = prompt("Why take the automation off this step?"); if (!what) return; const i = +t.dataset.autoremove; issue(`Step ${i + 1} (${d.steps[i].title}): automation taken off. ${what}`, () => { delete d.steps[i].run; }); st.auto = null; return; }
    if (t.dataset.pick) { st.sel = t.dataset.pick; st.edit = null; st.ver = null; history.replaceState(null, "", "#/sops/" + encodeURIComponent(st.sel)); redraw(); host.querySelector(".libmain").scrollIntoView({ block: "nearest" }); return; }
    if (t.dataset.edit) { st.edit = t.dataset.edit; redraw(); const ta = host.querySelector(".sopedit textarea"); if (ta) ta.focus(); return; }
    if (t.hasAttribute("data-cancel")) { st.edit = null; redraw(); return; }
    if (t.dataset.ver != null) { st.ver = t.dataset.ver || null; redraw(); return; }
    if (t.hasAttribute("data-reviewed")) { const y = new Date(TODAY + "T12:00:00Z"); y.setUTCFullYear(y.getUTCFullYear() + 1); r.review = y.toISOString().slice(0, 10);
      r.log = [...(r.log || []), { at: stamp(), what: `Reviewed by ${r.owner || "the owner"}: no change needed. Next review ${fdate(r.review)}.` }]; return save("Reviewed; next review in a year"); }
    if (t.hasAttribute("data-ack")) { const who = host.querySelector("[data-ackby]").value; r.acks = [...(r.acks || []).filter(a => !(a.who === who && a.rev === r.rev)), { who, rev: r.rev, on: stamp() }]; return save(`${who} has read revision ${r.rev}`); }
    if (t.hasAttribute("data-run")) { const boxes = [...host.querySelectorAll("[data-check]")], done = boxes.filter(b => b.checked).length, who = host.querySelector("[data-runby]").value;
      r.runs = [...(r.runs || []), { who, on: stamp(), done, of: boxes.length, rev: r.rev }]; return save(`Recorded: ${done} of ${boxes.length} checks`); }
    if (t.hasAttribute("data-approve")) { const who = host.querySelector("[data-approveby]").value, res = await approve(r, who); return res.ok ? save(res.said) : toast(res.said); }
    if (t.dataset.close != null) { const i = (r.ideas || [])[+t.dataset.close]; if (i) i.closed = stamp(); return save("Suggestion closed"); } };
  // a change to the procedure, as a new revision: the old one kept, the change logged
  function issue(what, change) { const before = structuredClone(d), next = String(+r.rev + 1 || 2); change();
    r.versions = [...(r.versions || []), { rev: r.rev, doc: before, what }]; d.changes = [...(d.changes || []), { rev: next, date: TODAY, by: r.owner || "", what }];
    r.log = [...(r.log || []), { at: stamp(), what: `Revision ${next} issued: ${what}` }]; r.rev = next; r.effective = TODAY; r.doc = d; st.ver = before && r.versions.slice(-1)[0].rev; save(`Revision ${next} issued`); }
  host.onsubmit = e => { e.preventDefault(); const f = e.target, fd = new FormData(f);
    if (f.hasAttribute("data-autoform")) { const i = +f.dataset.autoform, kind = fd.get("kind"), what = String(fd.get("what") || "").trim(); if (!what) return toast("Say what changed and why");
      let run;
      if (kind === "sprout") { const code = String(fd.get("code") || "").trim(); if (!code) return toast("Write the program first"); run = { kind, code }; }
      else if (kind === "core") { let fields = {}; try { fields = JSON.parse(String(fd.get("fields") || "{}")); if (!fields || typeof fields !== "object" || Array.isArray(fields)) throw 0; } catch (er) { return toast("The fields must be JSON, like {\"title\": \"…\"}"); } run = { kind, action: fd.get("action"), app: fd.get("app"), fields }; }
      else { const url = String(fd.get("url") || "").trim(); if (!/^https:\/\//.test(url)) return toast("A hook's address must start with https://"); run = { kind, method: fd.get("method"), url, body: String(fd.get("body") || "") }; }
      const w = String(fd.get("when") || ""), wa = String(fd.get("whenapp") || ""), o = String(fd.get("only") || "").trim(); if (w) run.when = w === "daily" ? "daily" : wa ? `${w}:${wa}` : w; if (o) run.only = o;
      st.auto = null; issue(`Step ${i + 1} (${d.steps[i].title}): ${d.steps[i].run ? "automation changed" : "automated"}${run.when ? `, runs ${whenText(run.when)}` : ""}. ${what}`, () => { d.steps[i].run = run; }); return; }
    if (f.hasAttribute("data-idea")) { const text = String(fd.get("text") || "").trim().slice(0, 600); if (!text) return; r.ideas = [...(r.ideas || []), { who: fd.get("who"), text, on: stamp() }]; return save("Suggestion added for the owner"); }
    if (f.hasAttribute("data-editform")) { const what = String(fd.get("what") || "").trim().slice(0, 300); if (!what) return toast("Say what changed and why");
      const before = structuredClone(d), next = String(+r.rev + 1 || 2); d[st.edit] = fromText(st.edit, String(fd.get("text") || ""));
      if (st.edit === "steps") d.steps = d.steps.map(s => { const was = (before.steps || []).find(b => b.title === s.title); return was && was.run ? { ...s, run: was.run } : s; });   // a step keeps its automation
      r.versions = [...(r.versions || []), { rev: r.rev, doc: before, what }]; d.changes = [...(d.changes || []), { rev: next, date: TODAY, by: r.owner || "", what }];
      r.log = [...(r.log || []), { at: stamp(), what: `Revision ${next} issued: ${what}` }]; r.rev = next; r.effective = TODAY; r.acks = r.acks || []; r.doc = d;
      st.edit = null; st.ver = before && r.versions.slice(-1)[0].rev; return save(`Revision ${next} issued; everyone who read ${+next - 1} needs to read it again`); } };
}
// who has approved this revision to run on its own, or who must; and what CORE's loop rules stopped
function approvalHtml(r, d) {
  const trig = (d.steps || []).filter(s => s.run && s.run.when), mine = stops.filter(x => x.sop === r.id).slice(-3).reverse();
  if (!trig.length && !mine.length) return "";
  return `<div class="sopapprove ${approved(r) ? "good" : "warn"}">${trig.length ? approved(r)
      ? `<p><b>Runs on its own.</b> Revision ${esc(r.rev)} approved by ${esc(r.approved.by)} on ${fdate(r.approved.on)}${r.approved.demo ? " (as the demo was set up)" : ""}: ${trig.map(s => `“${esc(s.title)}” ${esc(whenText(s.run.when))}`).join("; ")}. A new revision needs approving again.</p>`
      : `<p><b>Waiting for approval.</b> Revision ${esc(r.rev)} has ${trig.length} step${trig.length === 1 ? "" : "s"} that would run on ${trig.length === 1 ? "its" : "their"} own (${trig.map(s => `“${esc(s.title)}” ${esc(whenText(s.run.when))}`).join("; ")}). Only the owner, ${esc(r.owner)}, can approve ${trig.length === 1 ? "it" : "them"}; until then ${r.approved && (r.versions || []).some(v => v.rev === r.approved.rev) ? `revision ${esc(r.approved.rev)}, the last approved, stays in force: its steps keep running as they were` : "they run only when someone presses Run"}.</p>
        <p class="row"><select data-approveby aria-label="Who approves">${names(r).map(p => `<option>${esc(p)}</option>`).join("")}</select><button class="btn main" data-approve>Approve revision ${esc(r.rev)} to run on its own</button></p>` : ""}
    ${mine.length ? `<p class="small warnline">Stopped by CORE's loop rules: ${mine.map(x => `${esc(x.said)} (chain: ${x.chain.map(esc).join(" → ")})`).join("; ")}.</p>` : ""}</div>`;
}
const prevRev = (d, rev) => { const ch = d.changes || [], i = ch.findIndex(c => c.rev === rev); return i > 0 ? ch[i - 1].rev : null; };
