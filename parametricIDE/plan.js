// TaskIAP Interactive Planning: pull planning on a shared screen, each trade on its own phone. Rounds: Review (last
// session's commitments, done or not), Join, Pull (durations, predecessors, constraints), Plan (the critical path;
// shorter durations with bigger crews), Commit, Results (the plan, the constraint log, and the changes sent back to
// Xtrůd). The analysis is in plan-core.js and plan-smart.js; this is the room itself, host and phone.
// No server. Phones on this computer join through a BroadcastChannel; phones anywhere join over WebRTC, the invite as
// a QR code on the big screen and the reply shown back to its camera, or sent as a link. The host keeps the room in
// this browser's storage, so a refresh does not lose it. The bolder features can each be switched off (the Bold panel).
import { fdate, fmonth, ftime, todayNum } from "../engine/time.js";
import { pack, unpack, cpm, calendar, sessionActs, dayShort, dayISO, chances, bestBuy, crewLoad, autoPull, rangeOf } from "./plan-core.js";
// a card's range as it stands in the room: the plan's fastest and slowest, or the room's own, or assumed
const range = (a, s = {}) => rangeOf({ ...a, d: s.days ?? a.d, f: s.fast ?? a.f, s: s.slow ?? a.s });
const rangeText = (a, s) => { const r = range(a, s); return r ? `${r.short}–${r.long}` : ""; };
// words, not codes: a piece of work's name as people say it (erect-steel is "Erect steel"; a note keeps its own words)
const said = n => { const t = String(n ?? "").replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim(); return t.charAt(0).toUpperCase() + t.slice(1); };
const dayz = d => `${d} day${d === 1 || d === -1 ? "" : "s"}`;
const spare = f => f > 0 ? `${dayz(f)} to spare` : f < 0 ? `${dayz(-f)} short` : "no days to spare";
import { variance, nearCritical, openEnds, overLimit, makeReady, weekWork, freeFloat, takt, ics, histogram } from "./plan-smart.js";
import { qrSVG } from "./qr.js";
import * as LAY from "./plan-layout.js";
import { NTFY, relayHere, mailbox, topicId, hostSignals, phoneSignals } from "./plan-net.js";
// what comes from a link, a file or another phone is checked before it is drawn: a picture must be a picture (an image
// data URL or a plain path to one), a colour a colour, a room's code letters and digits
const safeImg = s => typeof s === "string" && /^(data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+|(\.{1,2}\/|\/)?[\w./-]+\.(png|jpe?g|webp))$/.test(s) ? s : "";
const safeColour = s => /^#[0-9a-f]{3,8}$/i.test(String(s || "")) ? s : "#888";
const safeCode = s => /^[A-Z0-9]{3,10}$/.test(String(s || ""));

const DEMO = {"v":1,"title":"Demo: a warehouse","doc":"demo","made":"2026-11-30","start":20909,"week":5,"holidays":[21000,21032,21067,21102],"acts":[{"n":"excavate","a":"Area A","d":8,"f":6,"s":12,"c":"concrete crew","k":6,"l":[["permit-ok","FS",0]],"m":false,"due":null,"es":20910,"ef":20921,"nb":null,"done":false,"o":"concrete foreman"},{"n":"slab-pour","a":"Area A","d":10,"f":8,"s":14,"c":"concrete crew","k":8,"l":[["excavate","FS",0]],"m":false,"due":null,"es":20922,"ef":20935,"nb":null,"done":false,"o":"concrete foreman"},{"n":"cure","a":"Area A","d":7,"f":null,"s":null,"c":"","k":1,"l":[["slab-pour","FS",0]],"m":false,"due":null,"es":20936,"ef":20944,"nb":null,"done":false,"o":"site super"},{"n":"erect-steel","a":"Area A","d":15,"f":12,"s":22,"c":"ironworkers","k":6,"l":[["cure","FS",0],["steel-delivered","FS",0]],"m":false,"due":null,"es":20949,"ef":20969,"nb":null,"done":false,"o":"steel foreman"},{"n":"rafters-up","a":"Area A","d":8,"f":7,"s":12,"c":"ironworkers","k":4,"l":[["erect-steel","SS",5]],"m":false,"due":null,"es":20956,"ef":20965,"nb":null,"done":false,"o":"steel foreman"},{"n":"walls-on","a":"Area B","d":12,"f":10,"s":16,"c":"cladders","k":6,"l":[["rafters-up","FS",0]],"m":false,"due":null,"es":20966,"ef":20983,"nb":null,"done":false,"o":"envelope foreman"},{"n":"roof-on","a":"Area B","d":10,"f":8,"s":15,"c":"cladders","k":4,"l":[["rafters-up","FS",0]],"m":false,"due":null,"es":20966,"ef":20979,"nb":null,"done":false,"o":"envelope foreman"},{"n":"doors-in","a":"Area B","d":4,"f":null,"s":null,"c":"cladders","k":2,"l":[["walls-on","FS",0]],"m":false,"due":null,"es":20984,"ef":20987,"nb":null,"done":false,"o":"envelope foreman"},{"n":"dried-in","a":"Area B","d":0,"f":null,"s":null,"c":"","k":1,"l":[["roof-on","FS",0],["walls-on","FS",0]],"m":true,"due":21091,"es":20984,"ef":20984,"nb":null,"done":false,"o":"site super"},{"n":"handover","a":"Area B","d":0,"f":null,"s":null,"c":"","k":1,"l":[["doors-in","FS",0],["dried-in","FS",0]],"m":true,"due":21120,"es":20990,"ef":20990,"nb":null,"done":false,"o":"project manager"}],"gates":[{"n":"permit-ok","what":"building permit","by":20909,"passed":true,"kind":"permit"},{"n":"steel-delivered","what":"structural steel on site","by":20948,"passed":false,"kind":"procurement"}],"code":null,"crews":{"concrete crew":{"rate":92,"limit":8},"ironworkers":{"rate":110,"limit":6},"cladders":{"rate":88,"limit":6}}};
const $ = s => document.querySelector(s), app = $("#app");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const COLOURS = ["#257de0", "#f47230", "#00b894", "#c98500", "#ee7fac", "#008a17", "#6a4ce2", "#ec4647"];
const ROUNDS = [["lookback", "Review"], ["lobby", "Join"], ["pull", "Pull"], ["plan", "Plan"], ["promise", "Commit"], ["done", "Results"]];
const GC = "General contractor", WATCH = "Just watching";
const KINDS = ["Drawings", "Materials", "Permit", "Equipment", "Labour", "Weather", "Access", "Inspection", "Information"];
const SUGGEST = { Drawings: ["Stamped shop drawings", "RFI answer", "Revised layout"], Materials: ["Delivery confirmed", "Anchor bolts on site", "Rebar on site"], Permit: ["Building permit", "Hot work permit", "Road occupancy"],
  Equipment: ["Crane booked", "Lift on site", "Pump truck booked"], Labour: ["Crew confirmed", "Foreman assigned", "Second crew"], Weather: ["Above 5°C for the pour", "Wind under 40 km/h", "Dry for the roof"],
  Access: ["Laydown area clear", "Previous trade out", "Scaffold up"], Inspection: ["Rebar inspection", "Fire inspection", "Engineer's review"], Information: ["Survey layout", "Owner decision", "Utility locates"] };
const WHY_DAYS = ["Crew", "Access", "Weather", "Scope", "Productivity", "Materials"];
const REACTS = ["👍", "😬", "🔥", "⏰", "🧱", "🎉"];
const ICE = [{ urls: "stun:stun.l.google.com:19302" }];
const SAY = {
  lookback: "Last session's commitments: done or not done, and why.",
  lobby: "Building the schedule together. Scan the code or open a phone here, enter a name and pick a trade.",
  pull: "Working back from the milestone: how long each piece of work takes, what it waits for, and what's in the way.",
  plan: "Red is the critical path: it sets the finish. The star marks where one more person saves the most time.",
  promise: "What the room commits to becomes the schedule. Commit to each piece of work, or say why not.",
  done: "The schedule as the room built it. Save it into TaskIAP's schedule: CORE and Xtrůd show it from there.",
};
const HELP = {
  lookback: "Mark each commitment from last time done or not done. If not, pick the reason: it's how the plan gets better.",
  lobby: "Pick the trade whose work you plan. Two people can share one.",
  pull: "Latest work first. Set how many working days each piece takes, what it waits for (½ starts it when the other is half done), and anything in the way: who clears it and when.",
  plan: "Red work holds the finish. Fewer days means a bigger crew, which costs money. Constraints you own are listed below your work.",
  promise: "What you commit to becomes the schedule. Commit only to work the crew can do: swipe right to commit, left for not yet, and say why.",
  done: "The schedule's built. Your commitments and constraints are below, and you can add them to your calendar.",
};
// the bolder features, each on unless switched off (the Bold panel); the room still works without any of them
const BOLD = [["assistant", "Make-the-date assistant", "proposes the fewest added people to make a late milestone"], ["gauge", "On-time gauge", "a dial for the chance of making the due date"],
  ["heat", "Contention heat", "work changed three times or more glows"], ["fist", "Fist of five", "the room rates its confidence in a spotlighted piece of work, 0 to 5"],
  ["checkin", "Crew check-in", "each trade says how ready its crew is when it joins"], ["takt", "Takt", "each trade's pace across areas, and what evening it out needs"],
  ["fog", "Fog in the pull", "untouched work stays faded until its trade looks at it"], ["confetti", "Confetti", "when a late plan comes back on time"], ["cardReacts", "Reactions on cards", "phones react to a piece of work, and it shows on that card"]];
const rid = () => Math.random().toString(36).slice(2, 10);
// where phones are sent: this page, or (when it is opened from a file, which a phone cannot reach) the room on taskiap.com
const here = () => location.href.split("#")[0], base = () => location.protocol === "file:" ? "https://taskiap.com/parametricIDE/plan.html" : here();
const initials = n => [...String(n || "?").trim().split(/\s+/).map(w => [...w][0] || "").join("")].slice(0, 2).join("").toUpperCase();
const money = v => v == null ? "" : "$" + Math.round(v).toLocaleString("en-CA");
const short$ = v => v >= 1e6 ? "$" + (v / 1e6).toFixed(1) + "M" : v >= 1e3 ? "$" + Math.round(v / 1e3) + "k" : "$" + Math.round(v);
const today = todayNum;
const mmss = ms => { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
function iceDone(pc, ms = 3000) { return new Promise(ok => { if (pc.iceGatheringState === "complete") return ok(); const t = setTimeout(ok, ms); pc.addEventListener("icegatheringstatechange", () => { if (pc.iceGatheringState === "complete") { clearTimeout(t); ok(); } }); }); }
let toastT; function toast(t) { let el = $("#toast"); if (!el) { el = document.createElement("div"); el.id = "toast"; el.setAttribute("role", "status"); document.body.appendChild(el); } el.textContent = t; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => el.hidden = true, 3200); }
const prefs = Object.assign({ dark: false, sound: false, voice: false, group: "trade", zoom: 1, ahead: false, view: "time", present: false, autoAdvance: false }, store.get("taskiap.prefs", {}));
prefs.collapsed = prefs.collapsed || {}; prefs.bold = prefs.bold || {};
if (!prefs.wall1) { prefs.view = "wall"; prefs.wall1 = true; }   // the sticky wall is what a room sees first (once; a host who picks another view keeps it)
const OPT_IN = new Set(BOLD.map(b => b[0]));   // every bold feature waits to be switched on: the room starts plain
const savePrefs = () => store.set("taskiap.prefs", prefs), bold = k => OPT_IN.has(k) ? prefs.bold[k] === true : prefs.bold[k] !== false;
// a chime: two soft notes (a round starts), or three low ones (the clock ran out)
let audio; function chime(low) { if (!prefs.sound) return; try { audio = audio || new AudioContext(); const t = audio.currentTime; (low ? [330, 262, 196] : [523, 784]).forEach((f, i) => { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = f; o.type = "sine"; g.gain.setValueAtTime(0.0001, t + i * 0.16); g.gain.exponentialRampToValueAtTime(0.25, t + i * 0.16 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.16 + 0.5); o.connect(g).connect(audio.destination); o.start(t + i * 0.16); o.stop(t + i * 0.16 + 0.55); }); } catch (e) {} }
function announce(text) { if (!prefs.voice || !("speechSynthesis" in window)) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = "en-CA"; u.rate = 1.02; speechSynthesis.speak(u); } catch (e) {} }
function confetti() { if (!bold("confetti")) return; const n = 120, box = document.createElement("div"); box.className = "confetti"; for (let i = 0; i < n; i++) { const p = document.createElement("i"); p.style.left = Math.random() * 100 + "vw"; p.style.background = COLOURS[i % COLOURS.length]; p.style.animationDelay = Math.random() * 0.6 + "s"; p.style.transform = `rotate(${Math.random() * 360}deg)`; box.appendChild(p); } document.body.appendChild(box); setTimeout(() => box.remove(), 3600); }

// ===================================================================== the host
let H = null, bc = null, replies = null, invite = null, net = { mode: "manual" }, relayPeers = new Set(), inviting = false, find = "", replay = null, mc = null, mcKey = "", sel = null, lastSent = "", advancing = null;
const rtc = new Map();
const newCode = () => Array.from({ length: 4 }, () => "BCDFGHJKLMNPQRSTVWXZ"[Math.floor(Math.random() * 20)]).join("");
const crewOf = a => a.c || GC;
const nm = n => { const a = H && H.packet.acts.find(x => x.n === n); return (a && a.t) || said(n); };   // on the big screen
// two dates as one short span: Apr 14–17, or Apr 28–May 3
const span = (d0, d1) => { const a = dayShort(d0), b = dayShort(d1); if (d0 === d1) return a; const [ma] = a.split(" "), [mb, db] = b.split(" "); return ma === mb ? `${a}–${db}` : `${a}–${b}`; };
const FRESH = () => ({ notes: {}, hands: [], redo: [], roundTimes: {}, roundStart: Date.now(), title: null, spotlight: null, locked: false, paused: false, sandbox: null, fist: null, checkin: {}, mark: 0 });
function startHost(packet) {
  if (packet.group === "area" || packet.group === "trade") { prefs.group = packet.group; savePrefs(); }   // work packages read by area, trades by trade
  // last session's commitments: from the model itself (committed : on the work, so they travel with the file), else this browser
  const fromModel = packet.acts.filter(a => a.cm != null && !a.m).map(a => ({ n: a.n, by: a.cm || "" })), code = newCode();
  const past = fromModel.length ? { when: packet.lastSession ? dayISO(packet.lastSession.day) : "the last session", list: fromModel } : packet.doc ? store.get("taskiap.promises." + packet.doc, null) : null;
  H = { code, packet, round: past && past.list.length ? "lookback" : "lobby", players: {}, acts: {}, timer: null, log: [], undo: [], history: [], made: Date.now(), lookback: past ? { from: past.when, list: past.list, answers: {} } : null, poll: null, wasLate: null, ...FRESH() };
  save(true); history.replaceState(null, "", "#host=" + code); hostBoot(); announce(SAY[H.round]);
}
function resumeHost(code) { H = store.get("taskiap.room." + code, null); if (!H) return landing(`Room ${esc(code)} isn't in this browser any more.`); H = { ...FRESH(), ...H, undo: H.undo || [], history: H.history || [] }; hostBoot(); }
let saveT; function save(now) { clearTimeout(saveT); const go = () => { store.set("taskiap.room." + H.code, H); const el = $(".saved"); if (el) { el.classList.add("on"); setTimeout(() => el.classList.remove("on"), 900); } }; if (now) go(); else saveT = setTimeout(go, 150); }
function hostBoot() {
  document.title = `${H.title || H.packet.title} · TaskIAP Interactive Planning ${H.code}`; document.body.classList.toggle("dark", prefs.dark);
  if (!H.base) H.base = JSON.parse(JSON.stringify(H.packet.acts));   // the packet as it came in: the wall's notes and moves are laid over it
  bc = new BroadcastChannel("taskiap-plan-" + H.code);
  bc.onmessage = e => { const m = e.data; if (m && m.to === "host") hostGot(m, "this computer"); };
  replies = new BroadcastChannel("taskiap-replies"); replies.onmessage = e => useReply(String(e.data || ""));
  renderHost(); broadcast(); addEventListener("resize", () => renderHost()); connectNet();
  let rang = false;
  setInterval(() => { const els = document.querySelectorAll(".timer"), el = els[0]; if (H.timer) { const left = H.timer - Date.now(); for (const e of els) { e.textContent = mmss(left); e.classList.toggle("low", left <= 30000); } if (left <= 0 && !rang) { rang = true; chime(true); announce("Time's up."); } else if (left > 0) rang = false; } else { rang = false; if (el) el.textContent = ""; }
    const ag = $(".elapsed"); if (ag && !H.paused) ag.textContent = mmss((H.roundTimes[H.round] || 0) + Date.now() - H.roundStart); }, 500);
}
// the ways in, set up as the room opens: the relay on this network if this page is served by it, else the internet
// mailbox (ntfy.sh, unless switched off), and always this browser and the manual invite
async function connectNet() {
  H.topic = H.topic || topicId(); save();
  const relay = await relayHere(), base = relay ? location.origin + "/relay" : prefs.quick !== false ? NTFY : null;
  net = relay ? { mode: "lan", base, ips: relay.ips, port: relay.port } : base ? { mode: "internet", base } : { mode: "manual" };
  if (base) {
    // a phone that reconnects replaces its old connection: the old one is closed, and its closing can't take the new
    // one off the list with it; a phone now direct no longer needs the relay to carry the room to it
    hostSignals(base, H.topic, { every: relay ? 400 : 1000, onChannel: (pid, dc, pc) => { const key = "q:" + pid, x = { pc, dc, pid, via: relay ? "Wi-Fi" : "internet" }, old = rtc.get(key); rtc.set(key, x); relayPeers.delete(pid);
      if (old) try { old.dc.close(); old.pc.close(); } catch (e) {}
      dc.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (er) { return; } hostGot(m, x.via); }; dc.onopen = () => { lastSent = ""; broadcast(); }; dc.onclose = () => { if (rtc.get(key) === x) rtc.delete(key); }; } });
    // on the network, phones that can't connect directly send and hear through the relay itself
    if (relay) mailbox(base, H.topic + "-up", msgs => { for (const raw of msgs) { let m; try { m = JSON.parse(raw); } catch (e) { continue; } if (m && typeof m.pid === "string" && m.pid.length <= 40) { relayPeers.add(m.pid); if (m.t === "hello") lastSent = ""; hostGot(m, "Wi-Fi relay"); } } }, { every: 300 });
  }
  renderHost();
}
// to the phones on the relay, one post at a time and in order (two at once can reach the relay the wrong way round,
// and a phone would then show the older plan); a room update still waiting is replaced by the newer one, not queued
const relayQ = []; let relaySending = false;
const relayPost = m => { if (net.mode !== "lan" || !relayPeers.size) return; const body = JSON.stringify(m), i = m.t === "state" && m.to === "all" ? relayQ.findIndex(x => x.state) : -1;
  if (i >= 0) relayQ.splice(i, 1); relayQ.push({ body, state: m.t === "state" && m.to === "all" }); relayPump(); };
async function relayPump() { if (relaySending) return; relaySending = true;
  while (relayQ.length) { const x = relayQ.shift(); for (let k = 0; k < 3; k++) { try { if ((await fetch(`${net.base}/${H.topic}-down`, { method: "POST", body: x.body })).ok) break; } catch (e) {} await new Promise(r => setTimeout(r, 300 * (k + 1))); } }
  relaySending = false; }
// the link a phone's camera opens to join: on this network, through the internet, or none (the manual invite)
function joinLink() { if (net.mode === "lan" && net.ips && net.ips.length) return `http://${net.ips[0]}:${net.port}${location.pathname}#q=${H.code}.${H.topic}&via=lan`; if (net.mode === "internet") return `${base()}#q=${H.code}.${H.topic}`; return null; }
const joinSay = () => net.mode === "lan" ? "Phones on this Wi-Fi: scan to join." : net.mode === "internet" ? "Scan to join from any phone with internet." : "Invite a phone, or open one on this computer.";
// the plan as it stands: the packet with what the room changed laid over it, worked out
const actsNow = () => sessionActs(H.packet, replay ? { acts: replay.acts } : H);
const calNow = () => calendar(H.packet.week, H.packet.holidays);
// worked out once for each state of the plan: drawing, sending to the phones and moving between cards all ask for it
let workMemo = ["", null];
const workKey = () => JSON.stringify(replay ? replay.acts : H.acts) + "|" + (H.pv || 0) + "|" + H.packet.start + "|" + (H.packet.holidays || []).join() + "|" + H.packet.acts.map(a => a.m ? a.due : "").join() + "|" + JSON.stringify(H.packet.gates || []);
function work() { const key = workKey(); if (workMemo[0] === key) return workMemo[1]; let w; try { w = cpm(actsNow(), H.packet.gates, H.packet.start, calNow()); } catch (e) { w = { error: e.message }; } workMemo = [key, w]; return w; }
const baseWork = () => cpm(H.base || H.packet.acts, H.packet.gates, H.packet.start, calNow());
// the trades with critical work
function holders(w) { if (!w.rows) return []; return [...new Set(H.packet.acts.filter(a => !a.m && w.rows.get(a.n) && w.rows.get(a.n).critical).map(crewOf))]; }
// who approves an amount, climbing the owners' approval limits (as Xtrůd's Owners screen does)
function approver(owner, amount) { const by = new Map((H.packet.authorities || []).map(a => [a.role, a])); let who = owner; const seen = new Set(); while (who && !seen.has(who)) { seen.add(who); const a = by.get(who); if (!a) return null; if (amount <= a.limit) return who; who = a.above; } return "no one"; }
// a piece of work's added crew time, at its crew's rate
function addedCost(a) { const s = H.acts[a.n] || {}, rate = (H.packet.crews || {})[a.c] && H.packet.crews[a.c].rate; if (!rate || s.crewSize == null || !a.k) return 0; return Math.max(0, (s.crewSize * (s.days ?? a.d) - a.k * a.d) * 8 * rate); }
// the schedule a phone needs, sent once (and again only when it changes, as when a due date moves)
const phonePacket = () => { const p = H.packet; return { acts: p.acts.map(a => ({ n: a.n, a: a.a, d: a.d, f: a.f, s: a.s, c: a.c, k: a.k, l: a.l, m: a.m, due: a.due, i: a.i, o: a.o, ...(a.t ? { t: a.t } : {}), ...(a.sticky ? { st: a.sticky.id } : {}) })), gates: p.gates, start: p.start, week: p.week, holidays: p.holidays }; };
function sendPacketAll() { H.pv = (H.pv || 0) + 1; const m = { t: "packet", pv: H.pv, packet: phonePacket() }; bc && bc.postMessage({ to: "all", ...m }); for (const x of rtc.values()) if (x.dc && x.dc.readyState === "open") x.dc.send(JSON.stringify(m)); relayPost({ to: "all", ...m }); }
function publicState() {
  const w = work(), rows = {}; if (w.rows) for (const [n, r] of w.rows) rows[n] = [r.es, r.ef, r.float, r.critical ? 1 : 0, r.d];   // compact: the phones unpack it
  const p = H.packet, ps = Object.values(H.players).filter(x => x.crew !== WATCH);
  return { code: H.code, title: H.title || p.title, round: H.round, players: H.players, acts: H.acts, timer: H.timer, poll: H.poll ? { q: H.poll.q, open: H.poll.open, yes: Object.values(H.poll.votes).filter(v => v).length, no: Object.values(H.poll.votes).filter(v => !v).length, mine: H.poll.votes } : null,
    lookback: H.lookback ? { from: H.lookback.from, list: H.lookback.list, answers: H.lookback.answers } : null, holders: holders(w), crews: p.crews || {}, pv: H.pv || 0,
    locked: H.locked, paused: H.paused, spotlight: H.spotlight, fist: H.fist && bold("fist") ? { n: H.fist.n, votes: H.fist.votes } : null, hands: H.hands, sandbox: !!H.sandbox,
    ready: [ps.filter(x => x.ready).length, ps.length], log: H.log.slice(-12), bold: { checkin: bold("checkin"), cardReacts: bold("cardReacts"), fist: bold("fist") }, checkin: H.checkin,
    cpm: w.rows ? { rows, finish: w.finish, milestones: w.milestones, late: w.late } : { error: w.error } };
}
// only what changed goes out: an update identical to the last is not sent again
let bT; function broadcast() { clearTimeout(bT); bT = setTimeout(() => { if (replay) return; syncPacket(); const s = publicState(), j = JSON.stringify(s); if (j === lastSent) return; lastSent = j; bc && bc.postMessage({ to: "all", t: "state", s }); for (const x of rtc.values()) if (x.dc && x.dc.readyState === "open") x.dc.send(JSON.stringify({ t: "state", s })); relayPost({ to: "all", t: "state", s }); live(); }, 40); }
// Xtrůd sees the room's changes as they happen (this site's storage), not only at the end
let liveT; function live() { clearTimeout(liveT); liveT = setTimeout(() => { if (H.packet.doc && H.packet.doc !== "demo") store.set("pide.planlive", { ...resultForXtrud(), live: true, round: H.round }); }, 400); }
function sendTo(pid, m) { bc && bc.postMessage({ ...m, to: pid }); for (const x of rtc.values()) if (x.pid === pid && x.dc && x.dc.readyState === "open") x.dc.send(JSON.stringify(m)); if (relayPeers.has(pid)) relayPost({ ...m, to: pid }); }
const EDITS = new Set(["set", "constraint", "clear", "promise", "note"]);
// A sticky note thrown onto the wall from a phone: { t: "note", v: 1, id, text, days, crew, after }. It goes on the wall
// as any note does (addNote), with its words and the phone's id kept, so a note sent again over a flaky link is added
// once. v is the note's version: a later kind this room can't read is ignored rather than guessed at
function addPhoneNote(m, pid) {
  const text = txt(m.text, 60), days = num(m.days), id = typeof m.id === "string" && /^[\w-]{4,24}$/.test(m.id) ? m.id : null, P = H.players[pid];
  if (!text || days == null || days < 1 || !id || Object.values(H.acts).some(s => s.added && s.added.st === id) || Object.values(H.acts).filter(s => s.added).length >= 300) return false;
  const mine = P.crew && P.crew !== WATCH ? P.crew : GC, crew = m.crew == null || m.crew === "" ? mine : txt(m.crew, 60);
  if (crew !== GC && !H.packet.acts.some(a => crewOf(a) === crew)) return false;   // a trade in this plan (or the general contractor)
  const names = new Set([...H.packet.acts.map(a => a.n), ...(H.packet.gates || []).map(g => g.n)]); if (m.after != null && m.after !== "" && !names.has(m.after)) return false;
  const n = addNote({ text, crew: crew === GC ? "" : crew, days, after: m.after ? [String(m.after)] : [] }, P.name); if (!n) return false;
  H.acts[n].added.t = text; H.acts[n].added.st = id; return true;
}
// what a phone asks for. The host checks it (a loop in the links is refused) and everyone sees the result
// Anything a phone sends is checked here before it touches the room: a phone is someone else's device on a network
// the host doesn't control, so a number that isn't a number, a name a page long or a list that isn't a list is
// refused or trimmed, never stored as it came
const txt = (v, n) => typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, n) : v == null ? "" : String(v).slice(0, n);
const num = v => { const x = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? +v : NaN; return Number.isFinite(x) ? x : null; };
function hostGot(m, via) {
  if (!m || typeof m !== "object" || typeof m.t !== "string") return;
  const pid = typeof m.pid === "string" && /^[\w-]{1,40}$/.test(m.pid) ? m.pid : null; if (!pid) return;
  if (m.t === "ping") { sendTo(pid, { t: "pong", at: Date.now() }); return; }   // a phone checking the room is still there (answered during a replay too)
  if (replay && EDITS.has(m.t)) { sendTo(pid, { t: "nope", text: "The screen is replaying the session: try again in a moment" }); return; }   // said, not dropped without a word
  const P = H.players, act = typeof m.act === "string" && H.packet.acts.find(a => a.n === m.act);
  if (m.t === "packet?") { sendTo(pid, { t: "packet", pv: H.pv || 0, packet: phonePacket() }); return; }
  if (m.t === "hello") { const name = txt(m.name, 24); sendTo(pid, { t: "packet", pv: H.pv || 0, packet: phonePacket() }); if (!P[pid]) P[pid] = { name: name || "Someone", colour: COLOURS[Object.keys(P).length % COLOURS.length], crew: null, ready: false }; else if (name) P[pid].name = name; if (via) P[pid].via = via;
    // a phone saying hello again (back from sleep, or reconnected) gets the room as it is now, even when nothing changed
    lastSent = ""; }
  else if (!P[pid]) return sendTo(pid, { t: "who" });
  else if (EDITS.has(m.t) && (H.paused || H.locked)) { sendTo(pid, { t: "nope", text: H.paused ? "The room is paused" : "Edits are frozen while the room talks it through" }); return; }
  else if (m.t === "pick") { const c = txt(m.crew, 60), known = c === WATCH || H.packet.acts.some(a => crewOf(a) === c); if (c && !known) return; P[pid].crew = c || null; P[pid].ready = false; }   // only a trade in this plan
  else if (m.t === "ready") { P[pid].ready = !!m.on; readyCheck(); }
  else if (m.t === "react") { if (!REACTS.includes(m.emoji)) return; if (m.act && act && bold("cardReacts")) sparkCard(act.n, m.emoji); else spark(m.emoji, P[pid]); return; }
  else if (m.t === "vote") { if (H.poll && H.poll.open) H.poll.votes[pid] = !!m.yes; }
  else if (m.t === "hand") { H.hands = H.hands.includes(pid) ? H.hands.filter(x => x !== pid) : [...H.hands, pid]; if (H.hands.includes(pid)) chime(); }
  else if (m.t === "fist") { const v = num(m.v); if (H.fist && v != null) H.fist.votes[pid] = Math.max(0, Math.min(5, Math.round(v))); }
  else if (m.t === "checkin") { const v = num(m.v); if (v == null) return; H.checkin[pid] = Math.max(1, Math.min(5, Math.round(v))); }
  else if (m.t === "note") { if (m.v === 1) { if (!addPhoneNote(m, pid)) return; } else if (m.v != null) return;   // a phone's note (versioned, with its own id), then on to be saved and shown; another version is left alone
    else { const c = P[pid].crew, text = txt(m.text || m.name, 40); if (!text) return; addNote({ text, crew: m.crew ?? (c && c !== WATCH ? c : ""), area: m.area, days: num(m.days), week: m.week ?? m.es ?? null, after: Array.isArray(m.after) ? m.after.map(String) : m.after ? [String(m.after)] : [] }, P[pid].name); return; } }
  else if (m.t === "kept" && H.lookback) { if (!H.lookback.list.some(x => x.n === m.act)) return; H.lookback.answers[m.act] = { kept: !!m.kept, why: txt(m.why, 60), by: P[pid].name }; }   // only work on the review's list
  else if (act) {
    const a = H.acts[act.n] = H.acts[act.n] || {}, was = JSON.stringify(a), before = JSON.stringify(H.acts);
    const undoTry = () => { if (was === "{}") delete H.acts[act.n]; else H.acts[act.n] = JSON.parse(was); };   // a refused change leaves no empty entry behind
    if (m.t === "set") {
      if ((m.needs != null && !Array.isArray(m.needs)) || (m.overlap != null && typeof m.overlap !== "object")) { undoTry(); return; }
      const days = num(m.days), crew = num(m.crewSize);
      if (days != null) a.days = Math.max(act.m ? 0 : 1, Math.min(999, Math.round(days)));
      if (crew != null) a.crewSize = Math.max(1, Math.min(200, Math.round(crew)));
      for (const k of ["fast", "slow"]) { const v = num(m[k]); if (v != null) a[k] = Math.max(1, Math.min(999, Math.round(v))); }
      if (m.why != null) a.daysWhy = txt(m.why, 60);
      if ("notBefore" in m) { const nb = num(m.notBefore); if (nb == null || nb <= H.packet.start) delete a.notBefore; else a.notBefore = Math.min(H.packet.start + 3660, Math.round(nb));
        // moved back to where the work before it would start it anyway, it no longer holds anything: let it go, so the
        // phone's "a week earlier" isn't offered for a move that can't happen
        if (a.notBefore != null) { const keep = a.notBefore; delete a.notBefore; const w0 = work(), r0 = w0.rows && w0.rows.get(act.n); if (!r0 || r0.es < keep) a.notBefore = keep; } }
      if (m.overlap && typeof m.overlap === "object") { a.overlap = { ...(a.overlap || {}) }; for (const [k, v] of Object.entries(m.overlap)) { if (v == null) delete a.overlap[k]; else if (num(v) != null) a.overlap[k] = Math.max(0, Math.min(999, Math.round(num(v)))); } }
      // what it waits for: names in this plan (work or gates), each once, never itself
      if (Array.isArray(m.needs)) { const known = new Set([...H.packet.acts.map(x => x.n), ...(H.packet.gates || []).map(g => g.n)]); a.needs = [...new Set(m.needs.filter(n => typeof n === "string" && n !== act.n && known.has(n)))]; }
      if (m.needs || m.overlap) { const w = work(); if (w.error) { undoTry(); sendTo(pid, { t: "nope", text: "That would make a loop: " + w.error }); return; } }
      a.by = pid; H.moved = { n: act.n, at: Date.now() };
    } else if (m.t === "constraint") { const what = txt(m.what, 120); if (!what || (a.constraints || []).length >= 40) { undoTry(); return; }   // a blank one, or a phone stuck sending, adds nothing
      const by = num(m.by); (a.constraints = a.constraints || []).push({ id: rid(), what, kind: KINDS.includes(m.kind) ? m.kind : "", owner: txt(m.owner, 60), by: by == null ? null : Math.round(by), from: P[pid].name }); a.by = a.by || pid; }
    else if (m.t === "clear") { const c = (a.constraints || []).find(x => x.id === m.id); if (!c) { undoTry(); return; } c.cleared = !c.cleared; c.clearedBy = P[pid].name; }
    else if (m.t === "promise") { a.promise = m.yes === null ? null : !!m.yes; a.why = txt(m.why, 80); a.promisedBy = P[pid].name; }
    else { undoTry(); return; }   // a kind of message this room doesn't know changes nothing (and isn't logged as a change)
    pushUndo(before); H.pulse = { crew: P[pid].crew, at: Date.now() };
    // the log says what the room stored, not what the phone sent (a 2.7-day duration, an unknown name in a list)
    const c = (a.constraints || [])[(a.constraints || []).length - 1] || {}, said = m.t === "set" ? { t: "set", days: m.days != null ? a.days : null, crewSize: m.crewSize != null ? a.crewSize : null, why: m.why != null ? a.daysWhy : null, needs: m.needs ? a.needs : null, moved: "notBefore" in m ? (a.notBefore ?? "back") : null, overlap: m.overlap ? Object.fromEntries(Object.keys(m.overlap).map(k => [k, a.overlap[k] ?? null])) : null }
      : m.t === "constraint" ? { t: m.t, kind: c.kind, what: c.what } : m.t === "promise" ? { t: m.t, yes: a.promise, why: a.why } : { t: m.t };
    remember([Date.now(), P[pid].name, m.t, act.n, describe(said)]);
  }
  save(); renderHost(); broadcast();
}
const describe = m => m.t === "set" ? [m.days != null ? `${m.days} days` : "", m.crewSize != null ? `${m.crewSize} people` : "", m.why ? `because: ${m.why}` : "", m.moved ? (m.moved === "back" ? "back to its first start" : `starts no sooner than ${dayShort(m.moved)}`) : "", m.needs ? `waits for ${m.needs.join(", ") || "nothing"}` : "", m.overlap ? `overlap ${Object.entries(m.overlap).map(([k, v]) => v == null ? `none with ${k}` : `${v} days into ${k}`).join(", ")}` : ""].filter(Boolean).join(", ")
  : m.t === "constraint" ? `${m.kind}: ${m.what}` : m.t === "promise" ? (m.yes === true ? "committed" : m.yes === false ? `not committed${m.why ? ": " + m.why : ""}` : "cleared the answer") : m.t === "clear" ? "cleared a constraint" : m.t;
