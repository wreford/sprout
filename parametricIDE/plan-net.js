// How phones reach a planning session, best first, each falling back to the next:
//   1. this browser: a BroadcastChannel (the room code is enough)
//   2. the same Wi-Fi: the TaskIAP relay (offline/relay.py) serving the room on this computer's network address
//   3. anywhere: WebRTC, its connection details carried by a mailbox (the relay on the network, or ntfy.sh on the
//      internet); the plan itself goes phone to screen, and nobody types or scans a reply
//   4. by hand: an invite and a reply, as links or QR codes (plan.js)
// The mailbox is ntfy.sh's protocol: post text to a topic, poll the topic for what came after a point. The relay
// speaks it too, so one piece of code serves both. When WebRTC can't connect on the network, the relay carries the
// room's messages itself.
export const NTFY = "https://ntfy.sh";
export const ICE = [{ urls: "stun:stun.l.google.com:19302" }, { urls: "stun:stun.cloudflare.com:3478" }];
// is this page served by the TaskIAP relay? Its network addresses, if so
export async function relayHere() {
  if (location.protocol === "file:" || !document.querySelector('meta[name="taskiap-relay"]')) return null;   // relay.py marks the page it serves
  try { const r = await fetch("/relay/ping", { cache: "no-store" }); if (!r.ok) return null; const j = await r.json(); return j && j.relay === "taskiap" ? j : null; } catch (e) { return null; }
}
const hidden = () => typeof document !== "undefined" && document.visibilityState === "hidden";
// a mailbox: post to a topic, and hear what others post (polled; every second, or faster on the network)
export function mailbox(base, topic, onMessage, { every = 1000 } = {}) {
  // the first poll asks for the last few seconds as the mailbox's own clock counts them (a duration, not a time from
  // this device's clock: a phone set a minute fast would otherwise ask only for messages from its future, and hear none)
  let since = "5s", stop = false, fails = 0, timer = 0, busy = false;
  const tick = async () => {
    clearTimeout(timer); if (stop || busy) return; busy = true;
    try {
      const r = await fetch(`${base}/${encodeURIComponent(topic)}/json?poll=1&since=${encodeURIComponent(since)}`, { cache: "no-store" });
      // a refusal (ntfy.sh's "too many requests", a relay restarting) is a failure to back off from, not an empty mailbox
      if (!r.ok) throw new Error("mailbox said " + r.status);
      const text = await r.text(); fails = 0; const got = [];
      for (const line of text.split("\n")) { if (!line.trim()) continue; let m; try { m = JSON.parse(line); } catch (e) { continue; } if (m.event === "message" && m.id) { since = m.id; got.push(m.message); } }
      if (got.length) try { onMessage(got); } catch (e) { console.error(e); }
    } catch (e) { fails++; }
    busy = false;
    // a hidden page (a phone in a pocket, a screen asleep) asks five times less often; it asks at once when it wakes
    if (!stop) timer = setTimeout(tick, (fails ? Math.min(10000, every * (fails + 1)) : every) * (hidden() ? 5 : 1));
  };
  const wake = () => { if (!stop && !hidden()) { fails = 0; tick(); } };
  if (typeof document !== "undefined") document.addEventListener("visibilitychange", wake);
  if (typeof window !== "undefined") window.addEventListener("online", wake);
  tick();
  // a post is tried three times over a couple of seconds: on a weak signal one lost request shouldn't lose an offer
  const post = async text => { for (let k = 0; k < 3 && !stop; k++) { try { const r = await fetch(`${base}/${encodeURIComponent(topic)}`, { method: "POST", body: text }); if (r.ok) return true; } catch (e) {} await new Promise(r => setTimeout(r, 400 * (k + 1))); } return false; };
  return { post, wake, close() { stop = true; clearTimeout(timer); if (typeof document !== "undefined") document.removeEventListener("visibilitychange", wake); if (typeof window !== "undefined") window.removeEventListener("online", wake); }, get failing() { return fails > 2; } };
}
export const topicId = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), b => "abcdefghijklmnopqrstuvwxyz0123456789"[b % 36]).join("");
export function iceDone(pc, ms = 3000) { return new Promise(ok => { if (pc.iceGatheringState === "complete") return ok(); const done = () => { clearTimeout(t); pc.removeEventListener("icegatheringstatechange", on); ok(); }, on = () => { if (pc.iceGatheringState === "complete") done(); }, t = setTimeout(done, ms); pc.addEventListener("icegatheringstatechange", on); }); }

// the host: answers phones that offer a connection through the mailbox (any number, no invite each)
export function hostSignals(base, topic, { onChannel, every = 1000 }) {
  // each offer is answered once (a mailbox read twice after a slow poll would otherwise make two connections for one
  // phone), and a connection whose channel never opens is closed after half a minute rather than kept for good
  const answered = new Set();
  const box = mailbox(base, topic + "-s", async msgs => {
    for (const raw of msgs) { let m; try { m = JSON.parse(raw); } catch (e) { continue; } if (!m || m.t !== "offer" || typeof m.from !== "string" || typeof m.sdp !== "string") continue;
      const key = m.from + "/" + (m.n || m.sdp.length); if (answered.has(key)) continue; answered.add(key); if (answered.size > 500) answered.delete(answered.values().next().value);
      try { const pc = new RTCPeerConnection({ iceServers: ICE }); let opened = false; pc.ondatachannel = e => { opened = true; onChannel(m.from, e.channel, pc); };
        setTimeout(() => { if (!opened) try { pc.close(); } catch (e) {} }, 30000);
        await pc.setRemoteDescription({ type: "offer", sdp: m.sdp }); await pc.setLocalDescription(await pc.createAnswer()); await iceDone(pc, 2500);
        box.post(JSON.stringify({ t: "answer", to: m.from, n: m.n, sdp: pc.localDescription.sdp })); } catch (e) {} }
  }, { every });
  return box;
}
// a phone: offers a connection through the mailbox and waits for the answer; resolves with the open channel, or null
export function phoneSignals(base, topic, pid, { every = 1000, wait = 9000 } = {}) {
  return new Promise(async done => {
    let pc, box, settled = false, answered = false; const finish = v => { if (settled) return; settled = true; if (box) box.close(); if (!v && pc) try { pc.close(); } catch (e) {} done(v); };
    // each try has its own number: an answer meant for this phone's last try (before a reload, or a reconnect) is not
    // taken for this one's, and only the first answer is used
    const n = topicId().slice(0, 8);
    try {
      pc = new RTCPeerConnection({ iceServers: ICE }); const dc = pc.createDataChannel("plan"); dc.onopen = () => finish({ dc, pc });
      // a connection the network refuses outright gives up now, not when the wait runs out
      pc.addEventListener("connectionstatechange", () => { if (pc.connectionState === "failed") finish(null); });
      await pc.setLocalDescription(await pc.createOffer()); await iceDone(pc, 2500);
      box = mailbox(base, topic + "-s", msgs => { for (const raw of msgs) { let m; try { m = JSON.parse(raw); } catch (e) { continue; } if (m && m.t === "answer" && m.to === pid && (m.n == null || m.n === n) && typeof m.sdp === "string" && !answered) { answered = true; pc.setRemoteDescription({ type: "answer", sdp: m.sdp }).catch(() => finish(null)); } } }, { every });
      if (!await box.post(JSON.stringify({ t: "offer", from: pid, n, sdp: pc.localDescription.sdp }))) return finish(null);   // the mailbox can't be reached at all
      setTimeout(() => finish(null), wait);
    } catch (e) { finish(null); }
  });
}
