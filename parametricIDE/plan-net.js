// How phones reach a planning room, best first, each falling back to the next:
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
// a mailbox: post to a topic, and hear what others post (polled; every second, or faster on the network)
export function mailbox(base, topic, onMessage, { every = 1000 } = {}) {
  let since = String(Math.floor(Date.now() / 1000) - 3), stop = false, fails = 0;
  const tick = async () => {
    if (stop) return;
    try {
      const r = await fetch(`${base}/${encodeURIComponent(topic)}/json?poll=1&since=${encodeURIComponent(since)}`, { cache: "no-store" });
      const text = await r.text(); fails = 0; const got = [];
      for (const line of text.split("\n")) { if (!line.trim()) continue; let m; try { m = JSON.parse(line); } catch (e) { continue; } if (m.event === "message" && m.id) { since = m.id; got.push(m.message); } }
      if (got.length) onMessage(got);
    } catch (e) { fails++; }
    if (!stop) setTimeout(tick, fails ? Math.min(10000, every * (fails + 1)) : every);
  };
  tick();
  return { post: text => fetch(`${base}/${encodeURIComponent(topic)}`, { method: "POST", body: text }).then(r => r.ok).catch(() => false), close() { stop = true; }, get failing() { return fails > 2; } };
}
export const topicId = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), b => "abcdefghijklmnopqrstuvwxyz0123456789"[b % 36]).join("");
export function iceDone(pc, ms = 3000) { return new Promise(ok => { if (pc.iceGatheringState === "complete") return ok(); const t = setTimeout(ok, ms); pc.addEventListener("icegatheringstatechange", () => { if (pc.iceGatheringState === "complete") { clearTimeout(t); ok(); } }); }); }

// the host: answers phones that offer a connection through the mailbox (any number, no invite each)
export function hostSignals(base, topic, { onChannel, every = 1000 }) {
  const box = mailbox(base, topic + "-s", async msgs => {
    for (const raw of msgs) { let m; try { m = JSON.parse(raw); } catch (e) { continue; } if (m.t !== "offer" || !m.from || !m.sdp) continue;
      try { const pc = new RTCPeerConnection({ iceServers: ICE }); pc.ondatachannel = e => onChannel(m.from, e.channel, pc);
        await pc.setRemoteDescription({ type: "offer", sdp: m.sdp }); await pc.setLocalDescription(await pc.createAnswer()); await iceDone(pc, 2500);
        box.post(JSON.stringify({ t: "answer", to: m.from, sdp: pc.localDescription.sdp })); } catch (e) {} }
  }, { every });
  return box;
}
// a phone: offers a connection through the mailbox and waits for the answer; resolves with the open channel, or null
export function phoneSignals(base, topic, pid, { every = 1000, wait = 9000 } = {}) {
  return new Promise(async done => {
    let pc, box, settled = false; const finish = v => { if (settled) return; settled = true; if (box) box.close(); if (!v && pc) try { pc.close(); } catch (e) {} done(v); };
    try {
      pc = new RTCPeerConnection({ iceServers: ICE }); const dc = pc.createDataChannel("plan"); dc.onopen = () => finish({ dc, pc });
      await pc.setLocalDescription(await pc.createOffer()); await iceDone(pc, 2500);
      box = mailbox(base, topic + "-s", msgs => { for (const raw of msgs) { let m; try { m = JSON.parse(raw); } catch (e) { continue; } if (m.t === "answer" && m.to === pid) pc.setRemoteDescription({ type: "answer", sdp: m.sdp }).catch(() => finish(null)); } }, { every });
      box.post(JSON.stringify({ t: "offer", from: pid, sdp: pc.localDescription.sdp }));
      setTimeout(() => finish(null), wait);
    } catch (e) { finish(null); }
  });
}