function pushUndo(before) { H.undo.push(before); if (H.undo.length > 60) H.undo.shift(); H.redo = []; }
// everyone ready: a chime and a flash, and the next round on its own when auto-advance is on
function readyCheck() {
  const ps = Object.values(H.players).filter(x => x.crew && x.crew !== WATCH), all = ps.length && ps.every(x => x.ready);
  if (!all || ["lobby", "done"].includes(H.round)) { clearTimeout(advancing); advancing = null; return; }
  chime(); const b = $(".board"); if (b) b.animate([{ boxShadow: "0 0 0 0 #00b89400" }, { boxShadow: "0 0 0 8px #00b89466" }, { boxShadow: "0 0 0 0 #00b89400" }], 900);
  if (prefs.autoAdvance && !advancing) advancing = setTimeout(() => { advancing = null; if (Object.values(H.players).filter(x => x.crew && x.crew !== WATCH).every(x => x.ready)) nextRound(1); }, 1800);
}
function nextRound(step = 1) {
  const order = ROUNDS.map(r => r[0]).filter(r => r !== "lookback" || H.lookback), i = order.indexOf(H.round), j = Math.max(0, Math.min(order.length - 1, i + step));
  if (j === i) { toast(step > 0 ? "This is the last round" : "This is the first round"); return; }   // nothing to move: the ready marks, clock and spotlight stay
  goRound(order[j]);
}
// to a round: the time spent in this one kept (not counting a pause), everyone not ready again, the clock and spotlight off
function goRound(to) {
  if (H.round === "lookback" && H.lookback) recordPPC();
  if (!H.paused) H.roundTimes[H.round] = (H.roundTimes[H.round] || 0) + Date.now() - H.roundStart; H.roundStart = Date.now(); H.mark = H.log.length;
  H.round = to; for (const p of Object.values(H.players)) p.ready = false; H.timer = null; H.timerLeft = null; H.spotlight = null; H.fist = null; save(true); renderHost(); broadcast(); chime(); announce(SAY[H.round]);
  if (H.round === "done") rememberPromises();
}
// each change to the plan, kept for the replay with the line that says what it was
function snap(line) { H.history.push([line[0], JSON.stringify(H.acts), line]); if (H.history.length > 400) H.history.shift(); }
function remember(line) { H.log.push(line); snap(line); }
// the piece of work an undo or redo changed, so its card can glide and the feed can name it
const changedOne = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].find(n => JSON.stringify(a[n]) !== JSON.stringify(b[n])) || "";
function undo() { if (!H.undo.length) { toast("Nothing to undo"); return; } const was = H.acts; H.redo.push(JSON.stringify(was)); H.acts = JSON.parse(H.undo.pop()); const n = changedOne(was, H.acts); if (n) H.moved = { n, at: Date.now() }; remember([Date.now(), "the host", "undo", n, "took back the last change"]); save(); renderHost(); broadcast(); }
function redo() { if (!H.redo.length) { toast("Nothing to redo"); return; } const was = H.acts; H.undo.push(JSON.stringify(was)); H.acts = JSON.parse(H.redo.pop()); const n = changedOne(was, H.acts); if (n) H.moved = { n, at: Date.now() }; remember([Date.now(), "the host", "redo", n, "put the change back"]); save(); renderHost(); broadcast(); }
// Last Planner: this session's commitments are kept for the next one, which starts by reviewing them
function rememberPromises() { if (!H.packet.doc || H.packet.doc === "demo") return; const list = Object.entries(H.acts).filter(([, s]) => s.promise === true).map(([n, s]) => ({ n, by: s.promisedBy || "" })); store.set("taskiap.promises." + H.packet.doc, { when: new Date().toISOString().slice(0, 10), room: H.code, list }); }
function recordReliability() { const lb = H.lookback, key = "taskiap.reliability." + H.packet.doc, rec = store.get(key, {}); if (H.lookback.counted) return; for (const x of lb.list) { const a = lb.answers[x.n]; if (!a || !x.by) continue; const r = rec[x.by] || [0, 0]; r[1]++; if (a.kept) r[0]++; rec[x.by] = r; } store.set(key, rec); H.lookback.counted = true; }
function recordPPC() { recordReliability(); const lb = H.lookback, n = lb.list.length, kept = lb.list.filter(x => (lb.answers[x.n] || {}).kept).length; if (!n) return; const key = "taskiap.ppc." + H.packet.doc, hist = store.get(key, []); if (!hist.some(h => h.room === H.code)) { hist.push({ when: new Date().toISOString().slice(0, 10), room: H.code, ppc: kept / n, kept, n, reasons: lb.list.filter(x => lb.answers[x.n] && !lb.answers[x.n].kept).map(x => lb.answers[x.n].why || "no reason given") }); store.set(key, hist.slice(-12)); } }
// a reaction floats up the big screen from its player's lane, or from the card it is about
function spark(emoji, p) {
  if (!REACTS.includes(emoji)) return; const st = $(".stage"); if (!st) return;
  const lane = p && p.crew ? [...document.querySelectorAll(".lane")].find(l => l.dataset.crew === p.crew) : null, r = (lane || st).getBoundingClientRect(), s = st.getBoundingClientRect();
  floatAt(emoji, r.left - s.left + 60 + Math.random() * Math.max(60, r.width - 160), r.top - s.top + st.scrollTop + 10);
}
function sparkCard(n, emoji) { if (!REACTS.includes(emoji)) return; const st = $(".stage"), c = st && st.querySelector(`.board [data-card="${CSS.escape(n)}"]`); if (!c) return; const r = c.getBoundingClientRect(), s = st.getBoundingClientRect(); floatAt(emoji, r.left - s.left + r.width / 2 - 20, r.top - s.top + st.scrollTop - 20); }
function floatAt(emoji, x, y) { const st = $(".stage"), el = document.createElement("div"); el.className = "react"; el.textContent = emoji; el.style.left = x + "px"; el.style.top = y + "px"; st.appendChild(el); setTimeout(() => el.remove(), 2700); }

// ---- drawing the big screen
// the schedule's outcome, in one calm line that's always in view: the finish against the due date, the days to spare
// (or late), the chance, and the critical path that sets it
function outcome(w) {
  if (!w.rows) return ""; const ms = w.milestones.filter(m => m.due != null), late = ms.filter(m => m.late > 0), last = ms[ms.length - 1], key = late[0] || last, ch = mc && mc.made;
  const spareDays = key && !late.length ? calNow().between(key.at, key.due) : 0, g = bold("gauge") && ch && key && ch[key.n] != null ? gauge(ch[key.n]) : "";
  const path = [...w.rows.values()].filter(r => r.critical && !(H.packet.acts.find(a => a.n === r.n) || {}).m).sort((a, b) => a.es - b.es).map(r => r.n);
  const cell = (k, v, c = "") => `<span class="oc ${c}"><small>${k}</small><b>${v}</b></span>`;
  return `<div class="outcome" role="status" aria-label="The schedule">${g}${cell(key ? `${esc(nm(key.n))} lands` : "Finish", dayShort(key ? key.at : w.finish), late.length ? "late" : "")}${key ? cell("Due", dayShort(key.due)) : ""}${key ? late.length ? cell("Late by", dayz(late[0].late), "late") : cell("To spare", dayz(spareDays)) : ""}${ch && key && ch[key.n] != null ? cell("Chance on time", Math.round(ch[key.n] * 100) + "%", ch[key.n] < 0.5 ? "late" : "") : ""}${path.length ? `<span class="oc cp"><small>Critical path</small><span>${path.slice(0, 6).map(cardLink).join(`<i aria-hidden="true">→</i>`)}${path.length > 6 ? ` <i>and ${path.length - 6} more</i>` : ""}</span></span>` : ""}</div>`;
}
// the on-time gauge: a half dial, red to green, with the chance as its needle
function gauge(p) { const a = Math.PI * (1 - p), x = 40 + 26 * Math.cos(a), y = 36 - 26 * Math.sin(a); return `<svg class="gauge" viewBox="0 0 80 56" role="img" aria-label="${Math.round(p * 100)}% chance of making the due date"><defs><linearGradient id="gg"><stop offset="0" stop-color="#ec4647"/><stop offset=".5" stop-color="#f2a600"/><stop offset="1" stop-color="#00b894"/></linearGradient></defs><path d="M8 36 A32 32 0 0 1 72 36" fill="none" stroke="url(#gg)" stroke-width="8" stroke-linecap="round"/><line x1="40" y1="36" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="40" cy="36" r="4" fill="currentColor"/><text x="40" y="54" text-anchor="middle">${Math.round(p * 100)}%</text></svg>`; }
// the chances, worked out a moment after each change, and shown when ready
function scheduleChances(w) {
  if (!w.rows) return; const key = JSON.stringify(H.acts) + (H.pv || 0); if (key === mcKey) return; mcKey = key;
  setTimeout(() => { if (mcKey !== key || !H) return; try { mc = chances(actsNow(), H.packet.gates, H.packet.start, calNow(), H.packet.acts.length > 150 ? 120 : 400); } catch (e) { mc = null; } renderHost(); }, 250);
}
// ---- the host's blocks: each draws one small thing, and goes wherever the layout puts it (plan-layout.js)
// a room opens simple: the wall and who's in the room, the rest one click deeper (once, for a browser still on the
// standard layout; a layout someone chose or arranged is kept)
function layout() { if (!prefs.layout || prefs.layout.v !== 1 || (!prefs.simple1 && prefs.layout.preset === "standard")) prefs.layout = LAY.preset("simple"); prefs.simple1 = true; return prefs.layout = LAY.normalize(prefs.layout); }
const BLOCK = {
  status: ({ }) => `${replay ? `<div class="replaybar">Replay ${replay.i + 1} of ${replay.of} · ${esc(replay.note || "")} <button class="btn" data-h="stopreplay">Stop</button></div>` : ""}
      ${H.paused ? `<div class="pausebar">Paused${H.timerLeft ? ` · the clock stopped with ${mmss(H.timerLeft)} left` : ""} <button class="btn" data-h="pause">Resume</button></div>` : ""}${H.locked ? `<div class="lockbar">Edits frozen while the room talks it through <button class="btn" data-h="lock">Unfreeze</button></div>` : ""}${H.sandbox ? `<div class="sandbar">Trying changes. <button class="btn main" data-h="keep">Keep them</button><button class="btn" data-h="discard">Discard</button></div>` : ""}`,
  banner: ({ w, order, ri }) => `<div class="banner"><h2>${order[ri][1]}</h2><span class="say">${esc(SAY[H.round])}</span></div>${H.round !== "lookback" ? outcome(w) : ""}`,
  verdict: ({ w, order, ri }) => H.round === "lookback" || !w.rows ? "" : `<div class="bigverdict"><small>${order[ri][1]}</small>${outcome(w)}</div>`,
  finish: ({ w }) => finishTiles(w),
  poll: () => H.poll ? pollBox() : "",
  spot: () => H.spotlight ? spotBox() : "",
  viewbar: () => { if (H.round === "lookback") return ""; const seg = (h, on, t, title = "") => `<button data-h="${h}" class="${on ? "on" : ""}" aria-pressed="${on}"${title ? ` title="${title}"` : ""}>${t}</button>`, z = Math.round(prefs.zoom * 100);
    return `<div class="viewbar"><span class="seg" role="group" aria-label="View">${seg("v-wall", prefs.view === "wall", "Wall", "The sticky-note wall (W)")}${seg("v-time", prefs.view === "time", "Schedule", "The schedule, as a timeline (W)")}${prefs.view === "net" ? seg("v-net", true, "Network", "Network (W)") : ""}</span><span class="seg" role="group" aria-label="Zoom"><button data-h="zoomout" title="Zoom out (-)" aria-label="Zoom out"${prefs.zoom <= 0.5 ? " disabled" : ""}>−</button><button data-h="fit" title="Fit (0)" aria-label="Fit${z !== 100 ? `: now ${z}%` : ""}">${z !== 100 ? `${z}%` : "Fit"}</button><button data-h="zoomin" title="Zoom in (+)" aria-label="Zoom in"${prefs.zoom >= 4 ? " disabled" : ""}>+</button></span>${prefs.view === "wall" ? `<button class="btn main" data-h="addnote" title="Throw a new note on the wall (Shift+N), or double-tap the wall">+ Note</button>` : ""}${prefs.view !== "time" ? "" : `<button class="btn${prefs.ahead ? " on" : ""}" data-h="ahead" aria-pressed="${!!prefs.ahead}" title="Only the next six weeks of work (Last Planner's look-ahead)">Look-ahead</button>`}${find ? `<span class="findnote">Finding “${esc(find)}” <button data-h="nofind" aria-label="Stop finding" title="Stop finding (Esc)">✕</button></span>` : ""}</div>`; },
  scope: ({ p }) => safeImg(p.image) ? `<figure class="scope"><img src="${esc(safeImg(p.image))}" alt="The model in Xtrůd: ${esc(p.title || "")}"><figcaption>${esc(p.title || "")}${p.doc && p.doc !== "demo" ? ` · <a href="./#${esc(p.doc)}" target="xtrud">Open in Xtrůd</a>` : ""}</figcaption></figure>` : "",
  welcome: () => "",   // the join code is asked for (Invite phones, or Q), never in the way of planning alone
  results: ({ w }) => H.round === "done" && !replay ? results(w) : "",
  board: ({ w }) => H.round === "lookback" ? lookbackBoard() : w.error ? `<p class="verdict late">${esc(w.error)}</p>` : prefs.view === "net" ? network(w) : prefs.view === "wall" ? wall(w) : board(w),
  crews: ({ w }) => H.round !== "lookback" && w.rows && prefs.view !== "net" ? crewChart(w) : "",
  join: ({ players }) => players.length ? joinMini() : `<div class="solo"><b>Planning on your own</b><p class="muted small">Click a note to change its days, what it waits for, or to commit to it. Drag it to another week. Crews can join from their phones at any time.</p><div class="row"><button class="btn" data-h="qr">Invite phones</button><button class="btn" data-h="local">Open a phone here</button></div><button class="linkish more" data-h="ways">Other ways to join</button></div>`,
  code: () => `<div class="bigcodebox" data-h="qr" title="Show the join code big (Q)"><small>Room code</small><b>${H.code}</b></div>`,
  clock: () => H.timer ? `<div class="bigclock"><small>Clock</small><b class="timer"></b></div>` : "",
  people: ({ hold, players, ps, ready }) => !players.length ? "" : `<div><h3>In the room (${players.length})${bold("checkin") && Object.keys(H.checkin).length ? ` <small class="muted">crew readiness ${(Object.values(H.checkin).reduce((a, b) => a + b, 0) / Object.keys(H.checkin).length).toFixed(1)}/5</small>` : ""}</h3>${!["lobby", "done"].includes(H.round) && ps.length ? `<div class="readybar" role="progressbar" aria-label="Phones ready" aria-valuemin="0" aria-valuemax="${ps.length}" aria-valuenow="${ready}"><i style="width:${ready / ps.length * 100}%"></i></div>` : ""}<div class="players">${players.length ? players.map(([id, x]) => `<div class="player"><span class="dot" style="background:${x.colour}">${esc(initials(x.name))}</span><span class="nm">${H.hands.includes(id) ? "✋ " : ""}${esc(x.name)}<small>${esc(x.crew || "choosing a trade…")}${x.via ? ` · ${esc(x.via)}` : ""}${hold.includes(x.crew) ? " · critical" : ""}</small></span>${!["lobby", "done"].includes(H.round) && x.crew !== WATCH ? `<span class="rd${x.ready ? " on" : ""}">${x.ready ? "ready" : "not yet"}</span>` : ""}<button class="x" data-h="kick" data-pid="${esc(id)}" title="Remove ${esc(x.name)} from the room" aria-label="Remove ${esc(x.name)} from the room">✕</button></div>`).join("") : `<p class="muted">Nobody yet.${H.round === "lobby" ? " Phones that join show here." : ""}</p>`}</div>
        ${H.hands.length ? `<p class="hands">✋ ${H.hands.map(id => esc((H.players[id] || {}).name || "?")).join(", ")} <button class="btn" data-h="hands">Clear</button></p>` : ""}</div>`,
  assistant: ({ w }) => H.round === "plan" && bold("assistant") ? assistantBox(w) : "",
  checks: ({ w }) => w.rows ? checksBox(w) : "",
  feed: () => feedBox(),
  ready: ({ ps, ready }) => !["lobby", "done"].includes(H.round) && ps.length ? `<p class="readyline muted">${ready} of ${ps.length} ready${prefs.autoAdvance ? " · auto-advance on" : ""}</p>` : "",
  tools: ({ ri }) => `<div class="row"><button class="btn" data-h="timer" title="${H.timer || H.timerLeft ? "Stop the clock (T)" : "A three-minute clock (T)"}">${H.timer || H.timerLeft ? "Stop the clock" : "Clock"}</button><button class="btn" data-h="clockmenu" title="Clock presets">Set the clock…</button>${ri > 0 ? `<button class="btn" data-h="back" title="Back a round (B)">Back</button>` : ""}<button class="btn" data-h="undo" title="${H.undo.length ? `Undo (U): ${H.undo.length} to take back` : "Nothing to undo"}"${H.undo.length ? "" : " disabled"}>Undo</button><button class="btn" data-h="redo" title="${H.redo.length ? `Redo (Shift+U): ${H.redo.length} to put back` : "Nothing to redo"}"${H.redo.length ? "" : " disabled"}>Redo</button><button class="btn" data-h="nudge" title="Buzz the phones that aren't ready">Nudge</button><button class="btn${H.locked ? " on" : ""}" data-h="lock" aria-pressed="${!!H.locked}" title="Freeze edits while the room talks (L)">${H.locked ? "Unfreeze" : "Freeze"}</button><button class="btn${H.paused ? " on" : ""}" data-h="pause" aria-pressed="${!!H.paused}">${H.paused ? "Resume" : "Pause"}</button><button class="btn${H.sandbox ? " on" : ""}" data-h="try" aria-pressed="${!!H.sandbox}" title="Try changes, then keep or discard them">Try it</button><button class="btn" data-h="poll">${H.poll && H.poll.open ? "Close the vote" : "Ask the room"}</button><button class="btn" data-h="palette">More…</button></div>`.replace('<div class="row">', '<div class="row toolrow">'),
  details: ctx => detailsBox(ctx),
  next: ({ order, ri }) => `<div class="next">${H.round !== "done" ? `<button class="btn main big" data-h="next">${H.round === "lookback" ? "Next: Join" : H.round === "lobby" ? "Start" : H.round === "promise" ? "Results" : "Next: " + order[ri + 1][1]}</button>` : `<button class="btn main big" data-h="send">Save as the project's schedule</button><p class="muted sendnote">The dates go into TaskIAP's schedule, which CORE and Xtrůd both show.</p>`}</div>`,
};
function blockWrap(id, ctx, editing) {
  let html = ""; try { html = BLOCK[id](ctx); } catch (e) { html = `<p class="verdict late">${esc(LAY.blockInfo(id).label)} couldn't be drawn: ${esc(e.message)}</p>`; }
  if (!editing) return html ? `<section class="blk" data-blk="${id}">${html}</section>` : "";
  const b = LAY.blockInfo(id), L = layout(), here = LAY.areaOf(L, id);
  return `<section class="blk edit" data-blk="${id}"><div class="blkbar" draggable="true" title="Drag to move"><span class="grip">⠿</span><b>${esc(b.label)}</b><span class="sp"></span>${(() => { const k = L[here], i = k.indexOf(id), nm = esc(b.label), to = here === "main" ? (L.sideAt === "left" ? "To the side panel, on the left" : "To the side panel") : "To the main area";   // the ends of a column can't go further; each arrow names its block for a screen reader
    return `<button data-lay="up" title="Up" aria-label="Move ${nm} up"${i <= 0 ? " disabled" : ""}>↑</button><button data-lay="down" title="Down" aria-label="Move ${nm} down"${i >= k.length - 1 ? " disabled" : ""}>↓</button>${b.areas.length > 1 ? `<button data-lay="swap" title="${to}" aria-label="${to}: ${nm}">${(here === "main") === (L.sideAt !== "left") ? "→" : "←"}</button>` : ""}${b.need ? "" : `<button data-lay="hide" title="Hide" aria-label="Hide ${nm}">✕</button>`}`; })()}</div>${html || `<p class="blkempty">${esc(b.hint)}</p>`}</section>`;
}
// the bar across the top while arranging: presets, the hidden blocks to bring back, and done
function layoutBar(L) {
  return `<div class="laybar"><b>Arranging the screen</b><span class="muted">Drag a block by its bar, or use its arrows.</span>
    <label>Layout <select data-lay-preset>${Object.entries(LAY.PRESETS).map(([k, x]) => `<option value="${k}"${L.preset === k ? " selected" : ""}>${x.label}</option>`).join("")}${L.preset === "custom" ? `<option value="custom" selected>Your own</option>` : ""}</select></label>
    ${L.hidden.length ? `<span class="hidden">Hidden: ${L.hidden.map(id => `<button data-lay-show="${id}" title="${esc(LAY.blockInfo(id).hint)}">+ ${esc(LAY.blockInfo(id).label)}</button>`).join("")}</span>` : ""}
    <span class="sp"></span><button class="btn" data-h="layoutsheet">More settings…</button><button class="btn main" data-h="layout">Done</button></div>`;
}
function setLayout(l, say) { prefs.layout = LAY.normalize(l); savePrefs(); renderHost(); if (say) toast(say); }
function usePreset(k) { setLayout(LAY.preset(k), `Layout: ${LAY.PRESETS[k] ? LAY.PRESETS[k].label : k}`); }
// the rest of the settings: the frame, the header, sharing a layout
function layoutSheet() {
  const L = layout(), s = sheet(`<h3>Layout</h3><p class="muted">Remembered in this browser. Arrange the blocks themselves on the screen (E).</p>
    <p class="row">${Object.entries(LAY.PRESETS).map(([k, x]) => `<button class="btn${L.preset === k ? " on" : ""}" data-p="${k}" title="${esc(x.note)}">${x.label}</button>`).join("")}</p>
    <table class="tbl laytbl"><thead><tr><th>Block</th><th>Where</th></tr></thead><tbody>${LAY.BLOCKS.map(b => `<tr><td><b>${esc(b.label)}</b><br><small class="muted">${esc(b.hint)}</small></td><td><select data-where="${b.id}">${[...b.areas, ...(b.need ? [] : ["hidden"])].map(a => `<option value="${a}"${LAY.areaOf(L, b.id) === a ? " selected" : ""}>${{ main: "Main area", side: "Side panel", hidden: "Hidden" }[a]}</option>`).join("")}</select></td></tr>`).join("")}</tbody></table>
    <p class="row"><label>Side panel <select data-k="sideAt"><option value="right"${L.sideAt === "right" ? " selected" : ""}>on the right</option><option value="left"${L.sideAt === "left" ? " selected" : ""}>on the left</option></select></label>
      <label>Width <input type="range" min="220" max="560" step="10" value="${L.sideW}" data-k="sideW"></label>
      <label>Panel text <input type="range" min="0.8" max="1.6" step="0.05" value="${L.panelText}" data-k="panelText"></label>
      <label>Spacing <select data-k="density">${["compact", "normal", "roomy"].map(d => `<option${L.density === d ? " selected" : ""}>${d}</option>`).join("")}</select></label></p>
    <p><b>Header</b> ${LAY.HEADER.map(([k, t]) => `<label class="chk"><input type="checkbox" data-hd="${k}"${L.header[k] ? " checked" : ""}> ${t}</label>`).join("")}</p>
    <p><b>Header buttons</b> ${LAY.TOOLS.map(([k, g, t]) => `<label class="chk" title="${esc(t)}"><input type="checkbox" data-tool="${k}"${L.tools.includes(k) ? " checked" : ""}> ${g} ${esc(t.replace(/ \(.*\)$/, ""))}</label>`).join("")}</p>
    <p class="row"><button class="btn" data-share>Copy this layout as text</button><button class="btn" data-load>Use a layout from text…</button><button class="btn" data-p="standard">Back to standard</button></p>`);
  const cur = () => layout();
  s.addEventListener("click", async e => { const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.p) { usePreset(b.dataset.p); s.remove(); layoutSheet(); }
    else if (b.hasAttribute("data-share")) copy(LAY.encode(cur()), "Layout copied: paste it into another room's Layout");
    else if (b.hasAttribute("data-load")) { const t = prompt("Paste a layout (it starts TASKIAP-LAYOUT:)"); const l = t && LAY.decode(t); if (l) { setLayout({ ...l, preset: "custom" }, "Layout loaded"); s.remove(); } else if (t) toast("That isn't a layout"); } });
  s.addEventListener("input", e => { const t = e.target, L2 = JSON.parse(JSON.stringify(cur()));
    if (t.dataset.where) { setLayout(LAY.place(L2, t.dataset.where, t.value)); return; }
    if (t.dataset.k) { L2[t.dataset.k] = t.type === "range" ? +t.value : t.value; L2.preset = "custom"; }
    else if (t.dataset.hd) { L2.header[t.dataset.hd] = t.checked; L2.preset = "custom"; }
    else if (t.dataset.tool) { L2.tools = LAY.TOOLS.map(x => x[0]).filter(k => k === t.dataset.tool ? t.checked : L2.tools.includes(k)); L2.preset = "custom"; }
    else return; setLayout(L2); });
}
// arranging on the screen: the arrows on each block's bar, the hidden ones brought back, and dragging
document.addEventListener("click", e => { const b = e.target.closest("[data-lay],[data-lay-show]"); if (!b || !H) return; e.stopPropagation();
  if (b.dataset.layShow) { setLayout(LAY.show(layout(), b.dataset.layShow)); return; }
  const id = b.closest("[data-blk]").dataset.blk, L = layout(), op = b.dataset.lay;
  setLayout(op === "up" ? LAY.nudge(L, id, -1) : op === "down" ? LAY.nudge(L, id, 1) : op === "swap" ? LAY.swap(L, id) : LAY.hide(L, id)); }, true);
document.addEventListener("change", e => { const t = e.target.closest("[data-lay-preset]"); if (t && t.value !== "custom") usePreset(t.value); });
let dragBlk = null;
document.addEventListener("dragstart", e => { const bar = e.target.closest && e.target.closest(".blkbar"); if (!bar) return; dragBlk = bar.closest("[data-blk]").dataset.blk; e.dataTransfer.effectAllowed = "move"; try { e.dataTransfer.setData("text/plain", dragBlk); } catch (er) {} bar.closest(".blk").classList.add("dragging"); });
document.addEventListener("dragover", e => { if (!dragBlk) return; const t = e.target.closest && e.target.closest(".blk.edit,.blkdrop"); if (!t) return; e.preventDefault(); for (const x of document.querySelectorAll(".dropat")) x.classList.remove("dropat"); t.classList.add("dropat"); });
document.addEventListener("drop", e => { if (!dragBlk) return; const t = e.target.closest && e.target.closest(".blk.edit,.blkdrop"); if (!t) return; e.preventDefault();
  const area = t.dataset.area || (t.closest(".side") ? "side" : "main"), before = t.dataset.blk && t.dataset.blk !== dragBlk ? t.dataset.blk : null, id = dragBlk; dragBlk = null;
  if (!LAY.blockInfo(id).areas.includes(area)) { toast(`${LAY.blockInfo(id).label} goes in the main area`); renderHost(); return; } setLayout(LAY.place(layout(), id, area, before)); });
