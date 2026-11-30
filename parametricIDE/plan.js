// TaskIAP planning room: pull planning together, Jackbox style. The big screen (the host) shows the plan as everyone
// changes it; each trade plays on its own phone. Rounds: Join (a name and a trade), Pull (from the milestone back:
// how long, what it waits for, what is in the way), Plan (the critical path lights up; whoever holds the finish can
// buy days with people), Promise (each says yes, or not yet and why), Results (the plan, the awards, the constraint
// log, and the changes sent back to Xtrůd).
// No server. Phones on this computer join through a BroadcastChannel; phones anywhere join over WebRTC, the invite as
// a QR code on the big screen and the reply shown back to its camera, or sent as a link. The host keeps the room in
// this browser's storage, so a refresh does not lose it.
import { pack, unpack, cpm, calendar, sessionActs, dayShort, dayISO, awards } from "./plan-core.js";
import { qrSVG } from "./qr.js";

const DEMO = {"v":1,"title":"Demo: a warehouse","doc":"demo","made":"2026-11-30","start":20909,"week":5,"holidays":[21000,21032,21067,21102],"acts":[{"n":"excavate","a":"Area A","d":8,"f":6,"s":12,"c":"concrete crew","k":6,"l":[["permit-ok","FS",0]],"m":false,"due":null,"es":20910,"ef":20921,"nb":null,"done":false},{"n":"slab-pour","a":"Area A","d":10,"f":8,"s":14,"c":"concrete crew","k":8,"l":[["excavate","FS",0]],"m":false,"due":null,"es":20922,"ef":20935,"nb":null,"done":false},{"n":"cure","a":"Area A","d":7,"f":null,"s":null,"c":"","k":1,"l":[["slab-pour","FS",0]],"m":false,"due":null,"es":20936,"ef":20944,"nb":null,"done":false},{"n":"erect-steel","a":"Area A","d":15,"f":12,"s":22,"c":"ironworkers","k":6,"l":[["cure","FS",0],["steel-delivered","FS",0]],"m":false,"due":null,"es":20949,"ef":20969,"nb":null,"done":false},{"n":"rafters-up","a":"Area A","d":8,"f":7,"s":12,"c":"ironworkers","k":4,"l":[["erect-steel","SS",5]],"m":false,"due":null,"es":20956,"ef":20965,"nb":null,"done":false},{"n":"walls-on","a":"Area B","d":12,"f":10,"s":16,"c":"cladders","k":6,"l":[["rafters-up","FS",0]],"m":false,"due":null,"es":20966,"ef":20983,"nb":null,"done":false},{"n":"roof-on","a":"Area B","d":10,"f":8,"s":15,"c":"cladders","k":4,"l":[["rafters-up","FS",0]],"m":false,"due":null,"es":20966,"ef":20979,"nb":null,"done":false},{"n":"doors-in","a":"Area B","d":4,"f":null,"s":null,"c":"cladders","k":2,"l":[["walls-on","FS",0]],"m":false,"due":null,"es":20984,"ef":20987,"nb":null,"done":false},{"n":"dried-in","a":"Area B","d":0,"f":null,"s":null,"c":"","k":1,"l":[["roof-on","FS",0],["walls-on","FS",0]],"m":true,"due":21091,"es":20984,"ef":20984,"nb":null,"done":false},{"n":"handover","a":"Area B","d":0,"f":null,"s":null,"c":"","k":1,"l":[["doors-in","FS",0],["dried-in","FS",0]],"m":true,"due":21120,"es":20990,"ef":20990,"nb":null,"done":false}],"gates":[{"n":"permit-ok","what":"building permit","by":20909,"passed":true,"kind":"permit"},{"n":"steel-delivered","what":"structural steel on site","by":20948,"passed":false,"kind":"procurement"}],"code":null};
const $ = s => document.querySelector(s), app = $("#app");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const COLOURS = ["#257de0", "#f47230", "#00b894", "#c98500", "#ee7fac", "#008a17", "#6a4ce2", "#ec4647"];
const ROUNDS = [["lobby", "Join"], ["pull", "Pull"], ["plan", "Plan"], ["promise", "Promise"], ["done", "Results"]];
const GC = "General contractor", WATCH = "Just watching";
const KINDS = ["Drawings", "Materials", "Permit", "Equipment", "Labour", "Weather", "Access", "Inspection", "Information"];
const REACTS = ["👍", "😬", "🔥", "⏰", "🧱", "🎉"];
const ICE = [{ urls: "stun:stun.l.google.com:19302" }];
const SAY = {
  lobby: "Scan the code with your phone, or open a phone on this computer. Pick your name and your trade.",
  pull: "Start from the milestone and pull back. On your phone: how many days each piece of your work takes, what it waits for, and anything in the way.",
  plan: "Red is the critical path: it holds the finish. If it's yours, can you do it in fewer days with more people?",
  promise: "Each of you, for each piece of work: a promise, or not yet and why. Only promise what you can keep.",
  done: "The plan as the room made it. Send it back to Xtrůd, or keep going.",
};
const rid = () => Math.random().toString(36).slice(2, 10);
const base = () => location.origin + location.pathname;
const initials = n => String(n || "?").trim().split(/\s+/).map(w => w[0]).join("").slice(0, 2).toUpperCase();
function iceDone(pc, ms = 3000) { return new Promise(ok => { if (pc.iceGatheringState === "complete") return ok(); const t = setTimeout(ok, ms); pc.addEventListener("icegatheringstatechange", () => { if (pc.iceGatheringState === "complete") { clearTimeout(t); ok(); } }); }); }
let toastT; function toast(t) { let el = $("#toast"); if (!el) { el = document.createElement("div"); el.id = "toast"; el.style.cssText = "position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#141414;color:#fff;padding:10px 16px;border-radius:12px;z-index:50;max-width:90vw;font-weight:700"; document.body.appendChild(el); } el.textContent = t; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => el.hidden = true, 3200); }

