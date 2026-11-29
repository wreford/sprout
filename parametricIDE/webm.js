// Frame-exact video: frames go through the browser's VideoEncoder (WebCodecs) and into a small WebM writer, each
// with its own timestamp, so a clip lasts exactly as long as asked however long its frames took to draw.
// clipEncoder(w, h, fps) → null if this browser can't, else { add(canvas, i), finish() → Blob }

// ---- a minimal Matroska/WebM writer: EBML header, then a segment of Info, Tracks and Clusters of SimpleBlocks
const bytes = s => new TextEncoder().encode(s);
const uint = n => { const out = []; do { out.unshift(n & 255); n = Math.floor(n / 256); } while (n > 0); return new Uint8Array(out); };
const float = x => { const b = new Uint8Array(8); new DataView(b.buffer).setFloat64(0, x); return b; };
const size = n => { const b = new Uint8Array(8); b[0] = 1; let v = n; for (let i = 7; i > 0; i--) { b[i] = v % 256; v = Math.floor(v / 256); } return b; };
const join = parts => { const len = parts.reduce((s, p) => s + p.length, 0), out = new Uint8Array(len); let at = 0; for (const p of parts) { out.set(p, at); at += p.length; } return out; };
const el = (id, body) => { const data = Array.isArray(body) ? join(body) : body; return join([new Uint8Array(id), size(data.length), data]); };

function webm({ width, height, codec, frames, fps }) {
  const ms = 1000 / fps, header = el([0x1a, 0x45, 0xdf, 0xa3], [
    el([0x42, 0x86], uint(1)), el([0x42, 0xf7], uint(1)), el([0x42, 0xf2], uint(4)), el([0x42, 0xf3], uint(8)),
    el([0x42, 0x82], bytes("webm")), el([0x42, 0x87], uint(4)), el([0x42, 0x85], uint(2)),
  ]);
  const info = el([0x15, 0x49, 0xa9, 0x66], [
    el([0x2a, 0xd7, 0xb1], uint(1000000)), el([0x4d, 0x80], bytes("Xtrud")), el([0x57, 0x41], bytes("Xtrud")),
    el([0x44, 0x89], float(frames.length * ms)),
  ]);
  const tracks = el([0x16, 0x54, 0xae, 0x6b], [el([0xae], [
    el([0xd7], uint(1)), el([0x73, 0xc5], uint(1)), el([0x9c], uint(0)), el([0x86], bytes(codec)), el([0x83], uint(1)),
    el([0x23, 0xe3, 0x83], uint(Math.round(ms * 1e6))),
    el([0xe0], [el([0xb0], uint(width)), el([0xba], uint(height))]),
  ])]);
  // a new cluster at every key frame (the encoder makes one a second), so block times stay small
  const clusters = []; let blocks = [], clusterAt = 0;
  const close = () => { if (blocks.length) clusters.push(el([0x1f, 0x43, 0xb6, 0x75], [el([0xe7], uint(clusterAt)), ...blocks])); blocks = []; };
  frames.forEach((f, i) => {
    const t = Math.round(i * ms);
    if (f.key || !blocks.length) { close(); clusterAt = t; }
    const head = new Uint8Array(4); head[0] = 0x81; new DataView(head.buffer).setInt16(1, t - clusterAt); head[3] = f.key ? 0x80 : 0;
    blocks.push(el([0xa3], [head, f.data]));
  });
  close();
  return new Blob([header, el([0x18, 0x53, 0x80, 0x67], [info, tracks, ...clusters])], { type: "video/webm" });
}

export async function clipEncoder(width, height, fps) {
  if (!window.VideoEncoder || !window.VideoFrame) return null;
  const bitrate = Math.round(width * height * fps * 0.25);
  const options = [["vp09.00.10.08", "V_VP9"], ["vp8", "V_VP8"]];
  let pick = null;
  for (const [codec, name] of options) {
    try { const r = await VideoEncoder.isConfigSupported({ codec, width, height, bitrate, framerate: fps }); if (r.supported) { pick = { codec, name }; break; } } catch (e) {}
  }
  if (!pick) return null;
  const frames = [], errors = [];
  const enc = new VideoEncoder({
    output: (chunk) => { const data = new Uint8Array(chunk.byteLength); chunk.copyTo(data); frames.push({ data, key: chunk.type === "key", ts: chunk.timestamp }); },
    error: e => errors.push(e),
  });
  enc.configure({ codec: pick.codec, width, height, bitrate, framerate: fps, latencyMode: "quality" });
  return {
    add(canvas, i) {
      if (errors.length) throw errors[0];
      const frame = new VideoFrame(canvas, { timestamp: Math.round(i * 1e6 / fps), duration: Math.round(1e6 / fps) });
      enc.encode(frame, { keyFrame: i % fps === 0 }); frame.close();
    },
    async finish() {
      await enc.flush(); enc.close();
      if (errors.length) throw errors[0];
      frames.sort((a, b) => a.ts - b.ts);
      return webm({ width, height, codec: pick.name, frames, fps });
    },
  };
}