document.addEventListener("dragend", () => { dragBlk = null; for (const x of document.querySelectorAll(".dragging,.dropat")) x.classList.remove("dragging", "dropat"); });
// the finish as tiles: when it ends, when it's due, and the chance
function finishTiles(w) {
  if (!w.rows) return ""; const ms = w.milestones.filter(m => m.due != null), last = ms[ms.length - 1], late = ms.filter(m => m.late > 0), ch = mc && mc.made, key = (late[0] || last);
  return `<div class="tiles">${[["Finish", dayShort(w.finish)], last ? ["Due", `${dayShort(last.due)}`] : null, late.length ? ["Late", `${late[0].late} days`, "late"] : last ? ["Buffer", `${calNow().between(last.at, last.due)} days`] : null, ch && key && ch[key.n] != null ? ["Chance", Math.round(ch[key.n] * 100) + "%", ch[key.n] < 0.5 ? "late" : ""] : null].filter(Boolean).map(([k, v, c]) => `<div class="tile ${c || ""}"><small>${k}</small><b>${v}</b></div>`).join("")}</div>`;
}
let drawPending = 0, lineT = 0, boardFor = 0, redrawn = false;
function renderHost() { if (!H || drawPending) return; drawPending = requestAnimationFrame(() => { drawPending = 0; try { drawHost(); } catch (e) { console.error(e); app.innerHTML = `<div class="landing"><h1>Something went wrong drawing the room</h1><p class="verdict late">${esc(e.message)}</p><p>The room is safe: its state is saved in this browser.</p><p class="row"><button class="btn main" onclick="location.reload()">Reload the room</button></p></div>`; } }); }
function drawHost() {
  if (!H) return; if (!replay) syncPacket(); const w = work(), p = H.packet, order = ROUNDS.filter(r => r[0] !== "lookback" || H.lookback), ri = order.findIndex(r => r[0] === H.round);
  const players = Object.entries(H.players), ps = players.filter(([, x]) => x.crew !== WATCH), ready = ps.filter(([, x]) => x.ready).length;
  if (w.rows) { const late = w.milestones.some(m => m.late > 0); if (H.wasLate === true && !late && !replay) { confetti(); chime(); } H.wasLate = late; }
  scheduleChances(w);
  const before = new Map([...document.querySelectorAll(".board [data-card]")].map(el => [el.dataset.card, el.getBoundingClientRect()]));
  const empty = H.round === "lobby" && !players.length;
  const sc = $(".stage") ? [$(".stage").scrollTop, $(".stage").scrollLeft] : [0, 0], title = H.title || p.title;
  const L = layout(), editing = prefs.editLayout, ctx = lastCtx = { w, p, order, ri, players, ps, ready, empty, hold: holders(w), welcomeShown: empty && L.main.concat(L.side).includes("welcome") };
  const tool = { palette: ["Menu", "Everything the room can do, by name (Ctrl+K)"], find: ["Find", "Find a piece of work (/)"], layout: ["Arrange", "Arrange the screen (E)"], present: ["Present", "Presenter mode (P)"], dark: [prefs.dark ? "Lights on" : "Lights off", prefs.dark ? "Lights on (D)" : "Lights off (D)"], sound: ["Chimes", prefs.sound ? "Chimes are on (S)" : "Chimes are off (S)"], voice: ["Voice", "The announcer reads each round aloud (A)"], full: ["Full screen", "Full screen (F)"], keys: ["Keys", "Keys (?)"] };
  const toolOn = { layout: !!editing, present: !!prefs.present, dark: !!prefs.dark, sound: !!prefs.sound, voice: !!prefs.voice };   // the switches: pressed or not, for the eye and for screen readers
  const hd = L.header, area = k => L[k].map(id => blockWrap(id, ctx, editing)).join("") + (editing ? `<div class="blkdrop" data-area="${k}">${L[k].length ? "Drop here to put it last" : k === "side" ? "The side panel is empty: drop a block here, or it folds away" : "Drop a block here"}</div>` : "");
  const sideOn = L.side.length || editing;
  app.innerHTML = `<div class="host${prefs.dark ? " dark" : ""}${prefs.present ? " present" : ""}${editing ? " editing" : ""} d-${L.density}${L.sideAt === "left" ? " sideleft" : ""}${sideOn ? "" : " noside"}" style="--sidew:${L.sideW}px;--paneltext:${L.panelText}">
    <header>${hd.thumb && safeImg(p.image) ? `<img class="thumb" src="${esc(safeImg(p.image))}" alt="">` : ""}<a class="brand" href="${p.doc === "compound" ? "../workspace/?p=riverside-tower-site-offices#/home" : "/"}" target="taskiap" title="${p.doc === "compound" ? "This project in CORE (riverside-tower-site-offices)" : "TaskIAP Interactive Planning"}">Task<b>IAP</b><span class="full"> <b>I</b>nter<b>a</b>ctive <b>P</b>lanning</span></a><h1 data-h="title" role="button" tabindex="0" title="${esc(title)}: click to rename this session">${hd.title ? esc(title) : ""}</h1>${hd.phase && p.phase ? `<span class="phase">${esc(p.phase)}</span>` : ""}${hd.rounds ? `<ol class="rounds" aria-label="Rounds">${order.map(([k, t], i) => `<li class="${i === ri ? "on" : i < ri ? "done" : ""}"${i === ri ? ' aria-current="step"' : ""}>${t}${i === ri ? ` <small class="elapsed"></small>` : ""}</li>`).join("")}</ol>` : ""}${hd.timer ? `<span class="timer" role="timer"></span>` : ""}<span class="saved" title="Saved in this browser">✓</span>${hd.code ? `<button class="code" data-h="qr" title="The room code: show it big (Q)">${H.code}</button>` : ""}
      <span class="tools">${L.tools.map(k => { const on = toolOn[k]; return `<button data-h="${k}" title="${tool[k][1]}" aria-label="${tool[k][1]}"${on != null ? ` aria-pressed="${on}"` : ""} class="${on ? "on" : ""}${k === "sound" && !prefs.sound ? " off" : ""}">${tool[k][0]}</button>`; }).join("")}</span></header>
    ${editing ? layoutBar(L) : ""}
    <div class="stage">${area("main")}<svg class="deps" aria-hidden="true"></svg></div>
    ${sideOn ? `<aside class="side">${area("side")}</aside>` : ""}${prefs.present ? `<div class="presentbar">${BLOCK.next(ctx)}<button class="btn" data-h="present" title="Presenter mode (P)">Leave presenter mode</button></div>` : ""}</div>`;   // presenter mode hides the side panel, so the way on (and out) floats in the corner
  const stg = $(".stage"); if (stg) { stg.scrollTop = sc[0]; stg.scrollLeft = sc[1]; }
  // the board is sized to the stage as it was; a new layout, presenter mode or the side panel folding away changes the
  // stage, so it is drawn once more to fit (once: a second difference, from a scroll bar coming and going, is let be)
  if (stg && boardFor && $(".board:not(.net)") && Math.abs(stg.clientWidth - boardFor) > 1 && !redrawn) { redrawn = true; renderHost(); } else redrawn = false;
  // the cards glide from where they were to where they are now
  for (const el of document.querySelectorAll(".board [data-card]")) { const b = before.get(el.dataset.card); if (!b) continue; const a = el.getBoundingClientRect(), dx = b.left - a.left, dy = b.top - a.top; if (Math.abs(dx) > 1 || Math.abs(dy) > 1) el.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: "none" }], { duration: 450, easing: "cubic-bezier(.2,.7,.2,1)" }); }
  if (w.rows && prefs.view === "time") { clearTimeout(lineT); lineT = setTimeout(() => { critLine(); if (sel) selectCard(sel, false); }, 470); }   // after the cards have glided into place
}
function welcome() { const q = joinLink(), link = q || (invite ? invite.link : here() + "#room=" + H.code); return `<div class="welcome"><div>${qrSVG(link, { ecl: "L", px: 4 })}</div><div><h2>Join the room</h2><p>${q ? joinSay() : invite ? "Scan with your phone's camera, then hold your phone's reply up to this screen." : "Open a phone on this computer, or invite phones from anywhere."}</p><div class="bigcode">${H.code}</div><p class="row"><button class="btn main" data-h="local">Open a phone here</button>${q ? "" : invite ? `<button class="btn" data-h="scan">Scan a reply</button><button class="btn" data-h="paste">Paste a reply</button>` : `<button class="btn" data-h="invite">Invite a phone</button>`}</p>${q ? `<p class="muted small">${net.mode === "internet" ? "Phones connect through ntfy.sh, a public relay; the plan itself goes straight from the phone to this screen." : `This computer is serving the room on the network at ${esc(net.ips[0])}.`} <button class="linkish" data-h="ways">Other ways in</button></p>` : ""}</div></div>`; }
// compact: the welcome already shows the big code and the camera link, so the side panel keeps only the buttons
function joinPanel(compact) {
  const q = joinLink(); if (q && !invite && !inviting) return `<div class="join"><h3>Join on your phone</h3>${compact ? `<p class="muted" style="margin:4px 0">Scan the big code, or:</p>` : `<div title="Scan with your phone's camera">${qrSVG(q, { ecl: "L", px: 3 })}</div><p class="muted" style="margin:4px 0">${joinSay()}</p><div class="bigcode">${H.code}</div>`}<div class="row" style="justify-content:center"><button class="btn" data-h="local">Open a phone here</button><button class="btn" data-h="copyq">Copy the link</button><button class="btn" data-h="ways">Other ways in</button></div></div>`;
  return `<div class="join"><h3>Join on your phone</h3>
    ${invite ? `${compact ? "" : `<div title="Scan with your phone's camera">${qrSVG(invite.link, { ecl: "L", px: 3 })}</div>`}<p class="muted" style="margin:4px 0">Scan to join. Your phone then shows a reply: hold it up to this screen's camera, or send it here.</p>
      <div class="row" style="justify-content:center"><button class="btn" data-h="scan">Scan a reply</button><button class="btn" data-h="paste">Paste a reply</button><button class="btn" data-h="copyinv">Copy the invite</button><button class="btn" data-h="card">Print a join card</button></div>`
      : `<button class="btn" data-h="invite">${inviting ? "Making an invite…" : "Invite a phone"}</button>`}
    <p class="muted" style="margin:10px 0 4px">On this computer:</p>${compact ? "" : `<div class="bigcode">${H.code}</div>`}<div class="row" style="justify-content:center"><button class="btn" data-h="local">Open a phone here</button><button class="btn" data-h="copylocal">Copy the phone link</button></div></div>`;
}
// once people are in, the join panel folds to one line (Q brings the big code back)
function joinMini() { return `<div class="joinmini"><b>${H.code}</b><button class="btn" data-h="qr" title="The join code, big (Q)">Show the code</button><button class="btn" data-h="local">Phone here</button>${joinLink() ? "" : invite ? `<button class="btn" data-h="scan">Scan a reply</button>` : `<button class="btn" data-h="invite">Invite</button>`}<span class="netmode" title="How phones join">${net.mode === "lan" ? "on this Wi-Fi" : net.mode === "internet" ? "over the internet" : "by invite"}</span></div>`; }
// (before anyone votes the bar is empty, not half yes and half no)
function pollBox() { const v = Object.values(H.poll.votes), y = v.filter(Boolean).length, n = v.length - y, of = Object.keys(H.players).length; return `<div class="poll"><b>${esc(H.poll.q)}</b><div class="pbar${v.length ? "" : " none"}">${v.length ? `<i class="y" style="flex:${y || 0.0001}">${y ? `Yes ${y}` : ""}</i><i class="n" style="flex:${n || 0.0001}">${n ? `No ${n}` : ""}</i>` : ""}</div><small class="muted">${H.poll.open ? `${v.length}${of ? ` of ${of}` : ""} voted · voting is open on the phones` : `voting closed · ${y} yes, ${n} no`}</small>${!H.poll.open ? ` <button class="btn" data-h="nopoll">Clear</button>` : ""}</div>`; }
// the spotlight: one piece of work everyone looks at; with fist of five, the room's confidence in it
function spotBox() { const n = H.spotlight, f = H.fist && H.fist.n === n ? H.fist : null, v = f ? Object.values(f.votes) : [], avg = v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
  return `<div class="spot"><b>Discussing: ${esc(nm(n))}</b>${f ? `<span class="fists">${[0, 1, 2, 3, 4, 5].map(k => `<i title="${v.filter(x => x === k).length} at ${k}" style="height:${8 + v.filter(x => x === k).length * 10}px">${k}</i>`).join("")}</span><small>${v.length ? `confidence ${avg.toFixed(1)} of 5 from ${v.length}` : "waiting for votes"}</small>` : bold("fist") ? `<button class="btn" data-h="fist">Fist of five</button>` : ""}<button class="btn" data-h="unspot">Done discussing</button></div>`; }
