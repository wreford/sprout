// TaskIAP planning room: pull planning together, Jackbox style. The big screen (the host) shows the plan as everyone
// changes it; each trade plays on its own phone. Rounds: Look back (when the project was planned here before: were
// last time's promises kept?), Join (a name and a trade), Pull (from the milestone back: how long, what it waits
// for, what is in the way), Plan (the critical path lights up; whoever holds the finish can buy days with people),
// Promise (each says yes, or not yet and why), Results (the plan, the awards, the constraint log, the replay, and the
// changes sent back to Xtrůd).
// No server. Phones on this computer join through a BroadcastChannel; phones anywhere join over WebRTC, the invite as
// a QR code on the big screen and the reply shown back to its camera, or sent as a link. The host keeps the room in
// this browser's storage, so a refresh does not lose it.
import { pack, unpack, cpm, calendar, sessionActs, dayShort, dayISO, awards, chances, bestBuy, crewLoad } from "./plan-core.js";
import { qrSVG } from "./qr.js";

const DEMO = {"v":1,"title":"Demo: a warehouse","doc":"demo","made":"2026-11-30","start":20909,"week":5,"holidays":[21000,21032,21067,21102],"acts":[{"n":"excavate","a":"Area A","d":8,"f":6,"s":12,"c":"concrete crew","k":6,"l":[["permit-ok","FS",0]],"m":false,"due":null,"es":20910,"ef":20921,"nb":null,"done":false},{"n":"slab-pour","a":"Area A","d":10,"f":8,"s":14,"c":"concrete crew","k":8,"l":[["excavate","FS",0]],"m":false,"due":null,"es":20922,"ef":20935,"nb":null,"done":false},{"n":"cure","a":"Area A","d":7,"f":null,"s":null,"c":"","k":1,"l":[["slab-pour","FS",0]],"m":false,"due":null,"es":20936,"ef":20944,"nb":null,"done":false},{"n":"erect-steel","a":"Area A","d":15,"f":12,"s":22,"c":"ironworkers","k":6,"l":[["cure","FS",0],["steel-delivered","FS",0]],"m":false,"due":null,"es":20949,"ef":20969,"nb":null,"done":false},{"n":"rafters-up","a":"Area A","d":8,"f":7,"s":12,"c":"ironworkers","k":4,"l":[["erect-steel","SS",5]],"m":false,"due":null,"es":20956,"ef":20965,"nb":null,"done":false},{"n":"walls-on","a":"Area B","d":12,"f":10,"s":16,"c":"cladders","k":6,"l":[["rafters-up","FS",0]],"m":false,"due":null,"es":20966,"ef":20983,"nb":null,"done":false},{"n":"roof-on","a":"Area B","d":10,"f":8,"s":15,"c":"cladders","k":4,"l":[["rafters-up","FS",0]],"m":false,"due":null,"es":20966,"ef":20979,"nb":null,"done":false},{"n":"doors-in","a":"Area B","d":4,"f":null,"s":null,"c":"cladders","k":2,"l":[["walls-on","FS",0]],"m":false,"due":null,"es":20984,"ef":20987,"nb":null,"done":false},{"n":"dried-in","a":"Area B","d":0,"f":null,"s":null,"c":"","k":1,"l":[["roof-on","FS",0],["walls-on","FS",0]],"m":true,"due":21091,"es":20984,"ef":20984,"nb":null,"done":false},{"n":"handover","a":"Area B","d":0,"f":null,"s":null,"c":"","k":1,"l":[["doors-in","FS",0],["dried-in","FS",0]],"m":true,"due":21120,"es":20990,"ef":20990,"nb":null,"done":false}],"gates":[{"n":"permit-ok","what":"building permit","by":20909,"passed":true,"kind":"permit"},{"n":"steel-delivered","what":"structural steel on site","by":20948,"passed":false,"kind":"procurement"}],"code":null,"crews":{"concrete crew":{"rate":92,"limit":8},"ironworkers":{"rate":110,"limit":6},"cladders":{"rate":88,"limit":6}}};
const $ = s => document.querySelector(s), app = $("#app");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const COLOURS = ["#257de0", "#f47230", "#00b894", "#c98500", "#ee7fac", "#008a17", "#6a4ce2", "#ec4647"];
const ROUNDS = [["lookback", "Look back"], ["lobby", "Join"], ["pull", "Pull"], ["plan", "Plan"], ["promise", "Promise"], ["done", "Results"]];
const GC = "General contractor", WATCH = "Just watching";
const KINDS = ["Drawings", "Materials", "Permit", "Equipment", "Labour", "Weather", "Access", "Inspection", "Information"];
const REACTS = ["👍", "😬", "🔥", "⏰", "🧱", "🎉"];
const ICE = [{ urls: "stun:stun.l.google.com:19302" }];
const SAY = {
  lookback: "Last time this project was planned, people made promises. Were they kept? Each trade says, and why not if not.",
  lobby: "Scan the code with your phone, or open a phone on this computer. Pick your name and your trade.",
  pull: "Start from the milestone and pull back. On your phone: how many days each piece of your work takes, what it waits for, and anything in the way.",
  plan: "Red is the critical path: it holds the finish. If it's yours, can you do it in fewer days with more people? The star marks the best place to buy a day.",
  promise: "Each of you, for each piece of work: a promise, or not yet and why. Only promise what you can keep.",
  done: "The plan as the room made it. Send it back to Xtrůd, or keep going.",
};
const rid = () => Math.random().toString(36).slice(2, 10);
// where phones are sent: this page, or (when it is opened from a file, which a phone cannot reach) the room on taskiap.com
const here = () => location.href.split("#")[0], base = () => location.protocol === "file:" ? "https://taskiap.com/parametricIDE/plan.html" : here();
const initials = n => String(n || "?").trim().split(/\s+/).map(w => w[0]).join("").slice(0, 2).toUpperCase();
const money = v => v == null ? "" : "$" + Math.round(v).toLocaleString("en-CA");
function iceDone(pc, ms = 3000) { return new Promise(ok => { if (pc.iceGatheringState === "complete") return ok(); const t = setTimeout(ok, ms); pc.addEventListener("icegatheringstatechange", () => { if (pc.iceGatheringState === "complete") { clearTimeout(t); ok(); } }); }); }
let toastT; function toast(t) { let el = $("#toast"); if (!el) { el = document.createElement("div"); el.id = "toast"; document.body.appendChild(el); } el.textContent = t; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => el.hidden = true, 3200); }
const prefs = Object.assign({ dark: false, sound: false, voice: false, group: "trade", zoom: 1, ahead: false, view: "time" }, store.get("taskiap.prefs", {}));
const savePrefs = () => store.set("taskiap.prefs", prefs);
// a chime: two soft notes (a round starts), or three low ones (the clock ran out)
let audio; function chime(low) { if (!prefs.sound) return; try { audio = audio || new AudioContext(); const t = audio.currentTime; (low ? [330, 262, 196] : [523, 784]).forEach((f, i) => { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = f; o.type = "sine"; g.gain.setValueAtTime(0.0001, t + i * 0.16); g.gain.exponentialRampToValueAtTime(0.25, t + i * 0.16 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.16 + 0.5); o.connect(g).connect(audio.destination); o.start(t + i * 0.16); o.stop(t + i * 0.16 + 0.55); }); } catch (e) {} }
function announce(text) { if (!prefs.voice || !("speechSynthesis" in window)) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = "en-CA"; u.rate = 1.02; speechSynthesis.speak(u); } catch (e) {} }
function confetti() { const n = 120, box = document.createElement("div"); box.className = "confetti"; for (let i = 0; i < n; i++) { const p = document.createElement("i"); p.style.left = Math.random() * 100 + "vw"; p.style.background = COLOURS[i % COLOURS.length]; p.style.animationDelay = Math.random() * 0.6 + "s"; p.style.transform = `rotate(${Math.random() * 360}deg)`; box.appendChild(p); } document.body.appendChild(box); setTimeout(() => box.remove(), 3600); }

