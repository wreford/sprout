// USDZ for Apple's AR Quick Look: the model as a USD text file, packed the way USDZ needs (stored, not squeezed, with
// each file's bytes starting on a 64-byte boundary). An iPhone opens it in real AR: the model on your floor at its true
// size, tracked as you walk round it. items: [{ name, mesh, place, colour: [r, g, b] 0..1 }], in millimetres; the file
// is written in metres, Y up.
import { crc32 } from "./zip.js";

const word = s => String(s).replace(/[^A-Za-z0-9_]/g, "_").replace(/^([0-9])/, "_$1") || "body";
const num = v => { const s = (Math.round(v * 1e6) / 1e6).toString(); return s === "-0" ? "0" : s; };

export function toUSDA(items, point) {
  const L = ["#usda 1.0", "(", '    defaultPrim = "Model"', "    metersPerUnit = 1", '    upAxis = "Y"', ")", "", 'def Xform "Model"', "{", '    def Scope "Materials"', "    {"];
  const colours = new Map();
  for (const it of items) { const key = it.colour.map(c => Math.round(c * 255)).join("_"); if (!colours.has(key)) colours.set(key, it.colour); }
  for (const [key, c] of colours) L.push(
    `        def Material "colour_${key}"`, "        {", `            token outputs:surface.connect = </Model/Materials/colour_${key}/Surface.outputs:surface>`,
    '            def Shader "Surface"', "            {", '                uniform token info:id = "UsdPreviewSurface"',
    `                color3f inputs:diffuseColor = (${c.map(num).join(", ")})`, "                float inputs:roughness = 0.75", "                float inputs:metallic = 0", "                token outputs:surface", "            }", "        }");
  L.push("    }");
  // stand it on the floor: its lowest point at height 0, its middle over the origin, where Quick Look puts it down
  let lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (const it of items) for (let k = 0; k < it.mesh.pos.length; k += 3) { const p = point(it.place, [it.mesh.pos[k], it.mesh.pos[k + 1], it.mesh.pos[k + 2]]); for (let j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], p[j]); hi[j] = Math.max(hi[j], p[j]); } }
  const shift = isFinite(lo[0]) ? [-(lo[0] + hi[0]) / 2, -lo[1], -(lo[2] + hi[2]) / 2] : [0, 0, 0];
  const used = new Set();
  items.forEach((it, i) => {
    let name = word(it.name); while (used.has(name)) name += "_" + i; used.add(name);
    const pos = it.mesh.pos, tri = it.mesh.tri, pts = [], a = [Infinity, Infinity, Infinity], b = [-Infinity, -Infinity, -Infinity];
    for (let k = 0; k < pos.length; k += 3) {
      const p = point(it.place, [pos[k], pos[k + 1], pos[k + 2]]), m = [0, 1, 2].map(j => (p[j] + shift[j]) / 1000);
      for (let j = 0; j < 3; j++) { a[j] = Math.min(a[j], m[j]); b[j] = Math.max(b[j], m[j]); }
      pts.push(`(${num(m[0])}, ${num(m[1])}, ${num(m[2])})`);
    }
    // each mesh says its box (USD's extent): viewers cull and frame by it, and Apple's checker asks for it
    const key = it.colour.map(c => Math.round(c * 255)).join("_");
    L.push(`    def Mesh "${name}" (`, '        prepend apiSchemas = ["MaterialBindingAPI"]', "    )", "    {",
      `        int[] faceVertexCounts = [${new Array(tri.length / 3).fill(3).join(", ")}]`,
      `        int[] faceVertexIndices = [${Array.from(tri).join(", ")}]`,
      `        point3f[] points = [${pts.join(", ")}]`,
      ...(isFinite(a[0]) ? [`        float3[] extent = [(${a.map(num).join(", ")}), (${b.map(num).join(", ")})]`] : []),
      `        rel material:binding = </Model/Materials/colour_${key}>`,
      '        uniform token subdivisionScheme = "none"', "        uniform bool doubleSided = 1", "    }");
  });
  L.push("}", "");
  return L.join("\n");
}

// a zip with nothing squeezed and every file's data starting on a 64-byte boundary, as USDZ requires
export function usdz(files) {
  const text = new TextEncoder(), parts = [], index = []; let at = 0;
  for (const f of files) {
    const data = typeof f.data === "string" ? text.encode(f.data) : f.data, name = text.encode(f.name), crc = crc32(data);
    const base = at + 30 + name.length, pad = (64 - ((base + 4) % 64)) % 64, extra = new Uint8Array(4 + pad), ev = new DataView(extra.buffer);
    ev.setUint16(0, 0x1986, true); ev.setUint16(2, pad, true);   // a padding field, so the data lands on the boundary
    const local = new Uint8Array(30 + name.length + extra.length), lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true); lv.setUint16(4, 20, true); lv.setUint16(8, 0, true); lv.setUint32(14, crc, true); lv.setUint32(18, data.length, true); lv.setUint32(22, data.length, true);
    lv.setUint16(26, name.length, true); lv.setUint16(28, extra.length, true); local.set(name, 30); local.set(extra, 30 + name.length);
    const entry = new Uint8Array(46 + name.length), cv = new DataView(entry.buffer);
    cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true); cv.setUint32(16, crc, true); cv.setUint32(20, data.length, true); cv.setUint32(24, data.length, true);
    cv.setUint16(28, name.length, true); cv.setUint32(42, at, true); entry.set(name, 46);
    parts.push(local, data); index.push(entry); at += local.length + data.length;
  }
  const size = index.reduce((s, e) => s + e.length, 0), end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, size, true); end.setUint32(16, at, true);
  return new Blob([...parts, ...index, end.buffer], { type: "model/vnd.usdz+zip" });
}
