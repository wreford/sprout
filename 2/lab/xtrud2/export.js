// Files out of a built model (build.js's result): binary STL (cad.js's, copied from 1.0), binary glTF (.glb) and 3MF,
// the last two written here from the public specifications (glTF 2.0, Khronos; 3MF core 1.x, the 3MF Consortium).
// A part is written once and placed by a matrix each time it stands, so the rack is five meshes, not two hundred.
import { toSTL } from "./cad.js";
import { zip } from "./zip.js";

const safe = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
export const stl = built => toSTL(built.parts.flatMap(p => p.places.map(place => ({ mesh: p.mesh, place }))));

// glTF is in metres with Y up; a model here is millimetres with Z up: one root node turns and scales it
export function glb(built, name = "model") {
  const views = [], accessors = [], meshes = [], nodes = [{ name, matrix: [0.001, 0, 0, 0, 0, 0, -0.001, 0, 0, 0.001, 0, 0, 0, 0, 0, 1], children: [] }], chunks = []; let at = 0;
  const view = (bytes, target) => { views.push({ buffer: 0, byteOffset: at, byteLength: bytes.byteLength, target }); chunks.push(bytes); at += bytes.byteLength; return views.length - 1; };
  built.parts.forEach((p, i) => {
    const pos = p.mesh.pos, min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    for (let k = 0; k < pos.length; k++) { min[k % 3] = Math.min(min[k % 3], pos[k]); max[k % 3] = Math.max(max[k % 3], pos[k]); }
    accessors.push({ bufferView: view(new Uint8Array(pos.buffer, pos.byteOffset, pos.byteLength), 34962), componentType: 5126, count: pos.length / 3, type: "VEC3", min, max });
    accessors.push({ bufferView: view(new Uint8Array(p.mesh.tri.buffer, p.mesh.tri.byteOffset, p.mesh.tri.byteLength), 34963), componentType: 5125, count: p.mesh.tri.length, type: "SCALAR" });
    meshes.push({ name: p.name, primitives: [{ attributes: { POSITION: i * 2 }, indices: i * 2 + 1, material: 0 }] });
    for (const m of p.places) { nodes[0].children.push(nodes.length); nodes.push({ name: p.name, mesh: i, matrix: m }); }
  });
  const json = { asset: { version: "2.0", generator: "Xtrud 2.0 (TaskIAP)" }, scene: 0, scenes: [{ nodes: [0] }], nodes, meshes, accessors, bufferViews: views, buffers: [{ byteLength: at }],
    materials: [{ pbrMetallicRoughness: { baseColorFactor: [0.62, 0.66, 0.72, 1], metallicFactor: 0.3, roughnessFactor: 0.6 } }] };
  let text = new TextEncoder().encode(JSON.stringify(json)); const pad = (4 - text.length % 4) % 4;
  if (pad) { const t = new Uint8Array(text.length + pad).fill(32); t.set(text); text = t; }
  const out = new Uint8Array(12 + 8 + text.length + 8 + at), dv = new DataView(out.buffer);
  dv.setUint32(0, 0x46546c67, true); dv.setUint32(4, 2, true); dv.setUint32(8, out.length, true);
  dv.setUint32(12, text.length, true); dv.setUint32(16, 0x4e4f534a, true); out.set(text, 20);
  let o = 20 + text.length; dv.setUint32(o, at, true); dv.setUint32(o + 4, 0x004e4942, true); o += 8;
  for (const c of chunks) { out.set(c, o); o += c.byteLength; }
  return out.buffer;
}

// 3MF: a ZIP of three files; millimetres and Z up, as the model is. Gives a Blob.
export function threeMF(built, name = "model") {
  const n = v => +v.toFixed(5), objects = built.parts.map((p, i) => {
    const v = [], t = []; for (let k = 0; k < p.mesh.pos.length; k += 3) v.push(`<vertex x="${n(p.mesh.pos[k])}" y="${n(p.mesh.pos[k + 1])}" z="${n(p.mesh.pos[k + 2])}"/>`);
    for (let k = 0; k < p.mesh.tri.length; k += 3) t.push(`<triangle v1="${p.mesh.tri[k]}" v2="${p.mesh.tri[k + 1]}" v3="${p.mesh.tri[k + 2]}"/>`);
    return `<object id="${i + 1}" type="model" name="${safe(p.name)}"><mesh><vertices>${v.join("")}</vertices><triangles>${t.join("")}</triangles></mesh></object>`; });
  const items = built.parts.flatMap((p, i) => p.places.map(m => `<item objectid="${i + 1}" transform="${[0, 1, 2, 4, 5, 6, 8, 9, 10, 12, 13, 14].map(k => n(m[k])).join(" ")}"/>`));
  const model = `<?xml version="1.0" encoding="UTF-8"?>\n<model unit="millimeter" xml:lang="en-CA" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"><metadata name="Title">${safe(name)}</metadata><metadata name="Application">Xtrud 2.0 (TaskIAP)</metadata><resources>${objects.join("")}</resources><build>${items.join("")}</build></model>`;
  return zip([
    { name: "[Content_Types].xml", data: `<?xml version="1.0" encoding="UTF-8"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>` },
    { name: "_rels/.rels", data: `<?xml version="1.0" encoding="UTF-8"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>` },
    { name: "3D/3dmodel.model", data: model }]);
}