// ===================================================================== the host
let H = null, bc = null, replies = null, invite = null, inviting = false, find = "", replay = null, mc = null, mcKey = "";
const rtc = new Map();
const newCode = () => Array.from({ length: 4 }, () => "BCDFGHJKLMNPQRSTVWXZ"[Math.floor(Math.random() * 20)]).join("");
const crewOf = a => a.c || GC;
function startHost(packet) {
  const code = newCode(), past = packet.doc ? store.get("taskiap.promises." + packet.doc, null) : null;
  H = { code, packet, round: past && past.list.length ? "lookback" : "lobby", players: {}, acts: {}, timer: null, log: [], undo: [], history: [], made: Date.now(), lookback: past ? { from: past.when, list: past.list, answers: {} } : null, poll: null, wasLate: null };
  save(true); history.replaceState(null, "", "#host=" + code); hostBoot(); announce(SAY[H.round]);
}
function resumeHost(code) { H = store.get("taskiap.room." + code, null); if (!H) return landing(`Room ${esc(code)} isn't in this browser any more.`); H.undo = H.undo || []; H.history = H.history || []; hostBoot(); }
let saveT; function save(now) { clearTimeout(saveT); const go = () => store.set("taskiap.room." + H.code, H); if (now) go(); else saveT = setTimeout(go, 150); }
function hostBoot() {
  document.title = `${H.packet.title} · TaskIAP Planning Room ${H.code}`; document.body.classList.toggle("dark", prefs.dark);
  bc = new BroadcastChannel("taskiap-plan-" + H.code);
  bc.onmessage = e => { const m = e.data; if (m && m.to === "host") hostGot(m); };
  replies = new BroadcastChannel("taskiap-replies"); replies.onmessage = e => useReply(String(e.data || ""));
  renderHost(); broadcast(); addEventListener("resize", () => renderHost());
  let rang = false;
  setInterval(() => { if (!H.timer) { rang = false; return; } const el = $(".timer"); const s = Math.max(0, Math.round((H.timer - Date.now()) / 1000)); if (el) { el.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; el.classList.toggle("low", s <= 30); } if (s === 0 && !rang) { rang = true; chime(true); announce("Time's up."); } }, 500);
}
// the plan as it stands: the packet with what the room changed laid over it, worked out
const actsNow = () => sessionActs(H.packet, replay ? { acts: replay.acts } : H);
const calNow = () => calendar(H.packet.week, H.packet.holidays);
function work() { try { return cpm(actsNow(), H.packet.gates, H.packet.start, calNow()); } catch (e) { return { error: e.message }; } }
// whoever holds the finish now: the trades with critical work
function holders(w) { if (!w.rows) return []; return [...new Set(H.packet.acts.filter(a => !a.m && w.rows.get(a.n) && w.rows.get(a.n).critical).map(crewOf))]; }
// the schedule a phone needs, sent once (and again only when it changes, as when a due date moves)
const phonePacket = () => { const p = H.packet; return { acts: p.acts.map(a => ({ n: a.n, a: a.a, d: a.d, f: a.f, s: a.s, c: a.c, k: a.k, l: a.l, m: a.m, due: a.due, i: a.i, o: a.o })), gates: p.gates, start: p.start, week: p.week, holidays: p.holidays }; };
function publicState() {
  const w = work(), rows = {}; if (w.rows) for (const [n, r] of w.rows) rows[n] = [r.es, r.ef, r.float, r.critical ? 1 : 0, r.d];   // compact: the phones unpack it
  const p = H.packet;
  return { code: H.code, title: p.title, round: H.round, players: H.players, acts: H.acts, timer: H.timer, poll: H.poll ? { q: H.poll.q, open: H.poll.open, yes: Object.values(H.poll.votes).filter(v => v).length, no: Object.values(H.poll.votes).filter(v => !v).length, mine: H.poll.votes } : null,
    lookback: H.lookback ? { from: H.lookback.from, list: H.lookback.list, answers: H.lookback.answers } : null, holders: holders(w), crews: p.crews || {},
    pv: H.pv || 0,
    cpm: w.rows ? { rows, finish: w.finish, milestones: w.milestones, late: w.late } : { error: w.error } };
}
let bT; function broadcast() { clearTimeout(bT); bT = setTimeout(() => { const s = publicState(); bc && bc.postMessage({ to: "all", t: "state", s }); for (const x of rtc.values()) if (x.dc && x.dc.readyState === "open") x.dc.send(JSON.stringify({ t: "state", s })); live(); }, 40); }
// Xtrůd sees the room's changes as they happen (this site's storage), not only at the end
let liveT; function live() { clearTimeout(liveT); liveT = setTimeout(() => { if (H.packet.doc && H.packet.doc !== "demo") store.set("pide.planlive", { ...resultForXtrud(), live: true, round: H.round }); }, 400); }
function sendTo(pid, m) { bc && bc.postMessage({ ...m, to: pid }); for (const x of rtc.values()) if (x.pid === pid && x.dc && x.dc.readyState === "open") x.dc.send(JSON.stringify(m)); }
// what a phone asks for. The host checks it (a loop in the links is refused) and everyone sees the result
function hostGot(m) {
  const pid = m.pid; if (!pid || replay) return; const P = H.players, act = m.act && H.packet.acts.find(a => a.n === m.act);
  if (m.t === "packet?") { sendTo(pid, { t: "packet", pv: H.pv || 0, packet: phonePacket() }); return; }
  if (m.t === "hello") { sendTo(pid, { t: "packet", pv: H.pv || 0, packet: phonePacket() }); if (!P[pid]) P[pid] = { name: m.name || "Someone", colour: COLOURS[Object.keys(P).length % COLOURS.length], crew: null, ready: false }; else if (m.name) P[pid].name = m.name; }
  else if (!P[pid]) return sendTo(pid, { t: "who" });
  else if (m.t === "pick") { P[pid].crew = m.crew || null; P[pid].ready = false; }
  else if (m.t === "ready") P[pid].ready = !!m.on;
  else if (m.t === "react") { spark(m.emoji, P[pid]); return; }
  else if (m.t === "vote") { if (H.poll && H.poll.open) H.poll.votes[pid] = !!m.yes; }
  else if (m.t === "kept" && H.lookback) { H.lookback.answers[m.act] = { kept: !!m.kept, why: m.why || "", by: P[pid].name }; }
  else if (act) {
    const a = H.acts[act.n] = H.acts[act.n] || {}, was = JSON.stringify(a), before = JSON.stringify(H.acts);
    if (m.t === "set") {
      if (m.days != null) a.days = Math.max(act.m ? 0 : 1, Math.min(999, Math.round(+m.days)));
      if (m.crewSize != null) a.crewSize = Math.max(1, Math.min(200, Math.round(+m.crewSize)));
      if (m.overlap) { a.overlap = { ...(a.overlap || {}) }; for (const [k, v] of Object.entries(m.overlap)) { if (v == null) delete a.overlap[k]; else a.overlap[k] = Math.max(0, Math.round(+v)); } }
      if (m.needs) a.needs = m.needs.filter(n => n !== act.n);
      if (m.needs || m.overlap) { const w = work(); if (w.error) { H.acts[act.n] = JSON.parse(was); sendTo(pid, { t: "nope", text: "That would make a loop: " + w.error }); return; } }
      a.by = pid; H.moved = { n: act.n, at: Date.now() };
    } else if (m.t === "constraint") { (a.constraints = a.constraints || []).push({ id: rid(), what: String(m.what || "").slice(0, 120), kind: m.kind || "", owner: m.owner || "", by: m.by ?? null, from: P[pid].name }); a.by = a.by || pid; }
    else if (m.t === "clear") { const c = (a.constraints || []).find(x => x.id === m.id); if (c) { c.cleared = !c.cleared; c.clearedBy = P[pid].name; } }
    else if (m.t === "promise") { a.promise = m.yes === null ? null : !!m.yes; a.why = m.why || ""; a.promisedBy = P[pid].name; }
    H.undo.push(before); if (H.undo.length > 60) H.undo.shift();
    H.log.push([Date.now(), P[pid].name, m.t, act.n, describe(m)]); H.history.push([Date.now(), JSON.stringify(H.acts)]); if (H.history.length > 400) H.history.shift();
  }
  save(); renderHost(); broadcast();
}
const describe = m => m.t === "set" ? [m.days != null ? `${m.days} days` : "", m.crewSize != null ? `${m.crewSize} people` : "", m.needs ? `waits for ${m.needs.join(", ") || "nothing"}` : "", m.overlap ? `overlap ${Object.entries(m.overlap).map(([k, v]) => v == null ? `none with ${k}` : `${v} days into ${k}`).join(", ")}` : ""].filter(Boolean).join(", ")
  : m.t === "constraint" ? `${m.kind}: ${m.what}` : m.t === "promise" ? (m.yes === true ? "promised" : m.yes === false ? `not yet${m.why ? ": " + m.why : ""}` : "took back an answer") : m.t === "clear" ? "cleared a constraint" : m.t;
function nextRound(step = 1) {
  const order = ROUNDS.map(r => r[0]).filter(r => r !== "lookback" || H.lookback), i = order.indexOf(H.round), j = Math.max(0, Math.min(order.length - 1, i + step));
  if (H.round === "lookback" && H.lookback) recordPPC();
  H.round = order[j]; for (const p of Object.values(H.players)) p.ready = false; H.timer = null; save(true); renderHost(); broadcast(); chime(); announce(SAY[H.round]);
  if (H.round === "done") rememberPromises();
}
function undo() { if (!H.undo.length) { toast("Nothing to undo"); return; } H.acts = JSON.parse(H.undo.pop()); H.log.push([Date.now(), "the host", "undo", "", "took back the last change"]); save(); renderHost(); broadcast(); }
// Last Planner: this session's promises are kept for the next one, which starts by asking whether they were kept
function rememberPromises() { if (!H.packet.doc || H.packet.doc === "demo") return; const list = Object.entries(H.acts).filter(([, s]) => s.promise === true).map(([n, s]) => ({ n, by: s.promisedBy || "" })); store.set("taskiap.promises." + H.packet.doc, { when: new Date().toISOString().slice(0, 10), room: H.code, list }); }
function recordReliability() { const lb = H.lookback, key = "taskiap.reliability." + H.packet.doc, rec = store.get(key, {}); if (H.lookback.counted) return; for (const x of lb.list) { const a = lb.answers[x.n]; if (!a || !x.by) continue; const r = rec[x.by] || [0, 0]; r[1]++; if (a.kept) r[0]++; rec[x.by] = r; } store.set(key, rec); H.lookback.counted = true; }
function recordPPC() { recordReliability(); const lb = H.lookback, n = lb.list.length, kept = lb.list.filter(x => (lb.answers[x.n] || {}).kept).length; if (!n) return; const key = "taskiap.ppc." + H.packet.doc, hist = store.get(key, []); if (!hist.some(h => h.room === H.code)) { hist.push({ when: new Date().toISOString().slice(0, 10), room: H.code, ppc: kept / n, kept, n, reasons: lb.list.filter(x => lb.answers[x.n] && !lb.answers[x.n].kept).map(x => lb.answers[x.n].why || "no reason given") }); store.set(key, hist.slice(-12)); } }
// a reaction floats up the big screen from its player's lane
function spark(emoji, p) {
  if (!REACTS.includes(emoji)) return; const st = $(".stage"); if (!st) return;
  const lane = p && p.crew ? [...document.querySelectorAll(".lane")].find(l => l.dataset.crew === p.crew) : null, r = (lane || st).getBoundingClientRect(), s = st.getBoundingClientRect();
  const el = document.createElement("div"); el.className = "react"; el.textContent = emoji; el.style.left = (r.left - s.left + 60 + Math.random() * Math.max(60, r.width - 160)) + "px"; el.style.top = (r.top - s.top + st.scrollTop + 10) + "px";
  st.appendChild(el); setTimeout(() => el.remove(), 2700);
}