// ===================================================================== the host
let H = null, bc = null, replies = null, invite = null, inviting = false;
const rtc = new Map();
const newCode = () => Array.from({ length: 4 }, () => "BCDFGHJKLMNPQRSTVWXZ"[Math.floor(Math.random() * 20)]).join("");
const crewOf = a => a.c || GC;
function startHost(packet) {
  const code = newCode();
  H = { code, packet, round: "lobby", players: {}, acts: {}, timer: null, log: [], made: Date.now() };
  save(true); history.replaceState(null, "", "#host=" + code); hostBoot();
}
function resumeHost(code) { H = store.get("taskiap.room." + code, null); if (!H) return landing(`Room ${esc(code)} isn't in this browser any more.`); hostBoot(); }
let saveT; function save(now) { clearTimeout(saveT); const go = () => store.set("taskiap.room." + H.code, H); if (now) go(); else saveT = setTimeout(go, 150); }
function hostBoot() {
  document.title = `${H.packet.title} · TaskIAP Planning Room ${H.code}`;
  bc = new BroadcastChannel("taskiap-plan-" + H.code);
  bc.onmessage = e => { const m = e.data; if (m && m.to === "host") hostGot(m); };
  replies = new BroadcastChannel("taskiap-replies"); replies.onmessage = e => useReply(String(e.data || ""));
  renderHost(); broadcast(); addEventListener("resize", () => renderHost());
  setInterval(() => { if (H.timer) { const el = $(".timer"); if (el) { const s = Math.max(0, Math.round((H.timer - Date.now()) / 1000)); el.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; el.classList.toggle("low", s <= 30); } } }, 500);
}
// the plan as it stands: the packet with what the room changed laid over it, worked out
function work() { try { return cpm(sessionActs(H.packet, H), H.packet.gates, H.packet.start, calendar(H.packet.week, H.packet.holidays)); } catch (e) { return { error: e.message }; } }
function publicState() {
  const w = work(), rows = {}; if (w.rows) for (const [n, r] of w.rows) rows[n] = { es: r.es, ef: r.ef, float: r.float, critical: r.critical, d: r.d };
  const p = H.packet;
  return { code: H.code, title: p.title, round: H.round, players: H.players, acts: H.acts, timer: H.timer,
    packet: { acts: p.acts.map(a => ({ n: a.n, a: a.a, d: a.d, f: a.f, s: a.s, c: a.c, k: a.k, l: a.l, m: a.m, due: a.due })), gates: p.gates, start: p.start },
    cpm: w.rows ? { rows, finish: w.finish, milestones: w.milestones, late: w.late } : { error: w.error } };
}
let bT; function broadcast() { clearTimeout(bT); bT = setTimeout(() => { const s = publicState(); bc && bc.postMessage({ to: "all", t: "state", s }); for (const x of rtc.values()) if (x.dc && x.dc.readyState === "open") x.dc.send(JSON.stringify({ t: "state", s })); }, 40); }
function sendTo(pid, m) { bc && bc.postMessage({ ...m, to: pid }); for (const x of rtc.values()) if (x.pid === pid && x.dc && x.dc.readyState === "open") x.dc.send(JSON.stringify(m)); }
// what a phone asks for. The host checks it (a loop in the links is refused) and everyone sees the result
function hostGot(m) {
  const pid = m.pid; if (!pid) return; const P = H.players, act = m.act && H.packet.acts.find(a => a.n === m.act);
  if (m.t === "hello") { if (!P[pid]) P[pid] = { name: m.name || "Someone", colour: COLOURS[Object.keys(P).length % COLOURS.length], crew: null, ready: false }; else if (m.name) P[pid].name = m.name; }
  else if (!P[pid]) return sendTo(pid, { t: "who" });
  else if (m.t === "pick") { P[pid].crew = m.crew; P[pid].ready = false; }
  else if (m.t === "ready") P[pid].ready = !!m.on;
  else if (m.t === "react") { spark(m.emoji, P[pid]); return; }
  else if (act) {
    const a = H.acts[act.n] = H.acts[act.n] || {}, was = JSON.stringify(a);
    if (m.t === "set") {
      if (m.days != null) a.days = Math.max(act.m ? 0 : 1, Math.min(999, Math.round(+m.days)));
      if (m.crewSize != null) a.crewSize = Math.max(1, Math.min(200, Math.round(+m.crewSize)));
      if (m.needs) { a.needs = m.needs.filter(n => n !== act.n); const w = work(); if (w.error) { Object.assign(a, JSON.parse(was)); if (!JSON.parse(was).needs) delete a.needs; sendTo(pid, { t: "nope", text: "That would make a loop: " + w.error }); return; } }
      a.by = pid; H.moved = { n: act.n, at: Date.now() };
    } else if (m.t === "constraint") { (a.constraints = a.constraints || []).push({ id: rid(), what: String(m.what || "").slice(0, 120), kind: m.kind || "", owner: m.owner || "", by: m.by ?? null, from: P[pid].name }); a.by = a.by || pid; }
    else if (m.t === "clear") { const c = (a.constraints || []).find(x => x.id === m.id); if (c) c.cleared = !c.cleared; }
    else if (m.t === "promise") { a.promise = m.yes === null ? null : !!m.yes; a.why = m.why || ""; a.promisedBy = P[pid].name; }
    H.log.push([Date.now(), P[pid].name, m.t, act.n]);
  }
  save(); renderHost(); broadcast();
}
function nextRound(step = 1) {
  const i = ROUNDS.findIndex(r => r[0] === H.round), j = Math.max(0, Math.min(ROUNDS.length - 1, i + step));
  H.round = ROUNDS[j][0]; for (const p of Object.values(H.players)) p.ready = false; H.timer = null; save(true); renderHost(); broadcast();
}
// a reaction floats up the big screen from its player's lane
function spark(emoji, p) {
  if (!REACTS.includes(emoji)) return; const st = $(".stage"); if (!st) return;
  const lane = p && p.crew ? [...document.querySelectorAll(".lane")].find(l => l.dataset.crew === p.crew) : null, r = (lane || st).getBoundingClientRect(), s = st.getBoundingClientRect();
  const el = document.createElement("div"); el.className = "react"; el.textContent = emoji; el.style.left = (r.left - s.left + 60 + Math.random() * Math.max(60, r.width - 160)) + "px"; el.style.top = (r.top - s.top + st.scrollTop + 10) + "px";
  st.appendChild(el); setTimeout(() => el.remove(), 2700);
}