// the assistant: what it would take to make a late milestone, as the fewest people added, best value first
let apMemo = ["", null];
function assistantBox(w) {
  const late = w.milestones.filter(m => m.due != null && m.late > 0)[0]; if (!late) return "";
  const key = JSON.stringify(H.acts) + (H.pv || 0) + late.n; if (apMemo[0] !== key) apMemo = [key, autoPull(H.packet, H, H.packet.start, calNow(), late.n)]; const ap = apMemo[1]; if (!ap || !ap.steps.length) return `<div class="assist"><h3>Make the date</h3><p class="muted">Adding people doesn't recover ${esc(nm(late.n))}: the logic or the constraints have to change.</p></div>`;
  const cost = ap.steps.reduce((t, s) => { const a = H.packet.acts.find(x => x.n === s.n), rate = (H.packet.crews || {})[a.c] && H.packet.crews[a.c].rate; return t + (rate ? (s.k * s.d - a.k * a.d) * 8 * rate : 0); }, 0);
  return `<div class="assist"><h3>Make the date</h3><p>${ap.made ? `${esc(nm(late.n))} makes ${dayShort(ap.due)}` : `${esc(nm(late.n))} gets to ${dayShort(ap.at)}`} with:</p><ul>${ap.steps.map(s => { const a = H.packet.acts.find(x => x.n === s.n); return `<li><b>${cardLink(s.n)}</b>: ${a.k} → ${s.k} people, ${a.d} → ${dayz(s.d)}</li>`; }).join("")}</ul>${cost ? `<p class="muted">about ${money(cost)} more crew time</p>` : ""}<button class="btn main" data-h="applyassist">Apply</button></div>`;
}
// one click deeper: each thing the simple screen leaves out, as a line that opens it. What needs the room now (the
// assistant, when a milestone is late in the Plan round) stays out in the open
function detailsBox(ctx) {
  const w = ctx.w, ends = w.rows ? openEnds(actsNow()) : [], over = w.rows ? overLimit(actsNow(), w, calNow(), H.packet.crews) : [], since = Math.max(0, H.log.length - H.mark), L = layout(), shown = id => L.main.includes(id) || L.side.includes(id);
  const late = w.rows && w.milestones.find(m => m.due != null && m.late > 0), fin = w.rows ? `${dayShort(w.finish)}${late ? `, ${esc(nm(late.n))} ${dayz(late.late)} late` : ""}` : "";
  const line = (h, t, n, sub) => `<button class="drill" data-h="${h}"><span><b>${t}</b>${sub ? `<small>${sub}</small>` : ""}</span>${n != null ? `<i class="${n ? "n" : "n zero"}">${n}</i>` : ""}<em aria-hidden="true">›</em></button>`;
  return `<div class="details">${H.round === "plan" && bold("assistant") && !shown("assistant") ? assistantBox(w) : ""}<h3>One click deeper</h3>
    ${shown("checks") ? "" : line("d-checks", "Checks", over.length + ends.length, [over.length ? `${over.length} trade${over.length === 1 ? "" : "s"} over the limit` : "", ends.length ? `${ends.length} loose end${ends.length === 1 ? "" : "s"}` : ""].filter(Boolean).join(", ") || "nothing to look at")}
    ${shown("feed") ? "" : line("d-feed", "Latest changes", since, since ? "this round" : "none this round")}
    ${shown("finish") || shown("banner") ? "" : line("d-finish", "Finish and chance", null, fin)}
    ${shown("crews") || !w.rows ? "" : line("d-crews", "People on site", null, "by week, by trade")}
    ${shown("tools") ? "" : line("d-tools", "Room controls", null, `clock, undo, freeze, pause, try it, vote${H.undo.length ? ` · ${H.undo.length} to undo` : ""}`)}</div>`;
}
// a block of the full screen, opened as a sheet from the simple one
let lastCtx = null;
function blockSheet(id, title) {
  const html = lastCtx ? BLOCK[id](lastCtx) : "", titled = /^\s*<div[^>]*>\s*<h3/.test(html); const s = sheet(`${titled ? "" : `<h3>${title}</h3>`}<div class="blocksheet">${html || `<p class="muted">Nothing here just now.</p>`}</div>`);
  s.addEventListener("click", e => { const c = e.target.closest("[data-card]"); if (c) { s.remove(); selectCard(c.dataset.card); cardSheet(c.dataset.card); } });
}
// what needs looking at: loose ends, and crews over their limit with what could move
function checksBox(w) {
  const ends = openEnds(actsNow()), over = overLimit(actsNow(), w, calNow(), H.packet.crews); if (!ends.length && !over.length) return "";
  const byN = new Map(); for (const e of ends) byN.set(e.n, [...(byN.get(e.n) || []), e.why]); const endList = [...byN];
  return `<div class="checks"><h3>Checks</h3>${over.length ? `<h4>More people than allowed</h4>` : ""}${over.map(o => `<p><b>${esc(o.crew)}</b>: up to ${o.peak} people from ${dayShort(o.from)}, over their limit of ${o.limit} on ${dayz(o.days)}.${o.movers.length ? ` It could move: ${o.movers.map(m => `${cardLink(m.n)} (${spare(m.float)})`).join(", ")}.` : ""}</p>`).join("")}${endList.length ? `<h4>Loose ends</h4>` : ""}${endList.slice(0, 5).map(([n, why]) => `<p>${cardLink(n)}: ${esc(why.join("; "))}</p>`).join("")}${endList.length > 5 ? `<p class="muted">and ${endList.length - 5} more</p>` : ""}</div>`;
}
// a piece of work named in the side panel opens its card, as the card on the board does
const cardLink = n => H.packet.acts.some(a => a.n === n) ? `<button class="linkish cardlink" data-card="${esc(n)}" title="Open ${esc(nm(n))}">${esc(nm(n))}</button>` : esc(said(n));
function feedBox() { const L = H.log.slice(-6).reverse(); if (!L.length) return ""; const since = H.log.length - H.mark; return `<div class="feed"><h3>Latest${since > 0 ? ` <small class="muted">${since} change${since === 1 ? "" : "s"} this round · <button class="linkish" data-h="since">see them</button></small>` : ""}</h3>${L.map(l => `<p><b>${esc(l[1])}</b> ${l[3] ? cardLink(l[3]) + ": " : ""}${esc(l[4] || l[2])} <small class="muted">${ftime(new Date(l[0]))}</small></p>`).join("")}</div>`; }
// the find matches a name whatever its case
const found = a => !!find && a.n.toLowerCase().includes(find.toLowerCase());
// the timeline: a lane for each trade (or area), each piece of work a card from its start to its finish. LW is the lanes'
// label column, narrower on a small screen (plan.css): the due lines, today and the weekends start where it ends
function board(w) {
  const p = H.packet, acts = p.acts, R = w.rows, st = $(".stage"), cal = calNow(), LW = innerWidth <= 900 ? 110 : 170, cs = st && getComputedStyle(st), inner = st ? st.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) : innerWidth - 392, width = Math.max(420, (inner - 8 - LW) * prefs.zoom);
  boardFor = st ? st.clientWidth : -1;   // the stage's width this was drawn for: drawHost draws again if the stage turns out wider or narrower
  const now = today(), days = [...R.values()];
  let d0 = Math.min(p.start, ...days.map(r => r.es)) - 2, d1 = Math.max(w.finish, ...acts.filter(a => a.due != null && a.due <= w.finish + 21).map(a => a.due)) + 9;   // the work fills the board; a due far beyond it is noted at the edge
  if (prefs.ahead) { const from = Math.max(d0, Math.min(now, w.finish - 42)); d0 = from - 1; d1 = from + 43; }
  const ppd = width / (d1 - d0), X = d => (d - d0) * ppd, inView = r => r.ef >= d0 && r.es <= d1;
  const keyOf = a => prefs.group === "area" ? (a.a || "No area") : crewOf(a), tradeColour = new Map([...new Set(acts.map(crewOf))].map((c, i) => [c, COLOURS[i % COLOURS.length]]));
  const lanesOrder = [...new Set(acts.slice().sort((a, b) => R.get(a.n).es - R.get(b.n).es).map(keyOf))];
  const every = Math.max(1, Math.ceil(52 / (ppd * 7)));   // a label every week, or every second or third when the board is zoomed out
  let axis = ""; for (let d = d0; d <= d1; d++) { const dt = new Date(d * 864e5); if (dt.getUTCDate() === 1) axis += `<b class="mo" style="left:${X(d)}px">${fmonth(dt)}</b>`; if (((d % 7) + 10) % 7 === 0 && Math.floor((d - d0) / 7) % every === 0) axis += `<span style="left:${X(d)}px">${dayShort(d)}</span>`; }
  // weekends and holidays, shaded (when the board is wide enough to show them)
  let off = ""; if (ppd >= 2.5) for (let d = d0; d <= d1; d++) if (!cal.works(d)) { let e = d; while (e + 1 <= d1 && !cal.works(e + 1)) e++; off += `<i style="left:${LW + X(d)}px;width:${(e - d + 1) * ppd}px"></i>`; d = e; }
  const recent = H.moved && Date.now() - H.moved.at < 1200 ? H.moved.n : null, hold = new Set(holders(w)), touched = new Set(Object.entries(H.acts).filter(([, s]) => s.by).map(([n]) => n));
  const buy = H.round === "plan" ? bestBuy(actsNow(), R) : null, near = nearCritical(w), vr = variance(p, w, cal).per, crit = mc && mc.crit || {};
  const heat = new Map(); if (bold("heat")) for (const l of H.log) if (l[3]) heat.set(l[3], (heat.get(l[3]) || 0) + 1);
  const totalRows = lanesOrder.reduce((t, c) => t + Math.max(1, acts.filter(a => keyOf(a) === c).length), 0), RH = totalRows > 18 ? 40 : 56;
  const pulse = H.pulse && Date.now() - H.pulse.at < 1500 ? H.pulse.crew : null;
  const lanes = lanesOrder.map(c => {
    const mine = acts.filter(a => keyOf(a) === c).map(a => ({ a, r: R.get(a.n) })).filter(x => inView(x.r)).sort((x, y) => x.r.es - y.r.es), rows = [];
    const who = prefs.group === "trade" ? Object.values(H.players).filter(x => x.crew === c) : [], allReady = who.length && who.every(x => x.ready);
    const label = `<div class="who" data-lane="${esc(c)}" title="Fold or unfold this lane">${esc(c)}${allReady && !["lobby", "done"].includes(H.round) ? ` <span class="ok">✓</span>` : ""}<small>${(k => k || !mine.length ? pieces(k) : `${mine.length} milestone${mine.length === 1 ? "" : "s"}`)(mine.filter(x => !x.a.m).length)}${prefs.group === "trade" && hold.has(c) ? " · critical" : ""}</small><span class="dots">${who.map(x => `<span class="dot" style="background:${x.colour}" title="${esc(x.name)}">${esc(initials(x.name))}</span>`).join("")}</span></div>`;
    if (prefs.collapsed[c] && mine.length) { const s0 = Math.min(...mine.map(x => x.r.es)), s1 = Math.max(...mine.map(x => x.r.ef)); return `<div class="lane folded${pulse === c ? " active" : ""}" data-crew="${esc(c)}">${label}<div class="track"><div class="summary" style="left:${X(s0)}px;width:${Math.max(8, (s1 - s0 + 1) * ppd)}px;--trade:${tradeColour.get(c) || "#999"}"></div></div></div>`; }
    for (const it of mine) { const L = X(it.r.es), bw = Math.max(34, (it.r.ef - it.r.es + 1) * ppd); const words = Math.max(7.4 * nm(it.a.n).length + 18, 6.2 * (dayz(it.r.d).length + span(it.r.es, it.r.ef).length + (it.a.o || "").length + 6)); it.out = !it.a.m && bw < Math.min(160, 8.4 * nm(it.a.n).length + 34); const Rr = L + (it.out ? bw + 8 + Math.min(340, words) : bw) + 4; let k = rows.findIndex(e => e <= L); if (k < 0) { k = rows.length; rows.push(0); } rows[k] = it.a.m ? L + 150 : Rr; it.row = k; }
    return `<div class="lane${prefs.group === "trade" && hold.has(c) ? " holds" : ""}${pulse === c ? " active" : ""}" data-crew="${esc(c)}" style="height:${16 + Math.max(1, rows.length) * RH}px">${label}<div class="track">${mine.map(({ a, r, row, out }) => {
      const s = H.acts[a.n] || {}, open = (s.constraints || []).filter(c => !c.cleared).length, top = 8 + row * RH, hit = found(a), dim = find && !hit;
      const tip = `${nm(a.n)}${a.m ? `: milestone, ${dayShort(r.es)}${a.due != null ? `, due ${dayShort(a.due)}` : ""}` : `: ${r.d} working day${r.d === 1 ? "" : "s"}, ${dayShort(r.es)} to ${dayShort(r.ef)}, ${r.critical ? "critical" : spare(r.float)}${open ? `, ${open} in the way` : ""}`}`;
      if (a.m) { const ms = w.milestones.find(m => m.n === a.n); return `<div class="card ms${ms && ms.late ? " late" : ""}${dim ? " dim" : ""}${H.spotlight === a.n ? " spot" : ""}${X(r.es) > width - 260 ? " flip" : ""}" data-card="${esc(a.n)}" title="${esc(tip)}" aria-label="${esc(tip)}" tabindex="-1" style="left:${X(r.es)}px;top:${top}px"><i></i><b>${esc(nm(a.n))}</b><small>${dayShort(r.es)}${a.due != null ? ` · due ${dayShort(a.due)}${ms && ms.late ? ` · ${dayz(ms.late)} late` : ""}` : ""}</small></div>`; }
      const fog = bold("fog") && H.round === "pull" && !touched.has(a.n), v = vr[a.n] || 0, ghost = a.es != null && (a.es !== r.es || a.ef !== r.ef) ? `<div class="ghost" style="left:${X(a.es)}px;width:${Math.max(30, (a.ef - a.es + 1) * ppd)}px;top:${top}px;height:${RH - 10}px" title="${esc(a.n)} as it came in: ${dayShort(a.es)} to ${dayShort(a.ef)}"></div>` : "";
      const xc = addedCost(a), appr = xc && a.o ? approver(a.o, xc) : null, needs = appr && appr !== a.o;
      return ghost + `<div class="card${out ? " out" : ""}${r.critical ? " crit" : near.has(a.n) ? " near" : ""}${recent === a.n ? " moved" : ""}${s.promise === true ? " promised" : s.promise === false ? " refused" : ""}${hit ? " hit" : ""}${dim ? " dim" : ""}${fog ? " fog" : ""}${(heat.get(a.n) || 0) >= 3 ? " hot" : ""}${H.spotlight === a.n ? " spot" : ""}${sel === a.n ? " sel" : ""}" data-card="${esc(a.n)}" title="${esc(tip)}" aria-label="${esc(tip)}" tabindex="-1" style="left:${X(r.es)}px;width:${Math.max(34, (r.ef - r.es + 1) * ppd)}px;top:${top}px;height:${RH - 6}px;--trade:${tradeColour.get(crewOf(a))}">
        <b>${buy && buy.n === a.n ? "★ " : ""}${esc(nm(a.n))}${H.notes[a.n] ? " ✎" : ""}${a.risks ? ` <span class="risk" title="${esc(a.risks.map(k => `${k.what} (${Math.round(k.chance * 100)}%)`).join("; "))}">⚠</span>` : ""}</b><small>${open ? `<span class="flag">${open} in the way</span>` : ""}${needs ? `<span class="flag appr" title="${money(xc)} more crew time: over ${esc(a.o)}'s limit">needs ${esc(appr)}</span>` : ""}${dayz(r.d)} · ${span(r.es, r.ef)}${a.o ? ` · ${esc(a.o)}` : ""}${v ? ` <em class="var ${v > 0 ? "up" : "dn"}">${v > 0 ? "+" : "−"}${dayz(Math.abs(v))}</em>` : ""}${crit[a.n] != null && !r.critical && crit[a.n] >= 0.25 ? ` · critical in ${Math.round(crit[a.n] * 100)}% of runs` : ""}${buy && buy.n === a.n ? ` · one more person saves ${dayz(buy.gain)}` : ""}</small></div>`; }).join("")}</div></div>`;
  }).join("");
  const far = acts.filter(a => a.m && a.due != null && a.due > d1), dues = acts.filter(a => a.m && a.due != null && a.due >= d0 && a.due <= d1).map(a => `<div class="dueline" style="left:${LW + X(a.due)}px"><span>${esc(nm(a.n))} due ${dayShort(a.due)}</span></div>`).join("") +
    (far.length ? `<div class="farline">${far.map(a => `${esc(nm(a.n))} due ${dayShort(a.due)} →`).join("<br>")}</div>` : "") + (now > d0 && now < d1 ? `<div class="today" style="left:${LW + X(now)}px"><span>today</span></div>` : "");
  return `<div class="board${RH < 56 ? " compact" : ""}" style="width:${width + LW}px;min-width:100%"><div class="offdays">${off}</div><div class="axis">${axis}</div>${lanes}${dues}<svg class="critline" aria-hidden="true"></svg></div>`;
}
// the critical path as one red line through its cards, left to right
function critLine() {
  const b = $(".board"), svg = b && b.querySelector(".critline"); if (!svg) return; const box = b.getBoundingClientRect(), pts = [];
  for (const el of b.querySelectorAll(".card.crit")) { const r = el.getBoundingClientRect(); pts.push([r.left - box.left, r.right - box.left, r.top - box.top + r.height / 2]); }
  pts.sort((a, b2) => a[0] - b2[0]); svg.setAttribute("width", b.scrollWidth); svg.setAttribute("height", b.scrollHeight);
  svg.innerHTML = pts.slice(1).map((p, i) => { const q = pts[i]; return `<path d="M${q[1]} ${q[2]} C${q[1] + 24} ${q[2]} ${p[0] - 24} ${p[2]} ${p[0]} ${p[2]}"/>`; }).join("");
}
// a card's links: arrows from what it waits for, and to what waits for it
function selectCard(n, scroll = true) {
  sel = n; const st = $(".stage"), svg = st && st.querySelector("svg.deps"); if (!svg) return; for (const el of st.querySelectorAll(".sel[data-card]")) el.classList.remove("sel");
  const el = st.querySelector(`.board [data-card="${CSS.escape(n)}"]`); if (!el) { svg.innerHTML = ""; return; } el.classList.add("sel"); if (scroll) { if (el.focus && !$(".sheet")) el.focus({ preventScroll: true }); el.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" }); }   // focused too, so a screen reader says which card
  const acts = actsNow(), me2 = acts.find(a => a.n === n), box = st.getBoundingClientRect(), at = x => { const c = st.querySelector(`.board [data-card="${CSS.escape(x)}"]`); if (!c) return null; const r = c.getBoundingClientRect(); return { l: r.left - box.left + st.scrollLeft, r: r.right - box.left + st.scrollLeft, y: r.top - box.top + st.scrollTop + r.height / 2 }; };
  const t = at(n), lines = []; svg.setAttribute("width", st.scrollWidth); svg.setAttribute("height", st.scrollHeight);
  for (const [pn, type] of (me2 && me2.l) || []) { const f = at(pn); if (f && t) lines.push(`<path class="${type === "SS" ? "ss" : ""}" d="M${type === "SS" ? f.l : f.r} ${f.y} C${f.r + 40} ${f.y} ${t.l - 40} ${t.y} ${t.l} ${t.y}"/>`); }
  for (const a of acts) if ((a.l || []).some(x => x[0] === n)) { const f = at(a.n); if (f && t) lines.push(`<path class="out" d="M${t.r} ${t.y} C${t.r + 40} ${t.y} ${f.l - 40} ${f.y} ${f.l} ${f.y}"/>`); }
  svg.innerHTML = `<defs><marker id="dh" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z"/></marker></defs>` + lines.join("");
}
// people on site, week by week, stacked by trade, against each trade's limit
function crewChart(w) {
  const acts = actsNow(), load = crewLoad(acts, w.rows, calNow()); if (!load.size) return "";
  const weeks = new Map(); for (const [d, m] of load) { const wk = d - ((d % 7) + 10) % 7; const x = weeks.get(wk) || {}; for (const [c, n] of Object.entries(m)) x[c] = Math.max(x[c] || 0, n); weeks.set(wk, x); }
  const list = [...weeks].sort((a, b) => a[0] - b[0]), trades = [...new Set(H.packet.acts.map(crewOf))], top = Math.max(1, ...list.map(([, x]) => Object.values(x).reduce((a, b) => a + b, 0)));
  const colour = new Map(trades.map((c, i) => [c, COLOURS[i % COLOURS.length]])), limits = H.packet.crews || {}, over = [];
  const peak = new Map(); for (const [wk, x] of list) for (const [c, n] of Object.entries(x)) if (limits[c] && limits[c].limit && n > limits[c].limit && n > (peak.get(c) || [0])[0]) peak.set(c, [n, wk]);
  for (const [c, [n, wk]] of peak) over.push(`${c} ${n} of ${limits[c].limit} (week of ${dayShort(wk)})`);
  const every = Math.max(1, Math.ceil(list.length / (LAY.areaOf(layout(), "crews") === "side" ? 5 : 14)));   // a long job's weeks are labelled every second or third, so the dates don't run into each other
  const bars = list.map(([wk, x], i) => `<div class="cw" title="Week of ${dayShort(wk)}: ${esc(Object.entries(x).map(([c, n]) => `${c} ${n}`).join(", "))}">${trades.filter(c => x[c]).map(c => `<i style="height:${x[c] / top * 100}%;background:${colour.get(c)}"></i>`).join("")}${i % every ? "" : `<span>${dayShort(wk)}</span>`}</div>`).join("");
  return `<div class="crews"><h3>People on site, by week</h3><p class="muted crewsub">At most ${top} on site in a week${over.length ? `. Over the limit: ${esc(over.slice(0, 3).join("; "))}` : ""}.</p><div class="cwrap">${bars}</div><div class="legend">${trades.map(c => `<span><i style="background:${colour.get(c)}"></i>${esc(c)}</span>`).join("")}</div></div>`;
}
// the network: each piece of work a box in the column of its longest chain of predecessors, arrows for what waits
function network(w) {
  const acts = actsNow(), by = new Map(acts.map(a => [a.n, a])), depth = new Map(), d = n => { if (depth.has(n)) return depth.get(n); depth.set(n, 0); const a = by.get(n); const v = a ? Math.max(0, ...a.l.filter(x => by.has(x[0])).map(x => d(x[0]) + 1)) : 0; depth.set(n, v); return v; };
  for (const a of acts) d(a.n); const cols = Math.max(...depth.values()) + 1, colRows = new Map(), pos = new Map(), BW = 168, BH = 70, GX = 52, GY = 16;
  for (const a of acts.slice().sort((x, y) => w.rows.get(x.n).es - w.rows.get(y.n).es)) { const c = depth.get(a.n), r = colRows.get(c) || 0; colRows.set(c, r + 1); pos.set(a.n, [20 + c * (BW + GX), 20 + r * (BH + GY)]); }
  const H2 = 40 + Math.max(...colRows.values()) * (BH + GY), W2 = 40 + cols * (BW + GX), st = $(".stage"), fit = st ? Math.min(1, Math.max(0.85, (st.clientWidth - 48) / W2)) : 1;   // Fit: the whole network when it can still be read, else scroll
  let arrows = "", boxes = "";
  for (const a of acts) for (const [p, type] of a.l) { if (!pos.has(p)) continue; const [x1, y1] = pos.get(p), [x2, y2] = pos.get(a.n), crit = w.rows.get(a.n).critical && w.rows.get(p).critical;
    arrows += `<path d="M${x1 + BW} ${y1 + BH / 2} C${x1 + BW + GX / 2} ${y1 + BH / 2} ${x2 - GX / 2} ${y2 + BH / 2} ${x2} ${y2 + BH / 2}" fill="none" stroke="${crit ? "#c62828" : "#999"}" stroke-width="${crit ? 2.5 : 1.5}"${type === "SS" ? ' stroke-dasharray="6 4"' : ""} marker-end="url(#ah)"/>`; }
  for (const a of acts) { const [x, y] = pos.get(a.n), r = w.rows.get(a.n), hit = found(a), lit = H.spotlight === a.n || sel === a.n;
    boxes += `<g class="nb${find && !hit ? " dim" : ""}${r.critical ? " crit" : ""}" data-card="${esc(a.n)}" tabindex="-1"><title>${esc(nm(a.n))}${a.m ? "" : `: ${dayz(r.d)}, ${r.critical ? "critical" : spare(r.float)}`}</title><rect x="${x}" y="${y}" width="${BW}" height="${BH}" rx="${a.m ? 28 : 8}" fill="${r.critical ? "#fdecec" : "#f3f9fa"}" stroke="${hit || H.spotlight === a.n ? "#d1007a" : sel === a.n ? "#007a8f" : r.critical ? "#c62828" : "#007a8f88"}" stroke-width="${hit || lit ? 4 : 2}"/><text x="${x + 12}" y="${y + 23}" class="nt">${esc(nm(a.n).length > 21 ? nm(a.n).slice(0, 20) + "…" : nm(a.n))}</text><text x="${x + 12}" y="${y + 43}" class="ns">${a.m ? `milestone · ${dayShort(r.es)}` : `${dayz(r.d)} · ${span(r.es, r.ef)}`}</text><text x="${x + 12}" y="${y + 60}" class="ns${r.critical ? " c" : ""}">${r.critical ? "critical" : spare(r.float)}</text></g>`; }
  return `<div class="board net"><svg viewBox="0 0 ${W2} ${H2}" width="${Math.round(W2 * prefs.zoom * fit)}" height="${Math.round(H2 * prefs.zoom * fit)}"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#777"/></marker></defs>${arrows}${boxes}</svg><p class="muted netkey">Each piece of work in the column after what it waits for. A solid line waits for the finish; a dashed one starts part way through. Red is the critical path.</p></div>`;
}
// ===================================================================== the wall
// The room's first view, as a pull plan goes up on a real wall: each piece of work a sticky note in the week it starts,
// in its trade's lane (or its area's); milestones are notes of their own shape along the top. Drag a note to another
// week or lane and the plan follows; drag from a note's dot to another note and that one waits for it; tap a note to
// change its words and days; double-tap the wall (or + Note, or Shift+N) to throw a new note up. The critical path
// still runs underneath: a note can't go earlier than what it waits for, and says what holds it.
// Everything a note does lives in H.acts (so undo, the phones, the results and Xtrůd see it): a new note is
// { added: { d, c, a, by } }, a note moved later carries nb (start no earlier than), a note moved to another lane
// carries crew or area. syncPacket lays these over the packet as it came in (H.base), so the rest of the room,
// which reads H.packet.acts, sees the new notes and the moves.
const mondayOf = d => d - ((d % 7) + 10) % 7;
const slug = t => String(t || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").replace(/^(\d)/, "n-$1").slice(0, 40).replace(/-+$/, "");
const laneOf = a => prefs.group === "area" ? (a.a || "No area") : crewOf(a);
const isAdded = n => !!(H.acts[n] && H.acts[n].added);
function syncPacket() {
  if (!H) return false; if (!H.base) H.base = JSON.parse(JSON.stringify(H.packet.acts));
  const cur = new Map(H.packet.acts.map(a => [a.n, a])), baseNames = new Set(H.base.map(b => b.n));
  const acts = H.base.map(b => { const s = H.acts[b.n] || {}, c = cur.get(b.n) || b, x = { ...b, due: c.due, c: s.crew ?? b.c, a: s.area ?? b.a, nb: s.nb != null ? Math.max(s.nb, b.nb ?? -Infinity) : b.nb }; if (c.dueWas !== undefined) x.dueWas = c.dueWas; return x; });
  for (const [n, s] of Object.entries(H.acts)) if (s.added && !baseNames.has(n)) acts.push({ n, a: s.area ?? s.added.a ?? "", d: s.added.d, f: null, s: null, c: s.crew ?? s.added.c ?? "", k: 0, l: [], m: false, due: null, es: null, ef: null, nb: s.nb ?? null, done: false, added: true, ...(s.added.t ? { t: s.added.t } : {}), ...(s.added.st ? { sticky: { id: s.added.st, by: s.added.by } } : {}) });
  if (JSON.stringify(acts) === JSON.stringify(H.packet.acts)) return false; H.packet.acts = acts; sendPacketAll(); return true;
}
// what holds a note where it is: the work (or gate) it waits for that ends last, or the model's own start-no-earlier
function holdOf(n) {
  const a = actsNow().find(x => x.n === n), rows = work().rows, cal = calNow(), gates = new Map((H.packet.gates || []).map(g => [g.n, g])); if (!a || !rows) return "";
  let best = null; for (const [p, type, lag] of a.l || []) { const g = gates.get(p), q = rows.get(p); const at = g ? g.by + 1 : q ? (type === "SS" ? cal.add(q.es, lag || 0) : cal.add(q.ef, (lag || 0) + 1)) : null; if (at != null && (!best || at > best[1])) best = [g ? g.what || p : p, at]; }
  const b = (H.base || []).find(x => x.n === n); if (b && b.nb != null && (!best || b.nb > best[1])) return `the model's start date, ${dayShort(b.nb)}`;
  return best ? best[0] : "the start of the job";
}
function wallDone(before, line, n) { if (n) H.moved = { n, at: Date.now() }; pushUndo(before); remember(line); syncPacket(); save(); renderHost(); broadcast(); }
const wallBusy = () => { if (replay) { toast("The session is replaying: stop it to change the wall"); return true; } return false; };
// a new note: in a week and a lane, with words and days; by the host, or by a phone ({ t: "note" })
function addNote({ text, lane, crew, area, days, week, after } = {}, by = "the host") {
  if (wallBusy()) return null; const base = slug(text) || "note"; let n = base, k = 2; while (H.packet.acts.some(a => a.n === n) || H.acts[n]) n = `${base}-${k++}`;
  if (lane != null) { if (prefs.group === "area") area = lane === "No area" ? "" : lane; else crew = lane === GC ? "" : lane; }
  if (crew === GC || crew === WATCH) crew = "";
  const before = JSON.stringify(H.acts), d = Math.max(1, Math.min(999, Math.round(+days || 5))), cal = calNow(), s = H.acts[n] = { added: { d, c: crew || "", a: area || "", by } };
  if (week != null && isFinite(week)) { const at = cal.next(Math.max(+week, H.packet.start)); if (mondayOf(at) > mondayOf(cal.next(H.packet.start))) s.nb = at; }
  const known = (after || []).filter(x => x !== n && H.packet.acts.some(a => a.n === x)); if (known.length) s.needs = known;
  if (work().error) { H.acts = JSON.parse(before); toast("That note would make a loop"); return null; }
  wallDone(before, [Date.now(), by, "note", n, `a new note${s.nb ? `, week of ${dayShort(mondayOf(s.nb))}` : ""}, ${d} days`], n); return n;
}
// to another week (start no earlier than its Monday, unless what it waits for holds it later) and/or another lane
function moveNote(n, week, lane) {
  if (wallBusy()) return; const a = H.packet.acts.find(x => x.n === n); if (!a) return;
  if (a.m) { toast("A milestone lands when its work is done: move its due date in Due dates…"); renderHost(); return; }
  const before = JSON.stringify(H.acts), s = H.acts[n] = H.acts[n] || {}, b = (H.base || []).find(x => x.n === n), said = []; let held = null;
  if (lane != null && lane !== laneOf(a)) { const k = prefs.group === "area" ? "area" : "crew", v = prefs.group === "area" ? (lane === "No area" ? "" : lane) : (lane === GC ? "" : lane), was = b ? (k === "area" ? b.a : b.c) || "" : (s.added[k === "area" ? "a" : "c"] || "");
    if (v === was) delete s[k]; else s[k] = v; said.push(`to ${lane}`); }
  if (week != null) { const cal = calNow(), target = cal.next(Math.max(week, H.packet.start)); delete s.nb; syncPacket(); const r = work().rows && work().rows.get(n); if (r) {
    if (mondayOf(target) > mondayOf(r.es)) { s.nb = target; said.push(`week of ${dayShort(mondayOf(target))}`); }
    else if (mondayOf(target) < mondayOf(r.es)) { held = holdOf(n); H.blocked = { n, why: held, at: Date.now() }; said.push(`back as early as it can go, ${dayShort(r.es)}`); } } }
  if (!Object.keys(s).length) delete H.acts[n];
  if (JSON.stringify(H.acts) === before) { if (held) toast(`${nm(n)} can't start earlier: it waits for ${nm(held)}`); syncPacket(); renderHost(); return; }
  wallDone(before, [Date.now(), "the host", "move", n, `moved ${said.join(", ")}`], n); if (held) toast(`${nm(n)} can't start earlier: it waits for ${nm(held)}`);
}
// "to waits for from": a link drawn on the wall. A loop is refused, as it is from a phone
function linkNotes(from, to) {
  if (wallBusy() || !from || !to || from === to) return false; const a = actsNow().find(x => x.n === to); if (!a || !H.packet.acts.some(x => x.n === from)) return false;
  const cur = (a.l || []).map(x => x[0]); if (cur.includes(from)) { toast(`${nm(to)} already waits for ${nm(from)}`); return false; }
  const before = JSON.stringify(H.acts), s = H.acts[to] = H.acts[to] || {}; s.needs = [...cur, from];
  const w = work(); if (w.error) { H.acts = JSON.parse(before); toast("That would make a loop: " + w.error); renderHost(); return false; }
  wallDone(before, [Date.now(), "the host", "set", to, `waits for ${s.needs.join(", ")}`], to); return true;
}
function unlinkNotes(from, to) {
  if (wallBusy()) return; const a = actsNow().find(x => x.n === to); if (!a) return; const before = JSON.stringify(H.acts), s = H.acts[to] = H.acts[to] || {};
  s.needs = (a.l || []).map(x => x[0]).filter(x => x !== from); if (s.overlap) delete s.overlap[from]; wallDone(before, [Date.now(), "the host", "set", to, `no longer waits for ${from}`], to);
}
// only a note thrown up in the room comes off the wall: Xtrůd's work is changed in the model
function deleteNote(n) {
  if (wallBusy()) return; if (!isAdded(n)) { toast("Work from Xtrůd stays on the wall: change it in the model"); renderHost(); return; }
  const before = JSON.stringify(H.acts); delete H.acts[n]; for (const s of Object.values(H.acts)) { if (s.needs) s.needs = s.needs.filter(x => x !== n); if (s.overlap) delete s.overlap[n]; }
  delete H.notes[n]; if (H.spotlight === n) H.spotlight = null; if (sel === n) sel = null; wallDone(before, [Date.now(), "the host", "delete", "", `took ${n} off the wall`]);
}
// a new note's words are its name (as Sprout will spell it); work from Xtrůd keeps its name, and its words are the note on it
function noteWords(n, text) {
  if (!isAdded(n)) { const t = String(text || "").trim().slice(0, 400); if ((H.notes[n] || "") === t) return n; if (t) H.notes[n] = t; else delete H.notes[n]; save(); renderHost(); live(); return n; }
  const base = slug(text); if (!base || base === n) return n; let nn = base, k = 2; while (H.packet.acts.some(a => a.n === nn) || H.acts[nn]) nn = `${base}-${k++}`;
  const before = JSON.stringify(H.acts); H.acts[nn] = H.acts[n]; delete H.acts[n]; for (const s of Object.values(H.acts)) { if (s.needs) s.needs = s.needs.map(x => x === n ? nn : x); if (s.overlap && s.overlap[n] != null) { s.overlap[nn] = s.overlap[n]; delete s.overlap[n]; } }
  if (H.notes[n]) { H.notes[nn] = H.notes[n]; delete H.notes[n]; } if (H.spotlight === n) H.spotlight = nn; if (sel === n) sel = nn;
  wallDone(before, [Date.now(), "the host", "rename", nn, `was ${n}`], nn); return nn;
}
function noteDays(n, days) {
  const a = H.packet.acts.find(x => x.n === n); if (!a || a.m || wallBusy()) return; const d = Math.max(1, Math.min(999, Math.round(+days))); if (!isFinite(d)) return;
  const s = H.acts[n] || {}; if ((s.days ?? a.d) === d) return; const before = JSON.stringify(H.acts); (H.acts[n] = s).days = d; wallDone(before, [Date.now(), "the host", "set", n, `${d} days`], n);
}
let wallGeo = null, wallDrag = null, wallTap = null, linkFrom = null;
function wall(w) {
  const p = H.packet, acts = p.acts, R = w.rows, cal = calNow(), st = $(".stage"), cs = st && getComputedStyle(st), inner = st ? st.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) : innerWidth - 392, LW = innerWidth <= 900 ? 110 : 150;
  boardFor = st ? st.clientWidth : -1;
  const ms = acts.filter(a => a.m), now = today(), W0 = mondayOf(Math.min(cal.next(p.start), ...[...R.values()].map(r => r.es)));
  const W1 = mondayOf(Math.max(w.finish, ...ms.filter(a => a.due != null && a.due <= w.finish + 28).map(a => a.due))) + 7, weeks = []; for (let d = W0; d <= W1; d += 7) weeks.push(d);   // a spare week at the end, to throw notes into
  const CW = Math.round(Math.max(100 * prefs.zoom, Math.min(250 * prefs.zoom, (inner - LW - 4) / weeks.length))), NW = CW - 16, NH = 96, GAP = 8, X = d => LW + (d - W0) / 7 * CW;
  const colour = new Map([...new Set(acts.map(crewOf))].map((c, i) => [c, COLOURS[i % COLOURS.length]])), hold = new Set(holders(w)), near = nearCritical(w), recent = H.moved && Date.now() - H.moved.at < 1200 ? H.moved.n : null;
  const lanes = [...new Set(acts.filter(a => !a.m).sort((a, b) => R.get(a.n).es - R.get(b.n).es || a.n.localeCompare(b.n)).map(laneOf))];
  if (prefs.group === "trade") for (const x of Object.values(H.players)) if (x.crew && x.crew !== WATCH && !lanes.includes(x.crew)) lanes.push(x.crew);   // a trade in the room gets a lane, even with no work yet
  const pos = new Map(), rowsOut = []; let y = 34;
  const place = (list, key, label) => { const cols = new Map(); for (const a of list.sort((x, z) => R.get(x.n).es - R.get(z.n).es || x.n.localeCompare(z.n))) { const c = mondayOf(R.get(a.n).es), i = (cols.get(c) || 0); cols.set(c, i + 1); pos.set(a.n, { x: X(c) + 8, y: y + 10 + i * (NH + GAP), a }); }
    const h = Math.max(96, 20 + Math.max(1, ...cols.values()) * (NH + GAP)); rowsOut.push({ key, label, y, h }); y += h; };
  place(ms, "", "Milestones"); for (const k of lanes) place(acts.filter(a => !a.m && laneOf(a) === k), k, k);
  wallGeo = { W0, CW, LW, weeks, lanes: rowsOut, pos };
  const blocked = H.blocked && Date.now() - H.blocked.at < 6000 ? H.blocked : null;
  const notes = [...pos].map(([n, { x, y: top, a }]) => { const r = R.get(n), s = H.acts[n] || {}, open = (s.constraints || []).filter(c => !c.cleared).length, hit = found(a), dim = find && !hit;
    const cls = `note${a.m ? " ms" : ""}${r.critical ? " crit" : near.has(n) ? " near" : ""}${a.m && w.milestones.find(m => m.n === n && m.late) ? " late" : ""}${recent === n ? " moved" : ""}${s.promise === true ? " promised" : s.promise === false ? " refused" : ""}${hit ? " hit" : ""}${dim ? " dim" : ""}${H.spotlight === n ? " spot" : ""}${sel === n ? " sel" : ""}${s.added ? " added" : ""}${linkFrom === n ? " linking" : ""}`;
    const m = a.m && w.milestones.find(z => z.n === n), tip = a.m ? `${nm(n)}: milestone, lands ${dayShort(r.es)}${a.due != null ? `, due ${dayShort(a.due)}${m && m.late ? `, ${m.late} working days late` : ""}` : ""}` : `${nm(n)}: ${r.d} working day${r.d === 1 ? "" : "s"}, ${dayShort(r.es)} to ${dayShort(r.ef)}, ${r.critical ? "critical" : spare(r.float)}${open ? `, ${open} in the way` : ""}. Drag it to another week; drag its dot to the work that waits for it`;
    const owner = s.promise === true ? `✓ ${s.promisedBy || ""}` : a.o || (s.added && s.added.by !== "the host" ? s.added.by : "") || "";
    return `<div class="${cls}" data-card="${esc(n)}" data-note tabindex="-1" role="button" title="${esc(tip)}" aria-label="${esc(tip)}" style="left:${x}px;top:${top}px;width:${NW}px;height:${NH}px;--trade:${colour.get(crewOf(a)) || "#999"}">
      <b>${esc(nm(n))}${H.notes[n] ? ` <i class="pen" title="${esc(H.notes[n])}">✎</i>` : ""}</b>${a.m ? `<small>lands ${dayShort(r.es)}</small>${a.due != null ? `<small>due ${dayShort(a.due)}${m && m.late ? `, ${dayz(m.late)} late` : ""}</small>` : ""}` : `<small><span class="dd">${dayz(r.d)}</span> <span class="rngw" title="short to long${range(a, s).assumed ? ", assumed: set it on the card" : ""}">(<span class="rng${range(a, s).assumed ? " assumed" : ""}">${rangeText(a, s)}</span>)</span></small><small class="dates">${span(r.es, r.ef)}</small>`}
      <span class="foot">${open ? `<span class="flag">${open} in the way</span>` : ""}${owner ? `<span class="who">${esc(owner)}</span>` : ""}</span>${blocked && blocked.n === n ? `<span class="waits">waits for ${esc(nm(blocked.why))}</span>` : ""}
      <span class="dot2" data-link="${esc(n)}" title="Drag to the work that waits for this one" aria-hidden="true"></span></div>`; }).join("");
  // the strings between the notes: from what it waits for to the note; red along the critical path
  const strings = actsNow().flatMap(a => (a.l || []).filter(x => pos.has(x[0]) && pos.has(a.n)).map(([f, type]) => { const s = pos.get(f), t = pos.get(a.n), x1 = s.x + NW, y1 = s.y + NH / 2, x2 = t.x, y2 = t.y + NH / 2, crit = R.get(f).critical && R.get(a.n).critical, bend = Math.max(30, Math.abs(x2 - x1) / 2);
    return `<path class="${crit ? "crit" : ""}${type === "SS" ? " ss" : ""}" d="M${x1} ${y1} C${x1 + bend} ${y1} ${x2 - bend} ${y2} ${x2} ${y2}"/>`; })).join("");
  const width = LW + weeks.length * CW + 8, height = y + 10;
  const head = weeks.map((d, i) => { const dt = new Date(d * 864e5), mo = i === 0 || new Date((d - 7) * 864e5).getUTCMonth() !== dt.getUTCMonth(); return `<div class="wk${mondayOf(now) === d ? " now" : ""}" style="left:${X(d)}px;width:${CW}px">${dayShort(d)}${mondayOf(now) === d ? " · this week" : ""}</div>`; }).join("");
  const cols = weeks.map((d, i) => `<i style="left:${X(d)}px;width:${CW}px"${i % 2 ? ' class="alt"' : ""}></i>`).join("");
  const dues = ms.filter(a => a.due != null && a.due >= W0 && a.due < W1 + 7).map(a => `<div class="dueline" style="left:${X(a.due)}px"><span>${esc(nm(a.n))} due ${dayShort(a.due)}</span></div>`).join(""), far = ms.filter(a => a.due != null && a.due >= W1 + 7);
  const lanesHtml = rowsOut.map(r => { const crit = prefs.group === "trade" && hold.has(r.key), mine = Object.values(H.players).filter(z => z.crew === r.key && prefs.group === "trade");
    return `<div class="wlane${r.key === "" ? " mslane" : ""}${crit ? " holds" : ""}" style="top:${r.y}px;height:${r.h}px;width:${width}px"><div class="wlabel" style="width:${LW}px"><b>${esc(r.label)}</b>${r.key !== "" ? `<small>${(c => `${c} note${c === 1 ? "" : "s"}`)(acts.filter(a => !a.m && laneOf(a) === r.key).length)}${crit ? " · critical" : ""}</small><span class="dots">${mine.map(z => `<span class="dot" style="background:${z.colour}" title="${esc(z.name)}">${esc(initials(z.name))}</span>`).join("")}</span><button class="addnote" data-addnote="${esc(r.key)}" title="Add a note to ${esc(r.label)}" aria-label="Add a note to ${esc(r.label)}">+</button>` : ""}</div></div>`; }).join("");
  return `<div class="board wall${linkFrom ? " linkmode" : ""}${CW < 128 ? " narrow" : ""}" style="width:${width}px;height:${height}px;min-width:100%" aria-label="The wall: ${acts.length} notes">
    <div class="wcols">${cols}</div><div class="whead">${head}</div>${lanesHtml}${dues}${now >= W0 && now < W1 + 7 ? `<div class="today" style="left:${X(now)}px"><span>today</span></div>` : ""}
    ${far.length ? `<div class="farline">${far.map(a => `${esc(nm(a.n))} due ${dayShort(a.due)} →`).join("<br>")}</div>` : ""}
    <svg class="strings" width="${width}" height="${height}" aria-hidden="true"><defs><marker id="sh" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z"/></marker></defs>${strings}<path class="wire" d=""/></svg>
    ${notes}<div class="bin" aria-hidden="true">Drop here to take it off the wall</div><div class="droprect" aria-hidden="true"></div></div>`;
}
// where a point on the wall falls: which week and which lane
function wallAt(clientX, clientY) {
  const b = $(".board.wall"), g = wallGeo; if (!b || !g) return null; const r = b.getBoundingClientRect(), x = clientX - r.left, y = clientY - r.top;
  const i = Math.floor((x - g.LW) / g.CW), lane = g.lanes.find(l => y >= l.y && y < l.y + l.h); if (i < 0 || i >= g.weeks.length || !lane) return null;
  return { week: g.weeks[i], lane: lane.key, x: g.LW + i * g.CW, y: lane.y, h: lane.h };
}
// the in-place editor: words and days, on the note; it floats above the page, so a phone's change redrawing the wall doesn't close it
function noteEdit(n) {
  const a = H.packet.acts.find(x => x.n === n); if (!a || wallBusy()) return; closeNoteEdit(true); const s = H.acts[n] || {}, el = $(`.board.wall [data-card="${CSS.escape(n)}"]`), r = el ? el.getBoundingClientRect() : { left: innerWidth / 2 - 150, top: innerHeight / 3, bottom: innerHeight / 3 };
  const ed = document.createElement("div"); ed.className = "noteedit"; ed.dataset.n = n; ed.setAttribute("role", "dialog"); ed.setAttribute("aria-label", `Edit ${nm(n)}`);
  ed.innerHTML = `<label>${isAdded(n) ? "What's on the note" : `${esc(nm(n))}: a note on it`}<input type="text" data-ne="text" maxlength="${isAdded(n) ? 40 : 400}" value="${esc(isAdded(n) ? n.replace(/-/g, " ") : H.notes[n] || "")}" placeholder="${isAdded(n) ? "e.g. pour footings" : "goes into the schedule as a comment"}"></label>
    ${a.m ? "" : `<div class="days"><button type="button" data-ne="minus" aria-label="A day less">−</button><input type="number" data-ne="days" min="1" max="999" value="${s.days ?? a.d}" aria-label="Working days"><button type="button" data-ne="plus" aria-label="A day more">+</button><span>working days</span></div>
    <div class="days rangein"><label>Short<input type="number" data-ne="fast" min="1" max="999" value="${range(a, s).short}"></label><label>Long<input type="number" data-ne="slow" min="1" max="999" value="${range(a, s).long}"></label><span>${range(a, s).assumed ? "a guess for now" : "best and worst"}</span></div>`}
    <div class="row"><button class="btn main" data-ne="done">Done</button><button class="btn" data-ne="more">More…</button>${isAdded(n) ? `<button class="btn" data-ne="del">Take it off</button>` : ""}</div>`;
  document.body.appendChild(ed); const top = Math.min(innerHeight - ed.offsetHeight - 10, r.bottom + 6); ed.style.left = Math.max(10, Math.min(innerWidth - ed.offsetWidth - 10, r.left)) + "px"; ed.style.top = Math.max(10, top) + "px";
  const inp = ed.querySelector("[data-ne=text]"), dn = ed.querySelector("[data-ne=days]"); inp.focus(); inp.select();
  ed.addEventListener("click", e => { const b = e.target.closest("[data-ne]"); if (!b) return; const k = b.dataset.ne;
    if (k === "minus" || k === "plus") { dn.value = Math.max(1, Math.min(999, (+dn.value || 1) + (k === "plus" ? 1 : -1))); return; }
    if (k === "done") closeNoteEdit(true); else if (k === "more") { const m = closeNoteEdit(true); cardSheet(m || n); } else if (k === "del") { ed.remove(); deleteNote(n); } });
  ed.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); closeNoteEdit(true); } else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closeNoteEdit(false); } });
}
function closeNoteEdit(keep) {
  const ed = $(".noteedit"); if (!ed) return null; let n = ed.dataset.n; ed.remove(); if (!keep || !H.packet.acts.some(a => a.n === n)) return n;
  const dn = ed.querySelector("[data-ne=days]"); if (dn && dn.value) noteDays(n, dn.value);
  // the range, when it was changed: short no more than the days, long no less
  const fe = ed.querySelector("[data-ne=fast]"), se = ed.querySelector("[data-ne=slow]");
  if (fe && se && (fe.value !== fe.defaultValue || se.value !== se.defaultValue)) { const d = (H.acts[n] || {}).days ?? H.packet.acts.find(a => a.n === n).d, f = Math.max(1, Math.min(d, Math.round(+fe.value) || 1)), l = Math.max(d, Math.min(999, Math.round(+se.value) || d)); hostSet(n, x => { x.fast = f; x.slow = l; }, `short ${f}, long ${l}`); }
  n = noteWords(n, ed.querySelector("[data-ne=text]").value);
  setTimeout(() => { const el = $(`.board.wall [data-card="${CSS.escape(n)}"]`); if (el) { sel = n; el.focus({ preventScroll: true }); } }, 60); return n;
}
document.addEventListener("pointerdown", e => { const ed = $(".noteedit"); if (ed && !ed.contains(e.target)) closeNoteEdit(true); }, true);   // a tap away keeps what was typed
// dragging: a note (to a week, a lane, or the bin) or a note's dot (a string to the work that waits for it)
app.addEventListener("pointerdown", e => {
  if (!H || e.button > 0 || !e.target.closest(".board.wall")) return; const dot = e.target.closest("[data-link]"), note = e.target.closest(".note");
  if (!note) { const now = Date.now(), t = wallTap; wallTap = { at: now, x: e.clientX, y: e.clientY }; if (e.target.closest("button")) return;   // a second tap on the bare wall, soon and close by: a new note there
    if (t && now - t.at < 400 && Math.hypot(e.clientX - t.x, e.clientY - t.y) < 24) { wallTap = null; const at = wallAt(e.clientX, e.clientY); if (at && at.lane !== "") { const n = addNote({ lane: at.lane, week: at.week }); if (n) setTimeout(() => noteEdit(n), 80); } else if (at) toast("Milestones come from the model: throw a note into a trade's lane"); }
    return; }
  e.preventDefault(); wallDrag = { n: note.dataset.card, link: !!dot, x0: e.clientX, y0: e.clientY, el: note, moved: false, id: e.pointerId }; try { note.setPointerCapture(e.pointerId); } catch (er) {}
});
app.addEventListener("pointermove", e => {
  const d = wallDrag; if (!d || e.pointerId !== d.id) return; const dx = e.clientX - d.x0, dy = e.clientY - d.y0; if (!d.moved && Math.hypot(dx, dy) < 6) return; d.moved = true;
  const b = $(".board.wall"); if (!b) return; b.classList.add(d.link ? "wiring" : "dragging"); const br = b.getBoundingClientRect();
  if (d.link) { const g = wallGeo.pos.get(d.n); if (!g) return; const x1 = g.x + d.el.offsetWidth, y1 = g.y + d.el.offsetHeight / 2, x2 = e.clientX - br.left, y2 = e.clientY - br.top; b.querySelector("path.wire").setAttribute("d", `M${x1} ${y1} C${x1 + 40} ${y1} ${x2 - 40} ${y2} ${x2} ${y2}`);
    for (const x of b.querySelectorAll(".note.target")) x.classList.remove("target"); const t = document.elementFromPoint(e.clientX, e.clientY), tn = t && t.closest(".note"); if (tn && tn !== d.el) tn.classList.add("target"); return; }
  d.el.style.transform = `translate(${dx}px,${dy}px)`; d.el.classList.add("lifted");
  const bin = b.querySelector(".bin"), overBin = (() => { const r = bin.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; })(); bin.classList.toggle("over", overBin);
  const at = wallAt(e.clientX, e.clientY), dr = b.querySelector(".droprect"); if (at && !overBin) { dr.style.cssText = `display:block;left:${at.x}px;top:${at.y}px;width:${wallGeo.CW}px;height:${at.h}px`; } else dr.style.display = "none";
  // the wall scrolls when a note is carried to its edge
  const st = $(".stage"), sr = st.getBoundingClientRect(); if (e.clientX > sr.right - 40) st.scrollLeft += 20; else if (e.clientX < sr.left + 40) st.scrollLeft -= 20; if (e.clientY > sr.bottom - 40) st.scrollTop += 20; else if (e.clientY < sr.top + 40) st.scrollTop -= 20;
});
const endDrag = e => {
  const d = wallDrag; if (!d || e.pointerId !== d.id) return; wallDrag = null; const b = $(".board.wall");
  if (!d.moved) { if (e.type === "pointerup") { selectCard(d.n, false); if (linkFrom && linkFrom !== d.n) { const f = linkFrom; linkFrom = null; linkNotes(f, d.n); } else noteEdit(d.n); } return; }   // a tap: the words and days, in place
  if (e.type === "pointercancel" || !b) { renderHost(); return; }
  if (d.link) { const t = document.elementFromPoint(e.clientX, e.clientY), tn = t && t.closest(".note"); b.classList.remove("wiring"); if (tn && tn.dataset.card !== d.n) linkNotes(d.n, tn.dataset.card); else renderHost(); return; }
  const bin = b.querySelector(".bin").getBoundingClientRect(); if (e.clientX >= bin.left && e.clientX <= bin.right && e.clientY >= bin.top && e.clientY <= bin.bottom) { deleteNote(d.n); return; }
  const at = wallAt(e.clientX, e.clientY); if (!at) { renderHost(); return; }
  const a = H.packet.acts.find(x => x.n === d.n), r = work().rows.get(d.n); moveNote(d.n, mondayOf(r.es) === at.week ? null : at.week, at.lane === "" || (a && laneOf(a) === at.lane) ? null : at.lane);
};
app.addEventListener("pointerup", endDrag); app.addEventListener("pointercancel", endDrag);
// the wall by keyboard: Shift+N a new note, Shift+arrows carry the selected note a week or a lane, K then Enter draws a
// string from it to another, Delete takes a new note off, Enter changes its words and days
function wallKey(e, k) {
  if (prefs.view !== "wall" || H.round === "lookback") return false;
  if (k === "n" && e.shiftKey) { const a = sel && H.packet.acts.find(x => x.n === sel), r = a && work().rows.get(sel); const n = addNote({ lane: a && !a.m ? laneOf(a) : wallGeo && wallGeo.lanes[1] ? wallGeo.lanes[1].key : GC, week: r ? mondayOf(r.es) : mondayOf(Math.max(today(), H.packet.start)) }); if (n) setTimeout(() => { selectCard(n); noteEdit(n); }, 80); return true; }
  if (!sel) return false;
  if (e.shiftKey && (k === "arrowleft" || k === "arrowright")) { const r = work().rows.get(sel); if (r) moveNote(sel, mondayOf(r.es) + (k === "arrowright" ? 7 : -7), null); return true; }
  if (e.shiftKey && (k === "arrowup" || k === "arrowdown")) { const a = H.packet.acts.find(x => x.n === sel), L = wallGeo ? wallGeo.lanes.map(l => l.key).filter(Boolean) : []; if (!a || a.m) return true; const i = L.indexOf(laneOf(a)), j = i + (k === "arrowdown" ? 1 : -1); if (j >= 0 && j < L.length) moveNote(sel, null, L[j]); return true; }
  if (k === "k") { if (linkFrom === sel) { linkFrom = null; renderHost(); toast("No string drawn"); } else { linkFrom = sel; renderHost(); toast(`From ${nm(sel)}: pick the work that waits for it, then Enter (Esc to stop)`); } return true; }
  if (k === "enter" && linkFrom && linkFrom !== sel) { const f = linkFrom; linkFrom = null; linkNotes(f, sel); return true; }
  if (k === "enter") { noteEdit(sel); return true; }
  if (k === "delete" || k === "backspace") { deleteNote(sel); return true; }
  return false;
}
function lookbackBoard() {
  const lb = H.lookback, n = lb.list.length, kept = lb.list.filter(x => (lb.answers[x.n] || {}).kept).length, hist = store.get("taskiap.ppc." + H.packet.doc, []);
  const reasons = new Map(); for (const x of lb.list) { const a = lb.answers[x.n]; if (a && !a.kept) reasons.set(a.why || "no reason given", (reasons.get(a.why || "no reason given") || 0) + 1); } for (const h of hist) for (const r of h.reasons || []) reasons.set(r, (reasons.get(r) || 0) + 0.0001);
  const rtop = Math.max(1, ...reasons.values()), answered = lb.list.filter(x => lb.answers[x.n]).length;   // no percentage until someone has answered: 0% would read as nothing done
  return `<div class="tiles"><div class="tile"><span>Committed last time</span><b>${n}</b><small>${esc(lb.from)}</small></div><div class="tile"><span>Percent plan complete</span><b>${answered ? Math.round(kept / Math.max(1, n) * 100) + "%" : "—"}</b><small>${answered ? `${kept} of ${n} done${answered < n ? `, ${n - answered} to answer` : ""}` : "waiting for the phones"}</small></div></div>
    ${hist.length ? `<div class="ppc"><h3>Percent plan complete by session</h3><div class="pwrap"><b class="target" title="Target 80%">80%</b>${hist.map(h => `<div class="pc" title="${esc(h.when)}: ${h.kept} of ${h.n} kept"><i style="height:${h.ppc * 100}%"></i><span>${Math.round(h.ppc * 100)}%</span><small>${esc(h.when.slice(5))}</small></div>`).join("")}</div></div>` : ""}
    ${reasons.size ? `<div class="ppc"><h3>Why work wasn't done</h3>${[...reasons].sort((a, b) => b[1] - a[1]).map(([r, c]) => `<div class="rbar"><span>${esc(r)}</span><i style="width:${c / rtop * 100}%"></i><b>${Math.floor(c) || ""}</b></div>`).join("")}</div>` : ""}
    <table class="tbl"><thead><tr><th>Work</th><th>By</th><th>Done</th><th>Reason</th></tr></thead><tbody>${lb.list.map(x => { const a = lb.answers[x.n]; return `<tr><td>${esc(nm(x.n))}</td><td>${x.by ? esc(x.by) : `<span class="muted">—</span>`}</td><td>${a ? (a.kept ? "done" : "<b>not done</b>") : `<span class="muted">waiting</span>`}</td><td>${a && !a.kept ? esc(a.why || "") : ""}</td></tr>`; }).join("")}</tbody></table>`;
}
function changedActs() { return Object.entries(H.acts).filter(([, s]) => s.added || s.nb != null || s.crew != null || s.area != null || s.days != null || s.fast != null || s.slow != null || s.needs || s.crewSize != null || (s.constraints || []).length || s.promise != null || (s.overlap && Object.keys(s.overlap).length)).concat(Object.keys(H.notes).filter(n => H.notes[n] && !H.acts[n]).map(n => [n, {}])); }
// what the days bought cost: the people added, at each crew's rate, for the days they work
function extraCost() { const rates = H.packet.crews || {}; let cost = 0, people = 0; for (const a of H.packet.acts) { const s = H.acts[a.n]; if (!s || s.crewSize == null || !a.k) continue; const add = s.crewSize - a.k, d = s.days ?? a.d; people += add * d; const r = rates[a.c] && rates[a.c].rate; if (r) cost += (s.crewSize * d - a.k * a.d) * 8 * r; } return { cost, people }; }
function results(w) {
  const cal = calNow(), acts = H.packet.acts.filter(a => !a.m), promised = acts.filter(a => (H.acts[a.n] || {}).promise === true).length, cons = Object.entries(H.acts).flatMap(([n, s]) => (s.constraints || []).map(c => ({ n, ...c })));
  const x = extraCost(), w0 = baseWork(), moved = cal.between(w0.finish, w.finish), V = variance(H.packet, w, cal), cost = H.packet.acts.reduce((t, a) => t + (a.cost || 0), 0);
  const drivers = mc && mc.crit ? Object.entries(mc.crit).filter(([n]) => !H.packet.acts.find(a => a.n === n).m).sort((a, b) => b[1] - a[1]).slice(0, 5) : [];
  const mondayOf = d => d - ((d % 7) + 10) % 7, wk = mondayOf(Math.max(today(), H.packet.start)), mr = makeReady(H, w.rows, wk), thisWeek = weekWork(H.packet.acts, w.rows, H, wk), nextWeek = weekWork(H.packet.acts, w.rows, H, wk + 7);
  return `<div class="tiles"><div class="tile"><span>The finish moved</span><b>${moved ? `${dayz(Math.abs(moved))} ${moved < 0 ? "sooner" : "later"}` : "Not at all"}</b><small>it came in as ${dayShort(w0.finish)}</small></div><div class="tile"><span>Committed</span><b>${Math.round(promised / Math.max(1, acts.length) * 100)}%</b><small>${promised} of ${acts.length}</small></div><div class="tile"><span>In the way</span><b>${cons.filter(c => !c.cleared).length}</b><small>constraints open</small></div><div class="tile"><span>Changed</span><b>${changedActs().length}</b><small>pieces of work</small></div>${x.cost || x.people ? `<div class="tile"><span>Days bought</span><b>${x.cost ? money(x.cost) : x.people + " person-days"}</b><small>${x.cost ? `in crew time${cost ? `, ${(x.cost / cost * 100).toFixed(1)}% of the work` : ""}` : "more people on the work"}</small></div>` : ""}${mc ? `<div class="tile"><span>Finish, 80% sure</span><b>${dayShort(mc.p80)}</b><small>half the runs by ${dayShort(mc.p50)}</small></div>` : ""}</div>
    <div class="grid2">${mc && mc.finishes ? `<div class="panel"><h3>How the finish could land</h3>${histogram(mc.finishes, { marks: [{ at: mc.p50, label: "50%" }, { at: mc.p80, label: "80%" }, ...w.milestones.filter(m => m.due != null).slice(-1).map(m => ({ at: m.due, label: "due", cls: "due" }))] })}<p class="muted">Finish dates across ${mc.runs} runs, each piece of work anywhere from its short to its long. Half finish by the 50% line, four in five by the 80% line.</p></div>` : ""}
    ${drivers.length ? `<div class="panel"><h3>What drives the finish</h3>${drivers.map(([n, c]) => `<div class="rbar"><span>${cardLink(n)}</span><i style="width:${c * 100}%"></i><b>${Math.round(c * 100)}%</b></div>`).join("")}<p class="muted">How often each piece of work was on the critical path across the runs.</p></div>` : ""}
    ${Object.keys(V.byTrade).length ? `<div class="panel"><h3>Against where it started</h3>${Object.values(V.byTrade).every(d => !d) ? `<p class="muted">Every trade's work finishes where it came in.</p>` : ""}<table class="tbl${Object.values(V.byTrade).every(d => !d) ? " hidden" : ""}"><tbody>${Object.entries(V.byTrade).map(([c, d]) => `<tr><td>${esc(c)}</td><td>${d ? `${d > 0 ? "+" : ""}${d} working days` : "unchanged"}</td></tr>`).join("")}</tbody></table></div>` : ""}
    <div class="panel"><h3>Make ready: constraints by week</h3>${mr.every(x => !x.open && !x.cleared) ? `<p class="muted">Nothing to clear in the six weeks from ${dayShort(wk)}.</p>` : `<div class="mr">${mr.map(x => `<div title="${esc(x.items.map(i => `${i.n}: ${i.what}`).join("; "))}"><i class="open" style="height:${x.open * 14}px"></i><i class="done" style="height:${x.cleared * 14}px"></i><small>${dayShort(x.week)}</small><b>${x.open || ""}</b></div>`).join("")}</div>`}</div></div>
    <div class="grid2"><div class="panel"><h3>${wk > mondayOf(today()) ? `Week of ${dayShort(wk)}` : "This week"}</h3>${weekList(thisWeek)}</div><div class="panel"><h3>${wk > mondayOf(today()) ? `Week of ${dayShort(wk + 7)}` : "Next week"}</h3>${weekList(nextWeek)}</div></div>
    ${(() => { const gaps = acts.filter(a => (H.acts[a.n] || {}).promise !== true); return gaps.length ? `<h3>Not committed</h3><table class="tbl"><thead><tr><th>Work</th><th>Owner</th><th>Reason</th></tr></thead><tbody>${gaps.map(a => { const s = H.acts[a.n] || {}; return `<tr><td>${cardLink(a.n)}</td><td>${a.o ? esc(a.o) : `<span class="muted">nobody yet</span>`}</td><td>${s.promise === false ? esc(s.why || "not yet, no reason given") : `<span class="muted">not asked yet</span>`}</td></tr>`; }).join("")}</tbody></table>` : ""; })()}
    ${cons.length ? `<h3>What's in the way</h3><table class="tbl"><thead><tr><th>Work</th><th>What</th><th>Kind</th><th>Who clears it</th><th>Clear by</th><th>Raised by</th><th></th></tr></thead><tbody>${cons.map(c => { const overdue = !c.cleared && c.by != null && c.by < today(); return `<tr class="${overdue ? "overdue" : ""}"><td>${cardLink(c.n)}</td><td>${esc(c.what)}</td><td>${esc(c.kind)}</td><td>${esc(c.owner)}</td><td>${c.by != null ? dayShort(c.by) + (overdue ? ` (${today() - c.by} days overdue)` : !c.cleared && c.by >= today() ? ` (in ${c.by - today()} days)` : "") : ""}</td><td>${esc(c.from)}</td><td>${c.cleared ? "cleared" : "open"}</td></tr>`; }).join("")}</tbody></table>` : ""}
    <div class="row noprint" style="margin:12px 0 18px"><button class="btn" data-h="csv">The constraint log (CSV)</button><button class="btn" data-h="copy">Copy a summary</button><button class="btn" data-h="email">Email a summary</button><button class="btn" data-h="sprout">Copy as Sprout</button><button class="btn" data-h="replay">Replay the session</button><button class="btn" data-h="export">Save the room</button><button class="btn" data-h="print">Print</button><button class="btn" data-h="again">Pull again</button></div>`;
}
const weekList = list => list.length ? `<ul class="wk">${list.map(x => `<li class="${x.committed ? "yes" : ""}"><b>${esc(nm(x.n))}</b> <small class="muted">${esc(x.c)} · ${span(x.es, x.ef)}</small>${x.committed ? ` <span class="ok" title="Committed">✓</span>` : ""}</li>`).join("")}</ul>` : `<p class="muted">Nothing on that week.</p>`;
// the room's changes, as Xtrůd reads them (pide.planback, this site's storage)
function resultForXtrud() {
  const acts = {}; for (const [n, s] of changedActs()) { const o = H.packet.acts.find(a => a.n === n); if (!o) continue;
    acts[n] = { days: s.days ?? undefined, fast: s.fast ?? undefined, slow: s.slow ?? undefined, daysWhy: s.daysWhy, needs: s.needs, overlap: s.overlap, crewSize: s.crewSize, constraints: (s.constraints || []).map(c => ({ what: c.what, kind: c.kind, owner: c.owner, by: c.by, cleared: !!c.cleared })), promise: s.promise ?? undefined, why: s.why, by: s.promisedBy, note: wallNote(n, s) || undefined, notBefore: s.nb ?? undefined, crew: s.crew ?? undefined, area: s.area ?? undefined, added: s.added ? { area: s.area ?? s.added.a, crew: s.crew ?? s.added.c, days: s.days ?? s.added.d, by: s.added.by } : undefined }; }
  for (const a of H.packet.acts) if (a.m && a.dueWas !== undefined && a.due !== a.dueWas) acts[a.n] = { ...(acts[a.n] || {}), due: a.due };
  // a commitment from last time that wasn't made again is done with: it comes off the work
  for (const a of H.packet.acts) if (a.cm != null && !(acts[a.n] && acts[a.n].promise === true)) acts[a.n] = { ...(acts[a.n] || {}), recommit: false };
  const lb = H.lookback, committed = Object.values(H.acts).filter(s => s.promise === true).length, answered = lb ? lb.list.filter(x => lb.answers[x.n]).length : 0;
  const session = { room: "Room " + H.code, code: H.code, day: dayISO(today()), people: Object.values(H.players).filter(x => x.crew && x.crew !== WATCH).length, changes: changedActs().length, committed, ppc: lb && lb.list.length && answered ? lb.list.filter(x => (lb.answers[x.n] || {}).kept).length / lb.list.length : null };
  return { doc: H.packet.doc, room: "Room " + H.code, code: H.code, hash: H.packet.hash || null, when: new Date().toISOString().slice(0, 10), players: Object.keys(H.players).length, acts, session };
}
function sendBack() {
  const r = resultForXtrud();
  if (H.packet.doc === "demo") { toast("This is the demo room: open a project's schedule from TaskIAP to plan a real one"); return; }
  rememberPromises();
  // the schedule is TaskIAP's: each piece of work the room moved or resized goes into it (CORE records it)
  if (H.packet.project) { const w = work(), iso = d => new Date(d * 864e5).toISOString().slice(0, 10); let n = 0;
    import("../workspace/schedule-store.js").then(TS => { for (const a of H.packet.acts) { const x = w.rows && (w.rows.get ? w.rows.get(a.n) : w.rows[a.n]); if (!a.tid || !x || x.es == null) continue; const start = iso(x.es), finish = iso(x.ef != null ? x.ef : x.es);
        if (start !== iso(a.es) || finish !== iso(a.ef)) { TS.change(a.tid, { start, finish }, `planned in room ${H.code}: ${dayShort(a.es)}–${dayShort(a.ef)} → ${dayShort(x.es)}–${dayShort(x.ef != null ? x.ef : x.es)}`, "TaskIAP Interactive Planning"); n++; } }
      toast(n ? `Saved: ${n} piece${n === 1 ? "" : "s"} of work moved in TaskIAP's schedule. CORE and Xtrůd show it.` : "Saved: TaskIAP's schedule already has these dates"); });
    return; }
  store.set("pide.planback", r);   // a model of Xtrůd's own (not a TaskIAP project): its code takes the changes in
  toast("Saved: Xtrůd writes the changes into the model when it's open");
}
function csv() { const rows = [["work", "what", "kind", "who clears it", "clear by", "raised by", "status"]]; for (const [n, s] of Object.entries(H.acts)) for (const c of s.constraints || []) rows.push([n, c.what, c.kind, c.owner, c.by != null ? dayISO(c.by) : "", c.from, c.cleared ? "cleared" : "open"]);
  download(rows.map(r => r.map(v => /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : v).join(",")).join("\n") + "\n", `constraints-room-${H.code}.csv`, "text/csv"); }