// ---- drawing the big screen
function verdictOf(w) {
  if (!w.rows) return ""; const ms = w.milestones.filter(m => m.due != null), late = ms.filter(m => m.late > 0), ch = mc && mc.made;
  const chance = n => ch && ch[n] != null ? ` · ${Math.round(ch[n] * 100)}% chance` : "";
  return late.length ? `<span class="verdict late">${esc(late[0].n)} ${late[0].late} working day${late[0].late === 1 ? "" : "s"} late${chance(late[0].n)}</span>`
    : ms.length ? `<span class="verdict ok">On time: ${esc(ms[ms.length - 1].n)} ${dayShort(ms[ms.length - 1].at)}, due ${dayShort(ms[ms.length - 1].due)}${chance(ms[ms.length - 1].n)}</span>` : `<span class="verdict">Finish ${dayShort(w.finish)}</span>`;
}
// the chances, worked out a moment after each change (a few hundred runs), and shown when ready
function scheduleChances(w) {
  if (!w.rows) return; const key = JSON.stringify(H.acts); if (key === mcKey) return; mcKey = key;
  setTimeout(() => { if (mcKey !== key || !H) return; try { mc = chances(actsNow(), H.packet.gates, H.packet.start, calNow(), H.packet.acts.length > 150 ? 120 : 400); } catch (e) { mc = null; } const el = $(".verdict"); if (el) { const v = document.createElement("div"); v.innerHTML = verdictOf(work()); el.replaceWith(v.firstChild); } }, 250);
}
let drawPending = 0;
function renderHost() { if (!H || drawPending) return; drawPending = requestAnimationFrame(() => { drawPending = 0; drawHost(); }); }
function drawHost() {
  if (!H) return; const w = work(), p = H.packet, order = ROUNDS.filter(r => r[0] !== "lookback" || H.lookback), ri = order.findIndex(r => r[0] === H.round);
  const players = Object.entries(H.players), ready = players.filter(([, x]) => x.ready).length;
  // confetti when the plan goes from late to on time
  if (w.rows) { const late = w.milestones.some(m => m.late > 0); if (H.wasLate === true && !late && !replay) { confetti(); chime(); } H.wasLate = late; }
  scheduleChances(w);
  const stage = H.round === "lookback" ? lookbackBoard() : `${H.round === "done" && !replay ? results(w) : ""}${w.error ? `<p class="verdict late">${esc(w.error)}</p>` : prefs.view === "net" ? network(w) : board(w)}${w.rows && prefs.view !== "net" ? crewChart(w) : ""}`;
  const sc = $(".stage") ? $(".stage").scrollTop : 0;
  app.innerHTML = `<div class="host${prefs.dark ? " dark" : ""}">
    <header><span class="brand">Task<b>IAP</b></span><h1>${esc(p.title)}</h1><div class="rounds">${order.map(([k, t], i) => `<span class="${i === ri ? "on" : i < ri ? "done" : ""}">${t}</span>`).join("")}</div><span class="timer"></span><span class="code" title="The room code">${H.code}</span>
      <span class="tools"><button data-h="find" title="Find a piece of work (/)">⌕</button><button data-h="dark" title="Lights off (D)">${prefs.dark ? "☀" : "☾"}</button><button data-h="sound" title="Chimes (S)">${prefs.sound ? "♪" : "♪̸"}</button><button data-h="voice" title="The announcer reads each round aloud (A)">${prefs.voice ? "🗣" : "🔇"}</button><button data-h="full" title="Full screen (F)">⛶</button><button data-h="keys" title="Keys (?)">?</button></span></header>
    <div class="stage">${replay ? `<div class="replaybar">Replay ${replay.i + 1} of ${replay.of} · ${esc(replay.note || "")} <button class="btn" data-h="stopreplay">Stop</button></div>` : ""}
      <div class="banner"><h2>${order[ri][1]}</h2><span class="say">${esc(SAY[H.round])}</span>${H.round !== "lookback" ? verdictOf(w) : ""}</div>
      ${H.poll ? pollBox() : ""}
      ${H.round !== "lookback" ? `<div class="viewbar"><span class="seg"><button data-h="v-time" class="${prefs.view === "time" ? "on" : ""}">Timeline</button><button data-h="v-net" class="${prefs.view === "net" ? "on" : ""}">Network</button></span><span class="seg"><button data-h="g-trade" class="${prefs.group === "trade" ? "on" : ""}">By trade</button><button data-h="g-area" class="${prefs.group === "area" ? "on" : ""}">By area</button></span><span class="seg"><button data-h="zoomout" title="Zoom out (-)">−</button><button data-h="zoomin" title="Zoom in (+)">+</button></span><button class="btn${prefs.ahead ? " on" : ""}" data-h="ahead" title="Only the next six weeks of work (Last Planner's look-ahead)">Look-ahead</button>${find ? `<span class="findnote">Finding “${esc(find)}” <button data-h="nofind">✕</button></span>` : ""}</div>` : ""}
      ${stage}</div>
    <aside class="side">${joinPanel()}
      <div><h3>In the room (${players.length})</h3>${H.round !== "lobby" && H.round !== "done" && players.length ? `<div class="readybar"><i style="width:${ready / players.length * 100}%"></i></div>` : ""}<div class="players">${players.length ? players.map(([id, x]) => `<div class="player"><span class="dot" style="background:${x.colour}">${esc(initials(x.name))}</span><span class="nm">${esc(x.name)}<small>${esc(x.crew || "choosing a trade…")}${holders(w).includes(x.crew) ? " · holds the finish" : ""}</small></span>${H.round !== "lobby" && H.round !== "done" ? `<span class="rd${x.ready ? " on" : ""}">${x.ready ? "ready" : "…"}</span>` : ""}</div>`).join("") : `<p class="muted">Nobody yet.</p>`}</div></div>
      <div class="next">${H.round !== "lobby" && H.round !== "done" ? `<p class="muted" style="margin:0">${ready} of ${players.length} ready</p>` : ""}
        <div class="row"><button class="btn" data-h="timer">${H.timer ? "Stop the clock" : "3-minute clock"}</button>${ri > 0 ? `<button class="btn" data-h="back">Back</button>` : ""}<button class="btn" data-h="undo" title="Take back the last change (U)">Undo</button><button class="btn" data-h="poll" title="Ask the room a yes-or-no question">${H.poll && H.poll.open ? "Close the vote" : "Ask the room"}</button><button class="btn" data-h="dues" title="Move a milestone's due date">Due dates</button></div>
        ${H.round !== "done" ? `<button class="btn main big" data-h="next">${H.round === "lookback" ? "On to planning" : H.round === "lobby" ? "Start pulling" : H.round === "promise" ? "See the results" : "Next: " + order[ri + 1][1]}</button>` : `<button class="btn main big" data-h="send">Send it back to Xtrůd</button>`}</div>
    </aside></div>`;
  if ($(".stage")) $(".stage").scrollTop = sc;
}
function joinPanel() {
  return `<div class="join"><h3>Join on your phone</h3>
    ${invite ? `<div title="Scan with your phone's camera">${qrSVG(invite.link, { ecl: "L", px: 3 })}</div><p class="muted" style="margin:4px 0">Scan to join. Your phone then shows a reply: hold it up to this screen's camera, or send it here.</p>
      <div class="row" style="justify-content:center"><button class="btn" data-h="scan">Scan a reply</button><button class="btn" data-h="paste">Paste a reply</button><button class="btn" data-h="copyinv">Copy the invite</button><button class="btn" data-h="card">Print a join card</button></div>`
      : `<button class="btn" data-h="invite">${inviting ? "Making an invite…" : "Invite a phone"}</button>`}
    <p class="muted" style="margin:10px 0 4px">On this computer:</p><div class="bigcode">${H.code}</div><div class="row" style="justify-content:center"><button class="btn" data-h="local">Open a phone here</button><button class="btn" data-h="copylocal">Copy the phone link</button></div></div>`;
}
function pollBox() { const v = Object.values(H.poll.votes), y = v.filter(Boolean).length, n = v.length - y; return `<div class="poll"><b>${esc(H.poll.q)}</b><div class="pbar"><i class="y" style="flex:${y || 0.0001}">${y ? `Yes ${y}` : ""}</i><i class="n" style="flex:${n || 0.0001}">${n ? `No ${n}` : ""}</i></div><small class="muted">${H.poll.open ? `${v.length} voted · voting is open on the phones` : "voting closed"}</small>${!H.poll.open ? ` <button class="btn" data-h="nopoll">Clear</button>` : ""}</div>`; }
// the timeline: a lane for each trade (or area), each piece of work a card from its start to its finish
function board(w) {
  const p = H.packet, acts = p.acts, R = w.rows, st = $(".stage"), width = Math.max(600, ((st ? st.clientWidth : innerWidth - 360) - 40 - 170) * prefs.zoom);
  const today = Math.floor(Date.now() / 864e5), days = [...R.values()];
  let d0 = Math.min(p.start, ...days.map(r => r.es)) - 2, d1 = Math.max(w.finish, ...acts.filter(a => a.due != null && a.due <= w.finish + 21).map(a => a.due)) + 9;   // the work fills the board; a due far beyond it is noted at the edge
  if (prefs.ahead) { const from = Math.max(d0, Math.min(today, w.finish - 42)); d0 = from - 1; d1 = from + 43; }
  const ppd = width / (d1 - d0), X = d => (d - d0) * ppd, inView = r => r.ef >= d0 && r.es <= d1;
  const keyOf = a => prefs.group === "area" ? (a.a || "No area") : crewOf(a), tradeColour = new Map([...new Set(acts.map(crewOf))].map((c, i) => [c, COLOURS[i % COLOURS.length]]));
  const lanesOrder = [...new Set(acts.slice().sort((a, b) => R.get(a.n).es - R.get(b.n).es).map(keyOf))];
  let axis = ""; for (let d = d0; d <= d1; d++) if (((d % 7) + 10) % 7 === 0 && (ppd * 7 > 46 || (d - d0) % 14 === 0)) axis += `<span style="left:${X(d)}px">${dayShort(d)}</span>`;
  const recent = H.moved && Date.now() - H.moved.at < 1200 ? H.moved.n : null, hold = new Set(holders(w)), touched = new Set(Object.entries(H.acts).filter(([, s]) => s.by).map(([n]) => n));
  const buy = H.round === "plan" ? bestBuy(actsNow(), R) : null;
  const lanes = lanesOrder.map(c => {
    const mine = acts.filter(a => keyOf(a) === c).map(a => ({ a, r: R.get(a.n) })).filter(x => inView(x.r)).sort((x, y) => x.r.es - y.r.es), rows = [];
    for (const it of mine) { const L = X(it.r.es), Rr = L + Math.max(34, (it.r.ef - it.r.es + 1) * ppd) + 4; let k = rows.findIndex(e => e <= L); if (k < 0) { k = rows.length; rows.push(0); } rows[k] = it.a.m ? L + 150 : Rr; it.row = k; }
    const who = prefs.group === "trade" ? Object.values(H.players).filter(x => x.crew === c) : [];
    return `<div class="lane${prefs.group === "trade" && hold.has(c) ? " holds" : ""}" data-crew="${esc(c)}" style="height:${16 + Math.max(1, rows.length) * 56}px"><div class="who">${esc(c)}<small>${mine.filter(x => !x.a.m).length} piece${mine.filter(x => !x.a.m).length === 1 ? "" : "s"} of work${prefs.group === "trade" && hold.has(c) ? " · holds the finish" : ""}</small><span class="dots">${who.map(x => `<span class="dot" style="background:${x.colour}" title="${esc(x.name)}">${esc(initials(x.name))}</span>`).join("")}</span></div><div class="track">${mine.map(({ a, r, row }) => {
      const s = H.acts[a.n] || {}, open = (s.constraints || []).filter(c => !c.cleared).length, top = 8 + row * 56, hit = find && a.n.includes(find.toLowerCase()), dim = find && !hit;
      if (a.m) { const ms = w.milestones.find(m => m.n === a.n); return `<div class="card ms${ms && ms.late ? " late" : ""}${dim ? " dim" : ""}" data-card="${esc(a.n)}" style="left:${X(r.es)}px;top:${top}px"><i></i><b>${esc(a.n)}</b><small>${dayShort(r.es)}${a.due != null ? " · due " + dayShort(a.due) : ""}</small></div>`; }
      const fog = H.round === "pull" && !touched.has(a.n);
      return `<div class="card${r.critical ? " crit" : ""}${recent === a.n ? " moved" : ""}${s.promise === true ? " promised" : s.promise === false ? " refused" : ""}${hit ? " hit" : ""}${dim ? " dim" : ""}${fog ? " fog" : ""}" data-card="${esc(a.n)}" style="left:${X(r.es)}px;width:${Math.max(34, (r.ef - r.es + 1) * ppd)}px;top:${top}px;--trade:${tradeColour.get(crewOf(a))}" title="${esc(a.n)}: ${dayShort(r.es)} to ${dayShort(r.ef)}, ${r.d} working days, float ${r.float}. Click for its story."><b>${buy && buy.n === a.n ? "★ " : ""}${esc(a.n)}</b><small>${r.d}d · ${dayShort(r.es)}–${dayShort(r.ef)}${a.o ? ` · ${esc(a.o)}` : ""}${s.days != null && s.days !== a.d ? ` · was ${a.d}d` : ""}${buy && buy.n === a.n ? ` · one more person: −${buy.gain}d` : ""}</small>${open ? `<span class="flag">${open} in the way</span>` : ""}</div>`; }).join("")}</div></div>`;
  }).join("");
  const far = acts.filter(a => a.m && a.due != null && a.due > d1), dues = acts.filter(a => a.m && a.due != null && a.due >= d0 && a.due <= d1).map(a => `<div class="dueline" style="left:${170 + X(a.due)}px"><span>${esc(a.n)} due ${dayShort(a.due)}</span></div>`).join("") +
    (far.length ? `<div class="farline">${far.map(a => `${esc(a.n)} due ${dayShort(a.due)} →`).join("<br>")}</div>` : "") + (today > d0 && today < d1 ? `<div class="today" style="left:${170 + X(today)}px" title="Today"></div>` : "");
  return `<div class="board" style="width:${width + 170}px;min-width:100%"><div class="axis">${axis}</div>${lanes}${dues}</div>`;
}
// people on site, week by week, stacked by trade, against each trade's limit
function crewChart(w) {
  const acts = actsNow(), load = crewLoad(acts, w.rows, calNow()); if (!load.size) return "";
  const weeks = new Map(); for (const [d, m] of load) { const wk = d - ((d % 7) + 10) % 7; const x = weeks.get(wk) || {}; for (const [c, n] of Object.entries(m)) x[c] = Math.max(x[c] || 0, n); weeks.set(wk, x); }
  const list = [...weeks].sort((a, b) => a[0] - b[0]), trades = [...new Set(H.packet.acts.map(crewOf))], top = Math.max(1, ...list.map(([, x]) => Object.values(x).reduce((a, b) => a + b, 0)));
  const colour = new Map(trades.map((c, i) => [c, COLOURS[i % COLOURS.length]])), limits = H.packet.crews || {}, over = [];
  for (const [wk, x] of list) for (const [c, n] of Object.entries(x)) if (limits[c] && limits[c].limit && n > limits[c].limit) over.push(`${c} ${n} of ${limits[c].limit} (week of ${dayShort(wk)})`);
  const bars = list.map(([wk, x]) => `<div class="cw" title="Week of ${dayShort(wk)}: ${Object.entries(x).map(([c, n]) => `${c} ${n}`).join(", ")}">${trades.filter(c => x[c]).map(c => `<i style="height:${x[c] / top * 100}%;background:${colour.get(c)}"></i>`).join("")}<span>${dayShort(wk)}</span></div>`).join("");
  return `<div class="crews"><h3>People on site, by week <small class="muted">at most ${top}${over.length ? ` · over the limit: ${esc(over.slice(0, 3).join("; "))}` : ""}</small></h3><div class="cwrap">${bars}</div><div class="legend">${trades.map(c => `<span><i style="background:${colour.get(c)}"></i>${esc(c)}</span>`).join("")}</div></div>`;
}
// the network: each piece of work a box in the column of its longest chain of predecessors, arrows for what waits
function network(w) {
  const acts = actsNow(), by = new Map(acts.map(a => [a.n, a])), depth = new Map(), d = n => { if (depth.has(n)) return depth.get(n); depth.set(n, 0); const a = by.get(n); const v = a ? Math.max(0, ...a.l.filter(x => by.has(x[0])).map(x => d(x[0]) + 1)) : 0; depth.set(n, v); return v; };
  for (const a of acts) d(a.n); const cols = Math.max(...depth.values()) + 1, colRows = new Map(), pos = new Map(), BW = 168, BH = 58, GX = 60, GY = 18;
  for (const a of acts.slice().sort((x, y) => w.rows.get(x.n).es - w.rows.get(y.n).es)) { const c = depth.get(a.n), r = colRows.get(c) || 0; colRows.set(c, r + 1); pos.set(a.n, [20 + c * (BW + GX), 20 + r * (BH + GY)]); }
  const H2 = 40 + Math.max(...colRows.values()) * (BH + GY), W2 = 40 + cols * (BW + GX);
  let arrows = "", boxes = "";
  for (const a of acts) for (const [p, type] of a.l) { if (!pos.has(p)) continue; const [x1, y1] = pos.get(p), [x2, y2] = pos.get(a.n), crit = w.rows.get(a.n).critical && w.rows.get(p).critical;
    arrows += `<path d="M${x1 + BW} ${y1 + BH / 2} C${x1 + BW + GX / 2} ${y1 + BH / 2} ${x2 - GX / 2} ${y2 + BH / 2} ${x2} ${y2 + BH / 2}" fill="none" stroke="${crit ? "#ec4647" : "#999"}" stroke-width="${crit ? 2.5 : 1.5}"${type === "SS" ? ' stroke-dasharray="6 4"' : ""} marker-end="url(#ah)"/>`; }
  for (const a of acts) { const [x, y] = pos.get(a.n), r = w.rows.get(a.n), hit = find && a.n.includes(find.toLowerCase());
    boxes += `<g class="nb" data-card="${esc(a.n)}"><rect x="${x}" y="${y}" width="${BW}" height="${BH}" rx="${a.m ? 28 : 8}" fill="${r.critical ? "#fdecec" : "#eef4fc"}" stroke="${hit ? "#f2a600" : r.critical ? "#ec4647" : "#257de088"}" stroke-width="${hit ? 4 : 2}"/><text x="${x + 10}" y="${y + 22}" class="nt">${esc(a.n.length > 20 ? a.n.slice(0, 19) + "…" : a.n)}</text><text x="${x + 10}" y="${y + 42}" class="ns">${a.m ? "milestone · " : r.d + "d · "}${dayShort(r.es)}${a.m ? "" : "–" + dayShort(r.ef)} · float ${r.float}</text></g>`; }
  return `<div class="board net"><svg viewBox="0 0 ${W2} ${H2}" width="${W2 * prefs.zoom}" height="${H2 * prefs.zoom}"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#777"/></marker></defs>${arrows}${boxes}</svg><p class="muted" style="margin:6px 10px">Solid: waits for it to finish. Dashed: starts part way through it. Red: the critical path.</p></div>`;
}
function lookbackBoard() {
  const lb = H.lookback, n = lb.list.length, kept = lb.list.filter(x => (lb.answers[x.n] || {}).kept).length, answered = lb.list.filter(x => lb.answers[x.n]).length, hist = store.get("taskiap.ppc." + H.packet.doc, []);
  return `<div class="tiles"><div class="tile"><span>Promised last time</span><b>${n}</b><small>on ${esc(lb.from)}</small></div><div class="tile"><span>Kept so far</span><b>${answered ? Math.round(kept / answered * 100) + "%" : "—"}</b><small>${kept} of ${answered} answered</small></div><div class="tile"><span>Percent plan complete</span><b>${Math.round(kept / Math.max(1, n) * 100)}%</b><small>kept ÷ promised</small></div></div>
    ${hist.length ? `<div class="ppc"><h3>Percent plan complete, session by session</h3><div class="pwrap">${hist.map(h => `<div class="pc" title="${esc(h.when)}: ${h.kept} of ${h.n} kept"><i style="height:${h.ppc * 100}%"></i><span>${Math.round(h.ppc * 100)}%</span><small>${esc(h.when.slice(5))}</small></div>`).join("")}</div></div>` : ""}
    <table class="tbl"><thead><tr><th>Promised</th><th>By</th><th>Kept?</th><th>Why not</th></tr></thead><tbody>${lb.list.map(x => { const a = lb.answers[x.n]; return `<tr><td>${esc(x.n)}</td><td>${esc(x.by)}</td><td>${a ? (a.kept ? "kept" : "<b>not kept</b>") : "…"}</td><td>${a && !a.kept ? esc(a.why || "") : ""}</td></tr>`; }).join("")}</tbody></table>`;
}
function changedActs() { return Object.entries(H.acts).filter(([, s]) => s.days != null || s.needs || s.crewSize != null || (s.constraints || []).length || s.promise != null || (s.overlap && Object.keys(s.overlap).length)); }
// what the days bought cost: the people added, at each crew's rate, for the days they work
function extraCost() { const rates = H.packet.crews || {}; let cost = 0, people = 0; for (const a of H.packet.acts) { const s = H.acts[a.n]; if (!s || s.crewSize == null || !a.k) continue; const add = s.crewSize - a.k, d = s.days ?? a.d; people += add * d; const r = rates[a.c] && rates[a.c].rate; if (r) cost += (s.crewSize * d - a.k * a.d) * 8 * r; } return { cost, people }; }
function results(w) {
  const acts = H.packet.acts.filter(a => !a.m), promised = acts.filter(a => (H.acts[a.n] || {}).promise === true).length, cons = Object.entries(H.acts).flatMap(([n, s]) => (s.constraints || []).map(c => ({ n, ...c })));
  const aw = awards(H.packet, H, H.players), x = extraCost(), w0 = cpm(H.packet.acts, H.packet.gates, H.packet.start, calNow()), moved = calNow().between(w0.finish, w.finish);
  return `<div class="tiles"><div class="tile"><span>Finish</span><b>${dayShort(w.finish)}</b><small>${moved ? `${Math.abs(moved)} working day${Math.abs(moved) === 1 ? "" : "s"} ${moved < 0 ? "sooner" : "later"} than it came in` : "as it came in"}</small></div><div class="tile"><span>Promised</span><b>${Math.round(promised / Math.max(1, acts.length) * 100)}%</b><small>${promised} of ${acts.length}</small></div><div class="tile"><span>In the way</span><b>${cons.filter(c => !c.cleared).length}</b><small>constraints open</small></div><div class="tile"><span>Changed</span><b>${changedActs().length}</b><small>pieces of work</small></div>${x.cost || x.people ? `<div class="tile"><span>Days bought</span><b>${x.cost ? money(x.cost) : x.people + " person-days"}</b><small>${x.cost ? "in crew time, at the crews' rates" : "more people on the work"}</small></div>` : ""}${mc ? `<div class="tile"><span>P80 finish</span><b>${dayShort(mc.p80)}</b><small>P50 ${dayShort(mc.p50)}, ${mc.runs} runs</small></div>` : ""}</div>
    ${(() => { const gaps = acts.filter(a => (H.acts[a.n] || {}).promise !== true); return gaps.length ? `<h3>Not promised yet, and who answers for it</h3><table class="tbl"><thead><tr><th>Work</th><th>Owner</th><th>Why not</th></tr></thead><tbody>${gaps.map(a => { const s = H.acts[a.n] || {}; return `<tr><td>${esc(a.n)}</td><td>${a.o ? esc(a.o) : "<b>nobody</b>"}</td><td>${s.promise === false ? esc(s.why || "no reason given") : "not asked"}</td></tr>`; }).join("")}</tbody></table>` : ""; })()}
    ${aw.length ? `<div class="awards">${aw.map(([t, who, why]) => `<div class="award"><span>${esc(t)}</span><b>${esc(who)}</b><small>${esc(why)}</small></div>`).join("")}</div>` : ""}
    ${cons.length ? `<h3>What's in the way</h3><table class="tbl"><thead><tr><th>Work</th><th>What</th><th>Kind</th><th>Who clears it</th><th>Clear by</th><th>Raised by</th><th></th></tr></thead><tbody>${cons.map(c => `<tr><td>${esc(c.n)}</td><td>${esc(c.what)}</td><td>${esc(c.kind)}</td><td>${esc(c.owner)}</td><td>${c.by != null ? dayShort(c.by) : ""}</td><td>${esc(c.from)}</td><td>${c.cleared ? "cleared" : "open"}</td></tr>`).join("")}</tbody></table>` : ""}
    <div class="row noprint" style="margin:12px 0 18px"><button class="btn" data-h="csv">The constraint log (CSV)</button><button class="btn" data-h="copy">Copy a summary</button><button class="btn" data-h="sprout">Copy as Sprout</button><button class="btn" data-h="replay">Replay the session</button><button class="btn" data-h="print">Print</button><button class="btn" data-h="again">Pull again</button></div>`;
}
// the room's changes, as Xtrůd reads them (pide.planback, this site's storage)
function resultForXtrud() {
  const acts = {}; for (const [n, s] of changedActs()) { const o = H.packet.acts.find(a => a.n === n); if (!o) continue;
    acts[n] = { days: s.days ?? undefined, needs: s.needs, overlap: s.overlap, crewSize: s.crewSize, constraints: (s.constraints || []).map(c => ({ what: c.what, kind: c.kind, owner: c.owner, by: c.by, cleared: !!c.cleared })), promise: s.promise ?? undefined, why: s.why, by: s.promisedBy }; }
  return { doc: H.packet.doc, room: "Room " + H.code, code: H.code, hash: H.packet.hash || null, when: new Date().toISOString().slice(0, 10), players: Object.keys(H.players).length, acts };
}
function sendBack() {
  const r = resultForXtrud(); if (!Object.keys(r.acts).length) { toast("Nothing changed yet: the plan is as Xtrůd sent it"); return; }
  if (H.packet.doc === "demo") { toast("This is the demo room: nothing to send back. Open a project in Xtrůd and choose Plan together"); return; }
  store.set("pide.planback", r); rememberPromises();
  if (window.opener && !window.opener.closed) { try { window.opener.focus(); } catch (e) {} toast("Sent: Xtrůd shows the changes before it writes them in"); }
  else location.href = "./#" + H.packet.doc;
}
function csv() { const rows = [["work", "what", "kind", "who clears it", "clear by", "raised by", "status"]]; for (const [n, s] of Object.entries(H.acts)) for (const c of s.constraints || []) rows.push([n, c.what, c.kind, c.owner, c.by != null ? dayISO(c.by) : "", c.from, c.cleared ? "cleared" : "open"]);
  const text = rows.map(r => r.map(v => /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : v).join(",")).join("\n") + "\n", a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/csv" })); a.download = `constraints-room-${H.code}.csv`; a.click(); }
function summaryText() { const w = work(); return [`${H.packet.title}: planned together in room ${H.code}, ${Object.keys(H.players).length} people.`, `Finish ${dayISO(w.finish)}.`, ...w.milestones.filter(m => m.due != null).map(m => `${m.n}: ${dayISO(m.at)}, due ${dayISO(m.due)}${m.late ? `, ${m.late} working days late` : ""}`), ...changedActs().map(([n, s]) => `- ${n}${s.days != null ? `: ${s.days} days` : ""}${s.promise === true ? ", promised" : s.promise === false ? `, not promised (${s.why || "no reason given"})` : ""}${(s.constraints || []).length ? `, ${s.constraints.length} in the way` : ""}`)].join("\n"); }
// the room's changes as lines of Sprout, to paste by hand
function sproutText() { return changedActs().map(([n, s]) => `-- ${n}: ${[s.days != null ? `days ${s.days}` : "", s.crewSize != null ? `crew-size ${s.crewSize}` : "", s.needs ? `after : [${s.needs.map(x => s.overlap && s.overlap[x] != null ? `starts-with [${x}, ${s.overlap[x]}]` : x).join(", ")}]` : "", ...(s.constraints || []).filter(c => !c.cleared).map(c => `waits for "${c.what}"${c.by != null ? " by " + dayISO(c.by) : ""}`), s.promise === true ? "promised" : s.promise === false ? "not promised" : ""].filter(Boolean).join("; ")}`).join("\n") + "\n"; }
// replay: the board steps through every change of the session
function startReplay() { if (!H.history.length) { toast("Nothing to replay yet"); return; } let i = 0; replay = { i: 0, of: H.history.length, acts: {} }; const step = () => { if (!replay) return; const [t, acts] = H.history[i], log = H.log[i]; replay = { i, of: H.history.length, acts: JSON.parse(acts), note: log ? `${log[1]}: ${log[3]} ${log[4] || ""}` : "" }; H.moved = { n: log && log[3], at: Date.now() }; renderHost(); i++; if (i < H.history.length) setTimeout(step, 700); else setTimeout(() => { replay = null; renderHost(); }, 1600); }; step(); }
// a piece of work's story: every change to it, by whom
function cardSheet(n) { const a = H.packet.acts.find(x => x.n === n); if (!a) return; const s = H.acts[n] || {}, r = work().rows.get(n), log = H.log.filter(l => l[3] === n);
  sheet(`<h3>${esc(n)}</h3><p class="muted">${esc(a.a)} · ${esc(crewOf(a))}${a.o ? ` · owned by <b>${esc(a.o)}</b>` : " · <b>nobody owns it</b>"}${a.i ? ` · installs ${a.i} component${a.i === 1 ? "" : "s"}` : ""}</p><p>${r ? `${r.d} working days, ${dayShort(r.es)} to ${dayShort(r.ef)}, float ${r.float}${r.critical ? ", <b>on the critical path</b>" : ""}` : ""}${a.f != null ? ` · fastest ${a.f}, slowest ${a.s}` : ""}</p>
    <p>Waits for: ${esc((s.needs || a.l.map(x => x[0])).map(x => s.overlap && s.overlap[x] != null ? `${x} (${s.overlap[x]} days in)` : x).join(", ") || "nothing")}</p>
    ${(s.constraints || []).length ? `<p>In the way: ${s.constraints.map(c => `${esc(c.what)} (${esc(c.kind)}${c.owner ? ", " + esc(c.owner) : ""}${c.cleared ? ", cleared" : ""})`).join("; ")}</p>` : ""}
    <h4>What happened to it</h4>${log.length ? `<ol class="story">${log.map(l => `<li><b>${esc(l[1])}</b> ${esc(l[4] || l[2])} <small class="muted">${new Date(l[0]).toLocaleTimeString("en-CA", { hour: "numeric", minute: "2-digit" })}</small></li>`).join("")}</ol>` : `<p class="muted">Nothing yet: it is as Xtrůd sent it.</p>`}`); }
function sheet(html, onUse) { const s = document.createElement("div"); s.className = "sheet"; s.innerHTML = `<div class="in">${html}<div class="row" style="margin-top:10px">${onUse ? `<button class="btn main" data-x="use">${onUse[0]}</button>` : ""}<button class="btn" data-x="close">Close</button></div></div>`; document.body.appendChild(s);
  s.onclick = async e => { const b = e.target.closest("[data-x]"); if (e.target === s || (b && b.dataset.x === "close")) s.remove(); if (b && b.dataset.x === "use" && await onUse[1](s)) s.remove(); }; return s; }
function duesSheet() { const ms = H.packet.acts.filter(a => a.m); if (!ms.length) { toast("This plan has no milestones"); return; }
  sheet(`<h3>Due dates</h3><p class="muted">Move a milestone's due date and the board pulls to it. It goes back to Xtrůd as a note, not a change.</p>${ms.map(a => `<label class="f">${esc(a.n)}<input type="date" data-due="${esc(a.n)}" value="${a.due != null ? dayISO(a.due) : ""}"></label>`).join("")}`, ["Use these", s => { for (const el of s.querySelectorAll("[data-due]")) { const a = H.packet.acts.find(x => x.n === el.dataset.due); a.due = el.value ? Math.round(Date.parse(el.value + "T00:00Z") / 864e5) : null; } H.pv = (H.pv || 0) + 1; bc && bc.postMessage({ to: "all", t: "packet", pv: H.pv, packet: phonePacket() }); for (const x of rtc.values()) if (x.dc && x.dc.readyState === "open") x.dc.send(JSON.stringify({ t: "packet", pv: H.pv, packet: phonePacket() })); save(true); renderHost(); broadcast(); return true; }]); }
function keysSheet() { sheet(`<h3>Keys</h3><table class="tbl"><tbody>${[["N", "next round"], ["B", "back a round"], ["T", "the 3-minute clock"], ["U", "undo the last change"], ["I", "invite a phone"], ["L", "open a phone on this computer"], ["/", "find a piece of work"], ["F", "full screen"], ["D", "lights off"], ["S", "chimes"], ["A", "the announcer"], ["+ −", "zoom"], ["W", "timeline or network"], ["R", "replay (results)"]].map(([k, t]) => `<tr><td><b>${k}</b></td><td>${t}</td></tr>`).join("")}</tbody></table>`); }
function joinCard() { const w = window.open("", "_blank"); if (!w || !invite) return; w.document.write(`<!doctype html><title>Join room ${H.code}</title><body style="font-family:system-ui;text-align:center;padding:30px"><h1 style="font-size:40px;margin:0">${esc(H.packet.title)}</h1><p style="font-size:22px">Scan to join the planning room, then show your phone's reply to the big screen.</p>${qrSVG(invite.link, { ecl: "L", px: 5 })}<p style="font-size:30px;letter-spacing:.2em"><b>${H.code}</b></p><script>setTimeout(()=>print(),300)<\/script></body>`); w.document.close(); }
async function copy(text, said) { try { await navigator.clipboard.writeText(text); toast(said); } catch (x) { prompt("Copy this:", text); } }
app.addEventListener("click", async e => {
  if (!H) return; const card = e.target.closest("[data-card]"); if (card && !e.target.closest("[data-h]")) { cardSheet(card.dataset.card); return; }
  const b = e.target.closest("[data-h]"); if (!b) return; const h = b.dataset.h;
  if (h === "next") nextRound(1); else if (h === "back") nextRound(-1); else if (h === "again") { H.round = "pull"; save(true); renderHost(); broadcast(); }
  else if (h === "timer") { H.timer = H.timer ? null : Date.now() + 180000; save(); renderHost(); broadcast(); }
  else if (h === "local") window.open(here() + "#room=" + H.code, "_blank", "width=420,height=860");
  else if (h === "copylocal") copy(here() + "#room=" + H.code, "Phone link copied (it works in this browser)");
  else if (h === "invite") makeInvite(); else if (h === "card") joinCard();
  else if (h === "copyinv") copy(invite.link, "Invite copied: send it to a phone");
  else if (h === "paste") pasteSheet(); else if (h === "scan") scanReply();
  else if (h === "send") sendBack(); else if (h === "csv") csv(); else if (h === "print") print();
  else if (h === "copy") copy(summaryText(), "Summary copied"); else if (h === "sprout") copy(sproutText(), "The changes, as Sprout, copied");
  else if (h === "undo") undo(); else if (h === "replay") startReplay(); else if (h === "stopreplay") { replay = null; renderHost(); }
  else if (h === "dues") duesSheet(); else if (h === "keys") keysSheet();
  else if (h === "poll") { if (H.poll && H.poll.open) { H.poll.open = false; } else { const q = prompt("Ask the room (yes or no):", "Add a weekend crew to keep the roof on track?"); if (!q) return; H.poll = { q: q.slice(0, 140), open: true, votes: {} }; } save(); renderHost(); broadcast(); }
  else if (h === "nopoll") { H.poll = null; save(); renderHost(); broadcast(); }
  else if (h === "dark") { prefs.dark = !prefs.dark; savePrefs(); document.body.classList.toggle("dark", prefs.dark); renderHost(); }
  else if (h === "sound") { prefs.sound = !prefs.sound; savePrefs(); chime(); renderHost(); }
  else if (h === "voice") { prefs.voice = !prefs.voice; savePrefs(); renderHost(); announce(prefs.voice ? "The announcer is on." : ""); }
  else if (h === "full") { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(() => {}); }
  else if (h === "find") { const q = prompt("Find a piece of work:", find); if (q !== null) { find = q.trim(); renderHost(); } } else if (h === "nofind") { find = ""; renderHost(); }
  else if (h.startsWith("v-")) { prefs.view = h.slice(2); savePrefs(); renderHost(); } else if (h.startsWith("g-")) { prefs.group = h.slice(2); savePrefs(); renderHost(); }
  else if (h === "zoomin" || h === "zoomout") { prefs.zoom = Math.max(0.5, Math.min(4, prefs.zoom * (h === "zoomin" ? 1.25 : 0.8))); savePrefs(); renderHost(); }
  else if (h === "ahead") { prefs.ahead = !prefs.ahead; savePrefs(); renderHost(); }
});
addEventListener("keydown", e => {
  if (!H || e.target.closest("input,textarea") || e.metaKey || e.ctrlKey || e.altKey || $(".sheet")) return; const k = e.key.toLowerCase(), click = h => { const b = document.querySelector(`[data-h="${h}"]`); if (b) b.click(); };
  const map = { n: "next", b: "back", t: "timer", u: "undo", i: "invite", l: "local", "/": "find", f: "full", d: "dark", s: "sound", a: "voice", "+": "zoomin", "=": "zoomin", "-": "zoomout", "?": "keys", r: "replay" };
  if (k === "w") { prefs.view = prefs.view === "net" ? "time" : "net"; savePrefs(); renderHost(); e.preventDefault(); return; }
  if (map[k]) { e.preventDefault(); click(map[k]); }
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
function pasteSheet() { const s = sheet(`<h3>Paste a phone's reply</h3><textarea placeholder="The reply link or code from the phone"></textarea>`, ["Use it", s2 => useReply(s2.querySelector("textarea").value)]); s.querySelector("textarea").focus(); }
// the reply as a QR code on the phone, read by this screen's camera (where the browser can read QR codes)
async function scanReply() {
  if (!("BarcodeDetector" in window)) { toast("This browser can't read QR codes: paste the reply instead"); pasteSheet(); return; }
  let stream; try { stream = await navigator.mediaDevices.getUserMedia({ video: true }); } catch (e) { toast("No camera: paste the reply instead"); pasteSheet(); return; }
  const s = sheet(`<h3>Hold the phone's reply up to the camera</h3><video autoplay playsinline muted style="width:100%;border-radius:10px"></video>`);
  const v = s.querySelector("video"); v.srcObject = stream; const det = new BarcodeDetector({ formats: ["qr_code"] }); let on = true;
  const stop = () => { on = false; stream.getTracks().forEach(t => t.stop()); s.remove(); }; s.addEventListener("click", e => { if (e.target === s || e.target.closest("[data-x]")) stop(); });
  const tick = async () => { if (!on) return; try { const c = await det.detect(v); const t = c.find(x => /#reply=/.test(x.rawValue)); if (t && await useReply(t.rawValue)) return stop(); } catch (e) {} setTimeout(tick, 250); }; tick();
}

// ===================================================================== a phone
let me = { pid: null, name: "", state: null, send: null, open: {}, round: null, held: false };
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
    dc.onclose = () => { const m = app.querySelector("main"); if (m) m.insertAdjacentHTML("afterbegin", `<p class="verdict late">The room closed the connection.</p>`); }; };
  await pc.setRemoteDescription({ type: "offer", sdp: o.sdp }); await pc.setLocalDescription(await pc.createAnswer()); await iceDone(pc);
  const link = base() + "#reply=" + await pack({ c: o.c, s: o.s, sdp: pc.localDescription.sdp }); me.code = o.c;
  try { new BroadcastChannel("taskiap-replies").postMessage(link); } catch (e) {}
  app.querySelector("main").innerHTML = `<h2>Almost in</h2><p class="say">Show this to the big screen (it has a <b>Scan a reply</b> button), or send it to whoever is running room ${esc(o.c)}.</p>${qrSVG(link, { ecl: "L", px: 3 })}<div class="row" style="margin-top:10px"><button class="btn main" id="rShare">Send the reply</button><button class="btn" id="rCopy">Copy</button></div>`;
  $(".phone .qr").style.cssText = "width:100%;height:auto;border-radius:10px";
  $("#rShare").onclick = async () => { try { await navigator.share({ text: "My reply for the planning room:", url: link }); } catch (e) { copy(link, "Copied"); } };
  $("#rCopy").onclick = () => copy(link, "Copied");
}
function carryReply(s) { try { new BroadcastChannel("taskiap-replies").postMessage(base() + "#reply=" + s); } catch (e) {} app.innerHTML = `<div class="landing"><h1>Reply sent</h1><p>It went to the planning room open in this browser. You can close this tab.</p></div>`; }
function phoneGot(m) {
  if (m.t === "packet") { me.packet = m.packet; me.pv = m.pv; if (me.state) { me.state.packet = me.packet; renderPhone(); } return; }
  if (m.t === "state") {
    if (!me.packet || m.s.pv !== me.pv) { if (!me.asked || Date.now() - me.asked > 1500) { me.asked = Date.now(); me.send && me.send({ t: "packet?" }); } if (!me.packet) return; }
    m.s.packet = me.packet; if (m.s.cpm.rows) for (const n in m.s.cpm.rows) { const r = m.s.cpm.rows[n]; if (Array.isArray(r)) m.s.cpm.rows[n] = { es: r[0], ef: r[1], float: r[2], critical: !!r[3], d: r[4] }; }
    const P = m.s.players[me.pid], held = !!(P && P.crew && m.s.holders.includes(P.crew));
    if (me.round && me.round !== m.s.round && navigator.vibrate) navigator.vibrate([60, 40, 60]);   // a new round
    if (me.state && held && !me.held && m.s.round !== "lobby" && navigator.vibrate) navigator.vibrate(200);   // the finish is yours now
    me.round = m.s.round; me.held = held; me.state = m.s; if (!me.drawing) me.drawing = requestAnimationFrame(() => { me.drawing = 0; renderPhone(); });   // one redraw a frame, however many updates arrive
  }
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
  else if (!P.crew || round === "lobby" || me.picking) {
    const crews = [...new Set(S.packet.acts.map(crewOf))], count = c => Object.values(S.players).filter(x => x.crew === c).length;
    body = `<h2>Your trade</h2><p class="say">You'll plan the work that's yours. Two people can share a trade.</p><div class="pick">${[...crews, WATCH].map(c => `<button data-crew="${esc(c)}" class="${P.crew === c ? "on" : ""}">${esc(c)}<small>${c === WATCH ? "see it all, change nothing" : mineOf(S, c).filter(a => !a.m).length + " pieces of work"}${count(c) ? " · " + count(c) + " here" : ""}</small></button>`).join("")}</div>${P.crew ? `<p class="say" style="margin-top:12px">${round === "lobby" ? "You're in. The big screen starts the pull when everyone's ready." : "Tap a trade to switch."}</p>` : ""}`;
  } else if (round === "lookback") {
    const lb = S.lookback, mine = lb.list.filter(x => { const a = S.packet.acts.find(y => y.n === x.n); return a && crewOf(a) === P.crew; });
    body = `<h2>Did you keep it?</h2><p class="say">Last time (${esc(lb.from)}) your trade promised these.</p>` + (mine.map(x => { const a = lb.answers[x.n]; return `<div class="act"><h3>${esc(x.n)}</h3><div class="meta">promised by ${esc(x.by || "your trade")}</div><div class="prom"><button class="yes${a && a.kept ? " on" : ""}" data-p="kept" data-a="${esc(x.n)}">Kept it</button><button class="no${a && !a.kept ? " on" : ""}" data-p="notkept" data-a="${esc(x.n)}">Didn't</button></div>${a && !a.kept ? `<div class="chips">${["The work before it", "Materials", "Drawings", "Crew", "Weather", "Changed priorities", "Underestimated"].map(w => `<button class="chip${a.why === w ? " on" : ""}" data-p="notkept" data-a="${esc(x.n)}" data-n="${esc(w)}">${esc(w)}</button>`).join("")}</div>` : ""}</div>`; }).join("") || `<p class="muted">Your trade made no promises last time.</p>`);
  } else if (round === "done") {
    const aw = awards(S.packet, S, S.players);
    body = `<h2>That's the plan</h2><p class="say">${S.cpm.finish ? "Finish " + dayShort(S.cpm.finish) + ". " : ""}Thanks, ${esc(P.name)}.</p>${aw.map(([t, who, why]) => `<div class="act"><div class="meta">${esc(t)}</div><h3>${esc(who)}</h3><div class="meta">${esc(why)}</div></div>`).join("")}`;
  } else if (P.crew === WATCH) body = `<h2>Watching</h2><p class="say">React from here: the big screen shows it.</p>`;
  else {
    const mine = mineOf(S, P.crew), rows = S.cpm.rows || {}, order = mine.slice().sort((a, b) => ((rows[b.n] || {}).ef || 0) - ((rows[a.n] || {}).ef || 0));
    const toClear = Object.entries(S.acts).flatMap(([n, s]) => (s.constraints || []).filter(c => c.owner === P.crew && !c.cleared).map(c => ({ n, ...c })));
    const mineNames = new Set(mine.map(a => a.n)), waiting = S.packet.acts.filter(a => !mineNames.has(a.n) && ((S.acts[a.n] || {}).needs || a.l.map(x => x[0])).some(x => mineNames.has(x)));
    body = (S.holders.includes(P.crew) && round !== "promise" ? `<div class="holdbanner">You hold the finish. Every day you take off comes off the end.</div>` : "") +
      `<h2>${round === "pull" ? "Pull it back" : round === "plan" ? "Your dates" : "Your promises"}</h2><p class="say">${round === "pull" ? "Latest first: what each takes, what it waits for, what's in the way." : round === "plan" ? "Red holds the finish. Fewer days means more people." : "A promise is a commitment the crew will keep."}</p>` +
      (order.map(a => actCard(S, a, rows[a.n] || {}, round)).join("") || `<p class="muted">No work for this trade.</p>`) +
      (toClear.length ? `<h3 class="sub">Yours to clear</h3>${toClear.map(c => `<div class="act clear"><h3>${esc(c.what)}</h3><div class="meta">${esc(c.kind)} · holding ${esc(c.n)}${c.by != null ? ` · by ${dayShort(c.by)}` : ""} · raised by ${esc(c.from)}</div><button class="btn" data-p="clear" data-a="${esc(c.n)}" data-id="${c.id}">It's cleared</button></div>`).join("")}` : "") +
      (waiting.length ? `<h3 class="sub">Waiting on you</h3><div class="chips">${waiting.map(a => `<span class="chip">${esc(a.n)} <small class="muted">${esc(crewOf(a))}</small></span>`).join("")}</div>` : "");
  }
  const poll = S && S.poll && S.poll.open && P ? `<div class="pollp"><b>${esc(S.poll.q)}</b><div class="prom"><button class="yes${S.poll.mine[me.pid] === true ? " on" : ""}" data-p="vote" data-v="1">Yes</button><button class="no${S.poll.mine[me.pid] === false ? " on" : ""}" data-p="vote" data-v="0">No</button></div></div>` : "";
  const ready = P && P.ready;
  app.innerHTML = `<div class="phone"><header>${P ? `<span class="dot" style="background:${P.colour}">${esc(initials(P.name))}</span>` : ""}<span class="who">${esc(P ? P.name : "TaskIAP")}<small>${esc(P && P.crew || (S ? S.title : "Planning room"))}${P && P.crew && round !== "lobby" && round !== "done" ? ` · <button class="linkish" data-p="switch">${me.picking ? "done" : "change"}</button>` : ""}</small></span><span class="rnd">${esc((ROUNDS.find(r => r[0] === round) || ROUNDS[1])[1])}</span></header><main>${poll}${body}</main>
    ${P ? `<div class="dock"><span class="reacts">${REACTS.map(r => `<button data-react="${r}" aria-label="React ${r}">${r}</button>`).join("")}</span>${round !== "lobby" && round !== "done" && P.crew !== WATCH ? `<button class="btn ${ready ? "" : "main"} ready" data-p="ready">${ready ? "Not ready" : "I'm ready"}</button>` : ""}</div>` : ""}</div>`;
  for (const [id, [v, at]] of Object.entries(typed)) { const el = document.getElementById(id); if (el) { el.value = v; if (id === keep) { el.focus(); try { el.setSelectionRange(at, at); } catch (e) {} } } }
  if (keep && document.getElementById(keep) && !typed[keep]) document.getElementById(keep).focus(); scrollTo(0, scroll);
}
function actCard(S, a, r, round) {
  const s = S.acts[a.n] || {}, days = s.days ?? a.d, needs = s.needs || a.l.map(x => x[0]), ov = s.overlap || {}, open = me.open[a.n], cons = s.constraints || [];
  const dates = r.es ? `${dayShort(r.es)} to ${dayShort(r.ef)}${r.float > 0 ? ` · ${r.float} days to spare` : " · holds the finish"}` : "";
  let h = `<div class="act${r.critical ? " crit" : ""}"><h3>${esc(a.n)}</h3><div class="meta">${esc(a.a)}${a.m ? " · milestone" : ""}${a.o ? ` · owned by ${esc(a.o)}` : ""} · ${dates}</div>`;
  if (round === "pull") {
    if (!a.m) h += `<div class="step"><button data-p="days" data-a="${esc(a.n)}" data-v="${days - 1}" aria-label="One day less">−</button><b>${days}d</b><button data-p="days" data-a="${esc(a.n)}" data-v="${days + 1}" aria-label="One day more">+</button><small>${a.f != null ? `fastest ${a.f}, slowest ${a.s}` : "working days"}</small></div>`;
    const pdays = n => { const q = S.packet.acts.find(x => x.n === n); return q ? ((S.acts[n] || {}).days ?? q.d) : 0; };
    h += `<div class="meta">Waits for</div><div class="chips">${needs.map(n => `<span class="chipgrp"><button class="chip on" data-p="unneed" data-a="${esc(a.n)}" data-n="${esc(n)}" title="It doesn't wait for this">${esc(n)}${ov[n] != null ? ` · ${ov[n]}d in` : ""} ✕</button>${pdays(n) > 1 ? `<button class="chip half${ov[n] != null ? " on" : ""}" data-p="half" data-a="${esc(a.n)}" data-n="${esc(n)}" data-v="${Math.floor(pdays(n) / 2)}" title="Start when it's half done, not when it's finished">½</button>` : ""}</span>`).join("") || `<span class="muted">nothing</span>`}<button class="chip" data-p="open" data-a="${esc(a.n)}" data-w="needs">+ add</button></div>`;
    if (open === "needs") h += `<div class="chips">${canWaitFor(S, a.n).filter(n => !needs.includes(n)).map(n => `<button class="chip" data-p="need" data-a="${esc(a.n)}" data-n="${esc(n)}">${esc(n)}</button>`).join("")}</div>`;
    h += `<div class="meta">In the way</div><div class="chips">${cons.map(c => `<button class="chip warn${c.cleared ? "" : " on"}" data-p="clear" data-a="${esc(a.n)}" data-id="${c.id}" title="Tap when it's cleared">${esc(c.kind ? c.kind + ": " : "")}${esc(c.what)}${c.by != null ? ` · ${dayShort(c.by)}` : ""}${c.cleared ? " (cleared)" : ""}</button>`).join("")}<button class="chip" data-p="open" data-a="${esc(a.n)}" data-w="block">+ something in the way</button></div>`;
    if (open && open.startsWith("block")) { const [, kind = "", when = "0"] = open.split(":");
      h += `<div class="chips">${KINDS.map(k => `<button class="chip${k === kind ? " on" : ""}" data-p="open" data-a="${esc(a.n)}" data-w="block:${k}:${when}">${k}</button>`).join("")}</div>${kind ? `<input type="text" id="cWhat-${esc(a.n)}" placeholder="What exactly? e.g. stamped shop drawings" maxlength="120"><div class="meta">Cleared</div><div class="chips">${[["0", "before it starts"], ["5", "a week late"], ["10", "two weeks late"]].map(([v, t]) => `<button class="chip${when === v ? " on" : ""}" data-p="open" data-a="${esc(a.n)}" data-w="block:${kind}:${v}">${t}</button>`).join("")}</div><div class="meta">Who clears it</div><div class="chips">${[...new Set(S.packet.acts.map(crewOf))].map(c => `<button class="chip" data-p="block" data-a="${esc(a.n)}" data-k="${esc(kind)}" data-o="${esc(c)}" data-when="${when}">${esc(c)}</button>`).join("")}</div>` : ""}`; }
  } else if (round === "plan" && !a.m) {
    const k0 = a.k || 1, d0 = a.d;
    h += `<div class="step"><button data-p="cut" data-a="${esc(a.n)}" data-v="${days - 1}" aria-label="One day less">−</button><b>${days}d</b><button data-p="cut" data-a="${esc(a.n)}" data-v="${days + 1}" aria-label="One day more">+</button><small>${s.crewSize ?? k0} people${s.crewSize != null && s.crewSize !== k0 ? ` (was ${k0})` : ""}</small></div>${r.critical ? `<div class="meta">This holds the finish: every day off it comes off the end.</div>` : ""}`;
  } else if (round === "promise" && !a.m) {
    h += `<div class="prom"><button class="yes${s.promise === true ? " on" : ""}" data-p="yes" data-a="${esc(a.n)}">I promise</button><button class="no${s.promise === false ? " on" : ""}" data-p="no" data-a="${esc(a.n)}">Not yet</button></div>`;
    if (s.promise === false) h += `<div class="chips">${[...cons.filter(c => !c.cleared).map(c => c.what), "Crew not confirmed", "Materials not here", "The work before it"].map(w => `<button class="chip${s.why === w ? " on" : ""}" data-p="why" data-a="${esc(a.n)}" data-n="${esc(w)}">${esc(w)}</button>`).join("")}</div>`;
  }
  return h + "</div>";
}
app.addEventListener("click", e => {
  if (H) return; const b = e.target.closest("[data-p],[data-crew],[data-react],#pGo"); if (!b) return; const S = me.state, a = b.dataset.a;
  if (b.id === "pGo") { const n = ($("#pName").value || "").trim(); if (!n) return $("#pName").focus(); me.name = n; store.set("taskiap.name", n); sessionStorage.setItem("taskiap.name", n); me.joining = true; me.send({ t: "hello", name: n }); setTimeout(() => { renderPhone(); }, 0); setTimeout(() => { if (me.joining && !(me.state && me.state.players[me.pid])) { me.joining = false; renderPhone(); toast("The room didn't answer: is it still open?"); } }, 4000); return; }
  if (b.dataset.crew) { me.picking = false; return me.send({ t: "pick", crew: b.dataset.crew }); }
  if (b.dataset.react) { me.send({ t: "react", emoji: b.dataset.react }); b.animate([{ transform: "scale(1.5)" }, { transform: "scale(1)" }], 300); return; }
  const p = b.dataset.p, s = S && (S.acts[a] || {}), act = S && S.packet.acts.find(x => x.n === a), needs = act && (s.needs || act.l.map(x => x[0]));
  if (p === "ready") me.send({ t: "ready", on: !(S.players[me.pid] || {}).ready });
  else if (p === "switch") { me.picking = !me.picking; renderPhone(); }
  else if (p === "vote") me.send({ t: "vote", yes: b.dataset.v === "1" });
  else if (p === "kept") me.send({ t: "kept", act: a, kept: true });
  else if (p === "notkept") me.send({ t: "kept", act: a, kept: false, why: b.dataset.n || "" });
  else if (p === "days") me.send({ t: "set", act: a, days: Math.max(1, +b.dataset.v) });
  else if (p === "cut") { const d = Math.max(1, +b.dataset.v); me.send({ t: "set", act: a, days: d, crewSize: Math.max(1, Math.ceil((act.k || 1) * act.d / d)) }); }
  else if (p === "need") { me.send({ t: "set", act: a, needs: [...needs, b.dataset.n] }); me.open[a] = null; }
  else if (p === "unneed") me.send({ t: "set", act: a, needs: needs.filter(n => n !== b.dataset.n), overlap: { [b.dataset.n]: null } });
  else if (p === "half") { const on = s.overlap && s.overlap[b.dataset.n] != null; me.send({ t: "set", act: a, overlap: { [b.dataset.n]: on ? null : +b.dataset.v } }); }
  else if (p === "open") { me.open[a] = me.open[a] === b.dataset.w ? null : b.dataset.w; renderPhone(); }
  else if (p === "block") { const what = (document.getElementById("cWhat-" + a) || {}).value || ""; if (!what.trim()) { toast("Say what's in the way first"); return; }
    const r = (S.cpm.rows || {})[a], late = +b.dataset.when || 0, cal = calendar(S.packet.week || 5, S.packet.holidays || []), by = r ? (late ? cal.add(r.es, late) - 1 : r.es - 1) : null;
    me.send({ t: "constraint", act: a, kind: b.dataset.k, owner: b.dataset.o, what: what.trim(), by }); me.open[a] = null; }
  else if (p === "clear") me.send({ t: "clear", act: a, id: b.dataset.id });
  else if (p === "yes") me.send({ t: "promise", act: a, yes: s.promise === true ? null : true });
  else if (p === "no") me.send({ t: "promise", act: a, yes: s.promise === false ? null : false });
  else if (p === "why") me.send({ t: "promise", act: a, yes: false, why: b.dataset.n });
});
app.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.id === "pName") $("#pGo").click(); });

// ===================================================================== no room yet
function landing(note = "") {
  const last = Object.keys(localStorage).filter(k => k.startsWith("taskiap.room.")).map(k => store.get(k)).filter(Boolean).sort((a, b) => b.made - a.made).slice(0, 6);
  app.innerHTML = `<div class="landing"><h1>Task<b>IAP</b> Planning Room</h1>${note ? `<p class="verdict late">${note}</p>` : ""}<p class="pie">“If you wish to make an apple pie from scratch, you must first invent the universe.” <span class="muted">Carl Sagan</span><br>To plan a job well, I ended up building parametric CAD, a P6-style scheduler, GIS and estimating. This room is where they come together.</p><p>Pull planning together. The schedule goes on the big screen; everyone plans their own trade's work on their phone: how long it takes, what it waits for, what's in the way, and a promise. The critical path lights up as they go. When you're done, the changes go back into the model in Xtrůd.</p>
    <p class="row"><a class="btn main big" href="./#quickstart" style="text-decoration:none">Start a project in Xtrůd</a><button class="btn big" id="lDemo">Try the demo room</button></p>
    <p class="muted">In Xtrůd, any model with a schedule has <b>Plan together</b> (on the Gantt, and in Ctrl+K), and QuickStart ends with it.</p>
    ${last.length ? `<h3>Rooms in this browser</h3>${last.map(r => `<p><a href="#host=${r.code}">${esc(r.packet.title)}</a> <span class="muted">room ${r.code} · ${Object.keys(r.players).length} people · ${new Date(r.made).toLocaleDateString("en-CA")}</span> <button class="btn" data-forget="${r.code}">Forget it</button></p>`).join("")}` : ""}</div>`;
  $("#lDemo").onclick = () => startHost(DEMO);
  for (const b of document.querySelectorAll("[data-forget]")) b.onclick = () => { store.set("taskiap.room." + b.dataset.forget, null); landing("Forgotten."); };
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
window.TASKIAP = { get host() { return H; }, get phone() { return me; }, work, nextRound, useReply, makeInvite, resultForXtrud, sendBack, startHost, get chances() { return mc; }, undo, startReplay, sproutText };