// ---- drawing the big screen
function renderHost() {
  if (!H) return; const w = work(), p = H.packet, ri = ROUNDS.findIndex(r => r[0] === H.round);
  const players = Object.entries(H.players), ready = players.filter(([, x]) => x.ready).length;
  let verdict = "";
  if (w.rows) { const ms = w.milestones.filter(m => m.due != null), late = ms.filter(m => m.late > 0);
    verdict = late.length ? `<span class="verdict late">${esc(late[0].n)} ${late[0].late} working day${late[0].late === 1 ? "" : "s"} late</span>`
      : ms.length ? `<span class="verdict ok">On time: ${esc(ms[ms.length - 1].n)} ${dayShort(w.milestones.find(m => m.n === ms[ms.length - 1].n).at)}, due ${dayShort(ms[ms.length - 1].due)}</span>` : `<span class="verdict">Finish ${dayShort(w.finish)}</span>`; }
  app.innerHTML = `<div class="host">
    <header><span class="brand">Task<b>IAP</b></span><h1>${esc(p.title)}</h1><div class="rounds">${ROUNDS.map(([k, t], i) => `<span class="${i === ri ? "on" : i < ri ? "done" : ""}">${t}</span>`).join("")}</div><span class="timer">${H.timer ? "" : ""}</span><span class="code" title="The room code">${H.code}</span></header>
    <div class="stage"><div class="banner"><h2>${ROUNDS[ri][1]}</h2><span class="say">${esc(SAY[H.round])}</span>${verdict}</div>
      ${H.round === "done" ? results(w) : ""}${w.error ? `<p class="verdict late">${esc(w.error)}</p>` : board(w)}</div>
    <aside class="side">${joinPanel()}
      <div><h3>In the room (${players.length})</h3><div class="players">${players.length ? players.map(([id, x]) => `<div class="player"><span class="dot" style="background:${x.colour}">${esc(initials(x.name))}</span><span class="nm">${esc(x.name)}<small>${esc(x.crew || "choosing a trade…")}</small></span>${H.round !== "lobby" && H.round !== "done" ? `<span class="rd${x.ready ? " on" : ""}">${x.ready ? "ready" : "…"}</span>` : ""}</div>`).join("") : `<p class="muted">Nobody yet.</p>`}</div></div>
      <div class="next">${H.round !== "lobby" && H.round !== "done" ? `<p class="muted" style="margin:0">${ready} of ${players.length} ready</p>` : ""}
        <div class="row"><button class="btn" data-h="timer">${H.timer ? "Stop the clock" : "3-minute clock"}</button>${ri > 0 ? `<button class="btn" data-h="back">Back</button>` : ""}</div>
        ${H.round !== "done" ? `<button class="btn main big" data-h="next">${ri === 0 ? "Start pulling" : ri === 3 ? "See the results" : "Next: " + ROUNDS[ri + 1][1]}</button>` : `<button class="btn main big" data-h="send">Send it back to Xtrůd</button>`}</div>
    </aside></div>`;
}
function joinPanel() {
  return `<div class="join"><h3>Join on your phone</h3>
    ${invite ? `<div title="Scan with your phone's camera">${qrSVG(invite.link, { ecl: "L", px: 3 })}</div><p class="muted" style="margin:4px 0">Scan to join. Your phone then shows a reply: hold it up to this screen's camera, or send it here.</p>
      <div class="row" style="justify-content:center"><button class="btn" data-h="scan">Scan a reply</button><button class="btn" data-h="paste">Paste a reply</button><button class="btn" data-h="copyinv">Copy the invite</button></div>`
      : `<button class="btn" data-h="invite">${inviting ? "Making an invite…" : "Invite a phone"}</button>`}
    <p class="muted" style="margin:10px 0 4px">On this computer:</p><div class="bigcode">${H.code}</div><button class="btn" data-h="local">Open a phone here</button></div>`;
}
function board(w) {
  const p = H.packet, acts = p.acts, R = w.rows, st = $(".stage"), width = Math.max(600, (st ? st.clientWidth : innerWidth - 360) - 40 - 170);
  const days = [...R.values()]; let d0 = Math.min(p.start, ...days.map(r => r.es)) - 2, d1 = Math.max(w.finish, ...acts.filter(a => a.due != null && a.due <= w.finish + 21).map(a => a.due)) + 9;   // the work fills the board; a due far beyond it is noted at the edge
  const ppd = width / (d1 - d0), X = d => (d - d0) * ppd;
  const crews = [...new Set(acts.slice().sort((a, b) => R.get(a.n).es - R.get(b.n).es).map(crewOf))];
  let axis = ""; for (let d = d0; d <= d1; d++) if (((d % 7) + 10) % 7 === 0 && (ppd * 7 > 46 || (d - d0) % 14 === 0)) axis += `<span style="left:${X(d)}px">${dayShort(d)}</span>`;
  const recent = H.moved && Date.now() - H.moved.at < 1200 ? H.moved.n : null;
  const lanes = crews.map(c => {
    const mine = acts.filter(a => crewOf(a) === c).map(a => ({ a, r: R.get(a.n) })).sort((x, y) => x.r.es - y.r.es), rows = [];
    for (const it of mine) { const L = X(it.r.es), Rr = L + Math.max(34, (it.r.ef - it.r.es + 1) * ppd) + 4; let k = rows.findIndex(e => e <= L); if (k < 0) { k = rows.length; rows.push(0); } rows[k] = it.a.m ? L + 150 : Rr; it.row = k; }
    const who = Object.values(H.players).filter(x => x.crew === c);
    return `<div class="lane" data-crew="${esc(c)}" style="height:${16 + Math.max(1, rows.length) * 56}px"><div class="who">${esc(c)}<small>${mine.filter(x => !x.a.m).length} piece${mine.filter(x => !x.a.m).length === 1 ? "" : "s"} of work</small><span class="dots">${who.map(x => `<span class="dot" style="background:${x.colour}" title="${esc(x.name)}">${esc(initials(x.name))}</span>`).join("")}</span></div><div class="track">${mine.map(({ a, r, row }) => {
      const s = H.acts[a.n] || {}, open = (s.constraints || []).filter(c => !c.cleared).length, top = 8 + row * 56;
      if (a.m) { const ms = w.milestones.find(m => m.n === a.n); return `<div class="card ms${ms && ms.late ? " late" : ""}" style="left:${X(r.es)}px;top:${top}px"><i></i><b>${esc(a.n)}</b><small>${dayShort(r.es)}${a.due != null ? " · due " + dayShort(a.due) : ""}</small></div>`; }
      return `<div class="card${r.critical ? " crit" : ""}${recent === a.n ? " moved" : ""}${s.promise === true ? " promised" : s.promise === false ? " refused" : ""}" style="left:${X(r.es)}px;width:${Math.max(34, (r.ef - r.es + 1) * ppd)}px;top:${top}px" title="${esc(a.n)}: ${dayShort(r.es)} to ${dayShort(r.ef)}, ${r.d} working days, float ${r.float}"><b>${esc(a.n)}</b><small>${r.d}d · ${dayShort(r.es)}–${dayShort(r.ef)}${s.days != null && s.days !== a.d ? ` · was ${a.d}d` : ""}</small>${open ? `<span class="flag">${open} in the way</span>` : ""}</div>`; }).join("")}</div></div>`;
  }).join("");
  const far = acts.filter(a => a.m && a.due != null && a.due > d1), dues = acts.filter(a => a.m && a.due != null && a.due <= d1).map(a => `<div class="dueline" style="left:${170 + X(a.due)}px"><span>${esc(a.n)} due ${dayShort(a.due)}</span></div>`).join("") +
    (far.length ? `<div class="farline">${far.map(a => `${esc(a.n)} due ${dayShort(a.due)} →`).join("<br>")}</div>` : "");
  return `<div class="board"><div class="axis">${axis}</div>${lanes}${dues}</div>`;
}
function changedActs() { return Object.entries(H.acts).filter(([, s]) => s.days != null || s.needs || s.crewSize != null || (s.constraints || []).length || s.promise != null); }
function results(w) {
  const acts = H.packet.acts.filter(a => !a.m), promised = acts.filter(a => (H.acts[a.n] || {}).promise === true).length, cons = Object.entries(H.acts).flatMap(([n, s]) => (s.constraints || []).map(c => ({ n, ...c })));
  const aw = awards(H.packet, H, H.players);
  return `<div class="tiles"><div class="tile"><span>Finish</span><b>${dayShort(w.finish)}</b></div><div class="tile"><span>Promised</span><b>${Math.round(promised / Math.max(1, acts.length) * 100)}%</b><small>${promised} of ${acts.length}</small></div><div class="tile"><span>In the way</span><b>${cons.filter(c => !c.cleared).length}</b><small>constraints open</small></div><div class="tile"><span>Changed</span><b>${changedActs().length}</b><small>pieces of work</small></div></div>
    ${aw.length ? `<div class="awards">${aw.map(([t, who, why]) => `<div class="award"><span>${esc(t)}</span><b>${esc(who)}</b><small>${esc(why)}</small></div>`).join("")}</div>` : ""}
    ${cons.length ? `<h3>What's in the way</h3><table class="tbl"><thead><tr><th>Work</th><th>What</th><th>Kind</th><th>Who clears it</th><th>Raised by</th><th></th></tr></thead><tbody>${cons.map(c => `<tr><td>${esc(c.n)}</td><td>${esc(c.what)}</td><td>${esc(c.kind)}</td><td>${esc(c.owner)}</td><td>${esc(c.from)}</td><td>${c.cleared ? "cleared" : "open"}</td></tr>`).join("")}</tbody></table>` : ""}
    <div class="row" style="margin:12px 0 18px"><button class="btn" data-h="csv">The constraint log (CSV)</button><button class="btn" data-h="copy">Copy a summary</button><button class="btn" data-h="again">Pull again</button></div>`;
}
// the room's changes, as Xtrůd reads them (pide.planback, this site's storage)
function resultForXtrud() {
  const acts = {}; for (const [n, s] of changedActs()) { const o = H.packet.acts.find(a => a.n === n); if (!o) continue;
    acts[n] = { days: s.days ?? undefined, needs: s.needs, crewSize: s.crewSize, constraints: (s.constraints || []).map(c => ({ what: c.what, kind: c.kind, owner: c.owner, by: c.by, cleared: !!c.cleared })), promise: s.promise ?? undefined, why: s.why, by: s.promisedBy }; }
  return { doc: H.packet.doc, room: "Room " + H.code, when: new Date().toISOString().slice(0, 10), players: Object.keys(H.players).length, acts };
}
function sendBack() {
  const r = resultForXtrud(); if (!Object.keys(r.acts).length) { toast("Nothing changed yet: the plan is as Xtrůd sent it"); return; }
  store.set("pide.planback", r);
  if (H.packet.doc === "demo") { toast("This is the demo room: nothing to send back. Open a project in Xtrůd and choose Plan it together"); return; }
  if (window.opener && !window.opener.closed) { try { window.opener.focus(); } catch (e) {} toast("Sent: Xtrůd shows the changes before it writes them in"); }
  else location.href = "./#" + H.packet.doc;
}
function csv() { const rows = [["work", "what", "kind", "who clears it", "raised by", "status"]]; for (const [n, s] of Object.entries(H.acts)) for (const c of s.constraints || []) rows.push([n, c.what, c.kind, c.owner, c.from, c.cleared ? "cleared" : "open"]);
  const text = rows.map(r => r.map(v => /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : v).join(",")).join("\n") + "\n", a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/csv" })); a.download = `constraints-room-${H.code}.csv`; a.click(); }
function summaryText() { const w = work(); return [`${H.packet.title}: planned together in room ${H.code}, ${Object.keys(H.players).length} people.`, `Finish ${dayISO(w.finish)}.`, ...w.milestones.filter(m => m.due != null).map(m => `${m.n}: ${dayISO(m.at)}, due ${dayISO(m.due)}${m.late ? `, ${m.late} working days late` : ""}`), ...changedActs().map(([n, s]) => `- ${n}${s.days != null ? `: ${s.days} days` : ""}${s.promise === true ? ", promised" : s.promise === false ? `, not promised (${s.why || "no reason given"})` : ""}${(s.constraints || []).length ? `, ${s.constraints.length} in the way` : ""}`)].join("\n"); }
app.addEventListener("click", async e => {
  const b = e.target.closest("[data-h]"); if (!b || !H) return; const h = b.dataset.h;
  if (h === "next") nextRound(1); else if (h === "back") nextRound(-1); else if (h === "again") { H.round = "pull"; save(true); renderHost(); broadcast(); }
  else if (h === "timer") { H.timer = H.timer ? null : Date.now() + 180000; save(); renderHost(); broadcast(); }
  else if (h === "local") window.open(base() + "#room=" + H.code, "_blank", "width=420,height=860");
  else if (h === "invite") makeInvite();
  else if (h === "copyinv") { try { await navigator.clipboard.writeText(invite.link); toast("Invite copied: send it to a phone"); } catch (x) { prompt("Copy this:", invite.link); } }
  else if (h === "paste") pasteSheet(); else if (h === "scan") scanReply();
  else if (h === "send") sendBack(); else if (h === "csv") csv();
  else if (h === "copy") { try { await navigator.clipboard.writeText(summaryText()); toast("Summary copied"); } catch (x) { prompt("Copy this:", summaryText()); } }
});

// ---- phones anywhere: WebRTC, one invite at a time (a fresh one is made as each is used)
async function makeInvite() {
  if (inviting) return; inviting = true; renderHost();
  try {
    const slot = rid(), pc = new RTCPeerConnection({ iceServers: ICE }), dc = pc.createDataChannel("plan"), x = { pc, dc, pid: null };
    dc.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (er) { return; } x.pid = m.pid || x.pid; hostGot(m); };
    dc.onopen = () => { broadcast(); toast("A phone joined"); }; dc.onclose = () => rtc.delete(slot);
    await pc.setLocalDescription(await pc.createOffer()); await iceDone(pc);
    invite = { slot, link: base() + "#join=" + await pack({ c: H.code, s: slot, sdp: pc.localDescription.sdp }) }; rtc.set(slot, x);
  } catch (e) { toast("This browser can't make a direct connection: use Open a phone here"); }
  inviting = false; renderHost();
}
async function useReply(text) {
  if (!H) return; const m = /#reply=([\w-]+)/.exec(text), raw = m ? m[1] : text.trim(); let r; try { r = await unpack(raw); } catch (e) { toast("That isn't a reply from a phone"); return false; }
  if (r.c !== H.code) { toast("That reply is for another room"); return false; } const x = rtc.get(r.s); if (!x) { toast("That invite was already used"); return false; }
  try { await x.pc.setRemoteDescription({ type: "answer", sdp: r.sdp }); } catch (e) { toast("That reply couldn't be used: " + e.message); return false; }
  if (invite && invite.slot === r.s) { invite = null; makeInvite(); } return true;
}
function pasteSheet() { const s = document.createElement("div"); s.className = "sheet"; s.innerHTML = `<div class="in"><h3>Paste a phone's reply</h3><textarea placeholder="The reply link or code from the phone"></textarea><div class="row" style="margin-top:8px"><button class="btn main" data-x="use">Use it</button><button class="btn" data-x="close">Close</button></div></div>`; document.body.appendChild(s);
  s.onclick = async e => { const b = e.target.closest("[data-x]"); if (e.target === s || (b && b.dataset.x === "close")) s.remove(); if (b && b.dataset.x === "use" && await useReply(s.querySelector("textarea").value)) s.remove(); }; s.querySelector("textarea").focus(); }