function download(text, name, type) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 30000); }
function summaryText() { const w = work(); return [`${H.title || H.packet.title}: planned together in room ${H.code}, ${Object.keys(H.players).length} people.`, `Finish ${dayISO(w.finish)}.`, ...w.milestones.filter(m => m.due != null).map(m => `${m.n}: ${dayISO(m.at)}, due ${dayISO(m.due)}${m.late ? `, ${m.late} working days late` : ""}`), ...changedActs().map(([n, s]) => `- ${n}${s.added ? " (new on the wall)" : ""}${s.nb != null ? `, starts no earlier than ${dayISO(s.nb)}` : ""}${s.days != null ? `: ${s.days} days` : ""}${s.promise === true ? ", committed" : s.promise === false ? `, not committed${s.why ? ` (${s.why})` : ""}` : ""}${(s.constraints || []).length ? `, ${s.constraints.length} in the way` : ""}${H.notes[n] ? ` (note: ${H.notes[n]})` : ""}`)].join("\n"); }
// the facilitator's note, and what the wall did to the work, in words Xtrůd keeps as a comment on it
const wallNote = (n, s) => [H.notes[n], s.nb != null ? `start no earlier than ${dayISO(s.nb)} (moved on the wall)` : "", s.crew != null ? `moved to ${s.crew || GC} on the wall` : "", s.area != null ? `moved to ${s.area || "no area"} on the wall` : ""].filter(Boolean).join("; ");
// an email link holds only so much: a long summary is cut at a whole line, and says so
const mailBody = (t, max = 1800) => { if (t.length <= max) return t; const cut = t.slice(0, max), at = cut.lastIndexOf("\n"); return (at > 0 ? cut.slice(0, at) : cut) + "\n… and more: copy the summary for all of it."; };
// the room's changes as lines of Sprout, to paste by hand
function sproutText() {   // each piece of work's changes as a Sprout record, then the session: real Sprout, to paste beside a model
  const q = v => JSON.stringify(String(v)), r = resultForXtrud();
  const lines = Object.entries(r.acts).map(([n, x]) => { const f = [];
    if (x.added) return `${n} : activity [${q(x.added.area || "")}, ${x.added.days}${x.needs && x.needs.length ? `, after : [${x.needs.join(", ")}]` : ""}${x.added.crew ? `, crew : ${q(x.added.crew)}` : ""}${x.notBefore != null ? `, not-before : ${dayISO(x.notBefore)}` : ""}${x.promise === true ? `, committed : ${q(x.by || "yes")}` : ""}]   -- new on the wall${x.added.by && x.added.by !== "the host" ? `, from ${x.added.by}` : ""}`;   // a new note is a whole activity
    if (x.notBefore != null) f.push(`not-before : ${dayISO(x.notBefore)}`); if (x.crew != null) f.push(`crew : ${q(x.crew)}`);
    if (x.days != null) f.push(`days : ${x.days}`); if (x.crewSize != null) f.push(`crew-size : ${x.crewSize}`);
    if (x.needs) f.push(`after : [${x.needs.map(y => x.overlap && x.overlap[y] != null ? `starts-with [${y}, ${x.overlap[y]}]` : y).join(", ")}]`);
    if (x.due != null) f.push(`due : ${dayISO(x.due)}`); if (x.promise === true) f.push(`committed : ${q(x.by || "yes")}`); if (x.promise === false) f.push(`not-committed : ${q(x.why || "not yet")}`);
    const open = (x.constraints || []).filter(c => !c.cleared).map(c => `${c.what}${c.by != null ? " by " + dayISO(c.by) : ""}`);
    if (H.notes[n]) f.push(`note : ${q(H.notes[n])}`);   // (the wall's moves are already said above, as Sprout)
    return f.length || open.length ? `${n}-changes : [${f.join(", ") || "changed : true"}]${open.length ? `   -- in the way: ${open.join("; ")}` : ""}` : null; }).filter(Boolean);
  const x = r.session; lines.push(`session-${x.code.toLowerCase()} : planning-session [${q(x.room)}, ${x.day}, people : ${x.people}, changes : ${x.changes}, committed : ${x.committed}${x.ppc != null ? `, ppc : ${Math.round(x.ppc * 100) / 100}` : ""}]`);
  return `-- from planning ${x.room}, ${x.day}\n` + lines.join("\n") + "\n"; }
// replay: the board steps through every change of the session
// (each step carries its own line; a room saved before that finds its line by the time. Starting again, or R while it
// runs, stops the one running: two at once would step twice as fast. The phones hear nothing until it's over.)
let replayT = 0;
function stopReplay() { clearTimeout(replayT); replay = null; renderHost(); broadcast(); }
function startReplay() { if (replay) { stopReplay(); return; } if (!H.history.length) { toast("Nothing to replay yet"); return; } let i = 0; const of = H.history.length, token = {};
  const step = () => { if (!replay || replay.token !== token) return; const [t, acts, line] = H.history[i], log = line || H.log.find(l => Math.abs(l[0] - t) < 5 && l[3]); replay = { i, of, token, acts: JSON.parse(acts), note: log ? `${log[1]}: ${log[3] ? log[3] + " " : ""}${log[4] || ""}` : "" }; H.moved = { n: log && log[3], at: Date.now() }; renderHost(); i++; replayT = i < of ? setTimeout(step, 700) : setTimeout(stopReplay, 1600); };
  replay = { i: 0, of, acts: {}, token }; step(); }
// a name in a card's sheet that opens that card's sheet (a gate, not on the board, stays plain text)
const goTo = x => H.packet.acts.some(a => a.n === x) ? `<button class="linkish" data-x="open" data-n="${esc(x)}">${esc(nm(x))}</button>` : esc((H.packet.gates || []).find(g => g.n === x) ? (H.packet.gates.find(g => g.n === x).what || said(x)) : said(x));
// a piece of work's story: every change to it, by whom; its float, risks, cost and notes; spotlight it, or see it in the model
function cardSheet(n) { const a = H.packet.acts.find(x => x.n === n); if (!a) return; const s = H.acts[n] || {}, w = work(), r = w.rows ? w.rows.get(n) : null, log = H.log.filter(l => l[3] === n), ff = r ? freeFloat(actsNow(), w.rows, calNow(), n) : null, xc = addedCost(a), appr = xc && a.o ? approver(a.o, xc) : null;
  const s2 = sheet(`<h3>${esc(nm(n))}${nm(n).toLowerCase() !== n.replace(/-/g, " ") ? ` <small class="muted idname">${esc(n)}</small>` : ""}</h3><p class="muted">${[a.a ? esc(a.a) : "", esc(crewOf(a)), a.o ? `owned by <b>${esc(a.o)}</b>` : "<b>nobody owns it</b>", a.i ? `installs ${a.i} component${a.i === 1 ? "" : "s"}` : "", a.cost ? money(a.cost) : ""].filter(Boolean).join(" · ")}</p>
    ${r ? `<p class="facts">${a.m ? `<span><b>${dayShort(r.es)}</b> lands</span>${a.due != null ? `<span><b>${dayShort(a.due)}</b> due</span>` : ""}` : `<span><b>${dayz(r.d)}</b> ${span(r.es, r.ef)}</span><span class="${r.critical ? "c" : ""}"><b>${r.critical ? "Critical" : spare(r.float)}</b> ${r.critical ? "it holds the finish" : "before the finish moves"}</span>${ff != null && !r.critical && ff !== r.float ? `<span><b>${dayz(ff)}</b> before the next work moves</span>` : ""}${mc && mc.crit && mc.crit[n] != null && !r.critical && mc.crit[n] > 0 ? `<span><b>${Math.round(mc.crit[n] * 100)}%</b> of runs critical</span>` : ""}`}</p>` : ""}${a.es != null && r && (a.es !== r.es || a.ef !== r.ef) ? `<p class="muted">It came in as ${span(a.es, a.ef)}.</p>` : ""}
    ${a.m ? "" : `<div class="cedit"><label>Days<input type="number" min="1" max="999" data-e="days" value="${s.days ?? a.d}"></label><label>Short<input type="number" min="1" max="999" data-e="fast" value="${range(a, s).short}"></label><label>Long<input type="number" min="1" max="999" data-e="slow" value="${range(a, s).long}"></label><button class="btn main" data-x="saveDays">Save</button>${range(a, s).assumed ? `<small class="muted">The range is assumed until you set it.</small>` : ""}</div>`}
    <div class="links"><span class="lk">Waits for</span><span>${(s.needs || a.l.map(x => x[0])).map(x => `<span class="lchip">${goTo(x)}${s.overlap && s.overlap[x] != null ? ` (${s.overlap[x]} days in)` : ""}<button class="unlink" data-x="unlink" data-n="${esc(x)}" title="Cut this string: ${esc(nm(n))} no longer waits for ${esc(nm(x))}" aria-label="${esc(nm(n))} no longer waits for ${esc(nm(x))}">✕</button></span>`).join("") || `<span class="muted">nothing</span>`}${a.m ? "" : `<select class="addafter" data-e="after" aria-label="Add what it waits for"><option value="">+ Add</option>${actsNow().filter(x => x.n !== n && !(s.needs || a.l.map(l => l[0])).includes(x.n)).map(x => `<option value="${esc(x.n)}">${esc(nm(x.n))}</option>`).join("")}</select>`}</span>
    <span class="lk">Then</span><span>${actsNow().filter(x => (x.l || []).some(l => l[0] === n)).map(x => `<span class="lchip">${goTo(x.n)}</span>`).join("") || `<span class="muted">nothing waits for it</span>`}</span></div>
    ${a.m ? "" : `<p class="row"><button class="btn${s.promise === true ? " on" : ""}" data-x="commit" aria-pressed="${s.promise === true}">${s.promise === true ? "✓ Committed" : "Commit to it"}</button><button class="btn${s.promise === false ? " on" : ""}" data-x="notyet" aria-pressed="${s.promise === false}">Not yet</button></p>`}
    ${a.risks ? `<p>Risks: ${a.risks.map(k => `${esc(k.what)} (${Math.round(k.chance * 100)}%${k.owner ? ", " + esc(k.owner) : ""})`).join("; ")}</p>` : ""}${xc ? `<p>Added crew time ${money(xc)}${appr ? appr === a.o ? ", within the owner's limit" : `: <b>needs ${esc(appr)}</b>` : ""}</p>` : ""}
    ${(s.constraints || []).length ? `<p>In the way: ${s.constraints.map(c => `${esc(c.what)} (${esc(c.kind)}${c.owner ? ", " + esc(c.owner) : ""}${c.cleared ? ", cleared" : ""})`).join("; ")}</p>` : ""}
    <div data-tlinks></div>
    <label class="f note">Facilitator's note<textarea data-note rows="2" placeholder="A note on this work, kept with it in the schedule">${esc(H.notes[n] || "")}</textarea></label>
    <p class="row"><button class="btn" data-x="spot">Spotlight it on every phone</button>${isAdded(n) ? `<button class="btn" data-x="off">Take it off the wall</button>` : ""}${a.ins && a.ins.length && H.packet.doc !== "demo" ? `<button class="btn" data-x="model">Show in Xtrůd</button>` : ""}</p>
    <h4>What happened to it</h4>${log.length ? `<ol class="story">${log.map(l => `<li><b>${esc(l[1])}</b> ${esc(l[4] || l[2])} <small class="muted">${ftime(new Date(l[0]))}</small></li>`).join("")}</ol>` : `<p class="muted">Nothing yet: it is as Xtrůd sent it.</p>`}`);
  taskiapLinks(n).then(h => { const el = s2.querySelector("[data-tlinks]"); if (el && h) el.innerHTML = h; });
  // the note is kept as it's typed: closing the sheet with Escape doesn't lose it
  const ta = s2.querySelector("[data-note]"); ta.addEventListener("input", () => { H.notes[n] = ta.value.trim(); if (!H.notes[n]) delete H.notes[n]; save(); renderHost(); live(); });
  s2.addEventListener("change", e => { const t = e.target.closest('[data-e="after"]'); if (!t || !t.value) return; s2.remove(); hostSet(n, x => { x.needs = [...(x.needs || a.l.map(l => l[0])), t.value]; }, `now waits for ${t.value}`); cardSheet(n); });
  s2.addEventListener("click", e => { const b = e.target.closest("[data-x]"); if (!b) return;
    if (b.dataset.x === "saveDays") { const v = k => { const x = +s2.querySelector(`[data-e="${k}"]`).value; return x >= 1 ? Math.min(999, Math.round(x)) : null; }, d = v("days"), f = v("fast"), l = v("slow");
      if (d == null || f == null || l == null) { toast("Days, short and long are whole days, 1 or more"); return; }
      if (f > d || l < d) { toast("Short is no more than the days, and long no less"); return; }
      s2.remove(); hostSet(n, x => { if (d !== a.d) x.days = d; else delete x.days; x.fast = f; x.slow = l; }, `${d} days, short ${f}, long ${l}`); return; }
    if (b.dataset.x === "commit" || b.dataset.x === "notyet") { s2.remove(); hostSet(n, x => { x.promise = b.dataset.x === "commit" ? (x.promise === true ? null : true) : (x.promise === false ? null : false); x.promisedBy = "the host"; }, b.dataset.x === "commit" ? "committed" : "not yet"); return; } if (b.dataset.x === "unlink") { s2.remove(); unlinkNotes(b.dataset.n, n); cardSheet(n); return; } if (b.dataset.x === "off") { s2.remove(); deleteNote(n); return; } if (b.dataset.x === "open") { s2.remove(); selectCard(b.dataset.n, true); cardSheet(b.dataset.n); } if (b.dataset.x === "spot") { spotlight(n); s2.remove(); } if (b.dataset.x === "model") { store.set("pide.focus", { doc: H.packet.doc, n, names: a.ins, at: Date.now() }); try { window.opener && window.opener.focus(); } catch (er) {} toast("Shown in Xtrůd"); } });
}
// the rest of the project about one piece of work: in the site offices' room (the plan Xtrůd's #compound hands over),
// the TaskIAP CORE's records that point at it, its components or its work package, each a link there
const WS_APP = { activities: "schedule", wbs: "wbs", components: "model", requirements: "requirements", rfis: "rfi", risks: "risks", actions: "actions", commitments: "commitments", changes: "changes", submittals: "submittals", issues: "issues", inventory: "inventory" };
async function taskiapLinks(n) {
  if (H.packet.doc !== "compound" && !H.packet.project) return ""; let D; try { D = await import("../workspace/data.js"); } catch (e) { return ""; }
  const act = D.activities.find(a => a.xtrud === n); if (!act) return "";
  const comps = D.components.filter(c => c.activity === act.id).map(c => c.id), keys = new Set([act.id, act.wbs, ...comps]), seen = new Set(), out = [];
  const add = (k, r) => { if (!seen.has(r.id)) { seen.add(r.id); out.push([WS_APP[k], r]); } };
  add("activities", act); const w = D.wbs.find(x => x.id === act.wbs); if (w) add("wbs", w); for (const c of D.components) if (comps.includes(c.id)) add("components", c);
  for (const k of ["requirements", "rfis", "risks", "actions", "commitments", "changes", "submittals", "issues", "inventory"]) for (const r of D[k] || []) if (D.L(r.links).some(x => keys.has(x)) || keys.has(r.wbs) || keys.has(r.pwp)) add(k, r);
  return `<h4>In TaskIAP</h4><p class="tlinks">${out.map(([app, r]) => `<a href="../workspace/?p=riverside-tower-site-offices#/${app}/${encodeURIComponent(r.id)}" target="taskiap" title="${esc(r.title || r.part || r.name || "")}"><b>${esc(r.id)}</b> ${esc(String(r.title || r.part || r.name || "").slice(0, 44))}${r.status && /Not met|Open|Late|On hold|Constrained/.test(r.status) ? ` <i>${esc(r.status)}</i>` : ""}</a>`).join("")}</p>`;
}
// a change made at the screen itself, by one person planning alone or a facilitator: undone like any other
function hostSet(n, change, said) { if (wallBusy()) return false; const before = JSON.stringify(H.acts), x = H.acts[n] = H.acts[n] || {}; change(x);
  if (work().error) { H.acts = JSON.parse(before); toast("That would make a loop"); renderHost(); return false; }
  wallDone(before, [Date.now(), "the host", "set", n, said], n); return true; }
