// Frame-exact video: frames go through the browser's VideoEncoder (WebCodecs) and into a small MP4 (H.264) or WebM
// (VP9/VP8) writer, each with its own timestamp, so a clip lasts exactly as long as asked however long its frames
// took to draw. clipEncoder(w, h, fps, "mp4" | "webm") → null if this browser can't, else { add(canvas, i), finish() → Blob }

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

// ---- a minimal MP4 writer: ftyp, then moov (one H.264 track, every sample in one chunk), then mdat
const u32 = n => { const b = new Uint8Array(4); new DataView(b.buffer).setUint32(0, n); return b; };
const u16 = n => { const b = new Uint8Array(2); new DataView(b.buffer).setUint16(0, n); return b; };
const box = (type, ...body) => { const data = join(body.map(x => x instanceof Uint8Array ? x : new Uint8Array(x))); return join([u32(data.length + 8), bytes(type), data]); };
const full = (type, version, flags, ...body) => box(type, new Uint8Array([version, flags >> 16 & 255, flags >> 8 & 255, flags & 255]), ...body);
const MATRIX = join([u32(0x10000), u32(0), u32(0), u32(0), u32(0x10000), u32(0), u32(0), u32(0), u32(0x40000000)]);

function mp4({ width, height, frames, fps, avcC }) {
  const scale = fps * 1000, tick = 1000, n = frames.length, ms = Math.round(n * 1000 / fps);
  const sizes = frames.map(f => f.data.length), keys = frames.map((f, i) => f.key ? i + 1 : 0).filter(Boolean);
  const moov = offset => box("moov",
    full("mvhd", 0, 0, u32(0), u32(0), u32(1000), u32(ms), u32(0x10000), u16(0x100), new Uint8Array(10), MATRIX, new Uint8Array(24), u32(2)),
    box("trak",
      full("tkhd", 0, 3, u32(0), u32(0), u32(1), u32(0), u32(ms), new Uint8Array(8), u16(0), u16(0), u16(0), u16(0), MATRIX, u32(width << 16), u32(height << 16)),
      box("mdia",
        full("mdhd", 0, 0, u32(0), u32(0), u32(scale), u32(n * tick), u16(0x55c4), u16(0)),
        full("hdlr", 0, 0, u32(0), bytes("vide"), new Uint8Array(12), bytes("VideoHandler\0")),
        box("minf",
          full("vmhd", 0, 1, new Uint8Array(8)),
          box("dinf", full("dref", 0, 0, u32(1), full("url ", 0, 1))),
          box("stbl",
            full("stsd", 0, 0, u32(1), box("avc1", new Uint8Array(6), u16(1), new Uint8Array(16), u16(width), u16(height),
              u32(0x480000), u32(0x480000), u32(0), u16(1), new Uint8Array(32), u16(0x18), u16(0xffff), box("avcC", avcC))),
            full("stts", 0, 0, u32(1), u32(n), u32(tick)),
            full("stss", 0, 0, u32(keys.length), ...keys.map(u32)),
            full("stsc", 0, 0, u32(1), u32(1), u32(n), u32(1)),
            full("stsz", 0, 0, u32(0), u32(n), ...sizes.map(u32)),
            full("stco", 0, 0, u32(1), u32(offset)))))));
  const ftyp = box("ftyp", bytes("isom"), u32(0x200), bytes("isom"), bytes("iso2"), bytes("avc1"), bytes("mp41"));
  const head = moov(0).length, offset = ftyp.length + head + 8;   // the samples start right after mdat's own header
  const data = frames.map(f => f.data), mdatSize = sizes.reduce((a, b) => a + b, 0) + 8;
  return new Blob([ftyp, moov(offset), u32(mdatSize), bytes("mdat"), ...data], { type: "video/mp4" });
}

export async function clipEncoder(width, height, fps, format = "mp4") {
  if (!window.VideoEncoder || !window.VideoFrame) return null;
  const bitrate = Math.round(width * height * fps * 0.25);
  const options = format === "mp4"
    ? [...(width * height > 2.3e6 ? [["avc1.640033", "mp4"]] : []), ["avc1.64002a", "mp4"], ["avc1.640028", "mp4"], ["avc1.4d0028", "mp4"], ["avc1.42e028", "mp4"]]   // level 4.2 first, for 1080p at 60
    : [["vp09.00.10.08", "V_VP9"], ["vp8", "V_VP8"]];
  let pick = null;
  for (const [codec, name] of options) {
    const config = { codec, width, height, bitrate, framerate: fps, ...(name === "mp4" ? { avc: { format: "avc" } } : {}) };
    try { const r = await VideoEncoder.isConfigSupported(config); if (r.supported) { pick = { codec, name, config }; break; } } catch (e) {}
  }
  if (!pick) return null;
  const frames = [], errors = []; let avcC = null;
  const enc = new VideoEncoder({
    output: (chunk, meta) => {
      if (meta && meta.decoderConfig && meta.decoderConfig.description && !avcC) avcC = new Uint8Array(meta.decoderConfig.description instanceof ArrayBuffer ? meta.decoderConfig.description : meta.decoderConfig.description.buffer.slice(0));
      const data = new Uint8Array(chunk.byteLength); chunk.copyTo(data); frames.push({ data, key: chunk.type === "key", ts: chunk.timestamp });
    },
    error: e => errors.push(e),
  });
  enc.configure({ ...pick.config, latencyMode: "quality" });
  return {
    type: pick.name === "mp4" ? "video/mp4" : "video/webm",
    add(canvas, i) {
      if (errors.length) throw errors[0];
      const frame = new VideoFrame(canvas, { timestamp: Math.round(i * 1e6 / fps), duration: Math.round(1e6 / fps) });
      enc.encode(frame, { keyFrame: i % fps === 0 }); frame.close();
    },
    async finish() {
      await enc.flush(); enc.close();
      if (errors.length) throw errors[0];
      frames.sort((a, b) => a.ts - b.ts);
      if (pick.name === "mp4") { if (!avcC) throw new Error("the H.264 encoder gave no stream description"); return mp4({ width, height, frames, fps, avcC }); }
      return webm({ width, height, codec: pick.name, frames, fps });
    },
  };
}