// the reply as a QR code on the phone, read by this screen's camera (where the browser can read QR codes)
async function scanReply() {
  if (!("BarcodeDetector" in window)) { toast("This browser can't read QR codes: paste the reply instead"); pasteSheet(); return; }
  let stream; try { stream = await navigator.mediaDevices.getUserMedia({ video: true }); } catch (e) { toast("No camera: paste the reply instead"); pasteSheet(); return; }
  const s = document.createElement("div"); s.className = "sheet"; s.innerHTML = `<div class="in"><h3>Hold the phone's reply up to the camera</h3><video autoplay playsinline muted style="width:100%;border-radius:10px"></video><div class="row"><button class="btn" data-x="close">Close</button></div></div>`; document.body.appendChild(s);
  const v = s.querySelector("video"); v.srcObject = stream; const det = new BarcodeDetector({ formats: ["qr_code"] }); let on = true;
  const stop = () => { on = false; stream.getTracks().forEach(t => t.stop()); s.remove(); }; s.onclick = e => { if (e.target === s || e.target.closest("[data-x]")) stop(); };
  const tick = async () => { if (!on) return; try { const c = await det.detect(v); const t = c.find(x => /#reply=/.test(x.rawValue)); if (t && await useReply(t.rawValue)) return stop(); } catch (e) {} setTimeout(tick, 250); }; tick();
}

// ===================================================================== a phone
let me = { pid: null, name: "", state: null, send: null, open: {} };
function phoneId() { let id = sessionStorage.getItem("taskiap.pid"); if (!id) { id = rid(); sessionStorage.setItem("taskiap.pid", id); } return id; }
function startPhone(code) {
  me.pid = phoneId(); me.name = sessionStorage.getItem("taskiap.name") || ""; const ch = new BroadcastChannel("taskiap-plan-" + code);
  ch.onmessage = e => { const m = e.data; if (m && (m.to === "all" || m.to === me.pid)) phoneGot(m); };
  me.send = m => ch.postMessage({ ...m, pid: me.pid, to: "host" }); me.code = code;
  renderPhone(); if (me.name) me.send({ t: "hello", name: me.name });
  setTimeout(() => { if (!me.state && me.name) { app.querySelector("main").insertAdjacentHTML("beforeend", `<p class="muted">Waiting for room ${esc(code)}… it is open in another tab of this browser, isn't it?</p>`); } }, 1500);
}
async function startPhoneRTC(s) {
  me.pid = phoneId(); me.name = sessionStorage.getItem("taskiap.name") || "";
  app.innerHTML = `<div class="phone"><header><span class="who">TaskIAP<small>Joining…</small></span></header><main><p>Making your reply…</p></main></div>`;
  let o; try { o = await unpack(s); } catch (e) { app.querySelector("main").innerHTML = "<p>That invite link is broken. Ask for a new one.</p>"; return; }
  const pc = new RTCPeerConnection({ iceServers: ICE });
  pc.ondatachannel = e => { const dc = e.channel; dc.onmessage = x => { try { phoneGot(JSON.parse(x.data)); } catch (er) {} };
    dc.onopen = () => { me.send = m => dc.send(JSON.stringify({ ...m, pid: me.pid })); renderPhone(); if (me.name) me.send({ t: "hello", name: me.name }); };
    dc.onclose = () => { app.querySelector("main").insertAdjacentHTML("afterbegin", `<p class="verdict late">The room closed the connection.</p>`); }; };
  await pc.setRemoteDescription({ type: "offer", sdp: o.sdp }); await pc.setLocalDescription(await pc.createAnswer()); await iceDone(pc);
  const link = base() + "#reply=" + await pack({ c: o.c, s: o.s, sdp: pc.localDescription.sdp }); me.code = o.c;
  try { new BroadcastChannel("taskiap-replies").postMessage(link); } catch (e) {}
  app.querySelector("main").innerHTML = `<h2>Almost in</h2><p class="say">Show this to the big screen (it has a <b>Scan a reply</b> button), or send it to whoever is running room ${esc(o.c)}.</p>${qrSVG(link, { ecl: "L", px: 3 })}<div class="row" style="margin-top:10px"><button class="btn main" id="rShare">Send the reply</button><button class="btn" id="rCopy">Copy</button></div>`;
  $(".phone .qr").style.cssText = "width:100%;height:auto;border-radius:10px";
  $("#rShare").onclick = async () => { try { await navigator.share({ text: "My reply for the planning room:", url: link }); } catch (e) { try { await navigator.clipboard.writeText(link); toast("Copied"); } catch (x) { prompt("Copy this:", link); } } };
  $("#rCopy").onclick = async () => { try { await navigator.clipboard.writeText(link); toast("Copied"); } catch (x) { prompt("Copy this:", link); } };
}
function carryReply(s) { try { new BroadcastChannel("taskiap-replies").postMessage(base() + "#reply=" + s); } catch (e) {} app.innerHTML = `<div class="landing"><h1>Reply sent</h1><p>It went to the planning room open in this browser. You can close this tab.</p></div>`; }
function phoneGot(m) {
  if (m.t === "state") { me.state = m.s; renderPhone(); }
  else if (m.t === "nope") toast(m.text);
  else if (m.t === "who" && me.name) me.send({ t: "hello", name: me.name });
}
const mineOf = (S, crew) => S.packet.acts.filter(a => crewOf(a) === crew);
// what a piece of work may wait for: anything but itself and what already waits on it (no loops)
function canWaitFor(S, n) { const after = new Map(); for (const a of S.packet.acts) { const s = S.acts[a.n] || {}; for (const p of (s.needs || a.l.map(x => x[0]))) { if (!after.has(p)) after.set(p, []); after.get(p).push(a.n); } }
  const banned = new Set([n]), stack = [n]; while (stack.length) for (const x of after.get(stack.pop()) || []) if (!banned.has(x)) { banned.add(x); stack.push(x); } return [...S.packet.acts.map(a => a.n), ...S.packet.gates.map(g => g.n)].filter(x => !banned.has(x)); }
function renderPhone() {
  const S = me.state, P = S && S.players[me.pid], round = S ? S.round : "lobby", keep = document.activeElement && document.activeElement.id, scroll = scrollY;
  const typed = {}; for (const el of app.querySelectorAll("input[type=text][id]")) typed[el.id] = [el.value, el.selectionStart];   // what is half typed survives the room's updates
  let body = "";
  if (me.name && !P && me.joining) body = `<h2>Joining…</h2><p class="say">Waiting for room ${esc(me.code || "")} to answer.</p>`;
  else if (!me.name || !P) body = `<h2>Your name</h2><p class="say">So the big screen knows who's who.</p><input type="text" id="pName" maxlength="24" value="${esc(me.name || store.get("taskiap.name", ""))}" placeholder="Sam" autocomplete="nickname"><p></p><button class="btn main big" id="pGo" style="width:100%">Join room ${esc(me.code || "")}</button>`;
  else if (!P.crew || round === "lobby") {
    const crews = [...new Set(S.packet.acts.map(crewOf))], count = c => Object.values(S.players).filter(x => x.crew === c).length;
    body = `<h2>Your trade</h2><p class="say">You'll plan the work that's yours. Two people can share a trade.</p><div class="pick">${[...crews, WATCH].map(c => `<button data-crew="${esc(c)}" class="${P.crew === c ? "on" : ""}">${esc(c)}<small>${c === WATCH ? "see it all, change nothing" : mineOf(S, c).filter(a => !a.m).length + " pieces of work"}${count(c) ? " · " + count(c) + " here" : ""}</small></button>`).join("")}</div>${P.crew ? `<p class="say" style="margin-top:12px">You're in. The big screen starts the pull when everyone's ready.</p>` : ""}`;
  } else if (round === "done") {
    const aw = awards(S.packet, S, S.players);
    body = `<h2>That's the plan</h2><p class="say">${S.cpm.finish ? "Finish " + dayShort(S.cpm.finish) + ". " : ""}Thanks, ${esc(P.name)}.</p>${aw.map(([t, who, why]) => `<div class="act"><div class="meta">${esc(t)}</div><h3>${esc(who)}</h3><div class="meta">${esc(why)}</div></div>`).join("")}`;
  } else if (P.crew === WATCH) body = `<h2>Watching</h2><p class="say">React from here: the big screen shows it.</p>`;
  else {
    const mine = mineOf(S, P.crew), rows = S.cpm.rows || {}, order = mine.slice().sort((a, b) => ((rows[b.n] || {}).ef || 0) - ((rows[a.n] || {}).ef || 0));
    body = `<h2>${round === "pull" ? "Pull it back" : round === "plan" ? "Your dates" : "Your promises"}</h2><p class="say">${round === "pull" ? "Latest first: what each takes, what it waits for, what's in the way." : round === "plan" ? "Red holds the finish. Fewer days means more people." : "A promise is a commitment the crew will keep."}</p>` +
      order.map(a => actCard(S, a, rows[a.n] || {}, round)).join("") || `<p class="muted">No work for this trade.</p>`;
  }
  const ready = P && P.ready;
  app.innerHTML = `<div class="phone" style="--me:${P ? P.colour : "#257de0"}"><header>${P ? `<span class="dot" style="background:${P.colour}">${esc(initials(P.name))}</span>` : ""}<span class="who">${esc(P ? P.name : "TaskIAP")}<small>${esc(P && P.crew || (S ? S.title : "Planning room"))}</small></span><span class="rnd">${esc((ROUNDS.find(r => r[0] === round) || ROUNDS[0])[1])}</span></header><main>${body}</main>
    ${P ? `<div class="dock"><span class="reacts">${REACTS.map(r => `<button data-react="${r}" aria-label="React ${r}">${r}</button>`).join("")}</span>${round !== "lobby" && round !== "done" && P.crew !== WATCH ? `<button class="btn ${ready ? "" : "main"} ready" data-p="ready">${ready ? "Not ready" : "I'm ready"}</button>` : ""}</div>` : ""}</div>`;
  for (const [id, [v, at]] of Object.entries(typed)) { const el = document.getElementById(id); if (el) { el.value = v; if (id === keep) { el.focus(); try { el.setSelectionRange(at, at); } catch (e) {} } } }
  if (keep && document.getElementById(keep) && !typed[keep]) document.getElementById(keep).focus(); scrollTo(0, scroll);
}
function actCard(S, a, r, round) {
  const s = S.acts[a.n] || {}, days = s.days ?? a.d, needs = s.needs || a.l.map(x => x[0]), open = me.open[a.n], cons = s.constraints || [];
  const dates = r.es ? `${dayShort(r.es)} to ${dayShort(r.ef)}${r.float > 0 ? ` · ${r.float} days to spare` : " · holds the finish"}` : "";
  let h = `<div class="act${r.critical ? " crit" : ""}"><h3>${esc(a.n)}</h3><div class="meta">${esc(a.a)}${a.m ? " · milestone" : ""} · ${dates}</div>`;
  if (round === "pull") {
    if (!a.m) h += `<div class="step"><button data-p="days" data-a="${esc(a.n)}" data-v="${days - 1}" aria-label="One day less">−</button><b>${days}d</b><button data-p="days" data-a="${esc(a.n)}" data-v="${days + 1}" aria-label="One day more">+</button><small>${a.f != null ? `fastest ${a.f}, slowest ${a.s}` : "working days"}</small></div>`;
    h += `<div class="meta">Waits for</div><div class="chips">${needs.map(n => `<button class="chip on" data-p="unneed" data-a="${esc(a.n)}" data-n="${esc(n)}">${esc(n)} ✕</button>`).join("") || `<span class="muted">nothing</span>`}<button class="chip" data-p="open" data-a="${esc(a.n)}" data-w="needs">+ add</button></div>`;
    if (open === "needs") h += `<div class="chips">${canWaitFor(S, a.n).filter(n => !needs.includes(n)).map(n => `<button class="chip" data-p="need" data-a="${esc(a.n)}" data-n="${esc(n)}">${esc(n)}</button>`).join("")}</div>`;
    h += `<div class="meta">In the way</div><div class="chips">${cons.map(c => `<button class="chip warn${c.cleared ? "" : " on"}" data-p="clear" data-a="${esc(a.n)}" data-id="${c.id}" title="Tap when it's cleared">${esc(c.kind ? c.kind + ": " : "")}${esc(c.what)}${c.cleared ? " (cleared)" : ""}</button>`).join("")}<button class="chip" data-p="open" data-a="${esc(a.n)}" data-w="block">+ something in the way</button></div>`;
    if (open && open.startsWith("block")) { const kind = open.split(":")[1] || "";
      h += `<div class="chips">${KINDS.map(k => `<button class="chip${k === kind ? " on" : ""}" data-p="open" data-a="${esc(a.n)}" data-w="block:${k}">${k}</button>`).join("")}</div>${kind ? `<input type="text" id="cWhat-${esc(a.n)}" placeholder="What exactly? e.g. stamped shop drawings" maxlength="120"><div class="chips">${[...new Set(S.packet.acts.map(crewOf))].map(c => `<button class="chip" data-p="block" data-a="${esc(a.n)}" data-k="${esc(kind)}" data-o="${esc(c)}">${esc(c)} clears it</button>`).join("")}</div>` : ""}`; }
  } else if (round === "plan" && !a.m) {
    const k0 = a.k || 1, d0 = a.d; const people = n => Math.max(1, Math.ceil(k0 * d0 / Math.max(1, n)));
    h += `<div class="step"><button data-p="cut" data-a="${esc(a.n)}" data-v="${days - 1}" aria-label="One day less">−</button><b>${days}d</b><button data-p="cut" data-a="${esc(a.n)}" data-v="${days + 1}" aria-label="One day more">+</button><small>${s.crewSize ?? k0} people${days < d0 ? ` (was ${k0})` : ""}</small></div>${r.critical ? `<div class="meta">This holds the finish: every day off it comes off the end.</div>` : ""}`;
  } else if (round === "promise" && !a.m) {
    h += `<div class="prom"><button class="yes${s.promise === true ? " on" : ""}" data-p="yes" data-a="${esc(a.n)}">I promise</button><button class="no${s.promise === false ? " on" : ""}" data-p="no" data-a="${esc(a.n)}">Not yet</button></div>`;
    if (s.promise === false) h += `<div class="chips">${[...cons.filter(c => !c.cleared).map(c => c.what), "Crew not confirmed", "Materials not here", "The work before it"].map(w => `<button class="chip${s.why === w ? " on" : ""}" data-p="why" data-a="${esc(a.n)}" data-n="${esc(w)}">${esc(w)}</button>`).join("")}</div>`;
  }
  return h + "</div>";
}
app.addEventListener("click", e => {
  if (H) return; const b = e.target.closest("[data-p],[data-crew],[data-react],#pGo"); if (!b) return; const S = me.state, a = b.dataset.a;
  if (b.id === "pGo") { const n = ($("#pName").value || "").trim(); if (!n) return $("#pName").focus(); me.name = n; store.set("taskiap.name", n); sessionStorage.setItem("taskiap.name", n); me.joining = true; me.send({ t: "hello", name: n }); setTimeout(() => { renderPhone(); }, 0); setTimeout(() => { if (me.joining && !(me.state && me.state.players[me.pid])) { me.joining = false; renderPhone(); toast("The room didn't answer: is it still open?"); } }, 4000); return; }
  if (b.dataset.crew) return me.send({ t: "pick", crew: b.dataset.crew });
  if (b.dataset.react) { me.send({ t: "react", emoji: b.dataset.react }); b.animate([{ transform: "scale(1.5)" }, { transform: "scale(1)" }], 300); return; }
  const p = b.dataset.p, s = S && (S.acts[a] || {}), act = S && S.packet.acts.find(x => x.n === a), needs = act && (s.needs || act.l.map(x => x[0]));
  if (p === "ready") me.send({ t: "ready", on: !(S.players[me.pid] || {}).ready });
  else if (p === "days") me.send({ t: "set", act: a, days: Math.max(1, +b.dataset.v) });
  else if (p === "cut") { const d = Math.max(1, +b.dataset.v); me.send({ t: "set", act: a, days: d, crewSize: Math.max(1, Math.ceil((act.k || 1) * act.d / d)) }); }
  else if (p === "need") { me.send({ t: "set", act: a, needs: [...needs, b.dataset.n] }); me.open[a] = null; }
  else if (p === "unneed") me.send({ t: "set", act: a, needs: needs.filter(n => n !== b.dataset.n) });
  else if (p === "open") { me.open[a] = me.open[a] === b.dataset.w ? null : b.dataset.w; renderPhone(); }
  else if (p === "block") { const what = (document.getElementById("cWhat-" + a) || {}).value || ""; if (!what.trim()) { toast("Say what's in the way first"); return; } me.send({ t: "constraint", act: a, kind: b.dataset.k, owner: b.dataset.o, what: what.trim() }); me.open[a] = null; }
  else if (p === "clear") me.send({ t: "clear", act: a, id: b.dataset.id });
  else if (p === "yes") me.send({ t: "promise", act: a, yes: s.promise === true ? null : true });
  else if (p === "no") me.send({ t: "promise", act: a, yes: s.promise === false ? null : false });
  else if (p === "why") me.send({ t: "promise", act: a, yes: false, why: b.dataset.n });
});
app.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.id === "pName") $("#pGo").click(); });