function spotlight(n) { H.spotlight = n; H.fist = null; save(); renderHost(); broadcast(); selectCard(n); }
// a sheet is a dialog: focus goes into it, Escape closes it (only it, not one beneath), and focus comes back after
function sheet(html, onUse) { const s = document.createElement("div"), from = document.activeElement; s.className = "sheet"; s.setAttribute("role", "dialog"); s.setAttribute("aria-modal", "true"); s.innerHTML = `<div class="in">${html}<div class="row" style="margin-top:10px">${onUse ? `<button class="btn main" data-x="use">${onUse[0]}</button>` : ""}<button class="btn" data-x="close">Close</button></div></div>`; document.body.appendChild(s);
  const h = s.querySelector("h3"); if (h) { h.id = "sh" + rid(); s.setAttribute("aria-labelledby", h.id); }
  new MutationObserver((_, o) => { if (!s.isConnected) { o.disconnect(); if (from && from.isConnected && from.focus && !$(".sheet")) from.focus({ preventScroll: true }); } }).observe(document.body, { childList: true });
  s.onclick = async e => { const b = e.target.closest("[data-x]"); if (e.target === s || (b && b.dataset.x === "close")) s.remove(); if (b && b.dataset.x === "use" && await onUse[1](s)) s.remove(); }; s.addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); s.remove(); } });
  setTimeout(() => { if (s.isConnected && !s.contains(document.activeElement)) { const f = s.querySelector("input,textarea,select,button:not([data-x=close])") || s.querySelector("button"); f && f.focus({ preventScroll: true }); } }, 0); return s; }
function duesSheet() { const ms = H.packet.acts.filter(a => a.m); if (!ms.length) { toast("This plan has no milestones"); return; }
  sheet(`<h3>Due dates</h3><p class="muted">Move a milestone's due date and the board pulls to it. It goes into the project's schedule with the rest of the session's changes.</p>${ms.map(a => `<label class="f">${esc(nm(a.n))}<input type="date" data-due="${esc(a.n)}" value="${a.due != null ? dayISO(a.due) : ""}"></label>`).join("")}`, ["Use these", s => { for (const el of s.querySelectorAll("[data-due]")) { const a = H.packet.acts.find(x => x.n === el.dataset.due); if (a.dueWas === undefined) a.dueWas = a.due; a.due = el.value ? Math.round(Date.parse(el.value + "T00:00Z") / 864e5) : null; } sendPacketAll(); save(true); renderHost(); broadcast(); const moved = ms.filter(a => a.dueWas !== undefined && a.due !== a.dueWas).length; toast(moved ? `${moved} due date${moved === 1 ? "" : "s"} moved: they go back to Xtrůd with the session` : "Due dates as they came in"); return true; }]); }
// the days nobody works besides weekends, edited in the room
function holidaysSheet() { const hs = [...(H.packet.holidays || [])].sort((a, b) => a - b).filter(d => d >= H.packet.start - 30);
  const s = sheet(`<h3>Non-working days</h3><p class="muted">Weekends aren't listed. Changes here move the dates; they don't change Xtrůd's calendar.</p><div class="chips">${hs.map(d => `<button class="chip" data-hol="${d}" title="Remove">${dayShort(d)} ${new Date(d * 864e5).getUTCFullYear()} ✕</button>`).join("") || `<span class="muted">None.</span>`}</div><label class="f">Add a day<input type="date" data-addhol></label>`, ["Add it", s2 => { const v = s2.querySelector("[data-addhol]").value; if (!v) return false; H.packet.holidays = [...new Set([...(H.packet.holidays || []), Math.round(Date.parse(v + "T00:00Z") / 864e5)])]; sendPacketAll(); save(true); renderHost(); broadcast(); return true; }]);
  s.addEventListener("click", e => { const b = e.target.closest("[data-hol]"); if (!b) return; H.packet.holidays = (H.packet.holidays || []).filter(d => d !== +b.dataset.hol); sendPacketAll(); save(true); renderHost(); broadcast(); s.remove(); holidaysSheet(); }); }
// the clock: a fresh one, or (while one runs) a minute more, or stop it
function clockSheet() { const on = H.timer && H.timer > Date.now();
  sheet(`<h3>Clock</h3><p class="row">${[1, 3, 5, 10, 15].map(m => `<button class="btn big" data-min="${m}">${m} min</button>`).join("")}</p>${on ? `<p class="row"><button class="btn" data-plus>One more minute</button><button class="btn" data-h="timer">Stop the clock</button></p>` : ""}<p class="muted">Phones show it too.</p>`).addEventListener("click", e => { const b = e.target.closest("[data-min],[data-plus]"); if (!b) return;
    H.timer = b.hasAttribute("data-plus") ? Math.max(H.timer || 0, Date.now()) + 60000 : Date.now() + +b.dataset.min * 60000; H.timerLeft = null; save(); renderHost(); broadcast(); e.currentTarget.remove(); }); }
function sinceSheet() { const L = H.log.slice(H.mark); sheet(`<h3>This round's changes (${L.length})</h3>${L.length ? `<ol class="story">${L.map(l => `<li><b>${esc(l[1])}</b> ${l[3] ? esc(nm(l[3])) + ": " : ""}${esc(l[4] || l[2])}</li>`).join("")}</ol>` : `<p class="muted">None yet.</p>`}`); }
function taktSheet() { const t = takt(H.packet.acts, H); sheet(`<h3>Takt</h3><p class="muted">Each trade's work across areas, and the pace (the median duration) that would even it out. Work longer than the pace needs a bigger crew to keep it.</p>${t.length ? t.map(x => `<h4>${esc(x.crew)}: ${x.takt} days a piece</h4><table class="tbl"><tbody>${x.items.map(i => `<tr><td>${esc(nm(i.n))}</td><td>${esc(i.area)}</td><td>${i.d}d</td><td>${i.needs ? `${i.k} → ${i.needs} people to keep the pace` : "on pace"}</td></tr>`).join("")}</tbody></table>`).join("") : `<p class="muted">No trade works in more than one area.</p>`}`); }
function boldSheet() { const s = sheet(`<h3>Bold features</h3><p class="muted">Each can be switched off if it's too much for your room. They're remembered in this browser.</p>${BOLD.map(([k, t, d]) => `<label class="c"><input type="checkbox" data-bold="${k}"${bold(k) ? " checked" : ""}><span><b>${t}</b><small>${d}</small></span></label>`).join("")}<label class="c"><input type="checkbox" data-auto${prefs.autoAdvance ? " checked" : ""}><span><b>Auto-advance</b><small>the next round starts when everyone's ready</small></span></label>`);
  s.addEventListener("change", e => { if (e.target.dataset.bold) prefs.bold[e.target.dataset.bold] = e.target.checked; if (e.target.hasAttribute("data-auto")) prefs.autoAdvance = e.target.checked; savePrefs(); renderHost(); broadcast(); }); }
function waysSheet() { sheet(`<h3>Other ways in</h3><p><b>On this computer:</b> open a phone in another window, with the code ${H.code}. <button class="btn" data-h="local">Open a phone here</button></p><p><b>By invite:</b> one phone at a time, with no relay at all: the phone scans the invite, then shows a reply back to this screen. <button class="btn" data-h="invite">Make an invite</button>${invite ? ` <button class="btn" data-h="scan">Scan a reply</button> <button class="btn" data-h="paste">Paste a reply</button>` : ""}</p><p><b>Same Wi-Fi, no internet:</b> serve the site on this computer from a copy of its source, with <code>python3 offline/relay.py</code>, and open the room from it: phones on the Wi-Fi then scan to join.</p><p class="muted">Now: ${net.mode === "lan" ? "the Wi-Fi relay" : net.mode === "internet" ? "internet joining through ntfy.sh" : "manual"}. Internet joining is ${prefs.quick === false ? "off" : "on"}: <button class="btn" data-h="quick">${prefs.quick === false ? "Turn it on" : "Turn it off"}</button></p>`); }
function qrOverlay() { const link = joinLink() || (invite ? invite.link : here() + "#room=" + H.code), o = document.createElement("div"); o.className = "qrover"; o.innerHTML = `<div>${qrSVG(link, { ecl: "L", px: 8 })}<div class="bigcode">${H.code}</div><p>${joinLink() ? joinSay() : invite ? "Scan to join, then show your phone's reply to this screen" : "Open the room on this computer's browser with this code"}</p><p class="muted small">Click anywhere or press Esc to close</p></div>`; o.onclick = () => o.remove(); document.body.appendChild(o); }
function keysSheet() { sheet(`<h3>Keys</h3><table class="tbl"><tbody>${[["Ctrl+K", "everything, by name"], ["N / B", "next round / back"], ["T", "the clock"], ["U / Shift+U (or Ctrl+Y)", "undo / redo"], ["← → ↑ ↓", "move between cards"], ["Enter", "open the card"], ["Space", "spotlight the card"], ["Esc", "close the top sheet; else clear the selection and the find"], ["E", "arrange the screen"], ["Shift+N", "the wall: a new note (or double-tap the wall)"], ["Shift+← →", "the wall: the selected note a week earlier or later"], ["Shift+↑ ↓", "the wall: the selected note to the lane above or below"], ["K, then Enter", "the wall: a string from the selected note to the work that waits for it"], ["Delete", "the wall: take a new note off"], ["L", "freeze edits"], ["Q", "the join code, big"], ["P", "presenter mode"], ["I", "invite a phone"], ["/", "find a piece of work"], ["F", "full screen"], ["D", "lights off"], ["S", "chimes"], ["A", "the announcer"], ["+ − 0", "zoom, fit"], ["W", "the wall, the timeline or the network"], ["R", "replay the session (R again stops it)"]].map(([k, t]) => `<tr><td><b>${k}</b></td><td>${t}</td></tr>`).join("")}</tbody></table>`); }
function joinCard() { const w = window.open("", "_blank"); if (!w || !invite) return; w.document.write(`<!doctype html><title>Join room ${H.code}</title><body style="font-family:system-ui;text-align:center;padding:30px"><h1 style="font-size:40px;margin:0">${esc(H.title || H.packet.title)}</h1><p style="font-size:22px">Scan to join TaskIAP Interactive Planning, then show your phone's reply to the big screen.</p>${qrSVG(invite.link, { ecl: "L", px: 5 })}<p style="font-size:30px;letter-spacing:.2em"><b>${H.code}</b></p><script>setTimeout(()=>print(),300)<\/script></body>`); w.document.close(); }
async function copy(text, said) { try { await navigator.clipboard.writeText(text); toast(said); } catch (x) { prompt("Copy this:", text); } }
function exportRoom() { download(JSON.stringify({ taskiapRoom: 1, room: H }, null, 1), `planning-room-${H.code}.json`, "application/json"); toast("Saved: open it from TaskIAP Interactive Planning's start page on any computer"); }
// the command palette: every action by name
// (the switches say what they'll do now, and each action shows its key)
const COMMANDS = () => [["Next round", "next"], ["Back a round", "back"], ["Find a piece of work", "find"], ["Throw a new note on the wall", "addnote"], ["Clock…", "clockmenu"], [H.timer || H.timerLeft ? "Stop the clock" : "Start a three-minute clock", "timer"], ["Undo", "undo"], ["Redo", "redo"], ["Nudge the phones that aren't ready", "nudge"], [H.locked ? "Unfreeze edits" : "Freeze edits", "lock"], [H.paused ? "Resume the room" : "Pause the room", "pause"], ["Try changes (keep or discard after)", "try"], [H.poll && H.poll.open ? "Close the vote" : "Ask the room a yes-or-no question", "poll"],
  ["Spotlight the selected card", "spotsel"], ["Clear the spotlight", "unspot"], ...(H.hands.length ? [["Clear the raised hands", "hands"]] : []), ["Due dates…", "dues"], ["Non-working days…", "holidays"], ...(bold("takt") ? [["Takt…", "takt"]] : []), ["This round's changes", "since"], ["Show the join code big", "qr"], ["Invite a phone", "invite"], ["Open a phone here", "local"], ["Copy a watch link (phones that only watch)", "watch"], ["Other ways in (invite by hand)", "ways"], [prefs.quick === false ? "Turn internet joining on" : "Turn internet joining off", "quick"],
  ["Rename this session", "title"], ["The wall (sticky notes)", "v-wall"], [prefs.present ? "Leave presenter mode" : "Presenter mode", "present"], ["The schedule (timeline)", "v-time"], ["Network", "v-net"], ["By trade", "g-trade"], ["By area", "g-area"], ["Zoom in", "zoomin"], ["Zoom out", "zoomout"], ["Fit the board", "fit"], [prefs.ahead ? "Show all the work (end the look-ahead)" : "Look-ahead", "ahead"], ["Fold every lane", "foldall"], ["Unfold every lane", "unfoldall"], ["Arrange the screen (layout)", "layout"], ["Layout settings…", "layoutsheet"], ...Object.entries(LAY.PRESETS).map(([k, x]) => [`Layout: ${x.label}`, "preset-" + k]),
  [prefs.dark ? "Lights on" : "Lights off", "dark"], [prefs.sound ? "Chimes off" : "Chimes on", "sound"], [prefs.voice ? "Announcer off" : "Announcer on", "voice"], ["Full screen", "full"],
  ["Results: constraint log (CSV)", "csv"], ["Results: copy a summary", "copy"], ["Results: email a summary", "email"], ["Results: copy as Sprout", "sprout"], ["Print", "print"], ["Save the room (file)", "export"], [replay ? "Stop the replay" : "Replay the session", "replay"], ["Save to the project's schedule", "send"], ["Bold features…", "bold"], ["Keys", "keys"]];
const KEYOF = { addnote: "Shift+N", "v-wall": "W", layout: "E", next: "N", back: "B", timer: "T", undo: "U", redo: "Shift+U", lock: "L", invite: "I", find: "/", full: "F", dark: "D", sound: "S", voice: "A", zoomin: "+", zoomout: "−", fit: "0", keys: "?", replay: "R", present: "P", qr: "Q", "v-time": "W", "v-net": "W", spotsel: "Space" };
function palette() {
  const s = sheet(`<h3>Everything</h3><input type="text" class="pal" placeholder="Type to find an action" autocomplete="off"><div class="pallist"></div>`), inp = s.querySelector(".pal"), list = s.querySelector(".pallist"); let i = 0, shown = [];
  // every word typed must appear, in any order ("lay set" finds Layout settings); the highlighted one stays in view
  const draw = () => { const q = inp.value.trim().toLowerCase().split(/\s+/).filter(Boolean); shown = COMMANDS().filter(([t]) => q.every(x => t.toLowerCase().includes(x))); i = Math.min(i, Math.max(0, shown.length - 1));
    list.innerHTML = shown.length ? shown.map(([t, h], k) => `<button class="palitem${k === i ? " on" : ""}" data-run="${h}" role="option" aria-selected="${k === i}"><span>${esc(t)}</span>${KEYOF[h] ? `<kbd>${KEYOF[h]}</kbd>` : ""}</button>`).join("") : `<p class="palempty">Nothing matches “${esc(inp.value.trim())}”.</p>`; const on = list.querySelector(".palitem.on"); if (on) on.scrollIntoView({ block: "nearest" }); };
  const run = h => { s.remove(); act(h); };
  list.setAttribute("role", "listbox"); inp.setAttribute("aria-label", "Find an action");
  inp.addEventListener("input", () => { i = 0; draw(); }); inp.addEventListener("keydown", e => { if (e.key === "ArrowDown") { i = Math.min(shown.length - 1, i + 1); draw(); e.preventDefault(); } else if (e.key === "ArrowUp") { i = Math.max(0, i - 1); draw(); e.preventDefault(); } else if (e.key === "Enter" && shown[i]) run(shown[i][1]); });
  list.addEventListener("click", e => { const b = e.target.closest("[data-run]"); if (b) run(b.dataset.run); }); draw(); inp.focus();
}
function act(h, b) {
  if (h === "layout") { prefs.editLayout = !prefs.editLayout; savePrefs(); renderHost(); if (prefs.editLayout) toast("Arranging: drag blocks by their bars, or use the arrows. Done (or E) when it's right."); return; }
  if (h === "layoutsheet") { layoutSheet(); return; }
  if (h.startsWith("preset-")) { usePreset(h.slice(7)); return; }
  if (h === "next") nextRound(1); else if (h === "back") nextRound(-1); else if (h === "again") goRound("pull");
  else if (h === "timer") { H.timer = H.timer || H.timerLeft ? null : Date.now() + 180000; H.timerLeft = null; save(); renderHost(); broadcast(); } else if (h === "clockmenu") clockSheet();
  else if (h === "local") window.open(here() + "#room=" + H.code, "_blank", "width=420,height=860");
  else if (h === "copylocal") copy(here() + "#room=" + H.code, "Phone link copied (it works in this browser)");
  else if (h === "watch") copy(here() + "#room=" + H.code + "&watch", "Watch link copied: phones that open it only watch");
  else if (h === "invite") makeInvite(); else if (h === "card") joinCard(); else if (h === "qr") qrOverlay();
  else if (h === "copyq") copy(joinLink(), "Join link copied: send it to the phones");
  else if (h === "ways") waysSheet();
  else if (h === "quick") { prefs.quick = prefs.quick === false; savePrefs(); toast(prefs.quick ? "Internet joining on" : "Internet joining off: phones join on this computer, on the Wi-Fi relay, or by invite"); connectNet(); }
  else if (h === "copyinv") copy(invite.link, "Invite copied: send it to a phone");
  else if (h === "paste") pasteSheet(); else if (h === "scan") scanReply();
  else if (h === "send") sendBack(); else if (h === "csv") csv(); else if (h === "print") print(); else if (h === "export") exportRoom();
  else if (h === "copy") copy(summaryText(), "Summary copied"); else if (h === "sprout") copy(sproutText(), "The changes, as Sprout, copied");
  else if (h === "email") location.href = `mailto:?subject=${encodeURIComponent((H.title || H.packet.title) + ": planning session")}&body=${encodeURIComponent(mailBody(summaryText()))}`;
  else if (h === "undo") undo(); else if (h === "redo") redo(); else if (h === "replay") startReplay(); else if (h === "stopreplay") stopReplay();
  else if (h === "dues") duesSheet(); else if (h === "holidays") holidaysSheet(); else if (h === "keys") keysSheet(); else if (h === "takt") taktSheet(); else if (h === "since") sinceSheet(); else if (h === "bold") boldSheet(); else if (h === "palette") palette();
  else if (h === "poll") { if (H.poll && H.poll.open) { H.poll.open = false; } else { const q = prompt("Ask the room a yes-or-no question, like “Add a weekend crew to keep the roof on track?”", ""); if (!q || !q.trim()) return; H.poll = { q: q.slice(0, 140), open: true, votes: {} }; } save(); renderHost(); broadcast(); }
  else if (h === "nopoll") { H.poll = null; save(); renderHost(); broadcast(); }
  else if (h === "nudge") { const late = Object.entries(H.players).filter(([, x]) => x.crew && x.crew !== WATCH && !x.ready); for (const [pid] of late) sendTo(pid, { t: "nudge" }); toast(late.length ? `Nudged ${late.map(([, x]) => x.name).join(", ")}` : "Everyone's ready"); }
  else if (h === "lock") { H.locked = !H.locked; save(); renderHost(); broadcast(); } else if (h === "pause") {   // a pause stops the clock too: the time left comes back on resuming
    if (!H.paused) { H.roundTimes[H.round] = (H.roundTimes[H.round] || 0) + Date.now() - H.roundStart; if (H.timer) { H.timerLeft = Math.max(0, H.timer - Date.now()); H.timer = null; } }
    else { H.roundStart = Date.now(); if (H.timerLeft) H.timer = Date.now() + H.timerLeft; H.timerLeft = null; }
    H.paused = !H.paused; save(); renderHost(); broadcast(); }
  else if (h === "try") { if (H.sandbox) { toast("Already trying changes: keep them or discard them"); return; } H.sandbox = JSON.stringify(H.acts); save(); renderHost(); broadcast(); toast("Trying: make changes, then keep or discard them"); }
  else if (h === "keep") { H.sandbox = null; save(); renderHost(); broadcast(); toast("Kept"); } else if (h === "discard") { if (H.sandbox) { pushUndo(JSON.stringify(H.acts)); H.acts = JSON.parse(H.sandbox); remember([Date.now(), "the host", "discard", "", "discarded the changes being tried"]); } H.sandbox = null; save(); renderHost(); broadcast(); toast("Discarded: back to where you started trying"); }
  else if (h === "applyassist") { const w = work(), late = w.milestones.filter(m => m.due != null && m.late > 0)[0], ap = late && autoPull(H.packet, H, H.packet.start, calNow(), late.n); if (!ap) return; pushUndo(JSON.stringify(H.acts)); for (const s of ap.steps) { const a = H.acts[s.n] = H.acts[s.n] || {}; a.crewSize = s.k; a.days = s.d; a.daysWhy = "more people (the assistant)"; H.log.push([Date.now(), "the assistant", "set", s.n, `${s.k} people, ${s.d} days`]); } snap([Date.now(), "the assistant", "set", "", `${ap.steps.length} change${ap.steps.length === 1 ? "" : "s"} to make ${late.n}'s date`]); save(); renderHost(); broadcast(); toast(`Applied: ${ap.steps.length} change${ap.steps.length === 1 ? "" : "s"} (Undo takes them back)`); }
  else if (h === "spotsel") { if (sel) spotlight(sel); else toast("Select a card first (arrow keys or click)"); } else if (h === "unspot") { H.spotlight = null; H.fist = null; save(); renderHost(); broadcast(); }
  else if (h === "fist") { H.fist = { n: H.spotlight, votes: {} }; save(); renderHost(); broadcast(); } else if (h === "hands") { H.hands = []; save(); renderHost(); broadcast(); }
  else if (h === "kick") { const pid = b && b.dataset.pid; const who = (H.players[pid] || {}).name; if (pid && confirm(`Remove ${who} from the room?`)) { delete H.players[pid]; H.hands = H.hands.filter(x => x !== pid); sendTo(pid, { t: "removed" }); save(); renderHost(); broadcast(); toast(`${who} is out of the room`); } }
  else if (h === "title") { const t = prompt("Name this session:", H.title || H.packet.title); if (t && t.trim()) { H.title = t.trim().slice(0, 80); document.title = `${H.title} · TaskIAP Interactive Planning ${H.code}`; save(); renderHost(); broadcast(); } }
  else if (h === "present") { prefs.present = !prefs.present; savePrefs(); renderHost(); }
  else if (h === "foldall" || h === "unfoldall") { for (const a of H.packet.acts) prefs.collapsed[prefs.group === "area" ? (a.a || "No area") : crewOf(a)] = h === "foldall"; savePrefs(); renderHost(); }
  else if (h === "dark") { prefs.dark = !prefs.dark; savePrefs(); document.body.classList.toggle("dark", prefs.dark); renderHost(); }
  else if (h === "sound") { prefs.sound = !prefs.sound; savePrefs(); chime(); renderHost(); }
  else if (h === "voice") { prefs.voice = !prefs.voice; savePrefs(); renderHost(); announce(prefs.voice ? "The announcer is on." : ""); }
  else if (h === "full") { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(() => {}); }
  else if (h === "find") { const q = prompt("Find a piece of work:", find); if (q !== null) { find = q.trim(); renderHost(); if (find) { const hits = cardOrder().filter(n => found({ n })); if (!hits.length) toast(`Nothing matches “${find}”`); else { setTimeout(() => selectCard(hits[0]), 80); if (hits.length > 1) toast(`${hits.length} match: the first is selected`); } } } }
  else if (h === "nofind") { find = ""; renderHost(); }
  else if (h.startsWith("v-")) { prefs.view = h.slice(2); savePrefs(); renderHost(); } else if (h.startsWith("g-")) { prefs.group = h.slice(2); savePrefs(); renderHost(); }
  else if (h === "zoomin" || h === "zoomout") { prefs.zoom = Math.max(0.5, Math.min(4, prefs.zoom * (h === "zoomin" ? 1.25 : 0.8))); savePrefs(); renderHost(); } else if (h === "fit") { prefs.zoom = 1; savePrefs(); renderHost(); }
  else if (h === "d-checks") blockSheet("checks", "Checks"); else if (h === "d-feed") blockSheet("feed", "Latest changes"); else if (h === "d-finish") blockSheet("finish", "Finish and chance"); else if (h === "d-crews") blockSheet("crews", "People on site"); else if (h === "d-tools") blockSheet("tools", "Room controls");
  else if (h === "addnote") { if (prefs.view !== "wall") { prefs.view = "wall"; savePrefs(); } const a = sel && H.packet.acts.find(x => x.n === sel), r = a && work().rows && work().rows.get(sel), lane = a && !a.m ? laneOf(a) : (H.packet.acts.find(x => !x.m) ? laneOf(H.packet.acts.find(x => !x.m)) : GC);
    const n = addNote({ lane, week: r ? mondayOf(r.es) : mondayOf(Math.max(today(), H.packet.start)) }); if (n) setTimeout(() => { selectCard(n); noteEdit(n); }, 80); }
  else if (h === "ahead") { prefs.ahead = !prefs.ahead; savePrefs(); renderHost(); }
}
app.addEventListener("click", e => {
  if (!H) return; const lane = e.target.closest("[data-lane]"); if (lane) { const k = lane.dataset.lane; prefs.collapsed[k] = !prefs.collapsed[k]; savePrefs(); renderHost(); return; }
  const add = e.target.closest("[data-addnote]"); if (add) { const n = addNote({ lane: add.dataset.addnote, week: mondayOf(Math.max(today(), H.packet.start)) }); if (n) setTimeout(() => { selectCard(n); noteEdit(n); }, 80); return; }
  if (e.target.closest(".board.wall .note")) return;   // the wall's notes are tapped and dragged with pointer events
  const card = e.target.closest("[data-card]"); if (card && !e.target.closest("[data-h]")) { selectCard(card.dataset.card, false); cardSheet(card.dataset.card); return; }
  const b = e.target.closest("[data-h]"); if (!b) return; act(b.dataset.h, b);
});
document.addEventListener("click", e => { if (!H) return; const b = e.target.closest(".sheet [data-h]"); if (!b) return; b.closest(".sheet").remove(); act(b.dataset.h, b); });   // buttons inside sheets
// hovering a card shows what it waits for and what waits for it, and a little more about it
app.addEventListener("mouseover", e => { if (!H) return; const c = e.target.closest(".board [data-card]"); if (!c || c.dataset.card === sel) return; selectCard(c.dataset.card, false); });
// keyboard: arrows move between cards (in time order), Enter opens one, Space spotlights it
function cardOrder() { const w = work(); return w.rows ? [...w.rows.values()].sort((a, b) => a.es - b.es || a.n.localeCompare(b.n)).map(r => r.n) : []; }
addEventListener("keydown", e => {
  if (!H) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); if (!$(".sheet")) palette(); return; }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") { e.preventDefault(); redo(); return; }
  if (e.key === "Escape" && $(".sheet, .qrover")) { const all = document.querySelectorAll(".sheet, .qrover"); all[all.length - 1].remove(); return; }   // Escape closes the top sheet
  if (e.target.closest("input,textarea") || e.metaKey || e.ctrlKey || e.altKey || $(".sheet")) return; const k = e.key.toLowerCase();
  if (!e.target.closest("button:not(.note),a,select") && wallKey(e, k)) { e.preventDefault(); return; }
  if (["arrowright", "arrowleft", "arrowdown", "arrowup"].includes(k) && H.round !== "lookback") { const o = cardOrder(); if (!o.length) return; e.preventDefault(); const i = Math.max(0, o.indexOf(sel)); selectCard(o[Math.max(0, Math.min(o.length - 1, sel ? i + (k === "arrowright" || k === "arrowdown" ? 1 : -1) : 0))]); return; }
  if ((k === "enter" || k === " ") && e.target.closest("button,a,select,[role=button]:not(.note)")) { if (e.target.matches("[role=button][data-h]")) { e.preventDefault(); act(e.target.dataset.h, e.target); } return; }   // a focused button is pressed, not the selected card
  if (k === "enter" && sel) { e.preventDefault(); cardSheet(sel); return; } if (k === " " && sel) { e.preventDefault(); spotlight(sel); return; } if (k === "escape") { sel = null; find = ""; linkFrom = null; const svg = $(".stage svg.deps"); if (svg) svg.innerHTML = ""; renderHost(); return; }
  if (k === "u" && e.shiftKey) { e.preventDefault(); redo(); return; }
  const map = { e: "layout", n: "next", b: "back", t: "timer", u: "undo", i: "invite", l: "lock", "/": "find", f: "full", d: "dark", s: "sound", a: "voice", "+": "zoomin", "=": "zoomin", "-": "zoomout", "0": "fit", "?": "keys", r: "replay", p: "present", q: "qr" };
  if (k === "w") { prefs.view = { wall: "time", time: "net", net: "wall" }[prefs.view] || "wall"; savePrefs(); renderHost(); e.preventDefault(); return; }
  if (map[k]) { e.preventDefault(); act(map[k]); }
});

// ---- phones anywhere: WebRTC, one invite at a time (a fresh one is made as each is used)
async function makeInvite() {
  if (inviting) return; inviting = true; renderHost();
  try {
    const slot = rid(), pc = new RTCPeerConnection({ iceServers: ICE }), dc = pc.createDataChannel("plan"), x = { pc, dc, pid: null };
    dc.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (er) { return; } x.pid = m.pid || x.pid; hostGot(m, "invite"); };
    dc.onopen = () => { lastSent = ""; broadcast(); toast("A phone joined"); }; dc.onclose = () => rtc.delete(slot);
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
let me = { pid: null, name: "", state: null, send: null, open: {}, round: null, held: false, seen: 0, queue: [], notes: [], link: "connecting", heard: 0, pinged: 0 };
function phoneId() { let id = sessionStorage.getItem("taskiap.pid"); if (!id) { id = rid(); sessionStorage.setItem("taskiap.pid", id); } return id; }
const watching = () => new URLSearchParams(location.hash.slice(1)).has("watch");
// one redraw a frame, however many updates arrive
const phoneDraw = () => { if (!me.drawing) me.drawing = requestAnimationFrame(() => { me.drawing = 0; if (!me.removed) renderPhone(); }); };
// what the phone tells a screen reader (a round starting, the link dropping): a live region kept outside the page that
// is redrawn, so the words aren't thrown away with the old page before they are read out
function say(text) { let el = document.getElementById("phoneSay"); if (!el) { el = document.createElement("div"); el.id = "phoneSay"; el.className = "sr"; el.setAttribute("aria-live", "polite"); document.body.appendChild(el); } el.textContent = ""; setTimeout(() => { el.textContent = text; }, 30); }
// the phone's link to the room, said in its header: live, connecting, reconnecting (by itself), offline (the phone has
// no network), or lost (an invite's connection closed, and only a new invite brings it back). Changes made meanwhile
// wait in a queue and go when the link is back
const LINK = { live: "Connected", connecting: "Connecting…", reconnecting: "Reconnecting…", offline: "Offline", lost: "Disconnected" };
function setLink(s) { if (me.link === s) return; const was = me.link; me.link = s; if (s !== "live" || (was !== "connecting" && me.state)) say(s === "live" ? "Connected to the room again" : LINK[s]); phoneDraw(); }
function linkPill() { const n = me.queue.length; return me.link === "live" && !n ? `<span class="conn live" title="Connected to the room${me.via ? ", " + esc(me.via) : ""}"><i></i><span class="sr">Connected</span></span>` : `<span class="conn ${me.link}"><i></i>${LINK[me.link]}${n ? ` · ${n} change${n === 1 ? "" : "s"} waiting to send` : ""}</span>`; }
// heard from the room: whatever it was, the link works
const heard = () => { me.heard = Date.now(); if (me.link !== "live") setLink("live"); };
const hello = () => { if (me.name && me.send && !me.removed) me.send({ t: "hello", name: me.name }); };
function startPhone(code) {
  me.pid = phoneId(); me.name = sessionStorage.getItem("taskiap.name") || ""; const ch = new BroadcastChannel("taskiap-plan-" + code);
  ch.onmessage = e => { const m = e.data; if (m && (m.to === "all" || m.to === me.pid)) phoneGot(m); };
  me.send = m => ch.postMessage({ ...m, pid: me.pid, to: "host" }); me.code = code; me.reconnect = hello;
  renderPhone(); hello();
  setTimeout(() => { if (!me.state && me.name) { me.waitNote = `Waiting for room ${esc(code)}… it is open in another tab of this browser, isn't it?`; phoneDraw(); } }, 1500);
  phoneTimers();
}
async function startPhoneRTC(s) {
  me.pid = phoneId(); me.name = sessionStorage.getItem("taskiap.name") || "";
  app.innerHTML = `<div class="phone"><header><span class="who">TaskIAP<small>Joining…</small></span></header><main><p>Making your reply…</p></main></div>`;
  let o; try { o = await unpack(s); if (!o || !o.sdp) throw new Error("no offer"); } catch (e) { app.querySelector("main").innerHTML = "<h2>That invite didn't open</h2><p class=\"say\">The link is broken or cut short. Ask for a new one.</p>"; return; }
  if (typeof RTCPeerConnection === "undefined") { app.querySelector("main").innerHTML = `<h2>This browser can't join by invite</h2><p class="say">Ask whoever runs room ${esc(o.c)} for the room's QR code instead, or open this link in another browser.</p>`; return; }
  const pc = new RTCPeerConnection({ iceServers: ICE }); let dcRef = null; me.via = "invite";
  // while the link is down, changes wait in a queue and go when it is back
  me.send = m => { const msg = JSON.stringify({ ...m, pid: me.pid }); if (dcRef && dcRef.readyState === "open") dcRef.send(msg); else { me.queue.push(msg); phoneDraw(); } };
  me.reconnect = hello;
  pc.ondatachannel = e => { const dc = dcRef = e.channel; dc.onmessage = x => { let m; try { m = JSON.parse(x.data); } catch (er) { return; } phoneGot(m); };
    dc.onopen = () => { while (me.queue.length) dc.send(me.queue.shift()); setLink("live"); renderPhone(); hello(); };
    // an invite connects once: when it closes, only a new invite brings this phone back, and the phone says so
    dc.onclose = () => { if (!me.removed) setLink("lost"); }; };
  try { await pc.setRemoteDescription({ type: "offer", sdp: o.sdp }); await pc.setLocalDescription(await pc.createAnswer()); await iceDone(pc); }
  catch (e) { app.querySelector("main").innerHTML = `<h2>That invite was already used</h2><p class="say">Each invite lets one phone in. Ask whoever runs room ${esc(o.c)} for a new one.</p>`; return; }
  const link = base() + "#reply=" + await pack({ c: o.c, s: o.s, sdp: pc.localDescription.sdp }); me.code = o.c;
  try { new BroadcastChannel("taskiap-replies").postMessage(link); } catch (e) {}
  app.querySelector("main").innerHTML = `<h2>Almost in</h2><p class="say">Show this to the big screen (it has a <b>Scan a reply</b> button), or send it to whoever is running room ${esc(o.c)}.</p>${qrSVG(link, { ecl: "L", px: 3 })}<div class="row" style="margin-top:10px"><button class="btn main" id="rShare">Send the reply</button><button class="btn" id="rCopy">Copy</button></div>`;
  $(".phone .qr").style.cssText = "width:100%;height:auto;border-radius:10px";
  $("#rShare").onclick = async () => { try { await navigator.share({ text: "My reply for TaskIAP Interactive Planning:", url: link }); } catch (e) { if (e && e.name === "AbortError") return; copy(link, "Copied"); } };   // closing the share sheet isn't a failure to copy
  $("#rCopy").onclick = () => copy(link, "Copied");
  phoneTimers();
}
// the phone's clock; a check every few seconds that the room is still there (a ping it answers, when nothing else has
// come for a while); and saying hello again when it wakes, since a locked phone misses the room's updates and its
// connection may have died while it slept
let phoneTicking = false;
function phoneTimers() {
  if (phoneTicking) return; phoneTicking = true;
  setInterval(() => { const el = $(".ptimer"), S = me.state; if (!el) return; if (S && S.timer) { const left = S.timer - Date.now(); el.textContent = mmss(left); el.classList.toggle("low", left <= 30000); } else el.textContent = ""; }, 500);
  setInterval(() => {
    if (document.visibilityState !== "visible" || !me.send || me.removed) return; const now = Date.now();
    if (me.sentNotes && me.sentNotes.some(x => now - x.at > 20000)) phoneDraw();   // a note the room hasn't taken offers to go again
    if (!navigator.onLine) { setLink("offline"); return; }
    if (now - me.heard > 8000 && now - me.pinged > 8000) { me.pinged = now; me.send({ t: "ping" }); }
    // nothing for 20 seconds, pings and all: the link is down, whatever the transport thinks
    if (me.heard && now - me.heard > 20000 && me.link === "live") { setLink("reconnecting"); me.reconnect && me.reconnect(); }
  }, 2000);
  const wake = () => { if (document.visibilityState !== "visible" || me.removed) return; if (!navigator.onLine) return setLink("offline"); me.reconnect && me.reconnect(); hello(); keepAwake(); };
  document.addEventListener("visibilitychange", wake); addEventListener("online", wake); addEventListener("pageshow", e => { if (e.persisted) wake(); });   // back from the browser's page cache too
  addEventListener("offline", () => setLink("offline"));
}
// a phone left on the table goes to sleep, and a sleeping phone's connection to the room dies with it: while the room
// is planning, the screen is kept on (where the browser allows it; it lets go by itself when the page is hidden)
let wakeLock = null;
async function keepAwake() {
  const on = me.state && ["pull", "plan", "promise", "lookback"].includes(me.state.round);
  try { if (on && !wakeLock && navigator.wakeLock && document.visibilityState === "visible") { wakeLock = await navigator.wakeLock.request("screen"); wakeLock.addEventListener("release", () => { wakeLock = null; }); } else if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; } } catch (e) { wakeLock = null; }
}
// a phone that scanned the room's code: straight to the screen over WebRTC (the mailbox carrying the connection
// details), or, on the Wi-Fi, through the relay when a direct connection can't be made. A link that drops is made
// again by itself, sooner at first and then less often, for as long as the phone is in the room
async function startPhoneQuick(q, via) {
  const [code, topic] = String(q).split("."), lan = via === "lan", base = lan ? location.origin + "/relay" : NTFY;
  if (!code || !/^[a-z0-9]{4,40}$/.test(topic || "")) { landing("That join link is cut short: scan the room's code again."); return; }
  me.pid = phoneId(); me.name = sessionStorage.getItem("taskiap.name") || ""; me.code = code;
  const main = () => app.querySelector("main"), connecting = () => { app.innerHTML = `<div class="phone"><header><span class="who">TaskIAP<small>Room ${esc(code)}</small></span></header><main><h2>Connecting…</h2><p class="say">${lan ? "On this Wi-Fi" : "Through the internet"}: a few seconds.</p></main></div>`; };
  connecting();
  let dc = null, relay = null, trying = false, tries = 0, retryT = 0;
  me.send = m => { const msg = JSON.stringify({ ...m, pid: me.pid }); if (dc && dc.readyState === "open") dc.send(msg); else { me.queue.push(msg); if (relay) relay.pump(); phoneDraw(); } };
  const flush = () => { while (me.queue.length && dc && dc.readyState === "open") dc.send(me.queue.shift()); phoneDraw(); };
  // the relay carries it: phone to screen by posting (in order, each kept until the relay has it), screen to phone by polling
  const useRelay = () => {
    me.via = "Wi-Fi relay"; let pumping = false;
    const box = mailbox(base, topic + "-down", msgs => { let state = null; heard(); for (const raw of msgs) { let m; try { m = JSON.parse(raw); } catch (e) { continue; } if (!m || (m.to !== "all" && m.to !== me.pid)) continue; if (m.t === "state") state = m; else phoneGot(m); } if (state) phoneGot(state); relay && relay.pump(); }, { every: 400 });
    relay = { box, async pump() { if (pumping) return; pumping = true;
      while (me.queue.length) { let ok = false; try { ok = (await fetch(`${base}/${topic}-up`, { method: "POST", body: me.queue[0] })).ok; } catch (e) {} if (!ok) { if (me.link === "live") setLink("reconnecting"); break; } me.queue.shift(); phoneDraw(); }
      pumping = false; } };
    relay.pump();
  };
  const lost = () => { if (me.removed) return; dc = null; setLink(navigator.onLine ? "reconnecting" : "offline"); clearTimeout(retryT); retryT = setTimeout(connect, Math.min(15000, 1000 * 2 ** tries)); };
  const connect = async () => {
    clearTimeout(retryT); if (trying || me.removed || (dc && dc.readyState === "open") || relay) return;
    if (document.visibilityState !== "visible") return;   // asleep in a pocket: try again when it wakes
    trying = true; if (me.state) setLink("reconnecting");
    const got = await phoneSignals(base, topic, me.pid, { every: lan ? 400 : 1000, wait: lan ? 6000 : 12000 }); trying = false;
    if (got) { tries = 0; const ch = dc = got.dc; me.pc = got.pc; me.via = lan ? "Wi-Fi, direct" : "internet, direct";
      ch.onmessage = x => { let m; try { m = JSON.parse(x.data); } catch (er) { return; } phoneGot(m); };
      ch.onclose = () => { if (dc === ch) lost(); };
      // a link the network has let go of (Wi-Fi to cellular, a phone that slept) is noticed here, often well before the
      // channel itself closes; "disconnected" can mend by itself, so it gets a few seconds first
      got.pc.addEventListener("connectionstatechange", () => { const st = got.pc.connectionState; if (dc !== ch) return;
        if (st === "failed" || st === "closed") { try { ch.close(); } catch (e) {} lost(); }
        else if (st === "disconnected") { setLink("reconnecting"); setTimeout(() => { if (dc === ch && got.pc.connectionState === "disconnected") { try { ch.close(); got.pc.close(); } catch (e) {} lost(); } }, 5000); } });
      flush(); if (me.state) heard(); else renderPhone(); hello(); return; }
    if (lan) { useRelay(); if (!me.state) renderPhone(); hello(); return; }
    tries++;
    if (me.state) return lost();
    // never in yet: one more try by itself (a first connection through the internet can be slow), then say so
    if (tries < 2) return connect();
    setLink("offline"); main().innerHTML = `<h2>Couldn't connect</h2><p class="say">This phone couldn't reach room ${esc(code)} directly (some networks block it). Try again, or ask whoever runs the room for an invite (Other ways in).</p><button class="btn main big" id="pRetry" style="width:100%">Try again</button>`;
    $("#pRetry").onclick = () => { tries = 0; connecting(); connect(); };
  };
  me.reconnect = () => { if (relay) { relay.box.wake(); relay.pump(); } else if (!dc || dc.readyState !== "open") { tries = 0; connect(); } };
  phoneTimers(); await connect();
}
function carryReply(s) { try { new BroadcastChannel("taskiap-replies").postMessage(base() + "#reply=" + s); } catch (e) {} app.innerHTML = `<div class="landing"><h1>Reply sent</h1><p>It went to TaskIAP Interactive Planning open in this browser. You can close this tab.</p></div>`; }
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
// what the room sends, checked for shape first: a message that isn't what the room sends is dropped, not drawn
const okState = s => s && typeof s === "object" && typeof s.round === "string" && s.players && typeof s.players === "object" && s.acts && typeof s.acts === "object" && s.cpm && typeof s.cpm === "object" && Array.isArray(s.holders);
function phoneGot(m) {
  if (!m || typeof m !== "object" || me.removed) return; heard();
  if (m.t === "pong") return;
  if (m.t === "packet") { if (!m.packet || !Array.isArray(m.packet.acts)) return; m.packet.gates = m.packet.gates || [];
    if (me.sentNotes && me.sentNotes.length) { const on = new Set(m.packet.acts.map(a => a.st).filter(Boolean)); me.sentNotes = me.sentNotes.filter(x => !on.has(x.id)); } me.packet = m.packet; me.pv = m.pv; if (me.state) { me.state.packet = me.packet; renderPhone(); } return; }
  if (m.t === "state") {
    if (!okState(m.s)) return;
    if (!me.packet || m.s.pv !== me.pv) { if (!me.asked || Date.now() - me.asked > 1500) { me.asked = Date.now(); me.send && me.send({ t: "packet?" }); } if (!me.packet) return; }
    m.s.packet = me.packet; if (m.s.cpm.rows) for (const n in m.s.cpm.rows) { const r = m.s.cpm.rows[n]; if (Array.isArray(r)) m.s.cpm.rows[n] = { es: r[0], ef: r[1], float: r[2], critical: !!r[3], d: r[4] }; }
    const P = m.s.players[me.pid], held = !!(P && P.crew && m.s.holders.includes(P.crew));
    if (me.round && me.round !== m.s.round) { buzz([60, 40, 60]); say("Round: " + (ROUNDS.find(r => r[0] === m.s.round) || [, ""])[1]); me.open = {}; }   // a new round starts with every card's extras closed
    if (me.state && held && !me.held && m.s.round !== "lobby") { buzz(200); say("Your work is on the critical path"); }
    // others' changes to my trade's work: a note on the phone (once each, however often the log is sent again)
    if (P && P.crew && me.state) { const mine = new Set(me.packet.acts.filter(a => crewOf(a) === P.crew).map(a => a.n)); for (const l of m.s.log || []) if (Array.isArray(l) && l[0] > me.seen && l[3] && mine.has(l[3]) && l[1] !== P.name) { me.notes.unshift(l); toast(`${l[1]} · ${l[3]}: ${l[4] || l[2]}`); buzz(40); } }
    me.seen = Math.max(me.seen, ...(m.s.log || []).map(l => +l[0] || 0), 0); me.notes = me.notes.slice(0, 6);
    if (P && P.crew == null && watching() && me.name) me.send({ t: "pick", crew: WATCH });
    // the room doesn't know this phone (it was opened again, or lost its list): say hello again rather than ask for a
    // name the phone already has
    if (!P && me.name && !me.joining && (!me.rejoined || Date.now() - me.rejoined > 3000)) { me.rejoined = Date.now(); joinRoom(); }
    if (P) me.joining = false;
    overlay(m.s); const roundWas = me.round; me.round = m.s.round; me.held = held; me.state = m.s; me.waitNote = ""; if (roundWas !== me.round) keepAwake(); phoneDraw();
  }
  else if (m.t === "nope") toast(String(m.text || "The room said no"));
  else if (m.t === "who") hello();
  else if (m.t === "nudge") { buzz([100, 60, 100, 60, 100]); toast("The room is waiting for you: tap I'm ready when you're done"); }
  else if (m.t === "removed") { me.removed = true; me.state = null; me.reconnect = null; if (wakeLock) wakeLock.release().catch(() => {}); app.innerHTML = `<div class="landing"><h1>You've left the room</h1><p>The host removed this phone. Ask for the code to join again.</p></div>`; }
}
// joining: hello, and again every two seconds until the room lists this phone (a hello can be lost on a slow network,
// or sent before the link is fully up); after fifteen seconds without an answer, the name screen comes back
function joinRoom() {
  me.joining = true; clearInterval(me.joinT); const t0 = Date.now(); hello(); phoneDraw();
  me.joinT = setInterval(() => { const P = me.state && me.state.players[me.pid];
    if (P || me.removed) { clearInterval(me.joinT); me.joining = false; phoneDraw(); return; }
    if (Date.now() - t0 > 15000) { clearInterval(me.joinT); me.joining = false; renderPhone(); toast(me.link === "live" ? "The room didn't answer: is it still open?" : "No connection to the room yet: check the phone's Wi-Fi or data"); return; }
    hello(); }, 2000);
}
// A change shows on the phone at once, not when the room's answer comes back: on a slow link a second tap on + would
// otherwise count from the old number (two taps, one day). It is laid over the room's updates until the room has it,
// or for six seconds (the room may have refused it)
const PEND = ["days", "crewSize", "promise"];
function overlay(S) { if (!S || !me.pending) return; const now = Date.now();
  for (const [n, p] of Object.entries(me.pending)) { const room = S.acts[n] || {};
    for (const k of PEND) if (k in p && (room[k] ?? null) === p[k]) delete p[k];
    if (now - p.at > 6000 || !PEND.some(k => k in p)) { delete me.pending[n]; continue; }
    const o = S.acts[n] = { ...room }; for (const k of PEND) if (k in p) o[k] = p[k]; } }
// a note goes the way every change goes (queued while the link is down); small, and versioned so an older room ignores it
const sendNote = x => me.send && me.send({ t: "note", v: 1, id: x.id, text: x.text, days: x.days, crew: x.crew, after: x.after || null });
const send = m => { if (!me.send) return; me.send(m); if (["set", "constraint", "promise", "clear"].includes(m.t)) buzz(12);
  if (m.act && (m.t === "set" || m.t === "promise") && me.state) { const p = (me.pending = me.pending || {})[m.act] = { ...((me.pending || {})[m.act] || {}), at: Date.now() };
    if (m.t === "set") { if (m.days != null) p.days = m.days; if (m.crewSize != null) p.crewSize = m.crewSize; } else p.promise = m.yes;
    if (PEND.some(k => k in p)) { overlay(me.state); phoneDraw(); } } };
const mineOf = (S, crew) => S.packet.acts.filter(a => crewOf(a) === crew);
// what a piece of work may wait for: anything but itself and what already waits on it (no loops)
function canWaitFor(S, n) { const after = new Map(); for (const a of S.packet.acts) { const s = S.acts[a.n] || {}; for (const p of (s.needs || a.l.map(x => x[0]))) { if (!after.has(p)) after.set(p, []); after.get(p).push(a.n); } }
  const banned = new Set([n]), stack = [n]; while (stack.length) for (const x of after.get(stack.pop()) || []) if (!banned.has(x)) { banned.add(x); stack.push(x); } return [...S.packet.acts.map(a => a.n), ...S.packet.gates.map(g => g.n)].filter(x => !banned.has(x)); }
// days from today as the phone's owner counts them: the local date, not UTC's (in Canada, UTC's tomorrow starts in the
// evening, and "by tomorrow" would read "in 2 days" after supper)
const localToday = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5);
const rel = d => { const k = d - localToday(); return k === 0 ? "today" : k > 0 ? `in ${k} day${k === 1 ? "" : "s"}` : `${-k} day${k === -1 ? "" : "s"} ago`; };
// a strip of the phone owner's own work across the plan's weeks
function miniTimeline(S, mine) { const rows = S.cpm.rows || {}, all = Object.values(rows); if (!all.length || !mine.length) return ""; const d0 = Math.min(...all.map(r => r.es)), d1 = Math.max(...all.map(r => r.ef)) + 1, X = d => ((d - d0) / (d1 - d0) * 100).toFixed(2);
  return `<div class="mini" role="img" aria-label="Your work on the plan, ${dayShort(d0)} to ${dayShort(d1 - 1)}">${mine.filter(a => rows[a.n] && !a.m).map(a => { const r = rows[a.n]; return `<i class="${r.critical ? "crit" : ""}" style="left:${X(r.es)}%;width:${Math.max(1.5, X(r.ef + 1) - X(r.es))}%" title="${esc(label(S, a.n))}"></i>`; }).join("")}<span>${dayShort(d0)}</span><span style="right:0">${dayShort(d1 - 1)}</span></div>`; }
// an invite's connection that closed can't be made again from the phone: it says so, and what to do, where it can't be missed
const lostBar = () => me.link === "lost" ? `<div class="lostp" role="alert"><b>The connection to the room closed.</b> Your changes since then are kept on this phone. Ask whoever runs room ${esc(me.code || "")} for a new invite, or scan the room's code.</div>` : me.link === "offline" && me.state ? `<div class="lostp" role="status"><b>This phone is offline.</b> Changes wait here and go when it's back.</div>` : "";
const pieces = n => `${n} piece${n === 1 ? "" : "s"} of work`;
function renderPhone() {
  const S = me.state, P = S && S.players[me.pid], round = S ? S.round : "lobby", keep = document.activeElement && document.activeElement.id, scroll = scrollY;
  const typed = {}; for (const el of app.querySelectorAll("input[type=text][id]")) typed[el.id] = [el.value, el.selectionStart];   // what is half typed survives the room's updates
  let body = "";
  if (me.name && !P && me.joining) body = `<h2>Joining…</h2><p class="say">Waiting for room ${esc(me.code || "")} to answer.</p>${me.waitNote ? `<p class="muted">${me.waitNote}</p>` : ""}`;
  else if (!me.name || !P) body = `<h2>Your name</h2><p class="say">So the big screen knows who's who.</p><label class="sr" for="pName">Your name</label><input type="text" id="pName" maxlength="24" value="${esc(me.name || store.get("taskiap.name", ""))}" placeholder="Sam" autocomplete="nickname" autocapitalize="words" enterkeyhint="go" spellcheck="false"><p></p><button class="btn main big" id="pGo" style="width:100%">Join room ${esc(me.code || "")}</button>${me.waitNote ? `<p class="muted">${me.waitNote}</p>` : ""}`;
  else if (!P.crew || round === "lobby" || me.picking) {
    const crews = [...new Set(S.packet.acts.map(crewOf))], count = c => Object.values(S.players).filter(x => x.crew === c).length;
    body = `<h2>Your trade</h2><p class="say">You'll plan the work that's yours. Two people can share a trade.</p><div class="pick">${[...crews, WATCH].map(c => `<button data-crew="${esc(c)}" class="${P.crew === c ? "on" : ""}" aria-pressed="${P.crew === c}">${esc(c)}<small>${c === WATCH ? "see it all, change nothing" : pieces(mineOf(S, c).filter(a => !a.m).length)}${count(c) ? " · " + count(c) + " here" : ""}</small></button>`).join("")}</div>${P.crew ? `<p class="say" style="margin-top:12px">${round === "lobby" ? "You're in. The big screen starts the pull when everyone's ready." : "Tap a trade to switch."}</p>` : ""}` +
      (P.crew && P.crew !== WATCH && S.bold.checkin ? `<div class="act"><h3>How ready is your crew for this job?</h3><div class="scale">${[1, 2, 3, 4, 5].map(v => `<button class="${S.checkin[me.pid] === v ? "on" : ""}" aria-pressed="${S.checkin[me.pid] === v}" data-p="checkin" data-v="${v}">${v}</button>`).join("")}</div><div class="meta">1 not at all · 5 ready to go</div></div>` : "");
  } else if (round === "lookback") {
    const lb = S.lookback || { from: "last time", list: [], answers: {} }, mine = lb.list.filter(x => { const a = S.packet.acts.find(y => y.n === x.n); return a && crewOf(a) === P.crew; });
    body = `<h2>Review</h2><p class="say">Your trade's commitments from ${esc(lb.from)}.</p>` + (mine.map(x => { const a = lb.answers[x.n]; return `<div class="act"><h3>${esc(label(S, x.n))}</h3><div class="meta">${esc(x.by || "")}</div><div class="prom"><button class="yes${a && a.kept ? " on" : ""}" aria-pressed="${!!(a && a.kept)}" data-p="kept" data-a="${esc(x.n)}">Done</button><button class="no${a && !a.kept ? " on" : ""}" aria-pressed="${!!(a && !a.kept)}" data-p="notkept" data-a="${esc(x.n)}">Not done</button></div>${a && !a.kept ? `<div class="chips">${["The work before it", "Materials", "Drawings", "Crew", "Weather", "Changed priorities", "Underestimated"].map(w => `<button class="chip${a.why === w ? " on" : ""}" data-p="notkept" data-a="${esc(x.n)}" data-n="${esc(w)}">${esc(w)}</button>`).join("")}</div>` : ""}</div>`; }).join("") || `<p class="muted">Nothing to review for your trade.</p>`);
  } else if (round === "done") {
    const mine = mineOf(S, P.crew).filter(a => !a.m), rows = S.cpm.rows || {}, committed = mine.filter(a => (S.acts[a.n] || {}).promise === true), own = Object.entries(S.acts).flatMap(([n, s]) => (s.constraints || []).filter(c => c.owner === P.crew && !c.cleared).map(c => ({ n, ...c })));
    body = `<h2>Results</h2><p class="say">${S.cpm.finish ? `The schedule the room built finishes <b>${dayShort(S.cpm.finish)}</b>. It becomes the project's schedule when the room saves it.` : ""}</p>${P.crew !== WATCH ? `<h3 class="sub">You committed to</h3>${committed.length ? committed.map(a => `<div class="act"><h3>${esc(label(S, a.n))}</h3><div class="meta">${rows[a.n] ? `${dayShort(rows[a.n].es)} to ${dayShort(rows[a.n].ef)}` : ""}</div></div>`).join("") : `<p class="muted">Nothing this time.</p>`}
      ${own.length ? `<h3 class="sub">Constraints you own</h3>${own.map(c => `<div class="act clear"><h3>${esc(c.what)}</h3><div class="meta">for ${esc(label(S, c.n))}${c.by != null ? ` · by ${dayShort(c.by)} (${rel(c.by)})` : ""}</div></div>`).join("")}` : ""}
      ${(committed.length || mine.length) ? `<button class="btn main big" data-p="ics" style="width:100%">${committed.length ? "Add my commitments to my calendar" : "Add my work to my calendar"}</button>` : ""}` : ""}`;
  } else if (P.crew === WATCH) body = `<h2>Watching</h2><p class="say">React from here: the big screen shows it.</p>`;
  else {
    const mine = mineOf(S, P.crew), rows = S.cpm.rows || {}, order = mine.slice().sort((a, b) => ((rows[b.n] || {}).ef || 0) - ((rows[a.n] || {}).ef || 0)), q = (me.filter || "").toLowerCase();
    const toClear = Object.entries(S.acts).flatMap(([n, s]) => (s.constraints || []).filter(c => c.owner === P.crew && !c.cleared).map(c => ({ n, ...c })));
    const mineNames = new Set(mine.map(a => a.n)), waiting = S.packet.acts.filter(a => !mineNames.has(a.n) && ((S.acts[a.n] || {}).needs || a.l.map(x => x[0])).some(x => mineNames.has(x)));
    body = (S.holders.includes(P.crew) && round !== "promise" ? `<div class="holdbanner">Your work is on the critical path.</div>` : "") +
      `<h2>${round === "pull" ? "Pull" : round === "plan" ? "Plan" : "Commit"}</h2><p class="say">${round === "pull" ? "Latest work first: your part of the schedule." : round === "plan" ? "Your dates in the schedule. Fewer days means a bigger crew." : "What you commit to becomes the schedule. Commit only to what the crew can do: swipe a card right to commit, left for not yet."}</p>${S.cpm.finish ? `<p class="pfinish">The schedule finishes <b>${dayShort(S.cpm.finish)}</b></p>` : ""}` + miniTimeline(S, mine) +
      (round === "pull" || round === "plan" ? noteBox(S, P) + sendingNotes(S) : "") +
      (mine.length > 8 ? `<input type="text" id="pFilter" placeholder="Find your work" aria-label="Find your work" enterkeyhint="search" autocomplete="off" value="${esc(me.filter || "")}">` : "") +
      (order.filter(a => !q || a.n.toLowerCase().includes(q)).map(a => actCard(S, a, rows[a.n] || {}, round)).join("") || `<p class="muted">No work for this trade.</p>`) +
      (toClear.length ? `<h3 class="sub">Constraints you own</h3>${toClear.map(c => `<div class="act clear"><h3>${esc(c.what)}</h3><div class="meta">${esc(c.kind)} · holding ${esc(label(S, c.n))}${c.by != null ? ` · by ${dayShort(c.by)} (${rel(c.by)})` : ""} · raised by ${esc(c.from)}</div><button class="btn" data-p="clear" data-a="${esc(c.n)}" data-id="${c.id}">Cleared</button></div>`).join("")}` : "") +
      (waiting.length ? `<h3 class="sub">Work after yours</h3><div class="chips">${waiting.map(a => `<span class="chip">${esc(label(S, a.n))} <small class="muted">${esc(crewOf(a))}</small></span>`).join("")}</div>` : "") +
      (me.notes.length ? `<h3 class="sub">Changes to your work</h3>${me.notes.map(l => `<p class="note">${esc(l[1])} · ${esc(l[3])}: ${esc(l[4] || l[2])}</p>`).join("")}` : "");
  }
  const poll = S && S.poll && S.poll.open && P ? `<div class="pollp"><b>${esc(S.poll.q)}</b><div class="prom"><button class="yes${S.poll.mine[me.pid] === true ? " on" : ""}" aria-pressed="${S.poll.mine[me.pid] === true}" data-p="vote" data-v="1">Yes</button><button class="no${S.poll.mine[me.pid] === false ? " on" : ""}" aria-pressed="${S.poll.mine[me.pid] === false}" data-p="vote" data-v="0">No</button></div></div>` : "";
  const spot = S && S.spotlight && P ? `<div class="spotp"><b>Discussing: ${esc(label(S, S.spotlight))}</b>${S.fist && S.fist.n === S.spotlight ? `<div class="meta">How confident are you in it?</div><div class="scale">${[0, 1, 2, 3, 4, 5].map(v => `<button class="${S.fist.votes[me.pid] === v ? "on" : ""}" aria-pressed="${S.fist.votes[me.pid] === v}" data-p="fist" data-v="${v}">${v}</button>`).join("")}</div>` : ""}</div>` : "";
  const bars = S && P ? (S.paused ? `<div class="pausep">The room is paused</div>` : "") + (S.locked ? `<div class="lockp">Edits are frozen while the room talks it through</div>` : "") + (S.sandbox ? `<div class="lockp">The room is trying changes: they may be discarded</div>` : "") : "";
  const ready = P && P.ready, hand = S && S.hands && S.hands.includes(me.pid);
  app.innerHTML = `<div class="phone"><header>${P ? `<span class="dot" style="background:${safeColour(P.colour)}">${esc(initials(P.name))}</span>` : ""}<span class="who">${P ? esc(P.name) : `Task<b class="iap">IAP</b>`}<small>${esc(P && P.crew || (S ? S.title : "TaskIAP Interactive Planning"))}${P && P.crew && round !== "lobby" && round !== "done" ? ` · <button class="linkish" data-p="switch" aria-label="${me.picking ? "Done choosing a trade" : "Change your trade"}">${me.picking ? "done" : "change"}</button>` : ""}</small></span>${linkPill()}<span class="ptimer"></span><span class="rnd">${esc((ROUNDS.find(r => r[0] === round) || ROUNDS[1])[1])}</span>${S ? `<button class="phelp" data-p="help" aria-label="What to do now">?</button>` : ""}</header><main>${lostBar()}${bars}${spot}${poll}${body}</main>
    ${P ? `<div class="dock"><span class="reacts"><button class="${hand ? "on" : ""}" data-p="hand" aria-label="${hand ? "Lower your hand" : "Raise your hand"}" aria-pressed="${!!hand}" title="Raise your hand">✋</button>${REACTS.map(r => `<button data-react="${r}" aria-label="React ${r}">${r}</button>`).join("")}</span>${round !== "lobby" && round !== "done" && P.crew !== WATCH ? `<button class="btn ${ready ? "" : "main"} ready" data-p="ready" aria-pressed="${!!ready}">${ready ? "Not ready" : "I'm ready"}<small>${S.ready[0]}/${S.ready[1]}</small></button>` : ""}</div>` : ""}</div>`;
  for (const [id, [v, at]] of Object.entries(typed)) { const el = document.getElementById(id); if (el) { el.value = v; if (id === keep) { el.focus(); try { el.setSelectionRange(at, at); } catch (e) {} } } }
  if (keep && document.getElementById(keep) && !typed[keep]) document.getElementById(keep).focus(); scrollTo(0, scroll);
}
// ---- sticky notes from a phone: a few words, days, a trade, and what it comes after, thrown onto the wall
// each trade's colour, in the order the trades are listed, so a trade's notes look alike on every phone
const tradeColour = (S, c) => { const list = [...new Set(S.packet.acts.map(crewOf))]; return COLOURS[Math.max(0, list.indexOf(c)) % COLOURS.length]; };
// what a piece of work is called on the phone: a note's own words, or the work's name
const label = (S, n) => { const q = S.packet.acts.find(x => x.n === n), g = !q && (S.packet.gates || []).find(x => x.n === n); return (q && q.t) || (g && g.what) || said(n); };
function noteBox(S, P) {
  const N = me.note; if (!N) return `<button class="btn main big notebtn" data-p="nopen">+ Add a note</button>`;
  const crews = [...new Set(S.packet.acts.map(crewOf))], rows = S.cpm.rows || {}, crew = N.crew || P.crew;
  // what it might come after, kept short: the notes on the wall, newest first, then this trade's own work, latest first
  const notes = S.packet.acts.filter(a => a.st).reverse(), own = S.packet.acts.filter(a => crewOf(a) === crew && !a.st).sort((a, b) => ((rows[b.n] || {}).ef || 0) - ((rows[a.n] || {}).ef || 0));
  const after = [...new Set([...(N.after ? [N.after] : []), ...[...notes, ...own].map(a => a.n)])].slice(0, 10);
  return `<div class="noteform" role="group" aria-label="A new note" style="--tc:${tradeColour(S, crew)}"><label class="sr" for="nText">What's the work?</label>
    <input type="text" id="nText" maxlength="60" placeholder="A few words: pour footings, area B" enterkeyhint="done" autocomplete="off" autocapitalize="sentences">
    <div class="meta">Days</div><div class="step"><button data-p="ndays" data-v="${N.days - 1}" aria-label="One day less"${N.days <= 1 ? " disabled" : ""}>−</button><b>${N.days}<small> days</small></b><button data-p="ndays" data-v="${N.days + 1}" aria-label="One day more"${N.days >= 999 ? " disabled" : ""}>+</button></div>
    <div class="meta">Trade</div><div class="chips">${crews.map(c => `<button class="chip${c === crew ? " on" : ""}" aria-pressed="${c === crew}" data-p="ncrew" data-n="${esc(c)}">${esc(c)}</button>`).join("")}</div>
    <div class="meta">After</div><div class="chips"><button class="chip${!N.after ? " on" : ""}" aria-pressed="${!N.after}" data-p="nafter" data-n="">nothing</button>${after.map(n => `<button class="chip${N.after === n ? " on" : ""}" aria-pressed="${N.after === n}" data-p="nafter" data-n="${esc(n)}">${esc(label(S, n))}</button>`).join("")}</div>
    <div class="row notego"><button class="btn main big" data-p="nsend">Put it on the wall</button><button class="btn big" data-p="nclose">Cancel</button></div></div>`;
}
// notes sent and not yet on the wall: "sending" while the link is down; after twenty seconds on a live link, the room
// didn't take it (an older room, or a paused one), and it can be sent again (the same note: added once) or dropped
function sendingNotes(S) {
  return (me.sentNotes || []).map(x => { const stuck = me.link === "live" && Date.now() - x.at > 20000;
    return `<div class="act note pending" style="--tc:${tradeColour(S, x.crew)}"><h3>${esc(x.text)}</h3><div class="meta">${x.days} days${x.after ? ` · after ${esc(label(S, x.after))}` : ""} · ${stuck ? "the room hasn't taken it" : me.link === "live" ? "sending…" : "waiting for the link"}</div>${stuck ? `<div class="row"><button class="btn" data-p="nresend" data-n="${x.id}">Send again</button><button class="btn" data-p="ndrop" data-n="${x.id}">Drop it</button></div>` : ""}</div>`; }).join(""); }