// ===================================================================== no room yet
function landing(note = "") {
  const last = Object.keys(localStorage).filter(k => k.startsWith("taskiap.room.")).map(k => store.get(k)).filter(Boolean).sort((a, b) => b.made - a.made).slice(0, 4);
  app.innerHTML = `<div class="landing"><h1>Task<b>IAP</b> Planning Room</h1>${note ? `<p class="verdict late">${note}</p>` : ""}<p>Pull planning together. The schedule goes on the big screen; everyone plans their own trade's work on their phone: how long it takes, what it waits for, what's in the way, and a promise. The critical path lights up as they go. When you're done, the changes go back into the model in Xtrůd.</p>
    <p class="row"><a class="btn main big" href="./#quickstart" style="text-decoration:none">Start a project in Xtrůd</a><button class="btn big" id="lDemo">Try the demo room</button></p>
    <p class="muted">In Xtrůd, any model with a schedule has <b>Plan it together</b> (Ctrl+K), and QuickStart ends with it.</p>
    ${last.length ? `<h3>Rooms in this browser</h3>${last.map(r => `<p><a href="#host=${r.code}">${esc(r.packet.title)}</a> <span class="muted">room ${r.code} · ${Object.keys(r.players).length} people · ${new Date(r.made).toLocaleDateString("en-CA")}</span></p>`).join("")}` : ""}</div>`;
  $("#lDemo").onclick = () => startHost(DEMO);
}
async function route() {
  const h = new URLSearchParams(location.hash.slice(1));
  try {
    if (h.has("p")) startHost(await unpack(h.get("p")));
    else if (h.has("host")) resumeHost(h.get("host"));
    else if (h.has("room")) startPhone(h.get("room").toUpperCase());
    else if (h.has("join")) await startPhoneRTC(h.get("join"));
    else if (h.has("reply")) carryReply(h.get("reply"));
    else if (h.has("demo")) startHost(DEMO);
    else landing();
  } catch (e) { landing("That link didn't open a room: " + esc(e.message)); }
}
addEventListener("hashchange", () => { if (!H && !me.state) route(); });
route();
window.TASKIAP = { get host() { return H; }, get phone() { return me; }, work, nextRound, useReply, makeInvite, resultForXtrud, sendBack, startHost };