function actCard(S, a, r, round) {
  const s = S.acts[a.n] || {}, days = s.days ?? a.d, needs = s.needs || a.l.map(x => x[0]), ov = s.overlap || {}, open = me.open[a.n], cons = s.constraints || [];
  const dates = r.es ? `${dayShort(r.es)} to ${dayShort(r.ef)} · ${r.float > 0 ? spare(r.float) : "critical"}` : "";
  const sticky = (round === "pull" || round === "plan") && !a.m, det = !sticky || !!(me.detail && me.detail[a.n]);
  const title = sticky ? `<h3><button class="cardhead" data-p="detail" data-a="${esc(a.n)}" aria-expanded="${det}">${esc(label(S, a.n))}<span class="chev" aria-hidden="true">${det ? "▴" : "▾"}</span></button></h3>` : `<h3>${esc(label(S, a.n))}</h3>`;
  let h = `<div class="act${sticky ? " note" : ""}${det && sticky ? " open" : ""}${r.critical ? " crit" : ""}${S.spotlight === a.n ? " spotlit" : ""}"${sticky ? ` style="--tc:${tradeColour(S, crewOf(a))}"` : ""}${round === "promise" && !a.m ? ` data-swipe="${esc(a.n)}"` : ""}>${title}`;
  h += `<div class="meta">${[esc(a.a), a.m ? "milestone" : "", a.o ? `owned by ${esc(a.o)}` : "", dates].filter(Boolean).join(" · ")}</div>`;   // a note has no area: no stray dot before its dates
  if (sticky && det && r.es) h += `<div class="moves"><button class="btn" data-p="week" data-a="${esc(a.n)}" data-v="-1"${s.notBefore == null ? ` disabled title="It starts as soon as the work before it lets it"` : ""} aria-label="A week earlier for ${esc(label(S, a.n))}">◀ A week earlier</button><button class="btn" data-p="week" data-a="${esc(a.n)}" data-v="1" aria-label="A week later for ${esc(label(S, a.n))}">A week later ▶</button></div>`;
  if (round === "pull") {
    if (!a.m) h += `<div class="step"><button data-p="days" data-a="${esc(a.n)}" data-v="${days - 1}" aria-label="One day less for ${esc(label(S, a.n))}"${days <= 1 ? " disabled" : ""}>−</button><b>${days}<small> days</small></b><button data-p="days" data-a="${esc(a.n)}" data-v="${days + 1}" aria-label="One day more for ${esc(label(S, a.n))}"${days >= 999 ? " disabled" : ""}>+</button>${det ? "" : `<small>short ${range(a, s).short}<br>long ${range(a, s).long}${range(a, s).assumed ? "<br>a guess" : ""}</small>`}</div>`;
    if (!a.m && det) { const rg = range(a, s); h += `<div class="ranges">${[["fast", "Short", rg.short], ["slow", "Long", rg.long]].map(([k, t, v]) => `<div class="step small"><span>${t}</span><button data-p="${k}" data-a="${esc(a.n)}" data-v="${v - 1}" aria-label="${t}: one day less for ${esc(label(S, a.n))}"${v <= 1 ? " disabled" : ""}>−</button><b>${v}</b><button data-p="${k}" data-a="${esc(a.n)}" data-v="${v + 1}" aria-label="${t}: one day more for ${esc(label(S, a.n))}">+</button></div>`).join("")}</div>`; }
    if (!det) { const open = cons.filter(c => !c.cleared).length;
      h += `<div class="sum">${needs.length ? `after ${needs.map(n => esc(label(S, n))).join(", ")}` : "waits for nothing"}${open ? ` · <b>${open} in the way</b>` : ""}</div>`; }
    else {
    if (!a.m && s.days != null && s.days !== a.d) h += `<div class="chips why">${WHY_DAYS.map(w => `<button class="chip${s.daysWhy === w ? " on" : ""}" data-p="dayswhy" data-a="${esc(a.n)}" data-n="${w}">${w}</button>`).join("")}</div>`;
    const pdays = n => { const q = S.packet.acts.find(x => x.n === n); return q ? ((S.acts[n] || {}).days ?? q.d) : 0; };
    h += `<div class="meta">Waits for</div><div class="chips">${needs.map(n => `<span class="chipgrp"><button class="chip on" data-p="unneed" data-a="${esc(a.n)}" data-n="${esc(n)}" title="It doesn't wait for this" aria-label="${esc(label(S, a.n))} doesn't wait for ${esc(label(S, n))}">${esc(label(S, n))}${ov[n] != null ? ` · ${ov[n]} days in` : ""} ✕</button>${pdays(n) > 1 ? `<button class="chip half${ov[n] != null ? " on" : ""}" data-p="half" data-a="${esc(a.n)}" data-n="${esc(n)}" data-v="${Math.floor(pdays(n) / 2)}" title="Start when it's half done, not when it's finished">½</button>` : ""}</span>`).join("") || `<span class="muted">nothing</span>`}<button class="chip" data-p="open" data-a="${esc(a.n)}" data-w="needs" aria-expanded="${open === "needs" || open === "needs+"}">+ add</button></div>`;
    if (open === "needs" || open === "needs+") { const rows = S.cpm.rows || {}, end = n => (rows[n] || {}).ef ?? -Infinity, all = canWaitFor(S, a.n).filter(n => !needs.includes(n));
      const before = all.filter(n => end(n) <= (r.es ?? Infinity)).sort((x, y) => end(y) - end(x)), rest = all.filter(n => !before.includes(n)), list = open === "needs+" ? [...before, ...rest] : before.slice(0, 8);
      h += `<div class="chips">${list.map(n => `<button class="chip" data-p="need" data-a="${esc(a.n)}" data-n="${esc(n)}">${esc(label(S, n))}</button>`).join("")}${open === "needs" && list.length < all.length ? `<button class="chip" data-p="open" data-a="${esc(a.n)}" data-w="needs+">More…</button>` : ""}</div>`; }
    h += `<div class="meta">In the way</div><div class="chips">${cons.map(c => `<button class="chip warn${c.cleared ? "" : " on"}" data-p="clear" data-a="${esc(a.n)}" data-id="${c.id}" title="Tap when it's cleared">${esc(c.kind ? c.kind + ": " : "")}${esc(c.what)}${c.by != null ? ` · ${rel(c.by)}` : ""}${c.cleared ? " (cleared)" : ""}</button>`).join("")}<button class="chip" data-p="open" data-a="${esc(a.n)}" data-w="block" aria-expanded="${!!(open && open.startsWith("block"))}">+ something in the way</button></div>`;
    if (open && open.startsWith("block")) { const [, kind = "", when = "0"] = open.split(":");
      h += `<div class="chips">${KINDS.map(k => `<button class="chip${k === kind ? " on" : ""}" data-p="open" data-a="${esc(a.n)}" data-w="block:${k}:${when}">${k}</button>`).join("")}</div>${kind ? `<input type="text" id="cWhat-${esc(a.n)}" placeholder="What exactly? e.g. stamped shop drawings" maxlength="120" aria-label="What's in the way of ${esc(label(S, a.n))}" enterkeyhint="done"><div class="chips sugg">${(SUGGEST[kind] || []).map(t => `<button class="chip" data-p="sugg" data-a="${esc(a.n)}" data-n="${esc(t)}">${esc(t)}</button>`).join("")}</div><div class="meta">Cleared</div><div class="chips">${[["0", "before it starts"], ["5", "a week late"], ["10", "two weeks late"]].map(([v, t]) => `<button class="chip${when === v ? " on" : ""}" data-p="open" data-a="${esc(a.n)}" data-w="block:${kind}:${v}">${t}</button>`).join("")}</div><div class="meta">Who clears it</div><div class="chips">${[...new Set(S.packet.acts.map(crewOf))].map(c => `<button class="chip" data-p="block" data-a="${esc(a.n)}" data-k="${esc(kind)}" data-o="${esc(c)}" data-when="${when}">${esc(c)}</button>`).join("")}</div>` : ""}`; }
    }
  } else if (round === "plan" && !a.m) {
    const k0 = a.k || 1, d0 = a.d;
    h += `<div class="step"><button data-p="cut" data-a="${esc(a.n)}" data-v="${days - 1}" aria-label="One day less for ${esc(label(S, a.n))} (a bigger crew)"${days <= 1 ? " disabled" : ""}>−</button><b>${days}<small> days</small></b><button data-p="cut" data-a="${esc(a.n)}" data-v="${days + 1}" aria-label="One day more for ${esc(label(S, a.n))} (a smaller crew)"${days >= 999 ? " disabled" : ""}>+</button><small>${s.crewSize ?? k0} people${s.crewSize != null && s.crewSize !== k0 ? ` (was ${k0})` : ""}</small></div>`;
    if (S.bold.cardReacts && det) h += `<div class="creact">${["👍", "😬", "🧱"].map(r2 => `<button data-p="creact" data-a="${esc(a.n)}" data-n="${r2}" aria-label="React ${r2} to ${esc(label(S, a.n))}">${r2}</button>`).join("")}</div>`;
  } else if (round === "promise" && !a.m) {
    h += `<div class="prom"><button class="yes${s.promise === true ? " on" : ""}" aria-pressed="${s.promise === true}" data-p="yes" data-a="${esc(a.n)}">Commit</button><button class="no${s.promise === false ? " on" : ""}" aria-pressed="${s.promise === false}" data-p="no" data-a="${esc(a.n)}">Not yet</button></div>`;
    if (s.promise === false) h += `<div class="chips">${[...cons.filter(c => !c.cleared).map(c => c.what), "Crew not confirmed", "Materials not here", "The work before it"].map(w => `<button class="chip${s.why === w ? " on" : ""}" data-p="why" data-a="${esc(a.n)}" data-n="${esc(w)}">${esc(w)}</button>`).join("")}</div>`;
  }
  return h + "</div>";
}
function phoneClick(b) {
  const S = me.state, a = b.dataset.a;
  if (b.id === "pGo") { const n = ($("#pName").value || "").replace(/\s+/g, " ").trim().slice(0, 24); if (!n) return $("#pName").focus(); me.name = n; store.set("taskiap.name", n); try { sessionStorage.setItem("taskiap.name", n); } catch (e) {} $("#pName").blur(); joinRoom(); return; }
  if (b.dataset.crew) { me.picking = false; return me.send({ t: "pick", crew: b.dataset.crew }); }
  if (b.dataset.react) { me.send({ t: "react", emoji: b.dataset.react }); b.animate([{ transform: "scale(1.5)" }, { transform: "scale(1)" }], 300); return; }
  const p = b.dataset.p, s = S && (S.acts[a] || {}), act = S && S.packet.acts.find(x => x.n === a), needs = act && (s.needs || act.l.map(x => x[0]));
  if (p === "ready") me.send({ t: "ready", on: !(S.players[me.pid] || {}).ready });
  else if (p === "switch") { me.picking = !me.picking; renderPhone(); }
  else if (p === "help") toast(HELP[S.round] || "");
  else if (p === "hand") me.send({ t: "hand" });
  else if (p === "checkin") me.send({ t: "checkin", v: +b.dataset.v });
  else if (p === "fist") me.send({ t: "fist", v: +b.dataset.v });
  else if (p === "creact") { me.send({ t: "react", act: a, emoji: b.dataset.n }); b.animate([{ transform: "scale(1.6)" }, { transform: "scale(1)" }], 300); }
  else if (p === "vote") me.send({ t: "vote", yes: b.dataset.v === "1" });
  else if (p === "kept") send({ t: "kept", act: a, kept: true });
  else if (p === "notkept") send({ t: "kept", act: a, kept: false, why: b.dataset.n || "" });
  else if (p === "days") { const d = Math.max(1, Math.min(999, +b.dataset.v)); send({ t: "set", act: a, days: d }); say(`${a}: ${d} days`); }
  else if (p === "fast" || p === "slow") { const d = Math.max(1, Math.min(999, +b.dataset.v)); send({ t: "set", act: a, [p]: d }); say(`${a}: ${p === "fast" ? "short" : "long"} ${d} days`); }
  else if (p === "dayswhy") send({ t: "set", act: a, why: b.dataset.n });
  else if (p === "cut") { const d = Math.max(1, Math.min(999, +b.dataset.v)), k = Math.min(200, Math.max(1, Math.ceil((act.k || 1) * act.d / d))); send({ t: "set", act: a, days: d, crewSize: k }); say(`${a}: ${d} days, ${k} people`); }
  else if (p === "need") { send({ t: "set", act: a, needs: [...needs, b.dataset.n] }); me.open[a] = null; }
  else if (p === "unneed") send({ t: "set", act: a, needs: needs.filter(n => n !== b.dataset.n), overlap: { [b.dataset.n]: null } });
  else if (p === "half") { const on = s.overlap && s.overlap[b.dataset.n] != null; send({ t: "set", act: a, overlap: { [b.dataset.n]: on ? null : +b.dataset.v } }); }
  else if (p === "detail") { me.detail = me.detail || {}; me.detail[a] = !me.detail[a]; renderPhone(); }
  else if (p === "open") { me.open[a] = me.open[a] === b.dataset.w ? null : b.dataset.w; renderPhone(); }
  else if (p === "nopen") { me.note = { days: 3, crew: null, after: null }; renderPhone(); const el = $("#nText"); if (el) el.focus(); }
  else if (p === "nclose") { me.note = null; renderPhone(); }
  else if (p === "ndays") { me.note.days = Math.max(1, Math.min(999, +b.dataset.v)); renderPhone(); }
  else if (p === "ncrew") { me.note.crew = b.dataset.n; renderPhone(); }
  else if (p === "nafter") { me.note.after = b.dataset.n || null; renderPhone(); }
  else if (p === "nsend") { const el = $("#nText"), text = (el && el.value || "").replace(/\s+/g, " ").trim().slice(0, 60); if (!text) { toast("A few words first: what's the work?"); if (el) el.focus(); return; }
    const P = S.players[me.pid], x = { id: rid(), text, days: me.note.days, crew: me.note.crew || P.crew, after: me.note.after, at: Date.now() };
    (me.sentNotes = me.sentNotes || []).push(x); sendNote(x); me.note = null; if (el) el.value = ""; buzz(20); say(`Note sent: ${text}`); renderPhone(); }
  else if (p === "nresend") { const x = (me.sentNotes || []).find(y => y.id === b.dataset.n); if (x) { x.at = Date.now(); sendNote(x); renderPhone(); } }
  else if (p === "ndrop") { me.sentNotes = (me.sentNotes || []).filter(y => y.id !== b.dataset.n); renderPhone(); }
  else if (p === "week") { const r = (S.cpm.rows || {})[a]; if (!r) return; const wk = S.packet.week || 5, cal = calendar(wk, S.packet.holidays || []);
    if (+b.dataset.v > 0) send({ t: "set", act: a, notBefore: cal.add(r.es, wk) });
    else if (s.notBefore != null) { const to = cal.add(r.es, -wk); send({ t: "set", act: a, notBefore: to <= S.packet.start ? null : to }); }
    say(`${label(S, a)}: a week ${+b.dataset.v > 0 ? "later" : "earlier"}`); }
  else if (p === "sugg") { const el = document.getElementById("cWhat-" + a); if (el) { el.value = b.dataset.n; el.focus(); } }
  else if (p === "block") { const what = (document.getElementById("cWhat-" + a) || {}).value || ""; if (!what.trim()) { toast("Say what's in the way first"); return; }
    const r = (S.cpm.rows || {})[a], late = +b.dataset.when || 0, cal = calendar(S.packet.week || 5, S.packet.holidays || []), by = r ? (late ? cal.add(r.es, late) - 1 : r.es - 1) : null;
    send({ t: "constraint", act: a, kind: b.dataset.k, owner: b.dataset.o, what: what.trim(), by }); me.open[a] = null; }
  else if (p === "clear") send({ t: "clear", act: a, id: b.dataset.id });
  else if (p === "yes") send({ t: "promise", act: a, yes: s.promise === true ? null : true });
  else if (p === "no") send({ t: "promise", act: a, yes: s.promise === false ? null : false });
  else if (p === "why") send({ t: "promise", act: a, yes: false, why: b.dataset.n });
  else if (p === "ics") { const P = S.players[me.pid], mine = mineOf(S, P.crew).filter(x => !x.m), rows = S.cpm.rows || {}, committed = mine.filter(x => (S.acts[x.n] || {}).promise === true), list = (committed.length ? committed : mine).filter(x => rows[x.n]).map(x => ({ n: x.n, c: P.crew, es: rows[x.n].es, ef: rows[x.n].ef })); const text = ics(S.title, list), name = `${(S.title || "plan").replace(/[^\w]+/g, "-").toLowerCase()}-${P.crew.replace(/[^\w]+/g, "-").toLowerCase()}.ics`;
    if (!list.length) { toast("Nothing of yours has dates yet"); return; }
    let file = null; try { file = new File([text], name, { type: "text/calendar" }); } catch (e) {}
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file], title: S.title }).catch(e => { if (!e || e.name !== "AbortError") download(text, name, "text/calendar"); });
    else download(text, name, "text/calendar"); }
}
app.addEventListener("click", e => { if (H) return; const b = e.target.closest("[data-p],[data-crew],[data-react],#pGo"); if (b && !b.dataset.held) phoneClick(b); if (b) delete b.dataset.held; });
app.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.id === "pName") $("#pGo").click(); });
app.addEventListener("input", e => { if (!H && e.target.id === "pFilter") { me.filter = e.target.value; if (!me.drawing) me.drawing = requestAnimationFrame(() => { me.drawing = 0; renderPhone(); }); } });
// hold − or + and it keeps counting (once a fifth of a second, after a moment)
let holdT = null, holdI = null;
app.addEventListener("contextmenu", e => { if (!H && e.target.closest(".step,[data-swipe],.dock")) e.preventDefault(); });   // a long press counts; it doesn't open a menu
app.addEventListener("pointerdown", e => { if (H) return; const b = e.target.closest('[data-p="days"],[data-p="cut"]'); if (!b || b.disabled) return; const step = +b.dataset.v - (+(b.closest(".step").querySelector("b").textContent.replace("d", ""))), n = b.dataset.a, p = b.dataset.p; let v = +b.dataset.v;
  holdT = setTimeout(() => { b.dataset.held = "1"; holdI = setInterval(() => { v = Math.max(1, Math.min(999, v + step)); const el = b.closest(".step").querySelector("b"); if (el) el.textContent = v + "d"; }, 180); }, 450);
  const end = () => { clearTimeout(holdT); clearInterval(holdI); removeEventListener("pointerup", end); removeEventListener("pointercancel", end); if (b.dataset.held && me.state) { const act = me.state.packet.acts.find(x => x.n === n); if (!act) return; send(p === "cut" ? { t: "set", act: n, days: v, crewSize: Math.min(200, Math.max(1, Math.ceil((act.k || 1) * act.d / v))) } : { t: "set", act: n, days: v }); say(`${n}: ${v} days`); } };
  addEventListener("pointerup", end); addEventListener("pointercancel", end); });
// swipe a card right to commit, left for not yet
let swipe = null;
app.addEventListener("touchstart", e => { if (H) return; const c = e.target.closest("[data-swipe]"); if (c) swipe = { c, x: e.touches[0].clientX, y: e.touches[0].clientY }; }, { passive: true });
app.addEventListener("touchmove", e => { if (!swipe) return; const dx = e.touches[0].clientX - swipe.x, dy = e.touches[0].clientY - swipe.y;
  if (!swipe.side && Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { swipe.c.style.transform = ""; swipe = null; return; }   // a scroll, not a swipe
  if (Math.abs(dx) > Math.abs(dy)) { swipe.side = true; swipe.c.style.transform = `translateX(${dx * 0.6}px)`; swipe.c.classList.toggle("toyes", dx > 70); swipe.c.classList.toggle("tono", dx < -70); } }, { passive: true });
const swipeEnd = commit => e => { if (!swipe) return; const t = e.changedTouches[0], dx = t.clientX - swipe.x, dy = t.clientY - swipe.y, n = swipe.c.dataset.swipe; swipe.c.style.transform = ""; swipe.c.classList.remove("toyes", "tono");
  if (commit && swipe.side && Math.abs(dx) > 70 && Math.abs(dx) > 1.5 * Math.abs(dy)) { send({ t: "promise", act: n, yes: dx > 0 }); say(`${n}: ${dx > 0 ? "committed" : "not yet"}`); } swipe = null; };
app.addEventListener("touchend", swipeEnd(true)); app.addEventListener("touchcancel", swipeEnd(false));

// ===================================================================== no room yet
function landing(note = "") {
  const last = Object.keys(localStorage).filter(k => k.startsWith("taskiap.room.")).map(k => store.get(k)).filter(Boolean).sort((a, b) => b.made - a.made).slice(0, 8);
  app.innerHTML = `<div class="landing"><p class="mark">Task<b>IAP</b> <b>I</b>nter<b>a</b>ctive <b>P</b>lanning</p><h1>Plan it together</h1><p class="muted" role="note"><b>Demonstration only.</b> Not production software; the data is fictional. © 2026 TaskIAP. Released under the MIT licence.</p>${note ? `<p class="verdict late" role="alert">${note}</p>` : ""}
    <p class="lead">Two jobs. Plan the whole project, phase by phase, with its milestones. Or plan the work packages: each work area in its path of construction, each installation work package with what it waits on. Either way, what the room agrees goes into the project's schedule in TaskIAP.</p>
    <div class="jobs"><section><h2>The whole project</h2><p class="muted">Every activity, in lanes by phase. Pull back from the milestones and see what sets the finish.</p><p class="row"><select id="lWhole" aria-label="Project"></select><button class="btn main big" id="lWholeGo">Plan the project</button></p></section>
      <section><h2>The work packages</h2><p class="muted">Advanced Work Packaging: work areas as lanes, installation work packages as notes, the design and procurement packages that feed them as gates.</p><p class="row"><select id="lAwp" aria-label="Project"></select><button class="btn main big" id="lAwpGo">Plan the packages</button></p></section></div>
    <p class="muted small">Or <button class="linkish" id="lDemo">try the demo room</button> (a warehouse), <a href="#site-offices" id="lSite">plan the site offices in detail</a>, or <label class="linkish" tabindex="0">open a saved room<input type="file" accept=".json,application/json" id="lFile" hidden></label>. Phones can join any room; it works with one person at a desk, too.</p>
    ${last.length ? `<h2 class="sub">Rooms in this browser</h2>${last.map(r => `<div class="roomrow">${safeImg(r.packet.image) ? `<img src="${esc(safeImg(r.packet.image))}" alt="">` : ""}<a href="#host=${esc(r.code)}">${esc(r.title || r.packet.title)}</a> <span class="muted">room ${esc(r.code)} · ${(n => `${n} ${n === 1 ? "person" : "people"}`)(Object.keys(r.players).length)} · ${fdate(new Date(r.made))}</span><span class="sp"></span><button class="btn" data-rename="${esc(r.code)}">Rename</button><button class="btn" data-forget="${esc(r.code)}">Forget</button></div>`).join("")}` : ""}</div>`;
  const lf = document.querySelector(".landing label.linkish"); lf.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); $("#lFile").click(); } };
  $("#lDemo").onclick = () => startHost(DEMO);
  // the two jobs: the projects CORE has activities for, and the ones it has work areas for
  import("../workspace/planroom.js").then(async P => { const can = await P.plannable(), fill = (sel, list, pick) => { sel.innerHTML = list.map(([id, t]) => `<option value="${esc(id)}"${id === pick ? " selected" : ""}>${esc(t)}</option>`).join(""); };
    fill($("#lWhole"), can.whole, "riverside-tower"); fill($("#lAwp"), can.awp, "riverside-tower-site-offices");
    const go = async (make, sel) => { const p = await make($(sel).value); if (p) startHost(p); else toast("Nothing to plan for that project yet"); };
    $("#lWholeGo").onclick = () => go(P.projectPacket, "#lWhole"); $("#lAwpGo").onclick = () => go(P.awpPacket, "#lAwp"); }).catch(() => { for (const s of document.querySelectorAll(".jobs section")) s.hidden = true; });
  $("#lFile").onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const j = JSON.parse(await f.text()), r = j && j.taskiapRoom && j.room; if (!r || !safeCode(r.code) || !r.packet || !Array.isArray(r.packet.acts)) throw new Error("not a saved TaskIAP Interactive Planning"); if (store.get("taskiap.room." + r.code, null)) r.code = newCode(); store.set("taskiap.room." + r.code, r); location.hash = "host=" + r.code; resumeHost(r.code); } catch (er) { landing("That file couldn't be opened: " + esc(er.message)); } };
  for (const b of document.querySelectorAll("[data-forget]")) b.onclick = () => { store.set("taskiap.room." + b.dataset.forget, null); landing("Forgotten."); };
  for (const b of document.querySelectorAll("[data-rename]")) b.onclick = () => { const r = store.get("taskiap.room." + b.dataset.rename, null); if (!r) return; const t = prompt("Name this room:", r.title || r.packet.title); if (t && t.trim()) { r.title = t.trim().slice(0, 80); store.set("taskiap.room." + r.code, r); landing(); } };
}
async function route() {
  const h = new URLSearchParams(location.hash.slice(1));
  try {
    if (h.has("pk")) { const p = store.get("taskiap.packet." + h.get("pk"), null); if (!p) throw new Error("the schedule from Xtrůd wasn't found: choose Plan together again"); startHost(p); }
    else if (h.has("p")) startHost(await unpack(h.get("p")));
    else if (h.has("host")) resumeHost(h.get("host"));
    else if (h.has("q")) await startPhoneQuick(h.get("q"), h.get("via"));
    else if (h.has("room")) startPhone(h.get("room").toUpperCase());
    else if (h.has("join")) await startPhoneRTC(h.get("join"));
    else if (h.has("reply")) carryReply(h.get("reply"));
    else if (h.has("demo")) startHost(DEMO);
    else if (h.has("site-offices")) startHost(structuredClone((await import("./demo-site-offices.js")).SITE_OFFICES));
    else landing();
  } catch (e) { console.warn(e); landing("That link didn't open a room: " + esc(/^(the |room )/i.test(e.message) ? e.message : "it may have been cut short. Ask for the link again, or open the plan from Xtrůd with Plan together.")); }
}
addEventListener("hashchange", () => { if (!H && !me.state) route(); });
route();
window.TASKIAP = { get host() { return H; }, get phone() { return me; }, joinLink, work, nextRound, useReply, makeInvite, resultForXtrud, sendBack, startHost, get chances() { return mc; }, undo, redo, startReplay, sproutText, act, spotlight, selectCard, cardSheet, noteEdit, get prefs() { return prefs; }, addNote, moveNote, linkNotes, deleteNote, hostGot };
